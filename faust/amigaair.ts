// Mastering effect: Amigaair
// Auto-transpiled from Faust DSP by faust2asc.js (--effect, native control/frame)
// Source: amigaair.dsp

import { outputline, midichannels, StereoSignal } from '../mixes/globalimports';
import { SAMPLERATE } from '../environment';

function _fmodf(a: f32, b: f32): f32 {
  return a % b;
}

function _remainderf(a: f32, b: f32): f32 {
  return a - _rintf(a / b) * b;
}

function _rintf(x: f32): f32 {
  let floor: f32 = Mathf.floor(x);
  let frac: f32 = x - floor;
  if (frac < 0.5) return floor;
  if (frac > 0.5) return floor + 1.0;
  let i: i32 = <i32>floor;
  return (i & 1) == 0 ? floor : floor + 1.0;
}

function _exp10f(x: f32): f32 {
  return Mathf.pow(10.0, x);
}

function _isnanf(x: f32): i32 {
  return isNaN<f32>(x) ? 1 : 0;
}

function _isinff(x: f32): i32 {
  return isFinite<f32>(x) ? 0 : (isNaN<f32>(x) ? 0 : 1);
}

function _copysignf(a: f32, b: f32): f32 {
  let sign: bool = b < 0.0 || (b == 0.0 && 1.0 / b < 0.0);
  return sign ? -Mathf.abs(a) : Mathf.abs(a);
}

function _fmod(a: f64, b: f64): f64 {
  return a % b;
}

function _remainder(a: f64, b: f64): f64 {
  return a - _rint(a / b) * b;
}

function _rint(x: f64): f64 {
  let floor: f64 = Math.floor(x);
  let frac: f64 = x - floor;
  if (frac < 0.5) return floor;
  if (frac > 0.5) return floor + 1.0;
  let i: i64 = <i64>floor;
  return (i & 1) == 0 ? floor : floor + 1.0;
}

function _exp10(x: f64): f64 {
  return Math.pow(10.0, x);
}

function _isnan(x: f64): i32 {
  return isNaN<f64>(x) ? 1 : 0;
}

function _isinf(x: f64): i32 {
  return isFinite<f64>(x) ? 0 : (isNaN<f64>(x) ? 0 : 1);
}

function _copysign(a: f64, b: f64): f64 {
  let sign: bool = b < 0.0 || (b == 0.0 && 1.0 / b < 0.0);
  return sign ? -Math.abs(a) : Math.abs(a);
}

export class AmigaairDsp {
    fSampleRate: i32;
    fConst0: f32;
    fHslider1: f32;
    fSlow0: f32;
    fSlow1: f32;
    fSlow2: f32;
    fSlow3: f32;
    fSlow4: f32;
    fHslider2: f32;
    fSlow5: f32;
    fSlow6: f32;
    fHslider3: f32;
    fSlow7: f32;
    fSlow8: f32;
    fSlow9: f32;
    fSlow10: f32;
    fSlow11: f32;
    fSlow12: f32;
    fSlow13: f32;
    fSlow14: f32;
    fHslider0: f32;
    fSlow15: f32;
    fSlow16: f32;
    fSlow17: f32;
    fSlow18: f32;
    fSlow19: f32;
    fSlow20: f32;
    fSlow21: f32;
    fRec0: StaticArray<f32> = new StaticArray<f32>(3);
    fRec1: StaticArray<f32> = new StaticArray<f32>(3);
    fRec2: StaticArray<f32> = new StaticArray<f32>(3);
    fRec3: StaticArray<f32> = new StaticArray<f32>(3);
    fRec4: StaticArray<f32> = new StaticArray<f32>(3);
    fRec5: StaticArray<f32> = new StaticArray<f32>(3);

