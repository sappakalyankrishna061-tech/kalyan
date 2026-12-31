"""Final polish of the edited New Year reel. python3 finish.py <edited 31.5 s mp4> <out mp4> [t,t,.. for stills]
Hook readable from frame one, ending spells Sugow AI and carries the gold logo. Everything else and the sound stay as they are."""
import sys,subprocess,numpy as np,os
from PIL import Image
from scipy.ndimage import gaussian_filter,zoom
H=os.path.dirname(os.path.abspath(__file__)); src,out=sys.argv[1:3]; stills=[round(float(x)*30) for x in sys.argv[3].split(',')] if len(sys.argv)>3 else None
W,HT,FPS,N=1080,1920,30,945
png=lambda k:np.asarray(Image.open(f'{H}/{k}.png').convert('RGBA')).astype(np.float32)/255
hook,hny,brand=map(png,('hook','hny','brand'))
Y,X=np.mgrid[0:HT,0:W].astype(np.float32)
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
mh=(ss(0,140,Y)*(1-ss(610,800,Y)))[...,None]                # soft zone behind the hook
mf=(ss(1462,1512,Y)*(1-ss(1880,1919,Y)*0))[...,None]          # floor under the elephant
def over(f,p,a=1.,dy=0,s=1.,cy=0):
    if a<=0: return f
    if s!=1 or dy: 
        im=Image.fromarray((p*255).astype(np.uint8)).transform((W,HT),Image.AFFINE,(1/s,0,540-540/s,0,1/s,cy-(cy+dy)/s),Image.BICUBIC); p=np.asarray(im).astype(np.float32)/255
    k=p[...,3:]*a; return f*(1-k)+p[...,:3]*k
def blur(f,s): q=f[::8,::8]; q=np.stack([gaussian_filter(q[...,c],s/8,mode='nearest') for c in range(3)],-1); q=np.stack([zoom(q[...,c],8,order=1,mode='nearest',grid_mode=True) for c in range(3)],-1); return q
outc=lambda x:1-(1-np.clip(x,0,1))**4
plate=hold=None
def frame(i,f):
    global plate,hold
    t=i/FPS
    if i<90: g=f*(1-mh)+blur(f,60)*.40*mh; return over(g,hook,1.,0,1+.035*t/3,440)
    if t<28.75: return f
    if plate is None: plate=f.copy()
    if t<31.0:
        g=f*(1-mf)+plate*mf; e=outc((t-29.0)/.45); g=over(g,hny,min(1,e*1.3) if t>29 else 0,(1-e)*40); e=outc((t-29.45)/.45); g=over(g,brand,min(1,e*1.3) if t>29.45 else 0,(1-e)*34); hold=g; return g
    u=ss(31.1,31.47,t); return hold*(1-u)+u*np.float32([1,.985,.95])
rd=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-vf','scale=in_color_matrix=bt709:in_range=tv:out_range=pc:flags=lanczos+accurate_rnd,format=rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE)
wr=None if stills else subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{HT}','-r','30','-i','-','-i',src,'-map','0:v','-map','1:a','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','medium','-crf','16','-maxrate','20M','-bufsize','30M','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:a','copy','-movflags','+faststart',out],stdin=subprocess.PIPE)
rng=np.random.default_rng(1)
for i in range(N):
    b=rd.stdout.read(W*HT*3)
    if len(b)<W*HT*3: break
    if 90<=i<862 and (not stills or i not in stills):
        if wr: wr.stdin.write(b)
        continue
    if stills and i<90 and i not in stills: continue
    f=frame(i,np.frombuffer(b,np.uint8).reshape(HT,W,3).astype(np.float32)/255); q=(np.clip(f,0,1)*255+rng.random((HT,W,1))).clip(0,255).astype(np.uint8)
    if stills and i in stills: Image.fromarray(q).save(f'{out}_{i:04d}.png')
    elif wr: wr.stdin.write(q.tobytes())
if wr: wr.stdin.close(); wr.wait()
