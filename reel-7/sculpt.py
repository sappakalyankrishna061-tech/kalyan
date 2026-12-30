"""Sculpts the elephant as one continuous solid (smooth union of ellipsoids and tapered tubes), then reduces it to clean facets.
Side view in x/y, facing +x, feet on y=0. Writes elephant.json with the rest pose, rig weights and baked occlusion.
Needs numpy, scipy, scikit-image, fast-simplification."""
import json,numpy as np,fast_simplification as fs
from skimage.measure import marching_cubes
from scipy.spatial import Delaunay
from scipy.interpolate import CubicSpline
rng=np.random.default_rng(4)
def ell(p,c,r,rz=0):
    q=p-np.array(c); c_,s_=np.cos(rz),np.sin(rz); q=np.stack([q[...,0]*c_+q[...,1]*s_,-q[...,0]*s_+q[...,1]*c_,q[...,2]],-1); r=np.array(r)
    k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/r**2,axis=-1)+1e-9; return k0*(k0-1)/k1
def cone(p,a,b,ra,rb):
    a,b=np.array(a,float),np.array(b,float); d=b-a; h=np.clip(((p-a)@d)/(d@d),0,1); return np.linalg.norm(p-a-h[...,None]*d,axis=-1)-(ra+(rb-ra)*h)
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k; return np.minimum(a,b)-h*h*k*.25
# trunk centre line, rest pose: from between the eyes to a tip just off the floor
TK=np.array([[1.62,2.42],[1.93,2.02],[2.07,1.55],[2.12,1.08],[2.20,.66],[2.42,.36]]); NS=24
_u=np.linspace(0,1,len(TK)); TC=CubicSpline(_u,TK)(np.linspace(0,1,NS+1)); TR=np.interp(np.linspace(0,1,NS+1),[0,.15,.45,.8,1],[.40,.335,.245,.175,.15])
LEGS={'rn':(-1.42,.50),'rf':(-1.42,-.50),'fn':(.52,.50),'ff':(.52,-.50)}
def trunk(p):
    d=np.full(p.shape[:-1],9.)
    for i in range(NS): d=np.minimum(d,cone(p,[*TC[i],0],[*TC[i+1],0],TR[i],TR[i+1]))
    return d
def head(p):
    m=p.copy(); m[...,2]=np.abs(m[...,2])
    d=ell(p,(1.22,2.62,0),(.60,.66,.54),-.25)
    d=smin(d,ell(m,(1.12,3.00,.20),(.40,.34,.30)),.22)          # twin domes
    d=smin(d,ell(m,(1.50,2.28,.27),(.34,.36,.22)),.20)          # cheeks / tusk roots
    d=smin(d,ell(p,(1.34,1.93,0),(.34,.20,.24),-.55),.16)       # jaw
    d=smin(d,ell(m,(1.46,2.76,.36),(.20,.09,.11),-.5),.16)      # brow
    return d
def leg(p,x,z,fore):
    if fore: q=[(x+.02,1.75,z*.86,.50),(x+.04,1.02,z,.335),(x-.02,.42,z,.275),(x+.03,.10,z,.33)]
    else: q=[(x+.10,1.75,z*.86,.60),(x+.16,1.05,z,.36),(x-.04,.52,z,.265),(x+.03,.10,z,.32)]
    d=np.full(p.shape[:-1],9.)
    for a,b in zip(q,q[1:]): d=smin(d,cone(p,a[:3],b[:3],a[3],b[3]),.10)
    return np.maximum(d,.0-p[...,1])
def body(p):
    d=ell(p,(-.55,2.06,0),(1.50,.95,.90),.05)
    d=smin(d,ell(p,(-1.35,2.14,0),(.80,.86,.76)),.30)           # rump
    d=smin(d,ell(p,(.42,2.24,0),(.72,.92,.74)),.35)             # shoulder
    d=smin(d,ell(p,(-.45,2.72,0),(1.15,.36,.42),.02),.35)       # spine
    return d
def sdf(p):
    d=smin(body(p),head(p),.30)
    for n,(x,z) in LEGS.items(): d=smin(d,leg(p,x,z,n[0]=='f'),.20)
    return smin(d,trunk(p),.16)
h=.04; lo=np.array([-2.4,-.12,-1.2]); hi=np.array([2.9,3.6,1.2]); ax=[np.arange(a,b,h) for a,b in zip(lo,hi)]
G=np.stack(np.meshgrid(*ax,indexing='ij'),-1); F=np.concatenate([sdf(g[None]) for g in G])
v,f,_,_=marching_cubes(F,0,spacing=(h,)*3); v=v+lo
v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=3400,agg=7)
v2=np.asarray(v2,float); f2=np.asarray(f2); print('body',len(f),'->',len(f2))
def grad(p,e=.02): return np.stack([sdf(p+e*np.eye(3)[i])-sdf(p-e*np.eye(3)[i]) for i in range(3)],-1)
n=grad(v2); n/=np.linalg.norm(n,axis=1)[:,None]+1e-9
t=v2[f2]; fn=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); flip=(fn*n[f2].mean(1)).sum(1)<0; f2[flip]=f2[flip][:,::-1]
ao=np.ones(len(v2))
for s,w in((.10,.30),(.25,.35),(.55,.35)): ao-=w*np.clip(1-sdf(v2+n*s)/s,0,1)
ao=np.clip(ao,.12,1)
ST=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
# rig: trunk parameter s (0..1) with weight, one weight per leg
seg=TC[1:]-TC[:-1]; L=np.linalg.norm(seg,axis=1)
def param(q):
    best=np.full(len(q),9.); s=np.zeros(len(q))
    for i in range(NS):
        u=((q-TC[i])@seg[i])/L[i]**2; u=np.clip(u,0 if i else -9,1 if i<NS-1 else 9); d=np.linalg.norm(q-TC[i]-u[:,None]*seg[i],axis=1); m=d<best-1e-9; best[m]=d[m]; s[m]=(i+u[m])/NS
    return s
