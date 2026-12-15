// Faust-generated Mpiano
// Auto-transpiled from Faust DSP by faust2as.js (AS backend, native control/frame)
// Source: mpiano.dsp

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

export class MpianoDsp {
    fSampleRate: i32;
    fVec7: StaticArray<f32> = new StaticArray<f32>(2);
    fVec157: StaticArray<f32> = new StaticArray<f32>(2);
    fVec23115: StaticArray<f32> = new StaticArray<f32>(2);
    fVec23148: StaticArray<f32> = new StaticArray<f32>(2);
    fVec24144: StaticArray<f32> = new StaticArray<f32>(2);
    fVec24177: StaticArray<f32> = new StaticArray<f32>(2);
    fVec25199: StaticArray<f32> = new StaticArray<f32>(2);
    fVec25313: StaticArray<f32> = new StaticArray<f32>(2);
    fButton4: f32;
    fSlow0: f32;
    fButton0: f32;
    fSlow1: f32;
    fConst0: f32;
    fConst1: f32;
    fConst2: f32;
    fConst3: f32;
    fConst4: f32;
    fConst5: f32;
    fConst7: f32;
    fConst8: f32;
    fHslider1: f32;
    fSlow2: f32;
    fSlow3: f32;
    iConst0: i32;
    fConst10: f32;
    fConst11: f32;
    fHslider7: f32;
    fSlow4: f32;
    fConst12: f32;
    fHslider2: f32;
    fHslider3: f32;
    fConst13: f32;
    fSlow5: f32;
    fSlow6: f32;
    fSlow7: f32;
    fSlow8: f32;
    fSlow9: f32;
    fSlow10: f32;
    fSlow11: f32;
    fSlow12: f32;
    iConst1: i32;
    fConst15: f32;
    fConst16: f32;
    fConst18: f32;
    fConst19: f32;
    fConst20: f32;
    fSlow13: f32;
    fSlow14: f32;
    fHslider6: f32;
    fSlow15: f32;
    fSlow16: f32;
    fSlow17: f32;
    fSlow18: f32;
    fSlow19: f32;
    fSlow20: f32;
    fHslider5: f32;
    fSlow21: f32;
    fSlow22: f32;
    fSlow23: f32;
    fConst22: f32;
    fConst23: f32;
    fSlow24: f32;
    fSlow25: f32;
    fConst24: f32;
    fSlow26: f32;
    fSlow27: f32;
    fSlow28: f32;
    fSlow29: f32;
    fConst26: f32;
    fSlow30: f32;
    fConst27: f32;
    fSlow31: f32;
    fSlow32: f32;
    fSlow33: f32;
    fSlow34: f32;
    fConst28: f32;
    fSlow35: f32;
    fSlow36: f32;
    fSlow37: f32;
    fSlow38: f32;
    fConst29: f32;
    fSlow39: f32;
    fRec0: StaticArray<f32> = new StaticArray<f32>(16384);
    fRec0_1: StaticArray<f32> = new StaticArray<f32>(2);
    fIOTA: i32;
    fRec1: f32;
    iRec2: StaticArray<i32> = new StaticArray<i32>(2);
    fRec2_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec3: StaticArray<f32> = new StaticArray<f32>(512);
    fRec3_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec7: StaticArray<f32> = new StaticArray<f32>(16384);
    fRec7_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec8: StaticArray<f32> = new StaticArray<f32>(512);
    fRec8_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11_3: StaticArray<f32> = new StaticArray<f32>(2);
    iRec12: StaticArray<i32> = new StaticArray<i32>(2);
    iRec12_1: StaticArray<i32> = new StaticArray<i32>(2);
    fRec13: f32;
    fRec14: f32;
    fRec15: f32;
    fRec16: f32;
    fRec17: f32;
    fRec18: f32;
    fRec19: f32;
    iRec20: i32;
    fRec21: f32;
    fRec22: f32;
    fRec23: f32;
    fRec24: f32;
    fRec25: f32;
    fRec26: f32;
    fRec27: f32;
    fRec28: f32;
    fRec29: f32;
    fRec30: f32;
    fRec31: f32;
    fRec32: f32;
    fRec33: f32;
    fRec34: f32;
    fRec35: f32;
    fRec36: f32;
    fRec37: f32;
    fRec38: f32;
    fRec39: f32;
    fRec40: f32;
    fRec41: f32;
    fRec42: f32;
    fRec43: f32;
    fRec44: f32;
    fRec45: f32;
    fRec46: f32;
    fRec47: f32;
    fRec48: f32;
    fRec49: f32;
    fRec50: f32;
    fRec51: f32;
    fRec52: f32;
    fRec53: f32;
    fRec54: f32;
    fRec55: f32;
    fRec56: f32;
    fRec57: f32;
    fRec58: f32;
    fRec59: f32;
    fRec60: f32;
    fRec61: f32;
    fRec62: f32;
    fRec63: f32;
    fRec64: f32;
    fRec65: f32;
    fRec66: f32;
    fRec67: f32;
    fRec68: f32;
    fRec69: f32;
    fRec70: f32;
    fRec71: f32;
    fRec72: f32;
    fRec73: f32;
    fRec74: f32;
    fRec75: f32;
    fRec76: f32;
    fRec77: f32;
    fRec78: f32;
    fRec79: f32;
    fRec80: f32;
    fRec81: f32;
    fRec82: f32;
    fRec83: f32;
    fRec84: f32;
    fRec85: f32;
    fRec86: f32;
    fRec87: f32;
    fRec88: f32;
    fRec89: f32;
    fRec90: f32;
    fRec91: f32;
    fRec92: f32;
    fRec93: f32;
    fRec94: f32;
    fRec95: f32;
    fRec96: f32;
    fRec97: f32;
    fRec98: f32;
    fRec99: f32;
    fRec100: f32;
    fRec101: f32;
    fRec102: f32;
    fRec103: f32;
    fRec104: f32;
    fRec105: f32;
    fRec106: f32;
    fRec107: f32;
    fRec108: f32;
    fRec109: f32;
    fRec110: f32;
    fRec111: f32;
    fRec112: f32;
    fRec113: f32;
    fRec114: f32;
    fRec115: f32;
    fRec116: f32;
    fRec117: f32;
    fRec118: f32;
    fRec119: f32;
    fRec120: f32;
    fRec121: f32;
    fRec122: f32;
    fRec123: f32;
    fRec124: f32;
    fRec125: f32;
    fRec126: f32;
    fRec127: f32;
    fRec128: f32;
    fRec129: f32;
    fRec130: f32;
    fRec131: f32;
    fRec132: f32;
    fRec133: f32;
    fRec134: f32;
    fRec135: f32;
    fRec136: f32;
    fRec137: f32;
    fRec138: f32;
    fRec139: f32;
    fRec140: f32;
    fRec141: f32;
    fRec142: f32;
    fRec143: f32;
    fRec144: f32;
    fRec145: f32;
    fRec146: f32;
    fRec147: f32;
    fRec148: f32;
    fRec149: f32;
    fRec150: f32;
    fRec151: f32;
    fRec152: f32;
    fRec153: f32;
    fRec154: f32;
    fRec155: f32;
    fRec156: f32;
    fRec157: f32;
    fRec158: f32;
    fRec159: f32;
    fRec160: f32;
    fRec161: f32;
    fRec162: f32;
    fRec163: f32;
    fRec164: f32;
    fRec165: f32;
    fRec166: f32;
    fRec167: f32;
    fRec168: f32;
    fRec169: f32;
    fRec170: f32;
    fRec171: f32;
    fRec172: f32;
    fRec173: f32;
    fRec174: f32;
    fRec175: f32;
    fRec176: f32;
    iRec177: i32;
    fRec178: f32;
    fRec179: f32;
    fRec180: f32;
    fRec181: f32;
    fRec182: f32;
    fRec183: f32;
    fRec184: f32;
    fRec185: f32;
    fRec186: f32;
    fRec187: f32;
    fRec188: f32;
    fRec189: f32;
    fRec190: f32;
    fRec191: f32;

