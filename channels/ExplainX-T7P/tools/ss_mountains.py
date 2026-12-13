"""ScaleScope #7: Tallest mountains (Denali -> Everest -> Mauna Kea -> Olympus Mons on Mars).
Sunset-sky altimeter: mountains rise from the ground with a live foot counter on a big height gauge,
Mauna Kea floods (most of it is underwater), a passenger jet crosses at ~35,000 ft, then the sky
zooms out and Olympus Mons punches through to ~72,000 ft: about twice as high as planes fly.
Heights are to scale (widths are not). Mountains, jet and gauge are drawn here.
Usage: python3 -I ss_mountains.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
DUR = 18.0
WHITE, YELLOW, CREAM, RED = (255, 255, 255), (255, 214, 70), (255, 236, 200), (255, 120, 80)
GY = 1400                         # ground line on screen
S0, S1 = 0.0275, 0.0112           # px per ft: before / after the zoom-out
T_Z0, T_Z1 = 10.2, 11.4
JET_FT = 35000
T_JET0, T_JET1 = 8.0, 10.2
SEA_FT = 19700                    # Mauna Kea: 33,500 ft from the sea floor, 13,800 ft above the sea

# key, name, height ft, label, x centre px, half width px, shape power, colours (lit, shade), rise t0, t1
MOUNTS = [
    ("denali", "DENALI", 20310, "20,310 ft", 255, 100, 1.15, ("#6b6f9e", "#3e4170"), 1.4, 2.8),
    ("everest", "EVEREST", 29032, "29,032 ft", 445, 108, 0.95, ("#7d6f9c", "#463c6b"), 3.2, 4.8),
    ("maunakea", "MAUNA KEA", 33500, "33,500 ft", 665, 135, 1.7, ("#5a6f80", "#33434f"), 5.2, 6.8),
    ("olympus", "OLYMPUS MONS", 72000, "~72,000 ft", 885, 225, 2.4, ("#d0643a", "#8a3418"), 11.0, 14.0),
]


def scale(t):
    return S0 + (S1 - S0) * ease((t - T_Z0) / (T_Z1 - T_Z0)) if t > T_Z0 else S0


def sky():
    bg = grad([(0, hexc("#0b0a2a")), (0.3, hexc("#3a1d5c")), (0.55, hexc("#a33d6b")), (0.7, hexc("#f08a4b")),
               (0.73, hexc("#ffc46b")), (1, hexc("#2a1622"))]).convert("RGBA")
    glow(bg, 540, GY - 40, 300, (255, 200, 120), 90, 160)  # setting sun behind the range
    d = ImageDraw.Draw(bg); rnd = random.Random(3)
    for _ in range(90):  # stars high up
        x, y, r = rnd.uniform(0, W), rnd.uniform(0, 560), rnd.choice((1.5, 2, 2.5))
        d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, rnd.randint(90, 220)))
    gr = grad([(0, hexc("#3b2230")), (1, hexc("#120a10"))], h=H - GY).convert("RGBA")
    bg.alpha_composite(gr, (0, GY))
    return bg


BG = sky()


def profile(key, hw, power, n=70):
    rnd = random.Random(key)
    pts = []
    for i in range(n + 1):
        u = -1 + 2 * i / n
        y = max(0.0, 1 - abs(u) ** power) if key != "olympus" else max(0.0, 1 - abs(u) ** power) ** 0.8
        if key == "olympus" and abs(u) < 0.12:  # caldera notch at the summit
            y -= 0.03 * (1 - abs(u) / 0.12)
        jag = rnd.uniform(-0.035, 0.035) * (1 - abs(u)) if key in ("denali", "everest") else rnd.uniform(-0.01, 0.01)
        pts.append((u * hw, min(1.0, y + jag) if 0 < i < n else 0.0))
    return pts


PROFILES = {m[0]: profile(m[0], m[5], m[6]) for m in MOUNTS}


def draw_mount(img, m, hpx):
    key, name, hft, lab, cx, hw, pw, (c1, c2), *_ = m
    if hpx < 2:
        return
    pts = [(cx + x, GY - y * hpx) for x, y in PROFILES[key]]
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.polygon(pts, fill=hexc(c1) + (255,))
    # shaded right flank
    peak_i = max(range(len(pts)), key=lambda i: -pts[i][1])
    d.polygon([pts[peak_i]] + pts[peak_i:] + [(cx, GY)], fill=hexc(c2) + (255,))
    if key != "olympus":  # snow cap on the top 18%
        cap = [(x, y) for x, y in pts if y < GY - hpx * 0.82]
        if len(cap) > 2:
            d.polygon(cap, fill=(245, 245, 255, 255))
            d.polygon([p for p in cap if p[0] >= pts[peak_i][0]] + [pts[peak_i]], fill=(200, 205, 235, 255))
    else:  # lava-flow streaks on the Mars shield
        for k in range(-3, 4):
            d.line([(cx + k * hw * 0.18, GY - hpx * 0.75), (cx + k * hw * 0.32, GY - 4)], fill=(170, 70, 35, 160), width=6)
    img.alpha_composite(lay)


def jet(scale_):
    """side-view passenger jet (drawn), nose to the right."""
    w, h = 300, 110
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([20, 44, 270, 70], 13, fill=(245, 245, 250, 255))
    d.polygon([(255, 44), (298, 57), (255, 70)], fill=(245, 245, 250, 255))
    d.polygon([(40, 46), (10, 8), (34, 8), (78, 46)], fill=(225, 60, 60, 255))           # tail fin
    d.polygon([(120, 60), (175, 60), (120, 104), (100, 104)], fill=(200, 205, 220, 255))  # wing
    d.rounded_rectangle([140, 70, 178, 82], 5, fill=(170, 175, 190, 255))                 # engine
    for k in range(9):
        d.ellipse([110 + k * 15, 51, 118 + k * 15, 59], fill=(60, 90, 140, 255))
    return im.resize((int(w * scale_), int(h * scale_)), Image.LANCZOS)


JET = jet(1.0)


def gauge(img, s, t):
    """height ruler on the left edge (every 10,000 ft)."""
    d = ImageDraw.Draw(img)
    d.rectangle([0, 230, 26, GY], fill=(10, 8, 30, 150))
    step = 10000
    k = 0
    while True:
        y = GY - k * step * s
        if y < 250:
            break
        d.line([(0, y), (30, y)], fill=(255, 255, 255, 230), width=4)
        if k:
            lab = text_img([f"{k * 10}K ft"], 34, [WHITE], 7)
            paste(img, lab, 34 + lab.width / 2, y)
        for j in range(1, 5):
            yy = y - j * step / 5 * s
            if yy > 250:
                d.line([(0, yy), (14, yy)], fill=(255, 255, 255, 150), width=2)
        k += 1


def frame_at(t):
    img = BG.copy()
    s = scale(t)
    d = ImageDraw.Draw(img)
    # Olympus Mons sits behind the Earth mountains; it is Mars, so a red ground glow comes with it
    order = [MOUNTS[3]] + MOUNTS[:3]
    heights = {}
    for m in order:
        t0, t1 = m[8], m[9]
        if t < t0:
            continue
        g = ease((t - t0) / (t1 - t0))
        if m[0] == "olympus":
            glow(img, m[4], GY - 30, 260, (255, 90, 40), 80, int(140 * min(1, (t - t0) / 0.6)))
        heights[m[0]] = m[2] * g
        draw_mount(img, m, m[2] * g * s)
    # Mauna Kea's sea: the lower 19,700 ft is underwater
    if t >= 6.6:
        p = ease((t - 6.6) / 0.8)
        mk = MOUNTS[2]
        top = GY - SEA_FT * s * p
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        ld.rectangle([mk[4] - mk[5] + 6, top, mk[4] + mk[5] + 20, GY], fill=(40, 140, 230, 150))
        for k in range(4):
            yy = top + 6 + k * 3
            ld.line([(mk[4] - mk[5] + 6, yy), (mk[4] + mk[5] + 20, yy)], fill=(200, 235, 255, 120), width=2)
        img.alpha_composite(lay)
        if p > 0.9 and t < 11.0:
            lab = text_img(["UNDERWATER"], 34, [(200, 235, 255)], 7)
            paste(img, lab, mk[4], (top + GY) / 2)
    # jet line at 35,000 ft
    if t >= T_JET0:
        y = GY - JET_FT * s
        a = min(1, (t - T_JET0) / 0.4)
        x = 0
        while x < W:
            d.line([(x, y), (x + 26, y)], fill=(255, 255, 255, int(200 * a)), width=4); x += 44
        fx = -300 + (W + 320) * min(1, (t - T_JET0) / (T_JET1 - T_JET0))
        if t > T_JET1:
            fx = W - 330
        img.alpha_composite(JET, (int(fx), int(y - JET.height / 2 - 6)))
        lab = text_img(["JETS ~35,000 FT"], 38, [WHITE], 8)
        paste(img, lab, 150 + lab.width / 2, y - 80, 1.0, a)
    gauge(img, s, t)
    # labels + live counters on each peak
    for m in MOUNTS:
        if m[0] not in heights:
            continue
        hf = heights[m[0]]
        top = GY - hf * s
        done = hf >= m[2] * 0.995
        num = m[3] if done else f"{int(hf):,} ft"
        col = YELLOW if m[0] == "olympus" else WHITE
        nm = text_img([m[1]], 36 if m[0] != "olympus" else 44, [col], 8)
        nb = text_img([num], 34 if m[0] != "olympus" else 44, [col], 8)
        x = max(nm.width / 2 + 40, min(W - nm.width / 2 - 14, m[4]))
        paste(img, nm, x, top - 82)
        paste(img, nb, x, top - 40)
    if t >= 14.4:
        p = ease((t - 14.4) / 0.4)
        lab = text_img(["~2x HIGHER", "THAN PLANES FLY"], 52, [YELLOW, WHITE], 10)
        paste(img, lab, 440, GY - 61000 * s, 0.9 + 0.1 * p, p)
    # titles
    if t < 1.4:
        title(img, ["HOW TALL IS THE", "TALLEST MOUNTAIN?"], t, [WHITE, YELLOW], y=320, size=84)
    elif t >= 11.0:
        title(img, ["ON MARS!"], t - 11.0, [YELLOW], y=320, size=110)
    return img


TICKER = ("DENALI: 20,310 FT   •   EVEREST: 29,032 FT ABOVE SEA LEVEL   •   MAUNA KEA: ~33,500 FT FROM ITS BASE ON THE SEA FLOOR   •   "
          "JETS CRUISE ~35,000 FT   •   OLYMPUS MONS (MARS): ~72,000 FT   •   HEIGHTS TO SCALE, WIDTHS NOT   •   ")


def make_thumb(path):
    ev = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    m = MOUNTS[1]; draw_mount(ev, m, 300); ev = ev.crop(ev.getbbox())
    ol = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    m = MOUNTS[3]; draw_mount(ol, m, 700); ol = ol.crop(ol.getbbox())
    return thumbnail(path, "A MOUNTAIN ON MARS", ["2X HIGHER THAN", "PLANES FLY!"], [ev, ol])


if __name__ == "__main__":
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER)
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 2.2, 3.6, 5.0, 6.2, 7.6, 9.0, 10.8, 12.0, 13.4, 15.0, 17.5]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    print("done")
