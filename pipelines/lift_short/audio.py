import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# Music: "life" seed 31 (last Shorts: wonder #30, mystery #29 and #28). Sound of the place: shaft wind + rail rattle, cable snap,
# head bonk, crash, bomber engine, coil springs, footsteps on stairs.
LEVELS = {'hook': 0.8, 'ceil': 0.75, 'speed': 0.8, 'hit': 0.9, 'flat': 0.5, 'real': 0.9, 'lived': 0.7, 'cta': 0.6}
mus = render(tl, D, 'life', LEVELS, seed=31)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(31); sfx = np.zeros(n)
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
add(0.0, crack(0.5)); add(0.0, hit(0.5)); add(0.02, chime(0.05, 3100))
for k in ('hook', 'ceil', 'speed', 'flat'): add(sc[k]['start'], wind(sc[k]['dur'], 0.07)); add(sc[k]['start'], rattle(sc[k]['dur'], 0.05))
for i in range(int((find('hook', 'And you') - find('hook', 'Impact')) / 0.22)): add(find('hook', 'Impact', i * 0.22), tick(0.07))
add(find('hook', 'And you', -0.1), zip_(0.6, 0.09)[::-1])
add(find('ceil', 'You fly', -0.05), whoosh(0.42, 0.14)); add(find('ceil', 'You fly', 0.37), hit(0.6)); add(find('ceil', 'You fly', 0.37), boing(0.08))
for x in tl[1:]:
    if x['key'] != 'hit': add(x['start'], whoosh(0.35, 0.08)); add(x['start'] + 0.02, chime(0.04, 1568))   # door ding
add(find('speed', 'After', 0.0), hum(3.2, 90, 420, 0.06)); add(find('speed', 'Your best', 0.0), hit(0.35)); add(find('speed', 'Your best', 0.65), boing(0.05, 0.4))
add(sc['hit']['start'] + 0.14, hit(0.8)); add(sc['hit']['start'] + 0.14, rumble(1.5, 0.35)); add(sc['hit']['start'] + 0.16, crack(0.3))
add(find('flat', 'Lie flat', 0.55), hit(0.2)); add(find('flat', 'Lie flat', 0.6), ding(0.04))
add(sc['real']['start'], engine(1.35, 0.09)); add(sc['real']['start'] + 1.35, hit(0.7)); add(sc['real']['start'] + 1.35, rumble(2.0, 0.35))
d = sc['real']['dur'] - (find('real', 'Betty') - sc['real']['start']); add(find('real', 'Betty', 0), wind(d, 0.09)); add(find('real', 'Betty', 0), rattle(d, 0.06)); add(find('real', 'Betty', 0), crack(0.25))
add(sc['lived']['start'], hit(0.4)); add(sc['lived']['start'] + 0.05, boing(0.09)); add(find('lived', 'The broken', 1.45), boing(0.09)); add(find('lived', 'She', 0.0), ding(0.04))
for i in range(6): add(sc['cta']['start'] + 0.1 + i * 0.262, step(0.12))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
