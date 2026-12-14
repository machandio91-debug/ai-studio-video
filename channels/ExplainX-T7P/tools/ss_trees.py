"""ScaleScope #8: Tallest tree vs the Statue of Liberty vs Big Ben.
Neon-sign shadow reveal: four dark silhouettes stand on a brick-wall stage; one by one each lights up in
neon from the ground up, with a live foot counter. The last silhouette is a tree: Hyperion, the tallest
known tree (~380 ft), about 75 ft taller than the Statue of Liberty. All shapes are drawn here.
Usage: python3 -I ss_trees.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from PIL import ImageChops
from lib import *  # noqa
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
DUR = 18.0
WHITE, YELLOW = (255, 255, 255), (255, 214, 70)
GY, S = 1420, 2.3                  # ground line, px per ft (heights to scale; widths are stylised)

# key, short name, title lines, height ft, label, x centre, neon colour, reveal time
ITEMS = [
    ("sherman", "SHERMAN", ["GENERAL SHERMAN", "biggest tree by volume"], 275, "275 ft", 175, (255, 150, 60), 1.5),
    ("liberty", "LIBERTY", ["STATUE OF LIBERTY", "ground to torch"], 305, "305 ft", 415, (60, 230, 255), 4.0),
    ("bigben", "BIG BEN", ["BIG BEN", "Elizabeth Tower"], 316, "~316 ft", 650, (255, 80, 215), 6.5),
    ("hyperion", "HYPERION", ["HYPERION", "the tallest known tree"], 380, "~380 ft", 885, (120, 255, 110), 9.5),
]
T_GAP = 12.2       # +75 ft bracket
T_END = 13.4       # final title


def mask_for(key, x0):
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m)
    def P(dx, h):
        return (x0 + dx * S, GY - h * S)
    rnd = random.Random(key)
    if key == "sherman":
        d.polygon([P(-26, 0), P(-17, 12), P(-12, 160), P(12, 160), P(17, 12), P(26, 0)], fill=255)
        for _ in range(14):
            h = rnd.uniform(140, 245); dx = rnd.uniform(-22, 22); r = rnd.uniform(18, 30)
            cx, cy = P(dx, h)
            d.ellipse([cx - r * S, cy - r * 0.8 * S, cx + r * S, cy + r * 0.8 * S], fill=255)
        cx, cy = P(0, 255); d.ellipse([cx - 22 * S, cy - 20 * S, cx + 22 * S, cy + 20 * S], fill=255)
        for side in (-1, 1):  # branch stubs
            d.line([P(0, 170), P(side * 34, 200)], fill=255, width=int(5 * S))
    elif key == "liberty":
        d.polygon([P(-38, 0), P(-38, 24), P(-28, 24), P(-24, 140), P(-30, 140), P(-30, 154),
                   P(30, 154), P(30, 140), P(24, 140), P(28, 24), P(38, 24), P(38, 0)], fill=255)   # pedestal
        d.polygon([P(-17, 154), P(-11, 262), P(11, 262), P(17, 154)], fill=255)                     # robe
        cx, cy = P(0, 272); r = 9 * S
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)                                        # head
        for k in range(7):                                                                           # crown rays
            a = math.radians(-90 + (k - 3) * 22)
            d.polygon([(cx + math.cos(a - 0.12) * r, cy + math.sin(a - 0.12) * r), (cx + math.cos(a) * r * 2.0, cy + math.sin(a) * r * 2.0),
                       (cx + math.cos(a + 0.12) * r, cy + math.sin(a + 0.12) * r)], fill=255)
        d.polygon([P(-10, 256), P(-24, 292), P(-18, 294), P(-4, 258)], fill=255)                     # raised arm
        d.polygon([P(-27, 292), P(-16, 292), P(-18, 297), P(-25, 297)], fill=255)                    # torch cup
        d.polygon([P(-25, 297), P(-21.5, 305), P(-18, 297)], fill=255)                               # flame
        d.polygon([P(8, 238), P(20, 232), P(24, 214), P(12, 218)], fill=255)                         # tablet
    elif key == "bigben":
        d.rectangle([*P(-17, 195), *P(17, 0)], fill=255)                                             # shaft
        d.rectangle([*P(-20, 240), *P(20, 195)], fill=255)                                           # clock stage
        cx, cy = P(0, 217); r = 15 * S
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=0)
        d.ellipse([cx - r * 0.78, cy - r * 0.78, cx + r * 0.78, cy + r * 0.78], fill=255)          # clock face ring
        d.line([(cx, cy), (cx, cy - r * 0.6)], fill=0, width=5); d.line([(cx, cy), (cx + r * 0.45, cy + r * 0.1)], fill=0, width=5)
        d.rectangle([*P(-16, 262), *P(16, 240)], fill=255)                                           # belfry
        for k in (-9, 0, 9):
            a0, a1 = P(k - 3, 258), P(k + 3, 244)
            d.rectangle([a0[0], a0[1], a1[0], a1[1]], fill=0)
        d.polygon([P(-18, 262), P(0, 316), P(18, 262)], fill=255)                                    # spire
        for k in (-17, 17):
            d.polygon([P(k - 2.5, 262), P(k, 280), P(k + 2.5, 262)], fill=255)                       # pinnacles
        for k in range(1, 6):                                                                        # windows down the shaft
            a0, a1 = P(-6, 30 + k * 30 + 14), P(6, 30 + k * 30)
            d.rectangle([a0[0], a0[1], a1[0], a1[1]], fill=0)
    elif key == "hyperion":
        d.polygon([P(-11, 0), P(-6, 10), P(-4, 300), P(4, 300), P(6, 10), P(11, 0)], fill=255)      # trunk
        y = 150
        while y < 372:  # layered narrow crown, wider in the middle
            w = 12 + 16 * math.sin(math.pi * (y - 150) / 240) + rnd.uniform(-3, 3)
            d.polygon([P(-w, y), P(rnd.uniform(-3, 3), y + 34), P(w, y + 4)], fill=255)
            y += 18
        d.polygon([P(-6, 360), P(0, 380), P(6, 360)], fill=255)
    return m


def neon(mask, col):
    edge = ImageChops.subtract(mask.filter(ImageFilter.MaxFilter(7)), mask.filter(ImageFilter.MinFilter(3)))
    lit = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    fill = Image.new("RGBA", (W, H), col + (0,)); fill.putalpha(mask.point(lambda v: v * 38 // 255))
    lit.alpha_composite(fill)
    glow_l = Image.new("RGBA", (W, H), col + (0,)); glow_l.putalpha(edge.filter(ImageFilter.GaussianBlur(14)).point(lambda v: min(255, v * 2)))
    lit.alpha_composite(glow_l)
    tube = Image.new("RGBA", (W, H), col + (0,)); tube.putalpha(edge)
    lit.alpha_composite(tube)
    core = Image.new("RGBA", (W, H), (255, 255, 255, 0)); core.putalpha(edge.filter(ImageFilter.MinFilter(3)).point(lambda v: v * 200 // 255))
    lit.alpha_composite(core)
    dark = Image.new("RGBA", (W, H), (14, 12, 20, 0)); dark.putalpha(mask.point(lambda v: v * 245 // 255))
    rim = Image.new("RGBA", (W, H), (90, 85, 110, 0)); rim.putalpha(edge.point(lambda v: v * 110 // 255))
    dark.alpha_composite(rim)
    return lit, dark


def wall():
    bg = Image.new("RGBA", (W, H), (26, 18, 26, 255)); d = ImageDraw.Draw(bg); rnd = random.Random(8)
    bh, bw = 46, 120
    for row in range(0, GY // bh + 1):
        off = (row % 2) * bw // 2
        for c in range(-1, W // bw + 2):
            x, y = c * bw + off, row * bh
            v = rnd.randint(-8, 8)
            d.rectangle([x + 3, y + 3, x + bw - 3, y + bh - 3], fill=(48 + v, 30 + v, 36 + v, 255))
    vig = grad([(0, hexc("#000000")), (0.5, hexc("#000000")), (1, hexc("#000000"))]).convert("RGBA")
    va = Image.new("L", (W, H), 0); ImageDraw.Draw(va).ellipse([-300, 200, W + 300, GY + 500], fill=255)
    va = va.filter(ImageFilter.GaussianBlur(160)).point(lambda v: 210 - v * 190 // 255)
    vig.putalpha(va); bg.alpha_composite(vig)
    fl = grad([(0, hexc("#1c1620")), (1, hexc("#07050a"))], h=H - GY).convert("RGBA")
    bg.alpha_composite(fl, (0, GY))
    ImageDraw.Draw(bg).rectangle([0, GY - 2, W, GY + 2], fill=(120, 100, 130, 255))
    return bg


BG = wall()
SPR = {}
for it in ITEMS:
    SPR[it[0]] = neon(mask_for(it[0], it[5]), it[6])


def reflect(lay):
    """faint mirror of what is lit, on the shiny floor."""
    top = lay.crop((0, GY - 260, W, GY)).transpose(Image.FLIP_TOP_BOTTOM)
    a = top.getchannel("A").point(lambda v: v * 60 // 255)
    top.putalpha(a)
    return top.filter(ImageFilter.GaussianBlur(4))


def flicker(u):
    """neon switch-on: off/on stutter in the first 0.45 s, then steady."""
    if u < 0:
        return 0.0
    for a, b in ((0.0, 0.06), (0.14, 0.2), (0.27, 0.3)):
        if a <= u < b:
            return 1.0
    return 0.15 if u < 0.42 else 1.0


def frame_at(t):
    img = BG.copy()
    lit_all = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for key, short, tl, hft, lab, x0, col, t0 in ITEMS:
        lit, dark = SPR[key]
        img.alpha_composite(dark)
        if t >= t0:
            u = t - t0
            wipe = ease(u / 0.7)
            ytop = int(GY - hft * S * wipe) - 4
            part = Image.new("RGBA", (W, H), (0, 0, 0, 0))
            part.paste(lit.crop((0, ytop, W, H)), (0, ytop))
            if u > 0.7:
                part = lit
            a = flicker(u - 0.7) if u > 0.7 else 1.0
            if a < 1:
                part = part.copy(); part.putalpha(part.getchannel("A").point(lambda v: int(v * a)))
            lit_all.alpha_composite(part)
    img.alpha_composite(lit_all)
    img.alpha_composite(reflect(lit_all), (0, GY))
    # labels: question marks until lit, then short name + live counter
    for key, short, tl, hft, lab, x0, col, t0 in ITEMS:
        top = GY - hft * S
        if t < t0:
            q = text_img(["?"], 64, [(150, 140, 170)], 8)
            paste(img, q, x0, top - 50)
            continue
        u = t - t0
        cur = hft * ease(u / 0.7)
        num = lab if u >= 0.7 else f"{int(cur)} ft"
        nm = text_img([short], 36, [col], 8)
        nb = text_img([num], 36, [WHITE], 8)
        paste(img, nm, x0, top - 84)
        paste(img, nb, x0, top - 44)
    # +75 ft bracket between the Statue's torch and Hyperion's top
    if t >= T_GAP:
        p = ease((t - T_GAP) / 0.5)
        d = ImageDraw.Draw(img)
        y1, y2 = GY - 305 * S, GY - 380 * S
        x = 1040
        d.line([(300, y1), (W - 20, y1)], fill=(60, 230, 255, int(220 * p)), width=4)
        d.line([(x, y1), (x, y1 - (y1 - y2) * p)], fill=YELLOW + (255,), width=7)
        d.line([(x - 18, y1), (x + 18, y1)], fill=YELLOW + (255,), width=7)
        if p > 0.98:
            d.line([(x - 18, y2), (x + 18, y2)], fill=YELLOW + (255,), width=7)
        g = text_img(["+75", "FT"], 44, [YELLOW, YELLOW], 10)
        paste(img, g, x - 18, y1 + 70, 1.0, p)
    # titles
    if t < ITEMS[0][7]:
        title(img, ["WHICH ONE IS", "THE TALLEST?"], t, [WHITE, YELLOW], y=335, size=88)
    elif t < T_END:
        i = max(j for j, it in enumerate(ITEMS) if t >= it[7])
        tl = ITEMS[i][2]
        title(img, tl, t - ITEMS[i][7], [ITEMS[i][6], WHITE], y=335, size=78 if len(tl[0]) > 12 else 92)
    else:
        title(img, ["A TREE TALLER THAN", "THE STATUE OF LIBERTY!"], t - T_END, [WHITE, YELLOW], y=335, size=72)
    return img


TICKER = ("HYPERION (COAST REDWOOD): ~380 FT, TALLEST KNOWN TREE   •   STATUE OF LIBERTY: 305 FT GROUND TO TORCH   •   "
          "BIG BEN (ELIZABETH TOWER): ~316 FT   •   GENERAL SHERMAN: 275 FT, BIGGEST TREE BY VOLUME   •   ")


def make_thumb(path):
    out = []
    for key in ("liberty", "hyperion"):
        lit, _ = SPR[key]
        bb = lit.getbbox(); out.append(lit.crop(bb))
    return thumbnail(path, "TALLEST TREE ON EARTH", ["TALLER THAN", "LIBERTY!"], out)


if __name__ == "__main__":
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER)
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 1.9, 3.0, 4.6, 7.0, 8.5, 9.9, 10.5, 11.5, 12.6, 14.0, 17.0]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png")
        full(14.0).convert("RGB").save(f"{B}/big.png"); sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    print("done")
