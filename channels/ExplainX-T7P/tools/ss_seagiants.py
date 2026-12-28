"""ScaleScope S2: sea giants vs a school bus (length). Buses stand on end as a ruler, each animal swims up beside them.
Numbers (checked 28 Dec 2026), lengths are the big / record end of each species:
  Full-size school bus ~40 ft (longest US type). Great white shark ~20 ft, orca ~32 ft (NOAA Fisheries / Smithsonian).
  Giant squid ~43 ft with tentacles (Smithsonian Ocean: largest recorded almost 43 ft; Guinness 13 m).
  Blue whale ~98 ft (longest reliably measured, ~30 m). Lion's mane jellyfish ~120 ft with tentacles (specimen
  measured in Massachusetts, 1865; Guinness record; old report, so "~" and "reported").
  In buses: 0.5, 0.8, 1.1, 2.45 (~2.5), 3.0
Format: animals ranking / lineup that escalates to the "wait, what?" last one (24M "bigger than you think" ranking).
Everything is our own SVG drawing. Hook rule 2m. Usage: python3 ss_seagiants.py <build_dir> [stills]"""
import io, math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
import cairosvg
from lib import *  # noqa
from ss_news import _bar, thumbnail
from ss_hook import duck

B = sys.argv[1]
WHITE, YELLOW, GREEN, RED, SKY = (255, 255, 255), (255, 214, 70), (90, 235, 130), (255, 105, 95), (150, 225, 255)
BUS = 40
A = [  # key, name, feet, verdict, colour
    ("shark", "GREAT WHITE SHARK", 20, "HALF A BUS", SKY),
    ("orca", "ORCA", 32, "STILL SHORTER", SKY),
    ("squid", "GIANT SQUID", 43, "LONGER THAN A BUS!", GREEN),
    ("whale", "BLUE WHALE", 98, "ALMOST 2.5 BUSES!", GREEN),
    ("jelly", "LION'S MANE JELLYFISH", 120, "3 BUSES LONG!", GREEN),
]
TS = [0.0, 3.6, 7.2, 10.8, 14.8]
K = [21.0, 21.0, 19.2, 7.0, 7.0]          # px per foot
END0, DUR = 19.4, 24.0
LOOP0 = DUR - 0.25
BASE = 1490                               # tails / rear bumpers line up here
BX, AX = 270, 740

