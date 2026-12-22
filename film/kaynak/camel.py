import sys; sys.path.insert(0,'.'); from lib3d import *; from skimage.measure import marching_cubes
OUT=sys.argv[1]; NF=16
reset((0,0,0),1e6,[(-1,(.2,.09,.04)),(0,(1.1,.45,.15)),(.2,(.6,.26,.17)),(1,(.1,.09,.2))],.55); FOG['on']=False
fur=mat('fur',(.13,.075,.04),(.24,.15,.085),scale=3,bump=.35,bscale=22); bag=mat('bag',(.16,.03,.022),(.3,.08,.04),scale=4,bump=.4,bscale=18,wave=(3,1,'Z',.5)); roll=mat('roll',(.2,.16,.11),(.34,.28,.2),scale=4,bump=.4,bscale=16); rope=mat('rope',(.12,.09,.06),bump=0)
h=.024; gx,gy,gz=np.meshgrid(np.arange(-1.6,2.75,h),np.arange(-.62,.62,h),np.arange(-.06,2.75,h),indexing='ij'); G=np.stack([gx,gy,gz],-1).astype(np.float32)
def cap(a,b,ra,rb):
    a=np.array(a,np.float32); b=np.array(b,np.float32); d=b-a; t=np.clip(((G-a)@d)/(d@d),0,1); return np.linalg.norm(G-a-t[...,None]*d,axis=-1)-(ra+(rb-ra)*t)
def ell(c,r): q=(G-np.array(c,np.float32))/np.array(r,np.float32); k=np.linalg.norm(q,axis=-1); return (k-1)*min(r)
def smin(a,b,k): e=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-e)+a*e-k*e*(1-e)
def body():
    D=ell((0,0,1.5),(.98,.36,.44)); D=smin(D,ell((.62,0,1.45),(.42,.31,.46)),.12); D=smin(D,ell((-.72,0,1.5),(.4,.3,.4)),.12); D=smin(D,ell((-.05,0,1.98),(.42,.2,.36)),.22)
    N=[(.88,0,1.42,.24),(1.2,0,1.24,.165),(1.48,0,1.36,.135),(1.68,0,1.66,.115),(1.78,0,1.98,.1),(1.84,0,2.2,.1)]
    for p,q in zip(N[:-1],N[1:]): D=smin(D,cap(p[:3],q[:3],p[3],q[3]),.07)
    D=smin(D,cap((1.84,0,2.25),(2.08,0,2.2),.115,.085),.05); D=smin(D,cap((2.08,0,2.2),(2.26,0,2.13),.08,.062),.03)
    for s in(-1,1): D=smin(D,cap((1.79,s*.07,2.33),(1.74,s*.11,2.42),.03,.015),.02)
    return smin(D,cap((-1.05,0,1.62),(-1.22,0,1.12),.035,.03),.05)
B=body()
def leg(hx,y,front,ph):
    ph%=1; st=.62; A=.36
    if ph<st: fx=A-2*A*ph/st; fz=.05
    else: u=(ph-st)/(1-st); fx=-A+2*A*(u*u*(3-2*u)); fz=.05+.2*math.sin(math.pi*u)
    hip=np.array([hx,1.28]); foot=np.array([hx+fx+(.02 if front else -.06),fz+.07]); L1,L2=(.60,.62) if front else (.66,.60); d=foot-hip; r=min(np.linalg.norm(d),L1+L2-.004); u=d/np.linalg.norm(d); foot=hip+u*r
    a=(L1*L1-L2*L2+r*r)/(2*r); o=math.sqrt(max(L1*L1-a*a,0)); n=np.array([-u[1],u[0]])*(1 if front else -1); k=hip+u*a+n*o
    P=lambda q:(q[0],y,q[1]); D=smin(cap(P(hip+[0,.12]),P(k),.17 if front else .2,.078),cap(P(k),P(foot),.074,.05),.04); D=smin(D,cap(P(foot+[-.03,-.06]),P(foot+[.09,-.075]),.07,.06),.04); return D
def mc(D,m,name):
    v,f,_,_=marching_cubes(D,0,spacing=(h,)*3); v+=np.array([-1.6,-.62,-.06]); return mesh(name,v,[tuple(int(i) for i in t[::-1]) for t in f],m,True)
def loads(var):
    O=[]
    D=ell((-.05,0,1.86),(.62,.41,.3)); D=np.maximum(D,-(gz-1.62)); O.append(mc(D,bag,'ortu'))
    for s in(-1,1):
        D=np.minimum(cap((-.38,s*.44,1.5),(.3,s*.44,1.5),.2,.2),cap((-.3,s*.47,1.34),(.24,s*.47,1.34),.17,.17)); D=np.minimum(D,ell((-.03,s*.43,1.43),(.5,.2,.26))); O.append(mc(D,roll if var else bag,'heybe'))
    if var: O.append(mc(np.minimum(cap((-.06,-.45,2.32),(-.06,.45,2.32),.13,.13),cap((.2,-.4,2.26),(.2,.4,2.26),.1,.1)),roll,'rulo'))
    return O
s=bpy.context.scene; c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=4.4; o=bpy.data.objects.new('c',c); s.collection.objects.link(o); s.camera=o; o.location=(.52,-9,1.33); o.rotation_euler=(math.pi/2,0,0)
sun((.35,.9,.42),(1,.5,.2),5,.02); sun((-.3,-.8,.5),(.8,.6,.6),.5,.3)
s.render.resolution_x=640; s.render.resolution_y=400; s.cycles.samples=16; s.view_settings.exposure=.1; s.view_settings.look='AgX - Medium High Contrast'
for var in(0,1):
    L=loads(var)
    for i in range(NF):
        p=i/NF; D=B.copy()
        for hx,y,fr,ph in((.68,-.2,1,p),(-.74,-.2,0,p+.12),(.68,.2,1,p+.5),(-.74,.2,0,p+.62)): D=smin(D,leg(hx,y,fr,ph),.09)
        m=mc(D,fur,'deve'); s.render.filepath=f'{OUT}/deve{var}_{i:02d}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(m)
    for q in L: bpy.data.objects.remove(q)
print('DONE deve')
