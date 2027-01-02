"""Original explainer-style background music, made 100% from code (no samples, no copyright claims, no credit needed).

Styles (pick by topic):
  space    - cinematic: warm detuned pads, glassy bell arpeggio, sub bass, soft kick + riser near the peak
  life     - curious: soft piano arpeggios + pizzicato plucks + light shaker (biology, animals, body, health)
  mystery  - dark: low drone, ticking pulse, minor bell motif, deep swells (black holes, unknowns, dangers)
  wonder   - uplifting: bright piano + pads + gentle claps, major key (discoveries, happy endings)

The music follows the video: `levels` gives an intensity 0..1 per scene key; more layers come in as it rises
(0-0.35 pads only, 0.35-0.65 + melody/arp, 0.65+ + bass and drums). Plate-like reverb + stereo width.

Use from a pipeline's audio.py:
    import sys; sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render
    mus = render(timeline_list, total_seconds, 'space', {'hook': 0.6, 'core': 1.0, 'end': 0.7})  # stereo float (n,2)
CLI demo:  python3 explainer_music.py demo_space.wav --style space --seconds 40
"""
import numpy as np, json, sys, wave
from scipy.signal import fftconvolve

SR = 44100
def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

STYLES = {
  # chords as MIDI notes (root position voicings), bar length in seconds, tempo feel
  'space':   dict(prog=[[50, 57, 62, 64, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 64], [45, 52, 57, 61, 64]], bar=4.0, arp=[0, 2, 4, 3, 1, 3, 4, 2], arp_div=8, seed=1),
  'life':    dict(prog=[[53, 60, 64, 67, 69], [48, 55, 60, 64, 67], [50, 57, 60, 65, 69], [46, 53, 58, 62, 65]], bar=3.2, arp=[0, 2, 3, 4, 3, 2, 1, 2], arp_div=8, seed=2),
  'mystery': dict(prog=[[45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [38, 45, 50, 53, 57], [40, 47, 52, 56, 59]], bar=4.4, arp=[4, 3, 2, 1, 2, 3], arp_div=6, seed=3),
  'wonder':  dict(prog=[[48, 55, 60, 64, 67], [45, 52, 57, 60, 64], [41, 48, 53, 57, 60], [43, 50, 55, 59, 62]], bar=3.4, arp=[0, 2, 4, 2, 3, 4, 3, 1], arp_div=8, seed=4),
  'drive':   dict(prog=[[40, 52, 55, 59, 62], [36, 48, 52, 55, 59], [43, 50, 55, 59, 62], [38, 50, 54, 57, 61]], bar=2.6, arp=[0, 3, 1, 4, 2, 3, 1, 2], arp_div=8, seed=5),
  'tide':    dict(prog=[[52, 59, 64, 66, 71], [49, 56, 61, 64, 68], [45, 52, 57, 61, 64], [42, 49, 54, 57, 61]], bar=3.8, arp=[0, 3, 2, 4, 1, 2], arp_div=6, seed=6),  # calm shore, E major
}

# ---------------- instruments (return mono arrays) ----------------
def env_adsr(n, a, d, s, r, sus_len):
    t = np.arange(n) / SR; e = np.ones(n) * s
    e = np.where(t < a, t / max(a, 1e-4), e)
    e = np.where((t >= a) & (t < a + d), 1 - (1 - s) * (t - a) / max(d, 1e-4), e)
    rel = t > sus_len; e[rel] = s * np.exp(-(t[rel] - sus_len) / max(r, 1e-4))
    return e

def pad(f, dur, bright=0.5):
    n = int((dur + 2.5) * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for det in (-0.12, 0.0, 0.11):  # three detuned voices
        ff = f * 2 ** (det / 12)
        for h in range(1, 9):  # soft saw: harmonics rolled off
            out += np.sin(2 * np.pi * ff * h * t + h * det * 7) / h ** (1.6 - bright * 0.5)
    lfo = 1 + 0.15 * np.sin(2 * np.pi * 0.25 * t)
    return 0.06 * out * lfo * env_adsr(n, 1.2, 0.8, 0.8, 1.2, dur)

def piano(f, dur=1.6, vel=1.0):
    n = int((dur + 1.5) * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for h, amp in enumerate([1, 0.55, 0.32, 0.2, 0.12, 0.07, 0.04], 1):
        fh = f * h * np.sqrt(1 + 0.0004 * h * h)  # slight inharmonicity
        out += amp * np.sin(2 * np.pi * fh * t) * np.exp(-t * (1.2 + h * 0.9))
    hammer = np.exp(-t * 300) * np.random.default_rng(int(f)).standard_normal(n) * 0.02
    return 0.22 * vel * (out + hammer) * np.minimum(t / 0.004, 1)

def pluck(f, vel=1.0):  # pizzicato
    n = int(0.6 * SR); t = np.arange(n) / SR; out = np.zeros(n)
    for h, amp in enumerate([1, 0.6, 0.35, 0.18, 0.1], 1): out += amp * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (9 + h * 6))
    return 0.2 * vel * out * np.minimum(t / 0.002, 1)

def bell(f, vel=1.0):
    n = int(2.2 * SR); t = np.arange(n) / SR
    out = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * d) for r, a, d in [(1, 1, 2.2), (2.76, 0.4, 4), (5.4, 0.2, 7), (8.9, 0.08, 10)])
    return 0.12 * vel * out * np.minimum(t / 0.003, 1)

