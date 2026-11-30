"""Short #2: Why Do Onions Make You Cry? Usage: python3 -I onion.py <build_dir> [stills]"""
import json, math, random, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa

B = sys.argv[1]
DUR = 37.4
random.seed(21)
T = json.load(open(f"{B}/timings.json"))
STARTS = [0.0] + [t[0] for t in T[1:]]
CHUNKS = make_chunks(T)
KEY = {"ONION", "CRY", "FIGHTING", "BACK.", "CELLS,", "CHEMICALS", "GAS.", "EYES.", "TEARS", "SHARP", "CHILL", "ONION,", "TEARS."}
WHITE = (255, 255, 255)
GREEN, PURP, GAS = (90, 220, 120), (190, 110, 255), (235, 250, 110)

KITCHEN = grad([(0, hexc("#2b2f3a")), (0.62, hexc("#3b4150")), (0.62, hexc("#a8743f")), (1, hexc("#6e4521"))]).convert("RGBA")


def onion_img(r):
    im = Image.new("RGBA", (r * 2 + 40, r * 2 + 120), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx, cy = r + 20, r + 100
    d.polygon([(cx - 30, cy - r + 20), (cx, cy - r - 90), (cx + 30, cy - r + 20)], fill=(190, 140, 70, 255))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(200, 140, 70, 255))
    for k in range(1, 5):  # papery stripes
        w = r * k / 5
        d.arc([cx - w, cy - r, cx + w, cy + r], 200, 340, fill=(160, 100, 45, 255), width=6)
    d.ellipse([cx - 40, cy + r - 30, cx + 40, cy + r + 10], fill=(150, 110, 70, 255))
    return im


def half_onion(r):
    im = Image.new("RGBA", (r * 2 + 20, r * 2 + 20), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    cx = cy = r + 10
    for k in range(6, 0, -1):
        w = r * k / 6
        d.ellipse([cx - w, cy - w, cx + w, cy + w], fill=(245, 235, 255, 255) if k % 2 else (225, 200, 240, 255),
                  outline=(170, 110, 200, 255), width=5)
    return im


ONION, HALF = onion_img(170), half_onion(170)


def board_scene(t, dur):
    img = KITCHEN.copy(); d = ImageDraw.Draw(img)
    d.rounded_rectangle([140, 1050, 940, 1420], 40, fill=(214, 168, 112, 255), outline=(150, 105, 60, 255), width=8)
    img.alpha_composite(HALF, (180, 1060))
    img.alpha_composite(ONION, (540, 820))
    # chopping knife
    up = abs(math.sin(t * 5)) * 120
    kx, ky = 470, 980 - up
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); kd = ImageDraw.Draw(lay)
    kd.polygon([(kx, ky), (kx + 40, ky - 330), (kx + 110, ky - 330), (kx + 100, ky)], fill=(210, 215, 225, 255), outline=(120, 125, 135, 255))
    kd.rounded_rectangle([kx + 40, ky - 520, kx + 110, ky - 330], 18, fill=(40, 30, 25, 255))
    img.alpha_composite(lay)
    return zoom(img, 1 + 0.05 * ease(t / max(dur, 1)))


CELLBG = grad([(0, hexc("#2a1640")), (1, hexc("#120a22"))]).convert("RGBA")
CELLS = [(120 + c * 210 + (r % 2) * 105, 620 + r * 190) for r in range(5) for c in range(5)]


