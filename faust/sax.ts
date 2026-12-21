// Faust-generated Sax
// Auto-transpiled from Faust DSP by faust2as.js (AS backend, native control/frame)
// Source: sax.dsp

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

export class SaxDsp {
    // ---- named setters (tools/faust-setters.mjs)
    set_attack(v: f32): void { this.fHslider2 = v; }
    set_bell(v: f32): void { this.fHslider12 = v; }
    set_bellhz(v: f32): void { this.fHslider8 = v; }
    set_blowpos(v: f32): void { this.fHslider13 = v; }
    set_breath(v: f32): void { this.fHslider0 = v; }
    set_formantdb(v: f32): void { this.fHslider20 = v; }
    set_formanthz(v: f32): void { this.fHslider19 = v; }
    set_formantq(v: f32): void { this.fHslider21 = v; }
    set_freq(v: f32): void { this.fHslider9 = v; }
    set_gate(v: f32): void { this.fButton1 = v; }
    set_keyref(v: f32): void { this.fHslider10 = v; }
    set_keytrack(v: f32): void { this.fHslider11 = v; }
    set_kicknoise(v: f32): void { this.fHslider7 = v; }
    set_kicktime(v: f32): void { this.fHslider6 = v; }
    set_noise(v: f32): void { this.fHslider5 = v; }
    set_radhz(v: f32): void { this.fHslider17 = v; }
    set_radiation(v: f32): void { this.fHslider16 = v; }
    set_release(v: f32): void { this.fHslider3 = v; }
    set_stiffness(v: f32): void { this.fHslider15 = v; }
    set_tone(v: f32): void { this.fHslider18 = v; }
    set_tongue(v: f32): void { this.fHslider4 = v; }
    set_tuning(v: f32): void { this.fHslider14 = v; }
    // ---- end of named setters
    fSampleRate: i32;
    fVec11: StaticArray<f32> = new StaticArray<f32>(2);
    fVec3414: StaticArray<f32> = new StaticArray<f32>(4096);
    fHslider0: f32;
    fSlow0: f32;
    fHslider5: f32;
    fSlow1: f32;
    fHslider7: f32;
    fSlow2: f32;
    fHslider8: f32;
    fSlow3: f32;
    fHslider11: f32;
    fSlow4: f32;
    fHslider14: f32;
    fSlow5: f32;
    fHslider12: f32;
    fSlow6: f32;
    fHslider16: f32;
    fSlow7: f32;
    fHslider17: f32;
    fSlow8: f32;
    fHslider18: f32;
    fSlow9: f32;
    fHslider19: f32;
    fSlow10: f32;
    fButton1: f32;
    fSlow11: f32;
    iSlow0: i32;
    fHslider13: f32;
    fSlow12: f32;
    fSlow13: f32;
    fHslider20: f32;
    fSlow14: f32;
    iSlow1: i32;
    fConst0: f32;
    fHslider2: f32;
    fSlow15: f32;
    fHslider3: f32;
    fSlow16: f32;
    fHslider6: f32;
    fSlow17: f32;
    fHslider10: f32;
    fSlow18: f32;
    fConst1: f32;
    fConst2: f32;
    fConst3: f32;
    fHslider15: f32;
    fSlow19: f32;
    fConst4: f32;
    fHslider21: f32;
    fSlow20: f32;
    fSlow21: f32;
    fConst7: f32;
    fConst8: f32;
    fSlow22: f32;
    fConst9: f32;
    fConst10: f32;
    fHslider4: f32;
    fSlow23: f32;
    fConst11: f32;
    fConst12: f32;
    fConst13: f32;
    fHslider9: f32;
    fSlow24: f32;
    fRec0: StaticArray<f32> = new StaticArray<f32>(4096);
    fRec0_1: StaticArray<f32> = new StaticArray<f32>(2);
    fIOTA: i32;
    fRec1: f32;
    iRec2: i32;
    fRec3: f32;
    iRec4: i32;
    iRec5: i32;
    fRec6: StaticArray<f32> = new StaticArray<f32>(3);
    fRec7: f32;
    fRec8: f32;
    fRec9: f32;
    fRec10: f32;
    fRec11: StaticArray<f32> = new StaticArray<f32>(3);
    fRec12: StaticArray<f32> = new StaticArray<f32>(3);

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
        // ui openbox sax
        // ui slider attack
        // ui slider bell
        // ui slider bellhz
        // ui slider blowpos
        // ui slider breath
        // ui slider formantdb
        // ui slider formanthz
        // ui slider formantq
        // ui slider freq
        // ui button gate
        // ui slider keyref
        // ui slider keytrack
        // ui slider kicknoise
        // ui slider kicktime
        // ui slider noise
        // ui slider radhz
        // ui slider radiation
        // ui slider release
        // ui slider stiffness
        // ui slider tone
        // ui slider tongue
        // ui slider tuning
        // ui closebox
    }
    static classInit(sample_rate: i32): void {
    }
    instanceResetUserInterface(): void {
        this.fHslider0 = 0.800000011920929;
        this.fHslider5 = 0.0020000000949949026;
        this.fHslider7 = 0.30000001192092896;
        this.fHslider8 = 1500.0;
        this.fHslider11 = 0.0;
        this.fHslider14 = 1.0;
        this.fHslider12 = 0.949999988079071;
        this.fHslider16 = 0.5;
        this.fHslider17 = 1500.0;
        this.fHslider18 = 8000.0;
        this.fHslider19 = 1600.0;
        this.fButton1 = 0.0;
        this.fHslider13 = 0.20000000298023224;
        this.fHslider20 = 0.0;
        this.fHslider2 = 0.019999999552965164;
        this.fHslider3 = 0.05000000074505806;
        this.fHslider6 = 0.009999999776482582;
        this.fHslider10 = 261.6300048828125;
        this.fHslider15 = 0.5;
        this.fHslider21 = 1.0;
        this.fHslider4 = 0.0;
        this.fHslider9 = 261.6300048828125;
    }
    instanceClear(): void {
        for (let lDelay0: i32 = 0; lDelay0 < <i32>(2); lDelay0 = lDelay0 + 1) {
            unchecked(this.fVec11[lDelay0] = 0.0);
        }
        for (let lDelay1: i32 = 0; lDelay1 < <i32>(4096); lDelay1 = lDelay1 + 1) {
            unchecked(this.fVec3414[lDelay1] = 0.0);
        }
        for (let lRec2: i32 = 0; lRec2 < <i32>(4096); lRec2 = lRec2 + 1) {
            unchecked(this.fRec0[lRec2] = 0.0);
        }
        for (let lRec3: i32 = 0; lRec3 < <i32>(2); lRec3 = lRec3 + 1) {
            unchecked(this.fRec0_1[lRec3] = 0.0);
        }
        this.fIOTA = <i32>(0);
        this.fRec1 = 0.0;
        this.iRec2 = <i32>(0);
        this.fRec3 = 0.0;
        this.iRec4 = <i32>(0);
        this.iRec5 = <i32>(0);
        for (let lRec4: i32 = 0; lRec4 < <i32>(3); lRec4 = lRec4 + 1) {
            unchecked(this.fRec6[lRec4] = 0.0);
        }
        this.fRec7 = 0.0;
        this.fRec8 = 0.0;
        this.fRec9 = 0.0;
        this.fRec10 = 0.0;
        for (let lRec7: i32 = 0; lRec7 < <i32>(3); lRec7 = lRec7 + 1) {
            unchecked(this.fRec11[lRec7] = 0.0);
        }
        for (let lRec8: i32 = 0; lRec8 < <i32>(3); lRec8 = lRec8 + 1) {
            unchecked(this.fRec12[lRec8] = 0.0);
        }
    }
    instanceConstants(sample_rate: i32): void {
        this.fSampleRate = sample_rate;
        this.fConst0 = min<f32>(192000.0, max<f32>(1.0, <f32>(this.fSampleRate)));
        this.fConst1 = (this.fConst0 * 0.44999998807907104);
        this.fConst2 = (6.2831854820251465 / this.fConst0);
        this.fConst3 = (this.fConst0 * 0.15915493667125702);
        this.fConst4 = (3.1415927410125732 / this.fConst0);
        let fConst5: f32 = Mathf.tan((12566.37109375 / this.fConst0));
        let fConst6: f32 = (1.0 / fConst5);
        this.fConst7 = (((fConst6 - 1.4142135381698608) / fConst5) + 1.0);
        this.fConst8 = (((1.4142135381698608 + fConst6) / fConst5) + 1.0);
        this.fConst9 = Mathf.exp((-1.0 * (333.3333435058594 / this.fConst0)));
        this.fConst10 = (1.0 - this.fConst9);
        this.fConst11 = ((1.0 - (1.0 / Mathf.pow(fConst5, 2.0))) * 2.0);
        this.fConst12 = Mathf.exp((-1.0 * (500.0 / this.fConst0)));
        this.fConst13 = (1.0 - this.fConst12);
    }
    instanceInit(sample_rate: i32): void {
        this.instanceConstants(sample_rate);
        this.instanceResetUserInterface();
        this.instanceClear();
    }
    init(sample_rate: i32): void {
        SaxDsp.classInit(sample_rate);
        this.instanceInit(sample_rate);
    }
    control(): void {
        this.fSlow0 = <f32>(this.fHslider0);
        this.fSlow1 = <f32>(this.fHslider5);
        this.fSlow2 = <f32>(this.fHslider7);
        this.fSlow3 = <f32>(this.fHslider8);
        this.fSlow4 = <f32>(this.fHslider11);
        this.fSlow5 = <f32>(this.fHslider14);
        this.fSlow6 = <f32>(this.fHslider12);
        this.fSlow7 = <f32>(this.fHslider16);
        this.fSlow8 = <f32>(this.fHslider17);
        this.fSlow9 = <f32>(this.fHslider18);
        this.fSlow10 = <f32>(this.fHslider19);
        this.fSlow11 = <f32>(this.fButton1);
        this.iSlow0 = (this.fSlow11 == 0.0);
        this.fSlow12 = <f32>(this.fHslider13);
        this.fSlow13 = (1.0 - this.fSlow12);
        this.fSlow14 = <f32>(this.fHslider20);
        this.iSlow1 = (this.fSlow14 > 0.0);
        this.fSlow15 = (1.0 / max<f32>(1.0, (this.fConst0 * <f32>(this.fHslider2))));
        this.fSlow16 = (1.0 / max<f32>(1.0, (this.fConst0 * <f32>(this.fHslider3))));
        this.fSlow17 = (this.fConst0 * <f32>(this.fHslider6));
        this.fSlow18 = (1.0 / <f32>(this.fHslider10));
        this.fSlow19 = ((0.4000000059604645 * <f32>(this.fHslider15)) + 0.10000000149011612);
        this.fSlow20 = <f32>(this.fHslider21);
        this.fSlow21 = (this.fConst4 / this.fSlow20);
        this.fSlow22 = (this.fConst4 * (Mathf.pow(10.0, (0.05000000074505806 * Mathf.abs(this.fSlow14))) / this.fSlow20));
        this.fSlow23 = (this.fConst10 * <f32>(this.fHslider4));
        this.fSlow24 = (this.fConst13 * <f32>(this.fHslider9));
    }
    frame(inputs: StaticArray<f32>, outputs: StaticArray<f32>): void {
        unchecked(this.fVec11[<i32>(0)] = this.fSlow11);
        let fTemp0: f32 = unchecked(this.fVec11[<i32>(1)]);
        let fRecCur1: f32 = (this.fSlow11 + (this.fRec1 * <f32>((fTemp0 >= this.fSlow11))));
        let iRecCur2: i32 = (this.iSlow0 * (this.iRec2 + <i32>(1)));
        let fRecCur3: f32 = (this.fSlow23 + (this.fConst9 * this.fRec3));
        let iRecCur4: i32 = (((this.fSlow11 > fTemp0) > <i32>(0)) ? <i32>(0) : min<i32>(<i32>(1073741824), (this.iRec4 + <i32>(1))));
        let iRecCur5: i32 = ((<i32>(1103515245) * this.iRec5) + <i32>(12345));
        let fTemp1: f32 = unchecked(this.fRec6[<i32>(1)]);
        unchecked(this.fRec6[<i32>(0)] = ((0.0000000004656612873077393 * <f32>(iRecCur5)) - (((unchecked(this.fRec6[<i32>(2)]) * this.fConst7) + (this.fConst11 * fTemp1)) / this.fConst8)));
        let fRecCur8: f32 = (this.fSlow24 + (this.fConst12 * this.fRec8));
        let fTemp2: f32 = min<f32>(max<f32>(Mathf.pow((this.fSlow18 * fRecCur8), this.fSlow4), 0.05000000074505806), 20.0);
        let fTemp3: f32 = Mathf.exp((-1.0 * (this.fConst2 * min<f32>((this.fSlow3 * fTemp2), this.fConst1))));
        let fTemp4: f32 = (this.fConst2 * fRecCur8);
        let fTemp5: f32 = (((this.fConst0 / fRecCur8) - min<f32>(max<f32>((this.fConst3 * (Mathf.atan2((fTemp3 * Mathf.sin(fTemp4)), (1.0 - (fTemp3 * Mathf.cos(fTemp4)))) / fRecCur8)), 0.0), 200.0)) - this.fSlow5);
        let fTemp6: f32 = min<f32>(max<f32>((this.fSlow13 * fTemp5), 2.0), 4090.0);
        let fTemp7: f32 = (fTemp6 - 1.4999949932098389);
        let fTemp8: f32 = Mathf.floor(fTemp7);
        let fTemp9: f32 = (fTemp6 - (3.0 + fTemp8));
        let fTemp10: f32 = (fTemp6 + (-2.0 - fTemp8));
        let fTemp11: f32 = unchecked(this.fRec0[((this.fIOTA - <i32>(1)) & <i32>(4095))]);
        let iTemp0: i32 = <i32>(fTemp7);
        let fTemp12: f32 = (fTemp6 + (-1.0 - fTemp8));
        let fTemp13: f32 = (fTemp6 - fTemp8);
        let fTemp14: f32 = (((fTemp6 - (4.0 + fTemp8)) * ((fTemp9 * ((fTemp10 * ((0.0416666679084301 * (unchecked(this.fRec0[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), iTemp0)) + <i32>(1))) & <i32>(4095))]) * fTemp12)) - (0.1666666716337204 * (fTemp13 * unchecked(this.fRec0[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp0 + <i32>(1)))) + <i32>(1))) & <i32>(4095))]))))) + (0.25 * ((fTemp12 * fTemp13) * unchecked(this.fRec0[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp0 + <i32>(2)))) + <i32>(1))) & <i32>(4095))]))))) - (0.1666666716337204 * (((fTemp10 * fTemp12) * fTemp13) * unchecked(this.fRec0[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp0 + <i32>(3)))) + <i32>(1))) & <i32>(4095))]))))) + (0.0416666679084301 * ((((fTemp9 * fTemp10) * fTemp12) * fTemp13) * unchecked(this.fRec0[((this.fIOTA - (min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp0 + <i32>(4)))) + <i32>(1))) & <i32>(4095))]))));
        let fRecCur7: f32 = ((this.fRec7 * fTemp3) + (fTemp14 * (1.0 - fTemp3)));
        let fTemp15: f32 = (this.fSlow6 * fRecCur7);
        let fTemp16: f32 = ((this.fSlow0 * ((max<f32>((min<f32>((this.fSlow15 * fRecCur1), 1.0) - (this.fSlow16 * <f32>(iRecCur2))), 0.0) * (1.0 - fRecCur3)) * ((((this.fSlow1 + (this.fSlow2 * <f32>((<f32>(iRecCur4) < this.fSlow17)))) * ((unchecked(this.fRec6[<i32>(0)]) + (2.0 * unchecked(this.fRec6[<i32>(1)]))) + unchecked(this.fRec6[<i32>(2)]))) / this.fConst8) + 1.0))) + fTemp15);
        let fTemp17: f32 = min<f32>(max<f32>(((this.fSlow12 * fTemp5) + 1.0), 2.0), 4090.0);
        let fTemp18: f32 = (fTemp17 - 1.4999949932098389);
        let fTemp19: f32 = Mathf.floor(fTemp18);
        let fTemp20: f32 = (fTemp17 - (3.0 + fTemp19));
        let fTemp21: f32 = (fTemp17 + (-2.0 - fTemp19));
        let fTemp22: f32 = (fTemp17 + (-1.0 - fTemp19));
        let fTemp23: f32 = (-1.0 * fTemp15);
        let iTemp1: i32 = <i32>(fTemp18);
        let iTemp2: i32 = (this.fIOTA & <i32>(4095));
        unchecked(this.fVec3414[iTemp2] = fTemp23);
        let fTemp24: f32 = (fTemp17 - fTemp19);
        let fTemp25: f32 = (fTemp24 * fTemp22);
        let fTemp26: f32 = (fTemp25 * fTemp21);
        let fTemp27: f32 = (((fTemp17 - (4.0 + fTemp19)) * ((fTemp20 * ((fTemp21 * ((0.0416666679084301 * (fTemp22 * unchecked(this.fVec3414[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), iTemp1))) & <i32>(4095))]))) - (0.1666666716337204 * (fTemp24 * unchecked(this.fVec3414[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp1 + <i32>(1))))) & <i32>(4095))]))))) + (0.25 * (fTemp25 * unchecked(this.fVec3414[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp1 + <i32>(2))))) & <i32>(4095))]))))) - (0.1666666716337204 * (fTemp26 * unchecked(this.fVec3414[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp1 + <i32>(3))))) & <i32>(4095))]))))) + (fTemp16 + (0.0416666679084301 * ((fTemp26 * fTemp20) * unchecked(this.fVec3414[((this.fIOTA - min<i32>(<i32>(4096), max<i32>(<i32>(0), (iTemp1 + <i32>(4))))) & <i32>(4095))])))));
        let fTemp28: f32 = Mathf.exp((-1.0 * (this.fConst2 * min<f32>((this.fSlow8 * fTemp2), this.fConst1))));
        let fRecCur10: f32 = ((this.fRec10 * fTemp28) + (fTemp14 * (1.0 - fTemp28)));
        let fRecBody5: f32 = (fTemp16 - (fTemp27 * max<f32>(min<f32>(((this.fSlow19 * fTemp27) + 0.699999988079071), 1.0), -1.0)));
        let fRecBody6: f32 = (fTemp14 - (this.fSlow7 * fRecCur10));
        unchecked(this.fRec0[iTemp2] = fRecBody5);
        unchecked(this.fRec0_1[<i32>(0)] = fRecBody6);
        let fRecCur9: f32 = (((0.9950000047683716 * this.fRec9) + unchecked(this.fRec0_1[<i32>(0)])) - unchecked(this.fRec0_1[<i32>(1)]));
        let fTemp29: f32 = Mathf.tan((this.fConst4 * min<f32>((this.fSlow9 * fTemp2), this.fConst1)));
        let fTemp30: f32 = (1.0 / fTemp29);
        let fTemp31: f32 = unchecked(this.fRec11[<i32>(1)]);
        let fTemp32: f32 = (((fTemp30 + 1.4142135381698608) / fTemp29) + 1.0);
        unchecked(this.fRec11[<i32>(0)] = (fRecCur9 - (((unchecked(this.fRec11[<i32>(2)]) * (((fTemp30 + -1.4142135381698608) / fTemp29) + 1.0)) + (2.0 * (fTemp31 * (1.0 - (1.0 / Mathf.pow(fTemp29, 2.0)))))) / fTemp32)));
        let fTemp33: f32 = min<f32>((this.fSlow10 * fTemp2), this.fConst1);
        let fTemp34: f32 = Mathf.tan((this.fConst4 * fTemp33));
        let fTemp35: f32 = (1.0 / fTemp34);
        let fTemp36: f32 = (fTemp33 / Mathf.sin((this.fConst2 * fTemp33)));
        let fTemp37: f32 = (this.fSlow22 * fTemp36);
        let fTemp38: f32 = (this.fSlow21 * fTemp36);
        let fTemp39: f32 = (this.iSlow1 ? fTemp38 : fTemp37);
        let fTemp40: f32 = unchecked(this.fRec12[<i32>(1)]);
        let fTemp41: f32 = (1.0 - (1.0 / Mathf.pow(fTemp34, 2.0)));
        let fTemp42: f32 = (((fTemp35 + fTemp39) / fTemp34) + 1.0);
        unchecked(this.fRec12[<i32>(0)] = ((((unchecked(this.fRec11[<i32>(0)]) + (2.0 * unchecked(this.fRec11[<i32>(1)]))) + unchecked(this.fRec11[<i32>(2)])) / fTemp32) - (((unchecked(this.fRec12[<i32>(2)]) * (((fTemp35 - fTemp39) / fTemp34) + 1.0)) + (2.0 * (fTemp40 * fTemp41))) / fTemp42)));
        let fTemp43: f32 = (this.iSlow1 ? fTemp37 : fTemp38);
        outputs[<i32>(0)] = <f32>(((((unchecked(this.fRec12[<i32>(0)]) * (((fTemp35 + fTemp43) / fTemp34) + 1.0)) + (2.0 * (fTemp41 * unchecked(this.fRec12[<i32>(1)])))) + (unchecked(this.fRec12[<i32>(2)]) * (((fTemp35 - fTemp43) / fTemp34) + 1.0))) / fTemp42));
        unchecked(this.fVec11[<i32>(1)] = unchecked(this.fVec11[<i32>(0)]));
        this.fRec1 = fRecCur1;
        this.iRec2 = iRecCur2;
        this.fRec3 = fRecCur3;
        this.iRec4 = iRecCur4;
        this.iRec5 = iRecCur5;
        unchecked(this.fRec6[<i32>(2)] = unchecked(this.fRec6[<i32>(1)]));
        unchecked(this.fRec6[<i32>(1)] = unchecked(this.fRec6[<i32>(0)]));
        this.fRec8 = fRecCur8;
        this.fRec7 = fRecCur7;
        this.fRec10 = fRecCur10;
        unchecked(this.fRec0_1[<i32>(1)] = unchecked(this.fRec0_1[<i32>(0)]));
        this.fRec9 = fRecCur9;
        unchecked(this.fRec11[<i32>(2)] = unchecked(this.fRec11[<i32>(1)]));
        unchecked(this.fRec11[<i32>(1)] = unchecked(this.fRec11[<i32>(0)]));
        unchecked(this.fRec12[<i32>(2)] = unchecked(this.fRec12[<i32>(1)]));
        unchecked(this.fRec12[<i32>(1)] = unchecked(this.fRec12[<i32>(0)]));
        this.fIOTA = (this.fIOTA + <i32>(1));
    }
    compute(count: i32, inputs: Array<StaticArray<f32>>, outputs: Array<StaticArray<f32>>): void {
    }
}

