#!/usr/bin/env python3
"""Measure the module's drum samples and write faust/synth/drumdata.ts: the
parameters for ResynthDrumVoice (faust/synth/voices.ts), which rebuilds each
drum from oscillators and filtered noise. No sample data goes into the synth.

Each drum is played from the instrument test render (the sample through
Paula, at the note the module plays it at) and split into
  - a tone (the kick only): a sine-based oscillator whose phase follows the
    sample's zero crossings, with 12 harmonics whose levels and phases change
    every 2 ms (the sweep, the clipped tops and the shelf of the tail);
  - noise: 28 bands, two state-variable band-passes in series each, every
    band with its own noise generator and a level every 2 ms. The levels are
    solved through the bands' overlap and smoothed over a few periods of each
    band's centre, then corrected band by band against the sample.

usage (needs numpy, scipy):
  node tools/render.mjs instrument-test renders/test-samples.wav --synth tracks/instrument-test/samples.ts
  python tools/drum-resynth.py [renders/test-samples.wav]      # writes faust/synth/drumdata.ts
  python tools/drum-resynth.py --check                         # also prints how close each one is
"""
import sys, os
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, filtfilt, stft
from scipy.optimize import nnls
from scipy.signal import fftconvolve

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100.0
HOP = 88                      # samples per parameter frame at 44.1 kHz (2 ms)
NB = 28                       # noise bands
QSCALE = 0.65                 # two band-passes in series: each a little wider than one band
PAL = 3546895.0
# name, hit in the instrument test, sample length (bytes), period the module plays it at, top band (Hz)
DRUMS = [('KICK', 1, 1014, 285, 6200), ('HIHAT', 5, 1406, 160, 11000), ('BOOGIE', 6, 3118, 285, 6200),
         ('SNARE', 7, 3284, 285, 6200), ('REVSNARE', 8, 2572, 214, 8200)]
TONE_HARMONICS = {'KICK': 12}
SEEDS = 48                    # noise generators tried per drum


class SVF:
    """faust/synth/dsp.ts SVF, band-pass output"""
    def __init__(s, hz, q):
        g = np.tan(np.pi * min(hz, SR * 0.45) / SR); k = 1 / q
        s.a1 = 1 / (1 + g * (g + k)); s.a2 = g * s.a1; s.a3 = g * s.a2

    def run(s, x):
        ic1 = ic2 = 0.0; out = np.zeros(len(x)); a1, a2, a3 = s.a1, s.a2, s.a3
        for i, v in enumerate(x):
            v3 = v - ic2; v1 = a1 * ic1 + a2 * v3; v2 = ic2 + a2 * ic1 + a3 * v3
            ic1 = 2 * v1 - ic1; ic2 = 2 * v2 - ic2; out[i] = v1
        return out


def xorshift_noise(seeds, n):
    """faust/synth/dsp.ts Noise, one generator per seed: xorshift32, uniform -1..1,
    times sqrt(3) for unit variance. Returns (len(seeds), n)."""
    x = np.array([s & 0xFFFFFFFF or 1 for s in seeds], dtype=np.uint32)
    out = np.empty((len(x), n))
    for i in range(n):
        x ^= x << np.uint32(13); x ^= x >> np.uint32(17); x ^= x << np.uint32(5)
        out[:, i] = x.view(np.int32) / 2147483648.0
    return out * np.sqrt(3.0)


def band_seed(seed, b):
    """the seed of band b's generator (ResynthDrumVoice.start)"""
    return (seed * 31 + b * 0x9E3779B1 + 1) & 0xFFFFFFFF


def band_centres(top):
    return 40.0 * (top / 40.0) ** (np.arange(NB) / (NB - 1))


def band_q(cf):
    r = np.log2(cf[1] / cf[0])
    return 1 / (2 ** (r / 2) - 2 ** (-r / 2)) * QSCALE


def band_ir(hz, q):
    imp = np.zeros(4096); imp[0] = 1
    h = SVF(hz, q).run(imp)
    return np.convolve(h, h)[:4096]


def frame_rms(y):
    n = int(np.ceil(len(y) / HOP))
    return np.array([np.sqrt(np.mean(y[k * HOP:(k + 1) * HOP] ** 2)) for k in range(n)])


def frame_pos(n):
    return (np.arange(n) + 0.5) / HOP - 0.5


def load_hits(path):
    sr, x = wavfile.read(path)
    assert sr == 44100, 'the instrument test is rendered at 44.1 kHz'
    x = x.astype(np.float64)
    if x.ndim > 1: x = x.mean(axis=1)
    step = 24 * 6 * (int(1773447 / 125) + 1) / 709379
    hits = {}
    for name, i, length, period, top in DRUMS:
        s0 = int(i * step * SR); dur = length / (PAL / period)
        seg = x[s0:s0 + int((dur + 0.05) * SR)]
        on = int(np.argmax(np.abs(seg) > 1e-4))
        hits[name] = seg[on:on + int(dur * SR) + 1]
    return hits


