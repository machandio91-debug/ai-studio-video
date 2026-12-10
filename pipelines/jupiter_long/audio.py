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
        if a<=x<b: return {'hook':0.9,'above':0.75,'clouds':0.8,'probe':0.9,'deep':0.85,'core':0.85,'end':0.9}.get(k,0.8)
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
# ---------- sfx -# ---------- sfx ----------
sfx=np.zeros(n)
def add(x,sig):
    s=int(x*SR); e=min(n,s+len(sig)); sfx[s:e]+=sig[:e-s]
def whoosh(dur=1.2,amp=0.1):
    tt=np.arange(int(dur*SR))/SR; nz=np.convolve(rng.standard_normal(len(tt)),np.ones(8)/8,'same'); return amp*nz*np.sin(np.pi*tt/dur)**2
def bubble(amp=0.12):
    tt=np.arange(int(0.25*SR))/SR; return amp*np.sin(2*np.pi*(300+900*tt)*tt)*np.exp(-tt*16)
def crack(amp=0.25):
    tt=np.arange(int(0.6*SR))/SR; nz=rng.standard_normal(len(tt)); return amp*nz*np.exp(-tt*12)
def at(key,i,off=0.0):
    sc=[s for s in tl if s['key']==key][0]; return sc['start']+sc['sents'][i]['start']+off
def rumble(dur=2.5,amp=0.3):
    tt=np.arange(int(dur*SR))/SR; nz=np.convolve(rng.standard_normal(len(tt)),np.ones(200)/200,'same'); return amp*nz*8*np.minimum(tt/0.3,1)*np.minimum((dur-tt)/0.8,1)
add(at('hook',1,0.1),rumble(3,0.25))
add(at('above',6,0.2),rumble(2.5,0.25))
for i in range(3): add(at('clouds',4,0.6+i*1.1),crack(0.18))
add(at('probe',1,0.2),whoosh(3.0,0.18)); add(at('probe',1,1.0),rumble(3,0.3))
for i in range(6): add(at('probe',3,0.5+i*0.7),bubble(0.06))
add(at('deep',4,0.0),rumble(3.5,0.35))
add(at('core',9,2.6),rumble(3,0.45)); add(at('core',9,2.7),crack(0.3))
for sc in tl[1:]: add(sc['start']+0.1,whoosh(0.8,0.06))
sfx=np.clip(sfx,-0.95,0.95)
for name,arr in (('music.wav',mus),('sfx.wav',sfx)):
    st=np.stack([arr,arr],1); w=wave.open(name,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
print('ok',D)
