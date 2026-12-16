"""ScaleScope "Money at Scale" M1: how tall is a stack of $100 bills worth $1 million, $100 million, $1 billion, $1 trillion?
A US note is 0.0043 in (0.10922 mm) thick (BEP). $1M = 10,000 notes = 1.09 m (3.6 ft); $100M = 109 m (358 ft) ~ a whole
football field incl. end zones (360 ft) stood on end; $1B = 1.09 km (3,583 ft) > tallest building 828 m (2,717 ft);
$1T = 1,092 km (679 mi), ~2.7x the space station's ~400 km (~250 mi) orbit.
Format (2i model "How big is a trillion?" Shorts): one stack grows, camera zooms out on a log scale past familiar
things, stamp at each goal, loop back to the start. All shapes drawn here; icons Fluent Emoji (MIT).
Usage: python3 ss_stack.py <build_dir> [stills]"""
import math, os, random, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import numpy as np
from lib import *  # noqa
from fluent import icon
from ss_news import news_wrap, thumbnail

B = sys.argv[1]
WHITE, YELLOW, GREEN, MINT, BLUE = (255, 255, 255), (255, 214, 70), (60, 220, 130), (170, 255, 200), (130, 200, 255)
NOTE_M = 0.0043 * 0.0254          # 0.10922 mm per note
def height_of(usd):
    return usd / 100 * NOTE_M      # metres

# goals (USD) and screen times
GOALS = [1e6, 1e8, 1e9, 1e12]
T_GROW = [(0.3, 4.4), (5.4, 9.8), (10.8, 14.8), (15.8, 21.0)]   # stack grows inside each window
HOLD = 1.0
FINAL = 22.0              # question card
DUR = 25.5
LOOP0 = DUR - 0.7         # quick zoom back down to the start
GY, PH = 1440, 760        # ground y, view height in px (top of view at GY - PH)
SX, RX = 330, 740         # stack x, reference x
V0 = 2.4                  # first view height (m)


def bg():
    img = grad([(0, hexc("#04150e")), (0.6, hexc("#0b2c1c")), (1, hexc("#06120c"))]).convert("RGBA")
    return img


BG = bg()
SPACE = grad([(0, hexc("#010208")), (1, hexc("#071528"))]).convert("RGBA")
_r = random.Random(4)
STARS = [(_r.randrange(W), _r.randrange(230, 1500), _r.choice([2, 2, 3, 4])) for _ in range(220)]
ICONS = {}


def ic(name, size):
    if (name, size) not in ICONS:
        ICONS[(name, size)] = icon(name, size)
    return ICONS[(name, size)]


def usd_at(t):
    """Money in the stack at screen time t (log growth inside windows, hold between)."""
    prev = 0.0
    for g, (a, b) in zip(GOALS, T_GROW):
        if t < a:
            return prev
        if t < b:
            p = (t - a) / (b - a)
            p = p * p * (3 - 2 * p)
            if prev == 0:
                return g * p
            return math.exp(math.log(prev) + (math.log(g) - math.log(prev)) * p)
        prev = g
    return prev


def view_h(h):
    return max(V0, h / 0.78)


def fmt_h(h):
    if h < 1000:
        ft = h / 0.3048
        return f"{h:,.1f} m  /  {ft:,.0f} ft" if h < 100 else f"{h:,.0f} m  /  {ft:,.0f} ft"
    km, mi = h / 1000, h / 1609.344
    return f"{km:,.2f} km  /  {mi:,.2f} mi" if km < 10 else f"{km:,.0f} km  /  {mi:,.0f} mi"


def draw_stack(img, h, ppm):
    d = ImageDraw.Draw(img)
    top = GY - h * ppm
    w = 170
    x0, x1 = SX - w / 2, SX + w / 2
    if h * ppm < 1:
        return top
    d.rectangle([x0, top, x1, GY], fill=(46, 140, 80, 255))
    d.rectangle([x0, top, x0 + 18, GY], fill=(30, 105, 60, 255))           # side shade
    d.rectangle([x1 - 26, top, x1, GY], fill=(70, 175, 105, 255))           # light edge
    step = 0.010922 * 100 * ppm                                            # one $1M "brick" of 100 bundles... drawn as bands
    band = 0.010922 * ppm                                                  # one bundle (100 notes) in px
    if band >= 4:
        y = GY
        while y > top:
            d.line([(x0, y), (x1, y)], fill=(25, 90, 50, 255), width=1)
            d.rectangle([SX - 22, y - band * 0.65, SX + 22, y - band * 0.35], fill=(235, 225, 190, 255))   # paper band
            y -= band
    glow(img, SX, top, 70, GREEN, 40, 120)
    # top note (generic, drawn here: not a copy of a real note design)
    cap = Image.new("RGBA", (w + 20, 56), (0, 0, 0, 0)); cd = ImageDraw.Draw(cap)
    cd.rounded_rectangle([0, 0, w + 19, 55], 8, fill=(200, 235, 205, 255), outline=(40, 120, 70, 255), width=4)
    cd.ellipse([(w + 20) / 2 - 20, 8, (w + 20) / 2 + 20, 48], outline=(40, 120, 70, 255), width=3)
    t = text_img(["100"], 26, [(40, 120, 70)], 0); cap.alpha_composite(t, (8, 14))
    cap.alpha_composite(t, (w + 12 - t.width, 14))
    paste(img, cap, SX, top - 24)
    return top