ts=param(v2[:,:2]); tw=ST(.02,.10,sdf(v2)*0+np.minimum(head(v2),body(v2))-trunk(v2)+.06)*(v2[:,0]>1.5)
lw=[]
for k,(x,z) in LEGS.items():
    o=leg(v2,x,z,k[0]=='f'); r=np.min([leg(v2,a,b,q[0]=='f') for q,(a,b) in LEGS.items() if q!=k],0); lw.append((1-ST(1.0,1.75,v2[:,1]))*(o<r)*(np.abs(v2[:,0]-x)<.75)*(tw<.01))
R=lambda a,d=4:[round(float(x),d) for x in np.ravel(a)]
out={'body':{'v':R(v2),'f':[int(i) for i in f2.ravel()],'ao':R(ao,3),'ts':R(np.where(tw>0,ts,0),4),'tw':R(tw,3),'lw':R(np.array(lw).T,3)},'trunk':R(TC),'legs':{k:[x,z] for k,(x,z) in LEGS.items()}}
def surf(o,d,far=1.5):
    o=np.array(o,float); d=np.array(d,float); d/=np.linalg.norm(d); t=np.linspace(far,0,1500); q=o+t[:,None]*d; i=np.argmax(sdf(q)<0); n=grad(q[i][None])[0]; return R(q[i])+R(n/np.linalg.norm(n))
out['eye']=surf((1.56,2.60,0),(.25,0,1)); out['hinge']=surf((.92,2.62,0),(0,0,1)); out['tail']=surf((-1.2,2.55,0),(-1,.05,0))
out['nails']={k:[surf((x+.02,.10,z),(np.cos(a),0,np.sin(a))) for a in((-.95,-.32,.32,.95))] for k,(x,z) in LEGS.items()}
# ear: a fan, hinged on x=0, spreading to -x; ruffled and cupped
E=np.array([[0,.34],[-.20,.50],[-.52,.56],[-.86,.50],[-1.09,.30],[-1.17,.02],[-1.06,-.28],[-.86,-.62],[-.60,-.92],[-.36,-1.06],[-.20,-.92],[-.10,-.55],[0,-.20]])
from numpy import linspace
cs=CubicSpline(np.arange(len(E)),E); o=cs(np.linspace(0,len(E)-1,40)); o=np.vstack([o,[[0,-.06],[0,.07],[0,.20]]])
from matplotlib.path import Path
pa=Path(o); pts=list(o)
for y in np.arange(-1.05,.85,.17):
    for x in np.arange(-1.15,0,.17):
        q=np.array([x+rng.uniform(-.05,.05),y+rng.uniform(-.05,.05)])
        if pa.contains_point(q) and np.min(np.linalg.norm(o-q,axis=1))>.09: pts.append(q)
pts=np.array(pts); r=np.hypot(pts[:,0],pts[:,1]); a=np.arctan2(pts[:,1],-pts[:,0]); edge=np.min(np.linalg.norm(pts[:,None]-o[None],axis=2),1)
zz=.16*np.sin(np.clip(-pts[:,0]/1.16,0,1)*2.6)+.045*np.sin(a*7+.6)*np.clip(r/1.0,0,1)**2
T=[q for q in Delaunay(pts).simplices if pa.contains_point(pts[q].mean(0))]
P3=np.c_[pts,zz]; th=.035*np.clip(edge/.12,0.15,1)+.012; nb=len(P3); V=np.vstack([P3+np.c_[0*th,0*th,th],P3-np.c_[0*th,0*th,th]]); Fc=[]
for q in T:
    q=list(q); 
    A,B=pts[q[1]]-pts[q[0]],pts[q[2]]-pts[q[0]]
    if A[0]*B[1]-A[1]*B[0]<0: q=q[::-1]
    Fc+=q+[i+nb for i in q[::-1]]
m=len(o)
for i in range(m): j=(i+1)%m; Fc+=[i,i+nb,j,j,i+nb,j+nb]
eao=np.clip(.45+.55*np.clip(-pts[:,0]/.45,0,1),0,1); out['ear']={'v':R(V),'f':[int(i) for i in Fc],'ao':R(np.r_[eao,eao*.8],3)}; print('ear',len(Fc)//3)
json.dump(out,open('elephant.json','w'),separators=(',',':'))
