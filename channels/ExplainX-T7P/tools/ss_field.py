"""ScaleScope "Money at Scale" M5: $1 trillion in $100 bills on a football field.
US BEP: a note is 2.61 x 6.14 in, 0.0043 in thick, ~1 g (any denomination).
$1T = 10 billion $100 notes -> 10e9 x 0.06891 in3 = 398,800 ft3 (~11,290 m3), ~10,000 tonnes.
NFL field with end zones 360 x 160 ft = 57,600 ft2 -> 398,800 / 57,600 = ~6.9 ft deep (taller than a 5 ft 9 in person).
$1M = 10,000 notes = one stack 43 in (3.6 ft) tall, ~10 kg (22 lb). $1B = 10M notes = 398.8 ft3 = a cube ~7.4 ft wide.
$1T = 1,000 of those cubes. All gold ever mined (~11,380 m3, WGC end 2025) is about the same size but worth ~$27T (~27x).
Format (2i model: "Cutting the universe in half until the planck length", 1.4M views, 12.4K subs: one step of scale per level,
counter always running) + 2j hook (guess_hook). Side cut-away of the field drawn here (no isometric, no pools).
Usage: python3 ss_field.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from fluent import icon
from ss_news import news_wrap, thumbnail
from ss_hook import guess_hook, hook_sfx

B = sys.argv[1]
WHITE, YELLOW, MINT, GOLD = (255, 255, 255), (255, 214, 70), (150, 255, 190), (255, 190, 40)
CASH, CASH_D, CASH_L = (70, 170, 95), (30, 95, 55), (170, 225, 175)
NOTE_IN3 = 2.61 * 6.14 * 0.0043
VOL_FT3 = 1e10 * NOTE_IN3 / 1728            # 398,800 ft3
DEPTH = VOL_FT3 / (360 * 160)                # 6.92 ft
STACK_FT = 10_000 * 0.0043 / 12              # 3.58 ft
CUBE_FT = (1e7 * NOTE_IN3 / 1728) ** (1 / 3)  # 7.36 ft
A0, A1 = 0.0, 6.0
B0, B1 = 6.6, 10.2
C0, C1 = 10.8, 14.6
D0, D1 = 15.2, 19.2
E0, E1 = 19.8, 22.6
Q0 = 23.0
DUR = 25.5
LOOP0 = DUR - 0.5
GROUND = 1440
PX = 100                                     # px per ft in the side views
PERSON_FT = 5.75


def bg():
    img = grad([(0, hexc("#06121f")), (0.6, hexc("#0b2a2a")), (1, hexc("#051010"))]).convert("RGBA")
    glow(img, W / 2, 1050, 560, (30, 120, 90), 230, 130)
    return img


BG = bg()
_r = random.Random(5)
FLY = [(_r.randrange(W), _r.random(), _r.uniform(-0.6, 0.6), _r.random() * 6.28) for _ in range(26)]
ICONS = {}


def ic(name, size):
    if (name, size) not in ICONS:
        ICONS[(name, size)] = icon(name, size)
    return ICONS[(name, size)]


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


def money(v):
    if v >= 1e12 - 1:
        return "$1 TRILLION"
    if v >= 1e9:
        return f"${v / 1e9:,.0f} BILLION"
    if v >= 1e6:
        return f"${v / 1e6:,.0f} MILLION"
    return f"${v:,.0f}"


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
    ImageDraw.Draw(box).rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(8, 40, 25, 238),
                                          outline=MINT + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(3, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


def bill(w, h):
    """Generic green note drawn here (not a real design)."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rounded_rectangle([0, 0, w - 1, h - 1], max(2, h // 10), fill=CASH_L + (255,), outline=CASH_D + (255,), width=max(2, h // 18))
    d.ellipse([w * 0.36, h * 0.18, w * 0.64, h * 0.82], outline=CASH_D + (255,), width=max(2, h // 20))
    lab = text_img(["$100"], max(12, int(h * 0.34)), [CASH_D], 0)
    im.alpha_composite(lab, (int(w * 0.5 - lab.width / 2), int(h * 0.5 - lab.height / 2)))
    return im


BILL = bill(150, 64)


def block(img, x0, x1, top, bottom, a=1.0, stripes=True):
    """Side view of packed notes: green slab with note-edge stripes."""
    if bottom - top < 1:
        return
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rectangle([x0, top, x1, bottom], fill=CASH + (255,))
    if stripes:
        y = bottom
        k = 0
        while y > top:
            d.line([x0, y, x1, y], fill=(CASH_D if k % 2 else CASH_L) + (150,), width=2)
            y -= 9; k += 1
    d.rectangle([x0, top, x1, top + 6], fill=CASH_L + (255,))
    d.rectangle([x0, top, x1, bottom], outline=CASH_D + (255,), width=4)
    if a < 1:
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * a)))
    img.alpha_composite(lay)


