"""ScaleScope size comparison: which worlds are narrower than the USA (coast to coast)?
Numbers (checked 26 Dec 2026):
  USA (contiguous) coast to coast: ~2,800 miles (greatest great-circle distance 2,802 mi / 4,509 km, Wikipedia
  "Contiguous United States"; WorldAtlas "roughly 2,800 miles")
  NASA diameters: Pluto 1,477 mi (2,377 km), Moon 2,159 mi (3,475 km), Mercury 3,032 mi (4,879 km),
  Mars 4,212 mi (6,779 km), Earth 7,918 mi (12,742 km)
  Mercury / USA = 1.08 -> "only ~8% wider". Earth / USA = 2.8.
Format: viral escalating lineup "Who Is the Biggest of Them All?" (EVERLOOP, 1.8M views, 23 s): each next object
outgrows the last, camera zooms out. Our own idea, numbers, drawing and music. Hook rule 2m: frame 0 = Pluto
already falling onto the road + 3 big words, no quiz box, header fades in after 2 s, no ticker.
Usage: python3 ss_pluto.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from ss_news import _bar, thumbnail
from ss_hook import duck

B = sys.argv[1]
WHITE, YELLOW, GREEN, RED, SKY = (255, 255, 255), (255, 214, 70), (90, 235, 130), (255, 85, 85), (150, 210, 255)
USA = 2800
WORLDS = [  # name, miles, colours, start t
    ("PLUTO", 1477, ((222, 196, 160), (245, 230, 205), (150, 120, 95))),
    ("MOON", 2159, ((175, 178, 186), (215, 218, 224), (120, 122, 132))),
    ("MERCURY", 3032, ((140, 132, 128), (178, 170, 164), (92, 86, 84))),
    ("MARS", 4212, ((210, 95, 55), (235, 140, 90), (140, 55, 35))),
    ("EARTH", 7918, ((50, 120, 220), (80, 185, 110), (25, 70, 150))),
]
TS = [0.0, 4.2, 8.0, 11.8, 15.4]          # each world drops in here
K = [0.30, 0.29, 0.21, 0.15, 0.08]      # camera scale (px per mile) for each world
END0 = 19.6                                # final card
DUR = 24.0
LOOP0 = DUR - 0.4
ROAD_Y = 1290
CX = 540


def prog(t, a, b):
    p = max(0.0, min(1.0, (t - a) / (b - a)))
    return p * p * (3 - 2 * p)


def bg():
    img = grad([(0, hexc("#070a22")), (0.6, hexc("#141a4a")), (1, hexc("#05061a"))]).convert("RGBA")
    d = ImageDraw.Draw(img)
    rnd = random.Random(26)
    for _ in range(260):
        x, y, r = rnd.uniform(0, W), rnd.uniform(0, H), rnd.choice([1, 1, 1.5, 2, 2.5])
        a = rnd.randint(90, 230)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, a))
    glow(img, CX, 950, 520, (70, 90, 220), 220, 110)
    return img


BG = bg()


def world_img(i, D):
    """Flat-vector globe for WORLDS[i], D px wide (own drawing, no photos)."""
    name, mi, (base, light, dark) = WORLDS[i]
    S = 600
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    d.ellipse([0, 0, S - 1, S - 1], fill=base + (255,))
    rnd = random.Random(i * 7 + 3)
    m = Image.new("L", (S, S), 0)
    ImageDraw.Draw(m).ellipse([0, 0, S - 1, S - 1], fill=255)
    lay = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    if name == "PLUTO":   # pale heart-shaped plain + dark belt
        ld.ellipse([290, 250, 430, 400], fill=light + (255,)); ld.ellipse([380, 250, 520, 400], fill=light + (255,))
        ld.polygon([(296, 350), (514, 350), (405, 500)], fill=light + (255,))
        ld.ellipse([-60, 330, 300, 560], fill=dark + (255,))
    elif name in ("MOON", "MERCURY"):
        if name == "MOON":
            for (x, y, r) in ((180, 170, 90), (330, 250, 70), (250, 360, 60)):
                ld.ellipse([x - r, y - r, x + r, y + r], fill=dark + (170,))
        for _ in range(26 if name == "MERCURY" else 16):
            x, y, r = rnd.uniform(40, 560), rnd.uniform(40, 560), rnd.uniform(10, 42)
            ld.ellipse([x - r, y - r, x + r, y + r], fill=dark + (200,), outline=light + (200,), width=4)
    elif name == "MARS":
        for _ in range(9):
            x, y, r = rnd.uniform(60, 540), rnd.uniform(140, 460), rnd.uniform(30, 90)
            ld.ellipse([x - r * 1.6, y - r * 0.6, x + r * 1.6, y + r * 0.6], fill=dark + (190,))
        ld.ellipse([200, -30, 400, 60], fill=(250, 245, 240, 255))
    else:  # EARTH: made-up land blobs (no real map), clouds
        for _ in range(7):
            x, y = rnd.uniform(60, 540), rnd.uniform(80, 520)
            for _ in range(5):
                r = rnd.uniform(35, 85)
                ld.ellipse([x - r, y - r, x + r, y + r], fill=light + (255,))
                x += rnd.uniform(-60, 60); y += rnd.uniform(-50, 50)
        for _ in range(10):
            x, y, r = rnd.uniform(0, 600), rnd.uniform(0, 600), rnd.uniform(25, 60)
            ld.ellipse([x - r * 2, y - r * 0.5, x + r * 2, y + r * 0.5], fill=(255, 255, 255, 170))
    sh = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    ImageDraw.Draw(sh).ellipse([150, 120, 900, 870], fill=(0, 0, 20, 110))     # night side
    lay.alpha_composite(sh)
    im.alpha_composite(lay)
    im.putalpha(Image.composite(im.getchannel("A"), Image.new("L", (S, S), 0), m))
    return im.resize((max(2, int(D)), max(2, int(D))), Image.LANCZOS)


_W = {}


def world(i, D):
    key = (i, int(D))
    if key not in _W:
        if len(_W) > 40:
            _W.clear()
        _W[key] = world_img(i, D)
    return _W[key]


def cam(t):
    k = K[0]
    for i in range(1, len(TS)):
        k = k + (K[i] - k) * prog(t, TS[i] - 0.2, TS[i] + 0.9)
    return k


def road(img, t, k):
    L = USA * k
    x0, x1 = CX - L / 2, CX + L / 2
    d = ImageDraw.Draw(img)
    th = max(26, 70 * min(1, k / 0.3))
    d.rounded_rectangle([x0, ROAD_Y, x1, ROAD_Y + th], 10, fill=(52, 56, 70, 255), outline=(20, 22, 30, 255), width=4)
    seg = max(14, 46 * k / 0.3)
    x = x0 + 12
    while x + seg < x1 - 8:
        d.rectangle([x, ROAD_Y + th / 2 - 3, x + seg * 0.55, ROAD_Y + th / 2 + 3], fill=(255, 214, 70, 255))
        x += seg
    for xe in (x0, x1):   # coast markers
        d.rectangle([xe - 5, ROAD_Y - 40, xe + 5, ROAD_Y + th + 10], fill=SKY + (255,))
    # little car driving coast to coast
    cp = (t * 0.22) % 1
    cx = x0 + 20 + cp * (L - 40)
    cw = max(22, 64 * k / 0.3); ch = cw * 0.42
    cy = ROAD_Y - ch + 2
    d.rounded_rectangle([cx - cw / 2, cy + ch * 0.35, cx + cw / 2, cy + ch], 6, fill=(255, 80, 80, 255))
    d.rounded_rectangle([cx - cw * 0.28, cy, cx + cw * 0.22, cy + ch * 0.5], 6, fill=(255, 120, 120, 255))
    for wx in (cx - cw * 0.3, cx + cw * 0.3):
        r = ch * 0.22
        d.ellipse([wx - r, cy + ch - r, wx + r, cy + ch + r], fill=(20, 20, 26, 255))
    lab = text_img(["USA COAST TO COAST: ~2,800 MI"], 42, [SKY], 9)
    paste(img, lab, CX, ROAD_Y + 125)


def dim_line(img, cx, D, y, col, txt):
    d = ImageDraw.Draw(img)
    d.line([cx - D / 2, y, cx + D / 2, y], fill=col + (255,), width=6)
    for xe in (cx - D / 2, cx + D / 2):
        d.line([xe, y - 18, xe, y + 18], fill=col + (255,), width=6)
    lab = text_img([txt], 44, [col], 9)
    paste(img, lab, cx, y - 44)


def verdict(img, t0, t, smaller, y):
    if t < t0:
        return
    sc = 1.5 - 0.5 * ease(min(1, (t - t0) / 0.18))
    txt, col = ("SMALLER THAN THE USA!", GREEN) if smaller else ("WIDER THAN THE USA!", RED)
    lab = text_img([txt], 64, [col], 12)
    paste(img, lab, CX, y, sc)


def scoreboard(img, t, upto):
    n = sum(1 for s in TS if s + 1.6 <= t and TS.index(s) < upto)
    if n == 0:
        return
    xs = [CX + (j - (n - 1) / 2) * 160 for j in range(n)]
    for j in range(n):
        name, mi, _ = WORLDS[j]
        paste(img, world(j, 84), xs[j], 470)
        ok = mi < USA
        paste(img, text_img(["\u2713" if ok else "X"], 46, [GREEN if ok else RED], 8), xs[j] + 38, 440)
        paste(img, text_img([name], 26, [WHITE], 6), xs[j], 535)


def top_text(img, t):
    if t < TS[1]:
        lines, cols = ["PLUTO VS", "THE USA"], [WHITE, YELLOW]
    elif t < TS[2]:
        lines, cols = ["THE MOON", "VS THE USA"], [WHITE, YELLOW]
    elif t < TS[3]:
        lines, cols = ["MERCURY", "VS THE USA"], [WHITE, YELLOW]
    elif t < TS[4]:
        lines, cols = ["MARS", "VS THE USA"], [WHITE, YELLOW]
    else:
        lines, cols = ["EARTH", "VS THE USA"], [WHITE, YELLOW]
    paste(img, text_img(lines, 104, cols, 14), CX, 320)


def scene(img, t):
    k = cam(t)
    i = max(j for j in range(len(TS)) if TS[j] <= t)
    name, mi, _ = WORLDS[i]
    D = mi * k
    p = ease((t - TS[i]) / 0.9)
    yc_land = ROAD_Y - D / 2 - 6
    y_start = 470 if i == 0 else -D
    yc = y_start + (yc_land - y_start) * p
    if p >= 1:  # tiny bounce
        yc -= 14 * math.exp(-(t - TS[i] - 0.9) * 8) * abs(math.sin((t - TS[i] - 0.9) * 18))
    glow(img, CX, yc, D * 0.56, WORLDS[i][2][0], 50, 90)
    road(img, t, k)
    paste(img, world(i, D), CX, yc)
    if t >= TS[i] + 1.0:
        a = TS[i] + 1.0
        dim_line(img, CX, D, max(600, yc - D / 2 - 30), YELLOW, f"{name}: {mi:,} MI")
        verdict(img, a + 0.6, t, mi < USA, ROAD_Y + 200)
    if name == "MERCURY" and t >= TS[i] + 2.3:
        paste(img, text_img(["ONLY ~8% WIDER!"], 56, [YELLOW], 11), CX, ROAD_Y + 275,
              1.4 - 0.4 * ease((t - TS[i] - 2.3) / 0.2))
    if name == "EARTH" and t >= TS[i] + 2.3:
        paste(img, text_img(["~2.8 USAs WIDE"], 56, [YELLOW], 11), CX, ROAD_Y + 275,
              1.4 - 0.4 * ease((t - TS[i] - 2.3) / 0.2))
    top_text(img, t)


def end_card(img, t):
    p = ease((t - END0) / 0.5)
    paste(img, text_img(["THE MOON IS", "NARROWER THAN", "THE USA"], 96, [WHITE, WHITE, YELLOW], 14), CX, 420, 0.7 + 0.3 * p)
    for j in range(len(WORLDS)):
        name, mi, _ = WORLDS[j]
        x = 150 + j * 195
        paste(img, world(j, 150), x, 830)
        ok = mi < USA
        paste(img, text_img([name, f"{mi:,} MI"], 30, [WHITE, GREEN if ok else RED], 7), x, 960)
    if t >= END0 + 1.4:
        q = ease((t - END0 - 1.4) / 0.3)
        paste(img, text_img(["WHICH IS WIDER:", "THE MOON OR AUSTRALIA?"], 64, [WHITE, YELLOW], 12), CX, 1150, 0.8 + 0.2 * q)
        paste(img, text_img(["COMMENT YOUR GUESS"], 48, [GREEN], 10), CX, 1300, 0.8 + 0.2 * q)
    if t >= END0 + 2.4:
        paste(img, text_img(["FOLLOW FOR MORE", "SIZE COMPARISONS"], 50, [WHITE, SKY], 10), CX, 1440)


def frame_at(t):
    img = BG.copy()
    if t >= LOOP0:
        t = 0.0
    if t < END0:
        scene(img, t)
    else:
        end_card(img, t)
    for tc in TS[1:] + [END0]:
        if tc <= t < tc + 0.1:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE),
                              0.5 * (1 - (t - tc) / 0.1)).convert("RGBA")
    if t >= 2.0:   # brand bar fades in after the first 2 s (rule 2m)
        bar = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        _bar(bar, "SIZE COMPARISON")
        a = min(1.0, (t - 2.0) / 0.4)
        bar.putalpha(bar.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(bar)
    return img.convert("RGB")


def make_thumb(path):
    a = Image.new("RGBA", (300, 300), (0, 0, 0, 0)); paste(a, world(0, 260), 150, 150)
    b = Image.new("RGBA", (300, 300), (0, 0, 0, 0)); paste(b, world(1, 260), 150, 150)
    return thumbnail(path, "COAST TO COAST", ["SMALLER THAN", "THE USA?"], [a, b], tag="SIZE COMPARISON", bg=BG)


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(26)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(0.6 * sr)) / sr
    def boom(g=0.9):
        f = 45 + 90 * np.exp(-t3 * 20)
        return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 7) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.2
    tw = np.arange(int(0.5 * sr)) / sr
    def whoosh(g=0.2):
        return rnd.normal(0, 1, len(tw)) * np.sin(np.pi * tw / 0.5) ** 2 * g
    tt = np.arange(int(0.25 * sr)) / sr
    def ding(f0, g):
        return sum(np.sin(2 * np.pi * f * tt) * a_ for f, a_ in ((f0, g), (f0 * 1.5, g * 0.5))) * np.exp(-tt * 9)
    put(0.0, boom(1.0))                       # frame 1 sub-drop
    for k, s in enumerate(TS):
        if k:
            put(s - 0.45, whoosh(0.22))
        put(s + 0.9, boom(0.45 + 0.1 * k))      # landing
        ok = WORLDS[k][1] < USA
        put(s + 1.6, ding(1319 if ok else 392, 0.28 if ok else 0.35))
    rl = 1.2; tr = np.arange(int(rl * sr)) / sr   # riser into the Mercury twist
    put(TS[2] - rl + 0.9, 0.1 * (tr / rl) ** 2 * (np.sin(2 * np.pi * np.cumsum(200 + 1400 * (tr / rl) ** 2) / sr)
                                                  + 0.6 * rnd.normal(0, 1, len(tr))))
    put(END0 - 0.3, whoosh(0.25))
    tch = np.arange(int(1.6 * sr)) / sr
    chime = sum(np.sin(2 * np.pi * f * tch) * g for f, g in ((1047, 0.25), (1568, 0.15), (2093, 0.08)))
    put(LOOP0 - 1.6, chime * np.exp(-tch * 2.5))
    return a, sr


if __name__ == "__main__":
    print({w[0]: round(w[1] / USA, 3) for w in WORLDS}, "DUR", DUR)
    make_thumb(f"{B}/thumbnail.jpg")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.5, 1.0, 2.2, 3.5, 4.6, 6.5, 8.6, 10.6, 12.4, 14.5, 16.0, 18.5, 20.2, 22.5, DUR - 0.2]
        sh = Image.new("RGB", (270 * 8, 480 * 2))
        for k, x in enumerate(ts):
            sh.paste(frame_at(x).resize((270, 480)), ((k % 8) * 270, (k // 8) * 480))
        sh.save(f"{B}/sheet.png")
        sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 2.6)
    import soundfile as sf
    A1 = TS[2] + 0.9   # the Mercury twist is the drop
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{A1:.2f}",
                    f"{A1 - 1.2:.2f}", f"{A1:.2f}", "124", "45"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    mus = duck(mus, sr, A1)
    fx, _ = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
