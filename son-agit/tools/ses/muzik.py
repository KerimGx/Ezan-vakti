#!/usr/bin/env python3
"""Son Ağıt müziği: bütün parçalar burada notadan sentezlenir (kayıt/örnek yok).
Telli saz (Karplus-Strong), ney, yaylı, koro, çalgı kutusu, davul; makam aralıkları sent cinsinden."""
import sys, os, subprocess, numpy as np
from multiprocessing import Pool
from scipy.signal import lfilter, butter, sosfilt, fftconvolve
SR=44100; K=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..'); CIK=os.path.join(K,'public','s'); ARA=os.path.join(K,'assets','ara','ses')
MK=dict(hicaz=[0,113,385,498,702,792,996],ussak=[0,150,294,498,702,850,996],kurdi=[0,90,294,498,702,792,996],saba=[0,150,294,408,702,792,996],buselik=[0,204,294,498,702,792,996],nikriz=[0,204,294,590,702,906,996],huzzam=[0,113,316,430,702,814,1018])
def hz(tonik,mk,d): o,i=divmod(d,7); return tonik*2**((MK[mk][i]+1200*o)/1200)
# ---- ezgiler: (derece, vuruş); None = sus
P=dict(
 a=[(4,2),(5,.5),(4,.5),(3,1),(2,1.5),(3,.5),(2,.5),(1,.5),(1,1),(0,3),(None,5)],
 b=[(4,1),(5,1),(6,1.5),(5,.5),(4,1.5),(5,.5),(4,1),(3,1),(2,2),(1,1),(2,1),(1,1),(0,3)],
 c=[(0,1),(1,.5),(2,.5),(3,2),(4,3),(None,1),(7,1.5),(6,.5),(5,1),(4,1),(5,1),(4,3)],
 d=[(4,1),(3,.5),(2,.5),(3,1),(2,1),(1,1.5),(2,.5),(1,1),(0,1),(0,4),(None,4)],
 e=[(7,3),(8,.5),(7,.5),(6,1.5),(7,.5),(6,1),(5,1),(4,2),(5,.5),(4,.5),(3,1),(4,3),(None,1)],
 f=[(None,4),(2,1),(3,.5),(4,.5),(3,2),(2,1),(1,1),(2,.5),(1,.5),(0,1),(0,4)],
 g=[(0,3),(1,1),(2,3),(1,1),(3,2),(2,1),(1,1),(0,4)],
 h=[(4,4),(3,2),(2,2),(1,4),(0,4)],
 n=[(7,.5),(4,.5),(2,.5),(4,.5),(7,1),(8,.5),(7,.5),(6,.5),(4,.5),(2,.5),(4,.5),(6,2),(5,.5),(3,.5),(1,.5),(3,.5),(5,1),(4,1),(4,.5),(2,.5),(0,.5),(2,.5),(4,2)],
 s=[(None,16)])
def flt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo/(SR/2),'high',output='sos'),x)
    if hi: x=sosfilt(butter(o,min(.99,hi/(SR/2)),'low',output='sos'),x)
    return x
