// ProTracker 2.3D replayer + Paula voice emulation, in AssemblyScript.
//
// Port of the replayer and Paula emulation from pt2-clone by Olav Sørensen
// (8bitbubsy), https://github.com/8bitbubsy/pt2-clone, under its license:
//
//   BSD 3-Clause License
//
//   Copyright (c) 2010-2026, Olav Sørensen
//   All rights reserved.
//
//   Redistribution and use in source and binary forms, with or without
//   modification, are permitted provided that the following conditions are met:
//
//   1. Redistributions of source code must retain the above copyright notice, this
//      list of conditions and the following disclaimer.
//
//   2. Redistributions in binary form must reproduce the above copyright notice,
//      this list of conditions and the following disclaimer in the documentation
//      and/or other materials provided with the distribution.
//
//   3. Neither the name of the copyright holder nor the names of its
//      contributors may be used to endorse or promote products derived from
//      this software without specific prior written permission.
//
//   THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS"
//   AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE
//   IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
//   DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
//   FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
//   DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
//   SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
//   CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
//   OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
//   OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
//
// The AssemblyScript port, the row queue and clock, the sinc and hi-res sample
// paths and the MIDI channel integration are Copyright (c) 2026 Peter Johan
// Salomonsen, all rights reserved (see LICENSE in the repository root).
//
// How it is driven (see the runtime at the bottom of each tracks/*/song.js):
// the song sends each pattern row as MIDI control changes, ONE ROW AHEAD of
// time. The engine queues rows and starts each one on its own sample-accurate
// CIA tick clock, so timing does not depend on the 128-frame block size or the
// song compiler's millisecond rounding. Flow commands (Bxx, Dxx, E6x) are
// resolved by the song runtime; the engine sees a linear stream of rows.
//
// Row encoding (all on MIDI channel 0), ch = 0 .. NUM_CHANNELS - 1:
//   CC 20 + 5*ch + 0   note index 1..36 (C-1..B-3), 0 = no note
//   CC 20 + 5*ch + 1   sample number 1..31, 0 = none
//   CC 20 + 5*ch + 2   effect command 0..15
//   CC 20 + 5*ch + 3   effect parameter, high nibble
//   CC 20 + 5*ch + 4   effect parameter, low nibble
//   CC 116 / 117       BPM low 7 bits / BPM high bit (only used to resync)
//   CC 118             speed (only used to resync)
//   CC 119             commit the row; value = row sequence number & 127
//                      (0 = song start)

import { SAMPLERATE } from '../../environment';
import { MidiChannel, MidiVoice } from '../../midi/midisynth';

const PAULA_PAL_CLK: f64 = 3546895.0;
const CIA_PAL_CLK: f64 = 709379.0;

// 16 finetune sections of 37 periods (36 notes + 0), plus 15 overflow values
// that PT's arpeggio can read on finetune -1 (from pt2_tables.c).
const periodTable: StaticArray<i16> = [
    856, 808, 762, 720, 678, 640, 604, 570, 538, 508, 480, 453,
    428, 404, 381, 360, 339, 320, 302, 285, 269, 254, 240, 226,
    214, 202, 190, 180, 170, 160, 151, 143, 135, 127, 120, 113,
    0, 850, 802, 757, 715, 674, 637, 601, 567, 535, 505, 477,
    450, 425, 401, 379, 357, 337, 318, 300, 284, 268, 253, 239,
    225, 213, 201, 189, 179, 169, 159, 150, 142, 134, 126, 119,
    113, 0, 844, 796, 752, 709, 670, 632, 597, 563, 532, 502,
    474, 447, 422, 398, 376, 355, 335, 316, 298, 282, 266, 251,
    237, 224, 211, 199, 188, 177, 167, 158, 149, 141, 133, 125,
    118, 112, 0, 838, 791, 746, 704, 665, 628, 592, 559, 528,
    498, 470, 444, 419, 395, 373, 352, 332, 314, 296, 280, 264,
    249, 235, 222, 209, 198, 187, 176, 166, 157, 148, 140, 132,
    125, 118, 111, 0, 832, 785, 741, 699, 660, 623, 588, 555,
    524, 495, 467, 441, 416, 392, 370, 350, 330, 312, 294, 278,
    262, 247, 233, 220, 208, 196, 185, 175, 165, 156, 147, 139,
    131, 124, 117, 110, 0, 826, 779, 736, 694, 655, 619, 584,
    551, 520, 491, 463, 437, 413, 390, 368, 347, 328, 309, 292,
    276, 260, 245, 232, 219, 206, 195, 184, 174, 164, 155, 146,
    138, 130, 123, 116, 109, 0, 820, 774, 730, 689, 651, 614,
    580, 547, 516, 487, 460, 434, 410, 387, 365, 345, 325, 307,
    290, 274, 258, 244, 230, 217, 205, 193, 183, 172, 163, 154,
    145, 137, 129, 122, 115, 109, 0, 814, 768, 725, 684, 646,
    610, 575, 543, 513, 484, 457, 431, 407, 384, 363, 342, 323,
    305, 288, 272, 256, 242, 228, 216, 204, 192, 181, 171, 161,
    152, 144, 136, 128, 121, 114, 108, 0, 907, 856, 808, 762,
    720, 678, 640, 604, 570, 538, 508, 480, 453, 428, 404, 381,
    360, 339, 320, 302, 285, 269, 254, 240, 226, 214, 202, 190,
    180, 170, 160, 151, 143, 135, 127, 120, 0, 900, 850, 802,
    757, 715, 675, 636, 601, 567, 535, 505, 477, 450, 425, 401,
    379, 357, 337, 318, 300, 284, 268, 253, 238, 225, 212, 200,
    189, 179, 169, 159, 150, 142, 134, 126, 119, 0, 894, 844,
    796, 752, 709, 670, 632, 597, 563, 532, 502, 474, 447, 422,
    398, 376, 355, 335, 316, 298, 282, 266, 251, 237, 223, 211,
    199, 188, 177, 167, 158, 149, 141, 133, 125, 118, 0, 887,
    838, 791, 746, 704, 665, 628, 592, 559, 528, 498, 470, 444,
    419, 395, 373, 352, 332, 314, 296, 280, 264, 249, 235, 222,
    209, 198, 187, 176, 166, 157, 148, 140, 132, 125, 118, 0,
    881, 832, 785, 741, 699, 660, 623, 588, 555, 524, 494, 467,
    441, 416, 392, 370, 350, 330, 312, 294, 278, 262, 247, 233,
    220, 208, 196, 185, 175, 165, 156, 147, 139, 131, 123, 117,
    0, 875, 826, 779, 736, 694, 655, 619, 584, 551, 520, 491,
    463, 437, 413, 390, 368, 347, 328, 309, 292, 276, 260, 245,
    232, 219, 206, 195, 184, 174, 164, 155, 146, 138, 130, 123,
    116, 0, 868, 820, 774, 730, 689, 651, 614, 580, 547, 516,
    487, 460, 434, 410, 387, 365, 345, 325, 307, 290, 274, 258,
    244, 230, 217, 205, 193, 183, 172, 163, 154, 145, 137, 129,
    122, 115, 0, 862, 814, 768, 725, 684, 646, 610, 575, 543,
    513, 484, 457, 431, 407, 384, 363, 342, 323, 305, 288, 272,
    256, 242, 228, 216, 203, 192, 181, 171, 161, 152, 144, 136,
    128, 121, 114, 0, 774, 1800, 2314, 3087, 4113, 4627, 5400, 6426,
    6940, 7713, 8739, 9253, 24625, 12851, 13365,
];

