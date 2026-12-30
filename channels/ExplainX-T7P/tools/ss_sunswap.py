"""ScaleScope idea #41 (30 Dec 2026): what other stars would look like in place of our Sun, from one dock by the sea.
One picture, one camera: the star is drawn at its TRUE angular size from 1 AU (PPD pixels per degree).
Then you are inside Betelgeuse, and the camera leaves for a true-scale map of the orbits.   python3 ss_sunswap.py <dir> [stills]
"""
import math, os, random, subprocess, sys
import cairocffi as C
import numpy as np
from PIL import Image
from lib import W, H, render, text_img, paste, back, ease
from ss_hook import duck

HERE = os.path.dirname(os.path.abspath(__file__))
B = sys.argv[1]
DUR, T_SUN, T_POL, T_ARC, T_RIG, T_BET, T_MAP, T_STE, T_END, LOOP = 20.6, 1.8, 2.9, 4.5, 6.7, 8.9, 11.6, 14.2, 17.1, 20.25
WHITE, YEL, CY, ORG, RED = (255, 255, 255), (255, 221, 51), (150, 220, 255), (255, 170, 70), (255, 110, 70)
AU_R = 215.03                                        # solar radii in 1 AU
PPD, SX, SY, HZ = 24.0, 540, 800, 1215               # pixels per degree, star centre, horizon
# radius in Suns: Pollux ~9, Arcturus ~25, Rigel ~79, Betelgeuse ~764, Stephenson 2-18 ~2,150 (rough)
R_BET, R_STE = 764 / AU_R, 2150 / AU_R               # in AU: 3.55 and 10.0
def px(R): return math.degrees(math.asin(R / AU_R)) * PPD    # on-screen radius
P = {"sun": (1, (255, 236, 150), (255, 190, 70)), "pol": (9, (255, 206, 120), (240, 130, 50)), "arc": (25.4, (255, 176, 84), (214, 84, 30)),
     "rig": (79, (225, 242, 255), (70, 130, 240)), "bet": (764, (255, 150, 70), (170, 30, 16))}
# sky top, sky at horizon, sea
SKY = {"sun": ((28, 104, 214), (255, 206, 128), (18, 92, 158)), "pol": ((70, 62, 130), (255, 168, 92), (58, 52, 104)),
       "arc": ((92, 30, 72), (255, 128, 60), (84, 30, 62)), "rig": ((8, 14, 66), (92, 150, 255), (12, 34, 104)), "bet": ((90, 8, 10), (255, 90, 30), (80, 10, 12))}
ORB = [("MERCURY", .387, (190, 180, 170), 7), ("VENUS", .723, (240, 206, 140), 10), ("EARTH", 1.0, (80, 170, 255), 12), ("MARS", 1.524, (236, 110, 70), 9),
       ("JUPITER", 5.203, (226, 180, 140), 24), ("SATURN", 9.58, (240, 214, 150), 21)]


def sm(x, a, b): x = max(0, min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x)
def mix(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))
def rgb(c, col, a=1): c.set_source_rgba(col[0] / 255, col[1] / 255, col[2] / 255, a)
def disc(c, x, y, r, col, a=1): c.arc(x, y, max(.1, r), 0, 6.2832); rgb(c, col, a); c.fill()
def oval(c, x, y, rx, ry, col, a=1): c.save(); c.translate(x, y); c.scale(max(.1, rx), max(.1, ry)); c.arc(0, 0, 1, 0, 6.2832); c.restore(); rgb(c, col, a); c.fill()
def poly(c, pts, col, a=1): c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.close_path(); rgb(c, col, a); c.fill()
def limb(c, pts, w, col, a=1):
    c.set_line_cap(C.LINE_CAP_ROUND); c.set_line_join(C.LINE_JOIN_ROUND); c.set_line_width(w); rgb(c, col, a)
    c.move_to(*pts[0]); [c.line_to(*p) for p in pts[1:]]; c.stroke()
