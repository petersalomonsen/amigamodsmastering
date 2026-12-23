// Packs the letters and shaders/scrolltext-beyond.txt into shaders/shader_beyond_imagination.glsl
// (GLSL has no strings). Run it after editing the text or a letter below.
//   node tools/scrolltext-beyond.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'shaders');
const file = path.join(dir, 'shader_beyond_imagination.glsl');

// The scroller's letters, drawn for this shader: strokes between the points of a grid,
//   c d e      top
//   9 a b
//   6 7 8
//   3 4 5
//   0 1 2      bottom       a space lifts the pen, a doubled point is a dot
const STROKES = {
    A: '09db2 68', B: '0cdb7510 67', C: 'bd9315', D: '0cdb510', E: 'ec02 67', F: 'ec0 67', G: 'bd931587', H: '0c 2e 68',
    I: '1d', J: 'e513', K: '0c e62', L: 'c02', M: '0c7e2', N: '0c2e', O: 'd9315bd', P: '0cdb76', Q: 'd9315bd 42', R: '0cdb76 72',
    S: 'bd9513', T: 'ce d1', U: 'c315e', V: 'c1e', W: 'c072e', X: '0e c2', Y: 'c7e 71', Z: 'ce02',
    0: 'd9315bd 77', 1: '9d1', 2: '9db02', 3: 'ce7513', 4: 'c68 e2', 5: 'ec67510', 6: 'd931576', 7: 'ce1', 8: '79db73157', 9: 'b79db51',
    '.': '11', ',': '40', ':': '44 aa', '!': 'd7 11', "'": 'da', '"': 'c9 eb', '(': 'd931', ')': 'db51', '-': '68', '?': '9db7 11', '/': '0e',
};
// The letters made of balls, five by five
const BALLS = `
A .###. #...# ##### #...# #...#   B ####. #...# ####. #...# ####.   C .#### #.... #.... #.... .####
D ####. #...# #...# #...# ####.   E ##### #.... ####. #.... #####   F ##### #.... ####. #.... #....
G .#### #.... #..## #...# .####   H #...# #...# ##### #...# #...#   I .###. ..#.. ..#.. ..#.. .###.
J ....# ....# ....# #...# .###.   K #...# #..#. ###.. #..#. #...#   L #.... #.... #.... #.... #####
M #...# ##.## #.#.# #...# #...#   N #...# ##..# #.#.# #..## #...#   O .###. #...# #...# #...# .###.
P ####. #...# ####. #.... #....   Q .###. #...# #.#.# #..#. .##.#   R ####. #...# ####. #..#. #...#
S .#### #.... .###. ....# ####.   T ##### ..#.. ..#.. ..#.. ..#..   U #...# #...# #...# #...# .###.
V #...# #...# #...# .#.#. ..#..   W #...# #...# #.#.# ##.## #...#   X #...# .#.#. ..#.. .#.#. #...#
Y #...# .#.#. ..#.. ..#.. ..#..   Z ##### ...#. ..#.. .#... #####   0 .###. #..## #.#.# ##..# .###.
1 ..#.. .##.. ..#.. ..#.. .###.   2 ####. ....# .###. #.... #####   3 ####. ....# .###. ....# ####.
4 #..#. #..#. ##### ...#. ...#.   5 ##### #.... ####. ....# ####.   6 .###. #.... ####. #...# .###.
7 ##### ...#. ..#.. .#... .#...   8 .###. #...# .###. #...# .###.   9 .###. #...# .#### ....# .###.
. ..... ..... ..... ..... ..#..   , ..... ..... ..... ..#.. .#...   ! ..#.. ..#.. ..#.. ..... ..#..
- ..... ..... .###. ..... .....   ' ..#.. ..#.. ..... ..... .....   : ..... ..#.. ..... ..#.. .....
? .###. ...#. ..#.. ..... ..#..`.trim().split(/\s{2,}|\n/);

const chars = Array.from({ length: 64 }, (_, i) => String.fromCharCode(32 + i));
const strokeWords = chars.flatMap((c) => {
    const s = (STROKES[c] || '').replace(/ /g, 'f').padEnd(16, 'f');
    if (s.length !== 16) throw new Error(`the letter ${c} has too many points`);
    return [0, 8].map((o) => [...s.slice(o, o + 8)].reduce((w, d, k) => w + parseInt(d, 16) * 16 ** k, 0) >>> 0);
});
const ballWords = new Array(64).fill(0);          // bit = column * 5 + row from the bottom: a column is five bits in a row
for (const b of BALLS) {
    const [c, ...rows] = b.split(' ');
    if (rows.length !== 5 || rows.some((r) => r.length !== 5)) throw new Error('ball letter ' + c);
    rows.forEach((r, y) => [...r].forEach((d, x) => { if (d === '#') ballWords[c.charCodeAt(0) - 32] += 2 ** (x * 5 + 4 - y); }));
}

