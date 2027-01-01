import numpy as np,json,math
from PIL import Image,ImageDraw,ImageFilter
W='./'; H=np.load(W+'H.npy'); G=json.load(open(W+'grenze.json')); F=json.load(open(W+'fl.json'))
LO0,LO1,LA0,LA1=5.715,6.550,49.430,50.200; r0,r1,c0,c1=[int(round(v*3600)) for v in (51-LA1,51-LA0,LO0-5,LO1-5)]
h=H[r0:r1+1,c0:c1+1].astype(float); BW,BH=1200,int(round(1200*(LA1-LA0)/((LO1-LO0)*math.cos(math.radians(49.815)))))
def gr(a,b,hh): return np.asarray(Image.fromarray(a.astype('f4')).resize((b,hh),Image.BICUBIC)).astype(float)
def gl(a,r):
    x=Image.fromarray(a.astype('f4'))
    k=np.exp(-np.arange(-3*r,3*r+1)**2/(2*r*r)); k/=k.sum(); p=len(k)//2
    b=np.pad(a,p,mode='edge'); b=np.apply_along_axis(lambda m:np.convolve(m,k,'valid'),0,b); return np.apply_along_axis(lambda m:np.convolve(m,k,'valid'),1,b)
g=gr(gl(h,1),BW,BH); print(BW,BH,g.min(),g.max())
X=lambda lo:(lo-LO0)/(LO1-LO0)*BW; Y=lambda la:(LA1-la)/(LA1-LA0)*BH
km=(LO1-LO0)*math.cos(math.radians(49.815))*111.32/BW*1000   # m je Pixel
gy,gx=np.gradient(g); nx,ny=-gx/km*5,-gy/km*5; nz=1/np.sqrt(nx*nx+ny*ny+1)
def licht(az,el): a=math.radians(az); e=math.radians(el); return np.clip((nx*math.sin(a)*math.cos(e)-ny*math.cos(a)*math.cos(e)+math.sin(e))*nz,0,1)
L=.6*licht(315,42)+.22*licht(270,40)+.18*licht(0,55)
fein=gl(g,5); grob=gl(g,16); tal=np.clip((grob-g)/38,-1,1); tal2=np.clip((fein-g)/14,-1,1); steil=np.clip(np.hypot(gx,gy)/km/.33,0,1)
st=[(130,(150,190,118)),(220,(172,202,122)),(300,(196,212,134)),(380,(206,206,140)),(450,(190,186,128)),(520,(168,160,112)),(570,(150,140,104))]
C=np.stack([np.interp(g,[s[0] for s in st],[s[1][i] for s in st]) for i in range(3)],2)
wald=np.array([86,134,80.]); C=C*(1-.72*steil[...,None]**.8)+wald*.72*steil[...,None]**.8
C*=(1-.10*np.clip(tal,0,1)-.12*np.clip(tal2,0,1)+.06*np.clip(-tal2,0,1))[...,None]; C*=(.52+.72*L)[...,None]
S=3; over=Image.new('L',(BW*S,BH*S),0); d=ImageDraw.Draw(over)
br={'mosel':(8,9),'sauer':(3,7),'our':(2.4,4),'alzette':(1.8,4.6),'wiltz':(1.4,3),'attert':(1.3,2.8),'clerf':(1.2,2.4),'eisch':(1.2,2.4),'mamer':(1.2,2),'ernzb':(1.3,2.2),'ernzn':(1.2,2)}; raus={}
for n,(a,b) in br.items():
    p=[x for x in F[n] if not isinstance(x,str)]; q=np.array([(X(o),Y(l)) for l,o in p]); k=np.ones(5)/5
    if len(q)>12: m=q.copy(); m[2:-2]=np.stack([np.convolve(q[:,i],k,'valid') for i in (0,1)],1); q=m
    if isinstance(F[n][-1],str):
        z=F[F[n][-1][2:]]; z=[x for x in z if not isinstance(x,str)]; e=p[-1]; t=min(z,key=lambda v:(v[0]-e[0])**2+(v[1]-e[1])**2); q=np.vstack([q,[X(t[1]),Y(t[0])]])
    for i in range(len(q)-1): t=i/len(q); wd=(a+(b-a)*t)*S; d.line([tuple(q[i]*S),tuple(q[i+1]*S)],fill=255,width=max(1,int(wd))); d.ellipse([q[i+1][0]*S-wd/2,q[i+1][1]*S-wd/2,q[i+1][0]*S+wd/2,q[i+1][1]*S+wd/2],fill=255)
    raus[n]=q
# Stausee: ebene Fläche um Insenborn
fl=np.abs(H-np.roll(H,1,0))+np.abs(H-np.roll(H,1,1)); i0,j0=int((51-49.94)*3600),int((5.80-5)*3600); i1,j1=int((51-49.875)*3600),int((5.945-5)*3600); sub=H[i0:i1,j0:j1]; v,c=np.unique(sub[(fl[i0:i1,j0:j1]<.5)],return_counts=True); o=np.argsort(-c)[:5]; print('See',list(zip(v[o],c[o]))); see=v[o[0]]; m=np.zeros(H.shape,'f4'); m[i0:i1,j0:j1]=(np.abs(sub-see)<=1)&(np.minimum.reduce([np.ones_like(sub)])>0); m=m[r0:r1+1,c0:c1+1]
mm=gl(m,1.3); mm=(mm>.55).astype(float); M=gr(mm,BW,BH).clip(0,1)
R=np.asarray(over.resize((BW,BH),Image.LANCZOS)).astype(float)/255; R=np.maximum(R,M)[...,None]
C=C*(1-R)+np.array([62,140,190.])*(.9+.25*L[...,None])*R
mask=Image.new('L',(BW*2,BH*2),0); ImageDraw.Draw(mask).polygon([(X(o)*2,Y(l)*2) for o,l in G],fill=255); mask=mask.resize((BW,BH),Image.LANCZOS)
I=Image.fromarray(C.clip(0,255).astype('u1')); I.save(W+'bild.png'); I.putalpha(mask); I.save(W+'bild-a.png'); np.save(W+'g.npy',g)
json.dump({n:[(round(float(a/BW),4),round(float(b/BH),4)) for a,b in q] for n,q in raus.items()},open(W+'fluesse.json','w'))
