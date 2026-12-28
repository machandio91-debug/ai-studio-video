import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.8, 'rules': 0.45, 'm0': 0.5, 'm1': 0.56, 'm5': 0.6, 'm10': 0.66, 'm20': 0.72, 'm30': 0.8, 'm45': 0.86, 'm60': 1.0, 'versions': 0.8, 'end': 0.65}
mus = render(tl, D, 'space', LEVELS, seed=79)[:n]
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
def eraser(dur=0.7, amp=0.12): tt = np.arange(int(dur * SR)) / SR; nz = rng.standard_normal(len(tt)); nz = nz - np.convolve(nz, np.ones(30) / 30, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 1.5 * (0.6 + 0.4 * np.sin(tt * 60))
def chalk(amp=0.08): tt = np.arange(int(0.25 * SR)) / SR; return amp * rng.standard_normal(len(tt)) * np.exp(-tt * 18) * (1 + np.sin(2 * np.pi * 900 * tt))
for sc in tl[1:]: add(sc['start'] + 0.45, whoosh(0.7, 0.12))                                  # map fold (paper swish)
def find(key, word): sc = [s for s in tl if s['key'] == key][0]; hits = [x for x in sc['sents'] if word.lower() in x['text'].lower()]; return sc['start'] + hits[0]['start'] if hits else None
def whistle(dur=1.6, amp=0.06): tt = np.arange(int(dur * SR)) / SR; f = 2200 - 1400 * tt / dur; return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(tt / 0.2, 1)
for key, word, fn in [('hook', 'cliff', lambda: rumble(2.5, 0.22)), ('hook', 'two hours', lambda: bell(0.08)),
    ('rules', 'flat disc', lambda: ping(0.09)), ('rules', 'Remember', lambda: bell(0.08)),
    ('m0', 'light', lambda: ping(0.09)), ('m1', 'nothing comes in', lambda: hit(0.3)), ('m1', 'boil', lambda: whoosh(1.2, 0.08)),
    ('m5', 'Your feet', lambda: tick(0.12)), ('m5', 'rolls', lambda: rumble(1.5, 0.12)),
    ('m10', 'oceans start', lambda: whoosh(2.0, 0.14)), ('m10', 'drain', lambda: rumble(3.0, 0.2)),
    ('m20', 'edge of the world', lambda: bell(0.08)), ('m20', "can't fall off", lambda: ping(0.1)),
    ('m30', 'shake', lambda: rumble(4.0, 0.4)), ('m30', 'Cracks', lambda: hit(0.5)), ('m30', 'volcanoes', lambda: rumble(3.0, 0.3)),
    ('m45', 'sliding', lambda: rumble(4.0, 0.35)), ('m60', 'folding', lambda: rumble(5.0, 0.45)), ('m60', 'slamming', lambda: hit(0.65)),
    ('m60', 'glow', lambda: rumble(3.0, 0.3)), ('versions', 'Version one', lambda: bell(0.08)), ('versions', 'Version two', lambda: bell(0.08)),
    ('versions', 'So the answer', lambda: ping(0.12)), ('end', 'Now your turn', lambda: ping())]:
    x = find(key, word)
    if x is not None: add(x, fn())
    else: print('MISSING', key, word)
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
