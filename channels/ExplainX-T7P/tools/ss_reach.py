"""ScaleScope "Money at Scale": $1 bills laid end to end, from $1 million to $1 trillion. How far do they reach?
Numbers (checked 23 Dec 2026):
  US note ~156 mm (6.14 in) long (BEP: "roughly the length of current U.S. currency" 156 mm)
  $1M  = 1,000,000 x 156 mm = 156 km  = ~97 miles
  $1B  = 156,000 km  = ~96,900 mi  = ~3.9x around Earth (equator 40,075 km, WGS84 radius 6,378.137 km)
  $10B = 1,560,000 km = ~4x the Earth-Moon distance (384,400 km, NASA)
  $1T  = 156,000,000 km = ~96.9M mi > 1 AU (149,597,871 km = ~93M mi, IAU) -> reaches the Sun, ~4M mi past it
  Q: $1T in $100 bills = 10B notes = 1.56M km = ~4x to the Moon (A)
Format: viral ladder "From 1 to 1M ... what you can get" (1.6M views, 21 s, 870x breakout): a value ladder, a new
tier every ~3 s, each bigger; plus An-Ki Scale zoom-out. Hook: guess A/B/C. All visuals drawn here (generic bill).
Usage: python3 ss_reach.py <build_dir> [stills]"""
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
EARTH, EARTH_L, LAND = (50, 110, 210), (140, 190, 255), (70, 170, 95)
MOON = (200, 200, 210)
SUN, SUN_L = (255, 170, 40), (255, 230, 120)

A0, A1 = 0.0, 6.0
T1, T2, T3, T4 = 6.6, 9.6, 12.6, 15.6
Q0 = 20.2
DUR = 25.5
LOOP0 = DUR - 0.5


def bg():
    img = grad([(0, hexc("#05081a")), (0.6, hexc("#0b1236")), (1, hexc("#02030a"))]).convert("RGBA")
    d = ImageDraw.Draw(img)
    r = random.Random(4)
    for _ in range(160):
        x, y, s = r.uniform(0, W), r.uniform(0, H), r.choice([1, 1, 2, 3])
        d.ellipse([x - s, y - s, x + s, y + s], fill=(255, 255, 255, r.randint(60, 200)))
    glow(img, W / 2, 1000, 520, (40, 70, 160), 220, 110)
    return img


BG = bg()


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


def header(img, top, big, line3=None, col=YELLOW):
    paste(img, text_img([top], 44, [WHITE], 8), W / 2, 268)
    bt = text_img([big], 86, [col], 12)
    paste(img, bt, W / 2, 360, min(1.0, 1000 / bt.width))
    if line3:
        paste(img, text_img([line3], 40, [MINT], 8), W / 2, 440)


