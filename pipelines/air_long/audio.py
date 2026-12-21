import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.75, 'rules': 0.45, 'exo': 0.5, 'thermo': 0.55, 'meso': 0.6, 'strato': 0.66, 'half': 0.72, 'everest': 0.8, 'armstrong': 0.88, 'boil': 1.0, 'after': 0.7, 'versions': 0.85, 'end': 0.65}
mus = render(tl, D, 'space', LEVELS, seed=53)[:n]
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
for key, word, fn in [('hook', '25', lambda: hit(0.35)), ('hook', 'no sound', lambda: ping(0.07)), ('hook', 'Layer by layer', lambda: whoosh(2.0, 0.12)), ('hook', 'eight steps', lambda: bell(0.08)),
    ('hook', 'airplane', lambda: whoosh(1.0, 0.1)), ('hook', 'spit', lambda: ping(0.08)), ('hook', 'very end', lambda: hit(0.3)),
    ('rules', 'ten tonnes', lambda: hit(0.3)), ('rules', 'Remember the number', lambda: bell(0.08)),
    ('exo', 'We remove it', lambda: whoosh(1.6, 0.12)), ('exo', 'And nothing happens', lambda: ping(0.07)),
    ('thermo', 'Now that drag is gone', lambda: whoosh(1.6, 0.12)), ('thermo', 'No air, no auroras', lambda: hit(0.25)),
    ('meso', 'Remove this layer', lambda: whoosh(1.6, 0.12)), ('meso', 'shooting stars', lambda: whistle(1.4, 0.05)), ('meso', 'thousandth', lambda: bell(0.08)),
    ('strato', 'We remove it', lambda: whoosh(1.6, 0.13)), ('strato', 'sunburn', lambda: hit(0.3)),
    ('half', 'We remove the top half', lambda: rumble(2.5, 0.22)), ('half', 'altitude sickness', lambda: ping(0.07)),
    ('everest', 'Mount Everest', lambda: rumble(2.0, 0.2)), ('everest', 'They have to', lambda: hit(0.3)),
    ('armstrong', 'The Armstrong limit', lambda: hit(0.35)), ('armstrong', 'thirty-seven', lambda: ping(0.08)),
    ('boil', 'Remember 25', lambda: bell(0.09)), ('boil', 'So the sea starts to boil', lambda: rumble(3.5, 0.3)), ('boil', 'Zero', lambda: hit(0.4)),
    ('after', 'Water vapor rises', lambda: whoosh(2.5, 0.1)), ('after', 'minus eighteen', lambda: hit(0.25)),
    ('versions', 'Version two', lambda: whoosh(1.2, 0.1)), ('versions', 'outlast', lambda: bell(0.08)),
    ('end', 'Now your pick', lambda: hit(0.3))]:
    x = find(key, word)
    if x is None: print('MISSING', key, word)
    else: add(x + 0.2, fn())
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
