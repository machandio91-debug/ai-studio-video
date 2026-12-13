"""#7 Tallest mountains, PRO cut (voiceover + payoff-first + captions), re-times ss_mountains.
Usage: python3 -I ss_mountains_pro.py <build_dir> <music.wav> [stills]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B, MUSIC = sys.argv[1], sys.argv[2]
STILLS = len(sys.argv) > 3 and sys.argv[3] == "stills"
sys.argv = ["ss_mountains.py", B]
import ss_mountains as S  # noqa: E402
from ss_news import news_wrap  # noqa: E402
from ss_pro import tts, remap, captions, mix  # noqa: E402
from lib import render, Image  # noqa: E402

# (spoken text, caption text, source t0, source t1)
LINES = [
    ("This mountain on Mars is about twice as high as planes fly.",
     "This mountain on MARS is about twice as high as planes fly.", 14.4, 18.0),
    ("Denali: twenty thousand feet.", "Denali: 20,000 feet.", 1.4, 3.0),
    ("Everest: twenty-nine thousand feet.", "Everest: 29,000 feet.", 3.2, 5.0),
    ("Mauna Kea is taller from its base, but mostly underwater.",
     "Mauna Kea is taller from its base, but mostly UNDERWATER.", 5.2, 7.8),
    ("Jets fly at about thirty-five thousand.", "Jets fly at about 35,000.", 8.0, 10.2),
    ("But Olympus Mons on Mars? About seventy-two thousand!",
     "But Olympus Mons on MARS? About 72,000!", 10.3, 14.4),
    ("Twice as high as planes fly.", "Twice as high as planes fly.", 14.4, 18.0),
]
spans = tts([l[0] for l in LINES], B)
TOTAL = spans[-1][0] + spans[-1][1] + 0.45
caps = [l[1] for l in LINES]
full = news_wrap(captions(remap(S.frame_at, [(l[0], l[2], l[3]) for l in LINES], spans, TOTAL), caps, spans, y=1462), S.TICKER)
print("total", round(TOTAL, 2), [round(s, 2) for s, _ in spans])
if __name__ == "__main__":
    S.make_thumb(f"{B}/thumbnail.jpg")
    if STILLS:
        ts = [0.05, 1.5, spans[1][0] + 0.8, spans[2][0] + 1.0, spans[3][0] + 1.0, spans[3][0] + 2.5,
              spans[4][0] + 1.0, spans[5][0] + 0.8, spans[5][0] + 2.2, spans[5][0] + 3.3, spans[6][0] + 0.6, TOTAL - 0.05]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png")
        full(spans[5][0] + 3.3).convert("RGB").save(f"{B}/big.png"); sys.exit()
    render(full, TOTAL, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    mix(B, TOTAL, spans, MUSIC, f"{B}/mix.wav")
    print("done")
