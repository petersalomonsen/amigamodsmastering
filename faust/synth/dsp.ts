// Building blocks for the Sonic Dreams synth voices (faust/synth/voices.ts).
// Everything runs at the app's sample rate in f32, band-limited where it
// matters, so nothing here has the Amiga's 8-bit / period-rate limits.
//
// Copyright (c) 2026 Peter Johan Salomonsen, all rights reserved (see LICENSE).

import { SAMPLERATE } from '../../environment';

export const SR: f32 = SAMPLERATE;
export const TWO_PI: f32 = 6.283185307179586;

// ProTracker's finetune-0 period table (C-1 .. B-3).
const PERIODS: StaticArray<f32> = [
    856, 808, 762, 720, 678, 640, 604, 570, 538, 508, 480, 453,
    428, 404, 381, 360, 339, 320, 302, 285, 269, 254, 240, 226,
    214, 202, 190, 180, 170, 160, 151, 143, 135, 127, 120, 113];

/**
 * Paula period -> semitones above C-2 (period 428), in exact equal temperament.
 * Periods on the note table land exactly on their note (the table's rounding
 * is undone), and periods in between (vibrato, portamento, finetune) are
 * placed linearly in note space between their neighbours.
 */
export function periodToSemis(period: f32): f32 {
    if (period >= 856) return -12.0 - 12.0 * Mathf.log2(period / 856.0);
    if (period <= 113) return 23.0 + 12.0 * Mathf.log2(113.0 / period);
    let i = 0;
    while (i < 35 && PERIODS[i + 1] >= period) i++;
    const a = PERIODS[i], b = PERIODS[i + 1];
    return (<f32>i - 12.0) + (a - period) / (a - b);
}

@inline export function semisToRatio(s: f32): f32 { return Mathf.pow(2.0, s / 12.0); }
@inline export function dbToGain(db: f32): f32 { return Mathf.pow(10.0, db / 20.0); }
/** Per-sample multiplier that decays by 60 dB in `t60` seconds. */
@inline export function decayCoef(t60: f32): f32 { return t60 <= 0 ? 0 : Mathf.pow(0.001, 1.0 / (t60 * SR)); }
/** One-pole smoothing coefficient for a time constant in seconds. */
@inline export function smoothCoef(seconds: f32): f32 { return 1.0 - Mathf.exp(-1.0 / (seconds * SR)); }

/** xorshift32 white noise, -1..1. */
export class Noise {
    s: u32 = 0x9E3779B9;
    constructor(seed: u32 = 0x9E3779B9) { this.s = seed == 0 ? 1 : seed; }
    @inline next(): f32 {
        let x = this.s;
        x ^= x << 13; x ^= x >> 17; x ^= x << 5;
        this.s = x;
        return (<f32>(<i32>x)) * (1.0 / 2147483648.0);
    }
}

@inline function polyblep(t: f32, dt: f32): f32 {
    if (t < dt) { const x = t / dt; return x + x - x * x - 1.0; }
    if (t > 1.0 - dt) { const x = (t - 1.0) / dt; return x * x + x + x + 1.0; }
    return 0.0;
}

/** Band-limited sawtooth (PolyBLEP), -1..1. */
export class Saw {
    phase: f32 = 0;
    @inline next(hz: f32): f32 {
        const dt = hz / SR;
        const t = this.phase;
        let y = t + t - 1.0 - polyblep(t, dt);
        let p = t + dt;
        if (p >= 1.0) p -= 1.0;
        this.phase = p;
        return y;
    }
}

/** Band-limited pulse (two PolyBLEP saws), -1..1. */
export class Pulse {
    phase: f32 = 0;
    @inline next(hz: f32, width: f32): f32 {
        const dt = hz / SR;
        const t = this.phase;
        let t2 = t + width; if (t2 >= 1.0) t2 -= 1.0;
        const y = (t + t - polyblep(t, dt)) - (t2 + t2 - polyblep(t2, dt));
        let p = t + dt;
        if (p >= 1.0) p -= 1.0;
        this.phase = p;
        return y;
    }
}

