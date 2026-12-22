// Sonic Dreams: real-time synth voices in place of the module's 8-bit samples.
//
// The ProTracker replayer (faust/protracker/engine.ts) still runs every row,
// tick and effect exactly as before: it decides when a note starts, its pitch
// (the Paula period, which vibrato, portamento and arpeggio move) and its
// volume (Cxx, Axy, EAx/EBx, tremolo). Instead of Paula stepping through a
// sample at the period's rate, a SynthChannel reads those three things and
// plays a synthesised instrument at the full output rate. Pitch is set from
// the period in exact equal temperament (dsp.ts periodToSemis), so the
// samples' tuning errors and the period table's rounding are gone too.
//
// A sample number without a patch falls back to the original Paula voice.
//
// Copyright (c) 2026 Peter Johan Salomonsen, all rights reserved (see LICENSE).
// The piano is faust/mpiano.dsp from the "marble madness" remake.

import { MidiChannel, MidiVoice } from '../../midi/midisynth';
import { outputline } from '../../mixes/globalimports';
import { Amigaroom } from '../amigaroom';
import { ProTrackerEngine, NUM_CHANNELS } from '../protracker/engine';
import { MpianoDsp, MpianoEffectDsp } from '../mpiano';
import { SaxDsp } from '../sax';
import { SlapbassDsp } from '../slapbass';
import {
    LEAD_HARMONICS, LEAD_FRAMES, LEAD_LOOP_FRAME, LEAD_LOOP_START, LEAD_LOOP_END, LEAD_CARRIER, LEAD_POS, LEAD_RE, LEAD_IM,
} from './leaddata-beyond-imagination';
import {
    RS_FRAME_SECONDS, RS_MAX_BANDS,
    RS_KICK_FRAMES, RS_KICK_HARMONICS, RS_KICK_Q, RS_KICK_SEED, RS_KICK_BANDS, RS_KICK_CENTRES, RS_KICK_NOISE, RS_KICK_CLEAN, RS_KICK_AIR, RS_KICK_RINGS, RS_KICK_TAIL_FROM, RS_KICK_TAIL, RS_KICK_TONE_TAIL, RS_KICK_PHASE, RS_KICK_TONE,
    RS_HIHAT_FRAMES, RS_HIHAT_HARMONICS, RS_HIHAT_Q, RS_HIHAT_SEED, RS_HIHAT_BANDS, RS_HIHAT_CENTRES, RS_HIHAT_NOISE, RS_HIHAT_CLEAN, RS_HIHAT_AIR, RS_HIHAT_RINGS, RS_HIHAT_TAIL_FROM, RS_HIHAT_TAIL, RS_HIHAT_TONE_TAIL, RS_HIHAT_PHASE, RS_HIHAT_TONE,
    RS_BOOGIE_FRAMES, RS_BOOGIE_HARMONICS, RS_BOOGIE_Q, RS_BOOGIE_SEED, RS_BOOGIE_BANDS, RS_BOOGIE_CENTRES, RS_BOOGIE_NOISE, RS_BOOGIE_CLEAN, RS_BOOGIE_AIR, RS_BOOGIE_RINGS, RS_BOOGIE_TAIL_FROM, RS_BOOGIE_TAIL, RS_BOOGIE_TONE_TAIL, RS_BOOGIE_PHASE, RS_BOOGIE_TONE,
    RS_SNARE_FRAMES, RS_SNARE_HARMONICS, RS_SNARE_Q, RS_SNARE_SEED, RS_SNARE_BANDS, RS_SNARE_CENTRES, RS_SNARE_NOISE, RS_SNARE_CLEAN, RS_SNARE_AIR, RS_SNARE_RINGS, RS_SNARE_TAIL_FROM, RS_SNARE_TAIL, RS_SNARE_TONE_TAIL, RS_SNARE_PHASE, RS_SNARE_TONE,
    RS_REVSNARE_FRAMES, RS_REVSNARE_HARMONICS, RS_REVSNARE_Q, RS_REVSNARE_SEED, RS_REVSNARE_BANDS, RS_REVSNARE_CENTRES, RS_REVSNARE_NOISE, RS_REVSNARE_CLEAN, RS_REVSNARE_AIR, RS_REVSNARE_RINGS, RS_REVSNARE_TAIL_FROM, RS_REVSNARE_TAIL, RS_REVSNARE_TONE_TAIL, RS_REVSNARE_PHASE, RS_REVSNARE_TONE,
} from './drumdata';
import {
    RS_BIKICK_FRAMES, RS_BIKICK_HARMONICS, RS_BIKICK_Q, RS_BIKICK_SEED, RS_BIKICK_BANDS, RS_BIKICK_CENTRES, RS_BIKICK_NOISE, RS_BIKICK_CLEAN, RS_BIKICK_AIR, RS_BIKICK_RINGS, RS_BIKICK_TAIL_FROM, RS_BIKICK_TAIL, RS_BIKICK_TONE_TAIL, RS_BIKICK_PHASE, RS_BIKICK_TONE,
    RS_BIPERC_FRAMES, RS_BIPERC_HARMONICS, RS_BIPERC_Q, RS_BIPERC_SEED, RS_BIPERC_BANDS, RS_BIPERC_CENTRES, RS_BIPERC_NOISE, RS_BIPERC_CLEAN, RS_BIPERC_AIR, RS_BIPERC_RINGS, RS_BIPERC_TAIL_FROM, RS_BIPERC_TAIL, RS_BIPERC_TONE_TAIL, RS_BIPERC_PHASE, RS_BIPERC_TONE,
    RS_BIBOOM_FRAMES, RS_BIBOOM_HARMONICS, RS_BIBOOM_Q, RS_BIBOOM_SEED, RS_BIBOOM_BANDS, RS_BIBOOM_CENTRES, RS_BIBOOM_NOISE, RS_BIBOOM_CLEAN, RS_BIBOOM_AIR, RS_BIBOOM_RINGS, RS_BIBOOM_TAIL_FROM, RS_BIBOOM_TAIL, RS_BIBOOM_TONE_TAIL, RS_BIBOOM_PHASE, RS_BIBOOM_TONE,
    RS_BISNARE_FRAMES, RS_BISNARE_HARMONICS, RS_BISNARE_Q, RS_BISNARE_SEED, RS_BISNARE_BANDS, RS_BISNARE_CENTRES, RS_BISNARE_NOISE, RS_BISNARE_CLEAN, RS_BISNARE_AIR, RS_BISNARE_RINGS, RS_BISNARE_TAIL_FROM, RS_BISNARE_TAIL, RS_BISNARE_TONE_TAIL, RS_BISNARE_PHASE, RS_BISNARE_TONE,
} from './drumdata-beyond-imagination';
import {
    SR, TWO_PI, Noise, Saw, Pulse, Sine, SVF, OnePole, Mode, Peak, Ensemble, PingPong, Delay,
    Warmth, Dimension, Follower,
    periodToSemis, semisToRatio, dbToGain, decayCoef, smoothCoef,
} from './dsp';

// ----------------------------------------------------------------- patches

export const PATCH_NONE: i32 = 0;
export const PATCH_PIANO: i32 = 1;
export const PATCH_KICK: i32 = 2;
export const PATCH_STRINGS_MAJ: i32 = 3;
export const PATCH_STRINGS_MIN: i32 = 4;
export const PATCH_SYNTH: i32 = 5;
export const PATCH_SYNTH_HI: i32 = 6;
export const PATCH_HIHAT: i32 = 7;
export const PATCH_BOOGIE: i32 = 8;
export const PATCH_SNARE: i32 = 9;
export const PATCH_REVSNARE: i32 = 10;
// Beyond Imagination
export const PATCH_CHORD: i32 = 11;     // a chord sample: triad, voiced by voice leading (ChordVoice)
export const PATCH_PAD: i32 = 12;       // subtractive voices (SubVoice), one recipe each in SynthSetup.sub
export const PATCH_SQUARE: i32 = 13;
export const PATCH_SAW: i32 = 14;
export const PATCH_BASS: i32 = 15;
export const PATCH_WAVE: i32 = 16;      // a single-cycle waveform, played back additively (WaveVoice)
export const PATCH_CRASH: i32 = 17;
// Beyond Imagination's drums, resynthesised (faust/synth/drumdata-beyond-imagination.ts)
export const PATCH_BI_KICK: i32 = 18;
export const PATCH_BI_BOOM: i32 = 19;
export const PATCH_BI_PERC: i32 = 20;
export const PATCH_BI_SNARE: i32 = 21;
// physical models (faust/sax.dsp, faust/slapbass.dsp)
export const PATCH_SAX: i32 = 22;
export const PATCH_SLAPBASS: i32 = 23;
export const PATCH_BRASS: i32 = 24;     // fat synth brass (BrassVoice, SynthSetup.brass)
export const PATCH_LEAD: i32 = 25;      // the lead sample re-engineered as harmonics over time (ResynthLeadVoice)
export const PATCH_JUPITER: i32 = 26;   // analogue brass, Jupiter-8 style, fitted to the lead sample (JupiterVoice)
export const PATCH_KICK_FORMULA: i32 = 27; // a drum-machine kick, fitted to the kick sample (FormulaKickVoice)
export const PATCH_BOOM_FORMULA: i32 = 28;  // that kick, a tom roll and noise (FormulaBoomVoice)
export const PATCH_SNARE_FORMULA: i32 = 29; // that kick, slowed down, under a wash of noise (FormulaSnareVoice)
export const PATCH_PERC_FORMULA: i32 = 30;  // a noise burst and six resonances (FormulaPercVoice)
export const NUM_PATCHES: i32 = 31;
/** The patches Sonic Dreams uses (its live instruments are 1 .. this - 1). */
export const SONIC_DREAMS_PATCHES: i32 = 11;

// Mix buses: where the instruments go once they are no longer tied to the
// Amiga's four channels.
export const BUS_PIANO: i32 = 0;
export const BUS_STRINGS: i32 = 1;
export const BUS_LEAD: i32 = 2;
export const BUS_KICK: i32 = 3;
export const BUS_SNARE: i32 = 4;
export const BUS_HIHAT: i32 = 5;
export const BUS_PERC: i32 = 6;
export const BUS_BASS: i32 = 7;
export const BUS_PAD: i32 = 8;
export const NUM_BUSES: i32 = 9;

/**
 * What to play for each sample of the module, and how. One shared instance;
 * synth.ts sets it up (see tracks/sonic-dreams/synth.ts).
 */
export class SynthSetup {
    /** sample number (1-based) -> patch, 0 = play the original sample */
    patchForSample: StaticArray<i32> = new StaticArray<i32>(32);
    /** per patch: output gain (level match against the sample), linear */
    gain: StaticArray<f32> = new StaticArray<f32>(NUM_PATCHES);
    /** per patch: the pitch in Hz that the tracker note C-2 (period 428) plays */
    refHz: StaticArray<f32> = new StaticArray<f32>(NUM_PATCHES);
    /** per patch: seconds a cut note (a new note on the channel) takes to fade */
    release: StaticArray<f32> = new StaticArray<f32>(NUM_PATCHES);
    /** per patch: the mix bus it plays into (BUS_*) */
    busForPatch: StaticArray<i32> = new StaticArray<i32>(NUM_PATCHES);

    // piano (faust/mpiano.dsp)
    // How a piano note dies away (on a real piano: fast, then slow, sooner on
    // higher keys, and the top partials first, so it grows darker):
    pianoSustainDb: f32 = 2.0;     // aftersound decay, dB/s, at C3 (tracker C-2)
    pianoSustainKey: f32 = 0.8;    //   x (pitch / C3)^this: higher keys die faster
    pianoPromptAmount: f32 = 0.7;  // share of the sound in the fast first stage (0.7: the aftersound sits ~10 dB down)
    pianoPromptDb: f32 = 12.0;     // first-stage decay, dB/s, at C3
    pianoPromptKey: f32 = 0.6;
    pianoHfLoss: f32 = 1.0;        // extra loss of the high partials (faust/mpiano.dsp hf_loss); 0 = none
    pianoDispersion: f32 = 4.0;    // stiffness: B = 3e-5 x this (measured on the sample: ~1.2e-4 at C3)
    pianoHammerTone: f32 = 1.0;    // hammer low-pass
    pianoChorus: f32 = 0.2;        // the piano body's chorus (width)
    pianoVelocityFromVolume: f32 = 0.6;   // how much the row's volume brightens the hammer
    // The sampled piano is one recorded note, transposed: its strong partials
    // 8-11 move with the pitch. A bell that follows the note gives that colour.
    pianoToneHarmonic: f32 = 9.5;
    pianoToneQ: f32 = 1.4;
    pianoToneDb: f32 = 9.0;

    // strings (U-110 string pad chords)
    drumsResynth: bool = false;    // true: the drums rebuilt from the samples' measurements (ResynthDrumVoice); false: DrumVoice
    drumsDenoise: f32 = 1.0;       // resynthesised drums: 0 = with the samples' 8-bit noise, 1 = without
    drumsAir: f32 = 1.0;           // resynthesised drums: 0 = the samples' bandwidth, 1 = up to 16-18 kHz
    airForPatch: StaticArray<f32> = new StaticArray<f32>(NUM_PATCHES).fill(1.0);   // x drumsAir, per drum
    drumsTail: f32 = 1.0;          // resynthesised drums: 1 = ring out naturally, 0 = stop where the sample did, between = shorter
    stringsBowed: bool = false;    // true: bowed waveguide strings (BowedStringsVoice); false: saws (StringsVoice)
    bowPressure: f32 = 0.35;       // bow force at full volume: higher = grittier, brighter
    bowPressureFromVolume: f32 = 0.6;   // how much the volume swells press the bow harder
    bowPosition: f32 = 0.127;      // where the bow sits on the string (STK's default)
    bowVibratoCents: f32 = 9.0;
    bowVibratoHz: f32 = 5.2;
    bowDetuneCents: f32 = 4.0;     // between the two players on each note
    stringsDetuneCents: f32 = 4.0;
    stringsCutoff: f32 = 7.5;      // x the chord's root
    stringsAttack: f32 = 0.008;

    // synth (korg15)
    synthCutoff: f32 = 11.0;       // x the note's pitch
    synthResonance: f32 = 0.9;
    synthDetuneCents: f32 = 7.0;   // the outermost saws, up and down
    synthSaws: i32 = 5;            // detuned saws in the stack, 1..7
    synthSpread: f32 = 0.7;        // 0 = all in the middle, 1 = outer saws hard left/right

    // kick: a sine sweeping down onto its note, a click, and two drum-head modes ringing
    kickLength: f32 = 0.5;         // seconds before the hit is faded out (the sample was 0.085)
    kickDecay: f32 = 0.6;          // body decay time
    kickSweep: f32 = 0.15;         // how long the pitch takes to drop onto the note
    kickClick: f32 = 1.0;          // beater click level (was 3)
    kickClickHz: f32 = 1500.0;     // click brightness
    kickHeadHz: f32 = 85.0;        // the drum head's resonance; a second mode rings 1.6x higher
    kickHeadRing: f32 = 0.4;       // how long the head rings (seconds)
    kickHeadMix: f32 = 0.5;        // how loud the head resonance is

    snareNoiseHz: f32 = 3200.0;    // centre of the snare's noise band (the designed snare)

    // hihat: metallic squares and noise, band-passed high, plus a body band
    hihatBodyHz: f32 = 3000.0;     // centre of the body band
    hihatBody: f32 = 0.2;          // how much body (0 = the thin hat as before)
    synthLfoHz: f32 = 0.6;
    synthLfoDepth: f32 = 0.35;

    // chords (ChordVoice): a chord sample plays a triad on the tracker note, and
    // the voicing is chosen like a player would, not transposed in parallel
    /** sample number (1-based) -> true: the chord sample is minor, false: major */
    chordMinorForSample: StaticArray<bool> = new StaticArray<bool>(32);
    chordVoiceLeading: bool = true;   // false: every chord in root position, moved in parallel (as the sample did)
    chordRange: f32 = 6.0;            // semitones the voicing's centre may move from the original's: keeps the register
    chordPull: f32 = 0.25;            // per semitone off the original's centre, against the movement of the voices
    /** per tracker channel: true = notes held through a chord change, the moving ones glide (legato) */
    chordLegato: StaticArray<bool> = new StaticArray<bool>(NUM_CHANNELS);
    chordGlide: f32 = 0.04;           // legato: seconds a moving voice takes to its new note
    chordDetuneCents: f32 = 6.0;      // the three saws on each chord note
    chordCutoff: f32 = 6.0;           // x the voicing's middle note
    chordResonance: f32 = 0.7;
    chordAttack: f32 = 0.006;
    /** true: a note fading out keeps its own pitch; false: it follows the channel to the next note's (Sonic Dreams) */
    tailKeepsPitch: bool = false;
    /**
     * One line per instrument: the module shared a channel between instruments, each
     * cutting the last one off. ring[patch] > 0: when another instrument takes its
     * channel, a note of this patch rings on instead, at its own pitch and volume, dying
     * away by 60 dB in that many seconds, until the instrument's next note on any channel
     * (so it never overlaps itself). 0: it is cut, as in the module.
     */
    ring: StaticArray<f32> = new StaticArray<f32>(NUM_PATCHES);
    /** per patch: how many notes it has played, on all channels */
    notesPlayed: StaticArray<i32> = new StaticArray<i32>(NUM_PATCHES);

    /** the recipes of the subtractive patches (SubVoice), per patch */
    sub: StaticArray<SubPatch> = new StaticArray<SubPatch>(NUM_PATCHES);
    sax: SaxParams = new SaxParams();
    slap: SlapParams = new SlapParams();
    brass: BrassParams = new BrassParams();

