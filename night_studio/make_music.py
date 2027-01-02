#!/usr/bin/env python3
"""
Original background music, generated from code (no samples, no copyright claims).

  python make_music.py out.mp3 --seconds 62 --style upbeat
  python make_music.py out.mp3 --seconds 480 --style lofi --seed 7

Styles:
  upbeat   bright pop for DIY / lifestyle reels: plucked chords, claps, snaps, punchy bass (112 BPM)
  lofi     relaxed lo-fi piano with soft drums and vinyl crackle (78 BPM)
  ambient  calm pads and gentle arpeggio for science / documentary (70 BPM)
  tension  dark pulsing synth for suspense or reveal moments (96 BPM)
  desert   cinematic documentary: strings, piano, flute hook, frame drum, song form (84 BPM)
  piano    calm, emotional: soft piano + warm strings only, no drums (72 BPM)
Different --seed values give different chords, keys, speeds and melodies. Without --seed the folder and file name pick
one, so every video gets its own tune (YouTube's spam policy names "the same background music" across many videos).
"""
import argparse, os, subprocess, wave, zlib
import numpy as np

SR = 44100
PROGS = [[[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],      # C Am F G
         [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],      # Am F C G
         [[62, 65, 69], [58, 62, 65], [53, 57, 60], [60, 64, 67]],      # Dm Bb F C
         [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]]]      # G Em C D
STYLE = {'upbeat': 112, 'lofi': 78, 'ambient': 70, 'tension': 96, 'desert': 84, 'piano': 72}


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


def T(d):
    return np.arange(int(d * SR)) / SR


def own_seed(out):
    """The same video always gets the same tune, another video another one."""
    return zlib.crc32('/'.join(os.path.abspath(out).split(os.sep)[-2:]).encode()) % 10000


def pluck(f, d, rng):
    n = int(SR / f); buf = rng.uniform(-1, 1, n); L = int(d * SR); out = np.empty(L)
    for i in range(L):
        out[i] = buf[i % n]; buf[i % n] = 0.5 * (buf[i % n] + buf[(i + 1) % n]) * 0.996
    return out


def make(seconds, style, seed=1):
    rng = np.random.default_rng(seed)
    bpm = STYLE[style] * (1, 0.94, 1.07, 0.9, 1.04)[seed // 28 % 5]; beat = 60 / bpm; bar = 4 * beat
    key = (0, 2, -2, 4, -3, 3, -4)[seed // 4 % 7]
    prog = [[m + key for m in chord] for chord in PROGS[seed % len(PROGS)]]
    n = int(seconds * SR); mix = np.zeros(n + SR * 3)

    def add(x, sig, g=1.0):
        s = int(x * SR); e = min(len(mix), s + len(sig))
        if s < len(mix):
            mix[s:e] += g * sig[:e - s]

    cache = {}

    def pl(m, d):
        if (m, d) not in cache:
            cache[(m, d)] = pluck(note(m), d, rng)
        return cache[(m, d)]

    kick = lambda: np.sin(2 * np.pi * (48 + 90 * np.exp(-T(0.3) * 28)) * T(0.3)) * np.exp(-T(0.3) * 11)
    clap = lambda: np.convolve(rng.standard_normal(int(0.12 * SR)), np.ones(3) / 3, 'same') * np.exp(-T(0.12) * 30)
    hat = lambda: np.diff(rng.standard_normal(int(0.05 * SR) + 1)) * np.exp(-T(0.05) * 90)
    melody = [rng.integers(0, 3) for _ in range(16)]
    k = 0
    while k * bar < seconds:
        ch = prog[k % 4]; t0 = k * bar; section = (k // 8) % 2          # every 8 bars: a fuller section
        if style == 'upbeat':
            for j in range(8):                                          # plucked 8th-note chords
                add(t0 + j * beat / 2, pl(ch[(j + k) % 3] + 12, 0.45), 0.16)
            for j in range(4):
                add(t0 + j * beat, kick(), 0.55)
                if j % 2: add(t0 + j * beat, clap(), 0.18)
                add(t0 + j * beat + beat / 2, hat(), 0.06)
            add(t0, pl(ch[0] - 12, 1.2), 0.35); add(t0 + 2 * beat, pl(ch[0] - 12, 0.8), 0.28)
            if section:                                                  # hook melody in the fuller part
                for j in range(4):
                    add(t0 + j * beat + beat / 4, pl(ch[melody[(k * 4 + j) % 16]] + 24, 0.35), 0.10)
        elif style == 'lofi':
            for i, m in enumerate(ch + [ch[0] + 12]):
                tt = T(bar * 0.95); add(t0 + i * 0.02, np.exp(-tt * 1.8) * (np.sin(2 * np.pi * note(m) * tt) + 0.3 * np.sin(4 * np.pi * note(m) * tt)), 0.06)
            add(t0, kick(), 0.4); add(t0 + 2 * beat + beat / 2, kick(), 0.3)
            add(t0 + beat, clap(), 0.10); add(t0 + 3 * beat, clap(), 0.10)
            for j in range(8): add(t0 + j * beat / 2 + (0.03 if j % 2 else 0), hat(), 0.03)
        elif style == 'ambient':
            tt = T(bar + 2); env = np.minimum(tt / 1.5, 1) * np.exp(-np.maximum(tt - bar, 0) * 1.5)
            for m in ch: add(t0, env * (np.sin(2 * np.pi * note(m - 12) * tt) + 0.4 * np.sin(2 * np.pi * note(m) * 1.003 * tt)), 0.05)
            for j in range(8): add(t0 + j * beat / 2, pl(ch[(j * 2 + k) % 3] + 24, 0.9), 0.05)
        else:  # tension
            tt = T(bar); add(t0, np.sin(2 * np.pi * note(ch[0] - 24) * tt) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 4 / beat * tt))), 0.12)
            for j in range(16): add(t0 + j * beat / 4, pl(ch[j % 3] + 12, 0.2), 0.07 + 0.04 * section)
            add(t0, kick(), 0.45); add(t0 + 2 * beat, kick(), 0.45)
        k += 1
    mix = mix[:n]
    t = np.arange(n) / SR
    mix *= np.minimum(np.minimum(t / 1.0, 1), np.minimum((seconds - t) / 2.5, 1))
    return mix / (np.max(np.abs(mix)) + 1e-9) * 0.85


