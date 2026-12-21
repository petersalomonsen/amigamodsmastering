// Faust-generated Slapbass
// Auto-transpiled from Faust DSP by faust2as.js (AS backend, native control/frame)
// Source: slapbass.dsp

import { notefreq, midichannels, MidiChannel, MidiVoice } from '../mixes/globalimports';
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

export class SlapbassDsp {
    // ---- named setters (tools/faust-setters.mjs)
    set_compattack(v: f32): void { this.fHslider17 = v; }
    set_compratio(v: f32): void { this.fHslider19 = v; }
    set_comprelease(v: f32): void { this.fHslider16 = v; }
    set_compthresh(v: f32): void { this.fHslider18 = v; }
    set_decay(v: f32): void { this.fHslider10 = v; }
    set_decayhi(v: f32): void { this.fHslider9 = v; }
    set_force(v: f32): void { this.fHslider5 = v; }
    set_freq(v: f32): void { this.fHslider2 = v; }
    set_fret(v: f32): void { this.fHslider7 = v; }
    set_fretgap(v: f32): void { this.fHslider8 = v; }
    set_gate(v: f32): void { this.fButton0 = v; }
    set_keyref(v: f32): void { this.fHslider3 = v; }
    set_keytrack(v: f32): void { this.fHslider4 = v; }
    set_mute(v: f32): void { this.fHslider11 = v; }
    set_pickup(v: f32): void { this.fHslider13 = v; }
    set_pickuphz(v: f32): void { this.fHslider14 = v; }
    set_pickupq(v: f32): void { this.fHslider15 = v; }
    set_pluckpos(v: f32): void { this.fHslider6 = v; }
    set_thumb(v: f32): void { this.fHslider1 = v; }
    set_tuning(v: f32): void { this.fHslider12 = v; }
    // ---- end of named setters
    fSampleRate: i32;
    fVec93: StaticArray<f32> = new StaticArray<f32>(2);
    fVec3472: StaticArray<f32> = new StaticArray<f32>(4096);
    fVec3515: StaticArray<f32> = new StaticArray<f32>(4096);
    fVec3654: StaticArray<f32> = new StaticArray<f32>(2);
    fHslider4: f32;
    fSlow0: f32;
    fHslider12: f32;
    fSlow1: f32;
    fHslider7: f32;
    fSlow2: f32;
    fHslider14: f32;
    fSlow3: f32;
    fHslider18: f32;
    fSlow4: f32;
    fHslider15: f32;
    fSlow5: f32;
    fHslider3: f32;
    fSlow6: f32;
    fHslider9: f32;
    fHslider10: f32;
    fSlow7: f32;
    fSlow8: f32;
    fConst0: f32;
    fConst1: f32;
    fConst2: f32;
    fButton0: f32;
    fSlow9: f32;
    fSlow10: f32;
    fHslider11: f32;
    fSlow11: f32;
    fConst3: f32;
    fHslider1: f32;
    fSlow12: f32;
    fHslider5: f32;
    fSlow13: f32;
    fSlow14: f32;
    fHslider6: f32;
    fSlow15: f32;
    fHslider8: f32;
    fSlow16: f32;
    fSlow17: f32;
    fHslider13: f32;
    fSlow18: f32;
    fConst4: f32;
    fSlow19: f32;
    fConst5: f32;
    fConst6: f32;
    fHslider2: f32;
    fSlow20: f32;
    fConst7: f32;
    fConst8: f32;
    fHslider17: f32;
    fSlow21: f32;
    fSlow22: f32;
    iSlow0: i32;
    fConst9: f32;
    fSlow23: f32;
    fHslider19: f32;
    fSlow24: f32;
    fHslider16: f32;
    fSlow25: f32;
    iSlow1: i32;
    fSlow26: f32;
    iSlow2: i32;
    fSlow27: f32;
    fRec0: f32;
    fRec1: f32;
    fRec2: StaticArray<f32> = new StaticArray<f32>(4096);
    fIOTA: i32;
    fRec3: f32;
    iRec4: i32;
    fRec5: f32;
    fRec6: StaticArray<f32> = new StaticArray<f32>(3);
    fRec7: f32;
    fRec8: f32;

