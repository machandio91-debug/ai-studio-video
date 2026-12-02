"""Make a 1280x720 YouTube thumbnail: a frame from the video + 2-4 big words."""
import os, subprocess, textwrap
from PIL import Image, ImageDraw, ImageFilter, ImageFont

FONTS = ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
         '/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf']


def _font(size):
    for f in FONTS:
        if os.path.exists(f):
            return ImageFont.truetype(f, size)
    return ImageFont.load_default()


def short_text(title, words=4):
    stop = {'the', 'a', 'an', 'of', 'to', 'in', 'on', 'and', 'is', 'for', 'your', 'you', 'why', 'how', 'what'}
    ws = [w.strip('?!.,:;"\'') for w in title.split()]
    key = [w for w in ws if w.lower() not in stop] or ws
    return ' '.join(key[:words]).upper()


def make(video, title, out_jpg, at_fraction=0.35, accent=(255, 210, 63)):
    frame = out_jpg + '.frame.jpg'
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video],
                               capture_output=True, text=True).stdout.strip() or 10)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{dur * at_fraction:.2f}', '-i', video,
                    '-frames:v', '1', frame], check=True)
    img = Image.open(frame).convert('RGB').resize((1280, 720))
    # darken the left side so text pops
    shade = Image.new('L', (1280, 720), 0)
    d = ImageDraw.Draw(shade)
    for x in range(1280):
        d.line([(x, 0), (x, 720)], fill=int(max(0, 170 - x * 0.2)))
    img = Image.composite(Image.new('RGB', img.size, (0, 0, 0)), img, shade)
    draw = ImageDraw.Draw(img)
    text = short_text(title)
    lines = textwrap.wrap(text, width=11)[:3]
    size = 118 if len(lines) <= 2 else 96
    f = _font(size)
    y = 360 - len(lines) * size * 0.55
    for i, ln in enumerate(lines):
        col = accent if i == len(lines) - 1 else (255, 255, 255)
        draw.text((60, y), ln, font=f, fill=col, stroke_width=10, stroke_fill=(0, 0, 0))
        y += size * 1.1
    img.save(out_jpg, quality=92)
    os.remove(frame)
    return out_jpg
