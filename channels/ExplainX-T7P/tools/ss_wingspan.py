"""ScaleScope #27: Biggest wingspans ever (nested top-view silhouettes, all on one centre, then a small-plane twist).
Silhouettes are drawn here (simple flat shapes), no icons. Usage: python3 -I ss_wingspan.py <build_dir> [stills]"""
import math, os, random, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa

B = sys.argv[1]
DUR = 28.0
YELLOW, WHITE, GREY = (255, 204, 0), (255, 255, 255), (150, 160, 180)
FT = 3.28084
CX, CY = W / 2, 880
random.seed(27)

# name lines, span m, label, kind, colour, stage time   -- sources in the plan
FLYERS = [
    (["YOUR ARM SPAN"], 1.8, "~6 ft | ~1.8 m", "human", "#f2a65a", 2.0),
    (["BALD EAGLE"], 2.3, "up to ~7.5 ft | 2.3 m", "bird", "#8a5a3c", 4.4),
    (["ANDEAN", "CONDOR"], 3.3, "up to ~10.8 ft | 3.3 m", "bird", "#3b3b46", 6.8),
    (["WANDERING", "ALBATROSS"], 3.5, "up to ~11.5 ft | 3.5 m", "bird", "#e9eef5", 9.2),
    (["QUETZALCOATLUS"], 10.5, "~33-36 ft | ~10-11 m (est.)", "ptero", "#c8743f", 14.0),
]
T_AGO, T_PLANE, T_LOOP = 12.0, 19.6, 25.4
PLANE_SPAN, PLANE_LEN = 11.0, 8.3
BG = grad([(0, hexc("#2b6fb3")), (0.7, hexc("#8fc6ee")), (1, hexc("#cfe8f7"))]).convert("RGBA")
CLOUDS = [(random.uniform(-100, W + 100), random.uniform(150, 1700), random.uniform(0.5, 1.3)) for _ in range(12)]


def stage_at(t):
    return max([-1] + [i for i, f in enumerate(FLYERS) if f[5] <= t])


def span_view(i):
    return FLYERS[max(i, 0)][1]


def scale_at(t):
    target = lambda span: 900 / span
    if t >= T_LOOP:
        p = ease((t - T_LOOP) / 1.4)
        a, b = math.log(target(PLANE_SPAN * 1.05)), math.log(target(FLYERS[0][1]))
        return math.exp(a + (b - a) * p)
    if t >= T_PLANE:
        p = ease((t - T_PLANE) / 0.9)
        a, b = math.log(target(FLYERS[-1][1])), math.log(target(PLANE_SPAN * 1.05))
        return math.exp(a + (b - a) * p)
    i = stage_at(t)
    if i >= 1 and t - FLYERS[i][5] < 0.9:
        a, b = math.log(target(span_view(i - 1))), math.log(target(span_view(i)))
        return math.exp(a + (b - a) * ease((t - FLYERS[i][5]) / 0.9))
    return target(span_view(i))


def shape(d, kind, span, col, alpha=255):
    """Top-view silhouette centred on (CX, CY), wing tip to wing tip = span pixels."""
    c = hexc(col) + (alpha,)
    h = span / 2
    if kind == "human":  # front view, arms out (arm span ~ height)
        d.ellipse([CX - span * 0.07, CY - span * 0.5, CX + span * 0.07, CY - span * 0.36], fill=c)
        d.rounded_rectangle([CX - span * 0.11, CY - span * 0.35, CX + span * 0.11, CY + span * 0.08], span * 0.04, fill=c)
        d.rounded_rectangle([CX - h, CY - span * 0.33, CX + h, CY - span * 0.26], span * 0.03, fill=c)
        d.rounded_rectangle([CX - span * 0.1, CY + span * 0.04, CX - span * 0.02, CY + span * 0.5], span * 0.03, fill=c)
        d.rounded_rectangle([CX + span * 0.02, CY + span * 0.04, CX + span * 0.1, CY + span * 0.5], span * 0.03, fill=c)
    elif kind == "bird":
        body = span * 0.32
        d.ellipse([CX - span * 0.05, CY - body * 0.55, CX + span * 0.05, CY + body * 0.45], fill=c)
        d.ellipse([CX - span * 0.035, CY - body * 0.75, CX + span * 0.035, CY - body * 0.45], fill=c)
        for sgn in (-1, 1):
            d.polygon([(CX, CY - span * 0.06), (CX + sgn * h * 0.55, CY - span * 0.1), (CX + sgn * h, CY - span * 0.02),
                       (CX + sgn * h * 0.8, CY + span * 0.04), (CX + sgn * h * 0.3, CY + span * 0.07), (CX, CY + span * 0.06)], fill=c)
        d.polygon([(CX - span * 0.05, CY + body * 0.35), (CX + span * 0.05, CY + body * 0.35), (CX + span * 0.07, CY + body * 0.6),
                   (CX - span * 0.07, CY + body * 0.6)], fill=c)
    elif kind == "ptero":
        d.ellipse([CX - span * 0.035, CY - span * 0.08, CX + span * 0.035, CY + span * 0.1], fill=c)
        d.rounded_rectangle([CX - span * 0.012, CY - span * 0.3, CX + span * 0.012, CY - span * 0.06], span * 0.01, fill=c)  # long neck
        d.polygon([(CX - span * 0.03, CY - span * 0.3), (CX + span * 0.03, CY - span * 0.3), (CX, CY - span * 0.46)], fill=c)  # beak
        d.polygon([(CX - span * 0.02, CY - span * 0.29), (CX - span * 0.09, CY - span * 0.24), (CX - span * 0.01, CY - span * 0.26)], fill=c)  # crest
        for sgn in (-1, 1):
            d.polygon([(CX, CY - span * 0.05), (CX + sgn * h * 0.5, CY - span * 0.09), (CX + sgn * h, CY - span * 0.06),
                       (CX + sgn * h * 0.55, CY + span * 0.01), (CX + sgn * h * 0.2, CY + span * 0.08), (CX, CY + span * 0.09)], fill=c)
    elif kind == "plane":  # small high-wing plane, top view
        L = span * PLANE_LEN / PLANE_SPAN
        d.rounded_rectangle([CX - span * 0.045, CY - L * 0.45, CX + span * 0.045, CY + L * 0.55], span * 0.04, fill=c)
        d.rounded_rectangle([CX - h, CY - L * 0.2, CX + h, CY - L * 0.06], span * 0.01, fill=c)
        d.rounded_rectangle([CX - span * 0.16, CY + L * 0.42, CX + span * 0.16, CY + L * 0.52], span * 0.01, fill=c)
        d.rectangle([CX - span * 0.12, CY - L * 0.48, CX + span * 0.12, CY - L * 0.45], fill=c)  # propeller


