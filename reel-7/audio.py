""""The paper elephant" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=34; N=int(SR*D); rng=np.random.default_rng(3)
import os
raw=np.zeros(SR,np.float32) if not os.path.exists('audio/vo_raw.mp3') else np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/vo_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def flt(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR
def add(b,x,t,g=1.,pan=0.):
    i=int(t*SR); x=x[:max(0,N-i)]
    b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
# phrase: (source in, source out, reel time)
# (source in, source out, reel time); filled in once the voice exists. The film works with music alone.
import json,os
P=json.load(open('audio/vo.json')) if os.path.exists('audio/vo.json') else []
vo=np.zeros(N)
for a,b,t in P:
    x=raw[int(a*SR):int(b*SR)].copy(); f=int(.012*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); i=int(t*SR); vo[i:i+len(x)]+=x
vo=flt(vo,85,'high'); vo=vo+.25*flt(vo,3500,'high'); vo=np.tanh(vo/max(np.abs(vo).max(),1e-6)*1.9)/np.tanh(1.9)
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

M=25.0
def low(m,d,a=.08):  # low brass
    t=T(d); f=hz(m); e=np.minimum(1,t/a)*np.minimum(1,(d-t)/.4); br=np.clip(t/.5,0,1)
    x=sum(np.sin(2*np.pi*f*q*k*t+k)/k for q in(.998,1.002) for k in range(1,int(min(18,5000/f))+1)); return np.tanh((flt(x,500,'low')+br*.5*flt(x,[500,2200],'band'))*.7)*e*.5
def step(): t=T(1.4); n=rng.standard_normal(len(t)); return np.tanh(2.4*np.sin(2*np.pi*(33*t+16*(1-np.exp(-t*20))/20*4))*np.exp(-t*4.2))+flt(n,260,'low')*np.exp(-t*9)*1.6+flt(n,[1800,6000],'band')*np.exp(-t*16)*.05*np.minimum(1,t*60)
def shimmer(d): t=T(d); return sum(np.sin(2*np.pi*hz(m)*t+m)*(.5+.5*np.sin(t*r+m)) for m,r in((86,3.1),(90,4.3),(93,5.2),(98,6.1)))*np.sin(np.pi*t/d)**2*.25



def box(m,d=2.6): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t)*np.exp(-t*2.2)+.35*np.sin(2*np.pi*f*3.01*t)*np.exp(-t*6)+.22*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*14)+flt(rng.standard_normal(len(t)),[3000,9000],'band')*np.exp(-t*220)*.10)*np.minimum(1,t*1500)
def cymb(d=3.): t=T(d); return flt(rng.standard_normal(len(t)),4500,'high')*np.exp(-t*1.6)
def ratchet(): t=T(.045); return flt(rng.standard_normal(len(t)),[1800,7000],'band')*np.exp(-t*170)+.5*np.sin(2*np.pi*900*t)*np.exp(-t*140)
def wind(d): t=T(d); return flt(rng.standard_normal(len(t)),[250,900],'band')*(.6+.4*np.sin(t*.9))
def crackle(d): t=T(d); return flt((rng.random(len(t))>.9997)*rng.standard_normal(len(t))*6,[900,6000],'band')
B=.5 # 120 bpm; every cut lands on the grid
def pizz(m,d=.7): t=T(d); f=hz(m); return sum(np.sin(2*np.pi*f*k*t)*np.exp(-t*(7+3*k))/k for k in range(1,9))*np.minimum(1,t*700)
def flip(): d=rng.uniform(.10,.2); t=T(d); return flt(rng.standard_normal(len(t)),[1500,8000],'band')*np.sin(np.pi*t/d)**.6*(.4+.6*np.abs(np.sin(t*rng.uniform(90,170))))
def stamp(): t=T(.35); return np.tanh(3*np.sin(2*np.pi*(70*t+30*(1-np.exp(-t*40))/40*6))*np.exp(-t*16))+flt(rng.standard_normal(len(t)),[800,5000],'band')*np.exp(-t*60)*.6
def chime(m): return bell(m,1.6)+.5*bell(m+12,1.6)
# paper everywhere: thin, then a storm, then calm
for a_,b_,n_,g_ in((0,4,26,.12),(4,6,26,.16),(6,9,60,.18),(9,12,120,.22),(12,13.5,40,.18),(13.5,18,14,.08),(18,20.5,44,.15),(20.5,23,18,.08),(23,24,60,.17),(26,26.6,10,.2),(28,29.3,36,.15),(29.3,31.2,6,.10)):
    for q_ in rng.uniform(a_,b_,n_): add(fx,flip(),q_,g_*rng.uniform(.4,1.2),rng.uniform(-.85,.85))
add(fx,wind(12),0,.05); add(fx,wind(3),9,.12)
# act one, C minor: sneaking pizzicato, heavy steps
BA=[48,48,44,43,48,44]
for q_ in range(0,46):
    t0=q_*.25
    if t0>=11: break
    c=[(60,63,67),(60,63,67),(56,60,63),(55,59,62),(60,63,67),(56,60,63)][int(t0//2)%6]
    g=.10+.10*min(1,t0/9); add(send,pizz(c[(0,2,1,2)[q_%4]]+(12 if q_%8>3 else 0)),t0,g,(-.45,.45)[q_%2])
    if q_%2==0: add(mu,pizz(BA[int(t0//2)%6]-(0 if q_%4==0 else 12),.9),t0,.34)
    if t0>=6 and q_%2: add(fx,hat(60),t0,.07,.3)
for i in range(1,6):
    for j_,m in enumerate([(60,63,67),(56,60,63),(55,59,62),(60,63,67),(56,60,63)][i-1]): add(mu,strings(m,2.5,900+i*350,.4),i*2,.05+.035*i,(-.6,0,.6)[j_])
for t0,g in((0.02,.5),(1.4,.35),(2.8,.35),(4,.8)): add(fx,step(),t0,g*.8)
for t0 in(6,7,8): add(fx,stamp(),t0+.12,.6,(-.3,.3)[int(t0)%2]); add(mu,taiko(),t0,.4); add(fx,whoosh(.5),t0-.12,.28)
for i in range(8): add(mu,taiko(),9+i*.25,.12+.04*i,(-.3,.3)[i%2])
add(fx,riser(2.9),9.05,.42); add(mu,strings(55,2.9,3500,1.8),9,.2); add(mu,strings(71,2.9,3500,1.8),9,.12)
# the storm holds its breath, then gold
add(fx,boom(2.6),12,.95); add(fx,cymb(),12,.25); add(send,shimmer(2.),12,.7)
for i,m in enumerate((72,76,79,84,88,91)): add(send,chime(m),12+i*.12,.10,(-.5,.5)[i%2])
for j_,m in enumerate((48,55,60,64,67)): add(mu,strings(m+12,2.,4500,.05),12,.17,(-.7,-.3,0,.3,.7)[j_]); add(mu,low(m-12,1.7,.05),12,.12)
add(fx,step(),12.95,.8)
# act two, C major groove
CH_=[(60,64,67),(55,59,62),(57,60,64),(53,57,60)]; BS=[36,43,45,41]
t0=13.5; i=0
while t0<31-.01:
    c=CH_[i%4]; b_=BS[i%4]; full=t0>=17.9 and not 20.9<t0<22.9 and t0<28; d=2.
    for j_,m in enumerate(c): add(mu,pad(m,2.2,1100 if not full else 2200),t0,.12,(-.6,0,.6)[j_]); add(mu,strings(m+12,2.5,1500 if not full else 3600,.25),t0,.09 if not full else .15,(.6,0,-.6)[j_])
    for q_ in range(8):
        tt=t0+q_*.25
        if tt>=30.9: continue
        add(send,pizz(c[(0,1,2,1,2,1,2,1)[q_]]+12),tt,.14,(-.5,.5)[q_%2]); add(fx,hat(45),tt,.10 if full else .05,.25)
        if q_%2==0:
            if tt<28: add(mu,kick(),tt,.42 if full else .26)
        if q_%4==2 and tt<28: add(mu,clap(),tt,.24 if full else .10)
        if q_ in(0,3,6): add(mu,pluck(b_,.4),tt,.42)
    if full:
        for q_,m in((0,c[2]+12),(1.5,c[1]+12),(2,c[0]+24),(3,c[2]+12)): add(send,piano(m,1.6),t0+q_*B,.13,.15)
    add(mu,piano(b_,2.5),t0,.18); t0+=d; i+=1
# picture hits
for q_ in np.arange(14.0,15.35,.09): add(send,box(79+int((q_-14)*8),.5),q_,.035)
for q_,m in((14.45,84),(14.62,88),(15.35,91)): add(send,chime(m),14.0+(q_-14)*1.0,.10)
for i,m in enumerate((79,84,88)): add(fx,whoosh(.35),15.9+i*.22,.2,(-.4,.4,0)[i]); add(send,chime(m),16.15+i*.22,.12)
for i,q_ in enumerate(np.arange(18.4,20.4,.25)): add(fx,stamp(),q_,.18,(-.4,0,.4)[i%3])
for q_ in np.arange(20.7,23,.75): add(fx,step(),q_,.5)
add(fx,stamp(),21.75,.35); add(send,box(79,2.),21.9,.10); add(send,box(84,2.),22.15,.08)
add(fx,whoosh(.8),22.75,.4); add(fx,boom(2.),23.7,.5); add(fx,cymb(),23.7,.14)
for i in range(3): add(fx,whoosh(.4),25.95+i*.16,.28,(-.5,.5,-.5)[i]); add(fx,stamp(),26.3+i*.16,.3); add(send,chime((79,84,88)[i]),26.35+i*.16,.10)
add(fx,whoosh(1.2),27.9,.35)
add(fx,riser(1.6),29.4,.2)
# button
add(fx,boom(2.6),31,.8); add(fx,cymb(),31,.22); add(send,shimmer(2.8),31,.6)
for j_,m in enumerate((36,48,55,60,64,67,72)): add(mu,strings(m+12,3.2,4200,.05),31,.14,(-.7,-.4,-.2,0,.2,.4,.7)[j_]); add(mu,piano(m,3.),31,.10)
for i,m in enumerate((84,88,91,96)): add(send,chime(m),31+i*.125,.10,(-.4,.4)[i%2])
add(mu,taiko(),31,.6); add(fx,stamp(),32.35,.3); add(send,chime(91),32.4,.10)
for m in(48,60,64,67,72): add(send,pizz(m),33.25,.2)
ir_t=T(3.4); ir=np.stack([rng.standard_normal(len(ir_t))*np.exp(-ir_t*2.0) for _ in(0,1)],1); ir=np.stack([flt(ir[:,k],[250,6500],'band') for k in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda b,g:np.stack([fftconvolve(b[:,k],ir[:,k])[:N] for k in(0,1)],1)*g
mu=mu+wet(mu,.30)+send+wet(send,.55); fx=fx+wet(fx,.16)
env=np.abs(vo); w=int(.12*SR); env=np.convolve(env,np.ones(w)/w,'same'); duck=1-.42*np.clip(env/.12,0,1); duck=np.convolve(duck,np.ones(w)/w,'same')[:,None]
v2=np.repeat(vo[:,None],2,1); v2=v2+wet(v2,.09)
bed=mu*.52+fx*.6; bed=np.tanh(bed/np.percentile(np.abs(bed),99.3)*.8)
BG=.62
m=np.tanh((bed*duck*BG+v2*.62)*1.15); t=np.arange(N)/SR; m*=np.clip((D-t)/.7,0,1)[:,None]
wavfile.write('audio/mix.wav',SR,(m/np.abs(m).max()*.95*32767).astype(np.int16))
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); k=env>.05; print('mix rms',r(m)); k.any() and print('vo',r(v2[k]*.62),'bed under vo',r((bed*duck*BG)[k]))
