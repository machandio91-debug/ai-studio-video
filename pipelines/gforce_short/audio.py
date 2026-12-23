import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# "mystery" style (body-in-danger topic; last Short used wonder) (last Shorts: space 91 / life 41 / life 83 / mystery 73). Music nearly stops before "Nothing." (no air)
LEVELS = {'hook': 0.55, 'one': 0.6, 'three': 0.75, 'five': 0.6, 'nine': 0.9, 'twist': 1.0, 'end': 0.65}
# "space" style (last Short used mystery). Sound of the place: chalk taps on the board, a rising strain hum as G climbs,
# rocket roar, jet pass, sled rumble + hard stop, heartbeat in the grayout.
mus = render(tl, D, 'space', LEVELS, seed=24)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(24); sfx = np.zeros(n)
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
add(0.0, hit(0.3)); add(0.02, rumble(1.0, 0.06))
add(find('hook', 'live', 0.15), chime(0.08, 1568))
for sc in tl[1:]: add(sc['start'] + 0.03, whoosh(0.45, 0.07))
for k in ('one', 'three', 'five', 'nine', 'twist'):
    t0 = find(k, ' G', 0.0)
    for i in range(3): add(t0 + 0.1 + i * 0.09, chalk(0.07))
add(find('three', 'rocket', 0.0), rumble(2.5, 0.16))
f5 = [x for x in tl if x['key'] == 'five'][0]
for i in range(6): add(find('five', 'Blood', 0.0) + i * 0.55, heart(0.22))
add(f5['start'], hum(f5['dur'], 90, 60, 0.035))
add(find('nine', 'Then', -0.3), whoosh(1.0, 0.1)); add(find('nine', 'Fighter', 0.0), hum(2.5, 120, 200, 0.015))
add(find('twist', '1954', 0.2), rumble(2.0, 0.18)); add(find('twist', '1954', 2.0), hit(0.4))
add(find('twist', 'lived', 0.1), chime(0.09, 1568))
add(find('end', 'Five G', 0.0), chalk(0.08)); add(find('end', 'Or nine', 0.0), chalk(0.08))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
