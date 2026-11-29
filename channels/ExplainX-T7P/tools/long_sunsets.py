"""Long video: Why Sunsets Are Red, Mars Sunsets Are Blue, and the Ocean Is Blue (1920x1080).
Usage: python3 -I long_sunsets.py <build_dir> [stills|thumb]"""
import json, math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib as L
from PIL import Image, ImageDraw

L.W, L.H = 1920, 1080
W, H = L.W, L.H
grad, hexc, glow, ease, back, paste, title, text_img, zoom = L.grad, L.hexc, L.glow, L.ease, L.back, L.paste, L.title, L.text_img, L.zoom
YEL = L.YEL
B = sys.argv[1]
SPEC = json.load(open(f"{B}/script.json"))
T = json.load(open(f"{B}/timings.json"))
SC, TI = SPEC["scenes"], SPEC["titles"]
STARTS = [0.0] + [x[0] for x in T[1:]]
END_HOLD = 15.0
DUR = T[-1][1] + END_HOLD
CHUNKS = L.make_chunks(T)
KEY = {"RED", "BLUE", "BLUE.", "BLUE!", "VIOLET", "PURPLE?", "MARS", "MARS.", "RED,", "ORANGE,", "SCATTERING.", "RAYLEIGH",
       "KRAKATOA", "FORTY", "CURIOSITY", "DUST.", "IRON,", "OCEAN.", "OCEAN?", "SUNSETS", "BLUE,", "RED.", "BLACK", "WAVELENGTH."}
random.seed(5)
RAIN = [hexc(c) for c in ["#ff3b3b", "#ff8c1a", "#ffe11a", "#3ddc4a", "#1f8fff", "#3b4bff", "#a23bff"]]
WHITE = (255, 255, 255)

# group consecutive lines with the same scene
GROUP_START, LINE_IN_GROUP = [], []
for i, s in enumerate(SC):
    if i > 0 and SC[i - 1] == s:
        GROUP_START.append(GROUP_START[-1]); LINE_IN_GROUP.append(LINE_IN_GROUP[-1] + 1)
    else:
        GROUP_START.append(i); LINE_IN_GROUP.append(0)


def line_end(i):
    return STARTS[i + 1] if i + 1 < len(STARTS) else DUR


def group_end(i):
    j = i
    while j + 1 < len(SC) and SC[j + 1] == SC[i]:
        j += 1
    return line_end(j)


# ---------------- static backgrounds ----------------
def mk_sunset():
    img = grad([(0, hexc("#1d0b3a")), (0.3, hexc("#5b1a6b")), (0.52, hexc("#d7385e")), (0.64, hexc("#fb8b24")),
                (0.64, hexc("#3a0f3f")), (1, hexc("#0d0418"))]).convert("RGBA")
    glow(img, 960, 690, 420, hexc("#ff7a3d"), 110, 170)
    glow(img, 960, 690, 230, hexc("#ffb15c"), 45, 220)
    sun = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sun).ellipse([960 - 160, 690 - 160, 960 + 160, 690 + 160], fill=hexc("#ff4d2e") + (255,))
    m = Image.new("L", img.size, 0); ImageDraw.Draw(m).rectangle([0, 0, W, 692], fill=255)
    img.paste(sun, (0, 0), Image.composite(sun.getchannel("A"), Image.new("L", img.size, 0), m))
    return img


SUNSET = mk_sunset()


def sunset(t, d, k, tl, dl):
    img = SUNSET.copy(); dr = ImageDraw.Draw(img)
    for i in range(9):
        y = 705 + i * 38; w = (200 - i * 14) * (0.75 + 0.25 * math.sin(t * 3 + i * 1.7))
        dr.rounded_rectangle([960 - w, y, 960 + w, y + 12], 6, fill=(255, 110 - i * 5, 50, 210 - i * 15))
    return zoom(img, 1 + 0.06 * ease(t / max(d, 1)))


