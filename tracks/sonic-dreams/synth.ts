// Sonic Dreams, with every sample replaced by a real-time synth voice.
//
// The module's sequence plays exactly as ProTracker would (faust/protracker/
// engine.ts runs the replayer), but each tracker channel is a SynthChannel
// (faust/synth/voices.ts): it takes the note, pitch and volume the replayer
// gives Paula and plays a synthesised instrument at the full sample rate.
// The four tracker channels are MIDI channels 0-3 (the app's volume per channel
// works). Each instrument then plays into its own mix bus, so it gets its own
// place in the stereo field, chorus, and sends to one echo and one reverb,
// instead of sharing the Amiga's hard-panned channels. synth-samples.ts is the
// same song on the original 8-bit samples, for comparison.
import { midichannels, Mastering } from '../mixes/globalimports';
import { ProTrackerEngine } from '../faust/protracker/engine';
import { SAMPLE_INFO } from '../faust/protracker/samples/sonicdreams-info';
import {
    SynthSetup, SynthChannel, mixer, newLiveChannel, SONIC_DREAMS_PATCHES,
    BUS_PIANO, BUS_STRINGS, BUS_LEAD, BUS_KICK, BUS_SNARE, BUS_HIHAT, BUS_PERC,
    PATCH_PIANO, PATCH_KICK, PATCH_STRINGS_MAJ, PATCH_STRINGS_MIN, PATCH_SYNTH, PATCH_SYNTH_HI,
    PATCH_HIHAT, PATCH_BOOGIE, PATCH_SNARE, PATCH_REVSNARE,
} from '../faust/synth/voices';

// no sample data: the replayer runs the module's logic on the sample headers alone, and
// every note plays a synth voice, so no 1991 sample bytes are in this wasm
const engine = new ProTrackerEngine(new StaticArray<i8>(0), SAMPLE_INFO);
const setup = new SynthSetup();
const mastering = new Mastering();

