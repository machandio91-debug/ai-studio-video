import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# Music: "drive" seed 134 (music re-made 2 Jan). Sound of the place: gloop, sand rush, rope creak, tide, bubbles.
LEVELS = {'hook': 0.9, 'float': 0.7, 'grip': 0.85, 'car': 0.9, 'tide': 0.95, 'out': 0.7, 'up': 0.6, 'cta': 0.55}
mus = render(tl, D, 'drive', LEVELS, seed=134)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(34); sfx = np.zeros(n)
def add(x, sig): s = int(x * SR); e = min(n, s + len(sig)); sfx[s:e] += sig[:e - s]
def find(key, word, off=0.0):
    sc = [x for x in tl if x['key'] == key][0]
    for x in sc['sents']:
        if word.lower() in x['text'].lower(): return sc['start'] + x['start'] + off
    return sc['start'] + off
def whoosh(dur=1.0, amp=0.1): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(8) / 8, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 2
def rumble(dur=2.0, amp=0.3): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(200) / 200, 'same'); return amp * nz * 8 * np.minimum(tt / 0.05, 1) * np.exp(-tt * 1.2)
def hit(amp=0.35): tt = np.arange(int(0.6 * SR)) / SR; return amp * (np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 6) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 25))
def chime(amp=0.07, f=1568): tt = np.arange(int(1.2 * SR)) / SR; return amp * (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 3.5)
def chalk(amp=0.06): tt = np.arange(int(0.07 * SR)) / SR; return amp * rng.standard_normal(len(tt)) * np.exp(-tt * 60)
def heart(amp=0.3): tt = np.arange(int(0.25 * SR)) / SR; return amp * np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 22)
def hum(dur, f0, f1, amp=0.04): tt = np.arange(int(dur * SR)) / SR; f = np.linspace(f0, f1, len(tt)); return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dur) ** 0.5
def wind(dur, amp): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(30) / 30, 'same'); return amp * nz * 4 * (0.6 + 0.4 * np.sin(tt * 1.3)) * np.sin(np.pi * tt / dur) ** 0.5
def step(amp=0.05): tt = np.arange(int(0.12 * SR)) / SR; return amp * np.convolve(rng.standard_normal(len(tt)), np.ones(12) / 12, 'same') * 3 * np.exp(-tt * 30)
def bub(amp=0.05): tt = np.arange(int(0.12 * SR)) / SR; f = 500 + 900 * tt / 0.12; return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 25)
def tick(amp=0.05): tt = np.arange(int(0.05 * SR)) / SR; return amp * np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 90)
def ring(dur=1.4, amp=0.03, f=4200): tt = np.arange(int(dur * SR)) / SR; return amp * np.sin(2 * np.pi * f * tt) * np.minimum(tt / 0.05, 1) * np.exp(-tt * 1.5)
def zip_(dur=0.5, amp=0.08): tt = np.arange(int(dur * SR)) / SR; f = np.linspace(2400, 300, len(tt)); return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dur)
def crack(amp=0.35): tt = np.arange(int(0.25 * SR)) / SR; return amp * rng.standard_normal(len(tt)) * np.exp(-tt * 40)
def scratch(dur=0.6, amp=0.03): tt = np.arange(int(dur * SR)) / SR; nz = rng.standard_normal(len(tt)); return amp * nz * (0.5 + 0.5 * np.sign(np.sin(tt * 40)))
def sizzle(dur, amp=0.03): tt = np.arange(int(dur * SR)) / SR; nz = rng.standard_normal(len(tt)); nz = nz - np.convolve(nz, np.ones(6) / 6, 'same'); return amp * nz * (0.6 + 0.4 * (rng.random(len(tt)) > 0.97)) * np.sin(np.pi * tt / dur) ** 0.3
def ding(amp=0.08): return chime(amp, 2093) + chime(amp * 0.6, 2637)
sc = {x['key']: x for x in tl}
def rattle(dur, amp=0.05): return sum([np.pad(step(amp * (0.6 + 0.4 * rng.random())), (int(q * SR), int(dur * SR) + 9000))[:int(dur * SR)] for q in np.arange(0, dur - 0.15, 0.13)])
def boing(amp=0.09, dur=0.7): tt = np.arange(int(dur * SR)) / SR; f = 210 + 90 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 3); return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 4)
def engine(dur, amp=0.09): tt = np.arange(int(dur * SR)) / SR; g = np.linspace(0.2, 1, len(tt)) ** 1.5; return amp * g * (np.sign(np.sin(2 * np.pi * 74 * tt)) * 0.4 + np.sin(2 * np.pi * 148 * tt) * 0.5 + 0.3 * np.sin(2 * np.pi * 77 * tt))
def coin(amp=0.12): tt = np.arange(int(0.9 * SR)) / SR; return amp * (np.sin(2 * np.pi * 3100 * tt) + 0.7 * np.sin(2 * np.pi * 5230 * tt) + 0.4 * np.sin(2 * np.pi * 7400 * tt)) * np.exp(-tt * 7)
def fallw(dur, amp=0.06, f0=1900, f1=700): tt = np.arange(int(dur * SR)) / SR; f = np.linspace(f0, f1, len(tt)) * (1 + 0.015 * np.sin(2 * np.pi * 7 * tt)); return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(tt / 0.1, 1)
def rain(dur, amp=0.05): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(4) / 4, 'same'); return amp * nz * (0.8 + 1.5 * (rng.random(len(tt)) > 0.995)) * np.minimum(tt / 0.1, 1)
S = lambda k: sc[k]['start']
def gloop(amp=0.12, dur=0.35, f0=260, f1=90): tt = np.arange(int(dur * SR)) / SR; f = np.linspace(f0, f1, len(tt)) * (1 + 0.1 * np.sin(2 * np.pi * 14 * tt)); return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dur) ** 0.6
def sandy(dur, amp=0.08): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(5) / 5, 'same'); return amp * nz * (0.6 + 0.4 * np.sin(tt * 19)) * np.sin(np.pi * tt / dur) ** 0.4
def creak(dur, amp=0.05): tt = np.arange(int(dur * SR)) / SR; f = 150 + 60 * np.sin(2 * np.pi * 1.3 * tt); return amp * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.sin(np.pi * tt / dur) * (0.5 + 0.5 * np.sin(2 * np.pi * 23 * tt))
def wave(dur, amp=0.2): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(14) / 14, 'same'); return amp * nz * 3 * (tt / dur) ** 1.5 * np.minimum((dur - tt) / 0.3, 1)
h1, h2 = sc['hook']['sents'][1]['start'], sc['hook']['sents'][2]['start']
add(0.0, gloop(0.3)); add(0.0, hit(0.35)); add(0.0, sandy(h1, 0.1))
for i in range(5): add(0.3 + i * 0.33, gloop(0.11, 0.25, 220 + 30 * i, 100))
add(h1, whoosh(0.5, 0.18)); add(h1 + 0.1, hit(0.5)); add(h1 + 0.6, sandy(0.7, 0.16)); add(h1 + 0.65, gloop(0.3, 0.6, 320, 55))
add(h2 - 0.1, hit(0.45))
add(S('float'), whoosh(0.5, 0.14)); add(S('float') + 0.45, gloop(0.16, 0.4, 200, 80)); add(S('float') + 0.95, boing(0.14))
b = S('float') + sc['float']['sents'][1]['start']; add(b, creak(0.9, 0.03)); add(b + 0.55, hit(0.5)); e = S('float') + sc['float']['sents'][2]['start']; add(e - 0.08, bub(0.08))
add(S('grip'), sandy(1.1, 0.1)); add(S('grip') + 1.1, sandy(0.8, 0.22)); add(S('grip') + 1.5, hit(0.7))
for i in range(5): add(S('grip') + 1.5 + i * 0.25, step(0.14))
add(S('car'), creak(3.0, 0.035)); add(S('car') + 0.42, hit(0.7)); add(S('car') + 0.45, rumble(1.2, 0.2)); add(S('car') + 1.9, coin(0.05))
add(S('tide'), wave(1.6, 0.16)); add(S('tide') + 0.2, heart(0.4)); add(S('tide') + 0.8, heart(0.4)); add(S('tide') + 1.4, wave(1.7, 0.42)); add(S('tide') + 1.5, hit(0.5))
c1, c2 = [S('out') + sc['out']['sents'][i]['start'] for i in (1, 2)]
add(S('out') + 0.1, creak(0.8, 0.03)); add(S('out') + 0.42, hit(0.6)); add(c1, whoosh(0.7, 0.15))
for i in range(5): add(c1 + 0.7 + i * 0.2, gloop(0.08, 0.18, 300, 200))
add(c2, wave(1.0, 0.2))
for i in range(8): add(c2 + 0.1 + i * 0.13, bub(0.08))
add(c2 + 1.2, gloop(0.25, 0.45, 110, 420)); add(c2 + 1.5, ding(0.07))
add(S('up'), ding(0.04)); add(S('up'), sandy(1.9, 0.05))
for i in range(3): add(S('up') + 0.3 + i * 0.5, bub(0.07))
for x in tl[2:]: add(x['start'], whoosh(0.3, 0.09))
add(S('cta') + 0.05, chime(0.05, 1568)); add(S('cta') + 1.3, tick(0.15)); add(S('cta') + 1.5, chime(0.05, 2093))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
