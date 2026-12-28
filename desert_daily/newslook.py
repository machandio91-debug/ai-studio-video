"""Desert Crops World "news desk" look: our own design in the TV-news genre
(navy + red bars, bold condensed caps, lower thirds, a ticker, a corner badge).
No other channel's logo, name or layout is copied. Fonts: Anton + Oswald (SIL OFL, commercial use OK).

  python desert_daily/newslook.py demo <bg.jpg> <inset.jpg> <out_dir>    -> sample thumbnail + overlays
"""
import os, sys
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ANTON = os.path.join(HERE, 'fonts', 'Anton-Regular.ttf')
OSWALD = os.path.join(HERE, 'fonts', 'Oswald.ttf')
NAVY, NAVY2 = (10, 26, 64), (22, 52, 120)
RED, YELLOW, WHITE = (214, 24, 32), (255, 214, 0), (255, 255, 255)
BRAND = 'DESERT CROPS WORLD'
DESK = 'FARM REPORT'          # our label; never "breaking news" (that would mislead)


def font(path, size, weight=None):
    f = ImageFont.truetype(path, size)
    if weight:
        try:
            f.set_variation_by_name(weight)
        except Exception:
            pass
    return f


def tw(d, text, f):
    b = d.textbbox((0, 0), text, font=f)
    return b[2] - b[0], b[3] - b[1], b[1]


def fit(d, text, path, size, max_w):
    while size > 20:
        f = font(path, size)
        if tw(d, text, f)[0] <= max_w:
            return f
        size -= 4
    return font(path, size)


def gradient(w, h, a, b):
    g = Image.new('RGB', (w, h), a); px = g.load()
    for x in range(w):
        t = x / max(w - 1, 1)
        c = tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
        for y in range(h):
            px[x, y] = c
    return g


def badge(size=110):
    """Corner badge: red square with DCW, thin white frame."""
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, 0, size - 1, size - 1], fill=RED + (235,), outline=WHITE, width=max(2, size // 30))
    f = fit(d, 'DCW', ANTON, int(size * 0.5), int(size * 0.8))
    w, h, top = tw(d, 'DCW', f)
    d.text(((size - w) / 2, (size - h) / 2 - top), 'DCW', font=f, fill=WHITE)
    return im


def headline_lines(text):
    """'WORD WORD *KEY* WORD' -> two balanced lines; *word* is drawn yellow."""
    words = text.upper().split()
    if len(words) <= 2 or len(text) <= 14:
        return [words]
    best, cut = 1e9, 1
    for i in range(1, len(words)):
        diff = abs(len(' '.join(words[:i])) - len(' '.join(words[i:])))
        if diff < best:
            best, cut = diff, i
    return [words[:cut], words[cut:]]


def draw_words(d, x, y, words, f, colors=(WHITE, YELLOW), stroke=0, key=False):
    """*marked words* (one or several in a row, even across lines) are drawn in the accent colour.
    Returns whether the highlight is still open at the end of this line."""
    for w in words:
        start, end = w.startswith('*'), w.endswith('*') and len(w) > 1
        key = key or start
        w = w.strip('*')
        d.text((x, y), w, font=f, fill=colors[1] if key else colors[0], stroke_width=stroke, stroke_fill=(0, 0, 0))
        x += tw(d, w + ' ', f)[0]
        if end:
            key = False
    return key


# ------------------------------------------------------------------ thumbnail 1280x720
def thumbnail(bg, inset, headline, out, tag=DESK):
    W, H = 1280, 720
    im = ImageOps.fit(Image.open(bg).convert('RGB'), (W, H), Image.LANCZOS)
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.3)).enhance(1.1)
    # darken the lower part so the headline block pops
    shade = Image.new('L', (W, H), 0); sd = ImageDraw.Draw(shade)
    for y in range(H):
        sd.line([(0, y), (W, y)], fill=int(max(0, (y - H * 0.35) / (H * 0.65)) * 170))
    im = Image.composite(Image.new('RGB', (W, H), (0, 0, 0)), im, shade)
    d = ImageDraw.Draw(im)
    # inset box (close-up) top-right, white frame + red underline
    if inset:
        bw, bh = 430, 290; x0, y0 = W - bw - 36, 36
        ins = ImageOps.fit(Image.open(inset).convert('RGB'), (bw, bh), Image.LANCZOS)
        ins = ImageEnhance.Color(ins).enhance(1.25)
        sh = Image.new('RGBA', (bw + 30, bh + 30), (0, 0, 0, 0))
        ImageDraw.Draw(sh).rectangle([15, 15, bw + 15, bh + 15], fill=(0, 0, 0, 160))
        im.paste(sh.filter(ImageFilter.GaussianBlur(10)), (x0 - 7, y0 - 3), sh.filter(ImageFilter.GaussianBlur(10)))
        im.paste(ins, (x0, y0))
        d.rectangle([x0 - 6, y0 - 6, x0 + bw + 5, y0 + bh + 5], outline=WHITE, width=6)
        d.rectangle([x0 - 6, y0 + bh + 6, x0 + bw + 5, y0 + bh + 18], fill=RED)
    # red tag, slanted right edge
    ft = font(ANTON, 46); tww, thh, ttop = tw(d, tag, ft)
    tx, ty, th = 40, 40, 74
    d.polygon([(tx, ty), (tx + tww + 56, ty), (tx + tww + 36, ty + th), (tx, ty + th)], fill=RED)
    d.text((tx + 20, ty + (th - thh) / 2 - ttop), tag, font=ft, fill=WHITE)
    # headline on a navy band
    lines = headline_lines(headline)
    size = 150 if len(lines) == 1 else 118
    plain = max((' '.join(w.strip('*') for w in l) for l in lines), key=len)
    f = fit(d, plain, ANTON, size, W - 120)
    lh = tw(d, 'AG', f)[1] + 18
    band_h = lh * len(lines) + 40; by = H - band_h - 58
    band = gradient(W, band_h, NAVY, NAVY2)
    im.paste(band, (0, by)); d.rectangle([0, by - 8, W, by], fill=RED)
    y = by + 20 - tw(d, 'AG', f)[2]
    key = False
    for l in lines:
        key = draw_words(d, 50, y, l, f, key=key); y += lh
    # brand strip
    d.rectangle([0, H - 58, W, H], fill=(6, 14, 34))
    fb = font(OSWALD, 30, 'SemiBold')
    bw_, bh_, btop = tw(d, BRAND, fb)
    b = badge(46); im.paste(b, (40, H - 52), b)
    d.text((100, H - 29 - bh_ / 2 - btop), BRAND, font=fb, fill=WHITE)
    im.save(out, quality=92)


