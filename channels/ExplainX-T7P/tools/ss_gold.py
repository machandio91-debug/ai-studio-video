"""ScaleScope "Money at Scale" M4: all the gold ever mined, as one cube.
World Gold Council (Metals Focus): ~219,891 tonnes above ground at end of 2025. Gold density 19.32 g/cm3 ->
219,891,000 kg / 19,320 kg/m3 = 11,382 m3 -> cube side 22.5 m (74 ft), about a 7-story building.
Olympic pool 50 x 25 x 2 m (minimum depth) = 2,500 m3 -> ~4.5 pools.
Value at ~$3,800/troy oz (mid-Dec 2026): 219,891 t x 32,150.7 oz/t = 7.07 bn oz -> ~$27 trillion (price changes daily).
Per person (~8.2 bn people): ~26.8 g = ~0.86 oz = a cube ~1.1 cm (0.44 in) on a side, smaller than a sugar cube.
Format (2i model: money -> physical build, "In My World, $1 Makes Your Bridge One Metre Longer"; "Big Numbers Explained"):
isometric gold cube grows (drawn here), pours into pools, value counter, then split among everyone. Loop.
Usage: python3 ss_gold.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from fluent import icon
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
WHITE, YELLOW, GOLD, MINT, BLUE = (255, 255, 255), (255, 214, 70), (255, 190, 40), (255, 236, 170), (120, 200, 255)
TONNES = 219_891
DENS = 19_320                                 # kg/m3
VOL = TONNES * 1000 / DENS                    # 11,382 m3
SIDE = VOL ** (1 / 3)                         # 22.5 m
POOL = 50 * 25 * 2
POOLS = VOL / POOL                            # 4.55
PRICE = 3800
VALUE = TONNES * 32_150.7466 * PRICE          # ~2.69e13
PEOPLE = 8.2e9
SHARE_G = TONNES * 1e6 / PEOPLE               # ~26.8 g
SHARE_CM = (SHARE_G / 19.32) ** (1 / 3)       # ~1.11 cm
A0, A1 = 0.0, 5.6
B0, B1 = 6.6, 10.8
C0, C1 = 11.8, 15.6
D0, D1 = 16.6, 20.4
S0 = 21.4
DUR = 25.5
LOOP0 = DUR - 0.5
C30, S30 = math.cos(math.pi / 6), 0.5


def bg():
    img = grad([(0, hexc("#140d05")), (0.55, hexc("#2a1a08")), (1, hexc("#0c0703"))]).convert("RGBA")
    glow(img, W / 2, 1000, 520, (120, 80, 20), 220, 140)
    return img


BG = bg()
_r = random.Random(11)
SPARK = [(_r.randrange(W), _r.randrange(240, 1500), _r.random() * 6.28) for _ in range(70)]
ICONS = {}


def ic(name, size):
    if (name, size) not in ICONS:
        ICONS[(name, size)] = icon(name, size)
    return ICONS[(name, size)]


def sparkles(img, t, a=1.0):
    d = ImageDraw.Draw(img)
    for x, y, ph in SPARK:
        s = (math.sin(t * 3 + ph) + 1) / 2
        r = 2 + 3 * s
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 220, 120, int(120 * s * a)))


def iso_cube(img, cx, by, s, glow_a=1.0):
    """Gold cube, front-bottom corner at (cx, by), edge s px (isometric)."""
    if s < 2:
        return
    d = ImageDraw.Draw(img)
    dx, dy = s * C30, s * S30
    top = [(cx, by - s - 2 * dy), (cx + dx, by - s - dy), (cx, by - s), (cx - dx, by - s - dy)]
    left = [(cx - dx, by - dy), (cx, by), (cx, by - s), (cx - dx, by - s - dy)]
    right = [(cx, by), (cx + dx, by - dy), (cx + dx, by - s - dy), (cx, by - s)]
    if glow_a > 0:
        glow(img, cx, by - s * 0.7, s * 0.9, GOLD, max(10, s * 0.4), int(110 * glow_a))
    d.polygon(left, fill=(214, 150, 20, 255))
    d.polygon(right, fill=(170, 110, 10, 255))
    d.polygon(top, fill=(255, 218, 90, 255))
    if s > 60:                                         # ingot seams
        n = 6
        for k in range(1, n):
            f = k / n
            d.line([(cx - dx, by - dy - s * f), (cx, by - s * f)], fill=(190, 130, 15, 255), width=2)
            d.line([(cx, by - s * f), (cx + dx, by - dy - s * f)], fill=(150, 95, 5, 255), width=2)
        d.line([(cx, by), (cx, by - s)], fill=(255, 235, 150, 255), width=3)


def building(img, x, by, h, floors=7):
    d = ImageDraw.Draw(img)
    w = h * 0.55
    d.rectangle([x - w / 2, by - h, x + w / 2, by], fill=(70, 80, 100, 255), outline=(120, 135, 160, 255), width=3)
    fh = h / floors
    for f in range(floors):
        for c in range(3):
            wx = x - w / 2 + w * (0.15 + c * 0.27)
            d.rectangle([wx, by - (f + 1) * fh + fh * 0.25, wx + w * 0.17, by - f * fh - fh * 0.25], fill=(255, 225, 140, 255))


def stamp(img, lines, cols, t0, t, y):
    p = t - t0
    sc = 1.6 - 0.6 * ease(min(1, p / 0.18))
    lab = text_img(lines, 76, cols, 12)
    pad = 28
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    bd = ImageDraw.Draw(box)
    bd.rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(40, 25, 5, 238), outline=GOLD + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(-4, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def header(img, top, big, line3=None, col=GOLD):
    paste(img, text_img([top], 44, [WHITE], 8), W / 2, 268)
    paste(img, text_img([big], 88, [col], 12), W / 2, 362)
    if line3:
        paste(img, text_img([line3], 40, [MINT], 8), W / 2, 444)


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


GROUND = 1360
PPM = 420 / SIDE        # final cube edge 420 px


def stage_a(img, t):
    p = max(0.004, prog(t, A0, A1))
    tn = TONNES * p
    header(img, "ALL THE GOLD EVER MINED", f"{int(tn):,} TONNES", "(about, end of 2025)")
    d = ImageDraw.Draw(img)
    d.rectangle([0, GROUND, W, GROUND + 6], fill=(120, 90, 40, 255))
    s = SIDE * PPM * (p ** (1 / 3))                  # volume grows linearly
    iso_cube(img, 420, GROUND, s)
    building(img, 900, GROUND, SIDE * PPM)
    paste(img, text_img(["7-STORY", "BUILDING"], 32, [WHITE, MINT], 6), 900, GROUND + 52)
    ph = 1.75 * PPM
    im = ic("Person standing", 200)
    paste(img, im, 120, GROUND - ph / 2, ph / im.height)
    paste(img, text_img(["YOU"], 30, [WHITE], 6), 120, GROUND + 34)
    if s > 40:                                        # falling ingots while it grows
        rnd = random.Random(int(t * 20))
        for _ in range(4 if p < 1 else 0):
            x = 420 + rnd.uniform(-120, 120); y = 520 + ((t * 900 + rnd.random() * 600) % 500)
            d.rectangle([x - 18, y - 8, x + 18, y + 8], fill=GOLD + (255,))
    if t >= A1:
        stamp(img, ["ONE GOLD CUBE", "22.5 m / 74 ft"], [WHITE, YELLOW], A1, t, 640)


def pool_draw(img, x0, y0, w, h, f):
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([x0 - 8, y0 - 8, x0 + w + 8, y0 + h + 8], 14, fill=(200, 200, 210, 255))
    d.rectangle([x0, y0, x0 + w, y0 + h], fill=(40, 130, 210, 255))
    for k in range(1, 8):
        yy = y0 + h * k / 8
        d.line([(x0, yy), (x0 + w, yy)], fill=(180, 220, 255, 200), width=2)
    if f > 0:
        d.rectangle([x0, y0, x0 + w * f, y0 + h], fill=(245, 180, 30, 255))
        d.line([(x0 + w * f, y0), (x0 + w * f, y0 + h)], fill=(255, 240, 160, 255), width=5)


def stage_b(img, t):
    p = prog(t, B0, B1)
    n = POOLS * p
    header(img, "MELT IT INTO OLYMPIC POOLS...", f"{math.floor(n * 10) / 10:.1f} POOLS", "(50 m x 25 m x 2 m deep)")
    for k in range(5):
        pool_draw(img, 110, 560 + k * 165, 860, 120, max(0.0, min(1.0, n - k)))
    if t >= B1:
        stamp(img, ["= ABOUT 4.5", "OLYMPIC POOLS"], [WHITE, YELLOW], B1, t, 1300)


def stage_c(img, t):
    p = prog(t, C0, C1)
    v = VALUE * p
    header(img, "WHAT IS IT WORTH?", "$" + f"{v / 1e12:,.1f} TRILLION", "(at ~$3,800 an ounce, Dec 2026)", (90, 230, 130))
    iso_cube(img, W / 2, 1250, 300 + 30 * math.sin(t * 4) * (1 - p) * 0)
    rnd = random.Random(int(t * 10))
    coin = ic("Coin", 90)
    for k in range(10):
        ph = (t * 0.9 + k / 10) % 1
        paste(img, coin, 120 + (k * 97) % 840, 520 + ph * 700, 1, (1 - ph) * 0.8)
    if t >= C1:
        stamp(img, ["~$27 TRILLION", "(price changes daily)"], [YELLOW, WHITE], C1, t, 1380)


def stage_d(img, t):
    p = prog(t, D0, D1)
    header(img, "SPLIT IT AMONG ~8.2 BILLION PEOPLE", f"{SHARE_G:.0f} g EACH" if p > 0.5 else "...", "(about 0.86 ounce)" if p > 0.5 else None)
    # big cube shrinks to your share, shown next to a sugar cube at the same scale (1 cm = 60 px)
    small = SHARE_CM * 60
    x = W / 2 + (-150) * p
    s = 420 * (1 - p) + small * p
    iso_cube(img, x, 1150, s, glow_a=1.0)
    if p > 0.7:
        a = (p - 0.7) / 0.3
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        sug = 1.6 * 60
        dl = ImageDraw.Draw(lay); cx, by = W / 2 + 170, 1150; dx, dy = sug * C30, sug * S30
        dl.polygon([(cx - dx, by - dy), (cx, by), (cx, by - sug), (cx - dx, by - sug - dy)], fill=(235, 235, 240, 255))
        dl.polygon([(cx, by), (cx + dx, by - dy), (cx + dx, by - sug - dy), (cx, by - sug)], fill=(200, 200, 210, 255))
        dl.polygon([(cx, by - sug - 2 * dy), (cx + dx, by - sug - dy), (cx, by - sug), (cx - dx, by - sug - dy)], fill=(255, 255, 255, 255))
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(lay)
        paste(img, text_img(["YOUR GOLD", "~1.1 cm"], 36, [GOLD, WHITE], 7), x, 1250, 1, a)
        paste(img, text_img(["SUGAR CUBE", "~1.6 cm"], 36, [WHITE, WHITE], 7), W / 2 + 170, 1250, 1, a)
    if t >= D1:
        stamp(img, ["YOUR SHARE:", "SMALLER THAN A", "SUGAR CUBE"], [WHITE, YELLOW, YELLOW], D1, t, 760)


def summary(img, t):
    title(img, ["ALL GOLD EVER MINED:"], t - S0, [WHITE], y=300, size=62)
    rows = [("CUBE", "22.5 m / 74 ft", GOLD), ("POOLS", "~4.5 OLYMPIC", BLUE), ("WORTH", "~$27 TRILLION", (90, 230, 130)),
            ("EACH PERSON", "~0.86 oz", YELLOW)]
    for i, (a, b, col) in enumerate(rows):
        q = ease((t - S0 - 0.2 - i * 0.3) / 0.35)
        if q > 0:
            y = 520 + i * 170
            paste(img, text_img([a], 52, [col], 9), 290, y, 1, q)
            paste(img, text_img([b], 52, [WHITE], 9), 760, y, 1, q)
    if t > S0 + 1.8:
        paste(img, text_img(["Did you think there was MORE?"], 50, [YELLOW], 9), W / 2, 1300, 1, ease((t - S0 - 1.8) / 0.4))


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = A0
    sparkles(img, t)
    if t < B0:
        stage_a(img, t)
    elif t < C0:
        stage_b(img, t)
    elif t < D0:
        stage_c(img, t)
    elif t < S0:
        stage_d(img, t)
    else:
        summary(img, t)
    for tc in (B0, C0, D0, S0):
        if tc <= t < tc + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.6 * (1 - (t - tc) / 0.12)).convert("RGBA")
    return img


TICKER = ("ALL GOLD EVER MINED: ~219,891 TONNES (WGC, END 2025)   •   ONE CUBE 22.5 m / 74 ft   •   ~4.5 OLYMPIC POOLS   •   "
          "~$27 TRILLION AT ~$3,800/OZ   •   ~0.86 OZ PER PERSON   •   JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    im = Image.new("RGBA", (520, 560), (0, 0, 0, 0))
    iso_cube(im, 260, 540, 300, glow_a=0)
    return thumbnail(path, "ALL GOLD EVER MINED", ["FITS IN ONE", "74 FT CUBE"], [im], tag="MONEY AT SCALE")


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(12)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    tt = np.arange(int(0.08 * sr)) / sr
    clank = (np.sin(2 * np.pi * 1200 * tt) + 0.7 * np.sin(2 * np.pi * 2900 * tt)) * np.exp(-tt * 45) * 0.12
    t = A0
    while t < A1:
        put(t, clank * rnd.uniform(0.5, 1)); t += 0.16
    t2 = np.arange(int(4.2 * sr)) / sr                      # pouring
    put(B0, rnd.normal(0, 1, len(t2)) * 0.05 * np.sin(np.pi * t2 / 4.2))
    tc = np.arange(int(0.06 * sr)) / sr
    ch = (np.sin(2 * np.pi * 2600 * tc) + 0.6 * np.sin(2 * np.pi * 3900 * tc)) * np.exp(-tc * 70) * 0.1
    t = C0
    while t < C1:
        put(t, ch); t += 0.12
    for tg in (A1, B1, C1, D1):
        t3 = np.arange(int(0.5 * sr)) / sr
        f = 60 + 80 * np.exp(-t3 * 25)
        put(tg, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 10) * 0.9 + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.3)
    for tw in (B0, C0, D0, S0):
        w = np.arange(int(0.45 * sr)) / sr
        put(tw - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    t4 = np.arange(int(1.2 * sr)) / sr
    put(S0 + 1.8, sum(np.sin(2 * np.pi * f * t4) for f in (880, 1320, 1760)) * np.exp(-t4 * 3) * 0.16)
    return a, sr


if __name__ == "__main__":
    print("vol", round(VOL), "side", round(SIDE, 2), "pools", round(POOLS, 2), "value T", round(VALUE / 1e12, 2),
          "share g", round(SHARE_G, 1), "oz", round(SHARE_G / 31.1035, 2), "cm", round(SHARE_CM, 2))
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 3.0, 5.9, 8.5, 11.0, 13.5, 15.9, 18.0, 20.7, 22.0, 23.8, DUR - 0.3]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for k, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((k % 6) * 270, (k // 6) * 480))
        sh.save(f"{B}/sheet.png")
        for x in (5.9, 20.7):
            full(x).convert("RGB").save(f"{B}/big_{x}.png")
        sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 5.9)
    import soundfile as sf
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{C0:.2f}",
                    f"{B0:.2f}", f"{C0:.2f}", "124", "53"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    fx, _ = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
