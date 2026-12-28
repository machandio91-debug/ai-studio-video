import re, json, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
k = Kokoro('models/kokoro-v1.0.onnx', 'models/voices-v1.0.bin')
exec(open('script.py').read())
SR = 24000; GAP = 0.25; LEAD = 0.12; TAIL = 0.22
out = []; timeline = []; t = 0.0
sil = lambda s: np.zeros(int(s * SR), dtype=np.float32)
for key, title, text in SCENES:
    sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9])', text) if s.strip()]
    sc = {'key': key, 'title': title, 'start': t, 'sents': []}
    out.append(sil(LEAD)); t += LEAD
    for s in sents:
        a, sr = k.create(s, voice='am_michael', speed=0.92, lang='en-us'); a = a.astype(np.float32)
        sc['sents'].append({'text': s, 'start': round(t - sc['start'], 3), 'end': round(t - sc['start'] + len(a) / SR, 3)})
        out.append(a); t += len(a) / SR
        out.append(sil(GAP)); t += GAP
    out.append(sil(TAIL)); t += TAIL
    sc['dur'] = round(t - sc['start'], 3); timeline.append(sc); print(key, sc['dur'], flush=True)
sf.write('narration.wav', np.concatenate(out), SR)
json.dump(timeline, open('timeline.json', 'w'), indent=1)
print('TOTAL', round(t / 60, 2), 'min')
