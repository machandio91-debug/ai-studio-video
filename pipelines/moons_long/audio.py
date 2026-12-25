import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.75, 'rules': 0.45, 'moon': 0.5, 'phobos': 0.58, 'io': 0.8, 'europa': 0.72, 'ganymede': 0.6, 'callisto': 0.5, 'enceladus': 0.66, 'triton': 0.78, 'titan': 1.0, 'versions': 0.7, 'end': 0.65}
mus = render(tl, D, 'wonder', LEVELS, seed=91)[:n]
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
def card(amp=0.1): tt = np.arange(int(0.18 * SR)) / SR; return amp * rng.standard_normal(len(tt)) * np.exp(-tt * 30)  # card flick
for sc in tl[1:]: add(sc['start'] + 0.05, whoosh(0.7, 0.1)); add(sc['start'] + 0.9, card(0.12)); add(sc['start'] + 1.0, glass(0.06))
add(0.0, hit(0.32))
for key, word, fn in [('hook', 'throw', lambda: whoosh(0.8, 0.12)), ('hook', 'forty', lambda: hit(0.3)), ('hook', 'Mars', lambda: rumble(2.0, 0.18)), ('hook', 'wings', lambda: whoosh(1.4, 0.12)),
    ('hook', 'Wait', lambda: ping(0.08)), ('hook', 'tour', lambda: bell(0.08)), ('hook', 'fly', lambda: hit(0.3)),
    ('rules', 'outward', lambda: whoosh(1.6, 0.1)), ('rules', 'saved', lambda: bell(0.08)),
    ('moon', 'bounce', lambda: tick(0.1)), ('moon', 'never moves', lambda: ping(0.07)), ('moon', 'footprints', lambda: bell(0.07)), ('moon', 'falling', lambda: hit(0.3)),
    ('phobos', 'egg', lambda: ping(0.08)), ('phobos', 'Throw', lambda: whistle(1.4, 0.05)), ('phobos', 'tear it apart', lambda: rumble(2.5, 0.22)),
    ('io', 'four hundred', lambda: rumble(3.0, 0.28)), ('io', 'sixteen', lambda: hit(0.3)), ('io', 'rises', lambda: creak(0.18)), ('io', 'radiation', lambda: tick(0.12)),
    ('europa', 'twice', lambda: bell(0.08)), ('europa', 'jump', lambda: whoosh(1.2, 0.1)), ('europa', 'Oh no', lambda: hit(0.4)), ('europa', 'deadly', lambda: tick(0.12)),
    ('ganymede', 'auroras', lambda: whoosh(2.5, 0.08)), ('ganymede', 'ocean', lambda: bell(0.08)), ('ganymede', 'Juice', lambda: ping(0.07)),
    ('callisto', 'rings', lambda: rumble(2.0, 0.18)), ('callisto', 'goes quiet', lambda: ping(0.07)), ('callisto', 'Remember', lambda: bell(0.08)),
    ('enceladus', 'Jump', lambda: whoosh(1.2, 0.1)), ('enceladus', 'geysers', lambda: whoosh(2.5, 0.14)), ('enceladus', 'phosphates', lambda: bell(0.08)),
    ('triton', 'coldest', lambda: hit(0.3)), ('triton', 'erupting', lambda: rumble(2.5, 0.22)), ('triton', 'backwards', lambda: whoosh(1.4, 0.1)), ('triton', 'torn apart', lambda: rumble(2.0, 0.2)),
    ('titan', 'rains', lambda: whoosh(2.0, 0.07)), ('titan', 'impossible', lambda: ping(0.08)), ('titan', 'Strap', lambda: whoosh(2.0, 0.14)), ('titan', 'Huygens', lambda: bell(0.08)),
    ('versions', 'Version two', lambda: whoosh(1.2, 0.1)), ('versions', 'Neither', lambda: bell(0.08)),
    ('end', 'Your turn', lambda: hit(0.3))]:
    x = find(key, word)
    if x is None: print('MISSING', key, word)
    else: add(x + 0.2, fn())
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
