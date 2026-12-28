import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.75, 'one': 0.66, 'two': 0.7, 'three': 0.8, 'four': 0.86, 'twist': 1.0, 'end': 0.65}
mus = render(tl, D, 'life', LEVELS, seed=83)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(9); sfx = np.zeros(n)
def add(x, sig): s = int(x * SR); e = min(n, s + len(sig)); sfx[s:e] += sig[:e - s]
def whoosh(dur=1.0, amp=0.1): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(8) / 8, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 2
def rumble(dur=2.5, amp=0.3): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(200) / 200, 'same'); return amp * nz * 8 * np.minimum(tt / 0.3, 1) * np.minimum((dur - tt) / 0.8, 1)
def hit(amp=0.35): tt = np.arange(int(0.6 * SR)) / SR; return amp * (np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 6) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 25))
def chime(amp=0.07, f=1568): tt = np.arange(int(1.2 * SR)) / SR; return amp * (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 3.5)  # carve chime
def at(key, i, off=0.0): sc = [s for s in tl if s['key'] == key][0]; return sc['start'] + (sc['sents'][i]['start'] if i < len(sc['sents']) else sc['dur']) + off
def beep(amp=0.06, f=1760): tt = np.arange(int(0.12 * SR)) / SR; return amp * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 18)  # stopwatch tick
def heart(amp=0.32): tt = np.arange(int(0.25 * SR)) / SR; return amp * np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 22)
def find(key, word, off=0.0):
    sc = [x for x in tl if x['key'] == key][0]
    for x in sc['sents']:
        if word.lower() in x['text'].lower(): return sc['start'] + x['start'] + off
    return sc['start'] + off
def blip(amp=0.07, f=880): tt = np.arange(int(0.09 * SR)) / SR; return amp * np.sign(np.sin(2 * np.pi * f * tt)) * np.exp(-tt * 25)  # 8-bit blip
add(0.05, hit(0.4)); add(0.1, blip(0.08, 660)); add(0.25, blip(0.08, 990))
for sc in tl[1:]: add(sc['start'] + 0.05, whoosh(0.5, 0.06)); add(sc['start'] + 0.1, blip(0.07, 1320))
for k in ('one', 'two', 'three', 'four', 'twist'): add(find(k, k if k != 'twist' else 'Five', 0.05), hit(0.2))
for j in range(4): add(find('one', 'Seventy', 0.2) + j * 0.12, blip(0.06, 1500 - j * 250))
add(find('two', 'pass out', 0.2), blip(0.08, 220))
add(find('four', 'ocean', 0.2), whoosh(1.6, 0.12))
for j in range(5): add(find('twist', 'walk down', 0.2) + j * 0.14, blip(0.06, 700 + j * 200))
add(find('twist', "can't fall", 0.2), chime(0.08, 1568))
add(find('end', 'Earth just', 0.0), rumble(1.4, 0.18))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
