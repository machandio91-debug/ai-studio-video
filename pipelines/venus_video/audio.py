import numpy as np, wave, json
SR=44100
tl=json.load(open('timeline.json')); D=tl[-1]['start']+tl[-1]['dur']+1
n=int(SR*D); t=np.arange(n)/SR
def note(m): return 440*2**((m-69)/12)
rng=np.random.default_rng(1)
# ---------- music: ambient synth pads + arp + soft pulse ----------
mus=np.zeros(n)
prog=[[57,60,64,67],[53,57,60,64],[50,53,57,60],[52,55,59,64]]  # Am7 Fmaj7 Dm7 Em7
bar=4.8
sec_int={}  # intensity per scene
for sc in tl: sec_int[sc['key']]=(sc['start'],sc['start']+sc['dur'])
def inten(x):
    for k,(a,b) in sec_int.items():
        if a<=x<b: return {'hook':1.0,'above':0.7,'clouds':0.7,'storm':0.85,'oven':0.8,'surface':0.85,'volcano':0.9,'twins':0.75,'end':0.9}[k]
    return 0.7
k=0
while k*bar<D:
    ch=prog[k%4]; s=int(k*bar*SR); e=min(n,int((k+1)*bar*SR+1.5*SR)); tt=np.arange(e-s)/SR
    I=inten(k*bar)
    env=np.minimum(tt/1.5,1)*np.exp(-np.maximum(tt-bar,0)*2.5)
    for m in ch:
        f=note(m-12)
        mus[s:e]+=0.035*env*(np.sin(2*np.pi*f*tt)+0.5*np.sin(2*np.pi*f*1.003*tt)+0.25*np.sin(2*np.pi*2*f*tt))
    mus[s:e]+=0.05*env*np.sin(2*np.pi*note(ch[0]-24)*tt)
    # arpeggio 16ths
    step=bar/16
    for j in range(16):
        if I<0.75 and j%2: continue
        ps=s+int(j*step*SR); pe=min(n,ps+int(0.35*SR)); pt=np.arange(pe-ps)/SR
        m=ch[[0,2,1,3,2,1,3,2][j%8]]+12
        mus[ps:pe]+=0.03*I*np.exp(-pt*9)*(np.sign(np.sin(2*np.pi*note(m)*pt))*0.3+np.sin(2*np.pi*note(m)*pt))
    # soft pulse kick
    for j in range(4):
        ps=s+int(j*bar/4*SR); pe=min(n,ps+int(0.25*SR)); pt=np.arange(pe-ps)/SR
        mus[ps:pe]+=0.08*I*np.exp(-pt*18)*np.sin(2*np.pi*(55+60*np.exp(-pt*30))*pt)
    k+=1
fade=np.minimum(np.minimum(t/2,1),np.minimum((D-t)/3,1)); mus*=fade
mus=mus/np.max(np.abs(mus))*0.55
# ---------- sfx ----------
sfx=np.zeros(n)
def at(key,i,off=0.0):
    sc=[s for s in tl if s['key']==key][0]; return sc['start']+(sc['sents'][i]['start'] if i is not None else 0)+off
def add(x,sig):
    s=int(x*SR); e=min(n,s+len(sig)); sfx[s:e]+=sig[:e-s]
def boom(dur=4,amp=0.9):
    tt=np.arange(int(dur*SR))/SR; nz=rng.standard_normal(len(tt))
    lp=np.convolve(nz,np.ones(60)/60,'same')
    return amp*(lp*3*np.exp(-tt*1.5)+0.8*np.sin(2*np.pi*(40+50*np.exp(-tt*4))*tt)*np.exp(-tt*1.2))
def rumble(dur=3,amp=0.4):
    tt=np.arange(int(dur*SR))/SR; nz=np.convolve(rng.standard_normal(len(tt)),np.ones(200)/200,'same')
    return amp*nz*8*np.minimum(tt/0.3,1)*np.minimum((dur-tt)/0.8,1)
def whistle(dur=2.2,amp=0.12):
    tt=np.arange(int(dur*SR))/SR; f=1800-1200*tt/dur; ph=2*np.pi*np.cumsum(f)/SR
    return amp*np.sin(ph)*np.minimum(tt/0.3,1)
def beep(amp=0.18):
    tt=np.arange(int(0.35*SR))/SR; return amp*np.sin(2*np.pi*880*tt)*np.exp(-tt*6)
def bloop(amp=0.15):
    tt=np.arange(int(0.3*SR))/SR; return amp*np.sin(2*np.pi*(180+300*tt)*tt)*np.exp(-tt*14)
def whoosh(dur=1.2,amp=0.1):
    tt=np.arange(int(dur*SR))/SR; nz=np.convolve(rng.standard_normal(len(tt)),np.ones(8)/8,'same'); return amp*nz*np.sin(np.pi*tt/dur)**2
add(at('hook',0,2.0),whoosh(2.5))
add(at('hook',4,0.1),rumble(3,0.35))
add(at('hook',8,0),whoosh(2.0,0.12))
add(at('clouds',0,0),whoosh(2.5,0.12))
add(at('storm',4,0.2),boom(1.2,0.35)); add(at('storm',4,1.8),boom(1.0,0.25))
for i in range(4): add(at('storm',5,0.4+i*0.5),beep(0.08))
add(at('storm',9,0),whoosh(2.0,0.12))
add(at('oven',1,0),rumble(2.5,0.25))
add(at('surface',0,1.5),boom(1.5,0.4))
add(at('surface',4,0),rumble(2.5,0.3))
for i in range(3): add(at('surface',9,i*0.6),beep(0.12))
add(at('volcano',7,0),rumble(4,0.45)); add(at('volcano',7,0.5),boom(3,0.4))
add(at('twins',6,0.5),rumble(4,0.3))
for i in range(3): add(at('end',5,1.2+i*0.25),bloop())
for sc in tl[1:]: add(sc['start']+0.1,whoosh(0.8,0.06))
sfx=np.clip(sfx,-0.95,0.95)
for name,arr in (('music.wav',mus),('sfx.wav',sfx)):
    st=np.stack([arr,arr],1); w=wave.open(name,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
print('ok',D)
