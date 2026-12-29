"""ScaleScope idea #48 (29 Dec 2026): what if your speed doubled every second?
Chase camera behind one runner: road -> sound barrier -> off Earth -> star tunnel -> the wall of light.
speed(s) = 3 mph * 2^s  (walking pace 3 mph). Own cover scene, no news bar.   python3 ss_double.py <dir> [stills]
"""
import math, os, random, subprocess, sys
import cairocffi as C
import numpy as np
from PIL import Image
from lib import W, H, render, text_img, paste, back, ease
from ss_hook import duck

HERE = os.path.dirname(os.path.abspath(__file__))
B = sys.argv[1]
DUR, HIT, HOLD0, HOLD1, LOOP = 22.0, 18.3, 16.4, 17.9, 21.6
LIGHT = 670_616_629
S_LIGHT = math.log2(LIGHT / 3)                       # 27.74 s
WHITE, YEL, CY, ORG = (255, 255, 255), (255, 221, 51), (90, 235, 255), (255, 150, 60)
VX, VY = 540, 930                                    # vanishing point
# second when passed, small line, big line, value line
M = [(math.log2(61 / 3), "FASTER THAN", "A CHEETAH", "61 mph"),
     (math.log2(767 / 3), "FASTER THAN", "SOUND", "767 mph"),
     (math.log2(25000 / 3), "FAST ENOUGH TO", "LEAVE EARTH", "~25,000 mph"),
     (math.log2(430000 / 3), "FASTER THAN ANY", "SPACECRAFT", "430,000 mph"),
     (math.log2(2800 * 3600 / 3), "COAST TO COAST USA", "IN 1 SECOND", "~2,800 miles"),
     (math.log2(24901 * 3600 / 3), "AROUND THE EARTH", "IN 1 SECOND", "24,901 miles")]


def clk(t):
    if t >= LOOP: return 0.0
    if t < HOLD0: return 27.0 * t / HOLD0
    if t < HOLD1: return 27.0
    return 27.0 + (S_LIGHT - 27.0) * min(1, (t - HOLD1) / (HIT - HOLD1))


def tv(s): return s / 27.0 * HOLD0                   # clock second -> video time
def sm(x, a, b):
    x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def mix(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))


_ph = np.cumsum([(3.0 + 0.16 * min(20, clk(i / 30))) / 30 for i in range(int(DUR * 30) + 40)])
def phase(t): return float(_ph[max(0, min(len(_ph) - 1, int(round(t * 30))))]) if t < LOOP else float(_ph[0]) + (t - DUR) * 3.0 + 40
_r = random.Random(4)
STARS = [(_r.uniform(0, 6.283), _r.uniform(0.06, 1.0), _r.uniform(0, 1), _r.random()) for _ in range(230)]


def rgb(c, col, a=1): c.set_source_rgba(col[0] / 255, col[1] / 255, col[2] / 255, a)
def poly(c, pts, col, a=1):
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.close_path(); rgb(c, col, a); c.fill()
def disc(c, x, y, r, col, a=1): c.arc(x, y, max(.1, r), 0, 6.2832); rgb(c, col, a); c.fill()
def oval(c, x, y, rx, ry, col, a=1):
    c.save(); c.translate(x, y); c.scale(rx, ry); c.arc(0, 0, 1, 0, 6.2832); c.restore(); rgb(c, col, a); c.fill()
def limb(c, pts, w, col):
    c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND); c.set_line_width(w); rgb(c, col)
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
def radial(c, x, y, r, col, a):
    g = C.RadialGradient(x, y, 0, x, y, r); q = [v / 255 for v in col]
    g.add_color_stop_rgba(0, *q, a); g.add_color_stop_rgba(.35, *q, a * .45); g.add_color_stop_rgba(1, *q, 0)
    c.set_source(g); c.arc(x, y, r, 0, 6.2832); c.fill()


