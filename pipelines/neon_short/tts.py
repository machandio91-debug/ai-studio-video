"""Neon Pulse 2D audio: python pipelines/neon_short/tts.py <topic folder>
script.py -> remotion/public/neon_<topic>/ narration.mp3, sfx.mp3, music.mp3, timeline.json (own Kokoro voice via narrator)."""
import json, os, subprocess, sys, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
sys.path.insert(0, os.path.join(ROOT, 'studio_agent'))
import narrator
topic = sys.argv[1]; g = {}; exec(open(f'{HERE}/{topic}/script.py').read(), g)
out = f'{ROOT}/remotion/public/neon_{topic}'; os.makedirs(out, exist_ok=True)
SR = 24000; GAP = g.get('GAP', 0.12); TAIL = g.get('TAIL', 0.18)   # a long (16:9) breathes more
waves = iter(narrator.speak('neonpulse2d', [s for _, _, ss in g['SCENES'] for s in ss], kokoro_speed=g.get('SPEED', 1.0))[0])


def trim(a):  # tight pacing: cut silence at both ends, keep 30 ms
    i = np.where(np.abs(a) > 0.012)[0]
    return a[max(0, i[0] - 720):i[-1] + 1200]


buf, tl, t = [], [], 0.0
for key, tone, ss in g['SCENES']:
    sc = {'key': key, 'title': tone, 'start': round(t, 3), 'sents': []}; t0 = t
    for s in ss:
        a = trim(next(waves)); d = len(a) / SR
        sc['sents'].append({'text': s, 'start': round(t - t0, 3), 'end': round(t - t0 + d, 3)})
        buf += [a, np.zeros(int(GAP * SR), np.float32)]; t += d + int(GAP * SR) / SR
    buf.append(np.zeros(int(TAIL * SR), np.float32)); t += int(TAIL * SR) / SR
    sc['dur'] = round(t - t0, 3); tl.append(sc)
if g.get('HOLD'):
    buf.append(np.zeros(int(g['HOLD'] * SR), np.float32)); t += g['HOLD']; tl[-1]['dur'] = round(tl[-1]['dur'] + g['HOLD'], 3)
nar = np.concatenate(buf); n = len(nar)
rng = np.random.default_rng(3); T = lambda d: np.arange(int(d * SR)) / SR


def snd(k):
    if k == 'boom':
        x = T(.7); return .8 * np.sin(2 * np.pi * (45 * x + 40 * (1 - np.exp(-9 * x)) / 9 * 2)) * np.exp(-5 * x)
    if k == 'buzz':
        x = T(.35); return .22 * np.sign(np.sin(2 * np.pi * 110 * x)) * np.minimum(1, (.35 - x) * 20) * np.minimum(1, x * 80)
    if k == 'tick':
        x = T(.06); return .5 * np.sin(2 * np.pi * 1800 * x) * np.exp(-80 * x)
    if k == 'chime':
        x = T(1.1); return .22 * sum(np.sin(2 * np.pi * f * x) * np.exp(-(4 + i) * x) for i, f in enumerate((880, 1318.5, 1760)))
    x = T(.45); w = np.convolve(rng.normal(size=len(x)), np.ones(12) / 12, 'same')  # whoosh
    return .7 * w * np.sin(np.pi * x / .45) ** 2


fx = np.zeros(n + SR * 2); starts = {s['key']: s['start'] for s in tl}
for key, at, k in g['SFX']:
    a = snd(k); i = int((starts[key] + at) * SR); fx[i:i + len(a)] += a
for name, a in (('narration', nar), ('sfx', fx[:n])):
    sf.write(f'/tmp/{name}.wav', np.clip(a, -1, 1), SR)
    af = ['-af', 'loudnorm=I=-15:TP=-1.5:LRA=7'] if name == 'narration' else []
    subprocess.check_call(['ffmpeg', '-y', '-v', 'error', '-i', f'/tmp/{name}.wav', *af, '-ar', '44100', '-b:a', '192k', f'{out}/{name}.mp3'])
subprocess.check_call([sys.executable, f'{ROOT}/night_studio/make_music.py', f'{out}/music.mp3', '--seconds', str(int(t) + 2), '--style', g['MUSIC']])
json.dump(tl, open(f'{out}/timeline.json', 'w'), indent=1); print('TOTAL', round(t, 2), 's', [(s['key'], s['start'], s['dur']) for s in tl])
