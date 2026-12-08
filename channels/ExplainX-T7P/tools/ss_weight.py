"""ScaleScope #28: Heaviest land animals (a balance scale: how many people balance each animal? then a crowd twist).
Usage: python3 -I ss_weight.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from fluent import icon

B = sys.argv[1]
DUR = 28.0
YELLOW, WHITE, GREY = (255, 204, 0), (255, 255, 255), (165, 150, 175)
PERSON_KG = 80
random.seed(28)

# name lines, kg, label, Fluent icon, stage time, people shown  -- sources in the plan
ANIMALS = [
    (["HIPPO"], 1500, "~1.5 t | ~3,300 lb", "Hippopotamus", 2.0, 19),
    (["WHITE", "RHINO"], 2300, "~2.3 t | ~5,000 lb", "Rhinoceros", 6.0, 29),
    (["AFRICAN", "ELEPHANT"], 6000, "~6 t | ~13,000 lb", "Elephant", 10.0, 75),
]
DINO = (["PATAGOTITAN"], 57000, "~57 t (est.) | ~125,000 lb", "Sauropod", 15.6)
T_AGO, T_CROWD, T_ANSWER, T_LOOP = 14.0, 18.2, 21.8, 25.6
CROWD_N = 700
PIVOT = (540, 1020)
ARM, HANG, PAN_W = 390, 210, 320
MAXA = 0.2

ICONS = {a[3]: icon(a[3], 420) for a in ANIMALS + [DINO]}
ICONS["p"] = icon("Person standing", 120)
PSMALL = ICONS["p"].resize((26, int(26 * ICONS["p"].height / ICONS["p"].width)), Image.LANCZOS)
BG = grad([(0, hexc("#1a0c2c")), (0.6, hexc("#2c1238")), (1, hexc("#0c0612"))]).convert("RGBA")
glow(BG, 540, 1150, 420, (255, 140, 60), 160, 90)
_d = ImageDraw.Draw(BG)
for x, y, b in [(random.randint(0, W), random.randint(0, 900), random.random()) for _ in range(70)]:
    v = int(40 + 80 * b); _d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(v, v - 10, v + 30, 255))
CROWD_COL = [(242, 166, 90), (120, 200, 255), (255, 120, 150), (150, 230, 150), (255, 220, 120), (200, 160, 255)]
CROWD = [random.choice(CROWD_COL) for _ in range(CROWD_N)]


def stage_at(t):
    return max([-1] + [i for i, a in enumerate(ANIMALS) if a[4] <= t])


def people_at(t):
    """People on the left pan (counts up after each animal lands)."""
    i = stage_at(t)
    if i < 0 or t >= T_LOOP:
        return 1
    prev = ANIMALS[i - 1][5] if i > 0 else 1
    p = ease((t - ANIMALS[i][4] - 0.6) / 2.0)
    return int(round(prev + (ANIMALS[i][5] - prev) * p))


def animal_on_pan(t):
    """(animal tuple, landing progress 0..1, leaving progress 0..1) on the right pan."""
    if t >= T_LOOP or t < ANIMALS[0][4]:
        return None, 0, 0
    if t >= DINO[4]:
        return DINO, ease((t - DINO[4]) / 0.35), 0
    i = stage_at(t)
    a = ANIMALS[i]
    nxt = ANIMALS[i + 1][4] if i + 1 < len(ANIMALS) else DINO[4]
    return a, ease((t - a[4]) / 0.35), ease((t - (nxt - 0.4)) / 0.4)


def angle_at(t):
    a, land, leave = animal_on_pan(t)
    left = people_at(t) * PERSON_KG
    right = (a[1] if a else 0) * land * (1 - leave)
    target = MAXA * math.tanh(3 * (right - left) / max(right, left, 1))
    if a is DINO:
        target = MAXA * 1.25  # it slams down
    wob = 0.03 * math.sin(t * 9) * math.exp(-4 * ((t - (a[4] if a else 0)) % 4))
    return target + wob


def pans(ang):
    px, py = PIVOT
    lx, ly = px - ARM * math.cos(ang), py - ARM * math.sin(ang)
    rx, ry = px + ARM * math.cos(ang), py + ARM * math.sin(ang)
    return (lx, ly), (rx, ry)


def draw_scale(img, t):
    d = ImageDraw.Draw(img)
    ang = angle_at(t)
    (lx, ly), (rx, ry) = pans(ang)
    px, py = PIVOT
    d.polygon([(px, py), (px - 110, py + 360), (px + 110, py + 360)], fill=(70, 50, 90, 255))
    d.rounded_rectangle([px - 200, py + 350, px + 200, py + 385], 14, fill=(95, 70, 120, 255))
    for ex, ey in ((lx, ly), (rx, ry)):  # strings + pan
        cy = ey + HANG
        d.line([(ex, ey), (ex - PAN_W / 2, cy)], fill=(210, 200, 220, 255), width=4)
        d.line([(ex, ey), (ex + PAN_W / 2, cy)], fill=(210, 200, 220, 255), width=4)
        d.chord([ex - PAN_W / 2, cy - 36, ex + PAN_W / 2, cy + 36], 0, 180, fill=(255, 204, 0, 255))
        d.rectangle([ex - PAN_W / 2, cy - 4, ex + PAN_W / 2, cy + 4], fill=(255, 225, 90, 255))
    d.line([(lx, ly), (rx, ry)], fill=(235, 225, 245, 255), width=16)
    d.ellipse([px - 22, py - 22, px + 22, py + 22], fill=(255, 204, 0, 255))
    return (lx, ly + HANG), (rx, ry + HANG)


def draw_people(img, base, n):
    bx, by = base
    if n <= 1:
        im = ICONS["p"]
        img.alpha_composite(im, (int(bx - im.width / 2), int(by - im.height)))
        return
    cols = 10
    for k in range(n):
        r, c = divmod(k, cols)
        x = bx - cols * 28 / 2 + c * 28 + (14 if r % 2 else 0) - 7
        y = by - (r + 1) * 34
        img.alpha_composite(PSMALL, (int(x), int(y)))


def draw_animal(img, base, a, land, leave):
    bx, by = base
    im = ICONS[a[3]]
    w = 470 if a is DINO else 270
    im = im.resize((w, int(im.height * w / im.width)), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT)
    y = by - im.height - (1 - land) * 500
    x = bx - im.width / 2 + leave * 700
    if a is DINO:
        x = min(x, W - im.width + 40)
    img.alpha_composite(im, (int(x), int(y)))


def scale_frame(t):
    img = BG.copy()
    lb, rb = draw_scale(img, t)
    draw_people(img, lb, people_at(t))
    a, land, leave = animal_on_pan(t)
    if a:
        draw_animal(img, rb, a, land, leave)
    i = stage_at(t)
    if t < ANIMALS[0][4] or t >= T_LOOP:
        title(img, ["HOW MANY PEOPLE", "TO BALANCE IT?"], t if t < T_LOOP else t - T_LOOP, [WHITE, YELLOW], y=320, size=100)
        paste(img, text_img(["1 PERSON = ~175 lb | ~80 kg"], 40, [WHITE], 6), W / 2, 500)
    elif a is DINO:
        tt = t - DINO[4]
        title(img, DINO[0], tt, [YELLOW], y=300, size=104)
        paste(img, text_img([DINO[2]], 44, [WHITE], 7), W / 2, 410)
        if tt > 0.9:
            paste(img, text_img(["TOO HEAVY!"], 90, [(255, 90, 90)], 10), W / 2, 560, 0.6 + 0.4 * back((tt - 0.9) / 0.3))
    elif T_AGO <= t < DINO[4]:
        title(img, ["BUT MILLIONS OF", "YEARS AGO..."], t - T_AGO, [WHITE, YELLOW], y=320, size=100)
    else:
        name, kg, lab, ic, ts, n = ANIMALS[i]
        title(img, name, t - ts, [WHITE, YELLOW] if len(name) > 1 else [YELLOW], y=300, size=100)
        paste(img, text_img([lab], 48, [WHITE], 7), W / 2, 470 if len(name) > 1 else 410)
        p = people_at(t)
        done = p >= n
        if p > 1:
            paste(img, text_img([f"= {'~' if done else ''}{p} PEOPLE"], 96 if done else 84, [YELLOW], 10), W / 2, 610,
              1.0 + (0.12 * (1 - ease((t - ts - 2.6) / 0.3)) if done else 0))
    return img


def person(d, x, y, s, col):
    d.ellipse([x - s * 0.22, y - s, x + s * 0.22, y - s * 0.56], fill=col + (255,))
    d.rounded_rectangle([x - s * 0.3, y - s * 0.52, x + s * 0.3, y], s * 0.14, fill=col + (255,))


def crowd_frame(t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    cols, sx, sy = 28, 36, 33
    n = int(CROWD_N * ease(t / 3.2)) if t < 3.4 else CROWD_N
    for k in range(n):
        r, c = divmod(k, cols)
        x = 540 - cols * sx / 2 + sx / 2 + c * sx + (sx / 2 if r % 2 else 0) - sx / 4
        y = 1380 - r * sy
        person(d, x, y, 30, CROWD[k])
    dino = ICONS["Sauropod"]
    if t >= T_ANSWER - T_CROWD:  # the dinosaur glides over the crowd it weighs as much as
        p = ease((t - (T_ANSWER - T_CROWD)) / 0.8)
        dd = dino.resize((560, int(dino.height * 560 / dino.width)), Image.LANCZOS).transpose(Image.FLIP_LEFT_RIGHT)
        glow(img, 540, 900, 300, (255, 160, 80), 120, int(120 * p))
        paste(img, dd, 540, 900, 0.7 + 0.3 * p, p)
    if t < T_ANSWER - T_CROWD:
        paste(img, text_img(["1 PATAGOTITAN ="], 76, [WHITE], 9), W / 2, 300)
        paste(img, text_img([f"{n} PEOPLE"], 130, [YELLOW], 12), W / 2, 450)
    else:
        title(img, ["AS HEAVY AS", "~700 PEOPLE!"], t - (T_ANSWER - T_CROWD), [WHITE, YELLOW], y=320, size=110)
        if t - (T_ANSWER - T_CROWD) > 1.0:
            paste(img, text_img(["(or about 9-10 elephants)"], 46, [WHITE], 6), W / 2, 500)
    return img


def frame_at(t):
    f = crowd_frame(t - T_CROWD) if T_CROWD <= t < T_LOOP else scale_frame(t)
    paste(f, text_img(["Typical adult males; dinosaur weight is an estimate"], 26, [GREY], 0), W / 2, 1480)
    return f.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 2.5, 4.9, 7.0, 9.2, 12.8, 14.6, 16.8, 19.5, 22.0, 24.5, 27.9]
        ims = [frame_at(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.8)
    print("done")