const vibratoTable: StaticArray<u8> = [
    0x00, 0x18, 0x31, 0x4A, 0x61, 0x78, 0x8D, 0xA1,
    0xB4, 0xC5, 0xD4, 0xE0, 0xEB, 0xF4, 0xFA, 0xFD,
    0xFF, 0xFD, 0xFA, 0xF4, 0xEB, 0xE0, 0xD4, 0xC5,
    0xB4, 0xA1, 0x8D, 0x78, 0x61, 0x4A, 0x31, 0x18
];

const funkTable: StaticArray<u8> = [
    0x00, 0x05, 0x06, 0x07, 0x08, 0x0A, 0x0B, 0x0D,
    0x10, 0x13, 0x16, 0x1A, 0x20, 0x2B, 0x40, 0x80
];

/** How Paula's output is reconstructed between its sample steps. */
export const INTERP_HOLD: i32 = 0;    // zero-order hold, like the hardware (bright, aliased)
export const INTERP_LINEAR: i32 = 1;  // linear between Paula sample points (smoother, a little dull)
export const INTERP_SINC: i32 = 2;    // 8-tap windowed sinc (Lanczos): clean and flat up to each
                                      // sample's own Nyquist; 4 Paula samples of latency (0.1-1 ms)

// Lanczos-4 kernel, SINC_PHASES fractional positions x 8 taps, each phase normalised to unity gain
const SINC_PHASES: i32 = 1024;
const sincTable = new StaticArray<f32>(SINC_PHASES * 8);
function initSincTable(): void {
    for (let p = 0; p < SINC_PHASES; p++) {
        const t = (p as f64) / (SINC_PHASES as f64);
        let sum: f64 = 0;
        for (let j = 0; j < 8; j++) {
            const d = (j as f64) - 3.0 - t;   // distance from the output position, in Paula samples
            let k: f64 = 1.0;
            if (Math.abs(d) > 1e-9) {
                const pd = Math.PI * d;
                k = (Math.sin(pd) / pd) * (Math.sin(pd / 4.0) / (pd / 4.0));
            }
            if (Math.abs(d) >= 4.0) k = 0;
            sincTable[p * 8 + j] = <f32>k;
            sum += k;
        }
        for (let j = 0; j < 8; j++) sincTable[p * 8 + j] = <f32>(sincTable[p * 8 + j] / sum);
    }
}
initSincTable();

// Sample memory: all samples, then a block of zeros that stands in for
// Paula's "null sample" (pt2 uses a separate 128 kB zero buffer).
const NULL_SAMPLE_SIZE: i32 = 0x20000;

class PaulaVoice {
    active: bool = false;
    sampleJustStarted: bool = false;
    nextSampleStage: bool = false;
    dat0: i32 = 0;
    dat1: i32 = 0;
    location: i32 = 0;
    lengthCounter: i32 = 0;   // u16 semantics
    sampleCounter: i32 = 0;
    current: f32 = 0;         // sample point * volume
    previous: f32 = 0;        // for INTERP_LINEAR
    history: StaticArray<f32> = new StaticArray<f32>(8);   // for INTERP_SINC, oldest first
    wordAddr: i32 = 0;        // address of the word last fetched by DMA
    curAddr: i32 = 0;         // address of the byte Paula is outputting now
    curVol: f32 = 0;          // volume latched with it
    hiSample: i32 = -1;       // hi-res path: the sample curAddr was last found in
    delta: f64 = 0;
    phase: f64 = 0;

    storedLocation: i32 = 0;
    storedLength: i32 = 0;
    storedVol: f32 = 0;
    storedDelta: f64 = 0;
}

