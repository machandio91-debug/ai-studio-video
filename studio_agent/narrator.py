"""Cloned narrator voice for channels that have "voice_clone" in channels.json (now: @explainerwithmr = the owner's own voice)
and for Facebook Pages with "voice_clone" in facebook_pages.json (all 3 Pages, owner 21 Dec 2026; channel name 'fb1'..'fb3').

Free and commercial-safe: Chatterbox TTS (MIT, Resemble AI) + faster-whisper (MIT) to check every line was said right. Runs on CPU (about 8 s of work per 1 s of speech) or a GPU.

PRIVACY: this repo is PUBLIC. The owner's voice recording is NEVER committed. It lives in the owner's Google Drive
(file "clone k liye.mp3", id below) and in a local cache (~/.cache/voice_clone/). Never upload it anywhere else.

In a new chat (one time, ~5 min):
  1. Download the Drive file with the Google Drive connector (download_file_content, id DRIVE_FILE_ID).
  2. python studio_agent/narrator.py setup <downloaded.mp3>        # cleans it, picks the best 10-12 s, makes the venv
In a video's tts.py (works for EVERY channel: clone where set, the channel's Kokoro voice otherwise):
  import narrator; waves, sr = narrator.speak(CHANNEL, ['First sentence.', 'Second one.'])
Delivery style (same voice): narrator.speak(..., style='hook'|'calm'|'suspense', fmt='short'|'long') or env NARRATOR_STYLE.
  Pick it from the vidIQ winner you studied: fast/excited -> hook, slow/dramatic/mystery -> suspense, teaching -> calm.
  Not sure: Shorts = hook, longs = calm. Write the choice in the research log line.
American accent (owner, 21 Dec 2026, picked sample "C"): ACCENT = 'us' (default). Each line is first spoken by an
  American Kokoro voice (US_SOURCE, Apache-2.0), then Chatterbox voice conversion (ChatterboxVC, MIT) turns it into the
  OWNER'S voice: American pronunciation and rhythm, the owner's timbre. Still the owner's cloned voice, never plain Kokoro.
  ACCENT 'own' (env NARRATOR_ACCENT=own) = the older direct clone, which keeps the recording's own accent.
Quick test:
  python studio_agent/narrator.py say explainerwithmr "Hello from the cloned voice." out.wav suspense
"""
import json, os, subprocess, sys, tempfile

import numpy as np
import soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.expanduser('~/.cache/voice_clone')
VENV = os.path.expanduser('~/.cache/narrator-venv')
PY = os.path.join(VENV, 'bin', 'python')
WORKER = os.path.join(HERE, 'narrator_worker.py')
DRIVE_FILE_ID = '1ohy_qzIQjRj_PsjQX8250zlo-GHrdeGH'  # owner's private Drive file; useless without their Google login
SR = 24000

# Delivery styles: same voice (the owner's), different energy / pace. Pick the one that matches the vidIQ winner's
# delivery (roadmap step 4). Never copy the reference creator's voice: only how fast / how energetic.
STYLES = {
    'hook':     dict(exaggeration=0.7, cfg_weight=0.3, tempo=1.06),  # Shorts, fast punchy openings, energetic winners
    'calm':     dict(exaggeration=0.4, cfg_weight=0.5, tempo=1.0),   # long explainers, teaching tone
    'suspense': dict(exaggeration=0.55, cfg_weight=0.4, tempo=0.94), # "What if" drama, slow, deeper
}
DEFAULT_STYLE = {'short': 'hook', 'long': 'calm'}

# American accent: an American Kokoro voice says the line, then it is converted into the owner's voice.
ACCENT = 'us'
US_SOURCE = 'am_michael'
US_SPEED = {'hook': 1.08, 'calm': 0.95, 'suspense': 0.88}  # Kokoro pace per delivery style


def pick_accent():
    a = os.environ.get('NARRATOR_ACCENT') or ACCENT
    if a not in ('us', 'own'):
        raise SystemExit(f'unknown NARRATOR_ACCENT {a!r}: use us or own')
    return a


def pick_style(style=None, fmt='short'):
    """style name, else env NARRATOR_STYLE, else the format's default."""
    s = style or os.environ.get('NARRATOR_STYLE') or DEFAULT_STYLE.get(fmt, 'hook')
    if s not in STYLES:
        raise SystemExit(f'unknown narrator style {s!r}: use one of {sorted(STYLES)}')
    return s


def _tempo(a, t):
    if abs(t - 1) < 0.005:
        return a
    with tempfile.TemporaryDirectory() as td:
        i, o = os.path.join(td, 'i.wav'), os.path.join(td, 'o.wav')
        sf.write(i, a, SR); _ff('-i', i, '-af', f'atempo={t}', o)
        return sf.read(o, dtype='float32')[0]


def clone_name(channel):
    """'explainerwithmr' etc. from channels.json; Facebook Pages as 'fb1' / 'fb2' / 'fb3' from facebook_pages.json."""
    if channel.startswith('fb') and channel[2:].isdigit():
        return json.load(open(os.path.join(HERE, 'facebook_pages.json')))[channel[2:]].get('voice_clone')
    return json.load(open(os.path.join(HERE, 'channels.json')))['channels'][channel].get('voice_clone')


def ref_path(name):
    return os.path.join(CACHE, f'{name}.wav')