def mk_mars(day):
    if day:
        img = grad([(0, hexc("#b9825a")), (0.45, hexc("#d9a77a")), (0.62, hexc("#ecc49a")),
                    (0.62, hexc("#9a4424")), (1, hexc("#4a1d0f"))]).convert("RGBA")
        glow(img, 1450, 220, 160, (255, 245, 220), 60, 220)
        ImageDraw.Draw(img).ellipse([1450 - 45, 220 - 45, 1450 + 45, 220 + 45], fill=(255, 250, 235, 255))
    else:
        img = grad([(0, hexc("#1a1210")), (0.45, hexc("#4a3530")), (0.62, hexc("#7d6255")),
                    (0.62, hexc("#8a3b1f")), (1, hexc("#3a160b"))]).convert("RGBA")
        glow(img, 960, 660, 300, hexc("#6fa8ff"), 100, 230)
        glow(img, 960, 660, 130, hexc("#bcd8ff"), 40, 255)
        ImageDraw.Draw(img).ellipse([960 - 36, 660 - 36, 960 + 36, 660 + 36], fill=(245, 250, 255, 255))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 670, W, H], fill=hexc("#8a3b1f") + (255,))
    rr = random.Random(3)
    for i in range(5):
        y = 670 + i * 85; c = tuple(int(v * (1 - i * 0.1)) for v in hexc("#9a4424"))
        d.ellipse([-400 + (i % 2) * 700, y, 1300 + (i % 2) * 700, y + 200], fill=c + (255,))
    for _ in range(30):
        x, y, r = rr.randint(0, W), rr.randint(740, H), rr.randint(10, 40)
        d.ellipse([x - r, y - r * 0.6, x + r, y + r * 0.6], fill=(50, 20, 10, 255))
    return img


MARS_DAY, MARS_SET = mk_mars(True), mk_mars(False)
DUST = [(random.uniform(0, W), random.uniform(0, 650), random.uniform(0.3, 1)) for _ in range(120)]


def mars_day(t, d, k, tl, dl):
    img = zoom(MARS_DAY, 1.06 - 0.06 * ease(t / max(d, 1)))
    if k >= 2:
        lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
        for x, y, s in DUST:
            xx = (x + t * 40 * s) % W
            dr.ellipse([xx - 4 * s, y - 4 * s, xx + 4 * s, y + 4 * s], fill=(160, 70, 30, int(200 * s)))
        img.alpha_composite(lay)
    return img


def mars_sunset(t, d, k, tl, dl):
    return zoom(MARS_SET, 1.08 - 0.08 * ease(t / max(d, 1)))


def rover(t, d, k, tl, dl):
    img = mars_sunset(t + 30, 1, 0, 0, 0)
    dr = ImageDraw.Draw(img)
    x = 300 + 40 * ease(t / max(d, 1)); y = 880; c = (25, 15, 12, 255)
    dr.rectangle([x, y - 90, x + 320, y - 20], fill=c)
    dr.rectangle([x + 230, y - 260, x + 250, y - 90], fill=c)
    dr.rectangle([x + 200, y - 300, x + 300, y - 250], fill=c)
    for wx in (x + 30, x + 160, x + 290):
        dr.ellipse([wx - 38, y - 38, wx + 38, y + 38], fill=c)
    dr.line([(x + 320, y - 80), (x + 420, y - 150)], fill=c, width=14)
    paste(img, text_img(["NASA CURIOSITY ROVER"], 40, [WHITE], 6), x + 240, 560)
    return img


def mk_sea():
    img = grad([(0, hexc("#3a8ee6")), (0.42, hexc("#bfe6ff")), (0.44, hexc("#1d6fd1")),
                (0.75, hexc("#0b4aa8")), (1, hexc("#062a63"))]).convert("RGBA")
    glow(img, 1550, 170, 200, (255, 255, 230), 70, 200)
    ImageDraw.Draw(img).ellipse([1550 - 70, 170 - 70, 1550 + 70, 170 + 70], fill=(255, 255, 245, 255))
    return img


SEA = mk_sea()