# ---------------------------------------------------------------- desert / cinematic
# A warmer, "documentary" style: string pad, piano arpeggio, flute hook in D harmonic minor,
# frame drum + shaker groove, sub bass, stereo echoes. Song form so 8-10 min never feels like a loop.
D_PROGS = [[[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]],    # Dm Bb F C
           [[50, 53, 57], [48, 52, 55], [46, 50, 53], [45, 49, 52]],    # Dm C Bb A
           [[45, 48, 52], [41, 45, 48], [48, 52, 55], [43, 47, 50]]]    # Am F C G
# flute phrases: (beat offset, scale step relative to chord root in semitones, length in beats)
HOOKS = [[(0, 12, 1.5), (1.5, 14, 0.5), (2, 15, 1), (3, 19, 1), (4, 17, 2), (6, 15, 1), (7, 14, 1)],
         [(0, 19, 1), (1, 17, 0.5), (1.5, 15, 0.5), (2, 14, 2), (4, 12, 1.5), (5.5, 13, 0.5), (6, 12, 2)],
         [(0, 7, 1), (1, 12, 1), (2, 14, 1), (3, 15, 1.5), (4.5, 14, 0.5), (5, 12, 3)]]


def _env(n, a, r):
    t = np.arange(n) / SR
    return np.minimum(t / max(a, 1e-3), 1) * np.exp(-t * r)


def _string(f, d):
    t = T(d); s = np.zeros_like(t)
    for det in (0.997, 1.0, 1.004):                       # 3 detuned voices, soft saw (6 harmonics)
        for h in range(1, 7):
            s += np.sin(2 * np.pi * f * det * h * t + h) / h ** 1.6
    env = np.minimum(t / 1.2, 1) * np.minimum((d - t) / 1.0, 1).clip(0)
    return s * env / 6


def _piano(f, d):
    t = T(d); s = np.zeros_like(t)
    for h, g in ((1, 1), (2, .45), (3, .2), (4, .12), (5, .05)):
        s += g * np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * (2.2 + h * 1.3))
    return s * np.minimum(t / 0.004, 1)


def _flute(f, d, rng):
    t = T(d); vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(t / 0.4, 1)
    ph = 2 * np.pi * f * np.cumsum(vib) / SR
    s = np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
    breath = np.convolve(rng.standard_normal(len(t)), np.ones(12) / 12, 'same') * 0.05
    env = np.minimum(t / 0.08, 1) * np.minimum((d - t) / 0.15, 1).clip(0)
    return (s + breath) * env


