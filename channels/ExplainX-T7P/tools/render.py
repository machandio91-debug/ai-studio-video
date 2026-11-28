import json, math, random, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

B = sys.argv[1]
W, H, FPS, DUR = 1080, 1920, 30, 35.0
N = int(DUR * FPS)
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
random.seed(7)
T = json.load(open(f"{B}/timings_am_michael.json"))
STARTS = [0.0] + [t[0] for t in T[1:]]  # scene i starts with line i
YEL = (255, 214, 10)
_font_cache = {}


def font(sz):
    if sz not in _font_cache:
        _font_cache[sz] = ImageFont.truetype(FONT, sz)
    return _font_cache[sz]


def grad(stops, h=H, w=W):
    ys = np.linspace(0, 1, h)
    out = np.zeros((h, 3))
    for c in range(3):
        out[:, c] = np.interp(ys, [s[0] for s in stops], [s[1][c] for s in stops])
    return Image.fromarray(np.repeat(out[:, None, :], w, axis=1).astype(np.uint8))


def hexc(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def glow(img, cx, cy, r, color, blur, alpha=255):
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(lay).ellipse([cx - r, cy - r, cx + r, cy + r], fill=color + (alpha,))
    lay = lay.filter(ImageFilter.GaussianBlur(blur))
    img.alpha_composite(lay)


def ease(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def back(x):
    x = max(0.0, min(1.0, x))
    c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


_txt_cache = {}


def text_img(lines, size, colors=None, stroke=12):
    key = (tuple(lines), size, tuple(colors or []), stroke)
    if key in _txt_cache:
        return _txt_cache[key]
    f = font(size)
    colors = colors or [(255, 255, 255)] * len(lines)
    dims = [f.getbbox(l, stroke_width=stroke) for l in lines]
    lw = max(d[2] - d[0] for d in dims) + 20
    lh = int(size * 1.15)
    im = Image.new("RGBA", (lw, lh * len(lines) + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, (l, c) in enumerate(zip(lines, colors)):
        w = dims[i][2] - dims[i][0]
        d.text(((lw - w) / 2 - dims[i][0], 10 + i * lh), l, font=f, fill=c,
               stroke_width=stroke, stroke_fill=(0, 0, 0))
    _txt_cache[key] = im
    return im


def paste(frame, im, cx, cy, scale=1.0, alpha=1.0):
    if scale <= 0.01 or alpha <= 0.01:
        return
    if abs(scale - 1) > 0.01:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
    if alpha < 1:
        a = im.getchannel("A").point(lambda v: int(v * alpha))
        im = im.copy(); im.putalpha(a)
    frame.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))


def title(frame, lines, t, colors=None, y=360, size=110):
    """pop-in title, t = seconds since it appeared"""
    if t < 0:
        return
    paste(frame, text_img(lines, size, colors), W / 2, y, 0.6 + 0.4 * back(t / 0.25), min(1, t / 0.12))


def zoom(img, s):
    if s <= 1.001:
        return img.copy()
    w, h = int(W / s), int(H / s)
    x, y = (W - w) // 2, (H - h) // 2
    return img.crop((x, y, x + w, y + h)).resize((W, H), Image.BILINEAR)


# ---------- static layers ----------
def build_sunset():
    img = grad([(0, hexc("#1d0b3a")), (0.32, hexc("#5b1a6b")), (0.5, hexc("#d7385e")),
                (0.6, hexc("#fb8b24")), (0.6, hexc("#3a0f3f")), (1, hexc("#0d0418"))]).convert("RGBA")
    glow(img, 540, 1150, 520, hexc("#ff7a3d"), 120, 170)
    glow(img, 540, 1150, 300, hexc("#ffb15c"), 50, 220)
    sun = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(sun).ellipse([540 - 230, 1150 - 230, 540 + 230, 1150 + 230], fill=hexc("#ff4d2e") + (255,))
    mask = Image.new("L", img.size, 0)
    ImageDraw.Draw(mask).rectangle([0, 0, W, 1152], fill=255)
    img.paste(sun, (0, 0), Image.composite(sun.getchannel("A"), Image.new("L", img.size, 0), mask))
    return img


SUNSET = build_sunset()


def sunset_frame(t, zs=1.0, ze=1.08, dur=4):
    img = SUNSET.copy()
    d = ImageDraw.Draw(img)
    for i in range(16):  # shimmering reflection
        y = 1170 + i * 42
        w = (220 - i * 10) * (0.75 + 0.25 * math.sin(t * 3 + i * 1.7))
        d.rounded_rectangle([540 - w, y, 540 + w, y + 14], 7, fill=(255, 110 - i * 3, 50, 200 - i * 10))
    return zoom(img, zs + (ze - zs) * ease(t / dur))


def build_noon():
    img = grad([(0, hexc("#1660d0")), (0.7, hexc("#7cc8ff")), (0.78, hexc("#b8e6ff")),
                (0.78, hexc("#1d7fc4")), (1, hexc("#0b3d6b"))]).convert("RGBA")
    glow(img, 540, 640, 420, (255, 255, 230), 110, 200)
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for cx, cy, s in [(220, 1050, 1.0), (850, 1180, 0.8), (600, 1350, 0.6)]:
        for dx, dy, r in [(-70, 10, 60), (0, -20, 80), (75, 10, 60), (0, 25, 70)]:
            d.ellipse([cx + dx * s - r * s, cy + dy * s - r * s, cx + dx * s + r * s, cy + dy * s + r * s], fill=(255, 255, 255, 230))
    img.alpha_composite(lay)
    return img


NOON = build_noon()


def noon_frame(t):
    img = NOON.copy()
    r = 165 + 8 * math.sin(t * 4)
    ImageDraw.Draw(img).ellipse([540 - r, 640 - r, 540 + r, 640 + r], fill=(255, 255, 248, 255))
    return zoom(img, 1.0 + 0.04 * ease(t / 3))


STARS = [(random.randint(0, W), random.randint(0, H), random.random()) for _ in range(160)]


def night_bg():
    img = grad([(0, hexc("#070a1c")), (1, hexc("#141b3d"))]).convert("RGBA")
    d = ImageDraw.Draw(img)
    for x, y, b in STARS:
        v = int(80 + 120 * b)
        d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(v, v, v + 20, 255))
    return img


NIGHT = night_bg()
RAINBOW = [hexc(c) for c in ["#ff3b3b", "#ff8c1a", "#ffe11a", "#3ddc4a", "#1fa2ff", "#3b4bff", "#a23bff"]]
PARTS = [(random.uniform(0, 2 * math.pi), random.uniform(150, 900), random.uniform(0, 1)) for _ in range(260)]
SKYBLUE = grad([(0, hexc("#1660d0")), (1, hexc("#7cc8ff"))]).convert("RGBA")


def prism_frame(t, dur):
    blue_mix = ease((t - dur * 0.68) / (dur * 0.25))
    img = Image.blend(NIGHT, SKYBLUE, blue_mix * 0.85)
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    px, py, s = 470, 820, 380
    tri = [(px, py - s * 0.58), (px - s / 2, py + s * 0.29), (px + s / 2, py + s * 0.29)]
    beam_p = ease(t / 0.8)
    lx = (px - s / 4) - 10
    d.line([(0, 900), (lx * beam_p, 900 - (900 - 830) * beam_p)], fill=(255, 255, 255, 255), width=26)
    fan = ease((t - 0.7) / 0.9)
    if fan > 0:
        ox, oy = px + s / 4 - 5, py - 10
        for i, c in enumerate(RAINBOW):
            a0 = math.radians(-14 + i * 6.5); a1 = a0 + math.radians(6.5)
            L = 900 * fan
            d.polygon([(ox, oy), (ox + L * math.cos(a0), oy + L * math.sin(a0)), (ox + L * math.cos(a1), oy + L * math.sin(a1))], fill=c + (235,))
    d.polygon(tri, fill=(200, 230, 255, 90), outline=(230, 245, 255, 255), width=8)
    img.alpha_composite(lay)
    sc = (t - dur * 0.38) / (dur * 0.5)
    if sc > 0:
        lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        cx, cy = 980, 960
        for a, dist, ph in PARTS:
            k = min(1, sc * 1.4) * (0.4 + 0.6 * ph)
            x = cx + math.cos(a) * dist * k * 1.6
            y = cy + math.sin(a) * dist * k * 1.6
            r = 9 + 5 * math.sin(t * 6 + ph * 9)
            d.ellipse([x - r, y - r, x + r, y + r], fill=(60, 140, 255, 230))
        img.alpha_composite(lay)
    return img


def path_frame(t, dur):
    img = NIGHT.copy()
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    ex, ey, R, A = 540, 2650, 1500, 210
    d.ellipse([ex - R - A, ey - R - A, ex + R + A, ey + R + A], fill=(110, 190, 255, 120))
    d.ellipse([ex - R, ey - R, ex + R, ey + R], fill=hexc("#1f7a4a") + (255,))
    d.ellipse([ex - R + 40, ey - R + 40, ex + R - 40, ey + R - 40], fill=hexc("#1b5e9e") + (255,))
    oy = ey - R
    d.ellipse([ex - 22, oy - 70, ex + 22, oy - 26], fill=(255, 255, 255, 255))
    d.rounded_rectangle([ex - 16, oy - 30, ex + 16, oy + 4], 8, fill=(255, 255, 255, 255))
    p1 = ease(t / 0.7)
    top = oy - A + 25
    d.line([(ex, 470), (ex, 470 + (oy - 75 - 470) * p1)], fill=(255, 240, 120, 255), width=16)
    if p1 >= 1:
        d.line([(ex - 1, top), (ex - 1, oy - 75)], fill=(255, 255, 255, 255), width=30)
    p2 = ease((t - dur * 0.2) / 1.2)
    if p2 > 0:
        x0 = W + 40
        d.line([(x0, oy - 48), (x0 - (x0 - ex - 30) * p2, oy - 48)], fill=(255, 120, 40, 255), width=22)
        if p2 >= 1:
            d.line([(ex + 30, oy - 48), (W, oy - 48)], fill=(255, 70, 30, 255), width=36)
    img.alpha_composite(lay)
    tl = text_img(["NOON"], 64, [(255, 240, 120)], 8)
    paste(img, tl, ex + 150, 620, 1, min(1, t / 0.3))
    if p2 > 0.3:
        paste(img, text_img(["SUNSET"], 64, [(255, 140, 60)], 8), 860, oy - 150, 1, min(1, (p2 - 0.3) * 3))
    return img


MOL = [(random.randint(0, W), random.randint(640, 1360), random.random()) for _ in range(140)]
BLUEFLY = [(random.uniform(0, 1), random.choice([-1, 1]) * random.uniform(0.4, 1.0), random.uniform(-0.6, 0.6)) for _ in range(120)]
DUSK = grad([(0, hexc("#1b1446")), (0.55, hexc("#7a2a6a")), (1, hexc("#e0613a"))]).convert("RGBA")


def beam_frame(t, dur):
    img = DUSK.copy()
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    for x, y, ph in MOL:
        xx = (x + t * 30 * (0.5 + ph)) % W
        d.ellipse([xx - 6, y - 6, xx + 6, y + 6], fill=(220, 220, 255, 90))
    p = ease(t / (dur * 0.6))
    ex = 900
    head = 40 + (ex - 110 - 40) * p
    seg = 24
    for i in range(seg):
        x0 = 40 + (ex - 110 - 40) * i / seg
        x1 = 40 + (ex - 110 - 40) * (i + 1) / seg
        if x0 > head:
            break
        k = i / seg
        col = (255, int(255 - 150 * k), int(255 - 225 * k))
        d.line([(x0, 1000), (min(x1, head), 1000)], fill=col + (255,), width=int(44 - 10 * k))
    for s, dirn, drift in BLUEFLY:
        x_spawn = 40 + (ex - 110 - 40) * s
        if x_spawn > head:
            continue
        age = (head - x_spawn) / 300
        y = 1000 + dirn * age * 520
        x = x_spawn + drift * age * 200
        a = max(0, 1 - age * 0.55)
        if a > 0:
            d.ellipse([x - 11, y - 11, x + 11, y + 11], fill=(60, 140, 255, int(255 * a)))
    glow_a = ease((p - 0.95) / 0.05) if p > 0.95 else 0
    d.ellipse([ex - 95, 1000 - 55, ex + 95, 1000 + 55], fill=(255, 255, 255, 255), outline=(0, 0, 0, 255), width=6)
    d.ellipse([ex - 42, 1000 - 42, ex + 42, 1000 + 42], fill=(120, 70, 30, 255))
    d.ellipse([ex - 18, 1000 - 18, ex + 18, 1000 + 18], fill=(0, 0, 0, 255))
    img.alpha_composite(lay)
    if glow_a > 0:
        glow(img, ex, 1000, 170, (255, 120, 40), 50, int(160 * glow_a))
    return img


def build_mars():
    img = grad([(0, hexc("#1a1210")), (0.45, hexc("#4a3530")), (0.6, hexc("#7d6255")),
                (0.6, hexc("#8a3b1f")), (1, hexc("#3a160b"))]).convert("RGBA")
    glow(img, 540, 1140, 330, hexc("#6fa8ff"), 110, 230)
    glow(img, 540, 1140, 150, hexc("#bcd8ff"), 45, 255)
    d = ImageDraw.Draw(img)
    d.ellipse([540 - 48, 1140 - 48, 540 + 48, 1140 + 48], fill=(245, 250, 255, 255))
    d.rectangle([0, 1152, W, H], fill=hexc("#8a3b1f") + (255,))
    for i in range(6):  # dunes
        y = 1152 + i * 130
        c = tuple(int(v * (1 - i * 0.1)) for v in hexc("#9a4424"))
        d.ellipse([-300 + (i % 2) * 400, y, 900 + (i % 2) * 500, y + 260], fill=c + (255,))
    for _ in range(26):
        x, y, r = random.randint(0, W), random.randint(1250, H), random.randint(12, 48)
        d.ellipse([x - r, y - r * 0.6, x + r, y + r * 0.6], fill=(50, 20, 10, 255))
    return img


MARS = build_mars()


def mars_frame(t, dur):
    return zoom(MARS, 1.12 - 0.12 * ease(t / dur))


# ---------- scene router ----------
def scene_img(i, t):
    dur = (STARTS[i + 1] if i + 1 < len(STARTS) else DUR) - STARTS[i]
    if i == 0:
        f = sunset_frame(t, 1.0, 1.08, dur)
        title(f, ["THE SUN", "ISN'T RED"], t - 0.1, [(255, 255, 255), (255, 70, 50)])
    elif i == 1:
        f = noon_frame(t)
        title(f, ["SAME WHITE SUN", "ALL DAY"], t - 0.1, [(255, 255, 255), YEL], y=330, size=96)
    elif i == 2:
        f = prism_frame(t, dur)
        if t < dur * 0.38:
            title(f, ["SUNLIGHT =", "ALL COLORS"], t - 0.1, [(255, 255, 255), YEL], size=100)
        elif t < dur * 0.7:
            title(f, ["AIR SCATTERS", "BLUE"], t - dur * 0.38, [(255, 255, 255), (90, 170, 255)], size=100)
        else:
            title(f, ["= BLUE SKY"], t - dur * 0.7, [(255, 255, 255)], size=120)
    elif i == 3:
        f = path_frame(t, dur)
        if t > dur * 0.45:
            title(f, ["~40x", "MORE AIR"], t - dur * 0.45, [YEL, (255, 255, 255)], y=260, size=120)
    elif i == 4:
        f = beam_frame(t, dur)
        if t < dur * 0.5:
            title(f, ["BLUE GETS", "SCATTERED OUT"], t - 0.1, [(90, 170, 255), (255, 255, 255)], size=100)
        else:
            title(f, ["ONLY RED + ORANGE", "REACH YOU"], t - dur * 0.5, [(255, 110, 60), (255, 255, 255)], size=90)
    elif i == 5:
        f = mars_frame(t, dur)
        if t < dur * 0.42:
            title(f, ["MEANWHILE", "ON MARS..."], t - 0.1, [(255, 255, 255), (255, 140, 90)], size=100)
        else:
            title(f, ["SUNSETS ARE", "BLUE!"], t - dur * 0.42, [(255, 255, 255), (110, 175, 255)], size=120)
    else:
        f = sunset_frame(t, 1.0, 1.08, 4)
    return f


# ---------- captions ----------
KEY = {"RED", "BLUE", "WHITE", "FORTY", "MARS?", "BLUE!", "SKY", "ORANGE", "OPPOSITE.", "RED...", "COLOR", "SIDEWAYS,", "BLUE."}
CHUNKS = []
for st, en, line in T:
    words = line.split()
    groups, g = [], []
    for w in words:
        g.append(w)
        if len(g) == 3 or len(' '.join(g)) > 13 or w.endswith((",", ".", "?", "!")):
            groups.append(g); g = []
    if g:
        groups.append(g)
    total = sum(len(" ".join(x)) for x in groups)
    c = st
    for gr in groups:
        dd = (en - st) * len(" ".join(gr)) / total
        CHUNKS.append((c, c + dd, gr)); c += dd


def caption(frame, t):
    for i, (a, b, gr) in enumerate(CHUNKS):
        nxt = CHUNKS[i + 1][0] if i + 1 < len(CHUNKS) else b + 0.3
        if a <= t < max(b, min(nxt, b + 0.35)):
            f = font(92)
            words = [w.upper() for w in gr]
            widths = [f.getbbox(w + " ", stroke_width=10)[2] for w in words]
            tw = sum(widths)
            im = Image.new("RGBA", (tw + 40, 150), (0, 0, 0, 0))
            d = ImageDraw.Draw(im)
            x = 20
            for w, wd in zip(words, widths):
                d.text((x, 20), w, font=f, fill=YEL if w in KEY else (255, 255, 255), stroke_width=10, stroke_fill=(0, 0, 0))
                x += wd
            fit = min(1.0, 1000 / im.width)
            paste(frame, im, W / 2, 1360, fit * (0.85 + 0.15 * back((t - a) / 0.15)))
            return


def frame_at(t):
    i = max(k for k in range(len(STARTS)) if STARTS[k] <= t)
    f = scene_img(i, t - STARTS[i])
    fade = 0.2
    if i > 0 and t - STARTS[i] < fade:
        prev = scene_img(i - 1, t - STARTS[i - 1])
        f = Image.blend(prev, f, (t - STARTS[i]) / fade)
    caption(f, t)
    return f.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        for s in [0.6, 4.5, 8.0, 12.5, 15.0, 18.5, 22.0, 25.0, 28.0, 30.8, 33.5]:
            frame_at(s).save(f"{B}/still_{s:05.1f}.png")
        sys.exit()
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                          "-pix_fmt", "yuv420p", f"{B}/video_silent.mp4"], stdin=subprocess.PIPE)
    for n in range(N):
        p.stdin.write(frame_at(n / FPS).tobytes())
        if n % 150 == 0:
            print("frame", n, flush=True)
    p.stdin.close(); p.wait()
    frame_at(0.6).save(f"{B}/cover.png")
    print("done")
