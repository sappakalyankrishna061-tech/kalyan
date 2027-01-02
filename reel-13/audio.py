"""Score, sound design and voice for the 32 s New Year cut -> audio/mix.wav. Everything is synthesised here; 120 bpm, cuts on the grid."""
import numpy as np,subprocess
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
SR=48000; D=32; N=SR*D; rng=np.random.default_rng(8); B=.5
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
def flt(x,f,k,o=2): return sosfilt(butter(o,f,k,fs=SR,output='sos'),x,axis=0)
def add(b,x,t,g=1.,pan=0.):
    i=int(round(t*SR)); x=x[:max(0,N-i)]
    if x.ndim==1: x=np.stack([x*np.sqrt((1-pan)/2),x*np.sqrt((1+pan)/2)],1)*1.414
    b[i:i+len(x)]+=x*g
def saw(f,n,ph):  # band-limited (polyBLEP) saw
    dt=f/SR; p=(ph+dt*np.arange(n))%1; y=2*p-1; a=p<dt; u=p[a]/dt; y[a]-=u+u-u*u-1; b=p>1-dt; u=(p[b]-1)/dt; y[b]-=u*u+u+u+1; return y
def env(n,a,r): t=np.arange(n)/SR; return np.minimum(1,t/a)*np.clip((n/SR-t)/r,0,1)
def supersaw(notes,d,c0,c1=None,a=.01,r=.08):
    n=int(d*SR); y=np.zeros((n,2))
    for m in notes:
        for k,c in enumerate((-11,-7,-3,0,4,8,12)): y[:,k%2]+=saw(hz(m+c/100),n,rng.random())*(.9 if k!=3 else 1.1)
    c1=c1 or c0
    if c0==c1: y=flt(y,c0,'low')
    else: L,H=flt(y,min(c0,c1),'low'),flt(y,max(c0,c1),'low'); u=np.linspace(0,1,n)[:,None]; y=L*(1-u)+H*u if c1>c0 else H*(1-u)+L*u
    return flt(y,140,'high')*env(n,a,r)[:,None]/len(notes)*.35
