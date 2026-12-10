"""ScaleScope #29: Biggest eyes (paper cut-out: each eye peeks through a hole cut in a paper sheet, a craft tape
measure in inches below; twist = the colossal squid eye vs a basketball). Eyes and the ball are drawn here.
Usage: python3 -I ss_eyes.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from ss_news import news_wrap, thumbnail, hook_open
PEEK = 1.2  # hook: open on the payoff (10 Dec audit)

B = sys.argv[1]
DUR = 26.0
YELLOW, WHITE, INK = (255, 204, 0), (255, 255, 255), (70, 50, 35)
SHELF = 1170             # bottom of the eye holes
TAPE_Y = 1250
random.seed(29)

# name lines, diameter cm, label, iris colour, pupil kind, stage time   -- sources in the plan
EYES = [
    (["HUMAN"], 2.4, "~1 in | 2.4 cm", (70, 120, 190), "round", 0.0),
    (["OSTRICH"], 5.0, "~2 in | 5 cm", (150, 95, 40), "round", 2.0),
    (["BLUE WHALE"], 10.9, "~4.3 in | 11 cm", (60, 45, 40), "oval", 5.2),
    (["COLOSSAL", "SQUID"], 27.0, "~11 in | 27 cm", (190, 200, 210), "big", 10.6),
]
BALL_CM = 24.0
T_DEEP, T_BALL, T_LOOP = 8.8, 17.4, 23.2
S1, S2, S3 = 40.0, 17.0, 17.5        # px per cm: early stages / squid row / ball twist

PAPER = (239, 227, 204)
PAPER_BG = Image.new("RGBA", (W, H), PAPER + (255,))
_pd = ImageDraw.Draw(PAPER_BG)
for _ in range(2500):  # paper fibres
    x, y = random.randint(0, W), random.randint(0, H)
    v = random.randint(-14, 10)
    _pd.point((x, y), fill=(PAPER[0] + v, PAPER[1] + v, PAPER[2] + v, 255))
for k in range(0, H, 96):  # faint craft-mat lines
    _pd.line([(0, k), (W, k)], fill=(225, 210, 185, 255), width=2)
DARK = Image.new("RGBA", (W, H), (28, 22, 18, 255))


def draw_eye(d, cx, cy, r, iris, kind):
    if kind == "big":  # squid: dark eye, huge pupil, silver ring
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(30, 32, 40, 255))
        d.ellipse([cx - r * 0.82, cy - r * 0.82, cx + r * 0.82, cy + r * 0.82], fill=iris + (255,))
        d.ellipse([cx - r * 0.62, cy - r * 0.62, cx + r * 0.62, cy + r * 0.62], fill=(8, 8, 12, 255))
    else:
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(250, 248, 242, 255) if kind == "round" else (90, 70, 60, 255))
        ir = r * (0.55 if kind == "round" else 0.7)
        d.ellipse([cx - ir, cy - ir, cx + ir, cy + ir], fill=iris + (255,))
        for a in range(0, 360, 20):  # iris lines
            ang = math.radians(a)
            d.line([(cx + ir * 0.45 * math.cos(ang), cy + ir * 0.45 * math.sin(ang)),
                    (cx + ir * 0.95 * math.cos(ang), cy + ir * 0.95 * math.sin(ang))],
                   fill=tuple(max(0, c - 35) for c in iris) + (255,), width=max(1, int(r / 30)))
        pr = ir * 0.5
        if kind == "oval":
            d.ellipse([cx - pr * 1.3, cy - pr * 0.6, cx + pr * 1.3, cy + pr * 0.6], fill=(10, 10, 12, 255))
        else:
            d.ellipse([cx - pr, cy - pr, cx + pr, cy + pr], fill=(10, 10, 12, 255))
    hr = r * 0.16
    d.ellipse([cx - r * 0.35 - hr, cy - r * 0.38 - hr, cx - r * 0.35 + hr, cy - r * 0.38 + hr], fill=(255, 255, 255, 230))


def draw_ball(d, cx, cy, r):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(232, 110, 40, 255))
    lw = max(3, int(r / 22)); c = (40, 25, 20, 255)
    d.line([(cx - r, cy), (cx + r, cy)], fill=c, width=lw)
    d.line([(cx, cy - r), (cx, cy + r)], fill=c, width=lw)
    d.arc([cx - r * 1.55, cy - r, cx - r * 0.45, cy + r], -70, 70, fill=c, width=lw)
    d.arc([cx + r * 0.45, cy - r, cx + r * 1.55, cy + r], 110, 250, fill=c, width=lw)


def stage_at(t):
    return max([0] + [i for i, e in enumerate(EYES) if e[5] <= t])


def scale_at(t):
    if t >= T_LOOP:
        return S3 + (S1 - S3) * ease((t - T_LOOP) / 1.2)
    if t >= T_BALL:
        return S2 + (S3 - S2) * ease((t - T_BALL) / 0.8)
    if t >= EYES[3][5]:
        return S1 + (S2 - S1) * ease((t - EYES[3][5]) / 1.0)
    return S1


def items_at(t):
    """(kind, index, diameter cm, appear 0..1) shown in the row, left to right."""
    if t >= T_LOOP:
        return [("eye", 0, EYES[0][1], 1.0)]
    if t >= T_BALL:
        return [("eye", 3, EYES[3][1], 1.0), ("ball", -1, BALL_CM, ease((t - T_BALL) / 0.6))]
    i = stage_at(t)
    return [("eye", k, EYES[k][1], ease((t - EYES[k][5]) / 0.5) if k else 1.0) for k in range(i + 1)]


def layout(items, s):
    gap = 60
    ws = [it[2] * s * (0.3 + 0.7 * it[3]) for it in items]
    total = sum(ws) + gap * (len(ws) - 1)
    x = W / 2 - total / 2; out = []
    for w in ws:
        out.append((x + w / 2, w / 2)); x += w + gap
    return out


def tape(img, s):
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([20, TAPE_Y, W - 20, TAPE_Y + 64], 10, fill=(250, 214, 70, 255), outline=(200, 160, 40, 255), width=3)
    px_in = s * 2.54
    x0 = 50; k = 0
    while x0 + k * px_in / 4 < W - 30:
        x = x0 + k * px_in / 4
        big = k % 4 == 0
        d.line([(x, TAPE_Y), (x, TAPE_Y + (30 if big else 14))], fill=(60, 45, 20, 255), width=3 if big else 2)
        if big and k:
            paste(img, text_img([f"{k // 4}"], 24, [(60, 45, 20)], 0), x, TAPE_Y + 46)
        k += 1
    paste(img, text_img(["in"], 22, [(60, 45, 20)], 0), 36, TAPE_Y + 46)


def frame_at(t):
    s = scale_at(t)
    its = items_at(t)
    pos = layout(its, s)
    fade = 1 - ease((t - T_LOOP) / 0.5) if T_LOOP <= t < T_LOOP + 0.5 else 1.0
    under = DARK.copy(); ud = ImageDraw.Draw(under)
    mask = Image.new("L", (W, H), 255); md = ImageDraw.Draw(mask)
    ball = None
    for (kind, k, cm, ap), (cx, r) in zip(its, pos):
        cy = SHELF - r
        if kind == "ball":
            ball = (cx, cy, r, ap)  # the ball sits ON the paper, not in a hole
            continue
        _, _, _, iris, ek, _ = EYES[k]
        draw_eye(ud, cx, cy, r, iris, ek)
        hr = r + max(10, r * 0.12)
        md.ellipse([cx - hr, cy - hr, cx + hr, cy + hr], fill=0)
    paper = PAPER_BG.copy(); paper.putalpha(mask)
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh.putalpha(mask.point(lambda v: int(v * 0.7)))
    sh = sh.transform(sh.size, Image.AFFINE, (1, 0, -14, 0, 1, -16)).filter(ImageFilter.GaussianBlur(9))
    under.alpha_composite(sh)
    under.alpha_composite(paper)
    img = under
    if ball:
        cx, cy, r, ap = ball
        roll = (1 - ap) * 700
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        ld.ellipse([cx + roll - r * 0.9, SHELF - 10, cx + roll + r * 0.9, SHELF + 14], fill=(90, 70, 50, 90))
        draw_ball(ld, cx + roll, cy, r)
        lay = lay.rotate(-(1 - ap) * 160, center=(cx + roll, cy))
        img.alpha_composite(lay)
    tape(img, s)
    # small labels under each item
    for (kind, k, cm, ap), (cx, r) in zip(its, pos):
        lab = "~9.4 in" if kind == "ball" else EYES[k][2].split(" |")[0]
        if ap > 0.6:
            paste(img, text_img([lab], 30 if r > 40 else 24, [WHITE], 5), cx, SHELF + 34, 1.0, fade)
    # titles
    i = stage_at(t)
    if t < EYES[1][5] or t >= T_LOOP:
        title(img, ["WHO HAS THE", "BIGGEST EYES?"], t if t < EYES[1][5] else t - T_LOOP, [WHITE, YELLOW], y=330, size=104)
    elif t >= T_BALL:
        title(img, ["ITS EYE IS BIGGER", "THAN A BASKETBALL!"], t - T_BALL - 0.4, [WHITE, YELLOW], y=330, size=88)
    elif T_DEEP <= t < EYES[3][5]:
        title(img, ["BUT IN THE", "DEEP SEA..."], t - T_DEEP, [WHITE, YELLOW], y=330, size=104)
    else:
        name, cm, lab = EYES[i][0], EYES[i][1], EYES[i][2]
        title(img, name, t - EYES[i][5], [WHITE, YELLOW] if len(name) > 1 else [YELLOW], y=330, size=104)
        paste(img, text_img([lab], 50, [WHITE], 7), W / 2, 480 if len(name) > 1 else 430)
        sub = {1: "Biggest eyes on land", 2: "Biggest eyes of any living vertebrate"}.get(i)
        if sub and t - EYES[i][5] > 0.8:
            paste(img, text_img([sub], 36, [INK], 0), W / 2, 540 if len(name) > 1 else 495)
    paste(img, text_img(["Eye diameter; sizes vary. Squid = record specimen"], 26, [INK], 0), W / 2, 1440)
    return img.convert("RGB")


TICKER = ("COLOSSAL SQUID EYE: ~11 IN   •   BASKETBALL: ~9.4 IN   •   BLUE WHALE EYE: ~4.3 IN   •   "
          "OSTRICH EYE: ~2 IN   •   HUMAN EYE: ~1 IN")


def make_thumb(path):
    big = Image.new("RGBA", (700, 700), (0, 0, 0, 0)); draw_eye(ImageDraw.Draw(big), 350, 350, 330, EYES[3][3], "big")
    bl = Image.new("RGBA", (700, 700), (0, 0, 0, 0)); draw_ball(ImageDraw.Draw(bl), 350, 350, 293)
    bg = PAPER_BG.copy()
    return thumbnail(path, "BIGGEST EYES ON EARTH", ["SQUID EYE VS", "BASKETBALL?"],
                     [big.crop(big.getbbox()), bl.crop(bl.getbbox())], bg=None)


if __name__ == "__main__":
    th = make_thumb(f"{B}/thumbnail.jpg")
    full = hook_open(news_wrap(frame_at, TICKER), T_BALL + 1.2, None, PEEK)
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.05, 0.6, 1.25, 1.6, 3.4, 6.6, 9.4, 12.0, 15.0, 17.6, 18.8, 21.0, 23.9]
        ims = [full(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(full, DUR + PEEK, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    print("done")
