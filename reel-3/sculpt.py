"""Turns the flat logo outline into a faceted solid: every point inside the outline is pushed out in z by its distance from the edge.
The side silhouette stays exactly the logo. Needs numpy, scipy, shapely -> elephant.json"""
import json,numpy as np
from shapely.geometry import Polygon,Point,LineString
from scipy.spatial import Delaunay
rng=np.random.default_rng(4)
body=[[471,71.8],[413,19],[325.8,19],[297.8,38.8],[296.5,89.8],[285.5,144],[350.8,125],[257.8,178.2],[288,91.8],[278.5,31.5],[324.5,2],[128.8,51.5],[2,216.2],[61,194.2],[48,241],[86,284],[95.5,304.5],[132.8,279],[223,278.8],[252,305],[328,272.5],[388.2,232.8],[456.8,316.8],[515.2,290.2],[515.2,257.5],[502,247],[492.2,270.8],[473,273.2],[468.8,271.2],[447.2,159.2]]
P={'body':(body,92,88,46,0),
'rearN':([[61,194.2],[18.8,344.8],[82,344.8],[95.5,304.5],[132.8,279],[150,225],[110,180]],34,40,30,46),
'foreN':([[238,255],[254.2,307.5],[244.8,344.8],[307.2,344.8],[328,272.5],[352,256],[335,205],[262,205]],34,40,30,46),
'rearF':([[158.5,290.2],[175,235],[120,235],[108,310.5],[96.2,344.8],[143,344.8]],26,32,28,-46),
'foreF':([[369,260.8],[352,215],[318,225],[340.5,279.5],[323,344.8],[368.8,344.8],[376.8,315.2]],26,32,28,-46)}
out={}
for n,(pl,D,H,sp,off) in P.items():
    g=Polygon(pl).buffer(0); pts=[]
    def ring(gg,step):
        for q in (gg.geoms if hasattr(gg,'geoms') else [gg]):
            c=list(q.exterior.coords)
            for a,b in zip(c,c[1:]):
                L=np.hypot(b[0]-a[0],b[1]-a[1]); k=max(1,int(round(L/step)))
                pts.extend([(a[0]+(b[0]-a[0])*i/k,a[1]+(b[1]-a[1])*i/k) for i in range(k)])
    ring(g,14); nb=len(pts); ring(g.buffer(-7,join_style=2),30)
    x0,y0,x1,y1=g.bounds
    for y in np.arange(y0,y1,sp):
        for x in np.arange(x0,x1,sp):
            p=(x+rng.uniform(-.33,.33)*sp+(sp/2 if int((y-y0)/sp)%2 else 0),y+rng.uniform(-.33,.33)*sp)
            if g.contains(Point(p)) and g.exterior.distance(Point(p))>20: pts.append(p)
    p=np.array(pts); d=np.array([0 if i<nb else g.exterior.distance(Point(q)) for i,q in enumerate(p)])
    u=np.clip(d/D,0,1); z=H*np.sqrt(1-(1-u)**2); z[nb:]*=rng.uniform(.975,1.02,len(z)-nb)
    if n=='body': z*=1-.35*np.clip((p[:,0]-440)/60,0,1)
    tri=[t for t in Delaunay(p).simplices if g.contains(Point(p[t].mean(0))) and g.buffer(.5).contains(Polygon(p[t]))]
    V=[];
    for s in(1,-1):
        for t in tri:
            a=[(( p[i][0]-258.5)/100,(344.8-p[i][1])/100,(s*z[i]+off)/100) for i in t]
            e=np.cross(np.subtract(a[1],a[0]),np.subtract(a[2],a[0]))
            if e[2]*s<0: a=[a[0],a[2],a[1]]
            V+=[round(float(c),4) for q in a for c in q]
    out[n]=V; print(n,len(tri))
json.dump(out,open('elephant.json','w'))
