import json,math,random
t=json.load(open('web/package/land-50m.json')); sx,sy=t['transform']['scale']; tx,ty=t['transform']['translate']; A=[]
for a in t['arcs']:
    x=y=0; r=[]
    for dx,dy in a: x+=dx; y+=dy; r.append((x*sx+tx,y*sy+ty))
    A.append(r)
def ring(ids):
    o=[]
    for i in ids: q=A[i] if i>=0 else A[~i][::-1]; o+=q if not o else q[1:]
    return o
R=[]
for g in t['objects']['land']['geometries']:
    for p in (g['arcs'] if g['type']=='MultiPolygon' else [g['arcs']]):
        for r in p: R.append(ring(r))
import numpy as np
N=30000; ga=math.pi*(3-math.sqrt(5)); i=np.arange(N); la=np.degrees(np.arcsin(1-2*(i+.5)/N)); lo=(np.degrees(i*ga)+180)%360-180; ins=np.zeros(N,bool)
for r in R:
    r=np.array(r); x0,y0=r.min(0); x1,y1=r.max(0); c=np.where((lo>=x0)&(lo<=x1)&(la>=y0)&(la<=y1))[0]
    if not len(c): continue
    k=np.zeros(len(c),bool); X,Y=lo[c],la[c]
    for (ax,ay),(bx,by) in zip(r[:-1],r[1:]):
        if ay==by: continue
        m=((ay>Y)!=(by>Y))&(X<(bx-ax)*(Y-ay)/(by-ay)+ax); k^=m
    ins[c]^=k
random.seed(1); D=[[round(float(a),2),round(float(b),2),round(random.random(),3)] for a,b,q in zip(lo,la,ins) if q and b>-60]; json.dump(D,open('land.json','w')); print('kara noktası',len(D))