def person(img, x, label=True, a=1.0):
    h = int(PERSON_FT * PX)
    p = ic("Person standing", h)
    img.alpha_composite(p, (int(x - p.width / 2), GROUND - h)) if a >= 1 else paste(img, p, x, GROUND - h / 2, 1, a)
    if label:
        paste(img, text_img(["YOU", "5 ft 9 in"], 34, [WHITE, WHITE], 7), x, GROUND + 50, 1, a)


def ground(img, field=True):
    d = ImageDraw.Draw(img)
    d.rectangle([0, GROUND, W, GROUND + 70], fill=(25, 90, 45, 255))
    d.rectangle([0, GROUND, W, GROUND + 8], fill=(60, 160, 80, 255))
    if field:
        for x in range(330, W, 120):
            d.rectangle([x, GROUND + 10, x + 6, GROUND + 70], fill=(235, 245, 235, 200))


def ruler(img, x, ft):
    d = ImageDraw.Draw(img)
    d.line([x, GROUND, x, GROUND - ft * PX - 20], fill=WHITE + (220,), width=4)
    for k in range(0, int(ft) + 2):
        y = GROUND - k * PX
        if y < GROUND - ft * PX - 40:
            break
        d.line([x - 16, y, x + 16, y], fill=WHITE + (220,), width=4)
        paste(img, text_img([f"{k} ft"], 30, [WHITE], 6), x - 62, y)


def flying(img, t, a=1.0):
    for (x, ph, sp, rot) in FLY:
        y = 520 + ((ph * 900 + t * 520) % 900)
        b = BILL.rotate(math.degrees(rot + t * sp * 3), expand=True, resample=Image.BICUBIC)
        paste(img, b, (x + t * 40 * sp) % W, y, 0.5, 0.75 * a)


def stage_a(img, t):
    p = max(0.02, prog(t, A0, A1))
    dep = DEPTH * p
    header(img, "$1 TRILLION IN $100 BILLS ON A FOOTBALL FIELD", money(1e12 * p ** 1.3), f"~{dep:.1f} ft deep")
    ground(img)
    flying(img, t, 1 - p * 0.6)
    block(img, 330, W + 10, GROUND - dep * PX, GROUND)
    person(img, 170)
    ruler(img, 300, 8)
    if t >= A1:
        stamp(img, ["~7 FT DEEP", "ACROSS THE WHOLE FIELD"], [MINT, WHITE], A1, t, 640)


def stage_b(img, t):
    p = prog(t, B0, B1 - 0.6)
    n = int(10_000 * p)
    header(img, "HOW? START SMALL: $100 BILLS", money(100 * n), f"{n:,} bills in one stack")
    ground(img, False)
    person(img, 330)
    h = STACK_FT * PX * p
    x0 = 620
    bw = int(6.14 / 12 * PX)                  # true scale: 6.14 in wide
    block(img, x0, x0 + bw, GROUND - h, GROUND)
    paste(img, BILL, x0 + bw / 2, GROUND - h - 30, 0.9)
    ruler(img, 860, 6)
    if t >= B1 - 0.6:
        stamp(img, ["$1 MILLION = ONE STACK", "3.6 FT TALL, ~22 LB"], [MINT, WHITE], B1 - 0.6, t, 640)


def stage_c(img, t):
    p = prog(t, C0, C1 - 0.6)
    k = max(1, int(1000 * p))
    header(img, "NOW 1,000 OF THOSE STACKS", money(1e6 * k), f"{k:,} stacks")
    ground(img, False)
    person(img, 150)
    side = CUBE_FT * PX
    x0 = 300
    cols = 32
    filled = k / 1000 * cols                    # front view: columns of stacks fill left to right
    full_cols = int(filled)
    colw = side / cols
    if full_cols:
        block(img, x0, x0 + full_cols * colw, GROUND - side, GROUND, stripes=True)
    part = filled - full_cols
    if part > 0:
        block(img, x0 + full_cols * colw, x0 + (full_cols + 1) * colw, GROUND - side * part, GROUND)
    d = ImageDraw.Draw(img)
    d.rectangle([x0, GROUND - side, x0 + side, GROUND], outline=(255, 255, 255, 90), width=3)
    if t >= C1 - 0.6:
        stamp(img, ["$1 BILLION = ONE CUBE", "7.4 FT WIDE, ~11 TONS"], [MINT, WHITE], C1 - 0.6, t, 600)