def ensure_env():
    if os.path.exists(PY):
        return
    print('Creating the narrator venv (Chatterbox, ~4 GB, one time)...', flush=True)
    subprocess.check_call([sys.executable, '-m', 'venv', VENV])
    subprocess.check_call([PY, '-m', 'pip', 'install', '-q', 'chatterbox-tts', 'setuptools<81', 'faster-whisper'])


def _ff(*a):
    subprocess.check_call(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *a])


def setup(src, name='mr'):
    """Clean the owner's recording and keep the 12 s window that clones best."""
    ensure_env()
    os.makedirs(CACHE, exist_ok=True)
    full = os.path.join(CACHE, f'{name}_full.wav')
    _ff('-i', src, '-ac', '1', '-ar', str(SR), '-af', 'highpass=f=70,afftdn=nf=-30,loudnorm=I=-18:TP=-2', full)
    w, sr = sf.read(full)
    win, hop = 12 * sr, 2 * sr
    sec = lambda a: np.array([np.sqrt(np.mean(a[i:i + sr] ** 2) + 1e-12) for i in range(0, len(a) - sr + 1, sr)])
    cands = []
    for st in range(0, len(w) - win, hop):
        r = 20 * np.log10(sec(w[st:st + win]))
        cands.append((np.std(r) - 0.3 * np.mean(r), st))  # steady speech, few long pauses
    cands = sorted(cands)[:4]
    paths = []
    with tempfile.TemporaryDirectory() as td:
        for _, st in cands:
            p = os.path.join(CACHE, f'{name}_cand_{st // sr}s.wav')
            sf.write(p, w[st:st + win], sr); paths.append(p)
        out = os.path.join(td, 'scores.json')
        subprocess.check_call([PY, '-I', WORKER, 'pick', full, out, *paths])
        scores = json.load(open(out))
    best = max(scores, key=scores.get)
    os.replace(best, ref_path(name))
    for p in paths:
        if os.path.exists(p):
            os.remove(p)
    print('reference:', ref_path(name), 'similarity', round(scores[best], 4))


def _kokoro():
    from kokoro_onnx import Kokoro
    root = os.path.join(HERE, '..')
    model = next(p for p in ('models/kokoro-v1.0.onnx', os.path.join(root, 'models/kokoro-v1.0.onnx'),
                             os.path.expanduser('~/.cache/kokoro/kokoro-v1.0.onnx')) if os.path.exists(p))
    return Kokoro(model, model.replace('kokoro-v1.0.onnx', 'voices-v1.0.bin'))


def speak_lines(channel, lines, style=None, fmt='short'):
    """List of sentences -> (list of float32 arrays at 24 kHz, 24000). Model loads once for all lines."""
    sname = pick_style(style, fmt)
    st = STYLES[sname]
    exaggeration, cfg_weight = st['exaggeration'], st['cfg_weight']
    name = clone_name(channel)
    if not name:
        raise SystemExit(f'{channel} has no voice_clone in channels.json: use its Kokoro voice (content_rules.voice_for)')
    ref = ref_path(name)
    if not os.path.exists(ref):
        raise SystemExit(f'No reference voice at {ref}. Download Drive file {DRIVE_FILE_ID} with the Google Drive '
                         f'connector, then: python studio_agent/narrator.py setup <file.mp3>. Do NOT fall back to Kokoro.')
    ensure_env()
    with tempfile.TemporaryDirectory() as td:
        lj = os.path.join(td, 'lines.json'); json.dump(list(lines), open(lj, 'w'))
        if pick_accent() == 'us':
            k = _kokoro()
            src = os.path.join(td, 'src'); os.makedirs(src)
            for i, t in enumerate(lines):
                a, ksr = k.create(t, voice=US_SOURCE, speed=US_SPEED[sname], lang='en-us')
                sf.write(os.path.join(src, f'{i:04d}.wav'), a, ksr)
            subprocess.check_call([PY, '-I', WORKER, 'vc', ref, lj, src, td])
            st = dict(st, tempo=1.0)  # pace already set by US_SPEED
        else:
            subprocess.check_call([PY, '-I', WORKER, 'say', ref, lj, td, str(exaggeration), str(cfg_weight)])
        out = []
        for i in range(len(lines)):
            a, sr = sf.read(os.path.join(td, f'{i:04d}.wav'), dtype='float32')
            out.append(_tempo(a, st['tempo']))
    return out, SR


def speak(channel, lines, kokoro_speed=0.92, style=None, fmt='short'):
    """THE function for every tts.py: the channel's own narrator, whatever it is.
    voice_clone set (explainerwithmr) -> the owner's cloned voice in a delivery style
    ('hook' / 'calm' / 'suspense'; default hook for Shorts, calm for longs); else the channel's Kokoro voice."""
    if clone_name(channel):
        return speak_lines(channel, lines, style, fmt)
    import content_rules
    k = _kokoro()
    v = content_rules.voice_for(channel)
    return [k.create(t, voice=v, speed=kokoro_speed, lang='en-us')[0].astype(np.float32) for t in lines], SR


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['setup']:
        setup(a[1], a[2] if len(a) > 2 else 'mr')
    elif a[:1] == ['say']:  # say <channel> "<text>" out.wav [style]
        waves, sr = speak_lines(a[1], [a[2]], a[4] if len(a) > 4 else None)
        sf.write(a[3], waves[0], sr); print('wrote', a[3])
    else:
        print(__doc__)
