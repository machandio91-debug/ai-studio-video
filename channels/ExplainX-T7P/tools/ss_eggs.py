"""ScaleScope idea S7 (1 Jan 2027): whose egg is bigger than a basketball? Sunny farm morning, eggs at true size on one camera zoom.
python3 ss_eggs.py <dir> [stills]
"""
import math, os, random, subprocess, sys
import cairocffi as C
import numpy as np
from PIL import Image
from lib import W, H, render, text_img, paste, back, ease
from ss_hook import duck

HERE = os.path.dirname(os.path.abspath(__file__)); B = sys.argv[1]
WHITE, YEL, INK, RED = (255, 255, 255), (255, 218, 70), (58, 34, 40), (232, 76, 62)
DUR, LOOP, GY = 19.6, 19.15, 1330
# inches: x centre, height, width, shell colours, spots
EGG = {"hum": (.62, .39, .27, (255, 255, 250), None), "hen": (2.7, 2.2, 1.7, (236, 178, 128), None), "kiwi": (6.0, 4.9, 3.05, (232, 246, 232), None),
       "ost": (11.2, 6.0, 5.0, (250, 236, 200), (222, 200, 150)), "ele": (21, 13, 9.7, (244, 214, 160), (196, 144, 92))}
# t, cx, px per inch
CAM = [(0, 26.25, 48), (1.65, 26.25, 51.5), (2.35, .12, 560), (3.45, .12, 620), (4.0, 1.6, 265), (4.85, 1.6, 285), (5.35, 6.3, 42), (7.35, 6.3, 45), (7.95, 8.6, 104),
       (9.35, 8.6, 112), (9.95, 18.3, 50), (11.3, 18.3, 55), (11.9, 47, 7.9), (13.45, 47, 8.2), (14.0, 35, 25), (15.75, 35, 26), (16.3, 34.6, 25.5), (19.15, 34.6, 27)]


def sm(x, a, b): x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def mix(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))
def rgb(c, col, a=1): c.set_source_rgba(col[0] / 255, col[1] / 255, col[2] / 255, a)
def disc(c, x, y, r, col, a=1): c.new_path(); c.arc(x, y, max(.1, r), 0, 6.2832); rgb(c, col, a); c.fill()
def oval(c, x, y, rx, ry, col, a=1, rot=0): c.save(); c.translate(x, y); c.rotate(rot); c.scale(max(.1, rx), max(.1, ry)); c.new_path(); c.arc(0, 0, 1, 0, 6.2832); c.restore(); rgb(c, col, a); c.fill()
def poly(c, pts, col, a=1): c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.close_path(); rgb(c, col, a); c.fill()
def curve(c, pts, col, a=1):
    n = len(pts); c.move_to(*pts[0])
    for i in range(n):
        p0, p1, p2, p3 = pts[i - 1], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]
        c.curve_to(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, *p2)
    c.close_path(); rgb(c, col, a); c.fill()
def limb(c, pts, w, col, a=1):
    c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND); c.set_line_width(w); rgb(c, col, a); c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()


def cam(t):
    if t >= LOOP: return CAM[0][1:]
    i = max(k for k, q in enumerate(CAM) if q[0] <= t)
    if i == len(CAM) - 1: return CAM[i][1:]
    a, b = CAM[i], CAM[i + 1]; k = (t - a[0]) / (b[0] - a[0]); k = k * k * (3 - 2 * k) if b[0] - a[0] < .8 else k
    s = math.exp(math.log(a[2]) + (math.log(b[2]) - math.log(a[2])) * k)
    kk = (1 / s - 1 / a[2]) / (1 / b[2] - 1 / a[2]) if abs(b[2] / a[2] - 1) > .2 else k
    return a[1] + (b[1] - a[1]) * kk, s


def egg_path(c, h, w):
    """standing egg, bottom at 0, blunt end down"""
    a = w / 2; m = -h * .42; k = .5523
    c.move_to(0, 0); c.curve_to(a * k * 1.1, 0, a, m * (1 - k), a, m); c.curve_to(a, m - (h + m) * k * 1.0, a * k * .9, -h, 0, -h)
    c.curve_to(-a * k * .9, -h, -a, m - (h + m) * k * 1.0, -a, m); c.curve_to(-a, m * (1 - k), -a * k * 1.1, 0, 0, 0); c.close_path()
