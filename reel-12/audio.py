""""Can AI read this?" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=23; N=int(SR*D); rng=np.random.default_rng(3)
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
# a fax machine for the hook: dial, then the warble
for k,f in enumerate((697,941,770,852)): add(fx,blip(f,.08)+blip(f*1.75,.08),.05+k*.10,.13)
t=T(1.5); w=np.sign(np.sin(2*np.pi*14*t)); mod=np.sin(2*np.pi*np.cumsum(1650+250*w)/SR)+.4*flt(rng.standard_normal(len(t)),[1100,2600],'band'); add(fx,mod*np.minimum(1,t*8)*np.minimum(1,(1.5-t)*6),.55,.07)
add(fx,stamp(),.18,.7)
CH_=[((62,65,69,72),38),((60,65,67,70),43),((62,64,67,72),36),((60,64,65,69),41)] # Dm7 Gm7 C F
def groove(a,b,full):
    q_=a; k=0
    while q_<b-1e-6:
        c,r=CH_[int((q_/2)//1)%4]; s=k%16
        if s%4==0: add(mu,kick(),q_,.62 if full else .42)
        if s in(4,12): add(fx,clap(),q_,.30 if full else .16)
        if s%2==0 or full: add(fx,hat(60 if s%4!=2 else 26),q_,.07 if s%4!=2 else .11,.25)
        if s in((0,3,6,8,11,14) if full else (0,6,8)): add(mu,bass(r+(12 if s in(3,11) else 0),.24),q_,.34)
        if s in(2,5,10,13) and full or s in(4,12) and not full:
            for j_,m in enumerate(c): add(mu,ep(m,.32),q_,.085,(-.5,-.2,.2,.5)[j_])
        q_+=.125; k+=1
groove(.0,2.375,False); groove(2.5,5.875,True)
for q_ in(2.4,3.62,4.78): add(fx,whoosh(.35),q_,.35)
for q_ in(2.6,3.85,5.0): add(fx,stamp(),q_,.5); add(fx,knock(170,.3),q_,.35)
for q_ in(2.78,4.03): add(fx,flip(),q_,.35); add(fx,flip(),q_+.13,.3)
add(fx,riser(.9),5.1,.35); add(fx,boom(1.6),6.0,.6); add(fx,cymb(),6.0,.14)
# reading: groove, letters tick across, each field lands a note higher
groove(6.0,12.875,True)
t=T(.8); add(send,np.sin(2*np.pi*np.cumsum(500*2**(t/.8*1.6))/SR)*np.sin(np.pi*t/.8),6.75,.05)
LEN=(11,14,11,20,14)
for i,f0 in enumerate((7.55,8.6,9.65,10.7,11.75)):
    add(fx,flip(),f0,.35)
    for k in range(LEN[i]): add(fx,click(),f0+.60+k*.014*1.0,.20,(k/LEN[i]-.5)*.8); (k%2==0 and add(send,blip(hz((74,76,79,81,84)[k%5]+12),.05),f0+.55+k*.016,.02))
    add(send,bell((74,77,79,81,86)[i],1.3),f0+.74,.12); add(send,bell((74,77,79,81,86)[i]+12,1.),f0+.74,.05)
# you check it: drop to almost nothing, then the press
add(fx,whoosh(.5),12.8,.4)
for q_ in(13.25,13.5,13.75,14.0,14.25): add(mu,kick(),q_,.25); add(fx,hat(60),q_+.125,.05)
for j_,m in enumerate((60,64,67,70)): add(mu,strings(m,1.5,1500,.5),13.1,.08,(-.5,-.2,.2,.5)[j_])
add(fx,click(),14.55,.9); add(fx,boom(1.8),14.55,.8); add(fx,clap(),14.55,.35); add(fx,cymb(),14.55,.18)
for i,m in enumerate((77,81,84,89)): add(send,bell(m,1.6),14.56+i*.06,.10)
groove(14.625,18.5,True)
add(fx,whoosh(.6),15.7,.4)
for q_ in np.sort(rng.uniform(16.95,18.0,46)): add(fx,flip(),q_,.13,rng.uniform(-.8,.8)); add(send,bell(int(rng.choice((77,79,81,84,86,89))),.7),q_,.022,rng.uniform(-.8,.8))
add(fx,riser(1.2),17.4,.3); add(fx,boom(2.2),18.6,.8); add(fx,cymb(),18.6,.2)
groove(18.75,22.375,True)
for q_,m in((19.0,81),(19.25,84),(19.5,89),(20.0,86),(20.5,84),(21.0,81),(21.25,84),(21.5,89)): add(send,ep(m,.5),q_,.16); add(send,bell(m,1.2),q_,.045)
add(fx,stamp(),20.9,.3)
for j_,m in enumerate((41,53,60,64,69,72)): add(mu,ep(m,.6),22.375,.16,(-.6,-.3,0,.2,.4,.6)[j_])
add(mu,kick(),22.375,.7); add(fx,clap(),22.375,.3)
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
