"""ScaleScope "news desk" look (our own design in the TV-news genre; no real network's name, logo or layout).
- news_wrap(frame_at, headline): adds a top brand bar + a scrolling bottom ticker to every frame of a Short.
- thumbnail(out_jpg, top, big, icons): 1080x1920 cover/thumbnail with a red alert tag, huge headline and "VS" icons.
Never write BREAKING / LIVE / NEWS ALERT: we are not a news channel (would mislead viewers)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *  # noqa

NAVY, NAVY2, RED, WHITE, YELLOW = (8, 24, 66), (16, 44, 110), (214, 26, 42), (255, 255, 255), (255, 204, 0)
TICK_Y0, TICK_Y1 = 1528, 1592
BAR_Y0, BAR_Y1 = 130, 214


def logo(h=64):
    """ScaleScope mark: a white globe ring with a yellow ruler line + wordmark."""
    S = h * 4
    im = Image.new("RGBA", (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.ellipse([12, 12, S - 12, S - 12], outline=WHITE + (255,), width=S // 12)
    d.arc([S * 0.3, 12, S * 0.7, S - 12], 0, 360, fill=WHITE + (255,), width=S // 22)
    d.line([(20, S / 2), (S - 20, S / 2)], fill=WHITE + (255,), width=S // 22)
    d.rounded_rectangle([S * 0.08, S * 0.62, S * 0.92, S * 0.76], S // 30, fill=YELLOW + (255,))
    for k in range(1, 8):
        x = S * 0.08 + k * S * 0.84 / 8
        d.line([(x, S * 0.62), (x, S * 0.68)], fill=(30, 30, 30, 255), width=S // 50)
    mark = im.resize((h, h), Image.LANCZOS)
    word = text_img(["SCALESCOPE"], int(h * 0.62), [WHITE], 0)
    out = Image.new("RGBA", (h + 14 + word.width, max(h, word.height)), (0, 0, 0, 0))
    out.alpha_composite(mark, (0, (out.height - h) // 2))
    out.alpha_composite(word, (h + 14, (out.height - word.height) // 2))
    return out


LOGO = logo()


def _bar(img, tag="SIZE CHECK"):
    d = ImageDraw.Draw(img)
    d.rectangle([0, BAR_Y0, W, BAR_Y1], fill=NAVY + (235,))
    d.rectangle([0, BAR_Y1, W, BAR_Y1 + 8], fill=RED + (255,))
    img.alpha_composite(LOGO, (34, int((BAR_Y0 + BAR_Y1) / 2 - LOGO.height / 2)))
    t = text_img([tag], 36, [WHITE], 0)
    x1 = W - 30; x0 = x1 - t.width - 20
    d.rounded_rectangle([x0, BAR_Y0 + 18, x1, BAR_Y1 - 18], 8, fill=RED + (255,))
    paste(img, t, (x0 + x1) / 2, (BAR_Y0 + BAR_Y1) / 2)


_TICK = {}


def _ticker(img, t, text):
    if text not in _TICK:
        _TICK[text] = text_img([text + "   •   "], 34, [WHITE], 0)
    seg = _TICK[text]
    d = ImageDraw.Draw(img)
    d.rectangle([0, TICK_Y0, W, TICK_Y1], fill=NAVY2 + (240,))
    d.rectangle([0, TICK_Y0 - 6, W, TICK_Y0], fill=RED + (255,))
    off = int(t * 150) % seg.width
    x = -off
    while x < W:
        img.alpha_composite(seg, (x, int((TICK_Y0 + TICK_Y1) / 2 - seg.height / 2)))
        x += seg.width
    lab = text_img(["COMPARED"], 30, [WHITE], 0)
    d.rectangle([0, TICK_Y0, lab.width + 24, TICK_Y1], fill=RED + (255,))
    paste(img, lab, lab.width / 2 + 12, (TICK_Y0 + TICK_Y1) / 2)


def news_wrap(frame_at, ticker, tag="SIZE CHECK"):
    """Wrap a Short's frame_at(t) -> PIL RGB image with the brand bar and ticker."""
    def f(t):
        img = frame_at(t).convert("RGBA")
        _bar(img, tag)
        _ticker(img, t, ticker)
        return img.convert("RGB")
    return f


def thumbnail(out, top, big, icons=(), tag="SIZE CHECK", bg=None):
    """top: small white line; big: 1-3 huge lines (last one yellow); icons: list of RGBA images shown with VS."""
    img = (bg.copy().convert("RGBA") if bg is not None
           else grad([(0, hexc("#0a1f55")), (1, hexc("#02060f"))]).convert("RGBA"))
    glow(img, W / 2, 900, 460, (60, 120, 255), 160, 170)
    _bar(img, tag)
    n = len(icons)
    if n:
        slot = W / n
        for k, ic in enumerate(icons):
            s = min(1.0, (slot - 40) / ic.width, 560 / ic.height)
            paste(img, ic, slot * k + slot / 2, 860, s)
        for k in range(1, n):
            v = text_img(["VS"], 110, [YELLOW], 12)
            paste(img, v, slot * k, 880)
    d = ImageDraw.Draw(img)
    d.rectangle([0, 1180, W, 1500], fill=NAVY + (240,))
    d.rectangle([0, 1180, W, 1192], fill=RED + (255,))
    tt = text_img([top], 50, [WHITE], 0)
    d.rectangle([40, 1120, 40 + tt.width + 30, 1180], fill=RED + (255,))
    paste(img, tt, 40 + (tt.width + 30) / 2, 1150)
    cols = [WHITE] * (len(big) - 1) + [YELLOW]
    bt = text_img(big, 120, cols, 10)
    paste(img, bt, W / 2, 1345, min(1.0, (W - 60) / bt.width, 300 / bt.height))
    img.convert("RGB").save(out, quality=92)
    return out


def with_cover(frame_at, cover_path, hold=0.5):
    """DEPRECATED 10 Dec: a static first frame makes viewers swipe. Use hook_open instead.
    Shorts: the cover (thumbnail) is shown for the first `hold` seconds, then the video starts.
    In the YouTube app the owner picks this first frame as the Short's cover. Render DUR + hold seconds."""
    cov = Image.open(cover_path).convert("RGB").resize((W, H))
    def f(t):
        if t < hold:
            return cov
        return frame_at(t - hold)
    return f


def hook_open(frame_at, peek_t, caption=None, peek=1.2, colors=None):
    """Shorts hook (10 Dec audit): NO static first frame. The first `peek` seconds play the video's
    most surprising moment (starting at `peek_t`) with a slow zoom and a big caption, then a white
    flash cuts to the normal start. Viewers decide in ~1 s whether to swipe, so open on the payoff.
    Render DUR + peek seconds and shift music/SFX cuts by `peek`."""
    cap = text_img(caption, 92, colors or [WHITE, YELLOW], 14) if caption else None
    def f(t):
        if t < peek:
            fr = frame_at(peek_t + t * 0.6).convert("RGBA")
            z = 1.0 + 0.10 * (t / peek)
            zw, zh = int(W * z), int(H * z)
            fr = fr.resize((zw, zh)).crop(((zw - W) // 2, (zh - H) // 2, (zw - W) // 2 + W, (zh - H) // 2 + H))
            if cap is not None:
                paste(fr, cap, W // 2, 330, min(1.0, 0.6 + t * 2.5))
            return fr
        fr = frame_at(t - peek)
        if t < peek + 0.12:  # white flash cut
            a = 1 - (t - peek) / 0.12
            fr = Image.blend(fr.convert("RGB"), Image.new("RGB", (W, H), WHITE), 0.8 * a)
        return fr
    return f
