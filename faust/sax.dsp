// Saxophone: a reed blown into a bore, as a digital waveguide.
//
// The structure is the Faust-STK "saxophony" by Romain Michon (after Perry Cook
// and Gary Scavone's STK Saxofony, see THIRD-PARTY.md): the bore is one waveguide
// loop with a lossy, inverting termination (the bell) and the reed's nonlinear
// table blown in at a point along it. Blown in the middle it is a clarinet (odd
// harmonics); towards the bell, the even harmonics come in: a saxophone.
//
// Changed from there: the bell reflects through a low-pass (`bellhz`). Above it
// a real bell lets the wave out instead of sending it back, so the upper modes
// lose energy in the bore (the instrument stays in its low register instead of
// overblowing) and the sound outside is the bright part (`radiation`). The
// tuning takes the filter's delay at the played frequency into account.
// `keytrack` moves the bell's cutoff and the tone with the note (1: in proportion,
// so the timbre stays the same in harmonics, as when a sample is transposed).
//
// For a tracker part: the frequency can move every sample (vibrato and slides
// from the pattern change the bore's length, smoothed over 2 ms), the breath is
// the dynamics (harder blown = louder and brighter, as on the instrument), and
// `tongue` stops the air for a moment at a tongued note while the bore keeps
// sounding. No reverb or stereo here: the mix does that.
declare name "sax";
declare author "Peter J. Salomonsen, from the Faust-STK saxophony by Romain Michon";
declare licence "STK-4.3";
import("stdfaust.lib");

freq      = hslider("freq", 261.63, 20, 4000, 0.001);
gate      = button("gate");
breath    = hslider("breath", 0.8, 0, 1.5, 0.001);      // mouth pressure
stiffness = hslider("stiffness", 0.5, 0, 1, 0.001);     // reed table slope: stiffer = brighter, harder to blow
blowpos   = hslider("blowpos", 0.2, 0.02, 0.98, 0.001); // where the reed sits: 0.5 clarinet, lower = saxophone
noise     = hslider("noise", 0.002, 0, 0.5, 0.0001);    // breath noise (a beating reed is thrown by much of it)
kicknoise = hslider("kicknoise", 0.3, 0, 2, 0.001);     // noise at the note's start: the tongue leaving the reed sets it going
kicktime  = hslider("kicktime", 0.01, 0.001, 0.1, 0.0001); // s, how long that lasts
attack    = hslider("attack", 0.02, 0.001, 0.5, 0.001);
release   = hslider("release", 0.05, 0.001, 0.5, 0.001);
tongue    = hslider("tongue", 0, 0, 1, 0.001);          // 1 = the tongue on the reed: no air
bell      = hslider("bell", 0.95, 0.5, 0.999, 0.001);   // reflection at the bell, low frequencies
bellhz    = hslider("bellhz", 1500, 200, 8000, 1);      // above this the bell radiates instead of reflecting
radiation = hslider("radiation", 0.5, 0, 1, 0.001);     // 0 = the wave at the bell, 1 = only what leaves it
radhz     = hslider("radhz", 1500, 100, 8000, 1);       // what leaves the bell: above this corner (lower = brighter)
tone      = hslider("tone", 8000, 300, 16000, 1);       // a last low-pass
formanthz = hslider("formanthz", 1600, 200, 8000, 1);   // a resonance of the body and the recording (moves with keytrack)
formantdb = hslider("formantdb", 0, -24, 24, 0.01);
formantq  = hslider("formantq", 1, 0.3, 10, 0.01);
tuning    = hslider("tuning", 1, -10, 10, 0.001);       // samples the loop adds (set so freq is in tune)
keytrack  = hslider("keytrack", 0, 0, 1, 0.001);        // 1 = bellhz and tone move with the note, as a transposed sample's do
keyref    = hslider("keyref", 261.63, 20, 4000, 0.01);  // the note bellhz and tone are set for

f = freq : si.smooth(ba.tau2pole(0.002));
kt = pow(f / keyref, keytrack) : max(0.05) : min(20);
bb = exp(-2 * ma.PI * min(bellhz * kt, 0.45 * ma.SR) / ma.SR);
w0 = 2 * ma.PI * f / ma.SR;
bellDelay = atan2(bb * sin(w0), 1 - bb * cos(w0)) / w0 : max(0) : min(200);   // the low-pass's phase delay at the note
L = ma.SR / f - tuning - bellDelay;
d1 = (1 - blowpos) * L : max(2) : min(4090);
d2 = blowpos * L + 1 : max(2) : min(4090);
delay1 = de.fdelay4(4096, d1);
delay2 = de.fdelay4(4096, d2);

reedTable = 0.7 + (0.1 + 0.4 * stiffness) * _ : min(1) : max(-1);

env = en.asr(attack, 1, release, gate);
air = breath * env * (1 - (tongue : si.smooth(ba.tau2pole(0.003))));
trig = gate > gate';
kick = ba.countup(1 << 30, trig) < kicktime * ma.SR;
mouth = air + air * (noise + kick * kicknoise) * (no.noise : fi.lowpass(2, 4000));

bellLowpass = *(1 - bb) : + ~ *(bb);
rb = exp(-2 * ma.PI * min(radhz * kt, 0.45 * ma.SR) / ma.SR);
radLowpass = *(1 - rb) : + ~ *(rb);

// inc: the wave arriving at the bell, bp: the mouth's pressure.
// Out 1 goes back round the bore, out 2 is the sound.
bore(inc, bp) = out, sound
with {
    fb = inc : bellLowpass : *(0 - bell);     // reflected, inverted
    s = fb - delay2(fb);
    pd = bp - s;
    out = bp - pd * reedTable(pd) - fb;
    sound = inc - radiation * (inc : radLowpass);
};

process = mouth : (bore ~ delay1) : !, _
        : fi.dcblocker : fi.lowpass(2, min(tone * kt, 0.45 * ma.SR))
        : fi.peak_eq_cq(formantdb, min(formanthz * kt, 0.45 * ma.SR), formantq);
