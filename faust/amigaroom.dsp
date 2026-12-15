// A touch of room for the whole Amiga mix: Zita reverb mixed in under the
// dry signal. Used from each track's synth.ts postprocess(), before Mastering.
import("stdfaust.lib");

wet      = hslider("wet", 0.12, 0, 1, 0.01);         // reverb level under the dry mix
decay    = hslider("decay", 1.6, 0.3, 8, 0.01);       // RT60, seconds
predelay = hslider("predelay", 20, 0, 100, 1);        // ms
damping  = hslider("damping", 6000, 1500, 16000, 1);  // Hz where the decay is half as long

room = re.zita_rev1_stereo(predelay, 200, damping, decay, decay, 48000);

process = _, _ <: (_, _), (room : *(wet), *(wet)) :> _, _;