    getSampleRate(): i32 {
        return this.fSampleRate;
    }
    getNumInputs(): i32 {
        return 2;
    }
    getNumOutputs(): i32 {
        return 2;
    }
    metadata(m: usize): void {
    }
    buildUserInterface(ui_interface: usize): void {
        // ui openbox amigaair
        // ui slider amount
        // ui slider band
        // ui slider drive
        // ui slider top
        // ui closebox
    }
    static classInit(sample_rate: i32): void {
    }
    instanceResetUserInterface(): void {
        this.fHslider1 = 2500.0;
        this.fHslider2 = 12.0;
        this.fHslider3 = 5000.0;
        this.fHslider0 = 0.25;
    }
    instanceClear(): void {
        for (let lRec0: i32 = 0; lRec0 < <i32>(3); lRec0 = lRec0 + 1) {
            unchecked(this.fRec0[lRec0] = 0.0);
        }
        for (let lRec1: i32 = 0; lRec1 < <i32>(3); lRec1 = lRec1 + 1) {
            unchecked(this.fRec1[lRec1] = 0.0);
        }
        for (let lRec2: i32 = 0; lRec2 < <i32>(3); lRec2 = lRec2 + 1) {
            unchecked(this.fRec2[lRec2] = 0.0);
        }
        for (let lRec3: i32 = 0; lRec3 < <i32>(3); lRec3 = lRec3 + 1) {
            unchecked(this.fRec3[lRec3] = 0.0);
        }
        for (let lRec4: i32 = 0; lRec4 < <i32>(3); lRec4 = lRec4 + 1) {
            unchecked(this.fRec4[lRec4] = 0.0);
        }
        for (let lRec5: i32 = 0; lRec5 < <i32>(3); lRec5 = lRec5 + 1) {
            unchecked(this.fRec5[lRec5] = 0.0);
        }
    }
    instanceConstants(sample_rate: i32): void {
        this.fSampleRate = sample_rate;
        this.fConst0 = (3.1415927410125732 / min<f32>(192000.0, max<f32>(1.0, <f32>(this.fSampleRate))));
    }
    instanceInit(sample_rate: i32): void {
        this.instanceConstants(sample_rate);
        this.instanceResetUserInterface();
        this.instanceClear();
    }
    init(sample_rate: i32): void {
        AmigaairDsp.classInit(sample_rate);
        this.instanceInit(sample_rate);
    }
    control(): void {
        this.fSlow0 = Mathf.tan((this.fConst0 * <f32>(this.fHslider1)));
        this.fSlow1 = (1.0 / this.fSlow0);
        this.fSlow2 = (((this.fSlow1 + -1.4142135381698608) / this.fSlow0) + 1.0);
        this.fSlow3 = (((this.fSlow1 + 1.4142135381698608) / this.fSlow0) + 1.0);
        this.fSlow4 = (1.0 / this.fSlow3);
        this.fSlow5 = <f32>(this.fHslider2);
        this.fSlow6 = (1.0 / this.fSlow5);
        this.fSlow7 = Mathf.tan((this.fConst0 * <f32>(this.fHslider3)));
        this.fSlow8 = (1.0 / this.fSlow7);
        this.fSlow9 = (((this.fSlow8 + -1.8477590084075928) / this.fSlow7) + 1.0);
        this.fSlow10 = (((this.fSlow8 + 1.8477590084075928) / this.fSlow7) + 1.0);
        this.fSlow11 = (1.0 / this.fSlow10);
        this.fSlow12 = (((this.fSlow8 + -0.7653668522834778) / this.fSlow7) + 1.0);
        this.fSlow13 = (((this.fSlow8 + 0.7653668522834778) / this.fSlow7) + 1.0);
        this.fSlow14 = (1.0 / this.fSlow13);
        this.fSlow15 = Mathf.pow(this.fSlow7, 2.0);
        this.fSlow16 = (4.0 * (<f32>(this.fHslider0) / (this.fSlow15 * this.fSlow13)));
        this.fSlow17 = (1.0 / (this.fSlow15 * this.fSlow10));
        this.fSlow18 = Mathf.pow(this.fSlow0, 2.0);
        this.fSlow19 = (this.fSlow5 / (this.fSlow18 * this.fSlow3));
        this.fSlow20 = (2.0 * (1.0 - (1.0 / this.fSlow18)));
        this.fSlow21 = (2.0 * (1.0 - (1.0 / this.fSlow15)));
    }
    frame(inputs: StaticArray<f32>, outputs: StaticArray<f32>): void {
        let fTemp0: f32 = <f32>(inputs[<i32>(0)]);
        let fTemp1: f32 = unchecked(this.fRec0[<i32>(1)]);
        unchecked(this.fRec0[<i32>(0)] = (fTemp0 - (this.fSlow4 * ((this.fSlow2 * unchecked(this.fRec0[<i32>(2)])) + (this.fSlow20 * fTemp1)))));
        let fTemp2: f32 = unchecked(this.fRec1[<i32>(1)]);
        unchecked(this.fRec1[<i32>(0)] = ((this.fSlow6 * Mathf.tanh((this.fSlow19 * ((unchecked(this.fRec0[<i32>(0)]) + unchecked(this.fRec0[<i32>(2)])) - (2.0 * unchecked(this.fRec0[<i32>(1)])))))) - (this.fSlow11 * ((this.fSlow9 * unchecked(this.fRec1[<i32>(2)])) + (this.fSlow21 * fTemp2)))));
        let fTemp3: f32 = unchecked(this.fRec2[<i32>(1)]);
        unchecked(this.fRec2[<i32>(0)] = ((this.fSlow17 * ((unchecked(this.fRec1[<i32>(0)]) + unchecked(this.fRec1[<i32>(2)])) - (2.0 * unchecked(this.fRec1[<i32>(1)])))) - (this.fSlow14 * ((this.fSlow12 * unchecked(this.fRec2[<i32>(2)])) + (this.fSlow21 * fTemp3)))));
        let fTemp4: f32 = <f32>(inputs[<i32>(1)]);
        let fTemp5: f32 = unchecked(this.fRec3[<i32>(1)]);
        unchecked(this.fRec3[<i32>(0)] = (fTemp4 - (this.fSlow4 * ((this.fSlow2 * unchecked(this.fRec3[<i32>(2)])) + (this.fSlow20 * fTemp5)))));
        let fTemp6: f32 = unchecked(this.fRec4[<i32>(1)]);
        unchecked(this.fRec4[<i32>(0)] = ((this.fSlow6 * Mathf.tanh((this.fSlow19 * ((unchecked(this.fRec3[<i32>(0)]) + unchecked(this.fRec3[<i32>(2)])) - (2.0 * unchecked(this.fRec3[<i32>(1)])))))) - (this.fSlow11 * ((this.fSlow9 * unchecked(this.fRec4[<i32>(2)])) + (this.fSlow21 * fTemp6)))));
        let fTemp7: f32 = unchecked(this.fRec5[<i32>(1)]);
        unchecked(this.fRec5[<i32>(0)] = ((this.fSlow17 * ((unchecked(this.fRec4[<i32>(0)]) + unchecked(this.fRec4[<i32>(2)])) - (2.0 * unchecked(this.fRec4[<i32>(1)])))) - (this.fSlow14 * ((this.fSlow12 * unchecked(this.fRec5[<i32>(2)])) + (this.fSlow21 * fTemp7)))));
        outputs[<i32>(0)] = <f32>((fTemp0 + (this.fSlow16 * ((unchecked(this.fRec2[<i32>(0)]) + unchecked(this.fRec2[<i32>(2)])) - (2.0 * unchecked(this.fRec2[<i32>(1)]))))));
        outputs[<i32>(1)] = <f32>((fTemp4 + (this.fSlow16 * ((unchecked(this.fRec5[<i32>(0)]) + unchecked(this.fRec5[<i32>(2)])) - (2.0 * fTemp7)))));
        unchecked(this.fRec0[<i32>(2)] = unchecked(this.fRec0[<i32>(1)]));
        unchecked(this.fRec0[<i32>(1)] = unchecked(this.fRec0[<i32>(0)]));
        unchecked(this.fRec1[<i32>(2)] = unchecked(this.fRec1[<i32>(1)]));
        unchecked(this.fRec1[<i32>(1)] = unchecked(this.fRec1[<i32>(0)]));
        unchecked(this.fRec2[<i32>(2)] = unchecked(this.fRec2[<i32>(1)]));
        unchecked(this.fRec2[<i32>(1)] = unchecked(this.fRec2[<i32>(0)]));
        unchecked(this.fRec3[<i32>(2)] = unchecked(this.fRec3[<i32>(1)]));
        unchecked(this.fRec3[<i32>(1)] = unchecked(this.fRec3[<i32>(0)]));
        unchecked(this.fRec4[<i32>(2)] = unchecked(this.fRec4[<i32>(1)]));
        unchecked(this.fRec4[<i32>(1)] = unchecked(this.fRec4[<i32>(0)]));
        unchecked(this.fRec5[<i32>(2)] = fTemp7);
        unchecked(this.fRec5[<i32>(1)] = unchecked(this.fRec5[<i32>(0)]));
    }
    compute(count: i32, inputs: Array<StaticArray<f32>>, outputs: Array<StaticArray<f32>>): void {
    }
}

