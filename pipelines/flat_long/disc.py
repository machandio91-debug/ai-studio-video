import numpy as np
G=6.674e-11; M=5.972e24; V=1.0832e21; R=2.0e7
A=np.pi*R**2; T=V/A; rho=M/V; sig=M/A
print('thickness km',T/1e3,'sigma',sig)
# field at top surface point (r,0,T/2): integrate disc via cells (r', phi', z')
nr,nph,nz=400,360,6
rp=(np.arange(nr)+0.5)/nr*R; ph=(np.arange(nph)+0.5)/nph*2*np.pi; zp=((np.arange(nz)+0.5)/nz-0.5)*T
RP,PH,ZP=np.meshgrid(rp,ph,zp,indexing='ij'); dm=rho*RP*(R/nr)*(2*np.pi/nph)*(T/nz)
X=RP*np.cos(PH); Y=RP*np.sin(PH)
def field(x,z):
    dx=X-x; dy=Y; dz=ZP-z; d2=dx*dx+dy*dy+dz*dz+ (0.3*R/nr)**2; d=np.sqrt(d2)
    f=G*dm/d2/d; return (f*dx).sum(), (f*dz).sum()
for f in [0,0.25,0.5,0.75,0.9,0.97,1.0]:
    x=f*R; z=T/2 if f<1 else 0
    gx,gz=field(x,z); g=np.hypot(gx,gz); print(f'r={f:.2f}R g={g:.2f} m/s2 ({g/9.81:.2f} g) horiz={gx:.2f} vert={gz:.2f} tilt={np.degrees(np.arctan2(abs(gx),abs(gz))):.0f} deg')
U_s=0.6*G*M**2/6.371e6; U_d=8/(3*np.pi)*G*M**2/R
print('binding sphere',U_s,'disc',U_d,'released',U_s-U_d,'per kg',(U_s-U_d)/M)
print('rim speed',2*np.pi*R/86164)