    /** WaveVoice: the chip wave's shape and how it is fattened */
    chip: ChipParams = new ChipParams();
    /** JupiterVoice: two oscillators, a 4-pole low-pass that opens at the attack */
    jupiter: JupiterParams = new JupiterParams();
    /** FormulaKickVoice: a sine that drops, the percussion's ring and a noise click */
    kick: KickParams = new KickParams();
    /** the other formula drums; boom and snare are layered from kick and perc */
    perc: PercParams = new PercParams();
    boom: BoomParams = new BoomParams();
    snare: SnareParams = new SnareParams();

    // crash: metallic squares and noise, long decay
    crashDecay: f32 = 1.6;
    crashLength: f32 = 2.5;
    crashHz: f32 = 6500.0;

    /** A drum's recipe is tuned at the period the module plays it at: pitch ratio 1 there. */
    drumAt(patch: i32, period: i32): void {
        this.refHz[patch] = 1.0 / semisToRatio(periodToSemis(<f32>period));
    }

    constructor() {
        for (let i = 0; i < NUM_PATCHES; i++) {
            this.gain[i] = 1.0;
            this.refHz[i] = 261.63;
            this.release[i] = 0.05;
            this.sub[i] = new SubPatch();
        }
    }
}

/**
 * One subtractive synth recipe (SubVoice): detuned saws, a pulse and a sine an
 * octave down, through a resonant low-pass with its own envelope.
 */
export class SubPatch {
    saws: i32 = 1;              // saws in the stack, 0..5
    detuneCents: f32 = 0.0;     // the outermost saws, up and down
    spread: f32 = 0.5;          // stereo spread of the saws
    sawLevel: f32 = 1.0;
    pulseLevel: f32 = 0.0;
    pulseWidth: f32 = 0.5;
    subLevel: f32 = 0.0;        // sine an octave down
    cutoff: f32 = 8.0;          // x the note's pitch
    resonance: f32 = 0.7;
    envCutoff: f32 = 0.0;       // extra cutoff at the attack, x the note's pitch, decaying
    envDecay: f32 = 0.3;        // seconds (to -60 dB) of the filter envelope
    attack: f32 = 0.005;        // seconds (time constant)
    decay: f32 = 1.0;           // seconds to -60 dB, towards the sustain level
    sustain: f32 = 1.0;         // 0..1
}

// ----------------------------------------------------------------- voices

/** One sounding note. The channel sets `hz` and `vol` every frame. */
export abstract class Voice {
    active: bool = false;
    releasing: bool = false;
    ringing: bool = false;  // releasing, but slowly: see SynthSetup.ring
    ringNote: i32 = 0;      // notesPlayed when it began to
    patch: i32 = 0;
    vol: f32 = 0;           // smoothed Paula volume, 0..1
    volTarget: f32 = 0;
    fade: f32 = 1;          // release fade, 1 -> 0
    fadeCoef: f32 = 0.999;
    t: i32 = 0;             // frames since the note started
    hz: f32 = 0;            // the pitch it played last (SynthChannel)
    left: f32 = 0;
    right: f32 = 0;
    setup: SynthSetup;

    constructor(setup: SynthSetup, patch: i32) { this.setup = setup; this.patch = patch; }

    trigger(hz: f32, vol: f32): void {
        this.active = true;
        this.releasing = false;
        this.ringing = false;
        this.fade = 1;
        this.t = 0;
        this.vol = vol;
        this.volTarget = vol;
        this.start(hz, vol);
    }

    release(): void {
        if (!this.active || (this.releasing && !this.ringing)) return;
        this.releasing = true;
        this.ringing = false;
        this.fadeCoef = decayCoef(this.setup.release[this.patch]);
        this.stop();
    }

    /** Another instrument takes the channel: ring on (SynthSetup.ring), or be cut. */
    giveWay(): void {
        const t60 = this.setup.ring[this.patch];
        if (t60 <= 0) { this.release(); return; }
        if (!this.active || this.releasing) return;
        this.releasing = true;
        this.ringing = true;
        this.ringNote = this.setup.notesPlayed[this.patch];
        this.fadeCoef = decayCoef(t60);
    }

    /** Render one frame into left/right (before volume and gain). */
    render(hz: f32, volSmooth: f32): void {
        this.vol += (this.volTarget - this.vol) * volSmooth;
        this.frame(hz);
        let g = this.vol * this.setup.gain[this.patch];
        if (this.releasing) {
            this.fade *= this.fadeCoef;
            g *= this.fade;
            if (this.fade < 0.0001) this.active = false;
        }
        this.left *= g;
        this.right *= g;
        this.t++;
    }

    abstract start(hz: f32, vol: f32): void;
    abstract frame(hz: f32): void;
    stop(): void { }
}

/**
 * The piano's level per key C-1 .. B-3 in dB, so that each key at full volume
 * plays as loud as the sample did there. The waveguide's output depends on how
 * the hammer's (fixed-seed) excitation meets each string's partials, so it is
 * uneven over the keyboard; measured with
 *   node tools/instrument-test.mjs --scan 01   (+ render both, tools/compare.py --scan --window 0.6:
 *   the strike, the first 0.6 s)
 */
const PIANO_KEY_DB: StaticArray<f32> = [
        -2.7, -2.2, 1.0, 1.5, 0.1, 1.5, -5.5, 0.3, -6.3, 1.4, 2.6, -3.7,
        3.2, -4.8, -3.5, 1.5, -1.4, 3.6, 0.3, -0.7, -1.3, 3.4, -3.6, -1.4,
        5.1, -2.2, 2.6, 0.2, -3.3, 2.9, -2.2, 3.5, -4.7, 2.2, 4.2, -3.4,
];

/** Acoustic piano: stiff-string waveguide, hammer and body from faust/mpiano.dsp. */
export class PianoVoice extends Voice {
    dsp: MpianoDsp = new MpianoDsp();
    fin: StaticArray<f32> = new StaticArray<f32>(0);
    fout: StaticArray<f32> = new StaticArray<f32>(2);
    toneL: Peak = new Peak();
    toneR: Peak = new Peak();
    keyGain: f32 = 0.25;
    prompt: f32 = 1;          // the first, fast stage of the decay, 1 -> 0
    promptCoef: f32 = 1;

    constructor(setup: SynthSetup, patch: i32) {
        super(setup, patch);
        this.dsp.init(<i32>SR);
    }

    start(hz: f32, vol: f32): void {
        const s = this.setup;
        const d = this.dsp;
        // like faust/mpiano.ts Mpiano.noteon: run the hammer 20 ms ahead, then open the gate
        // (field names from faust/mpiano.ts: the transpiler numbers the controls alphabetically)
        const key = hz / s.refHz[this.patch];            // 1 at C3
        // damping: each +0.5 multiplies the string's loss by 10; 0 gives ~14 dB/s
        const sustainDb = s.pianoSustainDb * Mathf.pow(key, s.pianoSustainKey);
        d.fHslider1 = hz;                                                   // freq
        d.fHslider2 = 1.0 - s.pianoVelocityFromVolume + s.pianoVelocityFromVolume * Mathf.sqrt(vol);   // gain
        d.fHslider7 = 1.0 + Mathf.log10(sustainDb / 14.0) * 0.5;            // damping
        d.fHslider6 = s.pianoDispersion;                                    // dispersion
        d.fHslider3 = s.pianoHammerTone;                                    // hammer_tone
        d.fHslider5 = s.pianoHfLoss;                                        // hf_loss
        this.prompt = 1;
        this.promptCoef = Mathf.pow(10.0, -s.pianoPromptDb * Mathf.pow(key, s.pianoPromptKey) / 20.0 / SR);
        // The hammer is noise / t^1.8, so its first few noise values decide how hard
        // it strikes: random by up to 9 dB. The tracker's volume is the dynamics
        // here, so every strike starts the noise from the same state.
        unchecked(d.iRec12[1] = 0);
        unchecked(d.iRec12_1[1] = 0);
        d.fButton0 = 1.0;
        d.control();
        for (let i = 0, n = <i32>(<f32>0.02 * SR); i < n; i++) d.frame(this.fin, this.fout);
        d.fButton0 = 0.0;
        d.fButton4 = 0.0;
        d.control();
        d.frame(this.fin, this.fout);
        d.fButton4 = 1.0;
        d.control();
        // each key's level, matched to the sample's (see PIANO_KEY_DB)
        const k = Mathf.max(0.0, Mathf.min(35.0, 12.0 + 12.0 * Mathf.log2(hz / s.refHz[this.patch])));
        const k0 = <i32>Mathf.floor(k);
        const k1 = k0 < 35 ? k0 + 1 : 35;
        const db = PIANO_KEY_DB[k0] + (PIANO_KEY_DB[k1] - PIANO_KEY_DB[k0]) * (k - <f32>k0);
        this.keyGain = 0.25 * 1.95 * dbToGain(db);
        this.toneL.set(hz * s.pianoToneHarmonic, s.pianoToneQ, s.pianoToneDb);
        this.toneR.set(hz * s.pianoToneHarmonic, s.pianoToneQ, s.pianoToneDb);
    }

    stop(): void {
        this.dsp.fButton4 = 0.0;
        this.dsp.control();
    }

    frame(hz: f32): void {
        this.dsp.frame(this.fin, this.fout);
        const a = this.setup.pianoPromptAmount;
        const g = this.keyGain * (1.0 - a + a * this.prompt);
        this.prompt *= this.promptCoef;
        this.left = this.toneL.next(this.fout[0]) * g;
        this.right = this.toneR.next(this.fout[1]) * g;
    }
}

/** SaxVoice (faust/sax.dsp): the breath follows the tracker volume. */
export class SaxParams {
    breathLow: f32 = 0.7;       // breath at volume 0 (with stiffness 0.5: the fraction of the reed's closing pressure)
    breathHigh: f32 = 0.7;      // ... and at 64. Equal: the volume is loudness only, as on the Amiga
    stiffness: f32 = 0.5;
    blowpos: f32 = 0.2;         // 0.5 = clarinet; lower = more even harmonics
    noise: f32 = 0.05;
    attack: f32 = 0.02;
    bell: f32 = 0.95;
    bellHz: f32 = 1500;         // above it the bell radiates instead of reflecting
    radiation: f32 = 0.5;
    radHz: f32 = 1500;          // what leaves the bell: above this corner
    tone: f32 = 8000;
    formantHz: f32 = 1600;      // a resonance of the body and the recording
    formantDb: f32 = 0;
    formantQ: f32 = 1;
    tuning: f32 = 1;            // samples, measured so the pitch is right
    keytrack: f32 = 0;          // 1: bellHz and tone move with the note (the timbre stays put in harmonics, like a sample's)
    keyRef: f32 = 261.63;       // the note bellHz and tone are set for
    kickNoise: f32 = 0.3;       // noise at the start: the tongue leaving the reed sets it going
    kickTime: f32 = 0.01;       // s
    preroll: f32 = 0;           // s run at note-on, unheard, so the note starts with the reed already going
    legato: bool = true;        // a new note on a sounding sax is tongued, not restarted
    tongueMs: f32 = 25;         // how long the tongue stops the air
}

/** SlapBassVoice (faust/slapbass.dsp): the thumb's force follows the tracker volume. */
export class SlapParams {
    forceLow: f32 = 0.3;        // force at volume 0
    forceHigh: f32 = 1.2;       // ... and at 64: harder slaps hit the frets more
    thumb: f32 = 1.0;           // ms
    pluckpos: f32 = 0.25;
    fretgap: f32 = 0.5;
    fret: f32 = 0.5;
    decay: f32 = 14;            // dB/s at the fundamental
    decayhi: f32 = 50;          // dB/s at 1 kHz
    mute: f32 = 300;            // dB/s after the note
    pickup: f32 = 0.16;
    pickuphz: f32 = 2500;
    pickupq: f32 = 1.2;
    tuning: f32 = 0;
    compRatio: f32 = 1;         // the recording's compressor (1 = off)
    compThresh: f32 = 0;        // dB
    compAttack: f32 = 0.0005;   // s
    compRelease: f32 = 0.05;    // s
    keytrack: f32 = 0;          // 1: thumb, decays and pickup resonance move with the note, like a sample's
    keyRef: f32 = 65.41;        // the note they are set for
}

/**
 * Saxophone, a physical model (faust/sax.dsp): a reed blown into a waveguide
 * bore. The pitch follows the tracker every frame; the breath follows the
 * volume (so volume slides blow softer or harder, darker or brighter); a new
 * note on a sounding sax is tongued (SynthChannel calls tongue()).
 */
export class SaxVoice extends Voice {
    dsp: SaxDsp = new SaxDsp();
    fin: StaticArray<f32> = new StaticArray<f32>(0);
    fout: StaticArray<f32> = new StaticArray<f32>(1);
    lastHz: f32 = -1;
    breath: f32 = 0;
    tongueLeft: i32 = 0;

    constructor(setup: SynthSetup, patch: i32) {
        super(setup, patch);
        this.dsp.init(<i32>SR);
    }

    breathFor(vol: f32): f32 {
        const p = this.setup.sax;
        return p.breathLow + (p.breathHigh - p.breathLow) * vol;
    }

    start(hz: f32, vol: f32): void {
        const p = this.setup.sax;
        const d = this.dsp;
        d.instanceClear();
        d.set_freq(hz);
        this.lastHz = hz;
        this.breath = this.breathFor(vol);
        d.set_breath(this.breath);
        d.set_stiffness(p.stiffness);
        d.set_blowpos(p.blowpos);
        d.set_noise(p.noise);
        d.set_attack(p.attack);
        d.set_release(this.setup.release[this.patch]);
        d.set_bell(p.bell);
        d.set_bellhz(p.bellHz);
        d.set_radiation(p.radiation);
        d.set_radhz(p.radHz);
        d.set_tone(p.tone);
        d.set_formanthz(p.formantHz);
        d.set_formantdb(p.formantDb);
        d.set_formantq(p.formantQ);
        d.set_tuning(p.tuning);
        d.set_keytrack(p.keytrack);
        d.set_keyref(p.keyRef);
        d.set_kicknoise(p.kickNoise);
        d.set_kicktime(p.kickTime);
        d.set_tongue(0);
        d.set_gate(1);
        this.tongueLeft = 0;
        d.control();
        for (let i = 0, n = <i32>(p.preroll * SR); i < n; i++) d.frame(this.fin, this.fout);
    }

    /** A new note without a new attack: the tongue stops the air for a moment. */
    tongue(vol: f32): void {
        this.volTarget = vol;
        this.tongueLeft = <i32>(this.setup.sax.tongueMs * 0.001 * SR);
        this.dsp.set_tongue(1);
        this.dsp.control();
    }

    stop(): void {
        this.dsp.set_gate(0);
        this.dsp.control();
    }

    frame(hz: f32): void {
        const d = this.dsp;
        let dirty = false;
        if (hz != this.lastHz) { d.set_freq(hz); this.lastHz = hz; dirty = true; }
        const br = this.breathFor(this.vol);
        if (Mathf.abs(br - this.breath) > 0.002) { this.breath = br; d.set_breath(br); dirty = true; }
        if (this.tongueLeft > 0) {
            this.tongueLeft--;
            if (this.tongueLeft == 0) { d.set_tongue(0); dirty = true; }
        }
        if (dirty) d.control();
        d.frame(this.fin, this.fout);
        // the level follows the volume (render's gain), the breath shapes the sound
        const y = this.fout[0] * (this.setup.sax.breathHigh / Mathf.max(this.breath, 0.05));
        this.left = y;
        this.right = y;
    }
}

/**
 * Slap bass, a physical model (faust/slapbass.dsp): a thumb-struck string
 * hitting the frets, heard by a pickup. The volume at the note sets how hard
 * the thumb hits (brighter, more fret); the pitch follows the tracker.
 */
export class SlapBassVoice extends Voice {
    dsp: SlapbassDsp = new SlapbassDsp();
    fin: StaticArray<f32> = new StaticArray<f32>(0);
    fout: StaticArray<f32> = new StaticArray<f32>(1);
    lastHz: f32 = -1;

    constructor(setup: SynthSetup, patch: i32) {
        super(setup, patch);
        this.dsp.init(<i32>SR);
    }

    start(hz: f32, vol: f32): void {
        const p = this.setup.slap;
        const d = this.dsp;
        d.instanceClear();
        d.set_freq(hz);
        this.lastHz = hz;
        d.set_force(p.forceLow + (p.forceHigh - p.forceLow) * vol);
        d.set_thumb(p.thumb);
        d.set_pluckpos(p.pluckpos);
        d.set_fretgap(p.fretgap);
        d.set_fret(p.fret);
        d.set_decay(p.decay);
        d.set_decayhi(p.decayhi);
        d.set_mute(p.mute);
        d.set_pickup(p.pickup);
        d.set_pickuphz(p.pickuphz);
        d.set_pickupq(p.pickupq);
        d.set_tuning(p.tuning);
        d.set_keytrack(p.keytrack);
        d.set_keyref(p.keyRef);
        d.set_compratio(p.compRatio);
        d.set_compthresh(p.compThresh);
        d.set_compattack(p.compAttack);
        d.set_comprelease(p.compRelease);
        d.set_gate(1);
        d.control();
    }

    stop(): void {
        this.dsp.set_gate(0);
        this.dsp.control();
    }

    frame(hz: f32): void {
        if (hz != this.lastHz) {
            this.dsp.set_freq(hz);
            this.lastHz = hz;
            this.dsp.control();
        }
        this.dsp.frame(this.fin, this.fout);
        this.left = this.fout[0];
        this.right = this.fout[0];
    }
}

/**
 * String pad chord (the module's maj/min.strpad.u110 samples are whole chords):
 * per chord note three PolyBLEP saws, detuned and spread in stereo, through a
 * low-pass that follows the chord.
 */
export class StringsVoice extends Voice {
    // chord notes in semitones from the root, and their levels (from the sample's spectrum)
    intervals: StaticArray<f32> = new StaticArray<f32>(4);
    levels: StaticArray<f32> = new StaticArray<f32>(4);
    saws: StaticArray<Saw> = new StaticArray<Saw>(12);
    lpL: SVF = new SVF();
    lpR: SVF = new SVF();
    hpL: SVF = new SVF();
    hpR: SVF = new SVF();
    env: f32 = 0;
    attackCoef: f32 = 0;
    lastHz: f32 = 0;
    noise: Noise;

