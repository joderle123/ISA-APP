import json,gzip,math,numpy as np,heapq,glob
W='./'
f=[x for x in glob.glob(W+'npm/g/package/*.json') if 'package.json' not in x][0]
d=json.load(open(f)); gs=d.get('features') or [{'geometry':g,'properties':{}} for g in d['geometries']]
def polys(g): return [g['coordinates']] if g['type']=='Polygon' else g['coordinates'] if g['type']=='MultiPolygon' else []
best=None
for x in gs:
    for p in polys(x['geometry']):
        r=p[0]; lo=[a[0] for a in r]; la=[a[1] for a in r]
        if 5.6<min(lo)<5.8 and 6.4<max(lo)<6.6 and 49.3<min(la)<49.5 and 50.1<max(la)<50.3: best=r
print(len(best),min(a[1] for a in best),max(a[1] for a in best)); json.dump(best,open(W+'grenze.json','w'))
# Höhen: 4 Kacheln zu 3601² zusammensetzen, auf ~90 m verkleinern
T={}
for la in (49,50):
    for lo in (5,6): T[la,lo]=np.frombuffer(gzip.open(W+f'N{la}E00{lo}.hgt.gz').read(),'>i2').reshape(3601,3601).astype(float)
H=np.vstack([np.hstack([T[50,5][:,:-1],T[50,6]])[:-1],np.hstack([T[49,5][:,:-1],T[49,6]])])
print(H.shape,H.min(),H.max()); np.save(W+'H.npy',H.astype('f4'))
