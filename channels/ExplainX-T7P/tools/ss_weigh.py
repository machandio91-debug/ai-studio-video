"""ScaleScope "Money at Scale" M9 (+M11, M12): how much does $1 million weigh?
Numbers (verified 22 Dec 2026):
  US banknote ~1 g each (any value; BEP figure as commonly cited)  -> $1M in $100s = 10,000 notes = ~10 kg = ~22 lb
                                                                    -> $1M in $1s = 1,000,000 notes = ~1,000 kg = ~2,200 lb
  Quarter 5.67 g (31 U.S.C. 5112, US Mint)  -> 4,000,000 x 5.67 g = 22,680 kg = ~50,000 lb
  Penny 2.5 g (US Mint, since 1982)         -> 100,000,000 x 2.5 g = 250,000 kg = ~551,000 lb
  Biggest blue whales: 330,000+ lb (NOAA Fisheries, Antarctic) -> pennies ~1.7x
  Pennies / $100 bills = 250,000 / 10 = 25,000x
Format (benchmark 2l: Mark Tilbury "How Much Is 20 lbs of Coins Worth?" 541K in 3 days, + An-Ki Scale tier escalation):
weight question, pile on a scale with a climbing readout, tier ladder, giant comparison, A/B choice board.
Drawn here: a freight scale with a digital readout, a growing penny mound, area-true blocks, a seesaw with a whale.
Hook type: guess A/B/C. Usage: python3 ss_weigh.py <build_dir> [stills]"""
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
SIL, SIL_D, SIL_L = (175, 185, 200), (100, 110, 125), (230, 235, 245)
SEA, SEA_D, SEA_L = (70, 120, 200), (35, 65, 120), (150, 190, 255)

LB = {"h": 22, "o": 2205, "q": 50000, "p": 551156}   # $100s, $1s, quarters, pennies (lb)
WHALE = 330000

A0, A1 = 0.0, 6.0      # pennies pour onto the scale -> reveal 551,000 LB
B0, B1 = 6.6, 13.6     # same $1M, 4 ways (area-true blocks)
C0, C1 = 14.2, 19.6    # seesaw: pennies vs the biggest blue whale
Q0 = 20.2
DUR = 25.5
LOOP0 = DUR - 0.5


def bg():
    img = grad([(0, hexc("#1a0f08")), (0.6, hexc("#2a1a10")), (1, hexc("#0a0604"))]).convert("RGBA")
    glow(img, W / 2, 1050, 560, (150, 80, 30), 230, 120)
    return img


BG = bg()
_r = random.Random(9)
DROPS = [(_r.uniform(260, 820), _r.random(), _r.uniform(0.8, 1.3)) for _ in range(60)]


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


def lin(t, a, b):
    return max(0.0, min(1.0, (t - a) / (b - a)))


def header(img, top, big, line3=None, col=YELLOW):
    paste(img, text_img([top], 44, [WHITE], 8), W / 2, 268)
    bt = text_img([big], 86, [col], 12)
    paste(img, bt, W / 2, 360, min(1.0, 1000 / bt.width))
    if line3:
        paste(img, text_img([line3], 40, [MINT], 8), W / 2, 440)


