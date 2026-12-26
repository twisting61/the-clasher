import numpy as np,json,soundfile as sf
from scipy.signal import fftconvolve,butter,sosfilt
SR=44100;D=68.0;n=int(SR*D);dry=np.zeros((2,n));wet=np.zeros((2,n));rng=np.random.default_rng(8);P2=2*np.pi
NN={c:i for i,c in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])};NN['Bb']=10;NN['Eb']=3
f=lambda s:440*2**((NN[s[:-1]]+12*(int(s[-1])+1)-69)/12)
def add(x,at,v,pan=0,send=.35):
    i=int(at*SR);x=x[:max(0,n-i)]*v;l,r=np.cos((pan+1)*np.pi/4)*1.2,np.sin((pan+1)*np.pi/4)*1.2
    dry[0,i:i+len(x)]+=x*l;dry[1,i:i+len(x)]+=x*r;wet[0,i:i+len(x)]+=x*l*send;wet[1,i:i+len(x)]+=x*r*send
T=lambda d:np.arange(int(d*SR))/SR
def env(d,a,r):t=T(d);return np.minimum(1,t/a)**1.5*np.minimum(1,(d-t)/r)**1.3
def piano(at,s,v=.12,d=3.2,pan=0):
    F=f(s);t=T(d);x=0
    for h in range(1,12):
        q=F*h*np.sqrt(1+.0004*h*h)
        if q>9000:break
        x=x+np.sin(P2*q*t+h)*np.exp(-t*(1.0+.55*h)*(F/260)**.5)*(1/h**1.35)*(1-.5*(h==7))
    k=rng.standard_normal(len(t))*np.exp(-t*180)*.04
    add((x+k)*np.minimum(1,t/.003)*np.minimum(1,(d-t)/.1),at,v,pan,.45)
def strings(at,d,notes,v=.05,a=.7,r=1.0,br=1.0,trem=0):
    d=d+r*.7;t=T(d);E=env(d,a,r)
    for j,s in enumerate(notes):
        F=f(s)
        for det in(-.0035,-.0012,.0014,.0038):
            ph=P2*F*(1+det)*t+.0028*F/5.2*np.sin(P2*(5.1+det*90)*t+j+det*999)*np.minimum(1,t/.8);x=0;p0=rng.random()*6
            for h in range(1,15):
                if F*h>7500:break
                x=x+np.sin(h*(ph)+h*p0)*h**-1.15*np.exp(-(F*h/(1700*br))**1.3)
            if trem:x=x*(.62+.38*np.sin(P2*trem*t+det*400))
            add(x*E,at,v/2,np.clip(det*170+(j-1.5)*.12,-.9,.9),.5)
def brass(at,d,notes,v=.06,a=.12,r=.35):
    d=d+r;t=T(d);E=env(d,a,r)
    for j,s in enumerate(notes):
        F=f(s);x=0;b=.35+.65*np.minimum(1,t/(d*.6))
        for det in(-.0018,.0016):
            p=P2*F*(1+det)*t+.02*np.sin(P2*4.8*t)
            for h in range(1,18):
                if F*h>7000:break
                x=x+np.sin(h*p+h*det*300)*h**-.75*np.exp(-F*h/(900*b+350))
        add(np.tanh(x*.7)*E,at,v,(j-1)*.25,.45)
def choir(at,d,notes,v=.05,a=.8,r=1.2):
    d=d+r*.7;t=T(d);E=env(d,a,r)
    for j,s in enumerate(notes):
        F=f(s)
        for q in range(4):
            p=P2*F*(1+(q-1.5)*.0026)*t+.05*np.sin(P2*(4.6+q*.33)*t+q);x=0
            for h in range(1,22):
                w=F*h
                if w>4200:break
                A=np.exp(-((w-620)/190)**2)+.55*np.exp(-((w-1080)/210)**2)+.2*np.exp(-((w-2600)/380)**2)+.13/h
                x=x+np.sin(h*p+h*q*1.7)*A
            add(x*E,at,v/2.4,(q-1.5)*.45,.75)