    getSampleRate(): i32 {
        return this.fSampleRate;
    }
    getNumInputs(): i32 {
        return 0;
    }
    getNumOutputs(): i32 {
        return 2;
    }
    metadata(m: usize): void {
    }
    buildUserInterface(ui_interface: usize): void {
        // ui openbox mpiano
        // ui slider damping
        // ui slider dispersion
        // ui slider freq
        // ui slider gain
        // ui button gate
        // ui slider hammer_tone
        // ui slider hf_loss
        // ui button preroll
        // ui closebox
    }
    static classInit(sample_rate: i32): void {
    }
    instanceResetUserInterface(): void {
        this.fButton4 = 0.0;
        this.fButton0 = 0.0;
        this.fHslider1 = 261.6300048828125;
        this.fHslider7 = 1.0;
        this.fHslider2 = 0.800000011920929;
        this.fHslider3 = 1.0;
        this.fHslider6 = 1.0;
        this.fHslider5 = 0.0;
    }
    instanceClear(): void {
        for (let lDelay0: i32 = 0; lDelay0 < <i32>(2); lDelay0 = lDelay0 + 1) {
            unchecked(this.fVec7[lDelay0] = 0.0);
        }
        for (let lDelay1: i32 = 0; lDelay1 < <i32>(2); lDelay1 = lDelay1 + 1) {
            unchecked(this.fVec157[lDelay1] = 0.0);
        }
        for (let lDelay2: i32 = 0; lDelay2 < <i32>(2); lDelay2 = lDelay2 + 1) {
            unchecked(this.fVec23115[lDelay2] = 0.0);
        }
        for (let lDelay3: i32 = 0; lDelay3 < <i32>(2); lDelay3 = lDelay3 + 1) {
            unchecked(this.fVec23148[lDelay3] = 0.0);
        }
        for (let lDelay4: i32 = 0; lDelay4 < <i32>(2); lDelay4 = lDelay4 + 1) {
            unchecked(this.fVec24144[lDelay4] = 0.0);
        }
        for (let lDelay5: i32 = 0; lDelay5 < <i32>(2); lDelay5 = lDelay5 + 1) {
            unchecked(this.fVec24177[lDelay5] = 0.0);
        }
        for (let lDelay6: i32 = 0; lDelay6 < <i32>(2); lDelay6 = lDelay6 + 1) {
            unchecked(this.fVec25199[lDelay6] = 0.0);
        }
        for (let lDelay7: i32 = 0; lDelay7 < <i32>(2); lDelay7 = lDelay7 + 1) {
            unchecked(this.fVec25313[lDelay7] = 0.0);
        }
        for (let lRec8: i32 = 0; lRec8 < <i32>(16384); lRec8 = lRec8 + 1) {
            unchecked(this.fRec0[lRec8] = 0.0);
        }
        for (let lRec9: i32 = 0; lRec9 < <i32>(2); lRec9 = lRec9 + 1) {
            unchecked(this.fRec0_1[lRec9] = 0.0);
        }
        this.fIOTA = <i32>(0);
        this.fRec1 = 0.0;
        for (let lRec10: i32 = 0; lRec10 < <i32>(2); lRec10 = lRec10 + 1) {
            unchecked(this.iRec2[lRec10] = <i32>(0));
        }
        for (let lRec11: i32 = 0; lRec11 < <i32>(2); lRec11 = lRec11 + 1) {
            unchecked(this.fRec2_1[lRec11] = 0.0);
        }
        for (let lRec12: i32 = 0; lRec12 < <i32>(512); lRec12 = lRec12 + 1) {
            unchecked(this.fRec3[lRec12] = 0.0);
        }
        for (let lRec13: i32 = 0; lRec13 < <i32>(2); lRec13 = lRec13 + 1) {
            unchecked(this.fRec3_1[lRec13] = 0.0);
        }
        for (let lRec14: i32 = 0; lRec14 < <i32>(2); lRec14 = lRec14 + 1) {
            unchecked(this.fRec4[lRec14] = 0.0);
        }
        for (let lRec15: i32 = 0; lRec15 < <i32>(2); lRec15 = lRec15 + 1) {
            unchecked(this.fRec4_1[lRec15] = 0.0);
        }
        for (let lRec16: i32 = 0; lRec16 < <i32>(2); lRec16 = lRec16 + 1) {
            unchecked(this.fRec4_2[lRec16] = 0.0);
        }
        for (let lRec17: i32 = 0; lRec17 < <i32>(2); lRec17 = lRec17 + 1) {
            unchecked(this.fRec4_3[lRec17] = 0.0);
        }
        for (let lRec18: i32 = 0; lRec18 < <i32>(2); lRec18 = lRec18 + 1) {
            unchecked(this.fRec5[lRec18] = 0.0);
        }
        for (let lRec19: i32 = 0; lRec19 < <i32>(2); lRec19 = lRec19 + 1) {
            unchecked(this.fRec5_1[lRec19] = 0.0);
        }
        for (let lRec20: i32 = 0; lRec20 < <i32>(2); lRec20 = lRec20 + 1) {
            unchecked(this.fRec5_2[lRec20] = 0.0);
        }
        for (let lRec21: i32 = 0; lRec21 < <i32>(2); lRec21 = lRec21 + 1) {
            unchecked(this.fRec5_3[lRec21] = 0.0);
        }
        for (let lRec22: i32 = 0; lRec22 < <i32>(2); lRec22 = lRec22 + 1) {
            unchecked(this.fRec6[lRec22] = 0.0);
        }
        for (let lRec23: i32 = 0; lRec23 < <i32>(2); lRec23 = lRec23 + 1) {
            unchecked(this.fRec6_1[lRec23] = 0.0);
        }
        for (let lRec24: i32 = 0; lRec24 < <i32>(2); lRec24 = lRec24 + 1) {
            unchecked(this.fRec6_2[lRec24] = 0.0);
        }
        for (let lRec25: i32 = 0; lRec25 < <i32>(2); lRec25 = lRec25 + 1) {
            unchecked(this.fRec6_3[lRec25] = 0.0);
        }
        for (let lRec26: i32 = 0; lRec26 < <i32>(16384); lRec26 = lRec26 + 1) {
            unchecked(this.fRec7[lRec26] = 0.0);
        }
        for (let lRec27: i32 = 0; lRec27 < <i32>(2); lRec27 = lRec27 + 1) {
            unchecked(this.fRec7_1[lRec27] = 0.0);
        }
        for (let lRec28: i32 = 0; lRec28 < <i32>(512); lRec28 = lRec28 + 1) {
            unchecked(this.fRec8[lRec28] = 0.0);
        }
        for (let lRec29: i32 = 0; lRec29 < <i32>(2); lRec29 = lRec29 + 1) {
            unchecked(this.fRec8_1[lRec29] = 0.0);
        }
        for (let lRec30: i32 = 0; lRec30 < <i32>(2); lRec30 = lRec30 + 1) {
            unchecked(this.fRec9[lRec30] = 0.0);
        }
        for (let lRec31: i32 = 0; lRec31 < <i32>(2); lRec31 = lRec31 + 1) {
            unchecked(this.fRec9_1[lRec31] = 0.0);
        }
        for (let lRec32: i32 = 0; lRec32 < <i32>(2); lRec32 = lRec32 + 1) {
            unchecked(this.fRec9_2[lRec32] = 0.0);
        }
        for (let lRec33: i32 = 0; lRec33 < <i32>(2); lRec33 = lRec33 + 1) {
            unchecked(this.fRec9_3[lRec33] = 0.0);
        }
        for (let lRec34: i32 = 0; lRec34 < <i32>(2); lRec34 = lRec34 + 1) {
            unchecked(this.fRec10[lRec34] = 0.0);
        }
        for (let lRec35: i32 = 0; lRec35 < <i32>(2); lRec35 = lRec35 + 1) {
            unchecked(this.fRec10_1[lRec35] = 0.0);
        }
        for (let lRec36: i32 = 0; lRec36 < <i32>(2); lRec36 = lRec36 + 1) {
            unchecked(this.fRec10_2[lRec36] = 0.0);
        }
        for (let lRec37: i32 = 0; lRec37 < <i32>(2); lRec37 = lRec37 + 1) {
            unchecked(this.fRec10_3[lRec37] = 0.0);
        }
        for (let lRec38: i32 = 0; lRec38 < <i32>(2); lRec38 = lRec38 + 1) {
            unchecked(this.fRec11[lRec38] = 0.0);
        }
        for (let lRec39: i32 = 0; lRec39 < <i32>(2); lRec39 = lRec39 + 1) {
            unchecked(this.fRec11_1[lRec39] = 0.0);
        }
        for (let lRec40: i32 = 0; lRec40 < <i32>(2); lRec40 = lRec40 + 1) {
            unchecked(this.fRec11_2[lRec40] = 0.0);
        }
        for (let lRec41: i32 = 0; lRec41 < <i32>(2); lRec41 = lRec41 + 1) {
            unchecked(this.fRec11_3[lRec41] = 0.0);
        }
        for (let lRec42: i32 = 0; lRec42 < <i32>(2); lRec42 = lRec42 + 1) {
            unchecked(this.iRec12[lRec42] = <i32>(0));
        }
        for (let lRec43: i32 = 0; lRec43 < <i32>(2); lRec43 = lRec43 + 1) {
            unchecked(this.iRec12_1[lRec43] = <i32>(0));
        }
        this.fRec13 = 0.0;
        this.fRec14 = 0.0;
        this.fRec15 = 0.0;
        this.fRec16 = 0.0;
        this.fRec17 = 0.0;
        this.fRec18 = 0.0;
        this.fRec19 = 0.0;
        this.iRec20 = <i32>(0);
        this.fRec21 = 0.0;
        this.fRec22 = 0.0;
        this.fRec23 = 0.0;
        this.fRec24 = 0.0;
        this.fRec25 = 0.0;
        this.fRec26 = 0.0;
        this.fRec27 = 0.0;
        this.fRec28 = 0.0;
        this.fRec29 = 0.0;
        this.fRec30 = 0.0;
        this.fRec31 = 0.0;
        this.fRec32 = 0.0;
        this.fRec33 = 0.0;
        this.fRec34 = 0.0;
        this.fRec35 = 0.0;
        this.fRec36 = 0.0;
        this.fRec37 = 0.0;
        this.fRec38 = 0.0;
        this.fRec39 = 0.0;
        this.fRec40 = 0.0;
        this.fRec41 = 0.0;
        this.fRec42 = 0.0;
        this.fRec43 = 0.0;
        this.fRec44 = 0.0;
        this.fRec45 = 0.0;
        this.fRec46 = 0.0;
        this.fRec47 = 0.0;
        this.fRec48 = 0.0;
        this.fRec49 = 0.0;
        this.fRec50 = 0.0;
        this.fRec51 = 0.0;
        this.fRec52 = 0.0;
        this.fRec53 = 0.0;
        this.fRec54 = 0.0;
        this.fRec55 = 0.0;
        this.fRec56 = 0.0;
        this.fRec57 = 0.0;
        this.fRec58 = 0.0;
        this.fRec59 = 0.0;
        this.fRec60 = 0.0;
        this.fRec61 = 0.0;
        this.fRec62 = 0.0;
        this.fRec63 = 0.0;
        this.fRec64 = 0.0;
        this.fRec65 = 0.0;
        this.fRec66 = 0.0;
        this.fRec67 = 0.0;
        this.fRec68 = 0.0;
        this.fRec69 = 0.0;
        this.fRec70 = 0.0;
        this.fRec71 = 0.0;
        this.fRec72 = 0.0;
        this.fRec73 = 0.0;
        this.fRec74 = 0.0;
        this.fRec75 = 0.0;
        this.fRec76 = 0.0;
        this.fRec77 = 0.0;
        this.fRec78 = 0.0;
        this.fRec79 = 0.0;
        this.fRec80 = 0.0;
        this.fRec81 = 0.0;
        this.fRec82 = 0.0;
        this.fRec83 = 0.0;
        this.fRec84 = 0.0;
        this.fRec85 = 0.0;
        this.fRec86 = 0.0;
        this.fRec87 = 0.0;
        this.fRec88 = 0.0;
        this.fRec89 = 0.0;
        this.fRec90 = 0.0;
        this.fRec91 = 0.0;
        this.fRec92 = 0.0;
        this.fRec93 = 0.0;
        this.fRec94 = 0.0;
        this.fRec95 = 0.0;
        this.fRec96 = 0.0;
        this.fRec97 = 0.0;
        this.fRec98 = 0.0;
        this.fRec99 = 0.0;
        this.fRec100 = 0.0;
        this.fRec101 = 0.0;
        this.fRec102 = 0.0;
        this.fRec103 = 0.0;
        this.fRec104 = 0.0;
        this.fRec105 = 0.0;
        this.fRec106 = 0.0;
        this.fRec107 = 0.0;
        this.fRec108 = 0.0;
        this.fRec109 = 0.0;
        this.fRec110 = 0.0;
        this.fRec111 = 0.0;
        this.fRec112 = 0.0;
        this.fRec113 = 0.0;
        this.fRec114 = 0.0;
        this.fRec115 = 0.0;
        this.fRec116 = 0.0;
        this.fRec117 = 0.0;
        this.fRec118 = 0.0;
        this.fRec119 = 0.0;
        this.fRec120 = 0.0;
        this.fRec121 = 0.0;
        this.fRec122 = 0.0;
        this.fRec123 = 0.0;
        this.fRec124 = 0.0;
        this.fRec125 = 0.0;
        this.fRec126 = 0.0;
        this.fRec127 = 0.0;
        this.fRec128 = 0.0;
        this.fRec129 = 0.0;
        this.fRec130 = 0.0;
        this.fRec131 = 0.0;
        this.fRec132 = 0.0;
        this.fRec133 = 0.0;
        this.fRec134 = 0.0;
        this.fRec135 = 0.0;
        this.fRec136 = 0.0;
        this.fRec137 = 0.0;
        this.fRec138 = 0.0;
        this.fRec139 = 0.0;
        this.fRec140 = 0.0;
        this.fRec141 = 0.0;
        this.fRec142 = 0.0;
        this.fRec143 = 0.0;
        this.fRec144 = 0.0;
        this.fRec145 = 0.0;
        this.fRec146 = 0.0;
        this.fRec147 = 0.0;
        this.fRec148 = 0.0;
        this.fRec149 = 0.0;
        this.fRec150 = 0.0;
        this.fRec151 = 0.0;
        this.fRec152 = 0.0;
        this.fRec153 = 0.0;
        this.fRec154 = 0.0;
        this.fRec155 = 0.0;
        this.fRec156 = 0.0;
        this.fRec157 = 0.0;
        this.fRec158 = 0.0;
        this.fRec159 = 0.0;
        this.fRec160 = 0.0;
        this.fRec161 = 0.0;
        this.fRec162 = 0.0;
        this.fRec163 = 0.0;
        this.fRec164 = 0.0;
        this.fRec165 = 0.0;
        this.fRec166 = 0.0;
        this.fRec167 = 0.0;
        this.fRec168 = 0.0;
        this.fRec169 = 0.0;
        this.fRec170 = 0.0;
        this.fRec171 = 0.0;
        this.fRec172 = 0.0;
        this.fRec173 = 0.0;
        this.fRec174 = 0.0;
        this.fRec175 = 0.0;
        this.fRec176 = 0.0;
        this.iRec177 = <i32>(0);
        this.fRec178 = 0.0;
        this.fRec179 = 0.0;
        this.fRec180 = 0.0;
        this.fRec181 = 0.0;
        this.fRec182 = 0.0;
        this.fRec183 = 0.0;
        this.fRec184 = 0.0;
        this.fRec185 = 0.0;
        this.fRec186 = 0.0;
        this.fRec187 = 0.0;
        this.fRec188 = 0.0;
        this.fRec189 = 0.0;
        this.fRec190 = 0.0;
        this.fRec191 = 0.0;
    }
    instanceConstants(sample_rate: i32): void {
        this.fSampleRate = sample_rate;
        this.fConst0 = min<f32>(192000.0, max<f32>(1.0, <f32>(this.fSampleRate)));
        this.fConst1 = (0.019999999552965164 / this.fConst0);
        this.fConst2 = (0.0005000000237487257 + this.fConst1);
        this.fConst3 = (1.0 / max<f32>(1.0, (this.fConst0 * 0.0010000000474974513)));
        this.fConst4 = (1.0 / max<f32>(1.0, this.fConst0));
        this.fConst5 = (1.0 / max<f32>(1.0, (this.fConst0 * 3.0)));
        let fConst6: f32 = (this.fConst0 * 0.0015384615398943424);
        this.fConst7 = (1.0 - fConst6);
        this.fConst8 = (1.0 + fConst6);
        this.iConst0 = max<i32>(<i32>(1), <i32>(fConst6));
        let fConst9: f32 = max<f32>(0.0, (fConst6 - <f32>(this.iConst0)));
        this.fConst10 = (1.0 - fConst9);
        this.fConst11 = (1.0 + fConst9);
        this.fConst12 = (6.2831854820251465 / this.fConst0);
        this.fConst13 = ((this.fConst0 * 0.5) - 1000.0);
        this.iConst1 = min<i32>(<i32>(8192), max<i32>(<i32>(0), (this.iConst0 - <i32>(1))));
        let fConst14: f32 = (this.fConst12 * min<f32>(100.0, this.fConst13));
        this.fConst15 = Mathf.cos(fConst14);
        this.fConst16 = (this.fConst15 + 1.0);
        let fConst17: f32 = (0.7071067690849304 * Mathf.sin(fConst14));
        this.fConst18 = (1.0 - fConst17);
        this.fConst19 = (fConst17 + 1.0);
        this.fConst20 = (this.fConst0 * 0.15915493667125702);
        let fConst21: f32 = (this.fConst12 * min<f32>(18000.0, this.fConst13));
        this.fConst22 = Mathf.cos(fConst21);
        this.fConst23 = (1.0 - this.fConst22);
        this.fConst24 = (12.566370964050293 / this.fConst0);
        let fConst25: f32 = (0.7071067690849304 * Mathf.sin(fConst21));
        this.fConst26 = (1.0 - fConst25);
        this.fConst27 = (fConst25 + 1.0);
        this.fConst28 = Mathf.pow(this.fConst27, 2.0);
        this.fConst29 = Mathf.pow(this.fConst23, 2.0);
    }
    instanceInit(sample_rate: i32): void {
        this.instanceConstants(sample_rate);
        this.instanceResetUserInterface();
        this.instanceClear();
    }
    init(sample_rate: i32): void {
        MpianoDsp.classInit(sample_rate);
        this.instanceInit(sample_rate);
    }
    control(): void {
        this.fSlow0 = <f32>(this.fButton4);
        this.fSlow1 = <f32>(this.fButton0);
        this.fSlow2 = <f32>(this.fHslider1);
        this.fSlow3 = (0.6931471824645996 / Mathf.log(this.fSlow2));
        this.fSlow4 = Mathf.pow(100.0, (<f32>(this.fHslider7) + -1.0));
        this.fSlow5 = (this.fConst12 * min<f32>(((<f32>(this.fHslider2) * <f32>(this.fHslider3)) * (Mathf.pow(this.fSlow2, 0.800000011920929) + 2500.0)), this.fConst13));
        this.fSlow6 = Mathf.cos(this.fSlow5);
        this.fSlow7 = (0.7071067690849304 * Mathf.sin(this.fSlow5));
        this.fSlow8 = (this.fSlow7 + 1.0);
        this.fSlow9 = ((1.0 - this.fSlow6) / this.fSlow8);
        this.fSlow10 = (0.5 * this.fSlow9);
        this.fSlow11 = (-2.0 * (this.fSlow6 / this.fSlow8));
        this.fSlow12 = ((1.0 - this.fSlow7) / this.fSlow8);
        this.fSlow13 = (this.fConst12 * this.fSlow2);
        this.fSlow14 = Mathf.sin(this.fSlow13);
        this.fSlow15 = Mathf.log(max<f32>((0.000029999999242136255 * <f32>(this.fHslider6)), 0.0000009999999974752427));
        this.fSlow16 = Mathf.exp((Mathf.exp(((0.08087892085313797 * this.fSlow15) + 1.9567221403121948)) - (17.312339782714844 * (Mathf.log((0.03852593153715134 * this.fSlow2)) * Mathf.exp((-1.0 * ((this.fSlow15 * ((0.0017900000093504786 * this.fSlow15) + 0.02329999953508377)) + 2.930000066757202)))))));
        this.fSlow17 = (1.0 - this.fSlow16);
        this.fSlow18 = (this.fSlow16 + 1.0);
        this.fSlow19 = Mathf.cos(this.fSlow13);
        this.fSlow20 = (this.fConst20 * ((Mathf.atan((this.fSlow14 / ((this.fSlow17 / this.fSlow18) + this.fSlow19))) - Mathf.atan((this.fSlow14 / (this.fSlow19 + (this.fSlow18 / this.fSlow17))))) / this.fSlow2));
        this.fSlow21 = (<f32>(this.fHslider5) / this.fSlow2);
        this.fSlow22 = (28.51658058166504 * this.fSlow21);
        this.fSlow23 = ((this.fSlow22 > 0.0000009999999974752427) ? (0.5 * (((57.03316116333008 * this.fSlow21) + (1.0 - Mathf.sqrt(((114.06632232666016 * this.fSlow21) + 1.0)))) / max<f32>(this.fSlow22, 0.0000009999999974752427))) : 0.0);
        this.fSlow24 = (-1.0 * this.fSlow13);
        this.fSlow25 = Mathf.sin(this.fSlow24);
        this.fSlow26 = (-1.0 * (this.fConst24 * this.fSlow2));
        this.fSlow27 = Mathf.sin(this.fSlow26);
        this.fSlow28 = (this.fSlow25 + (0.5 * this.fSlow27));
        this.fSlow29 = Mathf.cos(this.fSlow26);
        this.fSlow30 = Mathf.cos(this.fSlow24);
        this.fSlow31 = ((((this.fSlow29 * this.fConst26) - ((2.0 * this.fSlow30) * this.fConst22)) / this.fConst27) + 1.0);
        this.fSlow32 = (this.fSlow30 + (0.5 * (this.fSlow29 + 1.0)));
        this.fSlow33 = ((this.fSlow27 * this.fConst26) - ((2.0 * this.fSlow25) * this.fConst22));
        this.fSlow34 = ((this.fSlow28 * this.fSlow31) - ((this.fSlow32 * this.fSlow33) / this.fConst27));
        this.fSlow35 = (Mathf.pow(this.fSlow31, 2.0) + (Mathf.pow(this.fSlow33, 2.0) / this.fConst28));
        this.fSlow36 = (this.fConst27 * this.fSlow35);
        this.fSlow37 = ((this.fSlow31 * this.fSlow32) + (this.fSlow28 * (this.fSlow33 / this.fConst27)));
        this.fSlow38 = ((this.fConst0 / this.fSlow2) * (1.0 - (0.15915493667125702 * (Mathf.atan2((this.fSlow14 * this.fSlow23), (1.0 - (this.fSlow19 * this.fSlow23))) - Mathf.atan2(((this.fConst23 * this.fSlow34) / this.fSlow36), ((this.fConst23 * this.fSlow37) / this.fSlow36))))));
        this.fSlow39 = ((Mathf.sqrt(((this.fSlow23 * (this.fSlow23 - (2.0 * this.fSlow19))) + 1.0)) / (1.0 - this.fSlow23)) * Mathf.pow((0.20000000298023224 / Mathf.sqrt(((this.fConst29 * (Mathf.pow(this.fSlow37, 2.0) + Mathf.pow(this.fSlow34, 2.0))) / (this.fConst28 * Mathf.pow(this.fSlow35, 2.0))))), (1.0099999904632568 / this.fSlow2)));
    }
    frame(inputs: StaticArray<f32>, outputs: StaticArray<f32>): void {
        unchecked(this.fVec7[<i32>(0)] = this.fSlow0);
        let fTemp0: f32 = unchecked(this.fVec7[<i32>(1)]);
        let iTemp0: i32 = (this.fSlow0 > fTemp0);
        let fRecCur1: f32 = (iTemp0 ? this.fSlow2 : this.fRec1);
        let fTemp1: f32 = unchecked(this.fRec4[<i32>(1)]);
        unchecked(this.fVec157[<i32>(0)] = this.fSlow1);
        let fTemp2: f32 = unchecked(this.fVec157[<i32>(1)]);
        let iTemp1: i32 = (this.fSlow1 > fTemp2);
        let iTemp2: i32 = (<i32>(1) - iTemp1);
        let fTemp3: f32 = <f32>(iTemp2);
        let iTemp3: i32 = (iTemp0 ? <i32>(1) : ((this.fSlow0 < fTemp0) ? <i32>(0) : unchecked(this.iRec2[<i32>(1)])));
        let iTemp4: i32 = (iTemp3 >= <i32>(2));
        let iTemp5: i32 = (iTemp3 >= <i32>(1));
        let fTemp4: f32 = unchecked(this.fRec2_1[<i32>(1)]);
        let fTemp5: f32 = min<f32>(1.0, (fTemp4 + this.fConst3));
        let iTemp6: i32 = (iTemp3 >= <i32>(3));
        let fTemp6: f32 = max<f32>(1.0, (fTemp4 - this.fConst4));
        let iTemp7: i32 = (<i32>(1103515245) * (unchecked(this.iRec12[<i32>(1)]) + <i32>(12345)));
        let iRecBody44: i32 = (<i32>(1103515245) * (iTemp7 + <i32>(12345)));
        let iRecBody45: i32 = iTemp7;
        unchecked(this.iRec12[<i32>(0)] = iRecBody44);
        unchecked(this.iRec12_1[<i32>(0)] = iRecBody45);
        let fTemp7: f32 = <f32>(unchecked(this.iRec12[<i32>(0)]));
        let fRecCur13: f32 = (iTemp1 ? this.fConst2 : (this.fRec13 + this.fConst1));
        let fTemp8: f32 = Mathf.pow(fRecCur13, 1.7999999523162842);
        let fTemp9: f32 = unchecked(this.fRec4_2[<i32>(1)]);
        let fTemp10: f32 = unchecked(this.fRec5[<i32>(1)]);
        let fTemp11: f32 = unchecked(this.fRec5_2[<i32>(1)]);
        let fRecCur14: f32 = (iTemp1 ? 1.0 : (0.9998999834060669 * this.fRec14));
        let fRecCur15: f32 = (iTemp1 ? this.fSlow3 : this.fRec15);
        let fRecCur16: f32 = (iTemp1 ? this.fSlow10 : this.fRec16);
        let fRecCur17: f32 = (iTemp1 ? this.fSlow9 : this.fRec17);
        let fRecCur18: f32 = (iTemp1 ? this.fSlow11 : this.fRec18);
        let fRecCur19: f32 = (iTemp1 ? this.fSlow12 : this.fRec19);
        let fRecBody46: f32 = (0.00000000023283064365386963 * (fTemp7 / fTemp8));
        let fRecBody47: f32 = (fTemp1 * fTemp3);
        let fRecBody48: f32 = ((0.00000000023283064365386963 * ((fTemp7 * fRecCur16) / fTemp8)) + (fTemp3 * (((fTemp1 * fRecCur17) + (unchecked(this.fRec4_1[<i32>(1)]) * fRecCur16)) - ((fTemp9 * fRecCur18) + (unchecked(this.fRec4_3[<i32>(1)]) * fRecCur19)))));
        let fRecBody49: f32 = (fTemp3 * fTemp9);
        unchecked(this.fRec4[<i32>(0)] = fRecBody46);
        unchecked(this.fRec4_1[<i32>(0)] = fRecBody47);
        unchecked(this.fRec4_2[<i32>(0)] = fRecBody48);
        unchecked(this.fRec4_3[<i32>(0)] = fRecBody49);
        let iRecCur20: i32 = (iTemp2 * (this.iRec20 + <i32>(1)));
        let fTemp12: f32 = <f32>((iRecCur20 >= this.iConst0));
        let iTemp12: i32 = ((this.fIOTA - (this.iConst1 + <i32>(1))) & <i32>(511));
        let fTemp13: f32 = (fTemp12 * unchecked(this.fRec3[iTemp12]));
        unchecked(this.fVec23115[<i32>(0)] = fTemp13);
        let fRecCur21: f32 = (iTemp1 ? (this.fConst10 * (fTemp13 / this.fConst11)) : ((this.fConst10 * ((fTemp13 - this.fRec21) / this.fConst11)) + unchecked(this.fVec23115[<i32>(1)])));
        let fRecBody50: f32 = fRecCur21;
        let fRecBody51: f32 = (fTemp3 * fTemp10);
        let fRecBody52: f32 = (((this.fConst16 * ((0.5 * fRecCur21) + (fTemp3 * ((0.5 * unchecked(this.fRec5_1[<i32>(1)])) - fTemp10)))) + (fTemp3 * ((2.0 * (fTemp11 * this.fConst15)) - (unchecked(this.fRec5_3[<i32>(1)]) * this.fConst18)))) / this.fConst19);
        let fRecBody53: f32 = (fTemp3 * fTemp11);
        unchecked(this.fRec5[<i32>(0)] = fRecBody50);
        unchecked(this.fRec5_1[<i32>(0)] = fRecBody51);
        unchecked(this.fRec5_2[<i32>(0)] = fRecBody52);
        unchecked(this.fRec5_3[<i32>(0)] = fRecBody53);
        let fTemp14: f32 = ((fRecCur15 * unchecked(this.fRec4_2[<i32>(0)])) + unchecked(this.fRec5_2[<i32>(0)]));
        unchecked(this.fVec23148[<i32>(0)] = fTemp14);
        let fRecCur22: f32 = (iTemp1 ? (this.fConst7 * (fTemp14 / this.fConst8)) : ((this.fConst7 * ((fTemp14 - this.fRec22) / this.fConst8)) + unchecked(this.fVec23148[<i32>(1)])));
        let fRecCur23: f32 = (iTemp1 ? (this.fConst7 * (fRecCur22 / this.fConst8)) : ((this.fConst7 * ((fRecCur22 - this.fRec23) / this.fConst8)) + this.fRec22));
        let fRecCur24: f32 = (iTemp1 ? (this.fConst7 * (fRecCur23 / this.fConst8)) : ((this.fConst7 * ((fRecCur23 - this.fRec24) / this.fConst8)) + this.fRec23));
        let fRecCur25: f32 = (iTemp1 ? (this.fConst7 * (fRecCur24 / this.fConst8)) : ((this.fConst7 * ((fRecCur24 - this.fRec25) / this.fConst8)) + this.fRec24));
        let fRecCur26: f32 = (iTemp1 ? (this.fConst7 * (fRecCur25 / this.fConst8)) : ((this.fConst7 * ((fRecCur25 - this.fRec26) / this.fConst8)) + this.fRec25));
        let fRecCur27: f32 = (iTemp1 ? (this.fConst7 * (fRecCur26 / this.fConst8)) : ((this.fConst7 * ((fRecCur26 - this.fRec27) / this.fConst8)) + this.fRec26));
        let fRecCur28: f32 = (iTemp1 ? (this.fConst7 * (fRecCur27 / this.fConst8)) : ((this.fConst7 * ((fRecCur27 - this.fRec28) / this.fConst8)) + this.fRec27));
        let fRecCur29: f32 = (iTemp1 ? (this.fConst7 * (fRecCur28 / this.fConst8)) : ((this.fConst7 * ((fRecCur28 - this.fRec29) / this.fConst8)) + this.fRec28));
        let fRecCur30: f32 = (iTemp1 ? (this.fConst7 * (fRecCur29 / this.fConst8)) : ((this.fConst7 * ((fRecCur29 - this.fRec30) / this.fConst8)) + this.fRec29));
        let fRecCur31: f32 = (iTemp1 ? (this.fConst7 * (fRecCur30 / this.fConst8)) : ((this.fConst7 * ((fRecCur30 - this.fRec31) / this.fConst8)) + this.fRec30));
        let fRecCur32: f32 = (iTemp1 ? (this.fConst7 * (fRecCur31 / this.fConst8)) : ((this.fConst7 * ((fRecCur31 - this.fRec32) / this.fConst8)) + this.fRec31));
        let fRecCur33: f32 = (iTemp1 ? (this.fConst7 * (fRecCur32 / this.fConst8)) : ((this.fConst7 * ((fRecCur32 - this.fRec33) / this.fConst8)) + this.fRec32));
        let fRecCur34: f32 = (iTemp1 ? (this.fConst7 * (fRecCur33 / this.fConst8)) : ((this.fConst7 * ((fRecCur33 - this.fRec34) / this.fConst8)) + this.fRec33));
        let fRecCur35: f32 = (iTemp1 ? (this.fConst7 * (fRecCur34 / this.fConst8)) : ((this.fConst7 * ((fRecCur34 - this.fRec35) / this.fConst8)) + this.fRec34));
        let fRecCur36: f32 = (iTemp1 ? (this.fConst7 * (fRecCur35 / this.fConst8)) : ((this.fConst7 * ((fRecCur35 - this.fRec36) / this.fConst8)) + this.fRec35));
        let fRecCur37: f32 = (iTemp1 ? (this.fConst7 * (fRecCur36 / this.fConst8)) : ((this.fConst7 * ((fRecCur36 - this.fRec37) / this.fConst8)) + this.fRec36));
        let fRecCur38: f32 = (iTemp1 ? (this.fConst7 * (fRecCur37 / this.fConst8)) : ((this.fConst7 * ((fRecCur37 - this.fRec38) / this.fConst8)) + this.fRec37));
        let fRecCur39: f32 = (iTemp1 ? (this.fConst7 * (fRecCur38 / this.fConst8)) : ((this.fConst7 * ((fRecCur38 - this.fRec39) / this.fConst8)) + this.fRec38));
        let fRecCur40: f32 = (iTemp1 ? (this.fConst7 * (fRecCur39 / this.fConst8)) : ((this.fConst7 * ((fRecCur39 - this.fRec40) / this.fConst8)) + this.fRec39));
        let fRecCur41: f32 = (iTemp1 ? (this.fConst7 * (fRecCur40 / this.fConst8)) : ((this.fConst7 * ((fRecCur40 - this.fRec41) / this.fConst8)) + this.fRec40));
        let fRecCur42: f32 = (iTemp1 ? (this.fConst7 * (fRecCur41 / this.fConst8)) : ((this.fConst7 * ((fRecCur41 - this.fRec42) / this.fConst8)) + this.fRec41));
        let fRecCur43: f32 = (iTemp1 ? (this.fConst7 * (fRecCur42 / this.fConst8)) : ((this.fConst7 * ((fRecCur42 - this.fRec43) / this.fConst8)) + this.fRec42));
        let fRecCur44: f32 = (iTemp1 ? (this.fConst7 * (fRecCur43 / this.fConst8)) : ((this.fConst7 * ((fRecCur43 - this.fRec44) / this.fConst8)) + this.fRec43));
        let fRecCur45: f32 = (iTemp1 ? (this.fConst7 * (fRecCur44 / this.fConst8)) : ((this.fConst7 * ((fRecCur44 - this.fRec45) / this.fConst8)) + this.fRec44));
        let fRecCur46: f32 = (iTemp1 ? (this.fConst7 * (fRecCur45 / this.fConst8)) : ((this.fConst7 * ((fRecCur45 - this.fRec46) / this.fConst8)) + this.fRec45));
        let fRecCur47: f32 = (iTemp1 ? (this.fConst7 * (fRecCur46 / this.fConst8)) : ((this.fConst7 * ((fRecCur46 - this.fRec47) / this.fConst8)) + this.fRec46));
        let fRecCur48: f32 = (iTemp1 ? (this.fConst7 * (fRecCur47 / this.fConst8)) : ((this.fConst7 * ((fRecCur47 - this.fRec48) / this.fConst8)) + this.fRec47));
        let fRecCur49: f32 = (iTemp1 ? (this.fConst7 * (fRecCur48 / this.fConst8)) : ((this.fConst7 * ((fRecCur48 - this.fRec49) / this.fConst8)) + this.fRec48));
        let fRecCur50: f32 = (iTemp1 ? (this.fConst7 * (fRecCur49 / this.fConst8)) : ((this.fConst7 * ((fRecCur49 - this.fRec50) / this.fConst8)) + this.fRec49));
        let fRecCur51: f32 = (iTemp1 ? (this.fConst7 * (fRecCur50 / this.fConst8)) : ((this.fConst7 * ((fRecCur50 - this.fRec51) / this.fConst8)) + this.fRec50));
        let fRecCur52: f32 = (iTemp1 ? (this.fConst7 * (fRecCur51 / this.fConst8)) : ((this.fConst7 * ((fRecCur51 - this.fRec52) / this.fConst8)) + this.fRec51));
        let fRecCur53: f32 = (iTemp1 ? (this.fConst7 * (fRecCur52 / this.fConst8)) : ((this.fConst7 * ((fRecCur52 - this.fRec53) / this.fConst8)) + this.fRec52));
        let fRecCur54: f32 = (iTemp1 ? (this.fConst7 * (fRecCur53 / this.fConst8)) : ((this.fConst7 * ((fRecCur53 - this.fRec54) / this.fConst8)) + this.fRec53));
        let fRecCur55: f32 = (iTemp1 ? (this.fConst7 * (fRecCur54 / this.fConst8)) : ((this.fConst7 * ((fRecCur54 - this.fRec55) / this.fConst8)) + this.fRec54));
        let fRecCur56: f32 = (iTemp1 ? (this.fConst7 * (fRecCur55 / this.fConst8)) : ((this.fConst7 * ((fRecCur55 - this.fRec56) / this.fConst8)) + this.fRec55));
        let fRecCur57: f32 = (iTemp1 ? (this.fConst7 * (fRecCur56 / this.fConst8)) : ((this.fConst7 * ((fRecCur56 - this.fRec57) / this.fConst8)) + this.fRec56));
        let fRecCur58: f32 = (iTemp1 ? (this.fConst7 * (fRecCur57 / this.fConst8)) : ((this.fConst7 * ((fRecCur57 - this.fRec58) / this.fConst8)) + this.fRec57));
        let fRecCur59: f32 = (iTemp1 ? (this.fConst7 * (fRecCur58 / this.fConst8)) : ((this.fConst7 * ((fRecCur58 - this.fRec59) / this.fConst8)) + this.fRec58));
        let fRecCur60: f32 = (iTemp1 ? (this.fConst7 * (fRecCur59 / this.fConst8)) : ((this.fConst7 * ((fRecCur59 - this.fRec60) / this.fConst8)) + this.fRec59));
        let fRecCur61: f32 = (iTemp1 ? (this.fConst7 * (fRecCur60 / this.fConst8)) : ((this.fConst7 * ((fRecCur60 - this.fRec61) / this.fConst8)) + this.fRec60));
        let fRecCur62: f32 = (iTemp1 ? (this.fConst7 * (fRecCur61 / this.fConst8)) : ((this.fConst7 * ((fRecCur61 - this.fRec62) / this.fConst8)) + this.fRec61));
        let fRecCur63: f32 = (iTemp1 ? (this.fConst7 * (fRecCur62 / this.fConst8)) : ((this.fConst7 * ((fRecCur62 - this.fRec63) / this.fConst8)) + this.fRec62));
        let fRecCur64: f32 = (iTemp1 ? (this.fConst7 * (fRecCur63 / this.fConst8)) : ((this.fConst7 * ((fRecCur63 - this.fRec64) / this.fConst8)) + this.fRec63));
        let fRecCur65: f32 = (iTemp1 ? (this.fConst7 * (fRecCur64 / this.fConst8)) : ((this.fConst7 * ((fRecCur64 - this.fRec65) / this.fConst8)) + this.fRec64));
        let fRecCur66: f32 = (iTemp1 ? (this.fConst7 * (fRecCur65 / this.fConst8)) : ((this.fConst7 * ((fRecCur65 - this.fRec66) / this.fConst8)) + this.fRec65));
        let fRecCur67: f32 = (iTemp1 ? (this.fConst7 * (fRecCur66 / this.fConst8)) : ((this.fConst7 * ((fRecCur66 - this.fRec67) / this.fConst8)) + this.fRec66));
        let fRecCur68: f32 = (iTemp1 ? (this.fConst7 * (fRecCur67 / this.fConst8)) : ((this.fConst7 * ((fRecCur67 - this.fRec68) / this.fConst8)) + this.fRec67));
        let fRecCur69: f32 = (iTemp1 ? (this.fConst7 * (fRecCur68 / this.fConst8)) : ((this.fConst7 * ((fRecCur68 - this.fRec69) / this.fConst8)) + this.fRec68));
        let fRecCur70: f32 = (iTemp1 ? (this.fConst7 * (fRecCur69 / this.fConst8)) : ((this.fConst7 * ((fRecCur69 - this.fRec70) / this.fConst8)) + this.fRec69));
        let fRecCur71: f32 = (iTemp1 ? (this.fConst7 * (fRecCur70 / this.fConst8)) : ((this.fConst7 * ((fRecCur70 - this.fRec71) / this.fConst8)) + this.fRec70));
        let fRecCur72: f32 = (iTemp1 ? (this.fConst7 * (fRecCur71 / this.fConst8)) : ((this.fConst7 * ((fRecCur71 - this.fRec72) / this.fConst8)) + this.fRec71));
        let fRecCur73: f32 = (iTemp1 ? (this.fConst7 * (fRecCur72 / this.fConst8)) : ((this.fConst7 * ((fRecCur72 - this.fRec73) / this.fConst8)) + this.fRec72));
        let fRecCur74: f32 = (iTemp1 ? (this.fConst7 * (fRecCur73 / this.fConst8)) : ((this.fConst7 * ((fRecCur73 - this.fRec74) / this.fConst8)) + this.fRec73));
        let fRecCur75: f32 = (iTemp1 ? (this.fConst7 * (fRecCur74 / this.fConst8)) : ((this.fConst7 * ((fRecCur74 - this.fRec75) / this.fConst8)) + this.fRec74));
        let fRecCur76: f32 = (iTemp1 ? (this.fConst7 * (fRecCur75 / this.fConst8)) : ((this.fConst7 * ((fRecCur75 - this.fRec76) / this.fConst8)) + this.fRec75));
        let fRecCur77: f32 = (iTemp1 ? (this.fConst7 * (fRecCur76 / this.fConst8)) : ((this.fConst7 * ((fRecCur76 - this.fRec77) / this.fConst8)) + this.fRec76));
        let fRecCur78: f32 = (iTemp1 ? (this.fConst7 * (fRecCur77 / this.fConst8)) : ((this.fConst7 * ((fRecCur77 - this.fRec78) / this.fConst8)) + this.fRec77));
        let fRecCur79: f32 = (iTemp1 ? (this.fConst7 * (fRecCur78 / this.fConst8)) : ((this.fConst7 * ((fRecCur78 - this.fRec79) / this.fConst8)) + this.fRec78));
        let fRecCur80: f32 = (iTemp1 ? (this.fConst7 * (fRecCur79 / this.fConst8)) : ((this.fConst7 * ((fRecCur79 - this.fRec80) / this.fConst8)) + this.fRec79));
        let fRecCur81: f32 = (iTemp1 ? (this.fConst7 * (fRecCur80 / this.fConst8)) : ((this.fConst7 * ((fRecCur80 - this.fRec81) / this.fConst8)) + this.fRec80));
        let fRecCur82: f32 = (iTemp1 ? (this.fConst7 * (fRecCur81 / this.fConst8)) : ((this.fConst7 * ((fRecCur81 - this.fRec82) / this.fConst8)) + this.fRec81));
        let fRecCur83: f32 = (iTemp1 ? (this.fConst7 * (fRecCur82 / this.fConst8)) : ((this.fConst7 * ((fRecCur82 - this.fRec83) / this.fConst8)) + this.fRec82));
        let fRecCur84: f32 = (iTemp1 ? (this.fConst7 * (fRecCur83 / this.fConst8)) : ((this.fConst7 * ((fRecCur83 - this.fRec84) / this.fConst8)) + this.fRec83));
        let fRecCur85: f32 = (iTemp1 ? (this.fConst7 * (fRecCur84 / this.fConst8)) : ((this.fConst7 * ((fRecCur84 - this.fRec85) / this.fConst8)) + this.fRec84));
        let fRecCur86: f32 = (iTemp1 ? (this.fConst7 * (fRecCur85 / this.fConst8)) : ((this.fConst7 * ((fRecCur85 - this.fRec86) / this.fConst8)) + this.fRec85));
        let fRecCur87: f32 = (iTemp1 ? (this.fConst7 * (fRecCur86 / this.fConst8)) : ((this.fConst7 * ((fRecCur86 - this.fRec87) / this.fConst8)) + this.fRec86));
        let fRecCur88: f32 = (iTemp1 ? (this.fConst7 * (fRecCur87 / this.fConst8)) : ((this.fConst7 * ((fRecCur87 - this.fRec88) / this.fConst8)) + this.fRec87));
        let fRecCur89: f32 = (iTemp1 ? (this.fConst7 * (fRecCur88 / this.fConst8)) : ((this.fConst7 * ((fRecCur88 - this.fRec89) / this.fConst8)) + this.fRec88));
        let fRecCur90: f32 = (iTemp1 ? (this.fConst7 * (fRecCur89 / this.fConst8)) : ((this.fConst7 * ((fRecCur89 - this.fRec90) / this.fConst8)) + this.fRec89));
        let fRecCur91: f32 = (iTemp1 ? (this.fConst7 * (fRecCur90 / this.fConst8)) : ((this.fConst7 * ((fRecCur90 - this.fRec91) / this.fConst8)) + this.fRec90));
        let fRecCur92: f32 = (iTemp1 ? (this.fConst7 * (fRecCur91 / this.fConst8)) : ((this.fConst7 * ((fRecCur91 - this.fRec92) / this.fConst8)) + this.fRec91));
        let fRecCur93: f32 = (iTemp1 ? (this.fConst7 * (fRecCur92 / this.fConst8)) : ((this.fConst7 * ((fRecCur92 - this.fRec93) / this.fConst8)) + this.fRec92));
        let fRecCur94: f32 = (iTemp1 ? (this.fConst7 * (fRecCur93 / this.fConst8)) : ((this.fConst7 * ((fRecCur93 - this.fRec94) / this.fConst8)) + this.fRec93));
        let fRecCur95: f32 = (iTemp1 ? (this.fConst7 * (fRecCur94 / this.fConst8)) : ((this.fConst7 * ((fRecCur94 - this.fRec95) / this.fConst8)) + this.fRec94));
        let fRecCur96: f32 = (iTemp1 ? (this.fConst7 * (fRecCur95 / this.fConst8)) : ((this.fConst7 * ((fRecCur95 - this.fRec96) / this.fConst8)) + this.fRec95));
        let fRecBody54: f32 = (fRecCur14 * fRecCur96);
        let fRecBody55: f32 = fRecCur96;
        let iTemp13: i32 = (this.fIOTA & <i32>(511));
        unchecked(this.fRec3[iTemp13] = fRecBody54);
        unchecked(this.fRec3_1[<i32>(0)] = fRecBody55);
        let fTemp15: f32 = unchecked(this.fRec6[<i32>(1)]);
        let iTemp8: i32 = (iTemp0 & ((this.fSlow2 != this.fRec1) | (unchecked(this.fRec2_1[<i32>(1)]) <= 0.0)));
        let iTemp9: i32 = (<i32>(1) - iTemp8);
        let fTemp16: f32 = <f32>(iTemp9);
        let fTemp17: f32 = unchecked(this.fRec6_2[<i32>(1)]);
        let fTemp18: f32 = <f32>(unchecked(this.iRec12_1[<i32>(0)]));
        let fTemp19: f32 = unchecked(this.fRec9[<i32>(1)]);
        let fTemp20: f32 = unchecked(this.fRec9_2[<i32>(1)]);
        let fTemp21: f32 = unchecked(this.fRec10[<i32>(1)]);
        let fTemp22: f32 = unchecked(this.fRec10_2[<i32>(1)]);
        let fRecBody56: f32 = (0.00000000023283064365386963 * (fTemp18 / fTemp8));
        let fRecBody57: f32 = (fTemp3 * fTemp19);
        let fRecBody58: f32 = ((0.00000000023283064365386963 * ((fTemp18 * fRecCur16) / fTemp8)) + (fTemp3 * (((fTemp19 * fRecCur17) + (unchecked(this.fRec9_1[<i32>(1)]) * fRecCur16)) - ((fTemp20 * fRecCur18) + (unchecked(this.fRec9_3[<i32>(1)]) * fRecCur19)))));
        let fRecBody59: f32 = (fTemp3 * fTemp20);
        unchecked(this.fRec9[<i32>(0)] = fRecBody56);
        unchecked(this.fRec9_1[<i32>(0)] = fRecBody57);
        unchecked(this.fRec9_2[<i32>(0)] = fRecBody58);
        unchecked(this.fRec9_3[<i32>(0)] = fRecBody59);
        let fTemp23: f32 = (fTemp12 * unchecked(this.fRec8[iTemp12]));
        unchecked(this.fVec24144[<i32>(0)] = fTemp23);
        let fRecCur97: f32 = (iTemp1 ? (this.fConst10 * (fTemp23 / this.fConst11)) : ((this.fConst10 * ((fTemp23 - this.fRec97) / this.fConst11)) + unchecked(this.fVec24144[<i32>(1)])));
        let fRecBody60: f32 = fRecCur97;
        let fRecBody61: f32 = (fTemp3 * fTemp21);
        let fRecBody62: f32 = (((this.fConst16 * ((0.5 * fRecCur97) + (fTemp3 * ((0.5 * unchecked(this.fRec10_1[<i32>(1)])) - fTemp21)))) + (fTemp3 * ((2.0 * (fTemp22 * this.fConst15)) - (unchecked(this.fRec10_3[<i32>(1)]) * this.fConst18)))) / this.fConst19);
        let fRecBody63: f32 = (fTemp3 * fTemp22);
        unchecked(this.fRec10[<i32>(0)] = fRecBody60);
        unchecked(this.fRec10_1[<i32>(0)] = fRecBody61);
        unchecked(this.fRec10_2[<i32>(0)] = fRecBody62);
        unchecked(this.fRec10_3[<i32>(0)] = fRecBody63);
        let fTemp24: f32 = ((fRecCur15 * unchecked(this.fRec9_2[<i32>(0)])) + unchecked(this.fRec10_2[<i32>(0)]));
        unchecked(this.fVec24177[<i32>(0)] = fTemp24);
        let fRecCur98: f32 = (iTemp1 ? (this.fConst7 * (fTemp24 / this.fConst8)) : ((this.fConst7 * ((fTemp24 - this.fRec98) / this.fConst8)) + unchecked(this.fVec24177[<i32>(1)])));
        let fRecCur99: f32 = (iTemp1 ? (this.fConst7 * (fRecCur98 / this.fConst8)) : ((this.fConst7 * ((fRecCur98 - this.fRec99) / this.fConst8)) + this.fRec98));
        let fRecCur100: f32 = (iTemp1 ? (this.fConst7 * (fRecCur99 / this.fConst8)) : ((this.fConst7 * ((fRecCur99 - this.fRec100) / this.fConst8)) + this.fRec99));
        let fRecCur101: f32 = (iTemp1 ? (this.fConst7 * (fRecCur100 / this.fConst8)) : ((this.fConst7 * ((fRecCur100 - this.fRec101) / this.fConst8)) + this.fRec100));
        let fRecCur102: f32 = (iTemp1 ? (this.fConst7 * (fRecCur101 / this.fConst8)) : ((this.fConst7 * ((fRecCur101 - this.fRec102) / this.fConst8)) + this.fRec101));
        let fRecCur103: f32 = (iTemp1 ? (this.fConst7 * (fRecCur102 / this.fConst8)) : ((this.fConst7 * ((fRecCur102 - this.fRec103) / this.fConst8)) + this.fRec102));
        let fRecCur104: f32 = (iTemp1 ? (this.fConst7 * (fRecCur103 / this.fConst8)) : ((this.fConst7 * ((fRecCur103 - this.fRec104) / this.fConst8)) + this.fRec103));
        let fRecCur105: f32 = (iTemp1 ? (this.fConst7 * (fRecCur104 / this.fConst8)) : ((this.fConst7 * ((fRecCur104 - this.fRec105) / this.fConst8)) + this.fRec104));
        let fRecCur106: f32 = (iTemp1 ? (this.fConst7 * (fRecCur105 / this.fConst8)) : ((this.fConst7 * ((fRecCur105 - this.fRec106) / this.fConst8)) + this.fRec105));
        let fRecCur107: f32 = (iTemp1 ? (this.fConst7 * (fRecCur106 / this.fConst8)) : ((this.fConst7 * ((fRecCur106 - this.fRec107) / this.fConst8)) + this.fRec106));
        let fRecCur108: f32 = (iTemp1 ? (this.fConst7 * (fRecCur107 / this.fConst8)) : ((this.fConst7 * ((fRecCur107 - this.fRec108) / this.fConst8)) + this.fRec107));
        let fRecCur109: f32 = (iTemp1 ? (this.fConst7 * (fRecCur108 / this.fConst8)) : ((this.fConst7 * ((fRecCur108 - this.fRec109) / this.fConst8)) + this.fRec108));
        let fRecCur110: f32 = (iTemp1 ? (this.fConst7 * (fRecCur109 / this.fConst8)) : ((this.fConst7 * ((fRecCur109 - this.fRec110) / this.fConst8)) + this.fRec109));
        let fRecCur111: f32 = (iTemp1 ? (this.fConst7 * (fRecCur110 / this.fConst8)) : ((this.fConst7 * ((fRecCur110 - this.fRec111) / this.fConst8)) + this.fRec110));
        let fRecCur112: f32 = (iTemp1 ? (this.fConst7 * (fRecCur111 / this.fConst8)) : ((this.fConst7 * ((fRecCur111 - this.fRec112) / this.fConst8)) + this.fRec111));
        let fRecCur113: f32 = (iTemp1 ? (this.fConst7 * (fRecCur112 / this.fConst8)) : ((this.fConst7 * ((fRecCur112 - this.fRec113) / this.fConst8)) + this.fRec112));
        let fRecCur114: f32 = (iTemp1 ? (this.fConst7 * (fRecCur113 / this.fConst8)) : ((this.fConst7 * ((fRecCur113 - this.fRec114) / this.fConst8)) + this.fRec113));
        let fRecCur115: f32 = (iTemp1 ? (this.fConst7 * (fRecCur114 / this.fConst8)) : ((this.fConst7 * ((fRecCur114 - this.fRec115) / this.fConst8)) + this.fRec114));
        let fRecCur116: f32 = (iTemp1 ? (this.fConst7 * (fRecCur115 / this.fConst8)) : ((this.fConst7 * ((fRecCur115 - this.fRec116) / this.fConst8)) + this.fRec115));
        let fRecCur117: f32 = (iTemp1 ? (this.fConst7 * (fRecCur116 / this.fConst8)) : ((this.fConst7 * ((fRecCur116 - this.fRec117) / this.fConst8)) + this.fRec116));
        let fRecCur118: f32 = (iTemp1 ? (this.fConst7 * (fRecCur117 / this.fConst8)) : ((this.fConst7 * ((fRecCur117 - this.fRec118) / this.fConst8)) + this.fRec117));
        let fRecCur119: f32 = (iTemp1 ? (this.fConst7 * (fRecCur118 / this.fConst8)) : ((this.fConst7 * ((fRecCur118 - this.fRec119) / this.fConst8)) + this.fRec118));
        let fRecCur120: f32 = (iTemp1 ? (this.fConst7 * (fRecCur119 / this.fConst8)) : ((this.fConst7 * ((fRecCur119 - this.fRec120) / this.fConst8)) + this.fRec119));
        let fRecCur121: f32 = (iTemp1 ? (this.fConst7 * (fRecCur120 / this.fConst8)) : ((this.fConst7 * ((fRecCur120 - this.fRec121) / this.fConst8)) + this.fRec120));
        let fRecCur122: f32 = (iTemp1 ? (this.fConst7 * (fRecCur121 / this.fConst8)) : ((this.fConst7 * ((fRecCur121 - this.fRec122) / this.fConst8)) + this.fRec121));
        let fRecCur123: f32 = (iTemp1 ? (this.fConst7 * (fRecCur122 / this.fConst8)) : ((this.fConst7 * ((fRecCur122 - this.fRec123) / this.fConst8)) + this.fRec122));
        let fRecCur124: f32 = (iTemp1 ? (this.fConst7 * (fRecCur123 / this.fConst8)) : ((this.fConst7 * ((fRecCur123 - this.fRec124) / this.fConst8)) + this.fRec123));
        let fRecCur125: f32 = (iTemp1 ? (this.fConst7 * (fRecCur124 / this.fConst8)) : ((this.fConst7 * ((fRecCur124 - this.fRec125) / this.fConst8)) + this.fRec124));
        let fRecCur126: f32 = (iTemp1 ? (this.fConst7 * (fRecCur125 / this.fConst8)) : ((this.fConst7 * ((fRecCur125 - this.fRec126) / this.fConst8)) + this.fRec125));
        let fRecCur127: f32 = (iTemp1 ? (this.fConst7 * (fRecCur126 / this.fConst8)) : ((this.fConst7 * ((fRecCur126 - this.fRec127) / this.fConst8)) + this.fRec126));
        let fRecCur128: f32 = (iTemp1 ? (this.fConst7 * (fRecCur127 / this.fConst8)) : ((this.fConst7 * ((fRecCur127 - this.fRec128) / this.fConst8)) + this.fRec127));
        let fRecCur129: f32 = (iTemp1 ? (this.fConst7 * (fRecCur128 / this.fConst8)) : ((this.fConst7 * ((fRecCur128 - this.fRec129) / this.fConst8)) + this.fRec128));
        let fRecCur130: f32 = (iTemp1 ? (this.fConst7 * (fRecCur129 / this.fConst8)) : ((this.fConst7 * ((fRecCur129 - this.fRec130) / this.fConst8)) + this.fRec129));
        let fRecCur131: f32 = (iTemp1 ? (this.fConst7 * (fRecCur130 / this.fConst8)) : ((this.fConst7 * ((fRecCur130 - this.fRec131) / this.fConst8)) + this.fRec130));
        let fRecCur132: f32 = (iTemp1 ? (this.fConst7 * (fRecCur131 / this.fConst8)) : ((this.fConst7 * ((fRecCur131 - this.fRec132) / this.fConst8)) + this.fRec131));
        let fRecCur133: f32 = (iTemp1 ? (this.fConst7 * (fRecCur132 / this.fConst8)) : ((this.fConst7 * ((fRecCur132 - this.fRec133) / this.fConst8)) + this.fRec132));
        let fRecCur134: f32 = (iTemp1 ? (this.fConst7 * (fRecCur133 / this.fConst8)) : ((this.fConst7 * ((fRecCur133 - this.fRec134) / this.fConst8)) + this.fRec133));
        let fRecCur135: f32 = (iTemp1 ? (this.fConst7 * (fRecCur134 / this.fConst8)) : ((this.fConst7 * ((fRecCur134 - this.fRec135) / this.fConst8)) + this.fRec134));
        let fRecCur136: f32 = (iTemp1 ? (this.fConst7 * (fRecCur135 / this.fConst8)) : ((this.fConst7 * ((fRecCur135 - this.fRec136) / this.fConst8)) + this.fRec135));
        let fRecCur137: f32 = (iTemp1 ? (this.fConst7 * (fRecCur136 / this.fConst8)) : ((this.fConst7 * ((fRecCur136 - this.fRec137) / this.fConst8)) + this.fRec136));
        let fRecCur138: f32 = (iTemp1 ? (this.fConst7 * (fRecCur137 / this.fConst8)) : ((this.fConst7 * ((fRecCur137 - this.fRec138) / this.fConst8)) + this.fRec137));
        let fRecCur139: f32 = (iTemp1 ? (this.fConst7 * (fRecCur138 / this.fConst8)) : ((this.fConst7 * ((fRecCur138 - this.fRec139) / this.fConst8)) + this.fRec138));
        let fRecCur140: f32 = (iTemp1 ? (this.fConst7 * (fRecCur139 / this.fConst8)) : ((this.fConst7 * ((fRecCur139 - this.fRec140) / this.fConst8)) + this.fRec139));
        let fRecCur141: f32 = (iTemp1 ? (this.fConst7 * (fRecCur140 / this.fConst8)) : ((this.fConst7 * ((fRecCur140 - this.fRec141) / this.fConst8)) + this.fRec140));
        let fRecCur142: f32 = (iTemp1 ? (this.fConst7 * (fRecCur141 / this.fConst8)) : ((this.fConst7 * ((fRecCur141 - this.fRec142) / this.fConst8)) + this.fRec141));
        let fRecCur143: f32 = (iTemp1 ? (this.fConst7 * (fRecCur142 / this.fConst8)) : ((this.fConst7 * ((fRecCur142 - this.fRec143) / this.fConst8)) + this.fRec142));
        let fRecCur144: f32 = (iTemp1 ? (this.fConst7 * (fRecCur143 / this.fConst8)) : ((this.fConst7 * ((fRecCur143 - this.fRec144) / this.fConst8)) + this.fRec143));
        let fRecCur145: f32 = (iTemp1 ? (this.fConst7 * (fRecCur144 / this.fConst8)) : ((this.fConst7 * ((fRecCur144 - this.fRec145) / this.fConst8)) + this.fRec144));
        let fRecCur146: f32 = (iTemp1 ? (this.fConst7 * (fRecCur145 / this.fConst8)) : ((this.fConst7 * ((fRecCur145 - this.fRec146) / this.fConst8)) + this.fRec145));
        let fRecCur147: f32 = (iTemp1 ? (this.fConst7 * (fRecCur146 / this.fConst8)) : ((this.fConst7 * ((fRecCur146 - this.fRec147) / this.fConst8)) + this.fRec146));
        let fRecCur148: f32 = (iTemp1 ? (this.fConst7 * (fRecCur147 / this.fConst8)) : ((this.fConst7 * ((fRecCur147 - this.fRec148) / this.fConst8)) + this.fRec147));
        let fRecCur149: f32 = (iTemp1 ? (this.fConst7 * (fRecCur148 / this.fConst8)) : ((this.fConst7 * ((fRecCur148 - this.fRec149) / this.fConst8)) + this.fRec148));
        let fRecCur150: f32 = (iTemp1 ? (this.fConst7 * (fRecCur149 / this.fConst8)) : ((this.fConst7 * ((fRecCur149 - this.fRec150) / this.fConst8)) + this.fRec149));
        let fRecCur151: f32 = (iTemp1 ? (this.fConst7 * (fRecCur150 / this.fConst8)) : ((this.fConst7 * ((fRecCur150 - this.fRec151) / this.fConst8)) + this.fRec150));
        let fRecCur152: f32 = (iTemp1 ? (this.fConst7 * (fRecCur151 / this.fConst8)) : ((this.fConst7 * ((fRecCur151 - this.fRec152) / this.fConst8)) + this.fRec151));
        let fRecCur153: f32 = (iTemp1 ? (this.fConst7 * (fRecCur152 / this.fConst8)) : ((this.fConst7 * ((fRecCur152 - this.fRec153) / this.fConst8)) + this.fRec152));
        let fRecCur154: f32 = (iTemp1 ? (this.fConst7 * (fRecCur153 / this.fConst8)) : ((this.fConst7 * ((fRecCur153 - this.fRec154) / this.fConst8)) + this.fRec153));
        let fRecCur155: f32 = (iTemp1 ? (this.fConst7 * (fRecCur154 / this.fConst8)) : ((this.fConst7 * ((fRecCur154 - this.fRec155) / this.fConst8)) + this.fRec154));
        let fRecCur156: f32 = (iTemp1 ? (this.fConst7 * (fRecCur155 / this.fConst8)) : ((this.fConst7 * ((fRecCur155 - this.fRec156) / this.fConst8)) + this.fRec155));
        let fRecCur157: f32 = (iTemp1 ? (this.fConst7 * (fRecCur156 / this.fConst8)) : ((this.fConst7 * ((fRecCur156 - this.fRec157) / this.fConst8)) + this.fRec156));
        let fRecCur158: f32 = (iTemp1 ? (this.fConst7 * (fRecCur157 / this.fConst8)) : ((this.fConst7 * ((fRecCur157 - this.fRec158) / this.fConst8)) + this.fRec157));
        let fRecCur159: f32 = (iTemp1 ? (this.fConst7 * (fRecCur158 / this.fConst8)) : ((this.fConst7 * ((fRecCur158 - this.fRec159) / this.fConst8)) + this.fRec158));
        let fRecCur160: f32 = (iTemp1 ? (this.fConst7 * (fRecCur159 / this.fConst8)) : ((this.fConst7 * ((fRecCur159 - this.fRec160) / this.fConst8)) + this.fRec159));
        let fRecCur161: f32 = (iTemp1 ? (this.fConst7 * (fRecCur160 / this.fConst8)) : ((this.fConst7 * ((fRecCur160 - this.fRec161) / this.fConst8)) + this.fRec160));
        let fRecCur162: f32 = (iTemp1 ? (this.fConst7 * (fRecCur161 / this.fConst8)) : ((this.fConst7 * ((fRecCur161 - this.fRec162) / this.fConst8)) + this.fRec161));
        let fRecCur163: f32 = (iTemp1 ? (this.fConst7 * (fRecCur162 / this.fConst8)) : ((this.fConst7 * ((fRecCur162 - this.fRec163) / this.fConst8)) + this.fRec162));
        let fRecCur164: f32 = (iTemp1 ? (this.fConst7 * (fRecCur163 / this.fConst8)) : ((this.fConst7 * ((fRecCur163 - this.fRec164) / this.fConst8)) + this.fRec163));
        let fRecCur165: f32 = (iTemp1 ? (this.fConst7 * (fRecCur164 / this.fConst8)) : ((this.fConst7 * ((fRecCur164 - this.fRec165) / this.fConst8)) + this.fRec164));
        let fRecCur166: f32 = (iTemp1 ? (this.fConst7 * (fRecCur165 / this.fConst8)) : ((this.fConst7 * ((fRecCur165 - this.fRec166) / this.fConst8)) + this.fRec165));
        let fRecCur167: f32 = (iTemp1 ? (this.fConst7 * (fRecCur166 / this.fConst8)) : ((this.fConst7 * ((fRecCur166 - this.fRec167) / this.fConst8)) + this.fRec166));
        let fRecCur168: f32 = (iTemp1 ? (this.fConst7 * (fRecCur167 / this.fConst8)) : ((this.fConst7 * ((fRecCur167 - this.fRec168) / this.fConst8)) + this.fRec167));
        let fRecCur169: f32 = (iTemp1 ? (this.fConst7 * (fRecCur168 / this.fConst8)) : ((this.fConst7 * ((fRecCur168 - this.fRec169) / this.fConst8)) + this.fRec168));
        let fRecCur170: f32 = (iTemp1 ? (this.fConst7 * (fRecCur169 / this.fConst8)) : ((this.fConst7 * ((fRecCur169 - this.fRec170) / this.fConst8)) + this.fRec169));
        let fRecCur171: f32 = (iTemp1 ? (this.fConst7 * (fRecCur170 / this.fConst8)) : ((this.fConst7 * ((fRecCur170 - this.fRec171) / this.fConst8)) + this.fRec170));
        let fRecCur172: f32 = (iTemp1 ? (this.fConst7 * (fRecCur171 / this.fConst8)) : ((this.fConst7 * ((fRecCur171 - this.fRec172) / this.fConst8)) + this.fRec171));
        let fRecBody64: f32 = (fRecCur14 * fRecCur172);
        let fRecBody65: f32 = fRecCur172;
        unchecked(this.fRec8[iTemp13] = fRecBody64);
        unchecked(this.fRec8_1[<i32>(0)] = fRecBody65);
        let fTemp25: f32 = unchecked(this.fRec11[<i32>(1)]);
        let fTemp26: f32 = unchecked(this.fRec11_2[<i32>(1)]);
        let iRecBody66: i32 = (iTemp4 ? (iTemp6 ? <i32>(3) : ((fTemp6 <= 1.0) ? <i32>(3) : <i32>(2))) : (iTemp5 ? ((fTemp5 >= 1.0) ? <i32>(2) : <i32>(1)) : <i32>(0)));
        let fRecBody67: f32 = (iTemp4 ? (iTemp6 ? fTemp4 : fTemp6) : (iTemp5 ? fTemp5 : max<f32>(0.0, (fTemp4 - this.fConst5))));
        unchecked(this.iRec2[<i32>(0)] = iRecBody66);
        unchecked(this.fRec2_1[<i32>(0)] = fRecBody67);
        let fRecCur173: f32 = (iTemp8 ? this.fSlow20 : this.fRec173);
        let fTemp27: f32 = (1.0 - fRecCur173);
        let fRecCur174: f32 = (iTemp8 ? this.fSlow23 : this.fRec174);
        let fTemp28: f32 = (1.0 - fRecCur174);
        let fTemp29: f32 = (1.0 - fTemp2);
        let fRecCur176: f32 = (iTemp8 ? (this.fSlow38 - (5.0 * fRecCur173)) : this.fRec176);
        let iTemp10: i32 = max<i32>(<i32>(1), <i32>(fRecCur176));
        let fTemp30: f32 = max<f32>(0.0, (fRecCur176 - <f32>(iTemp10)));
        let fTemp31: f32 = (1.0 - fTemp30);
        let iTemp11: i32 = min<i32>(<i32>(8192), max<i32>(<i32>(0), (iTemp10 + <i32>(-1))));
        let iTemp14: i32 = ((this.fIOTA - (iTemp11 + <i32>(1))) & <i32>(16383));
        let fTemp32: f32 = unchecked(this.fRec0[iTemp14]);
        let iRecCur177: i32 = ((this.iRec177 + <i32>(1)) * iTemp9);
        let fTemp33: f32 = <f32>((iRecCur177 >= iTemp10));
        let fTemp34: f32 = (fTemp32 * fTemp33);
        let fTemp35: f32 = (fTemp30 + 1.0);
        unchecked(this.fVec25199[<i32>(0)] = fTemp34);
        let fRecCur178: f32 = (iTemp8 ? (((fTemp31 * fTemp32) * fTemp33) / fTemp35) : (((fTemp31 * (fTemp34 - this.fRec178)) / fTemp35) + unchecked(this.fVec25199[<i32>(1)])));
        let fRecBody68: f32 = fRecCur178;
        let fRecBody69: f32 = (fTemp15 * fTemp16);
        let fRecBody70: f32 = (((this.fConst23 * ((0.5 * fRecCur178) + (fTemp16 * (fTemp15 + (0.5 * unchecked(this.fRec6_1[<i32>(1)])))))) + (fTemp16 * ((2.0 * (fTemp17 * this.fConst22)) - (unchecked(this.fRec6_3[<i32>(1)]) * this.fConst26)))) / this.fConst27);
        let fRecBody71: f32 = (fTemp16 * fTemp17);
        unchecked(this.fRec6[<i32>(0)] = fRecBody68);
        unchecked(this.fRec6_1[<i32>(0)] = fRecBody69);
        unchecked(this.fRec6_2[<i32>(0)] = fRecBody70);
        unchecked(this.fRec6_3[<i32>(0)] = fRecBody71);
        let fRecCur175: f32 = ((fRecCur174 * this.fRec175) + (fTemp28 * ((fTemp29 * unchecked(this.fRec3_1[<i32>(1)])) + unchecked(this.fRec6_2[<i32>(0)]))));
        let fTemp36: f32 = (fRecCur173 + 1.0);
        let fRecCur179: f32 = (iTemp8 ? ((fTemp27 * fRecCur175) / fTemp36) : (((fTemp27 * (fRecCur175 - this.fRec179)) / fTemp36) + this.fRec175));
        let fRecCur180: f32 = (iTemp8 ? ((fTemp27 * fRecCur179) / fTemp36) : (((fTemp27 * (fRecCur179 - this.fRec180)) / fTemp36) + this.fRec179));
        let fRecCur181: f32 = (iTemp8 ? ((fTemp27 * fRecCur180) / fTemp36) : (((fTemp27 * (fRecCur180 - this.fRec181)) / fTemp36) + this.fRec180));
        let fRecCur182: f32 = (iTemp8 ? ((fTemp27 * fRecCur181) / fTemp36) : (((fTemp27 * (fRecCur181 - this.fRec182)) / fTemp36) + this.fRec181));
        let fRecCur183: f32 = (iTemp8 ? ((fTemp27 * fRecCur182) / fTemp36) : (((fTemp27 * (fRecCur182 - this.fRec183)) / fTemp36) + this.fRec182));
        let fTemp37: f32 = (unchecked(this.fRec2_1[<i32>(0)]) * fRecCur183);
        let fRecCur184: f32 = (iTemp8 ? this.fSlow39 : this.fRec184);
        let fTemp38: f32 = (1.0 - (this.fSlow4 * (1.0 - fRecCur184)));
        let fRecBody72: f32 = (fTemp37 * fTemp38);
        let fRecBody73: f32 = fTemp37;
        let iTemp15: i32 = (this.fIOTA & <i32>(16383));
        unchecked(this.fRec0[iTemp15] = fRecBody72);
        unchecked(this.fRec0_1[<i32>(0)] = fRecBody73);
        let fTemp39: f32 = unchecked(this.fRec7[iTemp14]);
        let fTemp40: f32 = (fTemp33 * fTemp39);
        unchecked(this.fVec25313[<i32>(0)] = fTemp40);
        let fRecCur186: f32 = (iTemp8 ? (((fTemp31 * fTemp33) * fTemp39) / fTemp35) : (((fTemp31 * (fTemp40 - this.fRec186)) / fTemp35) + unchecked(this.fVec25313[<i32>(1)])));
        let fRecBody74: f32 = fRecCur186;
        let fRecBody75: f32 = (fTemp16 * fTemp25);
        let fRecBody76: f32 = (((this.fConst23 * ((0.5 * fRecCur186) + (fTemp16 * (fTemp25 + (0.5 * unchecked(this.fRec11_1[<i32>(1)])))))) + (fTemp16 * ((2.0 * (fTemp26 * this.fConst22)) - (unchecked(this.fRec11_3[<i32>(1)]) * this.fConst26)))) / this.fConst27);
        let fRecBody77: f32 = (fTemp16 * fTemp26);
        unchecked(this.fRec11[<i32>(0)] = fRecBody74);
        unchecked(this.fRec11_1[<i32>(0)] = fRecBody75);
        unchecked(this.fRec11_2[<i32>(0)] = fRecBody76);
        unchecked(this.fRec11_3[<i32>(0)] = fRecBody77);
        let fRecCur185: f32 = ((fRecCur174 * this.fRec185) + (fTemp28 * ((fTemp29 * unchecked(this.fRec8_1[<i32>(1)])) + unchecked(this.fRec11_2[<i32>(0)]))));
        let fRecCur187: f32 = (iTemp8 ? ((fTemp27 * fRecCur185) / fTemp36) : (((fTemp27 * (fRecCur185 - this.fRec187)) / fTemp36) + this.fRec185));
        let fRecCur188: f32 = (iTemp8 ? ((fTemp27 * fRecCur187) / fTemp36) : (((fTemp27 * (fRecCur187 - this.fRec188)) / fTemp36) + this.fRec187));
        let fRecCur189: f32 = (iTemp8 ? ((fTemp27 * fRecCur188) / fTemp36) : (((fTemp27 * (fRecCur188 - this.fRec189)) / fTemp36) + this.fRec188));
        let fRecCur190: f32 = (iTemp8 ? ((fTemp27 * fRecCur189) / fTemp36) : (((fTemp27 * (fRecCur189 - this.fRec190)) / fTemp36) + this.fRec189));
        let fRecCur191: f32 = (iTemp8 ? ((fTemp27 * fRecCur190) / fTemp36) : (((fTemp27 * (fRecCur190 - this.fRec191)) / fTemp36) + this.fRec190));
        let fRecBody78: f32 = ((unchecked(this.fRec2_1[<i32>(0)]) * fTemp38) * fRecCur191);
        let fRecBody79: f32 = (unchecked(this.fRec2_1[<i32>(0)]) * fRecCur191);
        unchecked(this.fRec7[iTemp15] = fRecBody78);
        unchecked(this.fRec7_1[<i32>(0)] = fRecBody79);
        outputs[<i32>(0)] = <f32>((4.0 * unchecked(this.fRec0_1[<i32>(0)])));
        outputs[<i32>(1)] = <f32>((4.0 * unchecked(this.fRec7_1[<i32>(0)])));
        unchecked(this.fVec7[<i32>(1)] = unchecked(this.fVec7[<i32>(0)]));
        this.fRec1 = fRecCur1;
        unchecked(this.fVec157[<i32>(1)] = unchecked(this.fVec157[<i32>(0)]));
        unchecked(this.iRec12[<i32>(1)] = unchecked(this.iRec12[<i32>(0)]));
        unchecked(this.iRec12_1[<i32>(1)] = unchecked(this.iRec12_1[<i32>(0)]));
        this.fRec13 = fRecCur13;
        this.fRec14 = fRecCur14;
        this.fRec15 = fRecCur15;
        this.fRec16 = fRecCur16;
        this.fRec17 = fRecCur17;
        this.fRec18 = fRecCur18;
        this.fRec19 = fRecCur19;
        unchecked(this.fRec4[<i32>(1)] = unchecked(this.fRec4[<i32>(0)]));
        unchecked(this.fRec4_1[<i32>(1)] = unchecked(this.fRec4_1[<i32>(0)]));
        unchecked(this.fRec4_2[<i32>(1)] = unchecked(this.fRec4_2[<i32>(0)]));
        unchecked(this.fRec4_3[<i32>(1)] = unchecked(this.fRec4_3[<i32>(0)]));
        this.iRec20 = iRecCur20;
        unchecked(this.fVec23115[<i32>(1)] = unchecked(this.fVec23115[<i32>(0)]));
        this.fRec21 = fRecCur21;
        unchecked(this.fRec5[<i32>(1)] = unchecked(this.fRec5[<i32>(0)]));
        unchecked(this.fRec5_1[<i32>(1)] = unchecked(this.fRec5_1[<i32>(0)]));
        unchecked(this.fRec5_2[<i32>(1)] = unchecked(this.fRec5_2[<i32>(0)]));
        unchecked(this.fRec5_3[<i32>(1)] = unchecked(this.fRec5_3[<i32>(0)]));
        unchecked(this.fVec23148[<i32>(1)] = unchecked(this.fVec23148[<i32>(0)]));
        this.fRec22 = fRecCur22;
        this.fRec23 = fRecCur23;
        this.fRec24 = fRecCur24;
        this.fRec25 = fRecCur25;
        this.fRec26 = fRecCur26;
        this.fRec27 = fRecCur27;
        this.fRec28 = fRecCur28;
        this.fRec29 = fRecCur29;
        this.fRec30 = fRecCur30;
        this.fRec31 = fRecCur31;
        this.fRec32 = fRecCur32;
        this.fRec33 = fRecCur33;
        this.fRec34 = fRecCur34;
        this.fRec35 = fRecCur35;
        this.fRec36 = fRecCur36;
        this.fRec37 = fRecCur37;
        this.fRec38 = fRecCur38;
        this.fRec39 = fRecCur39;
        this.fRec40 = fRecCur40;
        this.fRec41 = fRecCur41;
        this.fRec42 = fRecCur42;
        this.fRec43 = fRecCur43;
        this.fRec44 = fRecCur44;
        this.fRec45 = fRecCur45;
        this.fRec46 = fRecCur46;
        this.fRec47 = fRecCur47;
        this.fRec48 = fRecCur48;
        this.fRec49 = fRecCur49;
        this.fRec50 = fRecCur50;
        this.fRec51 = fRecCur51;
        this.fRec52 = fRecCur52;
        this.fRec53 = fRecCur53;
        this.fRec54 = fRecCur54;
        this.fRec55 = fRecCur55;
        this.fRec56 = fRecCur56;
        this.fRec57 = fRecCur57;
        this.fRec58 = fRecCur58;
        this.fRec59 = fRecCur59;
        this.fRec60 = fRecCur60;
        this.fRec61 = fRecCur61;
        this.fRec62 = fRecCur62;
        this.fRec63 = fRecCur63;
        this.fRec64 = fRecCur64;
        this.fRec65 = fRecCur65;
        this.fRec66 = fRecCur66;
        this.fRec67 = fRecCur67;
        this.fRec68 = fRecCur68;
        this.fRec69 = fRecCur69;
        this.fRec70 = fRecCur70;
        this.fRec71 = fRecCur71;
        this.fRec72 = fRecCur72;
        this.fRec73 = fRecCur73;
        this.fRec74 = fRecCur74;
        this.fRec75 = fRecCur75;
        this.fRec76 = fRecCur76;
        this.fRec77 = fRecCur77;
        this.fRec78 = fRecCur78;
        this.fRec79 = fRecCur79;
        this.fRec80 = fRecCur80;
        this.fRec81 = fRecCur81;
        this.fRec82 = fRecCur82;
        this.fRec83 = fRecCur83;
        this.fRec84 = fRecCur84;
        this.fRec85 = fRecCur85;
        this.fRec86 = fRecCur86;
        this.fRec87 = fRecCur87;
        this.fRec88 = fRecCur88;
        this.fRec89 = fRecCur89;
        this.fRec90 = fRecCur90;
        this.fRec91 = fRecCur91;
        this.fRec92 = fRecCur92;
        this.fRec93 = fRecCur93;
        this.fRec94 = fRecCur94;
        this.fRec95 = fRecCur95;
        this.fRec96 = fRecCur96;
        unchecked(this.fRec3_1[<i32>(1)] = unchecked(this.fRec3_1[<i32>(0)]));
        unchecked(this.fRec9[<i32>(1)] = unchecked(this.fRec9[<i32>(0)]));
        unchecked(this.fRec9_1[<i32>(1)] = unchecked(this.fRec9_1[<i32>(0)]));
        unchecked(this.fRec9_2[<i32>(1)] = unchecked(this.fRec9_2[<i32>(0)]));
        unchecked(this.fRec9_3[<i32>(1)] = unchecked(this.fRec9_3[<i32>(0)]));
        unchecked(this.fVec24144[<i32>(1)] = unchecked(this.fVec24144[<i32>(0)]));
        this.fRec97 = fRecCur97;
        unchecked(this.fRec10[<i32>(1)] = unchecked(this.fRec10[<i32>(0)]));
        unchecked(this.fRec10_1[<i32>(1)] = unchecked(this.fRec10_1[<i32>(0)]));
        unchecked(this.fRec10_2[<i32>(1)] = unchecked(this.fRec10_2[<i32>(0)]));
        unchecked(this.fRec10_3[<i32>(1)] = unchecked(this.fRec10_3[<i32>(0)]));
        unchecked(this.fVec24177[<i32>(1)] = unchecked(this.fVec24177[<i32>(0)]));
        this.fRec98 = fRecCur98;
        this.fRec99 = fRecCur99;
        this.fRec100 = fRecCur100;
        this.fRec101 = fRecCur101;
        this.fRec102 = fRecCur102;
        this.fRec103 = fRecCur103;
        this.fRec104 = fRecCur104;
        this.fRec105 = fRecCur105;
        this.fRec106 = fRecCur106;
        this.fRec107 = fRecCur107;
        this.fRec108 = fRecCur108;
        this.fRec109 = fRecCur109;
        this.fRec110 = fRecCur110;
        this.fRec111 = fRecCur111;
        this.fRec112 = fRecCur112;
        this.fRec113 = fRecCur113;
        this.fRec114 = fRecCur114;
        this.fRec115 = fRecCur115;
        this.fRec116 = fRecCur116;
        this.fRec117 = fRecCur117;
        this.fRec118 = fRecCur118;
        this.fRec119 = fRecCur119;
        this.fRec120 = fRecCur120;
        this.fRec121 = fRecCur121;
        this.fRec122 = fRecCur122;
        this.fRec123 = fRecCur123;
        this.fRec124 = fRecCur124;
        this.fRec125 = fRecCur125;
        this.fRec126 = fRecCur126;
        this.fRec127 = fRecCur127;
        this.fRec128 = fRecCur128;
        this.fRec129 = fRecCur129;
        this.fRec130 = fRecCur130;
        this.fRec131 = fRecCur131;
        this.fRec132 = fRecCur132;
        this.fRec133 = fRecCur133;
        this.fRec134 = fRecCur134;
        this.fRec135 = fRecCur135;
        this.fRec136 = fRecCur136;
        this.fRec137 = fRecCur137;
        this.fRec138 = fRecCur138;
        this.fRec139 = fRecCur139;
        this.fRec140 = fRecCur140;
        this.fRec141 = fRecCur141;
        this.fRec142 = fRecCur142;
        this.fRec143 = fRecCur143;
        this.fRec144 = fRecCur144;
        this.fRec145 = fRecCur145;
        this.fRec146 = fRecCur146;
        this.fRec147 = fRecCur147;
        this.fRec148 = fRecCur148;
        this.fRec149 = fRecCur149;
        this.fRec150 = fRecCur150;
        this.fRec151 = fRecCur151;
        this.fRec152 = fRecCur152;
        this.fRec153 = fRecCur153;
        this.fRec154 = fRecCur154;
        this.fRec155 = fRecCur155;
        this.fRec156 = fRecCur156;
        this.fRec157 = fRecCur157;
        this.fRec158 = fRecCur158;
        this.fRec159 = fRecCur159;
        this.fRec160 = fRecCur160;
        this.fRec161 = fRecCur161;
        this.fRec162 = fRecCur162;
        this.fRec163 = fRecCur163;
        this.fRec164 = fRecCur164;
        this.fRec165 = fRecCur165;
        this.fRec166 = fRecCur166;
        this.fRec167 = fRecCur167;
        this.fRec168 = fRecCur168;
        this.fRec169 = fRecCur169;
        this.fRec170 = fRecCur170;
        this.fRec171 = fRecCur171;
        this.fRec172 = fRecCur172;
        unchecked(this.fRec8_1[<i32>(1)] = unchecked(this.fRec8_1[<i32>(0)]));
        unchecked(this.iRec2[<i32>(1)] = unchecked(this.iRec2[<i32>(0)]));
        unchecked(this.fRec2_1[<i32>(1)] = unchecked(this.fRec2_1[<i32>(0)]));
        this.fRec173 = fRecCur173;
        this.fRec174 = fRecCur174;
        this.fRec176 = fRecCur176;
        this.iRec177 = iRecCur177;
        unchecked(this.fVec25199[<i32>(1)] = unchecked(this.fVec25199[<i32>(0)]));
        this.fRec178 = fRecCur178;
        unchecked(this.fRec6[<i32>(1)] = unchecked(this.fRec6[<i32>(0)]));
        unchecked(this.fRec6_1[<i32>(1)] = unchecked(this.fRec6_1[<i32>(0)]));
        unchecked(this.fRec6_2[<i32>(1)] = unchecked(this.fRec6_2[<i32>(0)]));
        unchecked(this.fRec6_3[<i32>(1)] = unchecked(this.fRec6_3[<i32>(0)]));
        this.fRec175 = fRecCur175;
        this.fRec179 = fRecCur179;
        this.fRec180 = fRecCur180;
        this.fRec181 = fRecCur181;
        this.fRec182 = fRecCur182;
        this.fRec183 = fRecCur183;
        this.fRec184 = fRecCur184;
        unchecked(this.fRec0_1[<i32>(1)] = unchecked(this.fRec0_1[<i32>(0)]));
        unchecked(this.fVec25313[<i32>(1)] = unchecked(this.fVec25313[<i32>(0)]));
        this.fRec186 = fRecCur186;
        unchecked(this.fRec11[<i32>(1)] = unchecked(this.fRec11[<i32>(0)]));
        unchecked(this.fRec11_1[<i32>(1)] = unchecked(this.fRec11_1[<i32>(0)]));
        unchecked(this.fRec11_2[<i32>(1)] = unchecked(this.fRec11_2[<i32>(0)]));
        unchecked(this.fRec11_3[<i32>(1)] = unchecked(this.fRec11_3[<i32>(0)]));
        this.fRec185 = fRecCur185;
        this.fRec187 = fRecCur187;
        this.fRec188 = fRecCur188;
        this.fRec189 = fRecCur189;
        this.fRec190 = fRecCur190;
        this.fRec191 = fRecCur191;
        unchecked(this.fRec7_1[<i32>(1)] = unchecked(this.fRec7_1[<i32>(0)]));
        this.fIOTA = (this.fIOTA + <i32>(1));
    }
    compute(count: i32, inputs: Array<StaticArray<f32>>, outputs: Array<StaticArray<f32>>): void {
    }
}

