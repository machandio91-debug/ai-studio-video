import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
LEVELS = {'hook': 0.75, 'one': 0.62, 'two': 0.72, 'three': 0.82, 'four': 0.86, 'twist': 1.0, 'end': 0.65}
mus = render(tl, D, 'life', LEVELS, seed=41)[:n]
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
def paper(amp=0.08): tt = np.arange(int(0.35 * SR)) / SR; nz = rng.standard_normal(len(tt)); return amp * nz * np.exp(-tt * 9) * (0.5 + 0.5 * np.sin(2 * np.pi * 37 * tt))  # paper rustle
def pop(amp=0.08, f=660): tt = np.arange(int(0.18 * SR)) / SR; return amp * np.sin(2 * np.pi * f * (1 + 2 * tt) * tt) * np.exp(-tt * 16)  # soft bubble pop
def thud(amp=0.3): tt = np.arange(int(0.5 * SR)) / SR; return amp * np.sin(2 * np.pi * (45 + 40 * np.exp(-tt * 15)) * tt) * np.exp(-tt * 7)
add(0.05, hit(0.4)); add(0.1, chime(0.06, 1046))
add(find('hook', '18', 0.05), pop(0.09, 784)); add(find('hook', "can't", 0.25), thud(0.42))
for sc in tl[1:]: add(sc['start'] + 0.03, whoosh(0.5, 0.06)); add(sc['start'] + 0.05, pop(0.07, 523))
for k in ('one', 'two', 'three', 'four', 'twist'): add(find(k, 'Age', 0.05), hit(0.2)); add(find(k, 'Age', 0.1), chime(0.05, 1318))
add(find('one', 'slow', 0.0), whoosh(1.6, 0.07))
add(find('two', 'jump', 0.2), whoosh(1.0, 0.12)); add(find('two', 'month', 0.0), chime(0.06, 988))
add(find('three', 'Radiation', 0.0), beep(0.05, 1760)); add(find('three', 'Radiation', 0.25), beep(0.05, 1760)); add(find('three', 'Radiation', 0.5), beep(0.05, 1760))
add(find('four', 'taller', 0.1), whoosh(1.2, 0.08))
add(find('twist', 'land', 0.1), thud(0.45)); add(find('twist', 'six times', 0.1), rumble(1.6, 0.2)); add(find('twist', 'eighteen years', 0.1), heart(0.3)); add(find('twist', 'eighteen years', 0.5), heart(0.25))
add(find('end', 'You were born', 0.0), chime(0.07, 1046))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
