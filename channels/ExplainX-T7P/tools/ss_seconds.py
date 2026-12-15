"""ScaleScope "Money at Scale" #2: if you got $1 every second, how long until $1 million, $1 billion, $1 trillion?
1,000,000 s = 11.57 days; 1,000,000,000 s = 31.69 years; 1,000,000,000,000 s = 31,688 years (365.25-day years).
Format (research/scalescope.md, 2i model "How big is a trillion" / "big numbers" Shorts): live money + time counters,
three stages that zoom out (calendar -> a human life -> deep history), stamp at each goal, summary bars, loop.
All shapes drawn here (coin, calendar, timeline, bars); icons Fluent Emoji (MIT).
Usage: python3 ss_seconds.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from PIL import ImageChops
from lib import *  # noqa
from fluent import icon
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
WHITE, YELLOW, GOLD, GREEN, MINT = (255, 255, 255), (255, 214, 70), (255, 196, 40), (60, 220, 130), (170, 255, 200)
DAYS_M = 1e6 / 86400                 # 11.574
YEARS_B = 1e9 / (365.25 * 86400)     # 31.69
YEARS_T = 1e12 / (365.25 * 86400)    # 31,688
# stage windows (screen time)
A0, A1 = 0.0, 5.6        # $1 million
B0, B1 = 6.4, 12.2       # $1 billion
C0, C1 = 13.0, 18.8      # $1 trillion
S0 = 19.6                # summary
DUR = 25.0
LOOP0 = DUR - 0.6
STAMP = 0.9              # stamp hold after each goal


def bg():
    img = grad([(0, hexc("#04150e")), (0.5, hexc("#0a2a1b")), (1, hexc("#030c08"))]).convert("RGBA")
    d = ImageDraw.Draw(img)
    for y in range(240, 1520, 60):                       # faint banknote guilloche lines
        for x in range(0, W, 8):
            yy = y + 10 * math.sin(x / 40 + y)
            d.point((x, yy), fill=(60, 140, 95, 90))
    return img


BG = bg()


def coin(r=46):
    s = 2 * r + 8; im = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = s / 2
    d.ellipse([c - r, c - r, c + r, c + r], fill=(205, 150, 30, 255))
    d.ellipse([c - r + 6, c - r + 6, c + r - 6, c + r - 6], fill=GOLD + (255,), outline=(240, 180, 40, 255), width=4)
    t = text_img(["$1"], int(r * 0.8), [(150, 95, 10)], 0)
    im.alpha_composite(t, (int(c - t.width / 2), int(c - t.height / 2)))
    return im


COIN = coin()


def money_fmt(v):
    return "$" + f"{int(v):,}"


def stage_prog(t, a0, a1):
    """0..1 counter progress inside a stage, accelerating (time-lapse feel)."""
    p = max(0.0, min(1.0, (t - a0) / (a1 - a0)))
    return p ** 2.2


def calendar(day):
    """Drawn calendar page showing DAY n."""
    s = 300; im = Image.new("RGBA", (s, s + 20), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 20, s, s + 20], 26, fill=(250, 248, 240, 255))
    d.rounded_rectangle([0, 20, s, 100], 26, fill=(220, 60, 60, 255)); d.rectangle([0, 70, s, 100], fill=(220, 60, 60, 255))
    for x in (70, s - 70):
        d.rounded_rectangle([x - 10, 0, x + 10, 50], 8, fill=(80, 80, 90, 255))
    t = text_img(["DAY"], 40, [WHITE], 0); im.alpha_composite(t, (int(s / 2 - t.width / 2), 40))
    n = text_img([f"{day}"], 130, [(30, 30, 40)], 0); im.alpha_composite(n, (int(s / 2 - n.width / 2), 150))
    return im


ICONS = {}


def ic(name, size):
    if (name, size) not in ICONS:
        ICONS[(name, size)] = icon(name, size)
    return ICONS[(name, size)]


def stamp(img, lines, cols, t0, t, y):
    """Rubber-stamp result that slams in at t0."""
    if t < t0:
        return
    p = t - t0
    sc = 1.6 - 0.6 * ease(min(1, p / 0.18))
    lab = text_img(lines, 84, cols, 12)
    pad = 30
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    bd = ImageDraw.Draw(box)
    bd.rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(10, 40, 25, 235), outline=YELLOW + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(-4, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def life_bar(img, years, t):
    """A human life 0..80 years; marker moves to `years`; age icons along it."""
    x0, x1, y = 120, 960, 1080
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x0, y - 16, x1, y + 16], 16, fill=(30, 70, 50, 255))
    f = min(1.0, years / 80)
    d.rounded_rectangle([x0, y - 16, x0 + max(32, (x1 - x0) * f), y + 16], 16, fill=GREEN + (255,))
    for a in range(0, 81, 10):
        xx = x0 + (x1 - x0) * a / 80
        d.line([(xx, y + 22), (xx, y + 40)], fill=(170, 220, 190, 255), width=4)
        paste(img, text_img([f"{a}"], 28, [(170, 220, 190)], 0), xx, y + 64)
    paste(img, text_img(["AGE (YEARS)"], 30, [(170, 220, 190)], 0), x1 - 100, y - 50)
    who = "Baby" if years < 4 else ("Child" if years < 14 else ("Person" if years < 60 else "Older person"))
    paste(img, ic(who, 170), x0 + (x1 - x0) * f, y - 130)


def history_bar(img, ya, t):
    """Rewind: years ago from today (0) back to 31,700; markers for familiar dates."""
    x0, x1, y = 960, 120, 1080           # right = today, left = 32,000 years ago
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x1, y - 16, x0, y + 16], 16, fill=(30, 70, 50, 255))
    f = min(1.0, ya / 32000)
    d.rounded_rectangle([x0 - max(32, (x0 - x1) * f), y - 16, x0, y + 16], 16, fill=(120, 190, 255, 255))
    for yrs, lab, up in [(0, "TODAY", False), (4500, "PYRAMIDS", True), (12000, "ICE AGE ENDS", False), (32000, "32,000", True)]:
        xx = x0 - (x0 - x1) * yrs / 32000
        d.line([(xx, y + (-44 if up else 22)), (xx, y + (-22 if up else 44))], fill=(170, 220, 190, 255), width=4)
        lines = [lab, f"~{yrs:,} YRS AGO"] if yrs and yrs < 32000 else ([lab, "YRS AGO"] if yrs else [lab])
        lab_im = text_img(lines, 30, [MINT, (140, 190, 165)], 6)
        cx = min(max(xx, 30 + lab_im.width / 2), W - 30 - lab_im.width / 2)
        paste(img, lab_im, cx, y - 100 if up else y + 100)
    if ya > 12000:                       # ice-age tint + snow
        a = min(1, (ya - 12000) / 8000)
        snow = Image.new("RGBA", (W, H), (200, 230, 255, int(50 * a))); sd = ImageDraw.Draw(snow)
        rnd = random.Random(int(t * 12))
        for _ in range(int(120 * a)):
            x, yy = rnd.randrange(W), rnd.randrange(240, 1500)
            sd.ellipse([x - 3, yy - 3, x + 3, yy + 3], fill=(255, 255, 255, 200))
        img.alpha_composite(snow)
        paste(img, ic("Mammoth", 260), x1 + 300, y - 340, max(0.01, a))
    paste(img, ic("Person", 130), x0 - (x0 - x1) * f, y - 250)


def header(img, money, goal, sub):
    paste(img, text_img(["IF YOU GOT $1 EVERY SECOND..."], 46, [WHITE], 8), W / 2, 268)
    paste(img, text_img([money_fmt(money)], 96, [GREEN], 12), W / 2, 370)
    paste(img, text_img([f"GOAL: {goal}"], 40, [YELLOW], 8), W / 2, 456)
    if sub:
        paste(img, text_img([sub], 34, [(170, 220, 190)], 6), W / 2, 506)


def coins_fx(img, t, rate):
    """Coins raining into the bottom pile; rate = coins per screen second."""
    rnd = random.Random(7)
    rate = min(rate, 14)
    n = int(rate * 1.2) + 1
    for i in range(n):
        ph = (t * rate / n + i / n) % 1.0
        x = 160 + (i * 137) % 760 + 20 * math.sin(i)
        y = 560 + ph * 900
        a = 1 - max(0, ph - 0.85) / 0.15
        paste(img, COIN, x, y, 0.6, a * 0.55)


def summary(img, t):
    p = ease((t - S0) / 0.6)
    title(img, ["$1 EVERY SECOND:"], t - S0, [WHITE], y=300, size=60)
    rows = [("$1 MILLION", "11.6 DAYS", DAYS_M / 365.25, GREEN),
            ("$1 BILLION", "31.7 YEARS", YEARS_B, YELLOW),
            ("$1 TRILLION", "31,700 YEARS", YEARS_T, (120, 190, 255))]
    d = ImageDraw.Draw(img)
    for i, (a, b, yrs, col) in enumerate(rows):
        q = ease((t - S0 - 0.3 - i * 0.5) / 0.6)
        if q <= 0:
            continue
        y = 520 + i * 300
        paste(img, text_img([a], 54, [col], 8), 300, y)
        paste(img, text_img([b], 54, [WHITE], 8), 780, y)
        L = 900 * (yrs / YEARS_T) * q          # to scale: million and billion are almost invisible
        d.rounded_rectangle([90, y + 60, 90 + max(10, L), y + 110], 20, fill=col + (255,))
        if i < 2:
            paste(img, text_img(["(barely visible!)" if i == 0 else "(still tiny!)"], 30, [(170, 220, 190)], 0), 300, y + 150, 1, q)
    if t > S0 + 1.8:
        paste(img, text_img(["1 TRILLION =", "1,000,000 x 1 MILLION"], 52, [WHITE, GREEN], 8), W / 2, 1330, 1, ease((t - S0 - 1.8) / 0.4))
    if t > S0 + 2.4:
        paste(img, text_img(["Which one shocked you? 👇".replace(" 👇", "")], 50, [YELLOW], 8), W / 2, 1450, 1, ease((t - S0 - 2.4) / 0.4))


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = A0 + (t - LOOP0) * 0.2                       # loop: back to the start
    if t < B0:
        p = stage_prog(t, A0, A1)
        day = 1 + int(p * (DAYS_M - 1)) if p < 1 else 12
        coins_fx(img, t, 6 + 30 * p)
        paste(img, calendar(min(day, 11) if p < 1 else 11), W / 2, 900, 1.25)
        header(img, p * 1e6, "$1,000,000", f"DAY {DAYS_M * p:.1f}" if p < 1 else "")
        if t >= A1:
            stamp(img, ["$1 MILLION =", "11.6 DAYS"], [WHITE, YELLOW], A1, t, 1260)
    elif t < C0:
        p = stage_prog(t, B0, B1)
        coins_fx(img, t, 40)
        yrs = YEARS_B * p
        life_bar(img, yrs, t)
        header(img, 1e6 + p * (1e9 - 1e6), "$1,000,000,000", f"{yrs:.1f} YEARS")
        if t >= B1:
            stamp(img, ["$1 BILLION =", "31.7 YEARS"], [WHITE, YELLOW], B1, t, 1330)
            paste(img, text_img(["A NEWBORN WOULD BE 31"], 42, [MINT], 8), W / 2, 1470, 1, ease((t - B1 - 0.2) / 0.3))
    elif t < S0:
        p = stage_prog(t, C0, C1)
        coins_fx(img, t, 60)
        ya = YEARS_T * p
        history_bar(img, ya, t)
        header(img, 1e9 + p * (1e12 - 1e9), "$1,000,000,000,000", f"START {int(ya):,} YEARS AGO")
        if t >= C1:
            stamp(img, ["$1 TRILLION =", "31,700 YEARS"], [WHITE, YELLOW], C1, t, 1330)
            paste(img, text_img(["YOU'D START IN THE ICE AGE"], 42, [MINT], 8), W / 2, 1470, 1, ease((t - C1 - 0.2) / 0.3))
    else:
        summary(img, t)
    # white flash at each stage change
    for tc in (B0, C0, S0):
        if tc <= t < tc + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.6 * (1 - (t - tc) / 0.12)).convert("RGBA")
    return img


TICKER = ("$1 EVERY SECOND   •   $1 MILLION: 11.6 DAYS   •   $1 BILLION: 31.7 YEARS   •   $1 TRILLION: ~31,700 YEARS   •   "
          "1 TRILLION = 1,000,000 x 1 MILLION   •   JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    return thumbnail(path, "$1 EVERY SECOND", ["$1 TRILLION =", "31,700 YEARS"],
                     [coin(150), icon("Mammoth", 420)], tag="MONEY AT SCALE")


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(3)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    tt = np.arange(int(0.06 * sr)) / sr
    clink = (np.sin(2 * np.pi * 2600 * tt) + 0.6 * np.sin(2 * np.pi * 3900 * tt)) * np.exp(-tt * 70) * 0.10
    t = 0.0
    while t < S0:                                       # coin clinks, faster as counters speed up
        put(t, clink * rnd.uniform(0.6, 1.0))
        stg = (A0, A1) if t < B0 else ((B0, B1) if t < C0 else (C0, C1))
        p = max(0, min(1, (t - stg[0]) / (stg[1] - stg[0])))
        t += max(0.06, 0.32 - 0.24 * p)
    for tg in (A1, B1, C1):                             # stamp thump
        t2 = np.arange(int(0.5 * sr)) / sr
        f = 60 + 80 * np.exp(-t2 * 25)
        put(tg, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t2 * 10) * 0.9 + rnd.normal(0, 1, len(t2)) * np.exp(-t2 * 40) * 0.3)
    for tc in (B0, C0, S0):
        t2 = np.arange(int(0.45 * sr)) / sr
        put(tc - 0.25, rnd.normal(0, 1, len(t2)) * np.sin(np.pi * t2 / 0.45) ** 2 * 0.2)
    t3 = np.arange(int(1.2 * sr)) / sr
    put(S0 + 0.3, sum(np.sin(2 * np.pi * f * t3) for f in (880, 1320, 1760)) * np.exp(-t3 * 3) * 0.16)
    return a, sr


if __name__ == "__main__":
    print("days", round(DAYS_M, 3), "years B", round(YEARS_B, 3), "years T", round(YEARS_T, 1), "DUR", DUR)
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 2.5, 5.2, 6.0, 9.0, 12.6, 15.0, 17.5, 19.3, 21.0, 23.5, DUR - 0.2]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png")
        full(23.5).save(f"{B}/big.png"); full(18.9 + 0.6).save(f"{B}/big2.png"); sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 19.0)
    import soundfile as sf
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{C1:.2f}",
                    f"{C0:.2f}", f"{C1:.2f}", "124", "52"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    fx, _ = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