class Channel {
    index: i32 = 0;
    dmabit: i32 = 0;
    n_note: i32 = 0;          // period from the row (0 = none)
    n_cmd: i32 = 0;           // command << 8 | param
    n_samplenum: i32 = 0;
    n_start: i32 = -1;        // -1 = NULL (no sample yet)
    n_loopstart: i32 = -1;
    n_wavestart: i32 = -1;
    n_length: i32 = 0;        // words, u16
    n_replen: i32 = 0;        // words, u16
    n_period: i32 = 0;        // i16
    n_finetune: i32 = 0;
    n_volume: i32 = 0;        // i8
    n_toneportdirec: i32 = 0;
    n_toneportspeed: i32 = 0;
    n_wantedperiod: i32 = 0;
    n_vibratocmd: i32 = 0;
    n_vibratopos: i32 = 0;    // u8
    n_tremolocmd: i32 = 0;
    n_tremolopos: i32 = 0;    // u8
    n_wavecontrol: i32 = 0;
    n_glissfunk: i32 = 0;
    n_sampleoffset: i32 = 0;
    n_pattpos: i32 = 0;
    n_loopcount: i32 = 0;
    n_funkoffset: i32 = 0;
}

@inline function i16wrap(v: i32): i32 { return (v << 16) >> 16; }

const QUEUE_SIZE: i32 = 8;

/**
 * Tracker channels. The module's four are Paula's; a track may add more
 * (song.js rows with more than four cells), played the same way: extra
 * channels for parts sequenced in this remaster (sounds that were baked into
 * a sample). Channels without notes stay silent and change nothing.
 */
export const NUM_CHANNELS: i32 = 8;

export class ProTrackerEngine {
    mem: StaticArray<i8>;
    nullSample: i32;
    sampleInfo: StaticArray<i32>;  // per sample: offset, length (bytes), finetune, volume, loopstart (bytes), looplength (bytes)

    paula: StaticArray<PaulaVoice> = new StaticArray<PaulaVoice>(NUM_CHANNELS);
    channels: StaticArray<Channel> = new StaticArray<Channel>(NUM_CHANNELS);
    /** Output of the Paula voices for the current frame, -1..1. */
    out: StaticArray<f32> = new StaticArray<f32>(NUM_CHANNELS);

    periodToDeltaDiv: f64 = PAULA_PAL_CLK / (SAMPLERATE as f64);
    interpolation: i32 = INTERP_LINEAR;

    // Optional hi-res samples (tools/upscale.py): Paula's DMA, loops and
    // offsets still run on the original bytes; the voice output is read from
    // the hi-res data at the matching position.
    useHires: bool = false;
    hiresInfo: StaticArray<f64> = new StaticArray<f64>(0);   // per sample: offset, length, factor
    hiresData: StaticArray<i16> = new StaticArray<i16>(0);

    // A500 output filters (applied per voice; they are linear, so this equals
    // filtering the stereo mix like the hardware does)
    useLowpass: bool = true;
    lpA0: f32 = 0;
    lpB1: f32 = 0;
    hpA0: f32 = 0;
    hpB1: f32 = 0;
    lpState: StaticArray<f32> = new StaticArray<f32>(NUM_CHANNELS);
    hpState: StaticArray<f32> = new StaticArray<f32>(NUM_CHANNELS);

    // replayer state
    speed: i32 = 6;
    bpm: i32 = 125;
    tick: i32 = 6;
    ciaSetBPM: i32 = -1;
    lowMask: i32 = 0xFF;
    pattDelTime: i32 = 0;
    pattDelTime2: i32 = 0;
    DMACONtemp: i32 = 0;

    samplesPerTick: f64 = 0;
    samplesLeft: f64 = 0;
    waiting: bool = true;     // no row available at the last row boundary

    // row queue: NUM_CHANNELS cells x (note, sample, cmd, param) per row
    incoming: StaticArray<i32> = new StaticArray<i32>(NUM_CHANNELS * 4);
    queue: StaticArray<i32> = new StaticArray<i32>(NUM_CHANNELS * 4 * QUEUE_SIZE);
    queueRead: i32 = 0;
    queueCount: i32 = 0;
    expectedSeq: i32 = 0;
    resyncBpm: i32 = 125;
    resyncSpeed: i32 = 6;
    current: StaticArray<i32> = new StaticArray<i32>(NUM_CHANNELS * 4);

    // For synth voices (faust/synth): what Paula is told, per voice. The
    // replayer is unchanged; a synth reads the period (pitch, incl. vibrato,
    // portamento and arpeggio), the volume, and a counter that steps every
    // time DMA (re)starts a sample, with the sample number it started.
    voicePeriod: StaticArray<i32> = new StaticArray<i32>(NUM_CHANNELS);
    triggerCount: StaticArray<i32> = new StaticArray<i32>(NUM_CHANNELS);
    triggerSample: StaticArray<i32> = new StaticArray<i32>(NUM_CHANNELS);   // 0-based, -1 = none

    constructor(sampleData: StaticArray<i8>, sampleInfo: StaticArray<i32>) {
        const len = sampleData.length;
        const mem = new StaticArray<i8>(len + NULL_SAMPLE_SIZE);
        for (let i = 0; i < len; i++) mem[i] = sampleData[i];
        this.mem = mem;
        this.nullSample = len;
        this.sampleInfo = sampleInfo;
        for (let i = 0; i < NUM_CHANNELS; i++) {
            this.paula[i] = new PaulaVoice();
            const ch = new Channel();
            ch.index = i;
            ch.dmabit = 1 << i;
            this.channels[i] = ch;
        }
        // one-pole RC filters as in pt2_rcfilters.c
        const sr = SAMPLERATE as f64;
        const lpCutoff = 1.0 / (2.0 * Math.PI * 360.0 * 1e-7);        // ~4421 Hz
        const hpCutoff = 1.0 / (2.0 * Math.PI * 1390.0 * 2.233e-5);   // ~5.1 Hz
        const lpB1 = Math.exp(-2.0 * Math.PI * lpCutoff / sr);
        this.lpB1 = <f32>lpB1;
        this.lpA0 = <f32>(1.0 - lpB1);
        const hpB1 = Math.exp(-2.0 * Math.PI * hpCutoff / sr);
        this.hpB1 = <f32>hpB1;
        this.hpA0 = <f32>(1.0 - hpB1);
        this.setTempo(125);
    }