    constructor(setup: SynthSetup, patch: i32, minor: bool, seed: u32) {
        super(setup, patch);
        this.noise = new Noise(seed);
        // G3 C4 E4 G4 (major) / G3 C4 Eb4 G4 (minor), root C4 at tracker C-2
        this.intervals[0] = -5; this.levels[0] = dbToGain(0);
        this.intervals[1] = 0; this.levels[1] = dbToGain(minor ? -1 : -3);
        this.intervals[2] = minor ? 3 : 4; this.levels[2] = dbToGain(minor ? -3 : -2);
        this.intervals[3] = 7; this.levels[3] = dbToGain(-3);
        for (let i = 0; i < 12; i++) this.saws[i] = new Saw();
        this.hpL.set(120, 0.7); this.hpR.set(120, 0.7);
    }

    start(hz: f32, vol: f32): void {
        for (let i = 0; i < 12; i++) this.saws[i].phase = (this.noise.next() + 1.0) * 0.5;
        this.env = 0;
        this.attackCoef = smoothCoef(this.setup.stringsAttack);
        this.lastHz = 0;
    }

    frame(hz: f32): void {
        const s = this.setup;
        if (hz != this.lastHz) {
            this.lastHz = hz;
            const fc = hz * s.stringsCutoff;
            this.lpL.set(fc, 0.6); this.lpR.set(fc, 0.6);
        }
        const det = semisToRatio(s.stringsDetuneCents * 0.01) - 1.0;
        let l: f32 = 0, r: f32 = 0;
        for (let n = 0; n < 4; n++) {
            const f = hz * semisToRatio(this.intervals[n]);
            const lev = this.levels[n];
            const a = this.saws[n * 3].next(f);
            const b = this.saws[n * 3 + 1].next(f * (1.0 + det));
            const c = this.saws[n * 3 + 2].next(f * (1.0 - det * 0.93));
            l += (a + b * 0.6 + c * 0.3) * lev;
            r += (a + b * 0.3 + c * 0.6) * lev;
        }
        this.env += (1.0 - this.env) * this.attackCoef;
        this.left = this.hpL.hp(this.lpL.lp(l)) * this.env * 0.18;
        this.right = this.hpR.hp(this.lpR.lp(r)) * this.env * 0.18;
    }
}

/**
 * One bowed string: a digital waveguide in two halves, neck side and bridge
 * side, with the bow between them (after Smith, and Cook's STK `Bowed`). Each
 * sample the bow table decides how much the bow drags the string along: the
 * stick-slip of a real bow, so the tone builds up and roughens with pressure.
 */
export class BowedString {
    neck: Delay = new Delay(<i32>(SR / 30.0));
    bridge: Delay = new Delay(<i32>(SR / 30.0 * 0.3));
    loss: OnePole = new OnePole();
    neckOut: f32 = 0;
    bridgeOut: f32 = 0;
    neckLen: f32 = 100;
    bridgeLen: f32 = 20;
    out: f32 = 0;

    lossDelay: f32 = 0;   // the loss filter's delay at low frequencies, in samples

    constructor() {
        this.loss.setHz(4000);   // with the 0.95 below: enough loss that the low strings stay in one
                                 // vibration (less, and they jump to a louder one after a second or two)
        const p: f32 = 1.0 - this.loss.a;
        this.lossDelay = p / (1.0 - p);
    }

    tune(hz: f32, beta: f32): void {
        // the loop is both delays plus the loss filter
        const base = Mathf.max(8.0, SR / hz - this.lossDelay);
        this.bridgeLen = Mathf.max(2.0, base * beta);
        this.neckLen = Mathf.max(2.0, base - this.bridgeLen);
    }

    /** bowVel: the bow's speed; slope: from the bow pressure (5 - 4 x pressure in STK). */
    @inline tick(bowVel: f32, slope: f32, vibrato: f32): f32 {
        const bridgeRefl = -this.loss.next(this.bridgeOut) * 0.95;
        const nutRefl = -this.neckOut;
        const stringVel = bridgeRefl + nutRefl;
        const dv = bowVel - stringVel;
        // STK BowTable: (|dv x slope| + 0.75)^-4, at most 1
        let b = Mathf.abs(dv * slope) + 0.75;
        b = b * b; b = 1.0 / (b * b);
        if (b > 1.0) b = 1.0;
        const nv = dv * b;
        this.neck.write(bridgeRefl + nv);
        this.bridge.write(nutRefl + nv);
        this.neckOut = this.neck.read(this.neckLen * vibrato);
        this.bridgeOut = this.bridge.read(this.bridgeLen);
        this.out = this.bridgeOut;
        return this.bridgeOut;
    }
}

/**
 * The string pad chord as a small bowed section: per chord note two players
 * (left and right), each a BowedString with its own detuning, vibrato and
 * drift, then a violin-family body (air, wood and bridge resonances).
 */
export class BowedStringsVoice extends Voice {
    intervals: StaticArray<f32> = new StaticArray<f32>(4);
    levels: StaticArray<f32> = new StaticArray<f32>(4);
    strings: StaticArray<BowedString> = new StaticArray<BowedString>(8);
    vib: StaticArray<f32> = new StaticArray<f32>(8);      // vibrato phases
    vibRate: StaticArray<f32> = new StaticArray<f32>(8);
    drift: StaticArray<f32> = new StaticArray<f32>(8);    // slow random pitch drift, cents
    driftTarget: StaticArray<f32> = new StaticArray<f32>(8);
    detune: StaticArray<f32> = new StaticArray<f32>(8);
    bodyL: StaticArray<Peak> = new StaticArray<Peak>(3);
    bodyR: StaticArray<Peak> = new StaticArray<Peak>(3);
    lpL: SVF = new SVF();
    lpR: SVF = new SVF();
    hpL: SVF = new SVF();
    hpR: SVF = new SVF();
    bow: f32 = 0;          // bow speed envelope
    lastHz: f32 = 0;
    noise: Noise;

    constructor(setup: SynthSetup, patch: i32, minor: bool, seed: u32) {
        super(setup, patch);
        this.noise = new Noise(seed);
        this.intervals[0] = -5; this.levels[0] = dbToGain(0);
        this.intervals[1] = 0; this.levels[1] = dbToGain(minor ? -1 : -3);
        this.intervals[2] = minor ? 3 : 4; this.levels[2] = dbToGain(minor ? -3 : -2);
        this.intervals[3] = 7; this.levels[3] = dbToGain(-3);
        for (let i = 0; i < 8; i++) this.strings[i] = new BowedString();
        // body: air resonance and wood (low, warm), a little bridge hill
        const f: StaticArray<f32> = [230, 470, 2600];
        const g: StaticArray<f32> = [8, 2, 1];
        const q: StaticArray<f32> = [1, 2, 1];
        for (let i = 0; i < 3; i++) {
            const a = new Peak(); a.set(f[i], q[i], g[i]); this.bodyL[i] = a;
            const b = new Peak(); b.set(f[i] * 1.04, q[i], g[i]); this.bodyR[i] = b;
        }
        this.lpL.set(4200, 0.6); this.lpR.set(4200, 0.6);
        this.hpL.set(110, 0.7); this.hpR.set(110, 0.7);
    }

    start(hz: f32, vol: f32): void {
        const s = this.setup;
        for (let i = 0; i < 8; i++) {
            this.vib[i] = (this.noise.next() + 1.0) * 0.5;
            this.vibRate[i] = s.bowVibratoHz * (0.85 + 0.15 * this.noise.next() + 0.15);
            this.drift[i] = this.noise.next() * 3.0;
            this.driftTarget[i] = this.noise.next() * 3.0;
            this.detune[i] = (i & 1) == 0 ? -s.bowDetuneCents * 0.5 : s.bowDetuneCents * 0.5;
        }
        this.bow = 0;
        this.lastHz = 0;
    }

    stop(): void { }

    frame(hz: f32): void {
        const s = this.setup;
        if (hz != this.lastHz || (this.t & 63) == 0) {
            // retune every 64 frames: pitch, detuning and the slow drift
            this.lastHz = hz;
            for (let i = 0; i < 8; i++) {
                this.drift[i] += (this.driftTarget[i] - this.drift[i]) * 0.002;
                if ((this.t & 16383) == 0) this.driftTarget[i] = this.noise.next() * 3.0;
                const cents = this.detune[i] + this.drift[i];
                const f = hz * semisToRatio(this.intervals[i >> 1] + cents * 0.01);
                this.strings[i].tune(f, s.bowPosition);
            }
        }
        // the bow: up to speed in ~20 ms; pressure follows the volume (the module's swells)
        this.bow += (1.0 - this.bow) * 0.0012;
        const pressure: f32 = s.bowPressure * (1.0 - s.bowPressureFromVolume + s.bowPressureFromVolume * this.vol);
        const slope: f32 = 5.0 - 4.0 * pressure;
        const bowVel: f32 = 0.2 * this.bow;
        let l: f32 = 0, r: f32 = 0;
        const vd: f32 = s.bowVibratoCents * 0.000578;   // cents -> delay ratio (ln 2 / 1200)
        for (let i = 0; i < 8; i++) {
            let ph = this.vib[i] + this.vibRate[i] / SR;
            if (ph >= 1.0) ph -= 1.0;
            this.vib[i] = ph;
            // vibrato fades in over the first half second, like a player
            const depth: f32 = vd * Mathf.min(1.0, <f32>this.t / (0.5 * SR));
            const y = this.strings[i].tick(bowVel, slope, 1.0 + depth * Mathf.sin(ph * 6.2831853)) * this.levels[i >> 1];
            if ((i & 1) == 0) l += y; else r += y;
        }
        for (let i = 0; i < 3; i++) { l = this.bodyL[i].next(l); r = this.bodyR[i].next(r); }
        this.left = this.hpL.hp(this.lpL.lp(l)) * 0.5;
        this.right = this.hpR.hp(this.lpR.lp(r)) * 0.5;
    }
}

/**
 * The korg15 synth: a stack of detuned saws spread across the stereo field
 * (synthSaws, 5 by default) and a saw an octave up in the middle, through a
 * resonant low-pass per side that slowly swells, as the sampled patch does.
 */
const MAX_SYNTH_SAWS = 7;
export class SynthVoice extends Voice {
    saws: StaticArray<Saw> = new StaticArray<Saw>(MAX_SYNTH_SAWS);
    o: Saw = new Saw();
    lpL: SVF = new SVF();
    lpR: SVF = new SVF();
    lfo: Sine = new Sine();
    env: f32 = 0;
    noise: Noise;

    constructor(setup: SynthSetup, patch: i32, seed: u32) {
        super(setup, patch);
        this.noise = new Noise(seed);
        for (let i = 0; i < MAX_SYNTH_SAWS; i++) this.saws[i] = new Saw();
    }

    start(hz: f32, vol: f32): void {
        for (let i = 0; i < MAX_SYNTH_SAWS; i++) this.saws[i].phase = (this.noise.next() + 1.0) * 0.5;
        this.o.phase = (this.noise.next() + 1.0) * 0.5;
        this.lfo.phase = 0.75;     // starts at its lowest: the sample dips, then swells
        this.env = 0;
    }

    frame(hz: f32): void {
        const s = this.setup;
        const n = <i32>Mathf.max(1.0, Mathf.min(<f32>MAX_SYNTH_SAWS, <f32>s.synthSaws));
        const det = semisToRatio(s.synthDetuneCents * 0.01) - 1.0;
        // same loudness whatever the count: unrelated saws add up by power
        const g: f32 = Mathf.sqrt(2.0 / <f32>n);
        let l: f32 = 0, r: f32 = 0;
        for (let i = 0; i < n; i++) {
            // -1 .. 1 across the stack: the outer saws are detuned the most and sit the widest
            const k: i32 = 2 * i - (n - 1);
            const pos: f32 = n == 1 ? <f32>0.0 : <f32>k / <f32>(n - 1);
            const y = this.saws[i].next(hz * (1.0 + det * pos)) * g;
            const pan: f32 = (pos * s.synthSpread + 1.0) * 0.7853982;   // 0 .. pi/2, equal power
            l += y * Mathf.cos(pan) * 1.4142136;
            r += y * Mathf.sin(pan) * 1.4142136;
        }
        const oct = this.o.next(hz * 2.0) * 0.6;
        l += oct; r += oct;
        const lfo = this.lfo.next(s.synthLfoHz);
        if ((this.t & 7) == 0) {
            const fc = hz * s.synthCutoff * (1.0 + s.synthLfoDepth * lfo);
            this.lpL.set(fc, s.synthResonance);
            this.lpR.set(fc, s.synthResonance);
        }
        this.env += (1.0 - this.env) * 0.01;
        const e = this.env * 0.3;
        this.left = this.lpL.lp(l) * e;
        this.right = this.lpR.lp(r) * e;
    }
}

/**
 * A chord sample played as a chord: three notes, each three detuned saws
 * (spread left, centre, right) at the full output rate, through a low-pass per
 * side that follows the voicing. The notes are absolute pitches (MIDI note
 * numbers), so the channel can choose the voicing (SynthChannel.voiceChord):
 * the inversion closest to the last chord within the original register, as a
 * player would, instead of the sample's one shape moved in parallel. Their
 * frequencies follow the channel's pitch (vibrato) through `root`, the note
 * the tracker plays. With legato the voice moves to the next chord without a
 * new attack: shared notes keep sounding, the others glide.
 */
export const CHORD_NOTES: i32 = 3;
export class ChordVoice extends Voice {
    saws: StaticArray<Saw> = new StaticArray<Saw>(CHORD_NOTES * 3);
    cur: StaticArray<f32> = new StaticArray<f32>(CHORD_NOTES);   // sounding pitch, MIDI note
    tgt: StaticArray<f32> = new StaticArray<f32>(CHORD_NOTES);
    root: f32 = 60;          // the MIDI note `hz` is the pitch of (the tracker note)
    third: i32 = 4;
    lpL: SVF = new SVF();
    lpR: SVF = new SVF();
    hpL: SVF = new SVF();
    hpR: SVF = new SVF();
    env: f32 = 0;
    attackCoef: f32 = 0;
    glideCoef: f32 = 0;
    noise: Noise;

    constructor(setup: SynthSetup, patch: i32, seed: u32) {
        super(setup, patch);
        this.noise = new Noise(seed);
        for (let i = 0; i < CHORD_NOTES * 3; i++) this.saws[i] = new Saw();
        this.hpL.set(110, 0.7); this.hpR.set(110, 0.7);
    }

    start(hz: f32, vol: f32): void {
        for (let i = 0; i < CHORD_NOTES * 3; i++) this.saws[i].phase = (this.noise.next() + 1.0) * 0.5;
        this.env = 0;
        this.attackCoef = smoothCoef(this.setup.chordAttack);
        this.glideCoef = smoothCoef(Mathf.max(0.001, this.setup.chordGlide));
        // until the channel voices it: root position on the note (a live key plays this)
        const r = <f32>Mathf.round(69.0 + 12.0 * Mathf.log2(Mathf.max(hz, 1.0) / 440.0));
        this.root = r;
        this.cur[0] = r; this.cur[1] = r + <f32>this.third; this.cur[2] = r + 7.0;
        for (let n = 0; n < CHORD_NOTES; n++) this.tgt[n] = this.cur[n];
    }

    /** Sound these notes (MIDI, ascending) over `root`; jump: at once, else glide. */
    voice(root: f32, notes: StaticArray<f32>, jump: bool): void {
        this.root = root;
        for (let n = 0; n < CHORD_NOTES; n++) {
            this.tgt[n] = notes[n];
            if (jump) this.cur[n] = notes[n];
        }
    }

    frame(hz: f32): void {
        const s = this.setup;
        let mid: f32 = 0;
        for (let n = 0; n < CHORD_NOTES; n++) {
            this.cur[n] += (this.tgt[n] - this.cur[n]) * this.glideCoef;
            mid += this.cur[n];
        }
        mid /= <f32>CHORD_NOTES;
        if ((this.t & 31) == 0) {
            const fc = hz * semisToRatio(mid - this.root) * s.chordCutoff;
            this.lpL.set(fc, s.chordResonance); this.lpR.set(fc, s.chordResonance);
        }
        const det = semisToRatio(s.chordDetuneCents * 0.01) - 1.0;
        let l: f32 = 0, r: f32 = 0;
        for (let n = 0; n < CHORD_NOTES; n++) {
            const f = hz * semisToRatio(this.cur[n] - this.root);
            const a = this.saws[n * 3].next(f);
            const b = this.saws[n * 3 + 1].next(f * (1.0 + det));
            const c = this.saws[n * 3 + 2].next(f * (1.0 - det * 0.93));
            l += a * 0.7 + b + c * 0.35;
            r += a * 0.7 + b * 0.35 + c;
        }
        this.env += (1.0 - this.env) * this.attackCoef;
        this.left = this.hpL.hp(this.lpL.lp(l)) * this.env * 0.2;
        this.right = this.hpR.hp(this.lpR.lp(r)) * this.env * 0.2;
    }
}

/**
 * Fat synth brass, as on the 80s polysynths: a stack of detuned saws and a saw an
 * octave down, through a 4-pole low-pass that snaps open at the attack (the brass
 * "blat") and settles quickly to a bright sustain, a short attack and a small
 * scoop up into the pitch, and air: wide band noise high up, strongest at the
 * attack. The volume also sets the brightness a little (louder is brighter).
 */
