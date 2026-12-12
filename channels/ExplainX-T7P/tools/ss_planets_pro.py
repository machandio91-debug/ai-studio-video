"""#6 If Earth were a basketball, PRO cut (voiceover + payoff-first + captions), re-times ss_planets.
Usage: python3 -I ss_planets_pro.py <build_dir> <music.wav> [stills]"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
B, MUSIC = sys.argv[1], sys.argv[2]
STILLS = len(sys.argv) > 3 and sys.argv[3] == "stills"
sys.argv = ["ss_planets.py", B]
import ss_planets as S  # noqa: E402
from ss_news import news_wrap  # noqa: E402
from ss_pro import tts, remap, captions, mix  # noqa: E402
from lib import render, Image  # noqa: E402

# (spoken text, caption text, source t0, source t1)
LINES = [
    ("If Earth were a basketball, the Sun would be almost as wide as this whole court.",
     "If Earth were a basketball, the Sun would be almost as wide as this WHOLE court.", 16.3, 19.0),
    ("Mercury: a softball. Mars: a grapefruit.", "Mercury: a softball. Mars: a grapefruit.", 1.6, 4.0),
    ("Venus: almost another basketball.", "Venus: almost another basketball.", 4.0, 5.5),
    ("Neptune and Uranus: about three feet wide.", "Neptune and Uranus: about 3 feet wide.", 5.7, 8.2),
    ("Saturn: about seven feet.", "Saturn: about 7 feet.", 8.6, 10.4),
    ("Jupiter: almost nine feet, nearly up to the rim.", "Jupiter: almost 9 feet, nearly up to the rim.", 10.6, 12.7),
    ("But the Sun? About eighty-five feet!", "But the SUN? About 85 feet!", 12.8, 15.9),
    ("Almost the whole court.", "Almost the WHOLE court.", 15.9, 19.0),
]
spans = tts([l[0] for l in LINES], B)
TOTAL = spans[-1][0] + spans[-1][1] + 0.45
caps = [l[1] for l in LINES]
full = news_wrap(captions(remap(S.frame_at, [(l[0], l[2], l[3]) for l in LINES], spans, TOTAL), caps, spans, y=1462), S.TICKER)
print("total", round(TOTAL, 2), [round(s, 2) for s, _ in spans])
if __name__ == "__main__":
    S.make_thumb(f"{B}/thumbnail.jpg")
    if STILLS:
        ts = [0.05, 1.5, spans[1][0] + 0.5, spans[1][0] + 1.6, spans[2][0] + 0.8, spans[3][0] + 1.0,
              spans[4][0] + 0.8, spans[5][0] + 1.0, spans[6][0] + 0.6, spans[6][0] + 1.8, spans[7][0] + 0.5, TOTAL - 0.05]
        sh = Image.new("RGB", (270 * 6, 480 * 2))
        for n, x in enumerate(ts):
            sh.paste(full(x).convert("RGB").resize((270, 480)), ((n % 6) * 270, (n // 6) * 480))
        sh.save(f"{B}/sheet.png")
        full(spans[5][0] + 1.0).convert("RGB").save(f"{B}/big.png"); sys.exit()
    render(full, TOTAL, f"{B}/video_silent.mp4", f"{B}/cover.png", 0.3)
    mix(B, TOTAL, spans, MUSIC, f"{B}/mix.wav")
    print("done")
