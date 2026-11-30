"""ScaleScope #1: Earth vs the biggest stars (nested zoom-out). Usage: python3 -I ss_stars.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
import numpy as np

B = sys.argv[1]
DUR = 29.0
BASE = 1200          # baseline (bottom of every body) on screen
FIT = 380.0          # on-screen radius of the current body
YELLOW = (255, 204, 0)
WHITE = (255, 255, 255)
random.seed(3)

# name, radius in Earth radii, colour, size label  (radii: NASA / Wikipedia, see plan)
BODIES = [
    ("EARTH", 1, (40, 110, 220), "12,742 km wide"),
    ("JUPITER", 10.97, (214, 170, 120), "11x wider than Earth"),
    ("THE SUN", 109.3, (255, 190, 40), "109x wider than Earth"),
    ("POLLUX", 990, (255, 160, 60), "9x wider than the Sun"),
    ("ARCTURUS", 2776, (255, 140, 50), "25x wider than the Sun"),
    ("RIGEL", 8624, (170, 200, 255), "79x wider than the Sun"),
    ("BETELGEUSE", 83504, (255, 100, 50), "764x wider than the Sun"),
    ("UY SCUTI", 99352, (240, 70, 50), "909x wider than the Sun"),
    ("STEPHENSON 2-18", 234992, (200, 30, 40), "~2,150x wider than the Sun"),
]
STAGE_T = [0.0, 2.4, 5.0, 7.8, 10.4, 13.0, 15.8, 18.6, 21.4]
TRANS = 1.0
ZOOM_BACK = (27.4, 28.8)

STARS = [(random.randint(0, W), random.randint(0, H), random.random()) for _ in range(260)]
BG = Image.new("RGBA", (W, H), (6, 6, 12, 255))
_d = ImageDraw.Draw(BG)
for x, y, b in STARS:
    v = int(50 + 150 * b); _d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(v, v, v + 10, 255))
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)


def stage_at(t):
    return max(i for i in range(len(STAGE_T)) if STAGE_T[i] <= t)


def log_scale(t):
    """pixels per Earth radius, eased in log space between stages"""
    if t >= ZOOM_BACK[0]:
        p = ease((t - ZOOM_BACK[0]) / (ZOOM_BACK[1] - ZOOM_BACK[0]))
        a, b = math.log(FIT / BODIES[-1][1]), math.log(FIT / BODIES[0][1])
        return math.exp(a + (b - a) * p)
    i = stage_at(t)
    cur = math.log(FIT / BODIES[i][1])
    if i > 0 and t - STAGE_T[i] < TRANS:
        prev = math.log(FIT / BODIES[i - 1][1])
        return math.exp(prev + (cur - prev) * ease((t - STAGE_T[i]) / TRANS))
    return math.exp(cur)


def draw_body(img, d, r, col, shade=True):
    cx, cy = W / 2, BASE - r
    if r < 1.2:
        d.ellipse([cx - 2, BASE - 4, cx + 2, BASE], fill=col + (255,)); return
    if r > 5000:  # too big for PIL: numpy mask
        m = (XX - cx) ** 2 + (YY - cy) ** 2 < r * r
        a = np.array(img); a[m] = col + (255,); img.paste(Image.fromarray(a)); return
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=col + (255,))
    if shade and r > 8:
        lite = tuple(min(255, int(c * 1.18 + 20)) for c in col)
        d.ellipse([cx - r * 0.82, cy - r * 0.86, cx + r * 0.7, cy + r * 0.66], fill=lite + (255,))
        d.ellipse([cx - r * 0.55, cy - r * 0.62, cx + r * 0.25, cy + r * 0.15], fill=tuple(min(255, c + 25) for c in lite) + (255,))


def earth_detail(d, r):
    if r < 20:
        return
    cx, cy = W / 2, BASE - r
    for dx, dy, w, h in [(-0.35, -0.25, 0.4, 0.3), (0.2, 0.15, 0.35, 0.45), (-0.1, 0.45, 0.3, 0.2)]:
        d.ellipse([cx + (dx - w / 2) * r, cy + (dy - h / 2) * r, cx + (dx + w / 2) * r, cy + (dy + h / 2) * r], fill=(60, 170, 90, 255))


def jupiter_detail(d, r):
    if r < 20:
        return
    cx, cy = W / 2, BASE - r
    for k, off in enumerate((-0.5, -0.2, 0.15, 0.45)):
        hw = r * math.sqrt(max(0, 1 - off * off)) * 0.95
        d.rectangle([cx - hw, cy + off * r - r * 0.06, cx + hw, cy + off * r + r * 0.06], fill=(170, 120, 80, 255))


def frame_at(t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    s = log_scale(t)
    i = stage_at(t)
    top = len(BODIES) - 1 if t >= ZOOM_BACK[0] - 2 else i
    fade_big = ease((t - ZOOM_BACK[0]) / 0.9) if t >= ZOOM_BACK[0] else 0
    for k in range(top, -1, -1):  # biggest behind
        name, rr, col, _ = BODIES[k]
        if k > 0 and fade_big > 0:
            col = tuple(int(c * (1 - fade_big) + 6 * fade_big) for c in col)
        r = rr * s
        if t >= ZOOM_BACK[0] and k > 0:
            continue  # zoom back: Earth alone grows back to the first frame
        if 25.2 <= t < ZOOM_BACK[0] and 0 < k < len(BODIES) - 1:
            continue  # 'AND EARTH?' beat: only the giant star and Earth
        if r > 3 * H and k != 0 and fade_big > 0.98:
            continue
        draw_body(img, d, r, col, shade=(r < 5000))
        d = ImageDraw.Draw(img)
        if k == 0: earth_detail(d, r)
        if k == 1: jupiter_detail(d, r)
        # small label for the previous body
        if k == i - 1 and t < ZOOM_BACK[0] - 2 and 22 < r < 260 and t - STAGE_T[i] > 0.6:
            paste(img, text_img([name], 40, [WHITE], 6), W / 2, BASE - 2 * r - 40)
    # titles
    if t < STAGE_T[1]:
        title(img, ["HOW BIG IS THE", "BIGGEST STAR?"], t - 0.05, [WHITE, YELLOW], y=330, size=104)
    elif t < 25.2:
        name, _, _, lab = BODIES[i]
        tt = t - STAGE_T[i] - 0.3
        title(img, [name], tt, [WHITE], y=280, size=104 if len(name) < 12 else 86)
        if tt > 0.15:
            paste(img, text_img([lab.upper()], 52, [YELLOW], 7), W / 2, 390, 0.7 + 0.3 * back((tt - 0.15) / 0.25))
        if i == len(BODIES) - 1 and t > 23.4:
            title(img, ["IF IT REPLACED OUR SUN...", "IT WOULD REACH PAST", "SATURN'S ORBIT"], t - 23.4,
                  [WHITE, WHITE, YELLOW], y=1345, size=58)
    elif t < ZOOM_BACK[0]:
        title(img, ["AND EARTH?"], t - 25.2, [WHITE], y=300, size=120)
        if t > 25.9:
            a = min(1, (t - 25.9) / 0.3)
            d = ImageDraw.Draw(img)
            d.line([(W / 2, 1290), (W / 2, BASE + 30)], fill=YELLOW + (int(255 * a),), width=12)
            d.polygon([(W / 2 - 34, BASE + 60), (W / 2 + 34, BASE + 60), (W / 2, BASE + 10)], fill=YELLOW + (int(255 * a),))
            paste(img, text_img(["IT'S RIGHT HERE.", "TOO SMALL TO SEE."], 64, [YELLOW, WHITE], 8), W / 2, 1375, 1, a)
    return img.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.6, 3.8, 6.5, 9.2, 11.8, 14.5, 17.2, 20.0, 22.6, 24.6, 26.6, 27.7, 28.0, 28.3, 28.6, 28.95, 2.9, 19.0]
        ims = [frame_at(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 3))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.8)
    print("done")
