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
prog=[[48,55,59,64],[45,52,57,60],[41,48,52,57],[43,50,55,59]]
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
1. Your Savings Are Leaking (And Inflation Is the Hole)
2. Why Your Savings Account Can Lose Money Even When the Balance Goes Up
3. Pension Funds, Mortgage Rates and Your Savings: One Simple Story

DESCRIPTION
Your savings balance can go up every year and still lose value. In this animated story, two savers, Sam and Nadia, show how inflation quietly reduces buying power, why mortgage rates follow long-term bond yields, and how pension funds fit into the picture. The video ends with three simple steps to check whether your savings are keeping up.

This is general education, not personal financial advice. Investments can lose value. Figures are simplified examples.

CHAPTERS
""" + "\n".join(ch) + """

HASHTAGS (paste at the very end of the description)
#Savings #Inflation #Mortgage #Finance #PersonalFinance

TAGS
inflation explained, savings account inflation, mortgage rates explained, pension funds explained, buying power, personal finance basics, savings vs inflation, long term bond yields, money explained, financial literacy
""")
PY
ffmpeg -loglevel error -y -f concat -safe 0 -i seg/list.txt -i narration.wav -i music.wav -filter_complex "[1:a]aresample=44100[v];[2:a]volume=0.5[m];[v][m]amix=inputs=2:duration=first:normalize=0,alimiter=limit=0.95[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -movflags +faststart Savings_Inflation_Explainer.mp4
ffprobe -v error -show_entries format=duration,size -of default=nw=1 Savings_Inflation_Explainer.mp4
ffmpeg -i Savings_Inflation_Explainer.mp4 -af volumedetect -vn -f null - 2>&1 | grep max_volume
echo FINISHED
