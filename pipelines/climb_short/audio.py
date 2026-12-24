import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# "life" style (last Shorts: space #24, mystery #23). Sound of the place: boots on snow, a pounding head pulse at 2.5 km,
# thin wind that grows with height, heartbeat in the death zone, summit chime, steps going back down.
LEVELS = {'hook': 0.55, 'start': 0.6, 'two': 0.7, 'five': 0.6, 'eight': 0.75, 'twist': 1.0, 'end': 0.65}
mus = render(tl, D, 'life', LEVELS, seed=25)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(25); sfx = np.zeros(n)
def add(x, sig): s = int(x * SR); e = min(n, s + len(sig)); sfx[s:e] += sig[:e - s]
def find(key, word, off=0.0):
    sc = [x for x in tl if x['key'] == key][0]
    for x in sc['sents']:
        if word.lower() in x['text'].lower(): return sc['start'] + x['start'] + off
    return sc['start'] + off
def whoosh(dur=1.0, amp=0.1): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(8) / 8, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 2
def rumble(dur=2.0, amp=0.3): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(200) / 200, 'same'); return amp * nz * 8 * np.minimum(tt / 0.05, 1) * np.exp(-tt * 1.2)
def hit(amp=0.35): tt = np.arange(int(0.6 * SR)) / SR; return amp * (np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 6) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 25))
def chime(amp=0.07, f=1568): tt = np.arange(int(1.2 * SR)) / SR; return amp * (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 3.5)
def chalk(amp=0.06): tt = np.arange(int(0.07 * SR)) / SR; return amp * rng.standard_normal(len(tt)) * np.exp(-tt * 60)
def heart(amp=0.3): tt = np.arange(int(0.25 * SR)) / SR; return amp * np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 22)
def hum(dur, f0, f1, amp=0.04): tt = np.arange(int(dur * SR)) / SR; f = np.linspace(f0, f1, len(tt)); return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dur) ** 0.5
def wind(dur, amp): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(30) / 30, 'same'); return amp * nz * 4 * (0.6 + 0.4 * np.sin(tt * 1.3)) * np.sin(np.pi * tt / dur) ** 0.5
def step(amp=0.05): tt = np.arange(int(0.12 * SR)) / SR; return amp * np.convolve(rng.standard_normal(len(tt)), np.ones(12) / 12, 'same') * 3 * np.exp(-tt * 30)
sc = {x['key']: x for x in tl}
add(0.0, hit(0.3)); add(0.0, wind(sc['hook']['dur'], 0.025))
for i in range(5): add(0.3 + i * 0.9, step(0.05)); add(0.4 + i * 0.9, heart(0.1))
for x in tl[1:]: add(x['start'] + 0.03, whoosh(0.45, 0.07))
add(sc['start']['start'], hum(0.8, 300, 120, 0.04))
for i in range(4): add(sc['start']['start'] + 1.2 + i * 0.5, step(0.05))
for i in range(5): add(find('two', 'head', 0.0) + i * 0.4, heart(0.11))
add(sc['five']['start'], wind(sc['five']['dur'], 0.025))
add(sc['eight']['start'], wind(sc['eight']['dur'], 0.035))
for i in range(8): add(find('eight', 'death', 0.0) + i * 0.5, heart(0.12))
add(sc['twist']['start'], wind(2.5, 0.03))
add(find('twist', '1978', 0.2), chime(0.08, 1318)); add(find('twist', 'came back', 0.1), chime(0.09, 1568))
for i in range(5): add(find('twist', 'came back', 0.0) + i * 0.35, step(0.05))
add(find('end', 'Comment', 0.0), chime(0.06, 1760))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