# ------------------------------------------------------------------ long video overlays (1920x1080)
def lower_third(title, out, W=1920, H=1080, tag=DESK):
    """Chapter lower third: red tag over a white title bar with a navy end cap."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    ft = font(ANTON, 40); tww, thh, ttop = tw(d, tag, ft)
    f = fit(d, title.upper(), ANTON, 66, W - 420)
    w, h, top = tw(d, title.upper(), f)
    x0, y0, bh = 90, H - 250, 104
    d.rectangle([x0, y0 - 58, x0 + tww + 44, y0], fill=RED)
    d.text((x0 + 22, y0 - 29 - thh / 2 - ttop), tag, font=ft, fill=WHITE)
    d.rectangle([x0, y0, x0 + w + 80, y0 + bh], fill=(250, 250, 250))
    d.rectangle([x0, y0 + bh, x0 + w + 80, y0 + bh + 10], fill=NAVY)
    d.text((x0 + 40, y0 + (bh - h) / 2 - top), title.upper(), font=f, fill=NAVY)
    im.save(out)


def corner_badge(out, size=96):
    badge(size).save(out)


def ticker_bar(out_bar, out_label, W=1920, H=1080, label='DCW FACTS'):
    """Bottom ticker: navy bar (under the moving text) + red label (drawn over it). Returns the label width."""
    y = H - 64
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rectangle([0, y, W, H], fill=NAVY + (235,)); d.rectangle([0, y - 4, W, y], fill=RED)
    im.save(out_bar)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    fl = font(ANTON, 34); w, h, top = tw(d, label, fl)
    d.rectangle([0, y, w + 44, H], fill=RED)
    d.text((22, y + 32 - h / 2 - top), label, font=fl, fill=WHITE)
    im.save(out_label)
    return w + 44


# ------------------------------------------------------------------ Shorts overlays (1080x1920)
def short_frame(out, W=1080, H=1920, tag=DESK):
    """Always-on frame for Shorts: red tag top-left, brand strip at the bottom."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    ft = font(ANTON, 44); tww, thh, ttop = tw(d, tag, ft)
    tx, ty, th = 40, 120, 70
    d.polygon([(tx, ty), (tx + tww + 54, ty), (tx + tww + 34, ty + th), (tx, ty + th)], fill=RED + (240,))
    d.text((tx + 20, ty + th / 2 - thh / 2 - ttop), tag, font=ft, fill=WHITE)
    y = H - 330
    d.rectangle([0, y, W, y + 64], fill=NAVY + (225,)); d.rectangle([0, y - 4, W, y], fill=RED)
    fb = font(OSWALD, 32, 'SemiBold'); w, h, top = tw(d, BRAND, fb)
    b = badge(48); im.paste(b, (30, y + 8), b)
    d.text((96, y + 32 - h / 2 - top), BRAND, font=fb, fill=WHITE)
    im.save(out)


