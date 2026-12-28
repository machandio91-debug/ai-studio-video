import sys, json, soundfile as sf, numpy as np
from kokoro_onnx import Kokoro
d, out, lines = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3]))
k=Kokoro(d+'/kokoro-v1.0.onnx', d+'/voices-v1.0.bin')
sr=24000;buf=[np.zeros(int(0.15*sr),dtype=np.float32)];t=0.15;times=[]
for ln in lines:
    a,sr=k.create(ln, voice='am_michael', speed=1.05, lang='en-us')
    times.append([round(t,2),round(t+len(a)/sr,2)]);t+=len(a)/sr
    buf.append(a.astype(np.float32));buf.append(np.zeros(int(0.3*sr),dtype=np.float32));t+=0.3
sf.write(out+'.wav',np.concatenate(buf),sr);json.dump({'times':times,'total':round(t,2)},open(out+'.json','w'));print(times,round(t,2))