export class Sax extends MidiVoice {
    readonly dsp: SaxDsp = new SaxDsp();
    private fin: StaticArray<f32> = new StaticArray<f32>(0);
    private fout: StaticArray<f32> = new StaticArray<f32>(1);
    private silentSamples: i32 = 0;
    private releaseSamples: i32 = 0;
    typedChannel!: SaxChannel;

    constructor(channel: MidiChannel) {
        super(channel);
        this.typedChannel = changetype<SaxChannel>(changetype<usize>(channel));
        this.dsp.init(<i32>SAMPLERATE);
    }

    // Copy channel-level params into the DSP UI zones and refresh
    // control-rate state. Invoked from the channel when params change.
    applyParams(): void {
        this.dsp.fHslider2 = this.typedChannel.attack;
        this.dsp.fHslider12 = this.typedChannel.bell;
        this.dsp.fHslider8 = this.typedChannel.bellhz;
        this.dsp.fHslider13 = this.typedChannel.blowpos;
        this.dsp.fHslider0 = this.typedChannel.breath;
        this.dsp.fHslider20 = this.typedChannel.formantdb;
        this.dsp.fHslider19 = this.typedChannel.formanthz;
        this.dsp.fHslider21 = this.typedChannel.formantq;
        this.dsp.fHslider10 = this.typedChannel.keyref;
        this.dsp.fHslider11 = this.typedChannel.keytrack;
        this.dsp.fHslider7 = this.typedChannel.kicknoise;
        this.dsp.fHslider6 = this.typedChannel.kicktime;
        this.dsp.fHslider5 = this.typedChannel.noise;
        this.dsp.fHslider17 = this.typedChannel.radhz;
        this.dsp.fHslider16 = this.typedChannel.radiation;
        this.dsp.fHslider3 = this.typedChannel.release;
        this.dsp.fHslider15 = this.typedChannel.stiffness;
        this.dsp.fHslider18 = this.typedChannel.tone;
        this.dsp.fHslider4 = this.typedChannel.tongue;
        this.dsp.fHslider14 = this.typedChannel.tuning;
        this.dsp.control();
    }