    getSampleRate(): i32 {
        return this.fSampleRate;
    }
    getNumInputs(): i32 {
        return 0;
    }
    getNumOutputs(): i32 {
        return 1;
    }
    metadata(m: usize): void {
    }
    buildUserInterface(ui_interface: usize): void {
        // ui openbox slapbass
        // ui slider compattack
        // ui slider compratio
        // ui slider comprelease
        // ui slider compthresh
        // ui slider decay
        // ui slider decayhi
        // ui slider force
        // ui slider freq
        // ui slider fret
        // ui slider fretgap
        // ui button gate
        // ui slider keyref
        // ui slider keytrack
        // ui slider mute
        // ui slider pickup
        // ui slider pickuphz
        // ui slider pickupq
        // ui slider pluckpos
        // ui slider thumb
        // ui slider tuning
        // ui closebox
    }
    static classInit(sample_rate: i32): void {
    }
    instanceResetUserInterface(): void {
        this.fHslider4 = 0.0;
        this.fHslider12 = 0.0;
        this.fHslider7 = 0.5;
        this.fHslider14 = 2500.0;
        this.fHslider18 = 0.0;
        this.fHslider15 = 1.2000000476837158;
        this.fHslider3 = 65.41000366210938;
        this.fHslider9 = 50.0;
        this.fHslider10 = 14.0;
        this.fButton0 = 0.0;
        this.fHslider11 = 300.0;
        this.fHslider1 = 1.0;
        this.fHslider5 = 0.800000011920929;
        this.fHslider6 = 0.25;
        this.fHslider8 = 0.5;
        this.fHslider13 = 0.1599999964237213;
        this.fHslider2 = 65.41000366210938;
        this.fHslider17 = 0.0005000000237487257;
        this.fHslider19 = 1.0;
        this.fHslider16 = 0.05000000074505806;
    }
    instanceClear(): void {
        for (let lDelay0: i32 = 0; lDelay0 < <i32>(2); lDelay0 = lDelay0 + 1) {
            unchecked(this.fVec93[lDelay0] = 0.0);
        }
        for (let lDelay1: i32 = 0; lDelay1 < <i32>(4096); lDelay1 = lDelay1 + 1) {
            unchecked(this.fVec3472[lDelay1] = 0.0);
        }
        for (let lDelay2: i32 = 0; lDelay2 < <i32>(4096); lDelay2 = lDelay2 + 1) {
            unchecked(this.fVec3515[lDelay2] = 0.0);
        }
        for (let lDelay3: i32 = 0; lDelay3 < <i32>(2); lDelay3 = lDelay3 + 1) {
            unchecked(this.fVec3654[lDelay3] = 0.0);
        }
        this.fRec0 = 0.0;
        this.fRec1 = 0.0;
        for (let lRec4: i32 = 0; lRec4 < <i32>(4096); lRec4 = lRec4 + 1) {
            unchecked(this.fRec2[lRec4] = 0.0);
        }
        this.fIOTA = <i32>(0);
        this.fRec3 = 0.0;
        this.iRec4 = <i32>(0);
        this.fRec5 = 0.0;
        for (let lRec5: i32 = 0; lRec5 < <i32>(3); lRec5 = lRec5 + 1) {
            unchecked(this.fRec6[lRec5] = 0.0);
        }
        this.fRec7 = 0.0;
        this.fRec8 = 0.0;
    }
    instanceConstants(sample_rate: i32): void {
        this.fSampleRate = sample_rate;
        this.fConst0 = min<f32>(192000.0, max<f32>(1.0, <f32>(this.fSampleRate)));
        this.fConst1 = (this.fConst0 * 0.44999998807907104);
        this.fConst2 = (6.2831854820251465 / this.fConst0);
        this.fConst3 = (this.fConst0 * 0.0010000000474974513);
        this.fConst4 = (3.1415927410125732 / this.fConst0);
        this.fConst5 = Mathf.exp((-1.0 * (500.0 / this.fConst0)));
        this.fConst6 = (1.0 - this.fConst5);
        this.fConst7 = Mathf.exp((-1.0 * (200.0 / this.fConst0)));
        this.fConst8 = (1.0 - this.fConst7);
        this.fConst9 = (1.0 / this.fConst0);
    }
    instanceInit(sample_rate: i32): void {
        this.instanceConstants(sample_rate);
        this.instanceResetUserInterface();
        this.instanceClear();
    }
    init(sample_rate: i32): void {
        SlapbassDsp.classInit(sample_rate);
        this.instanceInit(sample_rate);
    }
    control(): void {
        this.fSlow0 = <f32>(this.fHslider4);
        this.fSlow1 = <f32>(this.fHslider12);
        this.fSlow2 = <f32>(this.fHslider7);
        this.fSlow3 = <f32>(this.fHslider14);
        this.fSlow4 = <f32>(this.fHslider18);
        this.fSlow5 = (1.0 / <f32>(this.fHslider15));
        this.fSlow6 = (1.0 / <f32>(this.fHslider3));
        this.fSlow7 = <f32>(this.fHslider10);
        this.fSlow8 = (0.05000000074505806 * max<f32>((<f32>(this.fHslider9) - this.fSlow7), 0.009999999776482582));
        this.fSlow9 = <f32>(this.fButton0);
        this.fSlow10 = (this.fSlow7 * this.fSlow9);
        this.fSlow11 = (<f32>(this.fHslider11) * (1.0 - this.fSlow9));
        this.fSlow12 = (this.fConst3 * <f32>(this.fHslider1));
        this.fSlow13 = <f32>(this.fHslider5);
        this.fSlow14 = (0.5 * this.fSlow13);
        this.fSlow15 = (this.fConst0 * <f32>(this.fHslider6));
        this.fSlow16 = <f32>(this.fHslider8);
        this.fSlow17 = (1.0 / this.fSlow16);
        this.fSlow18 = (this.fConst0 * <f32>(this.fHslider13));
        this.fSlow19 = (10.0 / this.fSlow13);
        this.fSlow20 = (this.fConst6 * <f32>(this.fHslider2));
        this.fSlow21 = <f32>(this.fHslider17);
        this.fSlow22 = (0.5 * this.fSlow21);
        this.iSlow0 = (Mathf.abs(this.fSlow22) < 0.00000011920928955078125);
        this.fSlow23 = (this.iSlow0 ? 0.0 : Mathf.exp((-1.0 * (this.fConst9 / (this.iSlow0 ? 1.0 : this.fSlow22)))));
        this.fSlow24 = ((1.0 - this.fSlow23) * ((1.0 / max<f32>(0.00000011920928955078125, <f32>(this.fHslider19))) + -1.0));
        this.fSlow25 = <f32>(this.fHslider16);
        this.iSlow1 = (Mathf.abs(this.fSlow25) < 0.00000011920928955078125);
        this.fSlow26 = (this.iSlow1 ? 0.0 : Mathf.exp((-1.0 * (this.fConst9 / (this.iSlow1 ? 1.0 : this.fSlow25)))));
        this.iSlow2 = (Mathf.abs(this.fSlow21) < 0.00000011920928955078125);
        this.fSlow27 = (this.iSlow2 ? 0.0 : Mathf.exp((-1.0 * (this.fConst9 / (this.iSlow2 ? 1.0 : this.fSlow21)))));
    }
    frame(inputs: StaticArray<f32>, outputs: StaticArray<f32>): void {
        let fRecCur1: f32 = (this.fSlow20 + (this.fConst5 * this.fRec1));
        let fTemp0: f32 = min<f32>(max<f32>(Mathf.pow((this.fSlow6 * fRecCur1), this.fSlow0), 0.05000000074505806), 20.0);
        let fTemp1: f32 = Mathf.pow(min<f32>(Mathf.pow(10.0, (-1.0 * (this.fSlow8 * (fTemp0 / fRecCur1)))), 0.9999899864196777), 2.0);
        let fTemp2: f32 = (fTemp1 * Mathf.cos((this.fConst2 * min<f32>((1000.0 * fTemp0), this.fConst1))));
        let fTemp3: f32 = (1.0 - fTemp1);
        let fTemp4: f32 = min<f32>(max<f32>(((1.0 - (fTemp2 + Mathf.sqrt(max<f32>(0.0, (Mathf.pow((1.0 - fTemp2), 2.0) - Mathf.pow(fTemp3, 2.0)))))) / fTemp3), 0.0), 0.9990000128746033);
        let fTemp5: f32 = (1.0 - fTemp4);
        let fTemp6: f32 = min<f32>(max<f32>((((this.fConst0 / fRecCur1) + (-1.0 - (fTemp4 / fTemp5))) - this.fSlow1), 2.0), 4090.0);
        let fTemp7: f32 = (fTemp6 - 1.4999949932098389);
        let fTemp8: f32 = Mathf.floor(fTemp7);
        let fTemp9: f32 = (fTemp6 - (3.0 + fTemp8));
        let fTemp10: f32 = (fTemp6 + (-2.0 - fTemp8));
        let fTemp11: f32 = (fTemp6 + (-1.0 - fTemp8));
        let fRecCur3: f32 = ((this.fConst7 * this.fRec3) + (this.fConst8 * Mathf.pow(10.0, (-0.05000000074505806 * ((this.fSlow11 + (this.fSlow10 * fTemp0)) / fRecCur1)))));
        let fTemp12: f32 = (unchecked(this.fRec2[((this.fIOTA - <i32>(1)) & <i32>(4095))]) * fRecCur3);
        let iTemp0: i32 = <i32>(fTemp7);
        let iTemp3: i32 = (this.fIOTA & <i32>(4095));
        unchecked(this.fVec3472[iTemp3] = fTemp12);
        let fTemp13: f32 = (fTemp6 - fTemp8);
        let fTemp14: f32 = (fTemp13 * fTemp11);
        let fTemp15: f32 = (fTemp14 * fTemp10);
        unchecked(this.fVec93[<i32>(0)] = this.fSlow9);
        let iRecCur4: i32 = (((this.fSlow9 > unchecked(this.fVec93[<i32>(1)])) > <i32>(0)) ? <i32>(0) : min<i32>(<i32>(1073741824), (this.iRec4 + <i32>(1))));
        let fTemp16: f32 = <f32>(iRecCur4);
        let fTemp17: f32 = max<f32>(1.0, (this.fSlow12 / fTemp0));
        let fTemp18: f32 = (this.fSlow14 * (<f32>((fTemp16 < fTemp17)) * (1.0 - Mathf.cos((6.2831854820251465 * (fTemp16 / fTemp17))))));
        let fTemp19: f32 = min<f32>(max<f32>((this.fSlow15 / fRecCur1), 2.0), 4090.0);
        let fTemp20: f32 = (fTemp19 - 1.4999949932098389);
        let fTemp21: f32 = Mathf.floor(fTemp20);
        let fTemp22: f32 = (fTemp19 - fTemp21);
        let fTemp23: f32 = (fTemp19 + (-1.0 - fTemp21));
        let fTemp24: f32 = (fTemp22 * fTemp23);
        let fTemp25: f32 = (fTemp19 + (-2.0 - fTemp21));
        let fTemp26: f32 = (fTemp24 * fTemp25);
        let fTemp27: f32 = (fTemp19 - (3.0 + fTemp21));
        let iTemp1: i32 = <i32>(fTemp20);
        unchecked(this.fVec3515[iTemp3] = fTemp18);
        let fTemp28: f32 = (((fTemp6 - (4.0 + fTemp8)) * ((fTemp9 * ((fTemp10 * ((0.0416666679084301 * (fTemp11 * unchecked(this.fVec3472[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), iTemp0))) & <i32>(4095))]))) - (0.1666666716337204 * (fTemp13 * unchecked(this.fVec3472[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp0 + <i32>(1))))) & <i32>(4095))]))))) + (0.25 * (fTemp14 * unchecked(this.fVec3472[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp0 + <i32>(2))))) & <i32>(4095))]))))) - (0.1666666716337204 * (fTemp15 * unchecked(this.fVec3472[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp0 + <i32>(3))))) & <i32>(4095))]))))) + (fTemp18 + (0.0416666679084301 * (((fTemp15 * fTemp9) * unchecked(this.fVec3472[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp0 + <i32>(4))))) & <i32>(4095))])) - ((fTemp26 * fTemp27) * unchecked(this.fVec3515[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp1 + <i32>(4))))) & <i32>(4095))]))))));
        let fTemp29: f32 = ((fTemp19 - (4.0 + fTemp21)) * ((fTemp27 * ((fTemp25 * ((0.0416666679084301 * (fTemp23 * unchecked(this.fVec3515[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), iTemp1))) & <i32>(4095))]))) - (0.1666666716337204 * (fTemp22 * unchecked(this.fVec3515[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp1 + <i32>(1))))) & <i32>(4095))]))))) + (0.25 * (fTemp24 * unchecked(this.fVec3515[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp1 + <i32>(2))))) & <i32>(4095))]))))) - (0.1666666716337204 * (fTemp26 * unchecked(this.fVec3515[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp1 + <i32>(3))))) & <i32>(4095))])))));
        let fRecCur0: f32 = ((this.fRec0 * fTemp4) + (fTemp5 * (fTemp28 - (fTemp29 + (this.fSlow2 * (fTemp28 - (fTemp29 + (this.fSlow16 * Mathf.tanh((this.fSlow17 * (fTemp28 - fTemp29)))))))))));
        unchecked(this.fRec2[iTemp3] = fRecCur0);
        let fTemp30: f32 = min<f32>(max<f32>((this.fSlow18 / fRecCur1), 2.0), 4090.0);
        let fTemp31: f32 = (fTemp30 - 1.4999949932098389);
        let fTemp32: f32 = Mathf.floor(fTemp31);
        let fTemp33: f32 = (fTemp30 - (3.0 + fTemp32));
        let fTemp34: f32 = (fTemp30 + (-2.0 - fTemp32));
        let iTemp2: i32 = <i32>(fTemp31);
        let fTemp35: f32 = (fTemp30 + (-1.0 - fTemp32));
        let fTemp36: f32 = (fTemp30 - fTemp32);
        let fTemp37: f32 = (((fTemp30 - (4.0 + fTemp32)) * ((fTemp33 * ((fTemp34 * ((0.0416666679084301 * (unchecked(this.fRec2[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), iTemp2)) + <i32>(0))) & <i32>(4095))]) * fTemp35)) - (0.1666666716337204 * (fTemp36 * unchecked(this.fRec2[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp2 + <i32>(1)))) + <i32>(0))) & <i32>(4095))]))))) + (0.25 * ((fTemp35 * fTemp36) * unchecked(this.fRec2[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp2 + <i32>(2)))) + <i32>(0))) & <i32>(4095))]))))) - (0.1666666716337204 * (((fTemp34 * fTemp35) * fTemp36) * unchecked(this.fRec2[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp2 + <i32>(3)))) + <i32>(0))) & <i32>(4095))]))))) + (0.0416666679084301 * ((((fTemp33 * fTemp34) * fTemp35) * fTemp36) * unchecked(this.fRec2[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp2 + <i32>(4)))) + <i32>(0))) & <i32>(4095))]))));
        unchecked(this.fVec3654[<i32>(0)] = (unchecked(this.fRec2[iTemp3]) - fTemp37));
        let fRecCur5: f32 = (((0.9950000047683716 * this.fRec5) + unchecked(this.fRec2[iTemp3])) - (fTemp37 + unchecked(this.fVec3654[<i32>(1)])));
        let fTemp38: f32 = Mathf.tan((this.fConst4 * min<f32>((this.fSlow3 * fTemp0), this.fConst1)));
        let fTemp39: f32 = (1.0 / fTemp38);
        let fTemp40: f32 = unchecked(this.fRec6[<i32>(1)]);
        let fTemp41: f32 = (((this.fSlow5 + fTemp39) / fTemp38) + 1.0);
        unchecked(this.fRec6[<i32>(0)] = (fRecCur5 - (((unchecked(this.fRec6[<i32>(2)]) * (((fTemp39 - this.fSlow5) / fTemp38) + 1.0)) + (2.0 * (fTemp40 * (1.0 - (1.0 / Mathf.pow(fTemp38, 2.0)))))) / fTemp41)));
        let fTemp42: f32 = (this.fSlow19 * (((unchecked(this.fRec6[<i32>(0)]) + (2.0 * unchecked(this.fRec6[<i32>(1)]))) + unchecked(this.fRec6[<i32>(2)])) / fTemp41));
        let fTemp43: f32 = Mathf.abs(fTemp42);
        let fTemp44: f32 = ((fTemp43 > this.fRec8) ? this.fSlow27 : this.fSlow26);
        let fRecCur8: f32 = ((fTemp43 * (1.0 - fTemp44)) + (this.fRec8 * fTemp44));
        let fRecCur7: f32 = ((this.fSlow23 * this.fRec7) + (this.fSlow24 * max<f32>(((20.0 * Mathf.log10(max<f32>(0.000000000000000000000000000000000000011754943508222875, fRecCur8))) - this.fSlow4), 0.0)));
        outputs[<i32>(0)] = <f32>((fTemp42 * Mathf.pow(10.0, (0.05000000074505806 * fRecCur7))));
        this.fRec1 = fRecCur1;
        this.fRec3 = fRecCur3;
        unchecked(this.fVec93[<i32>(1)] = unchecked(this.fVec93[<i32>(0)]));
        this.iRec4 = iRecCur4;
        this.fRec0 = fRecCur0;
        unchecked(this.fVec3654[<i32>(1)] = unchecked(this.fVec3654[<i32>(0)]));
        this.fRec5 = fRecCur5;
        unchecked(this.fRec6[<i32>(2)] = unchecked(this.fRec6[<i32>(1)]));
        unchecked(this.fRec6[<i32>(1)] = unchecked(this.fRec6[<i32>(0)]));
        this.fRec8 = fRecCur8;
        this.fRec7 = fRecCur7;
        this.fIOTA = (this.fIOTA + <i32>(1));
    }
    compute(count: i32, inputs: Array<StaticArray<f32>>, outputs: Array<StaticArray<f32>>): void {
    }
}