def stamp(img, lines, cols, t0, t, y, edge=SUN_L):
    p = t - t0
    sc = 1.6 - 0.6 * ease(min(1, p / 0.18))
    lab = text_img(lines, 70, cols, 12)
    pad = 28
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    ImageDraw.Draw(box).rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(8, 12, 35, 240),
                                          outline=edge + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(-3, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def bill(w):
    h = int(w * 0.425)
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], max(2, w // 40), fill=CASH + (255,), outline=CASH_D + (255,), width=max(2, w // 60))
    d.ellipse([w * 0.38, h * 0.18, w * 0.62, h * 0.82], fill=CASH_L + (255,), outline=CASH_D + (255,), width=max(1, w // 80))
    lab = text_img(["$1"], max(12, int(h * 0.42)), [CASH_D], 0)
    im.alpha_composite(lab, (int(w * 0.07), int(h * 0.08)))
    return im


def earth(r):
    im = Image.new("RGBA", (2 * r + 4, 2 * r + 4), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([2, 2, 2 * r + 2, 2 * r + 2], fill=EARTH + (255,), outline=EARTH_L + (255,), width=max(2, r // 25))
    rr = random.Random(2)
    for _ in range(7):
        cx, cy, s = rr.uniform(0.25, 0.75) * 2 * r, rr.uniform(0.25, 0.75) * 2 * r, rr.uniform(0.1, 0.25) * r
        d.ellipse([cx - s, cy - s * 0.7, cx + s, cy + s * 0.7], fill=LAND + (255,))
    mask = Image.new("L", im.size, 0)
    ImageDraw.Draw(mask).ellipse([2, 2, 2 * r + 2, 2 * r + 2], fill=255)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)
    return out


def ribbon_arc(img, cx, cy, r, a0, a1, width=14):
    d = ImageDraw.Draw(img)
    n = max(2, int(abs(a1 - a0) * 40))
    pts = [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]
    d.line(pts, fill=CASH + (255,), width=width, joint="curve")
    d.line(pts, fill=CASH_L + (200,), width=max(2, width // 4))


def ribbon_line(img, x0, y0, x1, y1, p, width=14):
    d = ImageDraw.Draw(img)
    xe, ye = x0 + (x1 - x0) * p, y0 + (y1 - y0) * p
    d.line([x0, y0, xe, ye], fill=CASH + (255,), width=width)
    d.line([x0, y0, xe, ye], fill=CASH_L + (200,), width=max(2, width // 4))
    return xe, ye


def counter(img, miles, y=560):
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([200, y - 70, 880, y + 70], 22, fill=(5, 10, 8, 255), outline=(120, 130, 150, 255), width=7)
    lt = text_img([f"{int(miles):,} MILES"], 84, [(110, 255, 140)], 0)
    paste(img, lt, 540, y, min(1.0, 620 / lt.width))


def stage_a(img, t):
    """Hook: bills shoot out from Earth into space, a mile counter spins."""
    header(img, "$1 TRILLION IN $1 BILLS, END TO END", "1,000,000,000,000 BILLS", "each bill ~6.14 in long", col=CASH_L)
    p = min(1.0, t / A1)
    er = 150
    paste(img, earth(er), 260, 1250)
    sun_x = 760
    glow(img, sun_x + 100, 1000, 240, SUN, 120, 170)
    d = ImageDraw.Draw(img)
    d.ellipse([sun_x, 910, sun_x + 200, 1110], fill=SUN + (255,))
    xe, ye = ribbon_line(img, 260 + er * 0.7, 1250 - er * 0.7, sun_x, 1010, p ** 1.6, 18)
    for k in range(5):           # bills flying at the ribbon tip
        a = t * 5 + k * 1.3
        paste(img, bill(70).rotate(math.degrees(a) % 360, expand=True), xe + 30 * math.cos(a), ye + 30 * math.sin(a))
    if t < A1:
        counter(img, 96_900_000 * (p ** 3))
    else:
        counter(img, 96_900_000)
        stamp(img, ["IT REACHES", "THE SUN"], [YELLOW, WHITE], A1, t, 860)


def tier_head(img, t, t0, money, what, col):
    a = prog(t, t0, t0 + 0.25)
    paste(img, text_img(["$1 BILLS, END TO END"], 44, [WHITE], 8), W / 2, 268, 1, a)
    bt = text_img([money], 120, [col], 14)
    paste(img, bt, W / 2, 380, (0.7 + 0.3 * back(min(1.0, (t - t0) / 0.35))) * min(1.0, 1000 / bt.width), a)
    paste(img, text_img([what], 64, [WHITE], 10), W / 2, 1450, 1, prog(t, t0 + 0.9, t0 + 1.2))


def tier_m(img, t):   # $1M = ~97 miles of road
    tier_head(img, t, T1, "$1 MILLION", "= ~97 MILES LONG", CASH_L)
    d = ImageDraw.Draw(img)
    d.polygon([(470, 620), (610, 620), (1000, 1360), (80, 1360)], fill=(55, 58, 70, 255))
    for k in range(8):
        y0 = 640 + k * 100
        w = 4 + k * 2
        d.rectangle([540 - w, y0, 540 + w, y0 + 40 + k * 6], fill=(250, 220, 90, 255))
    p = prog(t, T1 + 0.1, T1 + 1.6)
    yy = 1360 - 740 * p
    xl = lambda y: 80 + (470 - 80) * (1360 - y) / 740 + 40
    d.line([(xl(1360), 1360), (xl(yy), yy)], fill=CASH + (255,), width=22)
    d.rounded_rectangle([700, 700, 1000, 860], 16, fill=(30, 120, 70, 255), outline=WHITE + (255,), width=5)
    paste(img, text_img(["97 MI"], 70, [WHITE], 0), 850, 780)


def tier_b(img, t):   # $1B = 3.9x around Earth
    tier_head(img, t, T2, "$1 BILLION", "= 3.9x AROUND EARTH", (150, 210, 255))
    cx, cy, r = 540, 930, 260
    paste(img, earth(r), cx, cy)
    p = prog(t, T2 + 0.1, T2 + 2.4)
    loops = 3.9 * p
    for k in range(4):
        a = min(1.0, max(0.0, loops - k))
        if a > 0:
            ribbon_arc(img, cx, cy, r + 26 + k * 26, -math.pi / 2, -math.pi / 2 + 2 * math.pi * a, 16)
    paste(img, text_img([f"{loops:.1f}x"], 90, [YELLOW], 12), cx, cy)


def tier_10b(img, t):  # $10B = ~4x Earth-Moon
    tier_head(img, t, T3, "$10 BILLION", "= 4x TO THE MOON", MOON)
    paste(img, earth(110), 180, 1050)
    d = ImageDraw.Draw(img)
    d.ellipse([900 - 45, 1050 - 45, 900 + 45, 1050 + 45], fill=MOON + (255,))
    for cx, cy, s in ((885, 1035, 10), (915, 1065, 8), (905, 1030, 5)):
        d.ellipse([cx - s, cy - s, cx + s, cy + s], fill=(160, 160, 172, 255))
    p = prog(t, T3 + 0.1, T3 + 2.3)
    trips = 4 * p
    for k in range(4):
        a = min(1.0, max(0.0, trips - k))
        if a <= 0:
            continue
        y = 900 + k * 100
        x0, x1 = (290, 850) if k % 2 == 0 else (850, 290)
        ribbon_line(img, x0, y, x1, y, a, 14)
    paste(img, text_img(["384,400 km each way"], 40, [MINT], 8), 540, 1330, 1, prog(t, T3 + 0.5, T3 + 0.8))


def tier_t(img, t):    # $1T = reaches the Sun
    tier_head(img, t, T4, "$1 TRILLION", "= PAST THE SUN", SUN_L)
    z = prog(t, T4, T4 + 2.0)
    er = int(90 - 70 * z)
    paste(img, earth(max(8, er)), 160, 1050)
    sr = int(120 + 120 * z)
    glow(img, 900, 1050, sr + 160, SUN, 120, 170)
    d = ImageDraw.Draw(img)
    d.ellipse([900 - sr, 1050 - sr, 900 + sr, 1050 + sr], fill=SUN + (255,), outline=SUN_L + (255,), width=8)
    p = prog(t, T4 + 0.2, T4 + 2.2)
    ribbon_line(img, 160 + max(8, er), 1050, 1060, 1050, p, 18)
    paste(img, text_img(["93 MILLION MI", "TO THE SUN"], 44, [WHITE, MINT], 8), 420, 820, 1, prog(t, T4 + 0.6, T4 + 0.9))
    if t >= T4 + 2.6:
        stamp(img, ["~97 MILLION MILES", "4M MILES PAST THE SUN"], [YELLOW, WHITE], T4 + 2.6, t, 1250)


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
    header(img, "NOW THE SAME $1 TRILLION IN $100 BILLS", "HOW FAR DOES IT GO?", None, col=YELLOW)
    choice_card(img, 290, 830, "A", ["PAST", "THE MOON"], MOON)
    choice_card(img, 790, 830, "B", ["PAST", "THE SUN"], SUN_L)
    paste(img, text_img(["VS"], 90, [YELLOW], 12), W / 2, 830)
    paste(img, text_img(["COMMENT A OR B"], 60, [WHITE], 8), W / 2, 1200, 1, p)


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = A0
    if t < T1:
        stage_a(img, t)
    elif t < T2:
        tier_m(img, t)
    elif t < T3:
        tier_b(img, t)
    elif t < T4:
        tier_10b(img, t)
    elif t < Q0:
        tier_t(img, t)
    else:
        question(img, t)
    for tc in (T1, T2, T3, T4, Q0):
        if tc <= t < tc + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.6 * (1 - (t - tc) / 0.12)).convert("RGBA")
    return img


HOOKED = guess_hook(frame_at, ["$1 TRILLION IN $1 BILLS.", "HOW FAR DOES IT REACH?"],
                    ["AROUND EARTH", "TO THE MOON", "TO THE SUN"], answer=2, reveal_t=A1, reveal_y=1100)

TICKER = ("$1M IN $1 BILLS END TO END: ~97 MI   •   $1B: ~3.9x AROUND EARTH   •   $10B: ~4x TO THE MOON   •   "
          "$1T: ~97 MILLION MI, PAST THE SUN   •   JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    e = earth(130)
    s = Image.new("RGBA", (300, 300), (0, 0, 0, 0))
    ImageDraw.Draw(s).ellipse([10, 10, 290, 290], fill=SUN + (255,), outline=SUN_L + (255,), width=8)
    return thumbnail(path, "$1 BILLS, END TO END", ["$1 TRILLION", "REACHES THE SUN"], [e, s],
                     tag="MONEY AT SCALE", bg=BG)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(23)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(0.5 * sr)) / sr
    def boom(g=0.9):
        f = 55 + 80 * np.exp(-t3 * 25)
        return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 10) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.25
    tf = np.arange(int(0.08 * sr)) / sr
    for k in range(30):                                   # paper flicks while the ribbon shoots out
        put(2.4 + k * 0.11, rnd.normal(0, 1, len(tf)) * np.exp(-tf * 60) * 0.05)
    for k, tk in enumerate((T1, T2, T3, T4)):
        put(tk + 0.05, boom(0.4 + 0.15 * k))
        w = np.arange(int(0.45 * sr)) / sr
        put(tk - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    put(T4 + 2.6, boom(1.0))
    w = np.arange(int(0.45 * sr)) / sr
    put(Q0 - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    tc = np.arange(int(1.6 * sr)) / sr
    chime = sum(np.sin(2 * np.pi * f * tc) * g for f, g in ((1047, 0.25), (1568, 0.15), (2093, 0.08)))
    put(LOOP0 - 1.5, chime * np.exp(-tc * 2.5))
    a += hook_sfx(total, reveal_t=A1, sr=sr)[:n]
    return a, sr


if __name__ == "__main__":
    L = 0.156
    print("1M km", 1e6 * L / 1000, "1B xEarth", 1e9 * L / 1000 / 40075, "10B xMoon", 1e10 * L / 1000 / 384400,
          "1T mi", 1e12 * L / 1609.344, "past sun mi", 1e12 * L / 1609.344 - 92955807, "$100 1T xMoon", 1e10 * L / 1000 / 384400)
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(HOOKED, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.5, 1.3, 2.25, 4.0, 6.3, 7.5, 8.8, 10.5, 12.0, 13.5, 15.0, 17.0, 19.0, 21.0, DUR - 0.3]
        sh = Image.new("RGB", (270 * 8, 480 * 2))
        for k, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((k % 8) * 270, (k // 8) * 480))
        sh.save(f"{B}/sheet.png")
        sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 6.3)
    import soundfile as sf
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{A1:.2f}",
                    f"{A1 - 1.2:.2f}", f"{A1:.2f}", "124", "45"], check=True)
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