def cells_scene(t, dur, cut):
    img = CELLBG.copy(); lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    cutx = -100 + 1300 * ease(t / 1.2) if cut else -1
    for i, (x, y) in enumerate(CELLS):
        if x > W + 60:
            continue
        broken = cut and x < cutx
        wob = 4 * math.sin(t * 3 + i)
        if not broken:
            d.rounded_rectangle([x - 90, y - 80 + wob, x + 90, y + 80 + wob], 40, fill=(245, 230, 255, 40), outline=(220, 190, 255, 255), width=6)
            d.line([(x, y - 60 + wob), (x, y + 60 + wob)], fill=(220, 190, 255, 160), width=4)
            d.ellipse([x - 60, y - 22 + wob, x - 16, y + 22 + wob], fill=GREEN + (255,))
            d.ellipse([x + 16, y - 22 + wob, x + 60, y + 22 + wob], fill=PURP + (255,))
        else:
            age = (cutx - x) / 400
            d.arc([x - 90, y - 80, x + 90, y + 80], 30, 150, fill=(220, 190, 255, 120), width=5)
            d.arc([x - 90, y - 80, x + 90, y + 80], 210, 330, fill=(220, 190, 255, 120), width=5)
            m = min(1, age * 2)
            d.ellipse([x - 30 * (1 - m) - 22, y - 22, x - 30 * (1 - m) + 22, y + 22], fill=GREEN + (255,))
            d.ellipse([x + 30 * (1 - m) - 22, y - 22, x + 30 * (1 - m) + 22, y + 22], fill=PURP + (255,))
            cyc = (age * 0.8) % 1  # puffs keep rising and fading in a loop
            for g in range(2):  # gas puffs rising
                f = (cyc + g * 0.5) % 1
                gy = y - 30 - f * 300
                gr = 12 + f * 16
                a = int(240 * (1 - f))
                gx = x + (g * 2 - 1) * 25 + 12 * math.sin(f * 6 + i)
                d.ellipse([gx - gr, gy - gr, gx + gr, gy + gr], fill=GAS + (a,))
    if cut and cutx > -50:
        d.line([(cutx - 140, 520), (cutx + 140, 1560)], fill=(230, 235, 245, 255), width=18)
    img.alpha_composite(lay)
    return img


def eye_scene(t, dur, tears):
    img = grad([(0, hexc("#f2c9a6")), (1, hexc("#d9a27c"))]).convert("RGBA")
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    cx, cy = 540, 820
    squint = 0.55 if tears else 1 - 0.25 * ease((t - 1.6) / 0.6)
    h = 200 * squint
    d.ellipse([cx - 330, cy - h, cx + 330, cy + h], fill=(255, 250, 248, 255), outline=(90, 50, 40, 255), width=10)
    red = ease((t - 1.4) / 1.0) if not tears else 1
    for k in range(7):  # red veins
        a = k * 0.9
        x0, y0 = cx + 320 * math.cos(a) * 0.95, cy + h * math.sin(a) * 0.9
        d.line([(x0, y0), ((x0 + cx) / 2 + 20, (y0 + cy) / 2)], fill=(230, 60, 60, int(220 * red)), width=5)
    ir = min(115, h - 10)
    d.ellipse([cx - ir, cy - ir, cx + ir, cy + ir], fill=(90, 60, 35, 255))
    d.ellipse([cx - ir * 0.45, cy - ir * 0.45, cx + ir * 0.45, cy + ir * 0.45], fill=(0, 0, 0, 255))
    d.ellipse([cx + 25, cy - 55, cx + 55, cy - 25], fill=(255, 255, 255, 230))
    d.arc([cx - 360, cy - h - 140, cx + 360, cy + h - 60], 200, 340, fill=(70, 40, 30, 255), width=24)  # brow
    if not tears:  # gas drifting up into the eye
        for g in range(14):
            ph = g / 14
            f = (t * 0.45 + ph) % 1
            gx = 200 + g * 50 + 40 * math.sin(t * 2 + g)
            gy = 1700 - f * 900
            gr = 30 + 20 * ph
            d.ellipse([gx - gr, gy - gr, gx + gr, gy + gr], fill=GAS + (int(170 * (1 - f * 0.6)),))
    else:
        for side in (-1, 1):
            for k in range(4):
                f = (t * 0.8 + k / 4) % 1
                tx = cx + side * 250 + side * 10 * k
                ty = cy + h * 0.6 + f * 650
                d.ellipse([tx - 22, ty - 32, tx + 22, ty + 32], fill=(120, 190, 255, 230))
            d.line([(cx + side * 250, cy + h * 0.6), (cx + side * 260, cy + h * 0.6 + 650)], fill=(120, 190, 255, 120), width=14)
    img.alpha_composite(lay)
    return img


TIPBG = grad([(0, hexc("#0f2a4a")), (1, hexc("#071526"))]).convert("RGBA")


