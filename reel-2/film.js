// "One heartbeat": a single unbroken shot told by one cloud of light points that keeps re-forming.
import * as THREE from 'three';
import {feature,mesh} from './node_modules/topojson-client/src/index.js';
const W=1080,H=1920,DUR=34.5,cv=document.getElementById('c'),ctx=cv.getContext('2d');
await Promise.all(['50px IS','italic 50px IS','600 50px IT','800 50px IT'].map(f=>document.fonts.load(f)));
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.283*rnd());
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(x*6-15)+10)},mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-cl(x),4);
const GOLD=[1,.66,.3],WARM=[1,.82,.58],TEAL=[.25,.85,1],WHT=[1,.96,.9],ROSE=[1,.16,.13],DEEP=[.65,.03,.08];
const N=60000;
const F=()=>({p:new Float32Array(N*3),c:new Float32Array(N*3),s:new Float32Array(N)});
const put=(f,i,x,y,z,c,b,s)=>{f.p[i*3]=x;f.p[i*3+1]=y;f.p[i*3+2]=z;f.c[i*3]=c[0]*b;f.c[i*3+1]=c[1]*b;f.c[i*3+2]=c[2]*b;f.s[i]=s};
const img=async s=>{try{const r=await fetch(s);if(!r.ok)return null;const i=new Image();i.src=s;await i.decode();return i}catch{return null}};
const BRAND=await img('logos/sugow-ai.png');
// ---- 1 heartbeat line
const SP=2.7,hx=t=>(t-3.25)*SP; // light head; first beat lands on the word "heartbeat"
const B1=hx(3.2),B2=hx(5.3);
const wave=x=>{let y=0;for(const b of[B1,B2]){const v=(x-b)/.95;y+=.16*Math.exp(-(((v+.55)/.11)**2))-.22*Math.exp(-(((v+.13)/.035)**2))+1.75*Math.exp(-((v/.045)**2))-.6*Math.exp(-(((v-.12)/.045)**2))+.3*Math.exp(-(((v-.55)/.14)**2))}return y};
const ecg=F();{const xs=[];let x=-9;while(xs.length<9000){const d=.0026;const s=Math.hypot(1,(wave(x+.001)-wave(x))/.001);xs.push(x);x+=.0145/Math.min(s,16)*1.0;if(x>9)x=-9+rnd()*.01}
 for(let i=0;i<N;i++){const X=xs[i%xs.length]+gs()*.002,r=i<30000?.008:.05*Math.pow(rnd(),2)*3;put(ecg,i,X,wave(X)+gs()*r,gs()*r,i<30000?WHT:GOLD,i<30000?.55:.16,i<30000?1:.8)}}
// ---- 2 city
const city=F();const TR=5000;{const bl=[];for(let gx=-7;gx<=7;gx++)for(let gz=-11;gz<=7;gz++){if(gx==0&&gz==0||(gx==0&&gz>0))continue;const d=Math.hypot(gx,gz*.7);const h=.35+Math.pow(rnd(),2.2)*3.0*Math.exp(-d*.09)+rnd()*.5;bl.push({x:gx*1.15,z:gz*1.15,w:.36+rnd()*.12,d:.36+rnd()*.12,h,l:.3+rnd()*.5,t:rnd()<.13?TEAL:rnd()<.5?GOLD:WARM})}
 const HO={x:0,z:0,w:.62,d:.42,h:2.5,l:.95,t:TEAL,H:1};const A=bl.reduce((s,b)=>s+b.h*(b.w+b.d),0);let i=TR;
 const face=(b,n)=>{for(let k=0;k<n&&i<N;k++,i++){const f=rnd()*4|0,u=(Math.floor(rnd()*9)+.5)/9*2-1,v=(Math.floor(rnd()*b.h*9)+.6)/(b.h*9)*b.h;const lit=((Math.floor((u+1)*4.5)*7+Math.floor(v*9)*13+f*5+(b.x*31|0))*2654435761>>>0)/4294967296<b.l;const x=f<2?b.x+u*b.w:b.x+(f==2?-b.w:b.w),z=f<2?b.z+(f?b.d:-b.d):b.z+u*b.d;const e=rnd()<.12;put(city,i,e?b.x+(rnd()<.5?-1:1)*b.w:x+gs()*.006,e?rnd()*b.h:v+gs()*.008,e?b.z+(rnd()<.5?-1:1)*b.d:z+gs()*.006,b.t,lit?(b.H?.8:.95):.04,b.H?1.0:1.15)}};
 for(let k=0;k<1500;k++,i++){const p=rnd();let x,y;if(p<.4){x=-.24;y=rnd()*.8}else if(p<.8){x=.24;y=rnd()*.8}else{x=(rnd()-.5)*.48;y=.4}put(city,i,x+gs()*.018,2.68+y,.42+gs()*.012,ROSE,1.1,1.1)}
 face(HO,7500);const R=N-i;for(const b of bl)face(b,Math.ceil(R*b.h*(b.w+b.d)/A));
 for(let k=0;k<TR;k++)put(city,k,0,0,0,k%2?[1,.25,.12]:WARM,.55,.9)}