/** Sine oscillator with a phase accumulator. */
export class Sine {
    phase: f32 = 0;
    @inline next(hz: f32): f32 {
        const y = Mathf.sin(this.phase * TWO_PI);
        let p = this.phase + hz / SR;
        p -= Mathf.floor(p);
        this.phase = p;
        return y;
    }
}

/**
 * Zero-delay-feedback state variable filter (Zavalishin / Simper), stable
 * under fast modulation. Call set() when the cutoff moves, then lp()/bp()/hp().
 */
export class SVF {
    ic1: f32 = 0; ic2: f32 = 0;
    a1: f32 = 0; a2: f32 = 0; a3: f32 = 0; k: f32 = 1.4142;
    lpOut: f32 = 0; bpOut: f32 = 0; hpOut: f32 = 0;

    set(hz: f32, q: f32): void {
        const f = Mathf.min(hz, SR * 0.45);
        const g = Mathf.tan(3.14159265 * f / SR);
        this.k = 1.0 / q;
        this.a1 = 1.0 / (1.0 + g * (g + this.k));
        this.a2 = g * this.a1;
        this.a3 = g * this.a2;
    }
    @inline process(x: f32): void {
        const v3 = x - this.ic2;
        const v1 = this.a1 * this.ic1 + this.a2 * v3;
        const v2 = this.ic2 + this.a2 * this.ic1 + this.a3 * v3;
        this.ic1 = v1 + v1 - this.ic1;
        this.ic2 = v2 + v2 - this.ic2;
        this.lpOut = v2;
        this.bpOut = v1;
        this.hpOut = x - this.k * v1 - v2;
    }
    @inline lp(x: f32): f32 { this.process(x); return this.lpOut; }
    @inline bp(x: f32): f32 { this.process(x); return this.bpOut; }
    @inline hp(x: f32): f32 { this.process(x); return this.hpOut; }
    reset(): void { this.ic1 = 0; this.ic2 = 0; }
}

/** One-pole low-pass / smoother. */
export class OnePole {
    y: f32 = 0;
    a: f32 = 1;
    setHz(hz: f32): void { this.a = 1.0 - Mathf.exp(-TWO_PI * hz / SR); }
    @inline next(x: f32): f32 { this.y += this.a * (x - this.y); return this.y; }
}

/**
 * A damped resonance (two-pole), excited by an impulse or a signal:
 * a drum mode or a body formant.
 */
export class Mode {
    y1: f32 = 0; y2: f32 = 0;
    b1: f32 = 0; b2: f32 = 0;
    set(hz: f32, t60: f32): void {
        const r = decayCoef(t60);
        this.b1 = 2.0 * r * Mathf.cos(TWO_PI * hz / SR);
        this.b2 = -r * r;
    }
    @inline next(x: f32): f32 {
        const y = x + this.b1 * this.y1 + this.b2 * this.y2;
        this.y2 = this.y1; this.y1 = y;
        return y;
    }
    reset(): void { this.y1 = 0; this.y2 = 0; }
}

/** RBJ peaking EQ (a bell). */
export class Peak {
    b0: f32 = 1; b1: f32 = 0; b2: f32 = 0; a1: f32 = 0; a2: f32 = 0;
    x1: f32 = 0; x2: f32 = 0; y1: f32 = 0; y2: f32 = 0;
    set(hz: f32, q: f32, gainDb: f32): void {
        const A: f32 = Mathf.pow(10.0, gainDb / 40.0);
        const w: f32 = TWO_PI * Mathf.min(hz, SR * 0.45) / SR;
        const alpha: f32 = Mathf.sin(w) / (2.0 * q);
        const c: f32 = Mathf.cos(w);
        const a0: f32 = 1.0 + alpha / A;
        this.b0 = (1.0 + alpha * A) / a0;
        this.b1 = -2.0 * c / a0;
        this.b2 = (1.0 - alpha * A) / a0;
        this.a1 = -2.0 * c / a0;
        this.a2 = (1.0 - alpha / A) / a0;
    }
    @inline next(x: f32): f32 {
        const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2 - this.a1 * this.y1 - this.a2 * this.y2;
        this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
        return y;
    }
    reset(): void { this.x1 = 0; this.x2 = 0; this.y1 = 0; this.y2 = 0; }
}

