cd /home/user/japan_video
N=$(python3 -c "import json,math;t=json.load(open('timeline.json'));s=t[-1];print(math.ceil((s['start']+s['dur'])*30))")
Q=$(( (N+3)/4 )); mkdir -p seg; rm -f seg/*
for i in 0 1 2 3; do a=$((i*Q)); b=$(( (i+1)*Q )); [ $b -gt $N ] && b=$N; node render.js seg $a $b seg/p$i.mp4 > seg/log$i.txt 2>&1 & done
wait
grep -h ERRORS seg/log*.txt
printf "file 'p0.mp4'\nfile 'p1.mp4'\nfile 'p2.mp4'\nfile 'p3.mp4'\n" > seg/list.txt
python3 - <<'PY'
import numpy as np, soundfile as sf, json
SR=44100; tl=json.load(open('timeline.json')); T=tl[-1]['start']+tl[-1]['dur']
n=int(T*SR); out=np.zeros(n,np.float32); t=np.arange(n)/SR
nf=lambda m:440*2**((m-69)/12)
prog=[[45,52,57,60],[41,48,53,57],[43,50,55,59],[40,47,52,55]]
bar=4.0
for k in range(int(T/bar)+1):
    s=int(k*bar*SR)
    if s>=n: break
    c=prog[k%4]; L=min(int((bar+2)*SR),n-s); x=np.arange(L)/SR
    env=np.minimum(1,x/1.5)*np.minimum(1,np.maximum(0,(bar+2-x)/2))
    for m in c: out[s:s+L]+=(np.sin(2*np.pi*nf(m)*x)+0.3*np.sin(4*np.pi*nf(m)*x))*env*0.035
d=int(0.35*SR)
for j in range(3): out[d*(j+1):]+=out[:-d*(j+1)]*0.25/(j+1)
out*=np.minimum(1,t/3)*np.minimum(1,(T-t)/4); out/=np.abs(out).max(); out*=0.16
sf.write('music.wav',out,SR)
def ts(x): m=int(x//60); s=x%60; return f"00:{m:02}:{int(s):02},{int((s%1)*1000):03}"
L=[];i=1
for sc in tl:
    for se in sc['sents']: L.append(f"{i}\n{ts(sc['start']+se['start'])} --> {ts(sc['start']+se['end'])}\n{se['text']}\n"); i+=1
open('captions_en.srt','w').write('\n'.join(L))
ch=[f"{int(sc['start'])//60}:{int(sc['start'])%60:02} {sc['title']}" for sc in tl]
open('youtube_info.txt','w').write("""TITLE OPTIONS
1. The Boring Bond That Could Keep Your Mortgage Rate High
2. Why Mortgage Rates Won't Fall: The Tokyo Bond Story
3. The Yen Carry Trade Explained in 4 Minutes

DESCRIPTION
Why do mortgage rates stay stuck even when central banks talk about cuts? Part of the answer may be in Japan. This explainer follows the path from Japan's lost decades, to the yen carry trade, to why long-term bond yields are set by supply and demand, and how that reaches your mortgage, your company's borrowing costs and the stock market.

This is an educational explainer. It is not financial advice. Market figures and events are simplified.

CHAPTERS
""" + "\n".join(ch) + """

HASHTAGS (paste at the very end of the description)
#Finance #Economics #Japan #Bonds #Mortgages

TAGS
yen carry trade explained, japan bonds, japanese government bonds, mortgage rates explained, 10 year treasury yield, bond market explained, bank of japan, repatriation, yield curve, macro economics
""")
PY
ffmpeg -loglevel error -y -f concat -safe 0 -i seg/list.txt -i narration.wav -i music.wav -filter_complex "[1:a]aresample=44100[v];[2:a]volume=0.5[m];[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart Japan_Bond_Explainer.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 Japan_Bond_Explainer.mp4
ffmpeg -i Japan_Bond_Explainer.mp4 -af volumedetect -vn -f null - 2>&1 | grep max_volume
echo FINISHED