const lane=[...Array(TR)].map((_,k)=>({v:rnd()<.5,g:(Math.floor(rnd()*18)-10+.5)*1.15,o:rnd()*26,s:.8+rnd()*1.2}));
// ---- 3 America
const us=await (await fetch('node_modules/us-atlas/counties-albers-10m.json')).json();
const nat=feature(us,us.objects.nation).features[0].geometry,P2=new Path2D();for(const g of nat.type=='Polygon'?[nat.coordinates]:nat.coordinates)for(const r of g)r.forEach(([x,y],i)=>P2[i?'lineTo':'moveTo'](x,y));
const inside=(x,y)=>ctx.isPointInPath(P2,x,y),MX=x=>(x-487)/975*9.6,MZ=y=>(y-300)/975*9.6;
const cen=feature(us,us.objects.counties).features.map(f=>{let r=f.geometry.type=='Polygon'?f.geometry.coordinates[0]:f.geometry.coordinates.reduce((a,b)=>b[0].length>a.length?b[0]:a,[]);return[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length]});
const usa=F(),NB=28,BM=4200,AR=9000;const sites=[];{let g=0;while(sites.length<NB&&g++<9999){const c=cen[rnd()*cen.length|0];if(inside(...c)&&!(c[0]<230&&c[1]>440)&&sites.every(s=>Math.hypot(s[0]-c[0],s[1]-c[1])>74))sites.push(c)}
 const bright=cen.filter(()=>rnd()<.07);let i=BM+AR;const seg=[];const bor=mesh(us,us.objects.states).coordinates;for(const l of bor)for(let k=1;k<l.length;k++)seg.push([l[k-1],l[k],Math.hypot(l[k][0]-l[k-1][0],l[k][1]-l[k-1][1])]);
 const cum=[];let T=0;for(const s of seg)cum.push(T+=s[2]);const pick=()=>{const r=rnd()*T;let a=0,b=cum.length-1;while(a<b){const m=a+b>>1;cum[m]<r?a=m+1:b=m}return seg[a]};
 for(;i<N;i++){const q=rnd();let x,y,b=.2,s=.7,c=GOLD;if(q<.24){const[a,e]=pick(),u=rnd();x=mix(a[0],e[0],u);y=mix(a[1],e[1],u);b=.16;c=TEAL;s=.6}else{do{const cl0=q<.5?bright:cen,k=cl0[rnd()*cl0.length|0],r=q<.5?3.2:7;x=k[0]+gs()*r;y=k[1]+gs()*r}while(!inside(x,y));if(q<.5){b=.75;c=WARM;s=.95}}put(usa,i,MX(x),gs()*.006,MZ(y),c,b,s)}
 for(let k=0;k<BM;k++){const s=sites[k%NB],u=Math.pow(rnd(),1.3);put(usa,k,MX(s[0])+gs()*.010,u,MZ(s[1])+gs()*.010,k%3?TEAL:WHT,2.4*(1.08-u),1.5)}
 for(let k=0;k<AR;k++)put(usa,BM+k,0,0,0,GOLD,.9,.95)}
const arcs=[...Array(NB)].map((_,i)=>[sites[i],sites[(i*11+5)%NB]]).filter(a=>a[0]!==a[1]);const au=[...Array(AR)].map(()=>rnd());
// ---- 4 heart
const heart=F();{const f=(x,y,z)=>{const a=x*x+2.25*y*y+z*z-1;return a*a*a-x*x*z*z*z-.1125*y*y*z*z*z};for(let i=0;i<N;i++){const v=[gs(),gs(),gs()],l=Math.hypot(...v);v.forEach((_,k)=>v[k]/=l);let a=0,b=1.6;for(let k=0;k<22;k++){const m=(a+b)/2;f(v[0]*m,v[1]*m,v[2]*m)<0?a=m:b=m}const sh=i%5?1-Math.abs(gs())*.012:Math.cbrt(rnd());const x=v[0]*a*sh,y=v[1]*a*sh,z=v[2]*a*sh;const q=rnd(),L=Math.hypot(x,y,z),lt=Math.max(0,(-x*.55+z*.62-y*.56)/L),rim=Math.pow(1-Math.abs(y/L),3);put(heart,i,x*1.7,z*1.7,-y*1.7,q<.05+lt*lt*.22?WHT:q<.5+lt*.3?ROSE:DEEP,(i%5?1:.3)*(.07+.55*lt*lt*lt+.34*rim),.95)}}
// ---- 5 numerals
const year=F();{const c=document.createElement('canvas');c.width=900;c.height=1200;const x=c.getContext('2d',{willReadFrequently:true});x.font='800 640px IT';x.textAlign='center';x.letterSpacing='-24px';x.fillText('20',440,540);x.fillText('27',440,1060);const d=x.getImageData(0,0,900,1200).data;const on=(a,b)=>a>=0&&b>=0&&a<900&&b<1200&&d[((b|0)*900+(a|0))*4+3]>128;
 for(let i=0;i<N;i++){let a,b;do{a=rnd()*900;b=rnd()*1200}while(!on(a,b));const e=!on(a-9,b)||!on(a+9,b)||!on(a,b-9)||!on(a,b+9);const lo=b>570;put(year,i,(a-440)/900*4.3,(600-b)/900*4.3,(rnd()-.5)*.42,e?WHT:lo?mixc(ROSE,GOLD,rnd()*.6):mixc(GOLD,WARM,rnd()),e?.75:.34,e?1:.9)}}