/** A delay line with a fractional (cubic Hermite) read, for modulated delays. */
export class Delay {
    buf: StaticArray<f32>;
    mask: i32;
    w: i32 = 0;
    constructor(maxSamples: i32) {
        let n = 1;
        while (n < maxSamples + 4) n <<= 1;
        this.buf = new StaticArray<f32>(n);
        this.mask = n - 1;
    }
    @inline write(x: f32): void {
        unchecked(this.buf[this.w] = x);
        this.w = (this.w + 1) & this.mask;
    }
    /** The sample written `d` samples ago (d >= 1), between samples by cubic Hermite. */
    @inline read(d: f32): f32 {
        const i = <i32>Mathf.floor(d);
        const t = d - <f32>i;
        const m = this.mask;
        const b = this.buf;
        const p = this.w - i;
        const y0 = unchecked(b[(p + 1) & m]), y1 = unchecked(b[p & m]);
        const y2 = unchecked(b[(p - 1) & m]), y3 = unchecked(b[(p - 2) & m]);
        const c1: f32 = 0.5 * (y2 - y0);
        const c2: f32 = y0 - 2.5 * y1 + 2.0 * y2 - 0.5 * y3;
        const c3: f32 = 0.5 * (y3 - y0) + 1.5 * (y1 - y2);
        return ((c3 * t + c2) * t + c1) * t + y1;
    }
}

/**
 * String ensemble chorus in the style of the Solina / Juno BBD ensembles:
 * per side three modulated delays whose LFOs are a third of a cycle apart,
 * a slow sweep plus a faster shimmer. Stereo in, stereo out.
 */
export class Ensemble {
    dl: Delay = new Delay(<i32>(0.04 * SR));
    dr: Delay = new Delay(<i32>(0.04 * SR));
    slow: f32 = 0;
    fast: f32 = 0;
    rateSlow: f32 = 0.55;     // Hz
    rateFast: f32 = 6.1;      // Hz
    baseMs: f32 = 9.0;
    depthSlowMs: f32 = 2.6;
    depthFastMs: f32 = 0.25;
    mix: f32 = 0.5;           // 0 dry .. 1 only the chorus
    left: f32 = 0;
    right: f32 = 0;

    process(l: f32, r: f32): void {
        this.dl.write(l);
        this.dr.write(r);
        this.slow += this.rateSlow / SR; if (this.slow >= 1.0) this.slow -= 1.0;
        this.fast += this.rateFast / SR; if (this.fast >= 1.0) this.fast -= 1.0;
        const ms = SR * 0.001;
        let wl: f32 = 0, wr: f32 = 0;
        for (let k = 0; k < 3; k++) {
            const ph = <f32>k / 3.0;
            // the right side runs a sixth of a cycle behind: width without pitch wobble in mono
            const al = TWO_PI * (this.slow + ph), af = TWO_PI * (this.fast + ph);
            const ar = al + 1.0471976, afr = af + 1.0471976;
            wl += this.dl.read((this.baseMs + this.depthSlowMs * Mathf.sin(al) + this.depthFastMs * Mathf.sin(af)) * ms);
            wr += this.dr.read((this.baseMs + this.depthSlowMs * Mathf.sin(ar) + this.depthFastMs * Mathf.sin(afr)) * ms);
        }
        const m = this.mix;
        this.left = l * (1.0 - m) + wl * (m / 3.0) * 1.4;
        this.right = r * (1.0 - m) + wr * (m / 3.0) * 1.4;
    }
}