export class Mpiano extends MidiVoice {
    readonly dsp: MpianoDsp = new MpianoDsp();
    private fin: StaticArray<f32> = new StaticArray<f32>(0);
    private fout: StaticArray<f32> = new StaticArray<f32>(2);
    private silentSamples: i32 = 0;
    private releaseSamples: i32 = 0;
    typedChannel!: MpianoChannel;

    constructor(channel: MidiChannel) {
        super(channel);
        this.typedChannel = changetype<MpianoChannel>(changetype<usize>(channel));
        this.dsp.init(<i32>SAMPLERATE);
    }

    // Copy channel-level params into the DSP UI zones and refresh
    // control-rate state. Invoked from the channel when params change.
    applyParams(): void {
        this.dsp.fHslider7 = this.typedChannel.damping;
        this.dsp.fHslider6 = this.typedChannel.dispersion;
        this.dsp.fHslider3 = this.typedChannel.hammerTone;
        this.dsp.fHslider5 = this.typedChannel.hfLoss;
        this.dsp.control();
    }

    noteon(note: u8, velocity: u8): void {
        super.noteon(note, velocity);
        this.dsp.fHslider1 = notefreq(note);
        this.dsp.fHslider2 = <f32>velocity / 127.0;
        this.dsp.fHslider7 = this.typedChannel.damping;
        this.dsp.fHslider6 = this.typedChannel.dispersion;
        this.dsp.fHslider3 = this.typedChannel.hammerTone;
        this.dsp.fHslider5 = this.typedChannel.hfLoss;
        this.dsp.fButton0 = 1.0;
        this.dsp.control();
        for (let i = 0, n = <i32>(<f32>0.02 * SAMPLERATE); i < n; i++) this.dsp.frame(this.fin, this.fout);
        this.dsp.fButton0 = 0.0;
        this.dsp.fButton4 = 0.0;
        this.dsp.control();
        this.dsp.frame(this.fin, this.fout);
        this.dsp.fButton4 = 1.0;
        this.dsp.control();
        this.silentSamples = 0;
        this.releaseSamples = 0;
    }

    noteoff(): void {
        this.dsp.fButton4 = 0.0;
        this.dsp.control();
        this.silentSamples = 0;
        this.releaseSamples = 0;
    }

    isDone(): boolean {
        return this.dsp.fButton4 == 0.0 && (this.silentSamples > 4410 || this.releaseSamples > 132300);
    }

    nextframe(): void {
        this.dsp.frame(this.fin, this.fout);
        const output: f32 = this.fout[0];
        const output1: f32 = this.fout[1];
        if (Mathf.max(Mathf.abs(output), Mathf.abs(output1)) < 0.001) {
            this.silentSamples++;
        } else {
            this.silentSamples = 0;
        }
        if (this.dsp.fButton4 == 0.0) this.releaseSamples++;
        this.channel.signal.add(output * 0.25, output1 * 0.25);
    }
}

class mpiano_effectSIG0 {
    fSampleRate: i32;
    iVec9: StaticArray<i32> = new StaticArray<i32>(2);
    iRec0: i32;