def taiko(at,v=.5,F=62,pan=0,d=1.5):
    t=T(d);x=np.sin(P2*(F*t+F*.9*.045*(1-np.exp(-t/.045))))*np.exp(-t*4.2);w=rng.standard_normal(len(t));w=sosfilt(butter(2,[90,900],'band',fs=SR,output='sos'),w)*np.exp(-t*24)
    c=sosfilt(butter(2,2400,'low',fs=SR,output='sos'),rng.standard_normal(len(t)))*np.exp(-t*120)*.35
    add(np.tanh((x+w*.55+c)*1.5),at,v,pan,.5)
def snare(at,v=.08,pan=.15):
    t=T(.32);w=sosfilt(butter(2,[700,6500],'band',fs=SR,output='sos'),rng.standard_normal(len(t)))*np.exp(-t*21);add(w+np.sin(P2*185*t)*np.exp(-t*32)*.6,at,v,pan,.35)
def cym(at,d,v,rise=0):
    t=T(d);w=sosfilt(butter(2,3200,'high',fs=SR,output='sos'),rng.standard_normal(len(t)));add(w*((t/d)**3 if rise else np.exp(-t*3/d))*np.minimum(1,(d-t)/.03),at,v,-.2,.5)
def cello(at,s,d,v=.09):strings(at,d,[s],v*1.7,.25,.5,.75)
def spic(at,s,v=.07,pan=-.2):strings(at,.1,[s],v,.012,.14,1.25)
# 0-15 peace: D  Bm  G  A, soft piano over warm strings
B=3.75;ch=[(['D2','A3','D4','F#4'],['D3','A3','D4','F#4','A4','F#4','D4','A3']),(['B2','F#3','B3','D4'],['B2','F#3','B3','D4','F#4','D4','B3','F#3']),(['G2','G3','B3','D4'],['G2','D3','G3','B3','D4','B3','G3','D3']),(['A2','E3','A3','C#4'],['A2','E3','A3','C#4','E4','C#4','A3','E3'])]
for i,(s,p) in enumerate(ch):
    strings(i*B,B,s,.026+.005*i,1.1,1.4,.75)
    for j,q in enumerate(p):piano(i*B+j*B/8+rng.random()*.012+.05,q,.055+.02*(j%4==0),3.4,(j%5-2)*.12)
for at,s,v in[(0.05,'F#5',.09),(1.93,'A5',.08),(2.86,'F#5',.06),(3.8,'D5',.09),(5.68,'F#5',.07),(7.55,'B5',.1),(8.95,'A5',.07),(9.43,'G5',.08),(11.3,'E5',.09),(13.2,'A5',.08)]:piano(at,s,v,4.5,.2)
# 15-22 the fall: held chord turns sour, riser, impact at 18.4
strings(15,3.3,['A2','E3','A3','C#4'],.03,.5,.4,.8);strings(16.1,2.3,['Bb4','A5','Bb5'],.018,1.8,.12,1.6,11);cym(16.4,2.0,.10,1)
t=T(2.0);add(np.sin(P2*(1500*t-560*t*t/2*1.0))*np.minimum(1,t/.6)*(t/2)**1.5,16.4,.035,-.3,.6)
for a in(0,.03):taiko(18.4+a,.62,44,0,3)
brass(18.4,2.1,['D2','Eb2','A2'],.11,.02,1.4);cym(18.4,3,.09)
for at,v in((18.86,.4),(19.3,.34),(19.76,.36),(20.6,.2)):taiko(at,v,50,.2)
strings(18.5,3.6,['D2','A2','Eb3'],.05,.3,1.2,.7,7)
# 22-30.5 the sickness: heartbeat, drone, creeping half steps
strings(22,8.6,['D2','D3'],.055,1.2,1.5,.55)
for i in range(8):
    taiko(22.3+i*1.03,.24,40,0,.7);taiko(22.62+i*1.03,.14,38,0,.6)
