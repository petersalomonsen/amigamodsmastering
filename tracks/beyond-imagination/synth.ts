// Beyond Imagination, with every sample replaced by a real-time synth voice.
//
// The module's sequence plays exactly as ProTracker would (faust/protracker/
// engine.ts runs the replayer); each tracker channel is a SynthChannel
// (faust/synth/voices.ts) that plays the note, pitch and volume the replayer
// gives Paula on a synthesised instrument at the full output rate.
//
// The chords: samples 01 and 02 were whole chords (C minor and C major,
// C4 Eb4/E4 G4), one recording transposed for every chord. Here each chord
// note is its own oscillators, in the shape the module played: root position, moved
// in parallel, which its riffs are written for. (setup.chordVoiceLeading picks the
// nearest inversions instead; in this song that turned the riffs' tunes around and
// made the changes sound like slides.) See ChordVoice. synth-samples.ts is the song on the original samples.
//
// The drums are rebuilt from measurements of the module's drum samples
// (tools/drum-resynth.py --kit beyond-imagination). Samples 06 and 07 had a
// percussion figure recorded in after the drum; here the drum plays alone and
// the figure is sequenced in song.js's fifth column (sample 0B), note by note,
// as it sounded in the module.
import { midichannels, Mastering } from '../mixes/globalimports';
import { ProTrackerEngine, NUM_CHANNELS } from '../faust/protracker/engine';
import { SAMPLE_INFO } from '../faust/protracker/samples/beyondimagination-info';
import {
    SynthSetup, SynthChannel, SubPatch, mixer, newLiveChannel, ModernMix,
    BUS_PIANO, BUS_STRINGS, BUS_LEAD, BUS_KICK, BUS_SNARE, BUS_PERC, BUS_BASS, BUS_PAD,
    PATCH_CHORD, PATCH_PAD, PATCH_BRASS, PATCH_LEAD, PATCH_JUPITER, PATCH_WAVE, PATCH_SAX, PATCH_SLAPBASS,
    PATCH_BI_KICK, PATCH_BI_BOOM, PATCH_BI_PERC, PATCH_BI_SNARE, PATCH_KICK_FORMULA,
    PATCH_BOOM_FORMULA, PATCH_SNARE_FORMULA, PATCH_PERC_FORMULA,
} from '../faust/synth/voices';

// no sample data: the replayer runs the module's logic on the sample headers
// alone, and every note plays a synth voice
const engine = new ProTrackerEngine(new StaticArray<i8>(0), SAMPLE_INFO);
const setup = new SynthSetup();
const mastering = new Mastering();

const POSITION: StaticArray<f32> = [-0.6, 0.6, 0.6, -0.6, 0, 0, 0, 0];

// The lead (sample 09), in the song and on the live keyboard. Switch to compare:
//   PATCH_LEAD     the sample re-engineered: measured harmonics over time (closest)
//   PATCH_JUPITER  analogue brass, Jupiter-8 style, fitted to the sample (setup.jupiter)
//   PATCH_BRASS    a fat synth brass
const LEAD: i32 = PATCH_JUPITER;

// The drums, in the song and on the live keyboard: the formulas (PATCH_*_FORMULA, set
// up below), or, to compare, rebuilt from the samples' measurements (PATCH_BI_*)
const KICK: i32 = PATCH_KICK_FORMULA;       // or PATCH_BI_KICK
const BOOM: i32 = PATCH_BOOM_FORMULA;       // or PATCH_BI_BOOM
const SNARE: i32 = PATCH_SNARE_FORMULA;     // or PATCH_BI_SNARE
const PERC: i32 = PATCH_PERC_FORMULA;       // or PATCH_BI_PERC

// The mix: true, a modern production of the same instruments (modernMix() below: hall and
// room, two echoes, wideners, warmth, drum glue, ducking, a fuller master); false, the
// plainer one, closer to the module
const MODERN: bool = true;

// When another instrument takes a channel, the module cut the last sound off dead. true:
// the note stops there too, but with a soft release, like a note-off; false: cut
const NOTE_OFF: bool = true;