def ocean(t, d, k, tl, dl):
    img = SEA.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    for row in range(14):
        y0 = 500 + row * 42; amp = 5 + row * 0.6
        dr.line([(x, y0 + amp * math.sin(x / (70 + row * 5) + t * 2.2 + row)) for x in range(0, W + 30, 30)],
                fill=(180, 225, 255, max(30, 120 - row * 6)), width=4 + row // 5)
    if k == 2:  # diver far below
        dx, dy = 700 + 30 * math.sin(t), 870
        dr.ellipse([dx - 30, dy - 30, dx + 30, dy + 30], fill=(10, 20, 40, 255))
        dr.rounded_rectangle([dx + 20, dy - 20, dx + 200, dy + 20], 18, fill=(10, 20, 40, 255))
        dr.polygon([(dx + 200, dy), (dx + 280, dy - 45), (dx + 280, dy + 45)], fill=(10, 20, 40, 255))
    img.alpha_composite(lay)
    if k == 1:
        dr = ImageDraw.Draw(img)
        p = ease(tl / 1.2); a, m, b = (500, 120), (960, 470), (1420, 120)
        e = (a[0] + (m[0] - a[0]) * min(1, 2 * p), a[1] + (m[1] - a[1]) * min(1, 2 * p)); dr.line([a, e], fill=WHITE, width=12)
        if p > 0.5:
            q = (p - 0.5) * 2; dr.line([m, (m[0] + (b[0] - m[0]) * q, m[1] + (b[1] - m[1]) * q)], fill=WHITE, width=12)
    return zoom(img, 1 + 0.05 * ease(t / max(d, 1)))


KITCHEN = grad([(0, hexc("#fbefd9")), (0.7, hexc("#e8c99b")), (0.7, hexc("#9a6a3a")), (1, hexc("#5e3b1c"))]).convert("RGBA")


def glass(t, d, k, tl, dl):
    img = KITCHEN.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    top, bot, cx = 300, 760, 960
    xw = lambda y: 150 - 40 * (y - top) / (bot - top)
    lvl = bot - (bot - 400) * ease((t - 0.2) / 1.2)
    dr.polygon([(cx - xw(lvl), lvl), (cx + xw(lvl), lvl), (cx + xw(bot), bot), (cx - xw(bot), bot)], fill=(225, 242, 255, 110))
    dr.line([(cx - xw(lvl), lvl), (cx + xw(lvl), lvl)], fill=(255, 255, 255, 230), width=5)
    dr.line([(cx - 150, top), (cx - xw(bot), bot), (cx + xw(bot), bot), (cx + 150, top)], fill=(120, 140, 160, 255), width=9, joint="curve")
    dr.line([(cx - 100, 360), (cx - 85, 700)], fill=(255, 255, 255, 170), width=12)
    img.alpha_composite(lay)
    return img


def circle_crop(im, r):
    im = im.resize((int(r * 2 * W / H), r * 2)).crop((int(r * W / H) - r, 0, int(r * W / H) + r, 2 * r))
    m = Image.new("L", (2 * r, 2 * r), 0); ImageDraw.Draw(m).ellipse([0, 0, 2 * r, 2 * r], fill=255)
    out = Image.new("RGBA", (2 * r, 2 * r), (0, 0, 0, 0)); out.paste(im, (0, 0), m); return out


THREE = [circle_crop(SUNSET, 230), circle_crop(MARS_SET, 230), circle_crop(mk_sea(), 230)]
DARK = grad([(0, hexc("#070a1c")), (1, hexc("#141b3d"))]).convert("RGBA")
STARS = [(random.randint(0, W), random.randint(0, H), random.random()) for _ in range(220)]
_d = ImageDraw.Draw(DARK)
for x, y, b in STARS:
    v = int(60 + 120 * b); _d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(v, v, v + 20, 255))


def three(t, d, k, tl, dl):
    img = DARK.copy()
    for i, (c, lab) in enumerate(zip(THREE, ["EARTH SUNSET", "MARS SUNSET", "THE OCEAN"])):
        p = back((t - 0.3 - i * 0.35) / 0.4)
        if p > 0:
            paste(img, c, 420 + i * 540, 560, p)
            paste(img, text_img([lab], 50, [WHITE], 6), 420 + i * 540, 860, 1, min(1, p))
    return img


def prism(t, d, k, tl, dl):
    img = DARK.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    px, py, s = 860, 560, 380
    tri = [(px, py - s * 0.58), (px - s / 2, py + s * 0.29), (px + s / 2, py + s * 0.29)]
    bp = ease(t / 1.2); lx = px - s / 4 - 10
    dr.line([(0, 640), (lx * bp, 640 - 70 * bp)], fill=WHITE, width=24)
    fan = ease((t - 1.1) / 1.2)
    if fan > 0:
        ox, oy = px + s / 4 - 5, py - 20
        for i, c in enumerate(RAIN):
            a0 = math.radians(-12 + i * 5.5); a1 = a0 + math.radians(5.5); Ln = 1000 * fan
            dr.polygon([(ox, oy), (ox + Ln * math.cos(a0), oy + Ln * math.sin(a0)), (ox + Ln * math.cos(a1), oy + Ln * math.sin(a1))], fill=c + (235,))
    dr.polygon(tri, fill=(200, 230, 255, 90), outline=(230, 245, 255, 255), width=8)
    img.alpha_composite(lay)
    return img


def wave_line(dr, y, lam, col, t, amp=70, w=10, x0=150, x1=1770):
    pts = [(x, y + amp * math.sin(2 * math.pi * (x - t * 160) / lam)) for x in range(x0, x1, 4)]
    dr.line(pts, fill=col, width=w, joint="curve")