export class BrassParams {
    saws: i32 = 5;              // 1..7, spread evenly over +-detuneCents
    detuneCents: f32 = 16;
    drift: f32 = 3;             // cents: each layer's own random tuning per note, like analog oscillators
    spread: f32 = 0.8;          // stereo spread of the saws
    subLevel: f32 = 0.35;       // a saw an octave down, re the stack
    attack: f32 = 0.004;        // s (time constant) of the level
    cutoff: f32 = 10;           // x the note's pitch, sustained (at keyRef)
    keytrack: f32 = 0.7;        // how far the cutoff follows the note (1: fixed in harmonics)
    keyRef: f32 = 261.63;
    resonance: f32 = 1.0;
    envOct: f32 = 1.2;          // the filter's snap at the attack, octaves over the cutoff
    envAttack: f32 = 0.012;     // s to the top
    envDecay: f32 = 0.35;       // s (to -60 dB) back to the cutoff
    levelOct: f32 = 0.5;        // octaves darker from volume 64 to volume 16
    scoopCents: f32 = 15;       // the pitch starts this far below
    scoopTime: f32 = 0.02;      // s (time constant)
    air: f32 = 0.05;            // breath noise, sustained, re the saws
    airAttack: f32 = 3.0;       // x air at the attack, fading with the filter's snap
    airHz: f32 = 6000;          // the noise band's centre
    airQ: f32 = 0.5;            // wide
}

const MAX_BRASS_SAWS = 7;
export class BrassVoice extends Voice {
    saws: StaticArray<Saw> = new StaticArray<Saw>(MAX_BRASS_SAWS);
    offs: StaticArray<f32> = new StaticArray<f32>(MAX_BRASS_SAWS);   // each layer's drift, as a ratio
    sub: Saw = new Saw();
    f1L: SVF = new SVF(); f2L: SVF = new SVF();
    f1R: SVF = new SVF(); f2R: SVF = new SVF();
    airL: SVF = new SVF(); airR: SVF = new SVF();
    noise: Noise;
    amp: f32 = 0;
    aCoef: f32 = 0;
    fenv: f32 = 0;          // 0 -> 1 (attack) -> 0 (decay)
    rising: bool = true;
    feUp: f32 = 0; feDown: f32 = 0;
    scoop: f32 = 0;         // semitones below, decaying
    scoopCoef: f32 = 0;

    constructor(setup: SynthSetup, patch: i32, seed: u32) {
        super(setup, patch);
        this.noise = new Noise(seed);
        for (let i = 0; i < MAX_BRASS_SAWS; i++) this.saws[i] = new Saw();
    }

    start(hz: f32, vol: f32): void {
        const p = this.setup.brass;
        for (let i = 0; i < MAX_BRASS_SAWS; i++) {
            this.saws[i].phase = (this.noise.next() + 1.0) * 0.5;
            this.offs[i] = semisToRatio(this.noise.next() * p.drift * 0.01);
        }
        this.sub.phase = (this.noise.next() + 1.0) * 0.5;
        this.amp = 0;
        this.aCoef = smoothCoef(Mathf.max(0.0005, p.attack));
        this.fenv = 0;
        this.rising = true;
        this.feUp = 1.0 / Mathf.max(1.0, p.envAttack * SR);
        this.feDown = decayCoef(p.envDecay);
        this.scoop = p.scoopCents * 0.01;
        this.scoopCoef = 1.0 - smoothCoef(Mathf.max(0.001, p.scoopTime));
        this.f1L.reset(); this.f2L.reset(); this.f1R.reset(); this.f2R.reset();
        this.airL.reset(); this.airR.reset();
        this.airL.set(p.airHz, p.airQ); this.airR.set(p.airHz, p.airQ);
    }

    frame(hz: f32): void {
        const p = this.setup.brass;
        this.amp += (1.0 - this.amp) * this.aCoef;
        if (this.rising) {
            this.fenv += this.feUp;
            if (this.fenv >= 1.0) { this.fenv = 1.0; this.rising = false; }
        } else this.fenv *= this.feDown;
        this.scoop *= this.scoopCoef;
        const f = hz * semisToRatio(0.0 - this.scoop);
        if ((this.t & 15) == 0) {
            const level = Mathf.log2(Mathf.max(this.vol, 1.0 / 64.0)) * 0.5;      // 0 at 64, -1 at 16
            const oct = p.envOct * this.fenv + p.levelOct * level;
            const fc = p.cutoff * p.keyRef * Mathf.pow(hz / p.keyRef, p.keytrack) * Mathf.pow(2.0, oct);
            // two 2-pole sections: a 4-pole low-pass, the resonance in the second
            this.f1L.set(fc, 0.54); this.f2L.set(fc, p.resonance * 1.31);
            this.f1R.set(fc, 0.54); this.f2R.set(fc, p.resonance * 1.31);
        }
        const n: i32 = max<i32>(1, min<i32>(MAX_BRASS_SAWS, p.saws));
        const det = semisToRatio(p.detuneCents * 0.01) - 1.0;
        const g: f32 = Mathf.sqrt(1.0 / <f32>n);
        let l: f32 = 0, r: f32 = 0;
        for (let i: i32 = 0; i < n; i++) {
            const k: i32 = 2 * i - (n - 1);
            const pos: f32 = n == 1 ? <f32>0.0 : <f32>k / <f32>(n - 1);
            const y = this.saws[i].next(f * (1.0 + det * pos) * this.offs[i]) * g;
            const pan: f32 = (pos * p.spread + 1.0) * 0.7853982;
            l += y * Mathf.cos(pan) * 1.4142136;
            r += y * Mathf.sin(pan) * 1.4142136;
        }
        const s = this.sub.next(f * 0.5) * p.subLevel;
        l += s; r += s;
        // air: decorrelated left and right, more at the attack
        const a: f32 = p.air * (1.0 + p.airAttack * this.fenv);
        const nl: f32 = this.airL.bp(this.noise.next()) * a;
        const nr: f32 = this.airR.bp(this.noise.next()) * a;
        const e: f32 = this.amp * 0.3;
        this.left = (this.f2L.lp(this.f1L.lp(l)) + nl) * e;
        this.right = (this.f2R.lp(this.f1R.lp(r)) + nr) * e;
    }
}

/**
 * The lead sample, re-engineered (tools/lead-resynth.py): its harmonics' levels and
 * phases measured once per period through the attack and the loop, played additively
 * at the output rate. The time runs in periods of the note, so on every note the
 * attack and the loop's motion (its chorus) go as fast as the note, as when Paula
 * transposes the sample. The loop is seamless (its motion measured as a smooth
 * periodic curve), the 8-bit noise is left out, and the top end goes on past what the
 * sample held; harmonics fade out below 0.45 x the rate (no aliasing).
 */
export class ResynthLeadVoice extends Voice {
    pos: f32 = 0;           // periods into the sample
    k: i32 = 0;             // the frame at or before pos
    amp: f32 = 0;
    aCoef: f32 = smoothCoef(0.0005);

    constructor(setup: SynthSetup, patch: i32) { super(setup, patch); }

    start(hz: f32, vol: f32): void {
        this.pos = 0;
        this.k = 0;
        this.amp = 0;
    }

    frame(hz: f32): void {
        // the frames either side, and how far between them
        while (this.k + 1 < LEAD_FRAMES && this.pos >= LEAD_POS[this.k + 1]) this.k++;
        const k = this.k;
        const next = k + 1 < LEAD_FRAMES ? k + 1 : LEAD_LOOP_FRAME;
        const p0 = LEAD_POS[k];
        const p1 = k + 1 < LEAD_FRAMES ? LEAD_POS[k + 1] : LEAD_LOOP_END;
        const fr: f32 = Mathf.max(0.0, Mathf.min(1.0, (this.pos - p0) / (p1 - p0)));
        // the carrier's phase follows the position: the loop holds a whole number of its cycles,
        // so it meets itself at the seam
        let c = LEAD_CARRIER * this.pos;
        c -= Mathf.floor(c);
        const zr = Mathf.cos(c * TWO_PI), zi = Mathf.sin(c * TWO_PI);
        let wr: f32 = zr, wi: f32 = zi;
        let y: f32 = 0;
        const top: f32 = 0.45 * SR / Mathf.max(hz, 1.0);
        const a = k * LEAD_HARMONICS, b = next * LEAD_HARMONICS;
        for (let j = 0; j < LEAD_HARMONICS; j++) {
            const g: f32 = Mathf.min(1.0, top - <f32>(j + 1));    // fades out over the last harmonic below the top
            if (g <= 0) break;
            const re = LEAD_RE[a + j] + (LEAD_RE[b + j] - LEAD_RE[a + j]) * fr;
            const im = LEAD_IM[a + j] + (LEAD_IM[b + j] - LEAD_IM[a + j]) * fr;
            y += (re * wr - im * wi) * g;
            const t = wr * zr - wi * zi;
            wi = wr * zi + wi * zr;
            wr = t;
        }
        this.amp += (1.0 - this.amp) * this.aCoef;
        y *= this.amp;
        this.left = y;
        this.right = y;
        // on: as many periods per second as the note (the carrier lands on hz)
        this.pos += hz / (SR * LEAD_CARRIER);
        if (this.pos >= LEAD_LOOP_END) {
            this.pos -= LEAD_LOOP_END - LEAD_LOOP_START;
            this.k = LEAD_LOOP_FRAME;
        }
    }
}

/**
 * Analogue brass in the way of a Roland Jupiter-8 patch: VCO 1 a saw, VCO 2 a narrow
 * pulse, a little detuned so they beat slowly (the motion, never looping), into a
 * 4-pole low-pass that follows the key. At the attack the filter starts envOct octaves
 * down and opens with time constant envTime: the brass swell. The defaults are fitted
 * to the lead sample (09): the harmonic balance to 1.5 dB rms over its 16 harmonics,
 * the attack's level and brightness; above that the oscillators go on (hi-fi).
 */
export class JupiterParams {
    sawLevel: f32 = 0.53;
    pulseLevel: f32 = 0.47;
    pulseWidth: f32 = 0.05;
    detuneCents: f32 = 6;       // VCO 2 above VCO 1
    cutoff: f32 = 40;           // x the note's frequency, at the sustain
    keytrack: f32 = 1.0;        // 1: the cutoff follows the note
    keyRef: f32 = 400;
    q: f32 = 0.7;
    envOct: f32 = 3.0;          // the filter at the attack, octaves below the sustain
    envTime: f32 = 0.25;        // its opening, time constant (s)
    attack: f32 = 0.0075;       // the amp, time constant (s)
}

export class JupiterVoice extends Voice {
    saw: Saw = new Saw();
    pulse: Pulse = new Pulse();
    f1: SVF = new SVF(); f2: SVF = new SVF();
    noise: Noise;
    amp: f32 = 0; aCoef: f32 = 0;
    env: f32 = 0; eCoef: f32 = 0;      // env: 1 -> 0, the filter's distance below the sustain
    constructor(setup: SynthSetup, patch: i32, seed: u32) { super(setup, patch); this.noise = new Noise(seed); }
    start(hz: f32, vol: f32): void {
        const p = this.setup.jupiter;
        this.saw.phase = (this.noise.next() + 1.0) * 0.5;
        this.pulse.phase = (this.noise.next() + 1.0) * 0.5;
        this.amp = 0; this.aCoef = smoothCoef(Mathf.max(0.0005, p.attack));
        this.env = 1.0; this.eCoef = smoothCoef(Mathf.max(0.001, p.envTime));
        this.f1.reset(); this.f2.reset();
    }
    frame(hz: f32): void {
        const p = this.setup.jupiter;
        this.amp += (1.0 - this.amp) * this.aCoef;
        this.env -= this.env * this.eCoef;
        if ((this.t & 15) == 0) {
            let fc = p.cutoff * p.keyRef * Mathf.pow(hz / p.keyRef, p.keytrack) * Mathf.pow(2.0, 0.0 - p.envOct * this.env);
            fc = Mathf.min(fc, 0.45 * SR);
            this.f1.set(fc, 0.54); this.f2.set(fc, p.q);
        }
        const y = this.saw.next(hz) * p.sawLevel
                + this.pulse.next(hz * semisToRatio(p.detuneCents * 0.01), p.pulseWidth) * p.pulseLevel;
        const o = this.f2.lp(this.f1.lp(y)) * this.amp * 0.3;
        this.left = o; this.right = o;
    }
}

/**
 * The kick of Beyond Imagination (sample 06) as a formula. The sample is a drum
 * machine's kick with a hit of the percussion layered on it, and so is this:
 *  - the tone: a sine that drops fast from startHz to midHz (time constant sweep),
 *    holds, and falls on to endHz as it dies away. Its pitch and level follow the
 *    sample's waveform (to -17 dB, 10-80 ms); drive clips it softly;
 *  - the ring: the percussion's six resonances (KICK_RING_*), level ring;
 *  - the click: a burst of noise from clickLow up, with a quieter hiss of all
 *    frequencies that lasts longer under it, both up to clickHigh: the sample
 *    stopped at 4 kHz.
 * Every hit starts the noise from the same seed, so all hits are the same. hz is
 * the transposition (1 at the module's note).
 */
const KICK_RINGS: i32 = 6;
const KICK_RING_HZ: StaticArray<f32> = [506, 1055, 1565, 2315, 3082, 3850];
const KICK_RING_LEVEL: StaticArray<f32> = [0.208, 0.014, 0.136, 0.160, 0.076, 0.016];
const KICK_RING_DECAY: StaticArray<f32> = [0.032, 0.040, 0.012, 0.015, 0.060, 0.015];

export class KickParams {
    startHz: f32 = 290;
    midHz: f32 = 86.3;
    endHz: f32 = 59.5;
    sweep: f32 = 0.009;         // startHz -> midHz, time constant (s)
    fadeIn: f32 = 0.0094;       // the tone swells in under the click (s)
    hold: f32 = 0.0445;         // full level until here (s) ...
    decay: f32 = 0.0138;        // ... then dies away, time constant (s)
    tone: f32 = 0.95;
    drive: f32 = 0.3;           // soft clipping (0: a clean sine)
    ring: f32 = 1.0;            // the percussion layer, x its measured level
    click: f32 = 2.0;
    clickDecay: f32 = 0.007;
    hiss: f32 = 0.13;           // under the click, x its level
    hissDecay: f32 = 0.06;
    clickLow: f32 = 900;
    clickHigh: f32 = 7000;
    seed: i32 = 17;             // which burst of noise: each has its own colour
}

/** The kick's sound, at a speed: pitch and time together, as when Paula transposes. */
class KickSound {
    speed: f32 = 1;
    ph: f32 = 0; n: i32 = 0;
    sw: f32 = 1; drop: f32 = 1; amp: f32 = 1; camp: f32 = 1; hamp: f32 = 1;
    swK: f32 = 0; dropK: f32 = 0; aK: f32 = 0; cK: f32 = 0; hK: f32 = 0;   // per-frame multipliers
    rph: StaticArray<f32> = new StaticArray<f32>(KICK_RINGS);
    ramp: StaticArray<f32> = new StaticArray<f32>(KICK_RINGS);
    rK: StaticArray<f32> = new StaticArray<f32>(KICK_RINGS);
    noise: Noise = new Noise(77);
    hp: SVF = new SVF(); lp: SVF = new SVF();
    start(k: KickParams, speed: f32): void {
        this.speed = speed;
        this.ph = 0.22; this.n = 0;                 // the sample's phase
        this.sw = 1; this.drop = 1; this.amp = 1; this.camp = 1; this.hamp = 1;
        this.swK = 1.0 - smoothCoef(k.sweep / speed); this.dropK = 1.0 - smoothCoef(0.012 / speed);
        this.aK = 1.0 - smoothCoef(k.decay / speed);
        this.cK = 1.0 - smoothCoef(k.clickDecay / speed); this.hK = 1.0 - smoothCoef(k.hissDecay / speed);
        for (let i = 0; i < KICK_RINGS; i++) {
            this.rph[i] = 0; this.ramp[i] = KICK_RING_LEVEL[i]; this.rK[i] = 1.0 - smoothCoef(KICK_RING_DECAY[i] / speed);
        }
        this.noise.s = <u32>max<i32>(1, k.seed) * 2654435761;
        this.hp.reset(); this.lp.reset();
        this.hp.set(k.clickLow * speed, 0.7071); this.lp.set(k.clickHigh * speed, 0.7071);
    }
    @inline private softclip(x: f32): f32 { const e = Mathf.exp(2.0 * x); return (e - 1.0) / (e + 1.0); }
    next(k: KickParams): f32 {
        const hz = this.speed;
        const at: f32 = <f32>this.n * hz / SR;      // seconds into the sound
        // the tone
        const f = k.endHz + (k.midHz - k.endHz) * this.drop + (k.startHz - k.midHz) * this.sw;
        this.sw *= this.swK;
        if (at > k.hold) { this.amp *= this.aK; this.drop *= this.dropK; }
        const u: f32 = at / Mathf.max(k.fadeIn, 0.0001);
        const swell: f32 = u > 4.0 ? <f32>1.0 : 1.0 - Mathf.exp(0.0 - u * u);
        const d = Mathf.max(k.drive, 0.01);
        let y: f32 = this.softclip(d * this.amp * swell * Mathf.sin(TWO_PI * this.ph)) / this.softclip(d) * k.tone;
        let p = this.ph + f * hz / SR; p -= Mathf.floor(p); this.ph = p;
        // the percussion's resonances
        for (let i = 0; i < KICK_RINGS; i++) {
            const a: f32 = i == 0 ? swell : <f32>1.0;       // the lowest swells in with the tone
            y += Mathf.sin(TWO_PI * this.rph[i]) * this.ramp[i] * k.ring * a;
            this.ramp[i] *= this.rK[i];
            let q = this.rph[i] + KICK_RING_HZ[i] * hz / SR; q -= Mathf.floor(q); this.rph[i] = q;
        }
        // the click and its hiss
        const z = this.noise.next();
        y += this.lp.lp(this.hp.hp(z) * this.camp + z * k.hiss * this.hamp) * k.click;
        this.camp *= this.cK; this.hamp *= this.hK;
        this.n++;
        return y * 0.5;
    }
}