export class Slapbass extends MidiVoice {
    readonly dsp: SlapbassDsp = new SlapbassDsp();
    private fin: StaticArray<f32> = new StaticArray<f32>(0);
    private fout: StaticArray<f32> = new StaticArray<f32>(1);
    private silentSamples: i32 = 0;
    private releaseSamples: i32 = 0;
    typedChannel!: SlapbassChannel;

    constructor(channel: MidiChannel) {
        super(channel);
        this.typedChannel = changetype<SlapbassChannel>(changetype<usize>(channel));
        this.dsp.init(<i32>SAMPLERATE);
    }

    // Copy channel-level params into the DSP UI zones and refresh
    // control-rate state. Invoked from the channel when params change.
    applyParams(): void {
        this.dsp.fHslider17 = this.typedChannel.compattack;
        this.dsp.fHslider19 = this.typedChannel.compratio;
        this.dsp.fHslider16 = this.typedChannel.comprelease;
        this.dsp.fHslider18 = this.typedChannel.compthresh;
        this.dsp.fHslider10 = this.typedChannel.decay;
        this.dsp.fHslider9 = this.typedChannel.decayhi;
        this.dsp.fHslider5 = this.typedChannel.force;
        this.dsp.fHslider7 = this.typedChannel.fret;
        this.dsp.fHslider8 = this.typedChannel.fretgap;
        this.dsp.fHslider3 = this.typedChannel.keyref;
        this.dsp.fHslider4 = this.typedChannel.keytrack;
        this.dsp.fHslider11 = this.typedChannel.mute;
        this.dsp.fHslider13 = this.typedChannel.pickup;
        this.dsp.fHslider14 = this.typedChannel.pickuphz;
        this.dsp.fHslider15 = this.typedChannel.pickupq;
        this.dsp.fHslider6 = this.typedChannel.pluckpos;
        this.dsp.fHslider1 = this.typedChannel.thumb;
        this.dsp.fHslider12 = this.typedChannel.tuning;
        this.dsp.control();
    }

