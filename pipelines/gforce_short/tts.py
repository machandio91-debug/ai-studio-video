# Owner's cloned voice (CLAUDE.md, owner 20 Dec): narrator.speak once with all sentences. Style chosen in script/plan.
import re, json, sys, os, soundfile as sf, numpy as np
sys.path.insert(0, '../../studio_agent'); import narrator
exec(open('script.py').read())
STYLE = os.environ.get('NARRATOR_STYLE', 'hook'); TARGET_WPM = float(os.environ.get('TARGET_WPM', '175'))
ACC = narrator.pick_accent()  # 'us' = American accent in the owner's voice (owner 21 Dec, choice C)
SR = 24000; GAP = 0.22; LEAD = 0.05; TAIL = 0.2
items = []
for key, title, text in SCENES:
    sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9])', text) if s.strip()]
    items.append((key, title, sents))
# spoken text where the clone mumbles a word (captions keep the script text); checked by speech recognition
SAY = {}  # spoken variants are written straight into script.py (captions = what is said)
lines = [SAY.get(s, s) for _, _, ss in items for s in ss]
if '--only' in sys.argv:  # quick listen: first N lines only
    lines = lines[:int(sys.argv[sys.argv.index('--only') + 1])]
# per-line cache (local only, *.wav is gitignored): only new or changed lines are generated again
import hashlib; os.makedirs('linecache', exist_ok=True)
key = lambda x: os.path.join('linecache', hashlib.md5((ACC + '|' + STYLE + '|' + x).encode()).hexdigest()[:12] + '.wav')
RETAKE = set(os.environ.get('RETAKE', '').split('|')) - {''}  # "line text|line text" -> generate again
todo = [x for x in dict.fromkeys(lines) if not os.path.exists(key(x)) or x in RETAKE]
if todo:
    new, sr = narrator.speak('explainerwithmr', todo, style=STYLE, fmt='short')
    for x, w in zip(todo, new): sf.write(key(x), w, SR)
waves = [sf.read(key(x), dtype='float32')[0] for x in lines]
if '--only' in sys.argv:
    sf.write('hook_test.wav', np.concatenate([np.concatenate([w, np.zeros(int(0.2 * SR), np.float32)]) for w in waves]), SR); sys.exit()
def trim(a, thr=0.01):  # cut leading/trailing silence so pacing is tight
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0] - 1400): idx[-1] + 480] if len(idx) else a
words = sum(len(x.split()) for x in lines); speech = sum(len(trim(w)) for w in waves) / SR
fixed = len(items) * (LEAD + TAIL)
GAP = min(0.35, max(0.12, (words / TARGET_WPM * 60 - speech - fixed) / len(lines)))
print(f'speech {speech:.1f}s, raw {words / speech * 60:.0f} wpm, gap {GAP:.2f}s', flush=True)
sil = lambda s: np.zeros(int(s * SR), dtype=np.float32)
out = []; timeline = []; t = 0.0; wi = iter(waves)
for key, title, sents in items:
    sc = {'key': key, 'title': title, 'start': t, 'sents': []}
    out.append(sil(LEAD)); t += LEAD
    for s in sents:
        a = trim(next(wi).astype(np.float32))
        sc['sents'].append({'text': s, 'start': round(t - sc['start'], 3), 'end': round(t - sc['start'] + len(a) / SR, 3)})
        out.append(a); t += len(a) / SR
        out.append(sil(GAP)); t += GAP
    out.append(sil(TAIL)); t += TAIL
    sc['dur'] = round(t - sc['start'], 3); timeline.append(sc); print(key, sc['dur'], flush=True)
sf.write('narration.wav', np.concatenate(out), SR)
json.dump(timeline, open('timeline.json', 'w'), indent=1)
print('TOTAL', round(t, 1), 's,', round(words / t * 60), 'wpm, style', STYLE, 'accent', ACC)
