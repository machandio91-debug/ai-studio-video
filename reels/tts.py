"""Narration for a reel folder: python reels/tts.py reels/<name> [page] [style]  -> timeline.json + narration.wav

Owner 21 Dec 2026: every Facebook Page Reel is narrated in the OWNER'S OWN cloned voice (studio_agent/narrator.py),
because facebook_pages.json has "voice_clone" for all 3 Pages. script.py must set PAGE = '1' | '2' | '3'
(or pass it as the 2nd argument). Style: STYLE in script.py or 3rd argument: hook (default) / calm / suspense.
If the clone is not set up, narrator stops with the setup steps: never fall back to Kokoro for these Pages.
A Page without voice_clone keeps its Kokoro VOICE from script.py.
"""
import os, re, sys, json, soundfile as sf, numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'studio_agent'))
import narrator
d = sys.argv[1]
g = {}; exec(open(f'{d}/script.py').read(), g)
page = str(sys.argv[2] if len(sys.argv) > 2 else g.get('PAGE', '')).strip()
if page not in ('1', '2', '3'):
    raise SystemExit("Set PAGE = '1' | '2' | '3' in script.py (or pass it): it picks the Page's narrator voice.")
style = sys.argv[3] if len(sys.argv) > 3 else g.get('STYLE')
SR = 24000; GAP = 0.35; LEAD = 0.3; TAIL = 0.5
split = lambda text: [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9])', text) if s.strip()]
lines = [s for _, _, text in g['SCENES'] for s in split(text)]
if narrator.clone_name(f'fb{page}'):
    waves, _ = narrator.speak(f'fb{page}', lines, style=style, fmt='short')  # owner's cloned voice, model loads once
    print('voice: owner clone, style', narrator.pick_style(style, 'short'))
else:
    from kokoro_onnx import Kokoro
    M = os.path.expanduser('~/.cache/kokoro'); k = Kokoro(f'{M}/kokoro-v1.0.onnx', f'{M}/voices-v1.0.bin')
    v = g['VOICE']
    waves = [k.create(s, voice=v, speed=1.0, lang='en-gb' if v.startswith('b') else 'en-us')[0] for s in lines]
    print('voice: kokoro', v)
audio = iter(waves)
out, timeline, t = [], [], 0.0
sil = lambda s: np.zeros(int(s * SR), dtype=np.float32)
for key, title, text in g['SCENES']:
    sc = {'key': key, 'title': title, 'start': t, 'sents': []}
    out.append(sil(LEAD)); t += LEAD
    for s in split(text):
        a = next(audio).astype(np.float32)
        sc['sents'].append({'text': s, 'start': round(t - sc['start'], 3), 'end': round(t - sc['start'] + len(a) / SR, 3)})
        out.append(a); t += len(a) / SR; out.append(sil(GAP)); t += GAP
    out.append(sil(TAIL)); t += TAIL
    sc['dur'] = round(t - sc['start'], 3); timeline.append(sc)
sf.write(f'{d}/narration.wav', np.concatenate(out), SR)
json.dump(timeline, open(f'{d}/timeline.json', 'w'), indent=1)
print(d, 'TOTAL', round(t, 1), 's')
