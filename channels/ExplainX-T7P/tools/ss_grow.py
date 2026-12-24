"""ScaleScope "Money at Scale": $1 that grows 1% every day vs $1 that shrinks 1% every day. After 1 year?
Pure math (checked 24 Dec 2026, Python):
  1.01^365 = 37.78  ->  $1 becomes ~$37.78        0.99^365 = 0.0255 -> $1 becomes ~$0.03 (2.6 cents)
  +1% milestones: day 70 = $2.01, day 140 = $4.03, day 232 = $10.06, day 302 = $20.19
  -1%: day 70 = $0.49, day 140 = $0.24, day 232 = $0.10, day 302 = $0.05
  Trap answer: adding 1 cent a day (simple) = $1 + 365 x $0.01 = $4.65. $365 is just wrong.
  Q: 2% a day for a year: 1.02^365 = ~$1,377 (A) vs ~$75 (B).
No real savings or investment pays 1% a day: this is just math (said on screen + description).
Format: viral "$1 MILLION Company Race" (MsProject, 1.4M views, 25 s): two racers, live counter, lead changes
into a blow-out, plus scale-shock zoom (y axis keeps zooming out). Hook: guess A/B/C. All visuals drawn here.
Usage: python3 ss_grow.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from ss_news import news_wrap, thumbnail
from ss_hook import guess_hook, hook_sfx, duck

B = sys.argv[1]
WHITE, YELLOW, MINT = (255, 255, 255), (255, 214, 70), (150, 255, 190)
UP, UP_L = (60, 220, 120), (170, 255, 200)
DN, DN_L = (255, 80, 90), (255, 170, 175)
GRID = (120, 100, 190)

A1 = 6.0                 # hook reveal
T1, TE = 6.6, 18.6       # race day 0 -> 365
Q0 = 20.4
DUR = 25.5
LOOP0 = DUR - 0.5
CX0, CX1, CY0, CY1 = 150, 960, 620, 1250   # chart box
MILES = [(140, "$4"), (232, "$10"), (302, "$20")]
MT = lambda dd: T1 + (TE - T1) * (dd - 75) / 290


def bg():
    img = grad([(0, hexc("#0a0420")), (0.55, hexc("#1a0c3c")), (1, hexc("#05020f"))]).convert("RGBA")
    glow(img, W / 2, 1000, 560, (90, 40, 170), 200, 120)
    return img


BG = bg()


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


def stamp(img, lines, cols, t0, t, y, edge=YELLOW, size=70):
    p = t - t0
    sc = 1.6 - 0.6 * ease(min(1, p / 0.18))
    lab = text_img(lines, size, cols, 12)
    pad = 28
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(12, 6, 30, 240),
                                          outline=edge + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(-3, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def coin(r, col, colL, arrow_up):
    im = Image.new("RGBA", (2 * r + 6, 2 * r + 6), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([3, 3, 2 * r + 3, 2 * r + 3], fill=col + (255,), outline=colL + (255,), width=max(3, r // 9))
    c = r + 3
    s = r * 0.5
    if arrow_up:
        d.polygon([(c, c - s), (c + s * 0.8, c + s * 0.1), (c - s * 0.8, c + s * 0.1)], fill=WHITE + (255,))
        d.rectangle([c - s * 0.28, c, c + s * 0.28, c + s * 0.8], fill=WHITE + (255,))
    else:
        d.polygon([(c, c + s), (c + s * 0.8, c - s * 0.1), (c - s * 0.8, c - s * 0.1)], fill=WHITE + (255,))
        d.rectangle([c - s * 0.28, c - s * 0.8, c + s * 0.28, c], fill=WHITE + (255,))
    return im


COIN_UP, COIN_DN = coin(38, UP, UP_L, True), coin(38, DN, DN_L, False)


def nice_top(v):
    for m in (1.5, 2, 3, 5, 10, 15, 20, 30, 40):
        if v <= m:
            return m
    return 40


def chart(img, day, ymax):
    """Line race from day 0 to `day`, y axis 0..ymax dollars."""
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([CX0 - 20, CY0 - 30, CX1 + 30, CY1 + 20], 26, fill=(10, 5, 28, 200))
    step = {1.5: 0.5, 2: 0.5, 3: 1, 5: 1, 10: 2, 15: 5, 20: 5, 30: 10, 40: 10}[nice_top(ymax)]
    v = 0.0
    while v <= ymax + 1e-6:
        y = CY1 - (CY1 - CY0) * v / ymax
        d.line([CX0, y, CX1, y], fill=GRID + (90,), width=2)
        lab = f"${v:g}" if v >= 1 or v == 0 else f"{int(round(v * 100))}¢"
        paste(img, text_img([lab], 34, [(200, 190, 240)], 6), CX0 - 58, y)
        v += step
    for dd in (0, 100, 200, 300, 365):
        x = CX0 + (CX1 - CX0) * dd / 365
        paste(img, text_img([f"{dd}"], 32, [(200, 190, 240)], 6), x, CY1 + 46)
    paste(img, text_img(["DAYS"], 30, [(170, 160, 220)], 6), CX1 - 10, CY1 + 92)
    n = max(2, int(day) + 1)
    days = np.linspace(0, day, n)
    for base, col, colL in ((0.99, DN, DN_L), (1.01, UP, UP_L)):
        pts = [(CX0 + (CX1 - CX0) * x / 365, CY1 - (CY1 - CY0) * min(base ** x, ymax * 1.05) / ymax) for x in days]
        d.line(pts, fill=col + (255,), width=14, joint="curve")
        d.line(pts, fill=colL + (220,), width=4)
    gx = CX0 + (CX1 - CX0) * day / 365
    gu = 1.01 ** day
    gd = 0.99 ** day
    yu = CY1 - (CY1 - CY0) * gu / ymax
    yd = CY1 - (CY1 - CY0) * gd / ymax
    glow(img, gx, yu, 90, UP, 120, 90)
    paste(img, COIN_UP, gx, yu)
    paste(img, COIN_DN, gx, yd)
    return gx, yu, yd, gu, gd


def money(v):
    return f"${v:,.2f}" if v >= 0.995 else f"{v * 100:.1f}¢"


def race_head(img, day, gu, gd):
    paste(img, text_img(["$1 THAT GROWS 1% A DAY  VS  SHRINKS 1% A DAY"], 38, [WHITE], 8), W / 2, 262)
    dt = text_img([f"DAY {int(day)}"], 96, [YELLOW], 12)
    paste(img, dt, W / 2, 350)
    paste(img, text_img([money(gu)], 64, [UP_L], 10), 300, 460)
    paste(img, text_img(["VS"], 44, [WHITE], 8), W / 2, 460)
    paste(img, text_img([money(gd)], 64, [DN_L], 10), 780, 460)
    paste(img, text_img(["+1% A DAY", "-1% A DAY"][0:1], 34, [UP], 6), 300, 526)
    paste(img, text_img(["-1% A DAY"], 34, [DN], 6), 780, 526)


def race_day(t):
    if t < A1:                  # hook: slow start, it looks boring
        return 75 * (t / A1) ** 1.3
    if t < T1:
        return 75
    return 75 + 290 * min(1.0, (t - T1) / (TE - T1))


def race(img, t):
    day = race_day(t)
    gu, gd = 1.01 ** day, 0.99 ** day
    race_head(img, day, gu, gd)
    ymax = nice_top(max(1.2, gu * 1.15))
    if T1 <= t:
        # smooth zoom-out: blend between nice steps
        ymax = max(1.2, gu * 1.18)
    chart(img, day, ymax)
    if t >= A1 and t < T1 + 0.4:
        stamp(img, ["AFTER 1 YEAR:", "$37.78"], [WHITE, UP_L], A1, t, 900)
    if T1 <= t < Q0:
        if T1 + 0.4 <= t < T1 + 2.0:
            stamp(img, ["DAY 70", "DOUBLED: $2"], [WHITE, UP_L], T1 + 0.4, t, 1400, edge=UP_L, size=58)
        for k, (dd, lab) in enumerate(MILES):
            tk = MT(dd)
            if tk <= t < tk + 1.6:
                stamp(img, [f"DAY {dd}", lab], [WHITE, UP_L], tk, t, 1400, edge=UP_L, size=58)
        if t >= TE:
            stamp(img, ["$37.78  VS  3¢", "SAME $1, SAME 1%"], [YELLOW, WHITE], TE, t, 1400, size=62)
        elif t >= T1 + 2.0 and not any(MT(dd) <= t < MT(dd) + 1.6 for dd, _ in MILES):
            paste(img, text_img(["NOT $4.65: THE 1% GROWS TOO"], 46, [MINT], 8), W / 2, 1400, 1, prog(t, T1 + 2.0, T1 + 2.3))


def choice_card(img, x, y, letter, lines, col):
    lab = text_img(lines, 58, [WHITE] * (len(lines) - 1) + [col], 10)
    bw, bh = 460, 420
    box = Image.new("RGBA", (bw, bh), (0, 0, 0, 0))
    d = ImageDraw.Draw(box)
    d.rounded_rectangle([0, 0, bw - 1, bh - 1], 34, fill=(0, 0, 0, 190), outline=col + (255,), width=8)
    lt = text_img([letter], 110, [col], 12)
    box.alpha_composite(lt, ((bw - lt.width) // 2, 24))
    s = min(1.0, (bw - 40) / lab.width)
    lab = lab.resize((int(lab.width * s), int(lab.height * s)))
    box.alpha_composite(lab, ((bw - lab.width) // 2, 170 + (220 - lab.height) // 2))
    paste(img, box, x, y)


def question(img, t):
    p = prog(t, Q0, Q0 + 0.4)
    paste(img, text_img(["NOW $1 THAT GROWS 2% A DAY"], 50, [WHITE], 8), W / 2, 280)
    bt = text_img(["AFTER 1 YEAR?"], 96, [YELLOW], 12)
    paste(img, bt, W / 2, 380)
    choice_card(img, 290, 830, "A", ["ABOUT", "$1,377"], UP_L)
    choice_card(img, 790, 830, "B", ["ABOUT", "$75"], (150, 200, 255))
    paste(img, text_img(["VS"], 90, [YELLOW], 12), W / 2, 830)
    paste(img, text_img(["COMMENT A OR B"], 60, [WHITE], 8), W / 2, 1200, 1, p)
    paste(img, text_img(["JUST MATH: NO REAL ACCOUNT PAYS 1% A DAY"], 36, [MINT], 6), W / 2, 1320, 1, p)


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = 0.0
    if t < Q0:
        race(img, t)
    else:
        question(img, t)
    for tc in (T1, Q0):
        if tc <= t < tc + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.6 * (1 - (t - tc) / 0.12)).convert("RGBA")
    return img


HOOKED = guess_hook(frame_at, ["$1 GROWS 1% EVERY DAY.", "AFTER 1 YEAR?"],
                    ["$4.65", "$37.78", "$365"], answer=1, reveal_t=A1, reveal_y=1150)

TICKER = ("+1% A DAY FOR 365 DAYS: 1.01^365 = ~37.8x   •   -1% A DAY: 0.99^365 = ~0.03x   •   DAY 70: DOUBLED   •   "
          "JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    return thumbnail(path, "$1 + 1% EVERY DAY", ["AFTER 1 YEAR", "$37.78 VS 3¢"], [coin(130, UP, UP_L, True), coin(130, DN, DN_L, False)],
                     tag="MONEY AT SCALE", bg=BG)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(24)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(0.5 * sr)) / sr
    def boom(g=0.9):
        f = 55 + 80 * np.exp(-t3 * 25)
        return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 10) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.25
    tt = np.arange(int(0.05 * sr)) / sr
    for k in range(40):                                   # day ticks, speeding up feel
        put(T1 + k * (TE - T1) / 40, np.sin(2 * np.pi * (900 + 15 * k) * tt) * np.exp(-tt * 70) * 0.08)
    for k, (dd, _) in enumerate(MILES):
        put(MT(dd), boom(0.5 + 0.15 * k))
    put(T1 + 0.4, boom(0.4))
    put(TE, boom(1.0))
    w = np.arange(int(0.45 * sr)) / sr
    put(Q0 - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    tc = np.arange(int(1.6 * sr)) / sr
    chime = sum(np.sin(2 * np.pi * f * tc) * g for f, g in ((1047, 0.25), (1568, 0.15), (2093, 0.08)))
    put(LOOP0 - 1.5, chime * np.exp(-tc * 2.5))
    a += hook_sfx(total, reveal_t=A1, sr=sr)[:n]
    return a, sr


if __name__ == "__main__":
    print("1y", 1.01 ** 365, 0.99 ** 365, "miles", [(d, round(1.01 ** d, 2), round(0.99 ** d, 3)) for d, _ in MILES],
          "simple", 1 + 365 * 0.01, "2%", 1.02 ** 365)
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(HOOKED, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.5, 1.3, 2.25, 4.0, 6.3, 7.5, 9.0, 11.0, 13.0, 14.5, 16.5, 18.2, 19.5, 21.0, DUR - 0.3]
        sh = Image.new("RGB", (270 * 8, 480 * 2))
        for k, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((k % 8) * 270, (k // 8) * 480))
        sh.save(f"{B}/sheet.png")
        sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 6.3)
    import soundfile as sf
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{A1:.2f}",
                    f"{A1 - 1.2:.2f}", f"{A1:.2f}", "124", "48"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    mus = duck(mus, sr, A1)
    fx, _ = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
