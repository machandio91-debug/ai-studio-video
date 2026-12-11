"""ScaleScope #20: Biggest snakes ever, jungle side-scroll.
Snakes slither in lane by lane on a moving foot-tape; Titanoboa is so long the camera has to pan after its head,
then the board zooms out and 7 people lie down head-to-toe next to it. All snakes are drawn here; person = Fluent (MIT).
Usage: python3 -I ss_snakes.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from fluent import icon
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
DUR = 20.0
random.seed(20)
WHITE, YELLOW, CREAM = (255, 255, 255), (255, 214, 70), (236, 230, 200)
X0 = 60                     # tail start (px, screen) at camera 0
S0, S1 = 38.0, 23.0         # px per ft: normal / zoomed out for the twist
HUMAN_FT = 5.75

# key, name lines, length ft, tag, lane y, thickness px (at S0), body colour, spot colour, stage start
SNAKES = [
    ("cobra", ["KING COBRA"], 18.0, "~18 ft", 790, 30, (120, 110, 50), (220, 200, 120), 2.0),
    ("anaconda", ["GREEN ANACONDA"], 17.0, "~17 ft", 960, 52, (70, 95, 45), (20, 25, 15), 4.8),
    ("python", ["RETICULATED PYTHON"], 25.2, "25 ft 2 in", 1130, 42, (150, 120, 70), (60, 40, 25), 7.6),
    ("titan", ["TITANOBOA"], 42.0, "~42 ft", 1330, 96, (75, 62, 45), (40, 32, 24), 10.4),
]
HUMAN_Y = 620
SHOW_SUB = True                   # pro cut hides the small subtitle (captions go there)
T_PAN0, T_PAN1 = 11.2, 14.6        # camera follows Titanoboa's head
T_ZOOM, T_PEOPLE, T_LOOP = 15.2, 16.0, 19.6


def jungle():
    bg = grad([(0, hexc("#14482f")), (0.6, hexc("#0b2c1c")), (1, hexc("#05140c"))]).convert("RGBA")
    glow(bg, 760, 260, 420, (150, 230, 140), 200, 70)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for k in range(7):  # soft light rays
        x = 300 + k * 130
        d.polygon([(x, 0), (x + 60, 0), (x - 260, H), (x - 380, H)], fill=(200, 255, 190, 10))
    lay = lay.filter(ImageFilter.GaussianBlur(8)); bg.alpha_composite(lay)
    return bg


def leaves(img):
    """dark leaf silhouettes framing the top corners (drawn, fixed to the screen)."""
    d = ImageDraw.Draw(img)
    rnd = random.Random(5)
    for cx, cy, n in ((0, 230, 9), (W, 230, 9)):
        for k in range(n):
            a = math.radians(rnd.uniform(-70, 70) + (0 if cx == 0 else 180))
            L = rnd.uniform(120, 230); w = L * 0.32
            ex, ey = cx + math.cos(a) * L, cy + math.sin(a) * L * 0.6 - 40
            mx, my = (cx + ex) / 2, (cy + ey) / 2
            nx, ny = -(ey - cy) / L * w, (ex - cx) / L * w
            d.polygon([(cx, cy), (mx + nx, my + ny), (ex, ey), (mx - nx, my - ny)], fill=(6, 40, 22, 235))
            d.line([(cx, cy), (ex, ey)], fill=(20, 70, 40, 255), width=3)


BG = jungle()
PERSON = icon("Person standing", 400).rotate(90, expand=True, resample=Image.BICUBIC)  # lying down, head left


def cam(t):
    """(camera offset px, scale px/ft)."""
    if t < T_PAN0:
        return 0.0, S0
    head_px = X0 + 42.0 * S0
    pan_max = head_px - (W - 170)
    if t < T_ZOOM:
        return pan_max * ease(min(1, (t - T_PAN0) / (T_PAN1 - T_PAN0))), S0
    p = ease(min(1, (t - T_ZOOM) / 0.9))
    return pan_max * (1 - p), S0 + (S1 - S0) * p


def grow(t, t0, L):
    """length shown so far (ft): the snake slithers in from the left."""
    if t < t0:
        return 0.0
    dur = 3.6 if L > 30 else 1.8
    return L * ease(min(1, (t - t0) / dur))


def draw_snake(img, key, shown, lane_y, thick, col, spot, off, s, t):
    if shown <= 0.3:
        return
    th = thick * s / S0
    xh = X0 + shown * s - off                       # head x on screen
    xt = X0 - off - 0.0                             # tail x
    if xh < -50:
        return
    n = 160
    per = 260 * s / S0
    top, bot, mids = [], [], []
    for i in range(n + 1):
        u = i / n
        x = xt + (xh - xt) * u
        env = min(1, u / 0.12) * max(0, min(1, (0.93 - u) / 0.12))
        y = lane_y + th * 0.55 * math.sin(2 * math.pi * (x + off) / per - t * 5.5) * env
        w = th * (0.25 + 0.75 * min(1, u / 0.35)) * (1 - 0.25 * max(0, (u - 0.85) / 0.15))
        mids.append((x, y, w))
    for i, (x, y, w) in enumerate(mids):
        j = min(n, i + 1); k = max(0, i - 1)
        dx, dy = mids[j][0] - mids[k][0], mids[j][1] - mids[k][1]
        L = math.hypot(dx, dy) or 1
        nx, ny = -dy / L, dx / L
        top.append((x + nx * w / 2, y + ny * w / 2)); bot.append((x - nx * w / 2, y - ny * w / 2))
    poly = top + bot[::-1]
    mask = Image.new("L", (W, H), 0); ImageDraw.Draw(mask).polygon(poly, fill=255)
    body = Image.new("RGBA", (W, H), col + (255,)); bd = ImageDraw.Draw(body)
    # pattern
    step = max(10, th * (0.9 if key != "cobra" else 0.7))
    x = xt; idx = 0
    while x < xh:
        i = int((x - xt) / max(1, xh - xt) * n); i = max(0, min(n, i))
        cx, cy, w = mids[i]
        if key == "cobra":       # pale bands
            bd.rectangle([cx - w * 0.12, cy - w, cx + w * 0.12, cy + w], fill=spot + (255,))
        elif key == "python":    # net of dark diamonds with light centres
            bd.polygon([(cx - w * 0.5, cy), (cx, cy - w * 0.45), (cx + w * 0.5, cy), (cx, cy + w * 0.45)], fill=spot + (255,))
            bd.ellipse([cx - w * 0.14, cy - w * 0.12, cx + w * 0.14, cy + w * 0.12], fill=(200, 170, 110, 255))
        else:                    # round dark blotches, offset up/down
            o = w * 0.22 * (1 if idx % 2 else -1)
            bd.ellipse([cx - w * 0.28, cy + o - w * 0.22, cx + w * 0.28, cy + o + w * 0.22], fill=spot + (255,))
        x += step; idx += 1
    # belly shading + highlight
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    sd.line([(m[0], m[1] + m[2] * 0.3) for m in mids], fill=(0, 0, 0, 70), width=max(2, int(th * 0.25)))
    sd.line([(m[0], m[1] - m[2] * 0.28) for m in mids], fill=(255, 255, 255, 45), width=max(2, int(th * 0.12)))
    body.alpha_composite(sh)
    body.putalpha(mask)
    img.alpha_composite(body)
    d = ImageDraw.Draw(img)
    d.line(poly + [poly[0]], fill=(10, 20, 10, 255), width=3)
    # head
    hx, hy, hw = mids[-1]
    hl = th * 1.25
    d.ellipse([hx - hl * 0.25, hy - th * 0.48, hx + hl * 0.75, hy + th * 0.48], fill=col + (255,), outline=(10, 20, 10, 255), width=3)
    if key == "cobra":  # small hood bump
        d.ellipse([hx - hl * 0.35, hy - th * 0.75, hx + hl * 0.2, hy + th * 0.75], outline=(10, 20, 10, 255), fill=col + (255,), width=3)
        d.ellipse([hx - hl * 0.15, hy - th * 0.45, hx + hl * 0.75, hy + th * 0.45], fill=col + (255,))
    er = max(3, th * 0.11)
    d.ellipse([hx + hl * 0.38 - er, hy - th * 0.2 - er, hx + hl * 0.38 + er, hy - th * 0.2 + er], fill=(255, 230, 120, 255))
    d.ellipse([hx + hl * 0.38 - er * 0.4, hy - th * 0.2 - er, hx + hl * 0.38 + er * 0.4, hy - th * 0.2 + er], fill=(0, 0, 0, 255))
    if int(t * 3) % 2 == 0:  # tongue flick
        tx = hx + hl * 0.75
        d.line([(tx, hy), (tx + th * 0.45, hy)], fill=(220, 40, 60, 255), width=max(2, int(th * 0.05)))
        d.line([(tx + th * 0.45, hy), (tx + th * 0.6, hy - th * 0.12)], fill=(220, 40, 60, 255), width=max(2, int(th * 0.04)))
        d.line([(tx + th * 0.45, hy), (tx + th * 0.6, hy + th * 0.12)], fill=(220, 40, 60, 255), width=max(2, int(th * 0.04)))


def tape(img, off, s):
    d = ImageDraw.Draw(img)
    y0, y1 = 1440, 1500
    d.rectangle([0, y0, W, y1], fill=(240, 200, 60, 255))
    ft = 0
    while True:
        x = X0 + ft * s - off
        if x > W:
            break
        if x >= -40:
            big = ft % 5 == 0
            d.line([(x, y0), (x, y0 + (30 if big else 14))], fill=(40, 30, 10, 255), width=3 if big else 2)
            if big and ft > 0:
                paste(img, text_img([f"{ft} ft"], 34, [(40, 30, 10)], 0), x, y0 + 46)
        ft += 1


def frame_at(t):
    img = BG.copy()
    off, s = cam(t)
    # human lying down, then 7 humans for the twist
    hp = PERSON
    k = HUMAN_FT * s / hp.width
    pk = hp.resize((max(1, int(hp.width * k)), max(1, int(hp.height * k))), Image.LANCZOS)
    n_people = 1
    if t >= T_PEOPLE:
        n_people = 1 + min(6, int((t - T_PEOPLE) / 0.32))
    for i in range(n_people):
        x = X0 + (i + 0.5) * HUMAN_FT * s - off
        a = 1.0 if i == 0 else min(1, (t - T_PEOPLE - (i - 1) * 0.32) / 0.2)
        paste(img, pk, x, HUMAN_Y, 1.0, max(0, min(1, a if t >= 0.2 else t / 0.2)))
    if n_people >= 7:
        lab = text_img(["7 OF YOU ≈ 40 FT"], 40, [YELLOW], 8)
        paste(img, lab, min(W - lab.width / 2 - 20, X0 + 3.5 * HUMAN_FT * s - off), HUMAN_Y - 90)
    else:
        lab = text_img(["YOU 5'9\""], 36, [WHITE], 8)
        paste(img, lab, X0 + HUMAN_FT * s / 2 - off, HUMAN_Y - 80)
    for key, name, L, tag, y, th, col, spot, t0 in SNAKES:
        shown = grow(t, t0, L)
        draw_snake(img, key, shown, y, th, col, spot, off, s, t)
        if shown > 0.5:
            hx = X0 + shown * s - off
            tg = text_img([f"{name[0]}  {tag}" if shown >= L * 0.99 else f"{shown:.0f} ft"], 34, [WHITE if key != "titan" else YELLOW], 8)
            x = max(tg.width / 2 + 20, min(W - tg.width / 2 - 20, hx - tg.width / 2 + 40))
            paste(img, tg, x, y - th * s / S0 * 0.9 - 34)
    tape(img, off, s)
    leaves(img)
    # titles
    if t < SNAKES[0][8]:
        title(img, ["HOW BIG WAS THE", "BIGGEST SNAKE EVER?"], t, [WHITE, YELLOW], y=330, size=84)
    elif t < T_ZOOM:
        i = max(j for j, sn in enumerate(SNAKES) if t >= sn[8])
        key, name, L, tag, *_ = SNAKES[i]
        sub = {"cobra": "longest venomous snake", "anaconda": "heaviest snake: ~215 lb",
               "python": "longest snake on record", "titan": "extinct, from fossils (estimate)"}[key]
        title(img, name, t - SNAKES[i][8], [YELLOW], y=320, size=88 if len(name[0]) < 14 else 72)
        if SHOW_SUB:
            st = text_img([f"{tag}  •  {sub}"], 38, [CREAM], 6)
            paste(img, st, W / 2, 410)
    else:
        title(img, ["AS LONG AS", "7 OF YOU!"], t - T_ZOOM, [WHITE, YELLOW], y=330, size=104)
    return img


TICKER = ("TITANOBOA: ~42 FT (FOSSIL ESTIMATE)   •   RETICULATED PYTHON RECORD: 25 FT 2 IN   •   "
          "KING COBRA: UP TO ~18 FT   •   GREEN ANACONDA: ~17 FT, ~215 LB   •   ")


def make_thumb(path):
    sn = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw_snake(sn, "titan", 20, 900, 150, (75, 62, 45), (40, 32, 24), 0, S0, 0.0)
    sn = sn.crop(sn.getbbox())
    pp = icon("Person standing", 420)
    return thumbnail(path, "BIGGEST SNAKE EVER", ["42 FT LONG", "SNAKE?!"], [pp, sn])


if __name__ == "__main__":
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER)
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [1.0, 3.0, 4.2, 6.6, 9.0, 10.4, 11.6, 12.8, 14.4, 15.6, 17.0, 19.0]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    print("done")
