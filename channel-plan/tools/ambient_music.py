"""Original calm ambient background track (no samples, no copyright) for narrated science Shorts.
Usage: python3 -I ambient_music.py <out.wav> <duration_s> [mood: space|mystery|warm] [seed]"""
import sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

OUT, DUR = sys.argv[1], float(sys.argv[2])
MOOD = sys.argv[3] if len(sys.argv) > 3 else "space"
SEED = int(sys.argv[4]) if len(sys.argv) > 4 else 1
SR = 44100
N = int(DUR * SR)
rng = np.random.default_rng(SEED)
MOODS = {  # root midi, progression (semitones), chord length s
    "space":   (45, [[0, 7, 12, 15], [-4, 3, 8, 12], [3, 10, 15, 19], [-2, 5, 10, 14]], 4.0),
    "mystery": (43, [[0, 7, 10, 15], [1, 8, 13, 16], [-2, 5, 10, 13], [0, 7, 12, 15]], 4.5),
    "warm":    (48, [[0, 7, 12, 16], [5, 12, 17, 21], [-3, 4, 9, 12], [7, 14, 19, 23]], 4.0),
}
ROOT, PROG, CL = MOODS.get(MOOD, MOODS["space"])
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
lp = lambda x, f: sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)
for i in range(int(DUR / CL) + 2):
    st = i * CL - 0.8
    a, b = max(0, int(st * SR)), min(N, int((st + CL + 1.6) * SR))
    if a >= b:
        continue
    tt = np.arange(b - a) / SR
    env = np.minimum(1, tt / 1.2) * np.minimum(1, (tt[-1] - tt) / 1.2)
    for j, s in enumerate(PROG[i % len(PROG)]):
        f = hz(ROOT + s)
        for det, pan in ((-0.12, 0.3), (0.12, 0.7)):
            ph = rng.uniform(0, 6.28)
            w = sum(np.sin(2 * np.pi * f * (1 + det / 100) * k * tt + ph) / k ** 1.6 for k in (1, 2, 3))
            L[a:b] += w * env * (1 - pan) * 0.12; R[a:b] += w * env * pan * 0.12
# soft sub drone
drone = np.sin(2 * np.pi * hz(ROOT - 12) * t) * 0.10
L += drone; R += drone
# shimmer twinkles
for _ in range(int(DUR * 1.2)):
    s0 = rng.uniform(0, DUR - 1.5); f = hz(ROOT + 24 + rng.choice([0, 3, 7, 10, 12, 15]))
    n = int(1.5 * SR); a = int(s0 * SR); tt = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3) * 0.05; p = rng.uniform(0.2, 0.8)
    L[a:a + n] += w * (1 - p); R[a:a + n] += w * p
L, R = lp(L, 2800), lp(R, 2800)
fade = np.minimum(1, np.minimum(t / 1.0, (DUR - t) / 1.5))
st = np.stack([L * fade, R * fade], 1)
st /= np.max(np.abs(st)) + 1e-9
sf.write(OUT, st * 0.8, SR)
print("ok", OUT, DUR, MOOD)