def runner(c, x, foot, s, t, space):
    """our own runner seen from behind; about 560 px tall at s=1"""
    p = math.sin(t * 13)
    c.save(); c.translate(x, foot - abs(math.cos(t * 13)) * 16 * s); c.scale(s, s); c.rotate(p * 0.03)
    skin, shirt, short, shoe = (176, 112, 74), (255, 92, 56), (32, 36, 92), (255, 255, 255)
    if space > .01: radial(c, 0, -290, 430, CY, .5 * space)
    else: oval(c, 0, 6, 120, 16, (0, 0, 0), .28)
    for sd in (-1, 1):                               # legs: one drives down, the other folds up showing the sole
        lift = max(0, p * sd)
        kx, ky = sd * 44, -150 - 20 * lift
        fy = -14 - 150 * lift
        limb(c, [(sd * 34, -268), (kx, ky), (sd * (40 - 6 * lift), fy)], 46, skin)
        if lift > .25: c.save(); c.translate(sd * 36, fy); oval(c, 0, 0, 30, 46, (60, 230, 200)); oval(c, 0, -6, 19, 30, (255, 255, 255)); c.restore()
        else: oval(c, sd * 42, fy, 34, 22, shoe)
    poly(c, [(-74, -330), (74, -330), (84, -212), (8, -206), (0, -236), (-8, -206), (-84, -212)], short)
    for sd in (-1, 1):                               # arms
        q = p * -sd
        limb(c, [(sd * 82, -468), (sd * 134, -388 - 10 * q), (sd * (112 - 22 * q), -330 - 92 * max(0, q) + 26 * max(0, -q))], 38, skin)
    c.move_to(-92, -478); c.curve_to(-60, -512, 60, -512, 92, -478); c.line_to(74, -318); c.line_to(-74, -318); c.close_path(); rgb(c, shirt); c.fill()
    poly(c, [(-14, -500), (14, -500), (14, -318), (-14, -318)], (255, 220, 120))
    limb(c, [(0, -500), (0, -520)], 36, skin)
    disc(c, 0, -562, 54, skin); c.arc(0, -570, 58, math.pi, 0); c.curve_to(56, -520, -56, -520, -58, -570); rgb(c, (38, 24, 30)); c.fill()
    limb(c, [(-54, -572), (54, -572)], 13, (60, 230, 200))
    if space > .01:
        disc(c, 0, -562, 86, (170, 235, 255), .22 * space); c.arc(0, -562, 86, 0, 6.2832); rgb(c, WHITE, .85 * space); c.set_line_width(6); c.stroke()
    c.restore()


def cheetah(c, x, y, s, t):
    c.save(); c.translate(x, y); c.scale(s, s); p = math.sin(t * 17); fur, dk = (244, 178, 74), (70, 42, 22)
    for sd in (-1, 1): limb(c, [(sd * 40, -90), (sd * 62, -44 - 20 * p * sd), (sd * 50, -6 - 34 * max(0, p * sd))], 32, fur)
    oval(c, 0, -190, 62, 52, fur); disc(c, -44, -232, 19, fur); disc(c, 44, -232, 19, fur); disc(c, -44, -232, 9, dk); disc(c, 44, -232, 9, dk)
    oval(c, 0, -122, 82, 72, fur); oval(c, 0, -86, 34, 40, (255, 226, 170))
    for a, b in ((-52, -150), (-24, -166), (10, -172), (44, -154), (-62, -116), (-36, -128), (36, -126), (62, -112), (-20, -208), (22, -206), (0, -140), (-48, -88), (50, -86)): oval(c, a, b, 9, 8, dk)
    c.move_to(0, -140); c.curve_to(30 + 60 * p, -210, 100 + 30 * p, -220, 120 + 30 * p, -290); rgb(c, fur); c.set_line_width(22); c.set_line_cap(C.LINE_CAP_ROUND); c.stroke()
    limb(c, [(114 + 30 * p, -270), (120 + 30 * p, -290)], 24, dk); c.restore()


