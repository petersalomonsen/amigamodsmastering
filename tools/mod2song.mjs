#!/usr/bin/env node
// Convert a ProTracker module into a WebAssembly Music track:
//
//   faust/protracker/samples/<id>.ts   the 8-bit samples + sample headers (AssemblyScript)
//   tracks/<id>/song.js                patterns as readable ProTracker rows + order list
//   tracks/<id>/synth.ts               only written if it does not exist yet (it holds the mix/master)
//   wasmmusic.config.json              the track is added to "allsongs" (the app's song switcher)
//
// usage: node tools/mod2song.mjs "modules/mod.bolger mot klippen" comp-test "Bølger mot klippen" [--fade] [--year=1991]
//        node tools/mod2song.mjs "modules/beyond imagination.mod" beyond-imagination --config=tracks/beyond-imagination/convert.json
//
// --config: a JSON file with any of
//   title, year
//   samples: { "01": "name", ... }   names for song.js and the sample files (the module is not changed)
//   embeddedHits: [{ sample: "06", hits: [0.127, 0.243], play: "0B" }]
//       sounds recorded into a sample after its start (a drum sample with a percussion
//       figure in it): each hit, seconds into the sample at C-2, becomes a note of sample
//       `play` in an extra tracker column (after the module's four), on the row where
//       it sounded, at the channel's volume, unless the channel's next note had cut the
//       sample off before it. synth.ts then plays the drum and the figure separately.

import fs from 'node:fs';
import path from 'node:path';

const cli = process.argv.slice(2);
const fadeLoop = cli.includes('--fade');   // the song loops: play past the loop point and fade out
const configArg = cli.find((a) => a.startsWith('--config='));
const config = configArg ? JSON.parse(fs.readFileSync(configArg.slice(9), 'utf8')) : {};
const yearArg = cli.find((a) => a.startsWith('--year='));   // when the module was written, for the song header
const year = yearArg ? yearArg.slice(7) : (config.year || '');
const [modPath, id, titleArg] = cli.filter((a) => !a.startsWith('--'));
const title = titleArg || config.title;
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
for (const [k, v] of Object.entries(config.samples || {})) samples[parseInt(k, 16) - 1].name = v;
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
const patternCells = [];
for (let pat = 0; pat < numPatterns; pat++) {
    const rows = [];
    for (let row = 0; row < 64; row++) {
        const cells = [];
        for (let ch = 0; ch < 4; ch++) {
            const o = 1084 + pat * 1024 + row * 16 + ch * 4;
            cells.push(cellText(d.subarray(o, o + 4)));
        }
        rows.push(cells);
    }
    patternCells.push(rows);
}
if (config.embeddedHits) addEmbeddedHits(config.embeddedHits);
const patterns = patternCells.map((rows) => {
    const width = Math.max(...rows.map((cells) => cells.length));
    return rows.map((cells) => [...cells, ...new Array(width - cells.length).fill('--- 00 000')].join(' | '));
});

/**
 * The embedded hits as notes in extra columns. Walks the song like the replayer
 * (speed, BPM, Bxx, Dxx) to know when each row starts, each channel's sample and
 * volume, and when the channel's next note cuts the sample off.
 */
