""""Good morning" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=28; N=int(SR*D); rng=np.random.default_rng(3)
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

X=15.75 # the window
add(fx,wind(28),0,.05,-.2); hum=T(15.6); add(fx,(np.sin(2*np.pi*60*hum)+.4*np.sin(2*np.pi*120*hum)+.2*np.sin(2*np.pi*240*hum))*np.minimum(1,hum)*np.minimum(1,(15.6-hum)/3),0,.022)
# the ward: monitor, clock, a few low notes
for q_ in np.arange(.9,7.6,1.15): t_=T(.13); add(send,np.sin(2*np.pi*988*t_)*np.sin(np.pi*t_/.13)**.5,q_,.05,.45)
for q_ in np.arange(.5,9,1.): add(fx,tick(q_%2<1),q_,.10,-.3)
add(mu,boom(3.),.3,.22)
for t0,m in((.5,57),(1.5,60),(2.5,64),(3.5,62),(4.5,57),(5.5,60),(6.5,65),(7.5,64)): add(send,piano(m,3.4),t0,.16,(-.15,.15)[int(t0)%2]); add(send,piano(m+12,2.6),t0+.5,.05,.2)
for i,(c,b_) in enumerate((((57,60,64),33),((53,57,60),29),((50,57,62),38),((52,56,59),40))):
    t0=.5+i*4 if i<3 else 12.5; d=4.6 if i<3 else 3.4
    for j_,m in enumerate(c): add(mu,strings(m,d,650+i*650,1.4),t0,.09+.055*i,(-.6,0,.6)[j_]); (i>1 and add(mu,strings(m+12,d,1500+i*700,1.2),t0,.10,(.6,0,-.6)[j_]))
    add(mu,strings(b_+12,d,500+i*150,1.),t0,.16+.04*i); add(mu,piano(b_,4.),t0,.24)
# computer keys behind the glass
for q_ in np.sort(rng.uniform(3.,9.5,46)): add(fx,tick(1)[:int(.02*SR)],q_,.09,rng.uniform(.2,.8))
# paper, faster and faster
u_=np.sort(rng.random(330)**.42); 
for q_ in 6.6+u_*(X-6.7): add(fx,flip(),q_,.09+.10*(q_-6.6)/9,rng.uniform(-.9,.9))
st=[]; q_=8.5
while q_<X-.2: st.append(q_); q_+=max(.125,.5-.375*((q_-8.5)/6.2)) if q_<14.6 else .125
SEQ=(57,60,64,69,64,60)
for i,q_ in enumerate(st): u=(q_-8.5)/7; add(send,pizz(SEQ[i%6]+(12 if i%12>5 else 0)),q_,.10+.10*u,(-.5,.5)[i%2]); (i%2==0 and add(mu,taiko(),q_,.10+.24*u))
for q_ in (7.0,10.0,10.95,11.9): add(fx,stamp(),q_,.4); add(mu,taiko(),q_,.45)
add(fx,riser(4.6),11.1,.55); w_=T(4.4); add(fx,flt(rng.standard_normal(len(w_)),[200,1500],'band')*(w_/4.4)**2,11.3,.5)
for m in(56,59,64,68,71): add(mu,strings(m+12,2.0,5000,1.7),13.8,.14)
# through the glass: a breath of nothing, then sunrise
add(fx,boom(3.4),X,1.); add(fx,cymb(),X,.30,-.2); add(fx,cymb(),X+.02,.2,.4); add(send,shimmer(5.),X,.8)
gl=T(1.6); add(fx,flt((rng.random(len(gl))>.996)*rng.standard_normal(len(gl))*6,3500,'high')*np.exp(-gl*3.2),X,.30)
CH_=[((60,64,67),36),((55,59,62),43),((57,60,64),33),((53,57,60),41),((60,64,67),36)]
for i,(c,b_) in enumerate(CH_):
    t0=X+i*2.5; d=2.5 if i<4 else 2.2; g=1 if i<4 else .9
    for j_,m in enumerate(c): add(mu,strings(m+12,d+.7,4600,.08 if i==0 else .25),t0,.21*g,(-.7,0,.7)[j_]); add(mu,strings(m,d+.7,3000,.2),t0,.15*g,(.6,0,-.6)[j_]); add(send,choir(m+12,d+.7),t0,.055*g,(-.5,0,.5)[j_])
    add(mu,low(b_+12 if b_<38 else b_,d+.2,.08),t0,.26*g); add(mu,piano(b_,3.2),t0,.26); add(mu,taiko(),t0,.55*g); add(mu,taiko(),t0+1.25,.26*g); add(mu,taiko(),t0+1.875,.18*g)
    for q_ in range(8): add(send,box(c[(0,1,2,1,2,1,2,1)[q_]]+24,1.4),t0+q_*d/8,.035,(-.6,.6)[q_%2])
MEL=((0,76,1.25),(1.25,79,1.25),(2.5,74,1.25),(3.75,71,1.25),(5,72,1.25),(6.25,76,1.25),(7.5,69,1.25),(8.75,72,1.25),(10,72,2.1))
for q_,m,d in MEL: add(mu,strings(m,d+.7,6000,.1),X+q_,.30,-.15); add(send,piano(m,2.6),X+q_,.13,.1); add(send,bell(m+12,2.),X+q_,.03)
# giant, gentle steps
for q_ in np.arange(X+.85,27.4,.85): add(fx,step(),q_,.20)
for q_ in(17.5,20.25): add(send,shimmer(2.),q_,.35)
add(fx,stamp(),23.3,.35); add(fx,cymb(),23.25,.12); add(send,chime(88),23.35,.09); add(send,chime(91),25.25,.08)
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