def stamp(img, lines, cols, t0, t, y, edge=COP_L):
    p = t - t0
    sc = 1.6 - 0.6 * ease(min(1, p / 0.18))
    lab = text_img(lines, 70, cols, 12)
    pad = 28
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(30, 15, 8, 240),
                                          outline=edge + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(-3, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def mound(img, cx, base, w, h):
    """A pile of pennies: copper half-ellipse with coin rims on it."""
    if h < 2:
        return
    d = ImageDraw.Draw(img)
    d.chord([cx - w / 2, base - h, cx + w / 2, base + h], 180, 360, fill=COP + (255,), outline=COP_L + (255,), width=5)
    rr = random.Random(int(w))
    for _ in range(int(min(260, w * h / 900))):
        x = rr.uniform(-0.48, 0.48)
        yy = rr.random() * math.sqrt(max(0.0, 1 - (2 * x) ** 2))
        px, py = cx + x * w, base - yy * h * 0.96
        s = 13
        d.ellipse([px - s, py - s * 0.45, px + s, py + s * 0.45], fill=(COP_L if rr.random() < 0.5 else COP_D) + (255,))


def scale(img, reading, t):
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([150, 1400, 930, 1450], 14, fill=(80, 85, 95, 255), outline=(180, 185, 195, 255), width=5)
    d.rectangle([200, 1450, 250, 1500], fill=(60, 62, 70, 255))
    d.rectangle([830, 1450, 880, 1500], fill=(60, 62, 70, 255))
    # digital readout
    box = [240, 470, 840, 620]
    d.rounded_rectangle(box, 22, fill=(10, 14, 10, 255), outline=(120, 125, 135, 255), width=8)
    lt = text_img([f"{int(round(reading, -3)):,} LB"], 92, [(110, 255, 140)], 0)
    paste(img, lt, 540, 545, min(1.0, 560 / lt.width))


def stage_a(img, t):
    p = lin(t, A0 + 0.05, A1)
    w = LB["p"] * p ** 2
    header(img, "$1 MILLION IN PENNIES ON A SCALE", "100,000,000 PENNIES", "2.5 g each (US Mint)", col=COP_L)
    hh = 60 + 640 * math.sqrt(p)
    mound(img, W / 2, 1400, 300 + 460 * math.sqrt(p), hh)
    d = ImageDraw.Draw(img)
    if t < A1:
        for x, ph, sp in DROPS:     # falling coins
            y = 640 + ((t * 700 * sp + ph * 800) % 800)
            if y < 1400 - hh * 0.8:
                d.ellipse([x - 12, y - 6, x + 12, y + 6], fill=COP_L + (255,))
    scale(img, w, t)
    if t >= A1:
        stamp(img, ["551,000 LB", "($1 MILLION IN PENNIES)"], [YELLOW, WHITE], A1, t, 860)


def block(size, kind):
    s = max(4, int(size))
    im = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    fill, line, edge = {"h": (CASH, CASH_D, CASH_L), "o": (CASH, CASH_D, CASH_L),
                        "q": (SIL, SIL_D, SIL_L), "p": (COP, COP_D, COP_L)}[kind]
    d.rectangle([0, 0, s - 1, s - 1], fill=fill + (255,))
    if s > 20:
        step = 12 if kind in "ho" else 18
        for y in range(step, s, step):
            d.line([4, y, s - 5, y], fill=line + (160,), width=3)
        d.rectangle([0, 0, s - 1, s - 1], outline=edge + (255,), width=4)
    return im


TIERS = [("h", "$100 BILLS", "22 LB", 120, 1170), ("o", "$1 BILLS", "2,200 LB", 275, 960),
         ("q", "QUARTERS", "50,000 LB", 470, 1100), ("p", "PENNIES", "551,000 LB", 810, 830)]
BASE_B = 1320
SIDE_P = 440


def stage_b(img, t):
    header(img, "THE SAME $1 MILLION IN...", "4 WAYS, 4 WEIGHTS", "block area = weight", col=MINT)
    d = ImageDraw.Draw(img)
    d.line([60, BASE_B, 1020, BASE_B], fill=(200, 170, 140, 255), width=6)
    for k, (kind, name, lb, x, ly) in enumerate(TIERS):
        tk = B0 + 0.2 + 1.4 * k
        if t < tk:
            continue
        a = prog(t, tk, tk + 0.25)
        side = SIDE_P * math.sqrt(LB[kind] / LB["p"]) * (0.6 + 0.4 * back(min(1.0, (t - tk) / 0.35)))
        bl = block(side, kind)
        paste(img, bl, x, BASE_B - bl.height / 2, 1.0, a)
        col = {"h": CASH_L, "o": CASH_L, "q": SIL_L, "p": COP_L}[kind]
        paste(img, text_img([name, lb], 40, [WHITE, col], 7), x, ly, 1.0, a)
        if kind in "ho":       # tiny blocks get a pointer
            d.line([x, ly + 52, x, BASE_B - max(6, side) - 10], fill=col + (int(255 * a),), width=4)
    if t >= B1 - 1.2:
        stamp(img, ["PENNIES = 25,000x", "HEAVIER THAN $100s"], [YELLOW, WHITE], B1 - 1.2, t, 600)


def whale(w):
    h = int(w * 0.36)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([0, h * 0.18, w * 0.8, h * 0.95], fill=SEA + (255,), outline=SEA_L + (255,), width=5)
    d.polygon([(w * 0.74, h * 0.5), (w, h * 0.12), (w * 0.93, h * 0.55), (w, h * 0.92)], fill=SEA_D + (255,))
    d.ellipse([w * 0.1, h * 0.62, w * 0.62, h * 0.95], fill=SEA_L + (110,))
    d.ellipse([w * 0.12, h * 0.45, w * 0.12 + 14, h * 0.45 + 14], fill=(10, 20, 40, 255))
    d.polygon([(w * 0.45, h * 0.24), (w * 0.52, h * 0.05), (w * 0.56, h * 0.26)], fill=SEA_D + (255,))
    return im


def stage_c(img, t):
    header(img, "PENNIES vs THE BIGGEST BLUE WHALE", "551,000 LB vs 330,000 LB", "whale: NOAA Fisheries", col=SEA_L)
    land = prog(t, C0 + 0.3, C0 + 1.1)
    tilt = -9 * prog(t, C0 + 1.1, C0 + 2.0)          # pennies side goes down (left)
    cx, cy = 540, 1240
    d = ImageDraw.Draw(img)
    d.polygon([(cx, cy), (cx - 70, 1430), (cx + 70, 1430)], fill=(110, 115, 125, 255), outline=(190, 195, 205, 255))
    d.rectangle([60, 1430, 1020, 1446], fill=(90, 70, 55, 255))
    plank = Image.new("RGBA", (980, 760), (0, 0, 0, 0))
    pd_ = ImageDraw.Draw(plank)
    pd_.rounded_rectangle([0, 600, 979, 640], 12, fill=(150, 105, 70, 255), outline=(220, 180, 140, 255), width=5)
    mound(plank, 230, 600, 400, 330)
    wh = whale(440)
    plank.alpha_composite(wh, (520, int(600 - wh.height - (1 - land) * 560)))
    plank = plank.rotate(-tilt, center=(490, 620), resample=Image.BICUBIC)
    img.alpha_composite(plank, (cx - 490, cy - 620))
    paste(img, text_img(["551,000 LB"], 52, [COP_L], 8), 250, 560)
    paste(img, text_img(["330,000 LB"], 52, [SEA_L], 8), 830, 560)
    if t >= C1 - 1.4:
        stamp(img, ["$1M IN PENNIES =", "~1.7 BLUE WHALES"], [YELLOW, WHITE], C1 - 1.4, t, 760, edge=SEA_L)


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
    header(img, "YOU CAN CARRY IT HOME. WHICH ONE?", "PICK YOUR $1 MILLION", None, col=YELLOW)
    choice_card(img, 290, 830, "A", ["$100 BILLS", "22 LB"], CASH_L)
    choice_card(img, 790, 830, "B", ["PENNIES", "551,000 LB"], COP_L)
    paste(img, text_img(["VS"], 90, [YELLOW], 12), W / 2, 830)
    paste(img, text_img(["COMMENT A OR B"], 60, [WHITE], 8), W / 2, 1200, 1, p)


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = A0
    if t < B0:
        stage_a(img, t)
    elif t < C0:
        stage_b(img, t)
    elif t < Q0:
        stage_c(img, t)
    else:
        question(img, t)
    for tc in (B0, C0, Q0):
        if tc <= t < tc + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.6 * (1 - (t - tc) / 0.12)).convert("RGBA")
    return img


