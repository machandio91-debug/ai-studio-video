"""#31 Strongest for their size, PRO cut (voiceover + payoff-first + captions), re-times ss_strength.
Usage: python3 -I ss_strength_pro.py <build_dir> <music.wav> [stills]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B, MUSIC = sys.argv[1], sys.argv[2]
STILLS = len(sys.argv) > 3 and sys.argv[3] == "stills"
sys.argv = ["ss_strength.py", B]
import ss_strength as S  # noqa: E402
from ss_news import news_wrap  # noqa: E402
from ss_pro import tts, remap, captions, mix  # noqa: E402
from lib import render, Image  # noqa: E402

# (spoken text, caption text, source t0, source t1)
LINES = [
    ("A dung beetle can pull over a thousand times its own weight. And it's not number one.",
     "A dung beetle pulls 1,000+ times its weight. And it's NOT number one.", 7.0, 10.0),
    ("A world record human lifts about two and a half times their weight.",
     "A world record human lifts about 2.5x their weight.", 0.4, 2.6),
    ("An ant? About nine times.", "An ant? About 9x.", 2.8, 5.6),
    ("A dung beetle: eleven hundred forty-one times!", "A dung beetle: 1,141x!", 5.8, 10.0),
    ("That's like you pulling a hundred tons.", "That's like YOU pulling 100 tons.", 10.2, 13.0),
    ("But a moss mite, just one millimeter long...", "But a moss mite, just 1 mm long...", 13.2, 15.8),
    ("eleven hundred eighty times! The tiny mite wins.", "1,180x! The tiny mite wins.", 15.8, 19.8),
]
spans = tts([l[0] for l in LINES], B)
TOTAL = spans[-1][0] + spans[-1][1] + 0.45
caps = [l[1] for l in LINES]
full = news_wrap(captions(remap(S.frame_at, [(l[0], l[2], l[3]) for l in LINES], spans, TOTAL), caps, spans, y=505), S.TICKER)
print("total", round(TOTAL, 2), [round(s, 2) for s, _ in spans])
if __name__ == "__main__":
    S.make_thumb(f"{B}/thumbnail.jpg")
    if STILLS:
        ts = [0.05, 1.5, spans[1][0] + 0.5, spans[2][0] + 0.8, spans[3][0] + 0.8, spans[3][0] + 2.0,
              spans[4][0] + 0.6, spans[5][0] + 0.6, spans[5][0] + 1.8, spans[6][0] + 0.8, TOTAL - 0.6, TOTAL - 0.05]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png"); sys.exit()
    render(full, TOTAL, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    mix(B, TOTAL, spans, MUSIC, f"{B}/mix.wav")
    print("done")
