"""ScaleScope #6: If Earth were a basketball (planet sizes), basketball-court theme.
Every planet drops onto a hardwood court and bounces like a ball, scaled so Earth = a 9.4 in NBA ball.
The camera zooms out step by step; for the twist the Sun rises behind everything: ~85 ft, almost the
whole 94 ft court. Planets, Sun, hoops and gym are drawn here; the player is Fluent Emoji (MIT).
Sizes: NASA mean diameters (NSSDC fact sheets), Earth 12,742 km -> 9.4 in.
Usage: python3 -I ss_planets.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from fluent import icon
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
DUR = 19.0
WHITE, YELLOW, CREAM = (255, 255, 255), (255, 214, 70), (255, 236, 200)
FY = 1400                       # floor line on screen
BALL_IN = 9.4                   # Earth = NBA ball, inches
KM_PER_IN = 12742 / BALL_IN


def ft(km):
    return km / KM_PER_IN / 12.0


# key, title name, size text, object text, diameter ft, x centre ft, drop time
PLANETS = [
    ("earth", "EARTH", "9.4 in", "the basketball", ft(12742), 42.9, 0.15),
    ("mercury", "MERCURY", "3.6 in", "a softball", ft(4879), 40.1, 1.6),
    ("mars", "MARS", "5 in", "a grapefruit", ft(6779), 40.85, 2.8),
    ("venus", "VENUS", "8.9 in", "almost a basketball", ft(12104), 41.8, 4.0),
    ("neptune", "NEPTUNE", "~3 ft", "", ft(49244), 50.0, 5.7),
    ("uranus", "URANUS", "~3.1 ft", "", ft(50724), 54.0, 6.8),
    ("saturn", "SATURN", "~7 ft", "(plus rings)", ft(116460), 66.0, 8.6),
    ("jupiter", "JUPITER", "~8.6 ft", "almost rim height", ft(139820), 82.0, 10.6),
]
SUN_FT = ft(1391400)            # ~85.5 ft
SUN_X = 47.0                    # centre court
T_SUN0, T_SUN1 = 13.0, 15.0
T_COURT = 16.0
# camera keyframes: (t, centre x ft, px per ft); holds between
CAM = [(0.0, 42.9, 300), (1.4, 41.6, 300), (5.0, 41.6, 300), (5.8, 52.0, 140), (8.0, 52.0, 140),
       (8.7, 66.0, 58), (10.1, 66.0, 58), (10.8, 84.2, 78), (12.6, 84.2, 78), (14.8, SUN_X, 10.8), (DUR, SUN_X, 10.8)]


def cam(t):
    for (t0, x0, s0), (t1, x1, s1) in zip(CAM, CAM[1:]):
        if t0 <= t <= t1:
            p = ease((t - t0) / max(1e-6, t1 - t0)) if (x0, s0) != (x1, s1) else 0
            return x0 + (x1 - x0) * p, math.exp(math.log(s0) + (math.log(s1) - math.log(s0)) * p)
    return CAM[-1][1], CAM[-1][2]


# ---------- drawn sprites ----------
SP = 900  # sprite diameter px


def _shade(d):
    """lit sphere: highlight top-left, dark limb bottom-right (RGBA overlay)."""
    y, x = np.mgrid[0:d, 0:d].astype(np.float32)
    c = (d - 1) / 2
    r = np.hypot(x - c, y - c) / c
    lx, ly = (x - c * 0.6) / c, (y - c * 0.55) / c
    light = np.clip(1 - np.hypot(lx, ly) * 0.75, 0, 1)
    dark = np.clip((r - 0.55) / 0.45, 0, 1) ** 1.6 * 0.75 + np.clip((x + y) / (2 * d) - 0.5, 0, 1) * 0.6
    a = np.zeros((d, d, 4), np.float32)
    a[..., 3] = np.clip(dark, 0, 0.85) * 255
    hl = np.zeros((d, d, 4), np.float32)
    hl[..., :3] = 255; hl[..., 3] = light ** 2.2 * 70
    return Image.fromarray(a.astype(np.uint8)), Image.fromarray(hl.astype(np.uint8))


SHADE, HILITE = _shade(SP)
MASK = Image.new("L", (SP, SP), 0); ImageDraw.Draw(MASK).ellipse([0, 0, SP - 1, SP - 1], fill=255)


def _ball(key):
    rnd = random.Random(key)
    base = {"earth": "#2f7ee0", "mercury": "#9a9590", "mars": "#d2643a", "venus": "#e9cf8f",
            "neptune": "#2f55d8", "uranus": "#8fe0e6", "saturn": "#e2c27c", "jupiter": "#d9a66d"}[key]
    im = Image.new("RGBA", (SP, SP), hexc(base) + (255,))
    d = ImageDraw.Draw(im)
    if key == "earth":
        for _ in range(7):  # continents
            cx, cy, r = rnd.uniform(80, 820), rnd.uniform(120, 780), rnd.uniform(90, 190)
            pts = [(cx + math.cos(a) * r * rnd.uniform(0.55, 1.2), cy + math.sin(a) * r * rnd.uniform(0.5, 1.1))
                   for a in [k * math.pi / 7 for k in range(14)]]
            d.polygon(pts, fill=(70, 170, 80, 255))
        d.ellipse([200, -60, 700, 90], fill=(240, 248, 255, 255)); d.ellipse([220, 830, 680, 960], fill=(240, 248, 255, 255))
        for _ in range(6):  # clouds
            x, y = rnd.uniform(60, 760), rnd.uniform(150, 750)
            d.rounded_rectangle([x, y, x + rnd.uniform(120, 260), y + 26], 13, fill=(235, 245, 255, 255))
        # basketball seams (the twist of this video: Earth IS the ball)
        sc = (25, 20, 18, 210); w = 16
        d.line([(0, SP / 2), (SP, SP / 2)], fill=sc, width=w)
        d.line([(SP / 2, 0), (SP / 2, SP)], fill=sc, width=w)
        d.arc([-SP * 0.55, -10, SP * 0.42, SP + 10], -62, 62, fill=sc, width=w)
        d.arc([SP * 0.58, -10, SP * 1.55, SP + 10], 118, 242, fill=sc, width=w)
    elif key == "mercury":
        for _ in range(26):
            x, y, r = rnd.uniform(0, SP), rnd.uniform(0, SP), rnd.uniform(15, 75)
            d.ellipse([x - r, y - r, x + r, y + r], fill=(120, 115, 110, 255), outline=(175, 170, 165, 255), width=6)
    elif key == "mars":
        for _ in range(9):
            x, y, r = rnd.uniform(0, SP), rnd.uniform(200, 700), rnd.uniform(50, 150)
            d.ellipse([x - r * 1.6, y - r * 0.6, x + r * 1.6, y + r * 0.6], fill=(150, 60, 35, 255))
        d.ellipse([300, -40, 600, 70], fill=(250, 245, 240, 255))
    elif key in ("venus", "uranus", "neptune", "saturn", "jupiter"):
        bands = {"venus": [(240, 220, 160), (225, 195, 130)], "uranus": [(160, 230, 235), (135, 215, 225)],
                 "neptune": [(55, 95, 230), (40, 70, 200)], "saturn": [(235, 205, 140), (205, 165, 100), (245, 225, 170)],
                 "jupiter": [(235, 210, 170), (185, 120, 75), (245, 230, 200), (160, 95, 60)]}[key]
        y = 0; k = 0
        while y < SP:
            h = rnd.uniform(40, 110) if key in ("jupiter", "saturn") else rnd.uniform(90, 200)
            d.rectangle([0, y, SP, y + h], fill=bands[k % len(bands)] + (255,)); y += h; k += 1
        im = im.filter(ImageFilter.GaussianBlur(10 if key in ("jupiter", "saturn") else 22))
        d = ImageDraw.Draw(im)
        if key == "jupiter":
            d.ellipse([520, 520, 720, 620], fill=(200, 80, 55, 255), outline=(240, 170, 130, 255), width=10)
        if key == "neptune":
            d.ellipse([300, 300, 430, 370], fill=(25, 40, 130, 255))
    im.alpha_composite(SHADE); im.alpha_composite(HILITE)
    out = Image.new("RGBA", (SP, SP), (0, 0, 0, 0)); out.paste(im, (0, 0), MASK)
    return out


def _saturn():
    """body + tilted rings (back half behind the body, front half over it); body centre at sprite centre."""
    body = _ball("saturn")
    w, h = int(SP * 2.25), int(SP * 1.1)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    ring = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(ring)
    cx, cy = w / 2, h / 2
    for rr, col in ((1.0, (215, 190, 140, 235)), (0.86, (120, 100, 70, 200)), (0.8, (235, 215, 170, 240)), (0.62, (0, 0, 0, 0))):
        rx, ry = w / 2 * rr, h * 0.17 * rr / 0.5 * 0.5
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=col)
    ring = ring.rotate(-14, resample=Image.BICUBIC, center=(cx, cy))
    bm = Image.new("L", (w, h), 0)
    ImageDraw.Draw(bm).polygon([(0, 0), (w, 0), (w, cy - w * 0.12), (0, cy + w * 0.12)], fill=255)
    fm = Image.eval(bm, lambda v: 255 - v)
    b2 = Image.new("RGBA", (w, h), (0, 0, 0, 0)); b2.paste(ring, (0, 0), bm)
    f2 = Image.new("RGBA", (w, h), (0, 0, 0, 0)); f2.paste(ring, (0, 0), fm)
    out.alpha_composite(b2)
    out.alpha_composite(body, (int(cx - SP / 2), int(cy - SP / 2)))
    out.alpha_composite(f2)
    return out


def _sun():
    d0 = 1000
    im = Image.new("RGBA", (d0, d0), (255, 170, 40, 255))
    y, x = np.mgrid[0:d0, 0:d0].astype(np.float32)
    r = np.hypot(x - d0 / 2, y - d0 / 2) / (d0 / 2)
    a = np.zeros((d0, d0, 4), np.float32)
    a[..., 0] = 255; a[..., 1] = np.clip(235 - r * 120, 90, 235); a[..., 2] = np.clip(140 - r * 140, 10, 140); a[..., 3] = 255
    im = Image.fromarray(a.astype(np.uint8))
    gr = Image.new("RGBA", (d0, d0), (0, 0, 0, 0)); g = ImageDraw.Draw(gr); rnd = random.Random(7)
    for _ in range(700):  # granulation (blended on top, never punches holes)
        px, py, rr = rnd.uniform(0, d0), rnd.uniform(0, d0), rnd.uniform(4, 12)
        g.ellipse([px - rr, py - rr, px + rr, py + rr], fill=(255, 245, 190, 70))
    im.alpha_composite(gr.filter(ImageFilter.GaussianBlur(2)))
    d = ImageDraw.Draw(im)
    for _ in range(4):  # sunspots
        px, py, rr = rnd.uniform(250, 750), rnd.uniform(300, 700), rnd.uniform(12, 26)
        d.ellipse([px - rr, py - rr, px + rr, py + rr], fill=(170, 70, 10, 255))
    m = Image.new("L", (d0, d0), 0); ImageDraw.Draw(m).ellipse([0, 0, d0 - 1, d0 - 1], fill=255)
    out = Image.new("RGBA", (d0, d0), (0, 0, 0, 0)); out.paste(im, (0, 0), m)
    return out


SPR = {k: _ball(k) for k, *_ in PLANETS if k != "saturn"}
SPR["saturn"] = _saturn()
SUN = _sun()
PLAYER = icon("Person bouncing ball", 600)
PLAYER = PLAYER.crop(PLAYER.getbbox())
PLAYER_FT, PLAYER_X = 6.5, 88.2


def gym():
    bg = grad([(0, hexc("#141a3a")), (0.55, hexc("#2a1d3d")), (0.73, hexc("#3b2436")), (1, hexc("#120c10"))]).convert("RGBA")
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for x in (180, 540, 900):  # ceiling spotlights
        d.polygon([(x - 30, 0), (x + 30, 0), (x + 260, FY), (x - 260, FY)], fill=(255, 235, 190, 18))
        d.ellipse([x - 40, -20, x + 40, 30], fill=(255, 245, 220, 200))
    for k in range(6):  # bleacher rows (back wall)
        yy = FY - 60 - k * 46
        d.rectangle([0, yy, W, yy + 10], fill=(255, 255, 255, 14 - k * 2))
    lay = lay.filter(ImageFilter.GaussianBlur(6)); bg.alpha_composite(lay)
    fl = grad([(0, hexc("#d1924f")), (0.25, hexc("#a96c36")), (1, hexc("#5a3518"))], h=H - FY).convert("RGBA")
    bg.alpha_composite(fl, (0, FY))
    glow(bg, W / 2, FY + 40, 380, (255, 220, 160), 60, 50)
    return bg


BG = gym()


def X(x, cx, s):
    return W / 2 + (x - cx) * s


def floor_marks(img, cx, s):
    d = ImageDraw.Draw(img)
    # board seams on the floor (level of detail: 40-90 px apart)
    step = 0.25
    while step * s < 45:
        step *= 2
    x0 = math.floor((cx - W / 2 / s) / step) * step
    x = x0
    while X(x, cx, s) < W + 10:
        sx = X(x, cx, s)
        d.line([(sx, FY), (sx - 30, H)], fill=(90, 55, 25, 90), width=2)
        x += step
    d.rectangle([0, FY - 2, W, FY + 3], fill=(255, 225, 180, 120))
    for bx in (0, 47, 94):  # court paint lines
        sx = X(bx, cx, s)
        if -20 < sx < W + 20:
            d.rectangle([sx - max(2, 0.17 * s), FY, sx + max(2, 0.17 * s), FY + 14], fill=(250, 250, 250, 230))


def hoop(img, base_x, sign, cx, s):
    """side view: pole outside the baseline, arm, backboard 4 ft inside, rim at 10 ft. sign=-1 faces left."""
    d = ImageDraw.Draw(img)
    def P(xf, yf):
        return (X(xf, cx, s), FY - yf * s)
    pole = base_x - sign * 3.0
    board = base_x + sign * 4.0
    lw = max(3, int(0.45 * s))
    x1, y1 = P(pole, 0); x2, y2 = P(pole, 13.2)
    d.rectangle([x1 - lw, y2, x1 + lw, y1], fill=(60, 70, 90, 255))
    ax0, ax1 = sorted([P(pole, 0)[0], P(board, 0)[0]])
    d.rectangle([ax0, P(0, 13.2)[1], ax1, P(0, 12.6)[1]], fill=(60, 70, 90, 255))  # arm
    bw = max(3, int(0.25 * s))
    bx, by0 = P(board, 9.4); _, by1 = P(board, 12.9)
    d.rectangle([bx - bw, by1, bx + bw, by0], fill=(235, 240, 250, 255), outline=(200, 40, 40, 255), width=max(1, bw // 2))
    r0, ry = P(board + sign * 0.5, 10.0)
    r1, _ = P(board + sign * 2.0, 10.0)
    rh = max(2, int(0.12 * s))
    d.rectangle([min(r0, r1), ry - rh, max(r0, r1), ry + rh], fill=(240, 90, 30, 255))
    # net
    _, ny = P(board, 8.6)
    for k in range(5):
        fx = k / 4
        xa = r0 + (r1 - r0) * fx; xb = r0 + (r1 - r0) * (0.2 + 0.6 * fx)
        d.line([(xa, ry), (xb, ny)], fill=(250, 250, 250, 200), width=max(1, int(0.05 * s)))


def drop_h(u, top):
    """height of the ball's bottom above the floor (ft) u seconds after the drop starts."""
    if u < 0:
        return None
    T = 0.38
    if u < T:
        return top * (1 - (u / T) ** 2)
    u -= T
    for hgt, dur in ((0.22, 0.34), (0.06, 0.18)):
        if u < dur:
            v = u / dur
            return top * hgt * 4 * v * (1 - v)
        u -= dur
    return 0.0


