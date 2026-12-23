// Beyond Imagination's cover and Spotify Canvas, from the song's own shader: the words made
// of balls over the tiled floor. Only the arrangement is new here; the balls, the letters,
// the floor and the stars are shaders/shader_beyond_imagination.glsl.
//
//   node tools/cover-beyond.mjs [cover|canvas]     (both if none is named)
//
// cover: artwork/beyond-imagination-cover.png and .jpg (3000x3000). canvas:
// renders/beyond-imagination-canvas.mp4, 1080x1920, 16 beats; everything in it repeats
// after 16 beats, so it loops without a seam. Needs what tools/video.mjs needs.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = fs.readFileSync(path.join(root, 'shaders/shader_beyond_imagination.glsl'), 'utf8');
const between = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not in the shader: ' + a); return src.slice(i, j); };
const swap = (s, pairs) => { for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error('changed in the shader: ' + a); s = s.replace(a, b); } return s; };

// a line of balls with everything given: distance, the column in the middle, the angles
const line = swap(between('vec4 balls(', '// ---------------------------------------------------------------- the floor'), [
    ['vec4 balls(vec2 uv, float t, float start, float lift, bool mirror) {', 'vec4 line(vec2 uv, float DIST, float columns, int from, int len, int repeat, vec4 turn) {\n    const bool mirror = false; const float lift = 0.0;'],
    ['const int SIDE = 22;', 'const int SIDE = 38;'],
    ['    int k = t < T_CRUISE ? 0 : 1;\n', ''],
    [between('    float columns = (t', '\n'), ''],
    [between('    float u = t - start;', '    float x0 ='), '    float ax = turn.x, ay = turn.y, bx = turn.z, by = turn.w;\n'],
    ['int c = first - SIDE + i, letter = c / 6;', 'int c = first - SIDE + i;\n        if (repeat > 0) c = (c % repeat + repeat) % repeat;\n        int letter = c / 6;'],
    ['letter >= int(BALL_TEXTS[k].z)', 'letter >= len'],
    ['charAt(int(BALL_TEXTS[k].y) + letter)', 'charAt(from + letter)'],
    ['vec3(1.0, 0.74, 0.06), 0.68)', 'vec3(1.0, 0.72, 0.03), 0.86)'],
    ['c3 *= clamp(1.25 - 0.022 * (b.z + 14.0), 0.35, 1.25);', 'c3 *= 1.6;'],
]).replaceAll('DISTANCE', 'DIST');
const head = swap(src.slice(0, src.indexOf('vec3 image(vec2 uv')), [
    // stars that come back to where they were when the loop starts again
    ['floor(h) * 17.0 + float(i) * 31.7', 'float(i) * 31.7'],
    // lights on the horizon: a chord, a new one every four beats
    ['clamp(smoothedNoteStates[int(clamp(i, 0.0, 127.0))] * 0.5 + 0.5, 0.0, 1.0)', 'chord(i)'],
    ['vec3 noteLights(float x', `float chord(float i) {
    float q = mod(floor(time / BEAT / 4.0), 4.0), root = q < 1.0 ? 0.0 : q < 2.0 ? 5.0 : q < 3.0 ? 3.0 : 7.0, n = i - 50.0 - root;
    return (n == 0.0 || n == 7.0 || n == 12.0 || n == 15.0 || n == 19.0 || n == 24.0) ? 0.35 + 0.5 * exp(-mod(time / BEAT, 4.0) * 0.8) : 0.0;
}
vec3 noteLights(float x`],
    ['float u = t - from;\n    p +=', 'float u = mod(t, 16.0 * BEAT);\n    p +='],
    ['1.6 * sin(u * 0.33)', '0.8 * sin(TAU * u / BEAT / 16.0)'],
    ['vec2 id = floor(p);', 'vec2 id = floor(p); id.y = mod(id.y, 8.0);'],
    ['float beat = floor(t / BEAT);', 'float beat = mod(floor(t / BEAT), 16.0);'],
    ['hash3(id + (beat - 1.0) * 7.3)', 'hash3(id + mod(beat + 15.0, 16.0) * 7.3)'],
    ['if (above && !hall) return sky + sideStars(uv, t)', 'if (above && !hall) return sky + starfield(uv - vec2(0.0, 0.35), t / BEAT / 16.0, 0.85)'],
]);
const tail = swap(src.slice(src.indexOf('void main() {')), [
    [between('    bool drums', '\n'), ''],
    [between('    beatHit = drums', '\n'), '    beatHit = exp(-fract(t / BEAT) * BEAT * 7.0);'],
    [between('    float cut = t', '    // highlights'), ''],
    ['fract(t) * 61.0', '0.5'],
]);
const floor_ = 'floorScene(uv, t, 0.0, false, vec3(0.03, 0.02, 0.16), vec3(0.12, 0.10, 0.44), vec3(0.24, 0.26, 0.98))';
const scenes = {
    cover: `vec3 image(vec2 uv, float t) {
    vec3 col = ${floor_};
    vec4 turnA = vec4(-0.18, 0.30, 0.020, 0.006), turnB = vec4(0.22, -0.26, -0.013, -0.003);
    for (int m = 1; m >= 0; m--) {                 // mirrored in the floor, then the words
        float ground = -0.01;
        vec2 v = m == 1 ? vec2(uv.x + 0.003 * sin(uv.y * 110.0), 2.0 * ground - uv.y) : uv;
        if (m == 1 && uv.y > HORIZON) continue;
        float k = m == 1 ? 0.34 : 1.0;
        vec4 b = line(v - vec2(0.0, 0.70), 60.0, 16.0, 0, 6, 0, turnA);
        col = mix(col, b.rgb, b.a * (m == 1 ? 0.24 : 1.0));
        b = line(v - vec2(0.0, 0.28), 114.0, 32.6, 7, 11, 0, turnB);
        col = mix(col, b.rgb, b.a * k);
    }
    return col;
}
`,
    canvas: `vec3 image(vec2 uv, float t) {
    vec3 col = ${floor_};
    // BEYOND IMAGINATION and a gap, 20 letters, once around in 16 beats, rolling over once
    float p = t / BEAT / 16.0, wild = smoothstep(0.50, 0.64, p) * smoothstep(0.84, 0.70, p);
    vec4 turn = vec4(0.30 * sin(TAU * p) + TAU * smoothstep(0.52, 0.82, p), 0.34 * sin(TAU * p + 1.0), 0.012 * sin(TAU * p * 2.0) + 0.085 * wild, 0.012 * cos(TAU * p));
    float bob = 0.42 + 0.05 * sin(TAU * p * 2.0), ground = -0.20;
    if (uv.y < HORIZON) {
        vec4 m = line(vec2(uv.x + 0.004 * sin(uv.y * 90.0 + TAU * p * 8.0), 2.0 * ground - uv.y) - vec2(0.0, bob), 46.0, 120.0 * p + 6.0, 0, 18, 120, turn);
        col = mix(col, m.rgb, m.a * 0.42);
    }
    vec4 b = line(uv - vec2(0.0, bob), 46.0, 120.0 * p + 6.0, 0, 18, 120, turn);
    return mix(col, b.rgb, b.a);
}
`,
};
const only = process.argv[2], tmp = path.join(root, 'renders'); fs.mkdirSync(tmp, { recursive: true }); fs.mkdirSync(path.join(root, 'artwork'), { recursive: true });
const video = (...a) => execFileSync('node', [path.join(root, 'tools/video.mjs'), ...a], { stdio: 'inherit' });
for (const [name, image] of Object.entries(scenes)) {
    if (only && only !== name) continue;
    const file = path.join(tmp, `beyond-imagination-${name}.glsl`);
    fs.writeFileSync(file, head + line + image + tail);
    if (name === 'canvas') { video('loop', path.join(tmp, 'beyond-imagination-canvas.mp4'), '--shader', file, '--to', String(16 * 0.480028)); continue; }
    // drawn at twice the size and scaled down, for smooth edges in print
    const dir = path.join(tmp, 'beyond-imagination-cover'), out = path.join(root, 'artwork/beyond-imagination-cover');
    fs.rmSync(dir, { recursive: true, force: true });
    video('stills', dir, '--shader', file, '--times', '0.05', '--size', '6000x6000');
    const png = path.join(dir, fs.readdirSync(dir)[0]);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', 'scale=3000:3000:flags=lanczos', '-frames:v', '1', out + '.png']);
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', out + '.png', '-q:v', '2', '-pix_fmt', 'yuvj444p', '-frames:v', '1', out + '.jpg']);
}
