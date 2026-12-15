// Mastering effect: Amigaroom
// Auto-transpiled from Faust DSP by faust2asc.js (--effect, native control/frame)
// Source: amigaroom.dsp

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

export class AmigaroomDsp {
    fSampleRate: i32;
    fVec2: StaticArray<f32> = new StaticArray<f32>(16384);
    fVec399: StaticArray<f32> = new StaticArray<f32>(16384);
    fVec3759: StaticArray<f32> = new StaticArray<f32>(32768);
    fVec3762: StaticArray<f32> = new StaticArray<f32>(4096);
    fVec3795: StaticArray<f32> = new StaticArray<f32>(16384);
    fVec3797: StaticArray<f32> = new StaticArray<f32>(4096);
    fVec3830: StaticArray<f32> = new StaticArray<f32>(32768);
    fVec3833: StaticArray<f32> = new StaticArray<f32>(2048);
    fVec3867: StaticArray<f32> = new StaticArray<f32>(32768);
    fVec3870: StaticArray<f32> = new StaticArray<f32>(4096);
    fVec3902: StaticArray<f32> = new StaticArray<f32>(16384);
    fVec3904: StaticArray<f32> = new StaticArray<f32>(2048);
    fVec3937: StaticArray<f32> = new StaticArray<f32>(16384);
    fVec3939: StaticArray<f32> = new StaticArray<f32>(4096);
    fVec3970: StaticArray<f32> = new StaticArray<f32>(16384);
    fVec3973: StaticArray<f32> = new StaticArray<f32>(4096);
    fVec4004: StaticArray<f32> = new StaticArray<f32>(16384);
    fVec4007: StaticArray<f32> = new StaticArray<f32>(2048);
    iConst0: i32;
    iConst1: i32;
    iConst2: i32;
    iConst3: i32;
    iConst4: i32;
    iConst5: i32;
    iConst6: i32;
    iConst7: i32;
    iConst8: i32;
    iConst9: i32;
    iConst10: i32;
    iConst11: i32;
    iConst12: i32;
    iConst13: i32;
    iConst14: i32;
    iConst15: i32;
    fConst17: f32;
    fHslider0: f32;
    iSlow0: i32;
    fHslider3: f32;
    fSlow0: f32;
    fConst18: f32;
    fHslider1: f32;
    fSlow1: f32;
    fSlow2: f32;
    fConst19: f32;
    fHslider2: f32;
    fSlow3: f32;
    fSlow4: f32;
    fSlow5: f32;
    fSlow6: f32;
    fSlow7: f32;
    fSlow8: f32;
    fSlow9: f32;
    fSlow10: f32;
    fConst20: f32;
    fSlow11: f32;
    fSlow12: f32;
    fSlow13: f32;
    fSlow14: f32;
    fSlow15: f32;
    fSlow16: f32;
    fSlow17: f32;
    fSlow18: f32;
    fConst21: f32;
    fSlow19: f32;
    fSlow20: f32;
    fSlow21: f32;
    fSlow22: f32;
    fSlow23: f32;
    fSlow24: f32;
    fSlow25: f32;
    fSlow26: f32;
    fConst22: f32;
    fSlow27: f32;
    fSlow28: f32;
    fSlow29: f32;
    fSlow30: f32;
    fSlow31: f32;
    fSlow32: f32;
    fSlow33: f32;
    fSlow34: f32;
    fConst23: f32;
    fSlow35: f32;
    fSlow36: f32;
    fSlow37: f32;
    fSlow38: f32;
    fSlow39: f32;
    fSlow40: f32;
    fSlow41: f32;
    fSlow42: f32;
    fConst24: f32;
    fSlow43: f32;
    fSlow44: f32;
    fSlow45: f32;
    fSlow46: f32;
    fSlow47: f32;
    fSlow48: f32;
    fSlow49: f32;
    fSlow50: f32;
    fConst25: f32;
    fSlow51: f32;
    fSlow52: f32;
    fSlow53: f32;
    fSlow54: f32;
    fSlow55: f32;
    fSlow56: f32;
    fSlow57: f32;
    fSlow58: f32;
    fConst26: f32;
    fSlow59: f32;
    fSlow60: f32;
    fSlow61: f32;
    fSlow62: f32;
    fSlow63: f32;
    fSlow64: f32;
    fSlow65: f32;
    fSlow66: f32;
    fRec0: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_6: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_7: StaticArray<f32> = new StaticArray<f32>(2);
    fRec1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec1_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec2: f32;
    fRec3: f32;
    fRec4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6: f32;
    fRec7: f32;
    fRec8: StaticArray<f32> = new StaticArray<f32>(2);
    fRec8_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9: f32;
    fRec10: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11: f32;
    fRec12: StaticArray<f32> = new StaticArray<f32>(2);
    fRec12_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec13: f32;
    fRec14: StaticArray<f32> = new StaticArray<f32>(2);
    fRec14_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec15: StaticArray<f32> = new StaticArray<f32>(2);
    fRec15_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec16: f32;
    fIOTA: i32;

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
        // ui openbox amigaroom
        // ui slider damping
        // ui slider decay
        // ui slider predelay
        // ui slider wet
        // ui closebox
    }
    static classInit(sample_rate: i32): void {
    }
    instanceResetUserInterface(): void {
        this.fHslider0 = 20.0;
        this.fHslider3 = 0.11999999731779099;
        this.fHslider1 = 1.600000023841858;
        this.fHslider2 = 6000.0;
    }
    instanceClear(): void {
        for (let lDelay0: i32 = 0; lDelay0 < <i32>(16384); lDelay0 = lDelay0 + 1) {
            unchecked(this.fVec2[lDelay0] = 0.0);
        }
        for (let lDelay1: i32 = 0; lDelay1 < <i32>(16384); lDelay1 = lDelay1 + 1) {
            unchecked(this.fVec399[lDelay1] = 0.0);
        }
        for (let lDelay2: i32 = 0; lDelay2 < <i32>(32768); lDelay2 = lDelay2 + 1) {
            unchecked(this.fVec3759[lDelay2] = 0.0);
        }
        for (let lDelay3: i32 = 0; lDelay3 < <i32>(4096); lDelay3 = lDelay3 + 1) {
            unchecked(this.fVec3762[lDelay3] = 0.0);
        }
        for (let lDelay4: i32 = 0; lDelay4 < <i32>(16384); lDelay4 = lDelay4 + 1) {
            unchecked(this.fVec3795[lDelay4] = 0.0);
        }
        for (let lDelay5: i32 = 0; lDelay5 < <i32>(4096); lDelay5 = lDelay5 + 1) {
            unchecked(this.fVec3797[lDelay5] = 0.0);
        }
        for (let lDelay6: i32 = 0; lDelay6 < <i32>(32768); lDelay6 = lDelay6 + 1) {
            unchecked(this.fVec3830[lDelay6] = 0.0);
        }
        for (let lDelay7: i32 = 0; lDelay7 < <i32>(2048); lDelay7 = lDelay7 + 1) {
            unchecked(this.fVec3833[lDelay7] = 0.0);
        }
        for (let lDelay8: i32 = 0; lDelay8 < <i32>(32768); lDelay8 = lDelay8 + 1) {
            unchecked(this.fVec3867[lDelay8] = 0.0);
        }
        for (let lDelay9: i32 = 0; lDelay9 < <i32>(4096); lDelay9 = lDelay9 + 1) {
            unchecked(this.fVec3870[lDelay9] = 0.0);
        }
        for (let lDelay10: i32 = 0; lDelay10 < <i32>(16384); lDelay10 = lDelay10 + 1) {
            unchecked(this.fVec3902[lDelay10] = 0.0);
        }
        for (let lDelay11: i32 = 0; lDelay11 < <i32>(2048); lDelay11 = lDelay11 + 1) {
            unchecked(this.fVec3904[lDelay11] = 0.0);
        }
        for (let lDelay12: i32 = 0; lDelay12 < <i32>(16384); lDelay12 = lDelay12 + 1) {
            unchecked(this.fVec3937[lDelay12] = 0.0);
        }
        for (let lDelay13: i32 = 0; lDelay13 < <i32>(4096); lDelay13 = lDelay13 + 1) {
            unchecked(this.fVec3939[lDelay13] = 0.0);
        }
        for (let lDelay14: i32 = 0; lDelay14 < <i32>(16384); lDelay14 = lDelay14 + 1) {
            unchecked(this.fVec3970[lDelay14] = 0.0);
        }
        for (let lDelay15: i32 = 0; lDelay15 < <i32>(4096); lDelay15 = lDelay15 + 1) {
            unchecked(this.fVec3973[lDelay15] = 0.0);
        }
        for (let lDelay16: i32 = 0; lDelay16 < <i32>(16384); lDelay16 = lDelay16 + 1) {
            unchecked(this.fVec4004[lDelay16] = 0.0);
        }
        for (let lDelay17: i32 = 0; lDelay17 < <i32>(2048); lDelay17 = lDelay17 + 1) {
            unchecked(this.fVec4007[lDelay17] = 0.0);
        }
        for (let lRec18: i32 = 0; lRec18 < <i32>(2); lRec18 = lRec18 + 1) {
            unchecked(this.fRec0[lRec18] = 0.0);
        }
        for (let lRec19: i32 = 0; lRec19 < <i32>(2); lRec19 = lRec19 + 1) {
            unchecked(this.fRec0_1[lRec19] = 0.0);
        }
        for (let lRec20: i32 = 0; lRec20 < <i32>(2); lRec20 = lRec20 + 1) {
            unchecked(this.fRec0_2[lRec20] = 0.0);
        }
        for (let lRec21: i32 = 0; lRec21 < <i32>(2); lRec21 = lRec21 + 1) {
            unchecked(this.fRec0_3[lRec21] = 0.0);
        }
        for (let lRec22: i32 = 0; lRec22 < <i32>(2); lRec22 = lRec22 + 1) {
            unchecked(this.fRec0_4[lRec22] = 0.0);
        }
        for (let lRec23: i32 = 0; lRec23 < <i32>(2); lRec23 = lRec23 + 1) {
            unchecked(this.fRec0_5[lRec23] = 0.0);
        }
        for (let lRec24: i32 = 0; lRec24 < <i32>(2); lRec24 = lRec24 + 1) {
            unchecked(this.fRec0_6[lRec24] = 0.0);
        }
        for (let lRec25: i32 = 0; lRec25 < <i32>(2); lRec25 = lRec25 + 1) {
            unchecked(this.fRec0_7[lRec25] = 0.0);
        }
        for (let lRec26: i32 = 0; lRec26 < <i32>(2); lRec26 = lRec26 + 1) {
            unchecked(this.fRec1[lRec26] = 0.0);
        }
        for (let lRec27: i32 = 0; lRec27 < <i32>(2); lRec27 = lRec27 + 1) {
            unchecked(this.fRec1_1[lRec27] = 0.0);
        }
        this.fRec2 = 0.0;
        this.fRec3 = 0.0;
        for (let lRec30: i32 = 0; lRec30 < <i32>(2); lRec30 = lRec30 + 1) {
            unchecked(this.fRec4[lRec30] = 0.0);
        }
        for (let lRec31: i32 = 0; lRec31 < <i32>(2); lRec31 = lRec31 + 1) {
            unchecked(this.fRec4_1[lRec31] = 0.0);
        }
        for (let lRec34: i32 = 0; lRec34 < <i32>(2); lRec34 = lRec34 + 1) {
            unchecked(this.fRec5[lRec34] = 0.0);
        }
        for (let lRec35: i32 = 0; lRec35 < <i32>(2); lRec35 = lRec35 + 1) {
            unchecked(this.fRec5_1[lRec35] = 0.0);
        }
        this.fRec6 = 0.0;
        this.fRec7 = 0.0;
        for (let lRec38: i32 = 0; lRec38 < <i32>(2); lRec38 = lRec38 + 1) {
            unchecked(this.fRec8[lRec38] = 0.0);
        }
        for (let lRec39: i32 = 0; lRec39 < <i32>(2); lRec39 = lRec39 + 1) {
            unchecked(this.fRec8_1[lRec39] = 0.0);
        }
        this.fRec9 = 0.0;
        for (let lRec42: i32 = 0; lRec42 < <i32>(2); lRec42 = lRec42 + 1) {
            unchecked(this.fRec10[lRec42] = 0.0);
        }
        for (let lRec43: i32 = 0; lRec43 < <i32>(2); lRec43 = lRec43 + 1) {
            unchecked(this.fRec10_1[lRec43] = 0.0);
        }
        this.fRec11 = 0.0;
        for (let lRec46: i32 = 0; lRec46 < <i32>(2); lRec46 = lRec46 + 1) {
            unchecked(this.fRec12[lRec46] = 0.0);
        }
        for (let lRec47: i32 = 0; lRec47 < <i32>(2); lRec47 = lRec47 + 1) {
            unchecked(this.fRec12_1[lRec47] = 0.0);
        }
        this.fRec13 = 0.0;
        for (let lRec50: i32 = 0; lRec50 < <i32>(2); lRec50 = lRec50 + 1) {
            unchecked(this.fRec14[lRec50] = 0.0);
        }
        for (let lRec51: i32 = 0; lRec51 < <i32>(2); lRec51 = lRec51 + 1) {
            unchecked(this.fRec14_1[lRec51] = 0.0);
        }
        for (let lRec54: i32 = 0; lRec54 < <i32>(2); lRec54 = lRec54 + 1) {
            unchecked(this.fRec15[lRec54] = 0.0);
        }
        for (let lRec55: i32 = 0; lRec55 < <i32>(2); lRec55 = lRec55 + 1) {
            unchecked(this.fRec15_1[lRec55] = 0.0);
        }
        this.fRec16 = 0.0;
        this.fIOTA = <i32>(0);
    }
    instanceConstants(sample_rate: i32): void {
        this.fSampleRate = sample_rate;
        let fConst0: f32 = min<f32>(192000.0, max<f32>(1.0, <f32>(this.fSampleRate)));
        let fConst1: f32 = Mathf.floor((0.5 + (fConst0 * 0.1531289964914322)));
        let fConst2: f32 = Mathf.floor((0.5 + (fConst0 * 0.02034600079059601)));
        this.iConst0 = <i32>(min<f32>(8192.0, max<f32>(0.0, (fConst1 - fConst2))));
        this.iConst1 = <i32>(min<f32>(1024.0, max<f32>(0.0, (fConst2 - 1.0))));
        let fConst3: f32 = Mathf.floor((0.5 + (fConst0 * 0.17471300065517426)));
        let fConst4: f32 = Mathf.floor((0.5 + (fConst0 * 0.02290399931371212)));
        this.iConst2 = <i32>(min<f32>(8192.0, max<f32>(0.0, (fConst3 - fConst4))));
        this.iConst3 = <i32>(min<f32>(2048.0, max<f32>(0.0, (fConst4 - 1.0))));
        let fConst5: f32 = Mathf.floor((0.5 + (fConst0 * 0.12783700227737427)));
        let fConst6: f32 = Mathf.floor((0.5 + (fConst0 * 0.03160399943590164)));
        this.iConst4 = <i32>(min<f32>(8192.0, max<f32>(0.0, (fConst5 - fConst6))));
        this.iConst5 = <i32>(min<f32>(2048.0, max<f32>(0.0, (fConst6 - 1.0))));
        let fConst7: f32 = Mathf.floor((0.5 + (fConst0 * 0.125)));
        let fConst8: f32 = Mathf.floor((0.5 + (fConst0 * 0.01345799956470728)));
        this.iConst6 = <i32>(min<f32>(8192.0, max<f32>(0.0, (fConst7 - fConst8))));
        this.iConst7 = <i32>(min<f32>(1024.0, max<f32>(0.0, (fConst8 - 1.0))));
        let fConst9: f32 = Mathf.floor((0.5 + (fConst0 * 0.21038900315761566)));
        let fConst10: f32 = Mathf.floor((0.5 + (fConst0 * 0.024421000853180885)));
        this.iConst8 = <i32>(min<f32>(16384.0, max<f32>(0.0, (fConst9 - fConst10))));
        this.iConst9 = <i32>(min<f32>(2048.0, max<f32>(0.0, (fConst10 - 1.0))));
        let fConst11: f32 = Mathf.floor((0.5 + (fConst0 * 0.19230300188064575)));
        let fConst12: f32 = Mathf.floor((0.5 + (fConst0 * 0.029291000217199326)));
        this.iConst10 = <i32>(min<f32>(8192.0, max<f32>(0.0, (fConst11 - fConst12))));
        this.iConst11 = <i32>(min<f32>(2048.0, max<f32>(0.0, (fConst12 - 1.0))));
        let fConst13: f32 = Mathf.floor((0.5 + (fConst0 * 0.25689101219177246)));
        let fConst14: f32 = Mathf.floor((0.5 + (fConst0 * 0.027333000674843788)));
        this.iConst12 = <i32>(min<f32>(16384.0, max<f32>(0.0, (fConst13 - fConst14))));
        this.iConst13 = <i32>(min<f32>(2048.0, max<f32>(0.0, (fConst14 - 1.0))));
        let fConst15: f32 = Mathf.floor((0.5 + (fConst0 * 0.21999099850654602)));
        let fConst16: f32 = Mathf.floor((0.5 + (fConst0 * 0.019122999161481857)));
        this.iConst14 = <i32>(min<f32>(16384.0, max<f32>(0.0, (fConst15 - fConst16))));
        this.iConst15 = <i32>(min<f32>(1024.0, max<f32>(0.0, (fConst16 - 1.0))));
        this.fConst17 = (fConst0 * 0.0010000000474974513);
        this.fConst18 = ((fConst9 * 6.907755374908447) / fConst0);
        this.fConst19 = (6.2831854820251465 / fConst0);
        this.fConst20 = ((fConst11 * 6.907755374908447) / fConst0);
        this.fConst21 = ((fConst15 * 6.907755374908447) / fConst0);
        this.fConst22 = ((fConst13 * 6.907755374908447) / fConst0);
        this.fConst23 = ((fConst7 * 6.907755374908447) / fConst0);
        this.fConst24 = ((fConst5 * 6.907755374908447) / fConst0);
        this.fConst25 = ((fConst3 * 6.907755374908447) / fConst0);
        this.fConst26 = ((fConst1 * 6.907755374908447) / fConst0);
    }
    instanceInit(sample_rate: i32): void {
        this.instanceConstants(sample_rate);
        this.instanceResetUserInterface();
        this.instanceClear();
    }
    init(sample_rate: i32): void {
        AmigaroomDsp.classInit(sample_rate);
        this.instanceInit(sample_rate);
    }
    control(): void {
        this.iSlow0 = <i32>(min<f32>(8192.0, max<f32>(0.0, (this.fConst17 * <f32>(this.fHslider0)))));
        this.fSlow0 = (0.3700000047683716 * <f32>(this.fHslider3));
        this.fSlow1 = <f32>(this.fHslider1);
        this.fSlow2 = Mathf.exp((-1.0 * (this.fConst18 / this.fSlow1)));
        this.fSlow3 = Mathf.cos((this.fConst19 * <f32>(this.fHslider2)));
        this.fSlow4 = Mathf.pow(this.fSlow2, 2.0);
        this.fSlow5 = (1.0 - (this.fSlow3 * this.fSlow4));
        this.fSlow6 = (1.0 - this.fSlow4);
        this.fSlow7 = Mathf.sqrt(max<f32>(0.0, ((Mathf.pow(this.fSlow5, 2.0) / Mathf.pow(this.fSlow6, 2.0)) + -1.0)));
        this.fSlow8 = (this.fSlow5 / this.fSlow6);
        this.fSlow9 = (this.fSlow2 * (this.fSlow7 + (1.0 - this.fSlow8)));
        this.fSlow10 = (this.fSlow8 - this.fSlow7);
        this.fSlow11 = Mathf.exp((-1.0 * (this.fConst20 / this.fSlow1)));
        this.fSlow12 = Mathf.pow(this.fSlow11, 2.0);
        this.fSlow13 = (1.0 - (this.fSlow3 * this.fSlow12));
        this.fSlow14 = (1.0 - this.fSlow12);
        this.fSlow15 = Mathf.sqrt(max<f32>(0.0, ((Mathf.pow(this.fSlow13, 2.0) / Mathf.pow(this.fSlow14, 2.0)) + -1.0)));
        this.fSlow16 = (this.fSlow13 / this.fSlow14);
        this.fSlow17 = (this.fSlow11 * (this.fSlow15 + (1.0 - this.fSlow16)));
        this.fSlow18 = (this.fSlow16 - this.fSlow15);
        this.fSlow19 = Mathf.exp((-1.0 * (this.fConst21 / this.fSlow1)));
        this.fSlow20 = Mathf.pow(this.fSlow19, 2.0);
        this.fSlow21 = (1.0 - (this.fSlow3 * this.fSlow20));
        this.fSlow22 = (1.0 - this.fSlow20);
        this.fSlow23 = Mathf.sqrt(max<f32>(0.0, ((Mathf.pow(this.fSlow21, 2.0) / Mathf.pow(this.fSlow22, 2.0)) + -1.0)));
        this.fSlow24 = (this.fSlow21 / this.fSlow22);
        this.fSlow25 = (this.fSlow19 * (this.fSlow23 + (1.0 - this.fSlow24)));
        this.fSlow26 = (this.fSlow24 - this.fSlow23);
        this.fSlow27 = Mathf.exp((-1.0 * (this.fConst22 / this.fSlow1)));
        this.fSlow28 = Mathf.pow(this.fSlow27, 2.0);
        this.fSlow29 = (1.0 - (this.fSlow3 * this.fSlow28));
        this.fSlow30 = (1.0 - this.fSlow28);
        this.fSlow31 = Mathf.sqrt(max<f32>(0.0, ((Mathf.pow(this.fSlow29, 2.0) / Mathf.pow(this.fSlow30, 2.0)) + -1.0)));
        this.fSlow32 = (this.fSlow29 / this.fSlow30);
        this.fSlow33 = (this.fSlow27 * (this.fSlow31 + (1.0 - this.fSlow32)));
        this.fSlow34 = (this.fSlow32 - this.fSlow31);
        this.fSlow35 = Mathf.exp((-1.0 * (this.fConst23 / this.fSlow1)));
        this.fSlow36 = Mathf.pow(this.fSlow35, 2.0);
        this.fSlow37 = (1.0 - (this.fSlow3 * this.fSlow36));
        this.fSlow38 = (1.0 - this.fSlow36);
        this.fSlow39 = Mathf.sqrt(max<f32>(0.0, ((Mathf.pow(this.fSlow37, 2.0) / Mathf.pow(this.fSlow38, 2.0)) + -1.0)));
        this.fSlow40 = (this.fSlow37 / this.fSlow38);
        this.fSlow41 = (this.fSlow35 * (this.fSlow39 + (1.0 - this.fSlow40)));
        this.fSlow42 = (this.fSlow40 - this.fSlow39);
        this.fSlow43 = Mathf.exp((-1.0 * (this.fConst24 / this.fSlow1)));
        this.fSlow44 = Mathf.pow(this.fSlow43, 2.0);
        this.fSlow45 = (1.0 - (this.fSlow3 * this.fSlow44));
        this.fSlow46 = (1.0 - this.fSlow44);
        this.fSlow47 = Mathf.sqrt(max<f32>(0.0, ((Mathf.pow(this.fSlow45, 2.0) / Mathf.pow(this.fSlow46, 2.0)) + -1.0)));
        this.fSlow48 = (this.fSlow45 / this.fSlow46);
        this.fSlow49 = (this.fSlow43 * (this.fSlow47 + (1.0 - this.fSlow48)));
        this.fSlow50 = (this.fSlow48 - this.fSlow47);
        this.fSlow51 = Mathf.exp((-1.0 * (this.fConst25 / this.fSlow1)));
        this.fSlow52 = Mathf.pow(this.fSlow51, 2.0);
        this.fSlow53 = (1.0 - (this.fSlow3 * this.fSlow52));
        this.fSlow54 = (1.0 - this.fSlow52);
        this.fSlow55 = Mathf.sqrt(max<f32>(0.0, ((Mathf.pow(this.fSlow53, 2.0) / Mathf.pow(this.fSlow54, 2.0)) + -1.0)));
        this.fSlow56 = (this.fSlow53 / this.fSlow54);
        this.fSlow57 = (this.fSlow51 * (this.fSlow55 + (1.0 - this.fSlow56)));
        this.fSlow58 = (this.fSlow56 - this.fSlow55);
        this.fSlow59 = Mathf.exp((-1.0 * (this.fConst26 / this.fSlow1)));
        this.fSlow60 = Mathf.pow(this.fSlow59, 2.0);
        this.fSlow61 = (1.0 - (this.fSlow60 * this.fSlow3));
        this.fSlow62 = (1.0 - this.fSlow60);
        this.fSlow63 = Mathf.sqrt(max<f32>(0.0, ((Mathf.pow(this.fSlow61, 2.0) / Mathf.pow(this.fSlow62, 2.0)) + -1.0)));
        this.fSlow64 = (this.fSlow61 / this.fSlow62);
        this.fSlow65 = (this.fSlow59 * (this.fSlow63 + (1.0 - this.fSlow64)));
        this.fSlow66 = (this.fSlow64 - this.fSlow63);
    }
    frame(inputs: StaticArray<f32>, outputs: StaticArray<f32>): void {
        let fTemp0: f32 = <f32>(inputs[<i32>(1)]);
        let iTemp0: i32 = (this.fIOTA & <i32>(16383));
        unchecked(this.fVec399[iTemp0] = fTemp0);
        let iTemp1: i32 = ((this.fIOTA - this.iSlow0) & <i32>(16383));
        let fTemp1: f32 = (0.30000001192092896 * unchecked(this.fVec399[iTemp1]));
        let fRecCur2: f32 = ((this.fSlow9 * unchecked(this.fRec0_1[<i32>(1)])) + (this.fSlow10 * this.fRec2));
        let iTemp2: i32 = (this.fIOTA & <i32>(32767));
        unchecked(this.fVec3759[iTemp2] = ((0.3535533845424652 * fRecCur2) + 0.000000000000000000009999999682655225));
        let fTemp2: f32 = (fTemp1 + ((0.6000000238418579 * unchecked(this.fRec1[<i32>(1)])) + unchecked(this.fVec3759[((this.fIOTA - this.iConst8) & <i32>(32767))])));
        let iTemp3: i32 = (this.fIOTA & <i32>(4095));
        unchecked(this.fVec3762[iTemp3] = fTemp2);
        let fRecBody28: f32 = unchecked(this.fVec3762[((this.fIOTA - this.iConst9) & <i32>(4095))]);
        let fRecBody29: f32 = (-0.6000000238418579 * fTemp2);
        unchecked(this.fRec1[<i32>(0)] = fRecBody28);
        unchecked(this.fRec1_1[<i32>(0)] = fRecBody29);
        let fRecCur3: f32 = ((this.fSlow17 * unchecked(this.fRec0_5[<i32>(1)])) + (this.fSlow18 * this.fRec3));
        unchecked(this.fVec3795[iTemp0] = ((0.3535533845424652 * fRecCur3) + 0.000000000000000000009999999682655225));
        let fTemp3: f32 = (unchecked(this.fVec3795[((this.fIOTA - this.iConst10) & <i32>(16383))]) + (fTemp1 + (0.6000000238418579 * unchecked(this.fRec4[<i32>(1)]))));
        unchecked(this.fVec3797[iTemp3] = fTemp3);
        let fRecBody32: f32 = unchecked(this.fVec3797[((this.fIOTA - this.iConst11) & <i32>(4095))]);
        let fRecBody33: f32 = (-0.6000000238418579 * fTemp3);
        unchecked(this.fRec4[<i32>(0)] = fRecBody32);
        unchecked(this.fRec4_1[<i32>(0)] = fRecBody33);
        let fRecCur6: f32 = ((this.fSlow25 * unchecked(this.fRec0_7[<i32>(1)])) + (this.fSlow26 * this.fRec6));
        unchecked(this.fVec3830[iTemp2] = ((0.3535533845424652 * fRecCur6) + 0.000000000000000000009999999682655225));
        let fTemp4: f32 = ((0.6000000238418579 * unchecked(this.fRec5[<i32>(1)])) + unchecked(this.fVec3830[((this.fIOTA - this.iConst14) & <i32>(32767))]));
        let iTemp4: i32 = (this.fIOTA & <i32>(2047));
        unchecked(this.fVec3833[iTemp4] = (fTemp4 - fTemp1));
        let fRecBody36: f32 = unchecked(this.fVec3833[((this.fIOTA - this.iConst15) & <i32>(2047))]);
        let fRecBody37: f32 = (0.6000000238418579 * (fTemp1 - fTemp4));
        unchecked(this.fRec5[<i32>(0)] = fRecBody36);
        unchecked(this.fRec5_1[<i32>(0)] = fRecBody37);
        let fRecCur7: f32 = ((this.fSlow41 * unchecked(this.fRec0_6[<i32>(1)])) + (this.fSlow42 * this.fRec7));
        unchecked(this.fVec3902[iTemp0] = ((0.3535533845424652 * fRecCur7) + 0.000000000000000000009999999682655225));
        let fTemp5: f32 = <f32>(inputs[<i32>(0)]);
        unchecked(this.fVec2[iTemp0] = fTemp5);
        let fTemp6: f32 = (0.30000001192092896 * unchecked(this.fVec2[iTemp1]));
        let fTemp7: f32 = (unchecked(this.fVec3902[((this.fIOTA - this.iConst6) & <i32>(16383))]) - (fTemp6 + (0.6000000238418579 * unchecked(this.fRec8[<i32>(1)]))));
        unchecked(this.fVec3904[iTemp4] = fTemp7);
        let fRecBody40: f32 = unchecked(this.fVec3904[((this.fIOTA - this.iConst7) & <i32>(2047))]);
        let fRecBody41: f32 = (0.6000000238418579 * fTemp7);
        unchecked(this.fRec8[<i32>(0)] = fRecBody40);
        unchecked(this.fRec8_1[<i32>(0)] = fRecBody41);
        let fRecCur9: f32 = ((this.fSlow65 * unchecked(this.fRec0[<i32>(1)])) + (this.fSlow66 * this.fRec9));
        unchecked(this.fVec4004[iTemp0] = ((0.3535533845424652 * fRecCur9) + 0.000000000000000000009999999682655225));
        let fTemp8: f32 = ((unchecked(this.fVec4004[((this.fIOTA - this.iConst0) & <i32>(16383))]) + fTemp6) - (0.6000000238418579 * unchecked(this.fRec10[<i32>(1)])));
        unchecked(this.fVec4007[iTemp4] = fTemp8);
        let fRecBody44: f32 = unchecked(this.fVec4007[((this.fIOTA - this.iConst1) & <i32>(2047))]);
        let fRecBody45: f32 = (0.6000000238418579 * fTemp8);
        unchecked(this.fRec10[<i32>(0)] = fRecBody44);
        unchecked(this.fRec10_1[<i32>(0)] = fRecBody45);
        let fRecCur11: f32 = ((this.fSlow57 * unchecked(this.fRec0_4[<i32>(1)])) + (this.fSlow58 * this.fRec11));
        unchecked(this.fVec3970[iTemp0] = ((0.3535533845424652 * fRecCur11) + 0.000000000000000000009999999682655225));
        let fTemp9: f32 = ((fTemp6 + unchecked(this.fVec3970[((this.fIOTA - this.iConst2) & <i32>(16383))])) - (0.6000000238418579 * unchecked(this.fRec12[<i32>(1)])));
        unchecked(this.fVec3973[iTemp3] = fTemp9);
        let fRecBody48: f32 = unchecked(this.fVec3973[((this.fIOTA - this.iConst3) & <i32>(4095))]);
        let fRecBody49: f32 = (0.6000000238418579 * fTemp9);
        unchecked(this.fRec12[<i32>(0)] = fRecBody48);
        unchecked(this.fRec12_1[<i32>(0)] = fRecBody49);
        let fRecCur13: f32 = ((this.fSlow49 * unchecked(this.fRec0_2[<i32>(1)])) + (this.fSlow50 * this.fRec13));
        unchecked(this.fVec3937[iTemp0] = ((0.3535533845424652 * fRecCur13) + 0.000000000000000000009999999682655225));
        let fTemp10: f32 = (unchecked(this.fVec3937[((this.fIOTA - this.iConst4) & <i32>(16383))]) - (fTemp6 + (0.6000000238418579 * unchecked(this.fRec14[<i32>(1)]))));
        unchecked(this.fVec3939[iTemp3] = fTemp10);
        let fRecBody52: f32 = unchecked(this.fVec3939[((this.fIOTA - this.iConst5) & <i32>(4095))]);
        let fRecBody53: f32 = (0.6000000238418579 * fTemp10);
        unchecked(this.fRec14[<i32>(0)] = fRecBody52);
        unchecked(this.fRec14_1[<i32>(0)] = fRecBody53);
        let fRecCur16: f32 = ((this.fSlow33 * unchecked(this.fRec0_3[<i32>(1)])) + (this.fSlow34 * this.fRec16));
        unchecked(this.fVec3867[iTemp2] = ((0.3535533845424652 * fRecCur16) + 0.000000000000000000009999999682655225));
        let fTemp11: f32 = ((0.6000000238418579 * unchecked(this.fRec15[<i32>(1)])) + unchecked(this.fVec3867[((this.fIOTA - this.iConst12) & <i32>(32767))]));
        unchecked(this.fVec3870[iTemp3] = (fTemp11 - fTemp1));
        let fRecBody56: f32 = unchecked(this.fVec3870[((this.fIOTA - this.iConst13) & <i32>(4095))]);
        let fRecBody57: f32 = (0.6000000238418579 * (fTemp1 - fTemp11));
        unchecked(this.fRec15[<i32>(0)] = fRecBody56);
        unchecked(this.fRec15_1[<i32>(0)] = fRecBody57);
        let fTemp12: f32 = unchecked(this.fRec1[<i32>(1)]);
        let fTemp13: f32 = unchecked(this.fRec4[<i32>(1)]);
        let fTemp14: f32 = unchecked(this.fRec5[<i32>(1)]);
        let fTemp15: f32 = unchecked(this.fRec8[<i32>(1)]);
        let fTemp16: f32 = (unchecked(this.fRec10[<i32>(1)]) + unchecked(this.fRec10_1[<i32>(0)]));
        let fTemp17: f32 = unchecked(this.fRec12[<i32>(1)]);
        let fTemp18: f32 = (unchecked(this.fRec12_1[<i32>(0)]) + (fTemp16 + fTemp17));
        let fTemp19: f32 = unchecked(this.fRec14[<i32>(1)]);
        let fTemp20: f32 = (unchecked(this.fRec8_1[<i32>(0)]) + (fTemp15 + (unchecked(this.fRec14_1[<i32>(0)]) + (fTemp18 + fTemp19))));
        let fTemp21: f32 = unchecked(this.fRec15[<i32>(1)]);
        let fTemp22: f32 = (unchecked(this.fRec8_1[<i32>(0)]) + ((fTemp19 + unchecked(this.fRec14_1[<i32>(0)])) + fTemp15));
        let fTemp23: f32 = (unchecked(this.fRec14_1[<i32>(0)]) + (fTemp16 + fTemp19));
        let fTemp24: f32 = (fTemp17 + unchecked(this.fRec12_1[<i32>(0)]));
        let fTemp25: f32 = (unchecked(this.fRec8_1[<i32>(0)]) + (fTemp24 + fTemp15));
        let fTemp26: f32 = (unchecked(this.fRec8_1[<i32>(0)]) + (fTemp16 + fTemp15));
        let fTemp27: f32 = (unchecked(this.fRec14_1[<i32>(0)]) + (fTemp24 + fTemp19));
        let fRecBody58: f32 = (fTemp12 + (unchecked(this.fRec1_1[<i32>(0)]) + (fTemp13 + (unchecked(this.fRec4_1[<i32>(0)]) + (unchecked(this.fRec5_1[<i32>(0)]) + (fTemp14 + (unchecked(this.fRec15_1[<i32>(0)]) + (fTemp20 + fTemp21))))))));
        let fRecBody59: f32 = (fTemp20 - (fTemp12 + (unchecked(this.fRec1_1[<i32>(0)]) + (fTemp13 + ((unchecked(this.fRec5_1[<i32>(0)]) + ((fTemp21 + unchecked(this.fRec15_1[<i32>(0)])) + fTemp14)) + unchecked(this.fRec4_1[<i32>(0)]))))));
        let fRecBody60: f32 = ((fTemp12 + (unchecked(this.fRec1_1[<i32>(0)]) + (fTemp13 + (fTemp18 + unchecked(this.fRec4_1[<i32>(0)]))))) - (unchecked(this.fRec5_1[<i32>(0)]) + (fTemp14 + (unchecked(this.fRec15_1[<i32>(0)]) + (fTemp22 + fTemp21)))));
        let fRecBody61: f32 = ((unchecked(this.fRec5_1[<i32>(0)]) + (fTemp14 + (unchecked(this.fRec15_1[<i32>(0)]) + (fTemp18 + fTemp21)))) - (fTemp12 + (unchecked(this.fRec1_1[<i32>(0)]) + (fTemp13 + (fTemp22 + unchecked(this.fRec4_1[<i32>(0)]))))));
        let fRecBody62: f32 = ((fTemp12 + (unchecked(this.fRec1_1[<i32>(0)]) + (unchecked(this.fRec15_1[<i32>(0)]) + (fTemp21 + fTemp23)))) - (fTemp13 + (unchecked(this.fRec4_1[<i32>(0)]) + (unchecked(this.fRec5_1[<i32>(0)]) + (fTemp14 + fTemp25)))));
        let fRecBody63: f32 = ((fTemp13 + (unchecked(this.fRec4_1[<i32>(0)]) + (unchecked(this.fRec5_1[<i32>(0)]) + (fTemp14 + fTemp23)))) - (fTemp12 + (unchecked(this.fRec1_1[<i32>(0)]) + (unchecked(this.fRec15_1[<i32>(0)]) + (fTemp21 + fTemp25)))));
        let fRecBody64: f32 = ((fTemp12 + (unchecked(this.fRec1_1[<i32>(0)]) + (unchecked(this.fRec5_1[<i32>(0)]) + (fTemp14 + fTemp26)))) - (fTemp13 + (unchecked(this.fRec4_1[<i32>(0)]) + (unchecked(this.fRec15_1[<i32>(0)]) + (fTemp21 + fTemp27)))));
        let fRecBody65: f32 = ((fTemp13 + (unchecked(this.fRec4_1[<i32>(0)]) + (unchecked(this.fRec15_1[<i32>(0)]) + (fTemp21 + fTemp26)))) - (fTemp12 + (unchecked(this.fRec1_1[<i32>(0)]) + (unchecked(this.fRec5_1[<i32>(0)]) + (fTemp14 + fTemp27)))));
        unchecked(this.fRec0[<i32>(0)] = fRecBody58);
        unchecked(this.fRec0_1[<i32>(0)] = fRecBody59);
        unchecked(this.fRec0_2[<i32>(0)] = fRecBody60);
        unchecked(this.fRec0_3[<i32>(0)] = fRecBody61);
        unchecked(this.fRec0_4[<i32>(0)] = fRecBody62);
        unchecked(this.fRec0_5[<i32>(0)] = fRecBody63);
        unchecked(this.fRec0_6[<i32>(0)] = fRecBody64);
        unchecked(this.fRec0_7[<i32>(0)] = fRecBody65);
        outputs[<i32>(0)] = <f32>((fTemp5 + (this.fSlow0 * (unchecked(this.fRec0_1[<i32>(0)]) + unchecked(this.fRec0_2[<i32>(0)])))));
        outputs[<i32>(1)] = <f32>((fTemp0 + (this.fSlow0 * (unchecked(this.fRec0_1[<i32>(0)]) - unchecked(this.fRec0_2[<i32>(0)])))));
        this.fRec2 = fRecCur2;
        unchecked(this.fRec1[<i32>(1)] = unchecked(this.fRec1[<i32>(0)]));
        unchecked(this.fRec1_1[<i32>(1)] = unchecked(this.fRec1_1[<i32>(0)]));
        this.fRec3 = fRecCur3;
        unchecked(this.fRec4[<i32>(1)] = unchecked(this.fRec4[<i32>(0)]));
        unchecked(this.fRec4_1[<i32>(1)] = unchecked(this.fRec4_1[<i32>(0)]));
        this.fRec6 = fRecCur6;
        unchecked(this.fRec5[<i32>(1)] = unchecked(this.fRec5[<i32>(0)]));
        unchecked(this.fRec5_1[<i32>(1)] = unchecked(this.fRec5_1[<i32>(0)]));
        this.fRec7 = fRecCur7;
        unchecked(this.fRec8[<i32>(1)] = unchecked(this.fRec8[<i32>(0)]));
        unchecked(this.fRec8_1[<i32>(1)] = unchecked(this.fRec8_1[<i32>(0)]));
        this.fRec9 = fRecCur9;
        unchecked(this.fRec10[<i32>(1)] = unchecked(this.fRec10[<i32>(0)]));
        unchecked(this.fRec10_1[<i32>(1)] = unchecked(this.fRec10_1[<i32>(0)]));
        this.fRec11 = fRecCur11;
        unchecked(this.fRec12[<i32>(1)] = unchecked(this.fRec12[<i32>(0)]));
        unchecked(this.fRec12_1[<i32>(1)] = unchecked(this.fRec12_1[<i32>(0)]));
        this.fRec13 = fRecCur13;
        unchecked(this.fRec14[<i32>(1)] = unchecked(this.fRec14[<i32>(0)]));
        unchecked(this.fRec14_1[<i32>(1)] = unchecked(this.fRec14_1[<i32>(0)]));
        this.fRec16 = fRecCur16;
        unchecked(this.fRec15[<i32>(1)] = unchecked(this.fRec15[<i32>(0)]));
        unchecked(this.fRec15_1[<i32>(1)] = unchecked(this.fRec15_1[<i32>(0)]));
        unchecked(this.fRec0[<i32>(1)] = unchecked(this.fRec0[<i32>(0)]));
        unchecked(this.fRec0_1[<i32>(1)] = unchecked(this.fRec0_1[<i32>(0)]));
        unchecked(this.fRec0_2[<i32>(1)] = unchecked(this.fRec0_2[<i32>(0)]));
        unchecked(this.fRec0_3[<i32>(1)] = unchecked(this.fRec0_3[<i32>(0)]));
        unchecked(this.fRec0_4[<i32>(1)] = unchecked(this.fRec0_4[<i32>(0)]));
        unchecked(this.fRec0_5[<i32>(1)] = unchecked(this.fRec0_5[<i32>(0)]));
        unchecked(this.fRec0_6[<i32>(1)] = unchecked(this.fRec0_6[<i32>(0)]));
        unchecked(this.fRec0_7[<i32>(1)] = unchecked(this.fRec0_7[<i32>(0)]));
        this.fIOTA = (this.fIOTA + <i32>(1));
    }
    compute(count: i32, inputs: Array<StaticArray<f32>>, outputs: Array<StaticArray<f32>>): void {
    }
}