    getNumInputsmpiano_effectSIG0(): i32 {
        return 0;
    }
    getNumOutputsmpiano_effectSIG0(): i32 {
        return 1;
    }
    instanceInitmpiano_effectSIG0(sample_rate: i32): void {
        this.fSampleRate = sample_rate;
        for (let lDelay0: i32 = 0; lDelay0 < <i32>(2); lDelay0 = lDelay0 + 1) {
            unchecked(this.iVec9[lDelay0] = <i32>(0));
        }
        this.iRec0 = <i32>(0);
    }
    fillmpiano_effectSIG0(count: i32, table: StaticArray<f32>): void {
        for (let i0: i32 = 0; i0 < count; i0 = i0 + 1) {
            unchecked(this.iVec9[<i32>(0)] = <i32>(1));
            let iRecCur0: i32 = ((this.iRec0 + unchecked(this.iVec9[<i32>(1)])) % <i32>(65536));
            table[i0] = Mathf.sin((0.0000958738019107841 * <f32>(iRecCur0)));
            unchecked(this.iVec9[<i32>(1)] = unchecked(this.iVec9[<i32>(0)]));
            this.iRec0 = iRecCur0;
        }
    }
}

function newmpiano_effectSIG0(): MpianoEffectDsp {
    return changetype<MpianoEffectDsp>(new mpiano_effectSIG0());
}

function deletempiano_effectSIG0(dsp: MpianoEffectDsp): void {
}

function instanceInitmpiano_effectSIG0(dsp: MpianoEffectDsp, sample_rate: i32): void {
    changetype<mpiano_effectSIG0>(dsp).instanceInitmpiano_effectSIG0(sample_rate);
}

function fillmpiano_effectSIG0(dsp: MpianoEffectDsp, count: i32, table: StaticArray<f32>): void {
    changetype<mpiano_effectSIG0>(dsp).fillmpiano_effectSIG0(count, table);
}