FIELD = (90, 700, 990, 1100)                   # top-down field box (360 x 160 ft -> 900 x 400 px)
NX, NY = 49, 22                                # 7.36 ft cubes on 360 x 160 ft: ~49 x 22 = 1,078


def field_top(img, cover):
    x0, y0, x1, y1 = FIELD
    d = ImageDraw.Draw(img)
    d.rectangle([x0, y0, x1, y1], fill=(40, 130, 60, 255), outline=WHITE + (255,), width=5)
    ez = (x1 - x0) * 30 / 360
    d.rectangle([x0, y0, x0 + ez, y1], fill=(30, 100, 50, 255))
    d.rectangle([x1 - ez, y0, x1, y1], fill=(30, 100, 50, 255))
    for k in range(11):
        x = x0 + ez + k * (x1 - x0 - 2 * ez) / 10
        d.line([x, y0, x, y1], fill=WHITE + (200,), width=3)
    n = int(cover * NX * NY)
    cw, chh = (x1 - x0) / NX, (y1 - y0) / NY
    for i in range(n):
        cx, cy = i % NX, i // NX
        d.rectangle([x0 + cx * cw + 1, y0 + cy * chh + 1, x0 + (cx + 1) * cw - 1, y0 + (cy + 1) * chh - 1],
                    fill=CASH_L + (255,) if (cx + cy) % 2 else CASH + (255,))


def stage_d(img, t):
    p = prog(t, D0, D1 - 0.6)
    k = max(1, int(1000 * p))
    header(img, "NOW 1,000 OF THOSE CUBES", money(1e9 * k), f"{k:,} cubes", col=MINT)
    field_top(img, p)
    paste(img, text_img(["FOOTBALL FIELD (360 x 160 ft, top view)"], 36, [WHITE], 7), W / 2, 1150)
    paste(img, ic("Person standing", 60), FIELD[0] + 40, 1240)
    paste(img, text_img(["= you"], 32, [WHITE], 6), FIELD[0] + 110, 1240)
    if t >= D1 - 0.6:
        stamp(img, ["$1 TRILLION COVERS", "THE FIELD ~7 FT DEEP"], [MINT, WHITE], D1 - 0.6, t, 1360)


def stage_e(img, t):
    p = prog(t, E0, E0 + 1.2)
    header(img, "BUT WAIT... ALL THE GOLD EVER MINED?", "SAME SIZE PILE!", "(~11,300 m3 each, rounded)", col=GOLD)
    ground(img, False)
    s = 520
    block(img, 70, 70 + 440, GROUND - s, GROUND)
    gl = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(gl)
    gy = GROUND - s * p
    gd.rectangle([570, gy, 1010, GROUND], fill=(240, 180, 40, 255), outline=(150, 100, 10, 255), width=4)
    y = GROUND
    while y > gy:
        gd.line([570, y, 1010, y], fill=(255, 220, 120, 150), width=2)
        y -= 26
    img.alpha_composite(gl)
    paste(img, text_img(["$1 TRILLION", "in $100 bills"], 44, [MINT, WHITE], 8), 290, GROUND - s - 80)
    if p > 0.2:
        paste(img, text_img(["~$27 TRILLION", "in gold"], 44, [GOLD, WHITE], 8), 790, gy - 80)
    if t >= E1 - 0.8:
        stamp(img, ["SAME SIZE,", "GOLD IS WORTH ~27x MORE"], [WHITE, YELLOW], E1 - 0.8, t, 640)


