// Gives a faust2asc-generated DSP class named setters: set_freq(v), set_gate(v),
// set_<slider>(v). The transpiler numbers the controls (fHslider0, fHslider1, ...)
// in an order that changes when the .dsp does, so code that drives a DSP directly
// (faust/synth/voices.ts) uses these instead. The names come from the generated
// MIDI voice: `this.dsp.fHsliderN = this.typedChannel.<name>`, `notefreq(note)`
// for freq, and the fButton it opens at note-on for gate.
//
//   node tools/faust-setters.mjs faust/sax.ts   (after faust2asc.js; edits the file)
import fs from 'node:fs';

const file = process.argv[2];
let src = fs.readFileSync(file, 'utf8');
src = src.replace(/\n    \/\/ ---- named setters \(tools\/faust-setters\.mjs\)[\s\S]*?\n    \/\/ ---- end of named setters\n/, '\n');
const fields = new Map();
for (const m of src.matchAll(/this\.dsp\.(f\w+?\d+) = this\.typedChannel\.(\w+);/g)) fields.set(m[2], m[1]);
const freq = src.match(/this\.dsp\.(f\w+?\d+) = notefreq\(note\);/);
if (freq) fields.set('freq', freq[1]);
const gate = src.match(/this\.dsp\.(fButton\d+) = 1\.0;/);
if (gate) fields.set('gate', gate[1]);
const cls = src.match(/export class (\w+Dsp) \{\n/);
if (!cls || fields.size === 0) throw new Error(`${file}: no DSP class or no controls found`);
const setters = [...fields].sort().map(([name, f]) => `    set_${name}(v: f32): void { this.${f} = v; }`).join('\n');
src = src.replace(cls[0], `${cls[0]}    // ---- named setters (tools/faust-setters.mjs)\n${setters}\n    // ---- end of named setters\n`);
fs.writeFileSync(file, src);
console.log(`${file}: ${cls[1]}: ${[...fields.keys()].sort().join(', ')}`);
