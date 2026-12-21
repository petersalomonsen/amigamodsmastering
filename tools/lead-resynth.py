"""Re-engineer a looped single-waveform synth sample as harmonics over time.

  python tools/lead-resynth.py <track> <sample hex> [--extend N] [--check]

Reads the sample from the track's module (modules/<name>.mod, from convert.json's
title), finds its waveform period, and measures the level and phase of each harmonic
over time. Writes faust/synth/leaddata-<track>.ts: frames, their positions in periods,
and the loop. ResynthLeadVoice plays them additively at the output rate, the time
running as fast as the note, as when Paula transposes a sample.

- The loop: the carrier is taken as the whole number of cycles the loop holds, and
  each harmonic's motion over it (the chorus) as its lines within +-SIDEBANDS beats
  of the harmonic in the loop's spectrum: a smooth curve that meets itself at the
  seam. The seam's click and the 8-bit noise are what is left out.
- The attack: least squares over two periods, one frame per period, lightly smoothed.
- --extend N (default 32): harmonics above the sample's (it holds P/2) up to N, on
  the slope of its top harmonics, each moving as the harmonic 8 below it, fading out
  towards 1.5 N: the full top end the sample's rate cut off.

--check rebuilds the sample from its own harmonics and reports the error, and how far
the loop's seam jumps (without what lies below half the fundamental: DC drift).
"""
SIDEBANDS = 12
LOOP_FRAMES = 96
import json, os, struct, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def read_sample(mod_path, num):
    d = open(mod_path, 'rb').read()
    heads = []
    for i in range(31):
        h = d[20 + 30 * i:50 + 30 * i]
        ln, ft, vol, ls, ll = struct.unpack('>HbBHH', h[22:30])
        heads.append((ln * 2, ls * 2, ll * 2))
    npat = max(d[952:952 + 128]) + 1
    off = 1084 + npat * 1024
    for i in range(num - 1): off += heads[i][0]
    ln, ls, ll = heads[num - 1]
    x = np.frombuffer(d[off:off + ln], dtype=np.int8).astype(float) / 128
    return x, ls, ll


