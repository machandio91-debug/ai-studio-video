"""Channel banner (2048x1152) + video watermark (150x150). Usage: python3 -I branding.py <out_dir>"""
import math, random, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib as L
from PIL import Image, ImageDraw, ImageFilter
OUT = sys.argv[1]
random.seed(4)

# ---------- banner ----------
W, H = 2048, 1152
img = L.grad([(0, L.hexc("#040814")), (0.5, L.hexc("#0a1838")), (1, L.hexc("#040814"))], h=H, w=W).convert("RGBA")
d = ImageDraw.Draw(img)
for _ in range(500):
    x, y, b = random.randint(0, W), random.randint(0, H), random.random()
    v = int(70 + 150 * b); r = 1 + b * 1.6
    d.ellipse([x - r, y - r, x + r, y + r], fill=(v, v, min(255, v + 30), 255))
L.glow(img, 1024, 576, 520, (30, 120, 255), 180, 120)
L.glow(img, 1024, 576, 260, (0, 200, 255), 120, 70)
# thin orbit rings
lay = Image.new("RGBA", img.size, (0, 0, 0, 0)); ld = ImageDraw.Draw(lay)
for k, (rx, ry, a) in enumerate([(820, 230, 70), (700, 300, 50)]):
    ld.ellipse([1024 - rx, 576 - ry, 1024 + rx, 576 + ry], outline=(80, 190, 255, a), width=3)
img.alpha_composite(lay)
# small icons on the sides (outside the text area but inside the desktop band)
def icon_sun(cx, cy):
    L.glow(img, cx, cy, 70, (255, 120, 60), 25, 200)
    ImageDraw.Draw(img).ellipse([cx - 38, cy - 38, cx + 38, cy + 38], fill=(255, 90, 50, 255))
def icon_drop(cx, cy):
    dd = ImageDraw.Draw(img)
    dd.polygon([(cx, cy - 55), (cx - 34, cy + 5), (cx + 34, cy + 5)], fill=(60, 160, 255, 255))
    dd.ellipse([cx - 36, cy - 20, cx + 36, cy + 50], fill=(60, 160, 255, 255))
def icon_atom(cx, cy):
    a = Image.new("RGBA", (220, 220), (0, 0, 0, 0)); ad = ImageDraw.Draw(a)
    ad.ellipse([10, 80, 210, 140], outline=(120, 220, 255, 255), width=6)
    a1 = a.rotate(60, resample=Image.BICUBIC); a2 = a.rotate(-60, resample=Image.BICUBIC)
    img.alpha_composite(a, (cx - 110, cy - 110)); img.alpha_composite(a1, (cx - 110, cy - 110)); img.alpha_composite(a2, (cx - 110, cy - 110))
    ImageDraw.Draw(img).ellipse([cx - 16, cy - 16, cx + 16, cy + 16], fill=(255, 220, 80, 255))
icon_sun(330, 576); icon_drop(1718, 560)
L.W, L.H = W, H
L.paste(img, L.text_img(["EVERYDAY THINGS."], 96, [(255, 255, 255)], 0), 1024, 520)
L.paste(img, L.text_img(["HIDDEN SCIENCE."], 96, [(70, 190, 255)], 0), 1024, 620)
L.paste(img, L.text_img(["NEW SCIENCE SHORTS DAILY  •  DEEP DIVES EVERY 3 DAYS"], 34, [(180, 200, 230)], 0), 1024, 705)
img.convert("RGB").save(f"{OUT}/banner_2048x1152.png")
# preview with safe-area guides
pv = img.copy(); pd = ImageDraw.Draw(pv)
pd.rectangle([(W - 1235) // 2, (H - 338) // 2, (W + 1235) // 2, (H + 338) // 2], outline=(255, 60, 60, 255), width=4)
pd.rectangle([(W - 1546) // 2, (H - 423) // 2, (W + 1546) // 2, (H + 423) // 2], outline=(255, 220, 60, 255), width=3)
pv.convert("RGB").resize((1024, 576)).save(f"{OUT}/banner_preview_safe_area.png")

# ---------- watermark ----------
S = 600
wm = Image.new("RGBA", (S, S), (0, 0, 0, 0))
L.glow(wm, S // 2, S // 2, 250, (0, 170, 255), 40, 200)
wd = ImageDraw.Draw(wm)
wd.ellipse([70, 70, S - 70, S - 70], fill=(8, 30, 70, 255), outline=(60, 210, 255, 255), width=26)
c, k = S // 2, 95
wd.line([(c - k, c - k), (c + k, c + k)], fill=(120, 240, 255, 255), width=58)
wd.line([(c - k, c + k), (c + k, c - k)], fill=(120, 240, 255, 255), width=58)
wm.resize((150, 150), Image.LANCZOS).save(f"{OUT}/watermark_150.png")
print("ok")