function addEmbeddedHits(specs) {
    const cell = (pat, row, ch) => d.subarray(1084 + pat * 1024 + row * 16 + ch * 4, 1084 + pat * 1024 + row * 16 + ch * 4 + 4);
    const fields = (b) => ({ period: ((b[0] & 0x0F) << 8) | b[1], sample: (b[0] & 0xF0) | (b[2] >> 4), cmd: b[2] & 0x0F, param: b[3] });
    const tickSeconds = (bpm) => (Math.floor(1773447 / bpm) + 1) / 709379;
    // pass 1: the rows in play order, with their start times, and the notes per channel
    const rows = [];
    const notes = [[], [], [], []];
    const chSample = [0, 0, 0, 0], chVol = [0, 0, 0, 0];
    let pos = 0, row = 0, time = 0, speed = 6, bpm = 125;
    const seen = new Set();
    while (pos < order.length && !seen.has(pos * 64 + row)) {
        seen.add(pos * 64 + row);
        const pat = order[pos];
        const f = [0, 1, 2, 3].map((ch) => fields(cell(pat, row, ch)));
        let nextPos = pos + 1, breakRow = 0, jump = false, newBpm = 0;
        for (const c of f) {
            if (c.cmd === 0xF && c.param) { if (c.param < 32) speed = c.param; else newBpm = c.param; }
            else if (c.cmd === 0xB) { nextPos = c.param; jump = true; }
            else if (c.cmd === 0xD) { breakRow = (c.param >> 4) * 10 + (c.param & 15); jump = true; }
        }
        const vols = [];
        f.forEach((c, ch) => {
            if (c.sample) { chSample[ch] = c.sample; chVol[ch] = samples[c.sample - 1].volume; }
            if (c.cmd === 0xC) chVol[ch] = Math.min(64, c.param);
            vols.push(chVol[ch]);   // the volume the row starts with, after its tick-0 commands
            if (c.cmd === 0xA) chVol[ch] = Math.max(0, Math.min(64, chVol[ch] + ((c.param >> 4) - (c.param & 15)) * (speed - 1)));
            if (c.cmd === 0xE && (c.param >> 4) === 0xA) chVol[ch] = Math.min(64, chVol[ch] + (c.param & 15));
            if (c.cmd === 0xE && (c.param >> 4) === 0xB) chVol[ch] = Math.max(0, chVol[ch] - (c.param & 15));
            if (c.period && c.cmd !== 3 && c.cmd !== 5) notes[ch].push({ time, period: c.period, sample: chSample[ch], i: rows.length });
        });
        rows.push({ time, pat, row, vols });
        time += tickSeconds(bpm) + (speed - 1) * tickSeconds(newBpm || bpm);
        if (newBpm) bpm = newBpm;
        row++;
        if (row >= 64 || jump) { row = jump ? breakRow : 0; pos = nextPos; }
    }
    // pass 2: the hits that sounded, as cells per pattern row (the same for every time the pattern plays)
    const placed = new Map();   // "pat:row" -> Map(play order index -> cells)
    const bySample = new Map(specs.map((s) => [parseInt(s.sample, 16), s]));
    let total = 0, cut = 0;
    notes.forEach((list, ch) => list.forEach((n, k) => {
        const spec = bySample.get(n.sample);
        if (!spec) return;
        const next = list[k + 1];
        const rate = n.period / 428;   // the sample plays slower on a lower note: its hits come later
        for (const h of spec.hits) {
            const t = n.time + h * rate;
            let i = n.i;
            while (i + 1 < rows.length && Math.abs(rows[i + 1].time - t) < Math.abs(rows[i].time - t)) i++;
            total++;
            if ((next && next.i <= i) || rows[i].vols[ch] === 0) { cut++; continue; }
            const r = rows[i];
            const noteIdx = PERIODS.indexOf(n.period);
            const text = `${NOTES[noteIdx % 12]}${Math.floor(noteIdx / 12) + 1} ${spec.play.toUpperCase().padStart(2, '0')} C${hex(r.vols[ch], 2)}`;
            const key = `${r.pat}:${r.row}`;
            if (!placed.has(key)) placed.set(key, new Map());
            const at = placed.get(key);
            if (!at.has(i)) at.set(i, []);
            at.get(i).push(text);
        }
    }));
    // a pattern plays the same every time: report hits that differ between its plays
    const plays = new Map();
    rows.forEach((r, i) => { const k = `${r.pat}:${r.row}`; if (!plays.has(k)) plays.set(k, []); plays.get(k).push(i); });
    let conflicts = 0;
    for (const [key, at] of placed) {
        const versions = new Set(plays.get(key).map((i) => (at.get(i) || []).join(',')));
        if (versions.size > 1) { conflicts++; console.warn(`embedded hits: pattern ${key.replace(':', ' row ')} differs between its plays: ${[...versions].map((v) => v || '(none)').join(' / ')}; using the first`); }
        const [pat, row] = key.split(':').map(Number);
        const cells = at.get(plays.get(key).find((i) => at.has(i)));
        patternCells[pat][row].push(...cells);
    }
    console.log(`embedded hits: ${total - cut} of ${total} sounded (${cut} cut off by the next note), in ${placed.size} rows${conflicts ? `, ${conflicts} conflicts` : ''}`);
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
    `// Peter J. Salomonsen${year ? ', ' + year : ''}. Converted from the ProTracker module ${path.basename(modPath)}.`,
    '//',
    '// The patterns below are the original module data, one line per row and one',
    '// cell per channel: note, sample (hex), effect (hex), as ProTracker shows them.',
    '// Edit them like a tracker. The playback engine is faust/protracker/engine.ts,',
    '// driven from synth.ts; the runtime at the bottom walks the order list.',
    ...(config.embeddedHits ? [
        '//',
        '// Columns after the fourth are not in the module: they are parts sequenced for',
        '// this remaster (see the track\'s convert.json). With the original samples they',
        '// play nothing, as the module\'s samples have those sounds recorded in.',
    ] : []),
    '',
    'setBPM(60); // one beat = one second: tempo comes from the Fxx commands in the patterns',
    '',
    ...(config.instruments ? [
        '// The instrument list (the app\'s dropdown, for playing along on a MIDI keyboard):',
        `// MIDI channels 0-${config.instruments.tracker - 1} are the tracker columns (the song plays them), then`,
        '// one channel per instrument (synth.ts, LiveChannel). Drums play at the',
        '// module\'s pitch on middle C (C4).',
        ...Array.from({ length: config.instruments.tracker }, (_, i) => `addInstrument('tracker ${i + 1}');`),
        ...config.instruments.live.map((n) => `addInstrument(${JSON.stringify(n).replace(/"/g, "'")});`),
        '',
    ] : []),
    'const samples = {',
    ...samples.map((s, i) => (s.length || (config.samples || {})[hex(i + 1, 2)] ? `    0x${hex(i + 1, 2)}: ${JSON.stringify(s.name)},` : null)).filter(Boolean),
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
const appConfig = fs.existsSync(configPath) ? JSON.parse(fs.readFileSync(configPath, "utf8")) : { allsongs: [] };
const entry = {
    name: title || name,
    songfilename: `tracks/${id}/song.js`,
    synthfilename: `tracks/${id}/synth.ts`,
};
const existing = appConfig.allsongs.findIndex((s) => s.songfilename === entry.songfilename && s.synthfilename === entry.synthfilename);
if (existing >= 0) appConfig.allsongs[existing] = { ...appConfig.allsongs[existing], ...entry };
else appConfig.allsongs.push(entry);
if (!appConfig.songfilename) Object.assign(appConfig, { name: entry.name, songfilename: entry.songfilename, synthfilename: entry.synthfilename });
fs.writeFileSync(configPath, JSON.stringify(appConfig, null, 2) + '\n');

console.log(`${name}: ${numPatterns} patterns, order ${order.join(',')}, ${sampleBytes.length} sample bytes`);
console.log(`wrote ${path.relative(root, samplesPath)}, tracks/${id}/song.js${fs.existsSync(synthPath) ? '' : ', synth.ts'}`);
