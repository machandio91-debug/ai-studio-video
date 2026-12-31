"""ScaleScope idea S8 (31 Dec 2026): who dives deepest? Six divers drop together, each turns back at its deepest RECORDED dive.
Paper-cut sea: torn-paper wave layers fly up past a falling camera, animals are paper stickers.   python3 ss_dive.py <dir> [stills]
"""
import math, os, random, subprocess, sys
import cairocffi as C
import numpy as np
from PIL import Image, ImageFilter
from lib import W, H, render, text_img, paste, back, ease
from ss_hook import duck

HERE = os.path.dirname(os.path.abspath(__file__))
B = sys.argv[1]
WHITE, YEL, CY, ORG, INK = (255, 255, 255), (255, 214, 64), (140, 236, 255), (255, 140, 84), (18, 22, 48)
DUR, T_MAP, LOOP = 17.6, 13.9, 17.35
# name, depth ft, time it turns back
R = [("you", "YOU", 1090, 2.4, "scuba record"), ("pen", "PENGUIN", 1850, 4.0, "emperor penguin"), ("tur", "TURTLE", 4409, 6.0, "leatherback"),
     ("spe", "SPERM WHALE", 7380, 8.6, None), ("sea", "SEAL", 7835, 10.0, "elephant seal"), ("cuv", "THIS WHALE", 9816, 12.5, "Cuvier's beaked whale")]
KT = [0, 1.0] + [r[3] for r in R]; KD = [0, 420] + [r[2] for r in R]
ESB = 1454


def depth(t):
    if t >= LOOP: return 0.0
    if t >= KT[-1]: return KD[-1]
    i = max(k for k, x in enumerate(KT) if x <= t); k = (t - KT[i]) / (KT[i + 1] - KT[i]); return KD[i] + (KD[i + 1] - KD[i]) * k


def sm(x, a, b): x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def mix(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))
def rgb(c, col, a=1): c.set_source_rgba(col[0] / 255, col[1] / 255, col[2] / 255, a)
def disc(c, x, y, r, col, a=1): c.arc(x, y, max(.1, r), 0, 6.2832); rgb(c, col, a); c.fill()
def oval(c, x, y, rx, ry, col, a=1, rot=0): c.save(); c.translate(x, y); c.rotate(rot); c.scale(max(.1, rx), max(.1, ry)); c.arc(0, 0, 1, 0, 6.2832); c.restore(); rgb(c, col, a); c.fill()
def poly(c, pts, col, a=1): c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.close_path(); rgb(c, col, a); c.fill()
def curve(c, pts, col, a=1):
    """closed smooth shape through points (Catmull-Rom)"""
    n = len(pts); c.move_to(*pts[0])
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c.curve_to(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, *p2)
    c.close_path(); rgb(c, col, a); c.fill()
def limb(c, pts, w, col, a=1):
    c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND); c.set_line_width(w); rgb(c, col, a)
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
def eye(c, x, y, r): disc(c, x, y, r, WHITE); disc(c, x + r * .25, y, r * .6, INK); disc(c, x + r * .4, y - r * .25, r * .2, WHITE)


# every animal faces right, nose near x = +L/2; f = tail beat -1..1
def d_you(c, f):
    limb(c, [(-60, 16), (-128, 26 + 26 * f), (-176, 20 + 40 * f)], 24, (40, 56, 110)); limb(c, [(-60, -10), (-128, -18 - 26 * f), (-176, -10 - 40 * f)], 24, (52, 70, 134))
    poly(c, [(-168, 6 + 40 * f), (-250, -6 + 58 * f), (-246, 40 + 58 * f), (-170, 34 + 40 * f)], YEL); poly(c, [(-168, -24 - 40 * f), (-246, -46 - 58 * f), (-250, 2 - 58 * f), (-170, 6 - 40 * f)], YEL)
    curve(c, [(-70, -26), (20, -36), (76, -24), (80, 20), (10, 34), (-70, 28)], (240, 84, 70)); limb(c, [(50, 18), (118, 40), (178, 24)], 20, (240, 84, 70)); disc(c, 184, 22, 13, (196, 134, 96))
    oval(c, -6, -48, 62, 19, (250, 196, 60)); oval(c, 50, -48, 10, 12, (120, 126, 150))
    disc(c, 116, -10, 36, (196, 134, 96)); c.arc(108, -14, 38, 2.2, 5.2); c.close_path(); rgb(c, (54, 34, 40)); c.fill(); oval(c, 138, -12, 15, 22, (120, 230, 250)); limb(c, [(60, -50), (110, 24), (142, 18)], 7, INK)