    noteon(note: u8, velocity: u8): void {
        super.noteon(note, velocity);
        this.dsp.fHslider2 = notefreq(note);
        this.dsp.fHslider17 = this.typedChannel.compattack;
        this.dsp.fHslider19 = this.typedChannel.compratio;
        this.dsp.fHslider16 = this.typedChannel.comprelease;
        this.dsp.fHslider18 = this.typedChannel.compthresh;
        this.dsp.fHslider10 = this.typedChannel.decay;
        this.dsp.fHslider9 = this.typedChannel.decayhi;
        this.dsp.fHslider5 = this.typedChannel.force;
        this.dsp.fHslider7 = this.typedChannel.fret;
        this.dsp.fHslider8 = this.typedChannel.fretgap;
        this.dsp.fHslider3 = this.typedChannel.keyref;
        this.dsp.fHslider4 = this.typedChannel.keytrack;
        this.dsp.fHslider11 = this.typedChannel.mute;
        this.dsp.fHslider13 = this.typedChannel.pickup;
        this.dsp.fHslider14 = this.typedChannel.pickuphz;
        this.dsp.fHslider15 = this.typedChannel.pickupq;
        this.dsp.fHslider6 = this.typedChannel.pluckpos;
        this.dsp.fHslider1 = this.typedChannel.thumb;
        this.dsp.fHslider12 = this.typedChannel.tuning;
        this.dsp.fButton0 = 0.0;
        this.dsp.control();
        this.dsp.frame(this.fin, this.fout);
        this.dsp.fButton0 = 1.0;
        this.dsp.control();
        this.silentSamples = 0;
        this.releaseSamples = 0;
    }