def radial(c, x, y, r, col, a, inner=0):
    g = C.RadialGradient(x, y, inner, x, y, r); q = [v / 255 for v in col]
    g.add_color_stop_rgba(0, *q, a); g.add_color_stop_rgba(.35, *q, a * .42); g.add_color_stop_rgba(1, *q, 0)
    c.set_source(g); c.arc(x, y, r, 0, 6.2832); c.fill()


def noise(n, seed):
    """tileable cloud noise 0..1"""
    r = np.random.default_rng(seed); f = np.fft.fft2(r.normal(0, 1, (n, n))); k = np.hypot(*np.meshgrid(np.fft.fftfreq(n) * n, np.fft.fftfreq(n) * n))
    a = np.real(np.fft.ifft2(f * np.exp(-((k - 9) / 9) ** 2))) + .55 * np.real(np.fft.ifft2(f * np.exp(-((k - 34) / 16) ** 2)))
    return np.clip((a - a.mean()) / a.std() * .22 + .5, 0, 1)


TEX = noise(512, 7); N = 460
_y, _x = np.mgrid[-1:1:N * 1j, -1:1:N * 1j]; _r2 = _x ** 2 + _y ** 2; _z = np.sqrt(np.clip(1 - _r2, 0, 1))
_lon = np.arctan2(_x, np.maximum(_z, 1e-3)); _lat = np.arcsin(np.clip(_y, -1, 1)); _al = np.clip((1 - np.sqrt(_r2)) * N / 3, 0, 1)


def ball(hot, cool, t, r):
    """our own boiling star disc, limb-darkened, slowly turning"""
    u = ((_lon + t * .16) * 160).astype(int) % 512; v = ((_lat * 160 + 6 * np.sin(t * 1.3 + _lon * 3))).astype(int) % 512
    k = np.clip(TEX[v, u] * .75 + .42 * _z + .06 * math.sin(t * 3), 0, 1)[..., None]
    a = np.array(cool) * (1 - k) + np.array(hot) * k; a = a * (.55 + .45 * _z[..., None] ** .5) + 40 * np.clip(k - .82, 0, 1) * 5
    im = np.dstack([np.clip(a, 0, 255), _al * 255]).astype(np.uint8)
    d = max(4, int(r * 2)); return Image.fromarray(im, "RGBA").resize((d, d), Image.BICUBIC)


def surf(): s = C.ImageSurface(C.FORMAT_ARGB32, W, H); return s, C.Context(s)
def topil(s):
    a = np.frombuffer(bytes(s.get_data()), np.uint8).reshape(H, W, 4).astype(np.float32); al = a[..., 3:4]
    q = np.where(al > 0, a[..., :3] * 255 / np.maximum(al, 1), 0)
    return Image.fromarray(np.dstack([q[..., 2], q[..., 1], q[..., 0], al[..., 0]]).clip(0, 255).astype(np.uint8), "RGBA")


SEQ = [(0, "rig"), (T_SUN, "sun"), (T_POL, "pol"), (T_ARC, "arc"), (T_RIG, "rig"), (T_BET, "bet"), (T_END, "sun"), (LOOP, "rig")]


def state(t):
    """(radius px, hot, cool, sky) eased between the stars"""
    i = max(k for k, (a, _) in enumerate(SEQ) if a <= t); at, key = SEQ[i]
    def get(k): return (px(P[k][0]) if k != "bet" else 1900.0,) + P[k][1:] + SKY[k]
    cur = get(key)
    if key == "bet":
        prev = get("rig"); k = min(1, (t - at) / 1.15); r = prev[0] * (cur[0] / prev[0]) ** (k ** 1.6)
        return (r,) + tuple(mix(a, b, sm(k, 0, .45)) for a, b in zip(prev[1:], cur[1:]))
    if i == 0: return (cur[0] * (1 + .03 * math.sin(t * 2.2)),) + cur[1:]
    if at == T_END: return cur
    prev = get(SEQ[i - 1][1]); k = min(1, (t - at) / (.35 if at in (T_SUN, LOOP) else .6)); e = back(k) if key != "sun" else ease(k)
    r = math.exp(math.log(prev[0]) + (math.log(cur[0]) - math.log(prev[0])) * e) if key != "sun" else prev[0] * (cur[0] / prev[0]) ** e
    return (r * (1 + .012 * math.sin(t * 3)),) + tuple(mix(a, b, ease(k)) for a, b in zip(prev[1:], cur[1:]))


