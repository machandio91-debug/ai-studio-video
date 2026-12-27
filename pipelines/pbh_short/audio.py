import numpy as np, json, sys
sys.path.insert(0, '../../channel-plan/tools'); from explainer_music import render, write_wav, SR
tl = json.load(open('timeline.json')); D = tl[-1]['start'] + tl[-1]['dur'] + 1; n = int(SR * D)
# Music: "mystery" seed 28 (last Shorts: space #27, wonder #26, life #25). Sound of the place: a lab-notebook room (pen scratch,
# page rustle), a heavy weight thud on frame 0, a whoosh-zip for the black hole, a bullet crack, stretchy creaks for the brain cells.
LEVELS = {'hook': 0.6, 'light': 0.5, 'shot': 0.85, 'brain': 1.0, 'rare': 0.55, 'end': 0.65}
mus = render(tl, D, 'mystery', LEVELS, seed=28)[:n]
if len(mus) < n: mus = np.vstack([mus, np.zeros((n - len(mus), 2))])
rng = np.random.default_rng(26); sfx = np.zeros(n)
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
sc = {x['key']: x for x in tl}
add(0.0, hit(0.45)); add(0.0, rumble(1.2, 0.2))
add(find('hook', 'nothing', 0.1), zip_(0.6, 0.09)); add(find('hook', 'black hole', 0.2), chime(0.05, 1319))
for x in tl[1:]: add(x['start'] + 0.03, whoosh(0.45, 0.07))
add(sc['light']['start'] + 0.3, zip_(0.9, 0.06)); add(find('light', 'never', 0.0), tick(0.06))
add(find('shot', 'gravity', 0.0), rumble(1.0, 0.2)); add(find('shot', 'rifle', 0.3), crack(0.35)); add(find('shot', 'rifle', 0.3), hit(0.3))
for i in range(5): add(find('brain', 'pull', 0.0) + i * 0.3, hum(0.5, 120 + 30 * i, 80 + 30 * i, 0.03))
add(sc['rare']['start'] + 0.1, scratch(1.4, 0.025)); add(find('rare', 'never', 0.0), chime(0.06, 1047))
add(find('end', 'Bullet', 0.0), chime(0.07, 1568))
sfx = np.clip(sfx, -0.95, 0.95)
write_wav('music.wav', mus); write_wav('sfx.wav', np.stack([sfx, sfx], 1)); print('ok', round(D, 1))
