import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# "wonder" style (last Shorts: space 91 / life 41 / life 83 / mystery 73). Music nearly stops before "Nothing." (no air)
LEVELS = {'hook': 0.78, 'where': 0.72, 'one': 0.7, 'two': 0.55, 'three': 0.9, 'twist': 0.95, 'land': 1.0, 'end': 0.65}
mus = render(tl, D, 'wonder', LEVELS, seed=29)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(29); sfx = np.zeros(n)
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
# sound of the place = almost nothing: your own breath + heartbeat inside the helmet, a ticking stopwatch
add(0.03, hit(0.42)); add(0.05, chime(0.08, 1318))
add(find('hook', 'Twelve', 0.05), hit(0.28)); add(find('hook', 'Twelve', 0.1), chime(0.07, 1568))
add(find('hook', 'Nothing', 0.0), breath(1.3, 0.06))
for sc in tl[1:]: add(sc['start'] + 0.03, whoosh(0.45, 0.07))
add(find('where', 'twenty', 0.1), rumble(1.4, 0.14))
for k in ('one', 'two', 'three', 'twist', 'land'): add(find(k, 'Second' if k == 'one' else 'Minute', 0.04), hit(0.2)); add(find(k, 'Second' if k == 'one' else 'Minute', 0.06), tick(0.06))
s_two = find('two', 'No wind', 0.0); e_two = [x for x in tl if x['key'] == 'two'][0]; e_two = e_two['start'] + e_two['dur']
for i in range(int((e_two - s_two) / 0.9)): add(s_two + i * 0.9, heart(0.26)); add(s_two + i * 0.9 + 0.22, heart(0.18))
add(s_two + 0.3, breath(1.5, 0.05))
add(find('three', 'Uranus', 0.0), chime(0.08, 1046)); add(find('three', 'Uranus', 0.4), chime(0.06, 1568))
add(find('twist', 'parachute', 0.25), flap(0.14)); add(find('twist', 'Nothing', 0.0), whoosh(1.0, 0.05))
add(find('land', 'ground', 0.0), whoosh(1.6, 0.13)); add(find('land', 'two hundred', 0.9), whoosh(0.8, 0.12))
add(find('land', 'solid rock', 0.3), hit(0.5)); add(find('land', 'solid rock', 0.32), rumble(1.6, 0.3))
add(find('end', 'You jump', 0.0), chime(0.07, 1318))
sfx = np.clip(sfx, -0.95, 0.95)
# silence of no air: music dips under "No wind. No sound. There's no air." and under "Nothing. No air to catch."
env = duck(find('two', 'No wind', -0.1), e_two, 0.18) * duck(find('twist', 'Nothing', -0.1), find('twist', 'No air', 1.2), 0.25)
mus = mus * env
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
