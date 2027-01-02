"""Energetic synth track for music-only Shorts: drums, sidechained bass, supersaw chords, arp, riser + impact.
Usage: python3 -I music.py <out.wav> <duration_s> [drop_s] [breakdown_start_s] [breakdown_end_s] [bpm] [key_root_midi] [style]
style (owner, 2 Jan 2027: a new track every video): drive (the old one), halftime, breaks, disco, tribal, waltz. Each has its own chords,
drums, bass, arp and sound. Never the style, key or speed of the last videos; write it in info.json "variety": {"music": "halftime D minor 96 BPM"}."""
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
# k / c / h / o = kick, clap, closed and open hat on 16ths of a bar (waltz: 12); bass = (16th, semitones over the chord root, length in 16ths)
m, M = lambda x: [x, x + 3, x + 7], lambda x: [x, x + 4, x + 7]
STYLES = {
    "drive": None,
    "halftime": dict(prog=[m(0), M(3), m(-5), M(-4)], k=[0, 6, 10], c=[8], h=[0, 2, 4, 6, 8, 10, 12, 14, 15], o=[], bass=[(0, 0, 5), (6, 0, 3), (10, 7, 4)], arp=[0, 2, 1], arpstep=2, wave="sine", cut=1700),
    "breaks": dict(prog=[m(0), m(5), M(-2), M(3)], k=[0, 2, 10, 11], c=[4, 12], h=[0, 2, 4, 6, 7, 8, 10, 12, 14], o=[9], bass=[(0, 0, 2), (3, 12, 1), (6, 0, 2), (10, 0, 2), (13, 7, 2)], arp=[2, 0, 1, 0, 2], arpstep=1, wave="saw", cut=2400),
    "disco": dict(prog=[M(0), m(-3), M(5), M(7)], k=[0, 4, 8, 12], c=[4, 12], h=[0, 4, 8, 12], o=[2, 6, 10, 14], bass=[(i, 12 * (i % 4 // 2), 1.7) for i in range(0, 16, 2)], arp=[0, 2, 1, 2], arpstep=2, wave="square", cut=3600),
    "tribal": dict(prog=[m(0), m(0), M(1), M(-2)], k=[0, 3, 6, 8, 11, 14], c=[12], h=[2, 5, 7, 10, 13, 15], o=[], bass=[(0, 0, 3), (8, 0, 3), (14, 1, 2)], arp=[0, 1, 0, 2, 0, 1], arpstep=3, wave="square", cut=1400),
    "waltz": dict(prog=[M(0), M(7), m(9), M(5)], k=[0], c=[4, 8], h=[2, 6, 10], o=[], bass=[(0, 0, 4), (8, 7, 3)], arp=[0, 1, 2, 2, 1, 0], arpstep=2, wave="sine", cut=3000, steps=12),
}
STYLE = sys.argv[8] if len(sys.argv) > 8 else "drive"
if STYLE not in STYLES:
    sys.exit(f"style must be one of {list(STYLES)}")
ST = STYLES[STYLE]
BARB = (ST.get("steps", 16) if ST else 16) / 4          # beats in a bar
PROG = ST["prog"] if ST else [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]]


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
    return PROG[int(t / (BARB * beat) + 1e-6) % 4]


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
def duck_kick(t0):
    a = int(t0 * SR); m = min(int(0.32 * SR), N - a)
    if m > 0:
        side[a:a + m] = np.minimum(side[a:a + m], 0.35 + 0.65 * (np.arange(m) / m) ** 0.6)


if ST:
    for s in range(int(DUR / (beat / 4)) + 1):
        t0, q = s * beat / 4, s % int(BARB * 4)
        if in_breakdown(t0) or (DROP and DROP - beat <= t0 < DROP):
            continue
        if q in ST["k"]:
            add(L, K, t0, 0.95); add(R, K, t0, 0.95); duck_kick(t0)
        if q in ST["c"]:
            g = 0.55 if STYLE != "waltz" else 0.3
            add(L, C, t0, g); add(R, C, t0 + 0.004, g)
        if q in ST["h"]:
            add(L, HC, t0, 0.35); add(R, HC, t0, 0.45)
        if q in ST["o"]:
            add(R, HO, t0, 0.4); add(L, HO, t0, 0.25)
for b in range(nbeats if not ST else 0):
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
for s in range(int(DUR / (BARB * beat)) + 1 if ST else 0):
    for q, iv, ln in ST["bass"]:
        t0 = s * BARB * beat + q * beat / 4
        if in_breakdown(t0) or t0 >= DUR:
            continue
        f = hz(ROOT - 24 + chord_at(t0)[0] + iv); n = int(ln * beat / 4 * SR * 0.95); tt = np.arange(n) / SR
        note = (saw(f, n) + np.sin(2 * np.pi * f * tt) * 0.8) * np.minimum(1, tt / 0.004) * np.minimum(1, (n / SR - tt) / 0.02) * np.exp(-tt * 1.6)
        add(bass, note, t0)
for e in range(int(DUR / (beat / 2)) + 1 if not ST else 0):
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
bar = BARB * beat
for b in range(int(DUR / bar) + 1):
    t0 = b * bar; n = int(bar * SR); tt = np.arange(n) / SR
    env = np.minimum(1, tt / 0.08) * np.minimum(1, (bar - tt) / 0.05).clip(0)
    for iv in PROG[b % 4]:
        f = hz(ROOT + iv)
        for det, pan in ((-0.12, 0.8), (0.0, 0.5), (0.12, 0.2)):
            s = saw(f * 2 ** (det / 12), n, phase=rng.random() * 6) * env * 0.11
            add(padL, s, t0, pan); add(padR, s, t0, 1 - pan)
cut = np.full(N, 2600.0)
CUT = ST["cut"] if ST else 2800
padL = lp(padL, CUT) * (0.55 + 0.45 * side); padR = lp(padR, CUT) * (0.55 + 0.45 * side)

# ---------- arpeggio (16ths) ----------
arpL = np.zeros(N); arpR = np.zeros(N)
pattern = [0, 1, 2, 1, 2, 0, 1, 2]
for i in range(int(DUR / (beat / 4 * ST["arpstep"])) + 1 if ST else 0):
    t0 = i * beat / 4 * ST["arpstep"]
    if t0 < bar:
        continue
    f = hz(ROOT + 12 + chord_at(t0)[ST["arp"][i % len(ST["arp"])]] + (12 if i % 7 == 5 else 0))
    n = int((0.45 if ST["wave"] == "sine" else 0.2) * SR); tt = np.arange(n) / SR; x = np.sin(2 * np.pi * f * tt)
    x = {"sine": x + 0.35 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 9), "square": np.sign(x) * 0.6, "saw": saw(f, n)}[ST["wave"]]
    note = x * np.exp(-tt * (6 if ST["wave"] == "sine" else 15)) * 0.16
    add(arpL, note, t0, 0.9 - 0.4 * (i % 2)); add(arpR, note, t0, 0.5 + 0.4 * (i % 2))
for s16 in range(int(DUR / (beat / 4)) + 1 if not ST else 0):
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
print("music ok", round(DUR, 1), "s @", BPM, "bpm,", STYLE)
