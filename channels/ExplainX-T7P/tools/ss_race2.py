"""ScaleScope #42 (Part 2 of the fastest-animals race): a 100 m race at TOP SPEED (flying start), seen from above.
Format (plan 2i model: speed race with a surprise ranking): six vertical lanes on a savanna dirt track, live lane
timers, medals at the finish, then a TIME SKIP (clock dial spins, day -> night -> day) while the snail crawls.
Twists: a house cat (~30 mph) beats the fastest human (27.8 mph); the record snail needs ~10 hours.
Speeds: falcon dive ~242 mph (389 km/h), cheetah ~62 mph (100 km/h), racehorse 44 mph (70.8 km/h, Guinness),
house cat ~30 mph (48 km/h), fastest human 27.8 mph (44.7 km/h), record snail 13 in / 2 min (0.00275 m/s).
Usage: python3 ss_race2.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from PIL import ImageChops
from lib import *  # noqa
from fluent import icon
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
WHITE, YELLOW, GOLD, NIGHT = (255, 255, 255), (255, 214, 70), (255, 196, 40), (12, 18, 52)
DIST = 100.0
SLOW = 1.25                    # screen seconds per real second (race part)
T0 = 0.15                      # "GO"
START_Y, FIN_Y = 1320, 620     # runner centre at start / finish
# key, two-line name, m/s, colour, fluent icon, mph label
RUN = [
    ("human", ["FASTEST", "HUMAN"], 44.72 / 3.6, (255, 120, 90), "Person running", "27.8 MPH"),
    ("cheetah", ["CHEETAH", ""], 100 / 3.6, (255, 190, 60), "Leopard", "~62 MPH"),
    ("snail", ["SNAIL", ""], 0.3302 / 120, (150, 220, 110), "Snail", "0.006 MPH"),
    ("falcon", ["FALCON", "(DIVE)"], 389 / 3.6, (120, 200, 255), "Eagle", "~242 MPH"),
    ("cat", ["HOUSE", "CAT"], 48 / 3.6, (255, 150, 200), "Cat", "~30 MPH"),
    ("horse", ["RACE", "HORSE"], 70.8 / 3.6, (200, 160, 255), "Horse", "44 MPH"),
]
KEYS = [r[0] for r in RUN]
XS = [110 + i * 172 for i in range(6)]
REAL = {k: DIST / v for k, _, v, _, _, _ in RUN}
FAST = [k for k in sorted(REAL, key=REAL.get) if k != "snail"]
FIN = {k: T0 + REAL[k] * SLOW for k in FAST}
T_SKIP0 = FIN["human"] + 0.9          # time skip starts
T_SKIP1 = T_SKIP0 + 4.0               # snail arrives
FIN["snail"] = T_SKIP1
ORDER = FAST + ["snail"]
T_RES = T_SKIP1 + 0.4
DUR = T_RES + 4.2
LOOP0 = DUR - 0.6
SNAIL_H = REAL["snail"] / 3600


def bg():
    img = grad([(0, hexc("#2a170a")), (0.5, hexc("#3b2210")), (1, hexc("#1a0e05"))]).convert("RGBA")
    d = ImageDraw.Draw(img)
    rnd = random.Random(2)
    for _ in range(260):                       # dry grass tufts on the sides
        x = rnd.choice([rnd.randrange(0, 30), rnd.randrange(1050, W)]); y = rnd.randrange(230, 1520)
        d.line([(x, y), (x + rnd.randint(-6, 6), y - rnd.randint(8, 18))], fill=(190, 160, 70, 200), width=2)
    # dirt lanes
    for i, x in enumerate(XS):
        c = hexc("#d29a55") if i % 2 == 0 else hexc("#c68c48")
        d.rectangle([x - 86, 420, x + 86, 1480], fill=c + (255,))
    for _ in range(1400):                      # dirt speckle
        x = rnd.randrange(24, 1056); y = rnd.randrange(420, 1480)
        d.point((x, y), fill=(150, 100, 50, 255))
    for i in range(7):                         # white lane lines
        x = XS[0] - 86 + i * 172
        d.line([(x, 420), (x, 1480)], fill=(250, 245, 230, 255), width=5)
    # start line + chequered finish line
    d.rectangle([XS[0] - 86, START_Y + 70, XS[-1] + 86, START_Y + 80], fill=(250, 245, 230, 255))
    sq = 20
    for r in range(2):
        for c in range(int((XS[-1] - XS[0] + 172) / sq)):
            col = (20, 20, 20, 255) if (r + c) % 2 else (250, 250, 250, 255)
            x0 = XS[0] - 86 + c * sq
            d.rectangle([x0, FIN_Y - 70 + r * sq, x0 + sq, FIN_Y - 70 + (r + 1) * sq], fill=col)
    for i, (k, nm, v, col, ic, mph) in enumerate(RUN):
        lab = text_img([l for l in nm if l], 30, [col, col], 6)
        d.rounded_rectangle([XS[i] - 80, 428, XS[i] + 80, 508], 14, fill=(40, 24, 10, 230))
        paste(img, lab, XS[i], 468)
    return img


STATIC = bg()
ICON = {}
for k, nm, v, col, ic, mph in RUN:
    im = icon(ic, 140)
    if k != "falcon":
        im = im.transpose(Image.FLIP_LEFT_RIGHT) if k in ("cat", "horse", "cheetah", "human") else im
    ICON[k] = im if k == "snail" else im


def medal(n):
    cols = {1: GOLD, 2: (210, 215, 225), 3: (215, 140, 80)}
    col = cols.get(n, (110, 80, 50))
    s = 84; im = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([4, 4, s - 4, s - 4], fill=col + (255,), outline=(255, 255, 255, 255), width=4)
    t = text_img([f"{n}"], 44, [WHITE if n > 3 else (40, 30, 10)], 0 if n <= 3 else 6)
    im.alpha_composite(t, (int(s / 2 - t.width / 2), int(s / 2 - t.height / 2)))
    return im


MEDAL = {n: medal(n) for n in range(1, 7)}


def pos(k, t):
    """0..1 fraction of the 100 m covered at screen time t."""
    if k == "snail":
        if t < T_SKIP0:
            r = max(0.0, (t - T0) / SLOW)
            return r / REAL["snail"]
        return min(1.0, ease((t - T_SKIP0) / (T_SKIP1 - T_SKIP0)) * 0.999 + 0.001 * ((t - T_SKIP0) / (T_SKIP1 - T_SKIP0)))
    r = max(0.0, (t - T0) / SLOW)
    return min(1.0, r / REAL[k])


def clock_dial(frac):
    """Drawn clock face; frac = hours / 12."""
    s = 150; im = Image.new("RGBA", (s, s), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c = s / 2
    d.ellipse([6, 6, s - 6, s - 6], fill=(250, 245, 230, 255), outline=YELLOW + (255,), width=8)
    for h in range(12):
        a = h / 12 * 2 * math.pi
        d.line([(c + 52 * math.sin(a), c - 52 * math.cos(a)), (c + 62 * math.sin(a), c - 62 * math.cos(a))],
               fill=(60, 40, 20, 255), width=5)
    ah = frac * 2 * math.pi; am = frac * 12 * 2 * math.pi
    d.line([(c, c), (c + 36 * math.sin(ah), c - 36 * math.cos(ah))], fill=(40, 30, 20, 255), width=9)
    d.line([(c, c), (c + 56 * math.sin(am), c - 56 * math.cos(am))], fill=(220, 60, 40, 255), width=5)
    d.ellipse([c - 8, c - 8, c + 8, c + 8], fill=(40, 30, 20, 255))
    return im


def hms(sec):
    sec = int(sec); return f"{sec // 3600}:{sec % 3600 // 60:02d}:{sec % 60:02d}"


def frame_at(t):
    img = STATIC.copy()
    loop = ease((t - LOOP0) / 0.6) if t > LOOP0 else 0
    # night during the time skip
    if T_SKIP0 < t < T_SKIP1 + 0.3:
        p = (t - T_SKIP0) / (T_SKIP1 - T_SKIP0)
        a = int(150 * math.sin(math.pi * min(1, p)) ** 2)
        img.alpha_composite(Image.new("RGBA", (W, H), NIGHT + (a,)))
    shake = 0
    for k in ORDER:
        if FIN[k] <= t < FIN[k] + 0.2:
            shake = max(shake, 8 * (1 - (t - FIN[k]) / 0.2))
    for i, (k, nm, v, col, ic, mph) in enumerate(RUN):
        x = XS[i]
        f = pos(k, t)
        if loop:
            f = f * (1 - loop)
        y = START_Y + (FIN_Y - START_Y) * f
        moving = (t < FIN[k]) and t > T0 and (k != "snail" or t > T_SKIP0)
        if moving and not loop:
            tr = Image.new("RGBA", (W, H), (0, 0, 0, 0)); td = ImageDraw.Draw(tr)
            L = min(260, v * 6) if k != "snail" else 40
            td.rounded_rectangle([x - 30, y, x + 30, y + L], 30, fill=col + (70,))
            img.alpha_composite(tr)
            glow(img, x, y, 70, col, 30, 110)
        bob = 6 * math.sin(t * 22 + i) if moving and k != "snail" else 0
        paste(img, ICON[k], x, y + bob)
        if loop:
            continue
        # live lane timer
        if k == "snail":
            if t < T_SKIP0:
                val = f"{max(0, (t - T0) / SLOW):.2f} s"; c2 = (90, 55, 25)
            elif t < FIN[k]:
                hrs = ((t - T_SKIP0) / (T_SKIP1 - T_SKIP0)) * REAL["snail"]
                val = hms(hrs); c2 = WHITE
            else:
                val = "~10 HRS"; c2 = YELLOW
        elif t < FIN[k]:
            val = f"{max(0, (t - T0) / SLOW):.2f} s"; c2 = (90, 55, 25)
        else:
            val = f"{REAL[k]:.2f} s"; c2 = WHITE
        lab = text_img([val], 32, [c2], 6 if c2 != (90, 55, 25) else 0)
        paste(img, lab, x, START_Y + 128)
        if t >= FIN[k]:
            n = ORDER.index(k) + 1
            p = back(min(1, (t - FIN[k]) / 0.35))
            paste(img, MEDAL[n], x, FIN_Y + 120, max(0.01, p))
            paste(img, text_img([mph], 28, [col], 6), x, FIN_Y + 186, max(0.01, p))
            if t - FIN[k] < 0.5:
                glow(img, x, FIN_Y - 60, 120, col, 40, int(220 * (1 - (t - FIN[k]) / 0.5)))
    # highlight cat vs human in results
    if t >= T_RES and not loop:
        p = ease((t - T_RES) / 0.4)
        hl = Image.new("RGBA", (W, H), (0, 0, 0, 0)); hd = ImageDraw.Draw(hl)
        for k in ("cat", "human"):
            x = XS[KEYS.index(k)]
            hd.rounded_rectangle([x - 82, FIN_Y + 70, x + 82, FIN_Y + 215], 20, outline=YELLOW + (int(255 * p),), width=6)
        img.alpha_composite(hl)
    # header
    if t < T_SKIP0 or loop:
        real = 0.0 if loop else min(max(0.0, (t - T0) / SLOW), REAL["human"])
        paste(img, text_img(["100 M RACE AT TOP SPEED"], 50, [WHITE], 10), W / 2, 270)
        paste(img, text_img([f"{real:.2f} s"], 66, [YELLOW], 10), W / 2, 350)
        if t < 0.9 and not loop:
            paste(img, text_img(["GO!"], 150, [YELLOW], 14), W / 2, 980, back(min(1, t / 0.25)), max(0.0, 1 - (t - 0.6) / 0.3) if t > 0.6 else 1)
        if FIN["human"] + 0.2 < t < T_SKIP0 and not loop:
            paste(img, text_img(["...AND THE SNAIL?"], 56, [(150, 220, 110)], 10), W / 2, 900)
    elif t < T_RES:
        p = (t - T_SKIP0) / (T_SKIP1 - T_SKIP0)
        hrs = min(1, p) * REAL["snail"]
        paste(img, text_img(["TIME SKIP ⏩".replace(" ⏩", " >>")], 54, [WHITE], 10), W / 2 - 60, 285)
        paste(img, text_img([hms(hrs)], 66, [YELLOW], 10), W / 2 - 60, 360)
        paste(img, clock_dial(hrs / 3600 / 12), W / 2 + 330, 320)
    else:
        title(img, ["A HOUSE CAT BEATS", "THE FASTEST HUMAN!", "SNAIL: ~10 HOURS"], t - T_RES, [YELLOW, YELLOW, WHITE], y=318, size=52)
    if shake:
        img = ImageChops.offset(img, int(random.Random(int(t * 100)).uniform(-shake, shake)), 0)
    return img


TICKER = ("100 M AT TOP SPEED (FLYING START)   •   FALCON DIVE ~242 MPH: 0.93 S   •   CHEETAH ~62 MPH: 3.60 S   •   "
          "RACEHORSE 44 MPH: 5.08 S   •   HOUSE CAT ~30 MPH: 7.50 S   •   FASTEST HUMAN 27.8 MPH: 8.05 S   •   "
          "RECORD SNAIL 13 IN IN 2 MIN: ~10 HOURS   •   ")


def make_thumb(path):
    return thumbnail(path, "100 M RACE AT TOP SPEED", ["HOUSE CAT", "BEATS HUMAN!"],
                     [icon("Cat", 420).transpose(Image.FLIP_LEFT_RIGHT), icon("Person running", 420).transpose(Image.FLIP_LEFT_RIGHT)])


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(3)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    def beep(f, d, v=0.35):
        tt = np.arange(int(d * sr)) / sr
        return np.sin(2 * np.pi * f * tt) * np.minimum(1, (d - tt) * 40) * v
    put(0.0, beep(1320, 0.18, 0.4))                       # start beep
    for k in ORDER:
        tt = np.arange(int(0.5 * sr)) / sr
        wh = rnd.normal(0, 1, len(tt)) * np.sin(np.pi * tt / 0.5) ** 2 * 0.18
        put(FIN[k] - 0.3, wh)
        t2 = np.arange(int(0.7 * sr)) / sr
        ding = (np.sin(2 * np.pi * 1047 * t2) + 0.5 * np.sin(2 * np.pi * 1568 * t2)) * np.exp(-t2 * 6) * 0.22
        put(FIN[k], ding)
    # accelerating clock ticks during the time skip
    t = T_SKIP0; gap = 0.25
    while t < T_SKIP1:
        tt = np.arange(int(0.03 * sr)) / sr
        put(t, rnd.normal(0, 1, len(tt)) * np.exp(-tt * 200) * 0.5)
        t += gap; gap = max(0.05, gap * 0.9)
    t3 = np.arange(int(1.2 * sr)) / sr
    put(T_RES, sum(np.sin(2 * np.pi * f * t3) for f in (880, 1320, 1760)) * np.exp(-t3 * 3) * 0.16)
    return a, sr


if __name__ == "__main__":
    print("fin", {k: round(v, 2) for k, v in FIN.items()}, "real", {k: round(v, 3) for k, v in REAL.items()},
          "snail h", round(SNAIL_H, 2), "T_RES", round(T_RES, 2), "DUR", round(DUR, 2))
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER)
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 0.5, 1.3, 3.0, 5.0, 7.0, 9.8, 10.9, 12.0, 13.5, T_SKIP1 + 0.2, DUR - 0.3]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png")
        full(T_RES + 2).save(f"{B}/big.png"); full(5.0).save(f"{B}/big2.png"); sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 5.0)
    import soundfile as sf
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{T_SKIP1:.2f}",
                    f"{T_SKIP0:.2f}", f"{T_SKIP1:.2f}", "124", "50"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    fx, _ = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", round(DUR, 2))