def egg(c, x, y, h, w, col, spots=None, rot=0, crack=0, seed=1, sh=True):
    if sh: oval(c, x + w * .12, y + h * .012, w * .62, h * .05 + 3, (96, 56, 40), .32)
    c.save(); c.translate(x, y); c.translate(0, -w * .3); c.rotate(rot); c.translate(0, w * .3); egg_path(c, h, w); c.clip()
    g = C.RadialGradient(-w * .16, -h * .66, w * .05, -w * .05, -h * .5, h * .62); hi, lo = mix(col, WHITE, .6), mix(col, (120, 60, 60), .42)
    for o, q in ((0, hi), (.45, col), (1, lo)): g.add_color_stop_rgba(o, q[0] / 255, q[1] / 255, q[2] / 255, 1)
    c.set_source(g); c.paint(); r = random.Random(seed)
    if spots:
        for _ in range(46): oval(c, r.uniform(-.5, .5) * w, -r.uniform(.03, .97) * h, r.uniform(.008, .035) * w, r.uniform(.008, .03) * w, spots, .75, r.uniform(0, 3))
    if crack > 0:
        p = [(-w * .5, -h * .62)]; n = 11
        for i in range(1, n + 1): p.append((-w * .5 + w * i / n, -h * (.62 + (.055 if i % 2 else -.045) * r.uniform(.6, 1.3))))
        p = p[:max(2, int(1 + n * crack))]; limb(c, p, max(3, w * .016), (70, 40, 40))
        if crack > .5: limb(c, [p[3], (p[3][0] - w * .05, p[3][1] - h * .09), (p[3][0] + w * .03, p[3][1] - h * .15)], max(2, w * .011), (70, 40, 40)); limb(c, [p[5], (p[5][0] + w * .05, p[5][1] + h * .09), (p[5][0] - w * .01, p[5][1] + h * .15)], max(2, w * .011), (70, 40, 40))
    c.restore()


def coin(c, x, y, r):
    oval(c, x + r * .1, y + 2, r * 1.0, r * .07 + 2, (96, 56, 40), .32); disc(c, x, y - r, r, (150, 158, 172)); disc(c, x, y - r, r * .93, (206, 212, 222)); disc(c, x, y - r, r * .8, (186, 194, 206))
    for k in range(40): a = k * 6.2832 / 40; limb(c, [(x + math.cos(a) * r * .955, y - r + math.sin(a) * r * .955), (x + math.cos(a) * r * .99, y - r + math.sin(a) * r * .99)], r * .02, (120, 128, 142))
def ball(c, x, y, r, rot):
    oval(c, x + r * .1, GY + 4, r * .95, r * .09, (96, 56, 40), .3); c.save(); c.translate(x, y - r); c.rotate(rot); c.new_path(); c.arc(0, 0, r, 0, 6.2832); c.clip()
    g = C.RadialGradient(-r * .35, -r * .4, r * .1, 0, 0, r * 1.05); [g.add_color_stop_rgba(o, *(v / 255 for v in q), 1) for o, q in ((0, (255, 178, 96)), (.55, (240, 128, 48)), (1, (176, 74, 30)))]; c.set_source(g); c.paint()
    c.set_line_width(r * .045); rgb(c, (74, 36, 28)); c.move_to(-r, 0); c.line_to(r, 0); c.stroke(); c.move_to(0, -r); c.line_to(0, r); c.stroke()
    for sx in (-1, 1): c.new_path(); c.arc(sx * r * 1.25, 0, r * .95, 0, 6.2832); c.stroke()
    c.restore()


