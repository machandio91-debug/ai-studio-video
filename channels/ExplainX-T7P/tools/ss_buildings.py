"""ScaleScope #4: Tallest buildings over time (skyline race + year counter). Usage: python3 -I ss_buildings.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from fluent import icon

B = sys.argv[1]
DUR = 28.0
YELLOW, WHITE = (255, 204, 0), (255, 255, 255)
FT = 3.28084
random.seed(8)

# name (2 lines), year, height m, colour  -- selected record-holders, sources in the plan
BLD = [
    (["CITY HALL", "PHILADELPHIA"], 1901, 167, "#8a7a6a"),
    (["WOOLWORTH", "BUILDING"], 1913, 241, "#9aa4b5"),
    (["CHRYSLER", "BUILDING"], 1930, 319, "#b8c2cf"),
    (["EMPIRE STATE", "BUILDING"], 1931, 381, "#c9b99a"),
    (["WILLIS", "TOWER"], 1974, 442, "#3d4452"),
    (["PETRONAS", "TOWERS"], 1998, 452, "#a9b6c6"),
    (["TAIPEI 101", ""], 2004, 508, "#5f8f7a"),
    (["BURJ KHALIFA", ""], 2010, 828, "#c7d6e6"),
]
STAGE = [2.0, 3.9, 5.7, 7.5, 9.6, 11.6, 13.6, 19.6]   # Burj (twist) at ~70%
T_BUILD = 23.4   # "coming soon" tower under construction
T_LOOP = 26.0
STATUE_M = 93
GROUND = 1240
TOPMAX = 600     # highest pixel a building top may reach
STATUE = icon("Statue of liberty", 400)
CROWN = icon("Crown", 110)
CRANE = icon("Building construction", 140)
STARS = [(random.randint(0, W), random.randint(0, GROUND), random.random()) for _ in range(140)]
SKY = grad([(0, hexc("#070818")), (0.68, hexc("#1b1640")), (0.68, hexc("#1b1640")), (1, hexc("#0b0a14"))]).convert("RGBA")
_d = ImageDraw.Draw(SKY)
for x, y, b in STARS:
    v = int(60 + 120 * b); _d.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(v, v, v + 20, 255))


def stage_at(t):
    return max([-1] + [i for i, s in enumerate(STAGE) if s <= t])


def target_scale(i):
    tallest = BLD[i][2] if i >= 0 else STATUE_M * 2.6
    return (GROUND - TOPMAX) / tallest


def scale_at(t):
    if t >= T_LOOP:  # zoom back to the 1900 view
        p = ease((t - T_LOOP) / 1.6)
        a, b = math.log(target_scale(len(BLD) - 1) * 0.72), math.log(target_scale(-1))
        return math.exp(a + (b - a) * p)
    i = stage_at(t)
    cur = target_scale(i) * (0.72 if t >= T_BUILD else 1.0) if i == len(BLD) - 1 else target_scale(i)
    if t >= T_BUILD:
        p = ease((t - T_BUILD) / 0.8)
        a, b = math.log(target_scale(i)), math.log(target_scale(i) * 0.72)
        return math.exp(a + (b - a) * p)
    if i >= 0 and t - STAGE[i] < 0.8:
        prev = math.log(target_scale(i - 1)); c = math.log(cur)
        return math.exp(prev + (c - prev) * ease((t - STAGE[i]) / 0.8))
    return cur


def year_at(t):
    if t < STAGE[0]:
        return 1900
    if t >= T_LOOP:
        return int(2010 + (1900 - 2010) * ease((t - T_LOOP) / 1.6))
    i = stage_at(t)
    y0 = BLD[i][1]
    if i + 1 < len(BLD) and t > STAGE[i + 1] - 0.9:  # count up to the next record year
        y1 = BLD[i + 1][1]; p = (t - (STAGE[i + 1] - 0.9)) / 0.9
        return int(y0 + (y1 - y0) * min(1, p))
    return y0


def draw_building(img, x, h, w, col, rise, crown):
    if h * rise < 2:
        return
    top = GROUND - h * rise
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    c = hexc(col)
    d.rectangle([x - w / 2, top, x + w / 2, GROUND], fill=c + (255,))
    d.rectangle([x - w / 2, top, x - w / 2 + w * 0.18, GROUND], fill=tuple(int(v * 0.75) for v in c) + (255,))
    if h > 60:  # window grid
        rows = int((GROUND - top) / 22)
        for r in range(rows):
            yy = GROUND - 14 - r * 22
            for k in range(3):
                xx = x - w / 2 + w * (0.3 + k * 0.22)
                lit = (r * 7 + k * 3 + int(x)) % 5 != 0
                d.rectangle([xx, yy - 8, xx + w * 0.1, yy], fill=(255, 230, 150, 210) if lit else (40, 40, 60, 200))
    d.polygon([(x - w * 0.12, top), (x, top - min(60, h * 0.08)), (x + w * 0.12, top)], fill=c + (255,))  # spire
    img.alpha_composite(lay)
    if crown:
        glow(img, x, top - 90, 90, (255, 200, 60), 30, 140)
        img.alpha_composite(CROWN, (int(x - CROWN.width / 2), int(top - 60 - CROWN.height)))


def frame_at(t):
    img = SKY.copy(); d = ImageDraw.Draw(img)
    d.rectangle([0, GROUND, W, H], fill=(18, 16, 28, 255))
    d.line([(0, GROUND), (W, GROUND)], fill=(80, 80, 110, 255), width=4)
    s = scale_at(t)
    i = stage_at(t) if t < T_LOOP else len(BLD) - 1
    fade = 1 - ease((t - T_LOOP) / 1.2) if t >= T_LOOP else 1
    # statue of liberty reference, always at the far left
    sh = STATUE_M * s
    st = STATUE.resize((max(2, int(STATUE.width * sh / STATUE.height)), max(2, int(sh))), Image.LANCZOS)
    sx = max(110, st.width // 2 + 20)
    img.alpha_composite(st, (sx - st.width // 2, GROUND - st.height))
    if sh > 60:
        lab = text_img(["LIBERTY", "305 ft"], 26, [WHITE, YELLOW], 4)
        paste(img, lab, max(sx, lab.width / 2 + 8), GROUND + 42)
    # last 4 record-holders, newest on the right
    shown = list(range(max(0, i - 3), i + 1)) if i >= 0 else []
    for slot, k in enumerate(shown):
        name, yr, hm, col = BLD[k]
        x = 300 + (slot + (4 - len(shown))) * 200 - (110 * ease((t - T_BUILD) / 1.0) if T_BUILD <= t < T_LOOP + 0.6 else 0)
        rise = ease((t - STAGE[k]) / 0.8) if t < T_LOOP else 1
        draw_building(img, x, hm * s * fade, 150, col, rise, crown=(k == i and t < T_LOOP))
        if fade > 0.5:
            paste(img, text_img([str(yr)], 38, [YELLOW if k == i else (170, 170, 190)], 5), x, GROUND + 34)
    if t >= T_BUILD and t < T_LOOP + 0.6:  # coming soon: 1 km tower under construction
        p = ease((t - T_BUILD) / 1.0) * fade
        xx = 985; hh = 1000 * s * p
        lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        for yy in range(int(GROUND - hh), GROUND, 18):
            ld.line([(xx - 50, yy), (xx + 50, yy)], fill=(255, 204, 0, 150), width=3)
        ld.line([(xx - 50, GROUND), (xx - 50, GROUND - hh)], fill=(255, 204, 0, 220), width=5)
        ld.line([(xx + 50, GROUND), (xx + 50, GROUND - hh)], fill=(255, 204, 0, 220), width=5)
        img.alpha_composite(lay)
        if p > 0.9:
            img.alpha_composite(CRANE, (int(xx - CRANE.width / 2), int(GROUND - hh - CRANE.height + 30)))
    # year counter + info card
    paste(img, text_img([str(year_at(t))], 110, [WHITE], 10), W / 2, 1360)
    if t < STAGE[0] or t >= T_LOOP:
        title(img, ["THE WORLD'S", "TALLEST BUILDING"], t if t < STAGE[0] else t - T_LOOP, [WHITE, YELLOW], y=300, size=96)
    elif t >= T_BUILD:
        title(img, ["COMING SOON:", "1 KILOMETER TALL"], t - T_BUILD, [WHITE, YELLOW], y=300, size=96)
        paste(img, text_img(["JEDDAH TOWER: 3,281+ ft | 1,000+ m (planned)"], 34, [YELLOW], 5), W / 2, 420)
    else:
        name, yr, hm, col = BLD[i]
        tt = t - STAGE[i]
        if i == len(BLD) - 1 and t < STAGE[i] + 2.2:
            title(img, ["THEN THIS", "HAPPENED..."], tt, [WHITE, YELLOW], y=300, size=104)
        else:
            title(img, [l for l in name if l], tt - (2.2 if i == len(BLD) - 1 else 0), [WHITE, YELLOW], y=300, size=92)
            paste(img, text_img([f"{hm * FT:,.0f} ft  |  {hm} m"], 52, [YELLOW], 7), W / 2, 440)
    paste(img, text_img(["Selected record-holders"], 26, [(150, 150, 170)], 0), W / 2, 1432)
    return img.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 3.0, 4.8, 6.6, 8.6, 10.6, 12.6, 15.0, 20.4, 22.6, 24.8, 27.9]
        ims = [frame_at(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.8)
    print("done")