_q = random.Random(11)
GL = [(_q.random(), _q.uniform(-1, 1), _q.random()) for _ in range(150)]
CL = [(_q.uniform(0, 1500), _q.uniform(470, 1060), _q.uniform(.5, 1.2)) for _ in range(5)]
ST = [(_q.uniform(0, W), _q.uniform(0, H), _q.uniform(1, 3.2)) for _ in range(170)]


def sky_layer(t, st):
    r, hot, cool, top, bot, sea = st; s, c = surf()
    g = C.LinearGradient(0, 0, 0, HZ); g.add_color_stop_rgb(0, *[v / 255 for v in top]); g.add_color_stop_rgb(.55, *[v / 255 for v in np.clip(np.array(mix(top, bot, .5)) * (1.12, 1.0, 1.12) + (18, 0, 14), 0, 255)]); g.add_color_stop_rgb(1, *[v / 255 for v in bot]); c.set_source(g); c.paint()
    radial(c, SX, SY, max(260, r * 2.1), hot, .95, r * .6)
    if r < 60: radial(c, SX, SY, 120, WHITE, .95)
    for k in range(18):                               # slow light rays turn round the star
        a = k * math.pi / 9 + t * .22; q = r + 40; L = r + 330 + 90 * math.sin(k * 2.3 + t * 2)
        poly(c, [(SX + math.cos(a - .035) * q, SY + math.sin(a - .035) * q), (SX + math.cos(a) * L, SY + math.sin(a) * L), (SX + math.cos(a + .035) * q, SY + math.sin(a + .035) * q)], hot, .30)
    return topil(s).convert("RGB").convert("RGBA")


def front_layer(t, st, solo=1):
    r, hot, cool, top, bot, sea = st; s, c = surf()
    for x, y, z in CL:                                # clouds pass in front of the star
        x = (x + t * 46 * z) % 1560 - 240
        for dx, dy, q in ((0, 0, 1), (90, 14, .8), (-90, 16, .75), (40, -18, .7)): oval(c, x + dx * z, y + dy * z, 110 * z * q, 24 * z * q, mix(bot, WHITE, .35), .42)
    g = C.LinearGradient(0, HZ, 0, H); g.add_color_stop_rgb(0, *[v / 255 for v in mix(sea, bot, .55)]); g.add_color_stop_rgb(.5, *[v / 255 for v in sea]); g.add_color_stop_rgb(1, *[v / 255 for v in mix(sea, (0, 0, 0), .45)])
    c.set_source(g); c.rectangle(0, HZ, W, H); c.fill()
    w = min(560, 40 + r * .95)
    for f, x, p in GL:                                # the star's glitter path on the water
        y = HZ + 6 + f ** 1.5 * 690; k = .3 + 1.5 * f; tw = .5 + .5 * math.sin(t * 7 + p * 40)
        oval(c, SX + x * w * (1 + .5 * f) + 12 * math.sin(t * 3 + p * 9), y, (26 + 60 * p) * k, 4.5 * k + 1, hot, .75 * tw)
    for k in range(9):                                # swell
        y = HZ + 14 + ((k + t * .5) % 9) ** 1.7 * 17; c.move_to(0, y)
        for x in range(0, W + 41, 40): c.line_to(x, y + 5 * math.sin(x / 90 + t * 2 + k))
        rgb(c, WHITE, .10); c.set_line_width(3 + k * .4); c.stroke()
    dk = mix(sea, (10, 8, 24), .82); wood = mix((120, 78, 58), sea, .45)   # dock
    poly(c, [(455, 1450), (625, 1450), (960, H), (120, H)], wood)
    for k in range(9):
        q = (k / 9) ** 1.7; y = 1450 + q * 470; a = 85 + q * 335; limb(c, [(540 - a, y), (540 + a, y)], 3 + 7 * q, mix(wood, (0, 0, 0), .4))
    for sd in (-1, 1):
        limb(c, [(540 + sd * 92, 1405), (540 + sd * 92, 1500)], 20, dk); limb(c, [(540 + sd * 226, 1500), (540 + sd * 226, 1700)], 34, dk)
        limb(c, [(540 + sd * 92, 1420), (540 + sd * 226, 1530)], 6, mix(wood, WHITE, .2))
    you(c, 520, 1475, 1.0, t, hot, dk); dog(c, 632, 1480, 1.0, t, hot, dk)
    return topil(s)


