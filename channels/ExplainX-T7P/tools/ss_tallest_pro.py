"""#30 Tallest animals, PRO cut: voiceover + payoff-first + fast pacing (re-times ss_tallest's visuals).
Usage: python3 -I ss_tallest_pro.py <build_dir> <music.wav> [stills]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B, MUSIC = sys.argv[1], sys.argv[2]
STILLS = len(sys.argv) > 3 and sys.argv[3] == "stills"
sys.argv = ["ss_tallest.py", B]
import ss_tallest as T  # noqa: E402
from ss_pro import tts, remap, captions, mix  # noqa: E402
from lib import render, Image  # noqa: E402

LINES = [
    ("A giraffe's neck alone is taller than you.", 20.9, 23.0),
    ("Here's you, at five foot nine.", 0.9, 2.0),
    ("An ostrich? Up to nine feet.", 2.0, 5.4),
    ("A school bus: ten and a half.", 5.6, 9.0),
    ("An African elephant? Just as tall as the bus.", 9.2, 12.6),
    ("But the giraffe... up to eighteen feet!", 12.8, 19.2),
    ("And just its neck is about six feet. Taller than you!", 19.6, 25.4),
]
texts = [l[0] for l in LINES]
spans = tts(texts, B)
TOTAL = spans[-1][0] + spans[-1][1] + 0.45
full = captions(remap(T.frame_at, LINES, spans, TOTAL), texts, spans, y=1560)
print("total", round(TOTAL, 2), [round(s, 2) for s, _ in spans])
if STILLS:
    ts = [0.05, 0.6, spans[1][0] + 0.3, spans[2][0] + 0.8, spans[3][0] + 0.8, spans[4][0] + 1.0,
          spans[5][0] + 0.6, spans[5][0] + 2.0, spans[6][0] + 0.5, spans[6][0] + 2.0, TOTAL - 0.3, TOTAL - 0.05]
    sh = Image.new("RGB", (270 * 6, 480 * 2))
    for n, x in enumerate(ts):
        sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
    sh.save(f"{B}/sheet.png"); sys.exit()
render(full, TOTAL, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
mix(B, TOTAL, spans, MUSIC, f"{B}/mix.wav")
print("done")
