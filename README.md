# Sonic Dreams: synth remaster

**Open in the app, then press play:** [Sonic Dreams](https://webassemblymusic.pages.dev/?gitrepo=amigamodsmastering&remote=https://webassemblymusic.pages.dev/gitproxy/github.com/petersalomonsen/amigamodsmastering.git&song=Sonic%20Dreams) · [Beyond Imagination](https://webassemblymusic.pages.dev/?gitrepo=amigamodsmastering&remote=https://webassemblymusic.pages.dev/gitproxy/github.com/petersalomonsen/amigamodsmastering.git&song=Beyond%20Imagination)

*Sonic Dreams* is a ProTracker module I made on the Amiga in February 1991. It is the
soundtrack of Pure Metal Coders'
[*Designer Intro*](https://demozoo.org/productions/88615/) (code by Designer, graphics by
Ramjet), released at the Amega Party at Kjølnes ungdomsskole in Porsgrunn, Norway, on 29 June 1991
([video](https://www.youtube.com/watch?v=3FKr6Kgndbc)). The module comes from
`amigastuff/music/sonic-dreams`. This repo is a [WebAssembly Music](https://webassemblymusic.pages.dev/)
project that plays the module's sequence **exactly as written**, but with every
8-bit sample replaced by a synthesised instrument running at the full output rate.

On the Amiga, Paula played a note by stepping through an 8-bit sample faster or
slower (the period). Here the ProTracker 2.3D replayer still runs every row, tick
and effect, but each channel hands its note, pitch and volume to a synth voice
instead of to Paula. Vibrato, portamento, volume slides, pattern delays and
retriggers all work as before, now driving real-time instruments.

| Track in the app | Sequence | Mix |
|---|---|---|
| [Sonic Dreams](https://webassemblymusic.pages.dev/?gitrepo=amigamodsmastering&remote=https://webassemblymusic.pages.dev/gitproxy/github.com/petersalomonsen/amigamodsmastering.git&song=Sonic%20Dreams) | `song.js` (hand-made echoes removed, see below) | `synth.ts`: synth voices, mixed per instrument |
| [Sonic Dreams (original samples)](https://webassemblymusic.pages.dev/?gitrepo=amigamodsmastering&remote=https://webassemblymusic.pages.dev/gitproxy/github.com/petersalomonsen/amigamodsmastering.git&song=Sonic%20Dreams%20%28original%20samples%29) | `song-original.js`, the module as written | `synth-samples.ts`: the 8-bit samples, for A/B |

Both are mastered to about -14 LUFS.

## The instruments

| # | Sample | Synth voice | How |
|---|---|---|---|
| 01 | `ST-13:fpiano5` | acoustic piano | Stiff-string waveguide with a hammer and a body (`faust/mpiano.dsp`, from the Marble Madness remake). The sample's partials are stretched like a real piano string (B ≈ 1.2·10⁻⁴ at C3), so `dispersion` is set to 4. A key-tracked bell at partial 9.5 gives the sample's colour. |
| 02 | `ST-20:acidbd01` | kick | sine swept down onto 56 Hz, a beater click and two drum-head modes (`kickHeadHz` and 1.6× that), light drive; rings up to `kickLength` instead of the sample's 85 ms. All of it is set in `synth.ts` (`kick…`) |
| 03 | `maj.strpad.u110` | string pad, C major chord | The sample is a whole chord (G3 C4 E4 G4, measured). Played by a small bowed section: per chord note two bowed waveguide strings (left, right), each with its own detuning, vibrato and drift, through a violin-family body; the module's volume swells press the bow harder. `setup.stringsBowed = false` gives the earlier version: 3 detuned PolyBLEP saws per note |
| 04 | `min.strpad.u110` | string pad, C minor chord | the same, with E♭4 |
| 05 | `korg15.long` | analog-style synth | A stack of 5 detuned saws spread across the stereo field (`synthSaws`, `synthDetuneCents`, `synthSpread`) and an octave saw, through a resonant SVF low-pass per side whose cutoff swells slowly, like the sample |
| 0A | `korg15.hi` | the same synth, an octave up | |
| 06 | `ST-20:hihatcl-boss` | hi-hat | 6 square waves at the classic metallic ratios + noise, band-passed high, plus a narrower body band at 4 kHz (`hihatBodyHz`, `hihatBody`) |
| 07 | `ST-06:Boogieeffect` | metallic noise hit | band-passed noise and three modes (424, 476, 3170 Hz) from the sample's spectrum |
| 08 | `ST-20:assnare4` | snare | three drum modes (100, 205, 320 Hz) and band-passed noise: a short hit (the noise halves in ~20 ms), then the long tail from there |
| 09 | `assbackwd` | reverse snare | noise and body with a rising envelope that stops at the sample's length |

**The drums** (`setup.drumsResynth = true`) are rebuilt from measurements of their
samples (`ResynthDrumVoice`, parameters in `faust/synth/drumdata.ts`, written by
`tools/drum-resynth.py`). No sample data goes into the synth:

- **Noise:** 28 bands from 40 Hz to the sample's top. Each band is two band-passes in series with its own noise
  generator and a level every 2 ms. The levels are solved through the bands' overlap, smoothed
  over a few periods of each band, then corrected band by band against the sample. Every hit
  restarts the generators from the seeds that came out closest to the sample, so each hit is
  the same, like a sample.
- **Tone (the kick):** an oscillator whose phase follows the sample's zero crossings (the sweep
  from about 150 Hz down to 65 Hz). Its 12 harmonics have a level and phase every 2 ms, which
  gives the clipped tops and the shelf in the tail.
- **Pitch:** works like a sample: a higher note runs the frames faster and raises every
  frequency with it.
- **How close:** within 1.7–3.9 dB per third-octave band and 5 ms of the samples.
  Two runs of the same noise model differ from each other by about 3.3 dB, so that
  is about as close as noise gets. The kick, mostly oscillator, is at 1.7 dB.
- **Levels:** within 1 dB of each sample before gain.
- **The full mix:** its spectrum is within 1 dB of the sample version's.

**Hi-fi:** the samples' faults are taken out, and their character is kept:

- **8-bit noise** (`setup.drumsDenoise`, 0–1): the quantization noise of the 8-bit samples is
  white, at one step²/12 over the sample's bandwidth. Its share of each band is subtracted
  from the band's power. The step is measured: sample bytes against the render.
- **Air** (`setup.drumsAir`, 0–1): the samples were made at 12–22 kHz, so nothing was above
  6.2 kHz (11 kHz for the hi-hat). Extra bands up to about 16 kHz continue each frame's level
  from the highest clean bands, falling off at least 6 dB per octave. The bands where the
  replay filter rolls off get the difference.
- **Below 4 kHz** the drums match the samples octave by octave.
- **Tails** (`setup.drumsTail`, 1 = natural, 0 = stop where the sample did): the samples
  were cut short, so each drum rings on past their end. The decay rate is fitted over the
  second half of the sample (leaving out the last 10 frames, which the cut distorts); each
  band carries on from there, higher bands a little faster, and the kick's oscillator keeps
  its last pitch. Kick 266 dB/s, hi-hat 446, boogie 76, snare 71. The reverse snare keeps
  its cut. A new note on the same channel still fades the tail over the patch's
  `setup.release` time.

`setup.drumsResynth = false` gives the earlier, designed drums below (and their `kick…` and
`hihat…` settings).

Notes on the approach:

- **Pitch** comes from the Paula period, converted to exact equal temperament
  (`faust/synth/dsp.ts`, `periodToSemis`). Table notes land exactly on pitch, undoing
  the period table's rounding and the samples' tuning errors of up to -18 cents. Periods
  in between (vibrato, slides) are placed linearly between the neighbouring notes.
- **Volume** is Paula's volume register: the channel's, applied to every voice on it
  and smoothed over 3 ms against zipper noise. A new note fades the previous one
  out over its patch's release time instead of cutting it off.
- **Levels** are matched to the samples instrument by instrument, so the module's
  balance and dynamics are kept. Over the whole song, 90 % of 2-second windows are
  within 1 dB of the sample version.
- **The piano's decay** follows a real piano's, not the sample's (which held its
  level with a sustain loop): a fast first stage (about -10 dB in the first second)
  then a slow aftersound, sooner on higher keys (about 2 dB/s at C2, 4 dB/s at C3),
  and the high partials die first, so a held note grows darker. The last is a
  one-pole loss filter in the string loop (`hf_loss`, added to `faust/mpiano.dsp`;
  0 is the original string). A note cut by the next one on its channel is damped
  in 0.3 s. Settings: `pianoSustainDb`, `pianoPromptDb`, `pianoHfLoss` and the
  others in `SynthSetup`.
- **The piano's hammer** is excited by noise. Its first few samples decide how hard
  it strikes, which made the same key vary by up to 9 dB. The noise now restarts
  from the same state at every strike, because the tracker's volume is the
  dynamics here. The waveguide's level still differs from key to key, so each of
  the 36 keys is matched to the sample over its strike, the first 0.6 s
  (`PIANO_KEY_DB` in `faust/synth/voices.ts`).
- **No sample data in the synth.** `synth.ts` gives the replayer the sample headers only
  (`faust/protracker/samples/sonicdreams-info.ts`: lengths, loops, volumes), which is all
  its logic needs, so none of the 1991 sample bytes are in the synth's wasm. Only
  `synth-samples.ts`, the A/B version, uses `sonicdreams.ts` with the samples.
- **Sample 0B** is empty in the module, but pattern 9 plays `B-2 0B C20` on channel 2:
  ProTracker then keeps looping the channel's previous sample, the korg, so 0B is mapped
  to the korg synth. A note on an empty sample is given the empty sample's number, so
  the setup can map it.
- A sample number without a patch would play on the Paula voice (silent here, as there
  is no sample data). `tools/render.mjs` warns about every sample the patterns use
  without a patch.

## The mix

On the Amiga every sound sat on one of four hard-panned channels; all the drums
were on channel 1, far right. Here the voices go to **mix buses per instrument**
(`Mixer` in `faust/synth/voices.ts`, set up in `synth.ts`). Each bus has its own
stereo position and width, an optional chorus, and send levels to one shared echo
and one shared reverb:

| Bus | Position | Chorus | Reverb send | Echo send |
|---|---|---|---|---|
| piano | centre | (its body has its own) | 0.35 | 0.5 |
| strings | centre, full width | string-machine ensemble, mix 0.45 | 0.4 | |
| lead (korg) | slightly right | light, slow | 0.25 | 0.12 |
| kick, snare | centre | | 0.12, 0.18 | snare 0.15 |
| hi-hat | right | | 0.12 | |
| perc (boogie, reverse snare) | left | | 0.2 | |

- **Drum levels:** measured by soloing each drum in the song (dry), its loud hits
  (100 ms, K-weighted) against the music bed (piano, strings, lead, 400 ms).
  - **Kick, snare and reverse snare:** at the module's own balance (their gains match the
    samples): +4.3, +6.6 and +1.1 LU.
  - **Boogie and hi-hat:** raised to −5 and −11 LU (at the module's balance they were −7.6
    and −17.7).
- **Reverb:** Zita (`faust/amigaroom.dsp`) as a send: a medium hall, 2.4 s, 25 ms pre-delay.
- **Echo:** ping-pong, 0.48 s, feedback 0.5, each repeat darker. A third of it also goes to the reverb.
- **Ensemble:** three modulated delays per side, a third of a cycle apart (slow sweep +
  fast shimmer), like the Solina/Juno string ensembles.

### Echoes

The intro's piano echoes were written out in the patterns: the same chord again
24 ticks later (0.48 s, the tempo never changes, only the row lengths do) at about
half the volume, and again at 48 ticks. `tools/remove-echoes.mjs` found 44 such
notes and took them out of `song.js` (it lists them at the top). The piano's echo
send plays them instead: a real delay, at the same time and level, on every piano
note, ringing on into the reverb. `song-original.js` keeps the module as written.

## Files

| Path | What it is |
|---|---|
| `modules/sonic dreams.mod` | the original module, unchanged |
| `tracks/sonic-dreams/song.js` | the patterns as ProTracker rows and the order list (generated by `tools/mod2song.mjs`, then `tools/remove-echoes.mjs`) |
| `tracks/sonic-dreams/song-original.js` | the same, unedited |
| `tracks/sonic-dreams/synth.ts` | sample → instrument, tuning, levels, positions, room, master |
| `faust/synth/voices.ts` | the synth voices, `SynthChannel` (connects them to the replayer) and the `Mixer` (buses, echo, reverb) |
| `faust/synth/dsp.ts` | building blocks: PolyBLEP saw and pulse, ZDF state-variable filter, modes, bell EQ, period → pitch, Hermite delay line, ensemble chorus, ping-pong echo |
| `faust/mpiano.dsp`, `faust/monster.lib`, `faust/mpiano.ts` | the waveguide piano (from the Marble Madness remake, plus `hf_loss`). After editing the `.dsp`: `node ../javascriptmusic/tools/faust2as/faust2asc.js faust/mpiano.dsp --name Mpiano --for-editor --out faust/mpiano.ts`, then check the control field numbers `PianoVoice.start` uses (they are numbered alphabetically) |
| `faust/protracker/engine.ts` | the replayer and Paula emulation (pt2-clone port, from *The Lost Amiga Tunes*), now also exposing period, volume and note triggers per voice |
| `faust/amigaroom.*` | Zita reverb: the synth mix's reverb send, and the room on the sample version |
| `faust/amigastereo.*`, `faust/amigaair.*` | stereo width and exciter, used on the sample version |
| `tools/render.mjs` | offline render and loudness report through the app's own toolchain (`--auto` masters); warns about samples without a patch |
| `tools/instrument-test.mjs`, `tools/compare.py` | the instrument calibration: every sample on its own, synth against sample |
| `tools/remove-echoes.mjs` | takes hand-written echoes out of a `song.js` |
| `shaders/shader_designer_demo.glsl` | Sonic Dreams' visuals: a recreation of the demo, see [The demo](#the-demo) |
| `tools/video.mjs` | renders the visuals to video: a Spotify Canvas loop, a promo video with the music, stills |
| `shaders/shader_beyond_imagination.glsl` | Beyond Imagination's visuals: new, inspired by its demo, see [Its demo](#its-demo) |
| `shaders/shader_starfield.glsl` | the cover's starfield: a 3D starfield, the camera flying in and out, panning and rolling; repeats every 8 s |
| `artwork/cover.png`, `tools/cover.mjs` | the cover (3000×3000): the piano part in the app's song editor over the starfield, neon title (`node tools/cover.mjs`, with the app's dev server running) |
| `artwork/beyond-imagination-cover.png`, `tools/cover-beyond.mjs` | Beyond Imagination's cover and Spotify Canvas: the words in balls over the tiled floor, drawn by the song's own shader |
| `tools/drum-resynth.py`, `faust/synth/drumdata.ts` | measures the drum samples (from the instrument test's sample render) and writes the parameters the drum voice plays |

## The demo

`shaders/shader_designer_demo.glsl` recreates the demo *Sonic Dreams* was made for:
[*Designer*](https://demozoo.org/productions/88615/) by Pure Metal Coders, Amega Party 1991.
**Code and graphics: Designer. Graphics: Ramjet. Music: Peter Salomonsen.** It is made with
Designer's permission, and the scenes are drawn anew by formulas at full resolution, without
the original's code, pictures or texts. One thing is the original's: the scroller's font.

The scenes follow the original's and change with the music: stars and a pen of blue light;
solids turning in the blue grid room with a yellow lamp around them, a new one every pattern;
the city by the water with fireworks on the beat, and the credits; the ball on the wireframe
table, landing on the kick and then the snare; and the bubbles. New are the reflections, the lighting,
the depth and the light effects. It fits any format, landscape or upright.

The scroller tells the story of the demo, the remaster and the shader. Its text is in
`shaders/scrolltext.txt`; after editing it, `node tools/scrolltext.mjs` packs it into the shader
(and says so if a part is too long for its scene). `SCROLLER = false` in the shader turns it off.

```sh
node tools/video.mjs canvas                                   # renders/sonic-dreams-canvas.mp4: 1080x1920, a silent 7.7 s loop with the credits
node tools/video.mjs promo --audio "album/Sonic Dreams.wav" --fps 60   # the whole song, 1920x1080
node tools/cover-beyond.mjs                                    # Beyond Imagination: the cover, and renders/beyond-imagination-canvas.mp4
node tools/video.mjs promo renders/beyond-imagination.mp4 --shader shaders/shader_beyond_imagination.glsl \
    --song tracks/beyond-imagination/song.js --audio "album/Beyond Imagination.wav" --to 209.75 --fps 60   # with the notes lighting up
```

Tools need a checkout of the app at `../javascriptmusic` (or set `JAVASCRIPTMUSIC`).
`compare.py` needs numpy and scipy.

```sh
node tools/render.mjs sonic-dreams                       # renders/sonic-dreams.wav + loudness report
node tools/render.mjs sonic-dreams --auto                # re-master to -14 LUFS (writes synth.ts)
node tools/render.mjs sonic-dreams out.wav --synth tracks/sonic-dreams/synth-samples.ts --song tracks/sonic-dreams/song-original.js

# after regenerating song.js with mod2song.mjs
cp tracks/sonic-dreams/song.js tracks/sonic-dreams/song-original.js
node tools/remove-echoes.mjs sonic-dreams --sample 01

# calibrate an instrument against its sample
node tools/instrument-test.mjs                           # or --scan 01 for all 36 notes of sample 01
node tools/render.mjs instrument-test renders/test-samples.wav --synth tracks/instrument-test/samples.ts
node tools/render.mjs instrument-test renders/test-synth.wav
python tools/compare.py renders/test-samples.wav renders/test-synth.wav   # --scan after a scan, --window 0.6
node tools/instrument-test.mjs --scan 01 --notes C-1,C-2,C-3 --rows 64     # long notes, to look at the decay

# measure the drums again (after the sample render above)
python tools/drum-resynth.py --check                     # writes faust/synth/drumdata.ts
```

Everything renders at 44.1 kHz (the app's headless build has `SAMPLERATE = 44100`).
Offline, the synth version renders at about 9× real time.

# Beyond Imagination

*Beyond Imagination* is a module I made in December 1990 as Devastator, for an
[Amiga demo](https://demozoo.org/productions/212847/) of the same name that I also coded,
released on 1 February 1991. `modules/beyond imagination.mod` is the original, unchanged. Its sample
names were a scroller, so `song.js` names the samples after what they are
(`tracks/beyond-imagination/convert.json`).

| Track in the app | Mix |
|---|---|
| [Beyond Imagination](https://webassemblymusic.pages.dev/?gitrepo=amigamodsmastering&remote=https://webassemblymusic.pages.dev/gitproxy/github.com/petersalomonsen/amigamodsmastering.git&song=Beyond%20Imagination) | `synth.ts`: synth voices |
| [Beyond Imagination (original samples)](https://webassemblymusic.pages.dev/?gitrepo=amigamodsmastering&remote=https://webassemblymusic.pages.dev/gitproxy/github.com/petersalomonsen/amigamodsmastering.git&song=Beyond%20Imagination%20%28original%20samples%29) | `synth-samples.ts`: the 8-bit samples, for A/B |

**The ending.** The module does not end: its last row jumps back (`B0D`) to where the chip
wave plays alone. The song does the same and fades out over bars 5 to 8 of the repeat (`fade`
in the `playModule` call in `song.js`).

**Chords.** Samples 01 and 02 are chords (minor, major) recorded into one sample, so
on the Amiga a chord moved up the keyboard in parallel, all its notes resampled
together. Here each note of the chord is its own voice at the full output rate. The chords
keep the module's shape (root position, moved in parallel), which its riffs are written
for; every chord is attacked at its own pitch, and the last one fades out at its own.
`setup.chordVoiceLeading = true` lets `SynthChannel.voiceChord` pick the inversion closest
to the last chord instead: smoother pads, but it changes the tune of the riffs.

**Note-offs instead of cuts.** With four channels, the module alternated each of them
between instruments to sound like more, and every change cut the last sound off dead. The
notes still stop there, so the rests stay rests, but with a short release, like a note-off
(`setup.ring`, seconds per instrument). `NOTE_OFF = false` in `synth.ts` cuts them.

**Saxophone and slap bass: physical models in Faust.** The intro's lead (04) is a
saxophone sample and the bass (05) a slap bass. `faust/sax.dsp` blows a reed into a
waveguide bore (after the Faust-STK saxophony, see THIRD-PARTY-NOTICES.md). The bell
reflects through a low-pass and radiates the rest, which keeps the reed in the low
register. It is blown at 70% of the pressure that closes the reed, so the reed beats
(a saxophone's buzz) and the tone is steady; a burst of noise as the tongue leaves the
reed starts it, and each note starts 70 ms in, with the reed already going, as the
sample did. A formant around the 8th harmonic matches the sample's recording. The
pattern's pitch sets the bore's length every sample.
`faust/slapbass.dsp` strikes a string with a thumb pulse. The string slaps the frets (a
limiter in the loop, so harder notes are brighter and the zing dies as the swing does),
loses its highs faster than its body, and is heard through a pickup (comb and coil
resonance) and a fast compressor, as it would be recorded.

Both play the module as Paula played the samples. A volume (Cxx, Axx slides) is loudness
only, not breath or force, and every note restarts. A transposed sample keeps its
timbre in harmonics and plays faster, so the models' filters, thumb and decays move
with the note (`keytrack 1`). The settings were fitted by rendering the models natively
against the samples' harmonics over time at four pitches (`tools/fit-models.py`), then
checked in the song: `tools/isolate-part.mjs` takes one instrument's part out of the
module (with its effects), and `tools/compare-parts.py` renders it both ways and
compares the notes by volume, pitch, effect and length.

**Playing it live.** Beyond Imagination is the app's default song. Its instruments are
in the app's instrument list (`addInstrument` in `song.js`, written by `mod2song.mjs`
from `convert.json`), to play on a MIDI keyboard: MIDI channels 0-4 are the tracker
columns, and 5-15 the chord pads (minor, major), soft pad, sax, slap bass, kick, boom
kick, snare, synth lead, chip wave and percussion. They play through the same mix as
in the song; the drums play at the module's pitch on middle C.

**The lead: re-engineered, without the Amiga's limits.** The lead sample (09) is one
32-byte waveform (16 harmonics) moving under a chorus-like modulation.
`tools/lead-resynth.py beyond-imagination 09` measures each harmonic's level and phase
over time and writes `faust/synth/leaddata-beyond-imagination.ts` (measurements, not the
sample). The loop holds exactly 86 cycles of the carrier, and each harmonic's motion
over it is taken as a smooth periodic curve (its chorus sidebands), so the loop meets
itself with no click, and the 8-bit noise is left out; the attack is measured cycle by
cycle. Harmonics 17-32, on the slope of the sample's top ones and moving with them,
give back the top end the sample's low rate cut off.
`ResynthLeadVoice` plays them additively at the output rate, the time running as fast as
the note, as when Paula transposes the sample.

The song plays a formula instead: `PATCH_JUPITER`, a Jupiter-8 style brass (a saw and a
narrow pulse 6 cents apart, through a four-pole low-pass that opens at the attack), tuned
by ear and to the sample's harmonic balance (about 1.2 dB off). `LEAD` in `synth.ts`
chooses: `PATCH_JUPITER`, `PATCH_LEAD` (the measured one above) or `PATCH_BRASS` (a fat
synth brass: five detuned saws, a sub, a filter snap and air).

**The chip wave, synthesized.** Sample 0A is a 32-byte single cycle of a simple shape:
silent, a drop to the bottom, a rise to the top, a fall back to zero, silent again.
`WaveVoice` generates that shape (`ChipParams`, fitted to the bytes) with all its
harmonics up to the 64th, where the bytes held 16, and plays three copies a little
detuned and spread in stereo to fatten it.

**The modern mix.** The same instruments and notes, with what the Amiga could not do
(`modernMix()` in `synth.ts`, `ModernMix` in `faust/synth/voices.ts`): a short room for the
drums and a 3.6 s hall for the rest, with the bass and kick kept out of the hall; two
ping-pong echoes in time with the song (3 and 8 rows); an ensemble chorus on the chords and
Dimension D style wideners; the kick ducks the chords and the bass, and the lead ducks the
echoes and the hall, which bloom when it pauses; the drums compressed under themselves
(below 3 kHz, so their noise does not come up as hiss); soft clipping on the bass and the
sum; and more width above 250 Hz. Against the plain mix the reverb and echoes are about
6 dB louder and the side signal 5 dB, with 0.8 LU lost in mono. `MODERN = false` in
`synth.ts` plays the plain mix.

**Drums.** The kick and boom samples (06, 07) each had a percussion figure recorded in
after the drum. The drums are rebuilt from measurements of the samples
(`tools/drum-resynth.py --kit beyond-imagination`, from the drum test in
`tracks/beyond-imagination/drumtest/`), and the figure is sequenced: `mod2song.mjs`
writes each hit that sounded in the module (not cut off by the channel's next note) as a
note of a new sample 0B in a fifth column of `song.js`. The replayer takes up to eight
columns (`NUM_CHANNELS` in `faust/protracker/engine.ts`); the module's four are first.

The song plays the drums as formulas, with no measured tables: the samples turned out to be
layered from the same few sounds. The kick is a swept sine, six resonances and a noise
burst; the boom is that kick with a roll of four 147 Hz tom hits and noise; the snare is
the kick again at 0.82 speed under a wash of noise, with the percussion hit in it. The
noise is kept close to the samples' own bandwidth, as more top was heard as hiss. `KICK`,
`BOOM`, `SNARE` and `PERC` in `synth.ts` switch each to its measured version (`PATCH_BI_*`).

```sh
node tools/mod2song.mjs "modules/beyond imagination.mod" beyond-imagination --config=tracks/beyond-imagination/convert.json
node tools/render.mjs beyond-imagination renders/beyond-imagination-drums.wav --song tracks/beyond-imagination/drumtest/song.js --synth tracks/beyond-imagination/drumtest/samples.ts
python tools/drum-resynth.py --kit beyond-imagination --check   # writes faust/synth/drumdata-beyond-imagination.ts
python tools/compare-models.py                                  # the sax and the slap bass against their samples
python tools/fit-models.py sax                                  # fit a model's settings to its sample (natively, needs faust)
python tools/compare-parts.py 04                                # the module's sax part, model against sample

# after editing faust/sax.dsp or faust/slapbass.dsp
node ../javascriptmusic/tools/faust2as/faust2asc.js faust/sax.dsp --name Sax --for-editor --out faust/sax.ts
node tools/faust-setters.mjs faust/sax.ts                       # named setters for voices.ts
node tools/render.mjs beyond-imagination --auto
```

## Its demo

`shaders/shader_beyond_imagination.glsl` is new visuals made in code, inspired by the demo. How
things move comes from my code in the original program: the words made of balls, where each
column is turned a little more than the one before; the flight through stars; the stars passing
sideways in six speeds; the scroller swinging over the tiled floor. Everything is drawn anew by
formulas, with new letters. New are also the reflections, the tiles lighting up on the beat, and
the lights on the horizon, which are the notes playing at the moment.

The texts are in `shaders/scrolltext-beyond.txt`; after editing them,
`node tools/scrolltext-beyond.mjs` packs them into the shader and says if one is too long for
its scene. The shader itself shows them too, as comments above the packed numbers.

## License

Copyright (c) 1991-2026 Peter Johan Salomonsen. All rights reserved: see [LICENSE](LICENSE).
Third-party components (the pt2-clone replayer port, the Faust libraries) keep their own
licenses: see [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