class Parca:
    def __init__(s,bpm,olcu,seed=1): s.v=60/bpm; s.L=int(olcu*4*s.v*SR); s.T=s.L+SR*7; s.R=np.random.default_rng(seed); s.kuru=np.zeros((2,s.T),np.float32); s.yan=np.zeros((2,s.T),np.float32); s.olcu=olcu
    def koy(s,x,t,g=1,pan=0,y=.3):
        i=int(t*SR); i=max(0,i); n=min(len(x),s.T-i)
        if n<=0: return
        l,r=np.cos((pan+1)*np.pi/4)*1.414,np.sin((pan+1)*np.pi/4)*1.414
        for c,q in((0,l),(1,r)): s.kuru[c,i:i+n]+=x[:n]*g*q*(1-y*.5); s.yan[c,i:i+n]+=x[:n]*g*q*y
    # --- telli saz
    def tel(s,f,sure,vel=.8,par=.35):
        out=0
        for dt,g,m in((0,1,1),(.0016,.8,1.0017),(.0035,.28,2.003)):
            F=f*m; per=SR/F; sg=.42; N=int(per-sg); fr=per-sg-N; n=int(min(4.5,sure+1.8)*SR); x=np.zeros(n); b=s.R.uniform(-1,1,N+1); b=lfilter([1-par*(1.15-vel)],[1,-par*(1.15-vel)],b); pk=int(N*.14)+1; b[pk:]-=b[:-pk].copy()*.75; k0=int(dt*SR); x[k0:k0+len(b)]=b
            q=.9975 if F<200 else .9955 if F<400 else .992; ls=np.convolve([1-sg,sg],[1-fr,fr])*q; a=np.zeros(N+3); a[0]=1; a[N:N+3]=-ls; y=lfilter([1],a,x); out=out+y*g
        out=out+.35*flt(out,180,420)+.25*flt(out,900,2400); n=len(out); k=int(sure*SR)
        if k<n: out[k:]*=np.exp(-np.arange(n-k)/SR*2.6)
        out[-400:]*=np.linspace(1,0,400); return (out*vel*.16).astype(np.float32)
    # --- sürekli sesler: frekans eğrisi + harmonik ağırlık fonksiyonu
    def surekli(s,notlar,H,Kh,atak=.09,birak=.25,vib=(5.1,.006),kay=.045,nefes=0,nb=(1.6,900)):
        T=sum(b for _,b in notlar); n=int((T+birak+.4)*SR); f=np.zeros(n); a=np.zeros(n); i=0; son=None
        for fr,b in notlar:
            m=int(b*SR)
            if fr is None: f[i:i+m]=son or 200; i+=m; continue
            f[i:i+m]=fr; k=min(int(atak*SR),m); e=np.ones(m); e[:k]=np.linspace(.25 if a[i-1]>.1 and i else 0,1,k)**1.3; e*=1-.22*np.linspace(0,1,m); r=min(int(birak*SR*.6),m//3); e[-r:]*=np.linspace(1,.35,r); a[i:i+m]=e; son=fr; i+=m
        f[i:]=son or 200; z=np.exp(-1/(kay*SR)); f=lfilter([1-z],[1,-z],f,zi=[f[0]*z])[0]; z=np.exp(-1/(.028*SR)); a=lfilter([1-z],[1,-z],a); t=np.arange(n)/SR; va=lfilter([1-np.exp(-1/(.5*SR))],[1,-np.exp(-1/(.5*SR))],(a>.5).astype(float)); dr=lfilter([.0002],[1,-.9998],s.R.normal(0,1,n))*.35; f=f*(1+vib[1]*va*np.sin(2*np.pi*vib[0]*t+dr*3)+dr*.0025); ph=np.cumsum(f)/SR; out=np.zeros(n)
        for k in range(1,Kh+1):
            w=H(k,k*f,a)
            if np.max(np.abs(w))<1e-4: continue
            out+=np.sin(2*np.pi*k*ph+k*.7)*w*(k*f<15000)
        out*=a
        if nefes: ns=s.R.normal(0,1,n); c=nb[0]*np.median(f); out+=flt(flt(ns,c*.7),c*1.9)*a**.7*nefes+flt(ns,3500,9000)*a*nefes*.22
        return out.astype(np.float32)
    def ney(s,nt): return s.surekli(nt,lambda k,F,a:(1,.42*a,.30*a,.09,.06*a,.03)[k-1],6,.11,.3,(4.8,.008),.05,.16)*.33
    def yayli(s,nt,parlak=1): 
        def H(k,F,a): return (1/k)*np.exp(-F/(2600*parlak))*(1+.9*np.exp(-((F-480)/160)**2)+.8*np.exp(-((F-1150)/300)**2))*(.6+.4*a)
        return s.surekli(nt,H,22,.13,.3,(5.6,.0065),.05,.022,(2.5,900))*.3
    def ses(s,nt,un='a'):
        FM=dict(a=((760,110,1),(1180,130,.55),(2700,180,.22)),u=((340,70,1),(720,100,.35),(2500,200,.06)),m=((260,70,1),(900,120,.12),(2200,200,.04)),o=((480,90,1),(860,110,.5),(2600,180,.1)))[un]
        def H(k,F,a): return (1/k**.75)*sum(g*np.exp(-((F-c)/(w*1.5))**2) for c,w,g in FM)+(.12 if k==1 else 0)
        return s.surekli(nt,H,24,.16,.45,(5.3,.011),.085,.02,(3,900))*.42
    def zurna(s,nt):
        def H(k,F,a): return (1/k**.35)*np.exp(-F/4200)*(.35+np.exp(-((F-1250)/500)**2)*1.5+np.exp(-((F-2700)/600)**2)*.7)
        return s.surekli(nt,H,22,.03,.12,(6,.009),.03,.02,(3,1200))*.12
    def koro(s,f,sure,un='a',vz=5):
        out=0
        for i in range(vz): out=out+np.roll(s.ses([(f*2**(s.R.normal(0,7)/1200),sure)],un),int(s.R.uniform(0,.03)*SR))
        n=len(out); e=np.ones(n); k=int(min(1.4,sure*.35)*SR); e[:k]=np.linspace(0,1,k)**1.5; m=int(min(1.8,sure*.4)*SR); e[-m:]*=np.linspace(1,0,m)**1.3; return out*e/vz**.6
    def dem(s,f,sure): # dem (alçak yaylı küme)
        n=int(sure*SR); t=np.arange(n)/SR; out=0
        for d in(-5,0,4,1200,702*1.0): g=1 if abs(d)<100 else .3; F=f*2**(d/1200); out=out+g*sum(np.sin(2*np.pi*F*k*t+s.R.uniform(0,6))/k**1.25*np.exp(-F*k/520) for k in range(1,12))
        e=np.minimum(1,np.minimum(t/1.6,(sure-t)/1.8)).clip(0,1); return (out*e*(1+.18*np.sin(2*np.pi*.11*t+s.R.uniform(0,6)))*.2).astype(np.float32)
    def kutu(s,f,vel=1): n=int(2.6*SR); t=np.arange(n)/SR; x=sum(g*np.sin(2*np.pi*f*m*t)*np.exp(-t*d) for m,g,d in((1,1,2.6),(2.01,.35,4.5),(3.9,.3,7),(6.7,.16,12),(9.8,.08,20)))+flt(s.R.normal(0,1,n),3000)*np.exp(-t*190)*.4; x[:40]*=np.linspace(0,1,40); return (x*vel*.17).astype(np.float32)
    def kase(s,f,vel=1,sn=6): n=int(sn*SR); t=np.arange(n)/SR; x=sum(g*np.sin(2*np.pi*f*m*t+i)*(1+.3*np.sin(2*np.pi*(1.1+i*.4)*t))*np.exp(-t*d) for i,(m,g,d) in enumerate(((1,1,.55),(2.71,.5,.9),(5.1,.28,1.6),(8.2,.13,2.8)))); x*=np.minimum(1,t/.008); return (x*vel*.16).astype(np.float32)
    def davul(s,vel=1,f=54,s0=.5): n=int(.95*SR); t=np.arange(n)/SR; ph=np.cumsum(f*(1+1.1*np.exp(-t*34)))/SR; x=np.sin(2*np.pi*ph)*np.exp(-t/s0*2.6)+.32*np.sin(2*np.pi*ph*1.62)*np.exp(-t*13)+flt(s.R.normal(0,1,n),200,1500)*np.exp(-t*55)*.55; return (np.tanh(x*1.4)*vel*.5).astype(np.float32)
    def cubuk(s,vel=1): n=int(.2*SR); t=np.arange(n)/SR; return ((flt(s.R.normal(0,1,n),900,4800)*np.exp(-t*62)+.5*np.sin(2*np.pi*310*t)*np.exp(-t*70))*vel*.24).astype(np.float32)
    def tef(s,vel=1): n=int(.32*SR); t=np.arange(n)/SR; return ((sum(np.sin(2*np.pi*q*t) for q in(5230,6410,7870,9140))*.1*np.exp(-t*20)+flt(s.R.normal(0,1,n),5200)*np.exp(-t*26)*.35)*vel*.12).astype(np.float32)
    def ruzgar(s,g=.05,c=420): n=s.T; x=flt(s.R.normal(0,1,n),c*.5,c*1.6); m=lfilter([.00003],[1,-.99997],s.R.normal(0,1,n)); m=(m-m.min())/(np.ptp(m)+1e-9); return (x*m**1.6*g).astype(np.float32)
    # --- cümle yardımcıları
    def cal(s,ad,t0,ton,mk,ok=0,calan='ney',g=1,pan=0,y=.45,hiz=1,**k):
        ph=P[ad]; v=s.v*hiz
        if calan in('saz','kutu'):
            t=t0
            for d,b in ph:
                if d is not None:
                    F=hz(ton,mk,d+7*ok); x=s.tel(F,b*v,s.R.uniform(.68,.95)) if calan=='saz' else s.kutu(F,s.R.uniform(.7,1)); s.koy(x,t+s.R.uniform(0,.012),g,pan,y)
                    if calan=='saz' and b>=2 and s.R.random()<.6: # titretme
                        q=t+b*v*.5
                        while q<t+b*v*.92: s.koy(s.tel(F,.12,.4),q,g*.55,pan,y); q+=s.v/6
                t+=b*v
            return
        nt=[]
        for d,b in ph:
            if d is None: nt.append((None,b*v)); continue
            F=hz(ton,mk,d+7*ok)
            if calan in('ney','ses','yayli') and b>=1.5 and s.R.random()<.6: G=hz(ton,mk,d+1+7*ok); nt+=[(G,.07),(F,b*v-.07)] # çarpma
            else: nt.append((F,b*v))
        fn=dict(ney=s.ney,yayli=s.yayli,ses=s.ses,zurna=s.zurna)[calan]; s.koy(fn(nt,**k),t0,g,pan,y)
    def olc(s,i): return i*4*s.v
    def bitir(s,ad,hedef=-21,oda=3.2,koyu=3600):
        n=int(oda*SR); t=np.arange(n)/SR; ir=np.stack([flt(s.R.normal(0,1,n),160,koyu)*np.exp(-t*6.9/oda)*np.minimum(1,t/.018) for _ in(0,1)]); ir/=np.sqrt((ir**2).sum(1,keepdims=True)); w=np.stack([fftconvolve(s.yan[c],ir[c])[:s.T] for c in(0,1)]); x=s.kuru+w*.95; y=x[:,:s.L].copy(); tl=x[:,s.L:]; y[:,:tl.shape[1]]+=tl; y=np.concatenate([y,y,],1); y=flt(y,32); y=y[:,s.L:]; rms=np.sqrt(np.mean(y**2)); y*=10**(hedef/20)/rms; y=np.tanh(y*1.15)/1.15; pk=np.abs(y).max(); y*=min(1,.89/pk); yz=np.concatenate([y,y[:,:int(.3*SR)]],1); raw=(yz.T*32767).astype('<i2').tobytes(); p=os.path.join(CIK,ad+'.ogg'); subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','2','-i','-','-c:a','libopus','-b:a','72k','-vbr','on',p],input=raw,check=True); print(f"{ad}: {s.L/SR:.3f} sn, rms {20*np.log10(np.sqrt(np.mean(y**2))):.1f}, tepe {np.abs(y).max():.2f}, {os.path.getsize(p)//1024} KB",flush=True)
D3=146.83; A2=110.; C3=130.81; E3=164.81; G2=98.; F3=174.61; B2=123.47
def alan(ad,ton,mk,plan,akor,**o):
    """plan: [(ölçü, cümle, çalgı, oktav, düzey, pan)] ; akor: ölçü çiftleri için (dereceler)"""
    s=Parca(84,24,o.get('seed',3)); un=o.get('un','u')
    for i,a in enumerate(akor): t=s.olc(i*24/len(akor)); sr=24/len(akor)*4*s.v; s.koy(s.dem(hz(ton/2,mk,a[0]) if hz(ton/2,mk,a[0])>62 else hz(ton,mk,a[0]),sr+1.6),t,o.get('dem',.5),0,.35); [s.koy(s.koro(hz(ton,mk,d),sr+1.2,un,4),t+j*.05,o.get('koro',.42),(-.55,.55,0,.3)[j%4],.75) for j,d in enumerate(a[1:])]
    for ol,c,cl,ok,g,pan in plan: s.cal(c,s.olc(ol),ton,mk,ok,cl,g,pan,o.get('y',.5) if cl!='saz' else .33)
    f=o.get('ek'); f and f(s,ton,mk); s.bitir(ad,o.get('duzey',-21.5),o.get('oda',3.4),o.get('koyu',3600))
def arp(ol,n,dz,g=.4,ok=0,kal=.5,cl='saz',pan=-.3):
    def f(s,ton,mk):
        for m in range(n):
            q=dz[m%len(dz)]
            for i,d in enumerate(q):
                if d is None: continue
                F=hz(ton,mk,d+7*ok); x=s.tel(F,kal*2,s.R.uniform(.45,.7)) if cl=='saz' else s.kutu(F,s.R.uniform(.5,.8)); s.koy(x,s.olc(ol+m)+i*4*s.v/len(q)+s.R.uniform(0,.015),g,pan,.4)
    return f
def coklu(*F): return lambda s,t,m:[f(s,t,m) for f in F]
def kaseler(L): return lambda s,t,m:[s.koy(s.kase(hz(t,m,d),g),s.olc(o),1,p,.7) for o,d,g,p in L]
def vur(L): return lambda s,t,m:[s.koy(s.davul(g,50),s.olc(o),1,0,.5) for o,g in L]
def yel(g,c): return lambda s,t,m:[s.koy(s.ruzgar(g,c),0,1,p,.2) for p in(-.6,.6)]
def damla(n): return lambda s,t,m:[s.koy(s.kutu(s.R.uniform(900,2300),.25)[:int(.35*SR)]*np.linspace(1,0,int(.35*SR)),s.R.uniform(0,s.L/SR-1),1,s.R.uniform(-.9,.9),.9) for _ in range(n)]
A4=[(0,4,7),(-2,2,5),(0,4,7),(-3,4,6),(-1,3,6),(0,4,7)]
def p_koy(): alan('koy',D3,'saba',[(0,'a','ney',1,.9,.1),(4,'d','ney',1,.8,.1),(8,'b','saz',0,.8,-.2),(12,'f','saz',0,.75,-.2),(12,'h','yayli',0,.35,.3),(16,'e','ney',1,.75,.1),(20,'d','ney',1,.85,.1)],A4,seed=5,ek=coklu(arp(16,8,[[0,None,4,None,2,None,4,None],[0,None,3,None,1,None,3,None]],.32),yel(.03,380),vur([(0,.5),(8,.45),(16,.5)])))
def p_mahzen(): alan('mahzen',C3,'saba',[(2,'g','ses',0,.42,0),(8,'h','yayli',-1,.5,-.3),(12,'a','ses',1,.33,.3),(18,'d','yayli',0,.42,.2)],[(0,4),(-2,3),(-3,4),(0,3,4)],seed=8,un='o',koro=.5,dem=.75,oda=5,koyu=2400,ek=coklu(kaseler([(0,0,.9,-.4),(5,4,.5,.5),(11,-3,.8,.2),(17,1,.5,-.5),(21,0,.6,.3)]),damla(14),yel(.05,190)))
def p_orman(): alan('orman',A2,'hicaz',[(0,'g','yayli',0,.6,-.2),(4,'d','ney',1,.7,.2),(8,'c','saz',1,.72,-.1),(12,'a','saz',1,.7,-.1),(16,'e','yayli',0,.55,.2),(16,'e','ney',1,.5,-.2),(20,'d','saz',1,.75,0)],[(0,4,7),(1,3,5),(0,2,4),(-1,3,6),(1,3,5),(0,4,7)],seed=11,un='o',ek=coklu(arp(0,24,[[0,None,None,4,None,None,2,None],[0,None,None,5,None,None,3,None]],.24),yel(.045,520),vur([(3.5,.4),(7.5,.4),(11.5,.45),(15.5,.4),(19.5,.4),(23.5,.45)])))
def p_kovuk(): alan('kovuk',G2,'huzzam',[(1,'f','ses',1,.4,.2),(6,'g','yayli',0,.55,-.3),(12,'f','ney',1,.55,.2),(17,'h','ses',1,.4,-.2)],[(0,4),(1,3),(0,2,4),(-2,3)],seed=14,un='m',dem=.8,koro=.6,oda=4.6,koyu=2200,ek=coklu(damla(26),vur([(i*2+.0,.42) for i in range(12)]+[(i*2+.31,.26) for i in range(12)]),arp(8,8,[[0,None,None,None,1,None,None,None]],.3,0,1)))
def p_deniz(): alan('deniz',E3,'ussak',[(0,'e','ney',0,.85,.2),(4,'d','ney',0,.8,.2),(8,'c','yayli',0,.55,-.25),(12,'b','saz',0,.8,0),(16,'a','ney',1,.6,.25),(20,'f','yayli',0,.55,-.2)],[(0,4,7),(-1,3,6),(-3,4),(0,3,7),(-1,2,6),(0,4,7)],seed=17,un='a',koro=.34,oda=4.4,ek=coklu(yel(.09,300),yel(.04,900),arp(10,10,[[0,None,4,7,None,4,None,None],[-1,None,3,6,None,3,None,None]],.28)))
def p_batik(): alan('batik',B2,'kurdi',[(1,'h','yayli',-1,.7,-.2),(7,'a','ses',1,.36,.2),(12,'g','yayli',0,.5,.2),(18,'d','ses',1,.36,-.2)],[(0,4),(1,5),(0,3),(-2,2,5)],seed=20,un='o',dem=.9,oda=4.8,koyu=2100,ek=coklu(damla(20),kaseler([(0,-7,1,0),(6,-6,.8,.4),(12,-7,1,0),(18,-9,.8,-.4)]),yel(.07,170)))
def p_kar(): alan('kar',F3,'buselik',[(0,'n','kutu',1,.6,.3),(4,'h','yayli',0,.55,-.2),(8,'b','ses',0,.36,.1),(12,'n','kutu',1,.55,-.3),(12,'a','ney',0,.6,.1),(16,'c','yayli',0,.6,0),(20,'d','ses',0,.36,0)],[(0,4,7,9),(-2,3,5),(-4,2,5),(-3,4,6),(-2,3,7),(0,4,7)],seed=23,un='u',koro=.5,oda=5,koyu=5200,ek=coklu(yel(.07,700),kaseler([(0,7,.35,.5),(8,9,.3,-.5),(16,7,.35,.3)])))
def p_manastir(): alan('manastir',D3,'kurdi',[(0,'g','ses',0,.5,0),(4,'h','ses',0,.45,.2),(8,'b','ses',0,.5,-.1),(12,'g','yayli',0,.5,.3),(16,'e','ses',0,.42,0),(20,'d','ses',0,.5,0)],[(0,2,4,7),(1,3,5),(-2,2,5),(-1,3,6),(1,3,5),(0,2,4)],seed=26,un='u',koro=.7,oda=5.6,koyu=3000,ek=coklu(kaseler([(0,0,.8,-.3),(4,4,.5,.4),(8,0,.8,.2),(12,-1,.6,-.4),(16,1,.6,.3),(20,0,.8,0)]),yel(.04,260)))
def p_sehir(): alan('sehir',C3,'nikriz',[(0,'c','yayli',0,.6,-.2),(4,'b','yayli',0,.6,-.2),(8,'e','ney',1,.7,.2),(12,'a','saz',1,.75,0),(16,'c','ses',0,.4,0),(20,'b','yayli',0,.6,.1)],[(0,4,7),(-1,3,6),(1,3,5),(0,2,4),(-2,3,5),(0,4,7)],seed=29,un='a',ek=coklu(arp(0,24,[[0,4,None,4,0,None,4,None]],.22,-0),vur([(i,.42) for i in range(0,24,2)]+[(i+.625,.3) for i in range(0,24,2)]),yel(.03,340)))
def p_saray(): alan('saray',A2,'hicaz',[(0,'n','kutu',2,.6,.25),(4,'h','ses',1,.34,-.2),(8,'a','yayli',1,.5,0),(12,'n','kutu',2,.5,-.25),(12,'g','ses',0,.45,.1),(16,'e','yayli',1,.5,.1),(20,'d','kutu',2,.6,0)],[(0,4,7),(1,3,5),(0,4,9),(-1,3,6),(1,5,7),(0,4,7)],seed=32,un='o',koro=.6,dem=.7,oda=5,ek=coklu(kaseler([(0,0,.5,0),(12,1,.5,0)]),yel(.04,220)))
def p_kasaba(): alan('kasaba',D3,'ussak',[(0,'a','saz',0,.95,-.1),(4,'d','saz',0,.95,-.1),(8,'b','saz',0,.9,-.1),(8,'h','yayli',0,.4,.3),(12,'d','ney',1,.7,.2),(16,'e','ney',1,.65,.2),(20,'d','saz',0,.95,-.1)],[(0,4,7),(-1,3,6),(0,4,7),(-3,2,4),(-1,3,6),(0,4,7)],seed=35,un='u',koro=.3,duzey=-22,ek=coklu(arp(0,24,[[0,None,4,None,2,None,4,2],[0,None,4,None,3,None,1,None]],.3,0,.6,'saz',.35)))
def p_baslik(): alan('baslik',D3,'hicaz',[(0,'n','kutu',2,.5,.2),(4,'a','ses',1,.5,0),(8,'b','ses',1,.5,0),(8,'h','yayli',0,.4,.3),(12,'e','yayli',1,.45,-.2),(12,'e','ney',1,.55,.2),(16,'a','saz',0,.8,0),(20,'d','ses',1,.5,0),(20,'n','kutu',2,.3,.2)],[(0,4,7),(1,3,5),(0,4,7),(-1,3,6),(1,3,5),(0,4,7)],seed=41,un='u',koro=.5,oda=4.6,ek=coklu(vur([(8,.6),(16,.6)]),yel(.03,400)))
def p_hikaye(): alan('hikaye',B2,'hicaz',[(1,'g','yayli',0,.6,0),(6,'a','ney',1,.55,.2),(12,'h','yayli',0,.6,-.2),(17,'d','ney',1,.55,.2)],[(0,4,7),(1,5),(0,4),(-1,3,6)],seed=44,un='u',koro=.45,duzey=-24,oda=5)
def p_son(): alan('son',D3,'hicaz',[(0,'a','ses',1,.6,0),(4,'b','ses',1,.6,0),(4,'h','yayli',0,.45,.3),(8,'c','yayli',1,.6,-.2),(8,'c','saz',1,.6,.1),(12,'b','ney',1,.7,.2),(12,'h','yayli',0,.5,-.2),(16,'e','ses',1,.6,0),(16,'e','yayli',1,.5,.2),(20,'d','ses',1,.6,0),(20,'n','kutu',2,.4,.2)],[(0,4,7),(-1,3,6),(1,3,5),(0,4,7),(1,3,5),(0,2,4)],seed=47,un='a',koro=.6,duzey=-20,oda=4.8,ek=coklu(arp(4,16,[[0,None,4,None,2,None,4,2]],.3),vur([(8,.7),(10,.5),(12,.7),(14,.5),(16,.8),(20,.6)])))
def p_gerilim(): alan('gerilim',C3,'hicaz',[(4,'g','ses',0,.4,0),(12,'h','ses',1,.32,.2),(18,'g','yayli',0,.5,-.2)],[(0,1),(0,4),(-1,1),(0,1,4)],seed=50,un='o',koro=.5,dem=1,duzey=-22,oda=4.4,koyu=2600,ek=coklu(vur([(i+q,g) for i in range(24) for q,g in((0,.5),(.09,.28))]),yel(.06,210)))
def ritim(s,desen,o0,o1,g=1):
    for o in range(o0,o1):
        for i,c in enumerate(desen[o%len(desen)]):
            t=s.olc(o)+i*4*s.v/16+s.R.normal(0,.0025)
            if t<0: t=0
            if c=='D': s.koy(s.davul(1),t,g,0,.16)
            elif c=='d': s.koy(s.davul(.6,62,.35),t,g,.05,.16)
            elif c=='k': s.koy(s.cubuk(.8),t,g,.3,.2)
            elif c=='K': s.koy(s.cubuk(1.25),t,g,-.25,.25)
            elif c=='t': s.koy(s.tef(1),t,g,.45,.2)
def p_sav(): # savaş katmanı: alan parçalarının üstüne biner (84 vuruş, 8 ölçü)
    s=Parca(84,8,60); ritim(s,['D..kd.k.D.d.k.kk','D..kd.k.DkD.K.k.','D..kd.k.D.d.k.kk','DkDkd.K.D.d.KkKk'],0,8)
    for o in range(8):
        for i in range(16):
            if i%2==0: s.koy(s.tef(.5+.4*(i%4==0)),s.olc(o)+i*s.v/4,.7,.5,.2)
    s.bitir('sav',-19,1.3,4200)
def patron(ad,ton,mk,seed,leit):
    s=Parca(126,32,seed); R=s.R; ritim(s,['D.d.D.dkD.dkD.Kk','D.d.D.dkDkd.KkKk'],0,32,.9); os=[[0,0,7,0,1,0,0,4],[0,0,7,0,3,1,0,1]]
    for o in range(32):
        kk=(0,0,1,1,0,0,-2,-1)[o//4 % 8]
        for i,d in enumerate(os[o%2]): x=s.yayli([(hz(ton/2 if ton>120 else ton,mk,d+kk),s.v*.42)],1.5); s.koy(x,s.olc(o)+i*s.v*.5,.75 if i%4 else .95,-.3 if i%2 else .3,.18)
        if o%4==0: 
            for j,d in enumerate((0,4,7)): s.koy(s.koro(hz(ton,mk,d+kk),4*4*s.v,'o' if o<16 else 'a',4),s.olc(o),.5,(-.5,.5,0)[j],.6)
        if o%8==0: s.koy(s.davul(1.3,42,.9),s.olc(o),1,0,.6)
    for ol,c,cl,ok,g in leit: s.cal(c,s.olc(ol),ton,mk,ok,cl,g,0,.42,2 if cl!='saz' else 1)
    s.bitir(ad,-16.5,2.4,4200)
def p_patron(): patron('patron',A2,'hicaz',71,[(8,'a','yayli',1,.7),(8,'a','zurna',1,.55),(16,'b','zurna',1,.6),(16,'b','ses',1,.5),(24,'e','yayli',1,.7),(24,'e','ses',1,.5)])
def p_patron2(): patron('patron2',C3,'nikriz',74,[(0,'g','ses',0,.6),(8,'c','yayli',1,.7),(8,'c','ses',0,.5),(16,'e','zurna',0,.6),(16,'e','yayli',1,.6),(24,'b','ses',1,.6),(24,'b','yayli',1,.6)])
if __name__=='__main__':
    os.makedirs(CIK,exist_ok=True); H={k[2:]:v for k,v in globals().items() if k.startswith('p_')}; L=sys.argv[1:] or list(H)
    with Pool(4) as p: [r.get() for r in [p.apply_async(H[k]) for k in L]]