// Where a tracker channel sits if it plays an original sample (none does now):
// -1 left .. 1 right, the Amiga's L R R L.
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
    // 0B is empty: ProTracker keeps looping the channel's previous sample, the korg
    // (pattern 9, channel 2, B-2 0B C20), so it is the korg synth here
    setup.patchForSample[0x0B] = PATCH_SYNTH;

    // the string pads: bowed waveguide strings (true) or detuned saws (false)
    setup.stringsBowed = true;

    // the drums: rebuilt from the measurements of the module's samples (true), or the designed ones (false)
    setup.drumsResynth = true;
    setup.drumsDenoise = 1.0;           // 0 = with the samples' 8-bit noise, 1 = without
    setup.drumsAir = 1.0;               // 0 = the samples' bandwidth (6-11 kHz), 1 = air up to 16-18 kHz
    setup.drumsTail = 1.0;              // 1 = ring out naturally, 0 = stop where the sample did
    setup.bowDetuneCents = 4.0;         // between the two players on each chord note: wider = fatter
    setup.bowVibratoCents = 9.0;
    setup.bowVibratoHz = 5.2;
    setup.bowPressure = 0.35;           // bow force: higher = grittier, denser (scratchy above ~0.5)
    setup.bowPressureFromVolume = 0.6;  // how much the volume swells press the bow harder
    setup.bowPosition = 0.127;          // lower = darker and rounder, higher = thinner and brighter

    // the korg synth: a stack of detuned saws plus a saw an octave up, through a low-pass
    setup.synthSaws = 5;                // saws in the stack, 1..7
    setup.synthDetuneCents = 7.0;       // detune of the outermost saws (inner ones less): 12-20 = supersaw
    setup.synthSpread = 0.7;            // 0 = all in the middle, 1 = outer saws hard left/right
    setup.synthCutoff = 11.0;           // filter opening, x the note's pitch
    setup.synthResonance = 0.9;
    setup.synthLfoHz = 0.6;             // slow filter sweep
    setup.synthLfoDepth = 0.35;

    // the kick (the sample's own: length 0.085, decay 0.32, sweep 0.09, click 3, head 180 Hz short)
    setup.kickLength = 0.5;             // seconds before the hit is faded out
    setup.kickDecay = 0.8;              // body decay time
    setup.kickSweep = 0.15;             // how long the pitch takes to drop onto the note
    setup.kickClick = 1.0;              // beater click level
    setup.kickClickHz = 4500.0;         // click brightness
    setup.kickHeadHz = 200.0;            // drum-head resonance; a second mode rings 1.6x higher
    setup.kickHeadRing = 0.2;           // how long the head rings
    setup.kickHeadMix = 0.5;            // how loud the head resonance is

    // the hihat: a body band under the thin metallic top
    setup.hihatBodyHz = 4000.0;         // centre of the body band
    setup.hihatBody = 0.2;              // how much body (0 = thin as before; 0.5 = a lot)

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
    setup.gain[PATCH_KICK] = 1.08;
    setup.gain[PATCH_STRINGS_MAJ] = setup.stringsBowed ? 1.11 : 1.05;
    setup.gain[PATCH_STRINGS_MIN] = setup.stringsBowed ? 1.07 : 1.03;
    setup.gain[PATCH_SYNTH] = 1.2;
    setup.gain[PATCH_SYNTH_HI] = 1.2;
    setup.gain[PATCH_HIHAT] = 2.87;
    setup.gain[PATCH_BOOGIE] = 1.75;
    setup.gain[PATCH_SNARE] = 1.21;
    setup.gain[PATCH_REVSNARE] = 1.18;

    // how long a note takes to fade when the channel plays the next one
    setup.release[PATCH_PIANO] = 0.3;   // a damper: the tracker cuts the note when the channel plays the next
    setup.release[PATCH_STRINGS_MAJ] = 0.25;
    setup.release[PATCH_STRINGS_MIN] = 0.25;
    setup.release[PATCH_SYNTH] = 0.08;
    setup.release[PATCH_SYNTH_HI] = 0.08;
    setup.release[PATCH_KICK] = 0.03;
    setup.release[PATCH_SNARE] = 0.5;  // long enough for the tail to ring under the next hit
    setup.release[PATCH_BOOGIE] = 0.5;

    for (let c = 0; c < 4; c++) {
        const ch = new SynthChannel(engine, c, setup);
        midichannels[c] = ch;
        ch.position = POSITION[c];
        ch.applyPianoBody();
        ch.volume = 1.0;
        ch.reverb = 0.0;   // the room below replaces the app's built-in reverb send
    }

    // ---- the instruments to play live from a MIDI keyboard: MIDI channels 4..13,
    // one per patch, in the order of addInstrument() in song.js (after the four
    // tracker channels). They play into the same buses as in the song.
    const LIVE_POLYPHONY: StaticArray<i32> = [0, 8, 4, 4, 4, 6, 6, 4, 4, 4, 4];   // per patch
    for (let p = 1; p < SONIC_DREAMS_PATCHES; p++) {
        const live = newLiveChannel(setup, p, LIVE_POLYPHONY[p]);
        live.volume = 1.0;
        live.reverb = 0.0;
        midichannels[3 + p] = live;
    }

    // ---- the mix: instrument -> bus
    setup.busForPatch[PATCH_PIANO] = BUS_PIANO;
    setup.busForPatch[PATCH_STRINGS_MAJ] = BUS_STRINGS;
    setup.busForPatch[PATCH_STRINGS_MIN] = BUS_STRINGS;
    setup.busForPatch[PATCH_SYNTH] = BUS_LEAD;
    setup.busForPatch[PATCH_SYNTH_HI] = BUS_LEAD;
    setup.busForPatch[PATCH_KICK] = BUS_KICK;
    setup.busForPatch[PATCH_SNARE] = BUS_SNARE;
    setup.busForPatch[PATCH_HIHAT] = BUS_HIHAT;
    setup.busForPatch[PATCH_BOOGIE] = BUS_PERC;
    setup.busForPatch[PATCH_REVSNARE] = BUS_PERC;

    // position -1 left .. 1 right; width of the instrument's own stereo;
    // reverb / delay: send levels
    const piano = mixer.buses[BUS_PIANO];
    piano.width = 0.9;
    piano.reverb = 0.7;
    piano.delay = 0.5;          // the module's hand-made echoes (taken out of song.js) were about -6 dB each

    const strings = mixer.buses[BUS_STRINGS];
    strings.ensemble(0.45);     // the classic string-machine chorus
    strings.reverb = 0.4;

    const lead = mixer.buses[BUS_LEAD];
    const leadChorus = lead.ensemble(0.3);
    leadChorus.depthSlowMs = 1.2;
    leadChorus.depthFastMs = 0.0;
    lead.position = 0.15;
    lead.reverb = 0.40;
    lead.delay = 0.42;

    mixer.buses[BUS_KICK].reverb = 0.12;
    mixer.buses[BUS_SNARE].reverb = 0.18;
    mixer.buses[BUS_SNARE].delay = 0.15;    // a slight ping-pong echo (the shared 0.48 s echo)
    const hihat = mixer.buses[BUS_HIHAT];
    hihat.position = 0.35;
    hihat.reverb = 0.12;
    const perc = mixer.buses[BUS_PERC];
    perc.position = -0.3;
    perc.reverb = 0.2;

    // one echo: 24 ticks = 0.48 s, the module's own echo time
    mixer.echo.time = 0.48;
    mixer.echo.feedback = 0.5;
    mixer.echoToReverb = 0.35;

    // one reverb: a medium hall
    mixer.room.wet = 1.0;       // the return level; the buses set how much goes in
    mixer.room.decay = 2.4;
    mixer.room.predelay = 25;
    mixer.room.damping = 6000;

    // --- mastering: set by auto_master / the mastering specialist (probe_mix measures the result) ---
    mastering.gainDb = -3.9;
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
    mixer.process();
    mastering.processOutputline();
}
