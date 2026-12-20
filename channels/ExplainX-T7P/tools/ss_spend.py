"""ScaleScope "Money at Scale" M6: spend $1 million every day.
$1 billion / $1M a day = 1,000 days = ~2.7 years. $1 trillion / $1M a day = 1,000,000 days = ~2,738 years
(365.25-day years) -> to run out in 2026 you would have started ~712 BC (~2,700 years ago).
Great Pyramid of Giza built c. 2560 BC (Britannica): ~4,586 years ago -> $1M a day since then = ~$1.68 trillion.
Format (2i model: "Make your predictions below when I'll finish!", 1.2M views, 3.6K subs: viewer predicts the finish,
a progress counter runs until it ends) + 2j guess hook. Drawn here: a cash tank that drains, flip-calendar, timeline.
Usage: python3 ss_spend.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from ss_news import news_wrap, thumbnail
from ss_hook import guess_hook, hook_sfx

B = sys.argv[1]
WHITE, YELLOW, PINK, MINT, SAND = (255, 255, 255), (255, 214, 70), (255, 120, 200), (150, 255, 190), (235, 190, 110)
CASH, CASH_D, CASH_L = (70, 170, 95), (30, 95, 55), (170, 225, 175)
YEAR_D = 365.25
BIL_YEARS = 1000 / YEAR_D                    # 2.74
TRIL_YEARS = 1e6 / YEAR_D                    # 2,737.9
START_BC = int(round(TRIL_YEARS - 2026)) + 1  # 712 -> no year 0, so 713 BC; we say "~700 BC"
PYR_BC = 2560
PYR_TOTAL = (2026 + PYR_BC - 1) * YEAR_D * 1e6  # ~1.675e12
A0, A1 = 0.0, 6.0
B0, B1 = 6.6, 11.0
C0, C1 = 11.6, 16.2
D0, D1 = 16.8, 21.4
Q0 = 22.0
DUR = 25.5
LOOP0 = DUR - 0.5


def bg():
    img = grad([(0, hexc("#14061f")), (0.6, hexc("#2a0c33")), (1, hexc("#0b0412"))]).convert("RGBA")
    glow(img, W / 2, 950, 560, (120, 40, 120), 230, 130)
    return img


BG = bg()
_r = random.Random(9)
STARS = [(_r.randrange(W), _r.randrange(240, 1500), _r.random() * 6.28) for _ in range(60)]


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


def lin(t, a, b):
    return max(0.0, min(1.0, (t - a) / (b - a)))


def stars(img, t):
    d = ImageDraw.Draw(img)
    for x, y, ph in STARS:
        a = int(90 + 80 * math.sin(t * 2 + ph))
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(255, 200, 255, a))


def header(img, top, big, line3=None, col=MINT):
    paste(img, text_img([top], 44, [WHITE], 8), W / 2, 268)
    paste(img, text_img([big], 86, [col], 12), W / 2, 360)
    if line3:
        paste(img, text_img([line3], 40, [YELLOW], 8), W / 2, 440)


def stamp(img, lines, cols, t0, t, y):
    p = t - t0
    sc = 1.6 - 0.6 * ease(min(1, p / 0.18))
    lab = text_img(lines, 72, cols, 12)
    pad = 28
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(40, 10, 45, 240),
                                          outline=PINK + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(-3, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def tank(img, x0, y0, x1, y1, level, t, label):
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x0 - 10, y0 - 10, x1 + 10, y1 + 10], 26, fill=(30, 12, 40, 255), outline=(220, 180, 255, 255), width=8)
    top = y1 - (y1 - y0) * level
    if level > 0.001:
        d.rectangle([x0, top, x1, y1], fill=CASH + (255,))
        y = y1
        k = 0
        while y > top:
            d.line([x0, y, x1, y], fill=(CASH_D if k % 2 else CASH_L) + (160,), width=3)
            y -= 14; k += 1
        d.rectangle([x0, top, x1, top + 6], fill=CASH_L + (255,))
    # bills dropping out of the tap at the bottom
    cx = (x0 + x1) / 2
    d.rectangle([cx - 30, y1 + 10, cx + 30, y1 + 46], fill=(220, 180, 255, 255))
    if level > 0.001:
        for k in range(4):
            yy = y1 + 60 + ((t * 420 + k * 40) % 160)
            d.rounded_rectangle([cx - 34, yy, cx + 34, yy + 16], 4, fill=CASH_L + (220,), outline=CASH_D + (255,), width=2)
    paste(img, text_img([label], 44, [WHITE], 8), cx, y0 - 50)


def calendar(img, x, y, top, big, col=PINK):
    card = Image.new("RGBA", (330, 250), (0, 0, 0, 0))
    d = ImageDraw.Draw(card)
    d.rounded_rectangle([0, 0, 329, 249], 28, fill=(250, 245, 255, 255))
    d.rounded_rectangle([0, 0, 329, 70], 28, fill=col + (255,))
    d.rectangle([0, 40, 329, 70], fill=col + (255,))
    for cx in (80, 250):
        d.ellipse([cx - 12, -10, cx + 12, 14], fill=(60, 30, 70, 255))
    lt = text_img([top], 40, [WHITE], 0)
    card.alpha_composite(lt, ((330 - lt.width) // 2, 14))
    bt = text_img([big], 96 if len(big) < 6 else 72, [(50, 20, 60)], 0)
    card.alpha_composite(bt, ((330 - bt.width) // 2, 70 + (180 - bt.height) // 2))
    paste(img, card, x, y)


def stage_a(img, t):
    p = lin(t, A0, A1)
    days = max(1, int(1000 * p))
    left = 1e9 - days * 1e6
    header(img, "SPEND $1 MILLION EVERY SINGLE DAY", f"${left / 1e6:,.0f} MILLION LEFT", "starting with $1 BILLION")
    tank(img, 120, 700, 520, 1340, 1 - p, t, "$1 BILLION")
    calendar(img, 790, 940, "DAY", f"{days:,}")
    paste(img, text_img([f"~{days / YEAR_D:.1f} years"], 54, [YELLOW], 8), 790, 1140)
    if t >= A1:
        stamp(img, ["BROKE IN 1,000 DAYS", "= ABOUT 2.7 YEARS"], [MINT, WHITE], A1, t, 640)


def stage_b(img, t):
    p = lin(t, B0 + 0.4, B1 - 0.6)
    yrs = TRIL_YEARS * p
    header(img, "NOW $1 TRILLION, SAME $1 MILLION A DAY", f"{int(yrs):,} YEARS", "and still spending...", col=PINK)
    grow = prog(t, B0, B0 + 0.5)
    # the old $1B tank shrinks to a tiny box next to the giant one
    s = 1 - 0.9 * grow
    tank(img, 120, 700 + 640 * (1 - s), 120 + 400 * s, 1340, 1.0 if grow < 1 else 1.0, t, "") if s > 0.15 else None
    if grow >= 1:
        d = ImageDraw.Draw(img)
        d.rectangle([110, 1300, 150, 1340], fill=CASH + (255,))
        paste(img, text_img(["$1B"], 34, [WHITE], 6), 130, 1270)
    tank(img, 300, 620, 960, 1340, 1 - p * 0.999, t, "$1 TRILLION (1,000x more)")
    if t >= B1 - 0.6:
        stamp(img, ["~2,738 YEARS", "OF $1 MILLION EVERY DAY"], [PINK, WHITE], B1 - 0.6, t, 640)


TL_Y = 1000
TL_X0, TL_X1 = 80, 1000                       # left = 2600 BC, right = 2026 AD
def tx(year):                                 # year as signed number (BC negative)
    return TL_X0 + (year + 2600) / (2026 + 2600) * (TL_X1 - TL_X0)


def timeline(img, cur_year, marks):
    d = ImageDraw.Draw(img)
    d.line([TL_X0, TL_Y, TL_X1, TL_Y], fill=(220, 180, 255, 255), width=8)
    for yv in (-2000, -1000, 0, 1000, 2000):
        x = tx(yv)
        d.line([x, TL_Y - 16, x, TL_Y + 16], fill=WHITE + (200,), width=4)
        lab = f"{-yv} BC" if yv < 0 else ("0" if yv == 0 else f"{yv} AD")
        paste(img, text_img([lab], 30, [WHITE], 6), x, TL_Y + 50)
    paste(img, text_img(["TODAY"], 36, [MINT], 7), TL_X1 - 20, TL_Y - 60)
    xc = tx(cur_year)
    d.rectangle([xc, TL_Y - 10, TL_X1, TL_Y + 10], fill=CASH + (255,))
    for (yv, lines, col) in marks:
        x = tx(yv)
        d.ellipse([x - 16, TL_Y - 16, x + 16, TL_Y + 16], fill=col + (255,))
        paste(img, text_img(lines, 40, [col] + [WHITE] * (len(lines) - 1), 8), max(200, x), TL_Y - 150)


def pyramid(img, x, base, w, a=1.0):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.polygon([(x - w / 2, base), (x + w / 2, base), (x, base - w * 0.64)], fill=SAND + (255,))
    d.polygon([(x, base - w * 0.64), (x + w / 2, base), (x + w * 0.12, base)], fill=(190, 140, 70, 255))
    if a < 1:
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(lay)


def stage_c(img, t):
    p = prog(t, C0 + 0.3, C1 - 0.8)
    yr = 2026 - p * (2026 + START_BC - 1)
    lab = f"{int(-yr) + 1} BC" if yr < 0 else f"{int(yr)} AD"
    header(img, "TO RUN OUT TODAY, YOU'D START IN...", lab, "rewinding time", col=YELLOW)
    marks = [(yr, ["START"], PINK)] if p < 1 else [(-START_BC + 1, ["~700 BC"], PINK)]
    timeline(img, yr, marks)
    calendar(img, W / 2, 1300, "SPENT", f"${(2026 - yr) * YEAR_D / 1e3:,.0f}B" if p < 1 else "$1T")
    if t >= C1 - 0.6:
        stamp(img, ["START ~2,700 YEARS AGO", "(AROUND 700 BC)"], [YELLOW, WHITE], C1 - 0.6, t, 640)


def stage_d(img, t):
    p = prog(t, D0 + 0.2, D1 - 1.2)
    header(img, "BUT WAIT... START AT THE GREAT PYRAMID?", f"${PYR_TOTAL * p / 1e12:.2f} TRILLION", "(built ~2560 BC)", col=SAND)
    timeline(img, -2600 + 0 * p, [(-START_BC + 1, ["$1T", "start"], PINK)])
    pyramid(img, tx(-PYR_BC), TL_Y - 12, 150)
    paste(img, text_img(["GREAT PYRAMID", "~2560 BC"], 36, [SAND, WHITE], 7), max(200, tx(-PYR_BC)), TL_Y + 130)
    if t >= D1 - 1.0:
        stamp(img, ["$1M A DAY SINCE THE PYRAMIDS", "= ONLY ~$1.7 TRILLION"], [WHITE, YELLOW], D1 - 1.0, t, 1300)


def question(img, t):
    p = prog(t, Q0, Q0 + 0.4)
    header(img, "$1B = 2.7 YEARS  •  $1T = 2,738 YEARS", "WHAT WOULD YOU", None)
    paste(img, text_img(["BUY ON DAY 1?"], 86, [YELLOW], 12), W / 2, 450)
    calendar(img, W / 2, 900, "DAY", "1", col=MINT)
    paste(img, text_img(["COMMENT BELOW"], 56, [WHITE], 8), W / 2, 1200, 1, p)


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = A0
    stars(img, t)
    if t < B0:
        stage_a(img, t)
    elif t < C0:
        stage_b(img, t)
    elif t < D0:
        stage_c(img, t)
    elif t < Q0:
        stage_d(img, t)
    else:
        question(img, t)
    for tc in (B0, C0, D0, Q0):
        if tc <= t < tc + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.6 * (1 - (t - tc) / 0.12)).convert("RGBA")
    return img


HOOKED = guess_hook(frame_at, ["SPEND $1 MILLION A DAY.", "HOW LONG DOES $1 BILLION LAST?"],
                    ["ONE MONTH", "ABOUT 3 YEARS", "100 YEARS"], answer=1, reveal_t=A1, reveal_y=1420)

TICKER = ("$1 BILLION / $1 MILLION A DAY = 1,000 DAYS (~2.7 YEARS)   •   $1 TRILLION = 1,000,000 DAYS (~2,738 YEARS)   •   "
          "START ~700 BC TO RUN OUT TODAY   •   SINCE THE GREAT PYRAMID (~2560 BC): ~$1.7 TRILLION   •   "
          "JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    calendar(im, W / 2, 900, "YEAR", "2,738")
    return thumbnail(path, "SPEND $1 MILLION A DAY", ["$1 TRILLION LASTS", "2,738 YEARS"], [im.crop((360, 760, 720, 1040))], tag="MONEY AT SCALE")


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(31)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    tt = np.arange(int(0.05 * sr)) / sr
    flip = (rnd.normal(0, 1, len(tt)) * 0.6 + np.sin(2 * np.pi * 900 * tt)) * np.exp(-tt * 80) * 0.1
    for t0, t1, step in ((A0, A1, 0.1), (B0 + 0.4, B1 - 0.6, 0.08), (C0 + 0.3, C1 - 0.8, 0.06), (D0 + 0.2, D1 - 1.2, 0.08)):
        t = t0
        while t < t1:
            put(t, flip * rnd.uniform(0.5, 1)); t += step
    for tg in (A1, B1 - 0.6, C1 - 0.6, D1 - 1.0):
        t3 = np.arange(int(0.5 * sr)) / sr
        f = 60 + 80 * np.exp(-t3 * 25)
        put(tg, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 10) * 0.9 + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.3)
    for tw in (B0, C0, D0, Q0):
        w = np.arange(int(0.45 * sr)) / sr
        put(tw - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    a += hook_sfx(total, reveal_t=A1, sr=sr)[:n]
    return a, sr


if __name__ == "__main__":
    print("bil yrs", round(BIL_YEARS, 2), "tril yrs", round(TRIL_YEARS, 1), "start BC", START_BC, "pyr T", round(PYR_TOTAL / 1e12, 3))
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(HOOKED, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.5, 1.3, 2.25, 4.0, 6.3, 8.0, 10.6, 13.0, 15.8, 18.5, 20.8, 22.5, 24.0, 24.6, DUR - 0.3]
        sh = Image.new("RGB", (270 * 8, 480 * 2))
        for k, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((k % 8) * 270, (k // 8) * 480))
        sh.save(f"{B}/sheet.png")
        sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 6.3)
    import soundfile as sf
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{C0:.2f}",
                    f"{B0:.2f}", f"{C0:.2f}", "124", "56"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    fx, _ = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
