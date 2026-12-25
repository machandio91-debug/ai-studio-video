"""ScaleScope "Money at Scale": fill one 50 lb backpack with money. Pennies -> $100 bills, how much is it worth?
Numbers (checked 25 Dec 2026):
  50 lb = 22,679.6 g
  US Mint coin specs: penny 2.500 g, nickel 5.000 g, dime 2.268 g, quarter 5.670 g
  BEP: every US note weighs about 1 gram
  pennies  9,072 = ~$91      nickels 4,536 = ~$227
  dimes   10,000 = ~$1,000   quarters 4,000 = ~$1,000  (same value per pound: twist)
  $1 bills 22,680 = ~$22,680 $100 bills 22,680 = ~$2,268,000 (~$2.27 million)
  Q: 50 lb of $20 bills = ~$453,600 (A) vs ~$45,360 (B)
Format: viral value ladder "Every Mistake a Coin Press Makes, From $10 to $456,000" (CoinNook, 2.7M views, 740x):
cheap -> priceless ladder, each step a bigger price tag; plus Mark Tilbury "How Much Is 20 lbs of Coins Worth?" (731K).
Hook: guess A/B/C. All visuals drawn here (generic coins/bills, own backpack).
Usage: python3 ss_pack.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from ss_news import news_wrap, thumbnail
from ss_hook import guess_hook, hook_sfx, duck

B = sys.argv[1]
WHITE, YELLOW, MINT = (255, 255, 255), (255, 214, 70), (150, 255, 190)
CASH, CASH_D, CASH_L = (80, 175, 100), (30, 95, 55), (180, 235, 185)
PACK, PACK_D, PACK_L = (230, 110, 60), (150, 60, 30), (255, 170, 120)

A1 = 6.0
TIERS = [  # name, count, value, kind, colour
    ("PENNIES", "9,072 COINS", "$91", "coin", (200, 115, 60)),
    ("NICKELS", "4,536 COINS", "$227", "coin", (185, 190, 195)),
    ("DIMES", "10,000 COINS", "$1,000", "coin", (210, 215, 222)),
    ("QUARTERS", "4,000 COINS", "$1,000", "coin", (195, 200, 208)),
    ("$1 BILLS", "22,680 BILLS", "$22,680", "bill", CASH),
    ("$100 BILLS", "22,680 BILLS", "$2,268,000", "bill", CASH),
]
T0, STEP = 6.6, 2.5
TT = [T0 + k * STEP for k in range(len(TIERS))]
Q0 = TT[-1] + 3.4
DUR = Q0 + 5.2
LOOP0 = DUR - 0.5
PX, PY = 540, 1010          # backpack centre


def bg():
    img = grad([(0, hexc("#03181a")), (0.55, hexc("#06302c")), (1, hexc("#020c0c"))]).convert("RGBA")
    glow(img, W / 2, 1000, 540, (20, 120, 100), 200, 120)
    return img


BG = bg()


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


def stamp(img, lines, cols, t0, t, y, edge=YELLOW, size=70):
    sc = 1.6 - 0.6 * ease(min(1, (t - t0) / 0.18))
    lab = text_img(lines, size, cols, 12)
    pad = 28
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(4, 20, 20, 240),
                                          outline=edge + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(-3, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def coin(r, col):
    im = Image.new("RGBA", (2 * r + 4, 2 * r + 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    dk = tuple(int(c * 0.65) for c in col)
    d.ellipse([2, 2, 2 * r + 2, 2 * r + 2], fill=col + (255,), outline=dk + (255,), width=max(2, r // 7))
    d.ellipse([r * 0.45 + 2, r * 0.45 + 2, r * 1.55 + 2, r * 1.55 + 2], outline=dk + (255,), width=max(1, r // 12))
    return im


def bill(w):
    h = int(w * 0.425)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], max(2, w // 40), fill=CASH + (255,), outline=CASH_D + (255,), width=max(2, w // 60))
    d.ellipse([w * 0.38, h * 0.18, w * 0.62, h * 0.82], fill=CASH_L + (255,), outline=CASH_D + (255,), width=max(1, w // 80))
    return im


def backpack(img, fill, kind, col, t):
    """Drawn backpack; its open top shows the money inside, filled to `fill` (0..1)."""
    d = ImageDraw.Draw(img)
    x0, x1, y0, y1 = PX - 260, PX + 260, PY - 250, PY + 330
    # straps
    d.rounded_rectangle([x0 + 70, y0 - 150, x0 + 130, y0 + 40], 30, outline=PACK_D + (255,), width=26)
    d.rounded_rectangle([x1 - 130, y0 - 150, x1 - 70, y0 + 40], 30, outline=PACK_D + (255,), width=26)
    d.rounded_rectangle([x0, y0, x1, y1], 90, fill=PACK + (255,), outline=PACK_D + (255,), width=12)
    # window showing contents
    wx0, wx1, wy0, wy1 = x0 + 60, x1 - 60, y0 + 50, y1 - 170
    d.rounded_rectangle([wx0, wy0, wx1, wy1], 40, fill=(30, 20, 18, 255))
    top = wy1 - (wy1 - wy0) * fill
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    r = random.Random(7)
    y = wy1 - 20
    while y > top:
        x = wx0 + 10
        while x < wx1 - 30:
            if kind == "coin":
                paste(layer, coin(26, col), x + r.uniform(0, 10) + 20, y)
                x += 48
            else:
                paste(layer, bill(110).rotate(r.uniform(-12, 12), expand=True), x + 55, y)
                x += 100
        y -= 34 if kind == "coin" else 38
    m = Image.new("L", img.size, 0)
    ImageDraw.Draw(m).rounded_rectangle([wx0, wy0, wx1, wy1], 40, fill=255)
    img.paste(layer, (0, 0), Image.composite(layer, Image.new("RGBA", img.size, (0, 0, 0, 0)), m))
    # pocket + weight tag
    d.rounded_rectangle([x0 + 70, y1 - 150, x1 - 70, y1 - 40], 40, fill=PACK_L + (255,), outline=PACK_D + (255,), width=8)
    paste(img, text_img([f"{int(round(50 * fill))} LB"], 70, [PACK_D], 0), PX, y1 - 95)


def falling(img, kind, col, t, t0):
    r = random.Random(int(t0 * 10))
    for k in range(9):
        ph = ((t - t0) * 1.6 + k / 9) % 1
        x = PX - 200 + r.uniform(0, 400)
        y = 560 + ph * 260
        a = ph * 6 + k
        it = coin(30, col) if kind == "coin" else bill(120)
        paste(img, it.rotate(math.degrees(a) % 360, expand=True), x, y, 1, 1 - ph * 0.3)


def hook(img, t):
    paste(img, text_img(["ONE 50 LB BACKPACK"], 50, [WHITE], 8), W / 2, 280)
    paste(img, text_img(["FULL OF $100 BILLS"], 80, [CASH_L], 12), W / 2, 372)
    f = min(1.0, t / A1)
    falling(img, "bill", CASH, t, 0)
    backpack(img, f, "bill", CASH, t)
    if t >= A1:
        stamp(img, ["$2,268,000", "~$2.27 MILLION"], [CASH_L, WHITE], A1, t, 820)


def ladder(img, t, k):
    name, cnt, val, kind, col = TIERS[k]
    t0 = TT[k]
    a = prog(t, t0, t0 + 0.25)
    paste(img, text_img([f"50 LB OF {name}"], 64, [WHITE], 10), W / 2, 280, 1, a)
    vt = text_img([val], 120, [YELLOW if k < 5 else CASH_L], 14)
    paste(img, vt, W / 2, 400, (0.7 + 0.3 * back(min(1.0, (t - t0) / 0.35))) * min(1.0, 1000 / vt.width), a)
    paste(img, text_img([cnt], 44, [MINT], 8), W / 2, 495, 1, a)
    f = prog(t, t0, t0 + 1.4)
    falling(img, kind, col, t, t0)
    backpack(img, f, kind, col, t)
    # ladder of past tiers on the right edge
    for j in range(k + 1):
        yy = 1420 - j * 0
    if k == 3 and t >= t0 + 1.2:
        stamp(img, ["SAME AS DIMES!", "$ PER POUND IS EQUAL"], [YELLOW, WHITE], t0 + 1.2, t, 640, size=56)
    if k == 5 and t >= t0 + 1.4:
        stamp(img, ["25,000x THE PENNIES"], [YELLOW], t0 + 1.4, t, 640, size=62)


def steps_bar(img, t, k):
    """Small price ladder at the bottom: every tier so far, cheapest left."""
    xs = [110 + i * 172 for i in range(6)]
    for i in range(k + 1):
        on = i == k
        lab = text_img([TIERS[i][2]], 34 if i < 5 else 28, [YELLOW if on else (200, 220, 215)], 6)
        h = 40 + i * 26
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([xs[i] - 70, 1500 - h, xs[i] + 70, 1500], 12,
                            fill=((60, 170, 120, 255) if on else (30, 80, 70, 230)))
        paste(img, lab, xs[i], 1500 - h - 24, min(1.0, 150 / lab.width))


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
    paste(img, text_img(["SAME 50 LB BACKPACK OF $20 BILLS"], 46, [WHITE], 8), W / 2, 280)
    paste(img, text_img(["HOW MUCH?"], 110, [YELLOW], 12), W / 2, 385)
    choice_card(img, 290, 830, "A", ["ABOUT", "$453,600"], CASH_L)
    choice_card(img, 790, 830, "B", ["ABOUT", "$45,360"], (150, 200, 255))
    paste(img, text_img(["VS"], 90, [YELLOW], 12), W / 2, 830)
    paste(img, text_img(["COMMENT A OR B"], 60, [WHITE], 8), W / 2, 1200, 1, p)


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = 0.0
    if t < T0:
        hook(img, t)
    elif t < Q0:
        k = max(i for i in range(len(TT)) if TT[i] <= t)
        ladder(img, t, k)
        steps_bar(img, t, k)
    else:
        question(img, t)
    for tc in TT + [Q0]:
        if tc <= t < tc + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.6 * (1 - (t - tc) / 0.12)).convert("RGBA")
    return img


HOOKED = guess_hook(frame_at, ["50 LB OF $100 BILLS.", "HOW MUCH IS IT?"],
                    ["$227,000", "$2.27 MILLION", "$22 MILLION"], answer=1, reveal_t=A1, reveal_y=1150)

TICKER = ("50 LB OF PENNIES: ~$91   •   NICKELS: ~$227   •   DIMES OR QUARTERS: ~$1,000   •   $1 BILLS: ~$22,680   •   "
          "$100 BILLS: ~$2.27 MILLION   •   JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    c = Image.new("RGBA", (300, 300), (0, 0, 0, 0))
    paste(c, coin(120, (200, 115, 60)), 150, 150)
    b = Image.new("RGBA", (300, 300), (0, 0, 0, 0))
    paste(b, bill(280), 150, 150)
    return thumbnail(path, "ONE 50 LB BACKPACK", ["$91 OF PENNIES", "VS $2.27 MILLION"], [c, b], tag="MONEY AT SCALE", bg=BG)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(25)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(0.5 * sr)) / sr
    def boom(g=0.9):
        f = 55 + 80 * np.exp(-t3 * 25)
        return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 10) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.25
    tc = np.arange(int(0.06 * sr)) / sr
    for k, (name, cnt, val, kind, col) in enumerate(TIERS):
        t0 = TT[k]
        put(t0 + 0.05, boom(0.35 + 0.12 * k))
        for j in range(14):                               # coin clinks / paper flicks while it fills
            if kind == "coin":
                w = np.sin(2 * np.pi * (2600 + 300 * (j % 3)) * tc) * np.exp(-tc * 80) * 0.06
            else:
                w = rnd.normal(0, 1, len(tc)) * np.exp(-tc * 60) * 0.05
            put(t0 + 0.1 + j * 0.09, w)
    put(TT[5] + 1.4, boom(1.0))
    w = np.arange(int(0.45 * sr)) / sr
    put(Q0 - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    tch = np.arange(int(1.6 * sr)) / sr
    chime = sum(np.sin(2 * np.pi * f * tch) * g for f, g in ((1047, 0.25), (1568, 0.15), (2093, 0.08)))
    put(LOOP0 - 1.5, chime * np.exp(-tch * 2.5))
    a += hook_sfx(total, reveal_t=A1, sr=sr)[:n]
    return a, sr


if __name__ == "__main__":
    g = 50 * 453.59237
    print({n: round(g / w * v, 2) for n, w, v in (("p", 2.5, .01), ("n", 5, .05), ("d", 2.268, .1), ("q", 5.67, .25), ("1", 1, 1), ("20", 1, 20), ("100", 1, 100))}, "DUR", DUR)
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(HOOKED, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.5, 1.3, 2.25, 4.0, 6.3, 7.8, 10.2, 12.6, 14.0, 15.5, 18.0, 20.5, 22.5, 24.0, DUR - 0.3]
        sh = Image.new("RGB", (270 * 8, 480 * 2))
        for k, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((k % 8) * 270, (k // 8) * 480))
        sh.save(f"{B}/sheet.png")
        sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 6.3)
    import soundfile as sf
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{A1:.2f}",
                    f"{A1 - 1.2:.2f}", f"{A1:.2f}", "124", "50"], check=True)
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