def question(img, t):
    p = prog(t, Q0, Q0 + 0.4)
    header(img, "$1 TRILLION = A FOOTBALL FIELD ~7 FT DEEP", "WHICH PILE", None)
    paste(img, text_img(["WOULD YOU TAKE?"], 86, [YELLOW], 12), W / 2, 450)
    paste(img, BILL, 300, 900, 2.2 * p)
    paste(img, text_img(["CASH"], 70, [MINT], 10), 300, 1100, p)
    gold = Image.new("RGBA", (300, 140), (0, 0, 0, 0))
    ImageDraw.Draw(gold).polygon([(40, 130), (260, 130), (220, 20), (80, 20)], fill=(240, 180, 40, 255), outline=(150, 100, 10, 255))
    paste(img, gold, 780, 900, 1.2 * p)
    paste(img, text_img(["GOLD"], 70, [GOLD], 10), 780, 1100, p)
    paste(img, text_img(["COMMENT BELOW 👇".replace(" 👇", "")], 52, [WHITE], 8), W / 2, 1300, 1, p)


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = A0
    if t < B0:
        stage_a(img, t)
    elif t < C0:
        stage_b(img, t)
    elif t < D0:
        stage_c(img, t)
    elif t < E0:
        stage_d(img, t)
    elif t < Q0:
        stage_e(img, t)
    else:
        question(img, t)
    for tc in (B0, C0, D0, E0, Q0):
        if tc <= t < tc + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.6 * (1 - (t - tc) / 0.12)).convert("RGBA")
    return img


HOOKED = guess_hook(frame_at, ["$1 TRILLION ON A", "FOOTBALL FIELD. HOW DEEP?"],
                    ["ANKLE DEEP", "OVER YOUR HEAD", "100 FT TALL"], answer=1, reveal_t=A1, reveal_y=1290)

TICKER = ("$1 TRILLION = 10 BILLION $100 BILLS (BEP NOTE: 2.61 x 6.14 in, 0.0043 in THICK, ~1 g)   •   "
          "ON A 360 x 160 ft FIELD: ~6.9 ft DEEP   •   $1 MILLION = ONE 43 in STACK   •   $1 BILLION = A 7.4 ft CUBE   •   "
          "JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    im = Image.new("RGBA", (560, 560), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.rectangle([20, 140, 540, 540], fill=CASH + (255,), outline=CASH_D + (255,), width=6)
    for y in range(540, 140, -12):
        d.line([20, y, 540, y], fill=CASH_L + (140,), width=2)
    p = ic("Person standing", 330)
    im.alpha_composite(p, (60, 540 - 330))
    return thumbnail(path, "$1 TRILLION IN $100 BILLS", ["BURIES A FIELD", "7 FT DEEP"], [im], tag="MONEY AT SCALE")


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(21)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    tt = np.arange(int(0.07 * sr)) / sr
    flick = rnd.normal(0, 1, len(tt)) * np.exp(-tt * 60) * 0.09     # paper flick
    for t0, t1, step in ((A0, A1, 0.11), (B0, B1 - 0.6, 0.09), (C0, C1 - 0.6, 0.12), (D0, D1 - 0.6, 0.1)):
        t = t0
        while t < t1:
            put(t, flick * rnd.uniform(0.5, 1)); t += step
    for tg in (A1, B1 - 0.6, C1 - 0.6, D1 - 0.6, E1 - 0.8):
        t3 = np.arange(int(0.5 * sr)) / sr
        f = 60 + 80 * np.exp(-t3 * 25)
        put(tg, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 10) * 0.9 + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.3)
    for tw in (B0, C0, D0, E0, Q0):
        w = np.arange(int(0.45 * sr)) / sr
        put(tw - 0.25, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.45) ** 2 * 0.2)
    a += hook_sfx(total, reveal_t=A1, sr=sr)[:n]
    return a, sr


if __name__ == "__main__":
    print("vol ft3", round(VOL_FT3), "m3", round(VOL_FT3 * 0.0283168), "depth ft", round(DEPTH, 2),
          "stack ft", round(STACK_FT, 2), "cube ft", round(CUBE_FT, 2), "cubes on field", NX * NY)
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(HOOKED, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.5, 1.3, 2.25, 4.0, 6.3, 8.5, 9.9, 12.5, 14.3, 17.0, 18.9, 20.5, 22.2, 24.0, DUR - 0.3]
        sh = Image.new("RGB", (270 * 8, 480 * 2))
        for k, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((k % 8) * 270, (k // 8) * 480))
        sh.save(f"{B}/sheet.png")
        sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 6.3)
    import soundfile as sf
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{D0:.2f}",
                    f"{C0:.2f}", f"{D0:.2f}", "124", "50"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    fx, _ = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