def kiwi(c, x, y, s, t, xr):
    """brown kiwi about 16 in tall, side view facing right; xr = x-ray glow of the egg inside"""
    c.save(); c.translate(x, y); c.scale(s, s); b, d = (146, 96, 62), (108, 66, 46); br = .15 * math.sin(t * 5)
    for lx, q in ((-.9, 1), (1.7, -1)): limb(c, [(lx, -5), (lx + .9, -2.3), (lx + .2, -.35)], .75, (206, 162, 128)); [limb(c, [(lx + .2, -.35), (lx + dx, -.15)], .45, (206, 162, 128)) for dx in (-1.1, 1.3, 2.1)]
    curve(c, [(-7.2, -8), (-5.6, -12.4 - br), (-.8, -14.6 - br), (3.6, -12.6), (5.2, -12.3), (6.4, -13.8), (8.8, -13.6), (9.2, -11.6), (7, -9.9), (5, -7.2), (1.6, -4.4), (-3, -3.9), (-6.4, -5.4)], b)
    r = random.Random(3)
    for _ in range(90):
        px, py = r.uniform(-6, 3.6), r.uniform(-13, -5)
        if ((px + 1.2) / 5.6) ** 2 + ((py + 9) / 4.9) ** 2 < .92: limb(c, [(px, py), (px - .75, py + .95)], .13, d if r.random() < .6 else (182, 128, 88))
    limb(c, [(8.9, -12), (12, -10.2), (14.6, -7.6)], .42, (238, 214, 180)); disc(c, 7.9, -12.5, .42, INK); disc(c, 8.02, -12.62, .14, WHITE)
    if xr > 0:
        oval(c, -1.2, -8.9, 4.3 * xr, 3.3 * xr, (70, 30, 50), .78); c.save(); c.translate(-1.2 + 2.45 * xr, -8.9); c.rotate(-math.pi / 2); egg(c, 0, 0, 4.9 * xr, 3.05 * xr, (236, 250, 236), None, 0, 0, 1, False); c.restore()
    c.restore()


def bigbird(c, x, y, s, t):
    """elephant bird, about 120 in tall"""
    c.save(); c.translate(x, y); c.scale(s, s); b, d, l = (128, 84, 64), (94, 58, 50), (170, 120, 86); sw = 1.8 * math.sin(t * 2.6)
    oval(c, 4, 0, 40, 3, (96, 56, 40), .3)
    for lx, q in ((-9, d), (9, (206, 160, 116))): limb(c, [(lx, -50), (lx + 5, -27), (lx, -3)], 8.5, q); [limb(c, [(lx, -3), (lx + dx, -1.4)], 5, q) for dx in (-4, 7, 13)]
    curve(c, [(-38, -52), (-30, -73), (-6, -82), (16, -78), (27, -66), (22, -50), (4, -41), (-20, -42)], b)
    curve(c, [(8, -70), (17 + sw * .3, -92), (20 + sw, -110), (27 + sw, -112), (29 + sw * .6, -94), (30, -64)], b)
    r = random.Random(7)
    for _ in range(120):
        px, py = r.uniform(-34, 22), r.uniform(-80, -44)
        if ((px + 6) / 29) ** 2 + ((py + 62) / 17) ** 2 < .95: limb(c, [(px, py), (px - 5, py + 5.5)], 1.1, d if r.random() < .55 else l)
    curve(c, [(18 + sw, -110), (21 + sw, -118), (29 + sw, -120), (35 + sw, -114), (31 + sw, -108), (23 + sw, -106)], (150, 104, 82)); poly(c, [(33 + sw, -117.5), (48 + sw, -111.5), (32 + sw, -109)], (238, 200, 120))
    disc(c, 29 + sw, -115, 1.9, WHITE); disc(c, 29.5 + sw, -115, 1.2, INK); c.restore()


def you(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s); a = 2.5 * math.sin(t * 6); oval(c, 2, 0, 15, 1.6, (96, 56, 40), .3)
    for lx in (-4.5, 4.5): limb(c, [(lx, -33), (lx * 1.2, -2)], 8, (52, 70, 122)); limb(c, [(lx * 1.2, -2), (lx * 1.2 + 3.5, -1.8)], 5, WHITE)
    curve(c, [(-9, -55), (9, -55), (9.5, -32), (-9.5, -32)], RED); limb(c, [(-9, -52), (-15, -42), (-13, -32)], 5, (200, 140, 104)); limb(c, [(9, -52), (18, -58 + a * .5), (19, -71 + a)], 5, (200, 140, 104))
    limb(c, [(0, -56), (0, -59)], 5, (200, 140, 104)); disc(c, 0, -64, 6.6, (200, 140, 104)); c.new_path(); c.arc(0, -65, 7, math.pi * .95, math.pi * 2.02); c.close_path(); rgb(c, (64, 38, 40)); c.fill(); c.restore()


HEAP = []
for row, n in enumerate(list(range(17, 3, -1)) + [3]): HEAP += [(28.8 + (17 - n) * .8 + 1.6 * i + .8, row * 1.35, row) for i in range(n)]
HEAP = HEAP[:150]
def heap(c, X, s, t, t0):
    rr = random.Random(4)
    for k, (x, y, row) in enumerate(HEAP):
        a = (t - t0 - k * .0078) / .28; q = rr.uniform(-.5, .5); tone = mix((236, 178, 128), (252, 232, 208), rr.random())
        if a <= 0: continue
        yy = GY - y * s - 900 * (1 - min(1, a)) ** 2 * 1.2; egg(c, X(x), yy, 2.2 * s, 1.7 * s, tone, None, q, 0, 1, False)


