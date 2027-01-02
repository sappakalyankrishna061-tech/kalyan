""""We hired an elephant" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=36; N=int(SR*D); rng=np.random.default_rng(3)
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/vo_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def flt(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR
def add(b,x,t,g=1.,pan=0.):
    i=int(t*SR); x=x[:max(0,N-i)]
    b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
# phrase: (source in, source out, reel time)
P=[(.18,3.5,.28),(3.55,5.42,4.15),(5.47,6.45,6.6),(6.5,7.75,8.0),(7.8,9.53,9.7),(9.55,10.78,12.0),(10.88,12.85,15.0),(12.95,14.78,17.6),(14.82,16.55,20.02),(17.15,17.75,24.0),(18.2,18.5,25.0),(18.53,19.27,26.0),(19.32,20.9,27.0),(20.93,24.8,30.2)]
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

M=27.0
def low(m,d,a=.08):  # low brass
    t=T(d); f=hz(m); e=np.minimum(1,t/a)*np.minimum(1,(d-t)/.4); br=np.clip(t/.5,0,1)
    x=sum(np.sin(2*np.pi*f*q*k*t+k)/k for q in(.998,1.002) for k in range(1,int(min(18,5000/f))+1)); return np.tanh((flt(x,500,'low')+br*.5*flt(x,[500,2200],'band'))*.7)*e*.5
def step(): t=T(1.4); n=rng.standard_normal(len(t)); return np.tanh(2.4*np.sin(2*np.pi*(33*t+16*(1-np.exp(-t*20))/20*4))*np.exp(-t*4.2))+flt(n,260,'low')*np.exp(-t*9)*1.6+flt(n,[1800,6000],'band')*np.exp(-t*16)*.05*np.minimum(1,t*60)
def shimmer(d): t=T(d); return sum(np.sin(2*np.pi*hz(m)*t+m)*(.5+.5*np.sin(t*r+m)) for m,r in((86,3.1),(90,4.3),(93,5.2),(98,6.1)))*np.sin(np.pi*t/d)**2*.25

def click(): t=T(.03); return flt(rng.standard_normal(len(t)),[1500,7000],'band')*np.exp(-t*260)
def key(): t=T(.07); return flt(rng.standard_normal(len(t)),[500,3500],'band')*np.exp(-t*90)+np.sin(2*np.pi*170*t)*np.exp(-t*70)*.5
# hook: heavy little steps on the keys, then the timeline being built
for q in np.arange(.12,1.7,.25): add(fx,step(),q,.32,rng.uniform(-.4,.4)); add(fx,key(),q+.01,.55)
add(fx,boom(2.),0.02,.8); add(fx,whoosh(.6),1.35,.8); add(fx,boom(1.2),1.72,.6)
for i in range(46): add(fx,click(),1.75+i*.047+rng.uniform(0,.02),.35,rng.uniform(-.7,.7))
for i in range(10): add(send,bell(74+[0,3,5,7,10,12,15,17,19,22][i],.5),1.75+i*.23,.07,(-.4,.4)[i%2])
add(fx,riser(2.2),1.8,.35)
# groove: D minor, 120 bpm; half time while the elephant appears; D major after midnight
CH=[(62,65,69),(58,62,65),(65,69,72),(60,64,67)]; BS=[38,34,41,36]
for t0 in np.arange(0,24,2.):
    i=int(t0/2)%4; lv=min(1,.35+t0/24)
    for j,m in enumerate(CH[i]): add(mu,pad(m,2.2,700+t0*90),t0,.13+.05*lv,(-.5,0,.5)[j]); 
    if t0>=14: 
        for j,m in enumerate(CH[i]): add(mu,strings(m+12,2.5,3500,.3),t0,.10,(.6,0,-.6)[j])
    tt=T(2.05); add(mu,np.tanh(1.6*np.sin(2*np.pi*hz(BS[i])*tt))*np.minimum(1,tt*40)*np.minimum(1,(2.05-tt)*40),t0,.26)
quiet=lambda t:11.9<=t<13.2
for t in np.arange(4,24,.5):
    if quiet(t): continue
    add(mu,kick(),t,.8 if t>=6.5 else .55)
    if t%1==.5: add(mu,clap(),t,.34)
    add(mu,hat(),t+.25,.22,.3); add(mu,hat(70),t+.125,.08,-.3); add(mu,hat(70),t+.375,.08,-.3)
pat=[0,2,1,2,0,1,2,1]
for i,t in enumerate(np.arange(4,24,.25)):
    if quiet(t): continue
    c=CH[int(t/2)%4]; add(mu,pluck(c[pat[i%8]]+12),t,.17,(-.45,.45)[i%2])
    if t>=14.5: add(mu,pluck(c[pat[(i+3)%8]]+24,.2),t+.125,.10,(.5,-.5)[i%2])
# the escape: suck in, silence, flash, landing on the keyboard
add(fx,riser(1.9),10.5,.5); add(fx,boom(2.2),12.4,.7); add(send,shimmer(1.6),12.35,.45); add(fx,whoosh(.8),12.3,.7,.3)
add(fx,step(),13.25,.9); add(fx,boom(2.4),13.25,1.0)
for i in range(7): add(fx,key(),13.25+i*.03,.28,rng.uniform(-.5,.5))
for q in np.arange(13.75,18.3,.25): add(fx,step(),q,.26,rng.uniform(-.3,.3)); add(fx,key(),q+.01,.42 if q<17.6 else .1)
# cuts
for i,c in enumerate((4.0,6.5,9.5,14.5,17.25,19.75,21.5,30.0)): add(fx,whoosh(),c-.3,.6,(-.35,.35)[i%2]); add(fx,boom(.9),c+.02,.38)
for i in range(16): add(fx,tick(1),19.85+i*.045,.2,rng.uniform(-.4,.4))
for i in range(3): add(fx,whoosh(.35),21.55+i*.25,.35,(.4,-.4)[i%2]); add(fx,clap(),21.95+i*.25,.2)
for q in range(3): add(fx,boom(1.1),24+q+.02,.6); add(fx,tick(1),24+q,.6); add(fx,tick(0),24.5+q,.45); add(mu,taiko(),24+q,.6)
add(fx,riser(3),24,.55)
for i,t in enumerate(np.concatenate([np.arange(24,26,.25),np.arange(26,26.8,.125)])): add(mu,clap(),t,.12+.012*i)
# midnight
add(fx,boom(3.),M,1.2); cy=T(3.); cr=flt(rng.standard_normal(len(cy)),4500,'high')*np.exp(-cy*1.6); add(fx,cr,M,.28,-.2)
tt=T(1.3); f=520+380*np.clip(tt/.18,0,1)-240*np.clip((tt-.65)/.6,0,1)+20*np.sin(2*np.pi*29*tt); ph=2*np.pi*np.cumsum(f)/SR
call=flt(np.tanh(2.2*sum(np.sin(k*ph)/k**.8 for k in range(1,12))),[600,5000],'band')*np.minimum(1,tt/.05)*np.clip((1.3-tt)/.6,0,1); add(send,call,M+.12,.085,-.15)
UP=[(62,66,69),(57,61,64),(59,62,66),(55,59,62)]; UB=[38,33,35,31]
for i,t0 in enumerate(np.arange(27,35,2.)):
    i%=4
    for j,m in enumerate(UP[i]):
        for o,g in((0,.17),(12,.12)): add(mu,pad(m+o,2.15,4200),t0,g,(-.7,0,.7)[j])
        add(mu,strings(m+12,2.5,5200,.2),t0,.12,(.6,0,-.6)[j])
    tt=T(2.05); add(mu,np.tanh(1.6*np.sin(2*np.pi*hz(UB[i])*tt))*np.minimum(1,tt*40)*np.minimum(1,(2.05-tt)*40),t0,.27)
    for q in range(8): add(mu,pluck(UP[i][pat[q]]+12),t0+q*.25,.17,(-.45,.45)[q%2])
for t in np.arange(27,34.9,.5):
    add(mu,kick(),t,.8); add(mu,hat(),t+.25,.25,.3)
    if t%1==.5: add(mu,clap(),t,.38)
for i,m in enumerate([86,90,93,98,97,93,90,85,86,90,93,98]): add(send,bell(m),M+i*.25,.10,(-.5,.5)[i%2])
for j,m in enumerate((62,66,69,74,78)): add(send,piano(m,2.5),35.0,.16); 
add(mu,kick(),35,.9); add(fx,boom(1.2),35,.5)
for i in range(4): add(fx,key(),31.62+i*.175,.9,.2)
add(fx,click(),32.6,.8,.2); add(send,bell(98,1.2),32.62,.14)
for d,g in((27.02,1),(27.2,1),(27.7,1),(28.2,1),(28.7,1),(29.3,1),(30.6,.4),(31.8,.4),(33,.4),(34.2,.4)):
    p=rng.uniform(-.7,.7); add(fx,boom(1.),d,.28*g,p); t=T(1.3); c=flt((rng.random(len(t))>.9985)*rng.standard_normal(len(t))*8,2500,'high')*np.exp(-((t-.5)/.3)**2); add(fx,c,d+.15,.22*g,p)
ir_t=T(3.4); ir=np.stack([rng.standard_normal(len(ir_t))*np.exp(-ir_t*2.0) for _ in(0,1)],1); ir=np.stack([flt(ir[:,k],[250,6500],'band') for k in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda b,g:np.stack([fftconvolve(b[:,k],ir[:,k])[:N] for k in(0,1)],1)*g
mu=mu+wet(mu,.30)+send+wet(send,.55); fx=fx+wet(fx,.16)
env=np.abs(vo); w=int(.12*SR); env=np.convolve(env,np.ones(w)/w,'same'); duck=1-.42*np.clip(env/.12,0,1); duck=np.convolve(duck,np.ones(w)/w,'same')[:,None]
v2=np.repeat(vo[:,None],2,1); v2=v2+wet(v2,.09)
bed=mu*.52+fx*.6; bed=np.tanh(bed/np.percentile(np.abs(bed),99.3)*.8)
BG=.62
m=np.tanh((bed*duck*BG+v2*.62)*1.15); t=np.arange(N)/SR; m*=np.clip((D-t)/.5,0,1)[:,None]
wavfile.write('audio/mix.wav',SR,(m/np.abs(m).max()*.95*32767).astype(np.int16))
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); k=env>.05; print('vo',r(v2[k]*.62),'bed under vo',r((bed*duck*BG)[k]))
