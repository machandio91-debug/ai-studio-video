import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# Music: "wonder" seed 30 (last Shorts: mystery #29 and #28, space #27). Sound of the place: suit hiss + heartbeat, station hum,
# orbit whoosh, 16 rising sunrise chimes, thinning air, a fire roar for the re-entry.
LEVELS = {'hook': 0.75, 'grav': 0.5, 'speed': 0.75, 'laps': 0.8, 'air': 0.4, 'real': 0.75, 'burn': 1.0, 'cta': 0.6}
mus = render(tl, D, 'wonder', LEVELS, seed=30)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(30); sfx = np.zeros(n)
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
def bub(amp=0.05): tt = np.arange(int(0.12 * SR)) / SR; f = 500 + 900 * tt / 0.12; return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 25)
def tick(amp=0.05): tt = np.arange(int(0.05 * SR)) / SR; return amp * np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 90)
def ring(dur=1.4, amp=0.03, f=4200): tt = np.arange(int(dur * SR)) / SR; return amp * np.sin(2 * np.pi * f * tt) * np.minimum(tt / 0.05, 1) * np.exp(-tt * 1.5)
def zip_(dur=0.5, amp=0.08): tt = np.arange(int(dur * SR)) / SR; f = np.linspace(2400, 300, len(tt)); return amp * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dur)
def crack(amp=0.35): tt = np.arange(int(0.25 * SR)) / SR; return amp * rng.standard_normal(len(tt)) * np.exp(-tt * 40)
def scratch(dur=0.6, amp=0.03): tt = np.arange(int(dur * SR)) / SR; nz = rng.standard_normal(len(tt)); return amp * nz * (0.5 + 0.5 * np.sign(np.sin(tt * 40)))
def sizzle(dur, amp=0.03): tt = np.arange(int(dur * SR)) / SR; nz = rng.standard_normal(len(tt)); nz = nz - np.convolve(nz, np.ones(6) / 6, 'same'); return amp * nz * (0.6 + 0.4 * (rng.random(len(tt)) > 0.97)) * np.sin(np.pi * tt / dur) ** 0.3
def ding(amp=0.08): return chime(amp, 2093) + chime(amp * 0.6, 2637)
sc = {x['key']: x for x in tl}
add(0.0, hit(0.45)); add(0.0, zip_(0.7, 0.09)); add(0.1, hum(3.5, 90, 70, 0.05))
for i in range(12): add(find('hook', 'two hundred', i * 0.085), tick(0.05))      # day counter rolls
add(find('hook', 'never', 0.0), whoosh(0.35, 0.1)); add(find('hook', 'never', 0.25), hit(0.35))
for x in tl[1:]: add(x['start'] + 0.02, whoosh(0.45, 0.07))
add(sc['grav']['start'] + 0.1, hum(sc['grav']['dur'] - 0.2, 110, 110, 0.03)); add(find('grav', 'No', 0.0), hit(0.25)); add(find('grav', 'still', 0.1), hum(0.7, 120, 320, 0.06))
add(sc['speed']['start'] + 0.1, wind(sc['speed']['dur'] - 0.2, 0.05)); add(find('speed', 'You fall', 0.0), zip_(0.8, 0.06))
for i in range(16): add(find('laps', 'Sixteen', i * 0.075), chime(0.03, 880 * 2 ** (i / 12)))
for i in range(3): add(sc['air']['start'] + 0.2 + i * 0.65, heart(0.35 - i * 0.07)); add(sc['air']['start'] + 0.4 + i * 0.65, heart(0.2 - i * 0.05))
add(sc['air']['start'] + 0.1, sizzle(1.4, 0.02))
add(sc['real']['start'] + 0.1, hit(0.3)); add(sc['real']['start'] + 0.6, whoosh(0.9, 0.08))
for i in range(20): add(find('real', 'really', 0.4 + i * 0.1), tick(0.035))
add(sc['burn']['start'] + 0.1, rumble(2.4, 0.3)); add(sc['burn']['start'] + 0.1, sizzle(2.0, 0.04)); add(sc['burn']['start'] + 1.6, chime(0.06, 1568))
add(sc['cta']['start'] + 0.15, hit(0.2)); add(sc['cta']['start'] + 0.2, chime(0.05, 1319))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