def waves(t, d, k, tl, dl):
    img = DARK.copy(); dr = ImageDraw.Draw(img)
    if k == 0:
        for i, c in enumerate(RAIN):
            wave_line(dr, 330 + i * 75, 520 - i * 45, c + (255,), t, amp=26, w=8)
    else:
        wave_line(dr, 440, 560, (255, 70, 60, 255), t)
        wave_line(dr, 760, 360, (60, 150, 255, 255) if k >= 2 else (60, 150, 255, 90), t)
        paste(img, text_img(["LONG WAVE"], 44, [(255, 90, 80)], 6), 300, 330)
        if k >= 2:
            paste(img, text_img(["SHORT WAVE"], 44, [(90, 170, 255)], 6), 300, 650)
        if k == 3:
            dr.rounded_rectangle([1500, 300, 1560, 900], 30, fill=(90, 60, 40, 255))
            paste(img, text_img(["HAIR"], 40, [WHITE], 6), 1530, 940)
    return img


def atmo(t, d, k, tl, dl):
    img = DARK.copy()
    glow(img, 960, 1900, 1180, (90, 170, 255), 40, 200)
    dr = ImageDraw.Draw(img)
    dr.ellipse([960 - 1100, 1900 - 1100, 960 + 1100, 1900 + 1100], fill=hexc("#1b5e9e") + (255,))
    for cx, cy, r in [(700, 900, 120), (1250, 1000, 160), (1000, 850, 70)]:
        dr.ellipse([cx - r, cy - r * 0.5, cx + r, cy + r * 0.5], fill=hexc("#2f8a4e") + (255,))
    p = ease(t / 1.5)
    for i in range(5):
        y = 300 + i * 70
        dr.line([(0, y), (700 * p + 200, y + 330 * p)], fill=(255, 240, 160, 255), width=8)
    glow(img, 0, 300, 200, (255, 240, 160), 60, 200)
    return img


MOLS = [(random.uniform(100, 1820), random.uniform(250, 980), random.uniform(0, 6.28)) for _ in range(70)]
FLY = [(random.uniform(0, 6.28), random.uniform(0.5, 1)) for _ in range(90)]


def molecules(t, d, k, tl, dl):
    img = DARK.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    for x, y, a in MOLS:
        xx = x + 14 * math.sin(t + a); yy = y + 14 * math.cos(t * 0.8 + a); ang = a + t * 0.6
        dx, dy = 16 * math.cos(ang), 16 * math.sin(ang)
        dr.ellipse([xx - dx - 14, yy - dy - 14, xx - dx + 14, yy - dy + 14], fill=(150, 200, 255, 220))
        dr.ellipse([xx + dx - 14, yy + dy - 14, xx + dx + 14, yy + dy + 14], fill=(255, 140, 140, 220) if a > 3.14 else (150, 200, 255, 220))
    if k == 1:
        p = ease(tl / 1.0); hx = 960 * p
        dr.line([(0, 620), (hx, 620)], fill=(255, 255, 255, 255), width=16)
        if p >= 1:
            for a, s in FLY:
                r = (tl - 1.0) * 380 * s
                x, y = 960 + r * math.cos(a), 620 + r * math.sin(a)
                dr.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(70, 150, 255, max(0, int(255 - r / 4))))
    img.alpha_composite(lay)
    if k == 0:
        paste(img, text_img(["N₂"], 60, [(150, 200, 255)], 6), 260, 280)
        paste(img, text_img(["O₂"], 60, [(255, 150, 150)], 6), 1660, 280)
    return img


def lam(t, d, k, tl, dl):
    img = DARK.copy(); dr = ImageDraw.Draw(img)
    bars = [("RED", 1.0, (255, 60, 50)), ("YELLOW", 2.1, (255, 220, 30)), ("GREEN", 3.0, (60, 210, 80)), ("BLUE", 5.9, (40, 140, 255))]
    base = 900
    for i, (n, v, c) in enumerate(bars):
        g = ease((t - 0.3 * i) / 1.2); x = 520 + i * 260; h = 95 * v * g
        dr.rounded_rectangle([x - 80, base - h, x + 80, base], 18, fill=c + (255,))
        paste(img, text_img([n], 40, [WHITE], 6), x, base + 45)
        if g > 0.9:
            paste(img, text_img([f"{v:g}x"], 46, [c], 6), x, base - h - 45)
    if k == 2:
        paste(img, text_img(["LORD RAYLEIGH", "1870s"], 54, [WHITE, YEL], 7), 1650, 500)
    return img