export function initializeMidiSynth(): void {
    // sample (as numbered in song.js) -> instrument
    setup.patchForSample[0x01] = PATCH_CHORD;    // C minor chord
    setup.chordMinorForSample[0x01] = true;
    setup.patchForSample[0x02] = PATCH_CHORD;    // C major chord
    setup.patchForSample[0x03] = PATCH_PAD;      // soft pad, slow swell
    setup.patchForSample[0x04] = PATCH_SAX;       // the intro's lead: a saxophone (physical model)
    setup.patchForSample[0x05] = PATCH_SLAPBASS;  // slap bass (physical model)
    setup.patchForSample[0x06] = KICK;             // the kick (the percussion after it: 0B): see KICK above
    setup.patchForSample[0x07] = BOOM;             // a long low boom (the percussion after it: 0B)
    setup.patchForSample[0x08] = SNARE;            // noise snare
    setup.patchForSample[0x09] = LEAD;           // the lead, in the song and on the keyboard: see LEAD above
    setup.patchForSample[0x0A] = PATCH_WAVE;     // the 32-byte single-cycle wave
    setup.patchForSample[0x0B] = PERC;             // the percussion figure, sequenced (column 5)

    // ---- the chords
    setup.chordVoiceLeading = false;    // root position moved in parallel, as in the module; true: the nearest inversion
    setup.chordRange = 6.0;             // how far (semitones) the voicing may move from the module's register
    setup.chordPull = 0.25;             // keeps the voicing near the module's register
    // every chord is attacked at its own pitch, as in the module, and the last one fades
    // out at its own (no sliding from chord to chord: setup.chordLegato would)
    setup.tailKeepsPitch = true;
    setup.chordDetuneCents = 6.0;
    setup.chordCutoff = 8.5;
    setup.chordResonance = 0.7;
    setup.chordAttack = 0.006;

    // ---- the subtractive patches, from the samples' spectra and envelopes
    let p: SubPatch = setup.sub[PATCH_PAD];        // 03: harmonics falling smoothly, swells in over ~0.5 s
    p.saws = 3; p.detuneCents = 8.0; p.spread = 0.6;
    p.pulseLevel = 0.4; p.pulseWidth = 0.5;
    p.cutoff = 8.0; p.resonance = 0.7;
    p.attack = 0.25; p.sustain = 1.0;

    // 09: the sample is two saws ~20 cents apart, steady; the module makes brass of it
    // with its volume swells (C10 + A40) and fades (A01, A02). Here it is a fat 80s synth
    // brass: a stack of detuned saws and a sub, a short attack, the filter's quick snap
    // open, and air.
    const brass = setup.brass;
    brass.saws = 5; brass.detuneCents = 16; brass.drift = 3; brass.spread = 0.8; brass.subLevel = 0.35;
    brass.attack = 0.004;
    brass.cutoff = 18; brass.keytrack = 0.7; brass.keyRef = 261.63; brass.resonance = 1.0;
    brass.envOct = 1.0; brass.envAttack = 0.012; brass.envDecay = 0.35;
    brass.levelOct = 0.5;
    brass.scoopCents = 15; brass.scoopTime = 0.02;
    brass.air = 0.05; brass.airAttack = 3.0; brass.airHz = 6000; brass.airQ = 0.5;

    // ---- the physical models: faust/sax.dsp and faust/slapbass.dsp
    // Fitted to the samples as the module plays them (tools/fit-models.py, then
    // tools/compare-parts.py in the song): the timbre moves with the note (keytrack 1)
    // as a transposed sample's does, and the volume is loudness only, as on the Amiga.
    const sax = setup.sax;                         // 04: 2nd harmonic -7 dB, 3rd -1, 4th -22, 5th-8th -11..-13
    sax.breathLow = 0.7; sax.breathHigh = 0.7;     // 70% of the reed's closing pressure: it beats, rich and steady
    sax.stiffness = 0.5; sax.blowpos = 0.5; sax.noise = 0.002;
    sax.attack = 0.005; sax.bell = 0.95; sax.bellHz = 1500; sax.radiation = 1.0; sax.radHz = 1000; sax.tone = 16000;
    sax.formantHz = 2200; sax.formantDb = 8; sax.formantQ = 2.5;   // the sample's resonance around its 8th harmonic
    sax.keytrack = 1; sax.keyRef = 261.63;
    sax.kickNoise = 1.0; sax.kickTime = 0.01; sax.preroll = 0.07;
    sax.tuning = 1.95; sax.legato = false; sax.tongueMs = 25;   // every note restarts, as the sample did

    const slap = setup.slap;                       // 05: full level in 1 ms; harmonics 13-16 and 21 bright, dying 3x faster
    slap.forceLow = 1.2; slap.forceHigh = 1.2;     // the volume is loudness only, as on the Amiga
    slap.thumb = 1.5; slap.pluckpos = 0.4;
    slap.fretgap = 0.3; slap.fret = 1.0;
    slap.decay = 9; slap.decayhi = 30; slap.mute = 300;
    slap.pickup = 0.16; slap.pickuphz = 1600; slap.pickupq = 3.0;
    slap.keytrack = 1; slap.keyRef = 65.41;
    slap.tuning = 0;
    slap.compRatio = 10; slap.compThresh = 0;     // recorded through a fast compressor, as the sample was
    slap.compAttack = 0.0002; slap.compRelease = 0.03;

    // ---- 0A: the chip wave, synthesized from its shape (fitted to the 32 bytes to -22 dB):
    // silent, a drop to the bottom, a rise to the top, a fall to zero, silent; all its
    // harmonics up to the 64th instead of the bytes' 16, and three copies for a fatter sound
    const chip = setup.chip;
    chip.drop = 0.1248; chip.hold = 0.0389; chip.peak = 0.5717; chip.end = 0.8329;
    chip.harmonics = 64;
    chip.unison = 3; chip.detuneCents = 7; chip.spread = 0.6;

    // ---- the Jupiter-8 style brass (PATCH_JUPITER), fitted to the lead sample
    const jup = setup.jupiter;
    jup.sawLevel = 0.51; jup.pulseLevel = 0.36; jup.pulseWidth = 0.052;   // VCO 1 saw, VCO 2 pulse
    jup.detuneCents = 6;                       // VCO 2 above: a slow beat
    jup.cutoff = 60; jup.keytrack = 1.0; jup.q = 0.96;   // x the note, at the sustain
    jup.envOct = 3.0; jup.envTime = 0.010;      // the filter opens from 3 octaves down: the swell
    jup.attack = 0.005;
    // the earlier tuning, a nearly square pulse and a darker filter: uncomment to compare
    // jup.sawLevel = 0.53; jup.pulseLevel = 0.5; jup.pulseWidth = 0.460; jup.cutoff = 22; jup.q = 0.99;   // and gain[PATCH_JUPITER] below: 5.75

    // ---- drums: rebuilt from the samples' measurements, at the note the module plays them at
    setup.drumsDenoise = 1.0;           // 0 = with the samples' 8-bit noise, 1 = without
    setup.drumsAir = 1.0;               // 0 = the samples' bandwidth (4-8 kHz), 1 = air up to 16-18 kHz
    // ... per drum: the kick, boom and percussion samples play at 8.3 kHz, so all
    // above 4 kHz would be made up: only a little there. The snare plays at 16.5 kHz.
    setup.airForPatch[PATCH_BI_KICK] = 0.1;
    setup.airForPatch[PATCH_BI_BOOM] = 0.1;
    setup.airForPatch[PATCH_BI_PERC] = 0.25;
    setup.airForPatch[PATCH_BI_SNARE] = 0.5;
    setup.drumsTail = 1.0;              // 1 = ring out naturally, 0 = stop where the sample did
    setup.drumAt(PATCH_BI_KICK, 428);   // C-2
    setup.drumAt(PATCH_KICK_FORMULA, 428);
    setup.drumAt(PATCH_BOOM_FORMULA, 428);
    setup.drumAt(PATCH_PERC_FORMULA, 428);
    setup.drumAt(PATCH_SNARE_FORMULA, 214);

    // ---- the formula kick (PATCH_KICK_FORMULA), fitted to the kick sample
    const kick = setup.kick;
    kick.startHz = 290; kick.midHz = 86.3; kick.endHz = 59.5;       // the pitch: a fast drop, then on down as it dies
    kick.sweep = 0.009;                                             // how fast it drops (time constant, s)
    kick.fadeIn = 0.0094; kick.hold = 0.0445; kick.decay = 0.0138;  // the tone's envelope (s)
    kick.tone = 0.95; kick.drive = 0.3;                             // its level, and soft clipping
    kick.ring = 1.0;                                                // the percussion hit layered on the kick
    kick.click = 2.0; kick.clickDecay = 0.007;                      // the noise burst at the start
    kick.hiss = 0.13; kick.hissDecay = 0.06;                        // the hiss under it, x the click
    kick.clickLow = 900;  kick.clickHigh = 7000;                    // the burst's low cut; the top of both (the sample stopped at 4 kHz)
    kick.seed = 17;                                                 // which burst of noise

    // ---- the percussion hit: a noise burst and six resonances
    const hit = setup.perc;
    hit.ring = 1.0; hit.ringDecay = 1.0;                          // the resonances: level and length, x measured
    hit.click = 0.75; hit.clickDecay = 0.0136;                    // the noise burst
    hit.hiss = 0.12; hit.hissDecay = 0.05;                        // the hiss under it
    hit.clickLow = 3500; hit.clickHigh = 5500;     // (higher: more hiss; the sample stopped at 4 kHz)

    // ---- the boom kick: the kick above, a roll of tom hits and noise
    const boom = setup.boom;
    boom.kick = 0.9;
    boom.tom = 1.0; boom.tomHz = 147; boom.tomAttack = 0.013; boom.tomDecay = 0.074;
    boom.noise = 0.7; boom.noiseAttack = 0.03; boom.noiseDecay = 0.2; boom.burst = 0.7;
    boom.noiseLow = 600; boom.noiseHigh = 9000;

    // ---- the snare: the kick above, slowed down, under a long wash of noise
    const snare = setup.snare;
    snare.kick = 1.0; snare.speed = 0.82;
    snare.burst = 1.2; snare.burstDecay = 0.012;                    // the noise at the very start
    snare.noise = 0.9; snare.noiseFrom = 0.084; snare.noiseAttack = 0.015;  // the wash swells in ...
    snare.noiseHold = 0.40; snare.noiseDecay = 0.30;                // ... and dies away from here
    snare.noiseLow = 3000; snare.noiseBody = 0.3; snare.noiseHigh = 7000;   // (higher: more hiss; the sample stopped at 8 kHz)
    snare.perc = 1.1;                                               // the percussion hit in it
    setup.drumAt(PATCH_BI_BOOM, 428);
    setup.drumAt(PATCH_BI_PERC, 428);
    setup.drumAt(PATCH_BI_SNARE, 214);  // C-3

    // ---- the pitch tracker note C-2 plays (the samples' C-2 is C4, the bass's C2)
    setup.refHz[PATCH_CHORD] = 261.63;  // chord root C4
    setup.refHz[PATCH_PAD] = 261.63;
    setup.refHz[PATCH_SAX] = 261.63;
    setup.refHz[PATCH_BRASS] = 261.63;
    setup.refHz[PATCH_LEAD] = 261.63;
    setup.refHz[PATCH_JUPITER] = 261.63;
    setup.refHz[PATCH_SLAPBASS] = 65.41;
    setup.refHz[PATCH_WAVE] = 261.63;

    // ---- level per instrument, matched to the sample at the same volume (C-2, C40, the first 0.6 s;
    // drums 0.3 s), measured dry against synth-samples.ts
    setup.gain[PATCH_CHORD] = 1.78;
    setup.gain[PATCH_PAD] = 3.6;
    setup.gain[PATCH_SAX] = 4.85;      // calibrated against the sample (tools/compare-models.py)
    setup.gain[PATCH_BRASS] = 3.6;
    setup.gain[PATCH_LEAD] = 1.0;
    setup.gain[PATCH_JUPITER] = 6.16;
    setup.gain[PATCH_SLAPBASS] = 1.3; // calibrated against the sample (tools/compare-models.py)
    setup.gain[PATCH_WAVE] = 2.27;
    setup.gain[PATCH_BI_KICK] = 1.38;   // calibrated against the samples (renders/beyond-imagination-drums.wav)
    setup.gain[PATCH_KICK_FORMULA] = 1.94;   // matched to PATCH_BI_KICK
    setup.gain[PATCH_BI_BOOM] = 1.38;
    setup.gain[PATCH_BI_PERC] = 1.28;
    setup.gain[PATCH_BI_SNARE] = 1.38;
    setup.gain[PATCH_BOOM_FORMULA] = 2.02;    // each matched to its PATCH_BI_ version
    setup.gain[PATCH_SNARE_FORMULA] = 2.2;
    setup.gain[PATCH_PERC_FORMULA] = 2.1;

    // ---- note-off: how long a note takes to fade (s, to -60 dB) when another instrument
    // takes its channel. It does not hold on: the module's rests stay rests
    if (NOTE_OFF) {
        setup.ring[PATCH_CHORD] = 0.3;
        setup.ring[PATCH_PAD] = 0.5;
        setup.ring[PATCH_SAX] = 0.2;
        setup.ring[LEAD] = 0.25;
        setup.ring[PATCH_WAVE] = 0.25;
        setup.ring[PATCH_SLAPBASS] = 0.15;
        setup.ring[KICK] = 0.15;
        setup.ring[BOOM] = 0.25;
        setup.ring[SNARE] = 0.5;
        setup.ring[PERC] = 0.2;
    }

    // ---- how long a note takes to fade when the channel plays the next one
    setup.release[PATCH_CHORD] = 0.15;
    setup.release[PATCH_PAD] = 0.3;
    setup.release[PATCH_SAX] = 0.1;
    setup.release[PATCH_BRASS] = 0.12;
    setup.release[PATCH_LEAD] = 0.08;
    setup.release[PATCH_JUPITER] = 0.08;
    setup.release[PATCH_SLAPBASS] = 0.06;
    setup.release[PATCH_WAVE] = 0.05;
    setup.release[PATCH_BI_KICK] = 0.03;
    setup.release[PATCH_KICK_FORMULA] = 0.03;
    setup.release[PATCH_BI_BOOM] = 0.05;    // the module cuts it with the next note: as there, quickly
    setup.release[PATCH_BI_PERC] = 0.2;
    setup.release[PATCH_BI_SNARE] = 0.4;
    setup.release[PATCH_BOOM_FORMULA] = 0.05;
    setup.release[PATCH_SNARE_FORMULA] = 0.4;
    setup.release[PATCH_PERC_FORMULA] = 0.2;

    // the module's four channels, and the remaster's percussion column (song.js column 5)
    const TRACKER_CHANNELS = 5;
    for (let c = 0; c < TRACKER_CHANNELS; c++) {
        const ch = new SynthChannel(engine, c, setup);
        midichannels[c] = ch;
        ch.position = POSITION[c];
        ch.volume = 1.0;
        ch.reverb = 0.0;
    }

    // ---- the instruments to play live from a MIDI keyboard: MIDI channels 5..15, one
    // per instrument, in the order of addInstrument() in song.js (convert.json
    // "instruments", after the tracker columns). They play into the same buses as in the song.
    const LIVE: StaticArray<i32> = [PATCH_CHORD, PATCH_CHORD, PATCH_PAD, PATCH_SAX, PATCH_SLAPBASS, KICK,
        BOOM, SNARE, LEAD, PATCH_WAVE, PERC];
    const LIVE_POLYPHONY: StaticArray<i32> = [4, 4, 6, 2, 2, 2, 2, 2, 6, 6, 4];
    for (let i = 0; i < LIVE.length; i++) {
        const live = newLiveChannel(setup, LIVE[i], LIVE_POLYPHONY[i], i == 0);   // the first chord pad is minor
        live.volume = 1.0;
        live.reverb = 0.0;
        midichannels[TRACKER_CHANNELS + i] = live;
    }

    // ---- the mix: instrument -> bus
    setup.busForPatch[PATCH_CHORD] = BUS_STRINGS;
    setup.busForPatch[PATCH_PAD] = BUS_PAD;
    setup.busForPatch[PATCH_SAX] = BUS_PAD;
    setup.busForPatch[PATCH_BRASS] = BUS_LEAD;
    setup.busForPatch[PATCH_LEAD] = BUS_LEAD;
    setup.busForPatch[PATCH_JUPITER] = BUS_LEAD;
    setup.busForPatch[PATCH_SLAPBASS] = BUS_BASS;
    setup.busForPatch[PATCH_WAVE] = BUS_PIANO;      // (the bus's name is Sonic Dreams'; here: the wave voice)
    setup.busForPatch[PATCH_BI_KICK] = BUS_KICK;
    setup.busForPatch[PATCH_KICK_FORMULA] = BUS_KICK;
    setup.busForPatch[PATCH_BI_BOOM] = BUS_KICK;
    setup.busForPatch[PATCH_BI_PERC] = BUS_PERC;
    setup.busForPatch[PATCH_BI_SNARE] = BUS_SNARE;
    setup.busForPatch[PATCH_BOOM_FORMULA] = BUS_KICK;
    setup.busForPatch[PATCH_PERC_FORMULA] = BUS_PERC;
    setup.busForPatch[PATCH_SNARE_FORMULA] = BUS_SNARE;

    const chords = mixer.buses[BUS_STRINGS];
    chords.ensemble(0.4);
    chords.reverb = 0.35;
    chords.delay = 0.1;

    const pad = mixer.buses[BUS_PAD];
    pad.ensemble(0.3);
    pad.position = -0.2;
    pad.reverb = 0.45;

    const lead = mixer.buses[BUS_LEAD];
    lead.ensemble(0.2);
    lead.position = 0.2;
    lead.reverb = 0.3;
    lead.delay = 0.3;

    const wave = mixer.buses[BUS_PIANO];
    wave.position = -0.25;
    wave.reverb = 0.2;
    wave.delay = 0.15;

    mixer.buses[BUS_BASS].reverb = 0.05;
    mixer.buses[BUS_KICK].reverb = 0.08;
    mixer.buses[BUS_SNARE].reverb = 0.2;
    const perc = mixer.buses[BUS_PERC];
    perc.position = 0.3;
    perc.reverb = 0.2;
    perc.delay = 0.1;

    // one echo: 3/16 note at the module's tempo would be 0.36 s (speed 6, 125 BPM: 0.12 s a row)
    mixer.echo.time = 0.36;
    mixer.echo.feedback = 0.4;
    mixer.echoToReverb = 0.35;

    mixer.room.wet = 1.0;
    mixer.room.decay = 2.2;
    mixer.room.predelay = 25;
    mixer.room.damping = 6000;

    // --- mastering: set by auto_master / the mastering specialist (probe_mix measures the result) ---
    mastering.gainDb = -7.6;
    mastering.lowMonoHz = 120;
    mastering.limiterCeilingDb = -2.2;
    mastering.lowThresholdDb = -12.0;
    mastering.midThresholdDb = -12.0;
    mastering.highThresholdDb = -12.0;
    mastering.compRatio = 1.5;
    mastering.compAttackMs = 25.0;
    mastering.compReleaseMs = 250.0;
    mastering.limiterReleaseMs = 120.0;
    // --- end mastering ---
    if (MODERN) modernMix();
}