    noteoff(): void {
        this.dsp.fButton0 = 0.0;
        this.dsp.control();
        this.silentSamples = 0;
        this.releaseSamples = 0;
    }

    isDone(): boolean {
        return this.dsp.fButton0 == 0.0 && (this.silentSamples > 4410 || this.releaseSamples > 132300);
    }

    nextframe(): void {
        this.dsp.frame(this.fin, this.fout);
        const output: f32 = this.fout[0];
        if (Mathf.abs(output) < 0.001) {
            this.silentSamples++;
        } else {
            this.silentSamples = 0;
        }
        if (this.dsp.fButton0 == 0.0) this.releaseSamples++;
        this.channel.signal.addMonoSignal(output, 0.5, 0.5);
    }
}

export class SlapbassChannel extends MidiChannel {
    private _paramsDirty: bool = true;

    private _compattack: f32 = <f32>(0.0005);
    /** compattack [init: 0.0005, min: 0.0001, max: 0.05, step: 0.0001] · CC 0 */
    get compattack(): f32 { return this._compattack; }
    set compattack(value: f32) { this._compattack = value; this._paramsDirty = true; }
    private _compratio: f32 = <f32>(1);
    /** compratio [init: 1, min: 1, max: 30, step: 0.01] · CC 1 */
    get compratio(): f32 { return this._compratio; }
    set compratio(value: f32) { this._compratio = value; this._paramsDirty = true; }
    private _comprelease: f32 = <f32>(0.05);
    /** comprelease [init: 0.05, min: 0.005, max: 1, step: 0.001] · CC 2 */
    get comprelease(): f32 { return this._comprelease; }
    set comprelease(value: f32) { this._comprelease = value; this._paramsDirty = true; }
    private _compthresh: f32 = <f32>(0);
    /** compthresh [init: 0, min: -30, max: 20, step: 0.01] · CC 3 */
    get compthresh(): f32 { return this._compthresh; }
    set compthresh(value: f32) { this._compthresh = value; this._paramsDirty = true; }
    private _decay: f32 = <f32>(14);
    /** decay [init: 14, min: 1, max: 100, step: 0.01] · CC 4 */
    get decay(): f32 { return this._decay; }
    set decay(value: f32) { this._decay = value; this._paramsDirty = true; }
    private _decayhi: f32 = <f32>(50);
    /** decayhi [init: 50, min: 1, max: 400, step: 0.01] · CC 5 */
    get decayhi(): f32 { return this._decayhi; }
    set decayhi(value: f32) { this._decayhi = value; this._paramsDirty = true; }
    private _force: f32 = <f32>(0.8);
    /** force [init: 0.8, min: 0.01, max: 2, step: 0.001] · CC 6 */
    get force(): f32 { return this._force; }
    set force(value: f32) { this._force = value; this._paramsDirty = true; }
    private _fret: f32 = <f32>(0.5);
    /** fret [init: 0.5, min: 0, max: 1, step: 0.001] · CC 8 */
    get fret(): f32 { return this._fret; }
    set fret(value: f32) { this._fret = value; this._paramsDirty = true; }
    private _fretgap: f32 = <f32>(0.5);
    /** fretgap [init: 0.5, min: 0.05, max: 4, step: 0.001] · CC 9 */
    get fretgap(): f32 { return this._fretgap; }
    set fretgap(value: f32) { this._fretgap = value; this._paramsDirty = true; }
    private _keyref: f32 = <f32>(65.41);
    /** keyref [init: 65.41, min: 20, max: 2000, step: 0.01] · CC 11 */
    get keyref(): f32 { return this._keyref; }
    set keyref(value: f32) { this._keyref = value; this._paramsDirty = true; }
    private _keytrack: f32 = <f32>(0);
    /** keytrack [init: 0, min: 0, max: 1, step: 0.001] · CC 12 */
    get keytrack(): f32 { return this._keytrack; }
    set keytrack(value: f32) { this._keytrack = value; this._paramsDirty = true; }
    private _mute: f32 = <f32>(300);
    /** mute [init: 300, min: 10, max: 2000, step: 1] · CC 13 */
    get mute(): f32 { return this._mute; }
    set mute(value: f32) { this._mute = value; this._paramsDirty = true; }
    private _pickup: f32 = <f32>(0.16);
    /** pickup [init: 0.16, min: 0.02, max: 0.5, step: 0.001] · CC 14 */
    get pickup(): f32 { return this._pickup; }
    set pickup(value: f32) { this._pickup = value; this._paramsDirty = true; }
    private _pickuphz: f32 = <f32>(2500);
    /** pickuphz [init: 2500, min: 300, max: 8000, step: 1] · CC 15 */
    get pickuphz(): f32 { return this._pickuphz; }
    set pickuphz(value: f32) { this._pickuphz = value; this._paramsDirty = true; }
    private _pickupq: f32 = <f32>(1.2);
    /** pickupq [init: 1.2, min: 0.5, max: 8, step: 0.01] · CC 16 */
    get pickupq(): f32 { return this._pickupq; }
    set pickupq(value: f32) { this._pickupq = value; this._paramsDirty = true; }
    private _pluckpos: f32 = <f32>(0.25);
    /** pluckpos [init: 0.25, min: 0.02, max: 0.5, step: 0.001] · CC 17 */
    get pluckpos(): f32 { return this._pluckpos; }
    set pluckpos(value: f32) { this._pluckpos = value; this._paramsDirty = true; }
    private _thumb: f32 = <f32>(1);
    /** thumb [init: 1, min: 0.1, max: 5, step: 0.01] · CC 18 */
    get thumb(): f32 { return this._thumb; }
    set thumb(value: f32) { this._thumb = value; this._paramsDirty = true; }
    private _tuning: f32 = <f32>(0);
    /** tuning [init: 0, min: -5, max: 5, step: 0.001] · CC 19 */
    get tuning(): f32 { return this._tuning; }
    set tuning(value: f32) { this._tuning = value; this._paramsDirty = true; }

