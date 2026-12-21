"""ScaleScope "Money at Scale" M7: a penny doubled every day vs $1 million today.
Pure math (no outside data): day n = $0.01 x 2^(n-1).
Day 20 = $5,242.88, day 27 = $671,088.64, day 28 = $1,342,177.28 (first day over $1M),
day 30 = $5,368,709.12 (~5.4x the million), day 40 = $5,497,558,138.88 (~$5.5 billion),
day 50 = $5,629,499,534,213.12 (~$5.6 trillion). Day 20 is only ~0.1% of day 30.
Format (2i model: "1 Million or Penny That Doubles?", 5.2M views, 432K subs: binary choice screen at frame 0,
balance jumps faster and faster at milestones, a day-40 escalation) + 2j guess hook + 2j-b sound kit.
Drawn here: a bar race ($1M vault vs a copper penny bar), a 30-day grid, a growing coin. Hook type: guess A/B/C.
Usage: python3 ss_penny.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from ss_news import news_wrap, thumbnail
from ss_hook import guess_hook, hook_sfx, duck

B = sys.argv[1]
WHITE, YELLOW, MINT, PINK = (255, 255, 255), (255, 214, 70), (150, 255, 190), (255, 130, 170)
COP, COP_D, COP_L = (215, 120, 60), (140, 70, 30), (255, 180, 120)
CASH, CASH_D, CASH_L = (70, 170, 95), (30, 95, 55), (170, 225, 175)


def val(day):
    return 0.01 * 2 ** (day - 1)


def money(v):
    if v >= 1e12:
        return f"${v / 1e12:.1f} TRILLION"
    if v >= 1e9:
        return f"${v / 1e9:.1f} BILLION"
    return f"${v:,.2f}"


A0, A1 = 0.0, 6.0      # days 1 -> 28 (reveal: the penny passes $1M)
B0, B1 = 6.6, 11.0     # days 28 -> 30, zoom out
C0, C1 = 11.6, 16.2    # 30-day grid: day 20 is only 0.1%
D0, D1 = 16.8, 21.4    # keep doubling -> day 50
Q0 = 22.0
DUR = 25.5
LOOP0 = DUR - 0.5


def bg():
    img = grad([(0, hexc("#04161a")), (0.6, hexc("#0a2a2a")), (1, hexc("#020a0c"))]).convert("RGBA")
    glow(img, W / 2, 1000, 560, (40, 120, 110), 230, 130)
    return img


BG = bg()
_r = random.Random(5)
DUST = [(_r.randrange(W), _r.randrange(240, 1500), _r.random() * 6.28) for _ in range(50)]


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


def lin(t, a, b):
    return max(0.0, min(1.0, (t - a) / (b - a)))


def dust(img, t):
    d = ImageDraw.Draw(img)
    for x, y, ph in DUST:
        a = int(70 + 70 * math.sin(t * 2 + ph))
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(200, 255, 240, a))


def header(img, top, big, line3=None, col=YELLOW):
    paste(img, text_img([top], 44, [WHITE], 8), W / 2, 268)
    bt = text_img([big], 86, [col], 12)
    paste(img, bt, W / 2, 360, min(1.0, 1000 / bt.width))
    if line3:
        paste(img, text_img([line3], 40, [MINT], 8), W / 2, 440)


def stamp(img, lines, cols, t0, t, y):
    p = t - t0
    sc = 1.6 - 0.6 * ease(min(1, p / 0.18))
    lab = text_img(lines, 70, cols, 12)
    pad = 28
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(8, 35, 35, 240),
                                          outline=COP_L + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(3, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def coin(size, label="1¢"):
    c = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    d.ellipse([0, 0, size - 1, size - 1], fill=COP_D + (255,))
    k = max(3, size // 14)
    d.ellipse([k, k, size - 1 - k, size - 1 - k], fill=COP + (255,))
    d.ellipse([2 * k, 2 * k, size - 1 - 2 * k, size - 1 - 2 * k], outline=COP_L + (255,), width=max(2, k // 2))
    if label and size >= 60:
        lt = text_img([label], int(size * 0.36), [WHITE], max(2, size // 40))
        c.alpha_composite(lt, ((size - lt.width) // 2, (size - lt.height) // 2))
    return c


BASE = 1420
def bars(img, day, ppm, t, show_line=True):
    """$1M vault bar (left) vs penny bar (right). ppm = pixels per $1 million."""
    d = ImageDraw.Draw(img)
    # vault bar
    hv = max(6, ppm)
    x0, x1 = 170, 440
    d.rounded_rectangle([x0, BASE - hv, x1, BASE], 18, fill=CASH + (255,), outline=CASH_L + (255,), width=6)
    y = BASE - 16
    k = 0
    while y > BASE - hv + 12:
        d.line([x0 + 14, y, x1 - 14, y], fill=(CASH_D if k % 2 else CASH_L) + (150,), width=3)
        y -= 16; k += 1
    paste(img, text_img(["$1M TODAY"], 44, [CASH_L], 8), (x0 + x1) / 2, BASE + 46)
    # penny bar
    v = val(day)
    hp = max(4, v / 1e6 * ppm)
    px0, px1 = 640, 910
    top = BASE - hp
    d.rounded_rectangle([px0, max(top, 540), px1, BASE], 18, fill=COP + (255,), outline=COP_L + (255,), width=6)
    y = BASE - 12
    k = 0
    while y > max(top, 540) + 10:
        d.line([px0 + 14, y, px1 - 14, y], fill=(COP_D if k % 2 else COP_L) + (140,), width=3)
        y -= 12; k += 1
    paste(img, coin(120), (px0 + px1) / 2, max(top, 540) - 64)
    paste(img, text_img(["THE PENNY"], 44, [COP_L], 8), (px0 + px1) / 2, BASE + 46)
    # $1M line
    if show_line:
        for xx in range(110, 970, 40):
            d.line([xx, BASE - hv, xx + 22, BASE - hv], fill=YELLOW + (230,), width=5)
        paste(img, text_img(["$1M"], 34, [YELLOW], 6), 1010, BASE - hv)


def pill(img, x, y, day, amount, col=COP_L):
    lab = text_img([f"DAY {day}", amount], 60, [WHITE, col], 10)
    pad = 24
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([0, 0, box.width - 1, box.height - 1], 34, fill=(0, 0, 0, 170),
                                          outline=col + (255,), width=5)
    box.alpha_composite(lab, (pad, pad))
    paste(img, box, x, y, min(1.0, 900 / box.width))


def stage_a(img, t):
    p = lin(t, A0 + 0.1, A1)
    day = 1 + int(round(27 * p))
    header(img, "$1 MILLION NOW  vs  1¢ DOUBLED DAILY", money(val(day)), "the penny, today")
    bars(img, day, 300, t)
    if t >= 2.4:
        pill(img, 775, 820, day, money(val(day)))
    if t >= A1:
        stamp(img, ["DAY 28: THE PENNY WINS", "$1,342,177"], [WHITE, YELLOW], A1, t, 620)


def stage_b(img, t):
    p = lin(t, B0 + 0.3, B1 - 1.1)
    dayf = 28 + 2 * p
    day = int(dayf + 1e-6)
    z = prog(t, B0 + 0.3, B1 - 1.1)
    ppm = 300 - (300 - 860 / 5.37) * z          # zoom out so day 30 still fits
    header(img, "2 MORE DAYS OF DOUBLING...", money(val(day)), "the penny keeps going", col=COP_L)
    bars(img, day, ppm, t)
    pill(img, 775, 1180 - 120 * z if day < 30 else 1060, day, money(val(day)))
    if t >= B1 - 1.0:
        stamp(img, ["DAY 30 = $5.37 MILLION", "5x THE MILLION"], [COP_L, WHITE], B1 - 1.0, t, 620)


def grid(img, lit, t, hi=None):
    d = ImageDraw.Draw(img)
    cw, ch, gx, gy = 158, 150, 70, 510
    for i in range(30):
        day = i + 1
        r, c = divmod(i, 6)
        x, y = gx + c * (cw + 8), gy + r * (ch + 8)
        on = day <= lit
        share = val(day) / val(30)
        if not on:
            fill = (20, 45, 45, 255)
        elif share < 0.002:
            fill = (60, 80, 70, 255)
        else:
            k = min(1.0, 0.35 + share)
            fill = tuple(int(a * k + b * (1 - k)) for a, b in zip(COP, (60, 80, 70))) + (255,)
        out = YELLOW if (hi and hi[0] <= day <= hi[1]) else (90, 140, 130)
        d.rounded_rectangle([x, y, x + cw, y + ch], 18, fill=fill, outline=out + (255,), width=5 if hi and hi[0] <= day <= hi[1] else 3)
        paste(img, text_img([f"{day}"], 34, [WHITE], 5), x + 30, y + 30)
        if on:
            v = val(day)
            s = (f"${v / 1e6:.1f}M" if v >= 1e6 else f"${v / 1e3:.0f}K" if v >= 1e4 else
                 f"${v:,.0f}" if v >= 10 else f"{v * 100:.0f}¢" if v < 1 else f"${v:.2f}")
            lt = text_img([s], 38 if len(s) < 6 else 32, [WHITE], 6)
            paste(img, lt, x + cw / 2, y + ch / 2 + 22, min(1.0, (cw - 12) / lt.width))


def stage_c(img, t):
    p = lin(t, C0 + 0.2, C1 - 1.8)
    lit = int(round(30 * p))
    header(img, "ALL 30 DAYS OF THE PENNY", "DAY 20? ONLY $5,242", "10 days before the end", col=MINT)
    grid(img, max(1, lit), t, hi=(20, 20) if lit >= 20 else None)
    if t >= C1 - 1.4:
        stamp(img, ["DAY 20 = JUST 0.1%", "OF THE DAY 30 PILE"], [YELLOW, WHITE], C1 - 1.4, t, 1420)


def stage_d(img, t):
    p = lin(t, D0 + 0.2, D1 - 1.4)
    day = 30 + int(round(20 * p))
    header(img, "WHAT IF IT KEPT DOUBLING?", money(val(day)), "same penny, more days", col=PINK)
    # a coin that swells until it fills the screen
    s = 200 + 640 * prog(t, D0, D1 - 1.4)
    paste(img, coin(int(s), "1¢"), W / 2, 980)
    pill(img, W / 2, 1380, day, money(val(day)), col=PINK)
    marks = [(40, "DAY 40 = $5.5 BILLION"), (50, "DAY 50 = $5.6 TRILLION")]
    yy = 560
    for dm, txt in marks:
        if day >= dm:
            paste(img, text_img([txt], 50, [WHITE], 8), W / 2, yy)
        yy += 70
    if t >= D1 - 1.2:
        stamp(img, ["DAY 50 = $5.6 TRILLION", "FROM ONE PENNY"], [PINK, WHITE], D1 - 1.2, t, 980)


def choice_card(img, x, y, letter, lines, col, a=1.0):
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
    paste(img, box, x, y, 1.0, a)


def question(img, t):
    p = prog(t, Q0, Q0 + 0.4)
    header(img, "DAY 30: $5.37M  •  DAY 50: $5.6 TRILLION", "WHICH ONE DO YOU TAKE?", None, col=YELLOW)
    choice_card(img, 290, 830, "A", ["$1 MILLION", "TODAY"], CASH_L)
    choice_card(img, 790, 830, "B", ["1¢ DOUBLED", "FOR 30 DAYS"], COP_L)
    paste(img, text_img(["VS"], 90, [YELLOW], 12), W / 2, 830)
    paste(img, text_img(["COMMENT A OR B"], 60, [WHITE], 8), W / 2, 1200, 1, p)


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = A0
    dust(img, t)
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


HOOKED = guess_hook(frame_at, ["1¢ DOUBLED EVERY DAY.", "WHEN DOES IT BEAT $1 MILLION?"],
                    ["DAY 15", "DAY 28", "DAY 60"], answer=1, reveal_t=A1, reveal_y=1080)

TICKER = ("A PENNY DOUBLED DAILY: DAY N = $0.01 x 2^(N-1)   •   DAY 28 = $1,342,177   •   DAY 30 = $5,368,709   •   "
          "DAY 40 = ~$5.5 BILLION   •   DAY 50 = ~$5.6 TRILLION   •   JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    im = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    paste(im, coin(420), W / 2, 700)
    pile = im.crop((W // 2 - 230, 470, W // 2 + 230, 930))
    cash = Image.new("RGBA", (300, 420), (0, 0, 0, 0))
    d = ImageDraw.Draw(cash)
    d.rounded_rectangle([0, 0, 299, 419], 26, fill=CASH + (255,), outline=CASH_L + (255,), width=8)
    lt = text_img(["$1M"], 110, [WHITE], 10)
    cash.alpha_composite(lt, ((300 - lt.width) // 2, (420 - lt.height) // 2))
    return thumbnail(path, "1¢ DOUBLED DAILY vs $1 MILLION", ["DAY 30 =", "$5.37 MILLION"], [cash, pile],
                     tag="MONEY AT SCALE", bg=BG)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(23)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    tt = np.arange(int(0.07 * sr)) / sr
    # coin "clink" on every doubling (pitch climbs with the day)
    def clink(day):
        f = 1400 + 40 * day
        return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 60) * 0.12
    for day in range(2, 29):                                   # stage A: same timing as the picture
        t0 = A0 + 0.1 + (day - 1.5) / 27 * (A1 - A0 - 0.1)
        if t0 > 2.4:                                           # hook ticks own the first 2.4 s
            put(t0, clink(day))
    for k, day in enumerate((29, 30)):
        put(B0 + 0.3 + (k + 0.5) / 2 * (B1 - 1.4 - B0), clink(day) * 2)
    for k in range(1, 31):
        put(C0 + 0.2 + (k - 0.5) / 30 * (C1 - 2.0 - C0), clink(k) * 0.6)
    for k in range(1, 21):
        put(D0 + 0.2 + (k - 0.5) / 20 * (D1 - 1.6 - D0), clink(30 + k) * 0.8)
    for tg in (B1 - 1.0, C1 - 1.4, D1 - 1.2):                  # bass hit on each big number
        t3 = np.arange(int(0.5 * sr)) / sr
        f = 55 + 80 * np.exp(-t3 * 25)
        put(tg, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 10) * 0.9 + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.3)
    for tw in (B0, C0, D0, Q0):
        w = np.arange(int(0.45 * sr)) / sr
        put(tw - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    tc = np.arange(int(1.6 * sr)) / sr                         # clean chime at the end (before the loop)
    chime = sum(np.sin(2 * np.pi * f * tc) * g for f, g in ((1047, 0.25), (1568, 0.15), (2093, 0.08)))
    put(LOOP0 - 1.5, chime * np.exp(-tc * 2.5))
    a += hook_sfx(total, reveal_t=A1, sr=sr)[:n]
    return a, sr


if __name__ == "__main__":
    print("d20", val(20), "d28", val(28), "d30", val(30), "d40", val(40), "d50", val(50), "d20/d30", val(20) / val(30))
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
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{A1:.2f}",
                    f"{A1 - 1.2:.2f}", f"{A1:.2f}", "124", "53"], check=True)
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