def you(c, x, y, s, t, hot, dk):
    """our own viewer, from behind, hood blowing in the star wind"""
    c.save(); c.translate(x, y); c.scale(s, s); wv = math.sin(t * 5)
    coat, lite = (232, 74, 66), mix((232, 74, 66), hot, .5)
    for sd in (-1, 1): limb(c, [(sd * 20, -104), (sd * 24, -8)], 27, (34, 38, 74)); oval(c, sd * 27, -4, 22, 11, (245, 245, 250))
    c.move_to(-52, -218); c.curve_to(-34, -244, 34, -244, 52, -218); c.line_to(58 + 9 * wv, -84); c.line_to(-52 + 6 * wv, -84); c.close_path(); rgb(c, coat); c.fill()
    limb(c, [(-54, -204), (-72, -150), (-64, -104)], 24, coat)
    a = .5 + .5 * math.sin(t * 2.4); limb(c, [(52, -206), (92, -226 - 12 * a), (62, -272 - 6 * a)], 24, coat); disc(c, 58, -278 - 6 * a, 13, (190, 126, 88))   # shading the eyes
    disc(c, 0, -266, 38, (52, 32, 34)); c.arc(0, -266, 41, math.pi * 1.05, -.05 * math.pi); rgb(c, hot, .95); c.set_line_width(5); c.stroke()
    limb(c, [(-50, -214), (-20, -232)], 5, lite); limb(c, [(20, -232), (50, -214)], 5, lite)
    poly(c, [(-24, -226), (24, -226), (30 + 26 * wv, -170), (-12 + 26 * wv, -168)], YEL); c.restore()


def dog(c, x, y, s, t, hot, dk):
    c.save(); c.translate(x, y); c.scale(s, s); f = (214, 150, 86); w = math.sin(t * 11)
    c.move_to(30, -16); c.curve_to(62, -20, 70 + 14 * w, -44, 66 + 26 * w, -78); rgb(c, f); c.set_line_width(13); c.set_line_cap(C.LINE_CAP_ROUND); c.stroke()
    oval(c, 0, -42, 37, 46, f); oval(c, -20, -5, 17, 9, f); oval(c, 20, -5, 17, 9, f); disc(c, 0, -102, 29, f)
    for sd in (-1, 1): poly(c, [(sd * 10, -124), (sd * 32, -118), (sd * 36, -76 + 4 * w)], (134, 84, 48))
    c.arc(0, -102, 30, math.pi * 1.1, -.1 * math.pi); rgb(c, hot, .9); c.set_line_width(4); c.stroke(); limb(c, [(-22, -76), (22, -76)], 8, (60, 200, 220)); c.restore()