    setHires(info: StaticArray<f64>, data: StaticArray<i16>): void {
        this.hiresInfo = info;
        this.hiresData = data;
        this.useHires = true;
    }

    findSample(addr: i32): i32 {
        for (let i = 0; i < 31; i++) {
            const off = this.sampleInfo[i * 6];
            if (addr >= off && addr < off + this.sampleInfo[i * 6 + 1]) return i;
        }
        return -1;
    }

    /** The voice's output from the hi-res sample, or NaN if this sample has none. */
    hiresFrame(v: PaulaVoice): f32 {
        const addr = v.curAddr;
        let si = v.hiSample;
        if (si < 0 || addr < this.sampleInfo[si * 6] || addr >= this.sampleInfo[si * 6] + this.sampleInfo[si * 6 + 1]) {
            si = this.findSample(addr);
            v.hiSample = si;
        }
        if (si < 0 || si * 3 + 2 >= this.hiresInfo.length) return NaN;
        const factor = this.hiresInfo[si * 3 + 2];
        if (factor <= 0) return NaN;
        const hiOff = <i32>this.hiresInfo[si * 3];
        const hiLen = <i32>this.hiresInfo[si * 3 + 1];
        const pos = ((addr - this.sampleInfo[si * 6]) as f64 + v.phase) * factor;
        const ip = <i32>Math.floor(pos);
        const base = (<i32>((pos - (ip as f64)) * (SINC_PHASES as f64)) & (SINC_PHASES - 1)) * 8;
        let sum: f32 = 0;
        for (let j = 0; j < 8; j++) {
            const idx = ip - 3 + j;
            if (idx >= 0 && idx < hiLen) sum += (<f32>this.hiresData[hiOff + idx]) * sincTable[base + j];
        }
        return sum * (1.0 / 256.0) * v.curVol;
    }

    // ---------------------------------------------------------------- input

    controlchange(cc: i32, value: i32): void {
        if (cc >= 20 && cc < 20 + NUM_CHANNELS * 5) {
            const ch = (cc - 20) / 5;
            const field = (cc - 20) % 5;
            const base = ch * 4;
            if (field == 0) this.incoming[base] = value == 0 ? 0 : periodTable[value - 1];
            else if (field == 1) this.incoming[base + 1] = value;
            else if (field == 2) this.incoming[base + 2] = value;
            else if (field == 3) this.incoming[base + 3] = (this.incoming[base + 3] & 0x0F) | (value << 4);
            else this.incoming[base + 3] = (this.incoming[base + 3] & 0xF0) | (value & 0x0F);
        } else if (cc == 116) {
            this.resyncBpm = (this.resyncBpm & 0x80) | value;
        } else if (cc == 117) {
            this.resyncBpm = (this.resyncBpm & 0x7F) | (value << 7);
        } else if (cc == 118) {
            this.resyncSpeed = value;
        } else if (cc == 119) {
            this.commitRow(value);
        }
    }

    commitRow(seq: i32): void {
        if (seq == 0) {
            // song start (first play or loop): start from the song's tempo
            if (this.waiting) {
                this.speed = this.resyncSpeed;
                this.tick = this.speed;
                this.setTempo(this.resyncBpm);
            }
        } else if (seq != this.expectedSeq || this.queueCount >= QUEUE_SIZE - 1) {
            // a jump (seek in the editor): drop what is queued, start this row now
            this.queueCount = 0;
            this.waiting = true;
            this.pattDelTime = 0;
            this.pattDelTime2 = 0;
            this.speed = this.resyncSpeed;
            this.tick = this.speed;
            this.ciaSetBPM = -1;
            this.setTempo(this.resyncBpm);
        }
        this.expectedSeq = (seq + 1) & 127;
        const w = ((this.queueRead + this.queueCount) % QUEUE_SIZE) * NUM_CHANNELS * 4;
        for (let i = 0; i < NUM_CHANNELS * 4; i++) {
            this.queue[w + i] = this.incoming[i];
            this.incoming[i] = 0;
        }
        this.queueCount++;
    }

    popRow(): bool {
        if (this.queueCount == 0) return false;
        const r = this.queueRead * NUM_CHANNELS * 4;
        for (let i = 0; i < NUM_CHANNELS * 4; i++) this.current[i] = this.queue[r + i];
        this.queueRead = (this.queueRead + 1) % QUEUE_SIZE;
        this.queueCount--;
        return true;
    }

    // ---------------------------------------------------------------- clock

    setTempo(bpm: i32): void {
        if (bpm < 32 || bpm > 255) return;
        this.bpm = bpm;
        const ciaPeriod = 1773447 / bpm; // PT truncates here
        const hz = CIA_PAL_CLK / ((ciaPeriod + 1) as f64);
        this.samplesPerTick = (SAMPLERATE as f64) / hz;
    }

    /** Advance one output frame; the four voice outputs land in `out`. */
    nextframe(): void {
        if (this.waiting) {
            if (this.queueCount > 0) {
                this.waiting = false;
                this.tickReplayer();
                this.samplesLeft = this.samplesPerTick;
            }
        } else if (this.samplesLeft < 1.0) {
            this.tickReplayer();
            this.samplesLeft += this.samplesPerTick;
        }
        if (!this.waiting) this.samplesLeft -= 1.0;
        this.renderFrame();
    }

    // ---------------------------------------------------------------- paula

    audxper(ch: i32, period: i32): void {
        const v = this.paula[ch];
        let realPeriod = period & 0xFFFF;
        if (realPeriod == 0) realPeriod = 65536;
        else if (realPeriod < 113) realPeriod = 113;
        this.voicePeriod[ch] = realPeriod;
        v.storedDelta = this.periodToDeltaDiv / (realPeriod as f64);
    }

