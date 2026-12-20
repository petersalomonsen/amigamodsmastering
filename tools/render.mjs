#!/usr/bin/env node
// Render a track offline through the same song compiler, AssemblyScript build
// and wasm render loop the WebAssembly Music app uses, and write a WAV.
//
//   node tools/render.mjs comp-test [out.wav] [--tail 0] [--synth other-synth.ts] [--song other-song.js] [--target streaming|apple|club] [--auto [--max-gr 3]]
//
// Needs a checkout of the app: JAVASCRIPTMUSIC=/path/to/javascriptmusic
// (default: ../javascriptmusic next to this repo).

import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const app = path.resolve(process.env.JAVASCRIPTMUSIC || path.join(root, '..', 'javascriptmusic'));
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : dflt; };
const positional = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const [id, outArg] = positional;
if (!id) { console.error('usage: node tools/render.mjs <track-id> [out.wav]'); process.exit(2); }
const rate = Number(opt('rate', 44100));
// the headless build compiles environment.ts as-is, where SAMPLERATE is 44100
if (rate !== 44100) { console.error('only 44100 Hz: the headless synth build has SAMPLERATE = 44100 compiled in'); process.exit(2); }
const tail = Number(opt('tail', 0));
const out = outArg || path.join(root, 'renders', `${id}.wav`);

const { compileSong } = await import(path.join(app, 'wasmaudioworklet/midisequencer/songcompiler.js'));
const { buildSynthWasm } = await import(path.join(app, 'tools/instrumenttest/headless.mjs'));
const { renderSong } = await import(path.join(app, 'wasmaudioworklet/audioprobe/songrender.js'));
const { analyzeMix, formatMixReport, resolveTarget } = await import(path.join(app, 'wasmaudioworklet/audioprobe/mixanalysis.js'));

// every .ts under faust/ is importable as ../faust/<path>, like in the app
const synthPath = opt('synth', path.join(root, 'tracks', id, 'synth.ts'));   // --synth: render with another mix
const files = { 'mixes/midi.mix.ts': fs.readFileSync(synthPath, 'utf8') };
const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (e.name.endsWith('.ts')) files[path.relative(root, p)] = fs.readFileSync(p, 'utf8');
    }
};
walk(path.join(root, 'faust'));

const target = resolveTarget({ target: opt('target', 'streaming') });
let t = Date.now();
const songPath = opt('song', path.join(root, 'tracks', id, 'song.js'));   // --song: another sequence
const songSource = fs.readFileSync(songPath, 'utf8');
const events = await compileSong(songSource);

// A synth build that maps samples to patches (setup.patchForSample) plays any
// sample it does not map on the original Paula voice, with the module's sample
// data. Warn about every sample number the patterns use without a patch.
{
    const synthSource = files['mixes/midi.mix.ts'];
    const mapped = new Set([...synthSource.matchAll(/patchForSample\[0x([0-9A-Fa-f]+)\]\s*=/g)].map(m => parseInt(m[1], 16)));
    if (mapped.size) {
        const used = new Map();   // sample -> first "pattern p row r ch c"
        for (const m of songSource.matchAll(/patterns\[(\d+)\] = `\n([\s\S]*?)`/g)) {
            m[2].trim().split('\n').forEach((line, row) => line.split('|').forEach((cell, ch) => {
                const sm = cell.trim().match(/^\S{3} ([0-9A-Fa-f]{2}) /);
                const smp = sm ? parseInt(sm[1], 16) : 0;
                if (smp && !used.has(smp)) used.set(smp, `pattern ${m[1]} row ${row} ch ${ch}`);
            }));
        }
        for (const [smp, where] of used) if (!mapped.has(smp))
            console.error(`WARNING: sample ${smp.toString(16).toUpperCase().padStart(2, '0')} has no patch in ${path.relative(root, synthPath)} (first used ${where}): it plays on the original Paula voice`);
    }
}
console.error(`song: ${events.length} events in ${Date.now() - t} ms`);

async function renderAndMeasure(synthSource) {
    let t = Date.now();
    const { bytes } = buildSynthWasm({ ...files, 'mixes/midi.mix.ts': synthSource });
    console.error(`synth: ${bytes.length} bytes wasm in ${Date.now() - t} ms`);
    t = Date.now();
    const r = await renderSong(bytes, events, { sampleRate: rate, tailSeconds: tail });
    console.error(`render: ${(r.left.length / rate).toFixed(2)} s in ${Date.now() - t} ms`);
    return { r, a: analyzeMix(r.left, r.right, { sampleRate: rate, bpm: 60, songSeconds: r.songSeconds }) };
}

