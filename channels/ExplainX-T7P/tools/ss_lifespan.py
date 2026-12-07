"""ScaleScope #26: Who lives the longest? (all start together, a year counter runs, cards grey out at their lifespan).
Usage: python3 -I ss_lifespan.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from fluent import icon

B = sys.argv[1]
DUR = 28.0
YELLOW, WHITE, GREY = (255, 204, 0), (255, 255, 255), (130, 138, 150)
random.seed(26)

# name, years, label shown when the card ends, Fluent icon (None = drawn clam), death time in the video
CARDS = [
    (["HAMSTER"], 2.5, ["~2-3 YEARS"], "Hamster", 3.4),
    (["DOG"], 12, ["~10-13 YEARS"], "Dog", 5.9),
    (["HUMAN"], 73, ["~73 YEARS", "(world average)"], "Person standing", 8.6),
    (["GIANT", "TORTOISE"], 190, ["~190+ YEARS", "(record, est.)"], "Turtle", 11.4),
    (["BOWHEAD", "WHALE"], 211, ["~211 YEARS", "(estimate)"], "Spouting whale", 13.9),
    (["GREENLAND", "SHARK"], 392, ["~392 YEARS", "(estimate)"], "Shark", 16.9),
    (["OCEAN QUAHOG", "CLAM"], 507, ["507 YEARS", "(record)"], None, 20.2),
]
T_START, T_TWIST, T_LOOP = 1.9, 20.2, 25.6
GRID_Y0, ROW_H = 600, 215


def clam(size):
    """Simple flat clam shell drawn here (no emoji for a clam)."""
    S = size * 2
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx, cy, r = S / 2, S * 0.78, S * 0.46
    d.pieslice([cx - r, cy - r, cx + r, cy + r], 180, 360, fill=(222, 190, 140, 255))
    d.pieslice([cx - r * 0.8, cy - r * 0.8, cx + r * 0.8, cy + r * 0.8], 180, 360, fill=(240, 210, 160, 255))
    for k in range(1, 10):
        a = math.pi + k * math.pi / 10
        d.line([(cx, cy), (cx + r * math.cos(a), cy + r * math.sin(a))], fill=(190, 150, 100, 255), width=max(2, S // 60))
    d.ellipse([cx - r * 0.18, cy - r * 0.16, cx + r * 0.18, cy + r * 0.1], fill=(170, 125, 80, 255))
    d.chord([cx - r, cy - r * 0.32, cx + r, cy + r * 0.32], 0, 180, fill=(175, 135, 90, 255))
    d.rounded_rectangle([cx - r, cy - 6, cx + r, cy + 6], 6, fill=(120, 85, 55, 255))
    im = im.crop(im.getbbox())
    return im.resize((size, int(size * im.height / im.width)), Image.LANCZOS)


ICON = {c[3] or 'clam': (icon(c[3], 150) if c[3] else clam(170)) for c in CARDS}
BIG_CLAM = clam(560)
BG = grad([(0, hexc("#0a0f24")), (1, hexc("#1a0f2e"))]).convert("RGBA")
_d = ImageDraw.Draw(BG)
for x, y, b in [(random.randint(0, W), random.randint(0, H), random.random()) for _ in range(80)]:
    v = int(30 + 70 * b); _d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(v, v, v + 30, 255))


def age_at(t):
    """Years on the counter. Hits each card's lifespan exactly at its death time."""
    if t < T_START:
        return 0.0
    pts = [(T_START, 0.0)] + [(c[4], c[1]) for c in CARDS]
    for (t0, a0), (t1, a1) in zip(pts, pts[1:]):
        if t0 <= t < t1:
            p = (t - t0) / (t1 - t0)
            p = 0.5 - 0.5 * math.cos(math.pi * p)
            return a0 + (a1 - a0) * p
    return CARDS[-1][1]


def fmt_age(a):
    if a < 1:
        return f"{int(a * 12)} MONTHS"
    return f"{int(a):,} YEAR{'S' if int(a) != 1 else ''}"


def grey(im):
    g = im.convert("LA").convert("RGBA")
    g.putalpha(im.getchannel("A").point(lambda v: int(v * 0.45)))
    return g


def card(img, k, c, t, dead, done_t):
    name, yrs, lab, _, _ = c
    col, row = (k % 2, k // 2) if k < 6 else (None, 3)
    x = 300 + col * 480 if col is not None else W / 2
    y = GRID_Y0 + row * ROW_H
    d = ImageDraw.Draw(img)
    box = [x - 232, y - 100, x + 232, y + 100]
    d.rounded_rectangle(box, 26, fill=(30, 34, 60, 255) if not dead else (22, 24, 38, 255),
                        outline=(YELLOW if (not dead and k == len(CARDS) - 1 and t > CARDS[-2][4]) else (70, 76, 110)) + (255,), width=4)
    ic = ICON[c[3] or 'clam']
    img.alpha_composite(grey(ic) if dead else ic, (int(x - 215), int(y - ic.height / 2)))
    if dead:  # one-line name on top, the lifespan below
        nm = text_img([" ".join(name)], 24, [GREY], 0)
        paste(img, nm, x + 70, y - 66, min(1, 270 / nm.width))
        pop = back(min(1, (t - done_t) / 0.3))
        paste(img, text_img(lab, 36 if len(lab) == 1 else 32, [YELLOW, (210, 200, 150)], 4), x + 70, y + 12, 0.6 + 0.4 * pop)
    else:
        nm = text_img(name, 34, [WHITE] * 2, 0)
        paste(img, nm, x + 70, y - 70 + nm.height / 2, min(1, 270 / nm.width))
        paste(img, text_img(["ALIVE"], 32, [(110, 230, 140)], 0), x + 70, y + 58)


def grid_frame(t, final=False):
    img = BG.copy()
    for k, c in enumerate(CARDS):
        dead = (t >= c[4] and not final) and t < T_LOOP
        card(img, k, c, t, dead, c[4])
    return img


def twist_frame(t):
    img = BG.copy()
    glow(img, W / 2, 860, 380, (255, 190, 90), 110, 150)
    s = 0.6 + 0.4 * back(min(1, t / 0.5))
    paste(img, BIG_CLAM, W / 2, 860, s)
    title(img, ["THE WINNER:", "A CLAM!"], t, [WHITE, YELLOW], y=320, size=110)
    if t > 0.8:
        paste(img, text_img(["507 YEARS OLD"], 96, [YELLOW], 10), W / 2, 1180)
    if t > 1.6:
        paste(img, text_img(["It hatched around the year 1499", "(found off Iceland in 2006)"], 40, [WHITE, GREY], 5), W / 2, 1330)
    return img


def frame_at(t):
    if T_TWIST <= t < T_LOOP:
        return twist_frame(t - T_TWIST).convert("RGB")
    f = grid_frame(t)
    if t < T_START or t >= T_LOOP:
        title(f, ["WHO LIVES", "THE LONGEST?"], t if t < T_START else t - T_LOOP, [WHITE, YELLOW], y=320, size=108)
    else:
        paste(f, text_img(["THEY ALL START TODAY..."], 50, [WHITE], 6), W / 2, 300)
        paste(f, text_img([fmt_age(age_at(t))], 120, [YELLOW], 12), W / 2, 420)
    paste(f, text_img(["Records & estimates; averages where noted"], 26, [GREY], 0), W / 2, 1430)
    return f.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 2.6, 4.0, 6.6, 9.4, 12.2, 15.0, 18.2, 20.6, 22.4, 24.6, 27.9]
        ims = [frame_at(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.8)
    print("done")
