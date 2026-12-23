// Packs shaders/scrolltext.txt into shaders/shader_designer_demo.glsl (GLSL has no
// strings): five letters in each number, 6 bits a letter. Run it after editing the text.
//   node tools/scrolltext.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'shaders');
const file = path.join(dir, 'shader_designer_demo.glsl');
const PER_SECOND = 5 / 0.480028, END = 151.7, GONE = 3.6;   // letters; the song's end; seconds a letter needs to cross a wide screen

const parts = [];
for (const line of fs.readFileSync(path.join(dir, 'scrolltext.txt'), 'utf8').split('\n')) {
    if (line.startsWith('#') || !line.trim()) continue;
    if (line.startsWith('@')) parts.push({ at: Number(line.slice(1)), text: '' });
    else { const p = parts.at(-1); p.text += (p.text ? '    ' : '') + line.trimEnd().toUpperCase(); }
}
const start = parts[0].at;
let text = '';
for (const p of parts) {
    const n = Math.round((p.at - start) * PER_SECOND);
    if (n < text.length + (text ? 3 : 0)) throw new Error(`the text before @${p.at} is ${text.length + 3 - n} letters too long`);
    text = text.padEnd(n) + p.text;
    console.log(`@${p.at}: ${p.text.length} letters, all in by ${(start + text.length / PER_SECOND).toFixed(1)} s`);
}
const bad = [...new Set(text)].filter((c) => !/[ A-Z0-9.,:!'"()]/.test(c));
if (bad.length) throw new Error('not in the font: ' + bad.join(' '));
if (start + text.length / PER_SECOND + GONE > END + 0.5) console.warn('warning: the last letters are still on the screen at the end');
const words = [];
for (let i = 0; i < text.length; i += 5) words.push([0, 1, 2, 3, 4].reduce((w, k) => w + (((text.charCodeAt(i + k) || 32) - 32) << (6 * k)), 0) >>> 0);
const block = `const float SCROLL_START = ${start.toFixed(1)};\nconst int SCROLL_LENGTH = ${text.length};\nconst uint SCROLL[${words.length}] = uint[${words.length}](${words.map((w) => w + 'u').join(',').replace(/(.{100,}?,)/g, '$1\n    ')});\n`;
const src = fs.readFileSync(file, 'utf8'), a = '//<scrolltext>\n', b = '//</scrolltext>\n';
fs.writeFileSync(file, src.slice(0, src.indexOf(a) + a.length) + block + src.slice(src.indexOf(b)));
console.log(`${text.length} letters in ${words.length} numbers`);
