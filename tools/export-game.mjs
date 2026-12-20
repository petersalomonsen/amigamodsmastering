#!/usr/bin/env node
// Export Sonic Dreams for a game: the synth (synth.ts + faust/) as a wasm
// library (shortmessage / fillSampleBuffer / samplebuffer, no song inside,
// SAMPLERATE from the host) and the song as named sections of MIDI, in the
// game-music-v1 format of MM-Experiments' game-music engine.
//
//   node tools/export-game.mjs <out dir> [--name sonic-dreams] [--track sonic-dreams]
//
// Needs a checkout of the app: JAVASCRIPTMUSIC=/path/to/javascriptmusic
// (default: ../javascriptmusic next to this repo).
//
// A section is a run of order positions (SECTIONS below). The game loops a
// section while the player stays in its part of a level and switches at a bar
// line, so each section must work on its own, entered at any row:
//
// - every row goes out at the row's own time (song.js sends it one row early;
//   the game's sequencer already delivers each block's events before the
//   block is rendered), so entering a section mid-way starts on the right row;
// - every row carries its tempo (CC 116-118). A row that does not follow the
//   previous one (a loop, a switch) is a jump for the replayer, which then
//   resets and takes that tempo, as when seeking in the app;
// - only the replayer's row data is exported (channel 0 control changes): the
//   note-ons on channels 0-3 are for the app's note display, and the volume
//   (CC 7) is the game's to set (channelVolumes).
//
// The rows come from song.js's own ProTracker runtime (first pass), so speed
// and tempo commands, pattern breaks and delays time out exactly as in the app.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const app = path.resolve(process.env.JAVASCRIPTMUSIC || path.join(root, '..', 'javascriptmusic'));
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : dflt; };
const outDir = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!outDir) { console.error('usage: node tools/export-game.mjs <out dir> [--name sonic-dreams] [--track sonic-dreams]'); process.exit(2); }
const track = opt('track', 'sonic-dreams');
const name = opt('name', track);

// Order positions per section (song.js: order = [0, 1, 2, 3, 2, 3, 4, 5, 6, 7,
// 8, 9, 10, 11, 12, 13, 14, 15, 6]). Positions 4-5 repeat 2-3 and are left out.
const SECTIONS = [
    ['intro', [0]],                 // solo piano, its own slower tempo
    ['build', [1]],                 // the pads and the synth come in
    ['grooveA', [2, 3]],            // the drums: the first groove
    ['grooveB', [6, 7]],            // patterns 4-5
    ['breakdown', [8, 9]],          // the 12-row break into pattern 7
    ['partF', [10, 11]],            // patterns 8-9
    ['partG', [12, 13, 14]],        // patterns 10-12
    ['climax', [15, 16, 17]],       // patterns 13-15, the lead
    ['outro', [18]],                // pattern 6 to the end
];

// --- the rows, from the song's own runtime -------------------------------
const songPath = path.join(root, 'tracks', track, 'song.js');
const song = fs.readFileSync(songPath, 'utf8');
const marker = 'const fadeStart = loopTime';
if (!song.includes(marker)) throw new Error(`${songPath}: ProTracker runtime not found (expected "${marker}")`);
const instrumented = song.replace(marker, `globalThis.__rows = rows; globalThis.__end = time; ${marker}`);
const stubs = {
    setBPM() {}, loopHere() {}, addInstrument() {},
    waitForBeat: async () => {},
    createTrack: () => ({ output: { sendMessage() {} } }),
};
await new Function(...Object.keys(stubs), `return (async () => {\n${instrumented}\n})();`)(...Object.values(stubs));
const rows = globalThis.__rows;
const songEnd = globalThis.__end;
if (!Array.isArray(rows) || rows.length === 0) throw new Error('no rows from the runtime');

