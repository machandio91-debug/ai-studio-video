# Air long narration in the OWNER'S CLONED VOICE (owner 21 Dec: redo the long in my voice, delivered like the reference creator).
# Delivery matched to the vidIQ reference (Delta, "What If the Human Population Never Stopped Growing?"): ~113-120 wpm,
# ~11-word sentences, a clear pause after each sentence -> style 'calm' + gaps tuned so the whole read lands near TARGET_WPM.
# Pace only; the voice is always the owner's own. Lines are cached in linecache/ (gitignored); RETAKE="line|line" redoes lines.
import re, json, sys, os, hashlib, soundfile as sf, numpy as np
sys.path.insert(0, '../../studio_agent'); import narrator
exec(open('script.py').read())
STYLE = os.environ.get('NARRATOR_STYLE', 'calm'); TARGET_WPM = float(os.environ.get('TARGET_WPM', '120'))
ACC = narrator.pick_accent()  # 'us' = American accent in the owner's voice (owner 21 Dec, choice C)
SR = 24000; LEAD = 0.6; TAIL = 1.1
items = [(k, ti, [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9])', tx) if s.strip()]) for k, ti, tx in SCENES]
SAY = {}
lines = [SAY.get(s, s) for _, _, ss in items for s in ss]
os.makedirs('linecache', exist_ok=True)
key = lambda x: os.path.join('linecache', hashlib.md5((ACC + '|' + STYLE + '|' + x).encode()).hexdigest()[:12] + '.wav')
RETAKE = set(os.environ.get('RETAKE', '').split('|')) - {''}
todo = [x for x in dict.fromkeys(lines) if not os.path.exists(key(x)) or x in RETAKE]
print('lines', len(lines), 'to make', len(todo), flush=True)
for b in range(0, len(todo), 8):              # small batches, saved as they finish (a crash loses at most 8 lines)
    part = todo[b:b + 8]
    new, sr = narrator.speak('explainerwithmr', part, style=STYLE, fmt='long')
    for x, a in zip(part, new): sf.write(key(x), np.asarray(a, dtype=np.float32), SR)
    print(f'saved {min(b + 8, len(todo))}/{len(todo)}', flush=True)
def trim(a, thr=0.01):
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0] - 1400): idx[-1] + 2000] if len(idx) else a
waves = [trim(sf.read(key(x), dtype='float32')[0]) for x in lines]
words = sum(len(re.sub(r'[^\w\s]', '', x).split()) for x in lines)
speech = sum(len(a) for a in waves) / SR
fixed = LEAD * len(items) + TAIL * len(items)
GAP = min(1.25, max(0.28, (words / TARGET_WPM * 60 - speech - fixed) / max(1, len(lines) - len(items))))
print(f'speech {speech:.0f}s, raw {words / speech * 60:.0f} wpm, gap {GAP:.2f}s', flush=True)
sil = lambda s: np.zeros(int(s * SR), dtype=np.float32)
out = []; timeline = []; t = 0.0; i = 0
for k, ti, ss in items:
    sc = {'key': k, 'title': ti, 'start': t, 'sents': []}
    out.append(sil(LEAD)); t += LEAD
    for j, s in enumerate(ss):
        a = waves[i]; i += 1
        sc['sents'].append({'text': s, 'start': round(t - sc['start'], 3), 'end': round(t - sc['start'] + len(a) / SR, 3)})
        out.append(a); t += len(a) / SR
        if j < len(ss) - 1: out.append(sil(GAP)); t += GAP
    out.append(sil(TAIL)); t += TAIL
    sc['dur'] = round(t - sc['start'], 3); timeline.append(sc)
sf.write('narration.wav', np.concatenate(out), SR)
json.dump(timeline, open('timeline.json', 'w'), indent=1)
print('TOTAL', round(t / 60, 2), 'min,', round(words / t * 60), 'wpm, style', STYLE, 'accent', ACC)
