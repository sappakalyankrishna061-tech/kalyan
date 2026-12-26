""""Never forgets" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=38.5; N=int(SR*D); rng=np.random.default_rng(3)
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/vo_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def flt(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR
def add(b,x,t,g=1.,pan=0.):
    i=int(t*SR); x=x[:max(0,N-i)]
    b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
# phrase: (source in, source out, reel time)
P=[(.10,3.62,2.2),(4.0,5.42,7.0),(5.46,7.82,10.0),(7.84,9.83,12.7),(9.86,12.26,15.0),(12.32,14.05,18.4),(14.1,15.58,21.6),(15.6,19.24,25.0-.08),(19.28,20.62,29.7-.05),(20.64,23.24,32.8-.18)]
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

M=29.6
def low(m,d,a=.08):  # low brass
    t=T(d); f=hz(m); e=np.minimum(1,t/a)*np.minimum(1,(d-t)/.4); br=np.clip(t/.5,0,1)
    x=sum(np.sin(2*np.pi*f*q*k*t+k)/k for q in(.998,1.002) for k in range(1,int(min(18,5000/f))+1)); return np.tanh((flt(x,500,'low')+br*.5*flt(x,[500,2200],'band'))*.7)*e*.5
def step(): t=T(1.4); n=rng.standard_normal(len(t)); return np.tanh(2.4*np.sin(2*np.pi*(33*t+16*(1-np.exp(-t*20))/20*4))*np.exp(-t*4.2))+flt(n,260,'low')*np.exp(-t*9)*1.6+flt(n,[1800,6000],'band')*np.exp(-t*16)*.05*np.minimum(1,t*60)
def shimmer(d): t=T(d); return sum(np.sin(2*np.pi*hz(m)*t+m)*(.5+.5*np.sin(t*r+m)) for m,r in((86,3.1),(90,4.3),(93,5.2),(98,6.1)))*np.sin(np.pi*t/d)**2*.25
# 1 the dark: sub drone, shimmer as light crosses the gold
t=T(7.); add(mu,(np.sin(2*np.pi*36.7*t)+.35*np.sin(2*np.pi*73.4*t+np.sin(t)))*np.minimum(1,t/2)*np.minimum(1,(7-t)),0,.32)
add(send,shimmer(3.),.3,.16,-.4); add(send,shimmer(3.),3.1,.16,.4)
for q,m in((.5,74),(1.5,69),(3.3,77),(4.4,76),(5.2,74)): add(send,piano(m,4.5),q,.16)
add(fx,whoosh(1.2),2.2,.22); add(fx,riser(1.5),4.7,.22)
# 2 every cut to a wide lands with a hit
for q,g in((6.2,1.15),(9.75,.55),(12.55,.4),(14.85,.4),(18.15,.7),(21.35,.6),(24.75,.8)): add(fx,boom(2.6),q,g*.8); add(mu,taiko(),q,g*.7)
for q,m in((6.2,(26,38,50)),(18.15,(31,43,50)),(24.75,(33,45,52))):
    for k in m: add(mu,low(k,2.6),q,.30)
# footsteps, matching the feet on screen
PER=2.1
for a0,b0 in((6.2,18.1),(21.35,29.4)):
    for ph,p in((0,-.3),(1.7,.3),(3.14,-.2),(4.84,.2)):
        a=(1.5708-ph)/6.2832*PER-PER*.5
        for k in range(0,20):
            q=k*PER+a
            if a0<q<b0: add(fx,step(),q,.42 if ph<3 else .28,p)
# 3 harmony: D minor walking to D major at midnight
BAR=2.9; t0=M-8*BAR
H=[(38,(62,65,69)),(34,(62,65,70)),(41,(60,65,69)),(36,(60,64,67)),(38,(62,65,69)),(34,(62,65,70)),(31,(62,67,70)),(33,(61,64,69)),(38,(62,66,69)),(43,(62,67,71)),(38,(62,66,69))]
for i,(bn,ch) in enumerate(H):
    q=t0+i*BAR; top=i>=8; lv=min(1,(i+1)/8); d=BAR+.7 if i<10 else D-q-.1
    for j,m in enumerate(ch):
        add(mu,strings(m,d,900+3400*lv,.6),q,.10+.18*lv,(-.6,0,.6)[j])
        if i>=3: add(mu,strings(m+12,d,1500+3600*lv,.6),q,.03+.12*lv,(.6,-.2,-.6)[j])
        if i>=5: add(mu,choir(m+(12 if top else 0),d),q,.10+.05*(i-5) if not top else .30,(-.4,0,.4)[j])
        if top: add(mu,low(m-12,d if i<10 else 3.4),q,.20,(-.3,0,.3)[j])
    tt=T(d); add(mu,(np.sin(2*np.pi*hz(bn-0)*tt)+.4*np.sin(2*np.pi*hz(bn+12)*tt))*np.minimum(1,tt*4)*np.minimum(1,(d-tt)*2),q,.10+.24*lv)
    n=12 if i>=3 else 6   # string ostinato, tightening toward midnight
    for z in range(n if i<10 else 0): add(mu,pluck((ch[0],ch[2],ch[1]+12,ch[2])[z%4],.32),q+z*BAR/n,.05+.09*lv,(-.35,.35)[z%2])
    add(send,piano(ch[2]+12,4),q,.14); add(send,piano(ch[1]+12,4),q+BAR/2,.10)
for q in(15.21,16.38,17.54): add(send,np.sin(2*np.pi*1046.5*T(.15))*np.hanning(len(T(.15))),q,.07); add(send,lub(),q-.03,.55)
for i,q in enumerate(np.arange(18.15,28.6,BAR/2)): add(mu,taiko(),q,.25+.05*i)
for i,q in enumerate(np.arange(27.9,29.45,BAR/16)): add(mu,taiko(),q,.18+.06*i)
for i in range(28): add(send,bell(rng.choice([86,89,93,98]),.9),18.5+i*.04,.035,rng.uniform(-.8,.8))
for i in range(3): add(send,bell((81,86,89)[i],1.8),21.5+i*.32,.12,(-.3,0,.3)[i]); add(fx,whoosh(.4),21.35+i*.32,.2)
for i in range(16): add(fx,tick(i%2),12.7+i*.11+rng.uniform(0,.04),.05,rng.uniform(-.7,.7))   # windows lighting
add(fx,riser(2.6),M-2.7,.45)
# 4 midnight: hit, elephant call made of bent brass, fireworks, bells
add(fx,boom(3.2),M,1.2)
for q,g in((M,1.2),(M+2.9,.8),(M+5.8,.45)): add(mu,taiko(),q,g); add(mu,taiko(),q+.2,.5)
for i,q in enumerate(np.arange(M,M+5.6,BAR/4)): add(mu,taiko(),q,.4 if i%2 else .65)
tt=T(1.5); f=330+260*np.clip(tt/.22,0,1)-150*np.clip((tt-.75)/.7,0,1)+14*np.sin(2*np.pi*27*tt); ph=2*np.pi*np.cumsum(f)/SR
call=flt(np.tanh(2.2*sum(np.sin(k*ph)/k**.8 for k in range(1,14))),[500,4200],'band')*np.minimum(1,tt/.06)*np.clip((1.5-tt)/.7,0,1); add(send,call,M+.1,.085,.15)
cy=T(3.5); cr=flt(rng.standard_normal(len(cy)),4500,'high')*np.exp(-cy*1.5); add(fx,cr,M,.28,-.3); add(fx,cr[::-1][-int(1.6*SR):],M-1.6,.18,.3)
for i,m in enumerate([86,90,93,98,97,93,90,86,88,91,95,98]): add(send,bell(m),M+i*BAR/6,.09,(-.5,.5)[i%2])
add(send,shimmer(2.2),34.0,.22); add(send,bell(93,2.5),35.2,.13); add(send,bell(98,2.5),35.35,.11); add(fx,whoosh(.8),34.9,.3); add(fx,boom(2.4),34.0,.5)
for d in(29.6,29.75,30.0,30.4,30.8,31.2,31.7,32.1,32.7,33.3,34,34.7,35.4,36.1,36.9):
    p=rng.uniform(-.7,.7); g=1 if d<32.5 else .5; add(fx,boom(1.2),d,.24*g,p); t=T(1.5); c=flt((rng.random(len(t))>.9985)*rng.standard_normal(len(t))*8,2500,'high')*np.exp(-((t-.7)/.35)**2); add(fx,c,d+.2,.22*g,p)
ir_t=T(3.4); ir=np.stack([rng.standard_normal(len(ir_t))*np.exp(-ir_t*2.0) for _ in(0,1)],1); ir=np.stack([flt(ir[:,k],[250,6500],'band') for k in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda b,g:np.stack([fftconvolve(b[:,k],ir[:,k])[:N] for k in(0,1)],1)*g
mu=mu+wet(mu,.30)+send+wet(send,.55); fx=fx+wet(fx,.16)
env=np.abs(vo); w=int(.12*SR); env=np.convolve(env,np.ones(w)/w,'same'); duck=1-.42*np.clip(env/.12,0,1); duck=np.convolve(duck,np.ones(w)/w,'same')[:,None]
v2=np.repeat(vo[:,None],2,1); v2=v2+wet(v2,.09)
bed=mu*.52+fx*.6; bed=np.tanh(bed/np.percentile(np.abs(bed),99.3)*.8)
BG=(.36+.44*np.clip((np.arange(N)/SR-20)/9.6,0,1))[:,None]
m=np.tanh((bed*duck*BG+v2*.62)*1.15); t=np.arange(N)/SR; m*=np.clip((D-t)/1.4,0,1)[:,None]
wavfile.write('audio/mix.wav',SR,(m/np.abs(m).max()*.95*32767).astype(np.int16))
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); k=env>.05; print('vo',r(v2[k]*.62),'bed under vo',r((bed*duck*BG)[k]))