SKY = grad([(0, hexc("#1660d0")), (0.75, hexc("#8fd3ff")), (0.75, hexc("#3f9a4a")), (1, hexc("#246b31"))]).convert("RGBA")
ARR = [(random.uniform(-1.2, 1.2), random.uniform(0, 1)) for _ in range(40)]


def skyblue(t, d, k, tl, dl):
    img = SKY.copy(); dr = ImageDraw.Draw(img)
    px, py = 960, 760
    dr.ellipse([px - 26, py - 120, px + 26, py - 68], fill=(30, 30, 40, 255))
    dr.rounded_rectangle([px - 30, py - 70, px + 30, py + 40], 14, fill=(30, 30, 40, 255))
    for a, ph in ARR:
        f = ((t * 0.5 + ph) % 1)
        ang = -math.pi / 2 + a
        r0 = 900 * (1 - f)
        x, y = px + r0 * math.cos(ang) * 1.2, py - 90 + r0 * math.sin(ang)
        dr.ellipse([x - 10, y - 10, x + 10, y + 10], fill=(40, 90, 230, 255))
    return img


VIO = grad([(0, hexc("#1b1046")), (1, hexc("#3a1d78"))]).convert("RGBA")


def violet(t, d, k, tl, dl):
    img = VIO.copy()
    cards = [("1", "SUN MAKES", "LESS VIOLET"), ("2", "ABSORBED", "HIGH UP"), ("3", "EYES LOVE", "BLUE")]
    for i, (n, a, b) in enumerate(cards):
        if k >= i + 1:
            p = back((t - (STARTS[GROUP_START[0]] if False else 0) - 0) / 1) if False else 1
            x = 440 + i * 520
            lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
            ImageDraw.Draw(lay).rounded_rectangle([x - 220, 400, x + 220, 860], 40, fill=(255, 255, 255, 30), outline=(200, 170, 255, 255), width=6)
            img.alpha_composite(lay)
            paste(img, text_img([n], 120, [YEL], 8), x, 500)
            paste(img, text_img([a, b], 52, [WHITE, (200, 170, 255)], 6), x, 720)
    if k == 0:
        wave_line(ImageDraw.Draw(img), 640, 260, (180, 90, 255, 255), t, amp=60)
    return img


def path(t, d, k, tl, dl):
    img = DARK.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    ex, ey, R, A = 960, 2350, 1500, 200
    dr.ellipse([ex - R - A, ey - R - A, ex + R + A, ey + R + A], fill=(110, 190, 255, 120))
    dr.ellipse([ex - R, ey - R, ex + R, ey + R], fill=hexc("#1b5e9e") + (255,))
    oy = ey - R
    dr.ellipse([ex - 18, oy - 60, ex + 18, oy - 24], fill=WHITE + (255,)); dr.rounded_rectangle([ex - 13, oy - 28, ex + 13, oy + 2], 7, fill=WHITE + (255,))
    if k >= 1:
        p = ease(tl / 0.9) if k == 1 else 1
        dr.line([(ex, 200), (ex, 200 + (oy - 65 - 200) * p)], fill=(255, 240, 120, 255), width=14)
        if p >= 1:
            dr.line([(ex, oy - A + 20), (ex, oy - 65)], fill=WHITE + (255,), width=26)
            paste(img, text_img(["NOON"], 50, [(255, 240, 120)], 6), ex + 120, 300)
    if k >= 2:
        p = ease(tl / 1.4)
        dr.line([(W + 20, oy - 42), (W + 20 - (W + 20 - ex - 25) * p, oy - 42)], fill=(255, 120, 40, 255), width=20)
        if p > 0.5:
            paste(img, text_img(["SUNSET"], 50, [(255, 140, 60)], 6), 1600, oy - 120)
    img.alpha_composite(lay)
    return img


DUSK = grad([(0, hexc("#1b1446")), (0.55, hexc("#7a2a6a")), (1, hexc("#e0613a"))]).convert("RGBA")
MOL2 = [(random.randint(0, W), random.randint(300, 820), random.random()) for _ in range(150)]
BF = [(random.uniform(0, 1), random.choice([-1, 1]) * random.uniform(0.4, 1), random.uniform(-0.6, 0.6)) for _ in range(160)]