    audxvol(ch: i32, vol: i32): void {
        let useVol = vol & 127;
        if (useVol > 64) useVol = 64;
        this.paula[ch].storedVol = (useVol as f32) * (1.0 / (128.0 * 64.0));
    }

    audxlen(ch: i32, len: i32): void { this.paula[ch].storedLength = len & 0xFFFF; }

    audxdat(ch: i32, loc: i32): void {
        this.paula[ch].storedLocation = loc < 0 ? this.nullSample : loc;
    }

    startDMA(ch: i32): void {
        const v = this.paula[ch];
        v.location = v.storedLocation;
        v.lengthCounter = v.storedLength;
        v.sampleCounter = 0;
        v.sampleJustStarted = true;
        v.delta = v.storedDelta;
        v.nextSampleStage = true;
        v.phase = 0.0;
        v.active = true;
        const c = this.channels[ch];
        this.triggerSample[ch] = c.n_start < 0 || c.n_length == 0 ? -1 : c.n_samplenum;
        this.triggerCount[ch]++;
    }

    /** The voice's volume as Paula plays it, 0..1 (64 = 1). */
    voiceVolume(ch: i32): f32 { return this.paula[ch].storedVol * 128.0; }

    dmacon(value: i32): void {
        for (let i = 0; i < NUM_CHANNELS; i++) {
            if (value & (1 << i)) {
                if (value & 0x8000) this.startDMA(i);
                else this.paula[i].active = false;
            }
        }
    }

    readMem(loc: i32): i32 {
        return loc < this.mem.length ? <i32>this.mem[loc] : 0;
    }

    nextSample(v: PaulaVoice): void {
        if (v.sampleCounter == 0) {
            if (!v.sampleJustStarted) {
                v.lengthCounter = (v.lengthCounter - 1) & 0xFFFF;
                if (v.lengthCounter == 0) {
                    v.lengthCounter = v.storedLength;
                    v.location = v.storedLocation;
                }
            }
            v.sampleJustStarted = false;
            v.wordAddr = v.location;
            v.dat0 = this.readMem(v.location++);
            v.dat1 = this.readMem(v.location++);
            v.sampleCounter = 2;
        }
        v.curAddr = v.wordAddr + (2 - v.sampleCounter);
        v.curVol = v.storedVol;
        v.previous = v.current;
        v.current = (v.dat0 as f32) * v.storedVol;
        const h = v.history;
        for (let j = 0; j < 7; j++) h[j] = h[j + 1];
        h[7] = v.current;
        v.dat0 = v.dat1;
        v.sampleCounter--;
    }

    renderFrame(): void {
        for (let i = 0; i < NUM_CHANNELS; i++) {
            const v = this.paula[i];
            let s: f32 = 0;
            if (v.active) {
                if (v.nextSampleStage) {
                    v.nextSampleStage = false;
                    this.nextSample(v);
                }
                let hi: f32 = NaN;
                if (this.useHires) hi = this.hiresFrame(v);
                if (hi == hi) {
                    s = hi;
                } else if (this.interpolation == INTERP_SINC) {
                    // output sits between history[3] and history[4], at the Paula phase
                    const base = (<i32>(v.phase * (SINC_PHASES as f64)) & (SINC_PHASES - 1)) * 8;
                    const h = v.history;
                    s = h[0] * sincTable[base] + h[1] * sincTable[base + 1]
                      + h[2] * sincTable[base + 2] + h[3] * sincTable[base + 3]
                      + h[4] * sincTable[base + 4] + h[5] * sincTable[base + 5]
                      + h[6] * sincTable[base + 6] + h[7] * sincTable[base + 7];
                } else if (this.interpolation == INTERP_LINEAR) {
                    // the phase runs 0..1 between Paula's sample steps
                    const t = <f32>v.phase;
                    s = v.previous + (v.current - v.previous) * t;
                } else {
                    s = v.current;
                }
                v.phase += v.delta;
                if (v.phase >= 1.0) {
                    v.phase -= 1.0;
                    v.delta = v.storedDelta;
                    v.nextSampleStage = true;
                }
            }
            // A500 output filters, as in pt2_rcfilters.c (one-pole RC)
            if (this.useLowpass) {
                s = s * this.lpA0 + this.lpState[i] * this.lpB1;
                this.lpState[i] = s;
            }
            const hp = s * this.hpA0 + this.hpState[i] * this.hpB1;
            this.hpState[i] = hp;
            this.out[i] = s - hp;
        }
    }

    // ---------------------------------------------------------------- replayer

    setVoicePeriod(ch: Channel, period: i32): void { this.audxper(ch.index, period); }
    setVoiceVolume(ch: Channel, vol: i32): void { this.audxvol(ch.index, vol); }

    updateFunk(ch: Channel): void {
        const funkSpeed = ch.n_glissfunk >> 4;
        if (funkSpeed == 0) return;
        ch.n_funkoffset += funkTable[funkSpeed];
        if (ch.n_funkoffset >= 128) {
            ch.n_funkoffset = 0;
            if (ch.n_loopstart >= 0 && ch.n_wavestart >= 0) {
                ch.n_wavestart++;
                if (ch.n_wavestart >= ch.n_loopstart + (ch.n_replen << 1)) ch.n_wavestart = ch.n_loopstart;
                this.mem[ch.n_wavestart] = <i8>(-1 - <i32>this.mem[ch.n_wavestart]);
            }
        }
    }

    doRetrg(ch: Channel): void {
        this.dmacon(ch.dmabit);
        this.audxdat(ch.index, ch.n_start);
        this.audxlen(ch.index, ch.n_length);
        this.audxper(ch.index, ch.n_period);
        this.dmacon(0x8000 | ch.dmabit);
        this.audxdat(ch.index, ch.n_loopstart);
        this.audxlen(ch.index, ch.n_replen);
    }