export class Amigaair {
    signal: StereoSignal = new StereoSignal();
    readonly dsp: AmigaairDsp = new AmigaairDsp();
    private fin: StaticArray<f32> = new StaticArray<f32>(2);
    private fout: StaticArray<f32> = new StaticArray<f32>(2);
    private _paramsDirty: bool = true;

    private _amount: f32 = <f32>(0.25);
    /** amount [init: 0.25, min: 0, max: 1, step: 0.01] */
    get amount(): f32 { return this._amount; }
    set amount(value: f32) { this._amount = value; this._paramsDirty = true; }
    private _band: f32 = <f32>(2500);
    /** band [init: 2500, min: 800, max: 8000, step: 1] */
    get band(): f32 { return this._band; }
    set band(value: f32) { this._band = value; this._paramsDirty = true; }
    private _drive: f32 = <f32>(12);
    /** drive [init: 12, min: 1, max: 30, step: 0.1] */
    get drive(): f32 { return this._drive; }
    set drive(value: f32) { this._drive = value; this._paramsDirty = true; }
    private _top: f32 = <f32>(5000);
    /** top [init: 5000, min: 2000, max: 12000, step: 1] */
    get top(): f32 { return this._top; }
    set top(value: f32) { this._top = value; this._paramsDirty = true; }

    constructor() {
        this.dsp.init(<i32>SAMPLERATE);
    }

    process(inL: f32, inR: f32): void {
        if (this._paramsDirty) {
            this._paramsDirty = false;
            this.dsp.fHslider0 = this._amount;
            this.dsp.fHslider1 = this._band;
            this.dsp.fHslider2 = this._drive;
            this.dsp.fHslider3 = this._top;
            this.dsp.control();
        }
        this.fin[0] = inL;
        this.fin[1] = inR;
        this.dsp.frame(this.fin, this.fout);
        this.signal.left = this.fout[0];
        this.signal.right = this.fout[1];
    }

    /** Process `outputline` in place: the whole of a master-insert postprocess(). */
    processOutputline(): void {
        this.process(outputline.left, outputline.right);
        outputline.left = this.signal.left;
        outputline.right = this.signal.right;
    }
}

const amigaair: Amigaair = new Amigaair();

export function initializeMidiSynth(): void {
}

export function postprocess(): void {
    amigaair.process(outputline.left, outputline.right);
    outputline.left = amigaair.signal.left;
    outputline.right = amigaair.signal.right;
}