def beam(t, d, k, tl, dl):
    img = DUSK.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    for x, y, ph in MOL2:
        xx = (x + t * 30 * (0.5 + ph)) % W
        dr.ellipse([xx - 5, y - 5, xx + 5, y + 5], fill=(220, 220, 255, 90))
    p = ease(t / (d * 0.55)); ex = 1700; x0 = 60; head = x0 + (ex - 130 - x0) * p
    for i in range(30):
        a = x0 + (ex - 130 - x0) * i / 30; b = x0 + (ex - 130 - x0) * (i + 1) / 30
        if a > head: break
        q = i / 30
        dr.line([(a, 560), (min(b, head), 560)], fill=(255, int(255 - 150 * q), int(255 - 225 * q), 255), width=int(40 - 10 * q))
    for s, dn, dft in BF:
        xs = x0 + (ex - 130 - x0) * s
        if xs > head: continue
        age = (head - xs) / 400; y = 560 + dn * age * 420; x = xs + dft * age * 200; al = max(0, 1 - age * 0.6)
        if al > 0: dr.ellipse([x - 10, y - 10, x + 10, y + 10], fill=(60, 140, 255, int(255 * al)))
    dr.ellipse([ex - 95, 505, ex + 95, 615], fill=WHITE + (255,), outline=(0, 0, 0, 255), width=6)
    dr.ellipse([ex - 40, 520, ex + 40, 600], fill=(120, 70, 30, 255)); dr.ellipse([ex - 17, 543, ex + 17, 577], fill=(0, 0, 0, 255))
    img.alpha_composite(lay)
    if p > 0.97:
        glow(img, ex, 560, 160, (255, 120, 40), 50, 150)
    return img


ASH = [(random.uniform(-1, 1), random.uniform(0, 1), random.uniform(30, 90)) for _ in range(70)]


def krakatoa(t, d, k, tl, dl):
    img = grad([(0, hexc("#2a0606")), (0.5, hexc("#8a1a0a")), (0.72, hexc("#ff5a1f")), (0.72, hexc("#1a0a08")), (1, hexc("#0a0302"))]).convert("RGBA")
    dr = ImageDraw.Draw(img)
    dr.polygon([(560, 780), (900, 380), (1020, 380), (1360, 780)], fill=(25, 12, 10, 255))
    glow(img, 960, 380, 90, (255, 120, 30), 40, 230)
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d2 = ImageDraw.Draw(lay)
    for dx, ph, r in ASH:
        f = (t * 0.12 + ph) % 1
        x = 960 + dx * 900 * f; y = 380 - 380 * f; rr = r * (0.6 + f)
        d2.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(70, 55, 50, int(200 * (1 - f))))
    img.alpha_composite(lay)
    if k == 2:
        paste(img, text_img(["NEW YORK, 1883:", "\"IS SOMETHING ON FIRE?\""], 46, [WHITE, YEL], 6), 960, 900)
    return img


UNDER = grad([(0, hexc("#bfe6ff")), (0.3, hexc("#bfe6ff")), (0.3, hexc("#2aa9e0")), (0.55, hexc("#0e5fae")), (0.85, hexc("#06285e")), (1, hexc("#020a1c"))]).convert("RGBA")


def absorb(t, d, k, tl, dl):
    img = UNDER.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    g = ease(t / 2.5)
    for i, c in enumerate(RAIN[:5]):
        bx = 640 + i * 130; lim = 520 if i == 0 else 1100; ye = min(324 + (1100 - 324) * g, lim)
        dr.rectangle([bx, 230, bx + 90, 324], fill=c + (255,))
        for s in range(24):
            ya = 324 + (ye - 324) * s / 24; yb = 324 + (ye - 324) * (s + 1) / 24
            f = 1 - s / 24 if i == 0 else 1 - 0.35 * s / 24
            dr.rectangle([bx, ya, bx + 90, yb], fill=c + (int(255 * f),))
    img.alpha_composite(lay)
    if g > 0.3:
        paste(img, text_img(["ABSORBED!"], 50, [(255, 90, 80)], 6), 520, 560)
    if k == 1:  # vibrating water molecules
        dr = ImageDraw.Draw(img)
        for j in range(6):
            cx, cy = 1500 + (j % 2) * 160, 460 + j * 90; w = 6 * math.sin(t * 25 + j)
            dr.ellipse([cx - 30 + w, cy - 30, cx + 30 + w, cy + 30], fill=(255, 80, 80, 255))
            dr.ellipse([cx - 70 - w, cy + 10, cx - 36 - w, cy + 44], fill=WHITE + (255,))
            dr.ellipse([cx + 36 + w, cy + 10, cx + 70 + w, cy + 44], fill=WHITE + (255,))
        paste(img, text_img(["H₂O"], 50, [WHITE], 6), 1580, 380)
    return img


