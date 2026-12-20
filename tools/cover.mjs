// The cover, made in WebAssembly Music itself: the song editor showing the piano
// part (patterns[0] of song.js) over a frame of the starfield shader, with the
// title in neon. Writes artwork/cover.png and cover.jpg (3000×3000) and
// artwork/cover-preview.png (600×600).
//
//   node tools/cover.mjs [--time 2.5]
//
// Needs a checkout of the app at ../javascriptmusic (or set JAVASCRIPTMUSIC) with
// its dev server running (cd wasmaudioworklet && npm run serve, port 8080) and
// its dev dependencies installed (Playwright). The app's own shader canvas does
// not draw in headless Chrome, so the starfield frame comes from the app's shader
// harness (tools/shadertest/render.mjs) and is put behind the editor.
// Fonts (SIL Open Font License, in tools/fonts/): Monoton, VT323.
import fs from 'fs';
import path from 'path';
import os from 'os';
import { execFileSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const app = path.resolve(process.env.JAVASCRIPTMUSIC || path.join(root, '..', 'javascriptmusic'));
const worklet = path.join(app, 'wasmaudioworklet');
const { chromium } = await import(pathToFileURL(path.join(worklet, 'node_modules', 'playwright', 'index.mjs')));
const argi = process.argv.indexOf('--time');
const shaderTime = argi > 0 ? process.argv[argi + 1] : '2.5';
const URL_ = process.env.APP_URL || 'http://localhost:8080/';

const SIZE = 1000;          // CSS pixels; the cover is captured at 3× (3000×3000)
const FONT = 26;            // editor font size: one 4-channel row fills the width
const song = fs.readFileSync(path.join(root, 'tracks/sonic-dreams/song.js'), 'utf8');
const shader = path.join(root, 'shaders/shader_starfield.glsl');
const firstLine = song.split('\n').findIndex(l => l.startsWith('patterns[0] = `'));

// the starfield frame, square, at the cover's full size
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cover-'));
execFileSync('node', [path.join(app, 'tools/shadertest/render.mjs'), shader, '--time', shaderTime,
    '--size', `${SIZE * 3}x${SIZE * 3}`, '--energy', '0.3', '--outdir', tmp], { cwd: worklet, stdio: 'inherit' });
const bg = 'data:image/png;base64,' + fs.readFileSync(path.join(tmp, fs.readdirSync(tmp).find(f => f.endsWith('.png')))).toString('base64');
const font = f => fs.readFileSync(path.join(root, 'tools/fonts', f)).toString('base64');

const browser = await chromium.launch();

async function capture(dpr, shots) {
    const page = await (await browser.newContext({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: dpr })).newPage();
    // its own local repo, so nothing is cloned and the user's repos are untouched
    await page.goto(`${URL_}?gitrepo=cover-sonic-dreams.local`);
    await page.waitForFunction(() => document.querySelector('app-javascriptmusic')?.shadowRoot?.querySelector('#editor .CodeMirror'), { timeout: 60000 });
    await page.waitForFunction(() => typeof window.studioAgentRunTool === 'function', { timeout: 60000 });
    await page.evaluate((source) => window.studioAgentRunTool('set_song', { source }), song);
    await page.locator('app-javascriptmusic').locator('#syntheditortogglecheckbox').click();   // the song editor alone

    await page.evaluate(({ bg, font, line, mon, vt }) => {
        const r = document.querySelector('app-javascriptmusic').shadowRoot;
        r.querySelector('#glCanvas').style.display = 'none';
        Object.assign(document.body.style, { backgroundImage: `url(${bg})`, backgroundSize: 'cover', backgroundPosition: 'center' });
        const st = document.createElement('style');
        st.textContent = `.CodeMirror { font-size: ${font}px !important; line-height: 1.25 !important; }
            .cm-s-monokai.CodeMirror { background: rgba(0,0,0,0.25) !important; }
            .CodeMirror-cursor { display: none !important; }
            .toolbar, .subtoolbar, br, .footer, #timeindicator, #errormessages, wasmgit-ui { display: none !important; }
            .editors { top: 0 !important; bottom: 0 !important; margin: 0 !important; }
            .CodeMirror-gutters, .CodeMirror-gutter-wrapper { display: none !important; }
            .CodeMirror-sizer { margin-left: 0 !important; }`;
        r.appendChild(st);
        const cm = r.querySelector('#editor .CodeMirror').CodeMirror;
        cm.refresh();
        // centre a pattern row
        const w = cm.charCoords({ line: line + 1, ch: cm.getLine(line + 1).length }, 'local').left;
        const pad = Math.max(0, (cm.getWrapperElement().clientWidth - w) / 2);
        const s2 = document.createElement('style');
        s2.textContent = `.CodeMirror-lines { padding-left: ${pad}px !important; }`;
        r.appendChild(s2);
        cm.refresh();
        cm.scrollTo(0, cm.charCoords({ line, ch: 0 }, 'local').top);

        // the title: neon over a dark band, the artist at the bottom
        const ts = document.createElement('style');
        ts.textContent = `@font-face { font-family: Mon; src: url(data:font/ttf;base64,${mon}); }
            @font-face { font-family: VT; src: url(data:font/ttf;base64,${vt}); }
            #cover { position: fixed; inset: 0; z-index: 99999; pointer-events: none; }
            #cover .band { position: absolute; left: 0; right: 0; top: 30%; height: 33%;
                background: linear-gradient(transparent, rgba(0,0,6,0.82) 18%, rgba(0,0,6,0.82) 82%, transparent); }
            #cover .t { position: absolute; width: 100%; text-align: center; font-family: Mon; font-size: 150px;
                color: #fff2c8; letter-spacing: 0.02em;
                text-shadow: 0 0 4px #ffd27a, 0 0 14px #ffb030, 0 0 32px #ff8a00, 0 0 70px #ff6a00; }
            #cover .s { position: absolute; width: 100%; text-align: center; font-family: VT; font-size: 54px;
                color: #bff4ff; letter-spacing: 0.12em; background: rgba(0,0,6,0.75); padding: 6px 0;
                text-shadow: 0 0 6px #3fdcff, 0 0 18px #00aaff; }`;
        document.head.appendChild(ts);
        const d = document.createElement('div');
        d.id = 'cover';
        d.innerHTML = `<div class="band"></div><div class="t" style="top:33%">SONIC</div>
            <div class="t" style="top:46%">DREAMS</div><div class="s" style="top:89.5%">PETER SALOMONSEN</div>`;
        document.body.appendChild(d);
    }, { bg, font: FONT, line: firstLine, mon: font('Monoton-Regular.ttf'), vt: font('VT323-Regular.ttf') });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1500);
    for (const s of shots) await page.screenshot({ path: path.join(root, 'artwork', s.file), type: s.type, quality: s.quality });
    // leave no local repo behind in this browser profile
    await page.evaluate(async () => { try { await (await navigator.storage.getDirectory()).removeEntry('cover-sonic-dreams.local', { recursive: true }); } catch (e) { } });
}

fs.mkdirSync(path.join(root, 'artwork'), { recursive: true });
await capture(3, [{ file: 'cover.png', type: 'png' }, { file: 'cover.jpg', type: 'jpeg', quality: 92 }]);
await capture(0.6, [{ file: 'cover-preview.png', type: 'png' }]);
await browser.close();
fs.rmSync(tmp, { recursive: true, force: true });
console.log('wrote artwork/cover.png, cover.jpg (3000×3000), cover-preview.png (600×600)');
