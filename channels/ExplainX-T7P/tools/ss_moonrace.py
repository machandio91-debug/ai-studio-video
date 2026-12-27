"""ScaleScope #47: how long would it take to reach the Moon? Six racers leave Earth together, light runs in REAL time.
Numbers (checked 27 Dec 2026): Earth-Moon average 238,855 mi / 384,400 km (NASA Moon facts).
  Light 299,792.458 km/s -> 1.28 s. New Horizons (NASA 2006): lunar distance ~9 h after launch.
  Apollo 11 (NASA 1969): just over 3 days (~76 h) to the Moon.
  Our own math, nonstop on a straight line: jet 570 mph -> 419 h = 17.5 days; car 60 mph -> 3,981 h = 166 days
  (~5.5 months); walking 3 mph -> 79,618 h = 9.1 years. (Sun at 3 mph: 92,955,807 mi -> ~3,535 years, end question.)
Positions are to scale in time (each racer moves at its average speed; the clock speeds up between arrivals).
Format: "how long would it take X to reach Y" time race (plan 2i) + short extreme face-off. Own drawing and music.
Usage: python3 ss_moonrace.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from fluent import icon
from ss_news import _bar, thumbnail
from ss_hook import duck

B = sys.argv[1]
WHITE, YELLOW, GREEN, SKY = (255, 255, 255), (255, 214, 70), (90, 235, 130), (150, 210, 255)
D_MI = 238855
HR, DAY, YR = 3600.0, 86400.0, 86400 * 365.25
# key, lane label, result title, badge, seconds to the Moon, colour, screen arrival time
R = [
    ("walk", "WALK", ["WALKING:", "9 YEARS"], "9 YRS", D_MI / 3 * HR, (255, 120, 160), 18.0),
    ("car", "CAR", ["CAR AT 60 MPH:", "166 DAYS"], "166 DAYS", D_MI / 60 * HR, (255, 90, 80), 14.4),
    ("jet", "JET", ["PASSENGER JET:", "17 DAYS"], "17 DAYS", D_MI / 570 * HR, (120, 200, 255), 11.2),
    ("apollo", "APOLLO", ["APOLLO 11:", "3 DAYS"], "3 DAYS", 76 * HR, (255, 190, 90), 8.2),
    ("probe", "PROBE", ["FASTEST PROBE:", "9 HOURS"], "9 HRS", 9 * HR, (190, 150, 255), 5.2),
    ("light", "LIGHT", ["LIGHT:", "1.3 SECONDS"], "1.3 SEC", 1.282, (255, 240, 130), 1.282),
]
XS = [100 + i * 176 for i in range(6)]
ORDER = sorted(range(6), key=lambda i: R[i][6])
ARR = [R[i][6] for i in ORDER]
HOLD = 0.75                 # clock pauses on each arrival
END0, DUR = 19.7, 24.0
LOOP0 = DUR - 0.25
MOON_C, MOON_R = (540, 215), 690
Y0 = 1395                    # start line on Earth


def sim(t):
    """screen seconds -> race seconds (light part = real time)"""
    if t <= ARR[0]:
        return t
    for a, b, i, j in zip(ARR, ARR[1:], ORDER, ORDER[1:]):
        if t <= a + HOLD:
            return R[i][4]
        if t <= b:
            return R[i][4] + (R[j][4] - R[i][4]) * (t - a - HOLD) / (b - a - HOLD)
    return R[ORDER[-1]][4]


def moon_y(x):
    return MOON_C[1] + math.sqrt(MOON_R ** 2 - (x - MOON_C[0]) ** 2)


def make_bg():
    img = grad([(0, hexc("#05030f")), (0.55, hexc("#150a35")), (1, hexc("#0b1c4d"))]).convert("RGBA")
    glow(img, 540, 1000, 420, (120, 60, 200), 200, 90)
    # Moon: huge cap on top (own drawing)
    glow(img, *MOON_C, MOON_R + 14, (190, 200, 255), 45, 150)
    S = MOON_R * 2
    m = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(m)
    d.ellipse([0, 0, S - 1, S - 1], fill=(176, 180, 196, 255))
    rnd = random.Random(47)
    lay = Image.new("RGBA", (S, S), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
    for x, y, r in ((380, 760, 190), (900, 640, 230), (700, 1060, 130)):
        ld.ellipse([x - r, y - r * .75, x + r, y + r * .75], fill=(140, 144, 164, 255))
    for _ in range(46):
        x, y, r = rnd.uniform(60, S - 60), rnd.uniform(500, S - 40), rnd.uniform(12, 58)
        ld.ellipse([x - r, y - r * .8, x + r, y + r * .8], fill=(126, 130, 150, 255))
        ld.arc([x - r, y - r * .8, x + r, y + r * .8], 20, 170, fill=(222, 226, 238, 255), width=5)
    lay.putalpha(Image.composite(lay.getchannel("A"), Image.new("L", (S, S), 0), m.getchannel("A")))
    m.alpha_composite(lay)
    img.alpha_composite(m, (0, 0), (MOON_R - 540, MOON_R - MOON_C[1], MOON_R + 540, S))
    # Earth limb at the bottom, made-up land blobs (no map)
    glow(img, 540, 2820, 1400, (70, 160, 255), 50, 170)
    e = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ed = ImageDraw.Draw(e)
    ed.ellipse([540 - 1390, 1430, 540 + 1390, 1430 + 2780], fill=(38, 104, 205, 255))
    mask = e.getchannel("A")
    land = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(land)
    for cx, cy in ((150, 1690), (520, 1760), (900, 1660), (720, 1870)):
        for _ in range(7):
            x, y, r = cx + rnd.uniform(-120, 120), cy + rnd.uniform(-45, 45), rnd.uniform(40, 85)
            gd.ellipse([x - r, y - r * .5, x + r, y + r * .5], fill=(62, 170, 100, 255))
    land.putalpha(Image.composite(land.getchannel("A"), Image.new("L", (W, H), 0), mask))
    e.alpha_composite(land); img.alpha_composite(e)
    return img


BG = make_bg()
_r = random.Random(5)
STARS = [(_r.uniform(0, W), _r.uniform(0, 1), _r.choice([2, 2, 3, 4]), _r.uniform(.5, 1.6)) for _ in range(90)]


def sprite(key):
    if key == "walk":
        return icon("Person walking", 132)
    im = Image.new("RGBA", (300, 300), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    K = (14, 14, 28, 255)
    if key == "car":            # top view, nose up
        for x in (72, 200):
            d.rounded_rectangle([x, 70, x + 28, 120], 8, fill=K); d.rounded_rectangle([x, 195, x + 28, 245], 8, fill=K)
        d.rounded_rectangle([82, 25, 218, 275], 46, fill=(240, 66, 60, 255), outline=K, width=7)
        d.polygon([(104, 108), (196, 108), (184, 142), (116, 142)], fill=(150, 215, 255, 255))
        d.rounded_rectangle([114, 146, 186, 208], 10, fill=(200, 40, 44, 255))
        d.polygon([(116, 214), (184, 214), (194, 238), (106, 238)], fill=(150, 215, 255, 255))
        d.ellipse([98, 36, 126, 58], fill=(255, 240, 170, 255)); d.ellipse([174, 36, 202, 58], fill=(255, 240, 170, 255))
    elif key == "jet":
        c = (240, 246, 255, 255)
        d.polygon([(130, 115), (10, 195), (10, 220), (130, 180), (170, 180), (290, 220), (290, 195), (170, 115)], fill=c, outline=K, width=6)
        d.polygon([(136, 232), (88, 270), (88, 286), (212, 286), (212, 270), (164, 232)], fill=(90, 170, 250, 255), outline=K, width=6)
        d.rounded_rectangle([124, 12, 176, 284], 26, fill=c, outline=K, width=6)
        d.pieslice([130, 24, 170, 70], 180, 360, fill=(90, 170, 250, 255))
        for x in (62, 218):
            d.rounded_rectangle([x, 140, x + 22, 182], 8, fill=(90, 170, 250, 255), outline=K, width=4)
    elif key == "apollo":       # cone + cylinder + bell
        d.polygon([(120, 232), (180, 232), (204, 286), (96, 286)], fill=(120, 126, 145, 255), outline=K, width=6)
        d.rectangle([84, 112, 216, 234], fill=(224, 228, 238, 255), outline=K, width=7)
        d.rectangle([84, 160, 216, 178], fill=(255, 176, 70, 255))
        d.polygon([(150, 12), (84, 114), (216, 114)], fill=(196, 202, 218, 255), outline=K, width=7)
        d.ellipse([134, 66, 166, 98], fill=(70, 120, 190, 255), outline=K, width=4)
    elif key == "probe":        # dish on a gold body
        d.polygon([(70, 160), (230, 160), (206, 262), (94, 262)], fill=(240, 184, 60, 255), outline=K, width=7)
        d.rectangle([216, 190, 290, 222], fill=(110, 116, 136, 255), outline=K, width=5)
        d.pieslice([38, 30, 262, 254], 180, 360, fill=(236, 240, 250, 255), outline=K, width=7)
        d.line([150, 64, 150, 12], fill=(236, 240, 250, 255), width=8); d.ellipse([138, 2, 162, 26], fill=(255, 90, 90, 255))
    return im.resize((132, 132), Image.LANCZOS)


SPR = {r[0]: sprite(r[0]) for r in R if r[0] != "light"}


def clock_txt(s):
    if s < 60: return f"{s:.1f} SECONDS"
    if s < 2 * DAY: return f"{s / HR:.0f} HOURS"
    if s < 1.0 * YR: return f"{s / DAY:.0f} DAYS"
    return f"{s / YR:.1f} YEARS"


def flame(d, x, y, t, col, big=1.0):
    f = 34 + 16 * math.sin(t * 47 + x)
    d.polygon([(x - 17 * big, y), (x + 17 * big, y), (x, y + f * 1.6 * big)], fill=(255, 140, 50, 255))
    d.polygon([(x - 8 * big, y), (x + 8 * big, y), (x, y + f * big)], fill=(255, 240, 170, 255))


def racers(img, t):
    s = sim(t)
    d = ImageDraw.Draw(img)
    for i, (key, lab, _, badge, T, col, ta) in enumerate(R):
        x = XS[i]; y1 = moon_y(x) + 6
        for k in range(24):           # dotted lane to the Moon
            yy = Y0 - (Y0 - y1) * k / 23
            d.ellipse([x - 3, yy - 3, x + 3, yy + 3], fill=col + (110,))
        p = min(1.0, s / T)
        done = t >= ta
        if key == "light":
            y = Y0 - (Y0 - y1) * p
            fade = 1.0 if not done else max(0.25, 1 - (t - ta) * 0.8)
            lay = Image.new("RGBA", (180, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
            ld.line([90, Y0 + 20, 90, y], fill=col + (int(230 * fade),), width=46)
            lay = lay.filter(ImageFilter.GaussianBlur(14))
            ImageDraw.Draw(lay).line([90, Y0 + 20, 90, y], fill=(255, 255, 235, int(255 * fade)), width=14)
            img.alpha_composite(lay, (x - 90, 0))
            glow(img, x, y, 46 if not done else 30, col, 16, int(255 * fade)); d = ImageDraw.Draw(img)
            d.ellipse([x - 20, y - 20, x + 20, y + 20], fill=(255, 255, 240, 255))
        else:
            y = Y0 - 66 - (Y0 - 66 - (y1 + 66)) * p
            nxt = next((j for j in ORDER if R[j][6] > t), None)
            sc = 1.18 if i == nxt and t > ARR[0] + HOLD else 1.0
            jog = 5 * math.sin(t * 16 + i) if not done else 0
            if not done:
                for k in range(3):        # speed lines, everything is moving from frame 0
                    yy = y + 70 + ((t * 260 + k * 30 + i * 13) % 80)
                    d.line([x - 34 + k * 34, yy, x - 34 + k * 34, yy + 26], fill=col + (200,), width=5)
                if key in ("apollo", "probe"):
                    flame(d, x, y + 60 * sc, t, col)
            paste(img, SPR[key], x, y + jog * .5, sc)
        if done:
            q = 1.5 - 0.5 * ease((t - ta) / 0.2)
            paste(img, text_img([badge], 40 if len(badge) < 7 else 37, [GREEN], 8), x, y1 + (155 if key != "light" else 60), q)
        paste(img, text_img([lab], 38, [col], 8), x, 1478)


def top(img, t):
    last = None
    for i in ORDER:
        if t >= R[i][6]: last = i
    if last is None:
        paste(img, text_img(["RACE TO", "THE MOON"], 150, [WHITE, YELLOW], 16), 540, 420)
        paste(img, text_img([clock_txt(sim(t))], 74, [SKY], 12), 540, 660)
        return
    ta = R[last][6]
    a, b = R[last][2]
    if t < ARR[-1] and t > ta + HOLD:     # next racer's name + big running clock
        j = ORDER[ORDER.index(last) + 1]
        im = text_img([R[j][2][0]], 78, [R[j][5]], 13); paste(img, im, 540, 330, min(1, 1000 / im.width))
        paste(img, text_img([clock_txt(sim(t))], 130, [WHITE], 16), 540, 455)
        x = (R[j][4] - R[last][4]) / (R[j][6] - ta - HOLD)
        x = round(x, -int(math.floor(math.log10(x))) + 1)
        paste(img, text_img([f"TIME SPEED: {x:,.0f}x"], 48, [SKY], 10), 540, 600)
        return
    pop = 1.25 - 0.25 * ease((t - ta) / 0.18)
    im = text_img([a], 78, [WHITE], 13); paste(img, im, 540, 330, min(1, 1000 / im.width))
    im = text_img([b], 150, [YELLOW], 16); paste(img, im, 540, 455, min(1, 980 / im.width) * pop)
    if last == ORDER[0]:
        paste(img, text_img(["SHOWN AT REAL SPEED"], 54, [GREEN], 11), 540, 600)


def frame_at(t):
    if t >= LOOP0:
        t = 0.0
    img = BG.copy()
    d = ImageDraw.Draw(img)
    fast = 160 if t < ARR[-1] else 40
    for x, u, r, v in STARS:            # stars stream past
        y = 780 + ((u * 640 + t * fast * v) % 640)
        if y > moon_y(min(max(x, 0), W)) + 12 and y < 1430:
            d.line([x, y - r * 4, x, y], fill=(255, 255, 255, 170), width=r)
    racers(img, t)
    if t < END0:
        top(img, t)
        if t >= ARR[-1] + .5:
            paste(img, text_img(["WITHOUT STOPPING ONCE"], 54, [WHITE], 11), 540, 610)
    else:
        q = 0.8 + 0.2 * ease((t - END0) / 0.25)
        paste(img, text_img(["WALKING TO THE SUN", "TAKES HOW LONG?"], 86, [WHITE, YELLOW], 14), 540, 400, q)
        if t >= END0 + 0.8:
            paste(img, text_img(["A) ~350 YEARS", "B) ~3,500 YEARS"], 74, [SKY, SKY], 13), 540, 620, 0.8 + 0.2 * ease((t - END0 - .8) / .25))
        if t >= END0 + 1.7:
            paste(img, text_img(["COMMENT A OR B"], 62, [GREEN], 12), 540, 1180)
            paste(img, text_img(["FOLLOW FOR MORE SIZE COMPARISONS"], 46, [WHITE], 10), 540, 1275)
    for ta in ARR + [END0]:
        if ta <= t < ta + 0.12:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.45 * (1 - (t - ta) / 0.12)).convert("RGBA")
    if t >= 2.0:
        bar = Image.new("RGBA", (W, H), (0, 0, 0, 0)); _bar(bar, "SPEED COMPARISON")
        a = min(1.0, (t - 2.0) / 0.4)
        bar.putalpha(bar.getchannel("A").point(lambda v: int(v * a))); img.alpha_composite(bar)
    return img.convert("RGB")


def make_thumb(path):
    b = Image.new("RGBA", (400, 400), (0, 0, 0, 0))
    paste(b, icon("Flashlight", 380), 200, 200)
    return thumbnail(path, "RACE TO THE MOON", ["9 YEARS VS", "1.3 SECONDS"], [icon("Person walking", 400), b],
                     tag="SPEED COMPARISON", bg=BG.filter(ImageFilter.GaussianBlur(3)))


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(47)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    t3 = np.arange(int(0.6 * sr)) / sr
    def boom(g):
        f = 45 + 90 * np.exp(-t3 * 20)
        return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t3 * 7) * g + rnd.normal(0, 1, len(t3)) * np.exp(-t3 * 40) * 0.2
    put(0.0, boom(1.0))
    tz = np.arange(int(1.25 * sr)) / sr          # light beam: rising zap in real time
    put(0.03, 0.13 * np.sin(2 * np.pi * np.cumsum(500 + 1900 * (tz / 1.25) ** 2) / sr) * np.minimum(1, tz * 8))
    tt = np.arange(int(0.5 * sr)) / sr
    for k, ta in enumerate(ARR):
        put(ta, boom(0.55 + 0.07 * k))
        f0 = 1568 / 2 ** (k * 2 / 12)              # slower racer, lower ding
        put(ta, sum(np.sin(2 * np.pi * f * tt) * g for f, g in ((f0, .28), (f0 * 1.5, .14))) * np.exp(-tt * 7))
        if k + 1 < len(ARR):                      # clock ticks while time runs, faster near the arrival
            x, e = ta + HOLD, ARR[k + 1]
            while x < e - 0.05:
                tk = np.arange(int(0.03 * sr)) / sr
                put(x, 0.12 * np.sin(2 * np.pi * 2300 * tk) * np.exp(-tk * 160))
                x += max(0.06, 0.2 * (e - x) / (e - ta))
            L = 0.5; tw = np.arange(int(L * sr)) / sr
            put(e - L, rnd.normal(0, 1, len(tw)) * (tw / L) ** 2 * 0.16)
    L = 1.2; tr = np.arange(int(L * sr)) / sr
    put(ARR[-1] - L, 0.1 * (tr / L) ** 2 * np.sin(2 * np.pi * np.cumsum(200 + 1400 * (tr / L) ** 2) / sr))
    tch = np.arange(int(1.6 * sr)) / sr
    put(DUR - 1.8, sum(np.sin(2 * np.pi * f * tch) * g for f, g in ((1047, .25), (1568, .15), (2093, .08))) * np.exp(-tch * 2.5))
    return a


if __name__ == "__main__":
    print([(r[0], round(r[4] / HR, 4), "h") for r in R])
    make_thumb(f"{B}/thumbnail.jpg")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.5, 1.0, 1.5, 2.6, 4.2, 5.4, 7.0, 8.5, 10.4, 11.5, 13.6, 14.7, 16.8, 18.6, 22.5]
        sh = Image.new("RGB", (360 * 8, 640 * 2))
        for k, x in enumerate(ts):
            sh.paste(frame_at(x).resize((360, 640), Image.LANCZOS), ((k % 8) * 360, (k // 8) * 640))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 1.0)
    import soundfile as sf
    A1 = ARR[-1]      # walker finally arrives = the drop
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{A1:.2f}", f"{A1 - 1.2:.2f}",
                    f"{A1:.2f}", "124", "50"], check=True)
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
