#!/usr/bin/env python3
"""Son Ağıt vuruş/efekt sesleri: Cihangir'in gerçek kayıt şeridinden dilimler + sentez katmanları → tek şerit (public/s/sfx.ogg + sfx.json)"""
import os, json, subprocess, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve, resample
SR=44100; B=os.path.dirname(os.path.abspath(__file__)); K=os.path.join(B,'..','..'); C=os.path.join(K,'..','cihangir','snd'); CIK=os.path.join(K,'public','s')
def oku(p): r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout; return np.frombuffer(r,np.float32).copy()
S=oku(os.path.join(C,'sfx.ogg')); J=json.load(open(os.path.join(C,'sfx.json')))['s']; R=np.random.default_rng(7)
def flt(x,lo=None,hi=None,o=2):
    if lo: x=sosfilt(butter(o,lo/(SR/2),'high',output='sos'),x)
    if hi: x=sosfilt(butter(o,min(.98,hi/(SR/2)),'low',output='sos'),x)
    return x
def d(ad,i=0,h=1,g=1,lo=None,hi=None,kes=None,sol=.03):
    L=J[ad]; a,u=L[i%len(L)][:2]; x=S[int(a*SR):int((a+u)*SR)].astype(np.float64); x=x/(np.abs(x).max()+1e-9)
    if h!=1: x=resample(x,int(len(x)/h))
    if kes: x=x[:int(kes*SR)]
    k=min(len(x),int(sol*SR)); x=x.copy(); x[-k:]*=np.linspace(1,0,k); return flt(x,lo,hi)*g
T=lambda n:np.arange(int(n*SR))/SR; ns=lambda n:R.normal(0,1,int(n*SR))
def vin(sure=.28,f0=500,f1=1800,g=1,tep=.45,q=.5): # savuruş rüzgârı
    t=T(sure); u=t/sure; e=np.exp(-((u-tep)/.2)**2); n=ns(sure); fc=f0+(f1-f0)*np.exp(-((u-tep)/.28)**2); y=np.zeros(len(t)); a=b=0.
    for i in range(len(t)): w=2*np.sin(np.pi*min(.24,fc[i]/SR)); a+=w*b; h=n[i]-a-q*b; b+=w*h; y[i]=b
    y*=e; return y/(np.abs(y).max()+1e-9)*g
def dip(f0=120,f1=38,sure=.5,g=1,s=9): t=T(sure); ph=np.cumsum(f1+(f0-f1)*np.exp(-t*22))/SR; return np.tanh(np.sin(2*np.pi*ph)*np.exp(-t*s)*1.6)*g
def cin(fs,sure=1.2,g=1,s=4): t=T(sure); x=sum(np.sin(2*np.pi*f*t+i)*np.exp(-t*(s+i*1.3))/(1+i*.35) for i,f in enumerate(fs)); return x*np.minimum(1,t/.003)/len(fs)**.5*g
def parla(n=14,sure=1,f0=1800,f1=6500,g=1): # ışıltı taneleri
    y=np.zeros(int((sure+.5)*SR))
    for _ in range(n): a=int(R.uniform(0,sure)**1.2*SR); x=cin([R.uniform(f0,f1)],.45,R.uniform(.3,1),11); m=min(len(x),len(y)-a); y[a:a+m]+=x[:m]
    return y/(np.abs(y).max()+1e-9)*g
def cat(n=26,sure=.5,g=1,lo=1800,s=3): # çatırtı
    y=np.zeros(int(sure*SR))
    for _ in range(n): a=int(R.uniform(0,1)**1.7*sure*SR*.95); k=int(R.uniform(.001,.006)*SR); m=min(k,len(y)-a); y[a:a+m]+=R.normal(0,1,m)*np.linspace(1,0,m)*R.uniform(.2,1)
    y=flt(y,lo)*np.exp(-T(sure)[:len(y)]*s); return y/(np.abs(y).max()+1e-9)*g
