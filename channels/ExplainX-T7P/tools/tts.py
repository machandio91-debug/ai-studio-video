"""Kokoro voiceover. Usage: python3 -I tts.py <models_dir> <script.json> <out_dir> [voice] [speed]
script.json = {"lines": [...], "gaps": [...]} ; writes voice.wav + timings.json into out_dir."""
import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M, SC, OUT = sys.argv[1:4]
voice = sys.argv[4] if len(sys.argv) > 4 else "am_michael"
speed = float(sys.argv[5]) if len(sys.argv) > 5 else 0.94
spec = json.load(open(SC))
k = Kokoro(f"{M}/kokoro-v1.0.onnx", f"{M}/voices-v1.0.bin")
sr = 24000; t = 0.15; out = [np.zeros(int(0.15 * sr))]; timings = []
for ln, g in zip(spec["lines"], spec["gaps"]):
    a, sr = k.create(ln, voice=voice, speed=speed, lang="en-us")
    timings.append([round(t, 3), round(t + len(a) / sr, 3), ln])
    out.append(a); t += len(a) / sr
    out.append(np.zeros(int(g * sr))); t += g
audio = np.concatenate(out)
sf.write(f"{OUT}/voice.wav", audio, sr)
json.dump(timings, open(f"{OUT}/timings.json", "w"), indent=1)
print(voice, round(len(audio) / sr, 2))