def bracket(img, span, label, y):
    d = ImageDraw.Draw(img)
    x0, x1 = CX - span / 2, CX + span / 2
    d.line([(x0, y), (x1, y)], fill=WHITE + (255,), width=5)
    for xx in (x0, x1):
        d.line([(xx, y - 16), (xx, y + 16)], fill=WHITE + (255,), width=5)
    paste(img, text_img([label], 52 if len(label) < 22 else 44, [YELLOW], 7), W / 2, y + 70)


def frame_at(t):
    img = BG.copy(); d = ImageDraw.Draw(img)
    for x, y, s in CLOUDS:  # slow clouds = gliding
        xx = (x - t * 40 * s) % (W + 400) - 200
        for dx, r in ((-60, 60), (0, 85), (70, 60)):
            d.ellipse([xx + dx * s - r * s, y - r * s * 0.5, xx + dx * s + r * s, y + r * s * 0.5], fill=(255, 255, 255, 120))
    s = scale_at(t)
    i = max(0, stage_at(t)) if t < T_LOOP else 0
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
    if T_PLANE <= t < T_LOOP + 0.8:  # the plane sits behind everything
        a = int(200 * min(1, (t - T_PLANE) / 0.6) * (1 - ease((t - T_LOOP) / 0.8) if t >= T_LOOP else 1))
        shape(ld, "plane", PLANE_SPAN * s, "#ffffff", a)
    shown = list(range(0, i + 1)) if t < T_LOOP else [0]
    if t < T_LOOP and T_AGO <= t < FLYERS[-1][5]:
        shown = list(range(0, 4))
    for k in sorted(shown, key=lambda k: -FLYERS[k][1]):  # biggest behind
        name, span, lab, kind, col, ts = FLYERS[k]
        grow = 1.0 if (k == 0 or k != i) else ease((t - ts) / 0.5)
        a = int(255 * grow)
        if kind == "human" and (i > 0 or t >= T_PLANE) and t < T_LOOP:
            a = 120  # see-through so the wings behind stay visible
        shape(ld, kind, span * s * (0.6 + 0.4 * grow), col, a)
    img.alpha_composite(lay)
    # text
    if t < FLYERS[0][5] or t >= T_LOOP:
        title(img, ["WHO HAS THE", "BIGGEST WINGS?"], t if t < FLYERS[0][5] else t - T_LOOP, [WHITE, YELLOW], y=320, size=104)
    elif T_AGO <= t < FLYERS[-1][5]:
        title(img, ["BUT MILLIONS OF", "YEARS AGO..."], t - T_AGO, [WHITE, YELLOW], y=320, size=100)
    elif t >= T_PLANE:
        title(img, ["AS WIDE AS A", "SMALL PLANE!"], t - T_PLANE, [WHITE, YELLOW], y=320, size=104)
        if t - T_PLANE > 1.0:
            bracket(img, PLANE_SPAN * s, "Small plane: ~36 ft | 11 m", 1260)
    else:
        name, span, lab, kind, col, ts = FLYERS[i]
        title(img, name, t - ts, [WHITE, YELLOW] if len(name) > 1 else [YELLOW], y=320, size=100 if len(name[0]) < 14 else 88)
        if t - ts > 0.5:
            bracket(img, span * s, lab, 1260)
    paste(img, text_img(["Wingspan, tip to tip. Extinct sizes are estimates"], 26, [(30, 50, 80)], 0), W / 2, 1430)
    return img.convert("RGB")


if __name__ == "__main__":
    if len(sys.argv) > 2 and sys.argv[2] == "stills":
        ts = [0.8, 3.2, 5.6, 8.0, 10.6, 12.8, 15.6, 18.4, 20.4, 23.0, 25.8, 27.9]
        ims = [frame_at(x).resize((270, 480)) for x in ts]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, im in enumerate(ims):
            sh.paste(im, ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(frame_at, DUR, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.8)
    print("done")
