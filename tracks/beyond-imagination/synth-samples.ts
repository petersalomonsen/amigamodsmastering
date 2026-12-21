// The mix and master for one track. The four Paula voices are MIDI channels
// 0-3, so the app's volume (CC7), pan (CC10), mute and solo work per voice.
import { midichannels, outputline, Mastering } from '../mixes/globalimports';
import { ProTrackerEngine, PaulaChannel, INTERP_SINC, NUM_CHANNELS } from '../faust/protracker/engine';
import { SAMPLE_DATA, SAMPLE_INFO } from '../faust/protracker/samples/beyondimagination';
import { Amigastereo } from '../faust/amigastereo';
import { Amigaair } from '../faust/amigaair';
import { Amigaroom } from '../faust/amigaroom';

const engine = new ProTrackerEngine(SAMPLE_DATA, SAMPLE_INFO);
const stereo = new Amigastereo();
const air = new Amigaair();
const room = new Amigaroom();
const mastering = new Mastering();

// The Amiga's hard L R R L panning; the stereo width is set below with
// stereo.width (mid/side), which leaves the mono sum untouched.
const PAN: StaticArray<u8> = [0, 127, 127, 0];

export function initializeMidiSynth(): void {
    engine.interpolation = INTERP_SINC;     // INTERP_LINEAR softer, INTERP_HOLD the raw stepped Paula sound
    engine.useLowpass = false;              // true = the A500's fixed ~4.4 kHz output filter (authentic, darker)

    for (let c = 0; c < 4; c++) {
        const ch = new PaulaChannel(engine, c);
        midichannels[c] = ch;
        ch.controlchange(10, PAN[c]);
        ch.volume = 1.0;
        ch.reverb = 0.0;   // the room below replaces the app's built-in reverb send
    }
    // song.js's columns after the fourth are the remaster's: silent here (the samples
    // have those sounds in them), but they need channels of their own, or the app's
    // default instrument would play their note display
    for (let c = 4; c < NUM_CHANNELS; c++) {
        const ch = new PaulaChannel(engine, c);
        midichannels[c] = ch;
        ch.volume = 0.0;
        ch.reverb = 0.0;
    }

    stereo.width = 0.25;   // 1 = Amiga hard L/R, 0 = mono

    air.amount = 0.5;      // harmonic exciter: synthesised top end for the 8-bit samples
    air.band = 2500;
    air.drive = 12;
    air.top = 5000;

    room.wet = 0.18;       // just enough room to hear it
    room.decay = 2.0;

    // --- mastering: set by auto_master / the mastering specialist (probe_mix measures the result) ---
    mastering.gainDb = 0.0;
    mastering.lowMonoHz = 120;
    mastering.limiterCeilingDb = -2.2;
    mastering.lowThresholdDb = -12.0;   // gentle glue: 1.5:1 from -12 dB, slow enough not to pump
    mastering.midThresholdDb = -12.0;
    mastering.highThresholdDb = -12.0;
    mastering.compRatio = 1.5;
    mastering.compAttackMs = 25.0;
    mastering.compReleaseMs = 250.0;
    mastering.limiterReleaseMs = 120.0;
    // --- end mastering ---
}

export function postprocess(): void {
    stereo.processOutputline();
    air.processOutputline();
    room.processOutputline();
    mastering.processOutputline();
}
