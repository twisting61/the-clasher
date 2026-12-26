import json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
from scipy.signal import resample_poly,butter,sosfilt,fftconvolve
k=Kokoro('kokoro-v1.0.int8.onnx','voices-v1.0.bin')
N,G='bm_george','am_fenrir'
# scene, start second, voice, speed, text
L=[(0,.9,N,.86,'The earth was at peace. People walked beside the sea, and no one was afraid.'),
(1,1.0,N,.86,'It was a normal day, like any other.'),
(2,.5,N,.84,'Then something fell from the sky.'),
(3,.7,N,.82,'It carried a sickness. Soon, the dead got up, and walked.'),
(4,1.2,N,.86,'They attacked every city on earth. Millions of people died.'),
(5,1.2,N,.82,'In seven days, almost the whole world was lost.'),
(6,.6,N,.9,'The military has one last army.'),
(6,3.5,G,.79,'Commander, it is yours now. Save the people. Save the world.'),
(7,1.0,G,.78,'Find the Zombie King, and end this war!')]
out=[];rng=np.random.default_rng(3);ir=rng.standard_normal(int(24000*.5))*np.exp(-np.arange(int(24000*.5))/24000*11)
for n,(s,at,v,sp,t) in enumerate(L):
    x,sr=k.create(t,voice=v,speed=sp,lang='en-gb' if v[0]=='b' else 'en-us');x=np.asarray(x,float).ravel()
    e=np.where(np.abs(x)>.01)[0];x=x[max(0,e[0]-300):e[-1]+1800]
    lo=sosfilt(butter(2,170,'low',fs=sr,output='sos'),x);x=x+lo*.45
    x=sosfilt(butter(2,60,'high',fs=sr,output='sos'),x);x=np.tanh(x/np.abs(x).max()*1.7)/np.tanh(1.7)
    y=np.pad(x,(0,len(ir)//2));w=fftconvolve(y,ir)[:len(y)];y=y+w/np.abs(w).max()*.075
    r=np.sqrt(np.mean(x[np.abs(x)>.03]**2));y*=.2/r;y*=min(1,.95/np.abs(y).max());f=min(900,len(y));y[-f:]*=np.linspace(1,0,f)
    sf.write(f'v{n}.wav',y,sr);out.append(dict(s=s,at=at,d=round(len(y)/sr,2),t=t));print(out[-1])
json.dump(out,open('lines.json','w'))