    private applyParams(): void {
        for (let n = 0; n < this.voices.length; n++) {
            (this.voices[n] as Slapbass).applyParams();
        }
    }

    preprocess(): void {
        if (this._paramsDirty) {
            this._paramsDirty = false;
            this.applyParams();
        }
    }

    controlchange(controller: u8, value: u8): void {
        super.controlchange(controller, value);
        switch (controller) {
            case 0:
                this.compattack = 0.0001 + <f32>value / 127.0 * 0.0499;
                break;
            case 1:
                this.compratio = 1 + <f32>value / 127.0 * 29;
                break;
            case 2:
                this.comprelease = 0.005 + <f32>value / 127.0 * 0.995;
                break;
            case 3:
                this.compthresh = -30 + <f32>value / 127.0 * 50;
                break;
            case 4:
                this.decay = 1 + <f32>value / 127.0 * 99;
                break;
            case 5:
                this.decayhi = 1 + <f32>value / 127.0 * 399;
                break;
            case 6:
                this.force = 0.01 + <f32>value / 127.0 * 1.99;
                break;
            case 8:
                this.fret = <f32>value / 127.0;
                break;
            case 9:
                this.fretgap = 0.05 + <f32>value / 127.0 * 3.95;
                break;
            case 11:
                this.keyref = 20 + <f32>value / 127.0 * 1980;
                break;
            case 12:
                this.keytrack = <f32>value / 127.0;
                break;
            case 13:
                this.mute = 10 + <f32>value / 127.0 * 1990;
                break;
            case 14:
                this.pickup = 0.02 + <f32>value / 127.0 * 0.48;
                break;
            case 15:
                this.pickuphz = 300 + <f32>value / 127.0 * 7700;
                break;
            case 16:
                this.pickupq = 0.5 + <f32>value / 127.0 * 7.5;
                break;
            case 17:
                this.pluckpos = 0.02 + <f32>value / 127.0 * 0.48;
                break;
            case 18:
                this.thumb = 0.1 + <f32>value / 127.0 * 4.9;
                break;
            case 19:
                this.tuning = -5 + <f32>value / 127.0 * 10;
                break;
        }
    }
}