def tips_scene(t, dur):
    img = TIPBG.copy(); d = ImageDraw.Draw(img)
    p1 = back((t - 0.3) / 0.4)
    if p1 > 0:  # snowflake / fridge
        cx, cy, r = 300, 900, 150 * min(1, p1)
        for k in range(6):
            a = k * math.pi / 3
            d.line([(cx, cy), (cx + r * math.cos(a), cy + r * math.sin(a))], fill=(170, 220, 255, 255), width=16)
            for s in (0.55,):
                bx, by = cx + r * s * math.cos(a), cy + r * s * math.sin(a)
                for b in (-0.6, 0.6):
                    d.line([(bx, by), (bx + 50 * math.cos(a + b) * min(1, p1), by + 50 * math.sin(a + b) * min(1, p1))], fill=(170, 220, 255, 255), width=12)
        paste(img, text_img(["CHILL IT"], 64, [(170, 220, 255)], 8), 300, 1120)
    p2 = back((t - 2.0) / 0.4)
    if p2 > 0:  # sharp knife with sparkle
        kx, ky = 640, 1020
        d.polygon([(kx, ky), (kx + 300 * min(1, p2), ky - 40), (kx + 300 * min(1, p2), ky + 40)], fill=(225, 230, 240, 255))
        d.rounded_rectangle([kx - 170, ky - 32, kx, ky + 32], 16, fill=(40, 30, 25, 255))
        s = 30 + 10 * math.sin(t * 8)
        d.polygon([(kx + 250, ky - 60 - s), (kx + 262, ky - 60), (kx + 250, ky - 60 + s), (kx + 238, ky - 60)], fill=(255, 255, 200, 255))
        paste(img, text_img(["SHARP KNIFE"], 64, [YEL], 8), 780, 1120)
    return img


def scene_img(i, t):
    dur = (STARTS[i + 1] if i + 1 < len(STARTS) else DUR) - STARTS[i]
    if i == 0:
        f = board_scene(t, dur)
        title(f, ["YOUR ONION IS", "FIGHTING BACK"], t - 0.1, [WHITE, (255, 90, 60)], size=100)
    elif i == 1:
        f = cells_scene(t, dur, False)
        title(f, ["2 CHEMICALS", "KEPT APART"], t - 0.2, [WHITE, YEL], size=104)
    elif i == 2:
        f = cells_scene(t, dur, True)
        if t < dur * 0.45:
            title(f, ["CUT =", "THEY MIX"], t - 0.1, [WHITE, YEL], size=110)
        else:
            title(f, ["= IRRITATING", "GAS!"], t - dur * 0.45, [WHITE, GAS], size=110)
    elif i == 3:
        f = eye_scene(t, dur, False)
        title(f, ["GAS HITS", "YOUR EYES"], t - 0.1, [WHITE, (255, 80, 60)], size=110)
    elif i == 4:
        f = eye_scene(t, dur, True)
        title(f, ["TEARS =", "WASH IT AWAY"], t - 0.1, [WHITE, (120, 190, 255)], size=110)
    elif i == 5:
        f = tips_scene(t, dur)
        title(f, ["PRO TIP"], t - 0.1, [YEL], size=130)
    else:
        f = board_scene(t, 4)
    return f


def frame_at(t):
    i = max(k for k in range(len(STARTS)) if STARTS[k] <= t)
    f = scene_img(i, t - STARTS[i])
    if i > 0 and t - STARTS[i] < 0.2:
        f = Image.blend(scene_img(i - 1, t - STARTS[i - 1]), f, (t - STARTS[i]) / 0.2)
    caption(f, t, CHUNKS, KEY, y=1380)
    return f.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 3.5, 6.5, 9.5, 12.0, 15.5, 19.5, 23.5, 27.5, 30.5, 34.0, 37.2]
        ims = [frame_at(s).resize((270, 480)) for s in ts]
        sheet = Image.new("RGB", (270 * 6, 480 * 2))
        for k, im in enumerate(ims):
            sheet.paste(im, ((k % 6) * 270, (k // 6) * 480))
        sheet.save(f"{B}/sheet.png")
        sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png")
    print("done")