// How much the master turns loud passages down: 50 ms RMS of the mastered
// render against the unmastered one (mastering bypassed) times the input gain.
function gainReduction(post, pre, gainDb) {
    const w = Math.round(rate * 0.05), m = Math.floor(Math.min(post.left.length, pre.left.length) / w);
    const g = 10 ** (gainDb / 20), A = [], B = [];
    for (let i = 0; i < m; i++) {
        let ea = 0, eb = 0;
        for (let j = i * w; j < (i + 1) * w; j++) {
            ea += post.left[j] ** 2 + post.right[j] ** 2;
            eb += pre.left[j] ** 2 + pre.right[j] ** 2;
        }
        A.push(Math.sqrt(ea / w)); B.push(Math.sqrt(eb / w) * g);
    }
    const loudest = Math.max(...B);
    const gr = [];
    for (let i = 0; i < m; i++) if (B[i] > loudest * 10 ** (-30 / 20)) gr.push(20 * Math.log10((B[i] + 1e-9) / (A[i] + 1e-9)));
    gr.sort((x, y) => x - y);
    return { median: gr[Math.floor(gr.length / 2)], p95: gr[Math.floor(gr.length * 0.95)] };
}

// --auto: converge mastering.gainDb and mastering.limiterCeilingDb in synth.ts on
// the target by render + measure (what the app's auto_master does), then write them back.
// --max-gr <dB> (default 3): stop raising the level when the master turns the loud
// passages (95th percentile) down by more than this; such a track ends up quieter
// than the target instead of squashed.
let synthSource = files['mixes/midi.mix.ts'];
let { r, a } = await renderAndMeasure(synthSource);
if (args.includes('--auto')) {
    const maxGr = Number(opt('max-gr', 3));
    const field = (name) => Number((synthSource.match(new RegExp(`mastering\\.${name} = (-?[\\d.]+);`)) || [])[1]);
    const setField = (name, v) => {
        const line = `    mastering.${name} = ${v.toFixed(1)};`;
        const re = new RegExp(`^    mastering\\.${name} = -?[\\d.]+;$`, 'm');
        synthSource = re.test(synthSource) ? synthSource.replace(re, line)
            : synthSource.replace('    // --- end mastering ---', `${line}\n    // --- end mastering ---`);
    };
    // reference: the same filters, no compressor (1:1) and 20 dB less gain so the limiter never acts
    const reference = () => synthSource.replace(/^    mastering\.processOutputline\(\);$/m,
        `    mastering.compRatio = 1; mastering.gainDb = ${(field('gainDb') || 0) - 20};\n    mastering.processOutputline();`);
    const refGainDb = (field('gainDb') || 0) - 20;
    const pre = (await renderAndMeasure(reference())).r;
    let gr;
    for (let round = 1; round <= 8; round++) {
        gr = gainReduction(r, pre, (field('gainDb') || 0) - refGainDb);
        const dl = target.lufs - a.integratedLufs;
        const over = a.truePeakDb - target.truePeakDb;
        console.error(`round ${round}: ${a.integratedLufs.toFixed(1)} LUFS, true peak ${a.truePeakDb.toFixed(1)} dBTP, gain reduction median ${gr.median.toFixed(1)} / 95% ${gr.p95.toFixed(1)} dB`);
        let step = 0;
        if (gr.p95 > maxGr + 0.3) step = maxGr - gr.p95;                       // too squashed: back off
        else if (dl < -0.4) step = dl;                                           // too loud
        else if (dl > 0.4 && gr.p95 < maxGr - 0.3) step = Math.min(dl, maxGr - gr.p95);   // louder, within the budget
        if (step === 0 && over <= 0) break;
        if (step !== 0) setField('gainDb', (field('gainDb') || 0) + step);
        if (over > 0) setField('limiterCeilingDb', (field('limiterCeilingDb') || -1.2) - over - 0.2);
        ({ r, a } = await renderAndMeasure(synthSource));
    }
    gr = gainReduction(r, pre, (field('gainDb') || 0) - refGainDb);
    if (!opt('synth')) fs.writeFileSync(synthPath, synthSource);
    console.error(`mastering: gainDb ${field('gainDb')}, limiterCeilingDb ${field('limiterCeilingDb')}, gain reduction median ${gr.median.toFixed(1)} / 95% ${gr.p95.toFixed(1)} dB${opt('synth') ? '' : ` (written to ${path.relative(root, synthPath)})`}`);
}
const left = r.left, right = r.right;

// 32-bit float WAV
const n = left.length;
const buf = Buffer.alloc(44 + n * 8);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 8, 4); buf.write('WAVE', 8);
buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(3, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 8, 28); buf.writeUInt16LE(8, 32); buf.writeUInt16LE(32, 34);
buf.write('data', 36); buf.writeUInt32LE(n * 8, 40);
let peak = 0;
for (let i = 0; i < n; i++) {
    buf.writeFloatLE(left[i], 44 + i * 8);
    buf.writeFloatLE(right[i], 48 + i * 8);
    peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
}
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, buf);
console.error(`wrote ${out} (peak ${(20 * Math.log10(peak || 1e-9)).toFixed(1)} dBFS)`);

// the app's mastering measurement (probe_mix): loudness, true peak, spectrum, stereo
console.log(formatMixReport(a, target));
// mono fold-down: how much quieter (L+R)/2 plays than the stereo mix (0 = fully mono-safe)
const mono = left.map((x, i) => (x + right[i]) * 0.5);
const am = analyzeMix(mono, mono, { sampleRate: rate, bpm: 60, songSeconds: r.songSeconds });
console.log(`mono fold-down: ${(am.integratedLufs - a.integratedLufs).toFixed(1)} LU (mono speaker / phone / summed car channel)`);
