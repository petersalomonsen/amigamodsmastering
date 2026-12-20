#!/usr/bin/env node
// Convert a ProTracker module into a WebAssembly Music track:
//
//   faust/protracker/samples/<id>.ts   the 8-bit samples + sample headers (AssemblyScript)
//   tracks/<id>/song.js                patterns as readable ProTracker rows + order list
//   tracks/<id>/synth.ts               only written if it does not exist yet (it holds the mix/master)
//   wasmmusic.config.json              the track is added to "allsongs" (the app's song switcher)
//
// usage: node tools/mod2song.mjs "modules/mod.bolger mot klippen" comp-test "Bølger mot klippen" [--fade]

import fs from 'node:fs';
import path from 'node:path';

const cli = process.argv.slice(2);
const fadeLoop = cli.includes('--fade');   // the song loops: play past the loop point and fade out
const [modPath, id, title] = cli.filter((a) => a !== '--fade');
if (!modPath || !id) {
    console.error('usage: node tools/mod2song.mjs <module> <track-id> [title]');
    process.exit(2);
}
const repo = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const root = process.env.OUT_ROOT ? path.resolve(process.env.OUT_ROOT) : repo;   // OUT_ROOT: write somewhere else (tests)
const d = fs.readFileSync(modPath);
if (d.toString('latin1', 1080, 1084) !== 'M.K.') throw new Error(`${modPath}: not a 4-channel M.K. module`);

const PERIODS = [
    856, 808, 762, 720, 678, 640, 604, 570, 538, 508, 480, 453,
    428, 404, 381, 360, 339, 320, 302, 285, 269, 254, 240, 226,
    214, 202, 190, 180, 170, 160, 151, 143, 135, 127, 120, 113];
const NOTES = ['C-', 'C#', 'D-', 'D#', 'E-', 'F-', 'F#', 'G-', 'G#', 'A-', 'A#', 'B-'];
const hex = (v, n) => v.toString(16).toUpperCase().padStart(n, '0');

// ---- header and samples (with pt2-clone's loader fixes)
const name = d.toString('latin1', 0, 20).replace(/\0.*$/s, '');
const samples = [];
for (let i = 0; i < 31; i++) {
    const o = 20 + i * 30;
    const s = {
        name: d.toString('latin1', o, o + 22).replace(/\0.*$/s, '').trimEnd(),
        length: d.readUInt16BE(o + 22) * 2,
        finetune: d[o + 24] & 0xF,
        volume: Math.min(d[o + 25], 64),
        loopStart: d.readUInt16BE(o + 26) * 2,
        loopLength: d.readUInt16BE(o + 28) * 2,
    };
    if (s.loopLength < 2) s.loopLength = 2;
    if (s.length > 0 && s.loopLength > 2 && s.loopStart + s.loopLength > s.length) {
        // pt2: loop overflow fix
        const over = s.loopStart + s.loopLength - s.length;
        if (s.loopStart - over >= 0) s.loopStart -= over;
        else { s.loopStart = 0; s.loopLength = 2; }
    }
    samples.push(s);
}
const songLength = d[950];
const order = [...d.subarray(952, 952 + songLength)];
const numPatterns = Math.max(...d.subarray(952, 1080)) + 1;
let p = 1084 + numPatterns * 1024;
const sampleBytes = [];
for (const s of samples) {
    s.offset = sampleBytes.length;
    const data = [...d.subarray(p, p + s.length)].map((b) => (b << 24) >> 24);
    if (data.length < s.length) data.push(...new Array(s.length - data.length).fill(0));
    // pt2: clear the first word of one-shot samples (Paula loops it afterwards)
    if (s.length >= 2 && s.loopStart + s.loopLength <= 2) { data[0] = 0; data[1] = 0; }
    sampleBytes.push(...data);
    p += s.length;
}

// ---- patterns as ProTracker text rows
const cellText = (b) => {
    const period = ((b[0] & 0x0F) << 8) | b[1];
    const sample = (b[0] & 0xF0) | (b[2] >> 4);
    const cmd = b[2] & 0x0F;
    const param = b[3];
    let note = '---';
    if (period) {
        const idx = PERIODS.indexOf(period);
        if (idx < 0) throw new Error(`period ${period} is not on the ProTracker note table`);
        note = NOTES[idx % 12] + (Math.floor(idx / 12) + 1);
    }
    return `${note} ${hex(sample, 2)} ${hex(cmd, 1)}${hex(param, 2)}`;
};
const patterns = [];
for (let pat = 0; pat < numPatterns; pat++) {
    const rows = [];
    for (let row = 0; row < 64; row++) {
        const cells = [];
        for (let ch = 0; ch < 4; ch++) {
            const o = 1084 + pat * 1024 + row * 16 + ch * 4;
            cells.push(cellText(d.subarray(o, o + 4)));
        }
        rows.push(cells.join(' | '));
    }
    patterns.push(rows);
}

