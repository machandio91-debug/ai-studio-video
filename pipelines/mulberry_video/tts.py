import re, json, soundfile as sf, numpy as np, os
from kokoro_onnx import Kokoro
V='/tmp/claude-0/-home-user/0e9f63a3-264b-5b5f-a00c-71c396332f73/scratchpad/voices/'
k=Kokoro(V+'kokoro-v1.0.onnx', V+'voices-v1.0.bin')
exec(open('script.py').read())
SR=24000; GAP=0.5; LEAD=0.6; TAIL=1.8
out=[]; timeline=[]; t=0.0
def sil(s): return np.zeros(int(s*SR),dtype=np.float32)
for key,title,text in SCENES:
    sents=[s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z])',text) if s.strip()]
    sc={'key':key,'title':title,'start':t,'sents':[]}
    out.append(sil(LEAD)); t+=LEAD
    for s in sents:
        a,sr=k.create(s, voice='am_michael', speed=0.86, lang='en-us'); assert sr==SR
        a=a.astype(np.float32)
        sc['sents'].append({'text':s,'start':round(t-sc['start'],3),'end':round(t-sc['start']+len(a)/SR,3)})
        out.append(a); t+=len(a)/SR
        out.append(sil(GAP)); t+=GAP
    out.append(sil(TAIL)); t+=TAIL
    sc['dur']=round(t-sc['start'],3); timeline.append(sc); print(key,len(sents),sc['dur'],flush=True)
sf.write('narration.wav',np.concatenate(out),SR)
json.dump(timeline,open('timeline.json','w'),indent=1)
print('TOTAL',t)