def sub(f, dur):
    n = int((dur + 0.3) * SR); t = np.arange(n) / SR
    return 0.22 * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * env_adsr(n, 0.03, 0.3, 0.7, 0.2, dur)

def kick():
    n = int(0.45 * SR); t = np.arange(n) / SR
    return 0.55 * np.sin(2 * np.pi * (48 * t + 90 / 28 * (1 - np.exp(-t * 28)))) * np.exp(-t * 7)

def noise_hit(length=0.08, decay=60, amp=0.05, hp=True, seed=0):
    n = int(length * SR); r = np.random.default_rng(seed).standard_normal(n)
    if hp: r = np.diff(np.concatenate([[0], r]))
    return amp * r * np.exp(-np.arange(n) / SR * decay)

def clap(seed=0):
    out = np.zeros(int(0.25 * SR))
    for k, d in enumerate([0, 0.011, 0.022]): s = noise_hit(0.2, 25, 0.08, True, seed + k); i = int(d * SR); out[i:i + len(s)] += s[:len(out) - i]
    return out

def riser(dur=3.0):
    n = int(dur * SR); t = np.arange(n) / SR; r = np.random.default_rng(9).standard_normal(n)
    sm = np.convolve(r, np.ones(30) / 30, 'same'); return 0.05 * (r - sm) * (t / dur) ** 2

def drone(f, dur):
    n = int(dur * SR); t = np.arange(n) / SR
    out = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.5 * t + 1) + 0.3 * np.sin(2 * np.pi * f * 2.003 * t)
    return 0.07 * out * (1 + 0.3 * np.sin(2 * np.pi * 0.07 * t))

# ---------------- mixing helpers ----------------
def reverb(x, seconds=2.6, mix=0.32, seed=5):
    n = int(seconds * SR); t = np.arange(n) / SR; outs = []
    for ch in range(2):
        ir = np.random.default_rng(seed + ch).standard_normal(n) * np.exp(-t * 6.9 / seconds)
        ir = np.convolve(ir, np.ones(6) / 6, 'same'); ir[0] = 0; ir /= np.sqrt(np.sum(ir ** 2))
        outs.append(fftconvolve(x, ir)[:len(x)])
    wet = np.stack(outs, 1); dry = np.stack([x, x], 1)
    return dry * (1 - mix) + wet * mix * 1.4

def place(buf, start, sig, pan=0.0):
    i = int(start * SR)
    if i >= len(buf): return
    e = min(len(buf), i + len(sig)); l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:e, 0] += sig[:e - i] * l * 1.414; buf[i:e, 1] += sig[:e - i] * r * 1.414

# ---------------- main render ----------------
def level_curve(tl, total, levels, default=0.6):
    """per-second intensity from scene keys, smoothed"""
    sec = np.full(int(total) + 2, default, dtype=float)
    for sc in (tl or []):
        a, b = int(sc['start']), int(sc['start'] + sc['dur']) + 1; sec[a:b] = levels.get(sc['key'], default)
    k = np.ones(5) / 5; sec = np.convolve(np.pad(sec, 2, mode='edge'), k, 'valid'); return sec

