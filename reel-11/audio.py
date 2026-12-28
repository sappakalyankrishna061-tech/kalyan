""""The domino" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=25; N=int(SR*D); rng=np.random.default_rng(3)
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

# times come from the simulation in domino.js (printed as "hits" and "done")
HITS=[2.359,2.742,3.138,3.546,3.963,4.409,4.921,5.515,6.201,7.001,7.926,9.0]; DONE=[18.108,17.642,17.467,17.325,17.208,17.1,16.992,16.883,16.758,16.617,16.458,16.267,16.0]; TC=12.4
def knock(f,d=.35): t=T(d); return (np.sin(2*np.pi*f*t*(1+.25*np.exp(-t*60)))*np.exp(-t*(9+f/40))+.35*flt(rng.standard_normal(len(t)),[f*2,min(f*9,9000)],'band')*np.exp(-t*70))*np.minimum(1,t*1500)
add(fx,wind(25),0,.02,.2)
# plane glides in, touches
add(fx,whoosh(1.3),.7,.16,-.3); add(fx,knock(1500,.12),2.0,.25)
# every hit lower and heavier
for k,h in enumerate(HITS):
    f=900*.80**k; add(fx,knock(f,.3+.05*k),h,.42+.045*k,-.25+.02*k); add(send,knock(f,.3),h,.10+.012*k)
    if k>5: add(mu,taiko(),h,.16+.09*(k-5)); add(fx,lub(),h,.12*(k-4))
add(fx,boom(2.4),9.0,.6)
# music one: a sneaky plucked tune that speeds up with the fall
SC=[62,65,69,70,69,65,64,61]; q_=.4; k=0
while q_<8.9:
    u=q_/8.9; add(send,pizz(SC[k%8]+(12 if (k//8)%2 else 0),.5),q_,.20+.08*u,(-.4,.4)[k%2]); (k%4==0 and add(mu,pizz(38+(0,3,-2,-5)[(k//8)%4],.6),q_,.34)); (u>.45 and add(fx,hat(60),q_,.05*u,.3)); q_+=.40-.21*u; k+=1
for t0,c in((3.9,(50,57,62,65)),(5.9,(50,58,62,67)),(7.4,(49,57,61,67))):
    for j_,m in enumerate(c): add(mu,strings(m,2.2,1400+300*(t0-3),1.2),t0,.09+.02*(t0-4),(-.6,-.2,.2,.6)[j_])
# the giant leans
add(fx,riser(3.5),8.85,.55)
cr=T(3.4); add(fx,flt(rng.standard_normal(len(cr)),[70,240],'band')*(cr/3.4)**1.5*(.6+.4*np.sin(2*np.pi*(5+3*cr)*cr)),9.0,.55)
for j_,m in enumerate((38,50,56,57,62,68)): add(mu,strings(m,3.4,2600,3.0),9.0,.14,(-.7,-.4,-.1,.1,.4,.7)[j_])
for q_ in np.arange(9.4,12.2,.4): add(mu,taiko(),q_,.25+.12*(q_-9.4))
for q_ in(10.5,10.95,11.4,11.85): add(fx,lub(),q_,.6)
# caught
add(fx,boom(3.),TC,1.); add(fx,stamp(),TC,.7); add(fx,cymb(),TC,.16); add(send,knock(110,.9),TC,.5)
for q_,m in((13.1,62),(13.5,66),(13.9,69),(14.3,74)): add(send,pizz(m,.6),q_,.26); add(send,bell(m+12,1.6),q_,.05)
for j_,m in enumerate((50,57,62,66)): add(mu,strings(m,2.2,1800,.8),13.0,.10,(-.6,-.2,.2,.6)[j_])
# up they all go, a rising scale of done
add(fx,riser(1.),15.0,.3)
UP=[50,54,57,62,64,66,69,71,74,76,78,81,86]
for k,d in enumerate(sorted(DONE)): add(send,bell(UP[k]+12,1.6),d,.11,-.5+k*.08); add(send,pluck(UP[k]+12,.5),d,.13); add(fx,knock(150*1.2**k,.25),d,.35)
# bright, bouncing D major
CH_=[((62,66,69),38),((59,62,67),43),((59,62,66),47),((61,64,69),45)]; t0=15.0; i=0
while t0<23.5:
    c,b_=CH_[i%4]; L=1.7; g=.6+.4*min(1,i/2)
    for j_,m in enumerate(c): add(mu,strings(m,L+.3,2800,.1),t0,.13*g,(-.7,0,.7)[j_]); add(mu,strings(m+12,L+.3,4600,.1),t0,.13*g*(i>1),(.6,0,-.6)[j_])
    add(mu,low(b_,L+.1,.05),t0,.15*g)
    for q_ in range(8):
        x=t0+q_*L/8; add(send,pizz(c[(0,1,2,1,0,2,1,2)[q_]]+12,.4),x,.13,(-.5,.5)[q_%2]); add(fx,hat(50),x,.05,.3)
        if q_%4==0: add(mu,taiko(),x,.32*g); add(mu,pizz(b_,.5),x,.26)
        if q_%4==2: add(fx,hat(28),x,.10)
    t0+=L; i+=1
for q_,m,d in((15.0,74,.85),(15.85,78,.85),(16.7,79,.85),(17.55,83,.75),(18.4,86,1.7),(20.1,85,.85),(20.95,81,.85),(21.8,83,.85),(22.65,79,.85)): add(mu,strings(m,d+.4,5200,.07),q_,.20,-.15); add(send,bell(m+12,1.4),q_,.045)
add(fx,boom(2.4),18.4,.6); add(fx,cymb(),18.4,.2); add(send,shimmer(3.),18.4,.6)
for q_ in(18.35,18.45,18.6): add(fx,crackle(.4),q_,.5)
add(fx,stamp(),21.2,.25); add(send,chime(86),21.25,.08)
for j_,m in enumerate((38,50,57,62,66,69,74)): add(mu,strings(m,1.5,3600,.05),23.5,.14,(-.7,-.4,-.2,0,.2,.4,.7)[j_]); add(send,pizz(m,.8),23.5,.16)
add(mu,taiko(),23.5,.5)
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
