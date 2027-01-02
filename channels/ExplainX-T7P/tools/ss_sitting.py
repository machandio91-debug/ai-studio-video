"""ScaleScope (2 Jan 2027): how fast are you moving while sitting still? Comic-book look, camera keeps pulling back from one armchair.
python3 ss_sitting.py <dir> [stills]
"""
import math, os, random, subprocess, sys
import cairocffi as C
import numpy as np
from PIL import Image, ImageFilter
from lib import W, H, render, text_img, paste, back
from ss_hook import duck

HERE = os.path.dirname(os.path.abspath(__file__)); B = sys.argv[1]
WHITE, YEL, INK, RED = (255, 255, 255), (255, 222, 60), (30, 18, 48), (240, 62, 78)
DUR, LOOP, MPS = 20.2, 19.75, 369.5 / 1.609344           # miles per second past the cosmic background (Planck: 369 to 370 km/s)
TB, TC, TD, TE, TF = 2.3, 5.9, 9.9, 13.1, 16.2


def sm(x, a, b): x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def lg(a, b, k): return math.exp(math.log(a) + (math.log(b) - math.log(a)) * k)
def mix(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))
def rgb(c, col, a=1): c.set_source_rgba(col[0] / 255, col[1] / 255, col[2] / 255, a)
def ink(c, col, w=9): rgb(c, col); c.fill_preserve(); c.set_line_width(w); c.set_line_join(C.LINE_JOIN_ROUND); rgb(c, INK); c.stroke()
def disc(c, x, y, r, col, w=9): c.new_path(); c.arc(x, y, max(.1, r), 0, 6.2832); ink(c, col, w) if w else (rgb(c, col), c.fill())
def oval(c, x, y, rx, ry, col, w=9, rot=0):
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(rx, ry); c.new_path(); c.arc(0, 0, 1, 0, 6.2832); c.restore(); ink(c, col, w) if w else (rgb(c, col), c.fill())
def box(c, x, y, w, h, r, col, lw=9):
    c.new_path(); c.arc(x + w - r, y + r, r, -1.5708, 0); c.arc(x + w - r, y + h - r, r, 0, 1.5708); c.arc(x + r, y + h - r, r, 1.5708, 3.1416); c.arc(x + r, y + r, r, 3.1416, 4.7124); c.close_path(); ink(c, col, lw) if lw else (rgb(c, col), c.fill())
def curve(c, pts, col, w=9):
    n = len(pts); c.move_to(*pts[0])
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c.curve_to(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, *p2)
    c.close_path(); ink(c, col, w) if w else (rgb(c, col), c.fill())
def limb(c, pts, w, col, o=9):
    c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND)
    for ww, q in ((w + 2 * o, INK), (w, col)) if o else ((w, col),):
        c.set_line_width(ww); rgb(c, q); c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()


def sky(c, a, b, t, dots=(255, 255, 255), cx=540, cy=900):
    g = C.LinearGradient(0, 0, 0, H); g.add_color_stop_rgba(0, *(v / 255 for v in a), 1); g.add_color_stop_rgba(1, *(v / 255 for v in b), 1); c.set_source(g); c.paint()
    rgb(c, dots, .2)                                      # printed comic dots, bigger to the corners
    for j in range(0, 42):
        for i in range(0, 25):
            x, y = i * 46 + (23 if j % 2 else 0), j * 46; r = min(19, math.hypot(x - cx, (y - cy) * .7) / 48)
            if r > 3: c.new_sub_path(); c.arc(x, y, r, 0, 6.2832)
    c.fill()
def streaks(c, t, v, cols, seed=1, n=34, alpha=1):
    r = random.Random(seed)
    for k in range(n):
        y, L, w, q, col = r.uniform(0, H), r.uniform(200, 640), r.uniform(5, 22), r.uniform(.6, 1.5), r.choice(cols)
        x = W + 700 - ((r.uniform(0, 2500) + t * v * q) % 2500); c.move_to(x, y); c.line_to(x + L, y - w / 2); c.line_to(x + L, y + w / 2); c.close_path(); rgb(c, col, alpha); c.fill()
