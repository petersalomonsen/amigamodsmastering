#!/usr/bin/env node
// Take hand-made echoes out of a track's song.js, so a real delay can play them.
//
// On the Amiga an echo had to be written out: the same note again, a fixed number
// of ticks later, at a lower volume. This finds such notes for one sample (the same
// pitch, 24 or 48 ticks after a louder note on any channel, at most 65 % of its
// volume), removes them from the patterns, and lists them in a comment at the top
// of song.js. The module in modules/ is not touched.
//
//   node tools/remove-echoes.mjs sonic-dreams --sample 01 [--ticks 24] [--dry-run]
//
// Effects other than Cxx in a removed cell (pattern delays, speed) are kept. If the
// next note on that channel relied on the removed cell's volume, it gets an
// explicit Cxx so it plays as loud as before. Run it again after mod2song.mjs.

import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : dflt; };
const id = args[0];
const sample = parseInt(opt('sample', '01'), 16);
const step = Number(opt('ticks', 24));
const dryRun = args.includes('--dry-run');
const songPath = path.join(root, 'tracks', id, 'song.js');
let src = fs.readFileSync(songPath, 'utf8');

const patterns = {};
for (const m of src.matchAll(/patterns\[(\d+)\] = `\n([\s\S]*?)\n`;/g)) {
    patterns[m[1]] = m[2].split('\n').map((line) => line.split('|').map((c) => c.trim().split(/\s+/)));
}
const order = JSON.parse(src.match(/const order = (\[[^\]]*\]);/)[1]);

// ---- the notes in playing order, with their time in ticks (a tick is one
// CIA period: the speed sets how many a row lasts, EEx repeats a row)
const notes = [];
let tick = 0, speed = 6;
const cur = [0, 0, 0, 0], vol = [0, 0, 0, 0];
order.forEach((pat, pos) => {
    const rows = patterns[pat];
    for (let r = 0; r < 64; r++) {
        let delay = 0, brk = false;
        for (const [, , e] of rows[r]) {
            const p = parseInt(e.slice(1), 16);
            if (e[0] === 'F' && p >= 32) console.warn(`pattern ${pat} row ${r}: BPM change, tick times assume one tempo`);
            if (e[0] === 'F' && p > 0 && p < 32) speed = p;
            if (e.startsWith('EE')) delay = parseInt(e[2], 16);
            if (e[0] === 'D' || e[0] === 'B') brk = true;
        }
        rows[r].forEach(([n, s, e], ch) => {
            if (s !== '00') { cur[ch] = parseInt(s, 16); vol[ch] = 64; }
            if (e[0] === 'C') vol[ch] = Math.min(64, parseInt(e.slice(1), 16));
            if (n !== '---' && e[0] !== '3' && e[0] !== '5') notes.push({ tick, pos, pat, row: r, ch, note: n, sample: cur[ch], vol: vol[ch] });
        });
        tick += speed * (1 + delay);
        if (brk) break;
    }
});

// ---- echoes: a quieter repeat step or 2*step ticks after a louder note
const isEcho = (b) => notes.some((a) => a !== b && a.sample === sample && a.note === b.note && a.vol > 0
    && [step, 2 * step].some((d) => Math.abs(b.tick - a.tick - d) <= 1) && b.vol <= a.vol * 0.65);
const found = notes.filter((b) => b.sample === sample && isEcho(b));
// a pattern played more than once: only remove what is an echo every time
const key = (n) => `${n.pat}:${n.row}:${n.ch}`;
const plays = {}, echoes = {};
notes.filter((n) => n.sample === sample).forEach((n) => { plays[key(n)] = (plays[key(n)] || 0) + 1; });
found.forEach((n) => { echoes[key(n)] = (echoes[key(n)] || 0) + 1; });
const remove = Object.keys(echoes).filter((k) => echoes[k] === plays[k]);
Object.keys(echoes).filter((k) => echoes[k] !== plays[k]).forEach((k) => console.warn(`kept ${k}: an echo in only some of its plays`));

// ---- edit the patterns
const removed = [];
for (const k of remove) {
    const [pat, row, ch] = k.split(':').map(Number);
    const rows = patterns[pat];
    const [n, s, e] = rows[row][ch];
    rows[row][ch] = ['---', '00', e[0] === 'C' ? '000' : e];
    removed.push(`pattern ${pat} row ${row} ch ${ch}: ${n} ${s} ${e}`);
}
// the next note on a channel after a removed cell: keep its volume if it inherited it
for (const k of remove) {
    const [pat, row, ch] = k.split(':').map(Number);
    const rows = patterns[pat];
    for (let r = row + 1; r < 64; r++) {
        const [n, s, e] = rows[r][ch];
        if (n === '---' && s === '00' && e[0] !== 'C') continue;
        if (n !== '---' && s === '00' && e[0] !== 'C') {
            const inherited = notes.filter((x) => x.pat === pat && x.row === r && x.ch === ch)[0];
            if (inherited && e === '000') rows[r][ch] = [n, s, 'C' + inherited.vol.toString(16).toUpperCase().padStart(2, '0')];
            else console.warn(`pattern ${pat} row ${r} ch ${ch}: volume came from a removed echo, effect column busy (${e})`);
        }
        break;
    }
}

console.log(`${removed.length} echo notes of sample ${sample.toString(16).padStart(2, '0')} (${step} / ${2 * step} ticks):`);
removed.forEach((r) => console.log('  ' + r));
if (dryRun || removed.length === 0) process.exit(0);

for (const [pat, rows] of Object.entries(patterns)) {
    const text = rows.map((cells) => cells.map((c) => c.join(' ')).join(' | ')).join('\n');
    src = src.replace(new RegExp(`patterns\\[${pat}\\] = \`\\n[\\s\\S]*?\\n\`;`), `patterns[${pat}] = \`\n${text}\n\`;`);
}
const note = [
    `// Echoes removed by tools/remove-echoes.mjs (sample ${sample.toString(16).toUpperCase().padStart(2, '0')}, ${step} ticks): the`,
    '// synth mix plays them with a real delay. The original cells were:',
    ...removed.map((r) => `//   ${r}`),
    '',
].join('\n');
src = src.replace(/\nsetBPM\(/, `\n${note}\nsetBPM(`);
fs.writeFileSync(songPath, src);
console.log(`wrote ${path.relative(root, songPath)}`);
