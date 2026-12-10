import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.8, 'rules': 0.45, 'fall': 0.7, 'corona': 0.6, 'surface': 0.65, 'convection': 0.75, 'radiation': 0.5, 'core': 0.9, 'versions': 0.55, 'end': 0.65}
mus = render(tl, D, 'mystery', LEVELS)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(3); sfx = np.zeros(n)
def add(x, sig): s = int(x * SR); e = min(n, s + len(sig)); sfx[s:e] += sig[:e - s]
def whoosh(dur=1.0, amp=0.1): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(8) / 8, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 2
def rumble(dur=2.5, amp=0.3): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(200) / 200, 'same'); return amp * nz * 8 * np.minimum(tt / 0.3, 1) * np.minimum((dur - tt) / 0.8, 1)
def tick(amp=0.12): tt = np.arange(int(0.05 * SR)) / SR; return amp * np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 120)
def hit(amp=0.35): tt = np.arange(int(0.6 * SR)) / SR; return amp * (np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 6) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 25))
def at(key, i, off=0.0): sc = [s for s in tl if s['key'] == key][0]; return sc['start'] + (sc['sents'][i]['start'] if i < len(sc['sents']) else sc['dur']) + off
for sc in tl[1:]: add(sc['start'] + 0.15, whoosh(0.9, 0.07))
for k in ('corona', 'surface', 'convection', 'radiation', 'core'): add(at(k, 0, 0.05), hit(0.35))  # new layer
add(at('fall', 13, 0.3), rumble(3, 0.35)); add(at('fall', 13, 0.6), hit(0.45)); add(at('hook', 5, 0.0), whoosh(1.6, 0.14))
add(at('convection', 10, 0.0), hit(0.4)); add(at('convection', 10, 0.1), rumble(2.5, 0.3)); add(at('core', 3, 3.0), hit(0.45)); add(at('core', 3, 3.0), rumble(2.5, 0.25))
for i in range(12): add(at('rules', 10, 0.1 + i * 0.17), tick(0.1))   # calendar counting
for k, i in (('hook', 12), ('fall', 12), ('corona', 11), ('core', 12)): add(at(k, i, 0.0), whoosh(1.4, 0.12))  # cliffhangers
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
