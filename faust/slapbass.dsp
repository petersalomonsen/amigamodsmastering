// Slap bass: a thumb-struck string that slaps the frets, heard by a pickup.
//
// After the plucked bass of marble-madness-level2-music (faust/bassguitar.dsp:
// a delay loop with a low-pass in it), with what makes it a slap:
//  - the thumb: a short, hard force pulse (`thumb` ms wide, `force` strong)
//    instead of a soft noise burst, put in at `pluckpos` along the string
//  - the frets: while the string swings wider than the gap to the frets it hits
//    them. A soft limiter in the loop: the harder the slap, the more bright
//    partials it makes; as the swing dies down the string clears the frets and
//    the zing goes, as on the instrument
//  - decay per frequency: `decay` dB/s at the fundamental, `decayhi` at 1 kHz
//    (the loop's low-pass is solved for it, for every note)
//  - the pickup: a comb (its place along the string, `pickup`) and the coil's
//    resonance (`pickuphz`, `pickupq`)
// `force` is the dynamics; the output is divided by it, so the level follows the
// volume while the sound gets brighter the harder the string is struck.
//  - `keytrack`: the thumb's width, the decays and the pickup's resonance move
//    with the note (1: in proportion, like a transposed sample; 0: physical)
//  - the recording: a fast compressor (`compratio`, 1 = off). A struck string's
//    first passes are a narrow spike, far above the note that follows; slap bass
//    is recorded through a compressor that takes it down (the module's sample
//    peaks only 2 dB over its body).
declare name "slapbass";
declare author "Peter J. Salomonsen";
import("stdfaust.lib");

freq     = hslider("freq", 65.41, 20, 2000, 0.001);
gate     = button("gate");
force    = hslider("force", 0.8, 0.01, 2, 0.001);     // how hard the thumb hits
thumb    = hslider("thumb", 1.0, 0.1, 5, 0.01);       // ms: the thumb's contact (shorter = brighter)
pluckpos = hslider("pluckpos", 0.25, 0.02, 0.5, 0.001);
fretgap  = hslider("fretgap", 0.5, 0.05, 4, 0.001);   // the swing at which the string reaches the frets
fret     = hslider("fret", 0.5, 0, 1, 0.001);         // how much the frets stop it (0 = no frets)
decay    = hslider("decay", 14, 1, 100, 0.01);        // dB/s at the fundamental
decayhi  = hslider("decayhi", 50, 1, 400, 0.01);      // dB/s at 1 kHz
mute     = hslider("mute", 300, 10, 2000, 1);         // dB/s once the note is let go (fingers on the string)
pickup   = hslider("pickup", 0.16, 0.02, 0.5, 0.001);
pickuphz = hslider("pickuphz", 2500, 300, 8000, 1);
pickupq  = hslider("pickupq", 1.2, 0.5, 8, 0.01);
tuning   = hslider("tuning", 0, -5, 5, 0.001);        // samples, measured: the loop's other delays
keytrack = hslider("keytrack", 0, 0, 1, 0.001);       // 1 = thumb, decays and pickup resonance move with the note, as a transposed sample's do
keyref   = hslider("keyref", 65.41, 20, 2000, 0.01);  // the note they are set for
compratio  = hslider("compratio", 1, 1, 30, 0.01);    // the recording's compressor: 1 = off
compthresh = hslider("compthresh", 0, -30, 20, 0.01); // dB, on the output's scale (the note's body peaks near 0..4 dB)
compattack = hslider("compattack", 0.0005, 0.0001, 0.05, 0.0001);
comprelease = hslider("comprelease", 0.05, 0.005, 1, 0.001);

f = freq : si.smooth(ba.tau2pole(0.002));
P = ma.SR / f;
kt = pow(f / keyref, keytrack) : max(0.05) : min(20);

// the loop's low-pass, a one-pole with unity gain at DC, set so its loss per
// round trip at 1 kHz is (decayhi - decay) / f dB more than at DC
// (key tracked: at 1 kHz x kt, and both rates x kt)
r = ba.db2linear((0 - max(decayhi - decay, 0.01) * kt) / f) : min(0.99999);
c = cos(2 * ma.PI * min(1000 * kt, 0.45 * ma.SR) / ma.SR);
b = ((1 - r*r*c) - sqrt(max(0, (1 - r*r*c)^2 - (1 - r*r)^2))) / (1 - r*r) : max(0) : min(0.999);
lowpass = *(1 - b) : + ~ *(b);
loopgain = ba.db2linear((0 - (gate * decay * kt + (1 - gate) * mute)) / f) : si.smooth(ba.tau2pole(0.005));
deltime = P - 1 - b / (1 - b) - tuning : max(2) : min(4090);

// the thumb: a raised-cosine force pulse from the note's start
trig = gate > gate';
t = ba.countup(1 << 30, trig);
W = max(1, thumb * 0.001 * ma.SR / kt);
pulse = (t < W) * (0.5 - 0.5 * cos(2 * ma.PI * t / W)) * force;
excite = pulse <: _ - de.fdelay4(4096, pluckpos * P : max(2) : min(4090));   // a node where the thumb is not

// the frets: past the gap, the swing is limited
frets(y) = y - fret * (y - fretgap * ma.tanh(y / fretgap));

string = excite : (+ : frets : lowpass) ~ (*(loopgain) : de.fdelay4(4096, deltime));

pickupComb = _ <: _ - de.fdelay4(4096, pickup * P : max(2) : min(4090));

process = string : pickupComb : fi.dcblocker : fi.resonlp(min(pickuphz * kt, 0.45 * ma.SR), pickupq, 1) : /(force) : *(10)
        : co.compressor_mono(compratio, compthresh, compattack, comprelease);