    noteon(note: u8, velocity: u8): void {
        super.noteon(note, velocity);
        this.dsp.fHslider9 = notefreq(note);
        this.dsp.fHslider2 = this.typedChannel.attack;
        this.dsp.fHslider12 = this.typedChannel.bell;
        this.dsp.fHslider8 = this.typedChannel.bellhz;
        this.dsp.fHslider13 = this.typedChannel.blowpos;
        this.dsp.fHslider0 = this.typedChannel.breath;
        this.dsp.fHslider20 = this.typedChannel.formantdb;
        this.dsp.fHslider19 = this.typedChannel.formanthz;
        this.dsp.fHslider21 = this.typedChannel.formantq;
        this.dsp.fHslider10 = this.typedChannel.keyref;
        this.dsp.fHslider11 = this.typedChannel.keytrack;
        this.dsp.fHslider7 = this.typedChannel.kicknoise;
        this.dsp.fHslider6 = this.typedChannel.kicktime;
        this.dsp.fHslider5 = this.typedChannel.noise;
        this.dsp.fHslider17 = this.typedChannel.radhz;
        this.dsp.fHslider16 = this.typedChannel.radiation;
        this.dsp.fHslider3 = this.typedChannel.release;
        this.dsp.fHslider15 = this.typedChannel.stiffness;
        this.dsp.fHslider18 = this.typedChannel.tone;
        this.dsp.fHslider4 = this.typedChannel.tongue;
        this.dsp.fHslider14 = this.typedChannel.tuning;
        this.dsp.fButton1 = 0.0;
        this.dsp.control();
        this.dsp.frame(this.fin, this.fout);
        this.dsp.fButton1 = 1.0;
        this.dsp.control();
        this.silentSamples = 0;
        this.releaseSamples = 0;
    }

