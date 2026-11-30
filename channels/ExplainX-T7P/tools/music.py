"""Energetic synth track for music-only Shorts: drums, sidechained bass, supersaw chords, arp, riser + impact.
Usage: python3 -I music.py <out.wav> <duration_s> [drop_s] [breakdown_start_s] [breakdown_end_s] [bpm] [key_root_midi]"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

OUT = sys.argv[1]
DUR = float(sys.argv[2])
DROP = float(sys.argv[3]) if len(sys.argv) > 3 else None
BD0 = float(sys.argv[4]) if len(sys.argv) > 4 else None
BD1 = float(sys.argv[5]) if len(sys.argv) > 5 else None
BPM = float(sys.argv[6]) if len(sys.argv) > 6 else 124.0
ROOT = int(sys.argv[7]) if len(sys.argv) > 7 else 57  # A3
SR = 44100
N = int(DUR * SR)
beat = 60.0 / BPM
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

# i - VI - III - VII  (Am F C G in A)
PROG = [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, "low", fs=SR, output="sos"), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, "high", fs=SR, output="sos"), x)


def bp(x, lo, hi):
    return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), x)


def saw(f, n, phase=0.0):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for k in range(1, 14):  # band-limited saw
        if f * k > SR / 2.2:
            break
        out += np.sin(2 * np.pi * f * k * t + phase * k) / k
    return out * 0.6


def add(buf, x, at, gain=1.0):
    a = int(at * SR)
    if a >= N:
        return
    m = min(len(x), N - a)
    buf[a:a + m] += x[:m] * gain


def in_breakdown(t):
    return BD0 is not None and BD0 <= t < (BD1 or DUR)


def chord_at(t):
    return PROG[int(t / (4 * beat)) % 4]


# ---------- drums ----------
def kick():
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = 48 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 6.5)
    click = rng.standard_normal(n) * np.exp(-t * 400) * 0.3
    return np.tanh((body + click) * 1.6)


def clap():
    n = int(0.25 * SR); t = np.arange(n) / SR
    nz = bp(rng.standard_normal(n), 900, 4500)
    env = np.exp(-t * 22) + 0.6 * np.exp(-((t - 0.012) % 0.011) * 300) * (t < 0.035)
    return nz * env * 0.9


def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR); t = np.arange(n) / SR
    return hp(rng.standard_normal(n), 7000) * np.exp(-t * (18 if open_ else 90)) * 0.5


K, C, HC, HO = kick(), clap(), hat(), hat(True)
nbeats = int(DUR / beat) + 1
side = np.ones(N)  # sidechain envelope from kicks
for b in range(nbeats):
    t0 = b * beat
    if in_breakdown(t0):
        continue
    if DROP and DROP - 4 * beat <= t0 < DROP and t0 >= DROP - 1 * beat:
        continue  # short gap right before the drop
    add(L, K, t0, 0.95); add(R, K, t0, 0.95)
    a = int(t0 * SR); m = min(int(0.32 * SR), N - a)
    if m > 0:
        side[a:a + m] = np.minimum(side[a:a + m], 0.35 + 0.65 * (np.arange(m) / m) ** 0.6)
    if b % 2 == 1:
        add(L, C, t0, 0.55); add(R, C, t0 + 0.004, 0.55)
    add(L, HC, t0 + beat / 2, 0.35); add(R, HC, t0 + beat / 2, 0.45)
    if b % 4 == 3:
        add(R, HO, t0 + beat / 2, 0.3)
    if DROP and t0 >= DROP and not in_breakdown(t0):  # extra 16th hats after the drop
        add(L, HC, t0 + beat / 4, 0.2); add(R, HC, t0 + 3 * beat / 4, 0.2)

# ---------- bass (8ths, sidechained) ----------
bass = np.zeros(N)
for e in range(int(DUR / (beat / 2)) + 1):
    t0 = e * beat / 2
    if in_breakdown(t0):
        continue
    root = ROOT - 24 + chord_at(t0)[0]
    n = int(beat / 2 * SR * 0.92); tt = np.arange(n) / SR
    note = saw(hz(root), n) * np.minimum(1, tt / 0.004) * np.exp(-tt * 3)
    note += np.sin(2 * np.pi * hz(root - 12) * tt) * 0.6 * np.exp(-tt * 2)
    add(bass, note, t0)
bass = lp(bass, 900) * side * 0.55

# ---------- supersaw chords ----------
padL = np.zeros(N); padR = np.zeros(N)
bar = 4 * beat
for b in range(int(DUR / bar) + 1):
    t0 = b * bar; n = int(bar * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / 0.08) * np.minimum(1, (bar - tt) / 0.05).clip(0)
    for iv in PROG[b % 4]:
        f = hz(ROOT + iv)
        for det, pan in ((-0.12, 0.8), (0.0, 0.5), (0.12, 0.2)):
            s = saw(f * 2 ** (det / 12), n, phase=rng.random() * 6) * env * 0.11
            add(padL, s, t0, pan); add(padR, s, t0, 1 - pan)
cut = np.full(N, 2600.0)
padL = lp(padL, 2800) * (0.55 + 0.45 * side); padR = lp(padR, 2800) * (0.55 + 0.45 * side)

# ---------- arpeggio (16ths) ----------
arpL = np.zeros(N); arpR = np.zeros(N)
pattern = [0, 1, 2, 1, 2, 0, 1, 2]
for s16 in range(int(DUR / (beat / 4)) + 1):
    t0 = s16 * beat / 4
    if t0 < 2 * bar * 0.5:  # joins after the first bar
        continue
    ch = chord_at(t0)
    m = ROOT + 12 + ch[pattern[s16 % 8]] + (12 if (s16 // 8) % 2 and s16 % 8 == 6 else 0)
    n = int(0.18 * SR); tt = np.arange(n) / SR
    sq = np.sign(np.sin(2 * np.pi * hz(m) * tt)) * 0.5 + np.sin(2 * np.pi * hz(m) * tt) * 0.5
    note = sq * np.exp(-tt * 18) * 0.13
    (add(arpL, note, t0, 0.9), add(arpR, note, t0, 0.5)) if s16 % 2 == 0 else (add(arpL, note, t0, 0.5), add(arpR, note, t0, 0.9))
arpL = lp(arpL, 4200); arpR = lp(arpR, 4200)

# breakdown: filter everything down, drums already out
if BD0 is not None:
    a, b2 = int(BD0 * SR), int((BD1 or DUR) * SR)
    for buf in (padL, padR, arpL, arpR):
        seg = buf[a:b2]
        buf[a:b2] = lp(seg, 900) * 1.2

L += bass + padL + arpL; R += bass + padR + arpR

# ---------- riser + impact ----------
if DROP:
    rl = 4 * beat; n = int(rl * SR); tt = np.arange(n) / SR; p = tt / rl
    nz = rng.standard_normal(n)
    riser = np.zeros(n)
    for k in range(8):  # stepped band-pass sweep
        a, b2 = k * n // 8, (k + 1) * n // 8
        fc = 400 * 2 ** (k * 0.6)
        riser[a:b2] = bp(nz[a:b2], fc * 0.7, min(fc * 1.6, 18000))
    riser *= p ** 2 * 0.9
    sweep = np.sin(2 * np.pi * np.cumsum(200 + 1200 * p ** 2) / SR) * p ** 2 * 0.25
    add(L, riser + sweep, DROP - rl); add(R, riser * 0.9 + sweep, DROP - rl)
    n = int(2.2 * SR); tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-tt * 9)) / SR) * np.exp(-tt * 1.8)
    boom += lp(rng.standard_normal(n), 1800) * np.exp(-tt * 5) * 0.6
    boom = np.tanh(boom * 1.5) * 0.9
    add(L, boom, DROP); add(R, boom, DROP)

mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.1)  # gentle glue / soft clip
mix /= np.abs(mix).max() / 0.95
fade = int(0.01 * SR); mix[:fade] *= np.linspace(0, 1, fade)[:, None]
sf.write(OUT, mix, SR)
print("music ok", round(DUR, 1), "s @", BPM, "bpm")