// ---- faust/protracker/samples/<id>.ts
const stem = id.replace(/[^a-z0-9]/gi, '');
const samplesTs = [
    `// ${name}: samples converted from ${path.basename(modPath)} by tools/mod2song.mjs. Do not edit.`,
    '',
    '// Per sample 1..31: offset, length, finetune, volume, loop start, loop length (bytes)',
    'export const SAMPLE_INFO: StaticArray<i32> = [',
    ...samples.map((s, i) => `    ${s.offset}, ${s.length}, ${s.finetune}, ${s.volume}, ${s.loopStart}, ${s.loopLength}, // ${hex(i + 1, 2)} ${s.name}`),
    '];',
    '',
    `export const SAMPLE_DATA: StaticArray<i8> = [`,
];
for (let i = 0; i < sampleBytes.length; i += 64) samplesTs.push(sampleBytes.slice(i, i + 64).join(',') + ',');
samplesTs.push('];', '');
const samplesPath = path.join(root, 'faust', 'protracker', 'samples', `${stem}.ts`);
fs.mkdirSync(path.dirname(samplesPath), { recursive: true });
fs.writeFileSync(samplesPath, samplesTs.join('\n'));
// the headers alone, for synth builds that must not contain the sample data
const infoTs = [
    `// ${name}: sample headers only (no sample data) from ${path.basename(modPath)}, by tools/mod2song.mjs. Do not edit.`,
    '// The replayer needs the lengths and loops to run the module\'s logic; the synth',
    '// builds use this file, so no sample bytes end up in their wasm.',
    '',
    ...samplesTs.slice(2, samplesTs.indexOf('export const SAMPLE_DATA: StaticArray<i8> = [') - 1),
    '',
];
fs.writeFileSync(path.join(path.dirname(samplesPath), `${stem}-info.ts`), infoTs.join('\n'));

// ---- tracks/<id>/song.js
const runtime = fs.readFileSync(path.join(repo, 'tools', 'protracker-runtime.js'), 'utf8');
const songJs = [
    `// ${title || name}`,
    `// Peter J. Salomonsen, 1993. Converted from the ProTracker module ${path.basename(modPath)}.`,
    '//',
    '// The patterns below are the original module data, one line per row and one',
    '// cell per channel: note, sample (hex), effect (hex), as ProTracker shows them.',
    '// Edit them like a tracker. The playback engine is faust/protracker/engine.ts,',
    '// driven from synth.ts; the runtime at the bottom walks the order list.',
    '',
    'setBPM(60); // one beat = one second: tempo comes from the Fxx commands in the patterns',
    '',
    'const samples = {',
    ...samples.map((s, i) => (s.length ? `    0x${hex(i + 1, 2)}: ${JSON.stringify(s.name)},` : null)).filter(Boolean),
    '};',
    '',
    'const patterns = [];',
    ...patterns.flatMap((rows, i) => [
        '',
        `patterns[${i}] = \``,
        ...rows,
        '`;',
    ]),
    '',
    `const order = [${order.join(', ')}];`,
    '',
    fadeLoop
        ? 'await playModule({ patterns, order, speed: 6, bpm: 125, fade: { after: 2, seconds: 6 }, outroSeconds: 3 });'
        : 'await playModule({ patterns, order, speed: 6, bpm: 125, outroSeconds: 3 });',
    'loopHere();',
    '',
    runtime.trimEnd(),
    '',
].join('\n');
const trackDir = path.join(root, 'tracks', id);
fs.mkdirSync(trackDir, { recursive: true });
fs.writeFileSync(path.join(trackDir, 'song.js'), songJs);

// ---- tracks/<id>/synth.ts (template; kept if it exists)
const synthPath = path.join(trackDir, 'synth.ts');
if (!fs.existsSync(synthPath)) {
    const template = fs.readFileSync(path.join(repo, 'tools', 'synth-template.ts'), 'utf8');
    fs.writeFileSync(synthPath, template.replaceAll('SAMPLES_STEM', stem));
}

// ---- wasmmusic.config.json: register in the song switcher
const configPath = path.join(root, 'wasmmusic.config.json');
const config = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, 'utf8')) : { allsongs: [] };
const entry = {
    name: title || name,
    songfilename: `tracks/${id}/song.js`,
    synthfilename: `tracks/${id}/synth.ts`,
};
const existing = config.allsongs.findIndex((s) => s.songfilename === entry.songfilename);
if (existing >= 0) config.allsongs[existing] = { ...config.allsongs[existing], ...entry };
else config.allsongs.push(entry);
if (!config.songfilename) Object.assign(config, { name: entry.name, songfilename: entry.songfilename, synthfilename: entry.synthfilename });
fs.writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');

console.log(`${name}: ${numPatterns} patterns, order ${order.join(',')}, ${sampleBytes.length} sample bytes`);
console.log(`wrote ${path.relative(root, samplesPath)}, tracks/${id}/song.js${fs.existsSync(synthPath) ? '' : ', synth.ts'}`);