    noteoff(): void {
        this.dsp.fButton1 = 0.0;
        this.dsp.control();
        this.silentSamples = 0;
        this.releaseSamples = 0;
    }

    isDone(): boolean {
        return this.dsp.fButton1 == 0.0 && (this.silentSamples > 4410 || this.releaseSamples > 132300);
    }

    nextframe(): void {
        this.dsp.frame(this.fin, this.fout);
        const output: f32 = this.fout[0];
        if (Mathf.abs(output) < 0.001) {
            this.silentSamples++;
        } else {
            this.silentSamples = 0;
        }
        if (this.dsp.fButton1 == 0.0) this.releaseSamples++;
        this.channel.signal.addMonoSignal(output, 0.5, 0.5);
    }
}

export class SaxChannel extends MidiChannel {
    private _paramsDirty: bool = true;

    private _attack: f32 = <f32>(0.02);
    /** attack [init: 0.02, min: 0.001, max: 0.5, step: 0.001] · CC 0 */
    get attack(): f32 { return this._attack; }
    set attack(value: f32) { this._attack = value; this._paramsDirty = true; }
    private _bell: f32 = <f32>(0.95);
    /** bell [init: 0.95, min: 0.5, max: 0.999, step: 0.001] · CC 1 */
    get bell(): f32 { return this._bell; }
    set bell(value: f32) { this._bell = value; this._paramsDirty = true; }
    private _bellhz: f32 = <f32>(1500);
    /** bellhz [init: 1500, min: 200, max: 8000, step: 1] · CC 2 */
    get bellhz(): f32 { return this._bellhz; }
    set bellhz(value: f32) { this._bellhz = value; this._paramsDirty = true; }
    private _blowpos: f32 = <f32>(0.2);
    /** blowpos [init: 0.2, min: 0.02, max: 0.98, step: 0.001] · CC 3 */
    get blowpos(): f32 { return this._blowpos; }
    set blowpos(value: f32) { this._blowpos = value; this._paramsDirty = true; }
    private _breath: f32 = <f32>(0.8);
    /** breath [init: 0.8, min: 0, max: 1.5, step: 0.001] · CC 4 */
    get breath(): f32 { return this._breath; }
    set breath(value: f32) { this._breath = value; this._paramsDirty = true; }
    private _formantdb: f32 = <f32>(0);
    /** formantdb [init: 0, min: -24, max: 24, step: 0.01] · CC 5 */
    get formantdb(): f32 { return this._formantdb; }
    set formantdb(value: f32) { this._formantdb = value; this._paramsDirty = true; }
    private _formanthz: f32 = <f32>(1600);
    /** formanthz [init: 1600, min: 200, max: 8000, step: 1] · CC 6 */
    get formanthz(): f32 { return this._formanthz; }
    set formanthz(value: f32) { this._formanthz = value; this._paramsDirty = true; }
    private _formantq: f32 = <f32>(1);
    /** formantq [init: 1, min: 0.3, max: 10, step: 0.01] · CC 8 */
    get formantq(): f32 { return this._formantq; }
    set formantq(value: f32) { this._formantq = value; this._paramsDirty = true; }
    private _keyref: f32 = <f32>(261.63);
    /** keyref [init: 261.63, min: 20, max: 4000, step: 0.01] · CC 9 */
    get keyref(): f32 { return this._keyref; }
    set keyref(value: f32) { this._keyref = value; this._paramsDirty = true; }
    private _keytrack: f32 = <f32>(0);
    /** keytrack [init: 0, min: 0, max: 1, step: 0.001] · CC 11 */
    get keytrack(): f32 { return this._keytrack; }
    set keytrack(value: f32) { this._keytrack = value; this._paramsDirty = true; }
    private _kicknoise: f32 = <f32>(0.3);
    /** kicknoise [init: 0.3, min: 0, max: 2, step: 0.001] · CC 12 */
    get kicknoise(): f32 { return this._kicknoise; }
    set kicknoise(value: f32) { this._kicknoise = value; this._paramsDirty = true; }
    private _kicktime: f32 = <f32>(0.01);
    /** kicktime [init: 0.01, min: 0.001, max: 0.1, step: 0.0001] · CC 13 */
    get kicktime(): f32 { return this._kicktime; }
    set kicktime(value: f32) { this._kicktime = value; this._paramsDirty = true; }
    private _noise: f32 = <f32>(0.002);
    /** noise [init: 0.002, min: 0, max: 0.5, step: 0.0001] · CC 14 */
    get noise(): f32 { return this._noise; }
    set noise(value: f32) { this._noise = value; this._paramsDirty = true; }
    private _radhz: f32 = <f32>(1500);
    /** radhz [init: 1500, min: 100, max: 8000, step: 1] · CC 15 */
    get radhz(): f32 { return this._radhz; }
    set radhz(value: f32) { this._radhz = value; this._paramsDirty = true; }
    private _radiation: f32 = <f32>(0.5);
    /** radiation [init: 0.5, min: 0, max: 1, step: 0.001] · CC 16 */
    get radiation(): f32 { return this._radiation; }
    set radiation(value: f32) { this._radiation = value; this._paramsDirty = true; }
    private _release: f32 = <f32>(0.05);
    /** release [init: 0.05, min: 0.001, max: 0.5, step: 0.001] · CC 17 */
    get release(): f32 { return this._release; }
    set release(value: f32) { this._release = value; this._paramsDirty = true; }
    private _stiffness: f32 = <f32>(0.5);
    /** stiffness [init: 0.5, min: 0, max: 1, step: 0.001] · CC 18 */
    get stiffness(): f32 { return this._stiffness; }
    set stiffness(value: f32) { this._stiffness = value; this._paramsDirty = true; }
    private _tone: f32 = <f32>(8000);
    /** tone [init: 8000, min: 300, max: 16000, step: 1] · CC 19 */
    get tone(): f32 { return this._tone; }
    set tone(value: f32) { this._tone = value; this._paramsDirty = true; }
    private _tongue: f32 = <f32>(0);
    /** tongue [init: 0, min: 0, max: 1, step: 0.001] · CC 20 */
    get tongue(): f32 { return this._tongue; }
    set tongue(value: f32) { this._tongue = value; this._paramsDirty = true; }
    private _tuning: f32 = <f32>(1);
    /** tuning [init: 1, min: -10, max: 10, step: 0.001] · CC 21 */
    get tuning(): f32 { return this._tuning; }
    set tuning(value: f32) { this._tuning = value; this._paramsDirty = true; }

