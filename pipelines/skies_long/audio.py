import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.8, 'rules': 0.45, 'moon': 0.5, 'mercury': 0.6, 'venus': 0.66, 'mars': 0.62, 'io': 0.85, 'titan': 0.78, 'uranus': 0.7, 'neptune': 0.8, 'pluto': 0.9, 'versions': 0.85, 'end': 0.65}
mus = render(tl, D, 'mystery', LEVELS, seed=97)[:n]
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
def find(key, word): sc = [s for s in tl if s['key'] == key][0]; hits = [x for x in sc['sents'] if word.lower() in x['text'].lower()]; return sc['start'] + hits[0]['start'] if hits else None
def whistle(dur=1.6, amp=0.06): tt = np.arange(int(dur * SR)) / SR; f = 2200 - 1400 * tt / dur; return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(tt / 0.2, 1)
def glass(amp=0.08): tt = np.arange(int(0.5 * SR)) / SR; return amp * sum(np.sin(2 * np.pi * f * tt) for f in (1760, 2637, 3520)) / 3 * np.exp(-tt * 9)  # facet shatter tinkle
for sc in tl[1:]: add(sc['start'] + 0.55, whoosh(0.8, 0.1)); add(sc['start'] + 0.6, glass(0.07))
for key, word, fn in [('hook', 'Jupiter fills', lambda: rumble(3.0, 0.3)), ('hook', 'thirty-six', lambda: hit(0.3)), ('hook', 'swallows', lambda: rumble(2.0, 0.2)), ('hook', "It's nine", lambda: hit(0.4)),
    ('hook', 'blue', lambda: ping(0.08)), ('hook', 'fly', lambda: whoosh(1.0, 0.1)), ('hook', 'read a book', lambda: ping(0.08)),
    ('rules', 'This size', lambda: bell(0.07)), ('moon', 'sky is black', lambda: hit(0.25)), ('moon', 'Earth.', lambda: bell(0.07)), ('moon', 'never rises', lambda: ping(0.08)),
    ('mercury', 'three times', lambda: hit(0.3)), ('mercury', 'Two sunrises', lambda: bell(0.08)), ('venus', 'orange', lambda: rumble(2.0, 0.18)), ('venus', 'west', lambda: ping(0.08)),
    ('mars', 'evening', lambda: whoosh(2.0, 0.08)), ('mars', 'sunsets are blue', lambda: bell(0.08)), ('io', 'Jupiter fills', lambda: rumble(3.5, 0.35)), ('io', 'shadow', lambda: rumble(2.0, 0.2)),
    ('io', 'volcanoes', lambda: rumble(2.5, 0.25)), ('titan', 'could fly', lambda: whoosh(1.6, 0.14)), ('titan', 'rains', lambda: ping(0.06)), ('uranus', 'balloon', lambda: whistle(1.2, 0.05)),
    ('uranus', 'forty-two years', lambda: bell(0.08)), ('neptune', 'wind', lambda: whoosh(3.0, 0.16)), ('neptune', 'Hold that thought', lambda: hit(0.3)), ('pluto', 'read a book', lambda: ping(0.09)),
    ('pluto', 'Charon', lambda: rumble(2.0, 0.15)), ('pluto', 'pictures were wrong', lambda: hit(0.35)), ('versions', 'Version two', lambda: whoosh(1.2, 0.1)), ('versions', 'same color', lambda: bell(0.08)),
    ('end', 'Ours', lambda: bell(0.09)), ('end', 'your pick', lambda: hit(0.3))]:
    x = find(key, word)
    if x is None: print('MISSING', key, word)
    else: add(x + 0.2, fn())
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
