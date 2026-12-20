import os, re, sys, json, soundfile as sf, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'studio_agent'))
import narrator  # each channel's own narrator (explainerwithmr = owner's cloned voice): CHANNEL=desertcropsworld python tts.py
CHANNEL = os.environ.get('CHANNEL', 'explainerwithmr')
STYLE = os.environ.get('NARRATOR_STYLE')  # hook / calm / suspense (cloned voice only); default by FORMAT
FORMAT = os.environ.get('FORMAT', 'long')
exec(open('script.py').read())
SR = 24000; GAP = 0.45; LEAD = 0.6; TAIL = 1.4
out = []; timeline = []; t = 0.0
sil = lambda s: np.zeros(int(s * SR), dtype=np.float32)
split = lambda text: [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9])', text) if s.strip()]
audio = iter(narrator.speak(CHANNEL, [s for _, _, text in SCENES for s in split(text)], style=STYLE, fmt=FORMAT)[0])  # model loads once
for key, title, text in SCENES:
    sents = split(text)
    sc = {'key': key, 'title': title, 'start': t, 'sents': []}
    out.append(sil(LEAD)); t += LEAD
    for s in sents:
        a = next(audio)
        sc['sents'].append({'text': s, 'start': round(t - sc['start'], 3), 'end': round(t - sc['start'] + len(a) / SR, 3)})
        out.append(a); t += len(a) / SR
        out.append(sil(GAP)); t += GAP
    out.append(sil(TAIL)); t += TAIL
    sc['dur'] = round(t - sc['start'], 3); timeline.append(sc); print(key, sc['dur'], flush=True)
sf.write('narration.wav', np.concatenate(out), SR)
json.dump(timeline, open('timeline.json', 'w'), indent=1)
print('TOTAL', round(t / 60, 2), 'min')