for at,s in((23,['A4','Bb4']),(25,['G#4','A4']),(27,['A4','Bb4','Eb5']),(28.8,['A4','Bb4','E5'])):strings(at,1.7,s,.016+.002*(at-22),.7,.7,1.3,8 if at>26 else 0)
for at,s in((22.6,'D6'),(24.7,'C#6'),(26.7,'D6'),(28.6,'G#5')):piano(at,s,.05,4,-.4)
choir(26,4.4,['D3','Eb3'],.05,2.4,.4);cym(28.9,1.6,.09,1)
# 30.5-40 the attack: 126 bpm, driving low strings, drums and brass
b=9.5/20;m=['D3','D3','F3','D3','A3','D3','G#3','A3'];tr=[0,0,-4,-2]
def up(s,k):q=NN[s[:-1]]+12*int(s[-1])+k;return ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'][q%12]+str(q//12)
for i in range(40):
    at=30.5+i*b/2;bar=i//10%4
    if i<39:spic(at,up(m[i%8],tr[bar]),.10+.03*(i%4==0));spic(at,up(m[i%8],tr[bar]-12),.09)
    if i%10 in(0,3,6):taiko(at,.46 if i%10==0 else .33,54,-.25+.5*(i%2))
    if i%10 in(8,9):taiko(at,.24,74,.3,.7)
    if i%2:snare(at,.035)
for j,c in enumerate([['D3','A3','D4','F4'],['D3','A3','Eb4','F4'],['Bb2','F3','Bb3','D4'],['C3','G3','C4','Eb4']]):
    brass(30.5+j*5*b,1.9,c[:3],.055,.08,.4);strings(30.5+j*5*b,2.2,c,.034,.15,.4,1.4);choir(30.5+j*5*b,2.1,c[1:],.034,.2,.5)
for q in(30.5,35.25):cym(q,2.4,.07)
taiko(39.95,.6,42,0,3);brass(39.95,.9,['D2','A2'],.09,.03,1.2)
# 40-47.5 the loss: one cello and a few piano notes
for at,s,d in((40.6,'A3',1.5),(42.1,'F4',1.1),(43.2,'E4',.8),(44.0,'D4',1.4),(45.4,'C#4',1.7)):cello(at,s,d,.075)
for at,c in((40.4,['Bb2','F3','D4']),(42.2,['G2','D3','Bb3']),(44,['D2','A2','F3']),(45.6,['A2','E3','A3'])):strings(at,1.8,c,.024,.7,.9,.6)
for at,s in((40.5,'D5'),(41.4,'F5'),(42.3,'Bb5'),(43.2,'G5'),(44.1,'A5'),(45.0,'F5'),(45.7,'E5'),(46.6,'A4')):piano(at,s,.06,3.8,.25)
choir(43.8,3.4,['A4','D5'],.02,1.2,1)
# 47.5-57 the last army: soft march, horns rise
b=9.5/16
for i in range(16):
    at=47.5+i*b;g=.4+.6*i/15
    taiko(at,(.30 if i%4==0 else .13)*g+.05,56,0,.9)
    for o,v in((0,1),(.5,.6),(.75,.75)):
        if i>1:snare(at+o*b,.05*g*v)
    if i>13:
        for o in(.125,.25,.375,.625):snare(at+o*b,.05*g)
for j,(c,h) in enumerate([(['D2','A2','F3','A3'],['D4']),(['Bb2','F3','Bb3','D4'],['F4']),(['F2','C3','A3','C4'],['A4']),(['C3','G3','C4','E4'],['G4'])]):
    a=47.5+j*4*b;strings(a,4*b,c,.030+.008*j,.4,.6,.9+.15*j);brass(a+(.6 if j==0 else 0),4*b-.6*(j==0)-.1,h,.035+.012*j,.2,.4)
    if j>1:brass(a,4*b,c[1:3],.03,.2,.4);choir(a,4*b,c[2:],.03,.5,.6)
