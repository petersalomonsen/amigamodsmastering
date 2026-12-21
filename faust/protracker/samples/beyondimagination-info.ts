// beyond imagination: sample headers only (no sample data) from beyond imagination.mod, by tools/mod2song.mjs. Do not edit.
// The replayer needs the lengths and loops to run the module's logic; the synth
// builds use this file, so no sample bytes end up in their wasm.

// Per sample 1..31: offset, length, finetune, volume, loop start, loop length (bytes)
export const SAMPLE_INFO: StaticArray<i32> = [
    0, 5536, 0, 56, 1988, 3548, // 01 chord pad, C minor
    5536, 7082, 0, 56, 2066, 5016, // 02 chord pad, C major
    12618, 5028, 0, 64, 3154, 1874, // 03 soft pad
    17646, 5958, 0, 64, 2120, 3834, // 04 alto sax
    23604, 7612, 0, 64, 0, 2, // 05 slap bass
    31216, 2974, 0, 64, 0, 2, // 06 kick
    34190, 3958, 0, 64, 0, 2, // 07 boom kick
    38148, 9724, 0, 64, 0, 2, // 08 noise snare
    47872, 4954, 0, 64, 2206, 2748, // 09 synth lead (chorused saw)
    52826, 32, 0, 32, 0, 32, // 0A chip wave
    52858, 0, 0, 0, 0, 2, // 0B percussion (sequenced from 06 and 07)
    52858, 0, 0, 0, 0, 2, // 0C aerokid/ensignia
    52858, 0, 0, 0, 0, 2, // 0D dr.awesome/crusaders
    52858, 0, 0, 0, 0, 2, // 0E ed-209/exotic men
    52858, 0, 0, 0, 0, 2, // 0F and all the others...
    52858, 0, 0, 0, 0, 2, // 10 
    52858, 0, 0, 0, 0, 2, // 11 
    52858, 0, 0, 0, 0, 2, // 12 
    52858, 0, 0, 0, 0, 2, // 13 
    52858, 0, 0, 0, 0, 2, // 14 
    52858, 0, 0, 0, 0, 2, // 15 
    52858, 0, 0, 0, 0, 2, // 16 
    52858, 0, 0, 0, 0, 2, // 17 
    52858, 0, 0, 0, 0, 2, // 18 
    52858, 0, 0, 0, 0, 2, // 19 
    52858, 0, 0, 0, 0, 2, // 1A 
    52858, 0, 0, 0, 0, 2, // 1B 
    52858, 0, 0, 0, 0, 2, // 1C 
    52858, 0, 0, 0, 0, 2, // 1D 
    52858, 0, 0, 0, 0, 2, // 1E 
    52858, 0, 0, 0, 0, 2, // 1F dec. 22th 1990  23:35
];