def stars(c, t, v=0, seed=5, n=60):
    r = random.Random(seed)
    for k in range(n): x, y, q = r.uniform(0, W), r.uniform(0, H), r.uniform(2, 6); disc(c, (x - t * v * q / 4) % W, y, q, WHITE, 0)


def chair(c, x, y, s, t, wind=1, calm=False, rot=0):
    """armchair, a person with a mug, a cat; feet on y; about 640 px tall at s=1"""
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); w = math.sin(t * 17) * wind; u = math.sin(t * 11 + 1) * wind
    lw = 10 if s > .3 else 16
    box(c, -205, -40, 46, 44, 10, (120, 66, 40), lw); box(c, 165, -40, 46, 44, 10, (120, 66, 40), lw)
    curve(c, [(-215, -60), (-235, -300), (-210, -500), (-60, -560), (110, -540), (150, -470), (130, -90)], (30, 178, 170), lw)
    box(c, -190, -210, 400, 160, 40, (22, 148, 146), lw)
    # body, then hair blown back by the rush
    hx, hy = -20, -470 + 4 * u
    hair = [(hx + 40, hy - 95), (hx - 60, hy - 110), (hx - 130 - 130 * wind, hy - 115 + 24 * w), (hx - 95 - 60 * wind, hy - 70 + 8 * u), (hx - 120 - 150 * wind, hy - 50 - 22 * w), (hx - 85 - 60 * wind, hy - 5 + 10 * w), (hx - 100 - 100 * wind, hy + 40 + 24 * u), (hx - 50, hy + 50)]
    curve(c, hair, (255, 128, 44), lw)
    curve(c, [(-110, -390), (20, -400), (80, -330), (80, -190), (-120, -180)], RED, lw)
    limb(c, [(0, -205), (190, -215), (215, -40)], 66, (52, 74, 168), lw); limb(c, [(205, -18), (262, -16)], 40, WHITE, lw)
    oval(c, hx, hy, 84, 90, (255, 206, 168), lw); curve(c, [(hx + 76, hy - 40), (hx + 30, hy - 100), (hx - 70, hy - 84), (hx - 84, hy - 10), (hx - 50, hy - 40), (hx + 10, hy - 52)], (255, 128, 44), lw)
    if calm:
        for ex in (10, 54): c.new_path(); c.arc(hx + ex, hy - 4, 13, 3.3, 6.1); c.set_line_width(8); rgb(c, INK); c.stroke()
        c.new_path(); c.arc(hx + 34, hy + 28, 20, .2, 2.9); c.set_line_width(8); rgb(c, INK); c.stroke()
    else:
        for ex in (8, 54): disc(c, hx + ex, hy - 6, 19, WHITE, 6); disc(c, hx + ex + 6, hy - 6, 8, INK, 0)
        oval(c, hx + 34, hy + 44, 17, 21 + 4 * u, (120, 20, 40), 7)
    limb(c, [(-10, -340), (70, -270), (150, -300)], 44, RED, lw); disc(c, 158, -302, 27, (255, 206, 168), lw); box(c, 160, -372, 74, 82, 14, YEL, lw)
    if wind:
        for k in range(7):
            a = (t * 2.2 + k / 7) % 1; disc(c, 200 - 520 * a, -395 - 330 * math.sin(a * 2.7) - (14 * k) % 40, 14 * (1 - a) + 4, (132, 74, 42), 5)
    else:
        for k in range(3): a = (t * .6 + k / 3) % 1; c.set_line_width(7); rgb(c, WHITE, .8 * (1 - a)); xx = 178 + 18 * k; yy = -390 - 90 * a; c.move_to(xx, yy); c.curve_to(xx + 16, yy - 16, xx - 16, yy - 32, xx, yy - 48); c.stroke()
    box(c, -165, -262, 285, 62, 28, (40, 200, 190), lw)     # front arm of the chair
    # cat on the back of the chair
    kx, ky = 92, -560 + 3 * w; g = (72, 62, 96)
    limb(c, [(kx - 70, ky + 10), (kx - 130 - 40 * wind, ky - 20 + 16 * u), (kx - 175 - 60 * wind, ky - 30 * (1 - wind) - 8 + 26 * w)], 20, g, lw - 2)
    oval(c, kx - 20, ky, 78, 42, g, lw); disc(c, kx + 62, ky - 26, 42, g, lw)
    for ex, q in ((36, -1), (84, 1)):
        tip = (kx + ex - 46 * wind + 6 * q, ky - 70 - (28 if not wind else 4) + 6 * w); c.move_to(kx + ex - 16, ky - 50); c.line_to(*tip); c.line_to(kx + ex + 18, ky - 54); c.close_path(); ink(c, g, 7)
    if calm:
        for ex in (50, 82): c.new_path(); c.arc(kx + ex, ky - 30, 9, .2, 2.9); c.set_line_width(6); rgb(c, WHITE); c.stroke()
    else:
        for ex in (50, 84): disc(c, kx + ex, ky - 32, 13, (190, 255, 110), 5); disc(c, kx + ex + 3, ky - 32, 5, INK, 0)
    c.restore()