    retrigNote(ch: Channel): void {
        if ((ch.n_cmd & 0xF) > 0) {
            if (this.tick == 0 && (ch.n_note & 0xFFF) > 0) return;
            if (this.tick % (ch.n_cmd & 0xF) == 0) this.doRetrg(ch);
        }
    }

    volumeSlide(ch: Channel): void {
        const param = ch.n_cmd & 0xFF;
        if ((param & 0xF0) == 0) {
            ch.n_volume -= param & 0x0F;
            if (ch.n_volume < 0) ch.n_volume = 0;
        } else {
            ch.n_volume += param >> 4;
            if (ch.n_volume > 64) ch.n_volume = 64;
        }
    }

    arpeggio(ch: Channel): void {
        const arpTick = this.tick % 3;
        let arpNote = 0;
        if (arpTick == 1) arpNote = (ch.n_cmd >> 4) & 0xF;
        else if (arpTick == 2) arpNote = ch.n_cmd & 0xF;
        else {
            this.setVoicePeriod(ch, ch.n_period);
            return;
        }
        const base = ch.n_finetune * 37;
        for (let baseNote = 0; baseNote < 37; baseNote++) {
            if (ch.n_period >= <i32>periodTable[base + baseNote]) {
                this.setVoicePeriod(ch, periodTable[base + baseNote + arpNote]);
                break;
            }
        }
    }

    portaUp(ch: Channel): void {
        ch.n_period = i16wrap(ch.n_period - ((ch.n_cmd & 0xFF) & this.lowMask));
        this.lowMask = 0xFF;
        if ((ch.n_period & 0xFFF) < 113) ch.n_period = i16wrap((ch.n_period & 0xF000) | 113);
        this.setVoicePeriod(ch, ch.n_period & 0xFFF);
    }

    portaDown(ch: Channel): void {
        ch.n_period = i16wrap(ch.n_period + ((ch.n_cmd & 0xFF) & this.lowMask));
        this.lowMask = 0xFF;
        if ((ch.n_period & 0xFFF) > 856) ch.n_period = i16wrap((ch.n_period & 0xF000) | 856);
        this.setVoicePeriod(ch, ch.n_period & 0xFFF);
    }

    setTonePorta(ch: Channel): void {
        const note = ch.n_note & 0xFFF;
        const base = ch.n_finetune * 37;
        let i = 0;
        while (true) {
            if (note >= <i32>periodTable[base + i]) break;
            if (++i >= 37) { i = 35; break; }
        }
        if ((ch.n_finetune & 8) && i > 0) i--;
        ch.n_wantedperiod = periodTable[base + i];
        ch.n_toneportdirec = 0;
        if (ch.n_period == ch.n_wantedperiod) ch.n_wantedperiod = 0;
        else if (ch.n_period > ch.n_wantedperiod) ch.n_toneportdirec = 1;
    }

    tonePortNoChange(ch: Channel): void {
        if (ch.n_wantedperiod <= 0) return;
        if (ch.n_toneportdirec > 0) {
            ch.n_period = i16wrap(ch.n_period - ch.n_toneportspeed);
            if (ch.n_period <= ch.n_wantedperiod) { ch.n_period = ch.n_wantedperiod; ch.n_wantedperiod = 0; }
        } else {
            ch.n_period = i16wrap(ch.n_period + ch.n_toneportspeed);
            if (ch.n_period >= ch.n_wantedperiod) { ch.n_period = ch.n_wantedperiod; ch.n_wantedperiod = 0; }
        }
        if ((ch.n_glissfunk & 0xF) == 0) {
            this.setVoicePeriod(ch, ch.n_period);
        } else {
            const base = ch.n_finetune * 37;
            let i = 0;
            while (true) {
                if (ch.n_period >= <i32>periodTable[base + i]) break;
                if (++i >= 37) { i = 35; break; }
            }
            this.setVoicePeriod(ch, periodTable[base + i]);
        }
    }

    tonePortamento(ch: Channel): void {
        if ((ch.n_cmd & 0xFF) > 0) {
            ch.n_toneportspeed = ch.n_cmd & 0xFF;
            ch.n_cmd &= 0xFF00;
        }
        this.tonePortNoChange(ch);
    }

    vibrato2(ch: Channel): void {
        const vibratoPos = (ch.n_vibratopos >> 2) & 0x1F;
        const vibratoType = ch.n_wavecontrol & 3;
        let data: i32;
        if (vibratoType == 0) data = vibratoTable[vibratoPos];
        else if (vibratoType == 1) data = ch.n_vibratopos < 128 ? vibratoPos << 3 : 255 - (vibratoPos << 3);
        else data = 255;
        data = (data * (ch.n_vibratocmd & 0xF)) >> 7;
        if (ch.n_vibratopos < 128) data = ch.n_period + data;
        else data = ch.n_period - data;
        this.setVoicePeriod(ch, data & 0xFFFF);
        ch.n_vibratopos = (ch.n_vibratopos + ((ch.n_vibratocmd >> 2) & 0x3C)) & 0xFF;
    }

    vibrato(ch: Channel): void {
        if ((ch.n_cmd & 0x0F) > 0) ch.n_vibratocmd = (ch.n_vibratocmd & 0xF0) | (ch.n_cmd & 0x0F);
        if ((ch.n_cmd & 0xF0) > 0) ch.n_vibratocmd = (ch.n_cmd & 0xF0) | (ch.n_vibratocmd & 0x0F);
        this.vibrato2(ch);
    }

