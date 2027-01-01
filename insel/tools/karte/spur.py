import numpy as np,json
W='./'; Z=np.load(W+'fl.npz'); acc,ab=Z['acc'],Z['ab']; h,w=acc.shape; r0,c0=int(Z['r0']),int(Z['c0']); k=3
def ix(la,lo): return int(((51-la)*3600-r0)/k),int(((lo-5)*3600-c0)/k)
def ll(i,j): return 51-((i+.5)*k+r0)/3600,5+((j+.5)*k+c0)/3600
S={'mosel':(49.455,6.365),'sauer':(49.86,5.735),'our':(50.13,6.13),'alzette':(49.49,5.975),'wiltz':(49.965,5.86),'attert':(49.765,5.81),'clerf':(50.10,6.01),'eisch':(49.62,5.91),'mamer':(49.64,6.03),'ernzb':(49.775,6.222),'ernzn':(49.77,6.305),'syr':(49.58,6.2),'korn':(49.55,5.87)}
O={}; da={}
for n,(la,lo) in S.items():
    i,j=ix(la,lo); R=6; s=acc[i-R:i+R+1,j-R:j+R+1]; a,b=np.unravel_index(s.argmax(),s.shape); i+=a-R; j+=b-R; p=[]
    while ab[i,j]>=0:
        p.append(ll(i,j)); key=(i,j)
        if key in da: p.append('->'+da[key]); break
        da[key]=n; x=ab[i,j]; i,j=int(x//w),int(x%w)
    O[n]=p; print(n,len(p),'acc',int(acc[ix(la,lo)]),'Ende',p[-1] if isinstance(p[-1],str) else tuple(round(v,3) for v in p[-1]), [round(v,3) for v in p[-2]])
json.dump(O,open(W+'fl.json','w'))