LAND = [(.2, .62, .26, .15), (1.25, .5, .3, .2), (2.3, .7, .2, .16), (3.1, .45, .32, .2), (4.3, .66, .24, .14), (5.3, .5, .28, .18), (.7, .15, .2, .12)]
def earth(c, x, y, r, rot):
    lw = min(14, max(6, r * .025)); disc(c, x, y, r * 1.06, (150, 226, 255), 0); c.save(); c.new_path(); c.arc(x, y, r, 0, 6.2832); c.clip(); rgb(c, (34, 126, 232)); c.paint()
    for a, d, p, q in LAND:
        cx, cy = x + math.cos(a + rot) * d * r, y + math.sin(a + rot) * d * r
        curve(c, [(cx + math.cos(a + rot + b) * r * p * (1 + .22 * math.sin(3 * b + a)), cy + math.sin(a + rot + b) * r * q * (1 + .2 * math.cos(2 * b))) for b in (0, .9, 1.9, 2.8, 3.8, 5)], (74, 200, 92), lw * .7)
    for k in range(6): a = k * 1.05 + rot * 1.02 + .4; oval(c, x + math.cos(a) * r * .82, y + math.sin(a) * r * .82, r * .17, r * .045, WHITE, 0, a + 1.57)
    c.restore(); disc(c, x, y, r, (0, 0, 0), 0) if False else None; c.new_path(); c.arc(x, y, r, 0, 6.2832); c.set_line_width(lw * 1.5); rgb(c, INK); c.stroke()
def sun(c, x, y, r, t):
    n = 22; c.new_path()
    for k in range(2 * n): a = k * math.pi / n + t * .5; q = r * (1.2 + .05 * math.sin(t * 9 + k) if k % 2 else 1.03); c.line_to(x + q * math.cos(a), y + q * math.sin(a))
    c.close_path(); ink(c, (255, 122, 30), max(4, r * .02)); disc(c, x, y, r, (255, 212, 40), max(4, r * .02))
    for k in range(8): a = k * .8 + 1; oval(c, x + math.cos(a) * r * .6, y + math.sin(a) * r * .6, r * .1, r * .06, (255, 170, 30), 0, a)
def galaxy(c, x, y, r, rot, alpha=1):
    c.save(); c.translate(x, y); c.rotate(-.32); c.scale(1, .6); rr = random.Random(9)
    oval(c, 0, 0, r * 1.05, r * 1.05, (88, 40, 170), 0)
    for arm in range(4):
        for k in range(120):
            u = k / 120; a = arm * 1.5708 + u * 4.2 + rot; d = r * (.12 + .88 * u); jx, jy = rr.gauss(0, r * .03), rr.gauss(0, r * .03); q = r * rr.uniform(.008, .034) * (1.3 - .6 * u)
            disc(c, d * math.cos(a) + jx, d * math.sin(a) + jy, q, rr.choice([(255, 150, 220), (160, 220, 255), WHITE, (255, 220, 130)]), 0)
    oval(c, 0, 0, r * .2, r * .2, (255, 232, 150), max(4, r * .012)); c.restore()
    a = .2 + 1.3 + rot; gx, gy = .58 * r * math.cos(a), .58 * r * math.sin(a) * .6; return x + gx * math.cos(-.32) - gy * math.sin(-.32), y + gx * math.sin(-.32) + gy * math.cos(-.32)


