"""How a model plays an instrument's part in the song, against the sample.

  python tools/compare-parts.py 04 [--no-render] [--notes N]

Isolates the part (tools/isolate-part.mjs), renders it through the original
samples (dry, centred) and through the track's synth.ts made dry, and measures
every note that does not overlap another note of the part:
  level   the envelope in 10 ms steps: how the model's differs from the sample's
          (after the note's start: the slides, the decay, the attack)
  pitch   the pitch track in cents from the written note: offset, and the
          modulation (vibrato, slides, arpeggio) as its spread
  bright  the spectral centroid in harmonics of the note, in 40 ms frames
          (the sample's timbre is fixed in harmonics, whatever the pitch)
and sums them up by what the sequence does: start volume, pitch, effects.
"""
import json, os, re, subprocess, sys, tempfile
import numpy as np
from scipy.io import wavfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TRACK = 'beyond-imagination'
SR = 44100
REF = {'04': 261.63, '05': 65.41, '09': 523.25, '0A': 261.63}     # Hz the sample sounds at C-2
OUT = os.path.join(tempfile.gettempdir(), 'compare-parts')


def dry_synth():
    s = open(os.path.join(ROOT, 'tracks', TRACK, 'synth.ts')).read()
    s = s.replace('mastering.processOutputline();', '')
    s = re.sub(r'const POSITION: StaticArray<f32> = \[[^\]]*\];', 'const POSITION: StaticArray<f32> = [0, 0, 0, 0, 0, 0, 0, 0];', s)
    s = s.replace('export function initializeMidiSynth(): void {', 'export function initializeMidiSynth(): void {\n    mixer.dry = true;', 1)
    p = os.path.join(OUT, 'synth-dry.ts')
    open(p, 'w').write(s)
    return p


def render(song, out, synth):
    r = subprocess.run(['node', 'tools/render.mjs', TRACK, out, '--song', song, '--synth', synth], cwd=ROOT, capture_output=True, text=True)
    if 'wrote' not in r.stdout + r.stderr:
        sys.exit(r.stdout[-3000:] + r.stderr[-3000:])


def load(p):
    x = wavfile.read(p)[1].astype(np.float64)
    return x.mean(axis=1) if x.ndim > 1 else x


def env(x, hop=441):
    n = len(x) // hop
    return 10 * np.log10(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)


def f0(seg, f):
    w = seg - seg.mean()
    ac = np.correlate(w, w, 'full')[len(w) - 1:]
    lo, hi = int(SR / (f * 1.5)), int(SR / (f / 1.5))
    if hi + 1 >= len(ac) or ac[0] <= 0: return np.nan
    k = lo + np.argmax(ac[lo:hi])
    if ac[k] < 0.3 * ac[0]: return np.nan
    y0, y1, y2 = ac[k - 1], ac[k], ac[k + 1]
    d = y0 - 2 * y1 + y2
    return SR / (k + (0.5 * (y0 - y2) / d if d else 0))


def centroid(seg, f):
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2
    fr = np.fft.rfftfreq(len(seg), 1 / SR)
    keep = fr < 20 * f      # the first 20 harmonics: comparable across pitches
    return (S[keep] * fr[keep]).sum() / (S[keep].sum() + 1e-20) / f


def measure(x, e, f):
    s = int(e['time'] * SR)
    dur = min(e['duration'], 1.0)
    n = int(dur * SR)
    seg = x[s:s + n]
    lv = env(seg)
    frame = max(int(SR / f * 4), int(0.04 * SR))
    pitch, bright = [], []
    for a in range(0, n - frame, int(0.02 * SR)):
        g = seg[a:a + frame]
        if np.sqrt(np.mean(g ** 2)) < 1e-4: continue
        p = f0(g, f)
        pitch.append(1200 * np.log2(p / f) if p == p else np.nan)
        bright.append(centroid(g, f))
    return lv, np.array(pitch), np.array(bright)