export class Amigaroom {
    signal: StereoSignal = new StereoSignal();
    readonly dsp: AmigaroomDsp = new AmigaroomDsp();
    private fin: StaticArray<f32> = new StaticArray<f32>(2);
    private fout: StaticArray<f32> = new StaticArray<f32>(2);
    private _paramsDirty: bool = true;

    private _damping: f32 = <f32>(6000);
    /** damping [init: 6000, min: 1500, max: 16000, step: 1] */
    get damping(): f32 { return this._damping; }
    set damping(value: f32) { this._damping = value; this._paramsDirty = true; }
    private _decay: f32 = <f32>(1.6);
    /** decay [init: 1.6, min: 0.3, max: 8, step: 0.01] */
    get decay(): f32 { return this._decay; }
    set decay(value: f32) { this._decay = value; this._paramsDirty = true; }
    private _predelay: f32 = <f32>(20);
    /** predelay [init: 20, min: 0, max: 100, step: 1] */
    get predelay(): f32 { return this._predelay; }
    set predelay(value: f32) { this._predelay = value; this._paramsDirty = true; }
    private _wet: f32 = <f32>(0.12);
    /** wet [init: 0.12, min: 0, max: 1, step: 0.01] */
    get wet(): f32 { return this._wet; }
    set wet(value: f32) { this._wet = value; this._paramsDirty = true; }

    constructor() {
        this.dsp.init(<i32>SAMPLERATE);
    }

    process(inL: f32, inR: f32): void {
        if (this._paramsDirty) {
            this._paramsDirty = false;
            this.dsp.fHslider2 = this._damping;
            this.dsp.fHslider1 = this._decay;
            this.dsp.fHslider0 = this._predelay;
            this.dsp.fHslider3 = this._wet;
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

const amigaroom: Amigaroom = new Amigaroom();

export function initializeMidiSynth(): void {
}

export function postprocess(): void {
    amigaroom.process(outputline.left, outputline.right);
    outputline.left = amigaroom.signal.left;
    outputline.right = amigaroom.signal.right;
}
