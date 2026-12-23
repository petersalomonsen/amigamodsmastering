// Videos of the demo shader, rendered frame by frame: a Spotify Canvas (a silent
// vertical loop), promo videos with the music, or stills to look at.
//
//   node tools/video.mjs canvas [out.mp4]          1080x1920, 7.68 s, loops on the beat
//   node tools/video.mjs promo [out.mp4] --audio "album/Sonic Dreams.wav" [--size 1920x1080] [--from 0] [--to 151.76]
//   node tools/video.mjs stills out-dir --times 8,30,80 [--size 1920x1080]
//   node tools/video.mjs loop out.mp4 --to 7.68          1080x1920, silent, the time from 0
//   options: --song tracks/beyond-imagination/song.js     the notes that play light up, as in the app
//            --fps 30  --shader shaders/shader_designer_demo.glsl  --crf 16
//
// Needs ffmpeg, and a checkout of the app at ../javascriptmusic (or JAVASCRIPTMUSIC)
// with its dev dependencies installed (Playwright). Without --song the note uniforms stay
// silent, and only the time drives the picture.
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const app = path.resolve(process.env.JAVASCRIPTMUSIC || path.join(root, '..', 'javascriptmusic'));
const { chromium } = createRequire(path.join(app, 'wasmaudioworklet/package.json'))('playwright');
const argv = process.argv.slice(2);
const opt = (n, d) => { const i = argv.indexOf('--' + n); return i < 0 ? d : argv[i + 1]; };
const rest = argv.filter((a, i) => !a.startsWith('--') && !(i && argv[i - 1].startsWith('--')));
const [mode, outArg] = rest;
if (!['canvas', 'promo', 'stills', 'loop'].includes(mode)) { console.error('usage: node tools/video.mjs canvas|promo|stills|loop [out] [options]'); process.exit(2); }

const fps = Number(opt('fps', 30));
const [W, H] = opt('size', mode === 'canvas' || mode === 'loop' ? '1080x1920' : '1920x1080').split('x').map(Number);
const shaderPath = path.resolve(root, opt('shader', 'shaders/shader_designer_demo.glsl'));

// The canvas: four scenes of four beats, cut on the beat. A cut hides the seam, so the
// last one leads back to the first. Each [song time, seconds, credit]; the credits are
// 1 Peter Salomonsen, 2 Designer, 3 Ramjet, 4 Pure Metal Coders.
const BEAT = 0.480028;
const CANVAS = [[27.121 + 4 * BEAT, 4 * BEAT, 4], [77.042 + 20 * BEAT, 4 * BEAT, 2], [107.763 + 8 * BEAT, 4 * BEAT, 1], [27.121 + 5 * 16 * BEAT - 12 * BEAT, 4 * BEAT, 3]];

const src = fs.readFileSync(shaderPath, 'utf8');

let times = [];
const credits = [];      // canvas: [credit, seconds shown] for every frame
if (mode === 'stills') times = opt('times', '8,24,30,46,80,110,143').split(',').map(Number);
else if (mode === 'canvas') {
    const n = Math.round(16 * BEAT * fps);
    for (let i = 0; i < n; i++) {
        let t = i / fps, k = 0;
        while (k < CANVAS.length - 1 && t >= CANVAS[k][1]) t -= CANVAS[k++][1];
        times.push(CANVAS[k][0] + t); credits.push([CANVAS[k][2], t]);
    }
} else if (mode === 'loop') {     // whole frames, spread evenly over the loop
    const len = Number(opt('to', 7.68)), n = Math.round(len * fps);
    for (let i = 0; i < n; i++) times.push(i * len / n);
} else for (let i = 0, a = Number(opt('from', 0)), b = Number(opt('to', 151.76)); a + i / fps < b; i++) times.push(a + i / fps);

// the song's notes, as the app gives them to the shader
let notesAt = () => null;
if (opt('song')) {
    const { compileSong } = await import(path.join(app, 'wasmaudioworklet/midisequencer/songcompiler.js'));
    const { noteStatesAtTime } = await import(path.join(app, 'wasmaudioworklet/studio-agent/tools-core.js'));
    const events = await compileSong(fs.readFileSync(path.resolve(root, opt('song')), 'utf8'));
    notesAt = (t) => [...noteStatesAtTime(events, t).smoothed];
}