HOOKED = guess_hook(frame_at, ["$1 MILLION IN PENNIES.", "HOW MUCH DOES IT WEIGH?"],
                    ["5,500 LB", "55,000 LB", "551,000 LB"], answer=2, reveal_t=A1, reveal_y=1100)

TICKER = ("$1 MILLION IN PENNIES: 100,000,000 x 2.5 g = ~551,000 LB   •   QUARTERS: 4,000,000 x 5.67 g = ~50,000 LB   •   "
          "$1 BILLS: ~2,200 LB   •   $100 BILLS: ~22 LB   •   JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    im = Image.new("RGBA", (480, 420), (0, 0, 0, 0))
    mound(im, 240, 400, 460, 360)
    cash = block(150, "h")
    return thumbnail(path, "HOW HEAVY IS $1 MILLION?", ["IN PENNIES:", "551,000 LB"], [cash, im],
                     tag="MONEY AT SCALE", bg=BG)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(31)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    tt = np.arange(int(0.06 * sr)) / sr
    def clink(f, g=0.08):
        return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 2.76 * tt)) * np.exp(-tt * 70) * g
    for k in range(60):                                  # coins pouring (after the hook ticks)
        t0 = 2.4 + k * (A1 - 2.6) / 60
        put(t0, clink(1500 + rnd.uniform(-300, 300), 0.06 + 0.06 * k / 60))
    t3 = np.arange(int(0.5 * sr)) / sr
    def boom(g=0.9):
        f = 55 + 80 * np.exp(-t3 * 25)
        return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 10) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.25
    for k in range(4):                                   # each tier lands heavier
        put(B0 + 0.2 + 1.4 * k, boom(0.35 + 0.2 * k))
    for tg in (B1 - 1.2, C0 + 1.1, C1 - 1.4):
        put(tg, boom(0.9))
    for tw in (B0, C0, Q0):
        w = np.arange(int(0.45 * sr)) / sr
        put(tw - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    tc = np.arange(int(1.6 * sr)) / sr
    chime = sum(np.sin(2 * np.pi * f * tc) * g for f, g in ((1047, 0.25), (1568, 0.15), (2093, 0.08)))
    put(LOOP0 - 1.5, chime * np.exp(-tc * 2.5))
    a += hook_sfx(total, reveal_t=A1, sr=sr)[:n]
    return a, sr


if __name__ == "__main__":
    print({k: v for k, v in LB.items()}, "p/h", 250000 / 10, "p/whale", LB["p"] / WHALE)
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(HOOKED, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.5, 1.3, 2.25, 4.0, 6.3, 7.5, 9.0, 11.6, 12.8, 14.8, 16.5, 18.6, 21.0, 24.0, DUR - 0.3]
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
