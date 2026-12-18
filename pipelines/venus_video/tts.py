import os, re, sys, json, soundfile as sf, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'studio_agent'))
import content_rules  # each channel has its own voice: CHANNEL=desertcropsworld python tts.py
VOICE = content_rules.voice_for(os.environ.get('CHANNEL', 'explainerwithmr'))
from kokoro_onnx import Kokoro
k = Kokoro('models/kokoro-v1.0.onnx', 'models/voices-v1.0.bin')
exec(open('script.py').read())
SR = 24000; GAP = 0.45; LEAD = 0.6; TAIL = 1.4
out = []; timeline = []; t = 0.0
sil = lambda s: np.zeros(int(s * SR), dtype=np.float32)
for key, title, text in SCENES:
    sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9])', text) if s.strip()]
    sc = {'key': key, 'title': title, 'start': t, 'sents': []}
    out.append(sil(LEAD)); t += LEAD
    for s in sents:
        a, sr = k.create(s, voice=VOICE, speed=0.92, lang='en-us'); a = a.astype(np.float32)
        sc['sents'].append({'text': s, 'start': round(t - sc['start'], 3), 'end': round(t - sc['start'] + len(a) / SR, 3)})
        out.append(a); t += len(a) / SR
        out.append(sil(GAP)); t += GAP
    out.append(sil(TAIL)); t += TAIL
    sc['dur'] = round(t - sc['start'], 3); timeline.append(sc); print(key, sc['dur'], flush=True)
sf.write('narration.wav', np.concatenate(out), SR)
json.dump(timeline, open('timeline.json', 'w'), indent=1)
print('TOTAL', round(t / 60, 2), 'min')
