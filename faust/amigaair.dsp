// "Air" for 8-bit samples: a harmonic exciter. The band above `band` is
// saturated, which creates new harmonics above what the samples contain,
// then high-passed again so only the upper part is added under the dry mix.
// Synthesised brightness, so keep `amount` modest.
import("stdfaust.lib");

amount = hslider("amount", 0.25, 0, 1, 0.01);       // how much of the excited band is added (1 = +12 dB)
band   = hslider("band", 2500, 800, 8000, 1);        // Hz: the band that drives the exciter
drive  = hslider("drive", 12, 1, 30, 0.1);            // saturation: more = more harmonics
top    = hslider("top", 5000, 2000, 12000, 1);       // Hz: only harmonics above this are added

excite(x) = x : fi.highpass(2, band) : *(drive) : ma.tanh : /(drive) : fi.highpass(4, top);
air(x) = x + amount * 4 * excite(x);

process = air, air;