def scene(t, mode=None):
    cx, s = cam(t); s0 = s; sf = C.ImageSurface(C.FORMAT_ARGB32, W, H); c = C.Context(sf)
    def X(x): return 540 + (x - cx) * s
    warm = sm(t, 15.7, 16.4) * (1 if t < LOOP else 0); top = mix((255, 206, 92), (112, 190, 178), warm); bot = mix((255, 242, 196), (236, 246, 206), warm)
    g = C.LinearGradient(0, 0, 0, GY); g.add_color_stop_rgba(0, *(v / 255 for v in top), 1); g.add_color_stop_rgba(1, *(v / 255 for v in bot), 1); c.set_source(g); c.paint()
    for k in range(14): a = k * 6.2832 / 14 + t * .22; poly(c, [(540, 950), (540 + 1700 * math.cos(a), 950 + 1700 * math.sin(a)), (540 + 1700 * math.cos(a + .22), 950 + 1700 * math.sin(a + .22))], WHITE, .20)
    px = math.log(s / 60) * 90 - cx * 4                   # far hills, barn, fence move a little with the camera
    curve(c, [(-500 + px * .4, 1420), (-200 + px * .4, 1120), (260 + px * .4, 1010), (700 + px * .4, 1120), (1100 + px * .4, 1030), (1600 + px * .4, 1110), (1900, 1500), (0, 1600)], mix((238, 190, 96), (122, 186, 140), warm))
    bx = 860 + px * .7; poly(c, [(bx - 120, 1190), (bx - 120, 1010), (bx - 70, 930), (bx, 895), (bx + 70, 930), (bx + 120, 1010), (bx + 120, 1190)], (204, 78, 62)); poly(c, [(bx - 42, 1190), (bx - 42, 1085), (bx + 42, 1085), (bx + 42, 1190)], (250, 232, 206)); limb(c, [(bx - 42, 1085), (bx + 42, 1190)], 7, (204, 78, 62)); limb(c, [(bx + 42, 1085), (bx - 42, 1190)], 7, (204, 78, 62))
    curve(c, [(-400 + px * .8, 1500), (-150 + px * .8, 1215), (300 + px * .8, 1165), (800 + px * .8, 1235), (1400 + px * .8, 1170), (1900, 1300), (1700, 1600)], mix((222, 164, 74), (96, 160, 112), warm))
    yg = GY - 34; g = C.LinearGradient(0, yg, 0, H); g.add_color_stop_rgba(0, .96, .76, .42, 1); g.add_color_stop_rgba(1, .70, .42, .24, 1); c.rectangle(0, yg, W, H); c.set_source(g); c.fill(); rgb(c, (255, 232, 160)); c.rectangle(0, yg, W, 9); c.fill()
    rr = random.Random(2)                                 # straw, sized to the camera (repeats every 4x of zoom)
    for lv in range(-1, 4):
        z = 4.0 ** (lv - (math.log(s, 4) % 1)) * 0 + 4.0 ** ((math.log(s, 4) % 1) + lv - 2); al = min(1, max(0, (2.6 - abs(math.log(z * 2, 4))) / 2))
        for _ in range(60):
            u, v, an, q = rr.uniform(0, 1), rr.uniform(0, 1), rr.uniform(-.6, .6), rr.uniform(.5, 1)
            x = ((u * 1800 - cx * s) % 1800) - 360; y = yg + 20 + v * (H - yg); L = 110 * z * q
            if L > 8: limb(c, [(x, y), (x + L * math.cos(an), y + L * math.sin(an))], max(2, 9 * z), (255, 226, 140) if q > .75 else (200, 136, 66), .55 * al)
    hook = t < 2.2 or t >= LOOP; tt = t if t < LOOP else 0
    if 11.25 < t < 13.95:
        up = back(min(1, (t - 11.5) / .45)) if t > 11.5 else 0; dn = sm(t, 13.3, 13.55); y = GY + (1 - up + dn) * 1500
        bigbird(c, X(40), y, s, t); you(c, X(84), y, s, t)
    if 4.95 < t < 7.9:
        up = back(min(1, (t - 4.95) / .4)); dn = sm(t, 7.35, 7.75); kiwi(c, X(3.6), GY + (1 - up + dn) * 1100, s, t, back(min(1, max(0, (t - 5.75) / .35))))
    if t < 4.5 and t > 1.5: coin(c, X(-.42), GY, .4775 * s)
    if hook:
        bn = abs(math.cos(tt * 5.2)) * 110 * math.exp(-tt * .5); ball(c, X(31.6), GY - bn, 4.7 * s, tt * 2.2 - .4)
    for k, (x, h, w, col, sp) in EGG.items():
        if 4.95 < t < 7.9: continue
        if k == "hen" and hook: continue
        if 11.3 < t < 15.75 and k in ("hum", "hen", "kiwi", "ost") : continue
        if t > 15.75 and t < LOOP and k != "ele": continue
        rot = crack = 0
        if k == "ele":
            if hook: rot = .17 * math.sin(tt * 9.5) ; crack = .25 + .75 * min(1, tt / 1.3)
            elif t < 11.3: rot = .05 * math.sin(t * 14) * max(0, 1 - abs(t - 10.1) * 1.5)
        else:
            q = {"hum": 2.35, "hen": 4.0, "kiwi": 7.95, "ost": 7.95}[k]; a = t - q; rot = .16 * math.sin(a * 13) * math.exp(-a * 3.2) if a > 0 else 0
        egg(c, X(x), GY, h * s, w * s, col, sp, rot, crack, 5)
    if hook: egg(c, X(25.9), GY + 22, 2.2 * s, 1.7 * s, EGG["hen"][3], None, .12 * math.sin(tt * 12 + 1))
    if 14.0 < t < 15.95: heap(c, X, s, t, 14.05) if t < 15.75 else None
    if 15.8 < t < LOOP:
        a = min(1, (t - 15.85) / .55); xx = X(41.6) + (1 - ease(a)) * 1300; c.save(); c.translate(xx + 12 * s, GY - 3.6 * s); oval(c, -12 * s, 3.7 * s, 12 * s, 9, (96, 56, 40), .3); c.rotate(-math.pi / 2 - (1 - ease(a)) * .5 + .012 * math.sin(t * 4)); egg(c, 0, 0, 24 * s, 7.2 * s, (92, 112, 124), (54, 70, 84), 0, 0, 9, False); c.restore()
    return Image.frombuffer("RGBA", (W, H), bytes(sf.get_data()), "raw", "BGRA", 0, 1).convert("RGB").convert("RGBA")


