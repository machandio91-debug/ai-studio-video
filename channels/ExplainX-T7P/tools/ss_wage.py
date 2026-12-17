"""ScaleScope "Money at Scale" M3: at the US federal minimum wage ($7.25/hour, unchanged since July 2009, DOL),
how long to earn $1 million? $1M / 7.25 = 137,931 hours; full-time 40 h x 52 wk = 2,080 h/yr -> 66.3 years
(start at 20, done at 86). $1 billion -> 66,313 years: longer ago than farming (~12,000 yrs) and writing (~5,200 yrs).
Flip: to earn $1M in ONE work year you'd need $1,000,000 / 2,080 = $480.77/hour = ~66x the minimum wage.
Before taxes and spending: just math. Format (2i model "One Comparison Ends The Debate" / "How Big Is a Trillion?"):
live counters, a grid of year tiles that fills, one flip comparison, loop. Time-card paper theme (drawn here).
Usage: python3 ss_wage.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from fluent import icon
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
WHITE, YELLOW, GREEN, ORANGE, INK = (255, 255, 255), (255, 214, 70), (40, 200, 110), (235, 120, 40), (60, 45, 30)
WAGE, HRS = 7.25, 2080
YRS_M = 1e6 / WAGE / HRS            # 66.31
YRS_B = 1e9 / WAGE / HRS            # 66,313
NEED = 1e6 / HRS                    # 480.77
A0, A1 = 0.3, 6.6                   # $1 million
B0, B1 = 7.7, 13.4                  # $1 billion
C0, C1 = 14.5, 18.6                 # flip
S0 = 19.8                           # summary
DUR = 25.5
LOOP0 = DUR - 0.6
COLS, ROWS, TS, GAP = 11, 6, 80, 8
GX0 = (W - (COLS * TS + (COLS - 1) * GAP)) / 2
GY0 = 720


def bg():
    img = grad([(0, hexc("#f1e6cc")), (1, hexc("#d8c296"))]).convert("RGBA")
    d = ImageDraw.Draw(img)
    for y in range(240, 1520, 44):                      # time-card ruled lines
        d.line([(0, y), (W, y)], fill=(190, 160, 110, 120), width=2)
    d.line([(70, 230), (70, 1520)], fill=(220, 90, 70, 110), width=3)
    return img


BG = bg()
ICONS = {}


def ic(name, size):
    if (name, size) not in ICONS:
        ICONS[(name, size)] = icon(name, size)
    return ICONS[(name, size)]


def prog(t, a, b, pw=1.6):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p ** pw


def clock(img, cx, cy, r, ang):
    d = ImageDraw.Draw(img)
    d.ellipse([cx - r - 8, cy - r - 8, cx + r + 8, cy + r + 8], fill=(80, 60, 40, 255))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(250, 245, 230, 255))
    for k in range(12):
        a = k * math.pi / 6
        d.line([(cx + 0.8 * r * math.sin(a), cy - 0.8 * r * math.cos(a)), (cx + 0.95 * r * math.sin(a), cy - 0.95 * r * math.cos(a))],
               fill=INK + (255,), width=4)
    for L, w, a in ((0.55, 8, ang / 12), (0.85, 5, ang)):
        d.line([(cx, cy), (cx + L * r * math.sin(a), cy - L * r * math.cos(a))], fill=(200, 60, 40, 255) if w == 5 else INK + (255,), width=w)
    d.ellipse([cx - 8, cy - 8, cx + 8, cy + 8], fill=INK + (255,))


def grid(img, filled, unit_lbl, marks=()):
    """66 tiles; `filled` tiles (float) coloured; marks: {tile_index: colour} outlines."""
    d = ImageDraw.Draw(img)
    for k in range(COLS * ROWS):
        r, c = divmod(k, COLS)
        x, y = GX0 + c * (TS + GAP), GY0 + r * (TS + GAP)
        d.rounded_rectangle([x, y, x + TS, y + TS], 12, fill=(245, 236, 215, 255), outline=(170, 140, 95, 255), width=3)
        f = max(0.0, min(1.0, filled - k))
        if f > 0:
            d.rounded_rectangle([x, y + TS * (1 - f), x + TS, y + TS], 12, fill=(50, 170, 95, 255))
        if k in marks:
            d.rounded_rectangle([x - 5, y - 5, x + TS + 5, y + TS + 5], 14, outline=marks[k] + (255,), width=7)
    paste(img, text_img([unit_lbl], 34, [WHITE], 7), W / 2, GY0 + ROWS * (TS + GAP) + 26)


def stamp(img, lines, cols, t0, t, y):
    p = t - t0
    sc = 1.6 - 0.6 * ease(min(1, p / 0.18))
    lab = text_img(lines, 76, cols, 12)
    pad = 28
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    bd = ImageDraw.Draw(box)
    bd.rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(70, 30, 15, 238), outline=ORANGE + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(-4, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def header(img, top, money, line3):
    paste(img, text_img([top], 44, [WHITE], 8), W / 2, 268)
    paste(img, text_img([money], 92, [GREEN], 12), W / 2, 362)
    if line3:
        paste(img, text_img([line3], 42, [YELLOW], 8), W / 2, 446)


def stage_a(img, t):
    p = prog(t, A0, A1)
    yrs = YRS_M * p
    header(img, "AT $7.25 AN HOUR, FULL-TIME...", "$" + f"{int(1e6 * p):,}", f"YEARS OF WORK: {yrs:.1f}")
    age = 20 + yrs
    who = "Person" if age < 60 else "Older person"
    paste(img, ic(who, 170), 230, 600)
    paste(img, text_img([f"AGE {int(age)}"], 48, [WHITE], 8), 420, 600)
    clock(img, 850, 600, 78, t * 9)
    grid(img, yrs, "1 TILE = 1 YEAR OF FULL-TIME WORK (2,080 HRS)")
    if t >= A1:
        stamp(img, ["$1 MILLION =", "66 YEARS"], [WHITE, YELLOW], A1, t, 1320)
        paste(img, text_img(["START AT 20, DONE AT 86"], 42, [WHITE], 8), W / 2, 1462, 1, ease((t - A1 - 0.2) / 0.3))


def stage_b(img, t):
    p = prog(t, B0, B1)
    yrs = YRS_B * p
    header(img, "NOW $1 BILLION AT $7.25 AN HOUR...", "$" + f"{int(1e6 + (1e9 - 1e6) * p):,}", f"YEARS OF WORK: {int(yrs):,}")
    tiles = yrs / 1000
    marks = {}
    msg = None
    if tiles > 5.2:
        marks[5] = (60, 120, 220); msg = (["LONGER THAN WRITING", "HAS EXISTED (~5,200 YRS)"], "Writing hand")
    if tiles > 12:
        marks[11] = (220, 80, 60); msg = (["LONGER THAN FARMING", "HAS EXISTED (~12,000 YRS)"], "Sheaf of rice")
    clock(img, 850, 600, 78, -t * 30)
    if msg:
        paste(img, ic(msg[1], 120), 140, 600)
        paste(img, text_img(msg[0], 36, [WHITE, YELLOW], 7), 470, 600)
    else:
        paste(img, ic("Hourglass done", 130), 200, 600)
    grid(img, tiles, "NOW 1 TILE = 1,000 YEARS OF WORK", marks)
    if t >= B1:
        stamp(img, ["$1 BILLION =", "66,313 YEARS"], [WHITE, YELLOW], B1, t, 1320)
        paste(img, text_img(["5x LONGER THAN FARMING EXISTS"], 40, [WHITE], 8), W / 2, 1462, 1, ease((t - B1 - 0.2) / 0.3))


def stage_c(img, t):
    p = ease((t - C0) / 2.6)
    header(img, "TO EARN $1 MILLION IN ONE YEAR...", "$" + f"{7.25 + (NEED - 7.25) * p:,.2f}" + "/HR", "YOU'D NEED THIS HOURLY PAY")
    d = ImageDraw.Draw(img)
    base, top = 1250, 560
    sc = (base - top) / NEED
    for x, val, lab, col in ((300, WAGE, "$7.25/HR", (120, 120, 120)), (780, WAGE + (NEED - WAGE) * p, "", (50, 170, 95))):
        h = max(8, val * sc)
        d.rounded_rectangle([x - 110, base - h, x + 110, base], 18, fill=col + (255,))
        if x == 780:
            glow(img, x, base - h, 90, GREEN, 50, 120)
    paste(img, text_img(["$7.25/HR", "MINIMUM WAGE"], 40, [WHITE, (230, 220, 200)], 8), 300, base - 70)
    paste(img, text_img([f"${WAGE + (NEED - WAGE) * p:,.0f}/HR"], 48, [WHITE], 8), 780, base - max(8, (WAGE + (NEED - WAGE) * p) * sc) - 40)
    paste(img, text_img(["2,080 HOURS (1 YEAR)"], 34, [WHITE], 7), W / 2, base + 40)
    if t >= C1:
        stamp(img, ["$481 AN HOUR", "= 66x MIN. WAGE"], [WHITE, YELLOW], C1, t, 1400)


def summary(img, t):
    title(img, ["AT $7.25 AN HOUR:"], t - S0, [WHITE], y=300, size=64)
    rows = [("$1 MILLION", "66 YEARS", GREEN), ("$1 BILLION", "66,313 YEARS", YELLOW), ("$1M IN 1 YEAR", "$481/HOUR", ORANGE)]
    for i, (a, b, col) in enumerate(rows):
        q = ease((t - S0 - 0.3 - i * 0.4) / 0.4)
        if q > 0:
            y = 560 + i * 220
            paste(img, text_img([a], 56, [col], 9), 300, y, 1, q)
            paste(img, text_img([b], 56, [WHITE], 9), 780, y, 1, q)
    if t > S0 + 1.8:
        paste(img, text_img(["Before taxes, rent or food!"], 44, [WHITE], 8), W / 2, 1230, 1, ease((t - S0 - 1.8) / 0.4))
    if t > S0 + 2.4:
        paste(img, text_img(["How many years would YOU need?"], 48, [YELLOW], 9), W / 2, 1380, 1, ease((t - S0 - 2.4) / 0.4))


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = A0                                          # loop back to the start
    if t < B0:
        stage_a(img, t)
    elif t < C0:
        stage_b(img, t)
    elif t < S0:
        stage_c(img, t)
    else:
        summary(img, t)
    for tc in (B0, C0, S0):
        if tc <= t < tc + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.6 * (1 - (t - tc) / 0.12)).convert("RGBA")
    return img


TICKER = ("US FEDERAL MINIMUM WAGE: $7.25/HR (SINCE 2009)   •   $1 MILLION: ~66 YEARS FULL-TIME   •   $1 BILLION: ~66,313 YEARS   •   "
          "$1M IN ONE YEAR = $481/HR   •   BEFORE TAXES   •   JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    return thumbnail(path, "AT $7.25 AN HOUR...", ["$1 MILLION =", "66 YEARS"],
                     [icon("Person", 360), icon("Older person", 360)], tag="MONEY AT SCALE")


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(9)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    tt = np.arange(int(0.04 * sr)) / sr
    tick = np.sin(2 * np.pi * 1800 * tt) * np.exp(-tt * 120) * 0.12
    for a0, a1 in ((A0, A1), (B0, B1)):                 # clock ticks, speeding up
        t = a0
        while t < a1:
            put(t, tick); t += max(0.07, 0.3 - 0.23 * (t - a0) / (a1 - a0))
    for tg in (A1, B1, C1):                             # punch-clock thump
        t2 = np.arange(int(0.5 * sr)) / sr
        f = 60 + 80 * np.exp(-t2 * 25)
        put(tg, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t2 * 10) * 0.9 + rnd.normal(0, 1, len(t2)) * np.exp(-t2 * 40) * 0.3)
    t2 = np.arange(int(2.6 * sr)) / sr                  # rising tone as the bar grows
    put(C0, np.sin(2 * np.pi * np.cumsum(200 + 500 * (t2 / 2.6)) / sr) * 0.06 * np.sin(np.pi * t2 / 2.6))
    for tc in (B0, C0, S0):
        w = np.arange(int(0.45 * sr)) / sr
        put(tc - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    t3 = np.arange(int(1.2 * sr)) / sr
    put(S0 + 2.4, sum(np.sin(2 * np.pi * f * t3) for f in (880, 1320, 1760)) * np.exp(-t3 * 3) * 0.16)
    return a, sr


if __name__ == "__main__":
    print("years M", round(YRS_M, 2), "years B", round(YRS_B), "need/hr", round(NEED, 2), "DUR", DUR)
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 3.0, 6.9, 9.0, 11.5, 13.7, 15.5, 18.9, 20.5, 22.6, 24.5, DUR - 0.3]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for k, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((k % 6) * 270, (k // 6) * 480))
        sh.save(f"{B}/sheet.png")
        for x in (6.9, 13.7, 18.9, 22.6):
            full(x).convert("RGB").save(f"{B}/big_{x}.png")
        sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 6.9)
    import soundfile as sf
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{B0:.2f}",
                    f"{A1:.2f}", f"{B0:.2f}", "124", "48"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    fx, _ = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
