"""ScaleScope hook kit (18 Dec 2026, from 3 viral money Shorts: 3.4M / 2.7M / 1.8M views).

guess_hook(): frame 0 already shows a big question + 3 answer chips while the scene moves behind it.
A highlight jumps between the chips (like a roulette, with ticks), a timer bar runs out, the chips
leave, and at reveal_t the right answer flashes with a "ding". The viewer commits to a guess in the
first second, so they stay to see if they were right (and say it in the comments).

Usage in ss_<topic>.py:
    from ss_hook import guess_hook, hook_sfx
    hooked = guess_hook(frame_at, ["HOW BIG IS ALL", "THE GOLD EVER MINED?"],
                        ["A MOUNTAIN", "A STADIUM", "ONE BUILDING"], answer=2, reveal_t=5.6)
    full = news_wrap(hooked, TICKER, tag="MONEY AT SCALE")
    fx += hook_sfx(total_seconds, reveal_t=5.6)   # same sample rate (44100): sub-drop, beat ticks, riser, hit + ding
    mus = duck(mus, sr, 5.6)                      # music drops out just before the reveal, slams back in
"""
import math
import numpy as np
from PIL import Image, ImageDraw
from lib import W, H, text_img, paste, ease

WHITE = (255, 255, 255)
YELLOW = (255, 214, 10)
GREEN = (60, 230, 120)
HOOK_END = 2.4          # chips leave here; the scene alone carries on
TICK = 60 / 124 / 2     # highlight jump = one 8th note at the music's 124 BPM (ticks sit on the beat grid)


def _chip(label, letter, on, done=False, ok=False):
    lab = text_img([f"{letter}  {label}"], 54, [WHITE], 8)
    pad_x, pad_y = 34, 18
    box = Image.new("RGBA", (max(560, lab.width + 2 * pad_x), lab.height + 2 * pad_y), (0, 0, 0, 0))
    d = ImageDraw.Draw(box)
    if ok:
        fill, line = (20, 110, 50, 245), GREEN
    elif on:
        fill, line = (120, 85, 0, 245), YELLOW
    else:
        fill, line = (15, 20, 40, 225), (170, 170, 190)
    d.rounded_rectangle([0, 0, box.width - 1, box.height - 1], 26, fill=fill, outline=line + (255,), width=7)
    box.alpha_composite(lab, ((box.width - lab.width) // 2, pad_y))
    if done and not ok:
        box.putalpha(box.getchannel("A").point(lambda v: int(v * 0.35)))
    return box


def _question(img, lines, sc=1.0, y=560):
    q = text_img(lines, 78, [WHITE] + [YELLOW] * (len(lines) - 1), 12)
    pad = 26
    box = Image.new("RGBA", (q.width + 2 * pad, q.height + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(200, 20, 40, 240))
    box.alpha_composite(q, (pad, pad))
    paste(img, box, W / 2, y, sc * min(1.0, 940 / box.width))


def guess_hook(frame_at, question, options, answer, reveal_t, y=600, until=HOOK_END, reveal_y=1440):
    letters = "ABC"

    def f(t):
        img = frame_at(t).convert("RGBA")
        if t < until:
            # dim the scene a bit so the hook reads first, but keep it moving
            img.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 70)))
            pop = 1.06 - 0.06 * ease(min(1.0, t / 0.25))      # visible at frame 0, small punch
            _question(img, question, pop, y)
            on = int(t / TICK) % len(options)
            out = max(0.0, (t - (until - 0.3)) / 0.3)          # chips slide out at the end
            for i, o in enumerate(options):
                ch = _chip(o, letters[i] + ")", i == on)
                paste(img, ch, W / 2 + out * (W if i % 2 else -W), y + 190 + i * 120, min(1.0, 900 / ch.width))
            # timer bar
            d = ImageDraw.Draw(img)
            left = max(0.0, 1 - t / until)
            d.rounded_rectangle([140, y + 540, 140 + 800, y + 562], 11, fill=(255, 255, 255, 60))
            d.rounded_rectangle([140, y + 540, 140 + int(800 * left), y + 562], 11, fill=YELLOW + (255,))
            paste(img, text_img(["GUESS NOW!"], 46, [WHITE], 8), W / 2, y + 610)
        elif reveal_t <= t < reveal_t + 1.3:
            p = t - reveal_t
            ch = _chip(options[answer] + "  ✓", letters[answer] + ")", False, ok=True)
            sc = (1.25 - 0.25 * ease(min(1.0, p / 0.2))) * min(1.0, 900 / ch.width)
            a = 1.0 if p < 1.0 else 1 - (p - 1.0) / 0.3
            paste(img, ch, W / 2, reveal_y, sc, a)
        return img
    return f


def hook_sfx(total, reveal_t, until=HOOK_END, sr=44100):
    """Roulette ticks during the hook, a whoosh when the chips leave, a ding on the answer."""
    n = int(total * sr)
    fx = np.zeros(n)
    rnd = np.random.default_rng(7)

    def put(t, w):
        i = int(t * sr)
        if 0 <= i < n:
            m = min(len(w), n - i)
            fx[i:i + m] += w[:m]
    # frame 1: heavy sub-bass impact (viral scale Shorts open on a sub-drop to grab attention)
    tt = np.arange(int(0.6 * sr)) / sr
    f = 45 + 90 * np.exp(-tt * 18)
    put(0.0, 0.9 * np.sin(2 * math.pi * np.cumsum(f) / sr) * np.exp(-tt * 6))
    k = 0
    while k * TICK < until - 0.3:
        tt = np.arange(int(0.05 * sr)) / sr
        put(k * TICK, 0.25 * np.sin(2 * math.pi * 1800 * tt) * np.exp(-tt * 90))
        k += 1
    tt = np.arange(int(0.35 * sr)) / sr
    put(until - 0.3, 0.18 * rnd.standard_normal(len(tt)) * np.sin(math.pi * tt / 0.35))
    # riser from the end of the hook into the reveal (pitch and noise climb), then the answer lands
    rl = max(0.5, reveal_t - until - 0.1)
    tt = np.arange(int(rl * sr)) / sr
    env = (tt / rl) ** 2
    sweep = np.sin(2 * math.pi * np.cumsum(200 + 1400 * (tt / rl) ** 2) / sr)
    put(reveal_t - rl, 0.12 * env * (sweep + 0.6 * rnd.standard_normal(len(tt))))
    tt = np.arange(int(0.5 * sr)) / sr
    f = 50 + 70 * np.exp(-tt * 25)
    put(reveal_t, 0.7 * np.sin(2 * math.pi * np.cumsum(f) / sr) * np.exp(-tt * 9))
    tt = np.arange(int(0.8 * sr)) / sr
    ding = sum(np.sin(2 * math.pi * f * tt) * a for f, a in ((1319, 0.3), (1976, 0.18), (2637, 0.08)))
    put(reveal_t, ding * np.exp(-tt * 5))
    return fx


def duck(mus, sr, at, pre=0.35, post=0.25, depth=0.12):
    """Music drops out just before a reveal (only the riser is heard), then slams back in: the 'threshold drop'.
    mus: numpy (n,) or (n, 2). Returns a new array."""
    out = mus.copy()
    n = len(out)
    a, b = int((at - pre) * sr), int((at + post) * sr)
    a, b = max(0, a), min(n, b)
    if b <= a:
        return out
    g = np.ones(b - a)
    k = min(int(0.05 * sr), (b - a) // 4)
    g[:] = depth
    g[:k] = np.linspace(1, depth, k)
    g[-k:] = np.linspace(depth, 1, k)
    out[a:b] = (out[a:b].T * g).T
    return out
