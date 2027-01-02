""""One heartbeat" score + sound design + voiceover placement -> audio/mix.wav"""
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

# beats: the same clock as beat(T) in line.js
def bt(t): return t/.8 if t<4.4 else (4.4/.8+(t-4.4)/.8+(t-4.4)**2*.30 if t<9.6 else (t-10.4)/.8)
g_=np.arange(0,25,1/480); b_=np.array([bt(t) for t in g_]); BEATS=[g_[i] for i in range(1,len(g_)) if np.floor(b_[i])>np.floor(b_[i-1]) and not 9.55<g_[i]<10.35]
def blip(f=1175,d=.10): t=T(d); return np.sin(2*np.pi*f*t)*np.minimum(1,t*400)*np.minimum(1,(d-t)*60)
sub=T(25); add(fx,flt(rng.standard_normal(len(sub)),[60,260],'band')*(.7+.3*np.sin(sub*.7)),0,.10); add(fx,wind(25),0,.03,.2)
for q_ in BEATS:
    hot=4.4<q_<9.6; u=np.clip((q_-4.4)/5.2,0,1) if hot else 0
    add(fx,lub(),q_-.02,.62+.25*u if q_<9.6 else .50)
    if q_<9.6: add(send,blip(1175+250*u),q_,.075+.03*u,.25)
    elif q_<17: add(send,box(88,1.8),q_,.08,.25)
# calm: one cold chord
for j_,m in enumerate((50,57,62,65)): add(mu,strings(m,5.6,900,1.8),.2,.13,(-.6,-.2,.2,.6)[j_])
for q_,m in((.8,74),(1.6,69),(2.4,77),(3.2,74)): add(send,piano(m,3.4),q_,.13,-.15)
add(mu,piano(38,5.),.1,.22)
# tangled: strings fray, notes pile up on notes
for j_,m in enumerate((50,51,57,58,62,63)): add(mu,strings(m,5.6,1500+j_*350,3.2),4.2,.13,(-.8,-.5,-.2,.2,.5,.8)[j_])
for j_,m in enumerate((74,75,80,81)): add(mu,strings(m,3.4,4200,2.6),6.4,.10,(-.7,.7,-.3,.3)[j_])
q_=4.5; k=0
while q_<9.55: u=(q_-4.5)/5; add(send,pizz(int(62+rng.integers(0,7)*2+(rng.integers(0,2)))+(12 if k%3==0 else 0),.5),q_,.07+.10*u,rng.uniform(-.8,.8)); q_+=.25-.19*u; k+=1
for q_ in(4.35,6.5,7.3,8.1,8.9): add(fx,stamp(),q_,.5); add(mu,taiko(),q_,.5); add(fx,whoosh(.4),q_-.15,.25)
add(fx,riser(3.6),5.98,.5)
for q_ in np.sort(rng.uniform(5,9.5,60)): add(fx,crackle(.12),q_,.6*(q_-4.5)/5,rng.uniform(-.8,.8))
# breath, then it comes loose
add(fx,boom(3.),10.4,1.); add(fx,cymb(),10.4,.24); add(send,shimmer(3.),10.4,.8)
for i,m in enumerate((62,66,69,74,78,81,86,90)): add(send,pluck(m,.6),10.4+i*.055,.13,(-.6,.6)[i%2]); add(send,bell(m+12,2.),10.45+i*.07,.05)
# D major, on the pulse
CH_=[((62,66,69),38),((61,64,69),45),((59,62,66),47),((59,62,67),43)]; t0=10.4; i=0
while t0<23.1:
    c,b_=CH_[i%4]; L=1.6; g=.62+.38*min(1,i/5)
    for j_,m in enumerate(c): add(mu,strings(m,L+.7,2600,.22),t0,.15*g,(-.7,0,.7)[j_]); add(mu,strings(m+12,L+.7,4600,.22),t0,.16*g*(i>1),(.6,0,-.6)[j_]); add(send,choir(m,L+.6),t0,.04*g*(i>3))
    add(mu,low(b_,L+.2,.08),t0,.17*g); add(mu,piano(b_-12 if b_>42 else b_,2.6),t0,.22)
    for q_ in range(8): add(send,box(c[(0,1,2,1,2,1,2,1)[q_]]+12,1.2),t0+q_*.2,.045,(-.55,.55)[q_%2]); (i>1 and add(fx,hat(50),t0+q_*.2,.04,.3))
    if i>1: add(mu,taiko(),t0,.34*g); add(mu,taiko(),t0+1.2,.16*g)
    t0+=L; i+=1
MEL=((10.4,74,1.6),(12.0,76,1.6),(13.6,78,1.6),(15.2,79,.8),(16.0,81,.8),(16.8,86,1.6),(18.4,85,1.6),(20.0,83,1.6),(21.6,81,1.5))
for q_,m,d in MEL: add(mu,strings(m,d+.7,5600,.12),q_,.26,-.15); add(send,piano(m,2.6),q_,.12,.1)
# 28 lights: one note each
SC=[74,76,78,81,83]
for i in range(28): add(send,box(SC[(i*2)%5]+12*((i//5)%2),1.3),13.2+i*.045,.055,np.sin(i*2.1)*.8)
for q_ in np.arange(16.3,18.3,.05): add(send,box(int(74+rng.integers(0,5)*2.4),.4),q_,.018,rng.uniform(-.8,.8))
add(fx,riser(2.4),17.6,.22); add(fx,boom(2.6),20.0,.75); add(fx,cymb(),20.0,.2); add(send,shimmer(3.5),20,.5); add(fx,stamp(),22.0,.25); add(send,chime(90),22.05,.08)
for j_,m in enumerate((38,50,57,62,66,69,74)): add(mu,strings(m,2.2,3600,.1),23.2,.13,(-.7,-.4,-.2,0,.2,.4,.7)[j_]); add(mu,piano(m,1.8),23.2,.10)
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
