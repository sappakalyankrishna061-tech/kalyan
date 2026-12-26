// "Never forgets": the Sugow AI elephant as a solid gold sculpture walking through the night to 2027.
import * as THREE from 'three';
import {feature,mesh} from './node_modules/topojson-client/src/index.js';
import {FontLoader} from './node_modules/three/examples/jsm/loaders/FontLoader.js';
import {TextGeometry} from './node_modules/three/examples/jsm/geometries/TextGeometry.js';
const W=1080,H=1920,DUR=38.5,MID=29.6,cv=document.getElementById('c'),ctx=cv.getContext('2d');
await Promise.all(['50px IS','italic 50px IS','600 50px IT','800 50px IT'].map(f=>document.fonts.load(f)));
let sd=11;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.283*rnd());
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(x*6-15)+10)},mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-cl(x),4),V=(...a)=>new THREE.Vector3(...a);
const img=async s=>{try{const r=await fetch(s);if(!r.ok)return null;const i=new Image();i.src=s;await i.decode();return i}catch{return null}};
const BRAND=await img('logos/sugow-ai.png');
const SH=document.createElement('canvas');const tri=new URLSearchParams(location.search).has('trinity');const LG=[];for(const[f,n]of[tri?['trinity-health','Trinity Health']:['tru-health','Tru Health'],['corewell-health','Corewell Health'],['henry-ford-health','Henry Ford Health']])LG.push({n,i:await img(`logos/${f}.svg`)||await img(`logos/${f}.png`)});
const R=new THREE.WebGLRenderer({preserveDrawingBuffer:true});R.setSize(W,H,false);R.autoClear=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,W/H,.05,300),mcam=new THREE.PerspectiveCamera(40,W/H,.05,300);
// ---- studio reflections: hard strip lights in a black room, so the gold has bright edges and deep blacks
{const e=new THREE.Scene(),b=(c,I,sx,sy,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(I),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 e.background=new THREE.Color(.035,.026,.022);b([1,.86,.66],15,1.6,14,9,4,5);b([1,.8,.55],6,.8,16,-10,3,4);b([.30,.72,1],7,1.6,12,-6,3,-9);b([1,.9,.75],5.5,12,1.6,0,11,1);b([1,.55,.25],.55,26,2,0,-2.5,10);b([1,.7,.4],13,4,9,7,3,-9);
 sc.environment=new THREE.PMREMGenerator(R).fromScene(e,.015).texture}
const gold=new THREE.MeshStandardMaterial({color:new THREE.Color(1,.60,.22),metalness:1,roughness:.24,flatShading:true});
gold.onBeforeCompile=s=>{s.vertexShader='varying vec3 oP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\noP=position;');
 s.fragmentShader='varying vec3 oP;float hh(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'
 +s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nfloat br=n3(oP*vec3(9.,230.,230.)),sm=n3(oP*3.1);roughnessFactor+=.05*br+.12*sm*sm;')
 .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nnormal=normalize(normal+.016*(vec3(n3(oP*vec3(11.,260.,260.)),n3(oP*vec3(11.,260.,260.)+9.),0.)-.5)+.05*(vec3(n3(oP*2.3),n3(oP*2.3+5.),n3(oP*2.3+11.))-.5));')};
// ---- elephant
const EJ=await(await fetch('elephant.json')).json(),ele=new THREE.Group(),part={},HIP={rearN:[-1.62,1.35],foreN:[.42,1.15],rearF:[-1.25,1.05],foreF:[.80,1.15]};
for(const n in EJ){const g=new THREE.BufferGeometry(),h=HIP[n]||[0,0],a=new Float32Array(EJ[n]);for(let i=0;i<a.length;i+=3){a[i]-=h[0];a[i+1]-=h[1]}g.setAttribute('position',new THREE.BufferAttribute(a,3));g.computeVertexNormals();const m=new THREE.Mesh(g,gold);m.position.set(h[0],h[1],0);m.frustumCulled=false;ele.add(m);part[n]=m}sc.add(ele);
const B0=part.body.geometry.attributes.position.array.slice(),TRK=[];for(let i=0;i<B0.length;i+=3){const x=B0[i],y=B0[i+1];if(x>1.28&&y<1.75)TRK.push([i,cl((1.75-y)/1.35)+cl(x-2.15)*.35])}
function trunk(k){const p=part.body.geometry.attributes.position;for(const[i,w]of TRK){ // curl in small steps so the trunk bends like a trunk
  let x=B0[i],y=B0[i+1];const n=8;for(let q=n;q>0;q--){const f=q/n;if(w<f-.12)continue;const px=1.92+.02*f,py=1.75-1.25*f*.9,a=k*2.3/n*cl((w-f+.12)/.12),c=Math.cos(a),s=Math.sin(a),X=x-px,Y=y-py;x=px+X*c-Y*s;y=py+X*s+Y*c}
  p.array[i]=x;p.array[i+1]=y}p.needsUpdate=true}
const PER=2.1; // seconds per stride
function walk(T,amp){const w=T/PER*6.2832,L=(n,ph,a)=>part[n].rotation.z=amp*a*Math.sin(w+ph);L('rearN',0,.27);L('foreN',1.7,.27);L('rearF',3.14,.3);L('foreF',4.84,.3);
 for(const[n,ph]of[['rearN',0],['foreN',1.7],['rearF',3.14],['foreF',4.84]])part[n].position.y=HIP[n][1]+amp*.05*Math.max(0,Math.cos(w+ph));part.body.rotation.z=amp*.014*Math.sin(w*2+.6);part.body.position.y=amp*.03*Math.sin(w*2)}
// ---- sky dome with haze, moon
const qh='float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return .5*ns(p)+.25*ns(p*2.1+3.)+.13*ns(p*4.3+7.)+.07*ns(p*8.7);}';
const sky=new THREE.ShaderMaterial({side:1,depthWrite:false,uniforms:{hz:{value:V()},md:{value:V(0,.2,-1)},ms:{value:0},mc:{value:V()},t:{value:0}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 hz,md,mc;uniform float ms,t;${qh}void main(){vec3 v=normalize(d);vec2 a=vec2(atan(v.x,-v.z),v.y);float f=fb(a*vec2(3.,7.)+vec2(t*.03,0.));vec3 c=hz*exp(-max(v.y,0.)*5.5)*(.45+1.1*f)+hz*.05;float m=acos(clamp(dot(v,normalize(md)),-1.,1.));
  if(ms>0.){float r=m/ms;vec2 q=(a-vec2(atan(md.x,-md.z),md.y))/ms;float cr=fb(q*2.2+4.);c+=mc*smoothstep(1.,.985,r)*(.25+1.5*cr*cr*1.6)*(1.-.45*r*r)*(.75+.25*f);c+=mc*(.14*exp(-max(r-1.,0.)*4.)+.045*exp(-max(r-1.,0.)*1.1))*step(1.,r);}
  gl_FragColor=vec4(c,1.);}`});const dome=new THREE.Mesh(new THREE.SphereGeometry(140,48,32),sky);dome.renderOrder=-10;sc.add(dome);
// ---- America, drawn once into a texture the floor glows with
const us=await(await fetch('node_modules/us-atlas/counties-albers-10m.json')).json(),mc=document.createElement('canvas');mc.width=2048;mc.height=1280;const mx=mc.getContext('2d');mx.scale(2.1,2.1);
const nat=feature(us,us.objects.nation).features[0].geometry,P2=new Path2D();for(const g of nat.type=='Polygon'?[nat.coordinates]:nat.coordinates)for(const r of g)r.forEach(([x,y],i)=>P2[i?'lineTo':'moveTo'](x,y));
const cen=feature(us,us.objects.counties).features.map(f=>{let r=f.geometry.type=='Polygon'?f.geometry.coordinates[0]:f.geometry.coordinates.reduce((a,b)=>b[0].length>a.length?b[0]:a,[]);return[r.reduce((s,p)=>s+p[0],0)/r.length,r.reduce((s,p)=>s+p[1],0)/r.length]});
const inside=(x,y)=>{mx.save();mx.setTransform(1,0,0,1,0,0);const q=mx.isPointInPath(P2,x,y);mx.restore();return q},sites=[];
{mx.fillStyle='#000';mx.fillRect(0,0,2048,1280);mx.fillStyle='rgba(255,150,50,.10)';mx.fill(P2);const st=mesh(us,us.objects.states);mx.lineWidth=.8;mx.strokeStyle='rgba(255,180,90,.55)';mx.beginPath();for(const l of st.coordinates)l.forEach(([x,y],i)=>mx[i?'lineTo':'moveTo'](x,y));mx.stroke();mx.lineWidth=2.2;mx.strokeStyle='#ffc070';mx.stroke(P2);
 mx.globalCompositeOperation='lighter';for(const c of cen){const b=Math.pow(rnd(),5);mx.fillStyle=`rgba(255,190,110,${.18+.8*b})`;mx.beginPath();mx.arc(c[0],c[1],.8+2.2*b,0,7);mx.fill()}
 let g=0;while(sites.length<28&&g++<9999){const c=cen[rnd()*cen.length|0];if(inside(...c)&&!(c[0]<230&&c[1]>440)&&sites.every(s=>Math.hypot(s[0]-c[0],s[1]-c[1])>74))sites.push(c)}}
const mtex=new THREE.CanvasTexture(mc);mtex.anisotropy=8;const MS=9.6/975,MX=x=>(x-487)*MS,MZ=y=>(y-305)*MS;
// ---- wet black floor: true mirror image, blurred with distance, light rings under every step, ECG line, map
const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,...o}),MR=rt(540,960),NR=14;
const flo=new THREE.ShaderMaterial({uniforms:{r:{value:MR.texture},vp:{value:new THREE.Matrix4()},cp:{value:V()},hz:sky.uniforms.hz,rg:{value:[...Array(NR)].map(()=>new THREE.Vector4())},m:{value:mtex},mk:{value:0},mr:{value:0},ek:{value:0},ex:{value:0},ez:{value:.95},t:{value:0},rf:{value:1}},
 vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`varying vec3 p;uniform sampler2D r,m;uniform mat4 vp;uniform vec3 cp,hz;uniform vec4 rg[${NR}];uniform float mk,mr,ek,ex,ez,t,rf;${qh}
 float ecg(float x){float v=(fract(x/3.2+.5)-.5)*3.4;return .10*exp(-pow((v+.55)/.11,2.))-.14*exp(-pow((v+.13)/.035,2.))+.95*exp(-pow(v/.05,2.))-.34*exp(-pow((v-.12)/.045,2.))+.18*exp(-pow((v-.55)/.14,2.));}
 void main(){float D=distance(p,cp);float w=fb(p.xz*.9),w2=ns(p.xz*7.+t*.15);vec2 n=(vec2(ns(p.xz*2.6+t*.10),ns(p.xz*2.6+31.-t*.10))-.5)*.09+(vec2(w2,ns(p.xz*7.+17.))-.5)*.02;vec3 gl=vec3(0.);
  for(int i=0;i<${NR};i++){vec4 q=rg[i];if(q.w<=0.)continue;float d=distance(p.xz,q.xy),R=q.z*1.5;float e=exp(-pow((d-R)/(.03+.05*q.z),2.));n+=normalize(p.xz-q.xy+1e-4)*e*.10*q.w;gl+=vec3(1.,.62,.24)*q.w*(e*.9+.55*exp(-pow((d-R*.62)/.04,2.))+1.5*exp(-d*d*9.)*exp(-q.z*2.));}
  vec4 c=vp*vec4(p.x+n.x*4.,0.,p.z+n.y*4.,1.);vec2 u=c.xy/c.w*.5+.5;float bl=mix(.0012,.006,smoothstep(.25,.7,w));vec3 s=vec3(0.);float W=0.;for(int i=-4;i<=4;i++){for(int j=-1;j<=1;j++){float g=exp(-float(i*i)*.12-float(j*j)*.6);s+=min(texture2D(r,u+vec2(float(j)*bl*1.1,float(i)*bl)).rgb,vec3(9.))*g;W+=g;}}s/=W;
  vec3 vd=normalize(cp-p);float F=mix(.16,1.,pow(1.-clamp(vd.y,0.,1.),3.));vec3 o=s*F*rf*(.55+.45*smoothstep(.75,.3,w))+vec3(.0025,.0022,.003);
  o+=gl;
  if(mk>0.){vec2 a=vec2(p.x/${MS.toFixed(6)}+487.,p.z/${MS.toFixed(6)}+305.)*2.1/vec2(2048.,1280.);if(a.x>0.&&a.x<1.&&a.y>0.&&a.y<1.){float rr=length(p.xz);o+=pow(texture2D(m,vec2(a.x,1.-a.y)).rgb,vec3(1.7))*mk*(smoothstep(mr,mr-1.2,rr)*3.2+3.*exp(-pow((rr-mr)/.35,2.)));}}
  if(ek>0.){float dx=.012,a=ecg(p.x),sl=(ecg(p.x+dx)-a)/dx;float d=abs((ez-p.z)-a*1.5)/sqrt(1.+2.2*sl*sl);float hd=smoothstep(0.,.05,ex-p.x)*exp(-max(ex-p.x,0.)*.32);o+=ek*hd*(vec3(1.,.75,.42)*exp(-d*d*2600.)*7.+vec3(1.,.5,.16)*exp(-d*13.)*.55);o+=ek*vec3(1.,.8,.5)*6.*exp(-(pow(p.x-ex,2.)+pow(ez-p.z-ecg(ex)*1.5,2.))*180.);}
  float fg=1.-exp(-pow(D*.028,2.));vec3 vv=normalize(p-cp);o=mix(o,hz*(.55+.9*fb(vec2(atan(vv.x,-vv.z)*3.,1.))),fg);gl_FragColor=vec4(o,1.);}`});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(260,260),flo);floor.rotation.x=-Math.PI/2;sc.add(floor);
// ---- hospital buildings, every window its own light
const bmat=new THREE.ShaderMaterial({uniforms:{lit:{value:.5},t:{value:0},hz:sky.uniforms.hz,cp:flo.uniforms.cp},vertexShader:'attribute vec3 q;attribute vec3 dim;varying vec2 u;varying vec3 p,D,N;void main(){u=uv;D=q;N=normal;p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
 fragmentShader:`varying vec2 u;varying vec3 p,D,N;uniform float lit,t;uniform vec3 hz,cp;${qh}void main(){vec3 o=vec3(.006,.007,.011)+hz*.05*max(N.z*.5+.5,0.);if(abs(N.y)<.5){vec2 g=u*D.xy,i=floor(g),f=fract(g);float k=h(i+D.z),on=smoothstep(k,k+.012,lit);float w=smoothstep(.10,.14,f.x)*smoothstep(.90,.86,f.x)*smoothstep(.20,.24,f.y)*smoothstep(.86,.82,f.y);float mu=.35+.65*smoothstep(.0,.02,abs(f.x-.5)-.015);
  float cu=mix(1.,smoothstep(.25,.95,f.y)+.25,step(.45,h(i+D.z+3.)));vec3 c=mix(vec3(1.,.62,.28),vec3(.45,.85,1.),step(.84,h(i+D.z+7.)));c=mix(c,vec3(1.,.86,.66),h(i+5.)*.6);float nw=exp(-pow((lit-k-.03)/.03,2.));o+=c*w*mu*cu*on*(.35+1.3*h(i+D.z+11.)*h(i+2.)+1.2*nw)*1.25;o+=vec3(.010,.012,.018)*w*(1.-on);}
  float fg=1.-exp(-pow(distance(p,cp)*.024,2.));vec3 vv=normalize(p-cp);o=mix(o,hz*(.5*exp(-max(vv.y,0.)*5.5)+.05),fg);gl_FragColor=vec4(o,1.);}`});
const city=new THREE.Group();sc.add(city);{const box=(x,y,z,w,h,d,s)=>{const g=new THREE.BoxGeometry(w,h,d),n=24,q=new Float32Array(n*3);for(let i=0;i<n;i++){const side=i<8;q.set([Math.round((side?d:w)/.62),Math.round(h/.78),s],i*3)}g.setAttribute('q',new THREE.BufferAttribute(q,3));const m=new THREE.Mesh(g,bmat);m.position.set(x,y+h/2,z);city.add(m)};
 box(0,0,-9,9.92,14.04,5,1);box(-8.4,0,-8.2,6.2,7.02,4,2);box(8.6,0,-8.6,6.82,8.58,4,3);let s=4;for(let i=0;i<34;i++){const a=(i-17)*3.1+rnd()*2;box(a,0,-20-rnd()*16,2.48+Math.floor(rnd()*4)*.62,3+rnd()*12,3,s++)}}
const red=new THREE.MeshBasicMaterial({color:new THREE.Color(5,.35,.22)});for(const[x,y,w,h]of[[-.85,0,.5,2.4],[.85,0,.5,2.4],[0,0,1.3,.5]]){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,.3),red);m.position.set(x,15.6+y,-6.7);city.add(m)}
// ---- 28 beams, monolith screens, year
const add={transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:2},beams=new THREE.Group();sc.add(beams);
const bm=new THREE.ShaderMaterial({...add,uniforms:{},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;void main(){float x=abs(u.x-.5)*2.;gl_FragColor=vec4((vec3(1.,.93,.8)*exp(-x*x*90.)*3.2+vec3(1.,.6,.22)*exp(-x*7.)*.55*(1.-x))*pow(1.-u.y,1.5),1.);}'});
for(const s of sites){const g=new THREE.PlaneGeometry(.42,1);g.translate(0,.5,0);const m=new THREE.Mesh(g,bm);m.position.set(MX(s[0]),0,MZ(s[1]));m.userData.d=Math.hypot(m.position.x,m.position.z);beams.add(m)}
const scr=new THREE.Group();sc.add(scr);const panels=LG.map((l,i)=>{const c=document.createElement('canvas');c.width=1520;c.height=420;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,1520,420);if(l.i){const q=Math.min(1180/l.i.width,(l.i.width/l.i.height>8?230:225)/l.i.height);x.drawImage(l.i,760-l.i.width*q/2,210-l.i.height*q/2,l.i.width*q,l.i.height*q)}else{x.font='600 168px IT';x.letterSpacing='-4px';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#14202c';x.fillText(l.n,760,218)}
 const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=8;const m=new THREE.Mesh(new THREE.BoxGeometry(7.6,2.1,.3),[0,1,2,3,4,5].map(k=>k==4?new THREE.MeshBasicMaterial({map:tx}):new THREE.MeshStandardMaterial({color:0xffb347,metalness:1,roughness:.25})));m.position.set(0,9.75-i*2.4,-3.2);scr.add(m);return m});
const font=new FontLoader().parse(await(await fetch('node_modules/three/examples/fonts/helvetiker_bold.typeface.json')).json()),year=new THREE.Group();sc.add(year);const ymat=new THREE.MeshStandardMaterial({color:new THREE.Color(1,.66,.25),metalness:1,roughness:.22});
[['20',8.0],['27',4.2]].forEach(([s,y])=>{const g=new TextGeometry(s,{font,size:3.5,depth:1.0,curveSegments:14,bevelEnabled:true,bevelThickness:.14,bevelSize:.09,bevelSegments:4});g.computeBoundingBox();const b=g.boundingBox;g.translate(-(b.max.x+b.min.x)/2,0,0);const m=new THREE.Mesh(g,ymat);m.position.set(0,y,-4.4);year.add(m)});
// ---- gold dust and fireworks
const ND=1500,BU=[[29.6,-3.2,9,-13],[29.75,3.4,12.5,-15],[30.0,.4,16,-16],[30.4,-4,14,-15],[30.8,4,8.5,-13],[31.2,-1.2,12,-14],[31.7,3,15.5,-16],[32.1,-3.6,10,-14],[32.7,-2.4,7.2,-16],[33.3,2.6,8,-17],[34,-.6,9,-18],[34.7,-3,8.2,-17],[35.4,2.8,7.6,-17],[36.1,-1,8.8,-18],[36.9,2,8.6,-18]],BP=230,TL=11,NT=ND+BU.length*BP*TL,PC=[[1,.7,.3],[1,.35,.2],[1,.9,.7],[.35,.8,1]];
const dst=[...Array(ND)].map(()=>[rnd(),rnd(),rnd(),rnd()]),fw=[...Array(BU.length*BP)].map(()=>{const v=[gs(),gs(),gs()],l=Math.hypot(...v)/(.8+rnd()*.3);return[...v.map(q=>q/l),rnd()]});
const pg=new THREE.BufferGeometry(),P=new Float32Array(NT*3),C=new Float32Array(NT*3),S=new Float32Array(NT);[['position',P,3],['color',C,3],['sz',S,1]].forEach(([n,a,k])=>pg.setAttribute(n,new THREE.BufferAttribute(a,k)));
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{foc:{value:6},ap:{value:1},px:{value:1}},vertexShader:'attribute vec3 color;attribute float sz;uniform float foc,ap,px;varying vec3 c;varying float soft;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float d=max(-v.z,.05);float b=clamp(sz*60./d,1.6,10.);float co=ap*abs(d-foc)/d*26.;float s=min(b+co,70.);gl_PointSize=s*px;c=color*b*b/(s*s)*(1.+co*.09)*smoothstep(.1,.9,d);soft=clamp(co/12.,0.,1.);if(sz<=0.)gl_Position=vec4(2.);}',
 fragmentShader:'varying vec3 c;varying float soft;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(c*max(mix(exp(-r*r*3.2)-.04,smoothstep(1.,.82,r)*(.55+.45*r),soft),0.)*3.3,1.);}'});
const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;sc.add(pts);
function points(T,s,c){const bx=s.box||8;for(let i=0;i<ND;i++){const q=dst[i],j=i*3,wr=(v,o)=>((v-o)%1+1)%1;P[j]=c[0]+(wr(q[0]+T*(.010+.012*q[3]),c[0]/bx/2)-.5)*bx*2;P[j+1]=.02+wr(q[1]+T*.012*(q[3]-.3),0)*bx*1.1;P[j+2]=c[2]+(wr(q[2]+Math.sin(T*.3+i)*.006,c[2]/bx/2)-.5)*bx*2;const tw=.5+.5*Math.sin(T*(1+q[3]*3)+i),b=s.dust*(.25+.75*q[3]*q[3])*tw;C[j]=b;C[j+1]=b*.66;C[j+2]=b*.3;S[i]=.55+.5*q[3]}
 let k=ND;BU.forEach((b,bi)=>{const col=PC[bi%4],on=T>b[0]&&T<b[0]+2.6&&s.fire;for(let i=0;i<BP;i++){const v=fw[bi*BP+i];for(let l=0;l<TL;l++,k++){if(!on){S[k]=0;continue}const a=T-b[0]-l*.032;if(a<=0){S[k]=0;continue}const r=4.4*(1-Math.exp(-a*2.1)),j=k*3;P[j]=b[1]+v[0]*r;P[j+1]=b[2]+v[1]*r-.42*a*a;P[j+2]=b[3]+v[2]*r;const f=Math.pow(1-l/TL,1.8)*Math.max(0,1-a/2.5)**1.4*(a>1.1&&v[3]<.5?.4+.9*Math.abs(Math.sin(T*31+i*7)):1)*4.2,h=Math.exp(-a*3.5);C[j]=mix(col[0],1,h)*f;C[j+1]=mix(col[1],.95,h)*f;C[j+2]=mix(col[2],.85,h)*f;S[k]=1.35*(1-l/TL*.6)}}});
 for(const n of['position','color','sz'])pg.attributes[n].needsUpdate=true}
// ---- lens
const M0=rt(W,H,{samples:4,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)}),Q=[[540,960],[270,480],[90,160]].map(([w,h])=>[rt(w,h,{depthBuffer:false}),rt(w,h,{depthBuffer:false}),w,h]);
const qv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',sm=(f,un)=>new THREE.ShaderMaterial({vertexShader:qv,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false});
const blur=sm(`varying vec2 u;uniform sampler2D m;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float g=exp(-float(i*i)/18.);s+=min(texture2D(m,u+d*float(i)).rgb,vec3(7.))*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{m:{value:null},d:{value:new THREE.Vector2()}});
const comp=sm(`varying vec2 u;uniform sampler2D m,z,s0,a,b;uniform float t,fl,ex,foc,ap;uniform vec2 sun;uniform float ray,gb;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t*3.7)*43758.5453);}
 void main(){vec2 q=u-.5;float r=dot(q,q);vec3 c;c.r=texture2D(m,u+q*r*.008).r;c.g=texture2D(m,u).g;c.b=texture2D(m,u-q*r*.008).b;float zz=texture2D(z,u).r,d=2.*.05*300./(300.05-(zz*2.-1.)*299.95);float co=clamp(ap*abs(d-foc)/d*1.6-.06,0.,1.);c=mix(c,texture2D(s0,u).rgb,smoothstep(0.,.45,co));c=mix(c,texture2D(a,u).rgb,smoothstep(.5,1.,co)*.7);
 vec3 st=vec3(0.);for(int i=-9;i<=9;i++){float x=float(i)/9.;st+=max(texture2D(b,u+vec2(x*.42,0.)).rgb-.12,0.)*(1.-abs(x));}
 vec3 gr=vec3(0.);if(ray>0.){for(int i=0;i<24;i++){vec2 p=mix(u,sun,(float(i)+h(gl_FragCoord.xy))/24.*.85);gr+=min(texture2D(a,p).rgb,vec3(2.))*(1.-float(i)/26.);}gr*=ray/24.;}
 c+=gb*(texture2D(a,u).rgb*.22+texture2D(b,u).rgb*.30)+gb*gb*st*vec3(1.,.62,.3)*.03+gr;c*=ex;c+=fl*vec3(1.6,1.1,.65)*exp(-dot(q*vec2(1.,1.2),q*vec2(1.,1.2))*5.);
 c=1.-exp(-c*1.15);c=mix(c,c*c*(3.-2.*c),.72);float L=dot(c,vec3(.3,.59,.11));c=max(mix(vec3(L),c,1.18),0.);c=pow(c,vec3(1./2.05));c+=vec3(-.004,.006,.014)*(1.-L)*(1.-L);c*=1.-r*.95;c+=(h(gl_FragCoord.xy)-.5)*.030;gl_FragColor=vec4(c,1.);}`,{m:{value:M0.texture},z:{value:M0.depthTexture},s0:{value:Q[0][0].texture},a:{value:Q[1][0].texture},b:{value:Q[2][0].texture},t:{value:0},fl:{value:0},ex:{value:1},foc:{value:6},ap:{value:.3},sun:{value:new THREE.Vector2(.5,.5)},ray:{value:0},gb:{value:1}});
const qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),blur),qs=new THREE.Scene();qs.add(qm);qm.frustumCulled=false;const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pass=(mt,to)=>{qm.material=mt;R.setRenderTarget(to);R.render(qs,oc)};
// ---- the edit. p/l: camera and target from -> to, r: reflection angle sweep, v: walking speed
const SHOT=[
{a:0,   p:[[-2.9,2.5,2.3],[-1.2,2.75,2.1]],l:[[-1.5,2.35,0],[-.1,2.6,0]],fov:34,ap:.55,r:[2.6,4.0],I:[0,.75],hz:[.010,.007,.005],v:0,dust:.8,box:3},
{a:3.15,p:[[2.9,1.9,2.6],[2.3,2.3,3.1]],l:[[1.2,2.2,0],[1.0,2.3,0]],fov:32,ap:.5,r:[3.6,5.4],I:[.45,.8],hz:[.014,.009,.006],v:0,dust:.8,box:3},
{a:6.2, p:[[-.6,.8,16.2],[1.5,.9,15.2]],l:[[-.4,3.6,0],[.9,3.6,0]],fov:40,ap:.10,r:[.5,1.0],I:[.30,.42],hz:[.030,.019,.012],moon:[.02,.235,.165,[.95,.68,.40]],v:.55,x:-1.0,dust:.7,ray:.22},
{a:9.75,p:[[-3.4,.8,10.8],[-1.2,1.0,11.4]],l:[[.2,5.0,-4],[.2,4.9,-4]],fov:52,ap:.10,r:[.2,.9],I:[.6,.7],hz:[.016,.024,.046],v:.55,x:-1.7,city:1,lit:[.16,.34],dust:.5},
{a:12.55,p:[[2.6,.55,4.6],[2.0,.65,5.2]],l:[[.4,9.9,-6],[.3,10.6,-6]],fov:58,ap:.12,r:[.8,1.5],I:[.55,.65],hz:[.016,.024,.046],v:.55,x:-1.7,city:1,lit:[.30,1.02],dust:.5},
{a:14.85,p:[[-1.6,2.5,8.6],[.7,2.2,7.8]],l:[[-1.0,.75,.9],[.9,.75,.9]],fov:42,ap:.10,r:[.1,.9],I:[.55,.7],hz:[.030,.020,.013],v:.55,x:-1.2,ecg:1,dust:.7,box:5},
{a:18.15,p:[[2.0,9.5,20],[-1.0,15.5,18.6]],l:[[0,1.7,0],[0,1.1,0]],fov:40,ap:.05,r:[.4,1.2],I:[1.0,1.1],hz:[.012,.010,.010],v:0,map:1,dust:.45,box:10,s:.58},
{a:21.35,p:[[-1.6,1.3,17.4],[1.0,1.5,16.4]],l:[[0,5.2,-2],[0,5.2,-2]],fov:43,ap:.05,r:[.1,.9],I:[.6,.7],hz:[.022,.015,.011],v:.55,x:-1.7,scr:1,dust:.6},
{a:24.75,p:[[6.6,.55,6.6],[6.6,.75,6.5]],l:[[.7,2.8,0],[1.6,2.9,0]],fov:44,ap:.22,r:[4.2,5.6],I:[.42,.75],hz:[.030,.018,.011],moon:[-.80,.36,.16,[.46,.32,.18]],v:.55,x:-1.7,dust:1,ray:.2},
{a:MID, p:[[-2.0,.9,17.5],[.9,1.2,19.4]],l:[[0,5.9,-2],[0,5.9,-2]],fov:43,ap:.03,r:[.2,1.0],I:[.7,.8],hz:[.030,.016,.018],v:0,year:1,fire:1,up:1,dust:1.1},
{a:32.6,p:[[5,1.9,42],[0,1.725,40]],l:[[0,.1,0],[0,.1,0]],fov:17,ap:.02,r:[1.0,1.9],I:[.7,.75],hz:[.016,.010,.009],v:0,fire:1,dust:.9,end:1},
{a:99}];
const FEET=[['rearN',-2.08,.46,0],['foreN',.17,.46,1.7],['rearF',-1.39,-.46,3.14],['foreF',.87,-.46,4.84]];
const w=(t,at,it=0,c='#fff6e6')=>({t,at,it,c}),G='#ffc478';
const TXT=[[2.1,3.05,430,140,[[w('They',2.26),w('say…',2.5)]]],
[3.3,6.05,370,132,[[w('an',3.38),w('elephant',3.62,1,G)],[w('never',4.42),w('forgets.',4.74)]]],
[7.0,9.6,340,140,[[w('Neither',7.08),w('do',7.4),w('we.',7.68,1,G)]]],
[10.0,12.4,330,128,[[w('We',10.06),w('remember',10.22)],[w('every',10.86),w('night',11.18,1,G),w('shift.',11.5,1,G)]]],
[12.7,14.75,330,128,[[w('Every',12.76),w('light',13.16,1,G)],[w('left',13.56),w('on.',13.96)]]],
[15.0,18.0,400,128,[[w('Every',15.05),w('hand',15.37,1,G)],[w('that',16.09),w('held',16.25),w('on.',16.57)]]],
[21.55,24.6,290,140,[[w('One',21.64),w('promise.',22.4,1,G)]]],
[25.0,29.2,330,132,[[w('In',25.06),w('2027,',25.18)],[w('we',26.76),w('walk',27.16)],[w('beside',27.48,1,G),w('you.',27.88,1,G)]]],
[29.7,32.45,330,158,[[w('Happy',29.73),w('New',30.13),w('Year.',30.37,1,G)]]],
[32.75,38,360,76,[[w('From',32.83),w('all',32.94),w('of',33.18),w('us',33.34),w('at',33.85)]]]];
function word(o,x,y,sz,T,fade,z=1){const k=cl((T-o.at+.06)/.45),e=out(k);if(k<=0)return;ctx.save();ctx.globalAlpha=cl(k*1.6)*fade;ctx.font=`${o.it?'italic ':''}${sz}px IS`;ctx.letterSpacing=-sz*.018+'px';ctx.fillStyle=o.c;if(k<1)ctx.filter=`blur(${(1-e)*14}px)`;ctx.shadowColor='rgba(0,0,0,.75)';ctx.shadowBlur=34;ctx.fillText(o.t,x,y+(1-e)*22);ctx.shadowColor=o.it?o.c:'transparent';ctx.shadowBlur=o.it?26:0;if(o.it){ctx.globalAlpha*=.45;ctx.fillText(o.t,x,y+(1-e)*22)}ctx.restore()}
function type(T){ctx.textAlign='left';ctx.textBaseline='alphabetic';for(const[a,b,y0,sz,ls]of TXT){if(T<a||T>b+.4)continue;const f=1-ss(b,b+.4,T);let y=y0;for(const l of ls){ctx.letterSpacing=-sz*.018+'px';const ms=l.map(o=>{ctx.font=`${o.it?'italic ':''}${sz}px IS`;return ctx.measureText(o.t).width}),tw=ms.reduce((a,b)=>a+b,0)+(l.length-1)*sz*.23;const dr=1+(T-a)*.006;ctx.save();ctx.translate(540,y);ctx.scale(dr,dr);let x=-tw/2;l.forEach((o,i)=>{word(o,x,0,sz,T,f);x+=ms[i]+sz*.23});ctx.restore();y+=sz*1.02}}}
const pj=(x,y)=>{const v=V(x,y,0).project(cam);return[(v.x*.5+.5)*W,(.5-v.y*.5)*H]};
function over(T){type(T);
 if(T>18.35&&T<21.35){const e=out((T-18.42)/.8),n=Math.round(28*out((T-18.42)/.8));ctx.save();ctx.textAlign='center';ctx.globalAlpha=cl((T-18.42)*6)*(1-ss(21.05,21.33,T));ctx.font='420px IS';ctx.letterSpacing='-14px';ctx.shadowColor='rgba(255,170,70,.75)';ctx.shadowBlur=70;ctx.fillStyle='#fff';ctx.translate(534,520);const s=1.25-.25*e+(T-18.4)*.012;ctx.scale(s,s);ctx.fillText(n,0,0);ctx.restore();ctx.textAlign='left';ctx.font='italic 132px IS';ctx.letterSpacing='-2.4px';const m=ctx.measureText('hospitals.').width;word(w('hospitals.',19.02,1,G),540-m/2,665,132,T,1-ss(21.05,21.33,T))}
 if(T>32.6){const a=pj(-2.565,1.725),b=pj(2.565,1.725),bw=b[0]-a[0],bh=bw*BRAND.height/BRAND.width,X=(a[0]+b[0])/2,Y=(a[1]+b[1])/2,k=ss(34.0,34.9,T);
  if(k>0){ctx.save();ctx.globalAlpha=k;ctx.translate(X,Y);ctx.shadowColor='rgba(255,185,85,.6)';ctx.shadowBlur=70;ctx.drawImage(BRAND,-bw/2,-bh/2,bw,bh);ctx.restore();
   const g=(T-35.1)/1.1;if(g>0&&g<1){SH.width=Math.ceil(bw);SH.height=Math.ceil(bh);const q=SH.getContext('2d');q.drawImage(BRAND,0,0,bw,bh);q.globalCompositeOperation='source-in';const m=q.createLinearGradient(bw*(g*1.6-.45),0,bw*(g*1.6-.15),bh*.25);m.addColorStop(0,'rgba(255,255,255,0)');m.addColorStop(.5,'rgba(255,255,255,.85)');m.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=m;q.fillRect(0,0,bw,bh);ctx.drawImage(SH,X-bw/2,Y-bh/2)}}
  const n=cl((T-33.95)/.7);if(n>0){const e=out(n);ctx.save();ctx.globalAlpha=n;ctx.translate(540,1235);const z=1.08-.08*e+(T-34)*.004;ctx.scale(z,z);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='800 190px IT';ctx.letterSpacing='-8px';ctx.fillStyle='#fff';if(n<1)ctx.filter=`blur(${(1-e)*24}px)`;ctx.shadowColor='rgba(255,170,80,.7)';ctx.shadowBlur=60;ctx.fillText('Sugow AI',-4,0);ctx.restore()}
  const q=cl((T-35.3)/.7);if(q>0){ctx.save();ctx.globalAlpha=q;ctx.strokeStyle=G;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(540-210*out(q),1368);ctx.lineTo(540+210*out(q),1368);ctx.stroke();ctx.textAlign='center';ctx.letterSpacing='0px';ctx.font='italic 80px IS';ctx.fillStyle='#fff6e6';ctx.shadowColor='rgba(0,0,0,.8)';ctx.shadowBlur=24;ctx.fillText('We never forget.',540,1465);ctx.restore()}}}
window.draw=T=>{let i=0;while(SHOT[i+1].a<=T+1e-6)i++;const s=SHOT[i],end=Math.min(SHOT[i+1].a,DUR),u0=(T-s.a)/(end-s.a),u=s.end?out(u0*1.15):u0+.06*Math.sin(u0*6.283)*-1,lp=(a,k=u)=>a[0].map((v,q)=>mix(v,a[1][q],k)),m1=(a,k=u0)=>mix(a[0],a[1],k);
 const x=(s.x||0)+(s.v||0)*(T-s.a),am=s.v?1:0;ele.position.set(x,0,0);ele.scale.setScalar(s.s||1);walk(T,am);trunk(s.up?.85*out((T-MID+.25)/1.1)+.05*Math.sin(T*3):i==8?.85*ss(28.7,29.6,T)*.35:am*.07*Math.sin(T*1.7));
 const c=lp(s.p),l=lp(s.l),fol=s.v&&(i==5||i==8)?0:0,sh=T>MID?Math.exp(-(T-MID)*3)*.10:0;cam.fov=s.fov;cam.position.set(c[0]+Math.sin(T*.9)*.03+Math.sin(T*47)*sh,c[1]+Math.cos(T*.7)*.02+Math.cos(T*53)*sh,c[2]);cam.lookAt(l[0],l[1],l[2]);if(!s.end)cam.rotateZ(Math.sin(T*.5)*.008);cam.updateProjectionMatrix();cam.updateMatrixWorld();
 sc.environmentRotation.set(0,m1(s.r),0);sc.environmentIntensity=m1(s.I)*(i==0?ss(.3,2.4,T):1);sc.environmentIntensity*=s.year?1.35:1;
 sky.uniforms.hz.value.set(...s.hz).multiplyScalar(T>MID&&T<32.6?1+2.2*Math.exp(-(T-MID)*1.6)+.35*Math.sin(T*9)**2:1);sky.uniforms.t.value=T;const mo=s.moon;sky.uniforms.ms.value=mo?mo[2]:0;if(mo){sky.uniforms.md.value.set(Math.sin(mo[0]),mo[1],-Math.cos(mo[0]));sky.uniforms.mc.value.set(...mo[3])}dome.position.copy(cam.position);
 city.visible=!!s.city;if(s.city)bmat.uniforms.lit.value=i==4?mix(.3,1.02,ss(12.6,14.4,T)):m1(s.lit);
 beams.visible=!!s.map;flo.uniforms.mk.value=s.map?1:0;flo.uniforms.mr.value=s.map?1+11*out((T-18.1)/1.6):0;if(s.map)beams.children.forEach(b=>{const k=out((T-18.45-b.userData.d*.12)/.7);b.visible=k>0;b.scale.set(1,Math.max(.001,2.1*k),1);b.rotation.y=Math.atan2(cam.position.x-b.position.x,cam.position.z-b.position.z)});
 scr.visible=!!s.scr;if(s.scr)panels.forEach((p,q)=>{const k=out((T-21.5-q*.32)/.7),f=T-21.5-q*.32;p.material[4].color.setScalar(f<0?.004:1.5*k*(f<.35?.55+.45*Math.sin(f*70)**2:1));p.position.z=-3.2-(1-k)*.8});
 year.visible=!!s.year;if(s.year)year.children.forEach((m,q)=>{const k=out((T-MID+.12-q*.12)/.7);m.position.y=[8.0,4.2][q]-(1-k)*6;m.scale.setScalar(1)});
 flo.uniforms.ek.value=s.ecg?1:0;flo.uniforms.ex.value=-4.2+(T-14.85)*2.75;flo.uniforms.ez.value=3.0;flo.uniforms.t.value=T;flo.uniforms.cp.value.copy(cam.position);
 const rg=flo.uniforms.rg.value;let n=0;rg.forEach(r=>r.set(0,0,0,0));if(s.v)for(const[,fx,fz,ph]of FEET){const a=(1.5708-ph)/6.2832*PER;for(let k=Math.ceil((T-2.2-a+PER*.5)/PER);k*PER+a-PER*.5<=T&&n<NR;k++){const ts=k*PER+a-PER*.5+.0,age=T-ts;if(age<0||age>2.2)continue;rg[n++].set((s.x||0)+s.v*(ts-s.a)+fx+.15,fz,age,Math.exp(-age*1.9)*.8)}}
 const foc=s.focus||cam.position.distanceTo(V(...(i<2?[l[0],l[1],.6]:[x*(i==5||i==8?1:0)+(i==5?l[0]:0),i==5?.5:1.8,.4])));pm.uniforms.foc.value=comp.uniforms.foc.value=foc;pm.uniforms.ap.value=s.ap*2.2;comp.uniforms.ap.value=s.ap;points(T,s,c);
 // mirror pass
 mcam.copy(cam);mcam.position.y*=-1;mcam.up.set(0,-1,0);mcam.lookAt(l[0],-l[1],l[2]);mcam.up.set(0,1,0);mcam.updateMatrixWorld();mcam.updateProjectionMatrix();floor.visible=false;pm.uniforms.px.value=.5;R.setClearColor(0,1);R.setRenderTarget(MR);R.clear();R.render(sc,mcam);flo.uniforms.vp.value.multiplyMatrices(mcam.projectionMatrix,mcam.matrixWorldInverse);
 floor.visible=true;pm.uniforms.px.value=1;R.setRenderTarget(M0);R.clear();R.render(sc,cam);
 let src=M0.texture;Q.forEach(([a,b,w,h],n)=>{const d=[.75,1,1.3][n];blur.uniforms.m.value=src;blur.uniforms.d.value.set(d/w,0);pass(blur,b);blur.uniforms.m.value=b.texture;blur.uniforms.d.value.set(0,d/h);pass(blur,a);src=a.texture});
 comp.uniforms.t.value=T%7;comp.uniforms.fl.value=T>=MID?.8*Math.exp(-(T-MID)*8):0;const cut=T-s.a;comp.uniforms.ex.value=(i?mix(.35,1,cl(cut/.13)):cl(T/.8))*(s.end?1.0:1);comp.uniforms.ray.value=s.ray||0;comp.uniforms.gb.value=s.scr?.04:1;if(mo){const v=V(Math.sin(mo[0]),mo[1],-Math.cos(mo[0])).normalize().multiplyScalar(100).add(cam.position).project(cam);comp.uniforms.sun.value.set(v.x*.5+.5,v.y*.5+.5)}pass(comp,null);
 ctx.globalAlpha=1;ctx.filter='none';ctx.drawImage(R.domElement,0,0);if(!s.scr){const g=ctx.createLinearGradient(0,120,0,820);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.4,`rgba(0,0,0,${s.moon||s.year?(i==8?.35:.12):.32})`);g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,120,W,700)}over(T);const f=ss(37.8,38.45,T);if(f){ctx.fillStyle=`rgba(0,0,0,${f})`;ctx.fillRect(0,0,W,H)}};
window.ready=true;