export class MpianoEffectDsp {
    fSampleRate: i32;
    iVec7: StaticArray<i32> = new StaticArray<i32>(2);
    fVec7249: StaticArray<f32> = new StaticArray<f32>(2048);
    fVec7288: StaticArray<f32> = new StaticArray<f32>(2048);
    fHslider0: f32;
    fSlow0: f32;
    fSlow1: f32;
    fConst0: f32;
    fConst1: f32;
    fHslider1: f32;
    fSlow2: f32;
    fRec0: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec0_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec1_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec1_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec1_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec1_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec1_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec2_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec2_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec2_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec2_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec2_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec3_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec3_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec3_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec3_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec3_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec4_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec5_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec6_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec7: StaticArray<f32> = new StaticArray<f32>(2);
    fRec7_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec7_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec7_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec7_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec7_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec8: StaticArray<f32> = new StaticArray<f32>(2);
    fRec8_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec8_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec8_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec8_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec8_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec9_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec10_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec11_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec12: StaticArray<f32> = new StaticArray<f32>(2);
    fRec12_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec12_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec12_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec12_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec12_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec13: StaticArray<f32> = new StaticArray<f32>(2);
    fRec13_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec13_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec13_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec13_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec13_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec14: StaticArray<f32> = new StaticArray<f32>(2);
    fRec14_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec14_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec14_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec14_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec14_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec15: StaticArray<f32> = new StaticArray<f32>(2);
    fRec15_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec15_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec15_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec15_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec15_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec16: StaticArray<f32> = new StaticArray<f32>(2);
    fRec16_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec16_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec16_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec16_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec16_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec17: StaticArray<f32> = new StaticArray<f32>(2);
    fRec17_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec17_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec17_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec17_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec17_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec18: StaticArray<f32> = new StaticArray<f32>(2);
    fRec18_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec18_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec18_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec18_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec18_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec19: StaticArray<f32> = new StaticArray<f32>(2);
    fRec19_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec19_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec19_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec19_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec19_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec20: StaticArray<f32> = new StaticArray<f32>(2);
    fRec20_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec20_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec20_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec20_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec20_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec21: StaticArray<f32> = new StaticArray<f32>(2);
    fRec21_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec21_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec21_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec21_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec21_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec22: StaticArray<f32> = new StaticArray<f32>(2);
    fRec22_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec22_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec22_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec22_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec22_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec23: StaticArray<f32> = new StaticArray<f32>(2);
    fRec23_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec23_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec23_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec23_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec23_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec24: StaticArray<f32> = new StaticArray<f32>(2);
    fRec24_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec24_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec24_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec24_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec24_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec25: StaticArray<f32> = new StaticArray<f32>(2);
    fRec25_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec25_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec25_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec25_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec25_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec26: StaticArray<f32> = new StaticArray<f32>(2);
    fRec26_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec26_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec26_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec26_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec26_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec27: StaticArray<f32> = new StaticArray<f32>(2);
    fRec27_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec27_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec27_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec27_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec27_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec28: StaticArray<f32> = new StaticArray<f32>(2);
    fRec28_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec28_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec28_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec28_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec28_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec29: StaticArray<f32> = new StaticArray<f32>(2);
    fRec29_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec29_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec29_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec29_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec29_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec30: StaticArray<f32> = new StaticArray<f32>(2);
    fRec30_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec30_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec30_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec30_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec30_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec31: StaticArray<f32> = new StaticArray<f32>(2);
    fRec31_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec31_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec31_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec31_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec31_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec32: StaticArray<f32> = new StaticArray<f32>(2);
    fRec32_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec32_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec32_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec32_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec32_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec33: StaticArray<f32> = new StaticArray<f32>(2);
    fRec33_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec33_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec33_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec33_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec33_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec34: StaticArray<f32> = new StaticArray<f32>(2);
    fRec34_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec34_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec34_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec34_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec34_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec35: StaticArray<f32> = new StaticArray<f32>(2);
    fRec35_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec35_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec35_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec35_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec35_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec36: StaticArray<f32> = new StaticArray<f32>(2);
    fRec36_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec36_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec36_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec36_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec36_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec37: StaticArray<f32> = new StaticArray<f32>(2);
    fRec37_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec37_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec37_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec37_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec37_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec38: StaticArray<f32> = new StaticArray<f32>(2);
    fRec38_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec38_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec38_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec38_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec38_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec39: StaticArray<f32> = new StaticArray<f32>(2);
    fRec39_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec39_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec39_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec39_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec39_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec40: StaticArray<f32> = new StaticArray<f32>(2);
    fRec40_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec40_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec40_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec40_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec40_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec41: StaticArray<f32> = new StaticArray<f32>(2);
    fRec41_1: StaticArray<f32> = new StaticArray<f32>(2);
    fRec41_2: StaticArray<f32> = new StaticArray<f32>(2);
    fRec41_3: StaticArray<f32> = new StaticArray<f32>(2);
    fRec41_4: StaticArray<f32> = new StaticArray<f32>(2);
    fRec41_5: StaticArray<f32> = new StaticArray<f32>(2);
    fRec42: f32;
    fIOTA: i32;
    static ftbl0mpiano_effectSIG0: StaticArray<f32> = new StaticArray<f32>(65536);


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
        // ui openbox mpiano_effect
        // ui slider chorus_amount
        // ui slider chorus_rate
        // ui closebox
    }
    static classInit(sample_rate: i32): void {
        let sig0: MpianoEffectDsp = newmpiano_effectSIG0();
        instanceInitmpiano_effectSIG0(sig0, sample_rate);
        fillmpiano_effectSIG0(sig0, <i32>(65536), MpianoEffectDsp.ftbl0mpiano_effectSIG0);
    }
    instanceResetUserInterface(): void {
        this.fHslider0 = 0.23999999463558197;
        this.fHslider1 = 0.36000001430511475;
    }
    instanceClear(): void {
        for (let lDelay0: i32 = 0; lDelay0 < <i32>(2); lDelay0 = lDelay0 + 1) {
            unchecked(this.iVec7[lDelay0] = <i32>(0));
        }
        for (let lDelay1: i32 = 0; lDelay1 < <i32>(2048); lDelay1 = lDelay1 + 1) {
            unchecked(this.fVec7249[lDelay1] = 0.0);
        }
        for (let lDelay2: i32 = 0; lDelay2 < <i32>(2048); lDelay2 = lDelay2 + 1) {
            unchecked(this.fVec7288[lDelay2] = 0.0);
        }
        for (let lRec3: i32 = 0; lRec3 < <i32>(2); lRec3 = lRec3 + 1) {
            unchecked(this.fRec0[lRec3] = 0.0);
        }
        for (let lRec4: i32 = 0; lRec4 < <i32>(2); lRec4 = lRec4 + 1) {
            unchecked(this.fRec0_1[lRec4] = 0.0);
        }
        for (let lRec5: i32 = 0; lRec5 < <i32>(2); lRec5 = lRec5 + 1) {
            unchecked(this.fRec0_2[lRec5] = 0.0);
        }
        for (let lRec6: i32 = 0; lRec6 < <i32>(2); lRec6 = lRec6 + 1) {
            unchecked(this.fRec0_3[lRec6] = 0.0);
        }
        for (let lRec7: i32 = 0; lRec7 < <i32>(2); lRec7 = lRec7 + 1) {
            unchecked(this.fRec0_4[lRec7] = 0.0);
        }
        for (let lRec8: i32 = 0; lRec8 < <i32>(2); lRec8 = lRec8 + 1) {
            unchecked(this.fRec0_5[lRec8] = 0.0);
        }
        for (let lRec9: i32 = 0; lRec9 < <i32>(2); lRec9 = lRec9 + 1) {
            unchecked(this.fRec1[lRec9] = 0.0);
        }
        for (let lRec10: i32 = 0; lRec10 < <i32>(2); lRec10 = lRec10 + 1) {
            unchecked(this.fRec1_1[lRec10] = 0.0);
        }
        for (let lRec11: i32 = 0; lRec11 < <i32>(2); lRec11 = lRec11 + 1) {
            unchecked(this.fRec1_2[lRec11] = 0.0);
        }
        for (let lRec12: i32 = 0; lRec12 < <i32>(2); lRec12 = lRec12 + 1) {
            unchecked(this.fRec1_3[lRec12] = 0.0);
        }
        for (let lRec13: i32 = 0; lRec13 < <i32>(2); lRec13 = lRec13 + 1) {
            unchecked(this.fRec1_4[lRec13] = 0.0);
        }
        for (let lRec14: i32 = 0; lRec14 < <i32>(2); lRec14 = lRec14 + 1) {
            unchecked(this.fRec1_5[lRec14] = 0.0);
        }
        for (let lRec15: i32 = 0; lRec15 < <i32>(2); lRec15 = lRec15 + 1) {
            unchecked(this.fRec2[lRec15] = 0.0);
        }
        for (let lRec16: i32 = 0; lRec16 < <i32>(2); lRec16 = lRec16 + 1) {
            unchecked(this.fRec2_1[lRec16] = 0.0);
        }
        for (let lRec17: i32 = 0; lRec17 < <i32>(2); lRec17 = lRec17 + 1) {
            unchecked(this.fRec2_2[lRec17] = 0.0);
        }
        for (let lRec18: i32 = 0; lRec18 < <i32>(2); lRec18 = lRec18 + 1) {
            unchecked(this.fRec2_3[lRec18] = 0.0);
        }
        for (let lRec19: i32 = 0; lRec19 < <i32>(2); lRec19 = lRec19 + 1) {
            unchecked(this.fRec2_4[lRec19] = 0.0);
        }
        for (let lRec20: i32 = 0; lRec20 < <i32>(2); lRec20 = lRec20 + 1) {
            unchecked(this.fRec2_5[lRec20] = 0.0);
        }
        for (let lRec21: i32 = 0; lRec21 < <i32>(2); lRec21 = lRec21 + 1) {
            unchecked(this.fRec3[lRec21] = 0.0);
        }
        for (let lRec22: i32 = 0; lRec22 < <i32>(2); lRec22 = lRec22 + 1) {
            unchecked(this.fRec3_1[lRec22] = 0.0);
        }
        for (let lRec23: i32 = 0; lRec23 < <i32>(2); lRec23 = lRec23 + 1) {
            unchecked(this.fRec3_2[lRec23] = 0.0);
        }
        for (let lRec24: i32 = 0; lRec24 < <i32>(2); lRec24 = lRec24 + 1) {
            unchecked(this.fRec3_3[lRec24] = 0.0);
        }
        for (let lRec25: i32 = 0; lRec25 < <i32>(2); lRec25 = lRec25 + 1) {
            unchecked(this.fRec3_4[lRec25] = 0.0);
        }
        for (let lRec26: i32 = 0; lRec26 < <i32>(2); lRec26 = lRec26 + 1) {
            unchecked(this.fRec3_5[lRec26] = 0.0);
        }
        for (let lRec27: i32 = 0; lRec27 < <i32>(2); lRec27 = lRec27 + 1) {
            unchecked(this.fRec4[lRec27] = 0.0);
        }
        for (let lRec28: i32 = 0; lRec28 < <i32>(2); lRec28 = lRec28 + 1) {
            unchecked(this.fRec4_1[lRec28] = 0.0);
        }
        for (let lRec29: i32 = 0; lRec29 < <i32>(2); lRec29 = lRec29 + 1) {
            unchecked(this.fRec4_2[lRec29] = 0.0);
        }
        for (let lRec30: i32 = 0; lRec30 < <i32>(2); lRec30 = lRec30 + 1) {
            unchecked(this.fRec4_3[lRec30] = 0.0);
        }
        for (let lRec31: i32 = 0; lRec31 < <i32>(2); lRec31 = lRec31 + 1) {
            unchecked(this.fRec4_4[lRec31] = 0.0);
        }
        for (let lRec32: i32 = 0; lRec32 < <i32>(2); lRec32 = lRec32 + 1) {
            unchecked(this.fRec4_5[lRec32] = 0.0);
        }
        for (let lRec33: i32 = 0; lRec33 < <i32>(2); lRec33 = lRec33 + 1) {
            unchecked(this.fRec5[lRec33] = 0.0);
        }
        for (let lRec34: i32 = 0; lRec34 < <i32>(2); lRec34 = lRec34 + 1) {
            unchecked(this.fRec5_1[lRec34] = 0.0);
        }
        for (let lRec35: i32 = 0; lRec35 < <i32>(2); lRec35 = lRec35 + 1) {
            unchecked(this.fRec5_2[lRec35] = 0.0);
        }
        for (let lRec36: i32 = 0; lRec36 < <i32>(2); lRec36 = lRec36 + 1) {
            unchecked(this.fRec5_3[lRec36] = 0.0);
        }
        for (let lRec37: i32 = 0; lRec37 < <i32>(2); lRec37 = lRec37 + 1) {
            unchecked(this.fRec5_4[lRec37] = 0.0);
        }
        for (let lRec38: i32 = 0; lRec38 < <i32>(2); lRec38 = lRec38 + 1) {
            unchecked(this.fRec5_5[lRec38] = 0.0);
        }
        for (let lRec39: i32 = 0; lRec39 < <i32>(2); lRec39 = lRec39 + 1) {
            unchecked(this.fRec6[lRec39] = 0.0);
        }
        for (let lRec40: i32 = 0; lRec40 < <i32>(2); lRec40 = lRec40 + 1) {
            unchecked(this.fRec6_1[lRec40] = 0.0);
        }
        for (let lRec41: i32 = 0; lRec41 < <i32>(2); lRec41 = lRec41 + 1) {
            unchecked(this.fRec6_2[lRec41] = 0.0);
        }
        for (let lRec42: i32 = 0; lRec42 < <i32>(2); lRec42 = lRec42 + 1) {
            unchecked(this.fRec6_3[lRec42] = 0.0);
        }
        for (let lRec43: i32 = 0; lRec43 < <i32>(2); lRec43 = lRec43 + 1) {
            unchecked(this.fRec6_4[lRec43] = 0.0);
        }
        for (let lRec44: i32 = 0; lRec44 < <i32>(2); lRec44 = lRec44 + 1) {
            unchecked(this.fRec6_5[lRec44] = 0.0);
        }
        for (let lRec45: i32 = 0; lRec45 < <i32>(2); lRec45 = lRec45 + 1) {
            unchecked(this.fRec7[lRec45] = 0.0);
        }
        for (let lRec46: i32 = 0; lRec46 < <i32>(2); lRec46 = lRec46 + 1) {
            unchecked(this.fRec7_1[lRec46] = 0.0);
        }
        for (let lRec47: i32 = 0; lRec47 < <i32>(2); lRec47 = lRec47 + 1) {
            unchecked(this.fRec7_2[lRec47] = 0.0);
        }
        for (let lRec48: i32 = 0; lRec48 < <i32>(2); lRec48 = lRec48 + 1) {
            unchecked(this.fRec7_3[lRec48] = 0.0);
        }
        for (let lRec49: i32 = 0; lRec49 < <i32>(2); lRec49 = lRec49 + 1) {
            unchecked(this.fRec7_4[lRec49] = 0.0);
        }
        for (let lRec50: i32 = 0; lRec50 < <i32>(2); lRec50 = lRec50 + 1) {
            unchecked(this.fRec7_5[lRec50] = 0.0);
        }
        for (let lRec51: i32 = 0; lRec51 < <i32>(2); lRec51 = lRec51 + 1) {
            unchecked(this.fRec8[lRec51] = 0.0);
        }
        for (let lRec52: i32 = 0; lRec52 < <i32>(2); lRec52 = lRec52 + 1) {
            unchecked(this.fRec8_1[lRec52] = 0.0);
        }
        for (let lRec53: i32 = 0; lRec53 < <i32>(2); lRec53 = lRec53 + 1) {
            unchecked(this.fRec8_2[lRec53] = 0.0);
        }
        for (let lRec54: i32 = 0; lRec54 < <i32>(2); lRec54 = lRec54 + 1) {
            unchecked(this.fRec8_3[lRec54] = 0.0);
        }
        for (let lRec55: i32 = 0; lRec55 < <i32>(2); lRec55 = lRec55 + 1) {
            unchecked(this.fRec8_4[lRec55] = 0.0);
        }
        for (let lRec56: i32 = 0; lRec56 < <i32>(2); lRec56 = lRec56 + 1) {
            unchecked(this.fRec8_5[lRec56] = 0.0);
        }
        for (let lRec57: i32 = 0; lRec57 < <i32>(2); lRec57 = lRec57 + 1) {
            unchecked(this.fRec9[lRec57] = 0.0);
        }
        for (let lRec58: i32 = 0; lRec58 < <i32>(2); lRec58 = lRec58 + 1) {
            unchecked(this.fRec9_1[lRec58] = 0.0);
        }
        for (let lRec59: i32 = 0; lRec59 < <i32>(2); lRec59 = lRec59 + 1) {
            unchecked(this.fRec9_2[lRec59] = 0.0);
        }
        for (let lRec60: i32 = 0; lRec60 < <i32>(2); lRec60 = lRec60 + 1) {
            unchecked(this.fRec9_3[lRec60] = 0.0);
        }
        for (let lRec61: i32 = 0; lRec61 < <i32>(2); lRec61 = lRec61 + 1) {
            unchecked(this.fRec9_4[lRec61] = 0.0);
        }
        for (let lRec62: i32 = 0; lRec62 < <i32>(2); lRec62 = lRec62 + 1) {
            unchecked(this.fRec9_5[lRec62] = 0.0);
        }
        for (let lRec63: i32 = 0; lRec63 < <i32>(2); lRec63 = lRec63 + 1) {
            unchecked(this.fRec10[lRec63] = 0.0);
        }
        for (let lRec64: i32 = 0; lRec64 < <i32>(2); lRec64 = lRec64 + 1) {
            unchecked(this.fRec10_1[lRec64] = 0.0);
        }
        for (let lRec65: i32 = 0; lRec65 < <i32>(2); lRec65 = lRec65 + 1) {
            unchecked(this.fRec10_2[lRec65] = 0.0);
        }
        for (let lRec66: i32 = 0; lRec66 < <i32>(2); lRec66 = lRec66 + 1) {
            unchecked(this.fRec10_3[lRec66] = 0.0);
        }
        for (let lRec67: i32 = 0; lRec67 < <i32>(2); lRec67 = lRec67 + 1) {
            unchecked(this.fRec10_4[lRec67] = 0.0);
        }
        for (let lRec68: i32 = 0; lRec68 < <i32>(2); lRec68 = lRec68 + 1) {
            unchecked(this.fRec10_5[lRec68] = 0.0);
        }
        for (let lRec69: i32 = 0; lRec69 < <i32>(2); lRec69 = lRec69 + 1) {
            unchecked(this.fRec11[lRec69] = 0.0);
        }
        for (let lRec70: i32 = 0; lRec70 < <i32>(2); lRec70 = lRec70 + 1) {
            unchecked(this.fRec11_1[lRec70] = 0.0);
        }
        for (let lRec71: i32 = 0; lRec71 < <i32>(2); lRec71 = lRec71 + 1) {
            unchecked(this.fRec11_2[lRec71] = 0.0);
        }
        for (let lRec72: i32 = 0; lRec72 < <i32>(2); lRec72 = lRec72 + 1) {
            unchecked(this.fRec11_3[lRec72] = 0.0);
        }
        for (let lRec73: i32 = 0; lRec73 < <i32>(2); lRec73 = lRec73 + 1) {
            unchecked(this.fRec11_4[lRec73] = 0.0);
        }
        for (let lRec74: i32 = 0; lRec74 < <i32>(2); lRec74 = lRec74 + 1) {
            unchecked(this.fRec11_5[lRec74] = 0.0);
        }
        for (let lRec75: i32 = 0; lRec75 < <i32>(2); lRec75 = lRec75 + 1) {
            unchecked(this.fRec12[lRec75] = 0.0);
        }
        for (let lRec76: i32 = 0; lRec76 < <i32>(2); lRec76 = lRec76 + 1) {
            unchecked(this.fRec12_1[lRec76] = 0.0);
        }
        for (let lRec77: i32 = 0; lRec77 < <i32>(2); lRec77 = lRec77 + 1) {
            unchecked(this.fRec12_2[lRec77] = 0.0);
        }
        for (let lRec78: i32 = 0; lRec78 < <i32>(2); lRec78 = lRec78 + 1) {
            unchecked(this.fRec12_3[lRec78] = 0.0);
        }
        for (let lRec79: i32 = 0; lRec79 < <i32>(2); lRec79 = lRec79 + 1) {
            unchecked(this.fRec12_4[lRec79] = 0.0);
        }
        for (let lRec80: i32 = 0; lRec80 < <i32>(2); lRec80 = lRec80 + 1) {
            unchecked(this.fRec12_5[lRec80] = 0.0);
        }
        for (let lRec81: i32 = 0; lRec81 < <i32>(2); lRec81 = lRec81 + 1) {
            unchecked(this.fRec13[lRec81] = 0.0);
        }
        for (let lRec82: i32 = 0; lRec82 < <i32>(2); lRec82 = lRec82 + 1) {
            unchecked(this.fRec13_1[lRec82] = 0.0);
        }
        for (let lRec83: i32 = 0; lRec83 < <i32>(2); lRec83 = lRec83 + 1) {
            unchecked(this.fRec13_2[lRec83] = 0.0);
        }
        for (let lRec84: i32 = 0; lRec84 < <i32>(2); lRec84 = lRec84 + 1) {
            unchecked(this.fRec13_3[lRec84] = 0.0);
        }
        for (let lRec85: i32 = 0; lRec85 < <i32>(2); lRec85 = lRec85 + 1) {
            unchecked(this.fRec13_4[lRec85] = 0.0);
        }
        for (let lRec86: i32 = 0; lRec86 < <i32>(2); lRec86 = lRec86 + 1) {
            unchecked(this.fRec13_5[lRec86] = 0.0);
        }
        for (let lRec87: i32 = 0; lRec87 < <i32>(2); lRec87 = lRec87 + 1) {
            unchecked(this.fRec14[lRec87] = 0.0);
        }
        for (let lRec88: i32 = 0; lRec88 < <i32>(2); lRec88 = lRec88 + 1) {
            unchecked(this.fRec14_1[lRec88] = 0.0);
        }
        for (let lRec89: i32 = 0; lRec89 < <i32>(2); lRec89 = lRec89 + 1) {
            unchecked(this.fRec14_2[lRec89] = 0.0);
        }
        for (let lRec90: i32 = 0; lRec90 < <i32>(2); lRec90 = lRec90 + 1) {
            unchecked(this.fRec14_3[lRec90] = 0.0);
        }
        for (let lRec91: i32 = 0; lRec91 < <i32>(2); lRec91 = lRec91 + 1) {
            unchecked(this.fRec14_4[lRec91] = 0.0);
        }
        for (let lRec92: i32 = 0; lRec92 < <i32>(2); lRec92 = lRec92 + 1) {
            unchecked(this.fRec14_5[lRec92] = 0.0);
        }
        for (let lRec93: i32 = 0; lRec93 < <i32>(2); lRec93 = lRec93 + 1) {
            unchecked(this.fRec15[lRec93] = 0.0);
        }
        for (let lRec94: i32 = 0; lRec94 < <i32>(2); lRec94 = lRec94 + 1) {
            unchecked(this.fRec15_1[lRec94] = 0.0);
        }
        for (let lRec95: i32 = 0; lRec95 < <i32>(2); lRec95 = lRec95 + 1) {
            unchecked(this.fRec15_2[lRec95] = 0.0);
        }
        for (let lRec96: i32 = 0; lRec96 < <i32>(2); lRec96 = lRec96 + 1) {
            unchecked(this.fRec15_3[lRec96] = 0.0);
        }
        for (let lRec97: i32 = 0; lRec97 < <i32>(2); lRec97 = lRec97 + 1) {
            unchecked(this.fRec15_4[lRec97] = 0.0);
        }
        for (let lRec98: i32 = 0; lRec98 < <i32>(2); lRec98 = lRec98 + 1) {
            unchecked(this.fRec15_5[lRec98] = 0.0);
        }
        for (let lRec99: i32 = 0; lRec99 < <i32>(2); lRec99 = lRec99 + 1) {
            unchecked(this.fRec16[lRec99] = 0.0);
        }
        for (let lRec100: i32 = 0; lRec100 < <i32>(2); lRec100 = lRec100 + 1) {
            unchecked(this.fRec16_1[lRec100] = 0.0);
        }
        for (let lRec101: i32 = 0; lRec101 < <i32>(2); lRec101 = lRec101 + 1) {
            unchecked(this.fRec16_2[lRec101] = 0.0);
        }
        for (let lRec102: i32 = 0; lRec102 < <i32>(2); lRec102 = lRec102 + 1) {
            unchecked(this.fRec16_3[lRec102] = 0.0);
        }
        for (let lRec103: i32 = 0; lRec103 < <i32>(2); lRec103 = lRec103 + 1) {
            unchecked(this.fRec16_4[lRec103] = 0.0);
        }
        for (let lRec104: i32 = 0; lRec104 < <i32>(2); lRec104 = lRec104 + 1) {
            unchecked(this.fRec16_5[lRec104] = 0.0);
        }
        for (let lRec105: i32 = 0; lRec105 < <i32>(2); lRec105 = lRec105 + 1) {
            unchecked(this.fRec17[lRec105] = 0.0);
        }
        for (let lRec106: i32 = 0; lRec106 < <i32>(2); lRec106 = lRec106 + 1) {
            unchecked(this.fRec17_1[lRec106] = 0.0);
        }
        for (let lRec107: i32 = 0; lRec107 < <i32>(2); lRec107 = lRec107 + 1) {
            unchecked(this.fRec17_2[lRec107] = 0.0);
        }
        for (let lRec108: i32 = 0; lRec108 < <i32>(2); lRec108 = lRec108 + 1) {
            unchecked(this.fRec17_3[lRec108] = 0.0);
        }
        for (let lRec109: i32 = 0; lRec109 < <i32>(2); lRec109 = lRec109 + 1) {
            unchecked(this.fRec17_4[lRec109] = 0.0);
        }
        for (let lRec110: i32 = 0; lRec110 < <i32>(2); lRec110 = lRec110 + 1) {
            unchecked(this.fRec17_5[lRec110] = 0.0);
        }
        for (let lRec111: i32 = 0; lRec111 < <i32>(2); lRec111 = lRec111 + 1) {
            unchecked(this.fRec18[lRec111] = 0.0);
        }
        for (let lRec112: i32 = 0; lRec112 < <i32>(2); lRec112 = lRec112 + 1) {
            unchecked(this.fRec18_1[lRec112] = 0.0);
        }
        for (let lRec113: i32 = 0; lRec113 < <i32>(2); lRec113 = lRec113 + 1) {
            unchecked(this.fRec18_2[lRec113] = 0.0);
        }
        for (let lRec114: i32 = 0; lRec114 < <i32>(2); lRec114 = lRec114 + 1) {
            unchecked(this.fRec18_3[lRec114] = 0.0);
        }
        for (let lRec115: i32 = 0; lRec115 < <i32>(2); lRec115 = lRec115 + 1) {
            unchecked(this.fRec18_4[lRec115] = 0.0);
        }
        for (let lRec116: i32 = 0; lRec116 < <i32>(2); lRec116 = lRec116 + 1) {
            unchecked(this.fRec18_5[lRec116] = 0.0);
        }
        for (let lRec117: i32 = 0; lRec117 < <i32>(2); lRec117 = lRec117 + 1) {
            unchecked(this.fRec19[lRec117] = 0.0);
        }
        for (let lRec118: i32 = 0; lRec118 < <i32>(2); lRec118 = lRec118 + 1) {
            unchecked(this.fRec19_1[lRec118] = 0.0);
        }
        for (let lRec119: i32 = 0; lRec119 < <i32>(2); lRec119 = lRec119 + 1) {
            unchecked(this.fRec19_2[lRec119] = 0.0);
        }
        for (let lRec120: i32 = 0; lRec120 < <i32>(2); lRec120 = lRec120 + 1) {
            unchecked(this.fRec19_3[lRec120] = 0.0);
        }
        for (let lRec121: i32 = 0; lRec121 < <i32>(2); lRec121 = lRec121 + 1) {
            unchecked(this.fRec19_4[lRec121] = 0.0);
        }
        for (let lRec122: i32 = 0; lRec122 < <i32>(2); lRec122 = lRec122 + 1) {
            unchecked(this.fRec19_5[lRec122] = 0.0);
        }
        for (let lRec123: i32 = 0; lRec123 < <i32>(2); lRec123 = lRec123 + 1) {
            unchecked(this.fRec20[lRec123] = 0.0);
        }
        for (let lRec124: i32 = 0; lRec124 < <i32>(2); lRec124 = lRec124 + 1) {
            unchecked(this.fRec20_1[lRec124] = 0.0);
        }
        for (let lRec125: i32 = 0; lRec125 < <i32>(2); lRec125 = lRec125 + 1) {
            unchecked(this.fRec20_2[lRec125] = 0.0);
        }
        for (let lRec126: i32 = 0; lRec126 < <i32>(2); lRec126 = lRec126 + 1) {
            unchecked(this.fRec20_3[lRec126] = 0.0);
        }
        for (let lRec127: i32 = 0; lRec127 < <i32>(2); lRec127 = lRec127 + 1) {
            unchecked(this.fRec20_4[lRec127] = 0.0);
        }
        for (let lRec128: i32 = 0; lRec128 < <i32>(2); lRec128 = lRec128 + 1) {
            unchecked(this.fRec20_5[lRec128] = 0.0);
        }
        for (let lRec129: i32 = 0; lRec129 < <i32>(2); lRec129 = lRec129 + 1) {
            unchecked(this.fRec21[lRec129] = 0.0);
        }
        for (let lRec130: i32 = 0; lRec130 < <i32>(2); lRec130 = lRec130 + 1) {
            unchecked(this.fRec21_1[lRec130] = 0.0);
        }
        for (let lRec131: i32 = 0; lRec131 < <i32>(2); lRec131 = lRec131 + 1) {
            unchecked(this.fRec21_2[lRec131] = 0.0);
        }
        for (let lRec132: i32 = 0; lRec132 < <i32>(2); lRec132 = lRec132 + 1) {
            unchecked(this.fRec21_3[lRec132] = 0.0);
        }
        for (let lRec133: i32 = 0; lRec133 < <i32>(2); lRec133 = lRec133 + 1) {
            unchecked(this.fRec21_4[lRec133] = 0.0);
        }
        for (let lRec134: i32 = 0; lRec134 < <i32>(2); lRec134 = lRec134 + 1) {
            unchecked(this.fRec21_5[lRec134] = 0.0);
        }
        for (let lRec135: i32 = 0; lRec135 < <i32>(2); lRec135 = lRec135 + 1) {
            unchecked(this.fRec22[lRec135] = 0.0);
        }
        for (let lRec136: i32 = 0; lRec136 < <i32>(2); lRec136 = lRec136 + 1) {
            unchecked(this.fRec22_1[lRec136] = 0.0);
        }
        for (let lRec137: i32 = 0; lRec137 < <i32>(2); lRec137 = lRec137 + 1) {
            unchecked(this.fRec22_2[lRec137] = 0.0);
        }
        for (let lRec138: i32 = 0; lRec138 < <i32>(2); lRec138 = lRec138 + 1) {
            unchecked(this.fRec22_3[lRec138] = 0.0);
        }
        for (let lRec139: i32 = 0; lRec139 < <i32>(2); lRec139 = lRec139 + 1) {
            unchecked(this.fRec22_4[lRec139] = 0.0);
        }
        for (let lRec140: i32 = 0; lRec140 < <i32>(2); lRec140 = lRec140 + 1) {
            unchecked(this.fRec22_5[lRec140] = 0.0);
        }
        for (let lRec141: i32 = 0; lRec141 < <i32>(2); lRec141 = lRec141 + 1) {
            unchecked(this.fRec23[lRec141] = 0.0);
        }
        for (let lRec142: i32 = 0; lRec142 < <i32>(2); lRec142 = lRec142 + 1) {
            unchecked(this.fRec23_1[lRec142] = 0.0);
        }
        for (let lRec143: i32 = 0; lRec143 < <i32>(2); lRec143 = lRec143 + 1) {
            unchecked(this.fRec23_2[lRec143] = 0.0);
        }
        for (let lRec144: i32 = 0; lRec144 < <i32>(2); lRec144 = lRec144 + 1) {
            unchecked(this.fRec23_3[lRec144] = 0.0);
        }
        for (let lRec145: i32 = 0; lRec145 < <i32>(2); lRec145 = lRec145 + 1) {
            unchecked(this.fRec23_4[lRec145] = 0.0);
        }
        for (let lRec146: i32 = 0; lRec146 < <i32>(2); lRec146 = lRec146 + 1) {
            unchecked(this.fRec23_5[lRec146] = 0.0);
        }
        for (let lRec147: i32 = 0; lRec147 < <i32>(2); lRec147 = lRec147 + 1) {
            unchecked(this.fRec24[lRec147] = 0.0);
        }
        for (let lRec148: i32 = 0; lRec148 < <i32>(2); lRec148 = lRec148 + 1) {
            unchecked(this.fRec24_1[lRec148] = 0.0);
        }
        for (let lRec149: i32 = 0; lRec149 < <i32>(2); lRec149 = lRec149 + 1) {
            unchecked(this.fRec24_2[lRec149] = 0.0);
        }
        for (let lRec150: i32 = 0; lRec150 < <i32>(2); lRec150 = lRec150 + 1) {
            unchecked(this.fRec24_3[lRec150] = 0.0);
        }
        for (let lRec151: i32 = 0; lRec151 < <i32>(2); lRec151 = lRec151 + 1) {
            unchecked(this.fRec24_4[lRec151] = 0.0);
        }
        for (let lRec152: i32 = 0; lRec152 < <i32>(2); lRec152 = lRec152 + 1) {
            unchecked(this.fRec24_5[lRec152] = 0.0);
        }
        for (let lRec153: i32 = 0; lRec153 < <i32>(2); lRec153 = lRec153 + 1) {
            unchecked(this.fRec25[lRec153] = 0.0);
        }
        for (let lRec154: i32 = 0; lRec154 < <i32>(2); lRec154 = lRec154 + 1) {
            unchecked(this.fRec25_1[lRec154] = 0.0);
        }
        for (let lRec155: i32 = 0; lRec155 < <i32>(2); lRec155 = lRec155 + 1) {
            unchecked(this.fRec25_2[lRec155] = 0.0);
        }
        for (let lRec156: i32 = 0; lRec156 < <i32>(2); lRec156 = lRec156 + 1) {
            unchecked(this.fRec25_3[lRec156] = 0.0);
        }
        for (let lRec157: i32 = 0; lRec157 < <i32>(2); lRec157 = lRec157 + 1) {
            unchecked(this.fRec25_4[lRec157] = 0.0);
        }
        for (let lRec158: i32 = 0; lRec158 < <i32>(2); lRec158 = lRec158 + 1) {
            unchecked(this.fRec25_5[lRec158] = 0.0);
        }
        for (let lRec159: i32 = 0; lRec159 < <i32>(2); lRec159 = lRec159 + 1) {
            unchecked(this.fRec26[lRec159] = 0.0);
        }
        for (let lRec160: i32 = 0; lRec160 < <i32>(2); lRec160 = lRec160 + 1) {
            unchecked(this.fRec26_1[lRec160] = 0.0);
        }
        for (let lRec161: i32 = 0; lRec161 < <i32>(2); lRec161 = lRec161 + 1) {
            unchecked(this.fRec26_2[lRec161] = 0.0);
        }
        for (let lRec162: i32 = 0; lRec162 < <i32>(2); lRec162 = lRec162 + 1) {
            unchecked(this.fRec26_3[lRec162] = 0.0);
        }
        for (let lRec163: i32 = 0; lRec163 < <i32>(2); lRec163 = lRec163 + 1) {
            unchecked(this.fRec26_4[lRec163] = 0.0);
        }
        for (let lRec164: i32 = 0; lRec164 < <i32>(2); lRec164 = lRec164 + 1) {
            unchecked(this.fRec26_5[lRec164] = 0.0);
        }
        for (let lRec165: i32 = 0; lRec165 < <i32>(2); lRec165 = lRec165 + 1) {
            unchecked(this.fRec27[lRec165] = 0.0);
        }
        for (let lRec166: i32 = 0; lRec166 < <i32>(2); lRec166 = lRec166 + 1) {
            unchecked(this.fRec27_1[lRec166] = 0.0);
        }
        for (let lRec167: i32 = 0; lRec167 < <i32>(2); lRec167 = lRec167 + 1) {
            unchecked(this.fRec27_2[lRec167] = 0.0);
        }
        for (let lRec168: i32 = 0; lRec168 < <i32>(2); lRec168 = lRec168 + 1) {
            unchecked(this.fRec27_3[lRec168] = 0.0);
        }
        for (let lRec169: i32 = 0; lRec169 < <i32>(2); lRec169 = lRec169 + 1) {
            unchecked(this.fRec27_4[lRec169] = 0.0);
        }
        for (let lRec170: i32 = 0; lRec170 < <i32>(2); lRec170 = lRec170 + 1) {
            unchecked(this.fRec27_5[lRec170] = 0.0);
        }
        for (let lRec171: i32 = 0; lRec171 < <i32>(2); lRec171 = lRec171 + 1) {
            unchecked(this.fRec28[lRec171] = 0.0);
        }
        for (let lRec172: i32 = 0; lRec172 < <i32>(2); lRec172 = lRec172 + 1) {
            unchecked(this.fRec28_1[lRec172] = 0.0);
        }
        for (let lRec173: i32 = 0; lRec173 < <i32>(2); lRec173 = lRec173 + 1) {
            unchecked(this.fRec28_2[lRec173] = 0.0);
        }
        for (let lRec174: i32 = 0; lRec174 < <i32>(2); lRec174 = lRec174 + 1) {
            unchecked(this.fRec28_3[lRec174] = 0.0);
        }
        for (let lRec175: i32 = 0; lRec175 < <i32>(2); lRec175 = lRec175 + 1) {
            unchecked(this.fRec28_4[lRec175] = 0.0);
        }
        for (let lRec176: i32 = 0; lRec176 < <i32>(2); lRec176 = lRec176 + 1) {
            unchecked(this.fRec28_5[lRec176] = 0.0);
        }
        for (let lRec177: i32 = 0; lRec177 < <i32>(2); lRec177 = lRec177 + 1) {
            unchecked(this.fRec29[lRec177] = 0.0);
        }
        for (let lRec178: i32 = 0; lRec178 < <i32>(2); lRec178 = lRec178 + 1) {
            unchecked(this.fRec29_1[lRec178] = 0.0);
        }
        for (let lRec179: i32 = 0; lRec179 < <i32>(2); lRec179 = lRec179 + 1) {
            unchecked(this.fRec29_2[lRec179] = 0.0);
        }
        for (let lRec180: i32 = 0; lRec180 < <i32>(2); lRec180 = lRec180 + 1) {
            unchecked(this.fRec29_3[lRec180] = 0.0);
        }
        for (let lRec181: i32 = 0; lRec181 < <i32>(2); lRec181 = lRec181 + 1) {
            unchecked(this.fRec29_4[lRec181] = 0.0);
        }
        for (let lRec182: i32 = 0; lRec182 < <i32>(2); lRec182 = lRec182 + 1) {
            unchecked(this.fRec29_5[lRec182] = 0.0);
        }
        for (let lRec183: i32 = 0; lRec183 < <i32>(2); lRec183 = lRec183 + 1) {
            unchecked(this.fRec30[lRec183] = 0.0);
        }
        for (let lRec184: i32 = 0; lRec184 < <i32>(2); lRec184 = lRec184 + 1) {
            unchecked(this.fRec30_1[lRec184] = 0.0);
        }
        for (let lRec185: i32 = 0; lRec185 < <i32>(2); lRec185 = lRec185 + 1) {
            unchecked(this.fRec30_2[lRec185] = 0.0);
        }
        for (let lRec186: i32 = 0; lRec186 < <i32>(2); lRec186 = lRec186 + 1) {
            unchecked(this.fRec30_3[lRec186] = 0.0);
        }
        for (let lRec187: i32 = 0; lRec187 < <i32>(2); lRec187 = lRec187 + 1) {
            unchecked(this.fRec30_4[lRec187] = 0.0);
        }
        for (let lRec188: i32 = 0; lRec188 < <i32>(2); lRec188 = lRec188 + 1) {
            unchecked(this.fRec30_5[lRec188] = 0.0);
        }
        for (let lRec189: i32 = 0; lRec189 < <i32>(2); lRec189 = lRec189 + 1) {
            unchecked(this.fRec31[lRec189] = 0.0);
        }
        for (let lRec190: i32 = 0; lRec190 < <i32>(2); lRec190 = lRec190 + 1) {
            unchecked(this.fRec31_1[lRec190] = 0.0);
        }
        for (let lRec191: i32 = 0; lRec191 < <i32>(2); lRec191 = lRec191 + 1) {
            unchecked(this.fRec31_2[lRec191] = 0.0);
        }
        for (let lRec192: i32 = 0; lRec192 < <i32>(2); lRec192 = lRec192 + 1) {
            unchecked(this.fRec31_3[lRec192] = 0.0);
        }
        for (let lRec193: i32 = 0; lRec193 < <i32>(2); lRec193 = lRec193 + 1) {
            unchecked(this.fRec31_4[lRec193] = 0.0);
        }
        for (let lRec194: i32 = 0; lRec194 < <i32>(2); lRec194 = lRec194 + 1) {
            unchecked(this.fRec31_5[lRec194] = 0.0);
        }
        for (let lRec195: i32 = 0; lRec195 < <i32>(2); lRec195 = lRec195 + 1) {
            unchecked(this.fRec32[lRec195] = 0.0);
        }
        for (let lRec196: i32 = 0; lRec196 < <i32>(2); lRec196 = lRec196 + 1) {
            unchecked(this.fRec32_1[lRec196] = 0.0);
        }
        for (let lRec197: i32 = 0; lRec197 < <i32>(2); lRec197 = lRec197 + 1) {
            unchecked(this.fRec32_2[lRec197] = 0.0);
        }
        for (let lRec198: i32 = 0; lRec198 < <i32>(2); lRec198 = lRec198 + 1) {
            unchecked(this.fRec32_3[lRec198] = 0.0);
        }
        for (let lRec199: i32 = 0; lRec199 < <i32>(2); lRec199 = lRec199 + 1) {
            unchecked(this.fRec32_4[lRec199] = 0.0);
        }
        for (let lRec200: i32 = 0; lRec200 < <i32>(2); lRec200 = lRec200 + 1) {
            unchecked(this.fRec32_5[lRec200] = 0.0);
        }
        for (let lRec201: i32 = 0; lRec201 < <i32>(2); lRec201 = lRec201 + 1) {
            unchecked(this.fRec33[lRec201] = 0.0);
        }
        for (let lRec202: i32 = 0; lRec202 < <i32>(2); lRec202 = lRec202 + 1) {
            unchecked(this.fRec33_1[lRec202] = 0.0);
        }
        for (let lRec203: i32 = 0; lRec203 < <i32>(2); lRec203 = lRec203 + 1) {
            unchecked(this.fRec33_2[lRec203] = 0.0);
        }
        for (let lRec204: i32 = 0; lRec204 < <i32>(2); lRec204 = lRec204 + 1) {
            unchecked(this.fRec33_3[lRec204] = 0.0);
        }
        for (let lRec205: i32 = 0; lRec205 < <i32>(2); lRec205 = lRec205 + 1) {
            unchecked(this.fRec33_4[lRec205] = 0.0);
        }
        for (let lRec206: i32 = 0; lRec206 < <i32>(2); lRec206 = lRec206 + 1) {
            unchecked(this.fRec33_5[lRec206] = 0.0);
        }
        for (let lRec207: i32 = 0; lRec207 < <i32>(2); lRec207 = lRec207 + 1) {
            unchecked(this.fRec34[lRec207] = 0.0);
        }
        for (let lRec208: i32 = 0; lRec208 < <i32>(2); lRec208 = lRec208 + 1) {
            unchecked(this.fRec34_1[lRec208] = 0.0);
        }
        for (let lRec209: i32 = 0; lRec209 < <i32>(2); lRec209 = lRec209 + 1) {
            unchecked(this.fRec34_2[lRec209] = 0.0);
        }
        for (let lRec210: i32 = 0; lRec210 < <i32>(2); lRec210 = lRec210 + 1) {
            unchecked(this.fRec34_3[lRec210] = 0.0);
        }
        for (let lRec211: i32 = 0; lRec211 < <i32>(2); lRec211 = lRec211 + 1) {
            unchecked(this.fRec34_4[lRec211] = 0.0);
        }
        for (let lRec212: i32 = 0; lRec212 < <i32>(2); lRec212 = lRec212 + 1) {
            unchecked(this.fRec34_5[lRec212] = 0.0);
        }
        for (let lRec213: i32 = 0; lRec213 < <i32>(2); lRec213 = lRec213 + 1) {
            unchecked(this.fRec35[lRec213] = 0.0);
        }
        for (let lRec214: i32 = 0; lRec214 < <i32>(2); lRec214 = lRec214 + 1) {
            unchecked(this.fRec35_1[lRec214] = 0.0);
        }
        for (let lRec215: i32 = 0; lRec215 < <i32>(2); lRec215 = lRec215 + 1) {
            unchecked(this.fRec35_2[lRec215] = 0.0);
        }
        for (let lRec216: i32 = 0; lRec216 < <i32>(2); lRec216 = lRec216 + 1) {
            unchecked(this.fRec35_3[lRec216] = 0.0);
        }
        for (let lRec217: i32 = 0; lRec217 < <i32>(2); lRec217 = lRec217 + 1) {
            unchecked(this.fRec35_4[lRec217] = 0.0);
        }
        for (let lRec218: i32 = 0; lRec218 < <i32>(2); lRec218 = lRec218 + 1) {
            unchecked(this.fRec35_5[lRec218] = 0.0);
        }
        for (let lRec219: i32 = 0; lRec219 < <i32>(2); lRec219 = lRec219 + 1) {
            unchecked(this.fRec36[lRec219] = 0.0);
        }
        for (let lRec220: i32 = 0; lRec220 < <i32>(2); lRec220 = lRec220 + 1) {
            unchecked(this.fRec36_1[lRec220] = 0.0);
        }
        for (let lRec221: i32 = 0; lRec221 < <i32>(2); lRec221 = lRec221 + 1) {
            unchecked(this.fRec36_2[lRec221] = 0.0);
        }
        for (let lRec222: i32 = 0; lRec222 < <i32>(2); lRec222 = lRec222 + 1) {
            unchecked(this.fRec36_3[lRec222] = 0.0);
        }
        for (let lRec223: i32 = 0; lRec223 < <i32>(2); lRec223 = lRec223 + 1) {
            unchecked(this.fRec36_4[lRec223] = 0.0);
        }
        for (let lRec224: i32 = 0; lRec224 < <i32>(2); lRec224 = lRec224 + 1) {
            unchecked(this.fRec36_5[lRec224] = 0.0);
        }
        for (let lRec225: i32 = 0; lRec225 < <i32>(2); lRec225 = lRec225 + 1) {
            unchecked(this.fRec37[lRec225] = 0.0);
        }
        for (let lRec226: i32 = 0; lRec226 < <i32>(2); lRec226 = lRec226 + 1) {
            unchecked(this.fRec37_1[lRec226] = 0.0);
        }
        for (let lRec227: i32 = 0; lRec227 < <i32>(2); lRec227 = lRec227 + 1) {
            unchecked(this.fRec37_2[lRec227] = 0.0);
        }
        for (let lRec228: i32 = 0; lRec228 < <i32>(2); lRec228 = lRec228 + 1) {
            unchecked(this.fRec37_3[lRec228] = 0.0);
        }
        for (let lRec229: i32 = 0; lRec229 < <i32>(2); lRec229 = lRec229 + 1) {
            unchecked(this.fRec37_4[lRec229] = 0.0);
        }
        for (let lRec230: i32 = 0; lRec230 < <i32>(2); lRec230 = lRec230 + 1) {
            unchecked(this.fRec37_5[lRec230] = 0.0);
        }
        for (let lRec231: i32 = 0; lRec231 < <i32>(2); lRec231 = lRec231 + 1) {
            unchecked(this.fRec38[lRec231] = 0.0);
        }
        for (let lRec232: i32 = 0; lRec232 < <i32>(2); lRec232 = lRec232 + 1) {
            unchecked(this.fRec38_1[lRec232] = 0.0);
        }
        for (let lRec233: i32 = 0; lRec233 < <i32>(2); lRec233 = lRec233 + 1) {
            unchecked(this.fRec38_2[lRec233] = 0.0);
        }
        for (let lRec234: i32 = 0; lRec234 < <i32>(2); lRec234 = lRec234 + 1) {
            unchecked(this.fRec38_3[lRec234] = 0.0);
        }
        for (let lRec235: i32 = 0; lRec235 < <i32>(2); lRec235 = lRec235 + 1) {
            unchecked(this.fRec38_4[lRec235] = 0.0);
        }
        for (let lRec236: i32 = 0; lRec236 < <i32>(2); lRec236 = lRec236 + 1) {
            unchecked(this.fRec38_5[lRec236] = 0.0);
        }
        for (let lRec237: i32 = 0; lRec237 < <i32>(2); lRec237 = lRec237 + 1) {
            unchecked(this.fRec39[lRec237] = 0.0);
        }
        for (let lRec238: i32 = 0; lRec238 < <i32>(2); lRec238 = lRec238 + 1) {
            unchecked(this.fRec39_1[lRec238] = 0.0);
        }
        for (let lRec239: i32 = 0; lRec239 < <i32>(2); lRec239 = lRec239 + 1) {
            unchecked(this.fRec39_2[lRec239] = 0.0);
        }
        for (let lRec240: i32 = 0; lRec240 < <i32>(2); lRec240 = lRec240 + 1) {
            unchecked(this.fRec39_3[lRec240] = 0.0);
        }
        for (let lRec241: i32 = 0; lRec241 < <i32>(2); lRec241 = lRec241 + 1) {
            unchecked(this.fRec39_4[lRec241] = 0.0);
        }
        for (let lRec242: i32 = 0; lRec242 < <i32>(2); lRec242 = lRec242 + 1) {
            unchecked(this.fRec39_5[lRec242] = 0.0);
        }
        for (let lRec243: i32 = 0; lRec243 < <i32>(2); lRec243 = lRec243 + 1) {
            unchecked(this.fRec40[lRec243] = 0.0);
        }
        for (let lRec244: i32 = 0; lRec244 < <i32>(2); lRec244 = lRec244 + 1) {
            unchecked(this.fRec40_1[lRec244] = 0.0);
        }
        for (let lRec245: i32 = 0; lRec245 < <i32>(2); lRec245 = lRec245 + 1) {
            unchecked(this.fRec40_2[lRec245] = 0.0);
        }
        for (let lRec246: i32 = 0; lRec246 < <i32>(2); lRec246 = lRec246 + 1) {
            unchecked(this.fRec40_3[lRec246] = 0.0);
        }
        for (let lRec247: i32 = 0; lRec247 < <i32>(2); lRec247 = lRec247 + 1) {
            unchecked(this.fRec40_4[lRec247] = 0.0);
        }
        for (let lRec248: i32 = 0; lRec248 < <i32>(2); lRec248 = lRec248 + 1) {
            unchecked(this.fRec40_5[lRec248] = 0.0);
        }
        for (let lRec249: i32 = 0; lRec249 < <i32>(2); lRec249 = lRec249 + 1) {
            unchecked(this.fRec41[lRec249] = 0.0);
        }
        for (let lRec250: i32 = 0; lRec250 < <i32>(2); lRec250 = lRec250 + 1) {
            unchecked(this.fRec41_1[lRec250] = 0.0);
        }
        for (let lRec251: i32 = 0; lRec251 < <i32>(2); lRec251 = lRec251 + 1) {
            unchecked(this.fRec41_2[lRec251] = 0.0);
        }
        for (let lRec252: i32 = 0; lRec252 < <i32>(2); lRec252 = lRec252 + 1) {
            unchecked(this.fRec41_3[lRec252] = 0.0);
        }
        for (let lRec253: i32 = 0; lRec253 < <i32>(2); lRec253 = lRec253 + 1) {
            unchecked(this.fRec41_4[lRec253] = 0.0);
        }
        for (let lRec254: i32 = 0; lRec254 < <i32>(2); lRec254 = lRec254 + 1) {
            unchecked(this.fRec41_5[lRec254] = 0.0);
        }
        this.fRec42 = 0.0;
        this.fIOTA = <i32>(0);
    }
    instanceConstants(sample_rate: i32): void {
        this.fSampleRate = sample_rate;
        this.fConst0 = min<f32>(192000.0, max<f32>(1.0, <f32>(this.fSampleRate)));
        this.fConst1 = (1.0 / this.fConst0);
    }
    instanceInit(sample_rate: i32): void {
        this.instanceConstants(sample_rate);
        this.instanceResetUserInterface();
        this.instanceClear();
    }
    init(sample_rate: i32): void {
        MpianoEffectDsp.classInit(sample_rate);
        this.instanceInit(sample_rate);
    }
    control(): void {
        this.fSlow0 = <f32>(this.fHslider0);
        this.fSlow1 = (0.0000000000000005000000018137469 * (1.0 - this.fSlow0));
        this.fSlow2 = (this.fConst1 * <f32>(this.fHslider1));
    }
    frame(inputs: StaticArray<f32>, outputs: StaticArray<f32>): void {
        let fTemp0: f32 = <f32>(inputs[<i32>(0)]);
        let fTemp1: f32 = <f32>(inputs[<i32>(1)]);
        let fTemp2: f32 = unchecked(this.fRec41[<i32>(1)]);
        let fTemp3: f32 = ((0.6000000238418579 * fTemp2) + (0.4000000059604645 * unchecked(this.fRec41_1[<i32>(1)])));
        let fTemp4: f32 = (fTemp0 + fTemp2);
        let fTemp5: f32 = unchecked(this.fRec41_2[<i32>(1)]);
        let fTemp6: f32 = ((0.6000000238418579 * fTemp5) + (0.4000000059604645 * unchecked(this.fRec41_3[<i32>(1)])));
        let fRecBody255: f32 = (((0.9990000128746033 * fTemp0) + (0.0010000000474974513 * fTemp1)) + (0.20999999344348907 * fTemp3));
        let fRecBody256: f32 = fTemp3;
        let fRecBody257: f32 = (((0.9990000128746033 * fTemp1) + (0.0007900000200606883 * fTemp4)) + (0.20999999344348907 * fTemp6));
        let fRecBody258: f32 = fTemp6;
        let fRecBody259: f32 = (0.7900000214576721 * fTemp4);
        let fRecBody260: f32 = (0.7900000214576721 * (fTemp1 + fTemp5));
        unchecked(this.fRec41[<i32>(0)] = fRecBody255);
        unchecked(this.fRec41_1[<i32>(0)] = fRecBody256);
        unchecked(this.fRec41_2[<i32>(0)] = fRecBody257);
        unchecked(this.fRec41_3[<i32>(0)] = fRecBody258);
        unchecked(this.fRec41_4[<i32>(0)] = fRecBody259);
        unchecked(this.fRec41_5[<i32>(0)] = fRecBody260);
        let fTemp7: f32 = unchecked(this.fRec40[<i32>(1)]);
        let fTemp8: f32 = ((0.6000000238418579 * fTemp7) + (0.4000000059604645 * unchecked(this.fRec40_1[<i32>(1)])));
        let fTemp9: f32 = (unchecked(this.fRec41_4[<i32>(0)]) + fTemp7);
        let fTemp10: f32 = unchecked(this.fRec40_2[<i32>(1)]);
        let fTemp11: f32 = ((0.6000000238418579 * fTemp10) + (0.4000000059604645 * unchecked(this.fRec40_3[<i32>(1)])));
        let fRecBody261: f32 = (((0.9990000128746033 * unchecked(this.fRec41_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec41_5[<i32>(0)]))) + (0.20999999344348907 * fTemp8));
        let fRecBody262: f32 = fTemp8;
        let fRecBody263: f32 = (((0.9990000128746033 * unchecked(this.fRec41_5[<i32>(0)])) + (0.0007900000200606883 * fTemp9)) + (0.20999999344348907 * fTemp11));
        let fRecBody264: f32 = fTemp11;
        let fRecBody265: f32 = (0.7900000214576721 * fTemp9);
        let fRecBody266: f32 = (0.7900000214576721 * (unchecked(this.fRec41_5[<i32>(0)]) + fTemp10));
        unchecked(this.fRec40[<i32>(0)] = fRecBody261);
        unchecked(this.fRec40_1[<i32>(0)] = fRecBody262);
        unchecked(this.fRec40_2[<i32>(0)] = fRecBody263);
        unchecked(this.fRec40_3[<i32>(0)] = fRecBody264);
        unchecked(this.fRec40_4[<i32>(0)] = fRecBody265);
        unchecked(this.fRec40_5[<i32>(0)] = fRecBody266);
        let fTemp12: f32 = unchecked(this.fRec39[<i32>(1)]);
        let fTemp13: f32 = ((0.6000000238418579 * fTemp12) + (0.4000000059604645 * unchecked(this.fRec39_1[<i32>(1)])));
        let fTemp14: f32 = (unchecked(this.fRec40_4[<i32>(0)]) + fTemp12);
        let fTemp15: f32 = unchecked(this.fRec39_2[<i32>(1)]);
        let fTemp16: f32 = ((0.6000000238418579 * fTemp15) + (0.4000000059604645 * unchecked(this.fRec39_3[<i32>(1)])));
        let fRecBody267: f32 = (((0.9990000128746033 * unchecked(this.fRec40_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec40_5[<i32>(0)]))) + (0.20999999344348907 * fTemp13));
        let fRecBody268: f32 = fTemp13;
        let fRecBody269: f32 = (((0.9990000128746033 * unchecked(this.fRec40_5[<i32>(0)])) + (0.0007900000200606883 * fTemp14)) + (0.20999999344348907 * fTemp16));
        let fRecBody270: f32 = fTemp16;
        let fRecBody271: f32 = (0.7900000214576721 * fTemp14);
        let fRecBody272: f32 = (0.7900000214576721 * (unchecked(this.fRec40_5[<i32>(0)]) + fTemp15));
        unchecked(this.fRec39[<i32>(0)] = fRecBody267);
        unchecked(this.fRec39_1[<i32>(0)] = fRecBody268);
        unchecked(this.fRec39_2[<i32>(0)] = fRecBody269);
        unchecked(this.fRec39_3[<i32>(0)] = fRecBody270);
        unchecked(this.fRec39_4[<i32>(0)] = fRecBody271);
        unchecked(this.fRec39_5[<i32>(0)] = fRecBody272);
        let fTemp17: f32 = unchecked(this.fRec38[<i32>(1)]);
        let fTemp18: f32 = ((0.6000000238418579 * fTemp17) + (0.4000000059604645 * unchecked(this.fRec38_1[<i32>(1)])));
        let fTemp19: f32 = (unchecked(this.fRec39_4[<i32>(0)]) + fTemp17);
        let fTemp20: f32 = unchecked(this.fRec38_2[<i32>(1)]);
        let fTemp21: f32 = ((0.6000000238418579 * fTemp20) + (0.4000000059604645 * unchecked(this.fRec38_3[<i32>(1)])));
        let fRecBody273: f32 = (((0.9990000128746033 * unchecked(this.fRec39_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec39_5[<i32>(0)]))) + (0.20999999344348907 * fTemp18));
        let fRecBody274: f32 = fTemp18;
        let fRecBody275: f32 = (((0.9990000128746033 * unchecked(this.fRec39_5[<i32>(0)])) + (0.0007900000200606883 * fTemp19)) + (0.20999999344348907 * fTemp21));
        let fRecBody276: f32 = fTemp21;
        let fRecBody277: f32 = (0.7900000214576721 * fTemp19);
        let fRecBody278: f32 = (0.7900000214576721 * (unchecked(this.fRec39_5[<i32>(0)]) + fTemp20));
        unchecked(this.fRec38[<i32>(0)] = fRecBody273);
        unchecked(this.fRec38_1[<i32>(0)] = fRecBody274);
        unchecked(this.fRec38_2[<i32>(0)] = fRecBody275);
        unchecked(this.fRec38_3[<i32>(0)] = fRecBody276);
        unchecked(this.fRec38_4[<i32>(0)] = fRecBody277);
        unchecked(this.fRec38_5[<i32>(0)] = fRecBody278);
        let fTemp22: f32 = unchecked(this.fRec37[<i32>(1)]);
        let fTemp23: f32 = ((0.6000000238418579 * fTemp22) + (0.4000000059604645 * unchecked(this.fRec37_1[<i32>(1)])));
        let fTemp24: f32 = (unchecked(this.fRec38_4[<i32>(0)]) + fTemp22);
        let fTemp25: f32 = unchecked(this.fRec37_2[<i32>(1)]);
        let fTemp26: f32 = ((0.6000000238418579 * fTemp25) + (0.4000000059604645 * unchecked(this.fRec37_3[<i32>(1)])));
        let fRecBody279: f32 = (((0.9990000128746033 * unchecked(this.fRec38_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec38_5[<i32>(0)]))) + (0.20999999344348907 * fTemp23));
        let fRecBody280: f32 = fTemp23;
        let fRecBody281: f32 = (((0.9990000128746033 * unchecked(this.fRec38_5[<i32>(0)])) + (0.0007900000200606883 * fTemp24)) + (0.20999999344348907 * fTemp26));
        let fRecBody282: f32 = fTemp26;
        let fRecBody283: f32 = (0.7900000214576721 * fTemp24);
        let fRecBody284: f32 = (0.7900000214576721 * (unchecked(this.fRec38_5[<i32>(0)]) + fTemp25));
        unchecked(this.fRec37[<i32>(0)] = fRecBody279);
        unchecked(this.fRec37_1[<i32>(0)] = fRecBody280);
        unchecked(this.fRec37_2[<i32>(0)] = fRecBody281);
        unchecked(this.fRec37_3[<i32>(0)] = fRecBody282);
        unchecked(this.fRec37_4[<i32>(0)] = fRecBody283);
        unchecked(this.fRec37_5[<i32>(0)] = fRecBody284);
        let fTemp27: f32 = unchecked(this.fRec36[<i32>(1)]);
        let fTemp28: f32 = ((0.6000000238418579 * fTemp27) + (0.4000000059604645 * unchecked(this.fRec36_1[<i32>(1)])));
        let fTemp29: f32 = (unchecked(this.fRec37_4[<i32>(0)]) + fTemp27);
        let fTemp30: f32 = unchecked(this.fRec36_2[<i32>(1)]);
        let fTemp31: f32 = ((0.6000000238418579 * fTemp30) + (0.4000000059604645 * unchecked(this.fRec36_3[<i32>(1)])));
        let fRecBody285: f32 = (((0.9990000128746033 * unchecked(this.fRec37_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec37_5[<i32>(0)]))) + (0.20999999344348907 * fTemp28));
        let fRecBody286: f32 = fTemp28;
        let fRecBody287: f32 = (((0.9990000128746033 * unchecked(this.fRec37_5[<i32>(0)])) + (0.0007900000200606883 * fTemp29)) + (0.20999999344348907 * fTemp31));
        let fRecBody288: f32 = fTemp31;
        let fRecBody289: f32 = (0.7900000214576721 * fTemp29);
        let fRecBody290: f32 = (0.7900000214576721 * (unchecked(this.fRec37_5[<i32>(0)]) + fTemp30));
        unchecked(this.fRec36[<i32>(0)] = fRecBody285);
        unchecked(this.fRec36_1[<i32>(0)] = fRecBody286);
        unchecked(this.fRec36_2[<i32>(0)] = fRecBody287);
        unchecked(this.fRec36_3[<i32>(0)] = fRecBody288);
        unchecked(this.fRec36_4[<i32>(0)] = fRecBody289);
        unchecked(this.fRec36_5[<i32>(0)] = fRecBody290);
        let fTemp32: f32 = unchecked(this.fRec35[<i32>(1)]);
        let fTemp33: f32 = ((0.6000000238418579 * fTemp32) + (0.4000000059604645 * unchecked(this.fRec35_1[<i32>(1)])));
        let fTemp34: f32 = (unchecked(this.fRec36_4[<i32>(0)]) + fTemp32);
        let fTemp35: f32 = unchecked(this.fRec35_2[<i32>(1)]);
        let fTemp36: f32 = ((0.6000000238418579 * fTemp35) + (0.4000000059604645 * unchecked(this.fRec35_3[<i32>(1)])));
        let fRecBody291: f32 = (((0.9990000128746033 * unchecked(this.fRec36_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec36_5[<i32>(0)]))) + (0.20999999344348907 * fTemp33));
        let fRecBody292: f32 = fTemp33;
        let fRecBody293: f32 = (((0.9990000128746033 * unchecked(this.fRec36_5[<i32>(0)])) + (0.0007900000200606883 * fTemp34)) + (0.20999999344348907 * fTemp36));
        let fRecBody294: f32 = fTemp36;
        let fRecBody295: f32 = (0.7900000214576721 * fTemp34);
        let fRecBody296: f32 = (0.7900000214576721 * (unchecked(this.fRec36_5[<i32>(0)]) + fTemp35));
        unchecked(this.fRec35[<i32>(0)] = fRecBody291);
        unchecked(this.fRec35_1[<i32>(0)] = fRecBody292);
        unchecked(this.fRec35_2[<i32>(0)] = fRecBody293);
        unchecked(this.fRec35_3[<i32>(0)] = fRecBody294);
        unchecked(this.fRec35_4[<i32>(0)] = fRecBody295);
        unchecked(this.fRec35_5[<i32>(0)] = fRecBody296);
        let fTemp37: f32 = unchecked(this.fRec34[<i32>(1)]);
        let fTemp38: f32 = ((0.6000000238418579 * fTemp37) + (0.4000000059604645 * unchecked(this.fRec34_1[<i32>(1)])));
        let fTemp39: f32 = (unchecked(this.fRec35_4[<i32>(0)]) + fTemp37);
        let fTemp40: f32 = unchecked(this.fRec34_2[<i32>(1)]);
        let fTemp41: f32 = ((0.6000000238418579 * fTemp40) + (0.4000000059604645 * unchecked(this.fRec34_3[<i32>(1)])));
        let fRecBody297: f32 = (((0.9990000128746033 * unchecked(this.fRec35_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec35_5[<i32>(0)]))) + (0.20999999344348907 * fTemp38));
        let fRecBody298: f32 = fTemp38;
        let fRecBody299: f32 = (((0.9990000128746033 * unchecked(this.fRec35_5[<i32>(0)])) + (0.0007900000200606883 * fTemp39)) + (0.20999999344348907 * fTemp41));
        let fRecBody300: f32 = fTemp41;
        let fRecBody301: f32 = (0.7900000214576721 * fTemp39);
        let fRecBody302: f32 = (0.7900000214576721 * (unchecked(this.fRec35_5[<i32>(0)]) + fTemp40));
        unchecked(this.fRec34[<i32>(0)] = fRecBody297);
        unchecked(this.fRec34_1[<i32>(0)] = fRecBody298);
        unchecked(this.fRec34_2[<i32>(0)] = fRecBody299);
        unchecked(this.fRec34_3[<i32>(0)] = fRecBody300);
        unchecked(this.fRec34_4[<i32>(0)] = fRecBody301);
        unchecked(this.fRec34_5[<i32>(0)] = fRecBody302);
        let fTemp42: f32 = unchecked(this.fRec33[<i32>(1)]);
        let fTemp43: f32 = ((0.6000000238418579 * fTemp42) + (0.4000000059604645 * unchecked(this.fRec33_1[<i32>(1)])));
        let fTemp44: f32 = (unchecked(this.fRec34_4[<i32>(0)]) + fTemp42);
        let fTemp45: f32 = unchecked(this.fRec33_2[<i32>(1)]);
        let fTemp46: f32 = ((0.6000000238418579 * fTemp45) + (0.4000000059604645 * unchecked(this.fRec33_3[<i32>(1)])));
        let fRecBody303: f32 = (((0.9990000128746033 * unchecked(this.fRec34_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec34_5[<i32>(0)]))) + (0.20999999344348907 * fTemp43));
        let fRecBody304: f32 = fTemp43;
        let fRecBody305: f32 = (((0.9990000128746033 * unchecked(this.fRec34_5[<i32>(0)])) + (0.0007900000200606883 * fTemp44)) + (0.20999999344348907 * fTemp46));
        let fRecBody306: f32 = fTemp46;
        let fRecBody307: f32 = (0.7900000214576721 * fTemp44);
        let fRecBody308: f32 = (0.7900000214576721 * (unchecked(this.fRec34_5[<i32>(0)]) + fTemp45));
        unchecked(this.fRec33[<i32>(0)] = fRecBody303);
        unchecked(this.fRec33_1[<i32>(0)] = fRecBody304);
        unchecked(this.fRec33_2[<i32>(0)] = fRecBody305);
        unchecked(this.fRec33_3[<i32>(0)] = fRecBody306);
        unchecked(this.fRec33_4[<i32>(0)] = fRecBody307);
        unchecked(this.fRec33_5[<i32>(0)] = fRecBody308);
        let fTemp47: f32 = unchecked(this.fRec32[<i32>(1)]);
        let fTemp48: f32 = ((0.6000000238418579 * fTemp47) + (0.4000000059604645 * unchecked(this.fRec32_1[<i32>(1)])));
        let fTemp49: f32 = (unchecked(this.fRec33_4[<i32>(0)]) + fTemp47);
        let fTemp50: f32 = unchecked(this.fRec32_2[<i32>(1)]);
        let fTemp51: f32 = ((0.6000000238418579 * fTemp50) + (0.4000000059604645 * unchecked(this.fRec32_3[<i32>(1)])));
        let fRecBody309: f32 = (((0.9990000128746033 * unchecked(this.fRec33_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec33_5[<i32>(0)]))) + (0.20999999344348907 * fTemp48));
        let fRecBody310: f32 = fTemp48;
        let fRecBody311: f32 = (((0.9990000128746033 * unchecked(this.fRec33_5[<i32>(0)])) + (0.0007900000200606883 * fTemp49)) + (0.20999999344348907 * fTemp51));
        let fRecBody312: f32 = fTemp51;
        let fRecBody313: f32 = (0.7900000214576721 * fTemp49);
        let fRecBody314: f32 = (0.7900000214576721 * (unchecked(this.fRec33_5[<i32>(0)]) + fTemp50));
        unchecked(this.fRec32[<i32>(0)] = fRecBody309);
        unchecked(this.fRec32_1[<i32>(0)] = fRecBody310);
        unchecked(this.fRec32_2[<i32>(0)] = fRecBody311);
        unchecked(this.fRec32_3[<i32>(0)] = fRecBody312);
        unchecked(this.fRec32_4[<i32>(0)] = fRecBody313);
        unchecked(this.fRec32_5[<i32>(0)] = fRecBody314);
        let fTemp52: f32 = unchecked(this.fRec31[<i32>(1)]);
        let fTemp53: f32 = ((0.6000000238418579 * fTemp52) + (0.4000000059604645 * unchecked(this.fRec31_1[<i32>(1)])));
        let fTemp54: f32 = (unchecked(this.fRec32_4[<i32>(0)]) + fTemp52);
        let fTemp55: f32 = unchecked(this.fRec31_2[<i32>(1)]);
        let fTemp56: f32 = ((0.6000000238418579 * fTemp55) + (0.4000000059604645 * unchecked(this.fRec31_3[<i32>(1)])));
        let fRecBody315: f32 = (((0.9990000128746033 * unchecked(this.fRec32_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec32_5[<i32>(0)]))) + (0.20999999344348907 * fTemp53));
        let fRecBody316: f32 = fTemp53;
        let fRecBody317: f32 = (((0.9990000128746033 * unchecked(this.fRec32_5[<i32>(0)])) + (0.0007900000200606883 * fTemp54)) + (0.20999999344348907 * fTemp56));
        let fRecBody318: f32 = fTemp56;
        let fRecBody319: f32 = (0.7900000214576721 * fTemp54);
        let fRecBody320: f32 = (0.7900000214576721 * (unchecked(this.fRec32_5[<i32>(0)]) + fTemp55));
        unchecked(this.fRec31[<i32>(0)] = fRecBody315);
        unchecked(this.fRec31_1[<i32>(0)] = fRecBody316);
        unchecked(this.fRec31_2[<i32>(0)] = fRecBody317);
        unchecked(this.fRec31_3[<i32>(0)] = fRecBody318);
        unchecked(this.fRec31_4[<i32>(0)] = fRecBody319);
        unchecked(this.fRec31_5[<i32>(0)] = fRecBody320);
        let fTemp57: f32 = unchecked(this.fRec30[<i32>(1)]);
        let fTemp58: f32 = ((0.6000000238418579 * fTemp57) + (0.4000000059604645 * unchecked(this.fRec30_1[<i32>(1)])));
        let fTemp59: f32 = (unchecked(this.fRec31_4[<i32>(0)]) + fTemp57);
        let fTemp60: f32 = unchecked(this.fRec30_2[<i32>(1)]);
        let fTemp61: f32 = ((0.6000000238418579 * fTemp60) + (0.4000000059604645 * unchecked(this.fRec30_3[<i32>(1)])));
        let fRecBody321: f32 = (((0.9990000128746033 * unchecked(this.fRec31_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec31_5[<i32>(0)]))) + (0.20999999344348907 * fTemp58));
        let fRecBody322: f32 = fTemp58;
        let fRecBody323: f32 = (((0.9990000128746033 * unchecked(this.fRec31_5[<i32>(0)])) + (0.0007900000200606883 * fTemp59)) + (0.20999999344348907 * fTemp61));
        let fRecBody324: f32 = fTemp61;
        let fRecBody325: f32 = (0.7900000214576721 * fTemp59);
        let fRecBody326: f32 = (0.7900000214576721 * (unchecked(this.fRec31_5[<i32>(0)]) + fTemp60));
        unchecked(this.fRec30[<i32>(0)] = fRecBody321);
        unchecked(this.fRec30_1[<i32>(0)] = fRecBody322);
        unchecked(this.fRec30_2[<i32>(0)] = fRecBody323);
        unchecked(this.fRec30_3[<i32>(0)] = fRecBody324);
        unchecked(this.fRec30_4[<i32>(0)] = fRecBody325);
        unchecked(this.fRec30_5[<i32>(0)] = fRecBody326);
        let fTemp62: f32 = unchecked(this.fRec29[<i32>(1)]);
        let fTemp63: f32 = ((0.6000000238418579 * fTemp62) + (0.4000000059604645 * unchecked(this.fRec29_1[<i32>(1)])));
        let fTemp64: f32 = (unchecked(this.fRec30_4[<i32>(0)]) + fTemp62);
        let fTemp65: f32 = unchecked(this.fRec29_2[<i32>(1)]);
        let fTemp66: f32 = ((0.6000000238418579 * fTemp65) + (0.4000000059604645 * unchecked(this.fRec29_3[<i32>(1)])));
        let fRecBody327: f32 = (((0.9990000128746033 * unchecked(this.fRec30_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec30_5[<i32>(0)]))) + (0.20999999344348907 * fTemp63));
        let fRecBody328: f32 = fTemp63;
        let fRecBody329: f32 = (((0.9990000128746033 * unchecked(this.fRec30_5[<i32>(0)])) + (0.0007900000200606883 * fTemp64)) + (0.20999999344348907 * fTemp66));
        let fRecBody330: f32 = fTemp66;
        let fRecBody331: f32 = (0.7900000214576721 * fTemp64);
        let fRecBody332: f32 = (0.7900000214576721 * (unchecked(this.fRec30_5[<i32>(0)]) + fTemp65));
        unchecked(this.fRec29[<i32>(0)] = fRecBody327);
        unchecked(this.fRec29_1[<i32>(0)] = fRecBody328);
        unchecked(this.fRec29_2[<i32>(0)] = fRecBody329);
        unchecked(this.fRec29_3[<i32>(0)] = fRecBody330);
        unchecked(this.fRec29_4[<i32>(0)] = fRecBody331);
        unchecked(this.fRec29_5[<i32>(0)] = fRecBody332);
        let fTemp67: f32 = unchecked(this.fRec28[<i32>(1)]);
        let fTemp68: f32 = ((0.6000000238418579 * fTemp67) + (0.4000000059604645 * unchecked(this.fRec28_1[<i32>(1)])));
        let fTemp69: f32 = (unchecked(this.fRec29_4[<i32>(0)]) + fTemp67);
        let fTemp70: f32 = unchecked(this.fRec28_2[<i32>(1)]);
        let fTemp71: f32 = ((0.6000000238418579 * fTemp70) + (0.4000000059604645 * unchecked(this.fRec28_3[<i32>(1)])));
        let fRecBody333: f32 = (((0.9990000128746033 * unchecked(this.fRec29_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec29_5[<i32>(0)]))) + (0.20999999344348907 * fTemp68));
        let fRecBody334: f32 = fTemp68;
        let fRecBody335: f32 = (((0.9990000128746033 * unchecked(this.fRec29_5[<i32>(0)])) + (0.0007900000200606883 * fTemp69)) + (0.20999999344348907 * fTemp71));
        let fRecBody336: f32 = fTemp71;
        let fRecBody337: f32 = (0.7900000214576721 * fTemp69);
        let fRecBody338: f32 = (0.7900000214576721 * (unchecked(this.fRec29_5[<i32>(0)]) + fTemp70));
        unchecked(this.fRec28[<i32>(0)] = fRecBody333);
        unchecked(this.fRec28_1[<i32>(0)] = fRecBody334);
        unchecked(this.fRec28_2[<i32>(0)] = fRecBody335);
        unchecked(this.fRec28_3[<i32>(0)] = fRecBody336);
        unchecked(this.fRec28_4[<i32>(0)] = fRecBody337);
        unchecked(this.fRec28_5[<i32>(0)] = fRecBody338);
        let fTemp72: f32 = unchecked(this.fRec27[<i32>(1)]);
        let fTemp73: f32 = ((0.6000000238418579 * fTemp72) + (0.4000000059604645 * unchecked(this.fRec27_1[<i32>(1)])));
        let fTemp74: f32 = (unchecked(this.fRec28_4[<i32>(0)]) + fTemp72);
        let fTemp75: f32 = unchecked(this.fRec27_2[<i32>(1)]);
        let fTemp76: f32 = ((0.6000000238418579 * fTemp75) + (0.4000000059604645 * unchecked(this.fRec27_3[<i32>(1)])));
        let fRecBody339: f32 = (((0.9990000128746033 * unchecked(this.fRec28_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec28_5[<i32>(0)]))) + (0.20999999344348907 * fTemp73));
        let fRecBody340: f32 = fTemp73;
        let fRecBody341: f32 = (((0.9990000128746033 * unchecked(this.fRec28_5[<i32>(0)])) + (0.0007900000200606883 * fTemp74)) + (0.20999999344348907 * fTemp76));
        let fRecBody342: f32 = fTemp76;
        let fRecBody343: f32 = (0.7900000214576721 * fTemp74);
        let fRecBody344: f32 = (0.7900000214576721 * (unchecked(this.fRec28_5[<i32>(0)]) + fTemp75));
        unchecked(this.fRec27[<i32>(0)] = fRecBody339);
        unchecked(this.fRec27_1[<i32>(0)] = fRecBody340);
        unchecked(this.fRec27_2[<i32>(0)] = fRecBody341);
        unchecked(this.fRec27_3[<i32>(0)] = fRecBody342);
        unchecked(this.fRec27_4[<i32>(0)] = fRecBody343);
        unchecked(this.fRec27_5[<i32>(0)] = fRecBody344);
        let fTemp77: f32 = unchecked(this.fRec26[<i32>(1)]);
        let fTemp78: f32 = ((0.6000000238418579 * fTemp77) + (0.4000000059604645 * unchecked(this.fRec26_1[<i32>(1)])));
        let fTemp79: f32 = (unchecked(this.fRec27_4[<i32>(0)]) + fTemp77);
        let fTemp80: f32 = unchecked(this.fRec26_2[<i32>(1)]);
        let fTemp81: f32 = ((0.6000000238418579 * fTemp80) + (0.4000000059604645 * unchecked(this.fRec26_3[<i32>(1)])));
        let fRecBody345: f32 = (((0.9990000128746033 * unchecked(this.fRec27_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec27_5[<i32>(0)]))) + (0.20999999344348907 * fTemp78));
        let fRecBody346: f32 = fTemp78;
        let fRecBody347: f32 = (((0.9990000128746033 * unchecked(this.fRec27_5[<i32>(0)])) + (0.0007900000200606883 * fTemp79)) + (0.20999999344348907 * fTemp81));
        let fRecBody348: f32 = fTemp81;
        let fRecBody349: f32 = (0.7900000214576721 * fTemp79);
        let fRecBody350: f32 = (0.7900000214576721 * (unchecked(this.fRec27_5[<i32>(0)]) + fTemp80));
        unchecked(this.fRec26[<i32>(0)] = fRecBody345);
        unchecked(this.fRec26_1[<i32>(0)] = fRecBody346);
        unchecked(this.fRec26_2[<i32>(0)] = fRecBody347);
        unchecked(this.fRec26_3[<i32>(0)] = fRecBody348);
        unchecked(this.fRec26_4[<i32>(0)] = fRecBody349);
        unchecked(this.fRec26_5[<i32>(0)] = fRecBody350);
        let fTemp82: f32 = unchecked(this.fRec25[<i32>(1)]);
        let fTemp83: f32 = ((0.6000000238418579 * fTemp82) + (0.4000000059604645 * unchecked(this.fRec25_1[<i32>(1)])));
        let fTemp84: f32 = (unchecked(this.fRec26_4[<i32>(0)]) + fTemp82);
        let fTemp85: f32 = unchecked(this.fRec25_2[<i32>(1)]);
        let fTemp86: f32 = ((0.6000000238418579 * fTemp85) + (0.4000000059604645 * unchecked(this.fRec25_3[<i32>(1)])));
        let fRecBody351: f32 = (((0.9990000128746033 * unchecked(this.fRec26_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec26_5[<i32>(0)]))) + (0.20999999344348907 * fTemp83));
        let fRecBody352: f32 = fTemp83;
        let fRecBody353: f32 = (((0.9990000128746033 * unchecked(this.fRec26_5[<i32>(0)])) + (0.0007900000200606883 * fTemp84)) + (0.20999999344348907 * fTemp86));
        let fRecBody354: f32 = fTemp86;
        let fRecBody355: f32 = (0.7900000214576721 * fTemp84);
        let fRecBody356: f32 = (0.7900000214576721 * (unchecked(this.fRec26_5[<i32>(0)]) + fTemp85));
        unchecked(this.fRec25[<i32>(0)] = fRecBody351);
        unchecked(this.fRec25_1[<i32>(0)] = fRecBody352);
        unchecked(this.fRec25_2[<i32>(0)] = fRecBody353);
        unchecked(this.fRec25_3[<i32>(0)] = fRecBody354);
        unchecked(this.fRec25_4[<i32>(0)] = fRecBody355);
        unchecked(this.fRec25_5[<i32>(0)] = fRecBody356);
        let fTemp87: f32 = unchecked(this.fRec24[<i32>(1)]);
        let fTemp88: f32 = ((0.6000000238418579 * fTemp87) + (0.4000000059604645 * unchecked(this.fRec24_1[<i32>(1)])));
        let fTemp89: f32 = (unchecked(this.fRec25_4[<i32>(0)]) + fTemp87);
        let fTemp90: f32 = unchecked(this.fRec24_2[<i32>(1)]);
        let fTemp91: f32 = ((0.6000000238418579 * fTemp90) + (0.4000000059604645 * unchecked(this.fRec24_3[<i32>(1)])));
        let fRecBody357: f32 = (((0.9990000128746033 * unchecked(this.fRec25_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec25_5[<i32>(0)]))) + (0.20999999344348907 * fTemp88));
        let fRecBody358: f32 = fTemp88;
        let fRecBody359: f32 = (((0.9990000128746033 * unchecked(this.fRec25_5[<i32>(0)])) + (0.0007900000200606883 * fTemp89)) + (0.20999999344348907 * fTemp91));
        let fRecBody360: f32 = fTemp91;
        let fRecBody361: f32 = (0.7900000214576721 * fTemp89);
        let fRecBody362: f32 = (0.7900000214576721 * (unchecked(this.fRec25_5[<i32>(0)]) + fTemp90));
        unchecked(this.fRec24[<i32>(0)] = fRecBody357);
        unchecked(this.fRec24_1[<i32>(0)] = fRecBody358);
        unchecked(this.fRec24_2[<i32>(0)] = fRecBody359);
        unchecked(this.fRec24_3[<i32>(0)] = fRecBody360);
        unchecked(this.fRec24_4[<i32>(0)] = fRecBody361);
        unchecked(this.fRec24_5[<i32>(0)] = fRecBody362);
        let fTemp92: f32 = unchecked(this.fRec23[<i32>(1)]);
        let fTemp93: f32 = ((0.6000000238418579 * fTemp92) + (0.4000000059604645 * unchecked(this.fRec23_1[<i32>(1)])));
        let fTemp94: f32 = (unchecked(this.fRec24_4[<i32>(0)]) + fTemp92);
        let fTemp95: f32 = unchecked(this.fRec23_2[<i32>(1)]);
        let fTemp96: f32 = ((0.6000000238418579 * fTemp95) + (0.4000000059604645 * unchecked(this.fRec23_3[<i32>(1)])));
        let fRecBody363: f32 = (((0.9990000128746033 * unchecked(this.fRec24_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec24_5[<i32>(0)]))) + (0.20999999344348907 * fTemp93));
        let fRecBody364: f32 = fTemp93;
        let fRecBody365: f32 = (((0.9990000128746033 * unchecked(this.fRec24_5[<i32>(0)])) + (0.0007900000200606883 * fTemp94)) + (0.20999999344348907 * fTemp96));
        let fRecBody366: f32 = fTemp96;
        let fRecBody367: f32 = (0.7900000214576721 * fTemp94);
        let fRecBody368: f32 = (0.7900000214576721 * (unchecked(this.fRec24_5[<i32>(0)]) + fTemp95));
        unchecked(this.fRec23[<i32>(0)] = fRecBody363);
        unchecked(this.fRec23_1[<i32>(0)] = fRecBody364);
        unchecked(this.fRec23_2[<i32>(0)] = fRecBody365);
        unchecked(this.fRec23_3[<i32>(0)] = fRecBody366);
        unchecked(this.fRec23_4[<i32>(0)] = fRecBody367);
        unchecked(this.fRec23_5[<i32>(0)] = fRecBody368);
        let fTemp97: f32 = unchecked(this.fRec22[<i32>(1)]);
        let fTemp98: f32 = ((0.6000000238418579 * fTemp97) + (0.4000000059604645 * unchecked(this.fRec22_1[<i32>(1)])));
        let fTemp99: f32 = (unchecked(this.fRec23_4[<i32>(0)]) + fTemp97);
        let fTemp100: f32 = unchecked(this.fRec22_2[<i32>(1)]);
        let fTemp101: f32 = ((0.6000000238418579 * fTemp100) + (0.4000000059604645 * unchecked(this.fRec22_3[<i32>(1)])));
        let fRecBody369: f32 = (((0.9990000128746033 * unchecked(this.fRec23_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec23_5[<i32>(0)]))) + (0.20999999344348907 * fTemp98));
        let fRecBody370: f32 = fTemp98;
        let fRecBody371: f32 = (((0.9990000128746033 * unchecked(this.fRec23_5[<i32>(0)])) + (0.0007900000200606883 * fTemp99)) + (0.20999999344348907 * fTemp101));
        let fRecBody372: f32 = fTemp101;
        let fRecBody373: f32 = (0.7900000214576721 * fTemp99);
        let fRecBody374: f32 = (0.7900000214576721 * (unchecked(this.fRec23_5[<i32>(0)]) + fTemp100));
        unchecked(this.fRec22[<i32>(0)] = fRecBody369);
        unchecked(this.fRec22_1[<i32>(0)] = fRecBody370);
        unchecked(this.fRec22_2[<i32>(0)] = fRecBody371);
        unchecked(this.fRec22_3[<i32>(0)] = fRecBody372);
        unchecked(this.fRec22_4[<i32>(0)] = fRecBody373);
        unchecked(this.fRec22_5[<i32>(0)] = fRecBody374);
        let fTemp102: f32 = unchecked(this.fRec21[<i32>(1)]);
        let fTemp103: f32 = ((0.6000000238418579 * fTemp102) + (0.4000000059604645 * unchecked(this.fRec21_1[<i32>(1)])));
        let fTemp104: f32 = (unchecked(this.fRec22_4[<i32>(0)]) + fTemp102);
        let fTemp105: f32 = unchecked(this.fRec21_2[<i32>(1)]);
        let fTemp106: f32 = ((0.6000000238418579 * fTemp105) + (0.4000000059604645 * unchecked(this.fRec21_3[<i32>(1)])));
        let fRecBody375: f32 = (((0.9990000128746033 * unchecked(this.fRec22_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec22_5[<i32>(0)]))) + (0.20999999344348907 * fTemp103));
        let fRecBody376: f32 = fTemp103;
        let fRecBody377: f32 = (((0.9990000128746033 * unchecked(this.fRec22_5[<i32>(0)])) + (0.0007900000200606883 * fTemp104)) + (0.20999999344348907 * fTemp106));
        let fRecBody378: f32 = fTemp106;
        let fRecBody379: f32 = (0.7900000214576721 * fTemp104);
        let fRecBody380: f32 = (0.7900000214576721 * (unchecked(this.fRec22_5[<i32>(0)]) + fTemp105));
        unchecked(this.fRec21[<i32>(0)] = fRecBody375);
        unchecked(this.fRec21_1[<i32>(0)] = fRecBody376);
        unchecked(this.fRec21_2[<i32>(0)] = fRecBody377);
        unchecked(this.fRec21_3[<i32>(0)] = fRecBody378);
        unchecked(this.fRec21_4[<i32>(0)] = fRecBody379);
        unchecked(this.fRec21_5[<i32>(0)] = fRecBody380);
        let fTemp107: f32 = unchecked(this.fRec20[<i32>(1)]);
        let fTemp108: f32 = ((0.6000000238418579 * fTemp107) + (0.4000000059604645 * unchecked(this.fRec20_1[<i32>(1)])));
        let fTemp109: f32 = (unchecked(this.fRec21_4[<i32>(0)]) + fTemp107);
        let fTemp110: f32 = unchecked(this.fRec20_2[<i32>(1)]);
        let fTemp111: f32 = ((0.6000000238418579 * fTemp110) + (0.4000000059604645 * unchecked(this.fRec20_3[<i32>(1)])));
        let fRecBody381: f32 = (((0.9990000128746033 * unchecked(this.fRec21_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec21_5[<i32>(0)]))) + (0.20999999344348907 * fTemp108));
        let fRecBody382: f32 = fTemp108;
        let fRecBody383: f32 = (((0.9990000128746033 * unchecked(this.fRec21_5[<i32>(0)])) + (0.0007900000200606883 * fTemp109)) + (0.20999999344348907 * fTemp111));
        let fRecBody384: f32 = fTemp111;
        let fRecBody385: f32 = (0.7900000214576721 * fTemp109);
        let fRecBody386: f32 = (0.7900000214576721 * (unchecked(this.fRec21_5[<i32>(0)]) + fTemp110));
        unchecked(this.fRec20[<i32>(0)] = fRecBody381);
        unchecked(this.fRec20_1[<i32>(0)] = fRecBody382);
        unchecked(this.fRec20_2[<i32>(0)] = fRecBody383);
        unchecked(this.fRec20_3[<i32>(0)] = fRecBody384);
        unchecked(this.fRec20_4[<i32>(0)] = fRecBody385);
        unchecked(this.fRec20_5[<i32>(0)] = fRecBody386);
        let fTemp112: f32 = unchecked(this.fRec19[<i32>(1)]);
        let fTemp113: f32 = ((0.6000000238418579 * fTemp112) + (0.4000000059604645 * unchecked(this.fRec19_1[<i32>(1)])));
        let fTemp114: f32 = (unchecked(this.fRec20_4[<i32>(0)]) + fTemp112);
        let fTemp115: f32 = unchecked(this.fRec19_2[<i32>(1)]);
        let fTemp116: f32 = ((0.6000000238418579 * fTemp115) + (0.4000000059604645 * unchecked(this.fRec19_3[<i32>(1)])));
        let fRecBody387: f32 = (((0.9990000128746033 * unchecked(this.fRec20_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec20_5[<i32>(0)]))) + (0.20999999344348907 * fTemp113));
        let fRecBody388: f32 = fTemp113;
        let fRecBody389: f32 = (((0.9990000128746033 * unchecked(this.fRec20_5[<i32>(0)])) + (0.0007900000200606883 * fTemp114)) + (0.20999999344348907 * fTemp116));
        let fRecBody390: f32 = fTemp116;
        let fRecBody391: f32 = (0.7900000214576721 * fTemp114);
        let fRecBody392: f32 = (0.7900000214576721 * (unchecked(this.fRec20_5[<i32>(0)]) + fTemp115));
        unchecked(this.fRec19[<i32>(0)] = fRecBody387);
        unchecked(this.fRec19_1[<i32>(0)] = fRecBody388);
        unchecked(this.fRec19_2[<i32>(0)] = fRecBody389);
        unchecked(this.fRec19_3[<i32>(0)] = fRecBody390);
        unchecked(this.fRec19_4[<i32>(0)] = fRecBody391);
        unchecked(this.fRec19_5[<i32>(0)] = fRecBody392);
        let fTemp117: f32 = unchecked(this.fRec18[<i32>(1)]);
        let fTemp118: f32 = ((0.6000000238418579 * fTemp117) + (0.4000000059604645 * unchecked(this.fRec18_1[<i32>(1)])));
        let fTemp119: f32 = (unchecked(this.fRec19_4[<i32>(0)]) + fTemp117);
        let fTemp120: f32 = unchecked(this.fRec18_2[<i32>(1)]);
        let fTemp121: f32 = ((0.6000000238418579 * fTemp120) + (0.4000000059604645 * unchecked(this.fRec18_3[<i32>(1)])));
        let fRecBody393: f32 = (((0.9990000128746033 * unchecked(this.fRec19_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec19_5[<i32>(0)]))) + (0.20999999344348907 * fTemp118));
        let fRecBody394: f32 = fTemp118;
        let fRecBody395: f32 = (((0.9990000128746033 * unchecked(this.fRec19_5[<i32>(0)])) + (0.0007900000200606883 * fTemp119)) + (0.20999999344348907 * fTemp121));
        let fRecBody396: f32 = fTemp121;
        let fRecBody397: f32 = (0.7900000214576721 * fTemp119);
        let fRecBody398: f32 = (0.7900000214576721 * (unchecked(this.fRec19_5[<i32>(0)]) + fTemp120));
        unchecked(this.fRec18[<i32>(0)] = fRecBody393);
        unchecked(this.fRec18_1[<i32>(0)] = fRecBody394);
        unchecked(this.fRec18_2[<i32>(0)] = fRecBody395);
        unchecked(this.fRec18_3[<i32>(0)] = fRecBody396);
        unchecked(this.fRec18_4[<i32>(0)] = fRecBody397);
        unchecked(this.fRec18_5[<i32>(0)] = fRecBody398);
        let fTemp122: f32 = unchecked(this.fRec17[<i32>(1)]);
        let fTemp123: f32 = ((0.6000000238418579 * fTemp122) + (0.4000000059604645 * unchecked(this.fRec17_1[<i32>(1)])));
        let fTemp124: f32 = (unchecked(this.fRec18_4[<i32>(0)]) + fTemp122);
        let fTemp125: f32 = unchecked(this.fRec17_2[<i32>(1)]);
        let fTemp126: f32 = ((0.6000000238418579 * fTemp125) + (0.4000000059604645 * unchecked(this.fRec17_3[<i32>(1)])));
        let fRecBody399: f32 = (((0.9990000128746033 * unchecked(this.fRec18_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec18_5[<i32>(0)]))) + (0.20999999344348907 * fTemp123));
        let fRecBody400: f32 = fTemp123;
        let fRecBody401: f32 = (((0.9990000128746033 * unchecked(this.fRec18_5[<i32>(0)])) + (0.0007900000200606883 * fTemp124)) + (0.20999999344348907 * fTemp126));
        let fRecBody402: f32 = fTemp126;
        let fRecBody403: f32 = (0.7900000214576721 * fTemp124);
        let fRecBody404: f32 = (0.7900000214576721 * (unchecked(this.fRec18_5[<i32>(0)]) + fTemp125));
        unchecked(this.fRec17[<i32>(0)] = fRecBody399);
        unchecked(this.fRec17_1[<i32>(0)] = fRecBody400);
        unchecked(this.fRec17_2[<i32>(0)] = fRecBody401);
        unchecked(this.fRec17_3[<i32>(0)] = fRecBody402);
        unchecked(this.fRec17_4[<i32>(0)] = fRecBody403);
        unchecked(this.fRec17_5[<i32>(0)] = fRecBody404);
        let fTemp127: f32 = unchecked(this.fRec16[<i32>(1)]);
        let fTemp128: f32 = ((0.6000000238418579 * fTemp127) + (0.4000000059604645 * unchecked(this.fRec16_1[<i32>(1)])));
        let fTemp129: f32 = (unchecked(this.fRec17_4[<i32>(0)]) + fTemp127);
        let fTemp130: f32 = unchecked(this.fRec16_2[<i32>(1)]);
        let fTemp131: f32 = ((0.6000000238418579 * fTemp130) + (0.4000000059604645 * unchecked(this.fRec16_3[<i32>(1)])));
        let fRecBody405: f32 = (((0.9990000128746033 * unchecked(this.fRec17_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec17_5[<i32>(0)]))) + (0.20999999344348907 * fTemp128));
        let fRecBody406: f32 = fTemp128;
        let fRecBody407: f32 = (((0.9990000128746033 * unchecked(this.fRec17_5[<i32>(0)])) + (0.0007900000200606883 * fTemp129)) + (0.20999999344348907 * fTemp131));
        let fRecBody408: f32 = fTemp131;
        let fRecBody409: f32 = (0.7900000214576721 * fTemp129);
        let fRecBody410: f32 = (0.7900000214576721 * (unchecked(this.fRec17_5[<i32>(0)]) + fTemp130));
        unchecked(this.fRec16[<i32>(0)] = fRecBody405);
        unchecked(this.fRec16_1[<i32>(0)] = fRecBody406);
        unchecked(this.fRec16_2[<i32>(0)] = fRecBody407);
        unchecked(this.fRec16_3[<i32>(0)] = fRecBody408);
        unchecked(this.fRec16_4[<i32>(0)] = fRecBody409);
        unchecked(this.fRec16_5[<i32>(0)] = fRecBody410);
        let fTemp132: f32 = unchecked(this.fRec15[<i32>(1)]);
        let fTemp133: f32 = ((0.6000000238418579 * fTemp132) + (0.4000000059604645 * unchecked(this.fRec15_1[<i32>(1)])));
        let fTemp134: f32 = (unchecked(this.fRec16_4[<i32>(0)]) + fTemp132);
        let fTemp135: f32 = unchecked(this.fRec15_2[<i32>(1)]);
        let fTemp136: f32 = ((0.6000000238418579 * fTemp135) + (0.4000000059604645 * unchecked(this.fRec15_3[<i32>(1)])));
        let fRecBody411: f32 = (((0.9990000128746033 * unchecked(this.fRec16_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec16_5[<i32>(0)]))) + (0.20999999344348907 * fTemp133));
        let fRecBody412: f32 = fTemp133;
        let fRecBody413: f32 = (((0.9990000128746033 * unchecked(this.fRec16_5[<i32>(0)])) + (0.0007900000200606883 * fTemp134)) + (0.20999999344348907 * fTemp136));
        let fRecBody414: f32 = fTemp136;
        let fRecBody415: f32 = (0.7900000214576721 * fTemp134);
        let fRecBody416: f32 = (0.7900000214576721 * (unchecked(this.fRec16_5[<i32>(0)]) + fTemp135));
        unchecked(this.fRec15[<i32>(0)] = fRecBody411);
        unchecked(this.fRec15_1[<i32>(0)] = fRecBody412);
        unchecked(this.fRec15_2[<i32>(0)] = fRecBody413);
        unchecked(this.fRec15_3[<i32>(0)] = fRecBody414);
        unchecked(this.fRec15_4[<i32>(0)] = fRecBody415);
        unchecked(this.fRec15_5[<i32>(0)] = fRecBody416);
        let fTemp137: f32 = unchecked(this.fRec14[<i32>(1)]);
        let fTemp138: f32 = ((0.6000000238418579 * fTemp137) + (0.4000000059604645 * unchecked(this.fRec14_1[<i32>(1)])));
        let fTemp139: f32 = (unchecked(this.fRec15_4[<i32>(0)]) + fTemp137);
        let fTemp140: f32 = unchecked(this.fRec14_2[<i32>(1)]);
        let fTemp141: f32 = ((0.6000000238418579 * fTemp140) + (0.4000000059604645 * unchecked(this.fRec14_3[<i32>(1)])));
        let fRecBody417: f32 = (((0.9990000128746033 * unchecked(this.fRec15_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec15_5[<i32>(0)]))) + (0.20999999344348907 * fTemp138));
        let fRecBody418: f32 = fTemp138;
        let fRecBody419: f32 = (((0.9990000128746033 * unchecked(this.fRec15_5[<i32>(0)])) + (0.0007900000200606883 * fTemp139)) + (0.20999999344348907 * fTemp141));
        let fRecBody420: f32 = fTemp141;
        let fRecBody421: f32 = (0.7900000214576721 * fTemp139);
        let fRecBody422: f32 = (0.7900000214576721 * (unchecked(this.fRec15_5[<i32>(0)]) + fTemp140));
        unchecked(this.fRec14[<i32>(0)] = fRecBody417);
        unchecked(this.fRec14_1[<i32>(0)] = fRecBody418);
        unchecked(this.fRec14_2[<i32>(0)] = fRecBody419);
        unchecked(this.fRec14_3[<i32>(0)] = fRecBody420);
        unchecked(this.fRec14_4[<i32>(0)] = fRecBody421);
        unchecked(this.fRec14_5[<i32>(0)] = fRecBody422);
        let fTemp142: f32 = unchecked(this.fRec13[<i32>(1)]);
        let fTemp143: f32 = ((0.6000000238418579 * fTemp142) + (0.4000000059604645 * unchecked(this.fRec13_1[<i32>(1)])));
        let fTemp144: f32 = (unchecked(this.fRec14_4[<i32>(0)]) + fTemp142);
        let fTemp145: f32 = unchecked(this.fRec13_2[<i32>(1)]);
        let fTemp146: f32 = ((0.6000000238418579 * fTemp145) + (0.4000000059604645 * unchecked(this.fRec13_3[<i32>(1)])));
        let fRecBody423: f32 = (((0.9990000128746033 * unchecked(this.fRec14_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec14_5[<i32>(0)]))) + (0.20999999344348907 * fTemp143));
        let fRecBody424: f32 = fTemp143;
        let fRecBody425: f32 = (((0.9990000128746033 * unchecked(this.fRec14_5[<i32>(0)])) + (0.0007900000200606883 * fTemp144)) + (0.20999999344348907 * fTemp146));
        let fRecBody426: f32 = fTemp146;
        let fRecBody427: f32 = (0.7900000214576721 * fTemp144);
        let fRecBody428: f32 = (0.7900000214576721 * (unchecked(this.fRec14_5[<i32>(0)]) + fTemp145));
        unchecked(this.fRec13[<i32>(0)] = fRecBody423);
        unchecked(this.fRec13_1[<i32>(0)] = fRecBody424);
        unchecked(this.fRec13_2[<i32>(0)] = fRecBody425);
        unchecked(this.fRec13_3[<i32>(0)] = fRecBody426);
        unchecked(this.fRec13_4[<i32>(0)] = fRecBody427);
        unchecked(this.fRec13_5[<i32>(0)] = fRecBody428);
        let fTemp147: f32 = unchecked(this.fRec12[<i32>(1)]);
        let fTemp148: f32 = ((0.6000000238418579 * fTemp147) + (0.4000000059604645 * unchecked(this.fRec12_1[<i32>(1)])));
        let fTemp149: f32 = (unchecked(this.fRec13_4[<i32>(0)]) + fTemp147);
        let fTemp150: f32 = unchecked(this.fRec12_2[<i32>(1)]);
        let fTemp151: f32 = ((0.6000000238418579 * fTemp150) + (0.4000000059604645 * unchecked(this.fRec12_3[<i32>(1)])));
        let fRecBody429: f32 = (((0.9990000128746033 * unchecked(this.fRec13_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec13_5[<i32>(0)]))) + (0.20999999344348907 * fTemp148));
        let fRecBody430: f32 = fTemp148;
        let fRecBody431: f32 = (((0.9990000128746033 * unchecked(this.fRec13_5[<i32>(0)])) + (0.0007900000200606883 * fTemp149)) + (0.20999999344348907 * fTemp151));
        let fRecBody432: f32 = fTemp151;
        let fRecBody433: f32 = (0.7900000214576721 * fTemp149);
        let fRecBody434: f32 = (0.7900000214576721 * (unchecked(this.fRec13_5[<i32>(0)]) + fTemp150));
        unchecked(this.fRec12[<i32>(0)] = fRecBody429);
        unchecked(this.fRec12_1[<i32>(0)] = fRecBody430);
        unchecked(this.fRec12_2[<i32>(0)] = fRecBody431);
        unchecked(this.fRec12_3[<i32>(0)] = fRecBody432);
        unchecked(this.fRec12_4[<i32>(0)] = fRecBody433);
        unchecked(this.fRec12_5[<i32>(0)] = fRecBody434);
        let fTemp152: f32 = unchecked(this.fRec11[<i32>(1)]);
        let fTemp153: f32 = ((0.6000000238418579 * fTemp152) + (0.4000000059604645 * unchecked(this.fRec11_1[<i32>(1)])));
        let fTemp154: f32 = (unchecked(this.fRec12_4[<i32>(0)]) + fTemp152);
        let fTemp155: f32 = unchecked(this.fRec11_2[<i32>(1)]);
        let fTemp156: f32 = ((0.6000000238418579 * fTemp155) + (0.4000000059604645 * unchecked(this.fRec11_3[<i32>(1)])));
        let fRecBody435: f32 = (((0.9990000128746033 * unchecked(this.fRec12_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec12_5[<i32>(0)]))) + (0.20999999344348907 * fTemp153));
        let fRecBody436: f32 = fTemp153;
        let fRecBody437: f32 = (((0.9990000128746033 * unchecked(this.fRec12_5[<i32>(0)])) + (0.0007900000200606883 * fTemp154)) + (0.20999999344348907 * fTemp156));
        let fRecBody438: f32 = fTemp156;
        let fRecBody439: f32 = (0.7900000214576721 * fTemp154);
        let fRecBody440: f32 = (0.7900000214576721 * (unchecked(this.fRec12_5[<i32>(0)]) + fTemp155));
        unchecked(this.fRec11[<i32>(0)] = fRecBody435);
        unchecked(this.fRec11_1[<i32>(0)] = fRecBody436);
        unchecked(this.fRec11_2[<i32>(0)] = fRecBody437);
        unchecked(this.fRec11_3[<i32>(0)] = fRecBody438);
        unchecked(this.fRec11_4[<i32>(0)] = fRecBody439);
        unchecked(this.fRec11_5[<i32>(0)] = fRecBody440);
        let fTemp157: f32 = unchecked(this.fRec10[<i32>(1)]);
        let fTemp158: f32 = ((0.6000000238418579 * fTemp157) + (0.4000000059604645 * unchecked(this.fRec10_1[<i32>(1)])));
        let fTemp159: f32 = (unchecked(this.fRec11_4[<i32>(0)]) + fTemp157);
        let fTemp160: f32 = unchecked(this.fRec10_2[<i32>(1)]);
        let fTemp161: f32 = ((0.6000000238418579 * fTemp160) + (0.4000000059604645 * unchecked(this.fRec10_3[<i32>(1)])));
        let fRecBody441: f32 = (((0.9990000128746033 * unchecked(this.fRec11_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec11_5[<i32>(0)]))) + (0.20999999344348907 * fTemp158));
        let fRecBody442: f32 = fTemp158;
        let fRecBody443: f32 = (((0.9990000128746033 * unchecked(this.fRec11_5[<i32>(0)])) + (0.0007900000200606883 * fTemp159)) + (0.20999999344348907 * fTemp161));
        let fRecBody444: f32 = fTemp161;
        let fRecBody445: f32 = (0.7900000214576721 * fTemp159);
        let fRecBody446: f32 = (0.7900000214576721 * (unchecked(this.fRec11_5[<i32>(0)]) + fTemp160));
        unchecked(this.fRec10[<i32>(0)] = fRecBody441);
        unchecked(this.fRec10_1[<i32>(0)] = fRecBody442);
        unchecked(this.fRec10_2[<i32>(0)] = fRecBody443);
        unchecked(this.fRec10_3[<i32>(0)] = fRecBody444);
        unchecked(this.fRec10_4[<i32>(0)] = fRecBody445);
        unchecked(this.fRec10_5[<i32>(0)] = fRecBody446);
        let fTemp162: f32 = unchecked(this.fRec9[<i32>(1)]);
        let fTemp163: f32 = ((0.6000000238418579 * fTemp162) + (0.4000000059604645 * unchecked(this.fRec9_1[<i32>(1)])));
        let fTemp164: f32 = (unchecked(this.fRec10_4[<i32>(0)]) + fTemp162);
        let fTemp165: f32 = unchecked(this.fRec9_2[<i32>(1)]);
        let fTemp166: f32 = ((0.6000000238418579 * fTemp165) + (0.4000000059604645 * unchecked(this.fRec9_3[<i32>(1)])));
        let fRecBody447: f32 = (((0.9990000128746033 * unchecked(this.fRec10_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec10_5[<i32>(0)]))) + (0.20999999344348907 * fTemp163));
        let fRecBody448: f32 = fTemp163;
        let fRecBody449: f32 = (((0.9990000128746033 * unchecked(this.fRec10_5[<i32>(0)])) + (0.0007900000200606883 * fTemp164)) + (0.20999999344348907 * fTemp166));
        let fRecBody450: f32 = fTemp166;
        let fRecBody451: f32 = (0.7900000214576721 * fTemp164);
        let fRecBody452: f32 = (0.7900000214576721 * (unchecked(this.fRec10_5[<i32>(0)]) + fTemp165));
        unchecked(this.fRec9[<i32>(0)] = fRecBody447);
        unchecked(this.fRec9_1[<i32>(0)] = fRecBody448);
        unchecked(this.fRec9_2[<i32>(0)] = fRecBody449);
        unchecked(this.fRec9_3[<i32>(0)] = fRecBody450);
        unchecked(this.fRec9_4[<i32>(0)] = fRecBody451);
        unchecked(this.fRec9_5[<i32>(0)] = fRecBody452);
        let fTemp167: f32 = unchecked(this.fRec8[<i32>(1)]);
        let fTemp168: f32 = ((0.6000000238418579 * fTemp167) + (0.4000000059604645 * unchecked(this.fRec8_1[<i32>(1)])));
        let fTemp169: f32 = (unchecked(this.fRec9_4[<i32>(0)]) + fTemp167);
        let fTemp170: f32 = unchecked(this.fRec8_2[<i32>(1)]);
        let fTemp171: f32 = ((0.6000000238418579 * fTemp170) + (0.4000000059604645 * unchecked(this.fRec8_3[<i32>(1)])));
        let fRecBody453: f32 = (((0.9990000128746033 * unchecked(this.fRec9_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec9_5[<i32>(0)]))) + (0.20999999344348907 * fTemp168));
        let fRecBody454: f32 = fTemp168;
        let fRecBody455: f32 = (((0.9990000128746033 * unchecked(this.fRec9_5[<i32>(0)])) + (0.0007900000200606883 * fTemp169)) + (0.20999999344348907 * fTemp171));
        let fRecBody456: f32 = fTemp171;
        let fRecBody457: f32 = (0.7900000214576721 * fTemp169);
        let fRecBody458: f32 = (0.7900000214576721 * (unchecked(this.fRec9_5[<i32>(0)]) + fTemp170));
        unchecked(this.fRec8[<i32>(0)] = fRecBody453);
        unchecked(this.fRec8_1[<i32>(0)] = fRecBody454);
        unchecked(this.fRec8_2[<i32>(0)] = fRecBody455);
        unchecked(this.fRec8_3[<i32>(0)] = fRecBody456);
        unchecked(this.fRec8_4[<i32>(0)] = fRecBody457);
        unchecked(this.fRec8_5[<i32>(0)] = fRecBody458);
        let fTemp172: f32 = unchecked(this.fRec7[<i32>(1)]);
        let fTemp173: f32 = ((0.6000000238418579 * fTemp172) + (0.4000000059604645 * unchecked(this.fRec7_1[<i32>(1)])));
        let fTemp174: f32 = (unchecked(this.fRec8_4[<i32>(0)]) + fTemp172);
        let fTemp175: f32 = unchecked(this.fRec7_2[<i32>(1)]);
        let fTemp176: f32 = ((0.6000000238418579 * fTemp175) + (0.4000000059604645 * unchecked(this.fRec7_3[<i32>(1)])));
        let fRecBody459: f32 = (((0.9990000128746033 * unchecked(this.fRec8_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec8_5[<i32>(0)]))) + (0.20999999344348907 * fTemp173));
        let fRecBody460: f32 = fTemp173;
        let fRecBody461: f32 = (((0.9990000128746033 * unchecked(this.fRec8_5[<i32>(0)])) + (0.0007900000200606883 * fTemp174)) + (0.20999999344348907 * fTemp176));
        let fRecBody462: f32 = fTemp176;
        let fRecBody463: f32 = (0.7900000214576721 * fTemp174);
        let fRecBody464: f32 = (0.7900000214576721 * (unchecked(this.fRec8_5[<i32>(0)]) + fTemp175));
        unchecked(this.fRec7[<i32>(0)] = fRecBody459);
        unchecked(this.fRec7_1[<i32>(0)] = fRecBody460);
        unchecked(this.fRec7_2[<i32>(0)] = fRecBody461);
        unchecked(this.fRec7_3[<i32>(0)] = fRecBody462);
        unchecked(this.fRec7_4[<i32>(0)] = fRecBody463);
        unchecked(this.fRec7_5[<i32>(0)] = fRecBody464);
        let fTemp177: f32 = unchecked(this.fRec6[<i32>(1)]);
        let fTemp178: f32 = ((0.6000000238418579 * fTemp177) + (0.4000000059604645 * unchecked(this.fRec6_1[<i32>(1)])));
        let fTemp179: f32 = (unchecked(this.fRec7_4[<i32>(0)]) + fTemp177);
        let fTemp180: f32 = unchecked(this.fRec6_2[<i32>(1)]);
        let fTemp181: f32 = ((0.6000000238418579 * fTemp180) + (0.4000000059604645 * unchecked(this.fRec6_3[<i32>(1)])));
        let fRecBody465: f32 = (((0.9990000128746033 * unchecked(this.fRec7_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec7_5[<i32>(0)]))) + (0.20999999344348907 * fTemp178));
        let fRecBody466: f32 = fTemp178;
        let fRecBody467: f32 = (((0.9990000128746033 * unchecked(this.fRec7_5[<i32>(0)])) + (0.0007900000200606883 * fTemp179)) + (0.20999999344348907 * fTemp181));
        let fRecBody468: f32 = fTemp181;
        let fRecBody469: f32 = (0.7900000214576721 * fTemp179);
        let fRecBody470: f32 = (0.7900000214576721 * (unchecked(this.fRec7_5[<i32>(0)]) + fTemp180));
        unchecked(this.fRec6[<i32>(0)] = fRecBody465);
        unchecked(this.fRec6_1[<i32>(0)] = fRecBody466);
        unchecked(this.fRec6_2[<i32>(0)] = fRecBody467);
        unchecked(this.fRec6_3[<i32>(0)] = fRecBody468);
        unchecked(this.fRec6_4[<i32>(0)] = fRecBody469);
        unchecked(this.fRec6_5[<i32>(0)] = fRecBody470);
        let fTemp182: f32 = unchecked(this.fRec5[<i32>(1)]);
        let fTemp183: f32 = ((0.6000000238418579 * fTemp182) + (0.4000000059604645 * unchecked(this.fRec5_1[<i32>(1)])));
        let fTemp184: f32 = (unchecked(this.fRec6_4[<i32>(0)]) + fTemp182);
        let fTemp185: f32 = unchecked(this.fRec5_2[<i32>(1)]);
        let fTemp186: f32 = ((0.6000000238418579 * fTemp185) + (0.4000000059604645 * unchecked(this.fRec5_3[<i32>(1)])));
        let fRecBody471: f32 = (((0.9990000128746033 * unchecked(this.fRec6_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec6_5[<i32>(0)]))) + (0.20999999344348907 * fTemp183));
        let fRecBody472: f32 = fTemp183;
        let fRecBody473: f32 = (((0.9990000128746033 * unchecked(this.fRec6_5[<i32>(0)])) + (0.0007900000200606883 * fTemp184)) + (0.20999999344348907 * fTemp186));
        let fRecBody474: f32 = fTemp186;
        let fRecBody475: f32 = (0.7900000214576721 * fTemp184);
        let fRecBody476: f32 = (0.7900000214576721 * (unchecked(this.fRec6_5[<i32>(0)]) + fTemp185));
        unchecked(this.fRec5[<i32>(0)] = fRecBody471);
        unchecked(this.fRec5_1[<i32>(0)] = fRecBody472);
        unchecked(this.fRec5_2[<i32>(0)] = fRecBody473);
        unchecked(this.fRec5_3[<i32>(0)] = fRecBody474);
        unchecked(this.fRec5_4[<i32>(0)] = fRecBody475);
        unchecked(this.fRec5_5[<i32>(0)] = fRecBody476);
        let fTemp187: f32 = unchecked(this.fRec4[<i32>(1)]);
        let fTemp188: f32 = ((0.6000000238418579 * fTemp187) + (0.4000000059604645 * unchecked(this.fRec4_1[<i32>(1)])));
        let fTemp189: f32 = (unchecked(this.fRec5_4[<i32>(0)]) + fTemp187);
        let fTemp190: f32 = unchecked(this.fRec4_2[<i32>(1)]);
        let fTemp191: f32 = ((0.6000000238418579 * fTemp190) + (0.4000000059604645 * unchecked(this.fRec4_3[<i32>(1)])));
        let fRecBody477: f32 = (((0.9990000128746033 * unchecked(this.fRec5_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec5_5[<i32>(0)]))) + (0.20999999344348907 * fTemp188));
        let fRecBody478: f32 = fTemp188;
        let fRecBody479: f32 = (((0.9990000128746033 * unchecked(this.fRec5_5[<i32>(0)])) + (0.0007900000200606883 * fTemp189)) + (0.20999999344348907 * fTemp191));
        let fRecBody480: f32 = fTemp191;
        let fRecBody481: f32 = (0.7900000214576721 * fTemp189);
        let fRecBody482: f32 = (0.7900000214576721 * (unchecked(this.fRec5_5[<i32>(0)]) + fTemp190));
        unchecked(this.fRec4[<i32>(0)] = fRecBody477);
        unchecked(this.fRec4_1[<i32>(0)] = fRecBody478);
        unchecked(this.fRec4_2[<i32>(0)] = fRecBody479);
        unchecked(this.fRec4_3[<i32>(0)] = fRecBody480);
        unchecked(this.fRec4_4[<i32>(0)] = fRecBody481);
        unchecked(this.fRec4_5[<i32>(0)] = fRecBody482);
        let fTemp192: f32 = unchecked(this.fRec3[<i32>(1)]);
        let fTemp193: f32 = ((0.6000000238418579 * fTemp192) + (0.4000000059604645 * unchecked(this.fRec3_1[<i32>(1)])));
        let fTemp194: f32 = (unchecked(this.fRec4_4[<i32>(0)]) + fTemp192);
        let fTemp195: f32 = unchecked(this.fRec3_2[<i32>(1)]);
        let fTemp196: f32 = ((0.6000000238418579 * fTemp195) + (0.4000000059604645 * unchecked(this.fRec3_3[<i32>(1)])));
        let fRecBody483: f32 = (((0.9990000128746033 * unchecked(this.fRec4_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec4_5[<i32>(0)]))) + (0.20999999344348907 * fTemp193));
        let fRecBody484: f32 = fTemp193;
        let fRecBody485: f32 = (((0.9990000128746033 * unchecked(this.fRec4_5[<i32>(0)])) + (0.0007900000200606883 * fTemp194)) + (0.20999999344348907 * fTemp196));
        let fRecBody486: f32 = fTemp196;
        let fRecBody487: f32 = (0.7900000214576721 * fTemp194);
        let fRecBody488: f32 = (0.7900000214576721 * (unchecked(this.fRec4_5[<i32>(0)]) + fTemp195));
        unchecked(this.fRec3[<i32>(0)] = fRecBody483);
        unchecked(this.fRec3_1[<i32>(0)] = fRecBody484);
        unchecked(this.fRec3_2[<i32>(0)] = fRecBody485);
        unchecked(this.fRec3_3[<i32>(0)] = fRecBody486);
        unchecked(this.fRec3_4[<i32>(0)] = fRecBody487);
        unchecked(this.fRec3_5[<i32>(0)] = fRecBody488);
        let fTemp197: f32 = unchecked(this.fRec2[<i32>(1)]);
        let fTemp198: f32 = ((0.6000000238418579 * fTemp197) + (0.4000000059604645 * unchecked(this.fRec2_1[<i32>(1)])));
        let fTemp199: f32 = (unchecked(this.fRec3_4[<i32>(0)]) + fTemp197);
        let fTemp200: f32 = unchecked(this.fRec2_2[<i32>(1)]);
        let fTemp201: f32 = ((0.6000000238418579 * fTemp200) + (0.4000000059604645 * unchecked(this.fRec2_3[<i32>(1)])));
        let fRecBody489: f32 = (((0.9990000128746033 * unchecked(this.fRec3_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec3_5[<i32>(0)]))) + (0.20999999344348907 * fTemp198));
        let fRecBody490: f32 = fTemp198;
        let fRecBody491: f32 = (((0.9990000128746033 * unchecked(this.fRec3_5[<i32>(0)])) + (0.0007900000200606883 * fTemp199)) + (0.20999999344348907 * fTemp201));
        let fRecBody492: f32 = fTemp201;
        let fRecBody493: f32 = (0.7900000214576721 * fTemp199);
        let fRecBody494: f32 = (0.7900000214576721 * (unchecked(this.fRec3_5[<i32>(0)]) + fTemp200));
        unchecked(this.fRec2[<i32>(0)] = fRecBody489);
        unchecked(this.fRec2_1[<i32>(0)] = fRecBody490);
        unchecked(this.fRec2_2[<i32>(0)] = fRecBody491);
        unchecked(this.fRec2_3[<i32>(0)] = fRecBody492);
        unchecked(this.fRec2_4[<i32>(0)] = fRecBody493);
        unchecked(this.fRec2_5[<i32>(0)] = fRecBody494);
        let fTemp202: f32 = unchecked(this.fRec1[<i32>(1)]);
        let fTemp203: f32 = ((0.6000000238418579 * fTemp202) + (0.4000000059604645 * unchecked(this.fRec1_1[<i32>(1)])));
        let fTemp204: f32 = (unchecked(this.fRec2_4[<i32>(0)]) + fTemp202);
        let fTemp205: f32 = unchecked(this.fRec1_2[<i32>(1)]);
        let fTemp206: f32 = ((0.6000000238418579 * fTemp205) + (0.4000000059604645 * unchecked(this.fRec1_3[<i32>(1)])));
        let fRecBody495: f32 = (((0.9990000128746033 * unchecked(this.fRec2_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec2_5[<i32>(0)]))) + (0.20999999344348907 * fTemp203));
        let fRecBody496: f32 = fTemp203;
        let fRecBody497: f32 = (((0.9990000128746033 * unchecked(this.fRec2_5[<i32>(0)])) + (0.0007900000200606883 * fTemp204)) + (0.20999999344348907 * fTemp206));
        let fRecBody498: f32 = fTemp206;
        let fRecBody499: f32 = (0.7900000214576721 * fTemp204);
        let fRecBody500: f32 = (0.7900000214576721 * (unchecked(this.fRec2_5[<i32>(0)]) + fTemp205));
        unchecked(this.fRec1[<i32>(0)] = fRecBody495);
        unchecked(this.fRec1_1[<i32>(0)] = fRecBody496);
        unchecked(this.fRec1_2[<i32>(0)] = fRecBody497);
        unchecked(this.fRec1_3[<i32>(0)] = fRecBody498);
        unchecked(this.fRec1_4[<i32>(0)] = fRecBody499);
        unchecked(this.fRec1_5[<i32>(0)] = fRecBody500);
        let fTemp207: f32 = unchecked(this.fRec0[<i32>(1)]);
        let fTemp208: f32 = ((0.6000000238418579 * fTemp207) + (0.4000000059604645 * unchecked(this.fRec0_1[<i32>(1)])));
        let fTemp209: f32 = (unchecked(this.fRec1_4[<i32>(0)]) + fTemp207);
        let fTemp210: f32 = unchecked(this.fRec0_2[<i32>(1)]);
        let fTemp211: f32 = ((0.6000000238418579 * fTemp210) + (0.4000000059604645 * unchecked(this.fRec0_3[<i32>(1)])));
        let fRecBody501: f32 = (((0.9990000128746033 * unchecked(this.fRec1_4[<i32>(0)])) + (0.0010000000474974513 * unchecked(this.fRec1_5[<i32>(0)]))) + (0.20999999344348907 * fTemp208));
        let fRecBody502: f32 = fTemp208;
        let fRecBody503: f32 = (((0.9990000128746033 * unchecked(this.fRec1_5[<i32>(0)])) + (0.0007900000200606883 * fTemp209)) + (0.20999999344348907 * fTemp211));
        let fRecBody504: f32 = fTemp211;
        let fRecBody505: f32 = (0.7900000214576721 * fTemp209);
        let fRecBody506: f32 = (0.7900000214576721 * (unchecked(this.fRec1_5[<i32>(0)]) + fTemp210));
        unchecked(this.fRec0[<i32>(0)] = fRecBody501);
        unchecked(this.fRec0_1[<i32>(0)] = fRecBody502);
        unchecked(this.fRec0_2[<i32>(0)] = fRecBody503);
        unchecked(this.fRec0_3[<i32>(0)] = fRecBody504);
        unchecked(this.fRec0_4[<i32>(0)] = fRecBody505);
        unchecked(this.fRec0_5[<i32>(0)] = fRecBody506);
        let fTemp212: f32 = (0.0000000000000005000000018137469 * unchecked(this.fRec0_4[<i32>(0)]));
        unchecked(this.iVec7[<i32>(0)] = <i32>(1));
        let iTemp0: i32 = unchecked(this.iVec7[<i32>(1)]);
        let fTemp213: f32 = ((<i32>(1) - iTemp0) ? 0.0 : (this.fSlow2 + this.fRec42));
        let fRecCur42: f32 = (fTemp213 - Mathf.floor(fTemp213));
        let fTemp214: f32 = (0.0012000000569969416 * MpianoEffectDsp.ftbl0mpiano_effectSIG0[max<i32>(<i32>(0), min<i32>(<i32>((65536.0 * fRecCur42)), <i32>(65535)))]);
        let fTemp215: f32 = (this.fConst0 * (fTemp214 + 0.007000000216066837));
        let iTemp1: i32 = <i32>(fTemp215);
        let iTemp3: i32 = (this.fIOTA & <i32>(2047));
        unchecked(this.fVec7249[iTemp3] = fTemp212);
        let fTemp216: f32 = Mathf.floor(fTemp215);
        let fTemp217: f32 = (0.0000000000000005000000018137469 * unchecked(this.fRec0_5[<i32>(0)]));
        let fTemp218: f32 = (this.fConst0 * (0.007000000216066837 - fTemp214));
        let iTemp2: i32 = <i32>(fTemp218);
        unchecked(this.fVec7288[iTemp3] = fTemp217);
        let fTemp219: f32 = Mathf.floor(fTemp218);
        outputs[<i32>(0)] = <f32>(((this.fSlow1 * unchecked(this.fRec0_4[<i32>(0)])) + (this.fSlow0 * ((unchecked(this.fVec7249[((this.fIOTA - min<i32>(<i32>(2049), max<i32>(<i32>(0), iTemp1))) & <i32>(2047))]) * (fTemp216 + (1.0 - fTemp215))) + ((fTemp215 - fTemp216) * unchecked(this.fVec7249[((this.fIOTA - min<i32>(<i32>(2049), max<i32>(<i32>(0), (iTemp1 + <i32>(1))))) & <i32>(2047))]))))));
        outputs[<i32>(1)] = <f32>(((this.fSlow1 * unchecked(this.fRec0_5[<i32>(0)])) + (this.fSlow0 * ((unchecked(this.fVec7288[((this.fIOTA - min<i32>(<i32>(2049), max<i32>(<i32>(0), iTemp2))) & <i32>(2047))]) * (fTemp219 + (1.0 - fTemp218))) + ((fTemp218 - fTemp219) * unchecked(this.fVec7288[((this.fIOTA - min<i32>(<i32>(2049), max<i32>(<i32>(0), (iTemp2 + <i32>(1))))) & <i32>(2047))]))))));
        unchecked(this.fRec41[<i32>(1)] = unchecked(this.fRec41[<i32>(0)]));
        unchecked(this.fRec41_1[<i32>(1)] = unchecked(this.fRec41_1[<i32>(0)]));
        unchecked(this.fRec41_2[<i32>(1)] = unchecked(this.fRec41_2[<i32>(0)]));
        unchecked(this.fRec41_3[<i32>(1)] = unchecked(this.fRec41_3[<i32>(0)]));
        unchecked(this.fRec41_4[<i32>(1)] = unchecked(this.fRec41_4[<i32>(0)]));
        unchecked(this.fRec41_5[<i32>(1)] = unchecked(this.fRec41_5[<i32>(0)]));
        unchecked(this.fRec40[<i32>(1)] = unchecked(this.fRec40[<i32>(0)]));
        unchecked(this.fRec40_1[<i32>(1)] = unchecked(this.fRec40_1[<i32>(0)]));
        unchecked(this.fRec40_2[<i32>(1)] = unchecked(this.fRec40_2[<i32>(0)]));
        unchecked(this.fRec40_3[<i32>(1)] = unchecked(this.fRec40_3[<i32>(0)]));
        unchecked(this.fRec40_4[<i32>(1)] = unchecked(this.fRec40_4[<i32>(0)]));
        unchecked(this.fRec40_5[<i32>(1)] = unchecked(this.fRec40_5[<i32>(0)]));
        unchecked(this.fRec39[<i32>(1)] = unchecked(this.fRec39[<i32>(0)]));
        unchecked(this.fRec39_1[<i32>(1)] = unchecked(this.fRec39_1[<i32>(0)]));
        unchecked(this.fRec39_2[<i32>(1)] = unchecked(this.fRec39_2[<i32>(0)]));
        unchecked(this.fRec39_3[<i32>(1)] = unchecked(this.fRec39_3[<i32>(0)]));
        unchecked(this.fRec39_4[<i32>(1)] = unchecked(this.fRec39_4[<i32>(0)]));
        unchecked(this.fRec39_5[<i32>(1)] = unchecked(this.fRec39_5[<i32>(0)]));
        unchecked(this.fRec38[<i32>(1)] = unchecked(this.fRec38[<i32>(0)]));
        unchecked(this.fRec38_1[<i32>(1)] = unchecked(this.fRec38_1[<i32>(0)]));
        unchecked(this.fRec38_2[<i32>(1)] = unchecked(this.fRec38_2[<i32>(0)]));
        unchecked(this.fRec38_3[<i32>(1)] = unchecked(this.fRec38_3[<i32>(0)]));
        unchecked(this.fRec38_4[<i32>(1)] = unchecked(this.fRec38_4[<i32>(0)]));
        unchecked(this.fRec38_5[<i32>(1)] = unchecked(this.fRec38_5[<i32>(0)]));
        unchecked(this.fRec37[<i32>(1)] = unchecked(this.fRec37[<i32>(0)]));
        unchecked(this.fRec37_1[<i32>(1)] = unchecked(this.fRec37_1[<i32>(0)]));
        unchecked(this.fRec37_2[<i32>(1)] = unchecked(this.fRec37_2[<i32>(0)]));
        unchecked(this.fRec37_3[<i32>(1)] = unchecked(this.fRec37_3[<i32>(0)]));
        unchecked(this.fRec37_4[<i32>(1)] = unchecked(this.fRec37_4[<i32>(0)]));
        unchecked(this.fRec37_5[<i32>(1)] = unchecked(this.fRec37_5[<i32>(0)]));
        unchecked(this.fRec36[<i32>(1)] = unchecked(this.fRec36[<i32>(0)]));
        unchecked(this.fRec36_1[<i32>(1)] = unchecked(this.fRec36_1[<i32>(0)]));
        unchecked(this.fRec36_2[<i32>(1)] = unchecked(this.fRec36_2[<i32>(0)]));
        unchecked(this.fRec36_3[<i32>(1)] = unchecked(this.fRec36_3[<i32>(0)]));
        unchecked(this.fRec36_4[<i32>(1)] = unchecked(this.fRec36_4[<i32>(0)]));
        unchecked(this.fRec36_5[<i32>(1)] = unchecked(this.fRec36_5[<i32>(0)]));
        unchecked(this.fRec35[<i32>(1)] = unchecked(this.fRec35[<i32>(0)]));
        unchecked(this.fRec35_1[<i32>(1)] = unchecked(this.fRec35_1[<i32>(0)]));
        unchecked(this.fRec35_2[<i32>(1)] = unchecked(this.fRec35_2[<i32>(0)]));
        unchecked(this.fRec35_3[<i32>(1)] = unchecked(this.fRec35_3[<i32>(0)]));
        unchecked(this.fRec35_4[<i32>(1)] = unchecked(this.fRec35_4[<i32>(0)]));
        unchecked(this.fRec35_5[<i32>(1)] = unchecked(this.fRec35_5[<i32>(0)]));
        unchecked(this.fRec34[<i32>(1)] = unchecked(this.fRec34[<i32>(0)]));
        unchecked(this.fRec34_1[<i32>(1)] = unchecked(this.fRec34_1[<i32>(0)]));
        unchecked(this.fRec34_2[<i32>(1)] = unchecked(this.fRec34_2[<i32>(0)]));
        unchecked(this.fRec34_3[<i32>(1)] = unchecked(this.fRec34_3[<i32>(0)]));
        unchecked(this.fRec34_4[<i32>(1)] = unchecked(this.fRec34_4[<i32>(0)]));
        unchecked(this.fRec34_5[<i32>(1)] = unchecked(this.fRec34_5[<i32>(0)]));
        unchecked(this.fRec33[<i32>(1)] = unchecked(this.fRec33[<i32>(0)]));
        unchecked(this.fRec33_1[<i32>(1)] = unchecked(this.fRec33_1[<i32>(0)]));
        unchecked(this.fRec33_2[<i32>(1)] = unchecked(this.fRec33_2[<i32>(0)]));
        unchecked(this.fRec33_3[<i32>(1)] = unchecked(this.fRec33_3[<i32>(0)]));
        unchecked(this.fRec33_4[<i32>(1)] = unchecked(this.fRec33_4[<i32>(0)]));
        unchecked(this.fRec33_5[<i32>(1)] = unchecked(this.fRec33_5[<i32>(0)]));
        unchecked(this.fRec32[<i32>(1)] = unchecked(this.fRec32[<i32>(0)]));
        unchecked(this.fRec32_1[<i32>(1)] = unchecked(this.fRec32_1[<i32>(0)]));
        unchecked(this.fRec32_2[<i32>(1)] = unchecked(this.fRec32_2[<i32>(0)]));
        unchecked(this.fRec32_3[<i32>(1)] = unchecked(this.fRec32_3[<i32>(0)]));
        unchecked(this.fRec32_4[<i32>(1)] = unchecked(this.fRec32_4[<i32>(0)]));
        unchecked(this.fRec32_5[<i32>(1)] = unchecked(this.fRec32_5[<i32>(0)]));
        unchecked(this.fRec31[<i32>(1)] = unchecked(this.fRec31[<i32>(0)]));
        unchecked(this.fRec31_1[<i32>(1)] = unchecked(this.fRec31_1[<i32>(0)]));
        unchecked(this.fRec31_2[<i32>(1)] = unchecked(this.fRec31_2[<i32>(0)]));
        unchecked(this.fRec31_3[<i32>(1)] = unchecked(this.fRec31_3[<i32>(0)]));
        unchecked(this.fRec31_4[<i32>(1)] = unchecked(this.fRec31_4[<i32>(0)]));
        unchecked(this.fRec31_5[<i32>(1)] = unchecked(this.fRec31_5[<i32>(0)]));
        unchecked(this.fRec30[<i32>(1)] = unchecked(this.fRec30[<i32>(0)]));
        unchecked(this.fRec30_1[<i32>(1)] = unchecked(this.fRec30_1[<i32>(0)]));
        unchecked(this.fRec30_2[<i32>(1)] = unchecked(this.fRec30_2[<i32>(0)]));
        unchecked(this.fRec30_3[<i32>(1)] = unchecked(this.fRec30_3[<i32>(0)]));
        unchecked(this.fRec30_4[<i32>(1)] = unchecked(this.fRec30_4[<i32>(0)]));
        unchecked(this.fRec30_5[<i32>(1)] = unchecked(this.fRec30_5[<i32>(0)]));
        unchecked(this.fRec29[<i32>(1)] = unchecked(this.fRec29[<i32>(0)]));
        unchecked(this.fRec29_1[<i32>(1)] = unchecked(this.fRec29_1[<i32>(0)]));
        unchecked(this.fRec29_2[<i32>(1)] = unchecked(this.fRec29_2[<i32>(0)]));
        unchecked(this.fRec29_3[<i32>(1)] = unchecked(this.fRec29_3[<i32>(0)]));
        unchecked(this.fRec29_4[<i32>(1)] = unchecked(this.fRec29_4[<i32>(0)]));
        unchecked(this.fRec29_5[<i32>(1)] = unchecked(this.fRec29_5[<i32>(0)]));
        unchecked(this.fRec28[<i32>(1)] = unchecked(this.fRec28[<i32>(0)]));
        unchecked(this.fRec28_1[<i32>(1)] = unchecked(this.fRec28_1[<i32>(0)]));
        unchecked(this.fRec28_2[<i32>(1)] = unchecked(this.fRec28_2[<i32>(0)]));
        unchecked(this.fRec28_3[<i32>(1)] = unchecked(this.fRec28_3[<i32>(0)]));
        unchecked(this.fRec28_4[<i32>(1)] = unchecked(this.fRec28_4[<i32>(0)]));
        unchecked(this.fRec28_5[<i32>(1)] = unchecked(this.fRec28_5[<i32>(0)]));
        unchecked(this.fRec27[<i32>(1)] = unchecked(this.fRec27[<i32>(0)]));
        unchecked(this.fRec27_1[<i32>(1)] = unchecked(this.fRec27_1[<i32>(0)]));
        unchecked(this.fRec27_2[<i32>(1)] = unchecked(this.fRec27_2[<i32>(0)]));
        unchecked(this.fRec27_3[<i32>(1)] = unchecked(this.fRec27_3[<i32>(0)]));
        unchecked(this.fRec27_4[<i32>(1)] = unchecked(this.fRec27_4[<i32>(0)]));
        unchecked(this.fRec27_5[<i32>(1)] = unchecked(this.fRec27_5[<i32>(0)]));
        unchecked(this.fRec26[<i32>(1)] = unchecked(this.fRec26[<i32>(0)]));
        unchecked(this.fRec26_1[<i32>(1)] = unchecked(this.fRec26_1[<i32>(0)]));
        unchecked(this.fRec26_2[<i32>(1)] = unchecked(this.fRec26_2[<i32>(0)]));
        unchecked(this.fRec26_3[<i32>(1)] = unchecked(this.fRec26_3[<i32>(0)]));
        unchecked(this.fRec26_4[<i32>(1)] = unchecked(this.fRec26_4[<i32>(0)]));
        unchecked(this.fRec26_5[<i32>(1)] = unchecked(this.fRec26_5[<i32>(0)]));
        unchecked(this.fRec25[<i32>(1)] = unchecked(this.fRec25[<i32>(0)]));
        unchecked(this.fRec25_1[<i32>(1)] = unchecked(this.fRec25_1[<i32>(0)]));
        unchecked(this.fRec25_2[<i32>(1)] = unchecked(this.fRec25_2[<i32>(0)]));
        unchecked(this.fRec25_3[<i32>(1)] = unchecked(this.fRec25_3[<i32>(0)]));
        unchecked(this.fRec25_4[<i32>(1)] = unchecked(this.fRec25_4[<i32>(0)]));
        unchecked(this.fRec25_5[<i32>(1)] = unchecked(this.fRec25_5[<i32>(0)]));
        unchecked(this.fRec24[<i32>(1)] = unchecked(this.fRec24[<i32>(0)]));
        unchecked(this.fRec24_1[<i32>(1)] = unchecked(this.fRec24_1[<i32>(0)]));
        unchecked(this.fRec24_2[<i32>(1)] = unchecked(this.fRec24_2[<i32>(0)]));
        unchecked(this.fRec24_3[<i32>(1)] = unchecked(this.fRec24_3[<i32>(0)]));
        unchecked(this.fRec24_4[<i32>(1)] = unchecked(this.fRec24_4[<i32>(0)]));
        unchecked(this.fRec24_5[<i32>(1)] = unchecked(this.fRec24_5[<i32>(0)]));
        unchecked(this.fRec23[<i32>(1)] = unchecked(this.fRec23[<i32>(0)]));
        unchecked(this.fRec23_1[<i32>(1)] = unchecked(this.fRec23_1[<i32>(0)]));
        unchecked(this.fRec23_2[<i32>(1)] = unchecked(this.fRec23_2[<i32>(0)]));
        unchecked(this.fRec23_3[<i32>(1)] = unchecked(this.fRec23_3[<i32>(0)]));
        unchecked(this.fRec23_4[<i32>(1)] = unchecked(this.fRec23_4[<i32>(0)]));
        unchecked(this.fRec23_5[<i32>(1)] = unchecked(this.fRec23_5[<i32>(0)]));
        unchecked(this.fRec22[<i32>(1)] = unchecked(this.fRec22[<i32>(0)]));
        unchecked(this.fRec22_1[<i32>(1)] = unchecked(this.fRec22_1[<i32>(0)]));
        unchecked(this.fRec22_2[<i32>(1)] = unchecked(this.fRec22_2[<i32>(0)]));
        unchecked(this.fRec22_3[<i32>(1)] = unchecked(this.fRec22_3[<i32>(0)]));
        unchecked(this.fRec22_4[<i32>(1)] = unchecked(this.fRec22_4[<i32>(0)]));
        unchecked(this.fRec22_5[<i32>(1)] = unchecked(this.fRec22_5[<i32>(0)]));
        unchecked(this.fRec21[<i32>(1)] = unchecked(this.fRec21[<i32>(0)]));
        unchecked(this.fRec21_1[<i32>(1)] = unchecked(this.fRec21_1[<i32>(0)]));
        unchecked(this.fRec21_2[<i32>(1)] = unchecked(this.fRec21_2[<i32>(0)]));
        unchecked(this.fRec21_3[<i32>(1)] = unchecked(this.fRec21_3[<i32>(0)]));
        unchecked(this.fRec21_4[<i32>(1)] = unchecked(this.fRec21_4[<i32>(0)]));
        unchecked(this.fRec21_5[<i32>(1)] = unchecked(this.fRec21_5[<i32>(0)]));
        unchecked(this.fRec20[<i32>(1)] = unchecked(this.fRec20[<i32>(0)]));
        unchecked(this.fRec20_1[<i32>(1)] = unchecked(this.fRec20_1[<i32>(0)]));
        unchecked(this.fRec20_2[<i32>(1)] = unchecked(this.fRec20_2[<i32>(0)]));
        unchecked(this.fRec20_3[<i32>(1)] = unchecked(this.fRec20_3[<i32>(0)]));
        unchecked(this.fRec20_4[<i32>(1)] = unchecked(this.fRec20_4[<i32>(0)]));
        unchecked(this.fRec20_5[<i32>(1)] = unchecked(this.fRec20_5[<i32>(0)]));
        unchecked(this.fRec19[<i32>(1)] = unchecked(this.fRec19[<i32>(0)]));
        unchecked(this.fRec19_1[<i32>(1)] = unchecked(this.fRec19_1[<i32>(0)]));
        unchecked(this.fRec19_2[<i32>(1)] = unchecked(this.fRec19_2[<i32>(0)]));
        unchecked(this.fRec19_3[<i32>(1)] = unchecked(this.fRec19_3[<i32>(0)]));
        unchecked(this.fRec19_4[<i32>(1)] = unchecked(this.fRec19_4[<i32>(0)]));
        unchecked(this.fRec19_5[<i32>(1)] = unchecked(this.fRec19_5[<i32>(0)]));
        unchecked(this.fRec18[<i32>(1)] = unchecked(this.fRec18[<i32>(0)]));
        unchecked(this.fRec18_1[<i32>(1)] = unchecked(this.fRec18_1[<i32>(0)]));
        unchecked(this.fRec18_2[<i32>(1)] = unchecked(this.fRec18_2[<i32>(0)]));
        unchecked(this.fRec18_3[<i32>(1)] = unchecked(this.fRec18_3[<i32>(0)]));
        unchecked(this.fRec18_4[<i32>(1)] = unchecked(this.fRec18_4[<i32>(0)]));
        unchecked(this.fRec18_5[<i32>(1)] = unchecked(this.fRec18_5[<i32>(0)]));
        unchecked(this.fRec17[<i32>(1)] = unchecked(this.fRec17[<i32>(0)]));
        unchecked(this.fRec17_1[<i32>(1)] = unchecked(this.fRec17_1[<i32>(0)]));
        unchecked(this.fRec17_2[<i32>(1)] = unchecked(this.fRec17_2[<i32>(0)]));
        unchecked(this.fRec17_3[<i32>(1)] = unchecked(this.fRec17_3[<i32>(0)]));
        unchecked(this.fRec17_4[<i32>(1)] = unchecked(this.fRec17_4[<i32>(0)]));
        unchecked(this.fRec17_5[<i32>(1)] = unchecked(this.fRec17_5[<i32>(0)]));
        unchecked(this.fRec16[<i32>(1)] = unchecked(this.fRec16[<i32>(0)]));
        unchecked(this.fRec16_1[<i32>(1)] = unchecked(this.fRec16_1[<i32>(0)]));
        unchecked(this.fRec16_2[<i32>(1)] = unchecked(this.fRec16_2[<i32>(0)]));
        unchecked(this.fRec16_3[<i32>(1)] = unchecked(this.fRec16_3[<i32>(0)]));
        unchecked(this.fRec16_4[<i32>(1)] = unchecked(this.fRec16_4[<i32>(0)]));
        unchecked(this.fRec16_5[<i32>(1)] = unchecked(this.fRec16_5[<i32>(0)]));
        unchecked(this.fRec15[<i32>(1)] = unchecked(this.fRec15[<i32>(0)]));
        unchecked(this.fRec15_1[<i32>(1)] = unchecked(this.fRec15_1[<i32>(0)]));
        unchecked(this.fRec15_2[<i32>(1)] = unchecked(this.fRec15_2[<i32>(0)]));
        unchecked(this.fRec15_3[<i32>(1)] = unchecked(this.fRec15_3[<i32>(0)]));
        unchecked(this.fRec15_4[<i32>(1)] = unchecked(this.fRec15_4[<i32>(0)]));
        unchecked(this.fRec15_5[<i32>(1)] = unchecked(this.fRec15_5[<i32>(0)]));
        unchecked(this.fRec14[<i32>(1)] = unchecked(this.fRec14[<i32>(0)]));
        unchecked(this.fRec14_1[<i32>(1)] = unchecked(this.fRec14_1[<i32>(0)]));
        unchecked(this.fRec14_2[<i32>(1)] = unchecked(this.fRec14_2[<i32>(0)]));
        unchecked(this.fRec14_3[<i32>(1)] = unchecked(this.fRec14_3[<i32>(0)]));
        unchecked(this.fRec14_4[<i32>(1)] = unchecked(this.fRec14_4[<i32>(0)]));
        unchecked(this.fRec14_5[<i32>(1)] = unchecked(this.fRec14_5[<i32>(0)]));
        unchecked(this.fRec13[<i32>(1)] = unchecked(this.fRec13[<i32>(0)]));
        unchecked(this.fRec13_1[<i32>(1)] = unchecked(this.fRec13_1[<i32>(0)]));
        unchecked(this.fRec13_2[<i32>(1)] = unchecked(this.fRec13_2[<i32>(0)]));
        unchecked(this.fRec13_3[<i32>(1)] = unchecked(this.fRec13_3[<i32>(0)]));
        unchecked(this.fRec13_4[<i32>(1)] = unchecked(this.fRec13_4[<i32>(0)]));
        unchecked(this.fRec13_5[<i32>(1)] = unchecked(this.fRec13_5[<i32>(0)]));
        unchecked(this.fRec12[<i32>(1)] = unchecked(this.fRec12[<i32>(0)]));
        unchecked(this.fRec12_1[<i32>(1)] = unchecked(this.fRec12_1[<i32>(0)]));
        unchecked(this.fRec12_2[<i32>(1)] = unchecked(this.fRec12_2[<i32>(0)]));
        unchecked(this.fRec12_3[<i32>(1)] = unchecked(this.fRec12_3[<i32>(0)]));
        unchecked(this.fRec12_4[<i32>(1)] = unchecked(this.fRec12_4[<i32>(0)]));
        unchecked(this.fRec12_5[<i32>(1)] = unchecked(this.fRec12_5[<i32>(0)]));
        unchecked(this.fRec11[<i32>(1)] = unchecked(this.fRec11[<i32>(0)]));
        unchecked(this.fRec11_1[<i32>(1)] = unchecked(this.fRec11_1[<i32>(0)]));
        unchecked(this.fRec11_2[<i32>(1)] = unchecked(this.fRec11_2[<i32>(0)]));
        unchecked(this.fRec11_3[<i32>(1)] = unchecked(this.fRec11_3[<i32>(0)]));
        unchecked(this.fRec11_4[<i32>(1)] = unchecked(this.fRec11_4[<i32>(0)]));
        unchecked(this.fRec11_5[<i32>(1)] = unchecked(this.fRec11_5[<i32>(0)]));
        unchecked(this.fRec10[<i32>(1)] = unchecked(this.fRec10[<i32>(0)]));
        unchecked(this.fRec10_1[<i32>(1)] = unchecked(this.fRec10_1[<i32>(0)]));
        unchecked(this.fRec10_2[<i32>(1)] = unchecked(this.fRec10_2[<i32>(0)]));
        unchecked(this.fRec10_3[<i32>(1)] = unchecked(this.fRec10_3[<i32>(0)]));
        unchecked(this.fRec10_4[<i32>(1)] = unchecked(this.fRec10_4[<i32>(0)]));
        unchecked(this.fRec10_5[<i32>(1)] = unchecked(this.fRec10_5[<i32>(0)]));
        unchecked(this.fRec9[<i32>(1)] = unchecked(this.fRec9[<i32>(0)]));
        unchecked(this.fRec9_1[<i32>(1)] = unchecked(this.fRec9_1[<i32>(0)]));
        unchecked(this.fRec9_2[<i32>(1)] = unchecked(this.fRec9_2[<i32>(0)]));
        unchecked(this.fRec9_3[<i32>(1)] = unchecked(this.fRec9_3[<i32>(0)]));
        unchecked(this.fRec9_4[<i32>(1)] = unchecked(this.fRec9_4[<i32>(0)]));
        unchecked(this.fRec9_5[<i32>(1)] = unchecked(this.fRec9_5[<i32>(0)]));
        unchecked(this.fRec8[<i32>(1)] = unchecked(this.fRec8[<i32>(0)]));
        unchecked(this.fRec8_1[<i32>(1)] = unchecked(this.fRec8_1[<i32>(0)]));
        unchecked(this.fRec8_2[<i32>(1)] = unchecked(this.fRec8_2[<i32>(0)]));
        unchecked(this.fRec8_3[<i32>(1)] = unchecked(this.fRec8_3[<i32>(0)]));
        unchecked(this.fRec8_4[<i32>(1)] = unchecked(this.fRec8_4[<i32>(0)]));
        unchecked(this.fRec8_5[<i32>(1)] = unchecked(this.fRec8_5[<i32>(0)]));
        unchecked(this.fRec7[<i32>(1)] = unchecked(this.fRec7[<i32>(0)]));
        unchecked(this.fRec7_1[<i32>(1)] = unchecked(this.fRec7_1[<i32>(0)]));
        unchecked(this.fRec7_2[<i32>(1)] = unchecked(this.fRec7_2[<i32>(0)]));
        unchecked(this.fRec7_3[<i32>(1)] = unchecked(this.fRec7_3[<i32>(0)]));
        unchecked(this.fRec7_4[<i32>(1)] = unchecked(this.fRec7_4[<i32>(0)]));
        unchecked(this.fRec7_5[<i32>(1)] = unchecked(this.fRec7_5[<i32>(0)]));
        unchecked(this.fRec6[<i32>(1)] = unchecked(this.fRec6[<i32>(0)]));
        unchecked(this.fRec6_1[<i32>(1)] = unchecked(this.fRec6_1[<i32>(0)]));
        unchecked(this.fRec6_2[<i32>(1)] = unchecked(this.fRec6_2[<i32>(0)]));
        unchecked(this.fRec6_3[<i32>(1)] = unchecked(this.fRec6_3[<i32>(0)]));
        unchecked(this.fRec6_4[<i32>(1)] = unchecked(this.fRec6_4[<i32>(0)]));
        unchecked(this.fRec6_5[<i32>(1)] = unchecked(this.fRec6_5[<i32>(0)]));
        unchecked(this.fRec5[<i32>(1)] = unchecked(this.fRec5[<i32>(0)]));
        unchecked(this.fRec5_1[<i32>(1)] = unchecked(this.fRec5_1[<i32>(0)]));
        unchecked(this.fRec5_2[<i32>(1)] = unchecked(this.fRec5_2[<i32>(0)]));
        unchecked(this.fRec5_3[<i32>(1)] = unchecked(this.fRec5_3[<i32>(0)]));
        unchecked(this.fRec5_4[<i32>(1)] = unchecked(this.fRec5_4[<i32>(0)]));
        unchecked(this.fRec5_5[<i32>(1)] = unchecked(this.fRec5_5[<i32>(0)]));
        unchecked(this.fRec4[<i32>(1)] = unchecked(this.fRec4[<i32>(0)]));
        unchecked(this.fRec4_1[<i32>(1)] = unchecked(this.fRec4_1[<i32>(0)]));
        unchecked(this.fRec4_2[<i32>(1)] = unchecked(this.fRec4_2[<i32>(0)]));
        unchecked(this.fRec4_3[<i32>(1)] = unchecked(this.fRec4_3[<i32>(0)]));
        unchecked(this.fRec4_4[<i32>(1)] = unchecked(this.fRec4_4[<i32>(0)]));
        unchecked(this.fRec4_5[<i32>(1)] = unchecked(this.fRec4_5[<i32>(0)]));
        unchecked(this.fRec3[<i32>(1)] = unchecked(this.fRec3[<i32>(0)]));
        unchecked(this.fRec3_1[<i32>(1)] = unchecked(this.fRec3_1[<i32>(0)]));
        unchecked(this.fRec3_2[<i32>(1)] = unchecked(this.fRec3_2[<i32>(0)]));
        unchecked(this.fRec3_3[<i32>(1)] = unchecked(this.fRec3_3[<i32>(0)]));
        unchecked(this.fRec3_4[<i32>(1)] = unchecked(this.fRec3_4[<i32>(0)]));
        unchecked(this.fRec3_5[<i32>(1)] = unchecked(this.fRec3_5[<i32>(0)]));
        unchecked(this.fRec2[<i32>(1)] = unchecked(this.fRec2[<i32>(0)]));
        unchecked(this.fRec2_1[<i32>(1)] = unchecked(this.fRec2_1[<i32>(0)]));
        unchecked(this.fRec2_2[<i32>(1)] = unchecked(this.fRec2_2[<i32>(0)]));
        unchecked(this.fRec2_3[<i32>(1)] = unchecked(this.fRec2_3[<i32>(0)]));
        unchecked(this.fRec2_4[<i32>(1)] = unchecked(this.fRec2_4[<i32>(0)]));
        unchecked(this.fRec2_5[<i32>(1)] = unchecked(this.fRec2_5[<i32>(0)]));
        unchecked(this.fRec1[<i32>(1)] = unchecked(this.fRec1[<i32>(0)]));
        unchecked(this.fRec1_1[<i32>(1)] = unchecked(this.fRec1_1[<i32>(0)]));
        unchecked(this.fRec1_2[<i32>(1)] = unchecked(this.fRec1_2[<i32>(0)]));
        unchecked(this.fRec1_3[<i32>(1)] = unchecked(this.fRec1_3[<i32>(0)]));
        unchecked(this.fRec1_4[<i32>(1)] = unchecked(this.fRec1_4[<i32>(0)]));
        unchecked(this.fRec1_5[<i32>(1)] = unchecked(this.fRec1_5[<i32>(0)]));
        unchecked(this.fRec0[<i32>(1)] = unchecked(this.fRec0[<i32>(0)]));
        unchecked(this.fRec0_1[<i32>(1)] = unchecked(this.fRec0_1[<i32>(0)]));
        unchecked(this.fRec0_2[<i32>(1)] = unchecked(this.fRec0_2[<i32>(0)]));
        unchecked(this.fRec0_3[<i32>(1)] = unchecked(this.fRec0_3[<i32>(0)]));
        unchecked(this.fRec0_4[<i32>(1)] = unchecked(this.fRec0_4[<i32>(0)]));
        unchecked(this.fRec0_5[<i32>(1)] = unchecked(this.fRec0_5[<i32>(0)]));
        unchecked(this.iVec7[<i32>(1)] = unchecked(this.iVec7[<i32>(0)]));
        this.fRec42 = fRecCur42;
        this.fIOTA = (this.fIOTA + <i32>(1));
    }
    compute(count: i32, inputs: Array<StaticArray<f32>>, outputs: Array<StaticArray<f32>>): void {
    }
}