# ---- drawings: horizontal, nose to the right, 1000 px long (viewBox height varies) ----
INK = "#0b1430"
SVG = {
"bus": (1000, 270, f'''
<rect x="8" y="22" width="835" height="186" rx="26" fill="#ffc21f" stroke="{INK}" stroke-width="8"/>
<path d="M838 92 H950 Q990 96 990 140 V208 H838 Z" fill="#ffb300" stroke="{INK}" stroke-width="8"/>
<rect x="8" y="128" width="980" height="12" fill="{INK}"/><rect x="8" y="164" width="980" height="8" fill="{INK}"/>
{"".join(f'<rect x="{40+i*96}" y="50" width="76" height="58" rx="9" fill="#a9e2ff" stroke="{INK}" stroke-width="6"/>' for i in range(7))}
<path d="M718 50 H812 V178 H718 Z" fill="#a9e2ff" stroke="{INK}" stroke-width="7"/><path d="M765 50 V178" stroke="{INK}" stroke-width="6"/>
<rect x="60" y="8" width="26" height="16" rx="5" fill="#ff5548"/><rect x="780" y="8" width="26" height="16" rx="5" fill="#ff5548"/>
<circle cx="972" cy="150" r="13" fill="#fff6c8" stroke="{INK}" stroke-width="5"/>
{"".join(f'<circle cx="{x}" cy="212" r="46" fill="#23283a" stroke="{INK}" stroke-width="7"/><circle cx="{x}" cy="212" r="20" fill="#c9d2e4"/>' for x in (190, 880))}'''),
"shark": (1000, 460, f'''
<path d="M20 60 Q70 170 128 218 Q80 270 60 372 Q130 330 190 262 L190 212 Q110 150 20 60Z" fill="#6f87a3" stroke="{INK}" stroke-width="9"/>
<path d="M470 142 Q500 40 575 14 Q575 90 640 148Z" fill="#647c98" stroke="{INK}" stroke-width="9"/>
<path d="M150 236 Q330 128 600 126 Q850 126 985 214 Q940 262 890 284 Q700 350 480 326 Q280 300 150 236Z" fill="#7f98b5" stroke="{INK}" stroke-width="9"/>
<path d="M172 243 Q400 262 620 252 Q800 246 972 222 Q930 264 888 280 Q700 344 480 320 Q300 296 172 243Z" fill="#eef5fb"/>
<path d="M610 280 Q560 380 480 438 Q500 340 520 284Z" fill="#647c98" stroke="{INK}" stroke-width="9"/>
<path d="M292 290 Q270 340 232 356 Q240 310 246 276Z" fill="#647c98" stroke="{INK}" stroke-width="7"/>
<circle cx="876" cy="194" r="13" fill="{INK}"/><circle cx="880" cy="190" r="4" fill="#fff"/>
<path d="M930 250 Q890 236 836 262" fill="none" stroke="{INK}" stroke-width="8"/><path d="M922 248 l-10 15 -10 -17 -12 17 -10 -15 -12 18 -8 -14" fill="#fff" stroke="{INK}" stroke-width="3"/>
{"".join(f'<path d="M{690+i*20} 188 q-12 34 0 66" fill="none" stroke="{INK}" stroke-width="6"/>' for i in range(4))}'''),
"orca": (1000, 520, f'''
<path d="M20 150 Q100 200 150 250 Q90 300 40 372 Q150 350 220 282 L214 238 Q130 170 20 150Z" fill="#10162b" stroke="#5d74b8" stroke-width="7"/>
<path d="M480 160 Q470 60 420 6 Q560 40 624 164Z" fill="#10162b" stroke="#5d74b8" stroke-width="7"/>
<path d="M170 262 Q330 146 600 140 Q850 136 955 214 Q995 254 940 294 Q820 366 600 364 Q360 356 170 262Z" fill="#141b33" stroke="#5d74b8" stroke-width="7"/>
<path d="M930 292 Q820 360 600 358 Q440 354 300 306 Q420 300 470 270 Q520 330 640 314 Q790 296 930 292Z" fill="#f6fbff"/>
<ellipse cx="812" cy="196" rx="58" ry="24" transform="rotate(12 812 196)" fill="#f6fbff"/>
<path d="M400 178 Q450 200 440 226 Q390 214 360 196Z" fill="#8fa0c4"/>
<circle cx="876" cy="226" r="9" fill="#fff"/><circle cx="877" cy="226" r="5" fill="#000"/>
<path d="M700 330 Q690 440 610 500 Q570 420 610 330Z" fill="#10162b" stroke="#5d74b8" stroke-width="7"/>
<path d="M962 262 Q900 268 850 256" fill="none" stroke="#5d74b8" stroke-width="6"/>'''),
"squid": (1000, 320, f'''
{"".join(f'<path d="M640 {150+i*4} C520 {80+i*30} 440 {200-i*14} 330 {96+i*26}" fill="none" stroke="{c}" stroke-width="20" stroke-linecap="round"/>' for i,c in enumerate(["#c4405e","#e0607a","#c4405e","#e0607a","#c4405e","#e0607a"]))}
<path d="M640 150 C470 60 330 210 190 110 S60 120 34 96" fill="none" stroke="#f08a9c" stroke-width="13" stroke-linecap="round"/>
<path d="M640 172 C480 270 340 120 200 222 S70 210 30 236" fill="none" stroke="#f08a9c" stroke-width="13" stroke-linecap="round"/>
<ellipse cx="36" cy="96" rx="32" ry="15" fill="#f7a9b6" stroke="{INK}" stroke-width="5"/><ellipse cx="34" cy="236" rx="32" ry="15" fill="#f7a9b6" stroke="{INK}" stroke-width="5"/>
<path d="M850 160 Q880 50 940 76 Q990 120 994 160 Q990 200 940 244 Q880 270 850 160Z" fill="#c4405e" stroke="{INK}" stroke-width="7"/>
<path d="M690 100 Q860 84 994 160 Q860 236 690 220 Z" fill="#e2566f" stroke="{INK}" stroke-width="7"/>
<path d="M620 118 Q660 96 706 102 V218 Q660 224 620 202 Q606 160 620 118Z" fill="#ef7f92" stroke="{INK}" stroke-width="7"/>
<circle cx="658" cy="132" r="22" fill="#fff" stroke="{INK}" stroke-width="5"/><circle cx="656" cy="132" r="11" fill="{INK}"/>
<circle cx="770" cy="140" r="9" fill="#f7a9b6"/><circle cx="820" cy="176" r="11" fill="#f7a9b6"/><circle cx="752" cy="190" r="7" fill="#f7a9b6"/><circle cx="880" cy="150" r="7" fill="#f7a9b6"/>'''),
"whale": (1000, 270, f'''
<path d="M10 40 Q70 70 112 116 Q66 150 22 206 Q100 200 156 140 L150 112 Q90 54 10 40Z" fill="#3f86c9" stroke="{INK}" stroke-width="6"/>
<path d="M250 98 Q262 70 286 62 Q290 88 312 92Z" fill="#3f86c9" stroke="{INK}" stroke-width="5"/>
<path d="M120 126 Q300 78 560 66 Q820 54 960 104 Q1000 128 976 158 Q880 226 680 216 Q360 196 120 126Z" fill="#5aa4e6" stroke="{INK}" stroke-width="6"/>
<path d="M976 152 Q880 222 680 212 Q540 204 440 184 Q640 172 760 150 Q880 134 976 152Z" fill="#d9eefc"/>
{"".join(f'<path d="M{955-i*12} {158+i*7} Q{760-i*20} {166+i*8} {560-i*18} {190+i*3}" fill="none" stroke="#7fb4dd" stroke-width="4"/>' for i in range(5))}
<path d="M966 138 Q860 128 790 146" fill="none" stroke="{INK}" stroke-width="5"/><circle cx="788" cy="132" r="7" fill="{INK}"/>
<path d="M690 190 Q650 246 570 262 Q590 214 620 184Z" fill="#3f86c9" stroke="{INK}" stroke-width="5"/>
{"".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#86c1f2"/>' for x,y,r in ((420,110,8),(500,96,6),(360,128,6),(600,92,7),(320,112,5),(560,120,5)))}'''),
"jelly": (1000, 300, f'''
{"".join(f'<path d="M850 {44+i*10.6:.0f} C{700} {20+i*13:.0f} {560} {70+(i*37)%180} {400} {40+(i*53)%220} S{160} {30+(i*71)%240} {10+(i*29)%90} {30+(i*47)%240}" fill="none" stroke="{["#ff9d4d","#ffc27a","#f2703d","#ffd9a0"][i%4]}" stroke-width="{4 if i%3 else 7}" stroke-linecap="round" opacity="0.95"/>' for i in range(21))}
{"".join(f'<path d="M860 {90+i*24} C780 {60+i*34} 720 {120+i*14} 620 {80+i*30}" fill="none" stroke="#d9482f" stroke-width="22" stroke-linecap="round" opacity="0.9"/>' for i in range(6))}
<path d="M850 22 Q990 34 994 150 Q990 266 850 278 Q826 262 846 236 Q822 214 846 192 Q822 170 846 150 Q822 128 846 108 Q822 86 846 64 Q826 40 850 22Z" fill="#f2703d" stroke="{INK}" stroke-width="6"/>
<path d="M880 52 Q962 74 966 150 Q962 226 880 248 Q920 200 920 150 Q920 100 880 52Z" fill="#ffb066" opacity="0.8"/>'''),
}
SRC = {}
for k_, (w_, h_, body) in SVG.items():
    s_ = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w_} {h_}" width="{w_}" height="{h_}">{body}</svg>'
    SRC[k_] = Image.open(io.BytesIO(cairosvg.svg2png(bytestring=s_.encode()))).convert("RGBA").rotate(90, expand=True)