cym(55.2,1.8,.12,1)
# 57-65 the finish: everything, then one last hit
b=.5
for i in range(28):
    at=57+i*b/2;k=[0,0,-4,-4,-2,-2,0][i//4]
    spic(at,up(['D4','A3','D4','F4'][i%4],k),.085);spic(at,up(['D3','A2','D3','A2'][i%4],k),.11)
    if i%8 in(0,3,6):taiko(at,.5 if i%8==0 else .36,52,(-1)**i*.25)
    if i%8 in(4,5):snare(at,.10)
    if i>23:taiko(at,.3+.05*(i-24),66,.3*(-1)**i,.7);taiko(at+b/4,.26,66,0,.6)
for a,d,c,h in((57,2,['D3','A3','D4','F4'],'A4'),(59,2,['Bb2','F3','Bb3','D4'],'F4'),(61,2,['C3','G3','C4','E4'],'G4'),(63,.95,['A2','E3','A3','C#4'],'A4')):
    brass(a,d,c[:3],.05,.06,.3);brass(a,d,[h],.06,.06,.3);strings(a,d,c+[h],.034,.1,.4,1.5);choir(a,d,[up(q,12) for q in c[1:]],.036,.15,.5);cym(a,1.9,.06)
for a in(0,.02):taiko(64,.62,44,0,3.4)
brass(64,1.0,['D2','A2','D3','A3','D4'],.07,.03,1.6);strings(64,1.4,['D3','A3','D4','A4','D5'],.045,.05,1.8,1.4);choir(64,1.3,['D4','A4','D5'],.05,.1,2);cym(64,3.6,.10)
# hall
L=int(SR*2.6);tt=np.arange(L)/SR;lp=lambda x,c:sosfilt(butter(1,c,'low',fs=SR,output='sos'),x);out=np.zeros((2,n))
for c in(0,1):
    ir=lp(rng.standard_normal(L),5200)*np.exp(-tt*2.5);ir[:int(.018*SR)]*=np.linspace(0,1,int(.018*SR));ir/=np.sqrt(np.sum(ir**2))
    out[c]=dry[c]+fftconvolve(wet[c],ir)[:n]*.75
out=sosfilt(butter(2,30,'high',fs=SR,output='sos'),out,axis=1)
# make room for the voices
st=[0,7.5,15,22,30.5,40,47.5,57];g=np.ones(n)
for l in json.load(open('lines.json')):
    a=st[l['s']]+l['at'];i,j=int((a-.25)*SR),int((a+l['d'])*SR);g[max(0,i):j]=.44 if l['s'] in(4,7) else .66
w=int(.28*SR);g=np.convolve(np.pad(g,(w//2,w//2),'edge'),np.ones(w)/w,'same')[w//2:w//2+n]
# level each scene by ear-like loudness, so quiet scenes are heard on a phone and loud ones do not jump
tgt=[.085,.095,.15,.10,.20,.085,.14,.21];lv=np.ones(n);e=st+[65];cur=[]
for i in range(8):
    s=out[:,int(e[i]*SR):int(e[i+1]*SR)];cur.append(tgt[i]/np.sqrt(np.mean(s**2)))
    lv[int(e[i]*SR):int(e[i+1]*SR)]=cur[-1]
lv[int(65*SR):]=cur[-1];w=int(.12*SR);lv=np.convolve(np.pad(lv,(w//2,w//2),'edge'),np.ones(w)/w,'same')[w//2:w//2+n]
print('gains',np.round(cur,2))
out=np.tanh(out*lv*g*1.05)*.93;q=int(1.5*SR);out[:,-q:]*=np.linspace(1,0,q)**1.5
sf.write('music.wav',out.T,SR);print('peak',abs(out).max(),[round(float(np.sqrt(np.mean(out[:,int(a*SR):int((a+2.5)*SR)]**2))),3) for a in np.arange(0,66,2.5)])