// ---- 6 the Sugow AI elephant
const EW=4.1,EY=1.75,ele=F();{const c=document.createElement('canvas'),w=c.width=BRAND.width,h=c.height=BRAND.height,x=c.getContext('2d',{willReadFrequently:true});x.drawImage(BRAND,0,0);const d=x.getImageData(0,0,w,h).data;for(let i=0;i<N;i++){let a,b,o;do{a=rnd()*w|0;b=rnd()*h|0;o=(b*w+a)*4}while(d[o+3]<200);put(ele,i,(a/w-.5)*EW,EY+(.5-b/h)*EW*h/w,(rnd()-.5)*.12,[Math.pow(d[o]/255,2.2),Math.pow(d[o+1]/255,2.2),Math.pow(d[o+2]/255,2.2)],.62,.9)}}
function mixc(a,b,k){return a.map((v,i)=>mix(v,b[i],k))}
const J=new Float32Array(N*4);for(let i=0;i<N;i++){const v=[gs(),gs(),gs()],l=Math.hypot(...v);J[i*4]=v[0]/l;J[i*4+1]=v[1]/l;J[i*4+2]=v[2]/l;J[i*4+3]=rnd()}
// ---- extras: dust + fireworks
const ND=1100,BU=[[25.45,-2.0,3.0,-2],[25.7,2.2,3.6,-3],[25.95,.2,-2.4,-3],[26.25,-2.4,-1,-3],[26.5,2.4,.6,-4],[27,-.6,4.4,-5],[27.7,2.5,1.2,-3.5],[28.4,-2.6,4.2,-5],[29.1,1.6,4.6,-4.5],[29.8,-2.0,3.0,-4],[30.5,2.2,3.8,-5],[31.2,-.4,4.8,-5],[32.0,-2.4,4.4,-5],[32.8,2.2,4.6,-5]],BP=170,TL=9,NF=BU.length*BP*TL,NT=N+ND+NF;
const dust=[...Array(ND)].map(()=>[rnd(),rnd(),rnd(),rnd()]);const fw=[...Array(BU.length*BP)].map(()=>{const v=[gs(),gs(),gs()],l=Math.hypot(...v)/(.75+rnd()*.35);return[...v.map(q=>q/l),rnd()]});
const geo=new THREE.BufferGeometry(),P=new Float32Array(NT*3),C=new Float32Array(NT*3),S=new Float32Array(NT);
geo.setAttribute('position',new THREE.BufferAttribute(P,3));geo.setAttribute('color',new THREE.BufferAttribute(C,3));geo.setAttribute('sz',new THREE.BufferAttribute(S,1));
const mat=new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{foc:{value:6},ap:{value:1},mir:{value:0},fl:{value:-1}},
 vertexShader:`attribute vec3 color;attribute float sz;uniform float foc,ap,mir,fl;varying vec3 c;varying float soft;void main(){vec3 p=position;float k=1.;if(mir>.5){k=.22*exp(-max(p.y-fl,0.)*.55);p.y=2.*fl-p.y;}vec4 v=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;float d=max(-v.z,.05);float b=sz*26./d;b=clamp(b,1.5,9.);float co=ap*abs(d-foc)/d*16.;if(mir>.5)co+=5.;float s=min(b+co,64.);gl_PointSize=s;c=color*k*b*b/(s*s)*(1.+co*.07)*smoothstep(.1,.8,d);soft=clamp(co/12.,0.,1.);if(sz<=0.)gl_Position=vec4(2.);}`,
 fragmentShader:`varying vec3 c;varying float soft;void main(){float r=length(gl_PointCoord-.5)*2.;float g=mix(exp(-r*r*3.2)-.04,smoothstep(1.,.82,r)*(.55+.45*r),soft);if(r>1.)discard;gl_FragColor=vec4(c*max(g,0.)*3.3,1.);}`});
