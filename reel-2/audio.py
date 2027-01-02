""""One heartbeat" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=34.5; N=int(SR*D); rng=np.random.default_rng(3)
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/vo_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def flt(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR
def add(b,x,t,g=1.,pan=0.):
    i=int(t*SR); x=x[:max(0,N-i)]
    b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
# phrase: (source in, source out, reel time)
P=[(.05,2.42,1.80),(2.5,3.68,5.0),(3.78,4.98,6.6),(5.06,8.02,8.8),(8.07,10.36,12.4),(10.42,13.42,15.3),(13.46,16.2,20.6),(16.46,17.52,25.6),(17.55,18.98,29.2)]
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

def piano(m,d=4.):
    t=T(d); f=hz(m); x=sum(np.sin(2*np.pi*f*k*np.sqrt(1+.0004*k*k)*t)*np.exp(-t*(.9+.55*k))/k**1.7 for k in range(1,9))
    n=flt(rng.standard_normal(len(t)),900,'low')*np.exp(-t*60)*.25
    return (x+n)*np.minimum(1,t*180)*np.minimum(1,(d-t)*3)
def strings(m,d,c=1800,a=.9):
    t=T(d); e=np.minimum(1,t/a)*np.minimum(1,(d-t)/.8); y=np.zeros(len(t))
    for q,r,p in((.997,5.1,0),(1.,5.6,1),(1.0035,4.7,2)):
        ph=2*np.pi*np.cumsum(hz(m)*q*(1+.0035*np.sin(2*np.pi*r*t+p)*np.minimum(1,t/1.2)))/SR
        y+=sum(np.sin(k*ph+k*p)/k for k in range(1,int(min(16,7000/hz(m)))+1))
    return flt(y,c,'low')*e*.22
def choir(m,d):
    t=T(d); ph=2*np.pi*np.cumsum(hz(m)*(1+.005*np.sin(2*np.pi*5.2*t)))/SR; y=sum(np.sin(k*ph)/k for k in range(1,20))
    return (flt(y,[600,900],'band')+.7*flt(y,[1000,1400],'band')+.25*flt(y,[2500,3100],'band'))*np.minimum(1,t/.5)*np.minimum(1,(d-t)/1.)*.5
def lub(): t=T(.5); f=lambda b:np.sin(2*np.pi*(b*t+14*(1-np.exp(-t*30))/30*3))*np.exp(-t*13); y=f(48); z=np.zeros(int(.8*SR)); z[:len(y)]+=y; i=int(.24*SR); z[i:i+len(y)]+=f(58)*.65; return np.tanh(z*1.8)
def taiko(): t=T(1.1); return np.tanh(2.2*np.sin(2*np.pi*(58*t+30*(1-np.exp(-t*22))/22*4))*np.exp(-t*5))+flt(rng.standard_normal(len(t)),[200,1600],'band')*np.exp(-t*26)*.8
# heartbeats: on screen beats, then under everything
for t in(.35,1.6): add(send,lub(),t,.30)
for t,g in((3.2,.9),(5.3,.9),(6.75,1.0)): add(send,lub(),t,g); add(fx,boom(1.6),t,.3)
for t in np.arange(8,20.5,1.45): add(mu,lub(),t,.35)
for t in(21.2,22.2,23.1,23.9,24.55,25.): add(send,lub(),t,.95)
# monitor ping on each spike
for t in(3.2,5.3): add(send,np.sin(2*np.pi*1046.5*T(.16))*np.hanning(len(T(.16))),t,.10)
# harmony, D major / B minor, one chord every 2.9 s, landing home at midnight (25.4)
BAR=2.9; H=[(47,(66,71,74)),(43,(67,71,74)),(50,(66,69,74)),(45,(64,69,73)),(47,(66,71,74)),(43,(67,71,74)),(50,(66,69,74)),(45,(64,69,73)),(38,(66,69,74)),(43,(67,71,74)),(38,(66,69,74))]
for i,(bn,ch) in enumerate(H):
    t0=2.2+i*BAR if i<10 else 31.2; lv=min(1,i/7); top=i>=8; d=BAR+.7 if i<10 else 3.3
    for j,m in enumerate(ch):
        if i>=1: add(mu,strings(m-12,d,900+2600*lv),t0,.10+.22*lv,(-.6,0,.6)[j])
        if i>=5: add(mu,strings(m,d,1500+3200*lv,.5),t0,.04+.16*lv,(.6,-.2,-.6)[j])
        if top: add(mu,choir(m,d),t0,.30,(-.4,0,.4)[j]); add(mu,strings(m+12,d,6000,.25),t0,.10,(.5,0,-.5)[j])
    tt=T(d); add(mu,(np.sin(2*np.pi*hz(bn-12)*tt)+.4*np.sin(2*np.pi*hz(bn)*tt))*np.minimum(1,tt*4)*np.minimum(1,(d-tt)*2),t0,.06+.30*lv)
    seq=[ch[0],ch[1],ch[2],ch[1]+12 if i%2 else ch[2],ch[1],ch[2]] if i<10 else [ch[0]]
    for q,m in enumerate(seq):
        if i==0 and q%2: continue
        add(send,piano(m+(12 if i in(0,1) else 0)),t0+q*BAR/6,.17 if not top else .22,(-.25,.25)[q%2])
    add(send,piano(bn,5),t0,.22)
# opening piano note over black, then drums that build
add(send,piano(78,4),.5,.16); add(send,piano(74,4),1.35,.13)
for i,t in enumerate(np.arange(10.9,19.6,BAR/2)): add(mu,taiko(),t,.18+.05*i)
for i,t in enumerate(np.arange(22.5,24.9,BAR/8)): add(mu,taiko(),t,.25+.06*i)
add(fx,riser(2.6),22.5,.42)
for t in(25.4,28.3): add(mu,taiko(),t,1.3); add(mu,taiko(),t+.18,.5)
for i,t in enumerate(np.arange(25.4,31.1,BAR/4)): add(mu,taiko(),t,.45 if i%2 else .7)
add(fx,boom(3.),25.4,1.1); add(fx,boom(2.),29.2,.5); add(fx,boom(2.),31.2,.45); add(fx,whoosh(.7),30.6,.4); add(send,bell(93,2.5),31.0,.14); add(send,bell(98,2.5),31.15,.12)
cy=T(3.5); cr=flt(rng.standard_normal(len(cy)),4500,'high')*np.exp(-cy*1.5); add(fx,cr,25.4,.28,-.3); add(fx,cr[::-1][-int(1.6*SR):],23.8,.18,.3)
for i,m in enumerate([86,90,93,98,97,93,90,86,88,91,95,98]): add(send,bell(m),25.4+i*BAR/6,.09,(-.5,.5)[i%2])
# transitions: long airy whooshes as the light re-forms
for t,d in((5.5,1.7),(9.2,2.),(19.4,2.)): add(fx,whoosh(d),t,.65,-.2); add(fx,whoosh(d*.8),t+.2,.4,.3)
for i in range(28): add(send,bell(rng.choice([86,88,90,93,95,98]),.9),12.37+i*.05,.035,rng.uniform(-.8,.8))   # 28 beams
for i in range(3): add(send,bell((86,90,93)[i],1.6),16.4+i*.5,.10,(-.3,0,.3)[i]); add(fx,whoosh(.4),16.2+i*.5,.22)
for n,d in enumerate((25.45,25.7,25.95,26.25,26.5,27,27.7,28.4,29.1,29.8,30.5,31.2)):
    p=rng.uniform(-.7,.7); add(fx,boom(1.2),d,.26,p); t=T(1.5); c=flt((rng.random(len(t))>.9985)*rng.standard_normal(len(t))*8,2500,'high')*np.exp(-((t-.7)/.35)**2); add(fx,c,d+.2,.24,p)
ir_t=T(3.4); ir=np.stack([rng.standard_normal(len(ir_t))*np.exp(-ir_t*2.0) for _ in(0,1)],1); ir=np.stack([flt(ir[:,k],[250,6500],'band') for k in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda b,g:np.stack([fftconvolve(b[:,k],ir[:,k])[:N] for k in(0,1)],1)*g
mu=mu+wet(mu,.30)+send+wet(send,.55); fx=fx+wet(fx,.16)
env=np.abs(vo); w=int(.12*SR); env=np.convolve(env,np.ones(w)/w,'same'); duck=1-.42*np.clip(env/.12,0,1); duck=np.convolve(duck,np.ones(w)/w,'same')[:,None]
v2=np.repeat(vo[:,None],2,1); v2=v2+wet(v2,.09)
bed=mu*.52+fx*.6; bed=np.tanh(bed/np.percentile(np.abs(bed),99.3)*.8)
BG=(.50+.35*np.clip((np.arange(N)/SR-19)/6.4,0,1))[:,None]
m=np.tanh((bed*duck*BG+v2*.62)*1.15); t=np.arange(N)/SR; m*=np.clip((D-t)/1.1,0,1)[:,None]
wavfile.write('audio/mix.wav',SR,(m/np.abs(m).max()*.95*32767).astype(np.int16))
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); k=env>.05; print('vo',r(v2[k]*.62),'bed under vo',r((bed*duck*BG)[k]))