/**
 * Ping-pong echo: the first repeat on the left, the next on the right, each
 * `feedback` quieter, darker and thinner than the one before (tape-like).
 * Returns the echoes only.
 */
export class PingPong {
    dl: Delay = new Delay(<i32>(2.0 * SR));
    dr: Delay = new Delay(<i32>(2.0 * SR));
    lp: OnePole = new OnePole();
    hp: OnePole = new OnePole();
    time: f32 = 0.48;     // seconds
    feedback: f32 = 0.45;
    left: f32 = 0;
    right: f32 = 0;
    constructor() { this.tone(5000, 180); }
    tone(lowpassHz: f32, highpassHz: f32): void { this.lp.setHz(lowpassHz); this.hp.setHz(highpassHz); }

    process(l: f32, r: f32): void {
        const d = this.time * SR;
        const outL = this.dl.read(d);
        const outR = this.dr.read(d);
        let x = (l + r) * 0.5 + outR * this.feedback;
        x = this.lp.next(x);
        x = x - this.hp.next(x);
        this.dl.write(x);
        this.dr.write(outL * this.feedback);
        this.left = outL;
        this.right = outR;
    }
}

/** Soft clipping: x for small x, never past 1 (a tanh approximation). */
@inline export function saturate(x: f32): f32 {
    const c: f32 = Mathf.max(-3.0, Mathf.min(3.0, x));
    return c * (27.0 + c * c) / (27.0 + 9.0 * c * c);
}

/**
 * Warmth: soft clipping of what is below 5 kHz only, so that the harmonics it adds
 * stay below the half sample rate (no aliasing), mixed in by amount. The larger
 * drive, the lower the level it starts at.
 */
export class Warmth {
    low: OnePole = new OnePole();
    constructor() { this.low.setHz(5000); }
    @inline next(x: f32, amount: f32, drive: f32): f32 {
        const s = this.low.next(x);
        return x + amount * (saturate(s * drive) / drive - s);
    }
}

/**
 * Stereo widener in the style of the Dimension D: two copies of the sound with their
 * delays moving in opposite directions, each side getting one of them and a little of
 * the other turned around. No audible wobble; what is below 250 Hz stays as it is.
 */
export class Dimension {
    d: Delay = new Delay(<i32>(0.04 * SR));
    low: OnePole = new OnePole();
    ph: f32 = 0;
    rate: f32 = 0.31;         // Hz
    baseMs: f32 = 8.0;
    depthMs: f32 = 1.7;
    left: f32 = 0;
    right: f32 = 0;
    constructor() { this.low.setHz(250); }
    process(l: f32, r: f32, mix: f32): void {
        const m: f32 = (l + r) * 0.5;
        this.d.write(m - this.low.next(m));
        this.ph += this.rate / SR; if (this.ph >= 1.0) this.ph -= 1.0;
        const s: f32 = Mathf.sin(TWO_PI * this.ph) * this.depthMs;
        const ms: f32 = SR * 0.001;
        const a = this.d.read((this.baseMs + s) * ms), b = this.d.read((this.baseMs * 1.45 - s) * ms);
        this.left = l + mix * (a - 0.4 * b);
        this.right = r + mix * (b - 0.4 * a);
    }
}

/** How loud a signal is now: up in attack seconds, down in release seconds. */
export class Follower {
    y: f32 = 0;
    up: f32 = 1; down: f32 = 1;
    set(attack: f32, release: f32): void { this.up = 1.0 - Mathf.exp(-1.0 / (attack * SR)); this.down = 1.0 - Mathf.exp(-1.0 / (release * SR)); }
    @inline next(x: f32): f32 { const a = Mathf.abs(x); this.y += (a - this.y) * (a > this.y ? this.up : this.down); return this.y; }
}