    tremolo(ch: Channel): void {
        if ((ch.n_cmd & 0x0F) > 0) ch.n_tremolocmd = (ch.n_tremolocmd & 0xF0) | (ch.n_cmd & 0x0F);
        if ((ch.n_cmd & 0xF0) > 0) ch.n_tremolocmd = (ch.n_cmd & 0xF0) | (ch.n_tremolocmd & 0x0F);
        const tremoloPos = (ch.n_tremolopos >> 2) & 0x1F;
        const tremoloType = (ch.n_wavecontrol >> 4) & 3;
        let data: i32;
        if (tremoloType == 0) data = vibratoTable[tremoloPos];
        else if (tremoloType == 1) data = ch.n_vibratopos < 128 ? tremoloPos << 3 : 255 - (tremoloPos << 3); // PT bug kept
        else data = 255;
        data = (data * (ch.n_tremolocmd & 0xF)) >> 6;
        if (ch.n_tremolopos < 128) {
            data = ch.n_volume + data;
            if (data > 64) data = 64;
        } else {
            data = ch.n_volume - data;
            if (data < 0) data = 0;
        }
        this.setVoiceVolume(ch, data);
        ch.n_tremolopos = (ch.n_tremolopos + ((ch.n_tremolocmd >> 2) & 0x3C)) & 0xFF;
    }

    sampleOffset(ch: Channel): void {
        if ((ch.n_cmd & 0xFF) > 0) ch.n_sampleoffset = ch.n_cmd & 0xFF;
        const newOffset = (ch.n_sampleoffset << 7) & 0xFFFF;
        if (newOffset < ch.n_length) {
            ch.n_length -= newOffset;
            ch.n_start += newOffset << 1;
        } else {
            ch.n_length = 1;
        }
    }

    eCommands(ch: Channel): void {
        const ecmd = (ch.n_cmd & 0xF0) >> 4;
        const p = ch.n_cmd & 0xF;
        switch (ecmd) {
            case 0x0: return; // LED filter: not emulated
            case 0x1: if (this.tick == 0) { this.lowMask = 0xF; this.portaUp(ch); } return;
            case 0x2: if (this.tick == 0) { this.lowMask = 0xF; this.portaDown(ch); } return;
            case 0x3: ch.n_glissfunk = (ch.n_glissfunk & 0xF0) | p; return;
            case 0x4: ch.n_wavecontrol = (ch.n_wavecontrol & 0xF0) | p; return;
            case 0x5: ch.n_finetune = p; return;
            case 0x6: return; // pattern loop: resolved by the song runtime
            case 0x7: ch.n_wavecontrol = (p << 4) | (ch.n_wavecontrol & 0xF); return;
            case 0x8: return; // karplus-strong: disabled by default in pt2 too
            case 0x9: this.retrigNote(ch); return;
            case 0xA: if (this.tick == 0) { ch.n_volume += p; if (ch.n_volume > 64) ch.n_volume = 64; } return;
            case 0xB: if (this.tick == 0) { ch.n_volume -= p; if (ch.n_volume < 0) ch.n_volume = 0; } return;
            case 0xC: if (this.tick == p) ch.n_volume = 0; return;
            case 0xD: if (this.tick == p && (ch.n_note & 0xFFF) > 0) this.doRetrg(ch); return;
            case 0xE: if (this.tick == 0 && this.pattDelTime2 == 0) this.pattDelTime = p + 1; return;
            case 0xF:
                if (this.tick == 0) {
                    ch.n_glissfunk = (p << 4) | (ch.n_glissfunk & 0xF);
                    if ((ch.n_glissfunk & 0xF0) > 0) this.updateFunk(ch);
                }
                return;
        }
    }

    checkMoreEffects(ch: Channel): void {
        const cmd = (ch.n_cmd & 0x0F00) >> 8;
        switch (cmd) {
            case 0x9: this.sampleOffset(ch); return;
            case 0xB: return; // position jump: resolved by the song runtime
            case 0xD: return; // pattern break: resolved by the song runtime
            case 0xE: this.eCommands(ch); return;
            case 0xF: {
                const p = ch.n_cmd & 0xFF;
                if (p > 0) {
                    if (p < 32) { this.speed = p; this.tick = 0; }
                    else this.ciaSetBPM = p;
                }
                return;
            }
        }
        if (cmd == 0xC) {
            ch.n_volume = ch.n_cmd & 0xFF;
            if ((ch.n_volume & 0xFF) > 64) ch.n_volume = 64;
            return;
        }
        this.setVoicePeriod(ch, ch.n_period);
    }

    chkefx2(ch: Channel): void {
        this.updateFunk(ch);
        if ((ch.n_cmd & 0xFFF) == 0) return;
        const cmd = (ch.n_cmd & 0x0F00) >> 8;
        switch (cmd) {
            case 0x0: this.arpeggio(ch); return;
            case 0x1: this.portaUp(ch); return;
            case 0x2: this.portaDown(ch); return;
            case 0x3: this.tonePortamento(ch); return;
            case 0x4: this.vibrato(ch); return;
            case 0x5: this.tonePortNoChange(ch); this.volumeSlide(ch); return;
            case 0x6: this.vibrato2(ch); this.volumeSlide(ch); return;
            case 0xE: this.eCommands(ch); return;
        }
        this.setVoicePeriod(ch, ch.n_period);
        if (cmd == 0x7) this.tremolo(ch);
        else if (cmd == 0xA) this.volumeSlide(ch);
    }

    checkEffects(ch: Channel): void {
        this.chkefx2(ch);
        if (((ch.n_cmd & 0x0F00) >> 8) != 0x7) this.setVoiceVolume(ch, ch.n_volume);
    }

