"""ScaleScope "pro" cut (10 Dec 2026, after studying viral comparison Shorts):
- voiceover from frame 0 (Kokoro, Apache-2.0, free), punchy, no dead air
- the video opens on the payoff claim, then proves it fast (a new item every ~2 s)
- each spoken line drives a segment of an existing frame_at timeline (time-remapped to the voice)
- word-by-word caption, whoosh on every new item, our own music (music.py) clearly audible under the voice
Usage from a video script:
    lines = [(text, src_t0, src_t1), ...]
    vo = tts(lines_text, B)                 # -> list of (start, dur) per line, writes B/voice.wav
    full = remap(frame_at, lines, vo)       # new frame function, total = vo[-1] end + tail
    full = captions(full, lines_text, vo)
    render(full, total, ...); mix(B, total, vo, music_wav)"""
import os, sys, json, subprocess
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa

SR = 24000
KOKORO = os.path.expanduser("~/.cache/kokoro")


def tts(texts, B, voice="am_michael", speed=1.12, gap=0.12, lead=0.0, tail=0.5):
    """Per-line TTS. Returns [(start, dur), ...] and writes B/voice.wav (24 kHz mono)."""
    import soundfile as sf
    from kokoro_onnx import Kokoro
    k = Kokoro(f"{KOKORO}/kokoro-v1.0.onnx", f"{KOKORO}/voices-v1.0.bin")
    out, spans, t = [np.zeros(int(lead * SR), np.float32)], [], lead
    for s in texts:
        a, sr = k.create(s, voice=voice, speed=speed, lang="en-us")
        a = np.asarray(a, np.float32)
        nz = np.where(np.abs(a) > 0.01)[0]
        if len(nz):
            a = a[max(0, nz[0] - 240): nz[-1] + 1200]
        spans.append((t, len(a) / SR))
        out += [a, np.zeros(int(gap * SR), np.float32)]
        t += len(a) / SR + gap
    out.append(np.zeros(int(tail * SR), np.float32))
    sf.write(f"{B}/voice.wav", np.concatenate(out), SR)
    json.dump(spans, open(f"{B}/vo_spans.json", "w"))
    return spans


def remap(frame_at, lines, spans, total):
    """lines[i] = (text, src_t0, src_t1): while line i is spoken, play source time t0..t1."""
    starts = [s for s, _ in spans]
    def f(t):
        i = 0
        while i + 1 < len(starts) and t >= starts[i + 1]:
            i += 1
        s, d = spans[i]
        end = starts[i + 1] if i + 1 < len(starts) else total
        _, a, b = lines[i]
        p = min(1.0, max(0.0, (t - s) / max(0.01, end - s)))
        fr = frame_at(a + (b - a) * p)
        if i > 0 and t - s < 0.08:  # tiny white flash on every new item
            fr = Image.blend(fr.convert("RGB"), Image.new("RGB", (W, H), (255, 255, 255)), 0.35 * (1 - (t - s) / 0.08)).convert("RGBA")
        return fr
    return f


def captions(frame_at, texts, spans, y=1200, size=74):
    """Word-by-word caption (2-3 words at a time), white with a thick outline, current word yellow."""
    chunks = []
    for txt, (s, d) in zip(texts, spans):
        words = txt.split()
        per = d / max(1, len(words))
        for j in range(0, len(words), 3):
            grp = words[j:j + 3]
            for w in range(len(grp)):
                chunks.append((s + (j + w) * per, " ".join(grp), w))
    cache = {}
    def f(t):
        fr = frame_at(t).convert("RGBA")
        cur = None
        for c in chunks:
            if c[0] <= t:
                cur = c
        if cur is None or t > spans[-1][0] + spans[-1][1] + 0.2:
            return fr
        key = (cur[1], cur[2])
        if key not in cache:
            ws = cur[1].upper().split()
            # one line; the spoken word in yellow
            imgs = [text_img([w], size, [(255, 204, 0) if n == cur[2] else (255, 255, 255)], 12) for n, w in enumerate(ws)]
            gap = 22; wtot = sum(i.width for i in imgs) + gap * (len(imgs) - 1)
            im = Image.new("RGBA", (wtot, max(i.height for i in imgs)), (0, 0, 0, 0)); x = 0
            for i in imgs:
                im.alpha_composite(i, (x, 0)); x += i.width + gap
            if im.width > W - 80:
                im = im.resize((W - 80, int(im.height * (W - 80) / im.width)))
            cache[key] = im
        age = t - cur[0]
        paste(fr, cache[key], W // 2, y, 1.0 + 0.12 * max(0, 1 - age / 0.08))
        return fr
    return f


def mix(B, total, spans, music_wav, out_wav):
    """Voice on top of OUR music (music.py), music only lightly ducked so it stays clearly heard (owner, 10 Dec), whoosh at each line start."""
    import soundfile as sf
    R = 48000; n = int(total * R); tt = np.arange(n) / R
    v, vsr = sf.read(f"{B}/voice.wav")
    v = np.interp(np.arange(int(len(v) * R / vsr)) / R, np.arange(len(v)) / vsr, v)
    voice = np.zeros(n); voice[:min(n, len(v))] = v[:n]
    voice *= 0.95 / max(1e-9, np.abs(voice).max())
    m, msr = sf.read(music_wav); m = m.mean(1) if m.ndim > 1 else m
    m = np.interp(np.arange(n) / R * msr % len(m), np.arange(len(m)), m)
    m *= 0.6 / max(1e-9, np.abs(m).max())
    env = np.abs(voice)
    k = int(0.15 * R); env = np.convolve(env, np.ones(k) / k, "same")
    duck = 1 - 0.35 * np.clip(env / 0.05, 0, 1)
    rng = np.random.default_rng(7); sfx = np.zeros(n)
    for s, _ in spans[1:]:
        a = int(max(0, s - 0.18) * R); L = int(0.35 * R); x = np.arange(L) / L
        noise = rng.standard_normal(L)
        w = np.convolve(noise, np.ones(30) / 30, "same") * np.sin(np.pi * x) ** 2 * 0.22
        sfx[a:a + L] += w[:max(0, min(L, n - a))]
    outm = voice + m * duck * 1.0 + sfx
    outm = np.stack([outm, outm], 1) * 0.9 / max(1e-9, np.abs(outm).max())
    sf.write(out_wav, outm, R)