def oldest_light():
    r = np.random.default_rng(4); z = np.zeros((480, 540))
    for q, a in ((9, 1), (20, .8), (44, .7)):
        im = Image.fromarray((r.random((480 // q + 2, 540 // q + 2)) * 255).astype("uint8")).resize((540, 480), Image.BICUBIC); z += a * np.asarray(im, float)
    z = (z - z.min()) / (z.max() - z.min()); e = np.digitize(z, [.36, .46, .55, .65]); pal = np.array([(36, 74, 190), (40, 170, 210), (250, 226, 130), (255, 150, 50), (226, 62, 50)], "uint8")
    im = Image.fromarray(pal[e]).resize((2160, 1920), Image.BICUBIC); return Image.blend(im, Image.new("RGB", im.size, (50, 16, 90)), .45)
CMB = oldest_light()


def surf(): s = C.ImageSurface(C.FORMAT_ARGB32, W, H); return s, C.Context(s)
def to_img(s): return Image.frombuffer("RGBA", (W, H), bytes(s.get_data()), "raw", "BGRA", 0, 1).copy()


def scene(t):
    s, c = surf()
    if t >= LOOP or t < TB:
        q = t if t < LOOP else t - LOOP
        sky(c, (110, 44, 226), (255, 74, 150), q); streaks(c, q, 3600, [WHITE, (255, 226, 90), (80, 232, 240)], 1, 40, .85)
        chair(c, 560 + 22 * math.sin(q * 9), 1400 + 16 * math.sin(q * 13) - 30 * math.exp(-q * 4), 1.28, q, 1, rot=-.06 + .03 * math.sin(q * 7))
    elif t < TC:
        k = sm(t, TB, TB + .55); sky(c, (16, 30, 92), (34, 96, 190), t, (120, 200, 255)); stars(c, t)
        r = lg(5200, 540, k); cy = 1400 + (1510 - 1400) * k + r - 540 * k * 1.0 if k < 1 else 1510; cy = lg(1, 1, 1) * ((1 - k) * (1400 + r) + k * 1510)
        a = -1.5708 + k * (-.44 + .24 * (t - TB)); earth(c, 540, cy, r, .3 * (t - TB) * (1 if k == 1 else k))
        chair(c, 540 + r * math.cos(a) + (1 - k) * 20, cy + r * math.sin(a) + 6, lg(1.28, .62, k), t, 1, rot=a + 1.5708)
    elif t < TD:
        k = sm(t, TC, TC + .6); sky(c, (150, 30, 90), (255, 120, 50), t, (255, 220, 120)); stars(c, t, 20)
        a = -1.28 + .245 * (t - TC); ex, ey = -70 + 820 * math.cos(a), 1400 + 820 * math.sin(a); R = lg(540, 120, k); x, y = (1 - k) * 540 + k * ex, (1 - k) * 1510 + k * ey
        for j in range(26):
            b = a - .035 * (j + 1); disc(c, -70 + 820 * math.cos(b), 1400 + 820 * math.sin(b), 30 * (1 - j / 26) * k, mix((120, 220, 255), (255, 150, 90), j / 26), 0)
        sun(c, -70 - 900 * (1 - k), 1400, 440, t); earth(c, x, y, R, 1.1 + 1.5 * (t - TC)); b = -.9 + .3 * (t - TC); chair(c, x + R * math.cos(b), y + R * math.sin(b), lg(.62, .2, k), t, 1, rot=b + 1.5708)
    elif t < TE:
        k = sm(t, TD, TD + .6); sky(c, (12, 10, 48), (70, 20, 110), t, (190, 110, 255)); stars(c, t, 0, 8, 90)
        sx, sy = galaxy(c, 540, 1000, 520 * (.25 + .75 * k) * (1 + .03 * (t - TD)), .42 * (t - TD)); R = lg(440, 21, k); x, y = (1 - k) * -70 + k * sx, (1 - k) * 1400 + k * sy; sun(c, x, y, R, t)
        if k == 1:
            p = 46 + 10 * math.sin(t * 9); c.new_path(); c.arc(x, y, p, 0, 6.2832); c.set_line_width(9); rgb(c, WHITE); c.stroke()
    elif t < TF:
        q = t - TE; k = sm(t, TE, TE + .45); off = int((q * 900) % 1080); im = CMB.crop((off, 0, off + 1080, 1920)).convert("RGBA")
        streaks(c, t, 5200, [WHITE, (255, 240, 170)], 3, 44, .8); chair(c, 560 + 20 * math.sin(q * 11), 1400 + 14 * math.sin(q * 15), lg(.02, 1.18, k), t, 1, rot=-.07 + .03 * math.sin(q * 8)); im.alpha_composite(to_img(s)); return im
    else:
        q = t - TF; k = sm(t, TF, TF + .3); g = (255, 236, 190); rgb(c, (255, 206, 120)); c.paint()
        for i in range(14): c.rectangle(i * 80, 0, 36, 1400); rgb(c, (255, 218, 146)); c.fill()
        c.rectangle(0, 1386, W, 540); ink(c, (190, 104, 66), 10)
        c.save(); c.new_path(); c.rectangle(640, 560, 340, 420); c.clip(); rgb(c, (20, 26, 84)); c.paint(); r = random.Random(3)
        for j in range(26): yy = r.uniform(560, 980); xx = 640 + (r.uniform(0, 700) - t * 1500 * r.uniform(.6, 1.2)) % 700 - 200; c.rectangle(xx, yy, 150, 7); rgb(c, r.choice([WHITE, YEL, (120, 230, 255)])); c.fill()
        c.restore(); c.rectangle(640, 560, 340, 420); c.set_line_width(26); rgb(c, INK); c.stroke(); c.rectangle(640, 560, 340, 420); c.set_line_width(12); rgb(c, WHITE); c.stroke(); c.move_to(810, 560); c.line_to(810, 980); c.set_line_width(12); rgb(c, WHITE); c.stroke()
        oval(c, 470, 1400, 400, 46, (214, 70, 92), 9); chair(c, 430, 1402, 1.12 - .06 * (1 - k) + .012 * q, t, 0, True)
        wd = (1 - k) * 1100
        if wd > 1:                                       # the old light is wiped away to the left
            im = to_img(s); ov = CMB.crop((0, 0, 1080, 1920)); im.paste(ov.crop((0, 0, int(wd), 1920)).convert("RGBA"), (0, 0)) if int(wd) else None; return im
    return to_img(s)


def lab(img, t, a, b, big, small, col=YEL, y=285, fs=140, ss=64):
    if not a <= t < b: return
    sc = .7 + .3 * back(min(1, (t - a) / .2)); al = min(1, (b - t) / .1); paste(img, text_img([big], fs, [col], 20), 540, y, sc, al)
    if small: paste(img, text_img(small, ss, [WHITE] * len(small), 13), 540, y + 85 + 38 * len(small), sc, al)


def frame_at(t):
    img = scene(t)
    if t < 2.15 or t >= LOOP: paste(img, text_img(["HOW FAST ARE", "YOU MOVING?"], 128, [WHITE, YEL], 22), 540, 320)
    lab(img, t, 2.55, 5.8, "~1,000 MPH", ["Earth's spin at the equator"]); lab(img, t, 5.95, 7.1, "THAT WAS SLOW", None, WHITE, 300, 118)
    lab(img, t, 7.15, 9.8, "~67,000 MPH", ["Earth around the Sun", "NYC to LA in ~2 minutes"], fs=132)
    lab(img, t, 10.2, 13.0, "~500,000 MPH", ["the Sun around the Milky Way"], fs=124, ss=62)
    if 10.7 < t < 13.0:
        s, c = surf(); x, y = galaxy(c, 540, 1000, 520 * (1 + .03 * (t - TD)), .42 * (t - TD)); paste(img, text_img(["you"], 56, [WHITE], 11), x, y + 88)
    lab(img, t, 13.45, 16.1, "~825,000 MPH", ["past the oldest light in space"], fs=124, ss=62)
    if TF + .2 < t < LOOP:
        sc = .7 + .3 * back(min(1, (t - TF - .2) / .2)); paste(img, text_img(["YOU JUST MOVED"], 104, [WHITE], 18), 540, 235, sc)
        paste(img, text_img([f"~{int(t * MPS / 10) * 10:,} MILES"], 124, [YEL], 20), 540, 365, sc); paste(img, text_img(["during this video"], 58, [WHITE], 12), 540, 470, sc)
    if LOOP <= t < LOOP + .12: img = Image.blend(img, Image.new("RGBA", (W, H), (255, 255, 255, 255)), .7 * (1 - (t - LOOP) / .12))
    return img


def make_thumb(path):
    im = scene(.33); paste(im, text_img(["SITTING STILL?", "~825,000 MPH"], 124, [WHITE, YEL], 22), 540, 320); im.convert("RGB").save(path, quality=92)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(3)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(.9 * sr)) / sr; tw = np.arange(int(.7 * sr)) / sr
    def boom(g, f=42): return np.sin(2 * np.pi * np.cumsum(f + 95 * np.exp(-t3 * 16)) / sr) * np.exp(-t3 * 5) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 28) * .15 * g
    def whoosh(g): return np.convolve(rnd.normal(0, 1, len(tw)), np.ones(16) / 16, "same") * 2.6 * np.sin(np.pi * tw / .7) ** 2 * g
    def tone(f, g, d=.6): x = np.arange(int(d * sr)) / sr; return np.sin(2 * np.pi * f * x) * np.exp(-x * 7) * g
    def wind(d, g): x = np.arange(int(d * sr)) / sr; w = np.convolve(rnd.normal(0, 1, len(x)), np.ones(40) / 40, "same") * 4; return w * g * (.7 + .3 * np.sin(x * 23)) * np.minimum(1, np.minimum(x * 20, (d - x) * 6))
    put(0, boom(1.2)); put(0, wind(2.3, .2)); put(TE, wind(3.1, .24)); put(LOOP, wind(.4, .2))
    for i, x in enumerate((TB, TC, TD, TE)): put(x - .1, whoosh(.7)); put(x + .45, boom(.8 + .1 * i, 42 - 2 * i)); put(x + .45, tone(660 + 120 * i, .2))
    put(7.15, tone(990, .2)); L = 1.8; tr = np.arange(int(L * sr)) / sr; put(TE + .4 - L, .13 * (tr / L) ** 1.6 * np.sin(2 * np.pi * np.cumsum(160 + 1200 * (tr / L) ** 2) / sr))
    put(TF, whoosh(.5)); put(TF + .25, sum(tone(f, g, 1.6) for f, g in ((523, .17), (659, .14), (784, .13))))
    for k in range(14): put(TF + .5 + k * .2, tone(1900, .05, .05))
    put(LOOP - .4, whoosh(.7)); return a


if __name__ == "__main__":
    make_thumb(f"{B}/thumbnail.jpg")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0, .5, 1.5, 2.45, 2.7, 4, 5.6, 6.1, 6.7, 8, 9.6, 10.15, 11, 12.7, 13.3, 14.5, 16.3, 17.2, 19.5, 19.9]
        sh = Image.new("RGB", (360 * 7, 640 * 3))
        for k, x in enumerate(ts): sh.paste(frame_at(x).convert("RGB").resize((360, 640), Image.LANCZOS), ((k % 7) * 360, (k // 7) * 640))
        sh.paste(Image.open(f"{B}/thumbnail.jpg").resize((360, 640)), (6 * 360, 1280)); sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 1.0)
    import soundfile as sfl
    HIT = TE + .4
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{HIT:.2f}", f"{HIT - 1.2:.2f}", f"{HIT:.2f}", "132", "50", "breaks"], check=True)
    mus, sr = sfl.read(f"{B}/music.wav"); mus = duck(mus, sr, HIT); fx = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * .8 + fx; sfl.write(f"{B}/mix.wav", out / max(1, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
