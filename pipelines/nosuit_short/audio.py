import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# "mystery" style (body-in-danger topic; last Short used wonder) (last Shorts: space 91 / life 41 / life 83 / mystery 73). Music nearly stops before "Nothing." (no air)
LEVELS = {'hook': 0.8, 'one': 0.7, 'two': 0.75, 'three': 0.85, 'four': 0.5, 'twist': 1.0, 'end': 0.65}
mus = render(tl, D, 'mystery', LEVELS, seed=23)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(23); sfx = np.zeros(n)
def add(x, sig): s = int(x * SR); e = min(n, s + len(sig)); sfx[s:e] += sig[:e - s]
def find(key, word, off=0.0):
    sc = [x for x in tl if x['key'] == key][0]
    for x in sc['sents']:
        if word.lower() in x['text'].lower(): return sc['start'] + x['start'] + off
    return sc['start'] + off
def duck(t0, t1, k=0.15):  # music almost gone (silence of a place with no air)
    a, b = int(t0 * SR), int(t1 * SR); r = int(0.15 * SR)
    env = np.ones(n); env[a:b] = k; env[a - r:a] = np.linspace(1, k, r); env[b:b + r] = np.linspace(k, 1, r)
    return env[:, None]
def whoosh(dur=1.0, amp=0.1): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(8) / 8, 'same'); return amp * nz * np.sin(np.pi * tt / dur) ** 2
def rumble(dur=2.0, amp=0.3): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(200) / 200, 'same'); return amp * nz * 8 * np.minimum(tt / 0.05, 1) * np.exp(-tt * 2.2)
def hit(amp=0.35): tt = np.arange(int(0.6 * SR)) / SR; return amp * (np.sin(2 * np.pi * (50 + 80 * np.exp(-tt * 20)) * tt) * np.exp(-tt * 6) + 0.3 * rng.standard_normal(len(tt)) * np.exp(-tt * 25))
def chime(amp=0.07, f=1568): tt = np.arange(int(1.2 * SR)) / SR; return amp * (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 3.5)
def tick(amp=0.05, f=1760): tt = np.arange(int(0.08 * SR)) / SR; return amp * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 30)
def heart(amp=0.3): tt = np.arange(int(0.25 * SR)) / SR; return amp * np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 22)
def breath(dur=1.4, amp=0.05): tt = np.arange(int(dur * SR)) / SR; nz = np.convolve(rng.standard_normal(len(tt)), np.ones(30) / 30, 'same'); return amp * 6 * nz * np.sin(np.pi * tt / dur) ** 2
def flap(amp=0.12): tt = np.arange(int(0.5 * SR)) / SR; return amp * rng.standard_normal(len(tt)) * np.exp(-tt * 12) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * tt)))
def beep(amp=0.05, f=1000, d=0.12): tt = np.arange(int(d * SR)) / SR; return amp * np.sign(np.sin(2 * np.pi * f * tt)) * np.minimum(1, (d - tt) * 40)
# sound of the place = almost nothing: monitor beeps (heart rate), your breath, bubbling, rush of air coming back
add(0.03, hit(0.42)); add(0.05, beep(0.05, 1200, 0.2))
add(find('hook', 'explode', 0.2), hit(0.25))
for sc in tl[1:]: add(sc['start'] + 0.03, whoosh(0.45, 0.07))
for k in ('one', 'two', 'three', 'four'): add(find(k, 'Second', 0.04), beep(0.06, 1500, 0.15))
add(find('one', 'Breathe', 0.1), breath(1.4, 0.08))
b2 = find('two', 'spit', 0.0)
for i in range(14): add(b2 + i * 0.17 + rng.random() * 0.05, tick(0.035, 600 + rng.random() * 900))
add(find('three', 'swells', 0.0), rumble(1.2, 0.12))
f4 = [x for x in tl if x['key'] == 'four'][0]
for i in range(int(f4['dur'] / 0.75)): add(f4['start'] + 0.1 + i * (0.6 + i * 0.08), heart(0.26 - i * 0.03 if i < 7 else 0.05))
add(find('four', 'dark', 0.3), beep(0.05, 700, 1.2))
add(find('twist', 'Air came', 0.0), whoosh(1.6, 0.16)); add(find('twist', 'woke', 0.2), chime(0.08, 1568))
add(find('end', 'Door', 0.0), chime(0.07, 1318)); add(find('end', 'You have', 0.0), beep(0.05, 1200, 0.2))
sfx = np.clip(sfx, -0.95, 0.95)
env = duck(find('four', 'dark', -0.1), find('twist', 'Air came', 0.0), 0.2)
mus = mus * env
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
