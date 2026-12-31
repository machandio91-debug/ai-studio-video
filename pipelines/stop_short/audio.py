import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# Music: "space" seed 32 (last Shorts: life #31, wonder #30, mystery #29). Sound of the place: jet wind, brick crash, sonic boom, sea roar, polar hush.
LEVELS = {'hook': 0.85, 'wall': 0.9, 'air': 0.85, 'sea': 0.9, 'back': 0.75, 'pole': 0.4, 'real': 0.7, 'cta': 0.55}
mus = render(tl, D, 'space', LEVELS, seed=32)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(32); sfx = np.zeros(n)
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
add(0.0, hit(0.7)); add(0.0, rumble(0.9, 0.3)); add(0.02, crack(0.3))
add(0.0, wind(sc['hook']['dur'], 0.09)); add(find('hook', "You're", 0), whoosh(0.6, 0.16)); add(find('hook', "You're", 0), hum(2.4, 90, 700, 0.06)); add(find('hook', 'Your house', 0), hit(0.35)); add(find('hook', 'Your house', 0.5), ding(0.05))
add(sc['wall']['start'] + 0.2, hit(0.9)); add(sc['wall']['start'] + 0.2, crack(0.5)); add(sc['wall']['start'] + 0.2, rumble(1.1, 0.35))
for i in range(6): add(sc['wall']['start'] + 0.45 + i * 0.13, step(0.12))
add(sc['air']['start'], wind(sc['air']['dur'], 0.13)); add(find('air', 'Now', 0.75), hit(0.75)); add(find('air', 'Now', 0.75), rumble(0.9, 0.3))
add(sc['sea']['start'], wind(sc['sea']['dur'], 0.11)); add(sc['sea']['start'], rumble(sc['sea']['dur'], 0.28))
for i in range(7): add(find('sea', 'In one', 0.8 + i * 0.2), step(0.1))
for x in tl[2:]: add(x['start'], whoosh(0.32, 0.09))
add(find('back', 'Then', 0.3), hum(1.2, 80, 520, 0.07)); add(find('back', "You're", 0.15), whoosh(0.8, 0.12)); add(find('back', "You're", 1.0), hit(0.35)); add(find('back', "You're", 1.02), boing(0.06))
add(sc['pole']['start'], wind(sc['pole']['dur'], 0.03)); add(find('pole', 'There', 0), ding(0.05))
for i in range(5): add(sc['real']['start'] + 0.2 + i * 0.32, tick(0.08))
for i in range(4): add(find('real', 'Long', 0.2 + i * 0.5), tick(0.08))
add(find('real', 'Long', 1.5), ding(0.05)); add(find('cta', 'Subscribe', 0.0), chime(0.05, 1568)); add(find('cta', 'Subscribe', 0.25), step(0.14))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