AMP = {"shark": 14, "orca": 12, "squid": 10, "whale": 9, "jelly": 20, "bus": 0}
_cache = {}


def sprite(key, L, t=None):
    """nose-up sprite L px long; t -> swimming wave (rows shift sideways, more toward the tail)"""
    L = max(4, int(L))
    if (key, L) not in _cache:
        if len(_cache) > 60: _cache.clear()
        im = SRC[key]; s = L / im.height
        _cache[(key, L)] = im.resize((max(2, int(im.width * s)), L), Image.LANCZOS)
    im = _cache[(key, L)]
    if t is None or not AMP[key]:
        return im
    pad = 34; a = np.zeros((im.height, im.width + 2 * pad, 4), np.uint8); a[:, pad:-pad] = np.asarray(im)
    y = np.arange(im.height) / im.height
    sh = np.rint(AMP[key] * (0.15 + 0.85 * y) * np.sin(7 * y - t * 7) * min(1, L / 500)).astype(int)
    idx = (np.arange(a.shape[1])[None, :] - sh[:, None]) % a.shape[1]
    return Image.fromarray(np.take_along_axis(a, idx[:, :, None], axis=1))


def put(img, im, cx, bottom):
    """paste with clipping, bottom-centre anchored"""
    x, y = int(cx - im.width / 2), int(bottom - im.height)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); lay.paste(im, (x, y)); img.alpha_composite(lay)