def ref_label(img, lines, cols, x, y, a=1.0):
    paste(img, text_img(lines, 34, cols, 7), x, y, 1, a)


def draw_refs(img, V, ppm, h):
    d = ImageDraw.Draw(img)
    # person 1.75 m
    ph = 1.75 * ppm
    if ph > 6:
        im = ic("Person standing", 400)
        paste(img, im, RX, GY - ph / 2, ph / im.height)
        if ph > 120:
            ref_label(img, ["YOU", "5 ft 9 in"], [WHITE, MINT], RX + 150, GY - ph - 10, min(1, (ph - 120) / 100))
    # football field incl. end zones 120 yd = 109.73 m long, 53.33 yd wide, stood on its end
    fh, fw = 109.73 * ppm, max(40, 48.77 * ppm)
    if 6 < fh < 1.3 * PH and V < 2500:
        x0 = RX - fw / 2
        a = min(1.0, (fh - 6) / 60, (1.3 * PH - fh) / (0.3 * PH)) * (1 if V < 1600 else max(0, (2500 - V) / 900))
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        ld.rectangle([x0, GY - fh, x0 + fw, GY], fill=(40, 150, 60, 255))
        ez = 9.144 * ppm
        ld.rectangle([x0, GY - ez, x0 + fw, GY], fill=(25, 110, 45, 255))
        ld.rectangle([x0, GY - fh, x0 + fw, GY - fh + ez], fill=(25, 110, 45, 255))
        if ez > 3:
            for k in range(1, 12):
                yy = GY - ez - k * (91.44 / 10) * ppm + 0 if k < 11 else GY - fh + ez
                ld.line([(x0, yy), (x0 + fw, yy)], fill=(240, 255, 240, 255), width=2)
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(lay)
        if fh > 200:
            ref_label(img, ["FOOTBALL FIELD", "(stood on end)", "360 ft"], [WHITE, MINT, YELLOW],
                      RX, GY - fh * 0.5, a)
    # world's tallest building 828 m (generic drawn tower)
    th = 828 * ppm
    if 8 < th < 1.3 * PH and V < 60000:
        a = min(1.0, (th - 8) / 80, (1.3 * PH - th) / (0.3 * PH)) * (1 if V < 20000 else max(0, (60000 - V) / 40000))
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        bw = max(14, 130 * ppm * 1.0)
        pts = [(RX - bw / 2, GY), (RX - bw * 0.30, GY - th * 0.45), (RX - bw * 0.15, GY - th * 0.72),
               (RX - bw * 0.05, GY - th * 0.88), (RX, GY - th), (RX + bw * 0.05, GY - th * 0.88),
               (RX + bw * 0.15, GY - th * 0.72), (RX + bw * 0.30, GY - th * 0.45), (RX + bw / 2, GY)]
        ld.polygon(pts, fill=(150, 185, 215, 255))
        ld.polygon(pts[:5] + [(RX, GY)], fill=(115, 150, 185, 255))
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(lay)
        if th > 200:
            ref_label(img, ["TALLEST BUILDING", "ON EARTH", "828 m / 2,717 ft"], [WHITE, WHITE, YELLOW],
                      RX + 70, max(760, GY - th - 90), a)
    # airliners cruise ~35,000 ft (10.7 km)
    ah = 10668 * ppm
    if V > 3000 and ah > 30 and GY - ah > 760:
        a = min(1, (V - 3000) / 3000)
        im = ic("Airplane", 140)
        paste(img, im, RX + 40, GY - ah, 1, a)
        ref_label(img, ["PLANES FLY HERE", "~35,000 ft"], [WHITE, MINT], RX + 40, GY - ah + 100, a)
    # space station orbit ~400 km (~250 mi)
    sh = 400e3 * ppm
    if V > 60000 and GY - sh > 760:
        a = min(1, (V - 60000) / 80000, (GY - sh - 760) / 80)
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
        for x in range(0, W, 40):
            ld.line([(x, GY - sh), (x + 22, GY - sh)], fill=(130, 200, 255, int(200 * a)), width=4)
        img.alpha_composite(lay)
        paste(img, ic("Satellite", 150), RX + 40, GY - sh - 70, 1, a)
        ref_label(img, ["SPACE STATION", "~400 km / ~250 mi"], [WHITE, BLUE], RX + 40, GY - sh + 70, a)
    # ground
    d.rectangle([0, GY, W, GY + 8], fill=(120, 200, 140, 255))