const pts=new THREE.Points(geo,mat);pts.frustumCulled=false;const sc=new THREE.Scene();sc.add(pts);const cam=new THREE.PerspectiveCamera(40,W/H,.05,200);
const R=new THREE.WebGLRenderer({preserveDrawingBuffer:true});R.setSize(W,H,false);R.autoClear=false;R.setPixelRatio(1);R.outputColorSpace=THREE.LinearSRGBColorSpace;
const rt=(w,h)=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,depthBuffer:false}),M0=rt(W,H),Q=[[270,480],[90,160]].map(([w,h])=>[rt(w,h),rt(w,h),w,h]);
const qv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',sm=(f,un)=>new THREE.ShaderMaterial({vertexShader:qv,fragmentShader:f,uniforms:un,depthTest:false});
const blur=sm(`varying vec2 u;uniform sampler2D m;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float g=exp(-float(i*i)/18.);s+=min(texture2D(m,u+d*float(i)).rgb,vec3(6.))*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{m:{value:null},d:{value:new THREE.Vector2()}});
const comp=sm(`varying vec2 u;uniform sampler2D m,a,b;uniform float t,fl,ex;uniform vec3 tint;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t*3.7)*43758.5453);}
 void main(){vec2 q=u-.5;float r=dot(q,q);vec3 c;c.r=texture2D(m,u+q*r*.010).r;c.g=texture2D(m,u).g;c.b=texture2D(m,u-q*r*.010).b;
 vec3 st=vec3(0.);for(int i=-9;i<=9;i++){float x=float(i)/9.;st+=max(texture2D(b,u+vec2(x*.42,0.)).rgb-.05,0.)*(1.-abs(x));}
 c+=texture2D(a,u).rgb*.75+texture2D(b,u).rgb*.95+st*vec3(.35,.6,1.)*.035;c*=ex;
 vec3 bg=mix(vec3(.0015,.003,.008),tint,smoothstep(1.1,.0,length(q*vec2(1.,.8)-vec2(0.,-.02))*1.9));c+=bg;c+=fl*vec3(1.6,1.05,.6)*exp(-dot(q*vec2(1.,1.5),q*vec2(1.,1.5))*7.);
 c=1.-exp(-c*1.35);c=mix(c,c*c*(3.-2.*c),.45);c=max(mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.38),0.);c=pow(c,vec3(1./2.05));c*=1.-r*.85;c+=(h(gl_FragCoord.xy)-.5)*.028;gl_FragColor=vec4(c,1.);}`,{m:{value:M0.texture},a:{value:Q[0][0].texture},b:{value:Q[1][0].texture},t:{value:0},fl:{value:0},ex:{value:1},tint:{value:new THREE.Vector3()}});
const qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),blur),qs=new THREE.Scene();qs.add(qm);qm.frustumCulled=false;const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const pass=(mt,to)=>{qm.material=mt;R.setRenderTarget(to);R.render(qs,oc)};
// ---- camera keys: time, position, look-at, focus offset, aperture
const K=[[0,hx(0)+.9,.3,4.4,hx(0)+.1,.15,0,.7],[1.6,hx(1.6)+.7,.3,4.8,hx(1.6),.25,0,.7],[3.3,hx(3.3)-.6,.7,7.4,hx(3.3)-.35,.82,0,.45],[4.6,hx(4.6)-.8,.6,7.6,hx(4.6)-.5,.75,0,.45],[5.5,hx(5.5)-.75,.7,8,hx(5.5)-.55,.85,0,.45],[6.6,1.7,.9,7.0,.2,2.2,0,.35],[8.0,-1.9,2.2,7.2,0,2.6,-1,.3],[9.2,-2.0,7,9.6,0,.6,-2,.25],[11.4,-1.0,16.8,16.0,0,0,-.6,.15],[13.2,1.4,11.4,20.6,.0,1.0,0,.25],[15.4,2.4,10,21,0,1.3,0,.25],[19.4,-1,13,20.5,0,.4,0,.25],[21.6,-1.6,1.1,13.2,0,1.0,0,.3],[24.6,1.0,.7,12.2,0,1.05,0,.35],[25.4,.8,.5,12.2,0,.95,0,.3],[27.2,-1.1,.0,13,0,.5,0,.25],[30,.25,.1,13.2,0,.2,0,.25],[34.5,-.25,.15,13.0,0,.2,0,.25]];
function camAt(T){let i=0;while(i<K.length-2&&K[i+1][0]<T)i++;const a=K[Math.max(i-1,0)],b=K[i],c=K[i+1],d=K[Math.min(i+2,K.length-1)],h=c[0]-b[0],u=cl((T-b[0])/h),r=[];for(let k=1;k<8;k++){const m0=(c[k]-a[k])/Math.max(c[0]-a[0],.01)*h*.8,m1=(d[k]-b[k])/Math.max(d[0]-b[0],.01)*h*.8,u2=u*u,u3=u2*u;r.push((2*u3-3*u2+1)*b[k]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[k]+(u3-u2)*m1)}return r}
const beatAt=T=>{let v=0;for(const b of[21.2,22.2,23.1,23.9,24.55,25])for(const[o,g]of[[0,1],[.24,.6]]){const d=T-b-o;if(d>0)v+=g*Math.exp(-d*8)}return v};
const tmp=[0,0,0];
function at(k,i,T){ // live position / brightness of formation k
 const j=i*3;if(k==0){const X=ecg.p[j],h=hx(T);tmp[0]=X;tmp[1]=ecg.p[j+1];tmp[2]=ecg.p[j+2];return X>h?0:(.22+1.5*Math.exp(-(h-X)*1.5))*(1+3*Math.exp(-(h-X)*14))}
 if(k==1){if(i<TR){const l=lane[i],q=((l.o+T*l.s*(i%2?1:-1))%26+26)%26-13;tmp[0]=l.v?l.g+(i%2?.09:-.09):q;tmp[2]=l.v?q-2:l.g+(i%2?.09:-.09);tmp[1]=.02;return 1}
  const x=city.p[j],y=city.p[j+1],z=city.p[j+2];tmp[0]=x;tmp[1]=y;tmp[2]=z;const d=Math.hypot(x,z)-(T-6.75)*9;return .8+3.2*Math.exp(-(d*d)/.9)*(T>6.75?1:0)}
 if(k==2){if(i<BM){const n=i%NB,g=out((T-12.35-n*.05)/.8);tmp[0]=usa.p[j];tmp[2]=usa.p[j+2];tmp[1]=usa.p[j+1]*g*(1.7+.5*((n*37)%10)/10);return g*(1.1+.35*Math.sin(T*3+n))}
  if(i<BM+AR){const a=arcs[i%arcs.length],u=au[i-BM],g=cl((T-15.2-(i%arcs.length)*.05)/1.6)*1.15;const x0=MX(a[0][0]),z0=MZ(a[0][1]),x1=MX(a[1][0]),z1=MZ(a[1][1]),L=Math.hypot(x1-x0,z1-z0);tmp[0]=mix(x0,x1,u);tmp[2]=mix(z0,z1,u);tmp[1]=4*u*(1-u)*L*.26;const pk=((T*.5+(i%arcs.length)*.17)%1);return u>g?0:.42+3*Math.exp(-(((u-pk)*22)**2))}
  const x=usa.p[j],z=usa.p[j+2];tmp[0]=x;tmp[1]=usa.p[j+1];tmp[2]=z;const w=Math.hypot(x,z)-(T-10.6)*3.4;return .85+2.2*Math.exp(-w*w*3)+.25*Math.sin(T*4+i)}
 if(k==3){const s=1+.1*beatAt(T),a=(T-22.6)*.28,x=heart.p[j]*s,z=heart.p[j+2]*s;const im=1-.5*ss(25,25.4,T);tmp[0]=(x*Math.cos(a)+z*Math.sin(a))*im;tmp[2]=(-x*Math.sin(a)+z*Math.cos(a))*im;tmp[1]=heart.p[j+1]*s*im;return .8+1.1*beatAt(T)+1.2*ss(25,25.4,T)}
 if(k==5){tmp[0]=ele.p[j];tmp[1]=ele.p[j+1];tmp[2]=ele.p[j+2];return 1+.3*Math.sin(T*6+i)}
 const a=Math.sin((T-28)*.5)*.13,x=year.p[j],z=year.p[j+2];tmp[0]=x*Math.cos(a)+z*Math.sin(a);tmp[2]=-x*Math.sin(a)+z*Math.cos(a);tmp[1]=year.p[j+1]+.35;return .95+.4*Math.sin(T*5+i*1.7)}
const FM=[ecg,city,usa,heart,year,ele],TX=[[5.5,7.3],[9.2,11.4],[19.5,21.5],[25.4,27.3],[28.6,30.1]];
function sim(T){let k=0,m=0;for(let q=0;q<5;q++){if(T>=TX[q][1])k=q+1;else if(T>TX[q][0]){k=q;m=1;break}}
 const A=FM[k],B=FM[Math.min(k+1,5)],[t0,t1]=TX[Math.min(k,4)],end=ss(28.7,29.6,T);
 for(let i=0;i<N;i++){const j=i*3,q=i*4;let b=at(k,i,T),x=tmp[0],y=tmp[1],z=tmp[2];if(!m){P[j]=x;P[j+1]=y;P[j+2]=z;const e=k==5?1-.75*ss(30.1,30.7,T):1;C[j]=A.c[j]*b*e;C[j+1]=A.c[j+1]*b*e;C[j+2]=A.c[j+2]*b*e;S[i]=A.s[i]}
  else{const r=J[q+3],bu=k==3,u=ss(t0+r*.35*(t1-t0),t0+(.65+.35*r)*(t1-t0),T);if(bu){const d=T-t0,v=(2.4+5.6*Math.pow(r,.4))*(1-Math.exp(-3.4*d));x+=J[q]*v;y+=J[q+1]*v-.55*d*d;z+=J[q+2]*v*.8}
   const b2=at(k+1,i,T);const w=Math.sin(u*3.1416)*(bu?.5:k==2?1.6:1.1);
   const n1=Math.sin(y*1.1+T*1.3+r*2)+Math.sin(z*.9+r*5),n2=Math.sin(x*1.0+T+r*3),n3=Math.sin(x*.8-T*1.1+r*4);
   P[j]=mix(x,tmp[0],u)+(n1*.5+J[q]*.5)*w;P[j+1]=mix(y,tmp[1],u)+(n2*.6+J[q+1]*.5)*w;P[j+2]=mix(z,tmp[2],u)+(n3*.5+J[q+2]*.5)*w;
   const g=1-.35*Math.sin(u*3.1416);if(k==0&&b==0)b=u*.3;for(let c=0;c<3;c++)C[j+c]=mix((bu?mix(A.c[j+c],[WHT,GOLD,ROSE,TEAL][i%4][c]*.5,cl((T-t0)*3)):A.c[j+c])*b*(bu?(i%5?.05+.9*Math.exp(-(T-t0)*11):2.6):1),B.c[j+c]*b2,u)*g;S[i]=mix(A.s[i]*(bu&&i%5==0?2.1:1),B.s[i],u)}}
 const[cx,cy,cz]=camAt(T);let o=N;for(const d of dust){const x=cx+((d[0]*16+T*.12+100-cx)%16+16)%16-8,y=cy+((d[1]*16+T*.08*(1+d[3])+100-cy)%16+16)%16-8,z=cz+((d[2]*22+100-cz)%22+22)%22-20;P[o*3]=x;P[o*3+1]=y;P[o*3+2]=z;const b=(.10+.12*Math.sin(T*1.2+d[3]*20))*(T<1?T:1);const c=d[3]<.6?GOLD:TEAL;for(let q=0;q<3;q++)C[o*3+q]=Math.max(0,c[q]*b);S[o]=.9;o++}
 BU.forEach(([t0,bx,by,bz],n)=>{const col=[GOLD,ROSE,TEAL,WHT][n%4];for(let e=0;e<BP;e++){const v=fw[n*BP+e];for(let l=0;l<TL;l++,o++){const d=T-t0-l*.028;if(d<0||d>2.4){S[o]=0;continue}const r=3.1*(1-Math.exp(-2.6*d));P[o*3]=bx+v[0]*r;P[o*3+1]=by+v[1]*r-.32*d*d;P[o*3+2]=bz+v[2]*r;const f=Math.pow(1-d/2.4,1.6)*(1-l/TL)*3.2*(d>1?.5+.5*Math.sin(T*40+e*9):1)*mix(1,.5,end);const h=Math.exp(-d*5);for(let q=0;q<3;q++)C[o*3+q]=mix(col[q],1,h)*f;S[o]=1.7*(1-l/TL*.5)}}});
 geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=geo.attributes.sz.needsUpdate=true}
// ---- type
const SH=document.createElement('canvas');const tri=new URLSearchParams(location.search).has('trinity');const LG=[];for(const[f,n]of[tri?['trinity-health','Trinity Health']:['tru-health','Tru Health'],['corewell-health','Corewell Health'],['henry-ford-health','Henry Ford Health']])LG.push({n,i:await img(`logos/${f}.svg`)||await img(`logos/${f}.png`)});

const w=(t,at,it=0,c='#fff6e6')=>({t,at,it,c}),G='#ffc478',RS='#ff6a55',TE='#8fe6ff';
// [in, out, y, size, lines]
const TXT=[[1.7,4.7,430,128,[[w('It',1.83),w('starts',2.07),w('with',2.55)],[w('one',2.79,1,G),w('heartbeat.',3.11,1,G)]]],
[4.9,6.35,430,128,[[w('Then',5.06),w('another.',5.46,1,G)]]],[6.5,8.4,430,128,[[w('And',6.66),w('another.',6.9,1,G)]]],
[8.7,11.95,400,128,[[w('Tonight,',8.86)],[w('while',9.74),w('America',9.9,1,G)],[w('counts',10.46),w('down…',10.86)]]],
[12.3,15.05,400,0,[]],
[15.2,19.6,360,122,[[w('Sugow',15.6,1,G),w('AI',16.08,1,G),w('is',16.64),w('right',16.96)],[w('there',17.32),w('with',17.52),w('them.',17.68)]]],
[20.5,24.9,370,122,[[w("Here's",20.66),w('to',21.02),w('the',21.14),w('ones',21.3)],[w('who',21.74),w('never',22.02,1,RS)],[w('clock',22.34,1,RS),w('out.',22.66,1,RS)]]],
[25.5,28.6,345,158,[[w('Happy',25.64),w('New',25.77),w('Year.',26.01,1,G)]]]];
function word(o,x,y,sz,T,fade,z=1){const k=cl((T-o.at+.06)/.45),e=out(k);if(k<=0)return;ctx.save();ctx.globalAlpha=cl(k*1.6)*fade;ctx.font=`${o.it?'italic ':''}${sz}px IS`;ctx.letterSpacing=-sz*.018+'px';ctx.fillStyle=o.c;if(k<1)ctx.filter=`blur(${(1-e)*14}px)`;ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=34;ctx.fillText(o.t,x,y+(1-e)*22);ctx.shadowColor=o.it?o.c:'transparent';ctx.shadowBlur=o.it?26:0;if(o.it){ctx.globalAlpha*=.45;ctx.fillText(o.t,x,y+(1-e)*22)}ctx.restore()}
function type(T){ctx.textAlign='left';ctx.textBaseline='alphabetic';for(const[a,b,y0,sz,ls]of TXT){if(T<a||T>b+.4)continue;const f=1-ss(b,b+.4,T);let y=y0;for(const l of ls){ctx.letterSpacing=-sz*.018+'px';const ms=l.map(o=>{ctx.font=`${o.it?'italic ':''}${sz}px IS`;return ctx.measureText(o.t).width}),tw=ms.reduce((a,b)=>a+b,0)+(l.length-1)*sz*.23;const dr=1+(T-a)*.006;ctx.save();ctx.translate(540,y);ctx.scale(dr,dr);let x=-tw/2;l.forEach((o,i)=>{word(o,x,0,sz,T,f);x+=ms[i]+sz*.23});ctx.restore();y+=sz*1.02}}
 // 28
 if(T>12.3&&T<15.5){const f=1-ss(15.05,15.45,T),e=out((T-12.35)/.8),n=Math.round(28*out((T-12.35)/.75));ctx.save();ctx.textAlign='center';ctx.globalAlpha=f*cl((T-12.35)*5);ctx.font='400px IS';ctx.letterSpacing='-14px';ctx.shadowColor='rgba(80,200,255,.75)';ctx.shadowBlur=70;ctx.fillStyle='#fff';ctx.translate(534,560);const s=1.25-.25*e+(T-12.35)*.012;ctx.scale(s,s);ctx.fillText(n,0,0);ctx.restore();const l=[w('hospitals',12.85,1,TE),w('keep',13.61),w('watch.',13.93)],sz=122;ctx.letterSpacing=-sz*.018+'px';const ms=l.map(o=>{ctx.font=`${o.it?'italic ':''}${sz}px IS`;return ctx.measureText(o.t).width});let x=540-(ms.reduce((a,b)=>a+b,0)+2*sz*.23)/2;l.forEach((o,i)=>{word(o,x,700,sz,T,f);x+=ms[i]+sz*.23})}
 // hospital cards
 LG.forEach((l,i)=>{const k=(T-16.35-i*.5)/.7;if(k<=0||T>20)return;const e=out(k),f=cl(k*2)*(1-ss(19.5,19.9,T)),y=790+i*222+(1-e)*90-(T-17)*7;ctx.save();ctx.globalAlpha=f;ctx.translate(540,y);const s=.94+.06*e;ctx.scale(s,s);ctx.shadowColor='rgba(120,215,255,.55)';ctx.shadowBlur=60;ctx.fillStyle='rgba(255,255,255,.965)';ctx.beginPath();ctx.roundRect(-380,-92,760,184,34);ctx.fill();ctx.shadowBlur=0;ctx.shadowColor='transparent';
  if(l.i){const q=Math.min(600/l.i.width,(l.i.width/l.i.height>8?120:108)/l.i.height);ctx.drawImage(l.i,-l.i.width*q/2,-l.i.height*q/2,l.i.width*q,l.i.height*q)}else{ctx.font='600 72px IT';ctx.letterSpacing='-2px';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#14202c';ctx.fillText(l.n,0,4)}
  const sw=(T-16.7-i*.5)/.8;if(sw>0&&sw<1){ctx.beginPath();ctx.roundRect(-380,-92,760,184,34);ctx.clip();const g=ctx.createLinearGradient(-520+sw*1040,0,-360+sw*1040,60);g.addColorStop(0,'rgba(120,220,255,0)');g.addColorStop(.5,'rgba(120,220,255,.35)');g.addColorStop(1,'rgba(120,220,255,0)');ctx.fillStyle=g;ctx.fillRect(-380,-92,760,184)}ctx.restore()});
 // end card: the light-point elephant resolves into the real logo, then the name lands on the voice
 const k=cl((T-30.0)/.6);if(k>0){const pj=x=>{const v=new THREE.Vector3(x,EY,0).project(cam);return[(v.x*.5+.5)*W,(.5-v.y*.5)*H]},a=pj(-EW/2),b=pj(EW/2),w=b[0]-a[0],h=w*BRAND.height/BRAND.width,X=(a[0]+b[0])/2,Y=(a[1]+b[1])/2;
  ctx.save();ctx.globalAlpha=k;ctx.translate(X,Y);ctx.shadowColor='rgba(255,190,90,.65)';ctx.shadowBlur=60+50*Math.exp(-(T-30)*2);ctx.drawImage(BRAND,-w/2,-h/2,w,h);ctx.restore();
  const g=(T-30.7)/1.0;if(g>0&&g<1){SH.width=Math.ceil(w);SH.height=Math.ceil(h);const q=SH.getContext('2d');q.drawImage(BRAND,0,0,w,h);q.globalCompositeOperation='source-in';const m=q.createLinearGradient(w*(g*1.6-.45),0,w*(g*1.6-.15),h*.25);m.addColorStop(0,'rgba(255,255,255,0)');m.addColorStop(.5,'rgba(255,255,255,.85)');m.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=m;q.fillRect(0,0,w,h);ctx.drawImage(SH,X-w/2,Y-h/2)}}
 const n=cl((T-29.2)/.7);if(n>0){const e=out(n);ctx.save();ctx.globalAlpha=n;ctx.translate(540,1130);const z=1.08-.08*e+(T-29)*.004;ctx.scale(z,z);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 186px IT';ctx.letterSpacing='-8px';ctx.fillStyle='#fff';if(n<1)ctx.filter=`blur(${(1-e)*24}px)`;ctx.shadowColor='rgba(255,170,80,.7)';ctx.shadowBlur=60;ctx.fillText('Sugow AI',-4,0);ctx.restore();
  const q=cl((T-30.9)/.7);if(q>0){ctx.save();ctx.globalAlpha=q;ctx.strokeStyle=G;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(540-210*out(q),1262);ctx.lineTo(540+210*out(q),1262);ctx.stroke();ctx.textAlign='center';ctx.letterSpacing='0px';ctx.font='italic 78px IS';ctx.fillStyle='#fff6e6';ctx.shadowColor='rgba(0,0,0,.8)';ctx.shadowBlur=24;ctx.fillText('28 hospitals. One new year.',540,1355);ctx.restore()}}}
const TN=[[0,.002,.005,.014],[6,.012,.008,.014],[11,.002,.009,.024],[19,.003,.010,.024],[21.5,.028,.003,.006],[25,.04,.005,.006],[27,.014,.007,.018],[33,.018,.008,.014]];
window.draw=T=>{sim(T);const c=camAt(T),sh=Math.exp(-Math.max(0,T-25.4)*3.2)*(T>25.4?1:0)*.12;cam.position.set(c[0]+Math.sin(T*.7)*.05+Math.sin(T*47)*sh,c[1]+Math.cos(T*.55)*.04+Math.cos(T*53)*sh,c[2]);cam.lookAt(c[3],c[4],c[5]);cam.rotateZ(Math.sin(T*.4)*.015);
 mat.uniforms.foc.value=T<9?Math.hypot(c[0]-c[3],c[1]-c[4],c[2]-c[5]):cam.position.distanceTo(new THREE.Vector3(c[3],c[4],c[5]));mat.uniforms.ap.value=c[6];
 let i=0;while(i<TN.length-2&&TN[i+1][0]<T)i++;const u=ss(TN[i][0],TN[i+1][0],T);comp.uniforms.tint.value.set(...[1,2,3].map(q=>mix(TN[i][q],TN[i+1][q],u)));
 R.setRenderTarget(M0);R.setClearColor(0,1);R.clear();const mr=T<6.2?-1.15:T>20.6?(T<26?-2.2:-3.1):null;mat.uniforms.mir.value=0;R.render(sc,cam);if(mr!==null){mat.uniforms.mir.value=1;mat.uniforms.fl.value=mr;R.render(sc,cam)}
 let src=M0.texture;Q.forEach(([a,b,w,h],n)=>{blur.uniforms.m.value=src;blur.uniforms.d.value.set((n?1.3:1)/w,0);pass(blur,b);blur.uniforms.m.value=b.texture;blur.uniforms.d.value.set(0,(n?1.3:1)/h);pass(blur,a);src=a.texture});
 comp.uniforms.t.value=T%7;comp.uniforms.fl.value=T>25.38?.55*Math.exp(-(T-25.38)*11):0;comp.uniforms.ex.value=cl(T/.3+.45)*mix(1,.62,ss(15.8,17,T)*(1-ss(19.3,20.2,T)));pass(comp,null);
 ctx.globalAlpha=1;ctx.filter='none';ctx.drawImage(R.domElement,0,0);type(T);const f=ss(33.85,34.45,T);if(f){ctx.fillStyle=`rgba(0,0,0,${f})`;ctx.fillRect(0,0,W,H)}};
window.ready=true;