def make_bg():
    img = grad([(0, hexc("#19b3d6")), (0.35, hexc("#0a6fb0")), (0.75, hexc("#063a78")), (1, hexc("#031b45"))]).convert("RGBA")
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for x, w in ((90, 90), (330, 150), (620, 80), (820, 170)):
        d.polygon([(x, -20), (x + w, -20), (x + w * 2.2 - 260, 1500), (x - 420, 1500)], fill=(190, 245, 255, 30))
    img.alpha_composite(lay.filter(ImageFilter.GaussianBlur(26)))
    d = ImageDraw.Draw(img)                      # sea floor + weeds
    d.polygon([(0, 1640)] + [(x, 1640 + 26 * math.sin(x / 130)) for x in range(0, W + 20, 20)] + [(W, 1640), (W, H), (0, H)], fill=(12, 42, 84, 255))
    r = random.Random(4)
    for _ in range(26):
        x = r.uniform(0, W); h = r.uniform(60, 170)
        d.line([(x + 12 * math.sin(k / 2 + x), 1670 - h * k / 8) for k in range(9)], fill=(20, 110, 112, 255), width=12, joint="curve")
    return img


BG = make_bg()
_r = random.Random(8)
BUB = [(_r.uniform(0, W), _r.uniform(0, H), _r.uniform(4, 15), _r.uniform(.6, 1.5)) for _ in range(46)]


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


def cam(t):
    k = K[0]
    for i in range(1, 5):
        k += (K[i] - k) * prog(t, TS[i] - 0.1, TS[i] + 0.8)
    return k


def bubbles(img, t):
    d = ImageDraw.Draw(img)
    for x, y, r, v in BUB:
        yy = (y - t * 210 * v) % H; xx = x + 12 * math.sin(t * 2 + x)
        d.ellipse([xx - r, yy - r, xx + r, yy + r], outline=(215, 248, 255, 190), width=3)


