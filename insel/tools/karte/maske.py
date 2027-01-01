import numpy as np,json,math
from PIL import Image,ImageDraw,ImageFilter
exec(open('bild.py').read().split("mask=Image.new")[0])
# Polygon füllen (auch wo es sich selbst berührt), kleine Kerben schließen, Grenzflüsse gehören bis zur Mitte dazu
P=[(X(o)*2,Y(l)*2) for o,l in G]; m0=Image.new('L',(BW*2,BH*2),0); dd=ImageDraw.Draw(m0); dd.polygon(P,fill=255); dd.line(P+[P[0]],fill=255,width=10,joint='curve')
aus=m0.copy(); ImageDraw.floodfill(aus,(0,0),128); a=np.array(aus)!=128; print('p',a.mean()); m0=Image.fromarray((a*255).astype('u1')).resize((BW,BH),Image.LANCZOS)
a=gl(np.asarray(m0).astype(float)/255,7); a=(a>.42).astype(float)
band=np.asarray(over.resize((BW,BH),Image.LANCZOS)).astype(float)/255>.3; nah=gl(a,6)>.02; a=np.maximum(a,(band&nah)); a=gl(a.astype(float),4)>.5
# nur das größte Stück
print('b',a.mean()); im=Image.fromarray((a*255).astype('u1')).copy(); ImageDraw.floodfill(im,(600,1000),77); a=(np.asarray(im)==77).astype(float); inv=Image.fromarray(((1-a)*255).astype('u1')).copy(); ImageDraw.floodfill(inv,(0,0),55); a=(np.asarray(inv)!=55).astype(float); print('Land',a.mean())
# See
_q=[(X(o),Y(l)) for l,o in [x for x in F['sauer'] if not isinstance(x,str)] if 5.845<o<5.926 and l>49.88]; _d=ImageDraw.Draw(over); [(_d.line([(u[0]*S,u[1]*S),(v[0]*S,v[1]*S)],fill=255,width=11*S),_d.ellipse([v[0]*S-5.5*S,v[1]*S-5.5*S,v[0]*S+5.5*S,v[1]*S+5.5*S],fill=255)) for u,v in zip(_q,_q[1:])]
lake=np.zeros(H.shape,'f4'); i0,j0=int((51-49.925)*3600),int((5.825-5)*3600); i1,j1=int((51-49.885)*3600),int((5.925-5)*3600); s=H[i0:i1,j0:j1]; lake[i0:i1,j0:j1]=s<=326; lk=lake[r0:r1+1,c0:c1+1]; M=(gr(gl(lk,1.2),BW,BH)>.5).astype(float); M=gl(M,1)
R=np.asarray(over.resize((BW,BH),Image.LANCZOS)).astype(float)/255; R=np.maximum(R,M)[...,None]
C=np.stack([np.interp(g,[s[0] for s in st],[s[1][i] for s in st]) for i in range(3)],2); w8=steil[...,None]**.8; C=C*(1-.72*w8)+wald*.72*w8
C*=(1-.10*np.clip(tal,0,1)-.12*np.clip(tal2,0,1)+.06*np.clip(-tal2,0,1))[...,None]; C*=(.56+.66*L)[...,None]; C=C*(1-R)+np.array([62,140,190.])*(.9+.25*L[...,None])*R
sm=np.clip((gl(a,1.2)-.5)*2.2+.5,0,1); I=Image.fromarray(C.clip(0,255).astype('u1')); I.putalpha(Image.fromarray((sm*255).astype('u1'))); D='../../src/lycee/bilder/'
# außen die Farbe der nächsten Landzellen behalten (kein heller Saum): Farbe steht überall, nur Alpha blendet aus
I.save(D+'lux-relief.webp',quality=82,alpha_quality=90,exact=True,method=6)
hs=Image.fromarray(gl(g,2.2).astype('f4')).resize((240,343),Image.BICUBIC); q=np.clip((np.asarray(hs)-120)/2,0,255).round().astype('u1'); Image.fromarray(q).save(D+'lux-hoehe.webp',lossless=True,quality=100,method=6)
b=np.asarray(Image.open(D+'lux-hoehe.webp').convert('L')).astype(float); print('Fehler m',abs(b-q).mean()*2,abs(b-q).max()*2)
# Umriss: Randpunkte der Maske im Uhrzeigersinn
A=a>.5; i=np.argmax(A.any(1)); j=np.argmax(A[i]); s0=(i,j); N=[(0,-1),(-1,-1),(-1,0),(-1,1),(0,1),(1,1),(1,0),(1,-1)]; p=[s0]; d=0; cur=s0
while True:
    for t in range(8):
        k=(d+t)%8; y,x=cur[0]+N[k][0],cur[1]+N[k][1]
        if 0<=y<BH and 0<=x<BW and A[y,x]: cur=(y,x); d=(k+5)%8; break
    if cur==s0 and len(p)>10: break
    p.append(cur)
p=np.array(p,float); n=len(p); k=5; p=np.stack([np.convolve(np.r_[p[-k:,i],p[:,i],p[:k,i]],np.ones(2*k+1)/(2*k+1),'valid') for i in (0,1)],1)[::7]; print('Umriss',n,len(p))
fl=json.load(open('fluesse.json')); o={'rand':[round(float(v)*1000) for y,x in p for v in (x/BW,y/BH)]}
o['fluesse']={n:[round(float(v)*1000) for u,v2 in q[::4]+[q[-1]] for v in (u,v2)] for n,q in fl.items() if n not in('syr','korn')}
open('./daten.json','w').write(json.dumps(o,separators=(',',':'))); print(len(json.dumps(o))); z=Image.new('RGB',(BW,BH),(40,60,80)); z.paste(I,(0,0),I); z.save('z.png'); z.crop((0,420,900,1000)).save('z2.png')
import os; print(os.path.getsize(D+'lux-relief.webp'),os.path.getsize(D+'lux-hoehe.webp'))
