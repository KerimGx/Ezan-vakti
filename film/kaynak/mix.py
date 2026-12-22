import json,numpy as np,soundfile as sf,subprocess
from scipy.signal import butter,sosfilt,fftconvolve,sosfiltfilt
SR=48000; T=json.load(open('timeline.json')); m,_=sf.read('audio/music.wav',dtype='float32'); N=len(m); v=np.zeros(N,np.float32); rng=np.random.default_rng(3)
f=lambda x,k,c: sosfilt(butter(2,c,k,fs=SR,output='sos'),x)
for q in T['voice']:
    x,_=sf.read(q['f'],dtype='float32'); x=x/np.sqrt((x[np.abs(x)>.02]**2).mean())*.12
    k=int(.012*SR); x[:k]*=np.linspace(0,1,k); x[-k*4:]*=np.linspace(1,0,k*4); i=int(q['t']*SR); v[i:i+len(x)]+=x
v=f(v,'high',75); v=v+.32*f(v,'low',210)-.18*(f(f(v,'high',300),'low',600))+.22*f(v,'high',3200)*1.0
# yumuşak sıkıştırma
e=np.sqrt(sosfilt(butter(1,18,'low',fs=SR,output='sos'),v**2).clip(1e-9)); th=.11; g=np.where(e>th,(e/th)**(-.45),1); v=v*g
n=int(1.5*SR); u=np.arange(n)/SR; W=[]
for ch in (0,1):
    ir=rng.normal(size=n)*np.exp(-u*5.2)*np.clip((u-.018)/.01,0,1); ir=f(ir,'low',3600); ir/=np.sqrt((ir**2).sum()); W.append(fftconvolve(v,ir)[:N]*.16)
vo=np.stack([v+W[0],v+W[1]],1)
a=(np.abs(v)>.01).astype(np.float32); w=int(.35*SR); k=np.ones(w)/w; d=np.clip(fftconvolve(a,k,'same')*3,0,1); d=sosfiltfilt(butter(1,1.4,'low',fs=SR,output='sos'),d).clip(0,1)
mus=m*.86*(1-.67*d)[:,None]; out=vo*1.35+mus; print('ses rms',np.sqrt((vo[a>0]**2).mean()),'altında müzik rms',np.sqrt((mus[a>0]**2).mean()),'boşlukta müzik',np.sqrt((mus[d<.05]**2).mean()),'tepe',np.abs(out).max())
sf.write('audio/mix.wav',(out/max(1,np.abs(out).max()/.98)).astype(np.float32),SR,subtype='FLOAT')
r=subprocess.run(['ffmpeg','-hide_banner','-i','audio/mix.wav','-af','loudnorm=I=-16:TP=-1.5:LRA=14:print_format=json','-f','null','-'],capture_output=True,text=True).stderr; j=json.loads(r[r.rindex('{'):r.rindex('}')+1])
subprocess.run(['ffmpeg','-y','-loglevel','error','-i','audio/mix.wav','-af',f"loudnorm=I=-16:TP=-1.5:LRA=14:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true,aresample=48000",'-c:a','aac','-b:a','224k','audio/final.m4a'],check=True); print(j['input_i'],j['input_tp'],j['input_lra'])