def probe(c, x, y, s):
    c.save(); c.translate(x, y); c.scale(s, s); c.rotate(.12)
    for sd in (-1, 1):
        poly(c, [(sd * 40, -26), (sd * 190, -44), (sd * 190, 26), (sd * 40, 20)], (56, 96, 214))
        for k in range(1, 4): limb(c, [(sd * (40 + 38 * k), -30), (sd * (40 + 38 * k), 22)], 4, (150, 190, 255))
    oval(c, 0, -72, 128, 40, (236, 238, 244)); oval(c, 0, -64, 112, 30, (150, 158, 176))
    poly(c, [(-58, -56), (58, -56), (44, 88), (-44, 88)], (240, 196, 84)); poly(c, [(0, -56), (58, -56), (44, 88), (0, 88)], (206, 152, 50))
    disc(c, 0, 26, 30, (240, 244, 250)); disc(c, 0, 26, 12, (110, 120, 140)); limb(c, [(0, 88), (0, 170)], 8, (220, 224, 232)); c.restore()


def globe(c, x, y, r, lap):
    radial(c, x, y, r * 1.6, (70, 170, 255), .6); disc(c, x, y, r, (34, 112, 214)); c.save(); c.arc(x, y, r, 0, 6.2832); c.clip()
    for a, b, rx, ry in ((-.4, -.42, .38, .3), (-.2, .05, .16, .2), (.02, .45, .24, .36), (.72, -.2, .3, .42), (-.1, -.98, .5, .16)):
        oval(c, x + a * r, y + b * r, rx * r, ry * r, (70, 200, 120))
    oval(c, x + r * .5, y + r * .2, r * 1.0, r * 1.25, (4, 10, 50), .22); c.restore()
    c.save(); c.translate(x, y); c.rotate(-.25); c.scale(r * 1.32, r * .42)
    a1 = lap * 6.2832; c.arc(0, 0, 1, a1 - 4.2, a1); c.restore(); rgb(c, YEL); c.set_line_width(12); c.set_line_cap(C.LINE_CAP_ROUND); c.stroke()


def world(c, t, s, cover=False):
    up = sm(s, 11.6, 14.2)                           # leaving Earth
    ph = phase(t)
    top, bot = mix((36, 120, 214), (8, 6, 34), up), mix((255, 204, 150), (52, 16, 96), up)
    g = C.LinearGradient(0, 0, 0, 1300); g.add_color_stop_rgb(0, *[v / 255 for v in top]); g.add_color_stop_rgb(1, *[v / 255 for v in bot]); c.set_source(g); c.paint()
    lk = sm(s, 23, 27)
    if up > .02:                                      # star tunnel
        ln = .02 + .34 * sm(s, 14, 27); moving = t < HIT or cover
        for a, d, sp, cc in STARS:
            z = (d + ph * (.25 + .5 * sp) * (1 if moving else 1)) % 1.0
            r0, r1 = 40 + 1500 * z ** 2, 40 + 1500 * min(1.25, z + ln * z) ** 2 + 4
            col = (CY, WHITE, (190, 130, 255), YEL)[int(cc * 4)]
            rgb(c, col, up * min(1, z * 2.2)); c.set_line_width(2 + 7 * z); c.set_line_cap(C.LINE_CAP_ROUND)
            c.move_to(VX + math.cos(a) * r0, VY + math.sin(a) * r0); c.line_to(VX + math.cos(a) * r1, VY + math.sin(a) * r1); c.stroke()
    else:
        radial(c, VX, VY - 30, 620, (255, 240, 190), .9); disc(c, VX, VY - 60, 120, (255, 246, 214))
    gone = sm(s, 11.8, 15.5)
    if gone < 1:                                      # Earth: a flat horizon that bends and drops away
        R = 9000 - 7900 * sm(s, 10.5, 14); hy = VY + 1250 * gone
        if up > .02: radial(c, VX, hy + R, R * 1.09, (90, 190, 255), .9 * up)
        disc(c, VX, hy + R, R, mix((92, 184, 112), (40, 124, 224), sm(s, 11, 12.8)))
        flat = 1 - sm(s, 11.0, 12.6)
        if flat > 0:
            for k in range(15):                       # field bands rush at the camera
                z = 15 - (k + ph * 1.6) % 15 + .35; z2 = z + .5
                y1, y2 = VY + 700 / z, VY + 700 / z2
                if k % 1 == 0: poly(c, [(0, y1), (W, y1), (W, y2), (0, y2)], (66, 156, 92), .75 * flat)
            poly(c, [(VX - 8, VY), (VX + 8, VY), (VX + 640, H), (VX - 640, H)], (58, 60, 86), flat)
            for sd in (-1, 1): poly(c, [(VX + sd * 7, VY), (VX + sd * 8, VY), (VX + sd * 640, H), (VX + sd * 590, H)], WHITE, flat)
            n = 9
            for k in range(n):
                z = n - (k + ph * 1.6) % n + .3; z2 = z + .42
                y1, y2 = VY + 700 / z, VY + 700 / z2; w1, w2 = 24 / z, 24 / z2
                poly(c, [(VX - w1, y1), (VX + w1, y1), (VX + w2, y2), (VX - w2, y2)], YEL, flat)
            tr = sorted(((8 - (k + ph * 1.25) % 8 + .22, k) for k in range(8)), reverse=True)
            for z, k in tr:                           # trees both sides
                for sd in (-1, 1):
                    q = 1 / z; x, y = VX + sd * 560 * q, VY + 420 * q
                    limb(c, [(x, y), (x, y - 190 * q)], max(1, 34 * q), (112, 72, 52))
                    disc(c, x, y - 300 * q, 150 * q, (28, 112, 92)); disc(c, x - 38 * q, y - 340 * q, 100 * q, (52, 150, 108))
    if up > .3:                                       # the road goes on as light
        a = sm(up, .3, 1)
        for sd in (-1, 1):
            poly(c, [(VX, VY), (VX + sd * 610, H), (VX + sd * 530, H)], CY, .55 * a)
        for k in range(9):
            z = 9 - (k + ph * 1.6) % 9 + .3; y = VY + 700 / z; w = 400 / z
            rgb(c, CY, .5 * a); c.set_line_width(max(1, 12 / z)); c.move_to(VX - w, y); c.line_to(VX + w, y); c.stroke()
    if lk > 0:                                        # the wall of light ahead
        r = 60 + 330 * lk + (120 * ease((t - HIT) / .3) if t >= HIT else 0)
        radial(c, VX, VY, r * 2.4, (255, 240, 170), .95 * lk); disc(c, VX, VY, r, (255, 250, 225), lk)
        if t >= HIT and not cover:                    # waves of light keep rolling out: we never get there
            for j in range(3):
                k = ((t - HIT) * .8 + j / 3) % 1; c.arc(VX, VY, r * (1 + .9 * k), 0, 6.2832); rgb(c, YEL, .8 * (1 - k)); c.set_line_width(26 * (1 - k) + 3); c.stroke()


