import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.7, 'fall': 0.75, 'corona': 0.6, 'surface': 0.8, 'maze': 0.7, 'core': 1.0, 'twist': 0.9, 'end': 0.65}
mus = render(tl, D, 'space', LEVELS)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(5); sfx = np.zeros(n)
def add(x, sig): s = int(x * SR); e = min(n, s + len(sig)); sfx[s:e] += sig[:e - s]
def whoosh(dur=1.0, amp=0.1): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(8) / 8, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 2
def rumble(dur=2.5, amp=0.3): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(200) / 200, 'same'); return amp * nz * 8 * np.minimum(tt / 0.3, 1) * np.minimum((dur - tt) / 0.8, 1)
def tick(amp=0.1): tt = np.arange(int(0.05 * SR)) / SR; return amp * np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 120)
def hit(amp=0.35): tt = np.arange(int(0.6 * SR)) / SR; return amp * (np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 6) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 25))
def at(key, i, off=0.0): sc = [s for s in tl if s['key'] == key][0]; return sc['start'] + (sc['sents'][i]['start'] if i < len(sc['sents']) else sc['dur']) + off
add(0.1, hit(0.45)); add(0.1, whoosh(1.4, 0.12))                       # hook hit
for sc in tl[1:]: add(sc['start'] + 0.1, whoosh(0.8, 0.07))
for k in ('corona', 'surface', 'maze', 'core'): add(at(k, 0, 0.05), hit(0.33))  # new layer
for i in range(10): add(at('fall', 0, 0.1 + i * 0.14), tick())          # day counter
add(at('fall', 1, 0.2), rumble(2.2, 0.3)); add(at('surface', 1, 2.2), hit(0.4)); add(at('core', 1, 0.0), rumble(2.5, 0.3))
add(at('twist', 0, 1.2), hit(0.45)); add(at('end', 2, -0.1), whoosh(1.4, 0.12))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
