"""ScaleScope #5: Biggest animals ever (length line-up on a measuring tape, then a weight twist).
Usage: python3 -I ss_animals.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from fluent import icon

B = sys.argv[1]
DUR = 28.0
YELLOW, WHITE, GREY = (255, 204, 0), (255, 255, 255), (150, 160, 175)
FT = 3.28084
random.seed(5)

# name lines, length m, label, Fluent icon, flip (face right)  -- sources in the plan
HUMAN = (["HUMAN"], 1.8, "~6 ft", "Person standing", False)
ANIMALS = [
    (["GREAT WHITE", "SHARK"], 6.1, "20 ft | 6 m", "Shark", True),
    (["AFRICAN", "ELEPHANT"], 7.0, "~23 ft | ~7 m", "Elephant", True),
    (["T. REX"], 12.3, "~40 ft | ~12 m (est.)", "T-rex", True),
    (["BLUE WHALE"], 29.9, "98 ft | 29.9 m", "Whale", True),
    (["ARGENTINOSAURUS"], 35.0, "~100-115 ft | 30-35 m (est.)", "Sauropod", False),
]
STAGE = [2.0, 4.6, 7.4, 10.6, 16.6]
T_WEIGHT, T_LOOP = 21.0, 25.6
GROUND = 1220
LEFT, RIGHT = 70, 1010
ICONS = {n[3]: icon(n[3], 600) for n in [HUMAN] + ANIMALS}
BG = grad([(0, hexc("#06121f")), (0.62, hexc("#0c2a3f")), (1, hexc("#04090f"))]).convert("RGBA")
_d = ImageDraw.Draw(BG)
for x, y, b in [(random.randint(0, W), random.randint(0, GROUND - 100), random.random()) for _ in range(90)]:
    v = int(40 + 90 * b); _d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(v, v + 20, v + 40, 255))


def stage_at(t):
    return max([-1] + [i for i, s in enumerate(STAGE) if s <= t])


def shown(i):
    """Human always, plus the previous and the current animal."""
    return [HUMAN] + ANIMALS[max(0, i - 1): i + 1] if i >= 0 else [HUMAN]


def fit_scale(i):
    items = shown(i)
    total = sum(a[1] for a in items) + 1.2 * (len(items) - 1)
    return min(620 / 1.8, (RIGHT - LEFT) / total)


def scale_at(t):
    if t >= T_LOOP:
        p = ease((t - T_LOOP) / 1.4)
        a, b = math.log(fit_scale(len(ANIMALS) - 1)), math.log(fit_scale(-1))
        return math.exp(a + (b - a) * p)
    i = stage_at(t)
    if i >= 0 and t - STAGE[i] < 0.9:
        a, b = math.log(fit_scale(i - 1)), math.log(fit_scale(i))
        return math.exp(a + (b - a) * ease((t - STAGE[i]) / 0.9))
    return fit_scale(i)


def draw_animal(img, a, x, s, alpha=1.0):
    im = ICONS[a[3]]
    if a is HUMAN:  # people are measured by height, animals by length
        h = max(4, int(a[1] * s)); w = max(2, int(im.width * h / im.height))
    else:
        w = max(4, int(a[1] * s)); h = max(4, int(im.height * w / im.width))
    im = im.resize((w, h), Image.LANCZOS)
    if a[4]:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if alpha < 1:
        im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    img.alpha_composite(im, (int(x), int(GROUND - h)))
    return w


def ruler(img, s, origin=LEFT):
    d = ImageDraw.Draw(img)
    d.rectangle([0, GROUND, W, GROUND + 70], fill=(255, 204, 0, 255))
    for step in (5, 10, 20, 50):
        if step / FT * s >= 26:
            break
    lab = next(m * step for m in (1, 2, 5, 10) if m * step / FT * s >= 90)
    k = 0
    while True:
        x = origin + k * step / FT * s
        if x > W:
            break
        big = (k * step) % lab == 0
        d.line([(x, GROUND), (x, GROUND + (38 if big else 20))], fill=(20, 20, 20, 255), width=4)
        if big and k > 0 and x < W - 50:
            paste(img, text_img([f"{k * step} ft"], 26, [(20, 20, 20)], 0), x, GROUND + 54)
        k += 1
    d.line([(origin, GROUND - 6), (origin, GROUND + 70)], fill=(20, 20, 20, 255), width=5)
    paste(img, text_img(["0"], 26, [(20, 20, 20)], 0), origin + 16, GROUND + 54)


def lineup_frame(t):
    img = BG.copy()
    s = scale_at(t)
    i = stage_at(t) if t < T_LOOP else -1
    items = shown(i) if t < T_LOOP or t < T_LOOP + 0.01 else shown(-1)
    if t >= T_LOOP:  # loop: everything slides away, the human stays
        items = [HUMAN]
    x = LEFT; starts = []
    for a in items:
        starts.append(x)
        new = a is not HUMAN and i >= 0 and a is ANIMALS[i]
        alpha = min(1, (t - STAGE[i]) / 0.5) if new else 1.0
        w = draw_animal(img, a, x, s, alpha)
        if a is HUMAN and w < 140:  # keep the human easy to find
            paste(img, text_img(["YOU"], 30, [WHITE], 5), x + max(w, 8) / 2 + 40, GROUND - max(w * 2.4, 20) - 26)
        x += w + 1.2 * s
    ruler(img, s, starts[-1] if len(items) > 1 else W + 100)
    if i >= 0 and len(items) > 1:  # bracket over the newest animal
        a = items[-1]; w = a[1] * s; x0 = x - 1.2 * s - w
        d = ImageDraw.Draw(img)
        y = GROUND + 100
        d.line([(x0, y), (x0 + w, y)], fill=WHITE + (255,), width=5)
        for xx in (x0, x0 + w):
            d.line([(xx, y - 14), (xx, y + 14)], fill=WHITE + (255,), width=5)
    return img


def weight_frame(t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    rows = [("African elephant", "Elephant", 6, "~6 t | ~13,000 lb"),
            ("Argentinosaurus", "Sauropod", 70, "~70 t (est.) | ~150,000 lb"),
            ("Blue whale", "Whale", 199, "up to 199 t | ~440,000 lb")]
    for k, (name, ic, tons, lab) in enumerate(rows):
        y = 620 + k * 230
        g = ease((t - 0.3 - 0.35 * k) / 1.0)
        w = max(10, 760 * tons / 199 * g)
        col = YELLOW if k == 2 else (220, 225, 235)
        d.rounded_rectangle([210, y, 210 + w, y + 90], 18, fill=col + (255,))
        im = ICONS[ic].resize((150, int(150 * ICONS[ic].height / ICONS[ic].width)), Image.LANCZOS)
        img.alpha_composite(im, (int(140 - im.width / 2), int(y + 45 - im.height / 2)))
        paste(img, text_img([name.upper()], 34, [GREY], 0), 210 + 200, y - 30)
        if g > 0.7:
            paste(img, text_img([lab], 38, [WHITE], 6), 560, y + 140)
    if t < 1.6:
        title(img, ["BUT WHO IS", "HEAVIER?"], t, [WHITE, YELLOW], y=320, size=100)
    else:
        title(img, ["BLUE WHALE:", "~3x HEAVIER!"], t - 1.6, [WHITE, YELLOW], y=320, size=100)
    paste(img, text_img(["The biggest animal EVER known"], 40, [YELLOW], 6), W / 2, 1380)
    return img


def frame_at(t):
    if T_WEIGHT <= t < T_LOOP:
        f = weight_frame(t - T_WEIGHT)
        return f.convert("RGB")
    f = lineup_frame(t)
    i = stage_at(t)
    if t < STAGE[0] or t >= T_LOOP:
        title(f, ["WHAT'S THE BIGGEST", "ANIMAL EVER?"], t if t < STAGE[0] else t - T_LOOP, [WHITE, YELLOW], y=320, size=92)
    else:
        name, m, lab, ic, _ = ANIMALS[i]
        tt = t - STAGE[i]
        if i == len(ANIMALS) - 1 and tt < 2.0:
            title(f, ["WAIT... A DINOSAUR", "WAS EVEN LONGER?"], tt, [WHITE, YELLOW], y=320, size=84)
        else:
            title(f, name, tt - (2.0 if i == len(ANIMALS) - 1 else 0), [WHITE, YELLOW] if len(name) > 1 else [YELLOW], y=320, size=96)
            paste(f, text_img([lab], 48 if len(lab) < 22 else 40, [YELLOW], 7), W / 2, 450 if len(name) > 1 else 420)
    paste(f, text_img(["Record / max lengths, nose to tail"], 26, [GREY], 0), W / 2, 1430)
    return f.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 3.3, 6.0, 9.0, 12.5, 15.5, 17.6, 19.6, 21.4, 23.5, 25.2, 27.9]
        ims = [frame_at(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.8)
    print("done")