    private applyParams(): void {
        for (let n = 0; n < this.voices.length; n++) {
            (this.voices[n] as Sax).applyParams();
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
                this.attack = 0.001 + <f32>value / 127.0 * 0.499;
                break;
            case 1:
                this.bell = 0.5 + <f32>value / 127.0 * 0.499;
                break;
            case 2:
                this.bellhz = 200 + <f32>value / 127.0 * 7800;
                break;
            case 3:
                this.blowpos = 0.02 + <f32>value / 127.0 * 0.96;
                break;
            case 4:
                this.breath = <f32>value / 127.0 * 1.5;
                break;
            case 5:
                this.formantdb = -24 + <f32>value / 127.0 * 48;
                break;
            case 6:
                this.formanthz = 200 + <f32>value / 127.0 * 7800;
                break;
            case 8:
                this.formantq = 0.3 + <f32>value / 127.0 * 9.7;
                break;
            case 9:
                this.keyref = 20 + <f32>value / 127.0 * 3980;
                break;
            case 11:
                this.keytrack = <f32>value / 127.0;
                break;
            case 12:
                this.kicknoise = <f32>value / 127.0 * 2;
                break;
            case 13:
                this.kicktime = 0.001 + <f32>value / 127.0 * 0.099;
                break;
            case 14:
                this.noise = <f32>value / 127.0 * 0.5;
                break;
            case 15:
                this.radhz = 100 + <f32>value / 127.0 * 7900;
                break;
            case 16:
                this.radiation = <f32>value / 127.0;
                break;
            case 17:
                this.release = 0.001 + <f32>value / 127.0 * 0.499;
                break;
            case 18:
                this.stiffness = <f32>value / 127.0;
                break;
            case 19:
                this.tone = 300 + <f32>value / 127.0 * 15700;
                break;
            case 20:
                this.tongue = <f32>value / 127.0;
                break;
            case 21:
                this.tuning = -10 + <f32>value / 127.0 * 20;
                break;
        }
    }
}

