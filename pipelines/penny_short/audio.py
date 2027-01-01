import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# Music: "mystery" seed 33 (last Shorts: space #32, life #31, wonder #30). Sound of the place: falling whistle, wind, coin ring, pen dart, rain.
LEVELS = {'hook': 0.85, 'fast': 0.9, 'air': 0.75, 'hit': 0.6, 'pen': 0.9, 'rain': 0.85, 'safe': 0.6, 'cta': 0.55}
mus = render(tl, D, 'mystery', LEVELS, seed=33)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(33); sfx = np.zeros(n)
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
add(0.0, coin(0.03)); add(0.0, wind(sc['hook']['dur'], 0.1)); add(0.3, fallw(1.9, 0.03))
for i in range(5): add(0.35 + i * 0.37, tick(0.05))
add(find('hook', 'falling', -0.05), whoosh(0.6, 0.16)); add(find('hook', 'watch', -0.05), hum(1.7, 110, 420, 0.07))
add(S('fast'), hum(2.0, 420, 900, 0.07)); add(S('fast') + 2.06, hit(0.8)); add(S('fast') + 2.06, coin(0.12)); add(S('fast') + 2.1, rumble(0.9, 0.25))
add(S('air'), wind(sc['air']['dur'], 0.15)); add(find('air', 'pushes', 0), whoosh(0.7, 0.16))
for i in range(5): add(find('air', 'five', 0.1 + i * 0.2), tick(0.1))
add(find('air', 'five', 1.3), ding(0.04))
add(S('hit'), fallw(0.6, 0.04, 1400, 800)); add(S('hit') + 0.62, coin(0.16)); add(S('hit') + 0.62, boing(0.08)); add(S('hit') + 1.3, coin(0.06))
add(S('pen'), wind(sc['pen']['dur'], 0.13)); add(find('pen', 'dart', -0.05), fallw(1.05, 0.05, 900, 2600)); add(find('pen', 'dart', 1.0), hit(0.8)); add(find('pen', 'dart', 1.0), rumble(0.8, 0.25))
b = find('rain', 'Without', -0.05) - S('rain'); add(S('rain'), rain(b, 0.06)); add(S('rain') + b, rain(sc['rain']['dur'] - b, 0.1)); add(S('rain') + b, hit(0.5))
for i in range(7): add(S('rain') + b + 0.35 + i * 0.23, step(0.14))
add(S('safe'), rain(sc['safe']['dur'], 0.045)); add(S('safe') + 0.1, ding(0.04)); add(S('safe') + 0.9, bub(0.05)); add(S('safe') + 1.4, bub(0.05))
for x in tl[2:]: add(x['start'], whoosh(0.3, 0.09))
add(S('cta'), fallw(1.6, 0.03)); add(find('cta', 'Subscribe', 0.25), chime(0.05, 1568)); add(find('cta', 'Subscribe', 1.5), coin(0.1))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