export class FormulaKickVoice extends Voice {
    kick: KickSound = new KickSound();
    constructor(setup: SynthSetup, patch: i32) { super(setup, patch); }
    start(hz: f32, vol: f32): void { this.kick.start(this.setup.kick, hz); }
    frame(hz: f32): void { const y = this.kick.next(this.setup.kick); this.left = y; this.right = y; }
}

/**
 * The percussion hit (sample 0B, recorded into 06, 07 and 08): a burst of noise with
 * a hiss under it, and six resonances. Fitted to the two hits in sample 06: 3.2 dB
 * rms in third octaves every 3 ms, where the two hits differ by 3.5 dB.
 */
const PERC_RING_HZ: StaticArray<f32> = [505, 1055, 1565, 2315, 3082, 3850];
const PERC_RING_LEVEL: StaticArray<f32> = [0.214, 0.123, 0.193, 0.175, 0.206, 0.077];
const PERC_RING_DECAY: StaticArray<f32> = [0.032, 0.024, 0.018, 0.031, 0.035, 0.041];

export class PercParams {
    ring: f32 = 1.0;            // the resonances, x their measured levels
    ringDecay: f32 = 1.0;       // x their measured times
    click: f32 = 0.75;
    clickDecay: f32 = 0.0136;
    hiss: f32 = 0.12;           // under the click, x its level
    hissDecay: f32 = 0.05;
    clickLow: f32 = 3500;
    clickHigh: f32 = 5500;
    seed: i32 = 5;
}

class PercSound {
    speed: f32 = 1;
    rph: StaticArray<f32> = new StaticArray<f32>(6);
    ramp: StaticArray<f32> = new StaticArray<f32>(6);
    rK: StaticArray<f32> = new StaticArray<f32>(6);
    camp: f32 = 1; hamp: f32 = 1; cK: f32 = 0; hK: f32 = 0;
    noise: Noise = new Noise(5);
    hp: SVF = new SVF(); lp: SVF = new SVF();
    start(k: PercParams, speed: f32): void {
        this.speed = speed;
        for (let i = 0; i < 6; i++) {
            this.rph[i] = 0; this.ramp[i] = PERC_RING_LEVEL[i];
            this.rK[i] = 1.0 - smoothCoef(PERC_RING_DECAY[i] * k.ringDecay / speed);
        }
        this.camp = 1; this.hamp = 1;
        this.cK = 1.0 - smoothCoef(k.clickDecay / speed); this.hK = 1.0 - smoothCoef(k.hissDecay / speed);
        this.noise.s = <u32>max<i32>(1, k.seed) * 2654435761;
        this.hp.reset(); this.lp.reset();
        this.hp.set(k.clickLow * speed, 0.7071); this.lp.set(k.clickHigh * speed, 0.7071);
    }
    next(k: PercParams): f32 {
        let y: f32 = 0;
        for (let i = 0; i < 6; i++) {
            y += Mathf.sin(TWO_PI * this.rph[i]) * this.ramp[i] * k.ring;
            this.ramp[i] *= this.rK[i];
            let q = this.rph[i] + PERC_RING_HZ[i] * this.speed / SR; q -= Mathf.floor(q); this.rph[i] = q;
        }
        const z = this.noise.next();
        y += this.lp.lp(this.hp.hp(z) * this.camp + z * k.hiss * this.hamp) * k.click;
        this.camp *= this.cK; this.hamp *= this.hK;
        return y * 0.5;
    }
}

export class FormulaPercVoice extends Voice {
    perc: PercSound = new PercSound();
    constructor(setup: SynthSetup, patch: i32) { super(setup, patch); }
    start(hz: f32, vol: f32): void { this.perc.start(this.setup.perc, hz); }
    frame(hz: f32): void { const y = this.perc.next(this.setup.perc); this.left = y; this.right = y; }
}

/** A wash of noise: silent until from, swelling in, held until until, dying away (s). */
class NoiseWash {
    noise: Noise = new Noise(9);
    hp: SVF = new SVF(); lp: SVF = new SVF();
    env: f32 = 0; aK: f32 = 0; dK: f32 = 0;
    start(seed: u32, attack: f32, decay: f32, low: f32, high: f32): void {
        this.noise.s = seed; this.env = 0;
        this.aK = smoothCoef(Mathf.max(attack, 0.0002)); this.dK = 1.0 - smoothCoef(Mathf.max(decay, 0.001));
        this.hp.reset(); this.lp.reset(); this.hp.set(low, 0.7071); this.lp.set(high, 0.7071);
    }
    @inline next(at: f32, from: f32, until: f32, body: f32 = 0): f32 {
        if (at >= from) { if (at < until) this.env += (1.0 - this.env) * this.aK; else this.env *= this.dK; }
        const z = this.noise.next();        // (minus: the high-pass turns the phase around below its corner)
        return this.lp.lp(this.hp.hp(z) - z * body) * this.env;
    }
}

/**
 * The boom kick (sample 07): the kick (it is the same one: correlation 0.92), a roll
 * of tom hits at tomHz (BOOM_TOM_*: when, how loud, phase; fitted to the waveform with
 * the kick taken out) and noise that swells in and dies away, with two bursts in it.
 */
const BOOM_TOM_AT: StaticArray<f32> = [0.0085, 0.0366, 0.0874, 0.2251];
const BOOM_TOM_LEVEL: StaticArray<f32> = [0.56, 0.97, 1.56, 0.86];
const BOOM_TOM_PHASE: StaticArray<f32> = [0.704, 0.330, 0.426, 0.423];

export class BoomParams {
    kick: f32 = 0.9;
    tom: f32 = 1.0;             // the roll, x its measured level
    tomHz: f32 = 147;
    tomAttack: f32 = 0.013;
    tomDecay: f32 = 0.074;
    noise: f32 = 0.7;
    noiseAttack: f32 = 0.03;
    noiseDecay: f32 = 0.2;
    noiseLow: f32 = 600;
    noiseHigh: f32 = 9000;
    burst: f32 = 0.7;           // the two bursts, re the noise
}

export class FormulaBoomVoice extends Voice {
    kick: KickSound = new KickSound();
    wash: NoiseWash = new NoiseWash();
    n: i32 = 0; burst: f32 = 0;
    constructor(setup: SynthSetup, patch: i32) { super(setup, patch); }
    start(hz: f32, vol: f32): void {
        const b = this.setup.boom;
        this.n = 0; this.burst = 0;
        this.wash.start(4021, b.noiseAttack / hz, b.noiseDecay / hz, b.noiseLow * hz, b.noiseHigh * hz);
    }
    frame(hz: f32): void {
        const b = this.setup.boom;
        const at: f32 = <f32>this.n * hz / SR, dt: f32 = hz / SR;
        let y: f32 = 0;
        if (this.n == <i32>(0.0032 * SR / hz)) this.kick.start(this.setup.kick, hz);
        if (at > 0.0033) y += this.kick.next(this.setup.kick) * 2.0 * b.kick;
        for (let i = 0; i < 4; i++) {
            const s: f32 = at - BOOM_TOM_AT[i];
            if (s <= 0 || s > b.tomDecay * 9.0) continue;
            let c = b.tomHz * s + BOOM_TOM_PHASE[i]; c -= Mathf.floor(c);
            y += Mathf.sin(TWO_PI * c) * BOOM_TOM_LEVEL[i] * b.tom * Mathf.exp(0.0 - s / b.tomDecay) * (1.0 - Mathf.exp(0.0 - s / b.tomAttack));
        }
        if ((at >= 0.060 && at - dt < 0.060) || (at >= 0.085 && at - dt < 0.085)) this.burst = 1;
        y += this.wash.next(at, 0.012, 0.1) * b.noise * (1.0 + b.burst * this.burst);
        this.burst *= 1.0 - dt * 100.0;
        this.n++;
        y *= 0.5;
        this.left = y; this.right = y;
    }
}

/**
 * The snare (sample 08): the same kick again, at 0.82 of its speed (correlation 0.99),
 * under a burst and then a long wash of noise, with the percussion hit in it, slowed
 * down alike.
 */
export class SnareParams {
    kick: f32 = 1.0;
    speed: f32 = 0.82;          // of the kick and the percussion in it
    burst: f32 = 1.2;           // the noise at the very start ...
    burstDecay: f32 = 0.012;
    noise: f32 = 0.9;           // ... and the wash
    noiseFrom: f32 = 0.084;     // where it swells in (s)
    noiseAttack: f32 = 0.015;
    noiseHold: f32 = 0.40;      // where it starts to die away (s)
    noiseDecay: f32 = 0.30;
    noiseLow: f32 = 3000;
    noiseBody: f32 = 0.3;       // noise of all frequencies in the wash, re its top
    noiseHigh: f32 = 7000;      // (the sample stopped at 8 kHz)
    perc: f32 = 1.1;
}

export class FormulaSnareVoice extends Voice {
    kick: KickSound = new KickSound();
    perc: PercSound = new PercSound();
    wash: NoiseWash = new NoiseWash();
    first: NoiseWash = new NoiseWash();
    n: i32 = 0;
    constructor(setup: SynthSetup, patch: i32) { super(setup, patch); }
    start(hz: f32, vol: f32): void {
        const b = this.setup.snare;
        this.n = 0;
        this.first.start(733, 0.0005, b.burstDecay / hz, 1500.0 * hz, b.noiseHigh * hz);
        this.wash.start(9176, b.noiseAttack / hz, b.noiseDecay / hz, b.noiseLow * hz, b.noiseHigh * hz);
    }
    frame(hz: f32): void {
        const b = this.setup.snare;
        const at: f32 = <f32>this.n * hz / SR;
        let y: f32 = 0;
        if (this.n == <i32>(0.0111 * SR / hz)) this.kick.start(this.setup.kick, b.speed * hz);
        if (at > 0.0112) y += this.kick.next(this.setup.kick) * 2.0 * b.kick;
        if (this.n == <i32>(0.3035 * SR / hz)) this.perc.start(this.setup.perc, b.speed * hz);
        if (at > 0.3036) y += this.perc.next(this.setup.perc) * 2.0 * b.perc;
        y += this.first.next(at, 0.0, 0.012) * b.burst;
        y += this.wash.next(at, b.noiseFrom, b.noiseHold, b.noiseBody) * b.noise;
        this.n++;
        y *= 0.5;
        this.left = y; this.right = y;
    }
}

/** A subtractive synth voice; the recipe is SynthSetup.sub[patch] (SubPatch). */
const MAX_SUB_SAWS = 5;
export class SubVoice extends Voice {
    saws: StaticArray<Saw> = new StaticArray<Saw>(MAX_SUB_SAWS);
    pulse: Pulse = new Pulse();
    sub: Sine = new Sine();
    lpL: SVF = new SVF();
    lpR: SVF = new SVF();
    amp: f32 = 0;
    peak: bool = false;      // the attack has reached the top: decaying now
    fenv: f32 = 1;
    fCoef: f32 = 0;
    aCoef: f32 = 0;
    dCoef: f32 = 0;
    noise: Noise;

    constructor(setup: SynthSetup, patch: i32, seed: u32) {
        super(setup, patch);
        this.noise = new Noise(seed);
        for (let i = 0; i < MAX_SUB_SAWS; i++) this.saws[i] = new Saw();
    }

    start(hz: f32, vol: f32): void {
        const p = this.setup.sub[this.patch];
        for (let i = 0; i < MAX_SUB_SAWS; i++) this.saws[i].phase = (this.noise.next() + 1.0) * 0.5;
        this.pulse.phase = (this.noise.next() + 1.0) * 0.5;
        this.sub.phase = 0;
        this.amp = 0;
        this.peak = false;
        this.fenv = 1;
        this.fCoef = decayCoef(p.envDecay);
        this.aCoef = smoothCoef(Mathf.max(0.0005, p.attack));
        this.dCoef = decayCoef(p.decay);
        this.lpL.reset(); this.lpR.reset();
    }

    frame(hz: f32): void {
        const p = this.setup.sub[this.patch];
        // amp: up to 1 (time constant `attack`), then down towards `sustain`
        if (!this.peak) {
            this.amp += (1.02 - this.amp) * this.aCoef;
            if (this.amp >= 1.0) { this.amp = 1.0; this.peak = true; }
        } else {
            this.amp = p.sustain + (this.amp - p.sustain) * this.dCoef;
        }
        this.fenv *= this.fCoef;
        if ((this.t & 15) == 0) {
            const fc = hz * (p.cutoff + p.envCutoff * this.fenv);
            this.lpL.set(fc, p.resonance); this.lpR.set(fc, p.resonance);
        }
        const n = <i32>Mathf.min(<f32>MAX_SUB_SAWS, <f32>p.saws);
        const det = semisToRatio(p.detuneCents * 0.01) - 1.0;
        let l: f32 = 0, r: f32 = 0;
        if (n > 0) {
            const g: f32 = p.sawLevel * Mathf.sqrt(1.0 / <f32>n);
            for (let i = 0; i < n; i++) {
                const k: i32 = 2 * i - (n - 1);
                const pos: f32 = n == 1 ? <f32>0.0 : <f32>k / <f32>(n - 1);
                const y = this.saws[i].next(hz * (1.0 + det * pos)) * g;
                const pan: f32 = (pos * p.spread + 1.0) * 0.7853982;
                l += y * Mathf.cos(pan) * 1.4142136;
                r += y * Mathf.sin(pan) * 1.4142136;
            }
        }
        const c = this.pulse.next(hz, p.pulseWidth) * p.pulseLevel + this.sub.next(hz * 0.5) * p.subLevel;
        l += c; r += c;
        const e = this.amp * 0.3;
        this.left = this.lpL.lp(l) * e;
        this.right = this.lpR.lp(r) * e;
    }
}

/**
 * The chip wave (0A), synthesized: the module's 32-byte wave is a simple shape,
 * silent, then a drop to the bottom, a short hold, a rise (half a cosine) to the
 * top and a fall (a quarter cosine) back to zero, silent again (ChipParams). Its
 * harmonics are worked out from that shape once (as many as `harmonics`) and played
 * additively, fading out below 0.45 x the rate: the full top end and no aliasing,
 * where the 32 bytes held 16 harmonics. `unison` copies, detuned over
 * +-detuneCents and spread in stereo, fatten it.
 */
export class ChipParams {
    drop: f32 = 0.1248;         // where it drops to the bottom (0..1 of the period)
    hold: f32 = 0.0389;         // how long it stays there
    peak: f32 = 0.5717;         // where the rise reaches the top
    end: f32 = 0.8329;          // where the fall reaches zero
    harmonics: i32 = 64;
    unison: i32 = 3;            // 1..5
    detuneCents: f32 = 7;
    spread: f32 = 0.6;
    // worked out from the shape: harmonic k's cosine and sine amplitudes
    cosAmp: StaticArray<f32> = new StaticArray<f32>(64);
    sinAmp: StaticArray<f32> = new StaticArray<f32>(64);
    ready: bool = false;

    shape(t: f32): f32 {
        if (t < this.drop || t >= this.end) return 0;
        if (t < this.drop + this.hold) return -1;
        if (t < this.peak) return -Mathf.cos(3.1415927 * (t - this.drop - this.hold) / (this.peak - this.drop - this.hold));
        return Mathf.cos(1.5707964 * (t - this.peak) / (this.end - this.peak));
    }

    /** The shape's Fourier series, by summing over 4096 points of one period. */
    prepare(): void {
        const N = 4096;
        const n = min<i32>(64, this.harmonics);
        for (let k = 1; k <= 64; k++) { this.cosAmp[k - 1] = 0; this.sinAmp[k - 1] = 0; }
        for (let i = 0; i < N; i++) {
            const t = (<f32>i + 0.5) / <f32>N;
            const y = this.shape(t);
            if (y == 0) continue;
            for (let k = 1; k <= n; k++) {
                const w = TWO_PI * <f32>k * t;
                this.cosAmp[k - 1] += y * Mathf.cos(w) * (2.0 / <f32>N);
                this.sinAmp[k - 1] += y * Mathf.sin(w) * (2.0 / <f32>N);
            }
        }
        this.ready = true;
    }
}

export class WaveVoice extends Voice {
    phases: StaticArray<f32> = new StaticArray<f32>(5);
    noise: Noise;

    constructor(setup: SynthSetup, patch: i32, seed: u32) {
        super(setup, patch);
        this.noise = new Noise(seed);
    }

    start(hz: f32, vol: f32): void {
        const c = this.setup.chip;
        if (!c.ready) c.prepare();
        this.phases[0] = 0;
        for (let i = 1; i < 5; i++) this.phases[i] = (this.noise.next() + 1.0) * 0.5;
    }

    /** One copy of the wave at phase ph (0..1). */
    @inline wave(ph: f32, hz: f32): f32 {
        const c = this.setup.chip;
        const zr = Mathf.cos(TWO_PI * ph), zi = Mathf.sin(TWO_PI * ph);
        let wr: f32 = zr, wi: f32 = zi;
        let y: f32 = 0;
        const top: f32 = 0.45 * SR / Mathf.max(hz, 1.0);
        const n = min<i32>(64, c.harmonics);
        for (let k = 0; k < n; k++) {
            const g: f32 = Mathf.min(1.0, top - <f32>(k + 1));
            if (g <= 0) break;
            y += (unchecked(c.cosAmp[k]) * wr + unchecked(c.sinAmp[k]) * wi) * g;
            const t = wr * zr - wi * zi;
            wi = wr * zi + wi * zr;
            wr = t;
        }
        return y;
    }

    frame(hz: f32): void {
        const c = this.setup.chip;
        const u: i32 = max<i32>(1, min<i32>(5, c.unison));
        const det = semisToRatio(c.detuneCents * 0.01) - 1.0;
        const g: f32 = Mathf.sqrt(1.0 / <f32>u);
        let l: f32 = 0, r: f32 = 0;
        for (let i: i32 = 0; i < u; i++) {
            const k: i32 = 2 * i - (u - 1);
            const pos: f32 = u == 1 ? <f32>0.0 : <f32>k / <f32>(u - 1);
            const f = hz * (1.0 + det * pos);
            const y = this.wave(this.phases[i], f) * g;
            let p = this.phases[i] + f / SR; p -= Mathf.floor(p); this.phases[i] = p;
            const pan: f32 = (pos * c.spread + 1.0) * 0.7853982;
            l += y * Mathf.cos(pan) * 1.4142136;
            r += y * Mathf.sin(pan) * 1.4142136;
        }
        this.left = l * 0.5;
        this.right = r * 0.5;
    }
}

