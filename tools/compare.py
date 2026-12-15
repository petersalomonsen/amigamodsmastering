#!/usr/bin/env python3
"""Compare the instrument test rendered on samples and on synth voices, hit by hit:
level (RMS over the note), octave-band spectrum and the envelope in 50 ms steps.
usage: python tools/compare.py renders/test-samples.wav renders/test-synth.wav [--scan] [--window 0.6] [hit numbers]
(needs numpy, scipy)"""
import sys, numpy as np, scipy.io.wavfile as w
NAMES = ['piano C-2', 'kick', 'str maj', 'str min', 'synth C-2', 'hihat', 'boogie', 'snare', 'rev snare',
         'synth hi C-2', 'piano C-1', 'piano C-3', 'synth C-1', 'synth C-3', 'synth hi C-3', 'str maj G-1']
def load(p):
    sr, x = w.read(p)
    x = x.astype(np.float64)
    if x.ndim > 1: x = x.mean(axis=1)
    return sr, x
sr, a = load(sys.argv[1]); _, b = load(sys.argv[2])
rows = 24
if sys.argv[3:4] == ['--scan']:   # tools/instrument-test.mjs --scan: 36 notes, 12 rows apart
    rows = 12; sys.argv.pop(3)
    NAMES = [n + str(o) for o in (1, 2, 3) for n in ['C-', 'C#', 'D-', 'D#', 'E-', 'F-', 'F#', 'G-', 'G#', 'A-', 'A#', 'B-']]
step = rows * 6 * (int(1773447 / 125) + 1) / 709379   # 24 rows of 6 ticks at 125 BPM
dur = step - 2 * 6 * (int(1773447 / 125) + 1) / 709379
bands = [31, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 16000]
if '--window' in sys.argv:   # --window <s>: measure the level over the first s seconds of each hit only
    k = sys.argv.index('--window'); dur = min(dur, float(sys.argv[k + 1])); del sys.argv[k:k + 2]
only = sys.argv[3:] and [int(i) for i in sys.argv[3:]]
for i, name in enumerate(NAMES):
    if only and i not in only: continue
    s0 = int(i * step * sr); s1 = int((i * step + dur) * sr)
    x, y = a[s0:s1], b[s0:s1]
    rx, ry = np.sqrt(np.mean(x ** 2)) + 1e-12, np.sqrt(np.mean(y ** 2)) + 1e-12
    def spec(z):
        S = np.abs(np.fft.rfft(z * np.hanning(len(z)))) ** 2; f = np.fft.rfftfreq(len(z), 1 / sr)
        e = [S[(f >= lo / 1.414) & (f < lo * 1.414)].sum() for lo in bands]
        tot = sum(e) + 1e-30
        return [10 * np.log10(v / tot + 1e-12) for v in e]
    def env(z):
        h = int(0.05 * sr)
        return [20 * np.log10(np.sqrt(np.mean(z[k:k + h] ** 2)) + 1e-9) for k in range(0, min(len(z), int(1.6 * sr)), h)]
    print(f"\n{i:2d} {name:13s} level samples {20*np.log10(rx):6.1f} synth {20*np.log10(ry):6.1f} dB  -> gain x{rx/ry:.3f}")
    print('   band Hz   ' + ' '.join(f"{b_:>5d}" for b_ in bands))
    print('   samples   ' + ' '.join(f"{v:5.0f}" for v in spec(x)))
    print('   synth     ' + ' '.join(f"{v:5.0f}" for v in spec(y)))
    print('   env samp  ' + ' '.join(f"{v:4.0f}" for v in env(x)))
    print('   env synth ' + ' '.join(f"{v:4.0f}" for v in env(y)))