def render(tl, total, style='space', levels=None, seed=None):
    st = STYLES[style]; rng = np.random.default_rng(seed if seed is not None else st['seed'])
    L = level_curve(tl, total, levels or {}); lv = lambda x: float(L[min(len(L) - 1, max(0, int(x)))])
    n = int((total + 3) * SR); bed = np.zeros((n, 2)); rhythm = np.zeros((n, 2))
    # The seed really changes the tune: key, speed, chord order and melody order (until 2 Jan 2027 it changed nothing).
    key = int(rng.integers(-4, 5)); turn = int(rng.integers(0, len(st['prog'])))
    prog = [[m + key for m in ch] for ch in st['prog'][turn:] + st['prog'][:turn]]
    st = dict(st, prog=prog, bar=st['bar'] * float(rng.uniform(0.88, 1.12)), arp=[int(x) for x in rng.permutation(st['arp'])])
    bar, prog = st['bar'], st['prog']; nb = int(np.ceil(total / bar)) + 1
    for b in range(nb):
        t0 = b * bar; ch = prog[b % len(prog)]; I = lv(t0)
        if t0 > total: break
        # 1) pads (always)
        if style == 'mystery': place(bed, t0, drone(hz(ch[0] - 12), bar + 0.5) * (0.7 + 0.5 * I))
        for k, m in enumerate(ch[1:]): place(bed, t0, pad(hz(m), bar, bright=0.3 + 0.4 * I) * (0.55 + 0.35 * I), pan=(-0.5 + k * 0.33))
        # 2) melody / arpeggio layer
        if I >= 0.35:
            div = st['arp_div']; step = bar / div
            for j in range(div):
                m = ch[1:][st['arp'][j % len(st['arp'])] % 4] + 12; tt = t0 + j * step; v = (0.6 + 0.4 * I) * (1.0 if j % 2 == 0 else 0.75)
                if style == 'space': place(bed, tt, bell(hz(m + 12), v * 0.8), pan=np.sin(j) * 0.6)
                elif style == 'life':
                    place(bed, tt, piano(hz(m), step * 1.5, v), pan=-0.2)
                    if j % 2 == 1: place(bed, tt, pluck(hz(ch[1:][(j + 1) % 4] + 24), 0.7 * v), pan=0.5)
                elif style == 'mystery':
                    if j in (0, 3): place(bed, tt, bell(hz(m), v * 0.7), pan=0.4 if j else -0.4)
                else: place(bed, tt, piano(hz(m + (12 if j % 4 == 3 else 0)), step * 2, v), pan=np.sin(j * 1.3) * 0.4)
        # 3) bass + drums for the high-energy parts
        if I >= 0.65:
            place(rhythm, t0, sub(hz(ch[0] - 12), bar * 0.95) * (0.6 + 0.6 * (I - 0.65)))
            beats = 4
            for q in range(beats):
                tq = t0 + q * bar / beats
                if style in ('space', 'wonder') and q % 2 == 0: place(rhythm, tq, kick() * 0.55)
                if style == 'mystery' and q == 0: place(rhythm, tq, kick() * 0.6)
                if style == 'wonder' and q % 2 == 1: place(rhythm, tq, clap(b * 4 + q) * 0.8)
                for e in range(2):  # 8th-note shaker / tick
                    place(rhythm, tq + e * bar / beats / 2, noise_hit(0.06, 70, 0.035 if style != 'mystery' else 0.05, True, b * 8 + q * 2 + e), pan=0.4)
            nxt = lv(t0 + bar)
            if nxt >= 0.9 and I < 0.9: place(bed, t0, riser(bar))  # build into the peak
    mix = reverb(bed[:, 0] * 0.5 + bed[:, 1] * 0.5, 2.8, 0.35) * 0.5 + bed * 0.5 + reverb(rhythm.mean(1), 1.2, 0.12)
    t = np.arange(n) / SR; fade = np.minimum(np.minimum(t / 2.5, 1), np.minimum(np.maximum(total + 1.5 - t, 0) / 3.5, 1))
    mix = mix * fade[:, None]; mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.6
    return mix[:int((total + 1) * SR)]

def write_wav(path, st):
    st = np.clip(st, -1, 1); w = wave.open(path, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((st * 32767).astype(np.int16).tobytes()); w.close()

if __name__ == '__main__':
    import argparse
    ap = argparse.ArgumentParser(); ap.add_argument('out'); ap.add_argument('--style', default='space', choices=list(STYLES)); ap.add_argument('--seconds', type=float, default=40)
    ap.add_argument('--timeline'); ap.add_argument('--levels', default='', help='key:level,key:level')
    a = ap.parse_args()
    if a.timeline:
        tl = json.load(open(a.timeline)); total = tl[-1]['start'] + tl[-1]['dur'] + 1
    else:  # demo: calm intro -> build -> peak -> outro
        total = a.seconds; q = total / 4; tl = [{'key': k, 'start': i * q, 'dur': q} for i, k in enumerate(['a', 'b', 'c', 'd'])]
        a.levels = a.levels or 'a:0.3,b:0.55,c:1.0,d:0.6'
    lv = {k: float(v) for k, v in (p.split(':') for p in a.levels.split(',') if p)}
    write_wav(a.out, render(tl, total, a.style, lv)); print('wrote', a.out, round(total, 1), 's')