def make_desert(seconds, seed=1, drums=True, flute=True, bpm=84):
    rng = np.random.default_rng(seed)
    beat = 60 / bpm; bar = 4 * beat
    prog = D_PROGS[seed % len(D_PROGS)]
    n = int(seconds * SR); L = n + SR * 4
    dry = np.zeros((2, L)); wet = np.zeros((2, L))

    def add(x, sig, g, pan=0.0, rev=0.3):
        s = int(x * SR); e = min(L, s + len(sig))
        if s >= L:
            return
        lg, rg = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
        seg = g * sig[:e - s]
        dry[0, s:e] += lg * seg; dry[1, s:e] += rg * seg
        wet[0, s:e] += lg * seg * rev; wet[1, s:e] += rg * seg * rev

    cache = {}

    def c(kind, m, d):
        key = (kind, m, round(d, 3))
        if key not in cache:
            cache[key] = {'str': _string, 'pno': _piano}[kind](note(m), d)
        return cache[key]

    def drum(low):
        t = T(0.5 if low else 0.18)
        f0 = 70 if low else 210
        tone = np.sin(2 * np.pi * (f0 + f0 * 0.8 * np.exp(-t * 30)) * t) * np.exp(-t * (7 if low else 26))
        slap = np.convolve(rng.standard_normal(len(t)), np.ones(4) / 4, 'same') * np.exp(-t * 60)
        return tone + slap * (0.15 if low else 0.5)

    shaker = lambda: np.diff(rng.standard_normal(int(0.06 * SR) + 1)) * _env(int(0.06 * SR), 0.01, 60)
    # song form in 8-bar blocks: intro, verse, chorus, verse, break, chorus ... (cycles for long videos)
    form = ['intro', 'verse', 'chorus', 'verse', 'break', 'chorus', 'verse', 'chorus']
    bars = int(np.ceil(seconds / bar)); last_block = (bars - 1) // 8
    for k in range(bars):
        t0 = k * bar; ch = prog[k % 4]; blk = k // 8
        part = 'intro' if blk == 0 else ('outro' if blk == last_block and blk > 1 else form[1 + (blk - 1) % 7])
        # strings: always (the bed), wider in chorus
        for i, m in enumerate(ch):
            add(t0, c('str', m, bar + 0.6), 0.05 if part != 'chorus' else 0.065, pan=(i - 1) * 0.5, rev=0.5)
        if part in ('verse', 'chorus', 'outro', 'break'):
            add(t0, c('str', ch[0] - 12, bar + 0.6), 0.05, rev=0.2)
        # piano arpeggio (up-down 8ths), sparse in intro/break
        pat = [0, 1, 2, 3, 2, 1, 0, 2] if part != 'break' else [0, -1, 2, -1, 1, -1, 3, -1]
        if part != 'intro' or k % 8 >= 4:
            for j, p in enumerate(pat):
                if p < 0:
                    continue
                m = (ch + [ch[0] + 12])[p] + 12
                add(t0 + j * beat / 2, c('pno', m, 1.6), 0.09 if part != 'chorus' else 0.075, pan=0.3 - 0.15 * (j % 3), rev=0.45)
        # sub bass
        if part in ('verse', 'chorus', 'outro'):
            tt = T(bar * 0.98); add(t0, np.sin(2 * np.pi * note(ch[0] - 12) * tt) * _env(len(tt), 0.02, 0.6), 0.12, rev=0)
        # frame drum groove (dum . tek dum . tek tek .) + shaker
        if drums and part in ('verse', 'chorus'):
            for b, low in ((0, 1), (1, 0), (1.5, 1), (2.5, 0), (3, 0)):
                add(t0 + b * beat, drum(low), 0.22 if low else 0.10, pan=0 if low else 0.2, rev=0.15)
            for j in range(8):
                add(t0 + j * beat / 2 + (0.02 if j % 2 else 0), shaker(), 0.035 + 0.02 * (j % 2), pan=-0.4, rev=0.1)
        # flute hook in the chorus (and a soft echo of it in the outro)
        if flute and part in ('chorus', 'outro') and k % 2 == 0:
            hook = HOOKS[(k // 2 + seed) % len(HOOKS)]
            for b, st, dl in hook:
                b2 = b * beat
                if b2 < 2 * bar:
                    add(t0 + b2, _flute(note(ch[0] + st), dl * beat + 0.1, rng), 0.10 if part == 'chorus' else 0.06,
                        pan=-0.1, rev=0.6)
    # stereo echo/room on the wet bus (different taps left/right = width)
    out = dry.copy()
    for ch_i, taps in enumerate(((0.043, 0.089, 0.151, 0.233, 0.347, 0.52), (0.057, 0.103, 0.167, 0.271, 0.389, 0.61))):
        for i, dly in enumerate(taps):
            dd = int(dly * SR); out[ch_i, dd:] += wet[ch_i, :-dd] * 0.55 * 0.72 ** i
    out = out[:, :n]
    t = np.arange(n) / SR
    out *= np.minimum(np.minimum(t / 2.0, 1), np.minimum((seconds - t) / 4.0, 1))
    return out.T / (np.max(np.abs(out)) + 1e-9) * 0.89


def save(sig, out):
    wav = out if out.endswith('.wav') else out + '.tmp.wav'
    st = ((sig if sig.ndim == 2 else np.stack([sig, sig], 1)) * 32767).astype(np.int16)
    w = wave.open(wav, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
    if wav != out:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-b:a', '192k', out], check=True); os.remove(wav)
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('out'); ap.add_argument('--seconds', type=float, default=60)
    ap.add_argument('--style', default='upbeat', choices=list(STYLE)); ap.add_argument('--seed', type=int)
    a = ap.parse_args()
    a.seed = own_seed(a.out) if a.seed is None else a.seed
    if a.style == 'desert':
        sig = make_desert(a.seconds, a.seed)
    elif a.style == 'piano':
        sig = make_desert(a.seconds, a.seed, drums=False, flute=False, bpm=72)
    else:
        sig = make(a.seconds, a.style, a.seed)
    print('saved', save(sig, a.out), '| music for info.json:', f'{a.style} seed {a.seed}')
