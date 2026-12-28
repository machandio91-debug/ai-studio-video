# Music (code-made, explainer_music 'space') + sfx for "Your Speed Doubles Every Second".
import numpy as np, json
from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.7, 'premise': 0.4, 'four': 0.55, 'seven': 0.7, 'eight': 0.85, 'thirteen': 0.92, 'fifteen': 1.0, 'twist': 0.6, 'end': 0.7}
mus = render(tl, D, 'space', LEVELS, seed=28)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(28); sfx = np.zeros(n)
def add(x, sig): s = int(x * SR); e = min(n, s + len(sig)); sfx[s:e] += sig[:e - s]
def whoosh(dur=0.7, amp=0.1): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(8) / 8, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 2
def rumble(dur=2.0, amp=0.25): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(200) / 200, 'same'); return amp * nz * 8 * np.minimum(tt / 0.3, 1) * np.minimum((dur - tt) / 0.8, 1)
def hit(amp=0.35): tt = np.arange(int(0.6 * SR)) / SR; return amp * (np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 6) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 25))
def boom(amp=0.6): tt = np.arange(int(1.4 * SR)) / SR; return amp * (np.sin(2 * np.pi * (38 + 60 * np.exp(-tt * 8)) * tt) * np.exp(-tt * 3) + 0.5 * np.convolve(rng.standard_normal(len(tt)), np.ones(30) / 30, 'same') * 6 * np.exp(-tt * 5))
def tick(amp=0.07, f=1760): tt = np.arange(int(0.1 * SR)) / SR; return amp * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 20)
def riser(dur=1.5, amp=0.08): tt = np.arange(int(dur * SR)) / SR; f = 200 + 1600 * (tt / dur) ** 2; return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * (tt / dur)
def heart(amp=0.3): tt = np.arange(int(0.25 * SR)) / SR; return amp * np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 22)
def find(key, word, off=0.0):
    sc = [x for x in tl if x['key'] == key][0]
    for x in sc['sents']:
        if word.lower() in x['text'].lower(): return sc['start'] + x['start'] + off
    return sc['start'] + off
add(0.03, hit(0.5)); add(0.03, rumble(1.6, 0.2))
for sc in tl[1:]: add(sc['start'] + 0.03, whoosh(0.55, 0.09))
for k in ('four', 'seven', 'eight', 'thirteen', 'fifteen', 'twist'): add(find(k, 'Second', 0.02), tick()); add(find(k, 'Second', 0.02), hit(0.22))
for b in range(4): add(find('seven', 'crush', 0.1) + b * 0.55, heart())
add(find('eight', 'Boom', 0.0), boom(0.7))
add(find('thirteen', 'glows', 0.0), rumble(1.8, 0.2)); add(find('fifteen', 'Sun', -0.6), riser(1.2, 0.08))
add(find('twist', 'Physics', 0.0), hit(0.4))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
