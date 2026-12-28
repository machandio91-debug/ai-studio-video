import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.7, 'mass': 0.62, 'comets': 0.68, 'lens': 0.74, 'neptune': 0.8, 'jupiter': 0.86, 'earth': 0.92, 'twist': 1.0, 'end': 0.65}
mus = render(tl, D, 'space', LEVELS, seed=23)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(9); sfx = np.zeros(n)
def add(x, sig): s = int(x * SR); e = min(n, s + len(sig)); sfx[s:e] += sig[:e - s]
def whoosh(dur=1.0, amp=0.1): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(8) / 8, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 2
def rumble(dur=2.5, amp=0.3): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(200) / 200, 'same'); return amp * nz * 8 * np.minimum(tt / 0.3, 1) * np.minimum((dur - tt) / 0.8, 1)
def hit(amp=0.35): tt = np.arange(int(0.6 * SR)) / SR; return amp * (np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 6) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 25))
def chime(amp=0.07, f=1568): tt = np.arange(int(1.2 * SR)) / SR; return amp * (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 3.5)  # glass chime
def at(key, i, off=0.0): sc = [s for s in tl if s['key'] == key][0]; return sc['start'] + (sc['sents'][i]['start'] if i < len(sc['sents']) else sc['dur']) + off
add(0.05, hit(0.5)); add(0.05, rumble(2.0, 0.25))                          # hook hit
for sc in tl[1:]: add(sc['start'] + 0.05, whoosh(0.7, 0.08)); add(sc['start'] + 0.1, chime())
for k in ('comets', 'lens', 'neptune', 'jupiter', 'earth'): add(at(k, 0, 0.05), hit(0.3))
add(at('mass', 0, 2.6), rumble(1.4, 0.25)); add(at('neptune', 1, 0.0), whoosh(1.2, 0.12)); add(at('jupiter', 1, 0.1), whoosh(1.4, 0.14))
add(at('earth', 1, 0.6), rumble(2.0, 0.3)); add(at('twist', 0, 0.05), hit(0.55)); add(at('end', 1, -0.1), whoosh(1.4, 0.12))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