def d_pen(c, f):
    curve(c, [(170, -4), (120, -40), (20, -58), (-90, -46), (-150, -10), (-150, 14), (-90, 44), (20, 56), (120, 34)], (32, 38, 70)); curve(c, [(110, 8), (20, 6), (-100, 12), (-120, 30), (-40, 48), (60, 46), (110, 30)], (250, 250, 244))
    oval(c, 104, 10, 26, 15, (255, 196, 60)); poly(c, [(150, -16), (216, 2), (152, 12)], (255, 150, 60)); eye(c, 126, -14, 9)
    c.save(); c.translate(30, -10); c.rotate(2.75 + .35 * f); curve(c, [(0, -14), (70, -20), (130, -4), (70, 16), (0, 14)], (52, 60, 104)); c.restore()
    oval(c, -160, 22 + 6 * f, 26, 10, (255, 150, 60)); oval(c, -160, -8 - 6 * f, 26, 10, (255, 150, 60))
def d_tur(c, f):
    for sd in (-1, 1):
        c.save(); c.translate(64, sd * 50); c.rotate(sd * (1.9 + .45 * f)); curve(c, [(0, -20), (90, -26), (176, 0), (90, 20), (0, 20)], (64, 92, 116)); c.restore()
        c.save(); c.translate(-108, sd * 36); c.rotate(sd * (2.6 - .3 * f)); curve(c, [(0, -14), (62, -16), (80, 4), (0, 16)], (64, 92, 116)); c.restore()
    oval(c, 158, 0, 42, 31, (84, 116, 140)); curve(c, [(136, 0), (90, -66), (0, -84), (-100, -52), (-190, 0), (-100, 52), (0, 84), (90, 66)], (46, 72, 100))
    for y in (-46, -23, 0, 23, 46): limb(c, [(100 - abs(y) * .6, y * .85), (0, y * 1.12), (-150 + abs(y) * 1.1, y * .5)], 6, (118, 160, 182))
    eye(c, 172, -20, 8); eye(c, 172, 20, 8)
def fluke(c, x, f, s, col):
    c.save(); c.translate(x, 22 * f * s); c.scale(1, .55 + .45 * abs(f)); curve(c, [(20 * s, -10 * s), (-50 * s, -92 * s), (-104 * s, -98 * s), (-70 * s, 0), (-104 * s, 98 * s), (-50 * s, 92 * s), (20 * s, 10 * s)], col); c.restore()
def d_spe(c, f):
    b, d, l = (96, 112, 146), (72, 86, 120), (178, 190, 210)
    fluke(c, -470, f, 1.25, d); curve(c, [(492, -84), (505, 0), (480, 60), (300, 92), (60, 112), (-200, 74), (-400, 30 + 14 * f), (-490, 16 + 24 * f), (-490, -14 + 24 * f), (-360, -36 + 8 * f), (-180, -84), (60, -124), (300, -124)], b)
    curve(c, [(440, 62), (300, 92), (60, 112), (-160, 84), (-60, 74), (150, 74), (300, 66)], l); limb(c, [(450, 70), (330, 74), (230, 64)], 8, d); poly(c, [(-210, -78), (-262, -112), (-300, -60)], d)
    c.save(); c.translate(150, 78); c.rotate(2.2 + .2 * f); curve(c, [(0, -26), (92, -28), (116, 6), (60, 28), (0, 26)], d); c.restore(); eye(c, 226, 34, 14)
    for k in range(5): limb(c, [(-90 - 46 * k, -20), (-120 - 46 * k, -8)], 5, d)