def scene(img, t):
    k = cam(t); i = max(j for j in range(5) if TS[j] <= t); u = t - TS[i]
    key, name, ft, verd, col = A[i]
    d = ImageDraw.Draw(img)
    bl = BUS * k                             # stack of buses = ruler
    n = 1 if i < 3 else 3
    for j in range(n):
        ap = 1.0 if j == 0 or i == 4 else ease((u - 0.25 - j * 0.35) / 0.3)
        if ap > 0:
            put(img, sprite("bus", bl - 6), BX, BASE - j * bl - (1 - ap) * 700 * (-1 if j % 2 else 1))
    d.line([40, BASE + 4, W - 40, BASE + 4], fill=(255, 255, 255, 220), width=6)
    for j in range(1, n + 1):
        y = BASE - j * bl
        for x in range(60, W - 60, 36):
            d.line([x, y, x + 18, y], fill=(255, 255, 255, 120), width=4)
    p = ease(u / 0.95)
    L = ft * k
    if key == "jelly" and u >= 2.6:          # payoff: the blue whale comes back next to it
        put(img, sprite("whale", 98 * k, t), 500, BASE + (1 - ease((u - 2.6) / 0.5)) * 900)
    if i == 0:                               # hook: shark rushes in huge from the camera, then settles at true size
        q = ease(u / 1.1); z = 1 - q
        im = sprite(key, L * (1 + 1.5 * z), t).rotate(24 * z, expand=True, resample=Image.BICUBIC)
        put(img, im, AX - 120 * z, BASE + 130 * z)
    else:
        put(img, sprite(key, L, t), AX + (90 if key == "jelly" else 0), BASE + (1 - p) * 1250)
    bubbles(img, t)
    paste(img, text_img(["SCHOOL BUS: ~40 FT" if n == 1 or (i == 3 and u < 1.0) else "3 BUSES: ~120 FT"], 40, [YELLOW], 9), 262, BASE + 42)
    # words
    if i == 0 and t < 2.0:
        paste(img, text_img(["SHARK VS", "SCHOOL BUS"], 140, [WHITE, YELLOW], 16), 540, 330)
        return
    im = text_img([name], 84, [WHITE], 14); paste(img, im, 540, 285, min(1, 1010 / im.width))
    t1 = max(TS[i] + 1.0, 2.0 if i == 0 else 0)
    if t >= t1:
        paste(img, text_img([f"~{ft} FT"], 150, [YELLOW], 17), 540, 405, 1.35 - 0.35 * ease((t - t1) / .2))
    if key == "jelly" and u >= 2.9:
        im = text_img(["LONGER THAN A BLUE WHALE!"], 74, [RED], 13); paste(img, im, 540, 535, min(1, 1020 / im.width) * (1.25 - .25 * ease((u - 2.9) / .2)))
    elif t >= t1 + 0.7:
        im = text_img([verd], 74, [col], 13); paste(img, im, 540, 535, 1.35 - 0.35 * ease((t - t1 - .7) / .2))
    if key == "jelly" and u >= 1.7:
        paste(img, text_img(["INCLUDING TENTACLES, 1865 REPORT"], 34, [WHITE], 8), 540, 605)
    if key == "squid" and u >= 1.7:
        paste(img, text_img(["WITH TENTACLES"], 40, [WHITE], 9), 300, 612)


def end_card(img, t):
    u = t - END0; k = 4.6; base = 1030
    bubbles(img, t)
    xs = [95, 235, 380, 535, 730, 955]
    d = ImageDraw.Draw(img); d.line([30, base + 4, W - 30, base + 4], fill=(255, 255, 255, 220), width=6)
    items = [("bus", "BUS", 40)] + [(a[0], n, a[2]) for a, n in zip(A, ("SHARK", "ORCA", "SQUID", "WHALE", "JELLYFISH"))]
    for x, (key, n, ft) in zip(xs, items):
        put(img, sprite(key, ft * k, t), x, base)
        paste(img, text_img([n, f"~{ft} FT"], 34, [WHITE, YELLOW], 8), x, base + 60)
    q = 0.8 + 0.2 * ease(u / 0.25)
    paste(img, text_img(["WHICH ONE WOULD YOU", "SWIM NEXT TO?"], 84, [WHITE, YELLOW], 14), 540, 335, min(q, 1))
    if u >= 0.7:
        paste(img, text_img(["COMMENT YOUR PICK"], 60, [GREEN], 12), 540, 480, 0.8 + 0.2 * ease((u - .7) / .25))