export function initializeMidiSynth(): void {
    midichannels[0] = new SlapbassChannel(10, (channel: MidiChannel) => new Slapbass(channel));
    midichannels[0].controlchange(7, 100);
    midichannels[0].controlchange(10, 64);
    midichannels[0].controlchange(91, 10);

    // compattack (CC 0, range: 0.0001–0.05, default: 0.0005)
    midichannels[0].controlchange(0, 1);
    // compratio (CC 1, range: 1–30, default: 1)
    midichannels[0].controlchange(1, 0);
    // comprelease (CC 2, range: 0.005–1, default: 0.05)
    midichannels[0].controlchange(2, 6);
    // compthresh (CC 3, range: -30–20, default: 0)
    midichannels[0].controlchange(3, 76);
    // decay (CC 4, range: 1–100, default: 14)
    midichannels[0].controlchange(4, 17);
    // decayhi (CC 5, range: 1–400, default: 50)
    midichannels[0].controlchange(5, 16);
    // force (CC 6, range: 0.01–2, default: 0.8)
    midichannels[0].controlchange(6, 50);
    // fret (CC 8, range: 0–1, default: 0.5)
    midichannels[0].controlchange(8, 64);
    // fretgap (CC 9, range: 0.05–4, default: 0.5)
    midichannels[0].controlchange(9, 14);
    // keyref (CC 11, range: 20–2000, default: 65.41)
    midichannels[0].controlchange(11, 3);
    // keytrack (CC 12, range: 0–1, default: 0)
    midichannels[0].controlchange(12, 0);
    // mute (CC 13, range: 10–2000, default: 300)
    midichannels[0].controlchange(13, 19);
    // pickup (CC 14, range: 0.02–0.5, default: 0.16)
    midichannels[0].controlchange(14, 37);
    // pickuphz (CC 15, range: 300–8000, default: 2500)
    midichannels[0].controlchange(15, 36);
    // pickupq (CC 16, range: 0.5–8, default: 1.2)
    midichannels[0].controlchange(16, 12);
    // pluckpos (CC 17, range: 0.02–0.5, default: 0.25)
    midichannels[0].controlchange(17, 61);
    // thumb (CC 18, range: 0.1–5, default: 1)
    midichannels[0].controlchange(18, 23);
    // tuning (CC 19, range: -5–5, default: 0)
    midichannels[0].controlchange(19, 64);
}

export function postprocess(): void {
}