/** Drums: one class, the patch picks the recipe. Pitch follows the period. */
export class DrumVoice extends Voice {
    noise: Noise;
    m1: Mode = new Mode();
    m2: Mode = new Mode();
    m3: Mode = new Mode();
    bp: SVF = new SVF();
    hp: SVF = new SVF();
    lp: SVF = new SVF();
    lp2: SVF = new SVF();
    sine: Sine = new Sine();
    metal: StaticArray<Pulse> = new StaticArray<Pulse>(6);
    ampEnv: f32 = 0;
    ampCoef: f32 = 0;
    bodyEnv: f32 = 0;
    bodyCoef: f32 = 0;
    pitchEnv: f32 = 0;
    pitchCoef: f32 = 0;
    ratio: f32 = 1;
    length: i32 = 0;        // frames until the one-shot ends (fades over 10 ms)
    headIn1: f32 = 0;
    headIn2: f32 = 0;

    constructor(setup: SynthSetup, patch: i32, seed: u32) {
        super(setup, patch);
        this.noise = new Noise(seed);
        for (let i = 0; i < 6; i++) this.metal[i] = new Pulse();
    }

    start(hz: f32, vol: f32): void {
        // 1 at the period the module plays the drum at (SynthSetup.drumAt)
        const r = hz;
        this.ratio = r;
        this.ampEnv = 1; this.bodyEnv = 1; this.pitchEnv = 1;
        this.m1.reset(); this.m2.reset(); this.m3.reset(); this.bp.reset(); this.hp.reset(); this.lp.reset(); this.lp2.reset();
        this.sine.phase = 0.0;
        const p = this.patch;
        if (p == PATCH_KICK) {
            const s = this.setup;
            this.ampCoef = decayCoef(s.kickDecay);
            this.pitchCoef = decayCoef(s.kickSweep);
            this.bp.set(s.kickClickHz * r, 0.5);
            this.m1.set(s.kickHeadHz * r, s.kickHeadRing);
            this.m2.set(s.kickHeadHz * 1.6 * r, s.kickHeadRing * 0.6);
            // a struck resonator rings at 1/sin(w): scale the strike so the head's mix is its level
            this.headIn1 = Mathf.sin(6.2831853 * s.kickHeadHz * r / SR);
            this.headIn2 = Mathf.sin(6.2831853 * s.kickHeadHz * 1.6 * r / SR);
            this.length = <i32>(s.kickLength / r * SR);
        } else if (p == PATCH_HIHAT) {
            this.ampCoef = decayCoef(0.2);
            this.bp.set(7000 * r, 0.8);
            this.hp.set(4500 * r, 0.7);
            this.lp.set(10000, 0.6);
            for (let i = 0; i < 6; i++) this.metal[i].phase = (this.noise.next() + 1.0) * 0.5;
            this.lp2.set(this.setup.hihatBodyHz * r, 2.0);   // used as the body band-pass
            this.length = <i32>(0.1 / r * SR);
        } else if (p == PATCH_SNARE) {
            this.ampCoef = decayCoef(1.6);       // the long tail
            this.bodyCoef = decayCoef(0.06);     // the hit: half the noise is gone in ~20 ms
            this.m1.set(205 * r, 0.4);
            this.m2.set(320 * r, 0.2);
            this.m3.set(100 * r, 0.25);
            this.bp.set(this.setup.snareNoiseHz * r, 0.5);
            this.hp.set(500 * r, 0.7);
            this.lp.set(6000, 0.6);
            this.length = <i32>(0.26 / r * SR);
        } else if (p == PATCH_REVSNARE) {
            // a snare backwards: the level rises until the sample's end, then stops
            this.length = <i32>(0.16 / r * SR);
            this.ampCoef = Mathf.pow(dbToGain(9.0), 1.0 / <f32>this.length);   // +9 dB over the length
            this.ampEnv = dbToGain(-9.0);
            this.bp.set(4000 * r, 0.6);
            this.hp.set(600 * r, 0.7);
            this.lp.set(9000, 0.7);
            this.lp2.set(300 * r, 0.7);
        } else if (p == PATCH_BOOGIE) {
            this.ampCoef = decayCoef(1.6);
            this.bodyCoef = decayCoef(1.8);
            this.m1.set(424 * r, 0.8);
            this.m2.set(476 * r, 0.7);
            this.m3.set(3170 * r, 0.4);
            this.bp.set(3000 * r, 0.7);
            this.lp.set(7000, 0.6);
            this.lp2.set(1500, 0.7);
            this.length = <i32>(0.25 / r * SR);
        } else if (p == PATCH_CRASH) {
            const s = this.setup;
            this.ampCoef = decayCoef(s.crashDecay / r);
            this.bodyCoef = decayCoef(0.08);              // the stick's hit, brighter
            this.bp.set(s.crashHz * r, 0.5);
            this.hp.set(2500 * r, 0.7);
            this.lp.set(14000, 0.6);
            this.lp2.set(s.crashHz * 1.6 * r, 0.9);
            for (let i = 0; i < 6; i++) this.metal[i].phase = (this.noise.next() + 1.0) * 0.5;
            this.length = <i32>(s.crashLength / r * SR);
        }
    }

    frame(hz: f32): void {
        const p = this.patch;
        const r = this.ratio;
        let y: f32 = 0;
        const t = this.t;
        if (p == PATCH_KICK) {
            // sine sweeping 170 -> 52 Hz, a click on top, a little drive
            const f: f32 = (56.0 + 150.0 * this.pitchEnv * this.pitchEnv) * r;
            this.pitchEnv *= this.pitchCoef;
            const click: f32 = t < <i32>(0.008 * SR) ? this.bp.bp(this.noise.next()) * (1.0 - <f32>t / (0.008 * SR)) : 0;
            const s = this.setup;
            const head = this.m1.next(t == 0 ? this.headIn1 : 0.0) + 0.5 * this.m2.next(t == 0 ? this.headIn2 : 0.0);
            y = this.sine.next(f) * 1.6 + click * s.kickClick + head * s.kickHeadMix * 1.6;
            y = y / (1.0 + Mathf.abs(y) * 0.35);
            y *= this.ampEnv;
            this.ampEnv *= this.ampCoef;
        } else if (p == PATCH_HIHAT) {
            // six square waves at the classic metallic ratios plus noise, band-passed
            let m: f32 = 0;
            m += this.metal[0].next(205.3 * 2.0 * r, 0.5);
            m += this.metal[1].next(304.4 * 2.0 * r, 0.5);
            m += this.metal[2].next(369.6 * 2.0 * r, 0.5);
            m += this.metal[3].next(522.7 * 2.0 * r, 0.5);
            m += this.metal[4].next(540.0 * 2.0 * r, 0.5);
            m += this.metal[5].next(800.0 * 2.0 * r, 0.5);
            const src = m * 0.15 + this.noise.next() * 0.8;
            const x = this.bp.bp(src);
            const body = this.lp2.bp(src) * this.setup.hihatBody;
            y = (this.lp.lp(this.hp.hp(x)) + body) * this.ampEnv * 1.2;
            this.ampEnv *= this.ampCoef;
        } else if (p == PATCH_SNARE) {
            const imp: f32 = t == 0 ? 1.0 : 0.0;
            const body = this.m1.next(imp) * 0.012 + this.m2.next(imp) * 0.006 + this.m3.next(imp) * 0.008;
            const n = this.lp.lp(this.hp.hp(this.bp.bp(this.noise.next())));
            // a short hit, then the tail from half its level
            y = body + n * 1.6 * (0.62 * this.ampEnv + 0.38 * this.bodyEnv);
            this.ampEnv *= this.ampCoef;
            this.bodyEnv *= this.bodyCoef;
        } else if (p == PATCH_REVSNARE) {
            const nz = this.noise.next();
            const n = this.lp.lp(this.hp.hp(this.bp.bp(nz)));
            const low = this.lp2.lp(nz);
            y = (n * 0.8 + low * 1.5 + this.sine.next(130.0 * r) * 0.2) * this.ampEnv;
            this.ampEnv *= this.ampCoef;
        } else if (p == PATCH_BOOGIE) {
            const imp: f32 = t == 0 ? 1.0 : 0.0;
            const body = this.m1.next(imp) * 0.02 + this.m2.next(imp) * 0.015 + this.m3.next(imp) * 0.003;
            const nz = this.noise.next();
            const n = this.lp.lp(this.bp.bp(nz)) + this.lp2.lp(nz) * 0.15;
            y = body * this.bodyEnv + n * 0.5 * this.ampEnv;
            this.ampEnv *= this.ampCoef;
            this.bodyEnv *= this.bodyCoef;
        } else if (p == PATCH_CRASH) {
            // the hihat's metal, lower and denser, and noise: a wash that rings
            let m: f32 = 0;
            m += this.metal[0].next(205.3 * 1.3 * r, 0.5);
            m += this.metal[1].next(304.4 * 1.3 * r, 0.5);
            m += this.metal[2].next(369.6 * 1.3 * r, 0.5);
            m += this.metal[3].next(522.7 * 1.3 * r, 0.5);
            m += this.metal[4].next(540.0 * 1.3 * r, 0.5);
            m += this.metal[5].next(800.0 * 1.3 * r, 0.5);
            const src = m * 0.25 + this.noise.next() * 0.7;
            const wash = this.lp.lp(this.hp.hp(this.bp.bp(src)));
            const hit = this.lp2.bp(src);
            y = (wash * this.ampEnv + hit * this.bodyEnv * 0.8) * 1.3;
            this.ampEnv *= this.ampCoef;
            this.bodyEnv *= this.bodyCoef;
        }
        // the one-shot ends like the sample did, with a 10 ms fade
        const fadeLen = <i32>((p == PATCH_CRASH ? 0.3 : 0.01) * SR);
        if (t >= this.length) {
            const k: f32 = 1.0 - <f32>(t - this.length) / <f32>fadeLen;
            if (k <= 0) { this.active = false; y = 0; } else y *= k;
        }
        this.left = y;
        this.right = y;
    }
}

/**
 * A drum rebuilt from the measurements of its sample (faust/synth/drumdata.ts,
 * written by tools/drum-resynth.py): noise in 28 bands, each band two
 * band-passes in series with its own noise generator and a level every 2 ms,
 * restarted from the same seeds on every hit so that every hit is the same,
 * plus for the kick an oscillator whose phase follows the sample's zero
 * crossings, with 12 harmonics whose levels and phases change every 2 ms.
 * setup.drumsDenoise takes the samples' 8-bit noise out, setup.drumsAir adds the
 * bands above the samples' top (they were sampled at 12-22 kHz).
 * setup.drumsTail lets them ring out after the sample's end, at their measured
 * decay rates (the reverse snare keeps its cut).
 * Pitch works like a sample: hz is the playback ratio (1 at the module's note),
 * so the frames run faster and every frequency goes up with it.
 */
const RS_NOISE_SCALE: f32 = 1.7320508;   // Noise is uniform -1..1: unit variance
export class ResynthDrumVoice extends Voice {
    frames: i32 = 0;
    harmonics: i32 = 0;
    q: f32 = 1;
    seed: u32 = 1;
    nb: i32 = 0;
    centres: StaticArray<f32> = RS_KICK_CENTRES;
    noiseRaw: StaticArray<f32> = RS_KICK_NOISE;
    noiseClean: StaticArray<f32> = RS_KICK_CLEAN;
    noiseAir: StaticArray<f32> = RS_KICK_AIR;
    levels: StaticArray<f32> = new StaticArray<f32>(0);   // this hit's band levels, frame-major
    levelsDenoise: f32 = -1;
    levelsAir: f32 = -1;
    rings: bool = true;
    tailFrom: i32 = 0;       // the frame the tail starts from
    tailRates: StaticArray<f32> = RS_KICK_TAIL;          // dB/s per band
    toneTailRates: StaticArray<f32> = RS_KICK_TONE_TAIL;  // dB/s per harmonic
    tailStep: StaticArray<f32> = new StaticArray<f32>(RS_MAX_BANDS);   // per sample, this hit
    tailLevel: StaticArray<f32> = new StaticArray<f32>(RS_MAX_BANDS);
    toneStep: StaticArray<f32> = new StaticArray<f32>(16);
    toneLevel: StaticArray<f32> = new StaticArray<f32>(16);
    tailOn: bool = false;
    phase: StaticArray<f32> = RS_KICK_PHASE;
    tone: StaticArray<f32> = RS_KICK_TONE;
    bandA: StaticArray<SVF> = new StaticArray<SVF>(RS_MAX_BANDS);
    bandB: StaticArray<SVF> = new StaticArray<SVF>(RS_MAX_BANDS);
    noise: StaticArray<Noise> = new StaticArray<Noise>(RS_MAX_BANDS);
    bandOn: StaticArray<bool> = new StaticArray<bool>(RS_MAX_BANDS);
    ratio: f32 = 1;
    step: f64 = 0;          // frames per output sample
    pos: f64 = 0;

    constructor(setup: SynthSetup, patch: i32, seed: u32) {
        super(setup, patch);
        for (let b = 0; b < RS_MAX_BANDS; b++) {
            this.bandA[b] = new SVF();
            this.bandB[b] = new SVF();
            this.noise[b] = new Noise(1);
        }
        if (patch == PATCH_HIHAT) {
            this.frames = RS_HIHAT_FRAMES; this.harmonics = RS_HIHAT_HARMONICS; this.q = RS_HIHAT_Q; this.seed = RS_HIHAT_SEED;
            this.nb = RS_HIHAT_BANDS; this.centres = RS_HIHAT_CENTRES; this.noiseRaw = RS_HIHAT_NOISE; this.noiseClean = RS_HIHAT_CLEAN; this.noiseAir = RS_HIHAT_AIR;
            this.rings = RS_HIHAT_RINGS; this.tailFrom = RS_HIHAT_TAIL_FROM; this.tailRates = RS_HIHAT_TAIL; this.toneTailRates = RS_HIHAT_TONE_TAIL; this.phase = RS_HIHAT_PHASE; this.tone = RS_HIHAT_TONE;
        } else if (patch == PATCH_BOOGIE) {
            this.frames = RS_BOOGIE_FRAMES; this.harmonics = RS_BOOGIE_HARMONICS; this.q = RS_BOOGIE_Q; this.seed = RS_BOOGIE_SEED;
            this.nb = RS_BOOGIE_BANDS; this.centres = RS_BOOGIE_CENTRES; this.noiseRaw = RS_BOOGIE_NOISE; this.noiseClean = RS_BOOGIE_CLEAN; this.noiseAir = RS_BOOGIE_AIR;
            this.rings = RS_BOOGIE_RINGS; this.tailFrom = RS_BOOGIE_TAIL_FROM; this.tailRates = RS_BOOGIE_TAIL; this.toneTailRates = RS_BOOGIE_TONE_TAIL; this.phase = RS_BOOGIE_PHASE; this.tone = RS_BOOGIE_TONE;
        } else if (patch == PATCH_SNARE) {
            this.frames = RS_SNARE_FRAMES; this.harmonics = RS_SNARE_HARMONICS; this.q = RS_SNARE_Q; this.seed = RS_SNARE_SEED;
            this.nb = RS_SNARE_BANDS; this.centres = RS_SNARE_CENTRES; this.noiseRaw = RS_SNARE_NOISE; this.noiseClean = RS_SNARE_CLEAN; this.noiseAir = RS_SNARE_AIR;
            this.rings = RS_SNARE_RINGS; this.tailFrom = RS_SNARE_TAIL_FROM; this.tailRates = RS_SNARE_TAIL; this.toneTailRates = RS_SNARE_TONE_TAIL; this.phase = RS_SNARE_PHASE; this.tone = RS_SNARE_TONE;
        } else if (patch == PATCH_REVSNARE) {
            this.frames = RS_REVSNARE_FRAMES; this.harmonics = RS_REVSNARE_HARMONICS; this.q = RS_REVSNARE_Q; this.seed = RS_REVSNARE_SEED;
            this.nb = RS_REVSNARE_BANDS; this.centres = RS_REVSNARE_CENTRES; this.noiseRaw = RS_REVSNARE_NOISE; this.noiseClean = RS_REVSNARE_CLEAN; this.noiseAir = RS_REVSNARE_AIR;
            this.rings = RS_REVSNARE_RINGS; this.tailFrom = RS_REVSNARE_TAIL_FROM; this.tailRates = RS_REVSNARE_TAIL; this.toneTailRates = RS_REVSNARE_TONE_TAIL; this.phase = RS_REVSNARE_PHASE; this.tone = RS_REVSNARE_TONE;
        } else if (patch == PATCH_BI_KICK) {
            this.frames = RS_BIKICK_FRAMES; this.harmonics = RS_BIKICK_HARMONICS; this.q = RS_BIKICK_Q; this.seed = RS_BIKICK_SEED;
            this.nb = RS_BIKICK_BANDS; this.centres = RS_BIKICK_CENTRES; this.noiseRaw = RS_BIKICK_NOISE; this.noiseClean = RS_BIKICK_CLEAN; this.noiseAir = RS_BIKICK_AIR;
            this.rings = RS_BIKICK_RINGS; this.tailFrom = RS_BIKICK_TAIL_FROM; this.tailRates = RS_BIKICK_TAIL; this.toneTailRates = RS_BIKICK_TONE_TAIL; this.phase = RS_BIKICK_PHASE; this.tone = RS_BIKICK_TONE;
        } else if (patch == PATCH_BI_BOOM) {
            this.frames = RS_BIBOOM_FRAMES; this.harmonics = RS_BIBOOM_HARMONICS; this.q = RS_BIBOOM_Q; this.seed = RS_BIBOOM_SEED;
            this.nb = RS_BIBOOM_BANDS; this.centres = RS_BIBOOM_CENTRES; this.noiseRaw = RS_BIBOOM_NOISE; this.noiseClean = RS_BIBOOM_CLEAN; this.noiseAir = RS_BIBOOM_AIR;
            this.rings = RS_BIBOOM_RINGS; this.tailFrom = RS_BIBOOM_TAIL_FROM; this.tailRates = RS_BIBOOM_TAIL; this.toneTailRates = RS_BIBOOM_TONE_TAIL; this.phase = RS_BIBOOM_PHASE; this.tone = RS_BIBOOM_TONE;
        } else if (patch == PATCH_BI_PERC) {
            this.frames = RS_BIPERC_FRAMES; this.harmonics = RS_BIPERC_HARMONICS; this.q = RS_BIPERC_Q; this.seed = RS_BIPERC_SEED;
            this.nb = RS_BIPERC_BANDS; this.centres = RS_BIPERC_CENTRES; this.noiseRaw = RS_BIPERC_NOISE; this.noiseClean = RS_BIPERC_CLEAN; this.noiseAir = RS_BIPERC_AIR;
            this.rings = RS_BIPERC_RINGS; this.tailFrom = RS_BIPERC_TAIL_FROM; this.tailRates = RS_BIPERC_TAIL; this.toneTailRates = RS_BIPERC_TONE_TAIL; this.phase = RS_BIPERC_PHASE; this.tone = RS_BIPERC_TONE;
        } else if (patch == PATCH_BI_SNARE) {
            this.frames = RS_BISNARE_FRAMES; this.harmonics = RS_BISNARE_HARMONICS; this.q = RS_BISNARE_Q; this.seed = RS_BISNARE_SEED;
            this.nb = RS_BISNARE_BANDS; this.centres = RS_BISNARE_CENTRES; this.noiseRaw = RS_BISNARE_NOISE; this.noiseClean = RS_BISNARE_CLEAN; this.noiseAir = RS_BISNARE_AIR;
            this.rings = RS_BISNARE_RINGS; this.tailFrom = RS_BISNARE_TAIL_FROM; this.tailRates = RS_BISNARE_TAIL; this.toneTailRates = RS_BISNARE_TONE_TAIL; this.phase = RS_BISNARE_PHASE; this.tone = RS_BISNARE_TONE;
        } else {
            this.frames = RS_KICK_FRAMES; this.harmonics = RS_KICK_HARMONICS; this.q = RS_KICK_Q; this.seed = RS_KICK_SEED;
            this.nb = RS_KICK_BANDS; this.rings = RS_KICK_RINGS; this.tailFrom = RS_KICK_TAIL_FROM;
        }
    }

