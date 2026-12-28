# Owner's cloned voice (CLAUDE.md, owner 20 Dec): narrator.speak once with all sentences. Style chosen in script/plan.
import re, json, sys, os, soundfile as sf, numpy as np
sys.path.insert(0, '../../studio_agent'); import narrator
exec(open('script.py').read())
STYLE = os.environ.get('NARRATOR_STYLE', 'hook')
SR = 24000; GAP = 0.22; LEAD = 0.05; TAIL = 0.2
items = []
for key, title, text in SCENES:
    sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z0-9])', text) if s.strip()]
    items.append((key, title, sents))
lines = [s for _, _, ss in items for s in ss]
if '--only' in sys.argv:  # quick listen: first N lines only
    lines = lines[:int(sys.argv[sys.argv.index('--only') + 1])]
import hashlib
os.makedirs('lines', exist_ok=True)  # per-line cache: only new/changed lines are voiced again
key = lambda l: os.path.join('lines', hashlib.md5(f'{STYLE}|{l}'.encode()).hexdigest()[:12] + '.wav')
todo = [l for l in dict.fromkeys(lines) if not os.path.exists(key(l))]
if todo:
    new_w, _ = narrator.speak('explainerwithmr', todo, style=STYLE, fmt='short')
    for l, w in zip(todo, new_w): sf.write(key(l), w, SR)
waves = [sf.read(key(l), dtype='float32')[0] for l in lines]
if '--only' in sys.argv:
    sf.write('hook_test.wav', np.concatenate([np.concatenate([w, np.zeros(int(0.2 * SR), np.float32)]) for w in waves]), SR); sys.exit()
def trim(a, thr=0.01):  # cut leading/trailing silence so pacing is tight
    idx = np.where(np.abs(a) > thr)[0]
    return a[max(0, idx[0] - 240): idx[-1] + 480] if len(idx) else a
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
print('TOTAL', round(t, 1), 's, style', STYLE)