def header(img, usd):
    paste(img, text_img(["A STACK OF $100 BILLS"], 46, [WHITE], 8), W / 2, 268)
    paste(img, text_img(["$" + f"{int(round(usd)):,}"], 92, [GREEN], 12), W / 2, 368)


def stamp(img, lines, cols, t0, t, y):
    p = t - t0
    sc = 1.6 - 0.6 * ease(min(1, p / 0.18))
    lab = text_img(lines, 76, cols, 12)
    pad = 28
    box = Image.new("RGBA", (lab.width + 2 * pad, lab.height + 2 * pad), (0, 0, 0, 0))
    bd = ImageDraw.Draw(box)
    bd.rounded_rectangle([0, 0, box.width - 1, box.height - 1], 30, fill=(10, 40, 25, 235), outline=YELLOW + (255,), width=8)
    box.alpha_composite(lab, (pad, pad))
    box = box.rotate(-4, expand=True, resample=Image.BICUBIC)
    paste(img, box, W / 2, y, sc * min(1.0, 1000 / box.width))


STAMPS = [
    (["$1 MILLION =", "3.6 FT TALL"], "ABOUT WAIST-HIGH ON YOU"),
    (["$100 MILLION =", "358 FT TALL"], "A WHOLE FOOTBALL FIELD!"),
    (["$1 BILLION =", "3,583 FT TALL"], "TALLER THAN ANY BUILDING"),
    (["$1 TRILLION =", "679 MILES HIGH"], "2.7x HIGHER THAN THE SPACE STATION"),
]


def scene(t, stamps=True):
    usd = usd_at(t)
    h = height_of(usd)
    V = view_h(h)
    ppm = PH / V
    # space fade with altitude of the view
    s = max(0.0, min(1.0, (math.log10(V) - math.log10(8000)) / (math.log10(120000) - math.log10(8000))))
    img = BG.copy()
    if s > 0:
        img = Image.blend(img, SPACE, s)
        d = ImageDraw.Draw(img)
        for x, y, r in STARS:
            if y < GY - 20:
                d.ellipse([x - r / 2, y - r / 2, x + r / 2, y + r / 2], fill=(255, 255, 255, int(220 * s)))
    draw_refs(img, V, ppm, h)
    top = draw_stack(img, h, ppm)
    # live height tag beside the stack top
    tag = text_img([fmt_h(h)], 38, [YELLOW], 8)
    ty = max(720, min(GY - 40, top))
    paste(img, tag, min(W - tag.width / 2 - 20, SX + 90 + tag.width / 2), ty - 46)
    header(img, usd)
    for k, (g, (a, b)) in enumerate(zip(GOALS, T_GROW)):
        if stamps and b <= t < b + HOLD + (0.6 if k == 3 else 0):
            lines, sub = STAMPS[k]
            stamp(img, lines, [WHITE, YELLOW], b, t, 560)
            paste(img, text_img([sub], 40 if k < 3 else 36, [MINT], 8), W / 2, 712, 1, ease((t - b - 0.2) / 0.3))
    return img


def final(t):
    img = scene(T_GROW[3][1] + 0.01, False)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, int(205 * ease((t - FINAL) / 0.4))))
    img.alpha_composite(lay)
    rows = [("$1 MILLION", "3.6 ft"), ("$100 MILLION", "358 ft"), ("$1 BILLION", "0.68 mi"), ("$1 TRILLION", "679 mi")]
    for i, (a, b) in enumerate(rows):
        q = ease((t - FINAL - 0.15 - i * 0.25) / 0.35)
        if q > 0:
            y = 620 + i * 150
            paste(img, text_img([a], 58, [GREEN], 8), 330, y, 1, q)
            paste(img, text_img([b], 58, [WHITE], 8), 790, y, 1, q)
    if t > FINAL + 1.4:
        paste(img, text_img(["Which one shocked you?"], 54, [YELLOW], 8), W / 2, 1280, 1, ease((t - FINAL - 1.4) / 0.4))
    return img


