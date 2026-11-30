# Free offline voiceover with Kokoro (ONNX). Model files live in $KOKORO_DIR (default /opt/kokoro).
# Usage: python3 voice.py content/week-01.json 2026-12-01 out/voice.wav [voice]
import json, os, sys
import soundfile as sf
from kokoro_onnx import Kokoro

content, date, out = sys.argv[1:4]
voice = sys.argv[4] if len(sys.argv) > 4 else "af_heart"
d = os.environ.get("KOKORO_DIR", "/opt/kokoro")
post = next(x for x in json.load(open(content)) if x["date"] == date)["science"]
text = f"{post['headline']} {post['body']} Follow Science Wonders for more amazing science."
k = Kokoro(f"{d}/kokoro-v1.0.onnx", f"{d}/voices-v1.0.bin")
samples, sr = k.create(text, voice=voice, speed=1.05, lang="en-us")
sf.write(out, samples, sr)
print(out, round(len(samples) / sr, 1), "s")