def sweep(s, at, lead=1.9):                           # 0 far ahead .. 1 level with us, then off screen
    return (s - (at - lead)) / lead


def frame_at(t, cover=False):
    s = clk(t) if not cover else 26.2
    sf = C.ImageSurface(C.FORMAT_ARGB32, W, H); c = C.Context(sf)
    if t > HIT and not cover and t < HIT + .5:
        k = 26 * (1 - (t - HIT) / .5); c.translate(math.sin(t * 90) * k, math.cos(t * 71) * k)
    world(c, t, s, cover)
    sp = sm(s, 12.6, 14)
    q = sweep(s, M[0][0], 3.6)                        # cheetah on the left
    if q < 1.6: z = 1 / (.3 + .8 * max(0, q) ** 2.4); cheetah(c, VX - 330 / z, VY + 520 / z, 1.5 / z, t)
    q = sweep(s, M[3][0], 2.6)
    if 0 < q < 1.6: z = 1 / (.05 + 1.0 * q ** 2.4); probe(c, VX + 360 / z, VY - 40 / z, 1.15 / z)
    q = sweep(s, M[5][0], 2.6)
    if 0 < q < 1.5: z = 1 / (.05 + .95 * q ** 2.2); globe(c, VX - 370 / z, VY + 130 / z, 200 / z, t * 1.3)
    q = (s - M[4][0] + 1.0) / 1.3                     # coast to coast: a dot jumps between two shores
    if 0 < q < 2.2:
        a = sm(q, 0, .3) * (1 - sm(q, 1.9, 2.2)); y = 800; k = ease((q - .4) / .7)
        rgb(c, WHITE, .45 * a); c.set_line_width(10); c.set_line_cap(C.LINE_CAP_ROUND); c.move_to(130, y); c.curve_to(350, y - 80, 730, y - 80, 950, y); c.stroke()
        for x in (130, 950): disc(c, x, y, 24, (70, 200, 255), a); disc(c, x, y, 11, WHITE, a)
        b = lambda u: ((1-u)**3*130+3*(1-u)**2*u*350+3*(1-u)*u*u*730+u**3*950, y-80*(3*(1-u)**2*u+3*(1-u)*u*u))
        for j in range(14): disc(c, *b(max(0, k - j * .02)), 24 - j * 1.4, YEL, a * (1 - j / 15))
    end = ease((t - HIT) / .45) if (t > HIT and t < LOOP and not cover) else 0
    if cover: runner(c, 540, 1500, 1.0, .09, 1)
    else: runner(c, 540 + 14 * math.sin(t * 2.1) * (1 - end), 1500 - 400 * end, 1.0 - .52 * end, t + .1, sp)
    for at, col, n in ((M[1][0], WHITE, 3), (M[2][0], CY, 2)):   # sonic boom / escape rings
        for j in range(n):
            k = (s - at) / 2.2 - j * .16
            if 0 < k < 1:
                c.save(); c.translate(540, 1230); c.scale(1, .82); c.arc(0, 0, 80 + 900 * ease(k), 0, 6.2832); c.restore()
                rgb(c, col, (1 - k) * .9); c.set_line_width(46 * (1 - k) + 4); c.stroke()
    if t < HIT and not cover:               # speed lines
        r = random.Random(int(t * 30)); a = .3 + .2 * sm(s, 3, 11)
        for _ in range(int(10 + s)):
            an = r.uniform(0, 6.283); r0 = r.uniform(620, 900); c.move_to(VX + math.cos(an) * r0, VY + math.sin(an) * r0); r0 += r.uniform(150, 420)
            c.line_to(VX + math.cos(an) * r0, VY + math.sin(an) * r0); rgb(c, WHITE, a); c.set_line_width(5); c.stroke()
    if not cover:
        fl = max([0] + [1 - (t - x) / .22 for x in (tv(M[1][0]), HIT) if 0 <= t - x < .22] + ([1 - abs(t - LOOP) / .12] if abs(t - LOOP) < .12 and t < DUR - .2 else []))
        if fl > 0: rgb(c, WHITE, fl * .85); c.identity_matrix(); c.paint()
    img = Image.frombuffer("RGBA", (W, H), bytes(sf.get_data()), "raw", "BGRA", 0, 1).convert("RGB").convert("RGBA")
    if cover: return img
    words(img, t, s)
    return img


