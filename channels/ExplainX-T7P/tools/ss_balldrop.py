"""ScaleScope #40: the same ball dropped 33 ft (10 m) on six worlds, no air. Who lands first?
Simulation-test format (plan 2h): six glass drop tubes side by side, all balls released at t=0, physics in
slow motion (real-time clock on top), impacts, ranking badges. Twist: Neptune beats Earth.
Gravity (cloud tops for gas giants): Jupiter 24.79, Neptune 11.15, Earth 9.81, Mars 3.72, Moon 1.62, Pluto 0.62 m/s^2.
Fall time t = sqrt(2h/g), h = 10 m. All shapes drawn here.
Usage: python3 -I ss_balldrop.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from lib import *  # noqa
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
WHITE, YELLOW, GOLD = (255, 255, 255), (255, 214, 70), (255, 196, 40)
H_M = 10.0
SLOW = 2.2                     # screen seconds per real second
T0 = 0.0                       # release
TOP_Y, GROUND = 470, 1380      # ball centre start, ground line
BR = 26                        # ball radius
# key, name, g, colour, ground colours
WORLDS = [
    ("moon", "MOON", 1.62, (200, 205, 215), [(120, 124, 132), (170, 172, 178)]),
    ("mars", "MARS", 3.72, (255, 110, 70), [(150, 60, 35), (205, 95, 55)]),
    ("earth", "EARTH", 9.81, (80, 200, 255), [(40, 120, 60), (70, 160, 80)]),
    ("neptune", "NEPTUNE", 11.15, (90, 130, 255), [(40, 70, 170), (70, 110, 220)]),
    ("jupiter", "JUPITER", 24.79, (255, 170, 90), [(170, 110, 60), (220, 160, 100)]),
    ("pluto", "PLUTO", 0.62, (235, 215, 180), [(150, 130, 105), (210, 190, 160)]),
]
XS = [105 + i * 174 for i in range(6)]
REAL = {k: math.sqrt(2 * H_M / g) for k, _, g, _, _ in WORLDS}
LAND = {k: T0 + REAL[k] * SLOW for k in REAL}            # screen time of landing
ORDER = sorted(REAL, key=REAL.get)                       # 1st .. 6th
T_RES = LAND["pluto"] + 0.25                             # results
DUR = T_RES + 4.6
LOOP0 = DUR - 0.6


def bg():
    img = grad([(0, hexc("#070b1f")), (0.55, hexc("#0d1238")), (1, hexc("#05060f"))]).convert("RGBA")
    rnd = random.Random(4); d = ImageDraw.Draw(img)
    for _ in range(160):
        x, y = rnd.randrange(W), rnd.randrange(230, 1500); r = rnd.choice([1, 1, 2])
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, rnd.randrange(60, 200)))
    return img


def planet_disk(key, col, r):
    """Small flat-vector world icon, drawn here."""
    s = r * 2 + 8; im = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = s / 2
    d.ellipse([c - r, c - r, c + r, c + r], fill=col + (255,))
    ov = Image.new("RGBA", (s, s), (0, 0, 0, 0)); o = ImageDraw.Draw(ov)
    if key == "jupiter":
        for k, yy in enumerate([-0.55, -0.2, 0.15, 0.45]):
            o.rectangle([0, c + yy * r - 4, s, c + yy * r + 4], fill=(150, 80, 40, 255) if k % 2 else (240, 210, 170, 255))
        o.ellipse([c + 0.15 * r, c + 0.2 * r, c + 0.55 * r, c + 0.4 * r], fill=(200, 80, 50, 255))
    elif key == "earth":
        o.ellipse([c - 0.6 * r, c - 0.5 * r, c - 0.0 * r, c + 0.2 * r], fill=(60, 180, 90, 255))
        o.ellipse([c + 0.1 * r, c + 0.0 * r, c + 0.6 * r, c + 0.6 * r], fill=(60, 180, 90, 255))
    elif key == "moon" or key == "pluto":
        for (a, b, rr) in [(-0.3, -0.3, 0.22), (0.35, 0.1, 0.18), (-0.1, 0.45, 0.14)]:
            o.ellipse([c + a * r - rr * r, c + b * r - rr * r, c + a * r + rr * r, c + b * r + rr * r],
                      fill=tuple(int(v * 0.75) for v in col) + (255,))
        if key == "pluto":
            o.ellipse([c - 0.1 * r, c - 0.05 * r, c + 0.6 * r, c + 0.6 * r], fill=(250, 240, 225, 255))
    elif key == "mars":
        o.ellipse([c - 0.5 * r, c - 0.2 * r, c + 0.1 * r, c + 0.3 * r], fill=(180, 70, 40, 255))
        o.ellipse([c - 0.25 * r, c - r * 0.98, c + 0.25 * r, c - 0.75 * r], fill=(255, 245, 240, 255))
    elif key == "neptune":
        o.rectangle([0, c - 0.15 * r, s, c - 0.05 * r], fill=(140, 180, 255, 255))
        o.ellipse([c - 0.4 * r, c + 0.2 * r, c - 0.05 * r, c + 0.38 * r], fill=(30, 50, 140, 255))
    m = Image.new("L", (s, s), 0); ImageDraw.Draw(m).ellipse([c - r, c - r, c + r, c + r], fill=255)
    ov.putalpha(ImageChops.multiply(ov.getchannel("A"), m))
    im.alpha_composite(ov)
    sh = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([c - r * 0.2, c - r * 0.9, c + r * 1.2, c + r * 1.1], fill=(0, 0, 0, 90))
    sh.putalpha(ImageChops.multiply(sh.getchannel("A"), m))
    im.alpha_composite(sh)
    return im


from PIL import ImageChops  # noqa: E402

ICON = {k: planet_disk(k, c, 34) for k, _, _, c, _ in WORLDS}


def static_layer():
    img = bg(); d = ImageDraw.Draw(img)
    for (k, nm, g, col, gc), x in zip(WORLDS, XS):
        # ground band (planet surface)
        d.rectangle([x - 80, GROUND, x + 80, GROUND + 26], fill=gc[0] + (255,))
        d.rectangle([x - 80, GROUND, x + 80, GROUND + 8], fill=gc[1] + (255,))
        # glass tube
        glow(img, x, (TOP_Y + GROUND) / 2, 200, col, 90, 40)
        tube = Image.new("RGBA", (W, H), (0, 0, 0, 0)); td = ImageDraw.Draw(tube)
        td.rounded_rectangle([x - 55, 420, x + 55, GROUND], 30, fill=col + (26,), outline=col + (200,), width=4)
        for f in range(1, 10):   # 1 m ticks
            yy = GROUND - (GROUND - TOP_Y) * f / 10
            td.line([(x + 40, yy), (x + 55, yy)], fill=col + (150,), width=3)
        img.alpha_composite(tube)
        img.alpha_composite(ICON[k], (int(x - ICON[k].width / 2), int(410 - ICON[k].height / 2)))
        paste(img, text_img([nm], 34, [col], 6), x, GROUND + 52)
    return img


STATIC = static_layer()


def ball_y(k, t):
    if t < T0:
        return TOP_Y
    r = (t - T0) / SLOW
    if r >= REAL[k]:
        return GROUND - BR
    g = dict((w[0], w[2]) for w in WORLDS)[k]
    frac = 0.5 * g * r * r / H_M
    return TOP_Y + (GROUND - BR - TOP_Y) * frac


def draw_ball(img, x, y, col, vy):
    # motion trail
    tr = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(tr)
    L = min(160, vy)
    for i in range(8):
        a = int(90 * (1 - i / 8)); yy = y - L * i / 8
        d.ellipse([x - BR * (1 - i / 12), yy - BR * (1 - i / 12), x + BR * (1 - i / 12), yy + BR * (1 - i / 12)],
                  fill=(255, 255, 255, a // 3))
    img.alpha_composite(tr)
    glow(img, x, y, 70, (255, 255, 255), 30, 120)
    b = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(b)
    d.ellipse([x - BR, y - BR, x + BR, y + BR], fill=(250, 250, 255, 255), outline=(200, 205, 230, 255), width=3)
    d.ellipse([x - BR * 0.55, y - BR * 0.6, x - BR * 0.05, y - BR * 0.15], fill=(255, 255, 255, 255))
    img.alpha_composite(b)


def medal(n):
    cols = {1: GOLD, 2: (210, 215, 225), 3: (215, 140, 80)}
    col = cols.get(n, (120, 130, 170))
    s = 96; im = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([4, 4, s - 4, s - 4], fill=col + (255,), outline=(255, 255, 255, 255), width=4)
    t = text_img([f"{n}"], 50, [WHITE if n > 3 else (40, 30, 10)], 0 if n <= 3 else 6)
    im.alpha_composite(t, (int(s / 2 - t.width / 2), int(s / 2 - t.height / 2)))
    return im


MEDAL = {n: medal(n) for n in range(1, 7)}


def frame_at(t):
    img = STATIC.copy()
    loop = ease((t - LOOP0) / 0.6) if t > LOOP0 else 0
    shake = 0
    for (k, nm, g, col, gc), x in zip(WORLDS, XS):
        tl = LAND[k]
        if t >= tl and t < tl + 0.25:
            shake = max(shake, (1 - (t - tl) / 0.25) * (14 if k == "jupiter" else 6))
    for (k, nm, g, col, gc), x in zip(WORLDS, XS):
        tl = LAND[k]
        y = ball_y(k, t)
        r = (t - T0) / SLOW; vy = 0 if t >= tl else g * max(r, 0) * 18
        if loop:
            y = y + (TOP_Y - y) * loop
        # impact ring + dust
        if t >= tl and not loop:
            u = t - tl
            if u < 0.7:
                p = u / 0.7
                ring = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rd = ImageDraw.Draw(ring)
                rw, rh = 20 + 90 * p, 8 + 26 * p
                rd.ellipse([x - rw, GROUND - rh, x + rw, GROUND + rh], outline=col + (int(255 * (1 - p)),), width=6)
                rnd = random.Random(hash(k) & 999)
                for _ in range(14):
                    a = rnd.uniform(math.pi * 1.05, math.pi * 1.95); sp = rnd.uniform(60, 150)
                    px = x + math.cos(a) * sp * p; py = GROUND + math.sin(a) * sp * p + 120 * p * p
                    rr = 6 * (1 - p) + 1
                    rd.ellipse([px - rr, py - rr, px + rr, py + rr], fill=gc[1] + (int(230 * (1 - p)),))
                img.alpha_composite(ring)
                glow(img, x, GROUND - 10, 110, col, 40, int(200 * (1 - p)))
        draw_ball(img, x, y, col, vy)
        # live per-lane timer above the ground label
        if not loop:
            if t < tl:
                val = max(0.0, (t - T0) / SLOW)
                lab = text_img([f"{val:.2f} s"], 40, [(190, 200, 230)], 8)
            else:
                lab = text_img([f"{REAL[k]:.2f} s"], 44, [YELLOW if k in ("neptune", "earth") and t >= T_RES else WHITE], 8)
            paste(img, lab, x, GROUND + 104)
            if t >= tl:
                n = ORDER.index(k) + 1
                p = back(min(1, (t - tl) / 0.35))
                paste(img, MEDAL[n], x, GROUND - 120, max(0.01, p))
    # highlight Neptune vs Earth in results
    if t >= T_RES and not loop:
        p = ease((t - T_RES) / 0.4)
        hl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); hd = ImageDraw.Draw(hl)
        for k in ("earth", "neptune"):
            x = XS[[w[0] for w in WORLDS].index(k)]
            hd.rounded_rectangle([x - 82, GROUND + 76, x + 82, GROUND + 134], 18, outline=YELLOW + (int(255 * p),), width=5)
            hd.rounded_rectangle([x - 58, 418, x + 58, GROUND + 2], 30, outline=YELLOW + (int(255 * p),), width=6)
        img.alpha_composite(hl)
    # header: clock during the race, twist after
    if t < T_RES or loop:
        real = min(max(0.0, (t - T0) / SLOW), REAL["pluto"]) if not loop else 0.0
        paste(img, text_img(["SAME 33 FT DROP, NO AIR"], 52, [WHITE], 10), W / 2, 262)
        paste(img, text_img([f"{real:.2f} s"], 64, [YELLOW], 10), W / 2 - 90, 330)
        paste(img, text_img(["SLOW-MO"], 34, [(170, 180, 220)], 6), W / 2 + 140, 332)
        if t > LAND["moon"] + 0.4 and t < LAND["pluto"] and int(t * 3) % 2 == 0:
            paste(img, text_img(["PLUTO..."], 40, [(235, 215, 180)], 8), XS[5], 520)
    else:
        title(img, ["NEPTUNE BEATS EARTH!", "PLUTO: 6x SLOWER THAN JUPITER"], t - T_RES, [YELLOW, WHITE], y=300, size=62)
    if shake:
        sx = int(random.Random(int(t * 100)).uniform(-shake, shake))
        img = ImageChops.offset(img, sx, 0)
    return img


TICKER = ("SAME 33 FT (10 M) DROP, NO AIR   •   JUPITER 0.90 S   •   NEPTUNE 1.34 S   •   EARTH 1.43 S   •   MARS 2.32 S   •   "
          "MOON 3.51 S   •   PLUTO 5.68 S   •   GAS GIANTS MEASURED AT CLOUD TOPS   •   ")


def make_thumb(path):
    return thumbnail(path, "SAME DROP, 6 WORLDS", ["NEPTUNE", "BEATS EARTH!"],
                     [planet_disk("neptune", (90, 130, 255), 150), planet_disk("earth", (80, 200, 255), 150)])


def sfx(out_wav, total, sr=44100):
    """Our own SFX: whoosh at release, thud at every landing (bigger for 1st), chime at results."""
    import soundfile as sf
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(3)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0: a[i:i + L] += w[:L]
    tt = np.arange(int(0.5 * sr)) / sr
    wh = rnd.normal(0, 1, len(tt)) * np.sin(np.pi * tt / 0.5) ** 2 * 0.25
    put(0.0, wh)
    for k in ORDER:
        big = 1.0 if k == ORDER[0] else 0.65
        t2 = np.arange(int(0.6 * sr)) / sr
        f = 70 + 60 * np.exp(-t2 * 20)
        thud = np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t2 * 9) * 0.9 * big
        thud += rnd.normal(0, 1, len(t2)) * np.exp(-t2 * 30) * 0.35 * big
        put(LAND[k], thud)
    t3 = np.arange(int(1.2 * sr)) / sr
    ch = sum(np.sin(2 * np.pi * f * t3) for f in (880, 1320, 1760)) * np.exp(-t3 * 3) * 0.18
    put(T_RES, ch)
    sf.write(out_wav, a, sr)


if __name__ == "__main__":
    print("land", {k: round(v, 2) for k, v in LAND.items()}, "real", {k: round(v, 3) for k, v in REAL.items()},
          "T_RES", round(T_RES, 2), "DUR", round(DUR, 2))
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER)
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 1.0, 2.0, 2.2, 3.0, 3.3, 5.3, 8.0, 11.0, 12.6, 14.0, DUR - 0.3]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png")
        full(14.0).convert("RGB").save(f"{B}/big.png"); full(2.2).convert("RGB").save(f"{B}/big2.png"); sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 2.2)
    sfx(f"{B}/sfx.wav", DUR)
    print("done")
