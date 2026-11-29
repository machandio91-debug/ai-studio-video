"""Short #1: The Ocean Isn't Actually Blue. Usage: python3 -I ocean.py <build_dir> [stills]"""
import json, math, random, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa

B = sys.argv[1]
DUR = 34.0
random.seed(11)
T = json.load(open(f"{B}/timings.json"))
STARTS = [0.0] + [t[0] for t in T[1:]]
CHUNKS = make_chunks(T)
KEY = {"BLUE.", "BLUE", "CLEAR.", "RED", "SKY.", "BLACK", "ORANGE", "YELLOW", "TINY", "ABSORBS", "DEEPER", "BLUE..."}
RAIN = [hexc(c) for c in ["#ff3b3b", "#ff8c1a", "#ffe11a", "#3ddc4a", "#1f8fff"]]


def build_sea():
    img = grad([(0, hexc("#3a8ee6")), (0.38, hexc("#bfe6ff")), (0.4, hexc("#1d6fd1")),
                (0.7, hexc("#0b4aa8")), (1, hexc("#062a63"))]).convert("RGBA")
    glow(img, 860, 260, 260, (255, 255, 230), 80, 200)
    ImageDraw.Draw(img).ellipse([860 - 90, 260 - 90, 860 + 90, 260 + 90], fill=(255, 255, 245, 255))
    return img


SEA = build_sea()