def lab(img, t, t0, t1, big, small, col=YEL, y=300, fs=118):
    if not t0 <= t < t1: return
    sc = .7 + .3 * back(min(1, (t - t0) / .22)); al = min(1, (t1 - t) / .12)
    paste(img, text_img([big], fs, [col], 17), 540, y, sc, al)
    if small: paste(img, text_img(small, 66, [WHITE], 12), 540, y + 75 + 39 * len(small), sc, al)


def frame_at(t, bare=False):
    img = scene(t)
    if bare: return img
    if t < 1.75 or t >= LOOP: paste(img, text_img(["WHOSE EGG", "IS THIS?"], 158, [WHITE, YEL], 22), 540, 320, 1 + .05 * max(0, 1 - t / .2) if t < 1 else 1)
    lab(img, t, 2.1, 3.6, "HUMMINGBIRD", ["under 0.4 inch"]); lab(img, t, 3.85, 5.0, "HEN", ["~2.2 inches"])
    lab(img, t, 5.2, 7.5, "KIWI", ["~4.9 inches, still inside her"] if t > 5.85 else None); lab(img, t, 7.8, 9.5, "OSTRICH", ["~6 inches, ~3 lb"])
    lab(img, t, 9.85, 11.5, "ELEPHANT BIRD", ["~13 inches"], fs=112); lab(img, t, 11.75, 13.7, "~10 FEET TALL", ["now extinct"], y=170, fs=112)
    lab(img, t, 13.95, 15.85, "= 150 HEN EGGS", ["in one shell"], fs=106); lab(img, t, 16.15, LOOP, "EVEN LONGER", ["Dinosaur eggs: up to 24 inches"], fs=122)
    cx, s = cam(t)
    def tag(tx, x, y, fs=46): paste(img, text_img([tx], fs, [WHITE], 9), 540 + (x - cx) * s, y)
    if .25 < t < 1.6: tag("basketball", 31.3, GY + 62); tag("hen egg", 25.2, GY + 112)
    if 2.5 < t < 3.5: tag("quarter", -.42, GY + 62)
    if 8.1 < t < 9.3: tag("kiwi", 6, GY + 62); tag("hen", 2.7, GY + 62) if s < 200 else None
    if 10.1 < t < 11.2: tag("ostrich", 11.9, GY + 62)
    if 12.0 < t < 13.4: tag("you", 84, GY + 62); tag("the egg", 20, GY + 62)
    if 16.5 < t < LOOP: tag("elephant bird", 21, GY + 50, 42)
    if LOOP <= t < LOOP + .12: img = Image.blend(img, Image.new("RGBA", (W, H), (255, 250, 225, 255)), .7 * (1 - (t - LOOP) / .12))
    return img


