""""City of 28" score + sound design + voiceover placement -> audio/mix.wav"""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=48000; D=38; N=int(SR*D); rng=np.random.default_rng(3)
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/vo_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
def flt(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x)
T=lambda d:np.arange(int(d*SR))/SR
def add(b,x,t,g=1.,pan=0.):
    i=int(t*SR); x=x[:max(0,N-i)]
    b[i:i+len(x),0]+=x*g*np.sqrt((1-pan)/2)*1.414; b[i:i+len(x),1]+=x*g*np.sqrt((1+pan)/2)*1.414
# phrase: (source in, source out, reel time)
P=[(.05,3.25,.30),(3.8,5.55,4.2),(5.86,8.45,6.6),(8.6,10.55,10.0),(10.7,13.15,14.6),(13.3,14.465,17.5),(14.47,15.59,18.75),(15.595,16.75,20.0),(16.79,18.32,21.5),(18.39,20.3,23.4),(20.28,20.92,26.0),(21.27,21.92,27.0),(22.22,22.85,28.0),(23.16,24.8,28.96),(25.05,28.24,32.2)]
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

M=29.0
def low(m,d,a=.08):  # low brass
    t=T(d); f=hz(m); e=np.minimum(1,t/a)*np.minimum(1,(d-t)/.4); br=np.clip(t/.5,0,1)
    x=sum(np.sin(2*np.pi*f*q*k*t+k)/k for q in(.998,1.002) for k in range(1,int(min(18,5000/f))+1)); return np.tanh((flt(x,500,'low')+br*.5*flt(x,[500,2200],'band'))*.7)*e*.5
def step(): t=T(1.4); n=rng.standard_normal(len(t)); return np.tanh(2.4*np.sin(2*np.pi*(33*t+16*(1-np.exp(-t*20))/20*4))*np.exp(-t*4.2))+flt(n,260,'low')*np.exp(-t*9)*1.6+flt(n,[1800,6000],'band')*np.exp(-t*16)*.05*np.minimum(1,t*60)
def shimmer(d): t=T(d); return sum(np.sin(2*np.pi*hz(m)*t+m)*(.5+.5*np.sin(t*r+m)) for m,r in((86,3.1),(90,4.3),(93,5.2),(98,6.1)))*np.sin(np.pi*t/d)**2*.25


def siren(d): t=T(d); f=620+90*np.sin(2*np.pi*.45*t); return flt(np.sin(2*np.pi*np.cumsum(f)/SR),[400,1500],'band')*np.sin(np.pi*t/d)**2
def crowd(d,b=1.): t=T(d); n=rng.standard_normal(len(t)); return (flt(n,[350,900],'band')+.7*flt(n,[1000,2600],'band'))*(.75+.25*np.sin(t*2.1)*np.sin(t*3.7))*b
def cymb(d=3.): t=T(d); return flt(rng.standard_normal(len(t)),4500,'high')*np.exp(-t*1.6)
# city air, footsteps on every beat the giant walks
add(fx,crowd(29),0,.045,-.2); add(fx,siren(5),1.2,.03,.7); add(fx,siren(4),7.5,.02,-.8)
for a,b,g in((0,3.7,1.15),(6.5,9.6,.75),(17.5,21.3,.8)):
    for q in np.arange(a,b,.5): add(fx,step(),q+.02,g,rng.uniform(-.25,.25))
add(fx,boom(3.),0,.8)
CH=[(62,65,69),(58,62,65),(55,58,62),(57,61,64)]; BS=[38,34,31,33]
for t0 in np.arange(0,26,2.):
    i=int(t0/2)%4; lv=.4+.6*t0/26
    for j,m in enumerate(CH[i]):
        add(mu,strings(m,2.6,900+t0*110,.35),t0,.20*lv,(-.6,0,.6)[j]); add(mu,pad(m,2.2,600+t0*70),t0,.09,(-.5,0,.5)[j])
        if t0>=14: add(mu,strings(m+12,2.6,3600,.3),t0,.13,(.6,0,-.6)[j])
        if t0>=20: add(send,choir(m,2.6),t0,.05,(-.5,0,.5)[j])
    add(mu,low(BS[i],2.1),t0,.34*(.6+.4*lv))
