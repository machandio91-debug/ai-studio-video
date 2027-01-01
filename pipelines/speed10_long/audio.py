import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.8, 'rules': 0.5, 'm1': 0.5, 'm2': 0.58, 'm3': 0.68, 'm4': 0.72, 'm5': 0.55, 'm6': 0.66, 'm7': 0.6, 'm8': 0.8, 'm9': 0.95, 'versions': 0.62, 'end': 0.6}
mus = render(tl, D, 'drive', LEVELS, seed=120)[:n]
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
def scratch(amp=0.07): tt = np.arange(int(0.28 * SR)) / SR; nz = rng.standard_normal(len(tt)); nz = nz - np.convolve(nz, np.ones(12) / 12, 'same'); return amp * nz * np.sin(np.pi * tt / 0.28) ** 1.3 * (0.6 + 0.4 * np.sin(tt * 190))
def steps(dur, rate, amp=0.08):
    out = np.zeros(int(dur * SR)); k = 0.0
    while k < dur - 0.1: s = int(k * SR); g = np.arange(int(0.06 * SR)) / SR; out[s:s + len(g)] += amp * np.sin(2 * np.pi * 95 * g) * np.exp(-g * 70); k += 1 / rate
    return out
def wind(dur, amp, n=12):   # the sound of the place: wind / roar, fades in and out
    m = int(dur * SR); nz = np.convolve(rng.standard_normal(m), np.ones(n) / n, 'same'); tt = np.arange(m) / SR
    return amp * nz * (n ** 0.5) * (0.75 + 0.25 * np.sin(tt * 0.9)) * np.minimum(tt / 0.8, 1) * np.minimum((dur - tt) / 0.8, 1)
def hum(dur, f, amp): tt = np.arange(int(dur * SR)) / SR; return amp * (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.5 * tt + np.sin(tt))) * np.minimum(tt / 1.0, 1) * np.minimum((dur - tt) / 1.0, 1)
SC = {s['key']: s for s in tl}
def bed(key, sig): add(SC[key]['start'], sig[:int(SC[key]['dur'] * SR)])
bed('m1', steps(SC['m1']['dur'], 3.2, 0.07)); bed('m2', wind(SC['m2']['dur'], 0.022)); bed('m3', wind(SC['m3']['dur'], 0.028, 30)); bed('m4', wind(SC['m4']['dur'] * 0.38, 0.03, 50))
for k, f in (('m5', 55), ('m6', 49), ('m7', 46), ('m8', 62), ('m9', 41)): bed(k, hum(SC[k]['dur'], f, 0.018))
for sc in tl[1:]: add(sc['start'] + 0.03, whoosh(0.7, 0.1)); add(sc['start'] + 0.5, hit(0.16))
add(0.0, hit(0.16)); add(0.05, whoosh(1.2, 0.08))
E = [('hook', 'Right now', scratch), ('hook', 'every minute', scratch), ('hook', 'lava', lambda: rumble(1.6, 0.14)), ('hook', 'Moon', lambda: whoosh(1.0, 0.1)), ('hook', 'stars', lambda: bell(0.07)), ('hook', 'kills', lambda: hit(0.3)), ('hook', 'says no', lambda: hit(0.25)),
  ('rules', 'Every minute', lambda: whoosh(1.6, 0.08)), ('rules', 'suit', lambda: glass(0.06)), ('rules', "can't block", lambda: ping(0.08)),
  ('m1', 'Bolt', scratch), ('m1', 'fifty-three', lambda: whoosh(0.8, 0.12)), ('m1', 'wall', lambda: hit(0.3)), ('m1', 'another one', lambda: tick(0.12)),
  ('m2', 'bullet train', lambda: whoosh(1.8, 0.14)), ('m2', "It's a wall", lambda: hit(0.28)), ('m2', 'skydivers', lambda: whistle(1.6, 0.04)), ('m2', 'landed', lambda: bell(0.07)),
  ('m3', 'sound barrier', lambda: rumble(2.2, 0.32)), ('m3', 'squeezed', lambda: whoosh(1.2, 0.12)), ('m3', 'thousand degrees', lambda: rumble(2.2, 0.2)), ('m3', 'X-15', lambda: whoosh(1.6, 0.13)), ('m3', 'broke apart', lambda: creak(0.2)), ('m3', 'he lived', lambda: bell(0.08)),
  ('m4', 'Apollo', lambda: whoosh(1.4, 0.1)), ('m4', 'shooting star', lambda: whistle(1.6, 0.05)), ('m4', 'Oh no', lambda: hit(0.4)), ('m4', 'the push', lambda: rumble(1.8, 0.24)), ('m4', 'sled', lambda: whoosh(0.9, 0.13)), ('m4', 'blood', lambda: hit(0.22)), ('m4', 'was speeding up', lambda: hit(0.35)),
  ('m5', 'new suit', lambda: glass(0.07)), ('m5', 'chair', scratch), ('m5', 'oldest light', lambda: whoosh(2.0, 0.12)), ('m5', 'forty seconds', lambda: ping(0.07)), ('m5', 'Parker', lambda: whoosh(1.4, 0.1)),
  ('m6', 'Milky Way', lambda: whoosh(2.0, 0.1)), ('m6', 'black hole', lambda: rumble(2.6, 0.24)), ('m6', 'now hits', lambda: hit(0.45)), ('m6', 'fifty thousand', lambda: ping(0.08)),
  ('m7', 'pass the Moon', lambda: whoosh(1.4, 0.13)), ('m7', 'watch', lambda: tick(0.14)), ('m7', 'younger', lambda: bell(0.06)), ('m7', 'ninety-two', lambda: hit(0.28)),
  ('m8', 'slide together', lambda: whoosh(2.4, 0.1)), ('m8', 'violet', lambda: glass(0.08)), ('m8', 'Blue in front', lambda: bell(0.08)), ('m8', 'time is changing', lambda: tick(0.12)), ('m8', 'bullet', lambda: rumble(2.0, 0.2)), ('m8', 'One more zero', lambda: whoosh(1.2, 0.12)),
  ('m9', "doesn't happen", lambda: hit(0.3)), ('m9', 'Every push', scratch), ('m9', 'endless', lambda: rumble(2.0, 0.2)), ('m9', 'clock', lambda: tick(0.14)), ('m9', 'muons', lambda: ping(0.07)), ('m9', 'whole Milky Way', lambda: whoosh(2.2, 0.12)), ('m9', 'passed', lambda: hit(0.3)), ('m9', 'further into', lambda: bell(0.09)),
  ('versions', 'Version one', lambda: whoosh(0.8, 0.06)), ('versions', 'Version two', lambda: whoosh(1.2, 0.1)), ('versions', 'hundred and fifty', lambda: ping(0.07)), ('versions', 'wall wins', lambda: hit(0.28)),
  ('end', 'slow down', lambda: whoosh(2.2, 0.1)), ('end', 'your turn', lambda: hit(0.25)), ('end', 'Subscribe', lambda: bell(0.07))]
for key, word, fn in E:
    x = find(key, word)
    if x is None: print('MISSING', key, word)
    else: add(x + 0.15, fn())
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
