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
        if a<=x<b: return {'hook':1.0,'scroll':0.7,'lost':0.75,'boom':0.95,'zombie':0.9,'end':0.9}.get(k,0.8)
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
# ---------- sfx ---------# ---------- sfx ----------
sfx=np.zeros(n)
def add(x,sig):
    s=int(x*SR); e=min(n,s+len(sig)); sfx[s:e]+=sig[:e-s]
def boom(dur=2,amp=0.4):
    tt=np.arange(int(dur*SR))/SR; nz=np.convolve(rng.standard_normal(len(tt)),np.ones(60)/60,'same'); return amp*(nz*3*np.exp(-tt*1.5)+0.8*np.sin(2*np.pi*(40+50*np.exp(-tt*4))*tt)*np.exp(-tt*1.2))
def whoosh(dur=1.2,amp=0.1):
    tt=np.arange(int(dur*SR))/SR; nz=np.convolve(rng.standard_normal(len(tt)),np.ones(8)/8,'same'); return amp*nz*np.sin(np.pi*tt/dur)**2
def beep(amp=0.12):
    tt=np.arange(int(0.3*SR))/SR; return amp*np.sin(2*np.pi*880*tt)*np.exp(-tt*6)
def down(amp=0.15):
    tt=np.arange(int(1.0*SR))/SR; f=600-450*tt; return amp*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-tt*2)
def up(amp=0.12):
    tt=np.arange(int(1.0*SR))/SR; f=200+500*tt; return amp*np.sin(2*np.pi*np.cumsum(f)/SR)*np.minimum(tt/0.2,1)*np.exp(-tt*1.5)
S=lambda k,i: [s for s in tl if s['key']==k][0]['start']+[s for s in tl if s['key']==k][0]['sents'][i]['start']
add(S('hook',0)+2.0,down())
add(S('boom',1)+2.6,boom(2.0,0.4))
add([s for s in tl if s['key']=='end'][0]['start']+0.2,up())
for sc in tl[1:]: add(sc['start']+0.05,whoosh(0.8,0.06))
sfx=np.clip(sfx,-0.95,0.95)
for name,arr in (('music.wav',mus),('sfx.wav',sfx)):
    st=np.stack([arr,arr],1); w=wave.open(name,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st*32767).astype(np.int16).tobytes()); w.close()
print('ok',D)
