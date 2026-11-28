import sys, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
S=sys.argv[1]; voice=sys.argv[2]; speed=float(sys.argv[3])
k=Kokoro(f"{S}/tts/kokoro-v1.0.onnx", f"{S}/tts/voices-v1.0.bin")
lines=[
 "The sun doesn't actually turn red at sunset.",
 "It's the same white sun, all day long.",
 "Sunlight is every color mixed together, and air scatters blue light the most. That's why the sky is blue.",
 "But at sunset, light comes in sideways, through almost forty times more air.",
 "Along the way, the blue gets scattered out, and only red and orange reach your eyes.",
 "And on Mars? It's the opposite. Sunsets there are blue!",
 "So no, the sun doesn't turn red...",
]
gaps=[0.45,0.55,1.0,0.5,0.75,1.5,0.5]
sr=None; out=[]; t=0.15; timings=[]
out.append(np.zeros(int(0.15*24000)))
for ln,g in zip(lines,gaps):
    a,sr=k.create(ln, voice=voice, speed=speed, lang="en-us")
    timings.append([round(t,3), round(t+len(a)/sr,3), ln])
    out.append(a); t+=len(a)/sr
    out.append(np.zeros(int(g*sr))); t+=g
audio=np.concatenate(out)
sf.write(f"{S}/build/voice_{voice}.wav", audio, sr)
json.dump(timings, open(f"{S}/build/timings_{voice}.json","w"), indent=1)
print(voice, round(len(audio)/sr,2))