    setPeriod(ch: Channel): void {
        const note = ch.n_note & 0xFFF;
        let i = 0;
        for (; i < 37; i++) {
            if (note >= <i32>periodTable[i]) break;
        }
        ch.n_period = periodTable[ch.n_finetune * 37 + i];

        if ((ch.n_cmd & 0xFF0) != 0xED0) {
            this.dmacon(ch.dmabit);
            if ((ch.n_wavecontrol & 0x04) == 0) ch.n_vibratopos = 0;
            if ((ch.n_wavecontrol & 0x40) == 0) ch.n_tremolopos = 0;
            this.audxlen(ch.index, ch.n_length);
            this.audxdat(ch.index, ch.n_start);
            if (ch.n_start < 0) {
                ch.n_loopstart = -1;
                this.audxlen(ch.index, 1);
                ch.n_replen = 1;
            }
            this.setVoicePeriod(ch, ch.n_period);
            this.DMACONtemp |= ch.dmabit;
        }
        this.checkMoreEffects(ch);
    }

    playVoice(ch: Channel, row: StaticArray<i32>): void {
        if (ch.n_note == 0 && ch.n_cmd == 0) this.setVoicePeriod(ch, ch.n_period);

        const base = ch.index * 4;
        const notePeriod = row[base];
        const sample = row[base + 1];
        ch.n_note = notePeriod;
        ch.n_cmd = (row[base + 2] << 8) | row[base + 3];

        if (sample >= 1 && sample <= 31) {
            ch.n_samplenum = sample - 1;
            const si = (sample - 1) * 6;
            const offset = this.sampleInfo[si];
            const length = this.sampleInfo[si + 1];
            const loopStart = this.sampleInfo[si + 4];
            const loopLength = this.sampleInfo[si + 5];
            ch.n_start = offset;
            ch.n_finetune = this.sampleInfo[si + 2] & 0xF;
            ch.n_volume = this.sampleInfo[si + 3];
            ch.n_length = (length >> 1) & 0xFFFF;
            ch.n_replen = (loopLength >> 1) & 0xFFFF;
            const repeat = (loopStart >> 1) & 0xFFFF;
            if (repeat > 0) {
                ch.n_loopstart = ch.n_start + (repeat << 1);
                ch.n_wavestart = ch.n_loopstart;
                ch.n_length = (repeat + ch.n_replen) & 0xFFFF;
            } else {
                ch.n_loopstart = ch.n_start;
                ch.n_wavestart = ch.n_start;
            }
            if (ch.n_length == 0) {
                ch.n_loopstart = this.nullSample;
                ch.n_wavestart = this.nullSample;
            }
        }

        if ((ch.n_note & 0xFFF) > 0) {
            if ((ch.n_cmd & 0xFF0) == 0xE50) {
                ch.n_finetune = ch.n_cmd & 0xF;
                this.setPeriod(ch);
            } else {
                const cmd = (ch.n_cmd & 0x0F00) >> 8;
                if (cmd == 3 || cmd == 5) {
                    this.setTonePorta(ch);
                    this.checkMoreEffects(ch);
                } else if (cmd == 9) {
                    this.checkMoreEffects(ch);
                    this.setPeriod(ch);
                } else {
                    this.setPeriod(ch);
                }
            }
        } else {
            this.checkMoreEffects(ch);
        }
    }

    setDMA(): void {
        this.dmacon(0x8000 | this.DMACONtemp);
        for (let i = 0; i < NUM_CHANNELS; i++) {
            const ch = this.channels[i];
            this.audxdat(i, ch.n_loopstart);
            this.audxlen(i, ch.n_replen);
        }
    }

    tickReplayer(): void {
        if (this.ciaSetBPM != -1) {
            this.setTempo(this.ciaSetBPM);
            this.ciaSetBPM = -1;
        }

        this.tick++;
        if (this.tick >= this.speed) {
            if (this.pattDelTime2 == 0) {
                if (!this.popRow()) {
                    // the next row has not arrived: hold here until it does
                    this.tick = this.speed;
                    this.waiting = true;
                    return;
                }
                this.tick = 0;
                this.DMACONtemp = 0;
                for (let i = 0; i < NUM_CHANNELS; i++) {
                    const ch = this.channels[i];
                    this.playVoice(ch, this.current);
                    this.setVoiceVolume(ch, ch.n_volume);
                }
                this.setDMA();
            } else {
                this.tick = 0;
                for (let i = 0; i < NUM_CHANNELS; i++) this.checkEffects(this.channels[i]);
            }

            if (this.pattDelTime > 0) {
                this.pattDelTime2 = this.pattDelTime;
                this.pattDelTime = 0;
            }
            if (this.pattDelTime2 > 0) this.pattDelTime2--;
        } else {
            for (let i = 0; i < NUM_CHANNELS; i++) this.checkEffects(this.channels[i]);
        }
    }
}

/**
 * A MIDI voice that does nothing but light up the note display: the
 * song sends a note-on per tracker note so the app's visuals follow along.
 */
class DisplayVoice extends MidiVoice {
    nextframe(): void { }
}

/**
 * One Paula voice as a MIDI channel, so volume (CC7), pan (CC10), reverb
 * send (CC91), mute and solo in the app work per tracker channel. Channel 0
 * also receives the row data and advances the engine once per frame.
 */
export class PaulaChannel extends MidiChannel {
    engine: ProTrackerEngine;
    paulaIndex: i32;

    constructor(engine: ProTrackerEngine, paulaIndex: i32) {
        super(1, (channel: MidiChannel) => new DisplayVoice(channel));
        this.engine = engine;
        this.paulaIndex = paulaIndex;
    }

    controlchange(controller: u8, value: u8): void {
        if ((controller >= 20 && <i32>controller < 20 + NUM_CHANNELS * 5) || (controller >= 116 && controller <= 119)) {
            this.engine.controlchange(controller, value);
        } else {
            super.controlchange(controller, value);
        }
    }

    preprocess(): void {
        if (this.paulaIndex == 0) this.engine.nextframe();
        const s = this.engine.out[this.paulaIndex];
        this.signal.left += s;
        this.signal.right += s;
    }
}
