"""Fit the physical models (faust/sax.dsp, faust/slapbass.dsp) to the samples they
replace, as the module plays them: a sample transposed by Paula keeps its timbre in
harmonics, and its time runs faster on higher notes (and it ends sooner).

  python tools/fit-models.py sax|slapbass [--check k=v,...]

Builds the DSP natively (faust -lang c + tools/pm-harness.c, so thousands of notes
render in seconds), then searches the grid below for the settings whose notes,
across the part's range, come closest to the sample's: harmonic levels at points
through the note, relative to the note's peak (so the attack, the decay and the
timbre all count). --check prints one setting's notes against the sample.
Needs faust, a C compiler, numpy and scipy.
"""
import itertools, os, re, subprocess, sys, tempfile
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
RATE = 3546895 / 428          # the sample's own rate at C-2
FAUST_INC = '/opt/homebrew/Cellar/faust/2.83.1/include'

MODELS = {
    'sax': dict(sample=0x04, f0=259.0, harmonics=12, ref=261.63,
                times=[0.005, 0.015, 0.03, 0.06, 0.12, 0.25, 0.5],
                notes=[233.08, 349.23, 523.25, 659.26],
                # stiffness 0.5: the reed closes at a pressure difference of 1.0, so breath is the
                # fraction of that (the reed beats, a saxophone's sound, around 0.65-0.95)
                fixed=dict(tone=16000, noise=0.002, tuning=1.95, keyref=261.63, release=0.1, stiffness=0.5, keytrack=1,
                           attack=0.005, breath=0.7, blowpos=0.5, bellhz=1500, bell=0.95, kicknoise=1.0, preroll=0.07,
                           radiation=1.0),
                grid=dict(radhz=[1000, 1500], formanthz=[1200, 1500, 1800, 2200], formantdb=[0, 4, 8, 12],
                          formantq=[0.7, 1.4, 2.5])),
    'slapbass': dict(sample=0x05, f0=64.77, harmonics=24, ref=65.41,
                     times=[0.005, 0.02, 0.05, 0.12, 0.25, 0.5, 0.8],
                     notes=[41.2, 65.41, 110.0, 220.0],
                     fixed=dict(force=1.2, fret=1.0, fretgap=0.3, mute=300, keyref=65.41, keytrack=1,
                                compratio=10, compthresh=0, compattack=0.0002, comprelease=0.03),
                     grid=dict(thumb=[1.5, 2, 3], pickuphz=[1200, 1600, 2200], pickupq=[2, 3, 5],
                               decay=[6, 9, 12], decayhi=[30, 60, 100], pluckpos=[0.08, 0.15, 0.25, 0.4],
                               pickup=[0.12, 0.16, 0.2, 0.25])),
}


def sample(n):
    src = open(os.path.join(ROOT, 'faust/protracker/samples/beyondimagination.ts')).read()
    data = np.array(list(map(int, re.findall(r'-?\d+', src[src.index('SAMPLE_DATA'):src.index(']', src.index('SAMPLE_DATA'))])))[1:], dtype=float)
    info = [list(map(int, re.findall(r'-?\d+', l.split('//')[0]))) for l in open(os.path.join(ROOT, 'faust/protracker/samples/beyondimagination-info.ts')) if '//' in l and re.match(r'\s*\d', l)]
    off, ln, _, _, ls, ll = info[n - 1]
    x = data[off:off + ln] / 128
    if ll > 2:   # looped: play it on for 1 s
        loop = x[ls:ls + ll]
        x = np.concatenate([x] + [loop] * int(RATE / ll + 1))
    return x


def profile(x, sr, f, t, n):
    """harmonics 1..n (dB) of a 4-period Hann window centred at t"""
    w = int(4 * sr / f)
    a = int(t * sr) - w // 2
    if a < 0: a = 0
    seg = x[a:a + w]
    if len(seg) < w: return np.full(n, -120.0)
    win = np.hanning(w)
    k = np.arange(w)
    return np.array([20 * np.log10(abs(np.sum(seg * win * np.exp(-2j * np.pi * h * f * k / sr))) * 2 / win.sum() + 1e-9) for h in range(1, n + 1)])


def build(name):
    d = tempfile.mkdtemp()
    subprocess.run(['faust', '-lang', 'c', '-cn', 'mydsp', os.path.join(ROOT, 'faust', name + '.dsp'), '-o', os.path.join(d, 'dsp.c')], check=True)
    exe = os.path.join(d, 'pm')
    subprocess.run(['cc', '-O2', '-I' + FAUST_INC, '-I' + d, os.path.join(ROOT, 'tools/pm-harness.c'), '-o', exe, '-lm'], check=True)
    return exe


def main():
    name = sys.argv[1]
    m = MODELS[name]
    exe = build(name)
    x = sample(m['sample'])
    length = len(x) / RATE
    target = np.array([profile(x, RATE, m['f0'], t, m['harmonics']) for t in m['times']])
    target -= target.max()
    target = np.maximum(target, -50)

    def notes(p):
        out = []
        for f in m['notes']:
            r = f / m['ref']                       # Paula: time runs r times faster
            q = dict(m['fixed'], **p, freq=f)
            pre = q.pop('preroll', 0)               # run this long at note-on, unheard (SaxVoice does)
            secs = max(m['times']) / r + 0.05 + pre
            y = np.frombuffer(subprocess.run([exe, '%.3f' % secs] + ['%s=%g' % kv for kv in q.items()],
                                             capture_output=True).stdout, dtype=np.float32).astype(float)[int(pre * SR):]
            prof = np.array([profile(y, SR, f, t / r, m['harmonics']) for t in m['times']])
            prof -= prof.max()
            valid = np.array([t < length for t in m['times']])     # the sample has ended
            out.append((f, np.maximum(prof, -50), valid))
        return out

    late = np.array([t >= 0.1 for t in m['times']])

    def score(p):
        out = []
        for _, prof, v in notes(p):
            d = np.mean(np.abs(prof[v] - target[v]))
            k = v & late
            steady = np.mean(np.abs(np.diff(prof[k], axis=0))) if k.sum() > 1 else 0   # the sample's are steady
            out.append(d + steady)
        return np.mean(out)

    def show(p):
        print('  sample (C-2, time in its own C-2 seconds):')
        for t, row in zip(m['times'], target): print('    %5.3f s |' % t, ' '.join('%3.0f' % v for v in row))
        for f, prof, v in notes(p):
            print('  model at %.1f Hz (%.2f dB off):' % (f, np.mean(np.abs(prof[v] - target[v]))))
            for t, row, ok in zip(m['times'], prof, v): print('    %5.3f s |' % t, ' '.join('%3.0f' % v for v in row), '' if ok else '(sample ended)')

    if '--check' in sys.argv:
        p = dict(kv.split('=') for kv in sys.argv[sys.argv.index('--check') + 1].split(','))
        p = {k: float(v) for k, v in p.items()}
        print('%.2f dB' % score(p)); show(p)
        return
    res = []
    for vals in itertools.product(*m['grid'].values()):
        p = dict(zip(m['grid'].keys(), vals))
        res.append((score(p), p))
    res.sort(key=lambda t: t[0])
    for s, p in res[:5]: print('%.2f dB' % s, p)
    print('best:'); show(res[0][1])


if __name__ == '__main__':
    main()
