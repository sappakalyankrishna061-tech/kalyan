"""Original score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=34; N=SR*D; rng=np.random.default_rng(3)
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/vo_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def flt(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR
def add(b,x,t,g=1.,pan=0.):
    i=int(t*SR); x=x[:max(0,N-i)]
    b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
# phrase: (source in, source out, reel time)
P=[(0,1.6,.5),(1.68,5.3,2.48),(5.62,10.2,6.44),(10.27,12.3,11.22),(12.48,14.55,13.48),(14.64,15.99,17.42),(16.02,17.08,18.94),(17.13,18.5,20.18),(18.65,19.5,21.95),(19.7,20.45,23.94),(20.66,21.35,24.94),(21.54,22.2,25.94),(22.4,23.6,26.94),(23.7,26.28,29.46)]
vo=np.zeros(N)
for a,b,t in P:
    x=raw[int(a*SR):int(b*SR)].copy(); f=int(.012*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); i=int(t*SR); vo[i:i+len(x)]+=x
vo=flt(vo,85,'high'); vo=vo+.25*flt(vo,3500,'high'); vo=np.tanh(vo/np.abs(vo).max()*1.9)/np.tanh(1.9)
mu=np.zeros((N,2)); fx=np.zeros((N,2)); send=np.zeros((N,2))
hz=lambda m:440*2**((m-69)/12)
def kick(p=1): t=T(.45); return np.sin(2*np.pi*(46*t+26*(1-np.exp(-t*28))/28*7))*np.exp(-t*8)*p+flt(rng.standard_normal(len(t)),3000,'high')*np.exp(-t*220)*.2
def clap(): t=T(.3); return flt(rng.standard_normal(len(t)),[900,6000],'band')*(np.exp(-t*20)+.6*np.exp(-((t-.012)%.012)*300)*(t<.03))
def hat(d=40): t=T(.12); return flt(rng.standard_normal(len(t)),8000,'high')*np.exp(-t*d)
def saw(f,t): return sum(np.sin(2*np.pi*f*k*t+k)/k for k in range(1,int(min(24,9000/f))+1))*.6
def pluck(m,d=.3): t=T(d); return flt((saw(hz(m),t)+saw(hz(m)*1.006,t))*np.exp(-t*11)*np.minimum(1,t*300),2600,'low')
def pad(m,d,c=1200): t=T(d); e=np.minimum(1,t/.25)*np.minimum(1,(d-t)/.25); return flt(sum(saw(hz(m)*q,t) for q in(.996,1,1.005)),c,'low')*e*.4
def bell(m,d=2.2): t=T(d); f=hz(m); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,2),(2.0,.6,3),(2.76,.4,4.5),(5.4,.25,8)))*np.minimum(1,t*900)
def tick(hi): t=T(.05); return (np.sin(2*np.pi*(3400 if hi else 2500)*t)+flt(rng.standard_normal(len(t)),4000,'high')*.6)*np.exp(-t*130)
def boom(d=2.): t=T(d); return np.tanh(2*np.sin(2*np.pi*(34*t+9*(1-np.exp(-t*7))))*np.exp(-t*2.4))+flt(rng.standard_normal(len(t)),500,'low')*np.exp(-t*7)*.9
def whoosh(d=.55): t=T(d); n=rng.standard_normal(len(t)); u=t/d; e=np.exp(-((u-.55)/.2)**2); return (flt(n,[400,1800],'band')*(1-u)+flt(n,[1500,7000],'band')*u)*e
def riser(d): t=T(d); u=t/d; n=rng.standard_normal(len(t)); return (flt(n,5000,'high')*u**2.4*.5+np.sin(2*np.pi*np.cumsum(180*2**(u*3))/SR)*u**2*.25+.2*saw(110,t)*u**2)
for i in range(13): add(fx,tick(i%2==0),i*.5,.55 if i*.5<2.5 else .3,(-.3,.3)[i%2])
for i in range(6): add(fx,tick(i%2==0),24+i*.5,.6,(-.3,.3)[i%2])
CH=[(57,60,64),(53,57,60),(48,55,64),(55,59,62)]      # Am F C G, 2 s each
UP=[(60,64,67),(55,59,62),(57,60,64),(53,57,60)]       # C G Am F after midnight
for t0 in np.arange(0,24,2.):
    c=CH[int(t0/2)%4]; g=.13 if t0<6 else .16
    for j,m in enumerate(c): add(mu,pad(m,2.2,500+t0*70),t0,g,(-.5,0,.5)[j])
    tt=T(2.05); sub=np.sin(2*np.pi*hz(c[0]-24 if c[0]>50 else c[0]-12)*tt)*np.minimum(1,tt*40)*np.minimum(1,(2.05-tt)*40); add(mu,sub,t0,.32)
for t in np.arange(2.5,6.5,1): add(mu,kick(.6),t,.6); add(mu,kick(.4),t+.25,.5)
for t in np.arange(6.5,22,.5): add(mu,kick(),t,.8)
for t in np.arange(7,22,1): add(mu,clap(),t,.35)
for t in np.arange(6.5,22,.25): add(mu,hat(),t+.0,.10 if (t*2)%1 else .2,.3)
pat=[0,1,2,1,0,2,1,2]
for i,t in enumerate(np.arange(4,22,.25 )):
    c=CH[int(t/2)%4]; add(mu,pluck(c[pat[i%8]]+12),t,.10+.10*(t>6.5),(-.45,.45)[i%2])
    if t>13.4: add(mu,pluck(c[pat[(i+3)%8]]+24,.2),t+.125,.09,(.5,-.5)[i%2])
add(fx,riser(3),24,.55)
for i,t in enumerate(np.concatenate([np.arange(24,26,.25),np.arange(26,26.75,.125)])): add(mu,clap(),t,.12+.012*i)
for i,t0 in enumerate((27,29,31)):
    c=UP[i] if i<2 else UP[0]; L=2.1 if i<2 else 3.
    for j,m in enumerate(c):
        for o,g in((0,.22),(12,.14)): add(mu,pad(m+o,L,4200),t0,g,(-.7,0,.7)[j])
    tt=T(L); add(mu,np.sin(2*np.pi*hz(c[0]-24 if c[0]>=57 else c[0]-12)*tt)*np.exp(-tt*.5)*np.minimum(1,(L-tt)*10),t0,.4)
for t in np.arange(27,31.9,.5): add(mu,kick(),t,.85); add(mu,hat(),t+.25,.3,.2)
for t in np.arange(27.5,31.9,1): add(mu,clap(),t,.45)
for i,m in enumerate([84,88,91,96,91,88,86,83,86,91,95,91,88,84,88,91,96]): add(send,bell(m-0),27+i*.25,.13,(-.5,.5)[i%2])
for m in(72,76,79,84): add(send,bell(m,3),32,.16)
add(mu,kick(),32,1); add(fx,boom(),32,.55)
CUT=[2.4,6.4,9.0,11.1,13.4,17.4,18.9,20.15,21.85,23.95,29.4]
for i,c in enumerate(CUT): add(fx,whoosh(),c-.3,.75,(-.35,.35)[i%2]); add(fx,boom(.9),c+.02,.34)
for c in(0,24,25,26): add(fx,boom(1.1),c+.02,.55)
add(fx,boom(2.5),27,1.05)
for i in range(3): add(fx,whoosh(.35),13.65+i*.4,.35,(.4,-.4)[i%2]); add(fx,clap(),13.95+i*.4,.22)
for i in range(16): add(fx,tick(1),9.02+i*.045,.22,rng.uniform(-.4,.4))          # counter
for t in(18.95,19.45,19.95): add(send,np.sin(2*np.pi*980*T(.09))*np.hanning(len(T(.09))),t,.16)  # monitor beep
for d in(0,.18,.75,1.,1.25,1.65,1.95,2.15):                                   # fireworks
    add(fx,boom(1.2),27+d,.35,rng.uniform(-.6,.6)); t=T(1.3); cr=flt((rng.random(len(t))>.9985)*rng.standard_normal(len(t))*8,2500,'high')*np.exp(-((t-.6)/.3)**2); add(fx,cr,27+d+.2,.3,rng.uniform(-.7,.7))
ir_t=T(2.4); ir=np.stack([rng.standard_normal(len(ir_t))*np.exp(-ir_t*2.9) for _ in(0,1)],1); ir=np.stack([flt(ir[:,k],[250,6500],'band') for k in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda b,g:np.stack([fftconvolve(b[:,k],ir[:,k])[:N] for k in(0,1)],1)*g
mu=mu+wet(mu,.16)+send+wet(send,.6); fx=fx+wet(fx,.16)
env=np.abs(vo); w=int(.12*SR); env=np.convolve(env,np.ones(w)/w,'same'); duck=1-.42*np.clip(env/.12,0,1); duck=np.convolve(duck,np.ones(w)/w,'same')[:,None]
v2=np.repeat(vo[:,None],2,1); v2=v2+wet(v2,.05)
bed=mu*.52+fx*.6; bed/=np.abs(bed).max()/1.1
m=np.tanh((bed*duck*1.15+v2*.62)*1.15); t=np.arange(N)/SR; m*=np.clip((D-t)/.6,0,1)[:,None]
wavfile.write('audio/mix.wav',SR,(m/np.abs(m).max()*.95*32767).astype(np.int16))
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); k=env>.05; print('vo',r(v2[k]*.62),'bed under vo',r((bed*duck*1.15)[k]))
