"""Music-only cut (plan 2h: no voice) of an existing ScaleScope timeline script.
Opens on the payoff (hook_open), then the full visual timeline, our own music (music.py) with the drop on the
twist, and a whoosh at every new item. Usage:
  python3 -I ss_novoice.py <module> <build_dir> <peek_t> <drop_t> <build_t> <root> <item_t1,item_t2,...>
e.g. ss_novoice.py ss_planets <dir> 15.2 13.0 10.6 50 0.15,1.6,2.8,4.0,5.7,6.8,8.6,10.6,13.0"""
import importlib, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
mod_name, B = sys.argv[1], sys.argv[2]
peek_t, drop_t, build_t, root = float(sys.argv[3]), float(sys.argv[4]), float(sys.argv[5]), sys.argv[6]
items = [float(x) for x in sys.argv[7].split(",")]
sys.argv = ["x", B]
m = importlib.import_module(mod_name)
from lib import render  # noqa: E402
from ss_news import news_wrap, hook_open  # noqa: E402
import numpy as np, soundfile as sf  # noqa: E402

PEEK = 1.2
TOTAL = m.DUR + PEEK
m.make_thumb(f"{B}/thumbnail.jpg")
full = hook_open(news_wrap(m.frame_at, m.TICKER), peek_t, None, PEEK)
if len(sys.argv) > 2 and os.environ.get("STILLS"):
    from PIL import Image
    ts = [0.1, 0.8, 1.4, 2.5] + [PEEK + x + 0.6 for x in items[:8]]
    sh = Image.new("RGB", (270 * 6, 480 * 2))
    for n, x in enumerate(ts[:12]):
        sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
    sh.save(f"{B}/sheet.png"); sys.exit()
render(full, TOTAL, f"{B}/video_silent.mp4", f"{B}/cover.png", PEEK + 0.5)
subprocess.run([sys.executable, f"{HERE}/music.py", f"{B}/music.wav", f"{TOTAL:.2f}", f"{drop_t + PEEK:.2f}",
                f"{build_t + PEEK:.2f}", f"{drop_t + PEEK:.2f}", "124", root], check=True)
mus, sr = sf.read(f"{B}/music.wav")
n = len(mus); fx = np.zeros(n); rng = np.random.default_rng(5)
L = int(0.45 * sr); tt = np.arange(L) / sr
wh = rng.normal(0, 1, L) * np.sin(np.pi * tt / 0.45) ** 2
wh = np.convolve(wh, np.ones(12) / 12, mode="same") * 0.5
for t in [0.0, PEEK] + [PEEK + x for x in items]:
    a = int(max(0, t - 0.2) * sr); k = min(L, n - a)
    if k > 0: fx[a:a + k] += wh[:k]
if mus.ndim > 1: fx = np.stack([fx, fx], 1)
out = mus * 0.85 + fx
sf.write(f"{B}/mix.wav", out / max(1.0, np.abs(out).max()), sr)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", f"{B}/video_silent.mp4", "-i", f"{B}/mix.wav", "-af",
                "loudnorm=I=-14:TP=-1.5:LRA=11", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000",
                "-shortest", f"{B}/final.mp4"], check=True)
print("done", round(TOTAL, 2))
