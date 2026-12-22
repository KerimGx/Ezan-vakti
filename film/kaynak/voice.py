import sys,json,glob,warnings; warnings.filterwarnings('ignore')
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
from piper import PiperVoice, SynthesisConfig
sys.path.insert(0,'.'); from script import SCENES
import os; S=os.environ.get('FILM_HOME', '..')
want=sys.argv[1].split(',') if len(sys.argv)>1 else [s for s,_ in SCENES]
v=PiperVoice.load(glob.glob(f'{S}/voices/x_fahrettin/*/*.onnx')[0])
import sherpa_onnx
W=S+'/asr/sherpa-onnx-whisper-small/small-'
rec=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=W+'encoder.int8.onnx',decoder=W+'decoder.int8.onnx',tokens=W+'tokens.txt',language='tr',task='transcribe',num_threads=2)
def trim(x,sr,th=.006):
    e=np.where(np.abs(x)>th)[0]; 
    return x[max(0,e[0]-int(.08*sr)):e[-1]+int(.12*sr)]
for name,lines in SCENES:
    if name not in want: continue
    for i,(say,_,_) in enumerate(lines):
        slow=1.52 if name in('oku','alem') else 1.34
        parts=[]; 
        for c in v.synthesize(say,SynthesisConfig(length_scale=slow,noise_scale=.55,noise_w_scale=.65)):
            sr=c.sample_rate; parts+= [trim(c.audio_float_array,sr), np.zeros(int(.5*sr))]
        x=np.concatenate(parts[:-1]).astype(np.float32)
        st=rec.create_stream(); st.accept_waveform(16000,resample_poly(x,320,441).astype(np.float32)); rec.decode_stream(st)
        sf.write(f'audio/{name}_{i}.wav',resample_poly(x,320,147).astype(np.float32),48000,subtype='FLOAT')
        print(f'{name}_{i} {len(x)/sr:.2f}s\n   S: {say}\n   D: {st.result.text.strip()}',flush=True)
