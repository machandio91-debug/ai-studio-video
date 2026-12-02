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
Different --seed values give different chord progressions and melodies.
"""
import argparse, os, subprocess, wave
import numpy as np

SR = 44100
PROGS = [[[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]],      # C Am F G
         [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],      # Am F C G
         [[62, 65, 69], [58, 62, 65], [53, 57, 60], [60, 64, 67]],      # Dm Bb F C
         [[55, 59, 62], [52, 55, 59], [48, 52, 55], [50, 54, 57]]]      # G Em C D
STYLE = {'upbeat': 112, 'lofi': 78, 'ambient': 70, 'tension': 96}


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


def T(d):
    return np.arange(int(d * SR)) / SR


def pluck(f, d, rng):
    n = int(SR / f); buf = rng.uniform(-1, 1, n); L = int(d * SR); out = np.empty(L)
    for i in range(L):
        out[i] = buf[i % n]; buf[i % n] = 0.5 * (buf[i % n] + buf[(i + 1) % n]) * 0.996
    return out


def make(seconds, style, seed=1):
    rng = np.random.default_rng(seed)
    bpm = STYLE[style]; beat = 60 / bpm; bar = 4 * beat
    prog = PROGS[seed % len(PROGS)]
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


def save(sig, out):
    wav = out if out.endswith('.wav') else out + '.tmp.wav'
    st = (np.stack([sig, sig], 1) * 32767).astype(np.int16)
    w = wave.open(wav, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
    if wav != out:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-b:a', '192k', out], check=True); os.remove(wav)
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('out'); ap.add_argument('--seconds', type=float, default=60)
    ap.add_argument('--style', default='upbeat', choices=list(STYLE)); ap.add_argument('--seed', type=int, default=1)
    a = ap.parse_args()
    print('saved', save(make(a.seconds, a.style, a.seed), a.out))
