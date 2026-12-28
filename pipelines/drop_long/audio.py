import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.8, 'rules': 0.45, 'penny': 0.5, 'bowling': 0.56, 'car': 0.6, 'iron': 0.66, 'rod': 0.72, 'tower': 0.78, 'pyramid': 0.85, 'everest': 0.95, 'versions': 0.8, 'end': 0.65}
mus = render(tl, D, 'wonder', LEVELS, seed=71)[:n]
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
for sc in tl[1:]: add(sc['start'] + 0.45, whoosh(0.7, 0.12))                                  # page lift (paper swish)
def find(key, word): sc = [s for s in tl if s['key'] == key][0]; hits = [x for x in sc['sents'] if word.lower() in x['text'].lower()]; return sc['start'] + hits[0]['start'] if hits else None
def whistle(dur=1.6, amp=0.06): tt = np.arange(int(dur * SR)) / SR; f = 2200 - 1400 * tt / dur; return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(tt / 0.2, 1)
for key, word, fn in [('hook', 'Not a rock', lambda: rumble(3.0, 0.25)), ('hook', 'eight things', lambda: bell(0.08)),
    ('penny', 'little sting', lambda: ping(0.1)), ('penny', 'myth', lambda: hit(0.3)),
    ('bowling', 'hits', lambda: hit(0.4)), ('car', 'lands on a house', lambda: hit(0.5)), ('car', 'lands on a house', lambda: creak(0.2)),
    ('iron', 'sonic boom', lambda: hit(0.55)), ('rod', 'The hit', lambda: hit(0.6)), ('tower', 'Now the numbers', lambda: rumble(3.0, 0.35)), ('tower', 'Now the numbers', lambda: hit(0.5)),
    ('pyramid', 'The energy', lambda: rumble(3.5, 0.4)), ('pyramid', 'The energy', lambda: hit(0.6)), ('everest', 'touches', lambda: rumble(5.0, 0.45)), ('everest', 'touches', lambda: hit(0.7)),
    ('everest', 'shakes', lambda: rumble(3.0, 0.35)), ('versions', 'Version one', lambda: bell(0.08)), ('versions', 'Version two', lambda: bell(0.08)), ('versions', 'best answer', lambda: ping(0.12)),
    ('end', 'your turn', lambda: ping())]:
    x = find(key, word)
    if x is not None: add(x, fn())
    else: print('MISSING', key, word)
for key, word in [('bowling', 'air still'), ('car', 'not shaped'), ('iron', 'weighs'), ('rod', 'point first'), ('tower', 'tumbles'), ('pyramid', 'compact')]:
    x = find(key, word); add(x + 0.5, whistle(2.0, 0.05))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