    start(hz: f32, vol: f32): void {
        const r = hz;
        this.ratio = r;
        this.step = <f64>r / (<f64>RS_FRAME_SECONDS * <f64>SR);
        this.pos = 0.5 * this.step - 0.5;     // frame k sits at the centre of its 2 ms
        this.makeLevels();
        // the tail: per-sample decay of each band and harmonic after the last frame
        const tl = this.setup.drumsTail;
        this.tailOn = this.rings && tl > 0.0;
        if (this.tailOn) {
            const k: f32 = 0.11512925 * r / (SR * tl);   // dB/s -> ln per sample (ln 10 / 20)
            for (let b = 0; b < this.nb; b++) { this.tailStep[b] = Mathf.exp(-this.tailRates[b] * k); this.tailLevel[b] = 1; }
            for (let h = 0; h < this.harmonics; h++) { this.toneStep[h] = Mathf.exp(-this.toneTailRates[h] * k); this.toneLevel[h] = 1; }
        }
        for (let b = 0; b < this.nb; b++) {
            const f = this.centres[b] * r;
            this.bandOn[b] = f < SR * 0.45;
            if (this.bandOn[b]) { this.bandA[b].set(f, this.q); this.bandB[b].set(f, this.q); }
            this.bandA[b].ic1 = 0; this.bandA[b].ic2 = 0; this.bandB[b].ic1 = 0; this.bandB[b].ic2 = 0;
            // the same noise on every hit (the generators the analysis picked), like a sample
            this.noise[b].s = this.seed * 31 + <u32>b * 0x9E3779B1 + 1;
        }
    }

    /** This hit's levels: the sample's, cleaned of its 8-bit noise and with air, as set. */
    makeLevels(): void {
        const d = this.setup.drumsDenoise, a = this.setup.drumsAir * this.setup.airForPatch[this.patch];
        const n = this.frames * this.nb;
        if (this.levels.length == n && d == this.levelsDenoise && a == this.levelsAir) return;
        if (this.levels.length != n) this.levels = new StaticArray<f32>(n);
        for (let i = 0; i < n; i++) {
            const r = this.noiseRaw[i], c = this.noiseClean[i], e = this.noiseAir[i];
            this.levels[i] = Mathf.sqrt((1.0 - d) * r * r + d * c * c + a * e * e);
        }
        this.levelsDenoise = d; this.levelsAir = a;
    }

    frame(hz: f32): void {
        // with a tail, the frames end where it starts
        const last = this.tailOn ? this.tailFrom : this.frames - 1;
        const p = this.pos;
        this.pos += this.step;
        // past the last frame: ring out (the tail), or a 2 ms fade and done, like the sample
        const tail = this.tailOn && p > <f64>last;
        if (!this.tailOn && p > <f64>last + 1.0) { this.active = false; this.left = 0; this.right = 0; return; }
        let k0 = <i32>Math.floor(p);
        let fr = <f32>(p - <f64>k0);
        if (k0 < 0) { k0 = 0; fr = 0; }
        let k1 = k0 + 1;
        if (k0 >= last) { k0 = last; k1 = last; fr = 0; }
        const end: f32 = (!tail && p > <f64>last) ? <f32>(<f64>last + 1.0 - p) : 1.0;
        let loudest: f32 = 0;

        let y: f32 = 0;
        const nb = this.nb;
        const lv = this.levels;
        for (let b = 0; b < nb; b++) {
            if (!this.bandOn[b]) continue;
            const g0 = unchecked(lv[k0 * nb + b]), g1 = unchecked(lv[k1 * nb + b]);
            const x = this.noise[b].next() * RS_NOISE_SCALE;
            const v = this.bandB[b].bp(this.bandA[b].bp(x));
            let g = g0 + (g1 - g0) * fr;
            if (tail) {
                const t = this.tailLevel[b] * this.tailStep[b];
                this.tailLevel[b] = t;
                g *= t;
                if (g > loudest) loudest = g;
            }
            y += v * g;
        }

        const H = this.harmonics;
        if (H > 0) {
            // phase: linear between frame centres, extrapolated before the first and after the last
            const ph = this.phase;
            let phi: f64;
            if (p < 0) phi = <f64>ph[0] + <f64>(ph[1] - ph[0]) * p;
            else if (p >= <f64>last) phi = <f64>ph[last] + <f64>(ph[last] - ph[last - 1]) * (p - <f64>last);
            else phi = <f64>ph[k0] + <f64>(ph[k0 + 1] - ph[k0]) * <f64>fr;
            const c1 = <f32>Math.cos(phi), s1 = <f32>Math.sin(phi);
            let c: f32 = c1, s: f32 = s1;
            const tn = this.tone;
            for (let h = 0; h < H; h++) {
                const i0 = (k0 * H + h) * 2, i1 = (k1 * H + h) * 2;
                let re = unchecked(tn[i0]) + (unchecked(tn[i1]) - unchecked(tn[i0])) * fr;
                let im = unchecked(tn[i0 + 1]) + (unchecked(tn[i1 + 1]) - unchecked(tn[i0 + 1])) * fr;
                if (tail) {
                    const t = this.toneLevel[h] * this.toneStep[h];
                    this.toneLevel[h] = t;
                    re *= t; im *= t;
                    const a = Mathf.abs(re) + Mathf.abs(im);
                    if (a > loudest) loudest = a;
                }
                y += re * c - im * s;
                const cn = c * c1 - s * s1;   // next harmonic: (c + i s)(c1 + i s1)
                s = s * c1 + c * s1;
                c = cn;
            }
        }
        y *= end;
        // the tail is done when everything is below -100 dB
        if (tail && loudest < 1e-5) this.active = false;
        this.left = y;
        this.right = y;
    }
}

// ----------------------------------------------------------------- channel

class DisplayVoice extends MidiVoice {
    nextframe(): void { }
}

const VOICES_PER_PATCH: i32 = 2;

/** A synth voice for a patch (the one place that says which class plays what). */
export function makeVoice(setup: SynthSetup, p: i32, seed: u32): Voice {
    if (p == PATCH_PIANO) return new PianoVoice(setup, p);
    if (p == PATCH_STRINGS_MAJ && setup.stringsBowed) return new BowedStringsVoice(setup, p, false, seed);
    if (p == PATCH_STRINGS_MIN && setup.stringsBowed) return new BowedStringsVoice(setup, p, true, seed);
    if (p == PATCH_STRINGS_MAJ) return new StringsVoice(setup, p, false, seed);
    if (p == PATCH_STRINGS_MIN) return new StringsVoice(setup, p, true, seed);
    if (p == PATCH_SYNTH || p == PATCH_SYNTH_HI) return new SynthVoice(setup, p, seed);
    if (p == PATCH_CHORD) return new ChordVoice(setup, p, seed);
    if (p == PATCH_PAD || p == PATCH_SQUARE || p == PATCH_SAW || p == PATCH_BASS) return new SubVoice(setup, p, seed);
    if (p == PATCH_WAVE) return new WaveVoice(setup, p, seed);
    if (p == PATCH_SAX) return new SaxVoice(setup, p);
    if (p == PATCH_BRASS) return new BrassVoice(setup, p, seed);
    if (p == PATCH_LEAD) return new ResynthLeadVoice(setup, p);
    if (p == PATCH_JUPITER) return new JupiterVoice(setup, p, seed);
    if (p == PATCH_KICK_FORMULA) return new FormulaKickVoice(setup, p);
    if (p == PATCH_BOOM_FORMULA) return new FormulaBoomVoice(setup, p);
    if (p == PATCH_SNARE_FORMULA) return new FormulaSnareVoice(setup, p);
    if (p == PATCH_PERC_FORMULA) return new FormulaPercVoice(setup, p);
    if (p == PATCH_SLAPBASS) return new SlapBassVoice(setup, p);
    if (p == PATCH_CRASH) return new DrumVoice(setup, p, seed);
    if (p >= PATCH_BI_KICK && p <= PATCH_BI_SNARE) return new ResynthDrumVoice(setup, p, seed);
    // the resynthesised drums exist for Sonic Dreams' samples only
    if (setup.drumsResynth && p < SONIC_DREAMS_PATCHES) return new ResynthDrumVoice(setup, p, seed);
    return new DrumVoice(setup, p, seed);
}

function isDrum(p: i32): bool {
    return p == PATCH_KICK || p == PATCH_HIHAT || p == PATCH_BOOGIE || p == PATCH_SNARE || p == PATCH_REVSNARE || p == PATCH_CRASH
        || (p >= PATCH_BI_KICK && p <= PATCH_BI_SNARE) || (p >= PATCH_KICK_FORMULA && p <= PATCH_PERC_FORMULA);
}

/**
 * One key of a LiveChannel: a synth voice played from a MIDI note. It
 * renders into its channel's signal (so the app's voice stealing can
 * crossfade it); the channel moves that into the instrument's mix bus.
 */
class LiveVoice extends MidiVoice {
    v: Voice;
    hz: f32 = 0;
    volSmooth: f32 = smoothCoef(0.003);

    constructor(channel: MidiChannel, v: Voice) {
        super(channel);
        this.v = v;
    }

    noteon(note: u8, velocity: u8): void {
        super.noteon(note, velocity);
        const p = this.v.patch;
        // melodic: equal temperament, A4 = 440 Hz; drums: middle C (60) plays them
        // as the module does, each semitone up or down tunes the drum by one
        const semis = <f32>note - (isDrum(p) ? 60.0 : 69.0);
        this.hz = (isDrum(p) ? 1.0 : 440.0) * Mathf.pow(2.0, semis / 12.0);
        this.v.trigger(this.hz, <f32>velocity / 127.0);
    }

    noteoff(): void {
        super.noteoff();
        // a drum plays its whole hit; everything else releases as in the song
        if (!isDrum(this.v.patch)) this.v.release();
    }

    isDone(): boolean {
        return !this.v.active;
    }

    nextframe(): void {
        const v = this.v;
        if (!v.active) return;
        v.render(this.hz, this.volSmooth);
        this.channel.signal.add(v.left, v.right);
    }
}

// for LiveChannel's voice factory, which runs inside MidiChannel's constructor
let liveSetup: SynthSetup | null = null;
let livePatch: i32 = 0;
let liveThird: i32 = 4;

/** A LiveChannel for `patch` with `polyphony` keys (minor: a chord patch plays minor triads). */
export function newLiveChannel(setup: SynthSetup, patch: i32, polyphony: i32, minor: bool = false): LiveChannel {
    liveSetup = setup;
    livePatch = patch;
    liveThird = minor ? 3 : 4;
    return new LiveChannel(setup, patch, polyphony);
}

function makeLiveVoice(setup: SynthSetup, patch: i32, seed: u32): Voice {
    const v = makeVoice(setup, patch, seed);
    if (v instanceof ChordVoice) (v as ChordVoice).third = liveThird;
    return v;
}

/**
 * One patch to play live from a MIDI keyboard (its own MIDI channel, after the
 * four tracker channels; song.js lists them with addInstrument). It plays into
 * the same mix bus as in the song, so it gets the same chorus, echo and reverb.
 */
export class LiveChannel extends MidiChannel {
    setup: SynthSetup;
    patch: i32;
    pianoBody: MpianoEffectDsp = new MpianoEffectDsp();
    bodyIn: StaticArray<f32> = new StaticArray<f32>(2);
    bodyOut: StaticArray<f32> = new StaticArray<f32>(2);

    /** Use newLiveChannel: the voices are made before this constructor's body runs. */
    constructor(setup: SynthSetup, patch: i32, polyphony: i32) {
        super(polyphony, (channel: MidiChannel, k: i32) => new LiveVoice(channel,
            makeLiveVoice(liveSetup as SynthSetup, livePatch, <u32>(0x51ED + k * 977 + livePatch * 31))));
        this.setup = setup;
        this.patch = patch;
        this.pianoBody.init(<i32>SR);
        this.pianoBody.fHslider0 = setup.pianoChorus;
        this.pianoBody.fHslider1 = 0.36;
        this.pianoBody.control();
    }

    preprocess(): void {
        let l = this.signal.left, r = this.signal.right;
        if (this.patch == PATCH_PIANO) {
            this.bodyIn[0] = l; this.bodyIn[1] = r;
            this.pianoBody.frame(this.bodyIn, this.bodyOut);
            l = this.bodyOut[0]; r = this.bodyOut[1];
        }
        const g = this.volume * 0.70710678;
        const bus = mixer.buses[this.setup.busForPatch[this.patch]];
        bus.left += l * g;
        bus.right += r * g;
        this.signal.clear();
    }
}

/**
 * One tracker channel played by synth voices. Like PaulaChannel it is a MIDI
 * channel, so the app's volume, pan, mute and solo work per tracker channel,
 * and channel 0 advances the replayer once per frame.
 */
export class SynthChannel extends MidiChannel {
    engine: ProTrackerEngine;
    index: i32;
    setup: SynthSetup;
    voices2: StaticArray<Voice>;     // VOICES_PER_PATCH per patch (patch 0 unused)
    current: Voice | null = null;
    lastTrigger: i32 = 0;
    paulaMode: bool = true;          // the current sample has no patch: play Paula's output
    lastPeriod: i32 = -1;
    hz: f32 = 0;
    volSmooth: f32 = smoothCoef(0.003);
    // the piano's body (comb network + chorus), shared by this channel's piano voices
    pianoBody: MpianoEffectDsp = new MpianoEffectDsp();
    bodyIn: StaticArray<f32> = new StaticArray<f32>(2);
    bodyOut: StaticArray<f32> = new StaticArray<f32>(2);
    /** Stereo position of this channel, -1 (left) .. 1 (right). */
    position: f32 = 0;
    // the last chord this channel voiced (MIDI notes, ascending), for voice leading
    lastChord: StaticArray<f32> = new StaticArray<f32>(CHORD_NOTES);
    hasLastChord: bool = false;
    chordNotes: StaticArray<f32> = new StaticArray<f32>(CHORD_NOTES);
    candidate: StaticArray<f32> = new StaticArray<f32>(CHORD_NOTES);

    constructor(engine: ProTrackerEngine, index: i32, setup: SynthSetup) {
        super(1, (channel: MidiChannel) => new DisplayVoice(channel));
        this.engine = engine;
        this.index = index;
        this.setup = setup;
        const v = new StaticArray<Voice>(NUM_PATCHES * VOICES_PER_PATCH);
        for (let p = 0; p < NUM_PATCHES; p++) {
            for (let k = 0; k < VOICES_PER_PATCH; k++) {
                v[p * VOICES_PER_PATCH + k] = makeVoice(setup, p, <u32>(index * 7919 + p * 131 + k * 17 + 1));
            }
        }
        this.voices2 = v;
        this.pianoBody.init(<i32>SR);
    }

    controlchange(controller: u8, value: u8): void {
        if ((controller >= 20 && <i32>controller < 20 + NUM_CHANNELS * 5) || (controller >= 116 && controller <= 119)) {
            this.engine.controlchange(controller, value);
        } else {
            super.controlchange(controller, value);
        }
    }