def period_of(loop):
    w = loop - loop.mean()
    ac = np.correlate(w, w, 'full')[len(w) - 1:]
    k = 8 + np.argmax(ac[8:len(w) // 4])
    return int(k)


def carrier(loop, P, H):
    """The loop's centre frequency (cycles per sample), near 1/P: where the harmonics' energy centres."""
    S = np.abs(np.fft.rfft(loop)) ** 2
    f = np.fft.rfftfreq(len(loop))
    num = den = 0.0
    for j in range(1, 5):
        m = (f > (j - 0.4) / P) & (f < (j + 0.4) / P)
        num += (S[m] * f[m] / j).sum(); den += S[m].sum()
    return num / den


def analyse(x, ls, ll, P, c0, H, W):
    """The attack: a frame per period, least squares over W samples, smoothed 1-2-1 after
    the first three frames. The loop: each harmonic's lines within SIDEBANDS beats."""
    times = list(np.arange(0, ls, P))

    def at(i):
        return x[max(i, 0)] if i < ls else x[ls + (i - ls) % ll]
    F = []
    for t in times:
        idx = np.arange(int(round(t - W / 2)), int(round(t + W / 2)))
        seg = np.array([at(i) for i in idx]); nn = idx.astype(float)
        cols = [np.ones(len(nn))]
        for j in range(1, H + 1):
            cols += [np.cos(2 * np.pi * j * c0 * nn), np.sin(2 * np.pi * j * c0 * nn)]
        co = np.linalg.lstsq(np.array(cols).T, seg, rcond=None)[0]
        F.append(co[1::2] - 1j * co[2::2])
    F = np.array(F)
    S = F.copy()
    S[3:-1] = 0.25 * F[2:-2] + 0.5 * F[3:-1] + 0.25 * F[4:]
    # the loop: c0 * ll is a whole number of cycles (N); harmonic j sits at bin N j
    N = int(round(c0 * ll))
    X = np.fft.fft(x[ls:ls + ll]) / ll * 2
    n = np.arange(LOOP_FRAMES) * ll / LOOP_FRAMES
    L = np.zeros((LOOP_FRAMES, H), complex)
    for j in range(1, H + 1):
        for m in range(-SIDEBANDS, SIDEBANDS + 1):
            L[:, j - 1] += X[(N * j + m) % ll] * np.exp(2j * np.pi * m * n / ll)
        L[:, j - 1] *= np.exp(-2j * np.pi * j * c0 * ls)     # relative to the carrier at the sample's start
    return np.array(times + list(ls + n), dtype=float), np.vstack([S, L])


def extend(F, H, HX):
    """Harmonics H+1..HX: each moves as the one 8 below it, on a saw's slope from the
    sample's top four, fading out towards 1.5 HX."""
    mags = np.abs(F).mean(axis=0)
    A = np.mean(mags[H - 4:H] * np.arange(H - 3, H + 1))        # saw: level x harmonic number
    rng = np.random.default_rng(9)
    G = np.zeros((F.shape[0], HX), complex); G[:, :H] = F
    for j in range(H + 1, HX + 1):
        src = j - 8
        fade = 1.0 / np.sqrt(1 + (j / (1.5 * HX)) ** 8)
        G[:, j - 1] = G[:, src - 1] * (A / j * fade / np.abs(G[:, src - 1]).mean()) * np.exp(2j * np.pi * rng.random())
    return G


def rebuild(times, F, c0, ls, ll, N):
    H = F.shape[1]; jj = np.arange(1, H + 1); out = np.zeros(N)
    first_loop = int(np.searchsorted(times, ls))
    for i in range(N):
        pos = i if i < ls else ls + (i - ls) % ll
        k = int(np.searchsorted(times, pos, side='right')) - 1
        if k >= len(times) - 1:
            a, b = F[-1], F[first_loop]; fr = (pos - times[-1]) / (ls + ll - times[-1])
        else:
            a, b = F[k], F[k + 1]; fr = (pos - times[k]) / (times[k + 1] - times[k])
        out[i] = np.real(np.sum((a * (1 - fr) + b * fr) * np.exp(2j * np.pi * jj * c0 * pos)))
    return out


def main():
    track, num = sys.argv[1], int(sys.argv[2], 16)
    cfg = json.load(open(os.path.join(ROOT, 'tracks', track, 'convert.json')))
    mod = os.path.join(ROOT, 'modules', cfg['title'].lower() + '.mod')
    x, ls, ll = read_sample(mod, num)
    loop = x[ls:ls + ll]
    P = period_of(loop)
    H = P // 2                        # all the harmonics a P-sample period holds
    c0 = carrier(loop, P, H)
    c0 = round(c0 * ll) / ll            # a whole number of cycles in the loop: the carrier meets itself at the seam
    times, F = analyse(x, ls, ll, P, c0, H, 2 * P)
    print('sample %02X: %d bytes, loop %d + %d, period %d samples (%d harmonics), carrier %+.1f cents re 1/%d (%d cycles in the loop), %d frames'
          % (num, len(x), ls, ll, P, H, 1200 * np.log2(c0 * P), P, round(c0 * ll), len(times)))

    if '--check' in sys.argv:
        from scipy.signal import butter, sosfiltfilt
        y = rebuild(times, F, c0, ls, ll, len(x))
        sos = butter(2, 0.5 / P * 2, 'highpass', output='sos')
        xh, yh = sosfiltfilt(sos, x), sosfiltfilt(sos, y); e = xh - yh
        db = lambda a, b: 10 * np.log10(np.sum(e[a:b] ** 2) / np.sum(xh[a:b] ** 2))
        print('  error: first two periods %.1f dB, the rest of the attack %.1f dB, the loop %.1f dB'
              % (db(0, 2 * P), db(2 * P, ls), db(ls, len(x))))
        # the seam: play the loop twice; the biggest step in each period-long window, at the
        # seam against everywhere else in the loop (a saw steps down once a period anyway)
        def worst(y, a, b):
            return np.array([np.abs(np.diff(y[i:i + P + 1])).max() for i in range(a, b - P, P // 2)])
        y2 = rebuild(times, F, c0, ls, ll, ls + 2 * ll)
        xl = np.concatenate([x[ls:], x[ls:]])          # the sample's loop, played twice
        ws, we = ll - P, ll + 1
        for name, y in (('the sample', xl), ('rebuilt', y2[ls:])):
            seam = worst(y, ws, we + P).max(); rest = worst(y, P, ll - 2 * P)
            print('  seam, %s: biggest step there %.3f, elsewhere %.3f..%.3f (median %.3f)' % (name, seam, rest.min(), rest.max(), np.median(rest)))

    HX = int(sys.argv[sys.argv.index('--extend') + 1]) if '--extend' in sys.argv else 32
    if HX > H:
        F = extend(F, H, HX)
        H = HX

    kc = c0 * P                       # the carrier in cycles per period
    pos = times / P                   # frame positions in periods
    stem = track.replace('-', '')
    lines = [
        '// Generated by tools/lead-resynth.py %s %02X: the lead sample, re-engineered as' % (track, num),
        '// harmonics over time (ResynthLeadVoice). Positions are in periods of its waveform;',
        '// each frame holds, per harmonic, the real and imaginary parts of its amplitude.',
        '// Measurements of the sample, not the sample.',
        '',
        'export const LEAD_HARMONICS: i32 = %d;' % H,
        'export const LEAD_FRAMES: i32 = %d;' % len(times),
        'export const LEAD_LOOP_FRAME: i32 = %d;   // the first frame of the loop' % int(np.searchsorted(times, ls)),
        'export const LEAD_LOOP_START: f32 = %.6f;   // periods' % (ls / P),
        'export const LEAD_LOOP_END: f32 = %.6f;' % ((ls + ll) / P),
        'export const LEAD_CARRIER: f32 = %.8f;   // the carrier, in cycles per period' % kc,
        'export const LEAD_POS: StaticArray<f32> = [%s];' % ', '.join('%.5f' % p for p in pos),
        'export const LEAD_RE: StaticArray<f32> = [',
        *['    %s,' % ', '.join('%.6f' % v for v in f.real) for f in F],
        '];',
        'export const LEAD_IM: StaticArray<f32> = [',
        *['    %s,' % ', '.join('%.6f' % v for v in f.imag) for f in F],
        '];',
        '',
    ]
    out = os.path.join(ROOT, 'faust', 'synth', 'leaddata-%s.ts' % track)
    open(out, 'w').write('\n'.join(lines))
    print('wrote', os.path.relpath(out, ROOT))


if __name__ == '__main__':
    main()
