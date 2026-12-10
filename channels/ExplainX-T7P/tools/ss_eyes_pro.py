"""#29 Biggest eyes, PRO cut: voiceover + payoff-first + fast pacing (re-times ss_eyes's visuals).
Usage: python3 -I ss_eyes_pro.py <build_dir> <music.wav> [stills]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B, MUSIC = sys.argv[1], sys.argv[2]
STILLS = len(sys.argv) > 3 and sys.argv[3] == "stills"
sys.argv = ["ss_eyes.py", B]
import ss_eyes as E  # noqa: E402
from ss_news import news_wrap  # noqa: E402
from ss_pro import tts, remap, captions, mix  # noqa: E402
from lib import render, Image  # noqa: E402

LINES = [
    ("This eye is bigger than a basketball.", E.T_BALL + 0.8, E.T_BALL + 3.0),
    ("Your eye? About one inch.", 0.6, 2.0),
    ("An ostrich? Two inches.", 2.0, 5.0),
    ("A blue whale: over four inches.", 5.2, 8.6),
    ("But deep in the ocean...", 8.8, 10.5),
    ("the colossal squid. Eleven inches!", 10.6, 17.0),
    ("That's bigger than a basketball!", 17.4, 22.8),
]
texts = [l[0] for l in LINES]
spans = tts(texts, B)
TOTAL = spans[-1][0] + spans[-1][1] + 0.45
full = news_wrap(captions(remap(E.frame_at, LINES, spans, TOTAL), texts, spans, y=600), E.TICKER)
print("total", round(TOTAL, 2), [round(s, 2) for s, _ in spans])
if STILLS:
    ts = [0.05, 0.6, spans[1][0] + 0.3, spans[2][0] + 0.8, spans[3][0] + 0.8, spans[4][0] + 0.6,
          spans[5][0] + 0.6, spans[5][0] + 2.0, spans[6][0] + 0.5, spans[6][0] + 1.5, TOTAL - 0.3, TOTAL - 0.05]
    sh = Image.new("RGB", (270 * 6, 480 * 2))
    for n, x in enumerate(ts):
        sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
    sh.save(f"{B}/sheet.png"); sys.exit()
render(full, TOTAL, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
mix(B, TOTAL, spans, MUSIC, f"{B}/mix.wav")
print("done")
