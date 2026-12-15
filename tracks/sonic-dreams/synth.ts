// Sonic Dreams, with every sample replaced by a real-time synth voice.
//
// The module's sequence plays exactly as ProTracker would (faust/protracker/
// engine.ts runs the replayer), but each tracker channel is a SynthChannel
// (faust/synth/voices.ts): it takes the note, pitch and volume the replayer
// gives Paula and plays a synthesised instrument at the full sample rate.
// The four tracker channels are MIDI channels 0-3, so the app's volume, mute
// and solo work per channel. synth-samples.ts is the same song on the original
// 8-bit samples, for comparison.
import { midichannels, Mastering } from '../mixes/globalimports';
import { ProTrackerEngine } from '../faust/protracker/engine';
import { SAMPLE_DATA, SAMPLE_INFO } from '../faust/protracker/samples/sonicdreams';
import {
    SynthSetup, SynthChannel,
    PATCH_PIANO, PATCH_KICK, PATCH_STRINGS_MAJ, PATCH_STRINGS_MIN, PATCH_SYNTH, PATCH_SYNTH_HI,
    PATCH_HIHAT, PATCH_BOOGIE, PATCH_SNARE, PATCH_REVSNARE,
} from '../faust/synth/voices';
import { Amigastereo } from '../faust/amigastereo';
import { Amigaroom } from '../faust/amigaroom';

const engine = new ProTrackerEngine(SAMPLE_DATA, SAMPLE_INFO);
const setup = new SynthSetup();
const stereo = new Amigastereo();
const room = new Amigaroom();
const mastering = new Mastering();

// Where each tracker channel sits, -1 left .. 1 right (the Amiga: -1 1 1 -1).
const POSITION: StaticArray<f32> = [-0.6, 0.6, 0.6, -0.6];

export function initializeMidiSynth(): void {
    // sample (as numbered in song.js) -> instrument
    setup.patchForSample[0x01] = PATCH_PIANO;         // ST-13:fpiano5
    setup.patchForSample[0x02] = PATCH_KICK;          // ST-20:acidbd01
    setup.patchForSample[0x03] = PATCH_STRINGS_MAJ;   // maj.strpad.u110
    setup.patchForSample[0x04] = PATCH_STRINGS_MIN;   // min.strpad.u110
    setup.patchForSample[0x05] = PATCH_SYNTH;         // korg15.long
    setup.patchForSample[0x06] = PATCH_HIHAT;         // ST-20:hihatcl-boss
    setup.patchForSample[0x07] = PATCH_BOOGIE;        // ST-06:Boogieeffect
    setup.patchForSample[0x08] = PATCH_SNARE;         // ST-20:assnare4
    setup.patchForSample[0x09] = PATCH_REVSNARE;      // assbackwd
    setup.patchForSample[0x0A] = PATCH_SYNTH_HI;      // korg15.hi

    // the pitch tracker note C-2 plays, measured on each sample and put on A = 440 Hz
    setup.refHz[PATCH_PIANO] = 130.81;        // C3
    setup.refHz[PATCH_STRINGS_MAJ] = 261.63;  // chord root C4
    setup.refHz[PATCH_STRINGS_MIN] = 261.63;
    setup.refHz[PATCH_SYNTH] = 130.81;        // C3
    setup.refHz[PATCH_SYNTH_HI] = 261.63;     // C4
    setup.drumAt(PATCH_KICK, 285);            // drums: their sound at the period the module uses
    setup.drumAt(PATCH_HIHAT, 160);
    setup.drumAt(PATCH_BOOGIE, 285);
    setup.drumAt(PATCH_SNARE, 285);
    setup.drumAt(PATCH_REVSNARE, 214);

    // level per instrument, matched to the sample at the same volume
    setup.gain[PATCH_PIANO] = 1.0;
    setup.gain[PATCH_KICK] = 1.14;
    setup.gain[PATCH_STRINGS_MAJ] = 1.05;
    setup.gain[PATCH_STRINGS_MIN] = 1.03;
    setup.gain[PATCH_SYNTH] = 0.9;
    setup.gain[PATCH_SYNTH_HI] = 0.9;
    setup.gain[PATCH_HIHAT] = 0.86;
    setup.gain[PATCH_BOOGIE] = 0.57;
    setup.gain[PATCH_SNARE] = 1.8;
    setup.gain[PATCH_REVSNARE] = 1.95;

    // how long a note takes to fade when the channel plays the next one
    setup.release[PATCH_PIANO] = 0.5;
    setup.release[PATCH_STRINGS_MAJ] = 0.25;
    setup.release[PATCH_STRINGS_MIN] = 0.25;
    setup.release[PATCH_SYNTH] = 0.08;
    setup.release[PATCH_SYNTH_HI] = 0.08;
    setup.release[PATCH_KICK] = 0.03;
    setup.release[PATCH_SNARE] = 0.06;
    setup.release[PATCH_BOOGIE] = 0.05;

    for (let c = 0; c < 4; c++) {
        const ch = new SynthChannel(engine, c, setup);
        midichannels[c] = ch;
        ch.position = POSITION[c];
        ch.applyPianoBody();
        ch.volume = 1.0;
        ch.reverb = 0.0;   // the room below replaces the app's built-in reverb send
    }

    stereo.width = 0.8;    // 1 = as positioned above, 0 = mono

    room.wet = 0.2;
    room.decay = 2.2;

    // --- mastering: set by auto_master / the mastering specialist (probe_mix measures the result) ---
    mastering.gainDb = -1.4;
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
    room.processOutputline();
    mastering.processOutputline();
}