def ugul(sure=1,f=90,g=1,ters=False,hi=900): t=T(sure); x=flt(ns(sure),f,hi)+.8*np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*3*t)); e=np.sin(np.pi*(t/sure))**1.5; e=e*(t/sure)**1.5 if ters else e; x=x*e; return x/(np.abs(x).max()+1e-9)*g
def alv(sure=.6,g=1): return ugul(sure,110,g,hi=2600)+cat(40,sure,g*.35,1200,1)[:int(sure*SR)]
def hay(sure=1,f=220,g=1,kay=-.35): # hayalet iniltisi
    t=T(sure); ph=np.cumsum(f*(1+kay*(t/sure))*(1+.02*np.sin(2*np.pi*5.5*t)))/SR; x=sum(np.sin(2*np.pi*k*ph)*np.exp(-((k*f-700)/420)**2+(-.2*k)) for k in range(1,14))+flt(ns(sure),500,1600)*.25; x*=np.sin(np.pi*t/sure)**.8; return x/(np.abs(x).max()+1e-9)*g
def kr(*P): # katmanları (x, gecikme) birleştir
    P=[p if isinstance(p,tuple) else (p,0) for p in P]; n=max(len(x)+int(a*SR) for x,a in P); y=np.zeros(n)
    for x,a in P: i=int(a*SR); y[i:i+len(x)]+=x
    return y