def d_sea(c, f):
    b, d = (168, 128, 108), (130, 94, 82)
    for sd in (-1, 1): c.save(); c.translate(-206, 14 * f); c.rotate(math.pi + sd * .42 + .3 * f); curve(c, [(0, -13), (58, -24), (92, -6), (58, 16), (0, 13)], d); c.restore()
    curve(c, [(186, -34), (212, 0), (180, 34), (90, 62), (-40, 62), (-150, 30 + 8 * f), (-216, 14 + 14 * f), (-216, -12 + 14 * f), (-140, -36), (-20, -64), (100, -62)], b); curve(c, [(176, 32), (90, 62), (-40, 62), (-130, 38), (0, 32), (100, 28)], (206, 172, 150))
    c.save(); c.translate(70, 48); c.rotate(2.3 + .3 * f); curve(c, [(0, -18), (66, -20), (86, 4), (0, 18)], d); c.restore(); oval(c, 212, 6, 24, 20, d); eye(c, 154, -18, 11); limb(c, [(196, 26), (170, 32)], 5, d)
def d_cuv(c, f):
    b, d, l = (214, 172, 126), (168, 124, 92), (246, 232, 208)
    fluke(c, -282, f, .8, d); curve(c, [(300, 4), (286, 20), (216, 38), (100, 70), (-60, 66), (-220, 24 + 10 * f), (-292, 12 + 16 * f), (-292, -10 + 16 * f), (-200, -34), (-40, -74), (110, -72), (206, -48), (246, -16)], b)
    curve(c, [(300, 4), (286, 20), (216, 38), (130, 52), (112, 0), (120, -60), (206, -48), (246, -16)], l); poly(c, [(-108, -60), (-160, -98), (-182, -38)], d); limb(c, [(288, 12), (232, 18), (200, 8)], 6, d); eye(c, 176, -14, 11)
    c.save(); c.translate(70, 54); c.rotate(2.4 + .2 * f); curve(c, [(0, -14), (58, -16), (74, 4), (0, 14)], d); c.restore()
    for x, y, q in ((20, -40, 60), (-60, -10, 70), (-20, 24, 50), (-130, -24, 44)): limb(c, [(x, y), (x + q, y + q * .28)], 5, l, .85)


DR = {"you": (d_you, 560, 260), "pen": (d_pen, 480, 300), "tur": (d_tur, 520, 520), "spe": (d_spe, 1240, 420), "sea": (d_sea, 640, 300), "cuv": (d_cuv, 780, 320)}
def sprite(k, f):
    fn, w, h = DR[k]; s = C.ImageSurface(C.FORMAT_ARGB32, w, h); c = C.Context(s); c.translate(w / 2, h / 2); fn(c, f)
    a = np.frombuffer(bytes(s.get_data()), np.uint8).reshape(h, w, 4).astype(np.float32); al = a[..., 3:]; q = np.where(al > 0, a[..., :3] * 255 / np.maximum(al, 1), 0)
    im = Image.fromarray(np.dstack([q[..., 2], q[..., 1], q[..., 0], al[..., 0]]).clip(0, 255).astype(np.uint8), "RGBA")
    m = im.getchannel("A").filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(1.2)); out = Image.new("RGBA", im.size, (255, 252, 240, 0)); out.putalpha(m); out.alpha_composite(im); return out   # paper edge
SPR = {k: [sprite(k, math.sin(i * math.pi / 5)) for i in range(10)] for k in DR}


def put(img, k, x, y, s, ang, t, sh=True, rate=11):
    """ang: 90 = nose down, -90 = nose up, 0 = facing right"""
    im = SPR[k][int(t * rate) % 10]; im = im.resize((max(4, int(im.width * s)), max(4, int(im.height * s))), Image.BILINEAR).rotate(-ang, Image.BICUBIC, expand=True)
    x0, y0 = int(x - im.width / 2), int(y - im.height / 2)
    if x0 >= W or y0 >= H or x0 + im.width <= 0 or y0 + im.height <= 0: return
    def comp(i, a, b):
        i = i.crop((max(0, -a), max(0, -b), min(i.width, W - a), min(i.height, H - b))); img.alpha_composite(i, (max(0, a), max(0, b)))
    if sh: q = Image.new("RGBA", im.size, (4, 8, 26, 0)); q.putalpha(im.getchannel("A").point(lambda v: v * .38)); comp(q, x0 + 14, y0 + 18)
    comp(im, x0, y0)


