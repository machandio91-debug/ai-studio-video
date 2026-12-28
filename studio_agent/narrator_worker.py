"""Runs inside the narrator venv (Chatterbox, MIT). Called by narrator.py, not by hand.

  pick <full.wav> <out.json> <cand1.wav> [cand2.wav ...]   -> which reference sounds most like the full recording
  say  <ref.wav> <lines.json> <outdir> [exaggeration] [cfg] -> one wav per line (24 kHz)
  vc   <ref.wav> <lines.json> <srcdir> <outdir>             -> American source lines (srcdir/0000.wav...) turned into the ref voice
"""
import json, os, sys
import difflib, re
import numpy as np, librosa, soundfile as sf, torch
from chatterbox.tts import ChatterboxTTS
from faster_whisper import WhisperModel

torch.manual_seed(7)
DEV = 'cuda' if torch.cuda.is_available() else 'cpu'
M = None if sys.argv[1] == 'vc' else ChatterboxTTS.from_pretrained(device=DEV)
TEST = "Imagine standing in a desert at night. Every star above you has already changed, and here is the strange reason why."


def spk(wav, sr):
    w = librosa.resample(wav, orig_sr=sr, target_sr=16000)
    chunks = [w[i:i + 16000 * 5] for i in range(0, max(1, len(w) - 16000 * 2), 16000 * 5)]
    e = M.ve.embeds_from_wavs([c for c in chunks if len(c) > 16000 * 2] or [w], sample_rate=16000, as_spk=True)
    return e / np.linalg.norm(e)


ASR = WhisperModel('base.en', device='cpu', compute_type='int8')  # MIT; checks every line was said right
NUM = dict(zip('0 1 2 3 4 5 6 7 8 9 10 11 12 20 100 1000'.split(),
               'zero one two three four five six seven eight nine ten eleven twelve twenty hundred thousand'.split()))


def words(t):
    return [NUM.get(x, x) for x in re.findall(r"[a-z0-9']+", t.lower().replace(',', ''))]


def heard_ok(w, text, sr=None):
    segs, _ = ASR.transcribe(librosa.resample(w, orig_sr=sr or M.sr, target_sr=16000), language='en')
    return difflib.SequenceMatcher(None, words(text), words(' '.join(s.text for s in segs))).ratio()


def gen(text, ex, cfg, tries=3):
    """One line, checked by speech recognition; up to 3 takes, keeps the best one."""
    best, best_r = None, -1
    for _ in range(tries):
        raw = M.generate(text, exaggeration=ex, cfg_weight=cfg).squeeze(0).numpy()
        _, (a, b) = librosa.effects.trim(raw, top_db=50)
        pad = int(0.08 * M.sr)  # keep soft first sounds ("wh", "h")
        w = raw[max(0, a - pad):min(len(raw), b + pad)]
        r = heard_ok(w, text) if len(w) / M.sr <= 1.5 + 0.11 * len(text) else 0  # rambling take = bad
        if r > best_r:
            best, best_r = w, r
        if r >= 0.9:
            break
    if best_r < 0.9:
        print(f'  WARNING: best take only {best_r:.2f} match: listen to "{text[:50]}"', flush=True)
    return best


cmd = sys.argv[1]
if cmd == 'pick':
    full, out, cands = sys.argv[2], sys.argv[3], sys.argv[4:]
    fw, fsr = librosa.load(full, sr=None)
    target = spk(fw, fsr)
    scores = {}
    for c in cands:
        M.prepare_conditionals(c, exaggeration=0.5)
        w = gen(TEST, 0.5, 0.5)
        scores[c] = float(np.dot(spk(w, M.sr), target))
        print(os.path.basename(c), round(scores[c], 4), flush=True)
    json.dump(scores, open(out, 'w'), indent=1)
elif cmd == 'say':
    ref, lines, outdir = sys.argv[2], json.load(open(sys.argv[3])), sys.argv[4]
    ex = float(sys.argv[5]) if len(sys.argv) > 5 else 0.5
    cfg = float(sys.argv[6]) if len(sys.argv) > 6 else 0.5
    M.prepare_conditionals(ref, exaggeration=ex)
    os.makedirs(outdir, exist_ok=True)
    for i, t in enumerate(lines):
        sf.write(os.path.join(outdir, f'{i:04d}.wav'), gen(t, ex, cfg), M.sr)
        print(f'line {i + 1}/{len(lines)}', flush=True)
elif cmd == 'vc':
    from chatterbox.vc import ChatterboxVC
    ref, lines, src, outdir = sys.argv[2], json.load(open(sys.argv[3])), sys.argv[4], sys.argv[5]
    VC = ChatterboxVC.from_pretrained(device=DEV)
    VC.set_target_voice(ref)
    os.makedirs(outdir, exist_ok=True)
    for i, t in enumerate(lines):
        raw = VC.generate(os.path.join(src, f'{i:04d}.wav')).squeeze(0).numpy()
        _, (a, b) = librosa.effects.trim(raw, top_db=50)
        pad = int(0.08 * VC.sr)
        w = raw[max(0, a - pad):min(len(raw), b + pad)]
        r = heard_ok(w, t, VC.sr)
        if r < 0.9:
            print(f'  WARNING: best take only {r:.2f} match: listen to "{t[:50]}"', flush=True)
        sf.write(os.path.join(outdir, f'{i:04d}.wav'), w, VC.sr)
        print(f'line {i + 1}/{len(lines)}', flush=True)