def tone_model(x, H):
    """phase from the zero crossings (pi per crossing), harmonics fitted every frame"""
    n = len(x)
    b, a = butter(2, 400 / (SR / 2)); xl = filtfilt(b, a, x)
    s = np.sign(xl); zc = np.where(s[:-1] != s[1:])[0]
    zc = zc + (-xl[zc] / (xl[zc + 1] - xl[zc]))
    zc = zc[zc < n - 2 * HOP]
    idx = np.arange(len(zc)) * np.pi; nn = np.arange(n)
    ph = np.interp(nn, zc, idx)
    w0 = np.pi / (zc[1] - zc[0]); w1 = np.pi / (zc[-1] - zc[-2])
    ph[nn < zc[0]] = w0 * (nn[nn < zc[0]] - zc[0])
    ph[nn > zc[-1]] = idx[-1] + w1 * (nn[nn > zc[-1]] - zc[-1])
    f = np.gradient(ph) * SR / (2 * np.pi)
    nfr = int(np.ceil(n / HOP)); C = np.zeros((nfr, H), complex)
    for k in range(nfr):
        c = int((k + 0.5) * HOP); per = SR / max(f[min(c, n - 1)], 20)
        w = int(per); s0 = max(0, c - w); s1 = min(n, c + w)
        seg = x[s0:s1]; p = ph[s0:s1]; win = np.hanning(len(seg))
        A = np.concatenate([np.stack([np.cos(h * p), -np.sin(h * p)], 1) for h in range(1, H + 1)], 1) * win[:, None]
        sol, *_ = np.linalg.lstsq(A, seg * win, rcond=None)
        C[k] = sol[0::2] + 1j * sol[1::2]
    phf = np.interp((np.arange(nfr) + 0.5) * HOP - 0.5, nn, ph)
    return phf, C


def tone_synth(phf, C, n):
    t = frame_pos(n); fr = np.arange(len(phf))
    # phase: linear between frame centres, extrapolated past the ends (as the voice does)
    ph = np.interp(t, fr, phf)
    lo = t < 0; hi = t > fr[-1]
    ph[lo] = phf[0] + (phf[1] - phf[0]) * t[lo]
    ph[hi] = phf[-1] + (phf[-1] - phf[-2]) * (t[hi] - fr[-1])
    y = np.zeros(n)
    for h in range(C.shape[1]):
        re = np.interp(t, fr, C[:, h].real); im = np.interp(t, fr, C[:, h].imag)
        y += re * np.cos((h + 1) * ph) - im * np.sin((h + 1) * ph)
    return y


def noise_model(x, top, seed=1, iters=4, nper=3.0):
    cf = band_centres(top); q = band_q(cf)
    irs = [band_ir(c, q) for c in cf]
    Hs = [np.abs(np.fft.rfft(h, 16384)) ** 2 for h in irs]
    M = np.array([[np.mean(Hb * Hc) for Hc in Hs] for Hb in Hs])    # overlap of the bands (power)
    L = len(irs[0])
    anti = lambda v, h: np.convolve(v, h[::-1])[L - 1:L - 1 + len(v)]  # analysis: no delay
    caus = lambda v, h: np.convolve(v, h)[:len(v)]

    def smooth(P):
        out = np.zeros_like(P)
        for b in range(NB):
            w = max(1, int(round(nper / cf[b] / (HOP / SR))))
            k = np.hanning(2 * w + 1); k /= k.sum()
            out[b] = np.convolve(np.pad(P[b], (w, w), mode='edge'), k, 'valid')
        return out

    tgt = smooth(np.array([frame_rms(anti(x, h)) ** 2 for h in irs]))
    g2 = np.array([nnls(M, tgt[:, k])[0] for k in range(tgt.shape[1])]).T
    G = np.sqrt(smooth(g2))
    t = frame_pos(len(x))
    caus = lambda v, h: fftconvolve(v, h)[:len(v)]

    seeds = list(range(1, SEEDS + 1))
    raw = xorshift_noise([band_seed(s, b) for s in seeds for b in range(NB)], len(x)).reshape(len(seeds), NB, -1)

    def bands_for(seed):
        return [caus(raw[seed - 1, b], irs[b]) for b in range(NB)]

    def synth(G, wb):
        y = np.zeros(len(x))
        for b in range(NB): y += wb[b] * np.interp(t, np.arange(G.shape[1]), G[b])
        return y

    # the levels, for noise in general (averaged over a few generators)
    ref = np.array([np.mean(caus(x, h) ** 2) for h in irs])
    pool = [bands_for(s) for s in range(1, 4)]
    for _ in range(iters):
        got = np.mean([[np.mean(caus(synth(G, wb), h) ** 2) for h in irs] for wb in pool], 0)
        G = G * (np.clip(np.sqrt((ref + 1e-14) / (got + 1e-14)), 0.3, 3) ** 0.7)[:, None]
    # then the generator whose noise comes out closest to this sample: every hit plays it
    best = None
    for s in range(1, SEEDS + 1):
        y = synth(G, bands_for(s) if s > 3 else pool[s - 1])
        d = band_distance(x, y)
        if best is None or d < best[0]: best = (d, s, y)
    return cf, q, G, best[1], best[2]