def sea_frame(t, zs=1.0, ze=1.08, dur=4.0):
    img = SEA.copy()
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for row in range(22):
        y0 = 790 + row * 52
        amp = 6 + row * 0.6
        pts = [(x, y0 + amp * math.sin(x / (60 + row * 4) + t * 2.2 + row)) for x in range(0, W + 20, 20)]
        d.line(pts, fill=(180, 225, 255, max(30, 120 - row * 4)), width=4 + row // 6)
    img.alpha_composite(lay)
    return zoom(img, zs + (ze - zs) * ease(t / dur))


KITCHEN = grad([(0, hexc("#fbefd9")), (0.66, hexc("#e8c99b")), (0.66, hexc("#9a6a3a")), (1, hexc("#5e3b1c"))]).convert("RGBA")


def glass_frame(t, dur):
    img = KITCHEN.copy()
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    top, bot, cx = 640, 1270, 540
    fill = ease((t - 0.2) / 1.2)
    lvl = bot - (bot - 780) * fill
    def xw(y):
        return 190 - 50 * (y - top) / (bot - top)
    if fill > 0:
        d.polygon([(cx - xw(lvl), lvl), (cx + xw(lvl), lvl), (cx + xw(bot), bot), (cx - xw(bot), bot)], fill=(225, 242, 255, 110))
        d.line([(cx - xw(lvl), lvl), (cx + xw(lvl), lvl)], fill=(255, 255, 255, 230), width=6)
    d.line([(cx - 190, top), (cx - xw(bot), bot), (cx + xw(bot), bot), (cx + 190, top)], fill=(120, 140, 160, 255), width=10, joint="curve")
    d.line([(cx - 130, 720), (cx - 110, 1180)], fill=(255, 255, 255, 170), width=14)
    d.ellipse([cx - xw(bot) - 10, bot - 14, cx + xw(bot) + 10, bot + 14], fill=(90, 60, 30, 90))
    img.alpha_composite(lay)
    return img


def reflect_frame(t, dur):
    img = sea_frame(t + 3, 1.08, 1.08, 1)
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    p = ease(t / 1.0)
    a, m, b = (300, 520), (540, 900), (780, 520)
    if p > 0:
        e = (a[0] + (m[0] - a[0]) * min(1, p * 2), a[1] + (m[1] - a[1]) * min(1, p * 2))
        d.line([a, e], fill=(255, 255, 255, 255), width=14)
    if p > 0.5:
        q = (p - 0.5) * 2
        e = (m[0] + (b[0] - m[0]) * q, m[1] + (b[1] - m[1]) * q)
        d.line([m, e], fill=(255, 255, 255, 255), width=14)
        if q >= 1:
            d.polygon([(b[0], b[1]), (b[0] - 50, b[1] + 15), (b[0] - 15, b[1] + 50)], fill=(255, 255, 255, 255))
    img.alpha_composite(lay)
    small = ease((t - dur * 0.55) / 0.6)
    if small > 0:  # shrink a "SKY" slice to show it's a tiny part
        r = 1 - 0.75 * small
        bar_w = 760
        ImageDraw.Draw(img).rounded_rectangle([160, 1040, 160 + bar_w, 1110], 20, fill=(10, 30, 70, 200))
        ImageDraw.Draw(img).rounded_rectangle([160, 1040, 160 + int(bar_w * r), 1110], 20, fill=(140, 200, 255, 255))
        paste(img, text_img(["SKY REFLECTION"], 46, [(255, 255, 255)], 6), 540, 990)
    return img


UNDER = grad([(0, hexc("#2aa9e0")), (0.3, hexc("#0e5fae")), (0.7, hexc("#06285e")), (1, hexc("#020a1c"))]).convert("RGBA")


def absorb_frame(t, dur):
    img = UNDER.copy()
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.rectangle([0, 0, W, 520], fill=hexc("#bfe6ff") + (255,))
    for x in range(0, W, 40):
        d.ellipse([x - 30, 500 + 8 * math.sin(x / 50 + t * 3), x + 30, 540], fill=hexc("#2aa9e0") + (255,))
    grow = ease(t / (dur * 0.7))
    x0 = 330
    for i, c in enumerate(RAIN):
        limit = 900 if i == 0 else 1800
        y_end = 520 + (1800 - 520) * grow
        y_e = min(y_end, limit)
        bx = x0 + i * 90
        d.rectangle([bx, 400, bx + 70, 520], fill=c + (255,))
        steps = 30
        for s in range(steps):
            ya = 520 + (y_e - 520) * s / steps
            yb = 520 + (y_e - 520) * (s + 1) / steps
            fade = 1 - (s / steps) if i == 0 else 1 - 0.35 * (s / steps)
            d.rectangle([bx, ya, bx + 70, yb], fill=c + (int(255 * fade),))
    img.alpha_composite(lay)
    if grow > 0.32:
        paste(img, text_img(["ABSORBED!"], 60, [(255, 90, 80)], 8), 365, 960, 0.6 + 0.4 * back((grow - 0.32) * 6))
    return img


DEPTH = grad([(0, hexc("#5cc8ff")), (0.25, hexc("#1673c9")), (0.55, hexc("#083b84")), (1, hexc("#010612"))]).convert("RGBA")
LIMITS = [700, 860, 1040, 1260, 1800]
LABELS = ["5 m", "15 m", "30 m", "60 m", "200 m+"]


def depth_frame(t, dur):
    img = DEPTH.copy()
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    top = 560
    d.line([(0, top), (W, top)], fill=(255, 255, 255, 200), width=6)
    grow = ease(t / (dur * 0.75))
    y_now = top + (1800 - top) * grow
    for i, (c, lim) in enumerate(zip(RAIN, LIMITS)):
        bx = 300 + i * 130
        ye = min(y_now, lim)
        d.rounded_rectangle([bx, top, bx + 90, max(top + 2, ye)], 20, fill=c + (255,))
    img.alpha_composite(lay)
    for i, (lim, lab) in enumerate(zip(LIMITS, LABELS)):
        if y_now >= lim - 5:
            ImageDraw.Draw(img).line([(70, lim), (280 + i * 130, lim)], fill=(255, 255, 255, 120), width=3)
            paste(img, text_img([lab], 44, [(255, 255, 255)], 6), 150, lim - 32)
    return img


FISHBG = grad([(0, hexc("#1d8ad6")), (0.35, hexc("#0b4c9a")), (0.7, hexc("#041c45")), (1, hexc("#01050f"))]).convert("RGBA")
BUBBLES = [(random.randint(80, 1000), random.uniform(0, 1), random.randint(6, 16)) for _ in range(40)]


def fish_frame(t, dur):
    img = FISHBG.copy()
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for x, ph, r in BUBBLES:
        y = H - ((ph * H + t * 160) % H)
        d.ellipse([x - r, y - r, x + r, y + r], outline=(200, 230, 255, 140), width=3)
    p = ease(t / (dur * 0.8))
    fx, fy = 540 + 60 * math.sin(t * 2), 720 + 620 * p
    dark = min(1, p * 1.15)
    col = tuple(int(a + (b - a) * dark) for a, b in zip((240, 40, 40), (32, 18, 22)))
    wig = 18 * math.sin(t * 8)
    d.polygon([(fx + 150, fy), (fx + 260, fy - 90 + wig), (fx + 260, fy + 90 + wig)], fill=col + (255,))
    d.ellipse([fx - 190, fy - 95, fx + 190, fy + 95], fill=col + (255,))
    d.polygon([(fx - 40, fy - 90), (fx + 60, fy - 160), (fx + 90, fy - 85)], fill=col + (255,))
    d.ellipse([fx - 130, fy - 35, fx - 80, fy + 15], fill=(255, 255, 255, 255))
    d.ellipse([fx - 115, fy - 22, fx - 90, fy + 3], fill=(0, 0, 0, 255))
    img.alpha_composite(lay)
    m = int(p * 60)
    paste(img, text_img([f"{m} m"], 56, [(255, 255, 255)], 6), 160, 600)
    return img


def scene_img(i, t):
    dur = (STARTS[i + 1] if i + 1 < len(STARTS) else DUR) - STARTS[i]
    if i == 0:
        f = sea_frame(t, 1.0, 1.08, dur)
        title(f, ["THE OCEAN", "ISN'T BLUE"], t - 0.1, [(255, 255, 255), (255, 70, 50)])
    elif i == 1:
        f = glass_frame(t, dur)
        if t < dur * 0.55:
            title(f, ["SEAWATER", "IN A GLASS..."], t - 0.1, [(255, 255, 255), (120, 200, 255)], size=104)
        else:
            title(f, ["TOTALLY", "CLEAR!"], t - dur * 0.55, [(255, 255, 255), YEL], size=120)
    elif i == 2:
        f = reflect_frame(t, dur)
        if t < dur * 0.55:
            title(f, ["JUST THE", "SKY?"], t - 0.1, [(255, 255, 255), YEL], y=300, size=110)
        else:
            title(f, ["ONLY A", "TINY PART"], t - dur * 0.55, [(255, 255, 255), (255, 80, 60)], y=300, size=110)
    elif i == 3:
        f = absorb_frame(t, dur)
        title(f, ["WATER EATS", "RED LIGHT"], t - 0.3, [(255, 255, 255), (255, 60, 50)], y=250, size=104)
    elif i == 4:
        f = depth_frame(t, dur)
        if t < dur * 0.7:
            title(f, ["DEEPER =", "COLORS VANISH"], t - 0.1, [(255, 255, 255), YEL], y=300, size=96)
        else:
            title(f, ["ONLY BLUE", "IS LEFT"], t - dur * 0.7, [(90, 180, 255), (255, 255, 255)], y=300, size=118)
    elif i == 5:
        f = fish_frame(t, dur)
        if t < dur * 0.45:
            title(f, ["RED FISH"], t - 0.1, [(255, 70, 60)], y=330, size=120)
        else:
            title(f, ["LOOKS", "BLACK!"], t - dur * 0.45, [(255, 255, 255), (255, 255, 255)], y=330, size=120)
    else:
        f = sea_frame(t, 1.0, 1.08, 4.0)
    return f


def frame_at(t):
    i = max(k for k in range(len(STARTS)) if STARTS[k] <= t)
    f = scene_img(i, t - STARTS[i])
    if i > 0 and t - STARTS[i] < 0.2:
        f = Image.blend(scene_img(i - 1, t - STARTS[i - 1]), f, (t - STARTS[i]) / 0.2)
    caption(f, t, CHUNKS, KEY)
    return f.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.6, 4.0, 6.0, 8.0, 11.5, 15.0, 18.0, 22.5, 25.0, 28.0, 31.0, 33.9]
        ims = [frame_at(s).resize((270, 480)) for s in ts]
        sheet = Image.new("RGB", (270 * 6, 480 * 2))
        for k, im in enumerate(ims):
            sheet.paste(im, ((k % 6) * 270, (k // 6) * 480))
        sheet.save(f"{B}/sheet.png")
        sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png")
    print("done")