DEPTH = grad([(0, hexc("#5cc8ff")), (0.25, hexc("#1673c9")), (0.6, hexc("#083b84")), (1, hexc("#010612"))]).convert("RGBA")
LIM = [380, 500, 640, 800, 1040]
LAB = ["5 m", "15 m", "30 m", "60 m", "100 m+"]


def depth(t, d, k, tl, dl):
    img = DEPTH.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    top = 290; dr.line([(0, top), (W, top)], fill=(255, 255, 255, 200), width=5)
    g = ease((t - 0.5) / (d * 0.55)); yn = top + (1060 - top) * g
    for i, (c, lim) in enumerate(zip(RAIN[:5], LIM)):
        bx = 700 + i * 150
        dr.rounded_rectangle([bx, top, bx + 100, max(top + 2, min(yn, lim))], 20, fill=c + (255,))
    img.alpha_composite(lay)
    for i, (lim, lab) in enumerate(zip(LIM, LAB)):
        if yn >= lim - 5:
            ImageDraw.Draw(img).line([(200, lim), (690 + i * 150, lim)], fill=(255, 255, 255, 120), width=3)
            paste(img, text_img([lab], 40, [WHITE], 6), 290, lim - 28)
    return img


FISHBG = grad([(0, hexc("#1d8ad6")), (0.35, hexc("#0b4c9a")), (0.7, hexc("#041c45")), (1, hexc("#01050f"))]).convert("RGBA")
BUB = [(random.randint(80, 1840), random.uniform(0, 1), random.randint(6, 14)) for _ in range(50)]


def fish(t, d, k, tl, dl):
    img = FISHBG.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    for x, ph, r in BUB:
        y = H - ((ph * H + t * 140) % H)
        dr.ellipse([x - r, y - r, x + r, y + r], outline=(200, 230, 255, 140), width=3)
    p = ease(t / (STARTS[GROUP_START[0]] * 0 + max(1, (d - 3) * 0.6)))
    fx, fy = 800 + 80 * math.sin(t * 1.5), 330 + 450 * p
    dk = min(1, p * 1.1) if k == 0 else (1 - ease(tl / 1.5))
    col = tuple(int(a + (b - a) * dk) for a, b in zip((240, 40, 40), (32, 18, 22)))
    wg = 16 * math.sin(t * 8)
    dr.polygon([(fx + 130, fy), (fx + 230, fy - 80 + wg), (fx + 230, fy + 80 + wg)], fill=col + (255,))
    dr.ellipse([fx - 170, fy - 85, fx + 170, fy + 85], fill=col + (255,))
    dr.polygon([(fx - 40, fy - 80), (fx + 50, fy - 145), (fx + 80, fy - 75)], fill=col + (255,))
    dr.ellipse([fx - 120, fy - 32, fx - 75, fy + 13], fill=WHITE + (255,)); dr.ellipse([fx - 106, fy - 20, fx - 84, fy + 2], fill=(0, 0, 0, 255))
    img.alpha_composite(lay)
    if k == 1:  # photographer's light cone brings colour back
        glow(img, 1500, 560, 260, (255, 250, 220), 70, int(140 * ease(tl / 1.0)))
    paste(img, text_img([f"{int(p * 60)} m"], 50, [WHITE], 6), 150, 200)
    return img


def summary(t, d, k, tl, dl):
    img = DARK.copy()
    cols = [("AIR", "scatters blue", "BLUE SKY +", "RED SUNSETS", (90, 170, 255)),
            ("MARS DUST", "scatters blue forward", "BLUE", "SUNSETS", (150, 200, 255)),
            ("WATER", "absorbs red", "BLUE", "OCEAN", (40, 140, 255))]
    for i, (a, b, c1, c2, col) in enumerate(cols):
        if k >= i + 2:
            x = 440 + i * 520
            lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
            ImageDraw.Draw(lay).rounded_rectangle([x - 230, 330, x + 230, 900], 40, fill=(255, 255, 255, 18), outline=col + (255,), width=6)
            img.alpha_composite(lay)
            paste(img, text_img([a], 64, [col], 7), x, 420)
            paste(img, text_img([b.upper()], 36, [WHITE], 5), x, 520)
            paste(img, text_img(["↓"], 80, [YEL], 6), x, 620)
            paste(img, text_img([c1, c2], 54, [YEL, YEL], 6), x, 780)
    if k < 2:
        glow(img, 960, 600, 200, (255, 250, 220), 60, 220)
    return img


