// One instrument's part of a song, on its own: a song.js that plays only the
// notes of the given samples (everything else blanked, tempo and flow commands
// kept), and a list of those notes as the replayer plays them.
//
//   node tools/isolate-part.mjs <track> <out-dir> 04 [05 ...]
//
// writes <out-dir>/part-<samples>.js and <out-dir>/part-<samples>.json: per note
// the time, channel, note, period, the volume it starts at, the effects on it
// (per row: command, parameter, volume after the row) and how long it lasts
// (until the channel's next note, the song's end, or 2 s).
//
// The order list is flattened (a pattern per position), because which sample a
// channel is playing carries over from pattern to pattern.
import fs from 'node:fs';
import path from 'node:path';

const [track, outDir, ...want] = process.argv.slice(2);
if (!track || !outDir || want.length === 0) {
    console.error('usage: node tools/isolate-part.mjs <track> <out-dir> <sample hex> ...');
    process.exit(1);
}
const root = path.dirname(path.dirname(new URL(import.meta.url).pathname));
const src = fs.readFileSync(path.join(root, 'tracks', track, 'song.js'), 'utf8');
const pats = {};
for (const [, p, body] of src.matchAll(/patterns\[(\d+)\] = `\n([\s\S]*?)\n`;/g)) pats[p] = body.split('\n').map((r) => r.split(' | '));
const order = JSON.parse(src.match(/const order = (\[[^\]]*\]);/)[1]);
const runtime = src.slice(src.indexOf('\n', src.indexOf('loopHere();')) + 1);
const targets = new Set(want.map((s) => parseInt(s, 16)));

const NOTES = ['C-', 'C#', 'D-', 'D#', 'E-', 'F-', 'F#', 'G-', 'G#', 'A-', 'A#', 'B-'];
const PERIODS = [856, 808, 762, 720, 678, 640, 604, 570, 538, 508, 480, 453,
    428, 404, 381, 360, 339, 320, 302, 285, 269, 254, 240, 226,
    214, 202, 190, 180, 170, 160, 151, 143, 135, 127, 120, 113];
const sampleVolume = {};   // default volumes from the module's sample info
const info = fs.readFileSync(path.join(root, 'faust/protracker/samples', track.replace(/[^a-z0-9]/g, '') + '-info.ts'), 'utf8');
for (const m of info.matchAll(/^\s*(\d+), (\d+), (-?\d+), (\d+), (\d+), (\d+), \/\/ ([0-9A-F]{2})/gm)) sampleVolume[parseInt(m[7], 16)] = +m[4];
const parse = (c) => {
    const [n, s, e] = c.trim().split(' ');
    return { note: n, sample: parseInt(s, 16), cmd: parseInt(e[0], 16), param: parseInt(e.slice(1), 16), text: c };
};
const tickSeconds = (bpm) => (Math.floor(1773447 / bpm) + 1) / 709379;

const outPatterns = [];
const events = [];
const cur = [0, 0, 0, 0, 0, 0, 0, 0], vol = [0, 0, 0, 0, 0, 0, 0, 0];
const open = [null, null, null, null, null, null, null, null];
let t = 0, speed = 6, bpm = 125;
let pos = 0, row = 0;
const seen = new Set();
let rows = [];
const flush = () => { if (rows.length) { while (rows.length < 64) rows.push(rows[0].map(() => '--- 00 000')); outPatterns.push(rows); rows = []; } };
while (pos < order.length && !seen.has(pos * 64 + row)) {
    seen.add(pos * 64 + row);
    const cells = pats[order[pos]][row].map(parse);
    let nextPos = pos + 1, breakRow = 0, jump = false, newBpm = 0;
    for (const c of cells) {
        if (c.cmd === 0xF && c.param) { if (c.param < 32) speed = c.param; else newBpm = c.param; }
        else if (c.cmd === 0xB) { nextPos = c.param; jump = true; }
        else if (c.cmd === 0xD) { breakRow = (c.param >> 4) * 10 + (c.param & 15); jump = true; }
    }
    const out = cells.map((c, ch) => {
        const flow = c.cmd === 0xB || c.cmd === 0xD || c.cmd === 0xF;
        const blank = `--- 00 ${flow ? c.text.trim().split(' ')[2] : '000'}`;
        if (ch >= 4) return blank;
        if (c.sample) { cur[ch] = c.sample; vol[ch] = sampleVolume[c.sample] ?? 64; }
        const mine = targets.has(cur[ch]);
        const isNote = c.note !== '---';
        if (isNote && c.cmd !== 3 && c.cmd !== 5) {
            if (open[ch]) open[ch].duration = +(t - open[ch].time).toFixed(4);
            open[ch] = null;
        }
        if (c.cmd === 0xC) vol[ch] = Math.min(64, c.param);
        const startVol = vol[ch];
        // the volume after this row's ticks (slides run on ticks 1..speed-1)
        if (c.cmd === 0xA || c.cmd === 5 || c.cmd === 6) {
            const up = c.param >> 4, down = c.param & 15;
            vol[ch] = Math.max(0, Math.min(64, vol[ch] + (up ? up : -down) * (speed - 1)));
        }
        if (c.cmd === 0xE && (c.param >> 4) === 0xA) vol[ch] = Math.min(64, vol[ch] + (c.param & 15));
        if (c.cmd === 0xE && (c.param >> 4) === 0xB) vol[ch] = Math.max(0, vol[ch] - (c.param & 15));
        if (!mine) return blank;
        if (isNote && c.cmd !== 3 && c.cmd !== 5) {
            const k = NOTES.indexOf(c.note.slice(0, 2)) + 12 * (+c.note[2] - 1);
            open[ch] = { time: +t.toFixed(4), ch, sample: cur[ch].toString(16).toUpperCase().padStart(2, '0'), note: c.note,
                         period: PERIODS[k], volume: startVol, speed, effects: [] };
            events.push(open[ch]);
        }
        if (open[ch]) open[ch].effects.push([+(t - open[ch].time).toFixed(4), c.cmd.toString(16).toUpperCase(), c.param, vol[ch], c.note === '---' ? null : c.note]);
        return c.text.trim();
    });
    rows.push(out);
    t += tickSeconds(bpm) + (speed - 1) * tickSeconds(newBpm || bpm);
    if (newBpm) bpm = newBpm;
    row++;
    if (row >= 64 || jump) { flush(); row = jump ? breakRow : 0; pos = nextPos; }
}
flush();
for (const e of open) if (e) e.duration = +(t - e.time).toFixed(4);
for (const e of events) e.duration = Math.min(e.duration ?? 2, 2);

const name = 'part-' + want.join('-');
const width = Math.max(...outPatterns.flat().map((r) => r.length));
const body = outPatterns.map((rs, i) => `patterns[${i}] = \`\n${rs.map((r) => [...r, ...new Array(width - r.length).fill('--- 00 000')].join(' | ')).join('\n')}\n\`;`).join('\n');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, name + '.js'), [
    `// ${track}: only samples ${want.join(', ')} (tools/isolate-part.mjs)`,
    'setBPM(60);', 'const patterns = [];', body,
    `const order = [${outPatterns.map((_, i) => i).join(', ')}];`,
    'await playModule({ patterns, order, speed: 6, bpm: 125, outroSeconds: 2 });', 'loopHere();', runtime].join('\n'));
fs.writeFileSync(path.join(outDir, name + '.json'), JSON.stringify(events));
console.log(`${name}: ${events.length} notes, ${t.toFixed(1)} s`);