FY, FX = np.mgrid[0:H // 6, 0:W // 6]
def inside(t):
    """hot gas all around"""
    u = (FX * 1.0 + 22 * np.sin(FY / 24 + t * 2)).astype(int); v = (FY * 1.0 - t * 95).astype(int)
    k = np.clip(TEX[v % 512, u % 512] * .8 + TEX[(v // 2 + 90) % 512, (u + int(t * 40)) % 512] * .55 - .12, 0, 1)[..., None]
    a = np.array((120, 12, 8)) * (1 - k) + np.array((255, 176, 70)) * k
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).convert("RGBA")


MX, MY = 540, 900
def solar_map(t):
    """true-scale orbits; scale in px per AU"""
    a = t - T_MAP; z = 420 * (118 / 420) ** ease(min(1, a / 1.0)); z *= 1 - .05 * sm(a, 1.0, 2.6)
    if t >= T_STE: z0 = z; z = z0 * (50 / z0) ** ease(min(1, (t - T_STE) / 1.1))
    s, c = surf(); g = C.LinearGradient(0, 0, 0, H); g.add_color_stop_rgb(0, .02, .02, .10); g.add_color_stop_rgb(1, .12, .03, .16); c.set_source(g); c.paint()
    for x, y, r in ST: disc(c, x, y, r, WHITE, .35 + .4 * abs(math.sin(t * 2 + x)))
    R = R_BET if t < T_STE else R_BET + (R_STE - R_BET) * back(min(1, (t - T_STE - .15) / 1.2)) if t > T_STE + .15 else R_BET
    r = R * z; radial(c, MX, MY, r * 1.55, (255, 110, 50), .9, r * .8); img = topil(s).convert("RGB").convert("RGBA")
    b = ball(*P["bet"][1:], t * 1.6, r); img.alpha_composite(b.crop((max(0, b.width // 2 - MX), max(0, b.height // 2 - MY), min(b.width, b.width // 2 + W - MX), min(b.height, b.height // 2 + H - MY))), (max(0, MX - b.width // 2), max(0, MY - b.height // 2)))
    s, c = surf(); lab = []
    for i, (n, au, col, pr) in enumerate(ORB):
        q = au * z; gone = R > au; c.arc(MX, MY, q, 0, 6.2832); rgb(c, WHITE, .55 if not gone else .75); c.set_line_width(3); c.set_dash([14, 12] if gone else []); c.stroke(); c.set_dash([])
        an = (-.55, 2.5, .62, -2.35, -1.05, .95)[i] + (t - T_MAP) * (.9, .62, .5, .38, .16, .12)[i]
        x, y = MX + math.cos(an) * q, MY + math.sin(an) * q; k = 1.0 if t < T_STE else .8
        if n == "EARTH": disc(c, x, y, pr * k + 16 + 5 * math.sin(t * 9), (120, 210, 255), .45)
        if n == "SATURN": c.save(); c.translate(x, y); c.rotate(-.4); c.scale(pr * 1.8, pr * .55); c.arc(0, 0, 1, 0, 6.2832); c.restore(); rgb(c, (255, 236, 190)); c.set_line_width(6); c.stroke()
        disc(c, x, y, (pr + 4) * k, (20, 6, 20), .8); disc(c, x, y, pr * k, col)
        if n == "EARTH": disc(c, x - 3, y - 2, 5 * k, (90, 220, 130))
        if n in ("EARTH", "MARS", "JUPITER", "SATURN") and 60 < x < W - 60 and 560 < y < 1420 and (t < T_STE or n not in ("MARS",)): lab.append((n if n != "EARTH" else "YOU", x, y - pr - 34, YEL if n == "EARTH" else WHITE))
    img.alpha_composite(topil(s))
    if a > .7:
        for n, x, y, col in lab: paste(img, text_img([n], 42, [col], 9), min(max(x, 110), W - 110), y)
    return img


def frame_at(t, cover=False):
    if not cover and T_MAP <= t < T_END:
        img = solar_map(t)
    else:
        st = state(t) if not cover else state(.4); r = st[0]
        img = sky_layer(t, st)
        inn = 0 if cover else sm(t, T_BET + .55, T_BET + 1.15) if t < T_END else 0
        if r < 1500 and inn < 1:
            b = ball(st[1], st[2], t * (3 if t < T_SUN else 1), r); x, y = SX - b.width // 2, SY - b.height // 2; q = b.crop((max(0, -x), max(0, -y), min(b.width, W - x), min(b.height, H - y))); img.alpha_composite(q, (max(0, x), max(0, y)))
        if inn > 0:
            f = inside(t); img = Image.blend(img, f, inn)
        sh = 0
        if T_BET + .5 < t < T_MAP: sh = 14 * sm(t, T_BET + .5, T_BET + 1.2) * (1 - .6 * sm(t, T_BET + 1.4, T_MAP))
        fr = front_layer(t, st); img.alpha_composite(fr if not sh else Image.fromarray(np.roll(np.asarray(fr), (int(sh * math.sin(t * 80)), int(sh * math.cos(t * 67))), (0, 1))))
        if inn > 0:                                   # gas rolls over the dock too
            f = inside(t + 3); f.putalpha(int(120 * inn)); img.alpha_composite(f)
    if cover: return img
    for x, g in ((T_BET + 1.12, .28), (T_END, .3), (LOOP, .16), (T_MAP, .2)):
        if 0 <= t - x < g and not t >= DUR - .05: img = Image.blend(img, Image.new("RGBA", (W, H), (255, 236, 200, 255)), .85 * (1 - (t - x) / g))
    if t < T_SUN:                                     # camera pushes in on the giant during the hook
        z = 1 + .13 * ease(t / T_SUN); w, h = W / z, H / z; img = img.resize((W, H), Image.BICUBIC, box=((W - w) / 2, (H - h) * .52, (W + w) / 2, (H - h) * .52 + h))
    words(img, t)
    return img


def label(img, t, at, small, big, col, val, y=235):
    a = t - at; sc = .72 + .28 * back(min(1, a / .2))
    paste(img, text_img([small], 54, [WHITE], 11), 540, y, sc); paste(img, text_img([big], 142 if len(big) < 12 else 104, [col], 17), 540, y + 112, sc)
    if val: paste(img, text_img([val], 62, [WHITE], 12), 540, y + 226, sc, min(1, a / .25))


def ring(img, t, y=None):
    """our Sun at the same scale, beside the giant"""
    s, c = surf(); x, y = 900, 1120; radial(c, x, y, 46, (255, 230, 120), .9); disc(c, x, y, px(1), (255, 250, 215)); limb(c, [(x, y + 26), (x, y + 44)], 5, WHITE); img.alpha_composite(topil(s))
    paste(img, text_img(["our Sun"], 42, [YEL], 9), x, y + 72)


def words(img, t):
    if t < T_SUN or t >= LOOP:
        a = t if t < T_SUN else 1
        paste(img, text_img(["THIS ISN'T", "YOUR SUN"], 138, [WHITE, YEL], 19), 540, 330, 1 + .05 * max(0, 1 - a / .25)); ring(img, t)
    elif t < T_POL: label(img, t, T_SUN, "THIS IS", "YOUR SUN", YEL, "true size in the sky")
    elif t < T_ARC: label(img, t, T_POL, "SWAP IT FOR", "POLLUX", ORG, "~9x wider than the Sun")
    elif t < T_RIG: label(img, t, T_ARC, "SWAP IT FOR", "ARCTURUS", ORG, "~25x wider"); ring(img, t)
    elif t < T_BET: label(img, t, T_RIG, "SWAP IT FOR", "RIGEL", CY, "~79x wider"); ring(img, t)
    elif t < T_BET + 1.15: label(img, t, T_BET, "NOW TRY", "BETELGEUSE", RED, None)
    elif t < T_MAP: a = t - T_BET - 1.15; paste(img, text_img(["YOU ARE NOW", "INSIDE THE STAR"], 106, [WHITE, YEL], 18), 540, 400, .7 + .3 * back(min(1, a / .22)))
    elif t < T_STE: label(img, t, T_MAP, "IT SWALLOWS EARTH AND MARS", "BETELGEUSE", RED, "~764x wider than the Sun", 200)
    elif t < T_END:
        label(img, t, T_STE, "ONE OF THE BIGGEST KNOWN", "STEPHENSON 2-18", RED, "~2,150x (rough estimate)", 200)
        if t > T_STE + 1.0: paste(img, text_img(["COULD REACH SATURN"], 80, [YEL], 14), 540, 1500, .7 + .3 * back(min(1, (t - T_STE - 1.0) / .22)))
    else:
        paste(img, text_img(["BE GLAD THIS", "IS YOUR SUN"], 124, [WHITE, YEL], 18), 540, 330, .72 + .28 * back(min(1, (t - T_END) / .22)))
    if T_POL <= t < T_BET: paste(img, text_img(["size only: the heat would end Earth"], 36, [WHITE], 8), 540, 1545, 1, .9)


def make_thumb(path):
    im = frame_at(.8, cover=True); ring(im, 0)
    paste(im, text_img(["NOT", "YOUR SUN"], 168, [WHITE, YEL], 24), 540, 400); im.convert("RGB").save(path, quality=93)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(41)
    def put_(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(.9 * sr)) / sr
    def boom(g, f=40): return np.sin(2 * np.pi * np.cumsum(f + 95 * np.exp(-t3 * 16)) / sr) * np.exp(-t3 * 5) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 28) * .2 * g
    tw = np.arange(int(.6 * sr)) / sr
    def whoosh(g): return np.convolve(rnd.normal(0, 1, len(tw)), np.ones(16) / 16, "same") * 2.4 * np.sin(np.pi * tw / .6) ** 2 * g
    def tone(f, g, d=.9): x = np.arange(int(d * sr)) / sr; return np.sin(2 * np.pi * f * x) * np.exp(-x * 5) * g
    sea = np.convolve(rnd.normal(0, 1, n), np.ones(60) / 60, "same"); tt = np.arange(n) / sr
    a += sea * .35 * (.6 + .4 * np.sin(tt * 1.7)) * ((tt < T_BET + .8) | (tt > T_END))
    put_(0, boom(1.1)); put_(T_SUN - .1, whoosh(.35)); put_(T_SUN + .3, tone(1320, .2))
    for x, f, g in ((T_POL, 392, .7), (T_ARC, 294, .95), (T_RIG, 196, 1.2)): put_(x - .3, whoosh(.45)); put_(x + .1, boom(g)); put_(x + .1, tone(f, .16) + tone(f * 1.5, .1))
    L = 1.15; tr = np.arange(int(L * sr)) / sr; put_(T_BET, .2 * (tr / L) ** 1.4 * np.sin(2 * np.pi * np.cumsum(120 + 1500 * (tr / L) ** 2) / sr))
    put_(T_BET + L, boom(1.6, 34)); d = T_MAP - T_BET - L; r = np.convolve(rnd.normal(0, 1, int(d * sr)), np.ones(90) / 90, "same"); put_(T_BET + L, r * 1.3 * np.linspace(1, .4, len(r)))
    put_(T_MAP - .3, whoosh(.5)); put_(T_MAP + .2, boom(.8)); put_(T_STE - .25, whoosh(.5)); put_(T_STE + .3, boom(1.4, 34)); put_(T_STE + 1.0, tone(523, .16) + tone(784, .12))
    put_(T_END - .2, whoosh(.4)); put_(T_END + .1, sum(tone(f, g, 2.2) for f, g in ((523, .16), (659, .13), (784, .12)))); put_(LOOP - .3, whoosh(.45))
    return a


if __name__ == "__main__":
    print({k: (v[0], round(2 * px(v[0]) / PPD, 1)) for k, v in P.items() if v[0] < AU_R}, "deg wide | AU:", round(R_BET, 2), round(R_STE, 2))
    make_thumb(f"{B}/thumbnail.jpg")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0, .5, 1.0, 1.95, 2.5, 3.2, 4.0, 4.7, 5.6, 7.4, 9.4, 9.8, 10.3, 11.3, 11.8, 13.0, 14.6, 15.4, 16.6, 18.5]
        sh = Image.new("RGB", (360 * 7, 640 * 3))
        for k, x in enumerate(ts): sh.paste(frame_at(x).convert("RGB").resize((360, 640), Image.LANCZOS), ((k % 7) * 360, (k // 7) * 640))
        sh.paste(Image.open(f"{B}/thumbnail.jpg").resize((360, 640)), (6 * 360, 1280)); sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 1.0)
    import soundfile as sfl
    HIT = T_BET + 1.15
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{HIT:.2f}", f"{HIT - 1.2:.2f}", f"{HIT:.2f}", "124", "45"], check=True)
    mus, sr = sfl.read(f"{B}/music.wav"); mus = duck(mus, sr, HIT); fx = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * .8 + fx; sfl.write(f"{B}/mix.wav", out / max(1, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
