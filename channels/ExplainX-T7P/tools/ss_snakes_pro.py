"""#20 Biggest snakes, PRO cut (voiceover + payoff-first + captions), re-times ss_snakes.
Usage: python3 -I ss_snakes_pro.py <build_dir> <music.wav> [stills]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B, MUSIC = sys.argv[1], sys.argv[2]
STILLS = len(sys.argv) > 3 and sys.argv[3] == "stills"
sys.argv = ["ss_snakes.py", B]
import ss_snakes as S  # noqa: E402
from ss_news import news_wrap  # noqa: E402
from ss_pro import tts, remap, captions, mix  # noqa: E402
from lib import render, Image  # noqa: E402

S.SHOW_SUB = False
S.HUMAN_Y = 655
# (spoken text, caption text, source t0, source t1)
LINES = [
    ("The biggest snake ever was as long as seven of you.",
     "The biggest snake EVER was as long as 7 of YOU.", 17.6, 20.0),
    ("Here's you. Five foot nine.", "Here's you. 5 foot 9.", 0.3, 2.0),
    ("A king cobra: up to eighteen feet.", "A king cobra: up to 18 feet.", 2.0, 4.8),
    ("A green anaconda: about seventeen feet, and two hundred fifteen pounds.",
     "A green anaconda: about 17 feet, and 215 pounds.", 4.8, 7.6),
    ("A reticulated python: a record twenty-five feet.", "A reticulated python: a record 25 feet.", 7.6, 10.4),
    ("But Titanoboa, known from fossils... about forty-two feet!",
     "But TITANOBOA, known from fossils... about 42 feet!", 10.4, 15.0),
    ("As long as seven of you, head to toe.", "As long as 7 of YOU, head to toe.", 15.2, 19.8),
]
spans = tts([l[0] for l in LINES], B)
TOTAL = spans[-1][0] + spans[-1][1] + 0.45
caps = [l[1] for l in LINES]
full = news_wrap(captions(remap(S.frame_at, [(l[0], l[2], l[3]) for l in LINES], spans, TOTAL), caps, spans, y=488), S.TICKER)
print("total", round(TOTAL, 2), [round(s, 2) for s, _ in spans])
if __name__ == "__main__":
    S.make_thumb(f"{B}/thumbnail.jpg")
    if STILLS:
        ts = [0.05, 1.5, spans[1][0] + 0.5, spans[2][0] + 1.2, spans[3][0] + 1.5, spans[4][0] + 1.5,
              spans[5][0] + 0.6, spans[5][0] + 2.0, spans[5][0] + 3.3, spans[6][0] + 0.6, TOTAL - 0.8, TOTAL - 0.05]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png")
        full(spans[3][0] + 1.5).convert("RGB").save(f"{B}/big.png"); sys.exit()
    render(full, TOTAL, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    mix(B, TOTAL, spans, MUSIC, f"{B}/mix.wav")
    print("done")
