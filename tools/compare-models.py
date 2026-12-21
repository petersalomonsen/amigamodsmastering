"""Compare the physical models (sax, slap bass) with the samples they replace.

Renders tracks/beyond-imagination/modeltest/song.js twice: through the original
samples (drumtest/samples.ts: dry, centred) and through the track's synth.ts made
dry (no buses' effects, no master, centred). Then, note by note: pitch, level,
harmonics, and for the bass how fast the bright partials die against the body.

  python tools/compare-models.py [--no-render]
"""
import os, re, subprocess, sys, tempfile, json
import numpy as np
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRACK = os.path.join(ROOT, 'tracks/beyond-imagination')
SONG = os.path.join(TRACK, 'modeltest/song.js')
SR = 44100
ROW = 6 * (int(1773447 / 125) + 1) / 709379
REF = {'04': 261.63, '05': 65.41}   # Hz at C-2 (refHz)
NAMES = ['C-', 'C#', 'D-', 'D#', 'E-', 'F-', 'F#', 'G-', 'G#', 'A-', 'A#', 'B-']


def dry_synth():
    s = open(os.path.join(TRACK, 'synth.ts')).read()
    s = s.replace('mastering.processOutputline();', '')
    s = re.sub(r'const POSITION: StaticArray<f32> = \[[^\]]*\];', 'const POSITION: StaticArray<f32> = [0, 0, 0, 0, 0, 0, 0, 0];', s)
    s = s.replace('export function initializeMidiSynth(): void {', 'export function initializeMidiSynth(): void {\n    mixer.dry = true;', 1)
    d = tempfile.mkdtemp()
    p = os.path.join(d, 'synth-dry.ts')
    open(p, 'w').write(s)
    return p


def render(out, synth):
    r = subprocess.run(['node', 'tools/render.mjs', 'beyond-imagination', out, '--song', SONG, '--synth', synth],
                       cwd=ROOT, capture_output=True, text=True)
    if 'wrote' not in r.stdout + r.stderr:
        sys.exit(r.stdout[-3000:] + r.stderr[-3000:])


def load(p):
    x = wavfile.read(p)[1].astype(np.float64)
    return x.mean(axis=1) if x.ndim > 1 else x


def f0(x, lo, hi):
    w = x - x.mean()
    ac = np.correlate(w, w, 'full')[len(w) - 1:]
    a, b = int(SR / hi), int(SR / lo)
    k = a + np.argmax(ac[a:b])
    # parabolic interpolation
    y0, y1, y2 = ac[k - 1], ac[k], ac[k + 1]
    k = k + 0.5 * (y0 - y2) / (y0 - 2 * y1 + y2)
    return SR / k


def harmonics(x, f, n):
    N = len(x)
    S = np.abs(np.fft.rfft(x * np.hanning(N), 4 * N))
    fr = np.fft.rfftfreq(4 * N, 1 / SR)
    out = []
    for k in range(1, n + 1):
        i = np.argmin(abs(fr - f * k)); w = max(2, int(0.25 * f / (fr[1])))
        out.append(S[max(0, i - w):i + w].max())
    return np.array(out)


db = lambda v: 20 * np.log10(np.maximum(v, 1e-9))
rms = lambda v: db(np.sqrt(np.mean(v ** 2)))


def main():
    notes = json.loads(re.search(r'^// (\[\[.*\]\])$', open(SONG).read(), re.M).group(1))
    a_path = os.path.join(ROOT, 'renders/modeltest-samples.wav')
    b_path = os.path.join(ROOT, 'renders/modeltest-synth.wav')
    if '--no-render' not in sys.argv:
        render(a_path, os.path.join(TRACK, 'drumtest/samples.ts'))
        render(b_path, dry_synth())
    a, b = load(a_path), load(b_path)
    for i, (smp, note, vol) in enumerate(notes):
        s0 = int(i * 16 * ROW * SR)
        on = lambda x: s0 + int(np.argmax(np.abs(x[s0:s0 + SR // 10]) > 1e-4 * np.abs(x).max()))
        sa, sb = on(a), on(b)
        k = NAMES.index(note[:2]) + 12 * (int(note[2]) - 2)
        hz = REF[smp] * 2 ** (k / 12)
        bass = smp == '05'
        A = lambda x, s, t0, t1: x[s + int(t0 * SR):s + int(t1 * SR)]
        fa, fb = f0(A(a, sa, .1, .4), hz * .7, hz * 1.4), f0(A(b, sb, .1, .4), hz * .7, hz * 1.4)
        nh = 24 if bass else 12
        ha, hb = harmonics(A(a, sa, .03, .25), fa, nh), harmonics(A(b, sb, .03, .25), fb, nh)
        print('%s %s C%s  pitch %7.2f / %7.2f Hz (%+5.1f cents)  level %6.1f / %6.1f dB  (sample / model)'
              % (smp, note, vol, fa, fb, 1200 * np.log2(fb / fa), rms(A(a, sa, .02, .5)), rms(A(b, sb, .02, .5))))
        print('    harmonics dB re strongest, sample:', ' '.join('%3.0f' % v for v in db(ha / ha.max())))
        print('                               model: ', ' '.join('%3.0f' % v for v in db(hb / hb.max())))
        if bass:
            for nm, x, s, f in (('sample', a, sa, fa), ('model', b, sb, fb)):
                e = []
                for t0 in (0.0, 0.25, 0.5):
                    h = harmonics(A(x, s, t0, t0 + .12), f, 24)
                    lo, hi = db(np.sqrt((h[:4] ** 2).sum())), db(np.sqrt((h[12:16] ** 2).sum()))
                    e.append((lo, hi))
                print('    %-6s low (h1-4) %5.1f -> %5.1f dB in 0.5 s, bright (h13-16) %5.1f -> %5.1f dB; bright re low at start %5.1f dB'
                      % (nm, e[0][0], e[2][0], e[0][1], e[2][1], e[0][1] - e[0][0]))
            print('    attack: sample %.1f ms, model %.1f ms to 90%% of the peak' % tuple(
                1000 * np.argmax(np.abs(A(x, s, 0, .05)) > .9 * np.abs(A(x, s, 0, .05)).max()) / SR for x, s in ((a, sa), (b, sb))))


if __name__ == '__main__':
    main()