quiet=lambda t:11.4<=t<12 or 14<=t<14.5
OS=[0,0,1,0,2,0,1,2]
for i,t in enumerate(np.arange(3.8+.2,26,.125)):  # string ostinato in sixteenths
    if quiet(t): continue
    c=CH[int(t/2)%4]; add(mu,pluck(c[OS[(i//2)%8]]+(12 if i%2 else 0),.16),t,(.10,.15)[i%4==0]*(.6+.4*t/26),(-.4,.4)[i%2])
for t in np.arange(4,26,.5):
    if quiet(t): continue
    add(mu,kick(),t,.62 if t<14.5 else .8)
    if t>=6.5 and t%1==.5: add(mu,clap(),t,.22 if t<14.5 else .34)
    if t>=14.5: add(mu,hat(),t+.25,.22,.3); add(mu,hat(70),t+.125,.08,-.3); add(mu,hat(70),t+.375,.08,-.3)
for t in np.arange(0,26,2.):
    for q,g in((0,.7),(.75,.35),(1.5,.5)): 
        if not quiet(t+q): add(mu,taiko(),t+q,g*(.45+.4*t/26),rng.uniform(-.3,.3))
for i,c in enumerate((3.8,6.5,9.75,12,14.5,17.5,18.75,20,21.4,26,32)): add(fx,whoosh(),c-.3,.6,(-.35,.35)[i%2]); add(fx,boom(1.1),c+.02,.45)
# the 28 hospitals light up one after another
SC_=[74,77,81,86]
for i in range(28): add(send,bell(SC_[i%4]+12*(i//14),1.0),10.0+(i+1)*.055,.075,np.sin(i*2.4)*.7); add(fx,tick(1),10.0+(i+1)*.055,.14,np.sin(i*2.4)*.7)
add(fx,riser(2.1),9.8,.25); add(fx,cymb(),12,.12)
for i in range(3): add(fx,whoosh(.35),12.05+i*.18,.32,(.4,-.4)[i%2]); add(fx,kick(),12.3+i*.18,.35)
add(send,shimmer(1.8),14.6,.3); add(fx,cymb(),14.5,.16,.2); add(fx,riser(1.6),12.9,.3)
for q in range(3): add(fx,boom(1.4),26+q+.02,.8); add(fx,tick(1),26+q,.6); add(fx,tick(0),26.5+q,.45); add(mu,taiko(),26+q,.8); add(mu,taiko(),26.5+q,.4)
for j,m in enumerate((57,61,64,69)): add(mu,strings(m,3.1,2600,1.2),26,.2,(-.6,-.2,.2,.6)[j])
add(mu,low(33,3.0),26,.4); add(fx,riser(3),26,.6); add(fx,crowd(3)*np.linspace(.2,1,int(3*SR))**2,26,.22)
for i,t in enumerate(np.concatenate([np.arange(26,28,.25),np.arange(28,28.8,.125)])): add(mu,clap(),t,.10+.012*i)
# midnight
add(fx,boom(3.),M,1.2); add(fx,cymb(),M,.3,-.2); cw=crowd(9); add(fx,cw*np.exp(-T(9)*.35),M,.30)
tt=T(1.5); f=520+380*np.clip(tt/.18,0,1)-240*np.clip((tt-.75)/.7,0,1)+20*np.sin(2*np.pi*29*tt); ph=2*np.pi*np.cumsum(f*.8)/SR
call=flt(np.tanh(2.2*sum(np.sin(k*ph)/k**.8 for k in range(1,12))),[500,5000],'band')*np.minimum(1,tt/.05)*np.clip((1.5-tt)/.7,0,1); add(send,call,M+.75,.07,-.2)
UP=[(62,66,69),(57,61,64),(59,62,66),(55,59,62)]; UB=[38,33,35,31]
for i,t0 in enumerate(np.arange(29,37,2.)):
    i%=4
    for j,m in enumerate(UP[i]):
        for o,g in((0,.15),(12,.11)): add(mu,pad(m+o,2.15,4200),t0,g,(-.7,0,.7)[j])
        add(mu,strings(m+12,2.6,5200,.2),t0,.15,(.6,0,-.6)[j]); add(send,choir(m,2.6),t0,.06,(-.5,0,.5)[j])
    add(mu,low(UB[i],2.1),t0,.36)
    for q in range(8): add(mu,pluck(UP[i][[0,2,1,2,0,1,2,1][q]]+12),t0+q*.25,.16,(-.45,.45)[q%2])
for t in np.arange(29,36.9,.5):
    add(mu,kick(),t,.8); add(mu,hat(),t+.25,.25,.3)
    if t%1==.5: add(mu,clap(),t,.36)
    if t%2==1: add(mu,taiko(),t,.6)
for i,m in enumerate([86,90,93,98,97,93,90,85,86,90,93,98]): add(send,bell(m),M+i*.25,.10,(-.5,.5)[i%2])
for j,m in enumerate((38,50,62,66,69,74)): add(send,piano(m,2.),37.0,.18)
add(fx,boom(1.),37,.6)
for d in (29.02,29.15,29.35,29.8,30.2,30.5,30.9,31.4,32.2,33.2,34.3,35.4,36.4):
    g=1 if d<32 else .4; p=rng.uniform(-.7,.7); add(fx,boom(1.),d+.05,.28*g,p); t=T(1.3); c=flt((rng.random(len(t))>.9985)*rng.standard_normal(len(t))*8,2500,'high')*np.exp(-((t-.5)/.3)**2); add(fx,c,d+.15,.22*g,p)
ir_t=T(3.4); ir=np.stack([rng.standard_normal(len(ir_t))*np.exp(-ir_t*2.0) for _ in(0,1)],1); ir=np.stack([flt(ir[:,k],[250,6500],'band') for k in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda b,g:np.stack([fftconvolve(b[:,k],ir[:,k])[:N] for k in(0,1)],1)*g
mu=mu+wet(mu,.30)+send+wet(send,.55); fx=fx+wet(fx,.16)
env=np.abs(vo); w=int(.12*SR); env=np.convolve(env,np.ones(w)/w,'same'); duck=1-.42*np.clip(env/.12,0,1); duck=np.convolve(duck,np.ones(w)/w,'same')[:,None]
v2=np.repeat(vo[:,None],2,1); v2=v2+wet(v2,.09)
bed=mu*.52+fx*.6; bed=np.tanh(bed/np.percentile(np.abs(bed),99.3)*.8)
BG=.62
m=np.tanh((bed*duck*BG+v2*.62)*1.15); t=np.arange(N)/SR; m*=np.clip((D-t)/.7,0,1)[:,None]
wavfile.write('audio/mix.wav',SR,(m/np.abs(m).max()*.95*32767).astype(np.int16))
r=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); k=env>.05; print('vo',r(v2[k]*.62),'bed under vo',r((bed*duck*BG)[k]))