def short_hook(text, out, W=1080, H=1920):
    """v3 hook: huge yellow words at the top with a thick black outline (no band), like viral story Shorts."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    plain = text.upper().replace('*', '')
    f = fit(d, plain, ANTON, 200, W - 100)
    w, h, top = tw(d, plain, f)
    d.text(((W - w) / 2, 300 - top), plain, font=f, fill=(255, 214, 0), stroke_width=14, stroke_fill=(0, 0, 0))
    im.save(out)


def short_headline(text, out, W=1080, H=1920):
    """On-screen line for a Short: navy band with white caps (key words *in stars* go yellow)."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    lines = headline_lines(text)
    plain = max((' '.join(w.strip('*') for w in l) for l in lines), key=len)
    f = fit(d, plain, ANTON, 92, W - 120)
    lh = tw(d, 'AG', f)[1] + 16
    bh = lh * len(lines) + 34; y0 = 230
    d.rectangle([0, y0, W, y0 + bh], fill=NAVY + (235,))
    d.rectangle([0, y0 + bh, W, y0 + bh + 8], fill=RED)
    y = y0 + 17 - tw(d, 'AG', f)[2]
    key = False
    for l in lines:
        lw = tw(d, ' '.join(w.strip('*') for w in l), f)[0]
        key = draw_words(d, (W - lw) / 2, y, l, f, key=key); y += lh
    im.save(out)


def short_caption(text, out, W=1080, H=1920, y_center=1180):
    """Big spoken-word caption chunk for a Short (white caps, black outline; *key* words yellow)."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    words = text.upper().split()
    plain = ' '.join(w.strip('*') for w in words)
    f = fit(d, plain, ANTON, 108, W - 140)
    lw, lh, top = tw(d, plain, f)
    draw_words(d, (W - lw) / 2, y_center - lh / 2 - top, words, f, stroke=9)
    im.save(out)


def short_cover(bg, headline, out, W=1080, H=1920, tag=DESK):
    """9:16 cover / thumbnail for a Short: photo + red tag + big navy headline band + brand strip."""
    im = ImageOps.fit(Image.open(bg).convert('RGB'), (W, H), Image.LANCZOS)
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.3)).enhance(1.1)
    d = ImageDraw.Draw(im)
    ft = font(ANTON, 64); tww, thh, ttop = tw(d, tag, ft)
    tx, ty, th = 50, 150, 100
    d.polygon([(tx, ty), (tx + tww + 76, ty), (tx + tww + 48, ty + th), (tx, ty + th)], fill=RED)
    d.text((tx + 28, ty + th / 2 - thh / 2 - ttop), tag, font=ft, fill=WHITE)
    words = headline.upper().split()
    lines, cur = [], []
    for w in words:                                    # up to ~3 short lines
        if cur and len(' '.join(x.strip('*') for x in cur + [w])) > 13:
            lines.append(cur); cur = []
        cur.append(w)
    lines.append(cur)
    plain = max((' '.join(w.strip('*') for w in l) for l in lines), key=len)
    f = fit(d, plain, ANTON, 170, W - 110)
    lh = tw(d, 'AG', f)[1] + 22
    bh = lh * len(lines) + 56; by = int(H * 0.60) - bh // 2
    im.paste(gradient(W, bh, NAVY, NAVY2), (0, by))
    d.rectangle([0, by - 12, W, by], fill=RED); d.rectangle([0, by + bh, W, by + bh + 12], fill=RED)
    y = by + 28 - tw(d, 'AG', f)[2]
    key = False
    for l in lines:
        lw = tw(d, ' '.join(w.strip('*') for w in l), f)[0]
        x = (W - lw) / 2
        for w in l:
            key = key or w.startswith('*'); end = w.endswith('*') and len(w) > 1
            d.text((x, y), w.strip('*'), font=f, fill=YELLOW if key else WHITE)
            x += tw(d, w.strip('*') + ' ', f)[0]
            if end:
                key = False
        y += lh
    y = H - 300
    d.rectangle([0, y, W, y + 90], fill=(6, 14, 34))
    fb = font(OSWALD, 44, 'SemiBold'); w, h, top = tw(d, BRAND, fb)
    b = badge(66); im.paste(b, (40, y + 12), b)
    d.text((126, y + 45 - h / 2 - top), BRAND, font=fb, fill=WHITE)
    im.save(out, quality=90)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a and a[0] == 'demo':
        bg, inset, o = a[1], a[2], a[3]; os.makedirs(o, exist_ok=True)
        thumbnail(bg, inset, '6 *DESERT* FRUITS THAT LOVE HEAT', os.path.join(o, 'thumb.jpg'))
        lower_third('Dates: The Queen of the Desert', os.path.join(o, 'lower.png'))
        ticker_bar(os.path.join(o, 'tbar.png'), os.path.join(o, 'tlabel.png')); corner_badge(os.path.join(o, 'badge.png'))
        short_frame(os.path.join(o, 'sframe.png')); short_headline('Hundreds of *seeds* inside', os.path.join(o, 'shead.png'))
        print('demo in', o)
    else:
        print(__doc__)
