import json, sys, numpy as np, soundfile as sf
"""Music + SFX + voice mix. Usage: python3 -I audio.py <build_dir> <duration_s> [ding_at_s]"""
B=sys.argv[1]; SR=48000; DUR=float(sys.argv[2]); n=int(SR*DUR); t=np.arange(n)/SR
rng=np.random.default_rng(3)
v,vsr=sf.read(f"{B}/voice.wav")
v=np.interp(np.arange(int(len(v)*SR/vsr))/SR, np.arange(len(v))/vsr, v)
voice=np.zeros(n); voice[:min(n,len(v))]=v[:n]; voice*=0.92/max(np.abs(voice).max(),1e-9)  # silent voice.wav allowed (music-only videos)
T=json.load(open(f"{B}/timings.json")); STARTS=[0.0]+[x[0] for x in T[1:]]
def note(m): return 440*2**((m-69)/12)
chords=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]  # Am F C G
music=np.zeros(n); cl=DUR/8
for k in range(8):
    a,b=int(k*cl*SR),int((k+1)*cl*SR); tt=np.arange(b-a)/SR
    env=np.minimum(1,tt/0.8)*np.minimum(1,(cl-tt)/0.8)
    for m in chords[k%4]:
        f=note(m); music[a:b]+=env*(np.sin(2*np.pi*f*tt)+0.3*np.sin(2*np.pi*2*f*tt+0.5))*0.12
    f=note(chords[k%4][0]-12); music[a:b]+=env*np.sin(2*np.pi*f*tt)*0.18
# soft arpeggio pluck
for k in range(int(DUR*2)):
    s=k*0.5; ch=chords[int(s//cl)%4]; m=ch[k%3]+12
    a=int(s*SR); L=int(0.45*SR); tt=np.arange(L)/SR
    seg=np.sin(2*np.pi*note(m)*tt)*np.exp(-tt*7)*0.07
    music[a:a+L]+=seg[:max(0,min(L,n-a))]
music*=0.5*(1+0.15*np.sin(2*np.pi*0.2*t))
import os
if os.path.exists(f"{B}/music.wav"):  # use the full synth track (music.py) instead of the soft pad
    mm,msr=sf.read(f"{B}/music.wav")
    mm=mm.mean(1) if mm.ndim>1 else mm
    mm=np.interp(np.arange(n)/SR*msr, np.arange(len(mm)), mm)
    music=mm*1.6
# duck music under voice
_c=np.concatenate([[0],np.cumsum(np.abs(voice))]); _i=np.arange(n); envv=(_c[np.minimum(n,_i+2400)]-_c[np.maximum(0,_i-2400)])/4800; duck=1-0.45*np.clip(envv/0.05,0,1)
music*=duck
sfx=np.zeros(n)
def add(x,at):
    a=int(at*SR); L=min(len(x),n-a)
    if L>0: sfx[a:a+L]+=x[:L]
def whoosh(L=0.45):
    m=int(L*SR); w=rng.standard_normal(m); out=np.zeros(m); y=0
    for i in range(m):
        c=0.02+0.25*(i/m); y+=c*(w[i]-y); out[i]=y
    env=np.sin(np.pi*np.arange(m)/m)**2; return out*env*0.9
W=whoosh()
CUTS=json.load(open(sys.argv[4])) if len(sys.argv)>4 else STARTS[1:]  # optional: only whoosh at scene changes
for s in CUTS: add(W, max(0,s-0.2))
tt=np.arange(int(1.2*SR))/SR
ding=(np.sin(2*np.pi*1318*tt)+0.5*np.sin(2*np.pi*1976*tt))*np.exp(-tt*3.5)*0.35
if len(sys.argv)>3: add(ding, float(sys.argv[3]))
tt=np.arange(int(0.12*SR))/SR
pop=np.sin(2*np.pi*(600-3000*tt)*tt)*np.exp(-tt*30)*0.5
add(pop,0.1)
for s in CUTS: add(pop*0.6, s+0.1)
mix=voice+music*0.55+sfx*0.5
mix/=max(1,np.abs(mix).max()/0.97)
sf.write(f"{B}/mix.wav", np.stack([mix,mix],1), SR)
print("ok")