const browser = await chromium.launch({ channel: opt('channel', undefined), args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const page = await browser.newPage();
const gpu = await page.evaluate(({ src, W, H }) => {
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false });
    const mk = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
    const p = gl.createProgram();
    const v3 = /^#version 300 es/.test(src);
    gl.attachShader(p, mk(gl.VERTEX_SHADER, v3 ? '#version 300 es\nin vec2 a_position;void main(){gl_Position=vec4(a_position,0.,1.);}' : 'attribute vec2 a_position;void main(){gl_Position=vec4(a_position,0.,1.);}'));
    gl.attachShader(p, mk(gl.FRAGMENT_SHADER, src)); gl.linkProgram(p); gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(p, 'a_position'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.viewport(0, 0, W, H);
    gl.uniform2f(gl.getUniformLocation(p, 'resolution'), W, H);
    const notes = gl.getUniformLocation(p, 'smoothedNoteStates'); if (notes) gl.uniform1fv(notes, new Float32Array(128).fill(-1));
    const tl = gl.getUniformLocation(p, 'time'), cl = gl.getUniformLocation(p, 'credit'), one = new Uint8Array(4);
    window.frame = async (t, type, q, credit, states) => {
        if (notes && states) gl.uniform1fv(notes, new Float32Array(states));
        gl.uniform1f(tl, t); gl.uniform2fv(cl, credit || [0, 0]); gl.drawArrays(gl.TRIANGLES, 0, 6);
        const b = await new Promise((r) => cv.toBlob(r, type, q));
        return await new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result.slice(f.result.indexOf(',') + 1)); f.readAsDataURL(b); });
    };
    window.cost = (t, n) => { gl.uniform1f(tl, t); const s = performance.now(); for (let i = 0; i < n; i++) { gl.drawArrays(gl.TRIANGLES, 0, 6); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); } return (performance.now() - s) / n; };
    const e = gl.getExtension('WEBGL_debug_renderer_info');
    return e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?';
}, { src, W, H });
console.log('rendering on', gpu);

if (mode === 'stills') {
    const dir = outArg || path.join(root, 'renders/stills'); fs.mkdirSync(dir, { recursive: true });
    for (const t of times) {
        fs.writeFileSync(path.join(dir, `t${String(t).padStart(6, '0')}.png`), Buffer.from(await page.evaluate(([t, n]) => window.frame(t, 'image/png', 1, null, n), [t, notesAt(t)]), 'base64'));
        console.log(`t=${t}s  ${(await page.evaluate((t) => window.cost(t, 8), t)).toFixed(1)} ms a frame at ${W}x${H}`);
    }
} else {
    const out = outArg || path.join(root, 'renders', mode === 'canvas' ? 'sonic-dreams-canvas.mp4' : `sonic-dreams-promo-${W}x${H}.mp4`);
    const audio = opt('audio', null), len = times.length / fps;
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(fps), '-i', '-',
        ...(audio ? ['-ss', opt('from', '0'), '-i', path.resolve(audio), '-c:a', 'aac', '-b:a', '320k', '-af', `apad=whole_dur=${len}`, '-t', String(len)] : ['-an']),
        '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', opt('crf', '16'), '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const done = new Promise((r, j) => ff.on('close', (c) => (c ? j(new Error('ffmpeg ' + c)) : r())));
    const start = Date.now();
    for (let i = 0; i < times.length; i++) {
        const b = Buffer.from(await page.evaluate(([t, c, n]) => window.frame(t, 'image/jpeg', 0.97, c, n), [times[i], credits[i], notesAt(times[i])]), 'base64');
        if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r));
        if (i % 300 === 299) console.log(`${i + 1}/${times.length} frames, ${((Date.now() - start) / 1000).toFixed(0)} s`);
    }
    ff.stdin.end(); await done;
    console.log(`wrote ${out}: ${times.length} frames, ${len.toFixed(2)} s, ${(fs.statSync(out).size / 1e6).toFixed(1)} MB`);
}
await browser.close();