def words(img, t, s):
    if t >= HIT and t < LOOP:
        a = (t - HIT)
        paste(img, text_img(["LIGHT SPEED"], 142, [YEL], 16), 540, 330, .7 + .3 * back(a / .25))
        paste(img, text_img([f"{LIGHT:,} mph"], 74, [WHITE], 12), 540, 450, 1, min(1, a / .2))
        if a > .8: paste(img, text_img(["NOTHING WITH MASS", "CAN REACH IT"], 82, [WHITE, CY], 14), 540, 615, .7 + .3 * back((a - .8) / .25))
        return
    v = 3 * 2 ** s
    if t < 1.75 or t >= LOOP:
        paste(img, text_img(["SPEED DOUBLES", "EVERY SECOND"], 112, [WHITE, YEL], 18), 540, 330, 1.0 + (.05 * max(0, 1 - t / .25) if t < 1 else 0))
    # the number that never stops growing
    big = f"{v:,.0f}"
    hold = HOLD0 <= t < HIT
    paste(img, text_img([big], 150 if len(big) < 8 else 138 if len(big) < 11 else 122, [YEL if not hold else ORG], 16), 540, 610, 1 + .06 * (1 - (s % 1)) * (s > .9 and not hold))
    paste(img, text_img([f"mph   ·   second {int(s + 1e-6)}"], 54, [WHITE], 10), 540, 718)
    if hold:
        a = t - HOLD0
        paste(img, text_img(["ONLY 60%", "OF LIGHT SPEED"], 112, [ORG, WHITE], 16), 540, 330, .7 + .3 * back(a / .2))
        return
    for i, (at, a1, a2, a3) in enumerate(M):
        nxt = M[i + 1][0] if i + 1 < len(M) else 99
        if at <= s < nxt - .25 and t >= 1.75:
            a = t - tv(at); sc = .7 + .3 * back(a / .22)
            paste(img, text_img([a1], 66, [WHITE], 12), 540, 222, sc)
            paste(img, text_img([a2], 140, [CY], 16), 540, 335, sc)
            paste(img, text_img([a3], 62, [WHITE], 12), 540, 450, sc, min(1, a / .3))
    if 2 < t < HOLD0: paste(img, text_img(["clock sped up"], 34, [WHITE], 6), 540, 1556, 1, .85)


