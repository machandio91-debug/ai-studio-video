"""ScaleScope #31: Strongest for their size (x times own body weight), chalkboard / gym look.
Format: chalk "stack towers" (1 block = 1 body weight). The beetle's tower grows so tall the board zooms out.
Human, ant, beetle are Fluent Emoji (MIT); the moss mite is drawn here. Sources in the plan.
Usage: python3 -I ss_strength.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from fluent import icon
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
DUR = 20.0
random.seed(31)
CHALK, YELLOW, PINK, BLUE, ORANGE = (240, 240, 232), (255, 214, 90), (255, 150, 190), (130, 200, 255), (255, 170, 90)
BASE = 1330
XS = [175, 410, 650, 890]
CW = 150
CAP = 620  # tallest tower in px

# name, value (x body weight), label, colour, stage start
ITEMS = [
    ("YOU", 2.5, "~2.5x", BLUE, 0.4),
    ("ANT", 9.0, "~9x", PINK, 2.8),
    ("DUNG BEETLE", 1141.0, "1,141x", ORANGE, 5.8),
    ("MOSS MITE", 1180.0, "1,180x", YELLOW, 13.2),
]
T_EQ, T_MITE, T_WIN = 10.2, 13.2, 17.2


def board():
    bg = grad([(0, hexc("#24463a")), (1, hexc("#132a22"))]).convert("RGBA")
    lay = Image.new("RGBA", bg.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for _ in range(90):  # chalk smudges
        x, y, r = random.randint(0, W), random.randint(0, H), random.randint(40, 220)
        d.ellipse([x - r, y - r * 0.4, x + r, y + r * 0.4], fill=(255, 255, 255, random.randint(4, 12)))
    for _ in range(3500):  # chalk dust
        x, y = random.randint(0, W), random.randint(0, H)
        d.point((x, y), fill=(255, 255, 255, random.randint(10, 40)))
    lay = lay.filter(ImageFilter.GaussianBlur(3))
    bg.alpha_composite(lay)
    d = ImageDraw.Draw(bg)
    # chalk ground line + doodled dumbbell in the corner (gym board)
    for k in range(3):
        d.line([(30, BASE + k), (W - 30, BASE + 1 - k)], fill=CHALK + (200,), width=3)
    return bg


BG = board()


def draw_mite(size):
    """Moss mite doodle: round dark body, small head, eight legs."""
    im = Image.new("RGBA", (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = size / 2; r = size * 0.27
    for k in range(4):
        for sx in (-1, 1):
            a = math.radians(-50 + k * 32)
            x0, y0 = c + sx * r * 0.8, c + (k - 1.5) * r * 0.45
            x1, y1 = x0 + sx * size * 0.2 * math.cos(a), y0 + size * 0.2 * math.sin(a) + size * 0.05
            x2, y2 = x1 + sx * size * 0.08, y1 + size * 0.1
            d.line([(x0, y0), (x1, y1), (x2, y2)], fill=(90, 50, 30, 255), width=max(3, size // 30), joint="curve")
    d.ellipse([c - r, c - r * 0.95, c + r, c + r * 1.05], fill=(120, 68, 40, 255))
    d.ellipse([c - r * 0.75, c - r * 0.8, c + r * 0.2, c - r * 0.1], fill=(170, 110, 70, 255))  # shine
    d.ellipse([c - r * 0.45, c - r * 1.55, c + r * 0.45, c - r * 0.85], fill=(100, 56, 34, 255))  # head
    for sx in (-1, 1):
        d.ellipse([c + sx * r * 0.2 - 5, c - r * 1.35 - 5, c + sx * r * 0.2 + 5, c - r * 1.35 + 5], fill=(255, 255, 255, 255))
    return im


ICONS = [icon("Person lifting weights", 130), icon("Ant", 120), icon("Beetle", 120), draw_mite(140)]
LABELS = [text_img([n], 32, [CHALK], 0) for n, *_ in ITEMS]


def values(t):
    """current value of each tower and the board scale (px per body weight)."""
    v = []
    for i, (_, val, _, _, t0) in enumerate(ITEMS):
        if t < t0:
            v.append(0.0); continue
        if i < 2:
            v.append(val * ease(min(1, (t - t0) / 1.6)))
        elif i == 2:
            p = min(1, (t - t0) / 3.6)
            v.append(val * p ** 2.2)
        else:
            v.append(val * ease(min(1, (t - t0) / 2.2)))
    # the board zooms out once the beetle tower reaches the cap: everything else shrinks
    s = min(68.0, (CAP * 1141 / 1180) / v[2]) if v[2] > 0 else 68.0
    s = max(s, CAP / 1180.0)
    return v, s


def tower(img, x, val, s, col, glowing):
    h = val * s
    if h < 1:
        return
    x0, x1, y1 = x - CW / 2, x + CW / 2, BASE
    y0 = y1 - h
    if glowing:
        glow(img, x, y0 + h / 2, max(120, h / 2), col, 70, 70)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.rectangle([x0, y0, x1, y1], fill=col + (175,))
    if s >= 10:  # one block per body weight
        k = 1
        while k * s < h:
            d.line([(x0, y1 - k * s), (x1, y1 - k * s)], fill=CHALK + (210,), width=3); k += 1
    else:  # a chalk tick every 100 body weights
        k = 1
        while k * 100 * s < h:
            yy = y1 - k * 100 * s
            d.line([(x0, yy), (x0 + 40, yy)], fill=CHALK + (230,), width=3); k += 1
    for o in (0, 2):  # rough chalk outline
        d.rectangle([x0 - o, y0 - o, x1 + o, y1], outline=CHALK + (230,), width=3)
    img.alpha_composite(lay)


def frame_at(t):
    img = BG.copy()
    v, s = values(t)
    win = t >= T_WIN
    for i, (name, val, lab, col, t0) in enumerate(ITEMS):
        tower(img, XS[i], v[i], s, col, (i == 2 and T_EQ <= t < T_MITE) or (i == 3 and t >= T_MITE))
        a = min(1, max(0, (t - t0 + 0.4) / 0.4)) if i else 1.0
        sc = 1.0 + (0.35 * ease(min(1, (t - T_WIN) / 0.5)) if (i == 3 and win) else 0)
        paste(img, ICONS[i], XS[i], 1400, sc * back(min(1, a)) if i else 1.0, a)
        paste(img, LABELS[i], XS[i], 1482, 1.0, a)
        if v[i] > 0:
            num = f"{v[i]:,.0f}x" if val > 100 else (lab if v[i] >= val * 0.99 else f"{v[i]:.1f}x")
            if val > 100 and v[i] >= val * 0.999:
                num = lab
            top = BASE - v[i] * s
            ti = text_img([num], 50 if val > 100 else 46, [YELLOW if i == 3 else CHALK], 8)
            paste(img, ti, XS[i], min(top - 38, BASE - 40))
    if t >= T_WIN:  # chalk crown over the mite
        d = ImageDraw.Draw(img)
        cx, cy = XS[3], BASE - 1180 * s - 110
        p = ease(min(1, (t - T_WIN) / 0.5))
        pts = [(cx - 60, cy + 30), (cx - 60, cy - 20), (cx - 30, cy + 5), (cx, cy - 35), (cx + 30, cy + 5), (cx + 60, cy - 20), (cx + 60, cy + 30)]
        pts = [(cx + (x - cx) * p, cy + (y - cy) * p) for x, y in pts]
        d.line(pts + [pts[0]], fill=YELLOW + (255,), width=7, joint="curve")
    # titles
    if t < ITEMS[1][4]:
        title(img, ["WHO'S THE STRONGEST", "FOR ITS SIZE?"], t, [CHALK, YELLOW], y=320, size=78)
    elif t < T_EQ:
        i = 1 if t < ITEMS[2][4] else 2
        title(img, [ITEMS[i][0]], t - ITEMS[i][4], [YELLOW], y=320, size=104)
    elif t < T_MITE:
        title(img, ["LIKE YOU PULLING", "~100 TONS!"], t - T_EQ, [CHALK, YELLOW], y=320, size=96)
    elif t < T_WIN:
        title(img, ["MOSS MITE", "~1 MM LONG"], t - T_MITE, [YELLOW, CHALK], y=320, size=96)
    else:
        title(img, ["THE TINY MITE", "WINS!"], t - T_WIN, [CHALK, YELLOW], y=320, size=100)
    return img


TICKER = ("x = TIMES ITS OWN BODY WEIGHT (RECORDS / LAB TESTS)   •   DUNG BEETLE: PULLS 1,141x ITS WEIGHT   •   MOSS MITE: 1,180x   •   LEAFCUTTER ANT: ~9x   •   "
          "RECORD HUMAN DEADLIFT: ~2.5x BODY WEIGHT   •   ")


def make_thumb(path):
    big = draw_mite(520)
    return thumbnail(path, "STRONGEST FOR ITS SIZE", ["1,180x ITS", "OWN WEIGHT!"],
                     [icon("Person lifting weights", 420), big.crop(big.getbbox())])


if __name__ == "__main__":
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER)
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [1.5, 3.6, 6.4, 7.6, 8.6, 9.8, 11.0, 13.8, 15.0, 16.8, 17.8, 19.5]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    print("done")