def pluck(m,d=.32,c=4200,q=14): n=int(d*SR); t=T(d)[:n]; y=saw(hz(m),n,rng.random())+saw(hz(m+.09),n,rng.random())+.5*saw(hz(m+12),n,0); return (flt(y,c,'low')*np.exp(-t*q*1.6)+flt(y,c*.3,'low')*np.exp(-t*q*.6))*np.minimum(1,t*500)*.3
def bell(m,d=1.8): t=T(d); f=hz(m); return sum(a*np.sin(2*np.pi*f*r*t)*np.exp(-t*k) for r,a,k in((1,1,2.6),(2,.5,4),(3.01,.3,6),(5.4,.16,11)))*np.minimum(1,t*900)
def bass(m,d): n=int(d*SR); t=np.arange(n)/SR; y=np.sin(2*np.pi*hz(m)*t)+.45*flt(saw(hz(m),n,0)+saw(hz(m+.06),n,.4),700,'low'); return np.tanh(y*1.3)*env(n,.006,.05)*.7
def kick(): t=T(.42); return np.tanh(1.7*np.sin(2*np.pi*(49*t+115*(1-np.exp(-t*34))/34))*np.exp(-t*7.5))+flt(rng.standard_normal(len(t)),2500,'high')*np.exp(-t*260)*.25
def clap(): t=T(.32); n=rng.standard_normal(len(t)); return flt(n,[900,7500],'band')*(np.exp(-t*17)*.8+sum(np.exp(-np.abs(t-q)*420) for q in(0,.011,.022))*.6)
def hat(d=50): t=T(.16); return flt(rng.standard_normal(len(t)),8500,'high')*np.exp(-t*d)
def cym(d=2.6,k=1.8): t=T(d); return np.stack([flt(rng.standard_normal(len(t)),4500,'high') for _ in(0,1)],1)*np.exp(-t*k)[:,None]
def boom(d=2.2): t=T(d); return np.tanh(2.2*np.sin(2*np.pi*(33*t+60*(1-np.exp(-t*12))/12))*np.exp(-t*2.3))
def tom(m=43): t=T(.7); return np.tanh(2*np.sin(2*np.pi*(hz(m)*t*.9+50*(1-np.exp(-t*22))/22))*np.exp(-t*7))+flt(rng.standard_normal(len(t)),[200,1800],'band')*np.exp(-t*32)*.5
def riser(d): t=T(d); u=t/d; n=rng.standard_normal(len(t)); return (flt(n,3500,'high')*u**2*.5+flt(n,[600,2500],'band')*u**3*.4)*np.minimum(1,(d-t)*60)
def whoosh(d=.5): t=T(d); n=rng.standard_normal(len(t)); u=t/d; return (flt(n,[400,1800],'band')*(1-u)+flt(n,[1500,7000],'band')*u)*np.exp(-((u-.55)/.2)**2)
def flip(): d=rng.uniform(.10,.2); t=T(d); return flt(rng.standard_normal(len(t)),[1500,8000],'band')*np.sin(np.pi*t/d)**.6*(.4+.6*np.abs(np.sin(t*rng.uniform(90,170))))
def stamp(): t=T(.3); return np.tanh(3*np.sin(2*np.pi*(70*t+45*(1-np.exp(-t*40))/40))*np.exp(-t*17))+flt(rng.standard_normal(len(t)),[800,5000],'band')*np.exp(-t*65)*.6
pumped=np.zeros((N,2)); mu=np.zeros((N,2)); dr=np.zeros((N,2)); snd=np.zeros((N,2)); fx=np.zeros((N,2)); kicks=[]
def K(t,g=1): add(dr,kick(),t,.62*g); kicks.append((t,g))
# ---- 0-8 s: A minor, tension. The pulse opens up as the paper piles up
for i in range(31):                                    # eighth-note pulse bass
    t=i*.25; r=(33,33,29,31)[int(t//2)]; g=.30+.20*t/8; add(mu,flt(bass(r,.2)+.0,260+t*130,'low'),t,g)
for i in range(62):                                    # sixteenth-note arp, filter opening
    t=i*.125; c=((69,72,76),(69,72,76),(65,69,72),(67,71,74))[int(t//2)]; add(snd,pluck(c[(0,1,2,1)[i%4]]+(12 if i%8==6 else 0),.22,500+t*420),t,.10+.012*t,(-.5,.5)[i%2])
for k,ch in enumerate(((57,64,69,72),(57,64,69,72),(53,60,65,69),(55,62,67,71))): add(mu,supersaw(ch,2.05,400+k*350,700+k*700,.25,.1),k*2,.20+.05*k)
for t,g in((0,.8),(3,.75),(4.5,.6)): add(dr,boom(),t,g*.8); add(dr,cym(1.8,3),t,.10*g)
for t in np.arange(1,7.0,1): K(t,.62)
for t in np.arange(1.5,7.0,1): K(t,.35)
for i in range(16,60): add(dr,hat(80),i*.125,(.05,.025,.07,.025)[i%4],.25)
for t in(4.5,5.333,6.167): add(dr,tom(38),t,.6); add(fx,stamp(),t+.05,.45); add(fx,whoosh(.4),t-.14,.25)
for i in range(16): add(dr,clap(),6.0+i*.125 if i<8 else 7.0+(i-8)*.0833,.06+.016*i)
add(fx,riser(2.4),5.45,.42)
# ---- 8 s on: C major drop. C G Am F, sidechained
CH=[(60,64,67,72),(59,62,67,74),(60,64,69,72),(60,65,69,72)]; BS=[36,31,33,29]
HOOK=[(0,79),(.75,76),(1.5,79),(2,81),(2.75,79),(3.5,76), (4,74),(4.75,79),(5.5,74),(6,76),(6.75,74),(7.5,71), (8,72),(8.75,76),(9.5,79),(10,81),(10.75,79),(11.5,76), (12,77),(12.75,76),(13.5,72),(14,74),(14.75,76),(15.5,79)]
for b in range(12):
    t=8+b*2; c=CH[b%4]; r=BS[b%4]
    if t>=31: break
    brk=t==20; big=t>=22; voc=9.5<=t<22
    add(pumped,supersaw(c,2.04,5200 if big else 3000 if not brk else 900,6800 if big else 3600 if not brk else 5200),t,.95 if big else .74 if not brk else .6)
    if big: add(pumped,supersaw([m+12 for m in c[1:3]],2.04,8000),t,.35)
    for q in range(4):
        if not brk or q in(0,): K(t+q*.5,1 if not brk else .9)
        if q%2 and not brk: add(dr,clap(),t+q*.5,.30 if big else .25)
        add(dr,hat(24),t+q*.5+.25,.11 if not brk else .06,.2)
    for q in range(16): add(dr,hat(75),t+q*.125,(.035,.02,.05,.02)[q%4]*(1.4 if big else 1),(-.35,.35)[q%2])
    for q in(.25,.5,.75,1.25,1.5,1.75) if not brk else (0,): add(pumped,bass(r+(12 if q in(.75,1.75) else 0),.22 if not brk else 1.9),t+q,.62)
    if not brk: add(pumped,bass(r,.22),t,.5)
    for q in range(16): m=c[(0,2,1,3,2,1,3,2)[q%8]]+12; add(snd,pluck(m,.24,3600 if big else 2600),t+q*.125,.085 if not brk else .06,(-.6,.6)[q%2])
for rep in(0,1,2):                                      # hook: full in the open bars, soft under the voice
    for q,m in HOOK:
        t=8+rep*8+q*B
        if t>=30.9 or 20<=t<22: continue
        g=.17 if t<9.5 or t>=24.5 else .075; add(snd,bell(m,1.3),t,g,.1); add(snd,pluck(m,.45,5200,7),t,g*.9,-.1)
        if t>=25.5: add(snd,bell(m+12,1.),t,g*.4,.3)
for i in range(8): add(dr,clap(),21+i*.125,.07+.02*i)
add(fx,riser(2.),20,.32); add(fx,riser(1.),27,.26); add(fx,riser(.7),13.3,.12)
for t,g in((8,1),(14,.35),(22,.85),(25.5,.45),(28,1)): add(dr,boom(),t,.55*g); add(dr,cym(),t,.24*g)
# final chord on 31
for m in(36,48): add(mu,bass(m,.9),31,.5)
add(mu,supersaw((60,64,67,72,76),1.,7000,2500,.005,.7),31,.95); add(dr,boom(1.),31,.5); add(dr,cym(1.,3),31,.26)
for i,m in enumerate((84,88,91,96)): add(snd,bell(m),31+i*.0625,.13,(-.4,.4)[i%2])
# ---- picture sounds
for a,b,n,g in((0,3,22,.10),(3,4.5,16,.12),(4.5,7,34,.13),(7,9.3,50,.15),(18,20,30,.09),(22,22.9,24,.10)):
    for q in rng.uniform(a,b,n): add(fx,flip(),q,g*rng.uniform(.4,1.2),rng.uniform(-.85,.85))
for i,t in enumerate((9.75,10.8,11.75,12.6)): add(fx,whoosh(.38),t-.05,.22,(-.5,.5)[i%2]); add(fx,stamp(),t+.27,.26); add(snd,bell((79,84,86,91)[i],1.2),t+.3,.09)
for i,m in enumerate((79,84,88)): add(snd,bell(m,1.),16.5+i*.22,.10)
for i in range(8): add(fx,stamp(),18.4+i*.2,.13,(-.4,0,.4)[i%3])
for i in range(3): add(fx,whoosh(.35),25.5+i*.09,.2,(-.5,.5,-.5)[i]); add(fx,stamp(),25.72+i*.09,.24)
add(fx,stamp(),29.75,.3); add(snd,bell(91,1.6),29.75,.10)
# ---- voice: the original recording, plus the team line lifted from the edited reel
raw=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i','audio/vo_raw.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float)
P=[(.05,2.72,.2),(3.29,4.05,3.1),(4.48,5.2,4.55),(5.6,6.47,5.38),(6.88,7.56,6.27),(10.4,11.95,7.15),(12.41,14.56,13.98),(14.94,16.2,16.13),(16.48,18.27,18.08),(18.65,19.39,20.12),(19.75,20.49,21.12),(20.86,23.55,22.15)]
vo=np.zeros(N)
for a,b,t in P:
    x=raw[int(a*SR):int(b*SR)].copy(); f=int(.012*SR); x[:f]*=np.linspace(0,1,f); x[-f:]*=np.linspace(1,0,f); i=int(t*SR); vo[i:i+len(x)]+=x
vo=flt(vo,85,'high'); vo=vo+.25*flt(vo,3500,'high'); vo=np.tanh(vo/np.abs(vo).max()*1.9)/np.tanh(1.9)
act=lambda x:np.sqrt((x[np.convolve(np.abs(x),np.ones(2400)/2400,'same')>.05]**2).mean())
tm=wavfile.read('audio/vo_team.wav')[1].astype(float); lv=act(vo); tm=np.tanh(tm*lv/act(tm)*1.45/.9)*.9; i=int(9.75*SR); vo[i:i+len(tm)]+=tm
# ---- mix
side=np.ones(N)
for t,g in kicks:
    i=int(t*SR); u=np.arange(int(.36*SR))/SR; s=1-.72*g*np.exp(-(u/.13)**2); e=min(N,i+len(s)); side[i:e]=np.minimum(side[i:e],s[:e-i])
t_=T(2.6); ir=np.stack([flt(rng.standard_normal(len(t_))*np.exp(-t_*2.8),[300,7000],'band') for _ in(0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=lambda b,g:np.stack([fftconvolve(b[:,k],ir[:,k])[:N] for k in(0,1)],1)*g
dl=np.zeros_like(snd); 
for k,g in((1,.32),(2,.16),(3,.08)): n=int(k*.375*SR); dl[n:]+=snd[:-n][:,::-1 if k%2 else 1]*g
syn=pumped*1.0+mu+snd+dl+wet(snd,.35)+wet(pumped,.10)+wet(mu,.15)
syn=syn+1.0*flt(syn,2500,'high',1)
bed=syn*side[:,None]*.62+dr*.80+wet(dr,.05)+fx*.55+wet(fx,.10)
bed/=np.percentile(np.abs(bed),99.5); bed=np.tanh(bed*.72)*1.22
e=np.abs(vo); w=int(.10*SR); e=np.convolve(e,np.ones(w)/w,'same'); a=np.clip(e/.10,0,1); a=np.convolve(a,np.ones(w)/w,'same')[:,None]
mid=flt(bed,[500,4500],'band',1); bed=(bed-mid*.38*a)*(1-.40*a)          # make room for the voice where the voice lives
v2=np.repeat(vo[:,None],2,1); v2=v2+wet(v2,.07)
m=np.tanh((bed*.60+v2*.74)*1.1); t=np.arange(N)/SR; m*=np.clip((D-t)/.35,0,1)[:,None]
wavfile.write('audio/mix.wav',SR,(m/np.abs(m).max()*.95*32767).astype(np.int16))

r=lambda x:round(float(20*np.log10(np.sqrt((x**2).mean())+1e-9)),1); k=e>.05
for q in range(0,32,2): s=slice(q*SR,(q+2)*SR); kk=k[s]; print(q,'bed',r(bed[s]*.6),'voice',r((v2[s]*.74)[kk]) if kk.sum()>5000 else '-','bed under voice',r((bed[s]*.6)[kk]) if kk.sum()>5000 else '-')
