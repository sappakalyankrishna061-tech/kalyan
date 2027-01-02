""""Snow globe" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=36; N=int(SR*D); rng=np.random.default_rng(3)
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
B=.5 # one beat
# Auld Lang Syne (traditional, public domain): (midi, beats)
V1=[(60,1),(65,1.5),(65,.5),(65,1),(69,1),(67,1.5),(65,.5),(67,1),(69,1),(65,1.5),(65,.5),(69,1),(72,1),(74,3),(74,1),(72,1.5),(69,.5),(69,1),(65,1),(67,1.5),(65,.5),(67,1),(69,1),(65,1.5),(62,.5),(62,1),(60,1),(65,4)]
C1=[(74,1),(72,1.5),(69,.5),(69,1),(65,1),(67,1.5),(65,.5),(67,1),(69,1),(65,1.5),(62,.5),(62,1),(60,1),(65,4)]
CHV=[(53,57,60),(52,55,60),(53,57,60),(53,58,62),(53,57,60),(52,55,60),(53,58,62),(53,57,60)]; BV=[41,36,41,34,41,36,34,41]
add(fx,wind(36),0,.035,-.2); add(fx,crackle(36),0,.10,.4)
for q_ in np.arange(.02,2.3,.105): add(fx,ratchet(),q_,.34*(1-.25*q_),.35)      # winding the key
add(send,shimmer(3.),.6,.35); add(fx,whoosh(1.2),.3,.35)
for i,m in enumerate((77,81,84,89,84,81)): add(send,box(m+0),1.0+i*.42,.11,(-.4,.4)[i%2])
t=5.5-B*4-B  # verse: pickup at 3.0, bar one at 3.5
for m,b in V1: add(send,box(m+24),t,.17,.12); add(send,box(m+12),t,.09,-.12); t+=b*B
for i in range(8):
    t0=3.5+i*2; c=CHV[i]
    for q_,n in enumerate((0,1,2,1,2,1,2,1)): add(send,box(c[n]+12,1.6),t0+q_*.25,.045,(-.55,.55)[q_%2])
    g=.05+.028*i
    if i>0:
        for j_,m in enumerate(c): add(mu,strings(m+12,2.7,900+i*260,.6),t0,g,(-.6,0,.6)[j_])
    if i>1: add(mu,strings(BV[i]+12,2.7,700,.6),t0,g*1.2); add(mu,piano(BV[i],3.),t0,.16); add(mu,piano(c[0]+12,2.5),t0+1,.07,-.2); add(mu,piano(c[2]+12,2.5),t0+1.5,.06,.2)
    if i>3: 
        for j_,m in enumerate(c): add(send,choir(m+12,2.6),t0,.012*(i-2),(-.5,0,.5)[j_])
# each hospital light is one note
SC_=[77,79,81,84,86]
for i in range(28): add(send,box(SC_[(i*3)%5]+12*((i//5)%2),1.4),4.5+i*.075,.05,np.sin(i*2.4)*.7)
for i in range(3): add(fx,whoosh(.5),8.1+i*.25,.16,(.4,-.4)[i%2])
for q_ in np.arange(18.2,21.7,.3325): add(fx,flt(rng.standard_normal(int(.16*SR)),[700,3800],'band')*np.exp(-T(.16)*28)*np.minimum(1,T(.16)*120),q_,.16,rng.uniform(-.2,.2))  # steps in snow
for t0 in (4,8,10.5,14,18): add(fx,boom(1.6),t0,.16)
for j_,m in enumerate((53,57,60,65)): add(mu,strings(m+12,3.,2200,.5),19.5,.17,(-.6,-.2,.2,.6)[j_]); add(send,box(m+24),19.5+j_*.25,.09); add(send,box((77,81,84,89)[j_]),20.5+j_*.25,.09)
add(mu,piano(41,3.),19.5,.2)
# the hush: ticking, the box winds down, the snow stops
for q_ in range(3): add(fx,tick(0),22+q_,.35); add(fx,tick(1),22.5+q_,.16); add(mu,taiko(),22+q_,.18+.10*q_); add(send,box((84,81,79)[q_],3.),22+q_,.2)
for j_,m in enumerate((48,55,58,64)): add(mu,strings(m+12,3.1,1700,1.6),22,.13,(-.6,-.2,.2,.6)[j_])
add(fx,riser(2.6),22.35,.30); add(send,box(98),24.5,.12)
# midnight: the whole orchestra takes the tune
add(fx,boom(3.),M,.9); add(fx,cymb(),M,.24,-.2); add(fx,cymb(),29,.12,.2); add(send,shimmer(4.),M,.5)
t=M-B
for n,(m,b) in enumerate(C1):
    if n:
        d=b*B+.35; add(mu,strings(m+12,d+.5,5200,.06),t,.34,-.2); add(mu,strings(m,d+.5,4200,.06),t,.26,.25); add(send,choir(m+12,d+.6),t,.055); add(send,box(m+24),t,.15,.1); add(send,bell(m+24),t,.045,-.1)
    t+=b*B
CC_=[(53,57,60),(52,55,60),(53,58,62),(53,57,60),(53,57,60)]; CB=[41,36,34,41,41]
for i,c in enumerate(CC_):
    t0=M+i*2; g=1. if i<4 else .75
    for j_,m in enumerate(c): add(mu,strings(m+12,2.8,3200,.15),t0,.17*g,(-.7,0,.7)[j_]); add(mu,pad(m,2.3,1500),t0,.10*g,(.5,0,-.5)[j_])
    add(mu,low(CB[i],2.2,.15),t0,.24*g); add(mu,piano(CB[i],3.),t0,.24); add(mu,taiko(),t0,.5*g); add(mu,taiko(),t0+1.5,.22*g)
    for q_ in range(8): add(send,box(c[(0,1,2,1,2,1,2,1)[q_]]+24,1.4),t0+q_*.25,.05,(-.55,.55)[q_%2])
for i,m in enumerate((89,84,81,77)): add(send,box(m),33.0+i*.5,.13,(-.3,.3)[i%2])
for j_,m in enumerate((41,53,57,60,65,69)): add(send,piano(m,2.),34.9,.13); add(send,box(m+24,1.1),34.9+j_*.03,.06)
for i,d in enumerate((25.02,25.35,25.6,26.2,26.7,27.2,27.9,28.8,29.6,30.8,32,33.2,34.5)):
    g=.8 if d<29 else .3; p=rng.uniform(-.7,.7); add(fx,boom(1.),d+.05,.16*g,p); tt=T(1.3); c=flt((rng.random(len(tt))>.9985)*rng.standard_normal(len(tt))*8,2500,'high')*np.exp(-((tt-.5)/.3)**2); add(fx,c,d+.15,.18*g,p)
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
