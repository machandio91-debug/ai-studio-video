"""ScaleScope community post image (1080x1080). Usage: python3 -I ss_post.py <out.png> "<LINE1>|<LINE2>" "<sub line>" <emoji-free labels comma list> <hex colors comma list> <relative sizes comma list>
Draws a quiz card: big question, row of circles (sized by relative size), labels, brand footer."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import lib as L
from PIL import Image, ImageDraw
OUT, Q, SUB, LABS, COLS, SIZES = sys.argv[1:7]
EMOJIS = sys.argv[7].split(",") if len(sys.argv) > 7 else None  # optional: one emoji per option, drawn inside the circle
L.W = L.H = 1080
W = H = 1080
YEL = (255, 204, 0)
img = L.grad([(0, L.hexc("#0e0e12")), (1, L.hexc("#1c1a10"))], h=H, w=W).convert("RGBA")
L.glow(img, 540, 600, 380, (255, 170, 0), 150, 60)
L.paste(img, L.text_img(Q.split("|"), 84, [(255, 255, 255), YEL], 10), 540, 200)
labs = LABS.split(","); cols = [L.hexc(c) for c in COLS.split(",")]; sz = [float(x) for x in SIZES.split(",")]
n = len(labs); slot = W / n; mx = max(sz)
d = ImageDraw.Draw(img)
for i, (lab, col, s) in enumerate(zip(labs, cols, sz)):
    cx = slot * (i + 0.5); r = max(18, (slot * 0.42) * s / mx); base = 720
    d.ellipse([cx - r, base - 2 * r, cx + r, base], fill=col + (255,))
    d.ellipse([cx - r * 0.7, base - 1.85 * r, cx + r * 0.45, base - 0.75 * r], fill=tuple(min(255, c + 35) for c in col) + (255,))
    if EMOJIS:
        from PIL import ImageFont
        ef = ImageFont.truetype("/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf", 109)
        em = Image.new("RGBA", (160, 160), (0, 0, 0, 0)); ImageDraw.Draw(em).text((10, 10), EMOJIS[i], font=ef, embedded_color=True)
        em = em.crop(em.getbbox()); k = (r * 1.15) / max(em.size)
        em = em.resize((int(em.width * k), int(em.height * k)), Image.LANCZOS)
        img.alpha_composite(em, (int(cx - em.width / 2), int(base - r - em.height / 2)))
        d = ImageDraw.Draw(img)
    L.paste(img, L.text_img([lab], 40, [(255, 255, 255)], 6), cx, base + 50)
    L.paste(img, L.text_img(["ABCD"[i]], 54, [YEL], 7), cx, base + 120)
L.paste(img, L.text_img([SUB], 40, [(200, 190, 150)], 5), 540, 920)
L.paste(img, L.text_img(["SCALESCOPE"], 36, [YEL], 0), 540, 1020)
img.convert("RGB").save(OUT)
print("ok")