def main():
    smp = sys.argv[1]
    os.makedirs(OUT, exist_ok=True)
    song = os.path.join(OUT, 'part-%s.js' % smp)
    a_path, b_path = os.path.join(OUT, 'part-%s-samples.wav' % smp), os.path.join(OUT, 'part-%s-model.wav' % smp)
    if '--no-render' not in sys.argv:
        subprocess.run(['node', 'tools/isolate-part.mjs', TRACK, OUT, smp], cwd=ROOT, check=True)
        render(song, a_path, os.path.join(ROOT, 'tracks', TRACK, 'drumtest/samples.ts'))
        render(song, b_path, dry_synth())
    events = json.load(open(os.path.join(OUT, 'part-%s.json' % smp)))
    a, b = load(a_path), load(b_path)
    # leave out notes that overlap another note of the part
    clean = [e for e in events if not any(o is not e and o['time'] < e['time'] + min(e['duration'], 1) and e['time'] < o['time'] + min(o['duration'], 1) for o in events)]
    rows = []
    for e in clean:
        k = ['C-', 'C#', 'D-', 'D#', 'E-', 'F-', 'F#', 'G-', 'G#', 'A-', 'A#', 'B-'].index(e['note'][:2]) + 12 * (int(e['note'][2]) - 2)
        f = REF[smp] * 2 ** (k / 12)
        la, pa, ba = measure(a, e, f)
        lb, pb, bb = measure(b, e, f)
        n = min(len(la), len(lb))
        if n < 3: continue
        sound = la[:n] > la[:n].max() - 40          # where the sample sounds
        d = (lb[:n] - la[:n])[sound]
        m = min(len(pa), len(pb))
        fx = sorted(set(c for _, c, p, _, _ in e['effects'] if c not in ('C', '0') or (c == '0' and p)))
        rows.append(dict(e=e, f=f, fx=fx,
                         level=np.median(d),                         # overall level difference
                         shape=np.std(d),                            # how differently the envelope moves
                         attack=(lb[:3].max() - lb[:n].max()) - (la[:3].max() - la[:n].max()),   # first 30 ms re the note's peak
                         end=(lb[n - 1] - lb[:n].max()) - (la[n - 1] - la[:n].max()),           # where it ends re the peak
                         pmean=(np.nanmean(pb[:m]) - np.nanmean(pa[:m])) if m else np.nan,
                         pspread=(np.nanstd(pb[:m]) - np.nanstd(pa[:m])) if m > 2 else np.nan,
                         bright_a=np.nanmean(ba[:m]) if m else np.nan, bright_b=np.nanmean(bb[:m]) if m else np.nan,
                         bright0=(bb[0] - ba[0]) if m else np.nan))
    print('%s: %d notes, %d measured (no overlap)' % (smp, len(events), len(rows)))

    def summary(label, rs):
        if not rs: return
        g = lambda k: np.nanmedian([r[k] for r in rs])
        print('  %-26s %3d notes | level %+5.1f dB  envelope off by %4.1f dB  attack %+5.1f  end %+5.1f | pitch %+5.1f c, spread %+5.1f c | bright %4.1f / %4.1f harm (start %+4.1f)'
              % (label, len(rs), g('level'), g('shape'), g('attack'), g('end'), g('pmean'), g('pspread'), g('bright_a'), g('bright_b'), g('bright0')))
    print('  (model minus sample; bright: sample / model centroid in harmonics)')
    summary('all', rows)
    for v in sorted(set(r['e']['volume'] for r in rows), reverse=True):
        summary('start volume %d' % v, [r for r in rows if r['e']['volume'] == v])
    fs = sorted(set(r['f'] for r in rows))
    for lo, hi in ((0, 60), (60, 90), (90, 140), (140, 300), (200, 300), (300, 420), (420, 800)):
        summary('pitch %d-%d Hz' % (lo, hi), [r for r in rows if lo <= r['f'] < hi])
    for c, name in (('A', 'volume slide'), ('4', 'vibrato'), ('3', 'tone portamento'), ('1', 'slide up'), ('2', 'slide down'), ('0', 'arpeggio')):
        summary(name + ' (' + c + 'xx)', [r for r in rows if c in r['fx']])
    summary('no effect but volume', [r for r in rows if not r['fx']])
    for lo, hi in ((0, 0.13), (0.13, 0.3), (0.3, 2.1)):
        summary('lasting %.2f-%.2f s' % (lo, hi), [r for r in rows if lo <= r['e']['duration'] < hi])
    if '--notes' in sys.argv:
        for r in rows[:int(sys.argv[sys.argv.index('--notes') + 1])]:
            e = r['e']
            print('   %7.2f s ch%d %s v%2d %.2f s %-8s level %+5.1f env %4.1f attack %+5.1f end %+5.1f pitch %+5.1f/%+5.1f bright %4.1f/%4.1f'
                  % (e['time'], e['ch'], e['note'], e['volume'], e['duration'], ','.join(r['fx']), r['level'], r['shape'], r['attack'], r['end'], r['pmean'], r['pspread'], r['bright_a'], r['bright_b']))


if __name__ == '__main__':
    main()