def endcard(t, d, k, tl, dl):
    img = DARK.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(lay)
    for i, x in enumerate((420, 1500)):
        dr.rounded_rectangle([x - 330, 300, x + 330, 680], 30, outline=(255, 255, 255, 200), width=5, fill=(255, 255, 255, 12))
    p = back((t - 0.3) / 0.5)
    if p > 0:
        dr.ellipse([960 - 150, 360, 960 + 150, 660], fill=(255, 255, 255, 25), outline=(255, 255, 255, 200), width=5)
    img.alpha_composite(lay); dr = ImageDraw.Draw(img)
    for x in (420, 1500):
        paste(img, text_img(["WATCH NEXT"], 46, [(200, 200, 220)], 5), x, 490)
    if p > 0:
        paste(img, text_img(["SUBSCRIBE"], 60, [WHITE], 6), 960, 790, p)
        dr.rounded_rectangle([960 - 230, 860, 960 + 230, 950], 45, fill=(230, 30, 30, 255))
        paste(img, text_img(["ExplainX"], 50, [WHITE], 0), 960, 905, p)
    return img


SCENES = {"sunset": sunset, "mars_sunset": mars_sunset, "mars_day": mars_day, "rover": rover, "ocean": ocean, "glass": glass,
          "three": three, "prism": prism, "waves": waves, "atmo": atmo, "molecules": molecules, "lambda": lam, "skyblue": skyblue,
          "violet": violet, "path": path, "beam": beam, "krakatoa": krakatoa, "absorb": absorb, "depth": depth, "fish": fish,
          "summary": summary, "endcard": endcard}


def scene_at(i, t):
    g = GROUP_START[i]
    f = SCENES[SC[i]](t - STARTS[g], group_end(i) - STARTS[g], LINE_IN_GROUP[i], t - STARTS[i], line_end(i) - STARTS[i])
    ttl = TI[i]
    if ttl:
        first = i
        while first > g and TI[first - 1] == ttl:
            first -= 1
        cols = [WHITE, YEL] if len(ttl) > 1 else [YEL]
        if ttl[0].startswith("PART"):
            cols = [(255, 140, 60), WHITE]
        title(f, ttl, t - STARTS[first], cols, y=150, size=78)
    return f


def frame_at(t):
    i = max(k for k in range(len(STARTS)) if STARTS[k] <= t)
    f = scene_at(i, t)
    if i > 0 and SC[i] != SC[i - 1] and t - STARTS[i] < 0.3:
        f = Image.blend(scene_at(i - 1, t), f, (t - STARTS[i]) / 0.3)
    L.caption(f, t, CHUNKS, KEY, y=985, size=58, maxw=1600)
    return f.convert("RGB")


def thumbnail(path):
    th = Image.new("RGBA", (W, H))
    th.paste(sunset(2, 4, 0, 0, 0).crop((480, 0, 1440, 1080)), (0, 0))
    th.paste(mars_sunset(0, 4, 0, 0, 0).crop((480, 0, 1440, 1080)), (960, 0))
    ImageDraw.Draw(th).rectangle([952, 0, 968, H], fill=(255, 255, 255, 255))
    paste(th, text_img(["EARTH"], 110, [(255, 90, 60)], 12), 480, 150)
    paste(th, text_img(["MARS"], 110, [(110, 175, 255)], 12), 1440, 150)
    paste(th, text_img(["WHY IS IT BLUE?!"], 120, [YEL], 14), 960, 930)
    th.convert("RGB").resize((1280, 720), Image.LANCZOS).save(path, quality=92)


if __name__ == "__main__":
    mode = sys.argv[2] if len(sys.argv) > 2 else ""
    if mode == "stills":
        idx = sorted(set(GROUP_START))
        ts = [STARTS[g] + 1.8 for g in idx] + [STARTS[i] + 1.5 for i in (23, 27, 36, 41, 59, 60)]
        ims = [frame_at(s).resize((384, 216)) for s in ts]
        cols = 5; sheet = Image.new("RGB", (384 * cols, 216 * math.ceil(len(ims) / cols)))
        for n, im in enumerate(ims):
            sheet.paste(im, ((n % cols) * 384, (n // cols) * 216))
        sheet.save(f"{B}/sheet.png"); print(len(ims), "stills")
    elif mode == "check":
        ims = [frame_at(t).resize((640, 360)) for t in (STARTS[41] + 2, STARTS[59] + 2, T[-1][1] + 5, STARTS[24] + 2)]
        sh = Image.new("RGB", (1280, 720))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 2) * 640, (n // 2) * 360))
        sh.save(f"{B}/fix.png")
    elif mode == "thumb":
        thumbnail(f"{B}/thumbnail.jpg")
    else:
        L.render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/frame.png", 2.0)
        print("done", round(DUR, 1))
