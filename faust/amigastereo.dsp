// Stereo width for the hard-panned Amiga mix, as mid/side. Only the side
// (L-R) is scaled, so the mono sum (L+R) is identical at every width:
// narrowing never changes what a mono speaker, phone or car plays.
//   width 1 = the Amiga's hard L R R L, 0 = mono, ~0.2-0.4 = natural
import("stdfaust.lib");

width = hslider("width", 0.25, 0, 1.5, 0.01);

process(l, r) = mid + side, mid - side
with {
    w = width : si.smoo;
    mid = (l + r) * 0.5;
    side = (l - r) * 0.5 * w;
};
