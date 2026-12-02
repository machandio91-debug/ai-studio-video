"""ScaleScope #3: How deep is the ocean? (scroll-down dive + Everest twist). Usage: python3 -I ss_depth.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from PIL import ImageFont

B = sys.argv[1]
DUR = 28.0
YELLOW, WHITE = (255, 204, 0), (255, 255, 255)
EF = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
random.seed(4)
FT = 3.28084

# (time reached, depth m, emoji, title lines)  -- sources in the plan
MARKS = [
    (1.9, 0, "🌊", ["THE SURFACE"]),
    (4.0, 40, "🤿", ["SCUBA DIVING", "LIMIT"]),
    (6.0, 200, "☀️", ["SUNLIGHT", "ENDS HERE"]),
    (8.0, 332, "🏆", ["DEEPEST SCUBA", "DIVE EVER"]),
    (10.4, 1000, "🌑", ["TOTAL", "DARKNESS"]),
    (12.9, 2250, "🐋", ["SPERM WHALES", "DIVE THIS DEEP"]),
    (15.3, 3700, "🌍", ["AVERAGE", "OCEAN FLOOR"]),
    (17.3, 3800, "🚢", ["THE TITANIC", "WRECK"]),
    (21.4, 10935, "🕳️", ["CHALLENGER DEEP", "DEEPEST POINT"]),
]
T_TWIST, T_RISE = 21.4 + 1.6, 25.4
EVEREST = 8849
COLS = [(0, "#5cc8ff"), (200, "#0b4aa8"), (1000, "#04163a"), (4000, "#01040e"), (11000, "#000105")]
SNOW = [(random.uniform(0, W), random.uniform(0, H), random.uniform(0.4, 1.0)) for _ in range(160)]


FLUENT = {"🏃": "Person running", "🐎": "Horse", "🐕": "Dog", "🦌": "Deer", "🐆": "Leopard", "🦅": "Eagle",
          "🌊": "Water wave", "🤿": "Diving mask", "☀️": "Sun", "🏆": "Trophy", "🌑": "New moon", "🐋": "Whale",
          "🌍": "Globe showing americas", "🚢": "Ship", "🕳️": "Hole", "🏔️": "Mountain"}


def emoji(ch, size):
    """Microsoft Fluent Emoji (MIT) icon for this emoji character."""
    from fluent import icon
    return icon(FLUENT[ch], size)


EMO = {m[2]: emoji(m[2], 250) for m in MARKS}
EMO["🏔️"] = emoji("🏔️", 230)


def depth_at(t):
    if t <= MARKS[0][0]:
        return 0.0
    if t >= T_RISE:  # fast rise back to the surface for the loop
        p = ease((t - T_RISE) / (DUR - T_RISE - 0.25))
        return MARKS[-1][1] * (1 - p) ** 3
    for (t0, d0, *_), (t1, d1, *_) in zip(MARKS, MARKS[1:]):
        if t0 <= t < t1:
            HOLD = 0.9  # pause at each marker so the label matches the number
            if t < t0 + HOLD:
                return float(d0)
            p = (t - t0 - HOLD) / (t1 - t0 - HOLD)
            p = 0.5 - 0.5 * math.cos(math.pi * p)  # ease in/out between markers
            return d0 + (d1 - d0) * p
    return MARKS[-1][1]


def bg_color(d):
    ds = [c[0] for c in COLS]
    for (d0, c0), (d1, c1) in zip(COLS, COLS[1:]):
        if d0 <= d <= d1:
            p = (d - d0) / (d1 - d0); a, b = hexc(c0), hexc(c1)
            return tuple(int(x + (y - x) * p) for x, y in zip(a, b))
    return hexc(COLS[-1][1])


def fmt(d):
    return f"{d:,.0f} m  |  {d * FT:,.0f} ft"


def dive_frame(t):
    d = depth_at(t)
    c = bg_color(d)
    top = tuple(min(255, int(x * 1.25 + 10)) for x in c)
    img = grad([(0, top), (1, c)]).convert("RGBA")
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    dr = ImageDraw.Draw(lay)  # translucent layer: rays, snow, gauge track
    if d < 60:  # surface light rays
        a = int(120 * (1 - d / 60))
        for k in range(6):
            x = 120 + k * 170 + 30 * math.sin(t + k)
            dr.polygon([(x, 0), (x + 60, 0), (x + 240, H), (x + 120, H)], fill=(255, 255, 255, a // 2))
    speed = 900 if t < T_RISE else -2600
    for x, y, s in SNOW:  # marine snow drifts up as we sink
        yy = (y - t * speed * s * 0.25) % H
        r = 3 * s
        dr.ellipse([x - r, yy - r, x + r, yy + r], fill=(230, 240, 255, int(140 * s)))
    # depth gauge on the left
    dr.rounded_rectangle([60, 520, 90, 1420], 15, fill=(255, 255, 255, 40))
    frac = min(1, math.log10(1 + d) / math.log10(1 + 10935))
    img.alpha_composite(lay)
    dr = ImageDraw.Draw(img)
    dr.rounded_rectangle([60, 520, 90, 520 + 900 * frac], 15, fill=YELLOW + (255,))
    # current marker
    if t < T_RISE:
        i = max(k for k in range(len(MARKS)) if MARKS[k][0] <= t + 0.6) if t >= MARKS[0][0] - 0.6 else -1
        if i >= 0:
            tm, dm, em, ttl = MARKS[i]
            k = t - (tm - 0.6)
            if t <= tm + 0.9 or i == len(MARKS) - 1:  # label only while we are at that depth
                e = EMO[em]
                paste(img, e, W / 2 + 30, 860, 0.5 + 0.5 * back(k / 0.35), min(1, k / 0.2))
                title(img, ttl, k, [WHITE, YELLOW] if len(ttl) > 1 else [YELLOW], y=330, size=96)
            else:
                title(img, ["GOING", "DEEPER..."], t - tm - 0.9, [WHITE, YELLOW], y=330, size=96)
                paste(img, text_img(["↓"], 200, [YELLOW], 8), W / 2 + 30, 860 + 25 * math.sin(t * 6))
    if t >= MARKS[0][0] - 0.3:
        paste(img, text_img([fmt(d)], 72, [WHITE], 9), W / 2 + 30, 1240)
    else:
        title(img, ["HOW DEEP IS", "THE OCEAN?"], t - 0.05, [WHITE, YELLOW], y=330, size=110)
        paste(img, EMO["🌊"], W / 2, 860)
    return img


def twist_frame(t):
    img = grad([(0, hexc("#04102a")), (1, hexc("#000105"))]).convert("RGBA")
    dr = ImageDraw.Draw(img)
    y0, y1 = 560, 1420   # sea surface .. Challenger Deep
    x0, x1 = 300, 860
    dr.rectangle([x0, y0, x1, y1], fill=(10, 40, 100, 255))
    dr.line([(x0 - 40, y0), (x1 + 40, y0)], fill=(120, 200, 255, 255), width=8)
    paste(img, text_img(["SEA LEVEL"], 34, [(120, 200, 255)], 4), x1 + 10, y0 - 30)
    g = ease(t / 1.4)
    h = (y1 - y0) * EVEREST / 10935
    top = y1 - h * g
    dr.polygon([(x0 + 20, y1), ((x0 + x1) / 2, top), (x1 - 20, y1)], fill=(150, 150, 160, 255))
    sh = h * g * 0.18
    dr.polygon([((x0 + x1) / 2 - sh * 0.9, top + sh), ((x0 + x1) / 2, top), ((x0 + x1) / 2 + sh * 0.9, top + sh)], fill=(250, 250, 255, 255))
    if g > 0.98:
        # gap between Everest's peak and the surface
        dr.line([(x1 + 40, y0), (x1 + 40, top)], fill=YELLOW + (255,), width=6)
        for yy in (y0, top):
            dr.line([(x1 + 25, yy), (x1 + 55, yy)], fill=YELLOW + (255,), width=6)
        paste(img, text_img(["1.3 mi", "(2 km)", "TO SPARE"], 40, [YELLOW, YELLOW, WHITE], 6), x1 + 120, (y0 + top) / 2 + 10)
        paste(img, text_img(["MT. EVEREST", "29,032 ft"], 42, [WHITE, WHITE], 6), (x0 + x1) / 2, top + h * 0.45)
    title(img, ["MOUNT EVEREST", "FITS INSIDE!"], t - 0.1, [WHITE, YELLOW], y=330, size=96)
    return img


def frame_at(t):
    if T_TWIST <= t < T_RISE:
        f = twist_frame(t - T_TWIST)
    else:
        f = dive_frame(t)
    return f.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 3.8, 5.9, 7.9, 10.3, 12.8, 15.2, 17.2, 21.3, 22.5, 24.8, 27.9]
        ims = [frame_at(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.8)
    print("done")
