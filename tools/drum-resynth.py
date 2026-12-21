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

and, for the hi-fi version, two more tables per drum:
  - clean: the levels with the sample's 8-bit quantization noise taken out. It is
    white, at (one step)^2 / 12 over the sample's bandwidth, so its share of each
    band is known and is subtracted from the band's power;
  - air: bands above the sample's top (it was sampled at 12-22 kHz), up to 18 kHz,
    continuing each frame's level along the drum's spectral slope over the octaves
    below. The bands near the top, where the replay's filter rolls off, get the
    difference.
The voice mixes them by setup.drumsDenoise and setup.drumsAir.

and the tails: the samples stop at their last byte, mid-decay. Each drum gets a
decay rate (dB/s) measured over its second half, without the last frames (the
cut). From 20 ms before the end, its noise bands go on from their level at that rate, the higher bands
a little faster, and the kick's oscillator goes on at its last pitch with each
harmonic fading. The reverse snare keeps its cut: the cut is the effect.
setup.drumsTail scales them (1 natural, 0 the sample's cut).

usage (needs numpy, scipy):
  node tools/render.mjs instrument-test renders/test-samples.wav --synth tracks/instrument-test/samples.ts
  python tools/drum-resynth.py [renders/test-samples.wav]      # writes faust/synth/drumdata.ts
  python tools/drum-resynth.py --check                         # also prints how close each one is

Another track's kit: --kit <track>. Its tracks/<track>/convert.json has a "drums"
list, its drum test is rendered to renders/<track>-drums.wav (see the track's
drumtest/song.js), and the tool writes faust/synth/drumdata-<track>.ts. A drum
can be part of a sample ("from"/"to", seconds at the note it is played at): a
drum sample with more recorded after it (a percussion figure) gives the drum
and one hit of the figure as two drums.
  python tools/drum-resynth.py --kit beyond-imagination --check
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
AIR_TOP = 18000.0             # the air bands go up to here
AIR_SLOPE = -6.0              # dB/octave, at least, above the sample's top
MAX_BANDS = 40
NO_TAIL = {'REVSNARE'}
TAIL_TILT = 0.25              # band decay rate ~ (centre / 1 kHz)^TAIL_TILT
TAIL_SKIP = 10                # the tail starts this many frames before the end: the analysis of the
                              # last frames sees the silence after the sample (and the last is partial)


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


def load_hits(path, drums=None):
    sr, x = wavfile.read(path)
    assert sr == 44100, 'the instrument test is rendered at 44.1 kHz'
    x = x.astype(np.float64)
    if x.ndim > 1: x = x.mean(axis=1)
    step = 24 * 6 * (int(1773447 / 125) + 1) / 709379
    hits = {}
    for name, i, length, period, top in (drums or DRUMS):
        s0 = int(i * step * SR); dur = length / (PAL / period)
        seg = x[s0:s0 + int((dur + 0.05) * SR)]
        on = int(np.argmax(np.abs(seg) > 1e-4))
        hits[name] = seg[on:on + int(dur * SR) + 1]
    return hits


def kit_config(kit):
    import json
    cfg = json.load(open(os.path.join(ROOT, 'tracks', kit, 'convert.json')))
    return cfg['drums']


def load_kit_hits(path, kit):
    """the kit's drums from its drum test: each a sample (or a part of one, from/to) as Paula played it"""
    sr, x = wavfile.read(path)
    assert sr == 44100
    x = x.astype(np.float64)
    if np.abs(x).max() > 2: x = x / 32768.0
    if x.ndim > 1: x = x.mean(axis=1)
    step = 24 * 6 * (int(1773447 / 125) + 1) / 709379
    hits = {}
    for d in kit_config(kit):
        s0 = int(d['hit'] * step * SR)
        on0 = s0 + int(np.argmax(np.abs(x[s0:s0 + int(0.05 * SR)]) > 1e-4))   # the sample's start
        a = on0 + int(d.get('from', 0.0) * SR)
        if d.get('from', 0.0) > 0:
            # the hit inside the sample: where it rises, 0.5 ms before its first big swing
            w = x[a - int(0.01 * SR):a + int(0.02 * SR)]
            k = int(np.argmax(np.abs(w) > 0.3 * np.abs(w).max()))
            a = a - int(0.01 * SR) + max(0, k - int(0.0005 * SR))
        b = on0 + int(d['to'] * SR)
        hits[d['name']] = (x[a:b], (a - on0) / SR)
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


def sample_bytes(stem='sonicdreams'):
    src = open(os.path.join(ROOT, 'faust/protracker/samples/%s.ts' % stem)).read()
    info = src[src.index('SAMPLE_INFO'):]; info = info[info.index('[') + 1:info.index(']')]
    data = src[src.index('SAMPLE_DATA'):]; data = data[data.index('[') + 1:data.index(']')]
    import re
    num = lambda t: [int(v) for v in re.findall(r'-?\d+', re.sub(r'//[^\n]*', '', t))]
    return np.array(num(info)).reshape(-1, 6), np.array(num(data), dtype=float)


def hifi(x, G, cf, q, sample_no, period, top, stem='sonicdreams', part=None):
    """clean (quantization noise out) and air (bands above the top) tables.
    part: (start, end) in seconds at the played rate, for a drum that is part of a sample"""
    info, data = sample_bytes(stem)
    off, length = info[sample_no - 1][0], info[sample_no - 1][1]
    raw = data[off:off + length]
    if part is not None:
        rate = PAL / period
        raw = raw[int(part[0] * rate):int(part[1] * rate)]
    step = np.sqrt(np.mean(x ** 2)) / np.sqrt(np.mean(raw ** 2))     # one 8-bit step at the render's level
    rate = PAL / period
    # quantization noise: variance step^2/12, white from 0 to rate/2: a band inside gets
    # (step^2/12) * (SR/rate) per unit of unit-variance noise
    floor = np.where(cf < 0.45 * rate, step ** 2 / 12.0 * (SR / rate), 0.0)
    C2 = np.maximum(G ** 2 - floor[:, None], 0.0)
    # air: the bands above, same spacing, up to AIR_TOP
    ratio = cf[1] / cf[0]
    ext = []
    c = cf[-1] * ratio
    while c <= AIR_TOP: ext.append(c); c *= ratio
    cf_all = np.concatenate([cf, ext])
    nb_all = len(cf_all)
    assert nb_all <= MAX_BANDS
    # anchor: the two highest bands clear of the replay filter's roll-off, per frame
    clear = np.where(cf <= 0.7 * (rate / 2))[0][-2:]
    ref = np.mean(np.log2(cf[clear]))
    level = C2[clear].mean(0)
    # slope: the drum's own over the octave and a half below the anchor, but at least
    # AIR_SLOPE (acoustic drums fall off up there; 8-bit samples often rise to their top)
    fit = (cf >= cf[clear[-1]] / 2.8) & (cf <= cf[clear[-1]])
    P = C2[fit].mean(1) + 1e-20
    slope = np.polyfit(np.log2(cf[fit]) - ref, 10 * np.log10(P), 1, w=np.sqrt(P / P.max()))[0]
    slope = float(np.clip(slope, -12.0, AIR_SLOPE))
    A2 = np.zeros((nb_all, G.shape[1]))
    for b, c in enumerate(cf_all):
        e = level * 10 ** (slope * (np.log2(c) - ref) / 10)
        if b < len(cf):
            if c > 0.7 * (rate / 2): A2[b] = np.maximum(e - C2[b], 0.0)   # the replay filter's roll-off
        else:
            A2[b] = e
    pad = lambda M: np.vstack([M, np.zeros((nb_all - M.shape[0], M.shape[1]))])
    return cf_all, pad(G), pad(np.sqrt(C2)), np.sqrt(A2), slope, 10 * np.log10(np.sum(floor) + 1e-20)


def decay_rate(L, a, b):
    """dB/s of a level curve between frames a and b (power-weighted fit), nan if silent"""
    y = L[a:b]; t = np.arange(len(y)) * (HOP / SR); w = y ** 2
    if w.sum() <= 0: return np.nan
    return -np.polyfit(t, 20 * np.log10(np.maximum(y, 1e-12)), 1, w=np.sqrt(w / w.max()))[0]


def tails(x, Lh, cf_all, C):
    """decay rates (dB/s) to go on with after the last frame: per band, and per harmonic"""
    F = Lh.shape[1]; a = int(0.4 * F); b = F - TAIL_SKIP
    env = np.array([np.sqrt(np.mean(x[k * HOP:(k + 1) * HOP] ** 2)) for k in range(F)])
    R = np.nanmax([decay_rate(np.sqrt((Lh ** 2).sum(0)), a, b), decay_rate(env, a, b), 20.0])
    bands = np.clip(R * (cf_all / 1000.0) ** TAIL_TILT, 0.5 * R, 3 * R)
    if C is not None: bands = np.maximum(bands, 2 * R)   # a tone drum's noise is its click: the tone rings
    tone = R * np.sqrt(np.arange(1, C.shape[1] + 1)) if C is not None else np.zeros(1)
    return R, bands, tone, F - TAIL_SKIP


def fmt(a, per_line=12):
    vals = ['%.4g' % v for v in np.asarray(a).ravel()]
    return ',\n'.join('    ' + ', '.join(vals[i:i + per_line]) for i in range(0, len(vals), per_line))


def main():
    kit = sys.argv[sys.argv.index('--kit') + 1] if '--kit' in sys.argv else None
    args = [a for i, a in enumerate(sys.argv[1:]) if not a.startswith('--') and sys.argv[i] != '--kit']
    check = '--check' in sys.argv
    if kit:
        return main_kit(kit, args[0] if args else os.path.join(ROOT, 'renders/%s-drums.wav' % kit), check)
    hits = load_hits(args[0] if args else os.path.join(ROOT, 'renders/test-samples.wav'))
    out = ['// Drum parameters for ResynthDrumVoice (faust/synth/voices.ts), measured from the',
           '// module\'s drum samples by tools/drum-resynth.py. Do not edit: run the tool again.',
           '// Frames are %d samples at 44.1 kHz (%.3f ms) of the sample played at the module\'s note.' % (HOP, HOP / SR * 1000),
           '', 'export const RS_FRAME_SECONDS: f32 = %.9f;' % (HOP / SR),
           'export const RS_MAX_BANDS: i32 = %d;' % MAX_BANDS, '']
    for name, i, length, period, top in DRUMS:
        x = hits[name]; n = len(x)
        H = TONE_HARMONICS.get(name, 0)
        tone = np.zeros(n)
        if H:
            phf, C = tone_model(x, H)
            tone = tone_synth(phf, C, n)
        cf, q, G, seed, nz = noise_model(x - tone, top)
        nfr = G.shape[1]
        sample_no = {'KICK': 2, 'HIHAT': 6, 'BOOGIE': 7, 'SNARE': 8, 'REVSNARE': 9}[name]
        cf_all, Gn, Gc, Ga, slope, floor_db = hifi(x - tone, G, cf, q, sample_no, period, top)
        R, tail_bands, tail_tone, tail_from = tails(x, np.sqrt(Gc ** 2 + Ga ** 2), cf_all, C if H else None)
        rings = name not in NO_TAIL
        if check:
            y = tone + nz
            r = lambda v: 20 * np.log10(np.sqrt(np.mean(v ** 2)))
            print('%-8s %3d frames  level sample %.1f dB, resynthesis %.1f dB  band distance %.2f dB'
                  % (name, nfr, r(x), r(y), band_distance(x, y)))
            print('         hi-fi: 8-bit noise %.1f dB of power removed per band, %d air bands up to %.0f Hz along %.1f dB/octave'
                  % (floor_db - 10 * np.log10(NB), len(cf_all) - NB, cf_all[-1], slope))
            print('         tail: ' + ('%.0f dB/s, 60 dB in %.2f s' % (R, 60 / R) if rings else 'none (keeps the cut)'))
        out.append('// %s: %d frames, %d tone harmonics' % (name.lower(), nfr, H))
        out.append('export const RS_%s_FRAMES: i32 = %d;' % (name, nfr))
        out.append('export const RS_%s_HARMONICS: i32 = %d;' % (name, H))
        out.append('export const RS_%s_Q: f32 = %.5f;' % (name, q))
        out.append('export const RS_%s_SEED: u32 = %d;' % (name, seed))
        out.append('export const RS_%s_BANDS: i32 = %d;' % (name, len(cf_all)))
        out.append('export const RS_%s_CENTRES: StaticArray<f32> = [\n%s];' % (name, fmt(cf_all)))
        out.append('export const RS_%s_RINGS: bool = %s;' % (name, 'true' if rings else 'false'))
        out.append('export const RS_%s_TAIL_FROM: i32 = %d;   // the frame the tail starts from' % (name, tail_from))
        out.append('// tail: decay after the last frame, dB/s, per band and per tone harmonic')
        out.append('export const RS_%s_TAIL: StaticArray<f32> = [\n%s];' % (name, fmt(tail_bands)))
        out.append('export const RS_%s_TONE_TAIL: StaticArray<f32> = [\n%s];' % (name, fmt(tail_tone)))
        out.append('// noise level per frame and band (frame-major): as the sample, 8-bit noise and all')
        out.append('export const RS_%s_NOISE: StaticArray<f32> = [\n%s];' % (name, fmt(Gn.T)))
        out.append('// the same without the 8-bit quantization noise')
        out.append('export const RS_%s_CLEAN: StaticArray<f32> = [\n%s];' % (name, fmt(Gc.T)))
        out.append('// air: above the sample\'s top (added as power)')
        out.append('export const RS_%s_AIR: StaticArray<f32> = [\n%s];' % (name, fmt(Ga.T)))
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


def emit(out, name, nfr, H, q, seed, cf_all, rings, tail_from, tail_bands, tail_tone, Gn, Gc, Ga, phf=None, C=None):
    out.append('// %s: %d frames, %d tone harmonics' % (name.lower(), nfr, H))
    out.append('export const RS_%s_FRAMES: i32 = %d;' % (name, nfr))
    out.append('export const RS_%s_HARMONICS: i32 = %d;' % (name, H))
    out.append('export const RS_%s_Q: f32 = %.5f;' % (name, q))
    out.append('export const RS_%s_SEED: u32 = %d;' % (name, seed))
    out.append('export const RS_%s_BANDS: i32 = %d;' % (name, len(cf_all)))
    out.append('export const RS_%s_CENTRES: StaticArray<f32> = [\n%s];' % (name, fmt(cf_all)))
    out.append('export const RS_%s_RINGS: bool = %s;' % (name, 'true' if rings else 'false'))
    out.append('export const RS_%s_TAIL_FROM: i32 = %d;   // the frame the tail starts from' % (name, tail_from))
    out.append('// tail: decay after the last frame, dB/s, per band and per tone harmonic')
    out.append('export const RS_%s_TAIL: StaticArray<f32> = [\n%s];' % (name, fmt(tail_bands)))
    out.append('export const RS_%s_TONE_TAIL: StaticArray<f32> = [\n%s];' % (name, fmt(tail_tone)))
    out.append('// noise level per frame and band (frame-major): as the sample, 8-bit noise and all')
    out.append('export const RS_%s_NOISE: StaticArray<f32> = [\n%s];' % (name, fmt(Gn.T)))
    out.append('// the same without the 8-bit quantization noise')
    out.append('export const RS_%s_CLEAN: StaticArray<f32> = [\n%s];' % (name, fmt(Gc.T)))
    out.append('// air: above the sample\'s top (added as power)')
    out.append('export const RS_%s_AIR: StaticArray<f32> = [\n%s];' % (name, fmt(Ga.T)))
    if H:
        out.append('// tone phase (radians) at each frame centre')
        out.append('export const RS_%s_PHASE: StaticArray<f32> = [\n%s];' % (name, fmt(phf)))
        out.append('// tone harmonics per frame: re, im for harmonic 1..%d (y = re cos(h ph) - im sin(h ph))' % H)
        out.append('export const RS_%s_TONE: StaticArray<f32> = [\n%s];' % (name, fmt(np.stack([C.real, C.imag], 2))))
    else:
        out.append('export const RS_%s_PHASE: StaticArray<f32> = [0.0];' % name)
        out.append('export const RS_%s_TONE: StaticArray<f32> = [0.0];' % name)
    out.append('')


def main_kit(kit, path, check):
    import re
    stem = re.sub(r'[^a-z0-9]', '', kit.lower())
    hits = load_kit_hits(path, kit)
    out = ['// Drum parameters for ResynthDrumVoice (faust/synth/voices.ts), measured from the',
           '// drum samples of tracks/%s by tools/drum-resynth.py --kit %s. Do not edit: run the tool again.' % (kit, kit),
           '// Frames are %d samples at 44.1 kHz (%.3f ms) of the sample played at the module\'s note.' % (HOP, HOP / SR * 1000), '']
    for d in kit_config(kit):
        name = d['name']; x, start = hits[name]; n = len(x)
        period = d['period']; top = d['top']; H = d.get('harmonics', 0)
        tone = np.zeros(n); phf = C = None
        if H:
            phf, C = tone_model(x, H)
            tone = tone_synth(phf, C, n)
        cf, q, G, seed, nz = noise_model(x - tone, top)
        nfr = G.shape[1]
        cf_all, Gn, Gc, Ga, slope, floor_db = hifi(x - tone, G, cf, q, int(d['sample'], 16), period, top,
                                                   stem=stem, part=(start, start + n / SR))
        R, tail_bands, tail_tone, tail_from = tails(x, np.sqrt(Gc ** 2 + Ga ** 2), cf_all, C if H else None)
        rings = d.get('rings', True)
        if check:
            y = tone + nz
            r = lambda v: 20 * np.log10(np.sqrt(np.mean(v ** 2)))
            print('%-8s %3d frames (%.3f s from %.3f s)  level sample %.1f dB, resynthesis %.1f dB  band distance %.2f dB'
                  % (name, nfr, n / SR, start, r(x), r(y), band_distance(x, y)))
            print('         hi-fi: %d air bands up to %.0f Hz along %.1f dB/octave;  tail: %s'
                  % (len(cf_all) - NB, cf_all[-1], slope, ('%.0f dB/s, 60 dB in %.2f s' % (R, 60 / R)) if rings else 'none'))
        emit(out, name, nfr, H, q, seed, cf_all, rings, tail_from, tail_bands, tail_tone, Gn, Gc, Ga, phf, C)
    p = os.path.join(ROOT, 'faust/synth/drumdata-%s.ts' % kit)
    open(p, 'w').write('\n'.join(out))
    print('wrote', os.path.relpath(p, ROOT), '(%d kB)' % (os.path.getsize(p) // 1024))


if __name__ == "__main__":
    main()
