import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.8, 'rules': 0.45, 'comets': 0.55, 'lens': 0.6, 'neptune': 0.7, 'giants': 0.78, 'earth': 0.85, 'sun': 0.9, 'you': 0.75, 'versions': 0.95, 'real': 0.5, 'end': 0.65}
mus = render(tl, D, 'mystery', LEVELS, seed=21)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(3); sfx = np.zeros(n)
def add(x, sig): s = int(x * SR); e = min(n, s + len(sig)); sfx[s:e] += sig[:e - s]
def whoosh(dur=1.0, amp=0.1): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(8) / 8, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 2
def rumble(dur=2.5, amp=0.3): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(200) / 200, 'same'); return amp * nz * 8 * np.minimum(tt / 0.3, 1) * np.minimum((dur - tt) / 0.8, 1)
def tick(amp=0.12): tt = np.arange(int(0.05 * SR)) / SR; return amp * np.sin(2 * np.pi * 2400 * tt) * np.exp(-tt * 120)
def hit(amp=0.35): tt = np.arange(int(0.6 * SR)) / SR; return amp * (np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 6) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 25))
def at(key, i, off=0.0): sc = [s for s in tl if s['key'] == key][0]; return sc['start'] + (sc['sents'][i]['start'] if i < len(sc['sents']) else sc['dur']) + off
def ping(amp=0.12): tt = np.arange(int(1.2 * SR)) / SR; return amp * np.sin(2 * np.pi * 1320 * tt) * np.exp(-tt * 4)
def creak(amp=0.2): tt = np.arange(int(1.0 * SR)) / SR; f = 90 + 40 * np.sin(tt * 7); return amp * np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-((tt - 0.5) / 0.3) ** 2) * 0.5
def bell(amp=0.1): tt = np.arange(int(1.4 * SR)) / SR; return amp * (np.sin(2 * np.pi * 660 * tt) + 0.5 * np.sin(2 * np.pi * 1320 * tt)) * np.exp(-tt * 3)
for sc in tl[1:]: add(sc['start'] + 0.15, whoosh(0.9, 0.07))
for k in ('comets', 'lens', 'neptune', 'giants', 'earth', 'sun'): add(at(k, 0, 0.05), hit(0.3)); add(at(k, 0, 0.25), bell(0.07))
for k, i in (('comets', 8), ('lens', 9), ('neptune', 10), ('giants', 12), ('hook', 8)): add(at(k, i, 0.0), whoosh(1.4, 0.12))
add(at('hook', 3, 0.0), rumble(2.5, 0.25)); add(at('neptune', 5, 1.5), hit(0.45)); add(at('neptune', 7, 0.0), rumble(2.5, 0.3))
add(at('giants', 9, 1.5), hit(0.45)); add(at('earth', 3, 0.0), hit(0.4)); add(at('sun', 3, 0.5), rumble(3, 0.35)); add(at('you', 3, 0.0), hit(0.4))
add(at('versions', 2, 0.0), hit(0.35)); add(at('versions', 5, 0.0), hit(0.35))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