def frame_at(t):
    if t >= LOOP0:                       # fast zoom back to the empty start (loop)
        p = (t - LOOP0) / (DUR - LOOP0)
        usd = math.exp(math.log(1e12) + (math.log(2e5) - math.log(1e12)) * ease(p))
        img = BG.copy()
        V = view_h(height_of(usd)); ppm = PH / V
        draw_refs(img, V, ppm, height_of(usd)); draw_stack(img, height_of(usd), ppm); header(img, 0)
        return img
    if t >= FINAL:
        return final(t)
    img = scene(t)
    for tc in [b for _, b in T_GROW]:
        if tc <= t < tc + 0.1:
            img = Image.blend(img.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.5 * (1 - (t - tc) / 0.1)).convert("RGBA")
    return img


TICKER = ("$100 BILL: 0.0043 IN THICK   •   $1 MILLION: 3.6 FT   •   $100 MILLION: 358 FT   •   $1 BILLION: 3,583 FT   •   "
          "$1 TRILLION: 679 MILES   •   JUST MATH, NOT FINANCIAL ADVICE   •   ")


def make_thumb(path):
    st = Image.new("RGBA", (230, 600), (0, 0, 0, 0)); d = ImageDraw.Draw(st)
    d.rectangle([20, 40, 210, 600], fill=(46, 140, 80, 255)); d.rectangle([20, 40, 40, 600], fill=(30, 105, 60, 255))
    for y in range(60, 600, 24):
        d.line([(20, y), (210, y)], fill=(25, 90, 50, 255), width=2)
    d.rounded_rectangle([5, 10, 225, 60], 8, fill=(200, 235, 205, 255), outline=(40, 120, 70, 255), width=4)
    return thumbnail(path, "$1 TRILLION IN $100 BILLS", ["679 MILES", "HIGH!"],
                     [st, icon("Satellite", 380)], tag="MONEY AT SCALE")


def sfx(total, sr=44100):
    n = int(total * sr); a = np.zeros(n); rnd = np.random.default_rng(5)
    def put(t, w):
        i = int(t * sr); L = min(len(w), n - i)
        if L > 0 and i >= 0: a[i:i + L] += w[:L]
    tt = np.arange(int(0.05 * sr)) / sr
    flick = rnd.normal(0, 1, len(tt)) * np.exp(-tt * 90) * 0.12          # bill riffle
    for (ga, gb) in T_GROW:
        t = ga
        while t < gb:
            put(t, flick * rnd.uniform(0.5, 1.0)); t += 0.07
        t2 = np.arange(int(0.5 * sr)) / sr                               # stamp thump
        f = 60 + 80 * np.exp(-t2 * 25)
        put(gb, np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t2 * 10) * 0.9 + rnd.normal(0, 1, len(t2)) * np.exp(-t2 * 40) * 0.3)
        w = np.arange(int(0.5 * sr)) / sr                                # whoosh into the zoom
        put(gb + HOLD - 0.3, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.5) ** 2 * 0.18)
    t3 = np.arange(int(1.2 * sr)) / sr
    put(FINAL + 1.4, sum(np.sin(2 * np.pi * f * t3) for f in (880, 1320, 1760)) * np.exp(-t3 * 3) * 0.16)
    w = np.arange(int(0.7 * sr)) / sr
    put(LOOP0, rnd.normal(0, 1, len(w)) * np.sin(np.pi * w / 0.7) ** 2 * 0.22)
    return a, sr


if __name__ == "__main__":
    print({g: round(height_of(g), 3) for g in GOALS}, "DUR", DUR)
    make_thumb(f"{B}/thumbnail.jpg")
    full = news_wrap(frame_at, TICKER, tag="MONEY AT SCALE")
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.0, 2.5, 4.8, 7.0, 10.3, 12.5, 15.2, 17.5, 19.5, 21.4, 23.6, DUR - 0.3]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for k, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((k % 6) * 270, (k // 6) * 480))
        sh.save(f"{B}/sheet.png")
        for x in (4.8, 10.3, 15.2, 21.4, 23.6):
            full(x).convert("RGB").save(f"{B}/big_{x}.png")
        sys.exit()
    render(full, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 21.5)
    import soundfile as sf
    D = T_GROW[3]
    subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{DUR:.2f}", f"{D[0]:.2f}",
                    f"{T_GROW[2][0]:.2f}", f"{D[0]:.2f}", "124", "50"], check=True)
    mus, sr = sf.read(f"{B}/music.wav")
    fx, _ = sfx(len(mus) / sr, sr)
    if mus.ndim > 1: fx = np.stack([fx, fx], 1)
    out = mus * 0.8 + fx
    sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                    "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                    "-shortest", f"{B}/final.mp4"], check=True)
    print("done", DUR)