/** The modern mix: changes the plain mix set up above. */
function modernMix(): void {
    const m = new ModernMix();
    mixer.modern = m;

    // two spaces: a short room that holds the drums together, a long hall behind the rest
    mixer.room.decay = 1.1; mixer.room.predelay = 10; mixer.room.damping = 5000;
    m.hall.wet = 1.0; m.hall.decay = 3.6; m.hall.predelay = 40; m.hall.damping = 5000;

    // two echoes, in time with the song (a row is 0.12 s): 3 rows and 8 rows
    mixer.echo.time = 0.36; mixer.echo.feedback = 0.45;
    m.slow.time = 0.96; m.slow.feedback = 0.35; m.slow.tone(3500, 300);
    mixer.echoToReverb = 0.5; m.slowToHall = 0.6;

    // the lead pushes echoes and hall down while it plays; they bloom when it pauses
    m.wetDuck = 0.3;
    // the drums compressed hard, under themselves
    m.glue = 0.3; m.glueThreshold = 0.2;
    // the whole mix: soft clipping (tape) and width above 250 Hz
    m.warmth = 0.5; m.warmthDrive = 0.4;
    m.width = 0.25;

    const chords = mixer.buses[BUS_STRINGS];
    chords.ensemble(0.5);
    chords.width = 1.3; chords.duck = 0.25;
    chords.airHz(2500); chords.air = 0.5;
    chords.reverb = 0; chords.hall = 0.85; chords.delay = 0.12;

    const pad = mixer.buses[BUS_PAD];           // the soft pad and the saxophone
    pad.dimension = 0.4;
    pad.reverb = 0; pad.hall = 0.9; pad.delay = 0.15; pad.slow = 0.2;

    const lead = mixer.buses[BUS_LEAD];
    lead.dimension = 0.45; lead.position = 0.1;
    lead.reverb = 0.08; lead.hall = 0.75; lead.delay = 0.3; lead.slow = 0.15;

    const wave = mixer.buses[BUS_PIANO];
    wave.dimension = 0.5;
    wave.reverb = 0; wave.hall = 0.7; wave.delay = 0.3; wave.slow = 0.1;

    const bass = mixer.buses[BUS_BASS];
    bass.warmth = 0.5; bass.dimension = 0.25; bass.duck = 0.2;
    bass.reverb = 0.08;

    mixer.buses[BUS_KICK].reverb = 0.08;
    const snare = mixer.buses[BUS_SNARE];
    snare.reverb = 0.5; snare.hall = 0.3;
    const perc = mixer.buses[BUS_PERC];
    perc.reverb = 0.25; perc.hall = 0.1; perc.delay = 0.2;

    // --- mastering of the modern mix ---
    mastering.gainDb = -7.6;
}

export function postprocess(): void {
    mixer.process();
    mastering.processOutputline();
}