const instruments = [...song.matchAll(/addInstrument\('([^']+)'\)/g)].map((m) => m[1]);
const ms = (seconds) => Math.round(seconds * 1000 * 100) / 100;   // setBPM(60): a beat is a second

const sections = {};
for (const [section, positions] of SECTIONS) {
    const idx = rows.map((r, i) => (positions.includes(r.pos) ? i : -1)).filter((i) => i >= 0);
    if (idx.length === 0) throw new Error(`${section}: no rows at positions ${positions}`);
    for (let k = 1; k < idx.length; k++) {
        if (idx[k] !== idx[k - 1] + 1) throw new Error(`${section}: positions ${positions} are not consecutive`);
    }
    const first = idx[0], last = idx.at(-1);
    const start = rows[first].time;
    const end = last + 1 < rows.length ? rows[last + 1].time : songEnd;
    const events = [];
    for (const i of idx) {
        const r = rows[i];
        const t = ms(r.time - start);
        events.push([t, 0xb0, 116, r.bpm & 0x7f], [t, 0xb0, 117, r.bpm >> 7], [t, 0xb0, 118, r.speed]);
        r.cells.forEach(({ note, sample, cmd, param }, c) => {
            const cc = 20 + c * 5;
            if (note) events.push([t, 0xb0, cc, note]);
            if (sample) events.push([t, 0xb0, cc + 1, sample]);
            if (cmd) events.push([t, 0xb0, cc + 2, cmd]);
            if (param >> 4) events.push([t, 0xb0, cc + 3, param >> 4]);
            if (param & 0xf) events.push([t, 0xb0, cc + 4, param & 0xf]);
        });
        events.push([t, 0xb0, 119, i & 0x7f]);
    }
    sections[section] = { lengthMs: ms(end - start), channels: { 0: events } };
}
const order = SECTIONS.map(([s]) => s);

// The four tracker channels at full volume (CC 7 per channel scales them).
const channelVolumes = { 0: 127, 1: 127, 2: 127, 3: 127 };
// Bars for switching: 125 BPM, 4 rows a beat at speed 6 (the intro is slower).
const bpm = 125;

// --- the synth wasm: the app's AssemblyScript scaffold with this synth.ts and
// every faust/ module, SAMPLERATE imported from the host (44.1 or 48 kHz).
const synth1 = path.join(app, 'wasmaudioworklet', 'synth1');
const build = fs.mkdtempSync(path.join(os.tmpdir(), 'sonic-export-'));
fs.cpSync(path.join(synth1, 'assembly'), path.join(build, 'assembly'), { recursive: true });
fs.writeFileSync(path.join(build, 'assembly/environment.ts'), 'export declare const SAMPLERATE: f32;\n');
fs.writeFileSync(path.join(build, 'assembly/mixes/midi.mix.ts'),
    fs.readFileSync(path.join(root, 'tracks', track, 'synth.ts'), 'utf8'));
const copyTs = (from, to) => {
    for (const e of fs.readdirSync(from, { withFileTypes: true })) {
        const src = path.join(from, e.name), dst = path.join(to, e.name);
        if (e.isDirectory()) copyTs(src, dst);
        else if (e.name.endsWith('.ts')) { fs.mkdirSync(to, { recursive: true }); fs.copyFileSync(src, dst); }
    }
};
copyTs(path.join(root, 'faust'), path.join(build, 'assembly/faust'));
const wasmPath = path.join(build, `${name}.wasm`);
execFileSync('npx', ['asc', path.join(build, 'assembly/midi/midisynth.ts'),
    '--runtime', 'stub', '-o', wasmPath, '-Ospeed'], { cwd: synth1, stdio: 'inherit' });
const wasm = fs.readFileSync(wasmPath);
fs.rmSync(build, { recursive: true, force: true });

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, `${name}.wasm`), wasm);
fs.writeFileSync(path.join(outDir, `${name}.json`),
    JSON.stringify({ format: 'game-music-v1', bpm, beatsPerBar: 4, instruments, channelVolumes, order, sections }));
const summary = order.map((s) => `${s} ${(sections[s].lengthMs / 1000).toFixed(1)}s`).join(', ');
console.log(`${name}.wasm ${wasm.length} bytes; ${name}.json: ${summary}`);
