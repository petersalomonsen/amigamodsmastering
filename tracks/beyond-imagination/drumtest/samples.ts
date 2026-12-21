// The drum test (song.js here) on the original samples, dry and centred: what
// tools/drum-resynth.py --kit beyond-imagination measures.
import { midichannels } from '../mixes/globalimports';
import { ProTrackerEngine, PaulaChannel, INTERP_SINC } from '../faust/protracker/engine';
import { SAMPLE_DATA, SAMPLE_INFO } from '../faust/protracker/samples/beyondimagination';

const engine = new ProTrackerEngine(SAMPLE_DATA, SAMPLE_INFO);

export function initializeMidiSynth(): void {
    engine.interpolation = INTERP_SINC;
    engine.useLowpass = false;
    for (let c = 0; c < 4; c++) {
        const ch = new PaulaChannel(engine, c);
        midichannels[c] = ch;
        ch.controlchange(10, 64);
        ch.volume = 1.0;
        ch.reverb = 0.0;
    }
}

export function postprocess(): void { }
