"""Shared helpers for ExplainX Short renders (1080x1920, 30fps)."""
import json, math, random, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1080, 1920, 30
FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
YEL = (255, 214, 10)
_font_cache = {}


def font(sz):
    if sz not in _font_cache:
        _font_cache[sz] = ImageFont.truetype(FONT, sz)
    return _font_cache[sz]


def grad(stops, h=None, w=None):
    h = h or H; w = w or W
    ys = np.linspace(0, 1, h)
    out = np.zeros((h, 3))
    for c in range(3):
        out[:, c] = np.interp(ys, [s[0] for s in stops], [s[1][c] for s in stops])
    return Image.fromarray(np.repeat(out[:, None, :], w, axis=1).astype(np.uint8))


def hexc(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def glow(img, cx, cy, r, color, blur, alpha=255):
    lay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ImageDraw.Draw(lay).ellipse([cx - r, cy - r, cx + r, cy + r], fill=color + (alpha,))
    lay = lay.filter(ImageFilter.GaussianBlur(blur))
    img.alpha_composite(lay)


def ease(x):
    x = max(0.0, min(1.0, x))
    return 1 - (1 - x) ** 3


def back(x):
    x = max(0.0, min(1.0, x))
    c1 = 1.70158; c3 = c1 + 1
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


_txt_cache = {}


def text_img(lines, size, colors=None, stroke=12):
    key = (tuple(lines), size, tuple(colors or []), stroke)
    if key in _txt_cache:
        return _txt_cache[key]
    f = font(size)
    colors = colors or [(255, 255, 255)] * len(lines)
    dims = [f.getbbox(l, stroke_width=stroke) for l in lines]
    lw = max(d[2] - d[0] for d in dims) + 20
    lh = int(size * 1.15)
    im = Image.new("RGBA", (lw, lh * len(lines) + 20), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    for i, (l, c) in enumerate(zip(lines, colors)):
        w = dims[i][2] - dims[i][0]
        d.text(((lw - w) / 2 - dims[i][0], 10 + i * lh), l, font=f, fill=c,
               stroke_width=stroke, stroke_fill=(0, 0, 0))
    _txt_cache[key] = im
    return im


def paste(frame, im, cx, cy, scale=1.0, alpha=1.0):
    if scale <= 0.01 or alpha <= 0.01:
        return
    if abs(scale - 1) > 0.01:
        im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
    if alpha < 1:
        a = im.getchannel("A").point(lambda v: int(v * alpha))
        im = im.copy(); im.putalpha(a)
    frame.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))


def title(frame, lines, t, colors=None, y=360, size=110):
    """pop-in title, t = seconds since it appeared"""
    if t < 0:
        return
    paste(frame, text_img(lines, size, colors), W / 2, y, 0.6 + 0.4 * back(t / 0.25), min(1, t / 0.12))


def zoom(img, s):
    if s <= 1.001:
        return img.copy()
    w, h = int(W / s), int(H / s)
    x, y = (W - w) // 2, (H - h) // 2
    return img.crop((x, y, x + w, y + h)).resize((W, H), Image.BILINEAR)



def make_chunks(T):
    """split each voiced line into 2-3 word caption chunks with proportional timing"""
    out = []
    for st, en, line in T:
        groups, g = [], []
        for w in line.split():
            g.append(w)
            if len(g) == 3 or len(' '.join(g)) > 13 or w.endswith((",", ".", "?", "!")):
                groups.append(g); g = []
        if g:
            groups.append(g)
        total = sum(len(" ".join(x)) for x in groups)
        c = st
        for gr in groups:
            dd = (en - st) * len(" ".join(gr)) / total
            out.append((c, c + dd, gr)); c += dd
    return out


def caption(frame, t, CHUNKS, KEY, y=1360, size=92, maxw=1000):
    for i, (a, b, gr) in enumerate(CHUNKS):
        nxt = CHUNKS[i + 1][0] if i + 1 < len(CHUNKS) else b + 0.3
        if a <= t < max(b, min(nxt, b + 0.35)):
            f = font(size)
            words = [w.upper() for w in gr]
            widths = [f.getbbox(w + " ", stroke_width=10)[2] for w in words]
            tw = sum(widths)
            im = Image.new("RGBA", (tw + 40, 150), (0, 0, 0, 0))
            d = ImageDraw.Draw(im)
            x = 20
            for w, wd in zip(words, widths):
                d.text((x, 20), w, font=f, fill=YEL if w in KEY else (255, 255, 255), stroke_width=10, stroke_fill=(0, 0, 0))
                x += wd
            fit = min(1.0, maxw / im.width)
            paste(frame, im, W / 2, y, fit * (0.85 + 0.15 * back((t - a) / 0.15)))
            return



def render(frame_at, dur, out_mp4, cover_png, cover_t=0.6):
    p = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                          "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "18",
                          "-pix_fmt", "yuv420p", out_mp4], stdin=subprocess.PIPE)
    for n in range(int(dur * FPS)):
        p.stdin.write(frame_at(n / FPS).convert("RGB").tobytes())  # RGBA frames broke the video (10 Dec)
    p.stdin.close(); p.wait()
    frame_at(cover_t).save(cover_png)
