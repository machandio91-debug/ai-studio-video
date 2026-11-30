"""ScaleScope logo (800x800), banner (2048x1152), watermark (150x150). Usage: python3 -I branding_scalescope.py <out_dir>"""
import math, random, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib as L
from PIL import Image, ImageDraw
OUT = sys.argv[1]
YEL, BLK = (255, 204, 0), (14, 14, 18)
random.seed(9)


def logo(S):
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    c = S / 2; R = S * 0.48
    d.ellipse([c - R, c - R, c + R, c + R], fill=BLK + (255,))
    # ruler ring with tick marks
    r1 = R * 0.92
    for k in range(60):
        a = 2 * math.pi * k / 60 - math.pi / 2
        ln = R * (0.16 if k % 5 == 0 else 0.08)
        w = int(S * (0.014 if k % 5 == 0 else 0.008))
        d.line([(c + r1 * math.cos(a), c + r1 * math.sin(a)), (c + (r1 - ln) * math.cos(a), c + (r1 - ln) * math.sin(a))], fill=YEL + (255,), width=max(1, w))
    # three growing bars = "scale"
    bw = S * 0.11; base = c + S * 0.2
    for i, h in enumerate((0.16, 0.28, 0.42)):
        x = c - bw * 1.7 + i * bw * 1.2
        d.rounded_rectangle([x, base - S * h, x + bw, base], int(bw * 0.25), fill=YEL + (255,))
    return im


lg = logo(800)
lg.save(f"{OUT}/logo_800.png")
lg.resize((150, 150), Image.LANCZOS).save(f"{OUT}/watermark_150.png")

W, H = 2048, 1152
img = L.grad([(0, L.hexc("#0e0e12")), (1, L.hexc("#1c1a10"))], h=H, w=W).convert("RGBA")
d = ImageDraw.Draw(img)
# background: faint growing bars like a chart
for i in range(26):
    x = 40 + i * 78; h = 120 + (i % 7) * 70 + random.randint(0, 60)
    d.rounded_rectangle([x, H - h, x + 46, H], 10, fill=(255, 204, 0, 255) if False else (40, 36, 18, 255))
L.glow(img, 1024, 576, 420, (255, 170, 0), 160, 70)
L.W, L.H = W, H
img.alpha_composite(logo(200), (300 - 100, 576 - 100))
L.paste(img, L.text_img(["HOW BIG? HOW FAST? HOW DEEP?"], 58, [YEL], 0), 1024, 525)
L.paste(img, L.text_img(["THE WORLD, COMPARED."], 84, [(255, 255, 255)], 0), 1024, 610)
L.paste(img, L.text_img(["NEW COMPARISON SHORTS EVERY DAY"], 34, [(200, 190, 150)], 0), 1024, 690)
img.convert("RGB").save(f"{OUT}/banner_2048x1152.png")
pv = img.copy(); pd = ImageDraw.Draw(pv)
pd.rectangle([(W - 1235) // 2, (H - 338) // 2, (W + 1235) // 2, (H + 338) // 2], outline=(255, 60, 60, 255), width=4)
pd.rectangle([(W - 1546) // 2, (H - 423) // 2, (W + 1546) // 2, (H + 423) // 2], outline=(80, 200, 255, 255), width=3)
pv.convert("RGB").resize((1024, 576)).save(f"{OUT}/banner_preview_safe_area.png")
print("ok")