def title_for(t):
    if t < 1.5:
        return ["IF EARTH WERE", "A BASKETBALL..."], [WHITE, YELLOW], 88
    if t >= T_COURT:
        return ["ALMOST THE", "WHOLE COURT!"], [WHITE, YELLOW], 100
    if t >= T_SUN0 + 0.6:
        return ["THE SUN:", "~85 FEET!"], [WHITE, YELLOW], 104
    cur = None
    for p in PLANETS[1:]:
        if t >= p[6]:
            cur = p
    if cur is None:
        return ["EARTH", "= 9.4 in BALL"], [YELLOW, WHITE], 88
    k, name, size, obj = cur[:4]
    line2 = f"{size}" + (f" • {obj}" if obj else "")
    return [name, line2], [YELLOW, WHITE], 92 if len(line2) < 16 else 76


def frame_at(t):
    img = BG.copy()
    cx, s = cam(t)
    # Sun rises behind everything
    if t >= T_SUN0:
        p = back((t - T_SUN0) / (T_SUN1 - T_SUN0))
        dpx = SUN_FT * s * p
        if dpx > 4:
            sx = X(SUN_X, cx, s)
            glow(img, sx, FY - dpx / 2, dpx * 0.62, (255, 170, 60), 70, 170)
            sp = SUN.resize((int(dpx), int(dpx)), Image.LANCZOS)
            img.alpha_composite(sp, (int(sx - dpx / 2), int(FY - dpx)))
    floor_marks(img, cx, s)
    hoop(img, 94, -1, cx, s)
    hoop(img, 0, 1, cx, s)
    # player under the right rim
    ph = PLAYER_FT * s
    if ph > 6:
        pl = PLAYER.resize((max(1, int(PLAYER.width * ph / PLAYER.height)), int(ph)), Image.LANCZOS)
        img.alpha_composite(pl, (int(X(PLAYER_X, cx, s) - pl.width / 2), int(FY - ph)))
    labels = []
    for key, name, size, obj, D, x, t0 in PLANETS:
        top = (FY + 200) / s + D
        h = drop_h(t - t0, top)
        if h is None:
            continue
        dpx = D * s
        sx = X(x, cx, s)
        # floor shadow
        sh_w = dpx * (0.9 - min(0.6, h / max(D, 1e-6) * 0.15))
        if dpx > 3:
            sh = Image.new("RGBA", (int(sh_w) + 4, max(4, int(sh_w * 0.16)) + 4), (0, 0, 0, 0))
            ImageDraw.Draw(sh).ellipse([2, 2, sh.width - 2, sh.height - 2], fill=(0, 0, 0, 110))
            img.alpha_composite(sh, (int(sx - sh.width / 2), int(FY - sh.height / 2)))
        cy = FY - (h + D / 2) * s
        spr = SPR[key]
        if key == "saturn":
            w = int(spr.width * dpx / SP); hh = int(spr.height * dpx / SP)
            if w > 2:
                im = spr.resize((w, hh), Image.LANCZOS)
                img.alpha_composite(im, (int(sx - w / 2), int(cy - hh / 2)))
        elif dpx > 2:
            im = spr.resize((max(2, int(dpx)), max(2, int(dpx))), Image.LANCZOS)
            img.alpha_composite(im, (int(sx - dpx / 2), int(cy - dpx / 2)))
        if h == 0 and 30 < dpx < 1300 and 40 < sx < W - 40 and t < T_SUN0 + 0.4:
            labels.append((name, sx, cy - dpx / 2))
    # name labels above landed balls, staggered so neighbours never touch
    for n, (name, sx, ytop) in enumerate(labels):
        lab = text_img([name], 38, [WHITE], 8)
        lift = 50 if n % 2 == 0 else 120
        x = max(lab.width / 2 + 16, min(W - lab.width / 2 - 16, sx))
        y = max(560, ytop - lift)
        paste(img, lab, x, y)
    if t >= T_SUN0 + 1.2:
        p = ease((t - T_SUN0 - 1.2) / 0.5)
        lab = text_img(["SUN ≈ 85 FT"], 64, [(120, 40, 0)], 0)
        paste(img, lab, X(SUN_X, cx, s), FY - SUN_FT * s * 0.5, 0.9 + 0.1 * p, p)
    if t >= T_COURT:  # court length bar: baseline to baseline
        p = ease((t - T_COURT) / 0.6)
        d = ImageDraw.Draw(img)
        xa, xb = X(0, cx, s), X(0, cx, s) + (X(94, cx, s) - X(0, cx, s)) * p
        yy = 520
        d.line([(xa, yy), (xb, yy)], fill=YELLOW + (255,), width=8)
        d.line([(xa, yy - 22), (xa, yy + 22)], fill=YELLOW + (255,), width=8)
        if p > 0.98:
            d.line([(xb, yy - 22), (xb, yy + 22)], fill=YELLOW + (255,), width=8)
        lab = text_img(["NBA COURT = 94 FT"], 44, [YELLOW], 8)
        paste(img, lab, W / 2, yy - 46, 1.0, p)
    lines, cols, size = title_for(t)
    k0 = 0.0
    for tt in (0, 1.5, *[p[6] for p in PLANETS[1:]], T_SUN0 + 0.6, T_COURT):
        if t >= tt:
            k0 = tt
    title(img, lines, t - k0, cols, y=330, size=size)
    return img


TICKER = ("IF EARTH = A 9.4 IN NBA BALL   •   SUN ≈ 85 FT WIDE   •   JUPITER ≈ 8.6 FT   •   SATURN ≈ 7 FT   •   "
          "URANUS & NEPTUNE ≈ 3 FT   •   NBA COURT: 94 FT, RIM: 10 FT   •   SIZES: NASA   •   ")


def make_thumb(path):
    e = SPR["earth"].resize((420, 420), Image.LANCZOS)
    sun = SUN.resize((560, 560), Image.LANCZOS)
    return thumbnail(path, "IF EARTH = A BASKETBALL", ["THE SUN", "IS 85 FT!"], [e, sun])


if __name__ == "__main__":
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER)
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.9, 2.5, 3.6, 4.8, 6.4, 7.6, 9.4, 11.4, 13.6, 14.6, 15.6, 17.5]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    print("done")
