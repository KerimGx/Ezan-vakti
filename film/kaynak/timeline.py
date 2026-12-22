import json,soundfile as sf
from script import SCENES
D=dict(SCENES); L=lambda s,i: sf.info(f'audio/{s}_{i}.wav').duration
# (çekim, görüntü, [(sahne, cümle)], ön boşluk, son boşluk, en az süre)
PLAN=[('besmele',None,[],0,0,7.0),('karanlik','karanlik',[('karanlik',0),('karanlik',1)],2.0,1.6,0),('baslik','karanlik',[],0,0,9.5),
('dogum','dogum',[('dogum',i) for i in range(3)],2.4,2.0,0),('yetim','yetim',[('yetim',i) for i in range(3)],1.9,1.8,0),('emin','emin',[('emin',i) for i in range(3)],2.4,2.0,0),
('hira','hira',[('hira',0),('hira',1)],2.4,1.8,0),('oku','oku',[('oku',0)],3.6,6.2,13),('davet','davet',[('davet',i) for i in range(3)],2.0,1.9,0),('mirac','mirac',[('mirac',i) for i in range(3)],2.0,2.8,0),
('yol','yol',[('hicret',0)],2.6,1.6,0),('sevr','sevr',[('hicret',1),('hicret',2)],1.6,2.8,0),('medine','medine',[('medine',i) for i in range(3)],2.2,3.4,0),('ates','ates',[('fetih',0),('fetih',1)],1.8,1.8,0),
('fetih','fetih',[('fetih',2),('fetih',3)],1.8,2.8,0),('veda','veda',[('veda',i) for i in range(3)],2.2,2.6,0),('vefat','vefat',[('vefat',0),('vefat',1)],2.8,3.2,0),('ravza','ravza',[('ravza',0)],2.4,3.0,0),('alem','alem',[('alem',0)],5.2,20.5,0)]
t=0; shots=[]; voice=[]; subs=[]
for sid,img,ls,pre,post,mn in PLAN:
    t0=t; u=t+pre
    for sc,i in ls:
        say,sub,gap=D[sc][i]; d=L(sc,i); voice.append({'f':f'audio/{sc}_{i}.wav','t':u,'d':d})
        s=say if sub is None else sub
        if s:
            s=[s] if isinstance(s,str) else s; n=sum(len(x) for x in s); w=u
            for k,x in enumerate(s): e=w+d*len(x)/n; subs.append({'t0':round(w-.1,3),'t1':round(e+(.35 if k==len(s)-1 else -.02),3),'s':x}); w=e
        u+=d+gap
    t=max(u-(ls and gap or 0)+post,t0+mn); shots.append({'id':sid,'img':img,'t0':round(t0,3),'t1':round(t,3),'voice0':round(t0+pre,3)})
json.dump({'total':round(t,3),'shots':shots,'voice':voice,'subs':subs},open('timeline.json','w'),ensure_ascii=False,indent=1)
for s in shots: print(s['id'],s['t0'],s['t1'],round(s['t1']-s['t0'],1))
