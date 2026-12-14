"""#8 Tallest tree vs Statue of Liberty vs Big Ben, PRO cut (voiceover + payoff-first + captions).
Usage: python3 -I ss_trees_pro.py <build_dir> <music.wav> [stills]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B, MUSIC = sys.argv[1], sys.argv[2]
STILLS = len(sys.argv) > 3 and sys.argv[3] == "stills"
sys.argv = ["ss_trees.py", B]
import ss_trees as S  # noqa: E402
from ss_news import news_wrap  # noqa: E402
from ss_pro import tts, remap, captions, mix  # noqa: E402
from lib import render, Image  # noqa: E402

# (spoken text, caption text, source t0, source t1)
LINES = [
    ("This tree is taller than the Statue of Liberty.", "This TREE is taller than the Statue of Liberty.", 13.4, 17.5),
    ("General Sherman, the biggest tree: two hundred seventy-five feet.",
     "General Sherman, the biggest tree: 275 feet.", 1.5, 3.9),
    ("The Statue of Liberty: three hundred five.", "The Statue of Liberty: 305.", 4.0, 6.3),
    ("Big Ben: about three hundred sixteen.", "Big Ben: about 316.", 6.5, 9.2),
    ("But Hyperion, a redwood in California... about three hundred eighty feet!",
     "But HYPERION, a redwood in California... about 380 feet!", 9.4, 12.1),
    ("Seventy-five feet taller than Lady Liberty.", "75 feet taller than Lady Liberty.", 12.1, 17.5),
]
spans = tts([l[0] for l in LINES], B)
TOTAL = spans[-1][0] + spans[-1][1] + 0.45
caps = [l[1] for l in LINES]
full = news_wrap(captions(remap(S.frame_at, [(l[0], l[2], l[3]) for l in LINES], spans, TOTAL), caps, spans, y=1474), S.TICKER)
print("total", round(TOTAL, 2), [round(s, 2) for s, _ in spans])
if __name__ == "__main__":
    S.make_thumb(f"{B}/thumbnail.jpg")
    if STILLS:
        ts = [0.05, 1.5, spans[1][0] + 0.5, spans[1][0] + 2.0, spans[2][0] + 1.0, spans[3][0] + 1.0,
              spans[4][0] + 0.4, spans[4][0] + 1.5, spans[4][0] + 3.0, spans[5][0] + 0.5, spans[5][0] + 1.5, TOTAL - 0.05]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png")
        full(spans[2][0] + 1.0).convert("RGB").save(f"{B}/big.png"); sys.exit()
    render(full, TOTAL, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    mix(B, TOTAL, spans, MUSIC, f"{B}/mix.wav")
    print("done")
