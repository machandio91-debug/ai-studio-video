"""ScaleScope #2: Fastest animals race -> falcon dive -> bar chart. Usage: python3 -I ss_race.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from PIL import ImageFont

B = sys.argv[1]
DUR = 28.0
YELLOW, WHITE = (255, 204, 0), (255, 255, 255)
EMOJI_FONT = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
random.seed(2)

# name, emoji, km/h  (sources in the plan)
RACERS = [("HUMAN", "🏃", 44.7), ("HORSE", "🐎", 70.8), ("GREYHOUND", "🐕", 72.0),
          ("PRONGHORN", "🦌", 88.0), ("CHEETAH", "🐆", 100.0)]
FALCON = ("PEREGRINE FALCON", "🦅", 389.0)
T_RACE, K = 2.0, 1.25                      # race start, slow-motion factor
X0, X1 = 150, 960                          # start / finish line (x)
LANE_Y0, LANE_DY = 600, 165
T_WIN, T_WAIT, T_DIVE, T_BARS, T_LOOP = 8.6, 10.4, 12.0, 19.6, 25.2


FLUENT = {"🏃": "Person running", "🐎": "Horse", "🐕": "Dog", "🦌": "Deer", "🐆": "Leopard", "🦅": "Eagle",
          "🌊": "Water wave", "🤿": "Diving mask", "☀️": "Sun", "🏆": "Trophy", "🌑": "New moon", "🐋": "Whale",
          "🌍": "Globe showing americas", "🚢": "Ship", "🕳️": "Hole", "🏔️": "Mountain"}


def emoji(ch, size, flip=True):
    """Microsoft Fluent Emoji (MIT) icon for this emoji character."""
    from fluent import icon
    im = icon(FLUENT[ch], size)
    return im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im


EMO = {n: emoji(e, 104) for n, e, _ in RACERS}
EMO_SMALL = {n: emoji(e, 80) for n, e, _ in RACERS + [FALCON]}
BIRD = emoji(FALCON[1], 230, flip=False).rotate(-55, expand=True, resample=Image.BICUBIC)
BG = grad([(0, hexc("#0e0e12")), (1, hexc("#1c1a10"))]).convert("RGBA")
SKY = grad([(0, hexc("#2a6fd1")), (1, hexc("#9fd6ff"))]).convert("RGBA")
CLOUDS = [(random.randint(-100, W), random.uniform(0, 1), random.uniform(0.6, 1.4)) for _ in range(14)]


def finish_time(v):
    return 100 / (v / 3.6) / K


def race_frame(t_race, show_results):
    img = BG.copy(); d = ImageDraw.Draw(img)
    d.line([(X1 + 30, LANE_Y0 - 90), (X1 + 30, LANE_Y0 + LANE_DY * 4 + 70)], fill=(255, 255, 255, 255), width=8)
    for k in range(0, 14):  # checkered finish
        if k % 2 == 0:
            d.rectangle([X1 + 22, LANE_Y0 - 90 + k * 70, X1 + 38, LANE_Y0 - 55 + k * 70], fill=(10, 10, 10, 255))
    order = sorted(RACERS, key=lambda r: -r[2])
    for i, (name, _, v) in enumerate(RACERS):
        y = LANE_Y0 + i * LANE_DY
        d.rounded_rectangle([X0 - 40, y + 30, X1 + 60, y + 44], 7, fill=(55, 50, 30, 255))
        dist = min(100.0, max(0.0, t_race) * K * v / 3.6)
        x = X0 + (X1 - X0) * dist / 100
        e = EMO[name]
        img.alpha_composite(e, (int(x - e.width / 2), int(y + 30 - e.height)))
        paste(img, text_img([name], 34, [(200, 190, 150)], 0), X0 + 70, y - 72 if False else y + 70)
        if show_results and t_race >= finish_time(v):
            place = order.index((name, _, v)) + 1
            col = YELLOW if place == 1 else WHITE
            paste(img, text_img([f"#{place}  {v * 0.621371:.0f} mph | {v:g} km/h"], 36, [col], 6), X1 - 200, y - 70)
    return img


def dive_frame(t):
    img = SKY.copy(); d = ImageDraw.Draw(img)
    for x, ph, s in CLOUDS:  # clouds rush upward = falling fast
        y = H - ((ph * (H + 400) + t * 1900 * s) % (H + 400)) + 200
        for dx, r in ((-60, 70), (0, 95), (70, 70)):
            d.ellipse([x + dx * s - r * s, y - r * s * 0.6, x + dx * s + r * s, y + r * s * 0.6], fill=(255, 255, 255, 200))
    for k in range(10):  # speed lines
        lx = 200 + k * 75; ly = (t * 2600 + k * 211) % H
        d.line([(lx, ly), (lx, ly + 160)], fill=(255, 255, 255, 150), width=5)
    bx = W / 2 - BIRD.width / 2 + 12 * math.sin(t * 20); by = 760 - BIRD.height / 2
    img.alpha_composite(BIRD, (int(bx), int(by)))
    v = 389 * ease(t / 3.0)
    paste(img, text_img([f"{v * 0.621371:,.0f} mph"], 130, [YELLOW], 12), W / 2, 1150, 1 + 0.04 * math.sin(t * 30) * (t < 3))
    paste(img, text_img([f"{v:,.0f} km/h  IN A DIVE"], 56, [WHITE], 8), W / 2, 1290)
    return img


def bars_frame(t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    rows = RACERS + [FALCON]
    for i, (name, _, v) in enumerate(rows):
        y = 540 + i * 140
        g = ease((t - 0.15 * i) / 1.1)
        wmax = 760
        w = max(8, wmax * v / FALCON[2] * g)
        col = YELLOW if name == FALCON[0] else (230, 230, 230)
        d.rounded_rectangle([200, y, 200 + w, y + 70], 14, fill=col + (255,))
        e = EMO_SMALL[name]
        img.alpha_composite(e, (int(105 - e.width / 2), int(y + 35 - e.height / 2)))
        if g > 0.6:
            txt = f"{v * 0.621371:.0f} mph"
            if w > 400:
                paste(img, text_img([txt], 42, [(14, 14, 18)], 0), 200 + w - 120, y + 36)
            else:
                paste(img, text_img([txt], 40, [WHITE], 5), 200 + w + 110, y + 36)
    return img


def frame_at(t):
    if t < T_RACE:
        f = race_frame(0, False)
        title(f, ["WHO'S THE", "FASTEST?"], t - 0.05, [WHITE, YELLOW], y=330, size=110)
    elif t < T_WIN:
        f = race_frame(t - T_RACE, True)
        title(f, ["100 m RACE"], t - T_RACE, [YELLOW], y=330, size=96)
    elif t < T_WAIT:
        f = race_frame(t - T_RACE, True)
        title(f, ["WINNER:", "CHEETAH ~62 mph"], t - T_WIN, [WHITE, YELLOW], y=330, size=96)
    elif t < T_DIVE:
        f = race_frame(t - T_RACE, True)
        f = Image.blend(f, Image.new("RGBA", f.size, (0, 0, 0, 255)), 0.55 * ease((t - T_WAIT) / 0.4))
        title(f, ["BUT WAIT..."], t - T_WAIT, [WHITE], y=900, size=140)
    elif t < T_BARS:
        f = dive_frame(t - T_DIVE)
        title(f, ["PEREGRINE", "FALCON"], t - T_DIVE - 0.2, [WHITE, YELLOW], y=330, size=110)
    elif t < T_LOOP:
        f = bars_frame(t - T_BARS)
        if t - T_BARS < 3.0:
            title(f, ["ALMOST 4x FASTER", "THAN A CHEETAH"], t - T_BARS - 0.9, [YELLOW, WHITE], y=330, size=84)
        else:
            title(f, ["ALMOST 9x FASTER THAN", "THE FASTEST HUMAN"], t - T_BARS - 3.0, [YELLOW, WHITE], y=330, size=74)
    else:
        f = race_frame(0, False)
        title(f, ["WHO'S THE", "FASTEST?"], t - T_LOOP, [WHITE, YELLOW], y=330, size=110)
    return f.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 3.5, 5.5, 7.8, 9.4, 11.2, 13.0, 16.0, 20.4, 22.5, 24.5, 27.9]
        ims = [frame_at(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.8)
    print("done")