ZONE = [(0, (92, 226, 226)), (700, (36, 164, 214)), (2000, (28, 98, 184)), (3300, (34, 58, 140)), (5500, (38, 30, 98)), (7600, (28, 16, 66)), (9816, (12, 8, 34))]
def zcol(d):
    d = max(0, min(9815, d)); i = max(k for k, z in enumerate(ZONE) if z[0] <= d); a, b = ZONE[i], ZONE[i + 1]; return mix(a[1], b[1], (d - a[0]) / (b[0] - a[0]))
_q = random.Random(5); SNOW = [(_q.uniform(0, W), _q.uniform(0, 1), _q.uniform(.5, 1.5)) for _ in range(90)]
FALL = np.cumsum([(1500 if i / 30 < KT[-1] else 1500 * math.exp(-(i / 30 - KT[-1]) * 5)) / 30 for i in range(int(DUR * 30) + 30)])
def fallen(t): return float(FALL[max(0, min(len(FALL) - 1, int(round(t * 30))))])


def sea(t, d):
    s = C.ImageSurface(C.FORMAT_ARGB32, W, H); c = C.Context(s); base = zcol(d); rgb(c, base); c.paint(); y0 = fallen(t); GAP = 300
    n0 = int((y0 - 200) // GAP)
    for n in range(n0, n0 + 9):                       # torn paper layers; each one covers the one above
        y = n * GAP - y0 * 1.0 + 120; col = mix(zcol(d + (y - 900) * .9), (255, 255, 255), .10 if n % 2 else 0); col = mix(col, (0, 0, 0), .10 if n % 3 == 0 else 0)
        rr = random.Random(n); a1, a2, p = rr.uniform(24, 60), rr.uniform(8, 18), rr.uniform(0, 6)
        pts = [(x, y + a1 * math.sin(x / 210 + p + t * .8) + a2 * math.sin(x / 47 + p * 3)) for x in range(-20, W + 41, 20)]
        for off, cc, a in ((-22, (0, 0, 0), .13), (-9, mix(col, (255, 255, 255), .55), .9), (0, col, 1)):
            c.move_to(-20, H + 400); [c.line_to(px, py + off) for px, py in pts]; c.line_to(W + 20, H + 400); c.close_path(); rgb(c, cc, a); c.fill()
    lit = 1 - sm(d, 300, 2200)
    if lit > 0:
        for k in range(5): x = 120 + 230 * k + 40 * math.sin(t + k); poly(c, [(x, -20), (x + 90, -20), (x - 160, H), (x - 420, H)], WHITE, .10 * lit)
    dark = sm(d, 2600, 6500)
    if dark > 0:
        g = C.RadialGradient(540, 960, 260, 540, 960, 1150); g.add_color_stop_rgba(0, .5, .75, 1, .10 * dark); g.add_color_stop_rgba(.4, .02, .02, .1, .15 * dark); g.add_color_stop_rgba(1, 0, 0, .04, .8 * dark); c.set_source(g); c.paint()
    v = max(0, 1 - max(0, t - KT[-1]) * 2) if t > KT[-1] else 1
    for x, p, z in SNOW:
        y = (p * (H + 300) - y0 * .5 * z * 1.6) % (H + 300) - 150; c.set_line_cap(C.LINE_CAP_ROUND)
        if d < 2200: c.arc(x, y, 7 * z + 3, 0, 6.2832); rgb(c, WHITE, .55); c.set_line_width(3); c.stroke()
        else: c.set_line_width(4 * z); c.move_to(x, y); c.line_to(x, y + 6 + 70 * z * v); rgb(c, (150, 240, 255) if int(p * 100) % 3 else (255, 190, 240), .55); c.stroke()
    return Image.frombuffer("RGBA", (W, H), bytes(s.get_data()), "raw", "BGRA", 0, 1).convert("RGB").convert("RGBA")


#           x, y, scale while everybody dives
POS = {"spe": (535, 1075, .86), "you": (128, 830, .62), "pen": (270, 1130, .66), "tur": (322, 700, .58), "sea": (790, 1180, .82), "cuv": (948, 860, .84)}
ALONE = {"tur": (215, 1000, .80), "spe": (590, 1080, .90), "sea": (300, 1060, 1.25), "cuv": (840, 1010, 1.15)}
def place(k, t):
    x, y, s = POS[k]
    if k in ("tur", "spe", "sea", "cuv"):
        a = sm(t, 4.1, 4.9); q = ALONE[k]
        if k == "sea": a = sm(t, 6.3, 7.0) * 1.0; x, y, s = mix((x, y, s), (212, 1060, 1.1), a); b = sm(t, 8.8, 9.3); return mix((x, y, s), (320, 1060, 1.5), b)
        if k == "cuv": a = sm(t, 6.3, 7.0)
        x, y, s = mix((x, y, s), q, a)
        if k == "cuv": b = sm(t, 8.8, 9.3); x, y, s = mix((x, y, s), (760, 1010, 1.4), b); b = sm(t, 10.2, 10.9); x, y, s = mix((x, y, s), (540, 1080, 1.5), b)
    return x, y, s


def racers(img, t):
    for k in ("spe", "cuv", "sea", "tur", "pen", "you"):
        r = next(q for q in R if q[0] == k); x, y, s = place(k, t if t < LOOP else 0); a = t - r[3]
        w = 14 * math.sin(t * 3.1 + len(r[1]) + x); ang = 90 + 5 * math.sin(t * 5 + x)
        if a > 0 and t < LOOP and k != "cuv":           # brake, turn round, shoot back up
            tr = ease(min(1, a / .45)); ang = 90 - 180 * tr if x < 540 or k == "spe" else 90 + 180 * tr; y -= 2600 * max(0, a - .25) ** 1.8; x += (60 if x < 540 else -60) * tr
        elif t < .5: y -= 60 * (1 - t / .5)
        if k == "cuv" and a > 0 and t < LOOP: ang = 90 - 78 * ease(min(1, a / .8)); w = 0
        put(img, k, x + w, y, s, ang, t + x / 300)


def tag(img, t):
    for i, (k, n, ft, at, sub) in enumerate(R):
        nxt = R[i + 1][3] if i + 1 < len(R) else T_MAP
        a = t - at
        if 0 <= a < min(1.45, nxt - at - .1):
            sc = .7 + .3 * back(min(1, a / .2)); last = k == "cuv"
            paste(img, text_img([n + (" WINS" if last else " TURNS BACK" if k != "you" else " TURN BACK")], 66 if len(n) > 9 and not last else 88, [YEL if last else ORG], 14), 540, 455 if not last else 465, sc)
            if sub and not last: paste(img, text_img([sub], 50, [WHITE], 10), 540, 545, sc)
            if last: paste(img, text_img(["Cuvier's beaked whale"], 64, [WHITE], 12), 540, 560, sc); 


def dive_map(t):
    """the whole drop, true vertical scale, measured in Empire State Buildings"""
    a = t - T_MAP; Y0, Y1 = 455, 1180; s = C.ImageSurface(C.FORMAT_ARGB32, W, H); c = C.Context(s); rgb(c, (255, 226, 170)); c.paint()
    for k in range(24):
        y = Y0 + k * 62; d = (y - Y0) / (Y1 - Y0) * 9816; col = zcol(d)
        pts = [(x, y + 12 * math.sin(x / 90 + k * 1.7 + t * 1.6)) for x in range(-20, W + 41, 20)]
        for off, cc, al in ((-6, mix(col, WHITE, .5), .8 if k == 0 else .3), (0, col, 1)):
            c.move_to(-20, H + 50); [c.line_to(px, py + off) for px, py in pts]; c.line_to(W + 20, H + 50); c.close_path(); rgb(c, cc, al); c.fill()
    px = (Y1 - Y0) / 9816; h = ESB * px; n = 9816 / ESB
    for k in range(7):                                # towers stacked up from the whale's depth
        g = min(1, max(0, (a - .15 - k * .09) / .2))
        if g <= 0: continue
        yb = Y1 - k * h; f = min(1, n - k); x = 120; col = (236, 222, 196) if k % 2 == 0 else (255, 196, 96)
        c.save(); c.rectangle(0, Y0 if f < 1 else 0, W, H); c.clip(); hh = h * g
        for wd, a0, a1 in ((74, 0, .3), (58, .3, .62), (40, .62, .82), (18, .82, .9), (6, .9, 1)): c.rectangle(x - wd / 2, yb - hh * a1, wd, hh * (a1 - a0) + 1); rgb(c, col); c.fill()
        for q in range(3): limb(c, [(x - 14 + 14 * q, yb - 8), (x - 14 + 14 * q, yb - hh * .6)], 4, (120, 96, 90), .7)
        c.restore()
    img = Image.frombuffer("RGBA", (W, H), bytes(s.get_data()), "raw", "BGRA", 0, 1).convert("RGB").convert("RGBA")
    xs = {"you": 330, "pen": 640, "tur": 390, "spe": 440, "sea": 800, "cuv": 560}; sc = {"you": .30, "pen": .30, "tur": .36, "spe": .30, "sea": .36, "cuv": .48}
    for i, (k, nme, ft, at, sub) in enumerate(R):
        b = a - .1 - .08 * i
        if b < 0: continue
        y = Y0 + ft * px * ease(min(1, b / .35)); put(img, k, xs[k], y + 5 * math.sin(t * 3 + i), sc[k], 0, t, sh=False)
        if b > .3: im = text_img([f"{ft:,} ft"], 46 if k != "cuv" else 62, [WHITE if k != "cuv" else YEL], 9); paste(img, im, xs[k] + {"you": 185, "pen": 170, "tur": 195, "spe": 0, "sea": 180, "cuv": 320}[k], y - (66 if k == "spe" else 0))
    return img


def frame_at(t, cover=False):
    if T_MAP <= t < LOOP and not cover:
        img = dive_map(t)
        paste(img, text_img(["HOW DEEP", "WOULD YOU GO?"], 118, [WHITE, YEL], 17), 540, 262, .75 + .25 * back(min(1, (t - T_MAP) / .22)))
        if t > T_MAP + .8: paste(img, text_img(["almost 7 Empire State Buildings"], 54, [WHITE], 9), 540, 1290, 1, min(1, (t - T_MAP - .8) / .2))
    else:
        d = depth(t) if not cover else 3000; img = sea(t, d); racers(img, t)
        if cover: return img
        for (k, n, ft, at, sub) in R:                 # its record line stays behind and flies up
            a = t - at
            if 0 < a < 1.2 and t < LOOP:
                y = 1330 - (fallen(t) - fallen(at)) * .9
                if y > 640 or k == "cuv":
                    y = max(y, 1500) if k == "cuv" else y; im = Image.new("RGBA", (W, 10), YEL + (235,)); img.alpha_composite(im, (0, int(min(H - 12, y))))
        if t >= LOOP or t < 1.75:
            paste(img, text_img(["WHO DIVES", "DEEPEST?"], 146, [WHITE, YEL], 20), 540, 320, 1 + .06 * max(0, 1 - t / .25) if t < 1 else 1)
        else:
            hit = min([t - r[3] for r in R if t >= r[3]] or [9]); d = max(r[2] for r in R if t >= r[3]) if hit < .6 else d; paste(img, text_img([f"{int(d):,} ft"], 158, [YEL if hit < .5 else WHITE], 19), 540, 290, 1 + .12 * max(0, 1 - hit / .25))
        tag(img, t)
        if t < 1.7 or t >= LOOP: x, y, s = place("you", t if t < LOOP else 0); paste(img, text_img(["YOU"], 66, [YEL], 11), x, y + 205)
        if .1 < t < 12: paste(img, text_img(["deepest recorded dives · sizes not to scale"], 34, [WHITE], 7), 540, 1540, 1, .9)
    for x, g in ((T_MAP, .16), (LOOP, .12)):
        if 0 <= t - x < g and t < DUR - .05: img = Image.blend(img, Image.new("RGBA", (W, H), (255, 252, 240, 255)), .8 * (1 - (t - x) / g))
    return img


def make_thumb(path):
    s = sea(2, 5200); put(s, "spe", 330, 1190, 1.15, 90, .1); put(s, "you", 880, 1450, .62, 90, .2); put(s, "cuv", 780, 900, 1.0, 90, .3)
    paste(s, text_img(["WHO GOES", "DEEPER?"], 158, [WHITE, YEL], 24), 540, 330); s.convert("RGB").save(path, quality=93)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(8)
    def put_(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(.9 * sr)) / sr
    def boom(g, f=40): return np.sin(2 * np.pi * np.cumsum(f + 95 * np.exp(-t3 * 16)) / sr) * np.exp(-t3 * 5) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 28) * .15 * g
    tw = np.arange(int(.6 * sr)) / sr
    def whoosh(g): return np.convolve(rnd.normal(0, 1, len(tw)), np.ones(16) / 16, "same") * 2.4 * np.sin(np.pi * tw / .6) ** 2 * g
    def tone(f, g, d=.9): x = np.arange(int(d * sr)) / sr; return np.sin(2 * np.pi * f * x) * np.exp(-x * 5) * g
    def bub(f): x = np.arange(int(.09 * sr)) / sr; return np.sin(2 * np.pi * np.cumsum(f * (1 + 6 * x)) / sr) * np.exp(-x * 34) * .22
    rush = np.convolve(rnd.normal(0, 1, n), np.ones(40) / 40, "same"); tt = np.arange(n) / sr; a += rush * .55 * (tt < KT[-1])
    put_(0, boom(1.2)); put_(.02, whoosh(.7))
    for x in np.arange(.1, 5, .17): put_(x + rnd.uniform(0, .1), bub(rnd.uniform(300, 900)))
    for x in np.arange(5.2, 12.3, 1.05): put_(x, tone(1180, .10, 1.2))   # sonar ping in the dark
    for i, r in enumerate(R):
        put_(r[3] - .05, boom(.8 + .12 * i, 46 - 2 * i)); put_(r[3] + .1, whoosh(.5)); put_(r[3], tone(660 - 60 * i, .16))
    L = 2.2; tr = np.arange(int(L * sr)) / sr; put_(KT[-1] - L, .15 * (tr / L) ** 1.6 * np.sin(2 * np.pi * np.cumsum(140 + 1300 * (tr / L) ** 2) / sr))
    put_(KT[-1], boom(1.5, 34)); put_(KT[-1] + .05, sum(tone(f, g, 1.8) for f, g in ((523, .18), (659, .14), (784, .14)))); put_(T_MAP - .2, whoosh(.5))
    for k in range(7): put_(T_MAP + .15 + k * .09, tone(392 * 2 ** (k / 7), .13, .4))
    put_(LOOP - .3, whoosh(.5)); return a


if __name__ == "__main__":
    print("towers", round(9816 / ESB, 2)); make_thumb(f"{B}/thumbnail.jpg")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0, .5, 1.0, 1.9, 2.6, 2.9, 3.6, 4.15, 5.2, 6.15, 6.5, 7.8, 8.75, 9.1, 9.7, 10.2, 11.6, 12.6, 13.4, 15.2]
        sh = Image.new("RGB", (360 * 7, 640 * 3))
        for k, x in enumerate(ts): sh.paste(frame_at(x).convert("RGB").resize((360, 640), Image.LANCZOS), ((k % 7) * 360, (k // 7) * 640))
        sh.paste(Image.open(f"{B}/thumbnail.jpg").resize((360, 640)), (6 * 360, 1280)); sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 1.0)
    import soundfile as sfl
    HIT = KT[-1]
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{HIT:.2f}", f"{HIT - 1.2:.2f}", f"{HIT:.2f}", "124", "43"], check=True)
    mus, sr = sfl.read(f"{B}/music.wav"); mus = duck(mus, sr, HIT); fx = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * .8 + fx; sfl.write(f"{B}/mix.wav", out / max(1, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