export function initializeMidiSynth(): void {
    midichannels[0] = new SaxChannel(10, (channel: MidiChannel) => new Sax(channel));
    midichannels[0].controlchange(7, 100);
    midichannels[0].controlchange(10, 64);
    midichannels[0].controlchange(91, 10);

    // attack (CC 0, range: 0.001–0.5, default: 0.02)
    midichannels[0].controlchange(0, 5);
    // bell (CC 1, range: 0.5–0.999, default: 0.95)
    midichannels[0].controlchange(1, 115);
    // bellhz (CC 2, range: 200–8000, default: 1500)
    midichannels[0].controlchange(2, 21);
    // blowpos (CC 3, range: 0.02–0.98, default: 0.2)
    midichannels[0].controlchange(3, 24);
    // breath (CC 4, range: 0–1.5, default: 0.8)
    midichannels[0].controlchange(4, 68);
    // formantdb (CC 5, range: -24–24, default: 0)
    midichannels[0].controlchange(5, 64);
    // formanthz (CC 6, range: 200–8000, default: 1600)
    midichannels[0].controlchange(6, 23);
    // formantq (CC 8, range: 0.3–10, default: 1)
    midichannels[0].controlchange(8, 9);
    // keyref (CC 9, range: 20–4000, default: 261.63)
    midichannels[0].controlchange(9, 8);
    // keytrack (CC 11, range: 0–1, default: 0)
    midichannels[0].controlchange(11, 0);
    // kicknoise (CC 12, range: 0–2, default: 0.3)
    midichannels[0].controlchange(12, 19);
    // kicktime (CC 13, range: 0.001–0.1, default: 0.01)
    midichannels[0].controlchange(13, 12);
    // noise (CC 14, range: 0–0.5, default: 0.002)
    midichannels[0].controlchange(14, 1);
    // radhz (CC 15, range: 100–8000, default: 1500)
    midichannels[0].controlchange(15, 23);
    // radiation (CC 16, range: 0–1, default: 0.5)
    midichannels[0].controlchange(16, 64);
    // release (CC 17, range: 0.001–0.5, default: 0.05)
    midichannels[0].controlchange(17, 12);
    // stiffness (CC 18, range: 0–1, default: 0.5)
    midichannels[0].controlchange(18, 64);
    // tone (CC 19, range: 300–16000, default: 8000)
    midichannels[0].controlchange(19, 62);
    // tongue (CC 20, range: 0–1, default: 0)
    midichannels[0].controlchange(20, 0);
    // tuning (CC 21, range: -10–10, default: 1)
    midichannels[0].controlchange(21, 70);
}

export function postprocess(): void {
}