    /**
     * Voice a triad on `root` (MIDI note) into chordNotes: of the close voicings
     * (root position, first and second inversion, in any octave) whose centre is
     * within setup.chordRange of the original's (the sample's root position on
     * this note, so the register and the octave jumps the module wrote stay), the
     * one whose notes move the least from this channel's last chord, plus
     * setup.chordPull per semitone off the original centre so it does not drift.
     */
    voiceChord(root: f32, third: i32): void {
        const s = this.setup;
        const iv0: f32 = 0, iv1: f32 = <f32>third, iv2: f32 = 7;
        const centre: f32 = root + (iv0 + iv1 + iv2) / 3.0;
        let best: f32 = 1e9;
        // root position first: with no last chord, or voice leading off, it wins
        this.chordNotes[0] = root + iv0; this.chordNotes[1] = root + iv1; this.chordNotes[2] = root + iv2;
        if (s.chordVoiceLeading && this.hasLastChord) {
            for (let inv = 0; inv < 3; inv++) {
                for (let oct = -2; oct <= 2; oct++) {
                    const o: f32 = root + 12.0 * <f32>oct;
                    const c = this.candidate;
                    if (inv == 0) { c[0] = o + iv0; c[1] = o + iv1; c[2] = o + iv2; }
                    else if (inv == 1) { c[0] = o + iv1; c[1] = o + iv2; c[2] = o + iv0 + 12.0; }
                    else { c[0] = o + iv2; c[1] = o + iv0 + 12.0; c[2] = o + iv1 + 12.0; }
                    const mid: f32 = (c[0] + c[1] + c[2]) / 3.0;
                    const off: f32 = Mathf.abs(mid - centre);
                    if (off > s.chordRange) continue;
                    let cost: f32 = off * s.chordPull;
                    for (let n = 0; n < CHORD_NOTES; n++) cost += Mathf.abs(c[n] - this.lastChord[n]);
                    if (cost < best - 0.001) {
                        best = cost;
                        for (let n = 0; n < CHORD_NOTES; n++) this.chordNotes[n] = c[n];
                    }
                }
            }
        }
        for (let n = 0; n < CHORD_NOTES; n++) this.lastChord[n] = this.chordNotes[n];
        this.hasLastChord = true;
    }

    trigger(sample: i32, vol: f32): void {
        const patch = sample >= 0 ? this.setup.patchForSample[sample + 1] : PATCH_NONE;
        if (patch == PATCH_CHORD) {
            const third: i32 = this.setup.chordMinorForSample[sample + 1] ? 3 : 4;
            const root = <f32>Mathf.round(69.0 + 12.0 * Mathf.log2(Mathf.max(this.hz, 1.0) / 440.0));
            this.voiceChord(root, third);
            // legato: the sounding chord moves to the new one, without a new attack
            const cur = this.current;
            if (this.setup.chordLegato[this.index] && cur !== null && cur.active && !cur.releasing && cur instanceof ChordVoice) {
                for (let i = 0; i < this.voices2.length; i++) {
                    if (this.voices2[i] !== cur) this.voices2[i].release();
                }
                const cv = cur as ChordVoice;
                cv.third = third;
                cv.voice(root, this.chordNotes, false);
                cv.volTarget = vol;
                this.paulaMode = false;
                return;
            }
        }
        // the sax plays legato: a new note on a sounding sax is tongued
        if (patch == PATCH_SAX && this.setup.sax.legato) {
            const cur = this.current;
            if (cur !== null && cur.active && !cur.releasing && cur instanceof SaxVoice) {
                for (let i = 0; i < this.voices2.length; i++) {
                    if (this.voices2[i] !== cur) this.voices2[i].release();
                }
                (cur as SaxVoice).tongue(vol);
                this.paulaMode = false;
                return;
            }
        }
        // every sounding voice of this channel is cut, like Paula restarting
        // (or, with a ring time, gives way to another instrument and rings on)
        for (let i = 0; i < this.voices2.length; i++) {
            const v = this.voices2[i];
            if (v.patch == patch) v.release(); else v.giveWay();
        }
        this.setup.notesPlayed[patch]++;
        if (patch == PATCH_NONE) {
            this.paulaMode = true;
            this.current = null;
            return;
        }
        this.paulaMode = false;
        // a free voice of this patch, else the one that has been releasing longest
        let pick: Voice | null = null;
        for (let k = 0; k < VOICES_PER_PATCH; k++) {
            const v = this.voices2[patch * VOICES_PER_PATCH + k];
            if (!v.active) { pick = v; break; }
            if (pick === null || v.fade < (pick as Voice).fade) pick = v;
        }
        const v = pick as Voice;
        if (v instanceof ChordVoice) (v as ChordVoice).third = this.setup.chordMinorForSample[sample + 1] ? 3 : 4;
        v.trigger(this.hz, vol);
        if (v instanceof ChordVoice) {
            const root = <f32>Mathf.round(69.0 + 12.0 * Mathf.log2(Mathf.max(this.hz, 1.0) / 440.0));
            (v as ChordVoice).voice(root, this.chordNotes, true);
        }
        this.current = v;
    }

    preprocess(): void {
        const e = this.engine;
        const i = this.index;
        if (i == 0) e.nextframe();

        const s = this.setup;
        const period = e.voicePeriod[i];
        const vol = e.voiceVolume(i);
        const cur = this.current;
        if (period != this.lastPeriod) {
            this.lastPeriod = period;
            const patch = cur !== null ? (cur as Voice).patch : PATCH_NONE;
            this.hz = s.refHz[patch] * semisToRatio(periodToSemis(<f32>period));
        }
        if (e.triggerCount[i] != this.lastTrigger) {
            this.lastTrigger = e.triggerCount[i];
            // the pitch belongs to the new patch
            let sample = e.triggerSample[i];
            // a note on an empty sample: Paula would keep looping the previous one;
            // the empty sample's own number lets the setup give it a patch
            if (sample < 0) {
                const n = e.channels[i].n_samplenum;
                if (n >= 0 && e.sampleInfo[n * 6 + 1] == 0 && s.patchForSample[n + 1] != PATCH_NONE) sample = n;
            }
            const patch = sample >= 0 ? s.patchForSample[sample + 1] : PATCH_NONE;
            this.hz = s.refHz[patch] * semisToRatio(periodToSemis(<f32>period));
            this.trigger(sample, vol);
        }
        // Paula's volume register belongs to the channel, not the note: a releasing
        // voice follows it too, but only down (ProTracker had cut that note off, so its
        // tail must not come back up with the next note's volume)
        for (let k = 0; k < this.voices2.length; k++) {
            const v = this.voices2[k];
            if (!v.active) continue;
            if (v === this.current) v.volTarget = vol;
            else if (v.ringing) {
                if (s.notesPlayed[v.patch] != v.ringNote) v.release();     // its instrument plays on
            } else if (vol < v.volTarget) v.volTarget = vol;
        }

        // the voices go to their instruments' mix buses (Mixer), at the channel's
        // volume (CC7) and the -3 dB a centred MIDI channel would have had
        const g = this.volume * 0.70710678;
        const buses = mixer.buses;
        let pl: f32 = 0, pr: f32 = 0;
        for (let k = 0; k < this.voices2.length; k++) {
            const v = this.voices2[k];
            if (!v.active) continue;
            if (!v.releasing || !s.tailKeepsPitch) v.hz = this.hz;
            v.render(v.hz, this.volSmooth);
            if (v.patch == PATCH_PIANO) { pl += v.left; pr += v.right; continue; }
            const bus = buses[s.busForPatch[v.patch]];
            bus.left += v.left * g;
            bus.right += v.right * g;
        }
        // the piano body runs all the time so its tail rings out
        this.bodyIn[0] = pl; this.bodyIn[1] = pr;
        this.pianoBody.frame(this.bodyIn, this.bodyOut);
        const pb = buses[s.busForPatch[PATCH_PIANO]];
        pb.left += this.bodyOut[0] * g;
        pb.right += this.bodyOut[1] * g;

        // a sample without a patch: the original Paula voice, on the channel itself
        if (this.paulaMode) {
            const p = e.out[i];
            const pos = this.position;
            this.signal.left += p * (pos > 0 ? 1.0 - pos : 1.0);
            this.signal.right += p * (pos < 0 ? 1.0 + pos : 1.0);
        }
    }

    /** Set the piano body's chorus from the setup (call after changing it). */
    applyPianoBody(): void {
        this.pianoBody.fHslider0 = this.setup.pianoChorus;
        this.pianoBody.fHslider1 = 0.36;
        this.pianoBody.control();
    }
}

// ----------------------------------------------------------------- mixer

/** One instrument group in the mix. */
export class Bus {
    left: f32 = 0;
    right: f32 = 0;
    level: f32 = 1;
    position: f32 = 0;     // -1 left .. 1 right
    width: f32 = 1;        // stereo width of the instrument itself: 0 mono, 1 as it plays
    reverb: f32 = 0;       // send to the reverb
    delay: f32 = 0;        // send to the echo
    chorus: Ensemble | null = null;
    // only with a modern mix (Mixer.modern):
    hall: f32 = 0;         // send to the long hall (reverb is then the short room)
    slow: f32 = 0;         // send to the second, slower echo
    dimension: f32 = 0;    // stereo widener
    warmth: f32 = 0;       // soft clipping, 0..1
    air: f32 = 0;          // treble lift (1 = +6 dB) above airHz(), 7 kHz if not set
    duck: f32 = 0;         // how far the kick pushes it down, 0..1
    widener: Dimension = new Dimension();
    warmL: Warmth = new Warmth(); warmR: Warmth = new Warmth();
    airL: OnePole = new OnePole(); airR: OnePole = new OnePole();

    airHz(hz: f32): void { this.airL.setHz(hz); this.airR.setHz(hz); }

    /** Put an ensemble chorus on this bus (mix 0..1). */
    ensemble(mix: f32): Ensemble {
        const c = new Ensemble();
        c.mix = mix;
        this.chorus = c;
        return c;
    }
}

/**
 * What a modern mix adds (mixer.modern = new ModernMix()): a long hall next to the
 * short room, a second echo, warmth and width on the sum, and movement: the kick
 * ducks the buses that ask for it (Bus.duck), and the lead ducks the echoes and the
 * hall, which come up again when it pauses. The bass region stays out of the reverbs.
 */
export class ModernMix {
    hall: Amigaroom = new Amigaroom();
    slow: PingPong = new PingPong();
    slowToHall: f32 = 0.4;
    glue: f32 = 0;              // the drums, compressed hard, added under themselves (below 3 kHz: no hiss)
    glueThreshold: f32 = 0.25;
    warmth: f32 = 0;            // on the whole mix
    warmthDrive: f32 = 0.35;
    width: f32 = 0;             // more side above 250 Hz (0.25 = +1.9 dB)
    wetDuck: f32 = 0;           // how far the lead pushes the echoes and the hall down
    kick: Follower = new Follower();
    lead: Follower = new Follower();
    drums: Follower = new Follower();
    cutL: OnePole = new OnePole(); cutR: OnePole = new OnePole();       // low cut of the hall
    cut2L: OnePole = new OnePole(); cut2R: OnePole = new OnePole();     // and of the room
    side: OnePole = new OnePole();
    glueL: SVF = new SVF(); glueR: SVF = new SVF();
    warmL: Warmth = new Warmth(); warmR: Warmth = new Warmth();
    constructor() {
        this.kick.set(0.004, 0.13); this.lead.set(0.02, 0.35); this.drums.set(0.004, 0.12);
        this.cutL.setHz(250); this.cutR.setHz(250); this.cut2L.setHz(180); this.cut2R.setHz(180);
        this.side.setHz(250);
        this.glueL.set(3000, 0.7071); this.glueR.set(3000, 0.7071);
    }
}

/**
 * Sums the buses into the app's output line, with one ping-pong echo and one
 * reverb (faust/amigaroom.dsp, Zita) shared by all of them as sends. Call
 * process() at the start of postprocess(), before the stereo and master stages.
 */
export class Mixer {
    buses: StaticArray<Bus> = new StaticArray<Bus>(NUM_BUSES);
    echo: PingPong = new PingPong();
    room: Amigaroom = new Amigaroom();
    /** how much of the echo also goes to the reverb */
    echoToReverb: f32 = 0.35;
    /** true: only levels, no chorus, position, width, echo or reverb (instrument tests) */
    dry: bool = false;
    /** set: the richer mix (ModernMix); null: chorus, echo and one reverb */
    modern: ModernMix | null = null;

    constructor() {
        for (let i = 0; i < NUM_BUSES; i++) {
            const b = new Bus();
            b.airHz(7000);
            this.buses[i] = b;
        }
    }

    processModern(m: ModernMix): void {
        const kickBus = this.buses[BUS_KICK], leadBus = this.buses[BUS_LEAD];
        const kick: f32 = Mathf.min(1.0, m.kick.next(kickBus.left + kickBus.right) * 0.9);
        const leadOn: f32 = Mathf.min(1.0, m.lead.next(leadBus.left + leadBus.right) * 1.6);
        let dl: f32 = 0, dr: f32 = 0, rl: f32 = 0, rr: f32 = 0, hl: f32 = 0, hr: f32 = 0;
        let el: f32 = 0, er: f32 = 0, sl: f32 = 0, sr: f32 = 0, gl: f32 = 0, gr: f32 = 0;
        for (let i = 0; i < NUM_BUSES; i++) {
            const b = this.buses[i];
            let l = b.left, r = b.right;
            b.left = 0; b.right = 0;
            if (b.warmth > 0) { l = b.warmL.next(l, b.warmth, 1.0); r = b.warmR.next(r, b.warmth, 1.0); }
            const c = b.chorus;
            if (c !== null) { c.process(l, r); l = c.left; r = c.right; }
            if (b.dimension > 0) { const w = b.widener; w.process(l, r, b.dimension); l = w.left; r = w.right; }
            if (b.air > 0) { l += b.air * (l - b.airL.next(l)); r += b.air * (r - b.airR.next(r)); }
            const mid: f32 = (l + r) * 0.5;
            const sd: f32 = (l - r) * 0.5 * b.width;
            const pos = b.position;
            const g: f32 = b.level * (1.0 - b.duck * kick);
            l = (mid + sd) * (pos > 0 ? <f32>1.0 - pos : <f32>1.0) * g;
            r = (mid - sd) * (pos < 0 ? <f32>1.0 + pos : <f32>1.0) * g;
            dl += l; dr += r;
            if (i == BUS_KICK || i == BUS_SNARE || i == BUS_HIHAT || i == BUS_PERC) { gl += l; gr += r; }
            rl += l * b.reverb; rr += r * b.reverb;
            hl += l * b.hall; hr += r * b.hall;
            el += l * b.delay; er += r * b.delay;
            sl += l * b.slow; sr += r * b.slow;
        }
        if (m.glue > 0) {
            const e = m.drums.next(Mathf.max(Mathf.abs(gl), Mathf.abs(gr)));
            // 4:1 above the threshold, made up to twice the level
            const g: f32 = e > m.glueThreshold ? Mathf.pow(m.glueThreshold / e, 0.75) : <f32>1.0;
            dl += m.glueL.lp(gl * g) * 2.0 * m.glue; dr += m.glueR.lp(gr * g) * 2.0 * m.glue;
        }
        const wet: f32 = 1.0 - m.wetDuck * leadOn;
        const echo = this.echo, slow = m.slow;
        echo.process(el, er); slow.process(sl, sr);
        dl += (echo.left + slow.left) * wet; dr += (echo.right + slow.right) * wet;
        hl += echo.left * this.echoToReverb + slow.left * m.slowToHall;
        hr += echo.right * this.echoToReverb + slow.right * m.slowToHall;
        hl -= m.cutL.next(hl); hr -= m.cutR.next(hr);
        rl -= m.cut2L.next(rl); rr -= m.cut2R.next(rr);
        const room = this.room, hall = m.hall;
        room.process(rl, rr); hall.process(hl, hr);
        dl += room.signal.left - rl + (hall.signal.left - hl) * wet;
        dr += room.signal.right - rr + (hall.signal.right - hr) * wet;
        if (m.warmth > 0) { dl = m.warmL.next(dl, m.warmth, m.warmthDrive); dr = m.warmR.next(dr, m.warmth, m.warmthDrive); }
        if (m.width > 0) {
            const side: f32 = (dl - dr) * 0.5;
            const more: f32 = (side - m.side.next(side)) * m.width;
            dl += more; dr -= more;
        }
        outputline.left += dl;
        outputline.right += dr;
    }

    process(): void {
        const modern = this.modern;
        if (modern !== null && !this.dry) { this.processModern(modern); return; }
        let dl: f32 = 0, dr: f32 = 0, rl: f32 = 0, rr: f32 = 0, el: f32 = 0, er: f32 = 0;
        for (let i = 0; i < NUM_BUSES; i++) {
            const b = this.buses[i];
            let l = b.left, r = b.right;
            b.left = 0; b.right = 0;
            if (this.dry) { dl += l * b.level; dr += r * b.level; continue; }
            const c = b.chorus;
            if (c !== null) { c.process(l, r); l = c.left; r = c.right; }
            const m = (l + r) * 0.5;
            const sd = (l - r) * 0.5 * b.width;
            const pos = b.position;
            l = (m + sd) * (pos > 0 ? 1.0 - pos : 1.0) * b.level;
            r = (m - sd) * (pos < 0 ? 1.0 + pos : 1.0) * b.level;
            dl += l; dr += r;
            rl += l * b.reverb; rr += r * b.reverb;
            el += l * b.delay; er += r * b.delay;
        }
        const echo = this.echo;
        echo.process(el, er);
        dl += echo.left; dr += echo.right;
        rl += echo.left * this.echoToReverb; rr += echo.right * this.echoToReverb;
        // Amigaroom gives dry + wet x reverb: the return is what it adds
        const room = this.room;
        room.process(rl, rr);
        dl += room.signal.left - rl;
        dr += room.signal.right - rr;
        outputline.left += dl;
        outputline.right += dr;
    }
}

/** The one mixer all SynthChannels play into. */
export const mixer = new Mixer();