export class MpianoChannel extends MidiChannel {
    private _paramsDirty: bool = true;

    private _damping: f32 = <f32>(1);
    /** damping [init: 1, min: 0.02, max: 2.56, step: 0.02] · CC 0 */
    get damping(): f32 { return this._damping; }
    set damping(value: f32) { this._damping = value; this._paramsDirty = true; }
    private _dispersion: f32 = <f32>(1);
    /** dispersion [init: 1, min: 0.02, max: 2.56, step: 0.6] · CC 1 */
    get dispersion(): f32 { return this._dispersion; }
    set dispersion(value: f32) { this._dispersion = value; this._paramsDirty = true; }
    private _hammerTone: f32 = <f32>(1);
    /** hammer_tone [init: 1, min: 0.02, max: 2.56, step: 0.02] · CC 2 */
    get hammerTone(): f32 { return this._hammerTone; }
    set hammerTone(value: f32) { this._hammerTone = value; this._paramsDirty = true; }
    private _hfLoss: f32 = <f32>(0);
    /** hf_loss [init: 0, min: 0, max: 4, step: 0.01] · CC 3 */
    get hfLoss(): f32 { return this._hfLoss; }
    set hfLoss(value: f32) { this._hfLoss = value; this._paramsDirty = true; }
    private _chorusAmount: f32 = <f32>(0.24);
    /** chorus_amount [init: 0.24, min: 0, max: 1, step: 0.01] */
    get chorusAmount(): f32 { return this._chorusAmount; }
    set chorusAmount(value: f32) { this._chorusAmount = value; this._paramsDirty = true; }
    private _chorusRate: f32 = <f32>(0.36);
    /** chorus_rate [init: 0.36, min: 0.02, max: 2.56, step: 0.02] */
    get chorusRate(): f32 { return this._chorusRate; }
    set chorusRate(value: f32) { this._chorusRate = value; this._paramsDirty = true; }

