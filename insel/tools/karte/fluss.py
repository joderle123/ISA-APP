import numpy as np,heapq,json,math
W='./'; H=np.load(W+'H.npy')   # lat 51..49, lon 5..7, 1/3600°
def rc(la,lo,s=3600): return (51-la)*s,(lo-5)*s
r0,r1=int((51-50.24)*3600),int((51-49.30)*3600); c0,c1=int(.60*3600),int(1.68*3600)
C=H[r0:r1,c0:c1]; k=3; h,w=C.shape[0]//k,C.shape[1]//k; C=C[:h*k,:w*k].reshape(h,k,w,k); D=np.sort(C.transpose(0,2,1,3).reshape(h,w,9),axis=2)[:,:,1].astype(float)  # fast das Minimum: Täler bleiben offen
ab=np.full((h,w),-1,np.int64); F=np.full((h,w),np.inf); q=[]
for i in range(h):
    for j in ((0,w-1) if 0<i<h-1 else range(w)): heapq.heappush(q,(D[i,j],i,j)); F[i,j]=D[i,j]; ab[i,j]=-2
N=[(-1,0),(1,0),(0,-1),(0,1),(-1,-1),(-1,1),(1,-1),(1,1)]; ord_=[]
Dl=D.tolist(); seen=np.zeros((h,w),bool)
while q:
    e,i,j=heapq.heappop(q)
    if seen[i,j]: continue
    seen[i,j]=True; ord_.append(i*w+j)
    for a,b in N:
        x,y=i+a,j+b
        if 0<=x<h and 0<=y<w and not seen[x,y] and F[x,y]==np.inf:
            F[x,y]=max(e+1e-4,Dl[x][y]); ab[x,y]=i*w+j; heapq.heappush(q,(F[x,y],x,y))
acc=np.ones(h*w); A=ab.ravel()
for n in reversed(ord_):
    if A[n]>=0: acc[A[n]]+=acc[n]
acc=acc.reshape(h,w); np.savez(W+'fl.npz',acc=acc,ab=ab,D=D,r0=r0,c0=c0,k=k)
print(h,w,acc.max())
