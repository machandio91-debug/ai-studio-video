"""ScaleScope poll option images (1080x1080, one per option, Fluent icon + 2-line name).
Usage: python3 -I ss_poll_options.py <out_dir> "Icon|LINE ONE|LINE TWO" (or "file:<png>|...") "Icon|..." "Icon|..."
Writes poll_option_1.png .. poll_option_3.png. Use the SAME words in the YouTube poll text."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa
from fluent import icon

OUT = sys.argv[1]
S = 1080
WHITE = (255, 255, 255)
for n, spec in enumerate(sys.argv[2:5], 1):
    ic, l1, l2 = (spec.split("|") + ["", ""])[:3]
    img = grad([(0, hexc("#0b3a78")), (1, hexc("#030914"))], h=S, w=S).convert("RGBA")
    glow(img, S / 2, 430, 330, (90, 170, 255), 120, 120)
    if ic.startswith("file:"):  # a drawn icon saved as PNG
        im = Image.open(ic[5:]).convert("RGBA"); im = im.crop(im.getbbox())
        k = 520 / max(im.size); im = im.resize((int(im.width * k), int(im.height * k)))
    else:
        im = icon(ic, 520)
    img.alpha_composite(im, (int(S / 2 - im.width / 2), int(430 - im.height / 2)))
    lines = [l for l in (l1, l2) if l]
    paste(img, text_img(lines, 96, [WHITE if len(lines) > 1 else (255, 204, 0), (255, 204, 0)], 10), S / 2, 860)
    img.convert("RGB").save(f"{OUT}/poll_option_{n}.png")
print("ok")