def make_thumb(path):
    im = frame_at(9.3, cover=True)
    paste(im, text_img(["WALK TO", "LIGHT SPEED?"], 126, [WHITE, YEL], 20), 540, 360)
    im.convert("RGB").save(path, quality=93)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(48)
    def put_(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(.7 * sr)) / sr
    def boom(g): return np.sin(2 * np.pi * np.cumsum(42 + 95 * np.exp(-t3 * 18)) / sr) * np.exp(-t3 * 6) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 30) * .22 * g
    tt = np.arange(int(.09 * sr)) / sr
    for k in range(28):                               # one blip per doubling, climbing
        put_(tv(k) if k < 27 else HOLD0, np.sin(2 * np.pi * 220 * 2 ** (k / 11) * tt) * np.exp(-tt * 38) * .2)
    for x in np.arange(0, tv(12.5), math.pi / 13): put_(x, rnd.normal(0, 1, int(.04 * sr)) * np.exp(-np.arange(int(.04 * sr)) / sr * 90) * .16)   # footsteps
    tw = np.arange(int(.7 * sr)) / sr
    def whoosh(g): return np.convolve(rnd.normal(0, 1, len(tw)), np.ones(14) / 14, "same") * 2.4 * np.sin(np.pi * tw / .7) ** 2 * g
    put_(0, boom(1.0))
    for at, *_ in M: put_(tv(at) - .35, whoosh(.4)); put_(tv(at), boom(.75))
    put_(tv(M[1][0]) + .07, boom(1.0))               # sonic boom is a double boom
    L = HIT - HOLD0; tr = np.arange(int(L * sr)) / sr
    put_(HOLD0, .16 * (tr / L) ** 1.5 * np.sin(2 * np.pi * np.cumsum(160 + 1900 * (tr / L) ** 2) / sr))
    put_(HIT, boom(1.5)); tc = np.arange(int(2.2 * sr)) / sr
    put_(HIT + .05, sum(np.sin(2 * np.pi * f * tc) * g for f, g in ((523, .2), (784, .16), (1047, .12))) * np.exp(-tc * 2)); put_(LOOP - .3, whoosh(.35))
    return a


if __name__ == "__main__":
    print([(m[2], round(m[0], 2), round(tv(m[0]), 2)) for m in M], "light", round(S_LIGHT, 2), "27 s =", round(3 * 2 ** 27 / LIGHT, 3))
    make_thumb(f"{B}/thumbnail.jpg")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0, .5, 1.0, 2.4, 2.9, 4.6, 5.0, 7.4, 8.2, 9.0, 10.2, 10.7, 13.3, 15.0, 16.0, 17.0, 18.35, 19.6, 21.3, 21.9]
        sh = Image.new("RGB", (360 * 7, 640 * 3))
        for k, x in enumerate(ts): sh.paste(frame_at(x).convert("RGB").resize((360, 640), Image.LANCZOS), ((k % 7) * 360, (k // 7) * 640))
        sh.paste(Image.open(f"{B}/thumbnail.jpg").resize((360, 640)), (6 * 360, 1280)); sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 1.0)
    import soundfile as sfl
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{HIT:.2f}", f"{HIT - 1.9:.2f}", f"{HIT:.2f}", "124", "50"], check=True)
    mus, sr = sfl.read(f"{B}/music.wav"); mus = duck(mus, sr, HIT); fx = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * .8 + fx; sfl.write(f"{B}/mix.wav", out / max(1, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
