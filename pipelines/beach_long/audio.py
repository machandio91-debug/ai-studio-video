import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.75, 'rules': 0.55, 'sea': 0.55, 'stars': 0.55, 'ice': 0.6, 'star': 0.65, 'moved': 0.55, 'rock': 0.9, 'wall': 0.65, 'eclipse': 0.75, 'green': 0.55, 'air': 0.7, 'versions': 0.6, 'end': 0.7}
mus = render(tl, D, 'life', LEVELS, seed=121)[:n]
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
def waves(dur, amp): m = int(dur * SR); tt = np.arange(m) / SR; nz = np.convolve(rng.standard_normal(m), np.ones(9) / 9, 'same'); sw = np.maximum(0, np.sin(2 * np.pi * tt / 7.5)) ** 2; return amp * 3 * nz * (0.25 + 0.75 * sw) * np.minimum(tt / 0.8, 1) * np.minimum((dur - tt) / 0.8, 1)
for k, a in (('hook', .016), ('rules', .016), ('sea', .024), ('star', .012), ('eclipse', .02), ('green', .014), ('versions', .016), ('end', .024)): bed(k, waves(SC[k]['dur'], a))
bed('ice', wind(SC['ice']['dur'], 0.018, 30)); bed('wall', wind(SC['wall']['dur'], 0.014, 50)); bed('air', wind(SC['air']['dur'], 0.014, 60)); bed('moved', hum(SC['moved']['dur'], 52, 0.014)); bed('rock', hum(SC['rock']['dur'], 44, 0.016)); bed('stars', hum(SC['stars']['dur'], 110, 0.006))
for sc in tl[1:]: add(sc['start'] + 0.03, whoosh(0.7, 0.1)); add(sc['start'] + 0.5, hit(0.16))
add(0.0, hit(0.16)); add(0.05, whoosh(1.2, 0.08))
W, R, H, B, P, T = (lambda d=1.2, a=.1: lambda: whoosh(d, a)), (lambda d=2, a=.22: lambda: rumble(d, a)), (lambda a=.28: lambda: hit(a)), (lambda a=.07: lambda: bell(a)), (lambda a=.07: lambda: ping(a)), (lambda a=.12: lambda: tick(a))
E = [('hook', 'But you only', W(.9, .1)), ('hook', 'the sea has left', W(2, .1)), ('hook', 'Your stars', lambda: glass(.07)), ('hook', 'Saturn', R(1.4, .14)), ('hook', 'never even', H(.2)), ('hook', 'The sea.', T()), ('hook', 'The air.', T()), ('hook', 'one crab', lambda: steps(.9, 11, .08)), ('hook', 'Pick one', B()),
  ('rules', "can't break", H(.35)), ('rules', "don't age", B()), ('rules', 'faster and', W(2, .08)), ('rules', 'glass bottle', lambda: glass(.08)), ('rules', 'get up', H(.18)),
  ('sea', 'touches', W(1.5, .09)), ('sea', 'several meters', W(1.6, .1)), ('sea', 'bottom of', R(1.6, .1)), ('sea', 'fish', P(.06)), ('sea', 'crab walks', lambda: steps(2.2, 11, .07)), ('sea', 'three hundred', B()),
  ('stars', 'lost its job', H(.2)), ('stars', 'spinning top', W(1.6, .07)), ('stars', 'Vega', P()), ('stars', 'Big Dipper', lambda: glass(.06)), ('stars', 'stayed too', B(.05)),
  ('ice', 'Ice is piling', lambda: creak(.2)), ('ice', 'dropped', W(1.6, .1)), ('ice', 'furry', B(.05)), ('ice', 'sea walks back', W(1.8, .1)), ('ice', 'leaves again', W(1.8, .1)),
  ('star', 'brighter', P(.06)), ('star', 'straight at', W(2, .1)), ('star', 'Jupiter', B()), ('star', 'snowdrift', H(.3)), ('star', 'extra comets', W(2, .09)),
  ('moved', 'small surprise', B(.05)), ('moved', 'ground slides', R(2, .12)), ('moved', 'torn open', R(2, .2)), ('moved', 'The towers', R(2.4, .2)), ('moved', 'bottle', lambda: glass(.07)), ('moved', 'That line is us', H(.3)),
  ('rock', 'getting bigger', lambda: whistle(1.6, .05)), ('rock', 'Oh no', H(.4)), ('rock', 'sky burns', R(2.6, .34)), ('rock', 'a wave', W(2.4, .2)), ('rock', 'gets dark', H(.25)), ('rock', 'sand moves', lambda: scratch(.08)), ('rock', "It's the crab", lambda: steps(1, 11, .09)), ('rock', 'five separate', T()), ('rock', 'Saturn', lambda: glass(.06)),
  ('wall', "It's land", H(.22)), ('wall', 'crashing', R(2.4, .26)), ('wall', 'Your lake', R(2, .2)), ('wall', 'computer', T()), ('wall', 'forty degrees', P(.06)), ('wall', 'hour longer', T(.14)),
  ('eclipse', 'rock cracks', lambda: creak(.22)), ('eclipse', 'hear waves', W(2.4, .1)), ('eclipse', 'But today', B()), ('eclipse', 'goes dark', R(2.4, .14)), ('eclipse', 'light comes', B(.09)), ('eclipse', 'a ring', P()),
  ('green', "Something's wrong", H(.18)), ('green', 'locks it', lambda: creak(.15)), ('green', 'starving', H(.18)), ('green', 'trees die', W(1.2, .08)), ('green', 'never noticed', H(.25)),
  ('air', 'deep breath', W(1.4, .13)), ('air', "doesn't work", H(.4)), ('air', 'hundred thousand', T(.14)), ('air', 'goes fast', W(.9, .12)), ('air', 'sunlight', R(1.8, .14)), ('air', 'the crab', lambda: steps(.8, 9, .06)), ('air', "didn't come", B(.05)),
  ('versions', 'Version one', H(.2)), ('versions', 'steam', W(2, .1)), ('versions', 'Version two', H(.2)), ('versions', 'half a billion', P()), ('versions', 'germs', W(1.8, .07)),
  ('end', 'crab is gone', H(.2)), ('end', 'good air', H(.2)), ('end', 'the sea', W(1.8, .09)), ('end', 'bottle', lambda: glass(.08)), ('end', 'first one', B(.09)), ('end', 'get up now', lambda: creak(.08)), ('end', 'Subscribe', B())]
for key, word, fn in E:
    x = find(key, word)
    if x is None: print('MISSING', key, word)
    else: add(x + 0.15, fn())
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