    readonly effectDsp: MpianoEffectDsp = new MpianoEffectDsp();
    private efin: StaticArray<f32> = new StaticArray<f32>(2);
    private efout: StaticArray<f32> = new StaticArray<f32>(2);

    constructor(numvoices: i32, factoryFunc: (channel: MidiChannel, voiceindex: i32) => MidiVoice) {
        super(numvoices, factoryFunc);
        this.effectDsp.init(<i32>SAMPLERATE);
    }

    private applyParams(): void {
        for (let n = 0; n < this.voices.length; n++) {
            (this.voices[n] as Mpiano).applyParams();
        }
        this.effectDsp.fHslider0 = this._chorusAmount;
        this.effectDsp.fHslider1 = this._chorusRate;
        this.effectDsp.control();
    }

    preprocess(): void {
        if (this._paramsDirty) {
            this._paramsDirty = false;
            this.applyParams();
        }
        this.efin[0] = this.signal.left;
        this.efin[1] = this.signal.right;
        this.effectDsp.frame(this.efin, this.efout);
        this.signal.left = this.efout[0];
        this.signal.right = this.efout[1];
    }

    controlchange(controller: u8, value: u8): void {
        super.controlchange(controller, value);
        switch (controller) {
            case 0:
                this.damping = 0.02 + <f32>value / 127.0 * 2.54;
                break;
            case 1:
                this.dispersion = 0.02 + <f32>value / 127.0 * 2.54;
                break;
            case 2:
                this.hammerTone = 0.02 + <f32>value / 127.0 * 2.54;
                break;
            case 3:
                this.hfLoss = <f32>value / 127.0 * 4;
                break;
        }
    }
}

export function initializeMidiSynth(): void {
    midichannels[0] = new MpianoChannel(10, (channel: MidiChannel) => new Mpiano(channel));
    midichannels[0].controlchange(7, 100);
    midichannels[0].controlchange(10, 64);
    midichannels[0].controlchange(91, 10);

    // damping (CC 0, range: 0.02–2.56, default: 1)
    midichannels[0].controlchange(0, 49);
    // dispersion (CC 1, range: 0.02–2.56, default: 1)
    midichannels[0].controlchange(1, 49);
    // hammer tone (CC 2, range: 0.02–2.56, default: 1)
    midichannels[0].controlchange(2, 49);
    // hf loss (CC 3, range: 0–4, default: 0)
    midichannels[0].controlchange(3, 0);
}

export function postprocess(): void {
}