def oda(x,sure=.9,g=.3,hi=3200): t=T(sure); ir=flt(ns(sure),180,hi)*np.exp(-t*6.5/sure); ir/=np.sqrt((ir**2).sum()); y=np.concatenate([x,np.zeros(len(t)-1)]); return y+fftconvolve(x,ir)*g
def ters(x): return x[::-1].copy()
A={}
def ek(ad,g,*V): A[ad]=(g,[np.asarray(v,float) for v in V])
# adımlar
ek('adim',.5,*[kr(d('fall',i,1.7,.5,120,1500,.13),cat(8,.1,.28,900)) for i in range(3)]); ek('adimtas',.5,*[kr(d('ahit',i,.8,.55,200,2600,.1),d('fall',i,2,.4,150,1200,.1)) for i in range(3)]); ek('adimkar',.5,*[kr(cat(46,.17,.6,1500,4),d('fall',i,1.6,.35,100,900,.12)) for i in range(3)])
# savuruşlar
ek('savur',.75,*[kr(vin(.34+.03*i,260,1150+120*i,1),(d('swing',i,.75,.5),.03)) for i in range(4)]); ek('kes',.62,*[kr(vin(.17+.01*i,900,3300+300*i,.8),(d('swing',i+2,1.35,.45,500),.01)) for i in range(4)]); ek('savurd',.5,*[vin(.3,300,1300+200*i,.8) for i in range(3)]); ek('kac',.55,*[kr(vin(.32,250,1000,.9),d('gather',i,1,.35,300)) for i in range(2)])
# vuruşlar: et + kemik + alçak darbe + maden
ek('vur',.9,*[kr(d('flesh',i,.95+.04*(i%3),.85),dip(150,48,.22,.7,16),d('ahit',i,1.1,.35),(cat(10,.12,.18),.01)) for i in range(6)]); ek('agir',1,*[kr(d('flesh',i+3,.72,.9),dip(125,34,.5,1,8),d('rock',i,1.3,.35,None,2600,.4),d('shield',i,.8,.3,None,2200),(cat(20,.3,.25,900),.02)) for i in range(4)]); ek('krit',.85,*[kr(d('clash',i*3,1.25,.5,900),cin([2350+140*i,3710,5480],.5,.45,12),dip(190,52,.25,.6,14)) for i in range(4)]); ek('blok',.8,*[kr(d('shield',i,1,.85),d('clash',i+4,.9,.4)) for i in range(4)]); ek('kalkan',.75,*[kr(d('plate',i,1.1,.5),cin([880,1330,2210],.5,.5,9)) for i in range(2)])
ek('ez',1,*[oda(kr(d('rock',i,.82,.75,None,None,.9),dip(110,30,.7,1,6),d('flesh',i,.6,.4),(cat(30,.5,.3,500),.03)),.6,.35) for i in range(3)]); ek('patla',1,*[oda(kr(d('boom',i,1.15,.8,None,None,1.1),dip(100,28,.8,.9,5),alv(.7,.35)),.7,.3) for i in range(3)]); ek('gok',1,*[kr(d('thunder',i,1.15,.85,None,None,1.9,.4),dip(95,26,1,1,4),(d('boom',i,.8,.4,None,1500,.9),.02)) for i in range(2)])
# ögeler
ek('buz',.8,*[kr(cat(34,.4,.6,3000,5),cin([2900,4150,5900,7300],.7,.55,8),dip(170,60,.2,.4,16)) for i in range(3)]); ek('dondur',.7,*[kr(ters(cat(40,.3,.4,3500,5)),(cin([3300,4700,6100],.9,.6,6),.22)) for i in range(2)]); ek('ayaz',.8,oda(kr(ugul(.9,500,.4,True,5000),(cat(50,.6,.6,2500,4),.5),(cin([2100,3150,4720],1.1,.5,4),.55)),.8,.3)); ek('alev',.85,*[kr(d('flame',i,1.1,.8,None,None,1.1,.3),alv(.7,.5)) for i in range(2)]); ek('yak',.8,kr(alv(.6,.7),(cin([660,990,1320],1.4,.4,3),.12),(parla(10,.8,1500,4000,.25),.2)))
ek('isik',.75,*[oda(kr(cin([1046,1568,2093,3136],1,.55,4.5),parla(9,.4,2500,7000,.35),ugul(.35,300,.3,False,3000)),.8,.3) for i in range(3)]); ek('golge',.8,*[oda(kr(ugul(.6,70,.7),hay(.55,170+30*i,.4,-.5),dip(90,36,.4,.5,9)),.7,.35,2000) for i in range(3)]); ek('buyu',.6,*[kr(vin(.26,500,2100+300*i,.6),cin([780+90*i,1170,1930],.35,.35,10)) for i in range(3)]); ek('duman',.75,kr(ugul(.7,120,.8,False,1500),vin(.4,200,700,.5)))
ek('zincir',.75,*[kr(d('plate',i,1.35,.5,600),d('selmil',i,1.2,.5,400),(d('clash',i+8,1.5,.3,900),.08)) for i in range(3)]); ek('firlat',.65,*[kr(d('throw',i,.9,.7),vin(.3,400,1500,.5)) for i in range(3)]); ek('sapla',.95,kr(d('clash',2,.7,.6),d('spear',1,.8,.7),dip(120,34,.6,.9,7),(d('rock',1,1,.4,None,None,.6),.02))); ek('yay',.6,*[d('bow',i,1,.8) for i in range(3)]); ek('carp',.7,*[kr(d('ahit',i,1,.6),cat(12,.15,.4,1200)) for i in range(3)])
# kalkan / durum
ek('kalkanac',.7,oda(kr(ugul(.5,220,.35,True,2400),(cin([523,784,1046,1568],1.2,.6,3.4),.3)),.7,.3)); ek('kalkankir',.9,kr(d('shield',1,.8,.8),cat(44,.5,.7,2200,5),cin([1900,2710,4300],.6,.4,8),dip(140,40,.4,.6,9))); ek('sersem',.8,kr(d('shield',3,.6,.6),cin([410,617,1230],1.4,.7,3),dip(100,40,.5,.7,7))); ek('patronhazir',.7,kr(ugul(.8,65,.8,True,700),(d('clash',5,.6,.35,None,3000),.55)))
# yaratık sesleri: insan/hayvan kayıtları kalınlaştırılıp katmanlandı
ek('ol',.72,*[kr(d('die',i,.78,.7,None,3400,.9,.3),hay(.8,190+20*i,.3,-.55)) for i in range(5)]); ek('elitol',.85,*[oda(kr(d('die',i+5,.6,.8,None,3000,1.4,.4),hay(1.1,150,.4,-.6),dip(90,30,.6,.6,6)),.9,.35) for i in range(2)]); ek('patronol',1,oda(kr(d('die',3,.45,.8,None,2600,2.4,.8),d('elephant',0,.5,.6,None,1800,2.6,.8),(dip(80,24,1.4,1,3),.1),(d('rock',2,.6,.5,None,2500,1.8),.3)),1.6,.5)); ek('uyan',.6,*[kr(d('grunt',i*2,.68,.7,None,2800),ugul(.4,110,.25)) for i in range(5)]); ek('kukre',.95,*[oda(kr(d('shout',i,.55,.8,None,2600,1.7,.5),d('wolf',0,.5+.06*i,.35,None,1500,1.8,.5),d('elephant',i,.6,.45,None,1700,1.6,.5)),1.1,.4) for i in range(3)]); ek('kukre2',.95,oda(kr(d('shout',4,.5,.8,None,2400,1.8,.5),hay(1.6,130,.5,.5),d('elephant',1,.45,.5,None,1500,2,.5)),1.4,.5)); ek('feryat',.85,oda(kr(d('screamf',1,.8,.6,None,3600,1.4,.4),d('screamf',3,.62,.45,None,2600,1.6,.5),hay(1.5,330,.4,.3)),1.5,.6)); ek('karga',.7,d('crow',0,.95,.8,None,None,1.2,.3),d('crow',0,.72,.8,None,3500,1.5,.4))
ek('aci',.62,*[d('pain',i*2,.92,.8,None,4800,.6,.15) for i in range(5)]); ek('yara',.55,*[d('flesh',i+5,.85,.8,None,3000) for i in range(3)]); ek('haykir',.6,*[d('grunt',i*2+1,.95,.8,None,5000,.45,.1) for i in range(5)]); ek('oyuncuol',.9,oda(kr(d('die',7,.85,.7,None,3600,1.4,.4),(d('fall',1,.8,.6),.5),(hay(1.6,196,.5,-.45),.2),dip(80,28,1,.6,4)),1.6,.5)); ek('canin',.6,kr(dip(62,40,.22,.9,16),(dip(56,38,.25,.7,15),.24)))
# ödül ve hikâye: kısa ezgiler (re hicaz)
D=[293.66,311.13,369.99,392.,440.,466.16,523.25,587.33]
def saz(L,g=1,hz2=2,s=3.2): return oda(kr(*[(cin([D[i%7]*2**(i//7)*hz2,D[i%7]*2**(i//7)*hz2*2.01,D[i%7]*2**(i//7)*hz2*3.02],1.4,v,s),a) for i,a,v in L]),1.4,.45)*g
ek('seviye',.95,kr(saz([(0,0,.6),(2,.1,.6),(4,.2,.7),(7,.32,1),(9,.32,.5)],1,1,2.2),(parla(20,1.2,1800,6000,.3),.3),(dip(110,36,.9,.8,4),.3),ugul(.5,200,.25,True,3000))); ek('hedef',.8,saz([(4,0,.7),(7,.16,.9),(11,.16,.4)],1,1,2.6)); ek('kurtul',.8,saz([(2,0,.6),(4,.14,.7),(7,.28,.9)],1,1.5,3)); ek('efsane',1,oda(kr(ugul(.45,160,.4,True,4000),(cin([D[0]*2,D[4]*2,D[7]*2,D[2]*4],2.2,.9,1.9),.35),(dip(90,30,1.1,.8,3.4),.35),(parla(26,1.5,2000,8000,.4),.4)),1.8,.5)); ek('nadir',.75,saz([(4,0,.7),(9,.09,.8)],1,1.5,4)); ek('patronson',1,oda(kr((d('horn',0,.7,.5,None,2200,3.2,1),.0),(cin([D[0],D[4],D[7],D[2]*2,D[4]*2],3.4,.9,1),.15),(dip(76,26,1.8,1,2.4),0),(parla(30,2.4,1500,6000,.3),.5)),2.4,.6)); ek('isim',.85,oda(kr(cin([D[0],D[4],D[7],D[4]*2],3,.8,1.3),(hay(1.8,D[4],.25,-.12),.2)),2.2,.6)); ek('gom',.85,oda(kr(d('gather',0,.8,.5),(d('gather',1,.7,.5),.35),(cin([D[0],D[4],D[7]],3,.8,1.2),.8),(hay(2,D[4]*1.5,.22,-.2),1)),2,.55)); ek('uyanma',.8,ugul(1,100,.5))
# eşya ve menü
ek('dus',.55,d('clash',9,1.3,.4,600,None,.3),d('ahit',1,1.2,.6),d('selmil',1,1.3,.5)); ek('al',.6,kr(d('selmil',0,1.15,.6),cin([1320,1980],.25,.25,14)),kr(d('gather',1,1.3,.6),cin([1480,2220],.25,.25,14))); ek('para',.6,d('coin',0,1,.8),d('coin',0,1.12,.8)); ek('parad',.45,d('coin',0,1.3,.7,800,None,.25)); ek('tasal',.65,*[cin([D[4]*4*h,D[7]*4*h,D[2]*8*h],.8,.7,6) for h in(1,1.12)]); ek('can',.65,kr(cin([D[4]*1.5,D[7]*1.5],.7,.6,5),ugul(.3,250,.25,False,2500))); ek('iksir',.75,kr(cat(12,.3,.2,700),*[(cin([360+R.uniform(0,500)],.12,.4,26),.05+i*.045) for i in range(7)],(cin([D[7],D[4]*2,D[7]*2],1.1,.5,3.6),.3))); ek('sandik',.8,kr(d('creak',0,1.1,.7,None,None,1),(d('awood',1,.8,.6),.25),(parla(12,.7,2000,6000,.3),.45))); ek('kup',.75,*[kr(d('awood',i,1.35,.5),cat(30,.35,.7,1400,5)) for i in range(3)]); ek('tas',.8,oda(kr(d('rock',0,.9,.5,None,None,.8),(cin([D[0],D[4],D[0]*4],1.8,.7,2),.15)),1.3,.4)); ek('kagit',.7,d('page',0,.9,.8),d('page',0,1.1,.8)); ek('olmaz',.55,kr(dip(170,110,.12,.6,18),(dip(140,90,.16,.6,16),.11)))
ek('tik',.42,kr(d('awood',2,2.1,.4,300,None,.08),cin([1100],.05,.2,60))); ek('panel',.5,kr(d('page',0,.75,.6),d('gather',2,1,.25))); ek('kusan',.7,kr(d('selmil',2,1,.6),d('draw',1,1.2,.35,None,None,.5)),kr(d('plate',1,1.1,.5),d('gather',0,1.1,.4))); ek('sok',.75,kr(d('anvil',1,1.4,.35),cat(24,.3,.5,1500,6),(cin([1760,2640],.4,.25,9),.08))); ek('dov',.95,*[oda(kr(d('anvil',i,1,.85),cin([1210+90*i,2030,3370],.9,.3,6),dip(150,50,.2,.5,16)),.8,.3) for i in range(3)]); ek('dovbuyuk',1,oda(kr(d('anvil',0,.8,.9),(d('anvil',1,.9,.8),.0),dip(90,28,1,1,4),(cin([D[0]*2,D[4]*2,D[7]*2,D[2]*4],2,.7,2),.1),(parla(24,1.4,1800,7000,.4),.12)),1.5,.45)); ek('ogren',.75,saz([(0,0,.5),(4,.07,.7),(7,.14,.8)],1,2,4)); ek('nakis',.75,kr(*[(cin([D[(i*2)%7]*4],.3,.35,12),i*.06) for i in range(6)],d('gather',2,1.4,.3))); ek('insa',.95,oda(kr(d('build',0,.9,.7),(d('build',2,.85,.7),.22),(d('built',0,1,.5),.4),(cin([D[0],D[4],D[7]],1.8,.6,2.2),.5)),1.1,.35)); ek('soz',.4,kr(d('page',0,1.4,.3,None,3500),cin([D[0]*2],.5,.25,7)))
bos=int(.05*SR); par=[np.zeros(bos)]; J2={}; p=bos
for ad,(g,V) in A.items():
    J2[ad]=[]
    for x in V:
        x=flt(x,30); m=np.abs(x).max(); x=x/(m+1e-9)*.92*g; e=np.abs(x)>.004; son=len(x)-np.argmax(e[::-1]) if e.any() else len(x); x=x[:son]; k=min(len(x)//4,int(.02*SR)); x[-k:]*=np.linspace(1,0,k); J2[ad].append([round(p/SR,4),round(len(x)/SR,4)]); par+=[x,np.zeros(bos)]; p+=len(x)+bos
Y=np.concatenate(par); subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libopus','-b:a','64k',os.path.join(CIK,'sfx.ogg')],input=(np.clip(Y,-1,1)*32767).astype('<i2').tobytes(),check=True); json.dump(J2,open(os.path.join(CIK,'sfx.json'),'w'),separators=(',',':')); print(len(J2),'ses',sum(map(len,J2.values())),'çeşit',round(p/SR,1),'sn',os.path.getsize(os.path.join(CIK,'sfx.ogg'))//1024,'KB')
# ortam yatakları (Cihangir'in yatak.ogg kayıtlarından + sentez)
Q=oku(os.path.join(C,'yatak.ogg')); Yt=json.load(open(os.path.join(C,'sfx.json')))['y']
def yat(ad): a,u=Yt[ad][:2]; return Q[int(a*SR):int((a+u)*SR)].astype(float)
def ruz(sure,c,g): n=int(sure*SR); f=np.fft.rfft(R.normal(0,1,n)); w=np.fft.rfftfreq(n,1/SR); f*=np.exp(-(np.log((w+1)/c)/.55)**2); x=np.fft.irfft(f,n); t=np.arange(n)/n*2*np.pi; m=(.55+.25*np.sin(t*2+1)+.2*np.sin(t*5)); x*=m; return x/np.sqrt(np.mean(x**2))*g
def dongu(x,sn,ek=1.0): n=int(sn*SR); k=int(ek*SR); x=x[:n+k] if len(x)>=n+k else np.pad(x,(0,n+k-len(x)),'wrap'); y=x[:n].copy(); u=np.linspace(0,1,k); y[:k]=y[:k]*np.sqrt(u)+x[n:n+k]*np.sqrt(1-u); return y
def nr(x,g): return x/np.sqrt(np.mean(x**2))*g
def sak(n,L,g=.5): # ara sıra sesler
    y=np.zeros(n)
    for f,t,v in L: x=f(); a=int(t*SR); m=min(len(x),n-a); y[a:a+m]+=x[:m]*v*g
    return y
N=15; n=N*SR; Z=dict(koy=nr(dongu(yat('night'),N),.05)+ruz(N,420,.03),mezarlik=nr(dongu(yat('night'),N),.045)+ruz(N,300,.04)+sak(n,[(lambda:d('crow',0,.8,.5,None,3000),4,.18),(lambda:d('wolf',0,.7,.5,None,1600),9.5,.14)]),mahzen=ruz(N,140,.05)+sak(n,[(lambda:oda(cin([900+i*170],.2,.5,20),1.2,.9),1.3+i*2.1,.3) for i in range(6)]),orman=nr(dongu(yat('ates'),9),.03).repeat(1)[:0] if False else ruz(N,380,.04)+nr(np.pad(dongu(yat('ates'),9),(0,n-9*SR),'wrap'),.028)+sak(n,[(lambda:d('creak',0,.6,.5,None,1800),6,.2)]),kovuk=ruz(N,110,.055)+sak(n,[(lambda:oda(cin([600+i*120],.25,.5,16),1.2,.9),.8+i*1.7,.25) for i in range(8)]+[(lambda:d('creak',0,.45,.5,None,1100),8,.25)]),tuzla=ruz(N,520,.07)+ruz(N,190,.05),batik=ruz(N,120,.05)+sak(n,[(lambda:d('creak',0,.5,.5,None,1500),2,.45),(lambda:d('creak',0,.38,.5,None,1100),8.5,.45)]),kar=nr(dongu(yat('cold'),N),.05)+ruz(N,700,.04),manastir=ruz(N,230,.045)+ruz(N,900,.012),sehir=nr(np.pad(dongu(yat('rain'),10),(0,n-10*SR),'wrap'),.045)+ruz(N,260,.03),saray=ruz(N,170,.04)+sak(n,[(lambda:hay(2.4,196,.4,-.1),3,.1),(lambda:hay(2.8,233,.4,-.15),10,.09)]))
for ad,x in Z.items(): x=np.concatenate([x,x[:int(.3*SR)]]); subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libopus','-b:a','40k',os.path.join(CIK,'o_'+ad+'.ogg')],input=(np.clip(x*2.2,-1,1)*32767).astype('<i2').tobytes(),check=True)
print('ortam',len(Z))
