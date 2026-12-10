"""ScaleScope #30: Tallest animals vs a school bus (blueprint height chart + an elevator that rides up to each head).
Giraffe, ostrich and the bus are drawn here; human and elephant are Fluent Emoji (MIT).
Usage: python3 -I ss_tallest.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from fluent import icon
from ss_news import hook_open
PEEK = 1.2  # hook: open on the payoff (10 Dec audit)

B = sys.argv[1]
DUR = 28.0
YELLOW, WHITE, LINE = (255, 204, 0), (255, 255, 255), (190, 220, 255)
GY, U = 1440, 46          # ground line y, pixels per foot (one grid square = 1 ft)
SHAFT_X0, SHAFT_X1 = 40, 190
HUMAN_X, STAR_X = 300, 660
random.seed(30)

HUMAN_FT = 5.75
# name lines, height ft, label, kind, stage time   -- sources in the plan
STAGES = [
    (["OSTRICH"], 9.0, "up to ~9 ft | 2.75 m", "ostrich", 2.0),
    (["SCHOOL BUS"], 10.5, "~10.5 ft | ~3.2 m", "bus", 5.6),
    (["AFRICAN", "ELEPHANT"], 10.5, "~10.5 ft | 3.2 m (at the shoulder)", "elephant", 9.2),
    (["GIRAFFE"], 18.0, "up to ~18 ft | 5.5 m", "giraffe", 12.8),
]
T_TWIST, T_LOOP = 19.6, 25.6
NECK_FT = 6.0
NECK_BASE_FT = 10.6

ELEPHANT = icon("Elephant", 600)
PERSON = icon("Person standing", 150)


def blueprint():
    bg = grad([(0, hexc("#0b3f86")), (1, hexc("#06234f"))]).convert("RGBA")
    lay = Image.new("RGBA", bg.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for k in range(0, 40):
        y = GY - k * U
        d.line([(0, y), (W, y)], fill=(255, 255, 255, 34 if k % 5 else 60), width=2 if k % 5 else 3)
    x = SHAFT_X1
    while x < W:
        d.line([(x, 0), (x, H)], fill=(255, 255, 255, 34), width=2); x += U
    bg.alpha_composite(lay)
    d = ImageDraw.Draw(bg)
    d.rectangle([0, GY, W, H], fill=(5, 26, 60, 255))
    d.line([(0, GY), (W, GY)], fill=LINE + (255,), width=5)
    # elevator shaft with feet marks
    d.rectangle([SHAFT_X0, 470, SHAFT_X1, GY], fill=(6, 30, 70, 255), outline=LINE + (255,), width=4)
    for k in range(0, 21):
        y = GY - k * U
        d.line([(SHAFT_X1, y), (SHAFT_X1 + (26 if k % 2 == 0 else 14), y)], fill=LINE + (255,), width=3)
        if k % 2 == 0 and k > 0:
            paste(bg, text_img([f"{k} ft"], 24, [LINE], 0), SHAFT_X1 + 62, y)
    return bg


BG = blueprint()


def fy(ft):
    return GY - ft * U


def fmt_ft(h):
    inch = int(round(h * 12))
    return f"{inch // 12}' {inch % 12}\""


# ---------- drawn shapes ----------
def draw_giraffe(img, x, alpha=255, neck_hi=0.0):
    """Side view, facing right, ground at GY, 18 ft to the top of the horns. x = body centre."""
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    col = (242, 181, 68, 255)
    P = lambda dx, ft: (x + dx * U, fy(ft))
    for dx in (-2.6, -1.9, 1.6, 2.3):  # legs
        d.rounded_rectangle([x + dx * U - 0.3 * U, fy(7.6), x + dx * U + 0.3 * U, GY], 0.2 * U, fill=col)
        d.rectangle([x + dx * U - 0.33 * U, GY - 0.45 * U, x + dx * U + 0.33 * U, GY], fill=(90, 55, 25, 255))
    d.polygon([P(-3.2, 9.4), P(-1, 10.0), P(2.8, 11.2), P(3.0, 8.2), P(-3.0, 7.2)], fill=col)  # body
    d.ellipse([x - 3.5 * U, fy(9.6), x - 2.2 * U, fy(7.1)], fill=col)
    d.line([P(-3.3, 9.0), P(-4.0, 6.6)], fill=col, width=int(0.18 * U))  # tail
    d.ellipse([x - 4.25 * U, fy(6.9), x - 3.75 * U, fy(6.1)], fill=(90, 55, 25, 255))
    neck = [P(1.3, 10.6), P(3.0, 10.6), P(4.9, 16.4), P(4.1, 16.6)]
    d.polygon(neck, fill=col)
    d.polygon([P(3.9, 16.3), P(4.6, 17.3), P(6.4, 16.6), P(6.6, 16.0), P(4.8, 15.8)], fill=col)  # head
    d.ellipse([x + 6.1 * U, fy(16.6), x + 6.8 * U, fy(15.9)], fill=(220, 150, 60, 255))  # muzzle
    for dx in (4.4, 4.9):  # ossicones
        d.line([P(dx, 17.0), P(dx - 0.1, 17.8)], fill=col, width=int(0.2 * U))
        d.ellipse([x + (dx - 0.1) * U - 0.18 * U, fy(18.0), x + (dx - 0.1) * U + 0.18 * U, fy(17.65)], fill=(90, 55, 25, 255))
    d.polygon([P(4.0, 16.9), P(3.4, 17.2), P(3.9, 16.6)], fill=col)  # ear
    mask = lay.getchannel("A")
    spots = Image.new("RGBA", img.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(spots)
    rnd = random.Random(7)
    for _ in range(140):
        sx = x + rnd.uniform(-4, 7) * U; sy = fy(rnd.uniform(7, 17))
        r = rnd.uniform(0.25, 0.5) * U
        sd.regular_polygon((sx, sy, r), rnd.choice([5, 6]), rotation=rnd.uniform(0, 60), fill=(168, 102, 42, 255))
    spots.putalpha(Image.composite(spots.getchannel("A"), Image.new("L", img.size, 0), mask))
    lay.alpha_composite(spots)
    d = ImageDraw.Draw(lay)
    d.ellipse([x + 5.0 * U - 6, fy(16.75) - 6, x + 5.0 * U + 6, fy(16.75) + 6], fill=(30, 20, 10, 255))  # eye
    if neck_hi > 0:  # glow the neck for the twist
        nl = Image.new("RGBA", img.size, (0, 0, 0, 0)); ImageDraw.Draw(nl).polygon(neck, fill=YELLOW + (int(200 * neck_hi),))
        lay.alpha_composite(nl)
    if alpha < 255:
        lay.putalpha(lay.getchannel("A").point(lambda v: v * alpha // 255))
    img.alpha_composite(lay)


def draw_ostrich(img, x, alpha=255):
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    leg, dark = (232, 160, 150, 255), (40, 38, 44, 255)
    for dx, kx in ((-0.4, -0.1), (0.4, 0.7)):
        d.line([(x + dx * U, fy(4.6)), (x + kx * U, fy(2.4)), (x + dx * U, GY)], fill=leg, width=int(0.28 * U), joint="curve")
        d.ellipse([x + dx * U - 0.4 * U, GY - 0.25 * U, x + dx * U + 0.5 * U, GY + 0.05 * U], fill=leg)
    d.ellipse([x - 2.2 * U, fy(6.4), x + 1.6 * U, fy(4.0)], fill=dark)  # body
    d.polygon([(x - 2.1 * U, fy(5.6)), (x - 3.0 * U, fy(6.3)), (x - 2.6 * U, fy(5.0))], fill=(240, 240, 240, 255))  # tail plume
    d.ellipse([x - 1.6 * U, fy(6.0), x + 0.4 * U, fy(4.6)], fill=(60, 58, 66, 255))  # wing
    d.line([(x + 1.0 * U, fy(5.9)), (x + 1.5 * U, fy(8.3))], fill=leg, width=int(0.32 * U))  # neck
    d.ellipse([x + 1.15 * U, fy(9.0), x + 1.95 * U, fy(8.25)], fill=leg)  # head
    d.polygon([(x + 1.85 * U, fy(8.75)), (x + 2.5 * U, fy(8.6)), (x + 1.85 * U, fy(8.45))], fill=(245, 190, 120, 255))
    d.ellipse([x + 1.6 * U - 5, fy(8.7) - 5, x + 1.6 * U + 5, fy(8.7) + 5], fill=(20, 20, 20, 255))
    if alpha < 255:
        lay.putalpha(lay.getchannel("A").point(lambda v: v * alpha // 255))
    img.alpha_composite(lay)


def draw_bus(img, x, alpha=255):
    """Front view of a yellow school bus, ~8 ft wide, ~10.5 ft tall."""
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    w = 8 * U; x0, x1 = x - w / 2, x + w / 2
    yel = (255, 196, 20, 255)
    for wx in (x0 + 0.6 * U, x1 - 1.6 * U):  # tyres
        d.rounded_rectangle([wx, fy(1.3), wx + 1.0 * U, GY], 10, fill=(25, 25, 30, 255))
    d.rounded_rectangle([x0, fy(10.5), x1, fy(1.0)], 0.6 * U, fill=yel)
    d.rectangle([x0 + 0.4 * U, fy(9.9), x1 - 0.4 * U, fy(9.0)], fill=(20, 20, 25, 255))
    paste(lay, text_img(["SCHOOL BUS"], int(0.62 * U), [YELLOW], 0), x, fy(9.45))
    for k, c in enumerate([(255, 70, 60), (255, 150, 40), (255, 150, 40), (255, 70, 60)]):  # roof lights
        lx = [x0 + 0.5 * U, x0 + 1.5 * U, x1 - 1.5 * U, x1 - 0.5 * U][k]
        d.ellipse([lx - 0.3 * U, fy(10.3) - 0.3 * U, lx + 0.3 * U, fy(10.3) + 0.3 * U], fill=c + (255,))
    d.rounded_rectangle([x0 + 0.5 * U, fy(8.6), x - 0.1 * U, fy(5.6)], 12, fill=(40, 70, 110, 255))  # windshield
    d.rounded_rectangle([x + 0.1 * U, fy(8.6), x1 - 0.5 * U, fy(5.6)], 12, fill=(40, 70, 110, 255))
    d.polygon([(x0 + 0.9 * U, fy(8.4)), (x0 + 1.6 * U, fy(8.4)), (x0 + 0.9 * U, fy(6.8))], fill=(120, 160, 200, 255))
    d.rectangle([x - 1.6 * U, fy(4.6), x + 1.6 * U, fy(2.8)], fill=(30, 30, 35, 255))  # grille
    for k in range(5):
        d.line([(x - 1.4 * U, fy(4.4 - k * 0.35)), (x + 1.4 * U, fy(4.4 - k * 0.35))], fill=(90, 90, 95, 255), width=4)
    for lx in (x0 + 1.0 * U, x1 - 1.0 * U):  # headlights
        d.ellipse([lx - 0.45 * U, fy(4.2), lx + 0.45 * U, fy(3.3)], fill=(255, 250, 220, 255))
    d.rounded_rectangle([x0 - 0.2 * U, fy(2.2), x1 + 0.2 * U, fy(1.2)], 8, fill=(25, 25, 30, 255))  # bumper
    for mx in (x0 - 0.5 * U, x1 + 0.1 * U):  # mirrors
        d.rounded_rectangle([mx, fy(7.6), mx + 0.4 * U, fy(6.4)], 6, fill=(25, 25, 30, 255))
    if alpha < 255:
        lay.putalpha(lay.getchannel("A").point(lambda v: v * alpha // 255))
    img.alpha_composite(lay)


def draw_icon(img, im, x, ft, alpha=1.0, flip=False):
    h = int(ft * U); w = int(im.width * h / im.height)
    im = im.resize((w, h), Image.LANCZOS)
    if flip:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    paste(img, im, x, GY - h / 2, 1.0, alpha)


# ---------- timeline ----------
def stage_at(t):
    return max([-1] + [i for i, s in enumerate(STAGES) if s[4] <= t])


def car_ft(t):
    """Height the elevator rides at."""
    if t >= T_LOOP:
        return 18.0 + (HUMAN_FT - 18.0) * ease((t - T_LOOP) / 1.6)
    if t >= T_TWIST:
        p = ease((t - T_TWIST - 0.3) / 1.0)
        return 18.0 + (NECK_BASE_FT - 18.0) * p * 0  # stays at the top; bracket shows the neck
    i = stage_at(t)
    prev = HUMAN_FT if i <= 0 else STAGES[i - 1][1]
    if i < 0:
        return HUMAN_FT
    dur = 2.6 if STAGES[i][3] == "giraffe" else 0.9
    return prev + (STAGES[i][1] - prev) * ease((t - STAGES[i][4]) / dur)


def draw_car(img, ft, label=None):
    d = ImageDraw.Draw(img)
    y = fy(ft)
    d.line([((SHAFT_X0 + SHAFT_X1) / 2, 470), ((SHAFT_X0 + SHAFT_X1) / 2, y - 120)], fill=(150, 170, 200, 255), width=4)
    d.rounded_rectangle([SHAFT_X0 + 10, y - 120, SHAFT_X1 - 10, y], 12, fill=(230, 236, 245, 255), outline=YELLOW + (255,), width=5)
    d.line([((SHAFT_X0 + SHAFT_X1) / 2, y - 105), ((SHAFT_X0 + SHAFT_X1) / 2, y - 6)], fill=(150, 160, 175, 255), width=3)
    d.rounded_rectangle([SHAFT_X0 + 2, y - 170, SHAFT_X1 - 2, y - 126], 8, fill=(15, 15, 20, 255))
    paste(img, text_img([label or fmt_ft(ft)], 30, [(255, 170, 40)], 0), (SHAFT_X0 + SHAFT_X1) / 2, y - 148)


def dashed(img, ft, x1, col, tag=None, alpha=255):
    d = ImageDraw.Draw(img); y = fy(ft); x = SHAFT_X1
    while x < x1:
        d.line([(x, y), (min(x + 22, x1), y)], fill=col + (alpha,), width=4); x += 36
    return (tag, x1 - 110, y - 22, alpha) if tag else None


def draw_tags(img, tags):
    for tag, x, y, alpha in tags:
        paste(img, text_img([tag], 26, [LINE], 5), x, y, 1.0, alpha / 255)


def frame_at(t):
    img = BG.copy()
    i = stage_at(t) if t < T_LOOP else -1
    fade = 1 - ease((t - T_LOOP) / 0.8) if t >= T_LOOP else 1.0
    # marks of earlier heights
    tags = []
    if 0 < i or t >= T_LOOP:
        for k in range(0, (i if t < T_LOOP else len(STAGES) - 1)):
            if STAGES[k][3] == "elephant":
                continue
            tg = dashed(img, STAGES[k][1], 1050, LINE, f"{' '.join(STAGES[k][0]).title()}  {fmt_ft(STAGES[k][1])}", int(200 * fade))
            if not (T_TWIST <= t < T_LOOP):
                tags.append(tg)
    # the star of this stage
    star = STAGES[i] if i >= 0 else (STAGES[-1] if t >= T_LOOP else None)
    if star:
        ts = star[4]
        a = int(255 * min(1, (t - ts) / 0.35) * fade) if t < T_LOOP else int(255 * fade)
        kind = star[3]
        if kind == "giraffe":
            draw_giraffe(img, STAR_X - 60, a, ease((t - T_TWIST) / 0.5) if T_TWIST <= t < T_LOOP else 0)
        elif kind == "ostrich":
            draw_ostrich(img, STAR_X, a)
        elif kind == "bus":
            draw_bus(img, STAR_X + 40, a)
        elif kind == "elephant":
            draw_bus(img, STAR_X + 40, int(70 * fade))  # ghost bus behind: same height
            draw_icon(img, ELEPHANT, STAR_X + 90, 11.2, a / 255, flip=True)
    draw_icon(img, PERSON, HUMAN_X, HUMAN_FT)
    # elevator + line to the head
    cf = car_ft(t)
    if T_TWIST <= t < T_LOOP:  # neck bracket next to the giraffe, and you beside it
        p = ease((t - T_TWIST - 0.4) / 0.6)
        bx = STAR_X + 5.6 * U
        d = ImageDraw.Draw(img)
        y0, y1 = fy(NECK_BASE_FT), fy(NECK_BASE_FT + NECK_FT * p)
        d.line([(bx, y0), (bx, y1)], fill=YELLOW + (255,), width=6)
        for yy in (y0, y1):
            d.line([(bx - 18, yy), (bx + 18, yy)], fill=YELLOW + (255,), width=6)
        if p > 0.95:
            paste(img, text_img(["NECK", "~6 ft"], 40, [YELLOW, YELLOW], 6), bx + 4, y0 + 70)
        # human bracket at the same size, for the comparison
        hx = HUMAN_X + 70
        d.line([(hx, GY), (hx, fy(HUMAN_FT))], fill=WHITE + (255,), width=5)
        for yy in (GY, fy(HUMAN_FT)):
            d.line([(hx - 14, yy), (hx + 14, yy)], fill=WHITE + (255,), width=5)
        paste(img, text_img(["YOU", "5' 9\""], 30, [WHITE, WHITE], 5), hx + 60, fy(HUMAN_FT) + 50)
    elif star and t < T_LOOP:
        dashed(img, cf, STAR_X + (40 if star[3] != "giraffe" else 230), YELLOW)
    draw_tags(img, tags)
    draw_car(img, cf)
    # text
    if t < STAGES[0][4] or t >= T_LOOP:
        title(img, ["HOW TALL IS THE", "TALLEST ANIMAL?"], t if t < STAGES[0][4] else t - T_LOOP, [WHITE, YELLOW], y=320, size=100)
    elif t >= T_TWIST:
        title(img, ["ITS NECK ALONE IS", "TALLER THAN YOU!"], t - T_TWIST, [WHITE, YELLOW], y=320, size=96)
    else:
        name, ft, lab, kind, ts = STAGES[i]
        if kind == "elephant" and t - ts > 1.6:
            title(img, ["AS TALL AS", "A SCHOOL BUS!"], t - ts - 1.6, [WHITE, YELLOW], y=320, size=100)
        else:
            title(img, name, t - ts, [WHITE, YELLOW] if len(name) > 1 else [YELLOW], y=320, size=104)
            paste(img, text_img([lab], 44 if len(lab) < 26 else 36, [WHITE], 6), W / 2, 470 if len(name) > 1 else 420)
    paste(img, text_img(["1 square = 1 ft. Typical adult males; sizes vary"], 26, [LINE], 0), W / 2, 1500)
    return img.convert("RGB")


if __name__ == "__main__":
    full = hook_open(frame_at, T_TWIST + 1.6, None, PEEK)
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.05, 0.8, 1.6, 3.2, 6.8, 9.6, 11.6, 13.6, 16.5, 19.0, 20.8, 23.5, 26.0]
        ims = [full(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(full, DUR + PEEK, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    print("done")