def make_thumb(path):
    global CAM
    keep = CAM; CAM = [(0, 26.25, 51)]; im = scene(.17); CAM = keep
    paste(im, text_img(["BIGGER THAN", "A BALL?"], 138, [WHITE, YEL], 22), 540, 330); im.convert("RGB").save(path, quality=93)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(3)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(.9 * sr)) / sr; tw = np.arange(int(.55 * sr)) / sr
    def boom(g, f=42): return np.sin(2 * np.pi * np.cumsum(f + 95 * np.exp(-t3 * 16)) / sr) * np.exp(-t3 * 5) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 28) * .15 * g
    def whoosh(g): return np.convolve(rnd.normal(0, 1, len(tw)), np.ones(14) / 14, "same") * 2.4 * np.sin(np.pi * tw / .55) ** 2 * g
    def tone(f, g, d=.6): x = np.arange(int(d * sr)) / sr; return np.sin(2 * np.pi * f * x) * np.exp(-x * 7) * g
    def knock(f, g): x = np.arange(int(.08 * sr)) / sr; return (np.sin(2 * np.pi * f * x) + .4 * rnd.normal(0, 1, len(x))) * np.exp(-x * 60) * g
    put(0, boom(1.2)); put(0, whoosh(.6))
    for x in (.05, .3, .62, .95, 1.2, 1.4): put(x, knock(rnd.uniform(900, 1500), .6)); put(x + .05, knock(2100, .3))
    for i, x in enumerate((1.7, 3.5, 4.9, 7.4, 9.4, 11.3, 13.5, 15.8)): put(x, whoosh(.6)); put(x + .55, boom(.7 + .07 * i)); put(x + .55, tone(880 - 70 * i, .18))
    put(5.8, tone(1320, .2)); put(5.9, tone(1760, .16))
    for k in range(50): put(14.1 + k * .024, knock(rnd.uniform(1200, 2600), .2))
    L = 1.9; tr = np.arange(int(L * sr)) / sr; put(9.95 - L, .13 * (tr / L) ** 1.6 * np.sin(2 * np.pi * np.cumsum(160 + 1200 * (tr / L) ** 2) / sr)); put(9.95, boom(1.4, 36))
    put(16.3, sum(tone(f, g, 1.6) for f, g in ((523, .17), (659, .14), (784, .13)))); put(LOOP - .35, whoosh(.6)); return a


if __name__ == "__main__":
    print("heap", len(HEAP)); make_thumb(f"{B}/thumbnail.jpg")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0, .5, 1.0, 1.6, 2.1, 2.9, 4.3, 5.3, 6.3, 7.7, 8.6, 9.7, 10.4, 11.6, 12.5, 13.8, 14.6, 15.5, 16.1, 17.5]
        sh = Image.new("RGB", (360 * 7, 640 * 3))
        for k, x in enumerate(ts): sh.paste(frame_at(x).convert("RGB").resize((360, 640), Image.LANCZOS), ((k % 7) * 360, (k // 7) * 640))
        sh.paste(Image.open(f"{B}/thumbnail.jpg").resize((360, 640)), (6 * 360, 1280)); sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 1.0)
    import soundfile as sfl
    HIT = 9.95
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{HIT:.2f}", f"{HIT - 1.2:.2f}", f"{HIT:.2f}", "118", "53", "disco"], check=True)
    mus, sr = sfl.read(f"{B}/music.wav"); mus = duck(mus, sr, HIT); fx = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * .8 + fx; sfl.write(f"{B}/mix.wav", out / max(1, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
