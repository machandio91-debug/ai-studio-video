"""Kokoro narration for a reel folder: python reels/tts.py reels/<name>  -> timeline.json + narration.wav"""
import os, re, sys, json, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
d = sys.argv[1]
M = os.path.expanduser('~/.cache/kokoro')
k = Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin')
g = {}; exec(open(f'{d}/script.py').read(), g)
SR = 24000; GAP = 0.35; LEAD = 0.3; TAIL = 0.5
out, timeline, t = [], [], 0.0
sil = lambda s: np.zeros(int(s * SR), dtype=np.float32)
for key, title, text in g['SCENES']:
    sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9])', text) if s.strip()]
    sc = {'key': key, 'title': title, 'start': t, 'sents': []}
    out.append(sil(LEAD)); t += LEAD
    for s in sents:
        a, _ = k.create(s, voice=g['VOICE'], speed=1.0, lang='en-us' if not g['VOICE'].startswith('b') else 'en-gb')
        a = a.astype(np.float32)
        sc['sents'].append({'text': s, 'start': round(t - sc['start'], 3), 'end': round(t - sc['start'] + len(a) / SR, 3)})
        out.append(a); t += len(a) / SR; out.append(sil(GAP)); t += GAP
    out.append(sil(TAIL)); t += TAIL
    sc['dur'] = round(t - sc['start'], 3); timeline.append(sc)
sf.write(f'{d}/narration.wav', np.concatenate(out), SR)
json.dump(timeline, open(f'{d}/timeline.json', 'w'), indent=1)
print(d, 'TOTAL', round(t, 1), 's')