def frame_at(t):
    if t >= LOOP0: t = 0.0
    img = BG.copy()
    scene(img, t) if t < END0 else end_card(img, t)
    for tc in TS[1:] + [END0]:
        if tc <= t < tc + 0.1:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.4 * (1 - (t - tc) / 0.1)).convert("RGBA")
    if t >= 2.0:
        bar = Image.new("RGBA", (W, H), (0, 0, 0, 0)); _bar(bar, "SIZE COMPARISON")
        a = min(1.0, (t - 2.0) / 0.4)
        bar.putalpha(bar.getchannel("A").point(lambda v: int(v * a))); img.alpha_composite(bar)
    return img.convert("RGB")


def make_thumb(path):
    return thumbnail(path, "SCHOOL BUS VS SEA GIANTS", ["WHICH IS", "3 BUSES LONG?"], [sprite("bus", 170), sprite("whale", 416), sprite("jelly", 510)],
                     tag="SIZE COMPARISON", bg=BG)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(12)
    def put_(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(0.6 * sr)) / sr
    def boom(g):
        f = 45 + 90 * np.exp(-t3 * 20)
        return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 7) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.2
    tw = np.arange(int(0.9 * sr)) / sr
    def swoosh(g):                                # watery: smoothed noise
        w = np.convolve(rnd.normal(0, 1, len(tw)), np.ones(24) / 24, "same") * 3
        return w * np.sin(np.pi * tw / 0.9) ** 2 * g
    def bub(f0):
        tb = np.arange(int(0.09 * sr)) / sr
        return np.sin(2 * np.pi * np.cumsum(f0 * (1 + 7 * tb)) / sr) * np.exp(-tb * 35) * 0.16
    tt = np.arange(int(0.4 * sr)) / sr
    def ding(f0, g): return sum(np.sin(2 * np.pi * f * tt) * q for f, q in ((f0, g), (f0 * 1.5, g / 2))) * np.exp(-tt * 8)
    put_(0.0, boom(1.0)); put_(0.0, swoosh(0.3))
    for i, s in enumerate(TS):
        if i: put_(s - 0.25, swoosh(0.3))
        t1 = max(s + 1.0, 2.0 if i == 0 else 0)
        put_(t1, boom(0.5 + 0.1 * i)); put_(t1 + 0.7, ding(1319 if A[i][2] > BUS else 660, 0.28))
    for x in np.arange(0.4, DUR - 2, 0.55):
        put_(x + rnd.uniform(0, .3), bub(rnd.uniform(380, 900)))
    L = 1.2; tr = np.arange(int(L * sr)) / sr
    put_(TS[4] + 1.0 - L, 0.1 * (tr / L) ** 2 * np.sin(2 * np.pi * np.cumsum(200 + 1400 * (tr / L) ** 2) / sr))
    put_(TS[4] + 2.9, boom(0.9)); put_(END0 - 0.3, swoosh(0.25))
    tch = np.arange(int(1.6 * sr)) / sr
    put_(DUR - 1.9, sum(np.sin(2 * np.pi * f * tch) * g for f, g in ((1047, .25), (1568, .15), (2093, .08))) * np.exp(-tch * 2.5))
    return a


if __name__ == "__main__":
    print([(a[0], round(a[2] / BUS, 2)) for a in A])
    make_thumb(f"{B}/thumbnail.jpg")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.25, 0.5, 1.0, 3.2, 4.0, 5.8, 9.4, 11.2, 11.6, 13.4, 15.3, 17.2, 18.6, 19.8, 21.5]
        sh = Image.new("RGB", (360 * 8, 640 * 2))
        for k, x in enumerate(ts):
            sh.paste(frame_at(x).resize((360, 640), Image.LANCZOS), ((k % 8) * 360, (k // 8) * 640))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 1.0)
    import soundfile as sf
    A1 = TS[4] + 1.0                           # the jellyfish number is the drop
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{A1:.2f}", f"{A1 - 1.2:.2f}",
                    f"{A1:.2f}", "124", "53"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    mus = duck(mus, sr, A1)
    fx = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
