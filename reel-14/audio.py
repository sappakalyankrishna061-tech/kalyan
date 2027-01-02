""""Can AI clear this stack?" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=27; N=int(SR*D); rng=np.random.default_rng(3)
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

# 120 bpm, one beat = .5 s; cuts sit on or near the beat, effects follow fax.js
def knock(f,d=.35): t=T(d); return (np.sin(2*np.pi*f*t*(1+.25*np.exp(-t*60)))*np.exp(-t*(9+f/40))+.35*flt(rng.standard_normal(len(t)),[f*2,min(f*9,9000)],'band')*np.exp(-t*70))*np.minimum(1,t*1500)
def bass(m,d=.3): t=T(d); f=hz(m); return np.tanh(1.8*flt(saw(f,t),[30,520+900],'band')*np.exp(-t*5)+.9*np.sin(2*np.pi*f*t))*np.minimum(1,t*300)*np.minimum(1,(d-t)*40)
def ep(m,d=.35): t=T(d); f=hz(m); return (np.sin(2*np.pi*f*t+1.6*np.exp(-t*9)*np.sin(2*np.pi*f*2*t))+.25*np.sin(2*np.pi*f*4*t)*np.exp(-t*20))*np.exp(-t*7)*np.minimum(1,t*500)*np.minimum(1,(d-t)*40)
def blip(f,d=.09): t=T(d); return np.sin(2*np.pi*f*t)*np.minimum(1,t*600)*np.minimum(1,(d-t)*60)
def click(): t=T(.04); return flt(rng.standard_normal(len(t)),[1500,7000],'band')*np.exp(-t*190)
# evening: one piano, a clock
def tk(hi=0): t=T(.06); return (np.sin(2*np.pi*(2900 if hi else 2100)*t)+flt(rng.standard_normal(len(t)),3500,'high')*.5)*np.exp(-t*120)
add(fx,wind(27),0,.015,.1)
for k,q_ in enumerate(np.arange(.1,3.1,.5)): add(fx,tk(k%2),q_,.16,.2)
for q_,m in((0.,62),(.5,69),(1.,74),(1.5,77),(2.,76),(2.5,72)): add(send,piano(m,3.),q_,.17,-.1)
add(mu,piano(38,4.),0,.24); add(mu,piano(50,4.),0,.14)
for j_,m in enumerate((50,57,62,65)): add(mu,strings(m,3.4,1300,1.),0,.09,(-.6,-.2,.2,.6)[j_])
# the hands spin, the paper comes down
add(fx,riser(1.3),3.1,.4)
q_=3.1; k=0
while q_<4.4: add(fx,tk(k%2),q_,.22,.2); q_+=.02+.10*abs(q_-3.75); k+=1
add(fx,boom(2.),4.4,.5)
for k in range(44): add(fx,flip(),3.8+k*.046,.22+.10*rng.random(),rng.uniform(-.8,.8))
for j_,m in enumerate((46,53,58,61,64)): add(mu,strings(m,3.2,1900,1.2),3.3,.12,(-.7,-.3,0,.3,.7)[j_])
for q_ in np.arange(4.4,6.3,.4): add(fx,lub(),q_,.5)
for i,q_ in enumerate((6.4,7.,7.6,8.2)): add(fx,stamp(),q_,.75); add(mu,taiko(),q_,.7); add(mu,bass(38-i%2,.4),q_,.4); add(fx,whoosh(.3),q_-.12,.3); [add(mu,ep(m,.4),q_,.10) for m in(62,65,68+i)]
# quiet, then the light comes on
add(fx,cymb(),8.8,.10); add(send,shimmer(2.5),9.2,.5); t=T(1.5); add(send,np.sin(2*np.pi*np.cumsum(300*2**(t/1.5*2))/SR)*np.sin(np.pi*t/1.5),9.5,.05)
for j_,m in enumerate((50,57,62,66)): add(mu,strings(m,3.,1700,1.),8.8,.10,(-.6,-.2,.2,.6)[j_])
CH_=[((62,66,69,73),38),((59,62,66,69),47),((62,67,71,74),43),((61,64,69,71),45)]
def groove(a,b,lv):
    q_=a; k=0
    while q_<b-1e-6:
        c,r_=CH_[int((q_-a)/1.6)%4]; s=k%8
        if s%4==0: add(mu,kick(),q_,.5*lv)
        if s==4: add(fx,clap(),q_,.22*lv)
        add(fx,hat(60 if s%2==0 else 30),q_,.06*lv,.25)
        if s in(0,3,6): add(mu,bass(r_,.3),q_,.30*lv)
        add(send,ep(c[(0,2,1,3,2,1,3,2)[s]]+12,.35),q_,.07*lv,(-.5,.5)[s%2])
        if s==0: [add(mu,strings(m,1.9,2200+1400*lv,.1),q_,.08*lv,(-.6,-.2,.2,.6)[j]) for j,m in enumerate(c)]
        q_+=.2; k+=1
groove(10.6,14.55,.75)
for i,q_ in enumerate((11.55,12.35,13.15)): add(send,bell((78,81,85)[i],1.4),q_,.14); add(fx,knock(420,.2),q_,.3)
# pages leave the pile and go in
for i in range(150): q_=9.6+(20.3-9.6)*(1-(i+.5)/150); i%2 or add(fx,flip(),q_,.10,.5); i%5 or add(fx,click(),q_+.7,.14,.3)
# she decides
for q_ in(14.6,14.95,15.3): add(mu,kick(),q_,.25)
add(fx,click(),15.75,.9); add(fx,boom(1.6),15.75,.7); add(fx,cymb(),15.75,.14)
for i,m in enumerate((74,78,81,86)): add(send,bell(m,1.6),15.76+i*.06,.11)
groove(15.8,20.35,1.)
SC=(74,76,78,81,83)
for i in range(28): add(send,box(SC[(i*2)%5]+12*((i//5)%2),1.2),17.5+i*.05,.05,np.sin(i*2.1)*.8)
# morning
add(fx,riser(1.8),19.1,.35); add(fx,boom(2.6),20.9,.8); add(fx,cymb(),20.9,.2); add(send,shimmer(3.2),20.4,.6)
for j_,m in enumerate((38,50,57,62,66,69,74,78)): add(mu,strings(m,2.9,4200,.5),20.4,.12,(-.7,-.5,-.3,-.1,.1,.3,.5,.7)[j_])
for q_,m in((20.95,81),(21.3,83),(21.7,86),(22.1,90),(22.7,88)): add(send,piano(m,2.5),q_,.17,-.1); add(send,bell(m,1.4),q_,.04)
add(fx,whoosh(.9),22.5,.45); add(fx,stamp(),23.5,.5)
groove(23.5,26.3,.9)
for q_,m in((23.5,86),(24.1,85),(24.7,81),(25.3,83),(25.9,86)): add(mu,strings(m,.9,5200,.06),q_,.17,-.1); add(send,bell(m,1.2),q_,.05)
add(fx,stamp(),25.0,.25)
for j_,m in enumerate((38,50,57,62,66,69,74)): add(mu,piano(m,1.2),26.3,.16,(-.6,-.4,-.2,0,.2,.4,.6)[j_])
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