const BEAT = 0.480028, COLUMNS = 7;               // columns of balls a beat (a letter is six)
const KINDS = { '@': { name: 'SCROLL', rate: 5 / BEAT, cross: 3.6, font: (c) => STROKES[c] }, '*': { name: 'BALLS', rate: COLUMNS / 6 / BEAT, cross: 2.6, font: (c) => ballWords[c.charCodeAt(0) - 32] } };
const SCENES = [19.2, 57.6, 89.285, 127.687, 158.41, 192.97, 208.5];   // a text should have left when its scene ends
const parts = [], titleLines = [];
for (const line of fs.readFileSync(path.join(dir, 'scrolltext-beyond.txt'), 'utf8').split('\n')) {
    if (line.startsWith('#') || !line.trim()) continue;
    if (line[0] === '=') titleLines.push(line.slice(1).trim().toUpperCase());
    else if (KINDS[line[0]]) parts.push({ kind: KINDS[line[0]], at: Number(line.slice(1)), text: '' });
    else { const p = parts.at(-1); p.text += (p.text ? '    ' : '') + line.trimEnd().toUpperCase(); }
}
for (const c of titleLines.join('')) if (c !== ' ' && !STROKES[c]) throw new Error('not in the font: ' + c);
for (const p of parts) {
    const bad = [...new Set(p.text)].filter((c) => c !== ' ' && !p.kind.font(c));
    if (bad.length) throw new Error('not in the font: ' + bad.join(' '));
    const left = p.at + p.text.length / p.kind.rate + p.kind.cross, end = SCENES.find((s) => s > p.at);
    console.log(`${p.kind.name} ${p.at}: ${p.text.length} letters, gone at ${left.toFixed(1)} s, the scene ends at ${end}${left > end + 0.3 ? '   TOO LONG by ' + Math.ceil((left - end) * p.kind.rate) + ' letters' : ''}`);
}
const pack = (text) => { const w = []; for (let i = 0; i < text.length; i += 5) w.push([0, 1, 2, 3, 4].reduce((s, k) => s + (((text.charCodeAt(i + k) || 32) - 32) << (6 * k)), 0) >>> 0); return w; };
const array = (name, w) => `const uint ${name}[${w.length}] = uint[${w.length}](${w.map((x) => x + 'u').join(',').replace(/(.{100,}?,)/g, '$1\n    ')});\n`;
// every text is one run in TEXT: its start time, first letter and length
let all = '';
const runs = parts.map((p) => { const r = { ...p, first: all.length }; all += p.text; return r; });
const titles = titleLines.map((s) => { const r = [all.length, s.length]; all += s; return r; });
const vec = (name, k) => { const r = runs.filter((p) => p.kind.name === k); return `const vec3 ${name}[${r.length}] = vec3[${r.length}](${r.map((p) => `vec3(${p.at.toFixed(2)}, ${p.first}.0, ${p.text.length}.0)`).join(', ')});   // start time, first letter, length\n`; };
// the same texts to read, as comments
const readable = ['The texts, to read. Edit them in shaders/scrolltext-beyond.txt and run tools/scrolltext-beyond.mjs:', 'the numbers below are these letters, packed.', '',
    ...titleLines.map((s) => 'title: ' + s), ...parts.flatMap((p) => ['', `${p.kind.name === 'BALLS' ? 'balls' : 'scroller'}, from ${p.at} s:`, ...p.text.match(/\S.{0,90}(?=\s|$)/g).map((s) => '  ' + s)])]
    .map((s) => ('// ' + s).trimEnd() + '\n').join('');
const block = readable + array('STROKES', strokeWords) + array('BALL_FONT', ballWords) + array('TEXT', pack(all)) + vec('SCROLLS', 'SCROLL') + vec('BALL_TEXTS', 'BALLS')
    + `const ivec2 TITLES[${titles.length}] = ivec2[${titles.length}](${titles.map((t) => `ivec2(${t})`).join(', ')});\nconst float COLUMNS = ${COLUMNS}.0;   // columns of balls a beat\n`;
const src = fs.readFileSync(file, 'utf8'), a = '//<text>\n', b = '//</text>\n';
fs.writeFileSync(file, src.slice(0, src.indexOf(a) + a.length) + block + src.slice(src.indexOf(b)));