def band_distance(a, b):
    """mean |dB| difference in third-octave bands, 5 ms frames, where the original has energy"""
    def bg(x):
        f, t, Z = stft(x, SR, nperseg=1024, noverlap=1024 - 220, boundary='zeros')
        P = np.abs(Z) ** 2; e = 25 * 2 ** (np.arange(30) / 3.0)
        return 10 * np.log10(np.array([P[(f >= e[i]) & (f < e[i + 1])].sum(0) for i in range(29)]) + 1e-12)
    n = min(len(a), len(b)); A = bg(a[:n]); B = bg(b[:n]); m = A > A.max() - 40
    return np.mean(np.abs(A - B)[m])


def fmt(a, per_line=12):
    vals = ['%.4g' % v for v in np.asarray(a).ravel()]
    return ',\n'.join('    ' + ', '.join(vals[i:i + per_line]) for i in range(0, len(vals), per_line))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    check = '--check' in sys.argv
    hits = load_hits(args[0] if args else os.path.join(ROOT, 'renders/test-samples.wav'))
    out = ['// Drum parameters for ResynthDrumVoice (faust/synth/voices.ts), measured from the',
           '// module\'s drum samples by tools/drum-resynth.py. Do not edit: run the tool again.',
           '// Frames are %d samples at 44.1 kHz (%.3f ms) of the sample played at the module\'s note.' % (HOP, HOP / SR * 1000),
           '', 'export const RS_FRAME_SECONDS: f32 = %.9f;' % (HOP / SR),
           'export const RS_BANDS: i32 = %d;' % NB, '']
    for name, i, length, period, top in DRUMS:
        x = hits[name]; n = len(x)
        H = TONE_HARMONICS.get(name, 0)
        tone = np.zeros(n)
        if H:
            phf, C = tone_model(x, H)
            tone = tone_synth(phf, C, n)
        cf, q, G, seed, nz = noise_model(x - tone, top)
        nfr = G.shape[1]
        if check:
            y = tone + nz
            r = lambda v: 20 * np.log10(np.sqrt(np.mean(v ** 2)))
            print('%-8s %3d frames  level sample %.1f dB, resynthesis %.1f dB  band distance %.2f dB'
                  % (name, nfr, r(x), r(y), band_distance(x, y)))
        out.append('// %s: %d frames, %d tone harmonics' % (name.lower(), nfr, H))
        out.append('export const RS_%s_FRAMES: i32 = %d;' % (name, nfr))
        out.append('export const RS_%s_HARMONICS: i32 = %d;' % (name, H))
        out.append('export const RS_%s_Q: f32 = %.5f;' % (name, q))
        out.append('export const RS_%s_SEED: u32 = %d;' % (name, seed))
        out.append('export const RS_%s_CENTRES: StaticArray<f32> = [\n%s];' % (name, fmt(cf)))
        out.append('// noise level per frame and band (frame-major)')
        out.append('export const RS_%s_NOISE: StaticArray<f32> = [\n%s];' % (name, fmt(G.T)))
        if H:
            out.append('// tone phase (radians) at each frame centre')
            out.append('export const RS_%s_PHASE: StaticArray<f32> = [\n%s];' % (name, fmt(phf)))
            out.append('// tone harmonics per frame: re, im for harmonic 1..%d (y = re cos(h ph) - im sin(h ph))' % H)
            out.append('export const RS_%s_TONE: StaticArray<f32> = [\n%s];' % (name, fmt(np.stack([C.real, C.imag], 2))))
        else:
            out.append('export const RS_%s_PHASE: StaticArray<f32> = [0.0];' % name)
            out.append('export const RS_%s_TONE: StaticArray<f32> = [0.0];' % name)
        out.append('')
    path = os.path.join(ROOT, 'faust/synth/drumdata.ts')
    open(path, 'w').write('\n'.join(out))
    print('wrote', os.path.relpath(path, ROOT), '(%d kB)' % (os.path.getsize(path) // 1024))


main()
