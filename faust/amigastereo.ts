// Mastering effect: Amigastereo
// Auto-transpiled from Faust DSP by faust2asc.js (--effect, native control/frame)
// Source: amigastereo.dsp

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

export class AmigastereoDsp {
    fSampleRate: i32;
    fConst0: f32;
    fConst1: f32;
    fHslider0: f32;
    fSlow0: f32;
    fRec0: f32;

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
        // ui openbox amigastereo
        // ui slider width
        // ui closebox
    }
    static classInit(sample_rate: i32): void {
    }
    instanceResetUserInterface(): void {
        this.fHslider0 = 0.25;
    }
    instanceClear(): void {
        this.fRec0 = 0.0;
    }
    instanceConstants(sample_rate: i32): void {
        this.fSampleRate = sample_rate;
        this.fConst0 = (44.099998474121094 / min<f32>(192000.0, max<f32>(1.0, <f32>(this.fSampleRate))));
        this.fConst1 = (1.0 - this.fConst0);
    }
    instanceInit(sample_rate: i32): void {
        this.instanceConstants(sample_rate);
        this.instanceResetUserInterface();
        this.instanceClear();
    }
    init(sample_rate: i32): void {
        AmigastereoDsp.classInit(sample_rate);
        this.instanceInit(sample_rate);
    }
    control(): void {
        this.fSlow0 = (this.fConst0 * <f32>(this.fHslider0));
    }
    frame(inputs: StaticArray<f32>, outputs: StaticArray<f32>): void {
        let fTemp0: f32 = <f32>(inputs[<i32>(0)]);
        let fTemp1: f32 = <f32>(inputs[<i32>(1)]);
        let fTemp2: f32 = (fTemp0 + fTemp1);
        let fRecCur0: f32 = (this.fSlow0 + (this.fConst1 * this.fRec0));
        let fTemp3: f32 = ((fTemp0 - fTemp1) * fRecCur0);
        outputs[<i32>(0)] = <f32>((0.5 * (fTemp2 + fTemp3)));
        outputs[<i32>(1)] = <f32>((0.5 * (fTemp2 - fTemp3)));
        this.fRec0 = fRecCur0;
    }
    compute(count: i32, inputs: Array<StaticArray<f32>>, outputs: Array<StaticArray<f32>>): void {
    }
}

export class Amigastereo {
    signal: StereoSignal = new StereoSignal();
    readonly dsp: AmigastereoDsp = new AmigastereoDsp();
    private fin: StaticArray<f32> = new StaticArray<f32>(2);
    private fout: StaticArray<f32> = new StaticArray<f32>(2);
    private _paramsDirty: bool = true;

    private _width: f32 = <f32>(0.25);
    /** width [init: 0.25, min: 0, max: 1.5, step: 0.01] */
    get width(): f32 { return this._width; }
    set width(value: f32) { this._width = value; this._paramsDirty = true; }

    constructor() {
        this.dsp.init(<i32>SAMPLERATE);
    }

    process(inL: f32, inR: f32): void {
        if (this._paramsDirty) {
            this._paramsDirty = false;
            this.dsp.fHslider0 = this._width;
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

const amigastereo: Amigastereo = new Amigastereo();

export function initializeMidiSynth(): void {
}

export function postprocess(): void {
    amigastereo.process(outputline.left, outputline.right);
    outputline.left = amigastereo.signal.left;
    outputline.right = amigastereo.signal.right;
}
