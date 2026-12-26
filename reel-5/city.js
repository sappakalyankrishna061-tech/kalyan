// New Year's Eve in a city square: every screen plays poster.js, and a gold elephant four storeys tall walks through.
import * as THREE from 'three';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {film,drawFilm} from './poster.js';
const W=1080,H=1920,cv=document.getElementById('c'),ctx=cv.getContext('2d'),V=(...a)=>new THREE.Vector3(...a);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*x*(x*(x*6-15)+10)},mix=(a,b,k)=>a+(b-a)*k,out=x=>1-Math.pow(1-cl(x),4),back=x=>{x=cl(x)-1;return x*x*(2.6*x+1.6)+1};
let sd=23;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647,gs=()=>Math.sqrt(-2*Math.log(rnd()+1e-9))*Math.cos(6.283*rnd());
const R=new THREE.WebGLRenderer({preserveDrawingBuffer:true});R.setSize(W,H,false);R.autoClear=false;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,W/H,.3,1400),NEAR=.3,FAR=1400;
{const e=new THREE.Scene(),b=(c,I,sx,sy,x,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(sx,sy),new THREE.MeshBasicMaterial({color:new THREE.Color(...c).multiplyScalar(I),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 e.background=new THREE.Color(.02,.024,.05);b([1,.84,.6],10,2.2,14,10,4,5);b([1,.8,.55],7,1.2,16,-10,4,6);b([.35,.55,1],7,7,11,2,5,-10);b([1,.92,.8],4,14,1.4,0,12,2);b([1,.62,.3],7,2.4,8,-9,2,-6);b([.4,.6,1],5,2,10,11,1,-3);sc.environment=new THREE.PMREMGenerator(R).fromScene(e,.012).texture}
const std=o=>new THREE.MeshStandardMaterial(o),add=(g,m,x=0,y=0,z=0,p=sc)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
const U={sc:{value:new THREE.Color()},T:{value:0},eye:{value:V()},boom:{value:0}},TZ=-90,SCRY=36.5,SCW=23,SCH=SCW*16/9;
const FOG='vec3 haze(vec3 c,vec3 p,vec3 eye){float d=distance(p,eye);float f=1.-exp(-(d*.0030+max(0.,d-150.)*.0022)/(1.+max(eye.y-40.,0.)*.03));vec3 h=mix(vec3(.030,.030,.062),vec3(.006,.008,.024),clamp(p.y/150.,0.,1.))+boom*vec3(.09,.055,.02);return mix(c,h,f);}';
// ---- sky
add(new THREE.SphereGeometry(1200,32,24),new THREE.ShaderMaterial({side:1,depthWrite:false,uniforms:U,vertexShader:'varying vec3 p;void main(){p=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 p;uniform float boom,T;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}void main(){float y=max(p.y,0.);vec2 q=p.xz/(y+.25)*2.+T*.02;float c=n(q)*.6+n(q*2.3)*.3+n(q*5.)*.1;vec3 k=mix(vec3(.034,.032,.066),vec3(.004,.006,.022),smoothstep(0.,.6,y));k+=c*c*vec3(.030,.026,.045)*(1.-y)+boom*(c*.5+.2)*vec3(.30,.17,.06)*(1.-y);gl_FragColor=vec4(k,1.);}`})).renderOrder=-10;
// ---- buildings: one instanced box, windows in the shader, light from the big screen spilling over them
const BL=[],HO=[];const blk=(x,z,w,d,h,s,hos=0)=>BL.push([x,z,w,d,h,s,hos]);
for(let i=-7;i<=7;i++)for(let j=0;j<17;j++){const z=48-j*42;if(i==0){if(z<-125)blk(0,z,30,34,40+rnd()*75,rnd());continue}const s=Math.sign(i),x=s*(36+(Math.abs(i)-1)*48),far=Math.abs(i)-1;const h=far==0?34+rnd()*46:20+Math.pow(rnd(),1.8)*(z<-130?105:62);
 if(far==0){let zz=z+17;while(zz>z-15){const d=11+rnd()*9,hh=Math.max(24,h*(.55+rnd()*.7)),in_=rnd()*2.4;blk(x+s*in_/2,zz-d/2,32-in_,Math.min(d,zz-z+17)-.3,hh,rnd());if(rnd()<.6)blk(x+s*3,zz-d/2,18,d*.6,hh+5+rnd()*9,rnd());zz-=d}}else{blk(x,z,34,34,h,rnd());if(rnd()<.6)blk(x+gs()*3,z,20,20,h*1.3+6,rnd())}}
// 28 hospitals: lower, white-lit blocks spread over the city
{const c=BL.map((b,i)=>[b,i]).filter(([b])=>Math.abs(b[0])>70&&Math.abs(b[0])<190&&b[1]>-370&&b[1]<-30&&b[2]==34);const pick=[];let g=0;while(pick.length<28&&g++<4000){const b=c[Math.floor(rnd()*c.length)][0];if(!pick.includes(b)&&pick.every(p=>Math.hypot(p[0]-b[0],p[1]-b[1])>50))pick.push(b)}while(pick.length<28){const b=c[Math.floor(rnd()*c.length)][0];if(!pick.includes(b))pick.push(b)}
 pick.sort((a,b)=>b[1]-a[1]);pick.forEach((b,i)=>{for(let k=BL.length-1;k>=0;k--)if(BL[k]!==b&&BL[k][2]==20&&Math.hypot(BL[k][0]-b[0],BL[k][1]-b[1])<16)BL.splice(k,1);b[4]=30+rnd()*16;b[6]=i+1;HO.push(b)})}
const bg=new THREE.BoxGeometry(1,1,1);bg.translate(0,.5,0);const bm=new THREE.ShaderMaterial({uniforms:U,vertexShader:'attribute vec4 inf;varying vec3 p,n,l;varying vec4 k;void main(){vec4 w=instanceMatrix*vec4(position,1.);p=w.xyz;n=normal;l=position*vec3(length(instanceMatrix[0]),length(instanceMatrix[1]),length(instanceMatrix[2]));k=inf;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`varying vec3 p,n,l;varying vec4 k;uniform vec3 sc,eye;uniform float T,boom;${FOG}float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.2)))*43758.5);}
 void main(){float s=k.x;vec3 wall=mix(vec3(.020,.021,.030),vec3(.050,.040,.036),step(.55,fract(s*7.3)));vec3 c=wall*(.45+.3*n.y);
 if(n.y<.5){float a=abs(n.x)>.5?l.z:l.x;vec2 g=vec2(mix(1.7,2.9,fract(s*3.1)),mix(3.2,4.,fract(s*5.7)));vec2 q=vec2(a,l.y)/g,id=floor(q),f=fract(q);float r=h(id+s*91.+n.xz*7.),on=step(1.-mix(.22,.52,fract(s*11.)),r);
  float hos=k.y>0.?smoothstep(0.,.25,T-9.95-k.y*.055)*step(9.7,T):0.;if(k.y>0.)on=max(on*.4,hos*step(.10,r));
  vec2 e=fwidth(q)*.8;float m=smoothstep(.12-e.x,.12+e.x,f.x)*smoothstep(.12-e.x,.12+e.x,1.-f.x)*smoothstep(.22-e.y,.22+e.y,f.y)*smoothstep(.14-e.y,.14+e.y,1.-f.y);m=mix(m,.42,clamp(max(e.x,e.y)*1.1-.25,0.,1.));
  float t=h(id+3.7+s);vec3 w=mix(vec3(1.,.62,.28),vec3(.75,.86,1.),step(.72,t))*(.16+.60*h(id*1.7+s*5.));w*=.75+.4*f.y;if(k.y>0.)w=mix(w,vec3(1.,.80,.42)*1.25,hos);
  c+=m*mix(vec3(.010,.013,.022),w,on);c+=(1.-m)*wall*.3*step(.9,f.y);
  vec3 L=vec3(0.,${SCRY.toFixed(1)},${TZ.toFixed(1)}+4.)-p;float d=length(L);c+=sc*(wall*5.+m*(1.-on)*.05)*max(dot(n,L/d),0.)*900./(d*d+300.);
  c+=vec3(1.,.55,.22)*wall*2.2*exp(-p.y*.16);}else c+=sc*.004;
 c+=boom*wall*vec3(3.,1.9,.9)*(.35+.65*max(n.y,n.z));gl_FragColor=vec4(haze(c,p,eye),1.);}`});
const bi=new THREE.InstancedMesh(bg,bm,BL.length),inf=new Float32Array(BL.length*4),dm=new THREE.Object3D();BL.forEach((b,i)=>{dm.position.set(b[0],0,b[1]);dm.scale.set(b[2],b[4],b[3]);dm.updateMatrix();bi.setMatrixAt(i,dm.matrix);inf.set([b[5],b[6],0,0],i*4)});bg.setAttribute('inf',new THREE.InstancedBufferAttribute(inf,4));bi.frustumCulled=false;sc.add(bi);dm.scale.setScalar(1);
// hospital beacons
const beam=new THREE.InstancedMesh((()=>{const g=new THREE.CylinderGeometry(1.1,2.4,1,12,1,true);g.translate(0,.5,0);return g})(),new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:2,blending:THREE.AdditiveBlending,vertexShader:'varying float y,on;uniform float T;void main(){y=position.y;on=smoothstep(0.,.3,T-9.95-float(gl_InstanceID+1)*.055);gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',fragmentShader:'varying float y,on;void main(){gl_FragColor=vec4(vec3(1.,.70,.28)*on*.75*pow(1.-y,1.8),1.);}'}),28);
const hp=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#ffb42a';x.beginPath();x.arc(128,128,124,0,7);x.fill();x.fillStyle='#0b0f22';x.beginPath();x.arc(128,128,106,0,7);x.fill();x.fillStyle='#fff';x.font='800 150px IT';x.textAlign='center';x.textBaseline='middle';x.fillText('H',128,136);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t})();
HO.forEach((b,i)=>{dm.position.set(b[0],b[4],b[1]);dm.scale.set(1.5,110,1.5);dm.updateMatrix();beam.setMatrixAt(i,dm.matrix);const p=add(new THREE.CircleGeometry(13,40),new THREE.MeshBasicMaterial({map:hp,transparent:true}),b[0],b[4]+.4,b[1]);p.rotation.x=-1.5708});dm.scale.setScalar(1);beam.frustumCulled=false;sc.add(beam);
// ---- the tower with the main screen, ticker, roof sign, mast and ball
const dark=std({color:0x0b0c12,roughness:.55,metalness:.4,envMapIntensity:.35}),steel=std({color:0x2a2d38,roughness:.35,metalness:.9,envMapIntensity:.6});
add(new THREE.BoxGeometry(29,62,26),dark,0,31,TZ-13.1);add(new THREE.BoxGeometry(SCW+1.6,SCH+1.6,1),steel,0,SCRY,TZ+.1);
for(let i=0;i<9;i++)for(const s of[-1,1])add(new THREE.BoxGeometry(.25,62,.4),steel,s*(12.9+(i%2)*1.3),31,TZ+.1);
const ft=new THREE.CanvasTexture(film);ft.colorSpace=THREE.SRGBColorSpace;ft.anisotropy=16;ft.minFilter=THREE.LinearMipmapLinearFilter;
const led=(w,h,o={})=>new THREE.ShaderMaterial({side:o.side||0,uniforms:{...U,m:{value:o.map||ft},off:{value:0},g:{value:o.g||1},rep:{value:new THREE.Vector4(...(o.rep||[1,1,0,0]))},px:{value:new THREE.Vector2(w*9,h*9)}},vertexShader:'varying vec2 u;varying vec3 p;void main(){u=uv;vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`varying vec2 u;varying vec3 p;uniform sampler2D m;uniform vec4 rep;uniform vec2 px;uniform float off,g,boom;uniform vec3 eye;${FOG}void main(){vec3 c=texture2D(m,u*rep.xy+rep.zw+vec2(off,0.)).rgb;vec2 q=u*px,f=fract(q)-.5;float fw=max(fwidth(q).x,fwidth(q).y);float d=smoothstep(.55,.25,length(f))*1.5;c*=mix(d,1.,clamp(fw*2.2-.1,0.,1.));gl_FragColor=vec4(haze(c*g+.003,p,eye),1.);}`});
add(new THREE.PlaneGeometry(SCW,SCH),led(SCW,SCH,{g:1.0}),0,SCRY,TZ+.7);
const tick=(()=>{const c=document.createElement('canvas');c.width=4096;c.height=128;const x=c.getContext('2d');x.fillStyle='#050608';x.fillRect(0,0,4096,128);x.fillStyle='#ffb42a';x.font='800 92px IT';x.textBaseline='middle';const s='28 HOSPITALS STILL AWAKE   ✦   HAPPY NEW YEAR 2027   ✦   SUGOW AI   ✦   ';let X=0;const w=x.measureText(s).width;const k=4096/(w*2);x.scale(k,1);for(let i=0;i<2;i++)x.fillText(s,i*w,68);const t=new THREE.CanvasTexture(c);t.wrapS=1000;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;return t})();
const tk=led(30,2.6,{map:tick,rep:[.42,1,0,0],g:1.5});add(new THREE.PlaneGeometry(30,2.6),tk,0,13.2,TZ+1.25);add(new THREE.BoxGeometry(31,3.4,2),dark,0,13.2,TZ+.2);
const glass=std({color:0xffc98a,emissive:0xff9a40,emissiveIntensity:.2,roughness:.2});for(let i=0;i<6;i++)add(new THREE.PlaneGeometry(4.0,7.6),glass,-12.2+i*4.9,5.2,TZ+.05);
// other screens around the square, all on the same film
for(const[x,y,z,w,ry]of[[-18.6,25,-66,9,.62],[18.6,31,-62,10,-.62],[-18.8,40,-38,10,.75],[18.8,22,-40,8.5,-.75],[-19,24,-14,9,.8],[19,36,-16,10,-.8]]){const h=w*16/9,g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;add(new THREE.BoxGeometry(w+.7,h+.7,.8),steel,0,0,-.45,g);add(new THREE.PlaneGeometry(w,h),led(w,h,{g:.72}),0,0,.02,g);sc.add(g)}
const font=await new Promise(k=>new FontLoader().load('node_modules/three/examples/fonts/helvetiker_bold.typeface.json',k)),sign=std({color:0x20150a,emissive:0xffa62e,emissiveIntensity:.05,metalness:.8,roughness:.3});{const g=new TextGeometry('2027',{font,size:7.6,depth:1.2,curveSegments:10,bevelEnabled:true,bevelSize:.16,bevelThickness:.2,bevelSegments:2});g.center();add(g,sign,0,66.6,TZ-3)}
add(new THREE.CylinderGeometry(.22,.4,34,10),steel,0,79,TZ-9);const ballM=std({color:0xffe2ae,emissive:0xffb040,emissiveIntensity:.8,metalness:.6,roughness:.16,flatShading:true}),ball=add(new THREE.IcosahedronGeometry(3.3,3),ballM,0,94,TZ-9);
// ---- wet street
const refl=new Reflector(new THREE.PlaneGeometry(900,900),{textureWidth:540,textureHeight:960,multisample:0,clipBias:.02,shader:{name:'wet',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},ep:{value:new THREE.Vector4()},ea:{value:1},...U},vertexShader:'uniform mat4 textureMatrix;varying vec4 r;varying vec3 p;void main(){r=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
 fragmentShader:`varying vec4 r;varying vec3 p;uniform sampler2D tDiffuse;uniform vec3 color,eye,sc;uniform float T,boom,ea;uniform vec4 ep;${FOG}float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.2)))*43758.5);}float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 q=p.xz;float d=distance(p,eye),fd=1./(1.+d*.02);float wet=smoothstep(.36,.62,n(q*.23)*.65+n(q*.9+7.)*.35);vec2 nn=vec2(n(q*3.1)-.5,n(q*3.1+31.)-.5)*(1.-wet*.86)+vec2(n(q*13.)-.5,n(q*13.+9.)-.5)*.35*(1.-wet)*fd;vec2 u=r.xy/r.w;vec3 c=vec3(0.);float ws=0.;for(int i=-4;i<=4;i++){float o=float(i),w=exp(-o*o/9.);vec2 k=vec2(o*.0008,o*mix(.013,.0022,wet));c+=min(texture2D(tDiffuse,clamp(u+nn*vec2(.05,.10)*mix(1.,.25,wet)+k,.002,.998)).rgb,vec3(3.))*w;ws+=w;}c/=ws;
 vec3 v=normalize(eye-p);float fr=mix(.16,.85,pow(1.-max(v.y,0.),3.));vec3 a=vec3(.016,.016,.021)*(.75+.5*n(q*22.));float walk=smoothstep(12.9,13.1,abs(p.x))*step(-86.,p.z);a=mix(a,vec3(.040,.038,.042)*(.8+.3*step(.03,fract(p.z*.5))*step(.03,fract(p.x*.5))),walk);
 float ln=step(abs(abs(p.x)-4.4),.09)*step(.5,fract(p.z*.125))*step(-68.,p.z);float zb=step(abs(p.z+34.),2.)*step(.5,fract(p.x*.55))*step(abs(p.x),12.);a+=max(ln,zb)*vec3(.20,.19,.18)*(.6+.5*n(q*5.));
 vec3 L=vec3(0.,20.,${TZ.toFixed(1)})-p;a+=a*sc*14.*400./(dot(L,L)+500.);a+=a*vec3(1.,.6,.3)*.9;
 vec2 e=q-ep.xy;float cs=cos(ep.z),sn=sin(ep.z);e=vec2(e.x*cs-e.y*sn,e.x*sn+e.y*cs)/vec2(10.,4.2);float sh=1.-.72*exp(-dot(e,e)*1.6)*ea;
 c=a*sh+c*fr*mix(.42,1.,wet)*mix(1.,.55,walk)*mix(sh,1.,.6);c+=boom*vec3(.05,.03,.012);gl_FragColor=vec4(haze(c,p,eye),1.);}`}});refl.rotation.x=-Math.PI/2;sc.add(refl);
Object.assign(refl.material.uniforms,U);
// ---- parked cars, barriers, crowd
{const s=new THREE.Shape();s.moveTo(-2.3,.35);s.lineTo(-2.3,.95);s.quadraticCurveTo(-2.2,1.05,-1.6,1.08);s.lineTo(-.95,1.55);s.quadraticCurveTo(-.2,1.68,.55,1.5);s.lineTo(1.25,1.06);s.quadraticCurveTo(2.2,.98,2.32,.72);s.lineTo(2.32,.35);const g=new THREE.ExtrudeGeometry(s,{depth:1.5,bevelEnabled:true,bevelSize:.12,bevelThickness:.16,bevelSegments:3,curveSegments:6});g.translate(0,0,-.75);const w=[];for(const x of[-1.45,1.4])for(const z of[-.82,.82]){const c=new THREE.CylinderGeometry(.36,.36,.24,18);c.rotateX(1.57);c.translate(x,.36,z);w.push(c)}const win=new THREE.BoxGeometry(1.7,.34,1.9);win.translate(-.15,1.28,0);w.push(win);const N=22,A=new THREE.InstancedMesh(g,std({roughness:.22,metalness:.55,envMapIntensity:.8}),N),B=new THREE.InstancedMesh(mergeGeometries(w.map(q=>q.toNonIndexed())),std({color:0x050507,roughness:.12,metalness:.3,envMapIntensity:.9}),N);
 var LM=[];for(let i=0;i<N;i++){const sx=i%2?1:-1,z=22-Math.floor(i/2)*6.6-rnd()*.8-(i>13?8:0);dm.position.set(sx*11.3,0,z);dm.rotation.set(0,sx>0?-Math.PI/2:Math.PI/2,0);dm.updateMatrix();A.setMatrixAt(i,dm.matrix);B.setMatrixAt(i,dm.matrix);A.setColorAt(i,new THREE.Color([0x11131b,0xd98a10,0x2b2f3c,0x0c1430,0x3a0f12,0xd98a10][Math.floor(rnd()*6)]));for(const y of[-.62,.62])LM.push([sx*11.3+y,.72,z+2.42*1,sx<0?0:1])}A.frustumCulled=B.frustumCulled=false;sc.add(A,B);dm.rotation.set(0,0,0)}
const CROWD=[];{const t=new THREE.CapsuleGeometry(.23,.62,4,10);t.translate(0,1.12,0);const h=new THREE.SphereGeometry(.135,10,8);h.translate(0,1.72,0);const l=new THREE.CylinderGeometry(.17,.13,.8,8);l.translate(0,.4,0);const a=new THREE.CapsuleGeometry(.065,.5,3,6);a.rotateZ(-.5);a.translate(.3,1.72,.05);const N=420,m=new THREE.InstancedMesh(mergeGeometries([t,h,l,a].map(q=>q.toNonIndexed())),std({roughness:.8,envMapIntensity:.45}),N);for(let i=0;i<N;i++){const s=i%2?1:-1,x=s*(13.9+Math.pow(rnd(),1.4)*4.2),z=8-rnd()*88;dm.position.set(x,.12,z);dm.rotation.y=(s>0?-.9:.9)+3.14+gs()*.4;dm.scale.setScalar(.92+rnd()*.16);dm.updateMatrix();m.setMatrixAt(i,dm.matrix);m.setColorAt(i,new THREE.Color([0x14161f,0x232838,0x3a2a22,0x1b2c52,0x4a1c1c,0x2a2a2e][i%6]));CROWD.push([x-s*.35,2.05,z,rnd()])}m.frustumCulled=false;sc.add(m);dm.scale.setScalar(1);dm.rotation.set(0,0,0);
 const rail=[];for(let i=0;i<34;i++)for(const s of[-1,1]){const g=new THREE.BoxGeometry(.05,.05,2.3);g.translate(s*13.3,1.1,8-i*2.6);rail.push(g);const q=new THREE.BoxGeometry(.04,.7,2.3);q.translate(s*13.3,.65,8-i*2.6);rail.push(q)}add(mergeGeometries(rail),std({color:0x1a2f6e,roughness:.5,metalness:.4,envMapIntensity:.5}))}
// ---- lights on the elephant and the street furniture
const back1=new THREE.SpotLight(0xffffff,9000,140,1.0,.9,1.7);back1.position.set(0,34,TZ+3);sc.add(back1,back1.target);
const key=new THREE.SpotLight(0xffc489,5200,120,.7,1,1.7);key.castShadow=true;key.shadow.mapSize.set(1536,1536);key.shadow.bias=-.0006;key.shadow.normalBias=.05;key.shadow.camera.near=5;sc.add(key,key.target);
const amb=new THREE.HemisphereLight(0x5a78ff,0xff9a50,.35);sc.add(amb);
// ---- the elephant
const gold=std({color:new THREE.Color(1,.60,.22),metalness:1,roughness:.24,flatShading:true,envMapIntensity:.95}),EJ=await(await fetch('elephant.json')).json(),ele=new THREE.Group(),part={},HIP={rearN:[-1.62,1.35],foreN:[.42,1.15],rearF:[-1.25,1.05],foreF:[.80,1.15]};
for(const n in EJ){const g=new THREE.BufferGeometry(),h=HIP[n]||[0,0],a=new Float32Array(EJ[n]);for(let i=0;i<a.length;i+=3){a[i]-=h[0];a[i+1]-=h[1]}g.setAttribute('position',new THREE.BufferAttribute(a,3));g.computeVertexNormals();part[n]=add(g,gold,h[0],h[1],0,ele);part[n].castShadow=part[n].receiveShadow=true;part[n].frustumCulled=false}ele.scale.setScalar(4);sc.add(ele);
const B0=part.body.geometry.attributes.position.array.slice(),TRK=[];for(let i=0;i<B0.length;i+=3){const x=B0[i],y=B0[i+1];if(x>1.28&&y<1.75)TRK.push([i,cl((1.75-y)/1.35)+cl(x-2.15)*.35])}
function trunk(k){const p=part.body.geometry.attributes.position;for(const[i,w]of TRK){let x=B0[i],y=B0[i+1];const n=8;for(let q=n;q>0;q--){const f=q/n;if(w<f-.12)continue;const px=1.92+.02*f,py=1.75-1.125*f,a=k*2.3/n*cl((w-f+.12)/.12),c=Math.cos(a),s=Math.sin(a),X=x-px,Y=y-py;x=px+X*c-Y*s;y=py+X*s+Y*c}p.array[i]=x;p.array[i+1]=y}p.needsUpdate=true}
const PER=2,FT=[['rearN',0],['foreN',1.571],['rearF',3.142],['foreF',4.712]];
function walk(T,a){const w=T/PER*6.2832;for(const[n,ph]of FT){part[n].rotation.z=a*.27*Math.sin(w+ph);part[n].position.y=HIP[n][1]+a*.10*Math.max(0,Math.cos(w+ph))}part.body.rotation.z=a*.016*Math.sin(w*2+.6);part.body.position.y=a*.045*Math.sin(w*2)}
// ---- shots: start, elephant [x,z,yaw,walk], trunk, camera from/to [px,py,pz, tx,ty,tz, fov], focus on elephant 0..1, aperture
const FW=-Math.PI/2,SP=2.9;
const SH=[
[0,   [-7,-60,FW+.95,1],.15,[7.5,1.3,-23,-.5,18,-75,60],[5.5,1.6,-25,.6,19,-75,60],.9,.045],
[3.8, [-4.5,-66,FW+.75,0],.35,[-8,3,-20,-1,17,-90,54],[-3,7,-29,0,28.5,-90,54],.1,.03],
[6.5, [-8.5,-70,0,1],.15,[8,4,-28,0,27,-90,56],[3,5,-30,0,28,-90,55],.2,.025],
[9.75,[0,-62,FW,1],.1,[0,60,6,0,26,-110,54],[0,330,215,0,0,-172,58],0,0],
[12,  [-5.5,-74,FW+.8,0],.35,[7,7,-31,0,30.5,-90,54],[3,9,-35,0,31,-90,53],.1,.025],
[14.5,[5,-68,FW-.75,0],.9,[-6,3,-27,.3,26,-85,55],[-3,4,-30,.3,28,-88,54],.3,.025],
[17.5,[-8,-72,FW+.95,1],.15,[7,8,-28,0,27.5,-90,57],[5,10,-30,0,28,-90,56],.2,.025],
[18.75,[8.5,-62,FW-.85,1],.15,[-5,1.1,-25,-.3,25.5,-88,59],[-4,1.3,-27,0,26.5,-88,59],.4,.03],
[20,  [-7,-73,FW+1.1,1],.15,[8,17,-25,0,27,-90,57],[6,20,-28,0,27.5,-90,57],.1,.025],
[21.4,[-4,-70,FW+.85,0],.4,[5,4,-27,0,27,-88,56],[2.5,7,-33,0,29,-90,54],.3,.03],
[26,  [-3.5,-72,FW+.7,0],.1,[5,4,-10,0,47,-92,56],[1,6,-16,0,48.5,-92,54],0,.018],
[29,  [-4.5,-62,FW+.75,0],1,[3,3,-24,0,35,-90,60],[0,7,-12,0,39.5,-90,58],.2,.02],
[32,  [-5.5,-68,FW+.8,0],1,[2,6,-26,0,28.5,-90,55],[-.5,8,-31,0,29,-90,54],.1,.022]];
const shotAt=T=>{let i=SH.length-1;while(i&&SH[i][0]>T)i--;return i};
// ---- light points: lamps, headlights, phones, steam sparks, fireworks
const ST=[];for(let i=0;i<16;i++)for(const s of[-1,1])ST.push([s*13.6,8.2,14-i*8.5,1,.66,.32,.34,3.2]);
for(const[x,y,z,f]of LM)ST.push(f?[x,y,z,1,.9,.75,.17,1.6]:[x,y,z,1,.9,.75,.17,1.6]);for(const c of CROWD)if(c[3]<.42)ST.push([c[0],c[1],c[2],.75,.85,1,.09,2.2,c[3]*40]);
for(let r=0;r<3;r++)for(let i=0;i<46;i++){const u=i/45,z=-4-r*11;ST.push([mix(-19,19,u),21+Math.sin(r*2)*2-5*Math.sin(u*3.1416),z,1,.72,.36,.10,1.5,-1])}
for(let i=0;i<500;i++){const s=rnd()<.5?-1:1;ST.push([s*(60+rnd()*240),1.4,60-rnd()*560,rnd()<.4?1:.95,rnd()<.4?.2:.7,rnd()<.4?.12:.45,.5,1.4])}
const lampM=std({color:0x0a0b10,roughness:.4,metalness:.8,envMapIntensity:.4});{const g=[];for(let i=0;i<16;i++)for(const s of[-1,1]){const p=new THREE.CylinderGeometry(.07,.11,8.2,8);p.translate(s*13.6,4.1,14-i*8.5);g.push(p)}add(mergeGeometries(g),lampM)}
const BU=[[29.02,0,88,-125,30],[29.15,-22,74,-118,22],[29.35,24,80,-120,24],[29.8,-8,98,-140,28],[30.2,18,64,-112,18],[30.5,-26,92,-130,24],[30.9,6,84,-120,26],[31.4,27,96,-135,24],[32.2,-20,86,-130,20],[33.2,20,92,-135,22],[34.3,-6,98,-140,24],[35.4,22,84,-130,20],[36.4,-22,92,-135,22]],BP=170,TL=9,NT=ST.length+BU.length*BP*TL,PC=[[1,.66,.22],[1,.92,.75],[.42,.62,1]];
const P=new Float32Array(NT*3),C=new Float32Array(NT*3),S=new Float32Array(NT),pg=new THREE.BufferGeometry();[['position',P,3],['color',C,3],['sz',S,1]].forEach(([n,a,k])=>pg.setAttribute(n,new THREE.BufferAttribute(a,k)));const J=[...Array(BU.length*BP)].map(()=>{const v=[gs(),gs(),gs()],l=Math.hypot(...v);return[v[0]/l,v[1]/l,v[2]/l,rnd()]});
ST.forEach((s,i)=>{P.set(s.slice(0,3),i*3)});
const pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{foc:{value:5},ap:{value:.1}},vertexShader:'attribute vec3 color;attribute float sz;uniform float foc,ap;varying vec3 c;varying float soft;void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;float d=max(-v.z,.3);float r=sz*2000./d,b=clamp(r,1.6,26.);float co=ap*abs(d-foc)/d*90.;float s=min(b+co,70.);gl_PointSize=s;c=color*min(1.,r/1.6)*b*b/(s*s)*(1.+co*.10);soft=clamp(co/12.,0.,1.);if(sz<=0.)gl_Position=vec4(2.);}',
 fragmentShader:'varying vec3 c;varying float soft;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;gl_FragColor=vec4(c*max(mix(exp(-r*r*3.2)-.04,smoothstep(1.,.82,r)*.7,soft),0.)*2.,1.);}'});const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;sc.add(pts);
function points(T){ST.forEach((s,i)=>{let f=s[7];if(s[8]>0)f*=Math.pow(.5+.5*Math.sin(T*2.1+s[8]),3)+.25;else if(s[8]<0)f*=.7+.3*Math.sin(T*6.2832+i*.7);C[i*3]=s[3]*f;C[i*3+1]=s[4]*f;C[i*3+2]=s[5]*f;S[i]=s[6]});
 let k=ST.length;BU.forEach((b,bi)=>{const on=T>b[0]&&T<b[0]+2.3,g=bi<8?1:.7;for(let i=0;i<BP;i++){const v=J[bi*BP+i];for(let l=0;l<TL;l++,k++){const a=T-b[0]-l*.028;if(!on||a<=0){S[k]=0;continue}const r=b[4]*(.8+.25*v[3])*(1-Math.exp(-a*2.6)),j=k*3;P[j]=b[1]+v[0]*r;P[j+1]=b[2]+v[1]*r-3.4*a*a;P[j+2]=b[3]+v[2]*r;const f=Math.pow(1-l/TL,1.7)*Math.max(0,1-a/2.2)**1.4*3.4*g,h=Math.exp(-a*4),c=PC[bi%3];C[j]=mix(c[0],1,h)*f;C[j+1]=mix(c[1],.95,h)*f;C[j+2]=mix(c[2],.85,h)*f;S[k]=.42*(1-l/TL*.6)}}});for(const n of['position','color','sz'])pg.attributes[n].needsUpdate=true}
const NC=900,con=new THREE.InstancedMesh(new THREE.PlaneGeometry(.34,.2),std({side:2,metalness:.4,roughness:.35,envMapIntensity:1.2}),NC),CC=[0xffb42a,0xffe2a0,0xfaf6ec,0x2f63ff,0xffb42a];con.frustumCulled=false;for(let i=0;i<NC;i++)con.setColorAt(i,new THREE.Color(CC[i%5]));sc.add(con);const cd=[...Array(NC)].map(()=>[rnd(),rnd(),rnd(),rnd(),rnd()]);
function confetti(T){for(let i=0;i<NC;i++){const q=cd[i],a=T-29-q[4]*1.3;if(a<0){dm.scale.setScalar(0);dm.position.set(0,-50,0)}else{dm.scale.setScalar(1);const y0=14+q[0]*62,v=3.2+q[1]*2.6;let y=y0-v*a;y=y>.05?y:.04;const lx=Math.max(0,a);dm.position.set((q[2]-.5)*34+Math.sin(a*1.4+i)*.9,y,-14-q[3]*68);y>.05?dm.rotation.set(lx*(2+q[0]*4)+i,lx*(1.5+q[1]*3),q[2]*6):dm.rotation.set(-1.57,0,q[0]*6)}dm.updateMatrix();con.setMatrixAt(i,dm.matrix)}con.instanceMatrix.needsUpdate=true}
// ---- lens
const rt=(w,h,o={})=>new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,...o}),M0=rt(W,H,{samples:4,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)}),Q=[[540,960],[270,480],[90,160]].map(([w,h])=>[rt(w,h,{depthBuffer:false}),rt(w,h,{depthBuffer:false}),w,h]);
const qv='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',sm=(f,un)=>new THREE.ShaderMaterial({vertexShader:qv,fragmentShader:f,uniforms:un,depthTest:false,depthWrite:false});
const blur=sm(`varying vec2 u;uniform sampler2D m;uniform vec2 d;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float g=exp(-float(i*i)/18.);s+=min(texture2D(m,u+d*float(i)).rgb,vec3(6.))*g;w+=g;}gl_FragColor=vec4(s/w,1.);}`,{m:{value:null},d:{value:new THREE.Vector2()}});
const comp=sm(`varying vec2 u;uniform sampler2D m,z,s0,a,b;uniform float t,fl,foc,ap,gb,ex;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+t*3.7)*43758.5453);}
 void main(){vec2 q=u-.5;float r=dot(q,q);vec3 c;c.r=texture2D(m,u+q*r*.004).r;c.g=texture2D(m,u).g;c.b=texture2D(m,u-q*r*.004).b;float zz=texture2D(z,u).r,d=2.*${NEAR}*${FAR}./(${FAR}.+${NEAR}-(zz*2.-1.)*(${FAR}.-${NEAR})),co=clamp(ap*abs(d-foc)/d*11.-.12,0.,1.);c=mix(c,texture2D(s0,u).rgb,smoothstep(0.,.45,co));c=mix(c,texture2D(a,u).rgb,smoothstep(.45,1.,co)*.85);
 c+=(texture2D(a,u).rgb*.07+texture2D(b,u).rgb*.17)*gb;c+=fl*vec3(1.3,1.,.65);c=max(c*ex,0.);
 c=mix(c,1.-(1.-.72)*exp(-(c-.72)/(1.-.72)),step(vec3(.72),c));c=pow(c,vec3(1./2.2));float L=dot(c,vec3(.3,.59,.11));c=mix(vec3(L),c,1.10);c=mix(c,c*c*(3.-2.*c),.22);c+=vec3(-.003,.0,.010)*(1.-L);c*=1.-r*.7;c+=(h(gl_FragCoord.xy)-.5)*(.040-.02*L);gl_FragColor=vec4(c,1.);}`,{m:{value:M0.texture},z:{value:M0.depthTexture},s0:{value:Q[0][0].texture},a:{value:Q[1][0].texture},b:{value:Q[2][0].texture},t:{value:0},fl:{value:0},foc:{value:5},ap:{value:.1},gb:{value:1},ex:{value:1}});
const qm=new THREE.Mesh(new THREE.PlaneGeometry(2,2),blur),qs=new THREE.Scene();qs.add(qm);qm.frustumCulled=false;const oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),pass=(mt,to)=>{qm.material=mt;R.setRenderTarget(to);R.render(qs,oc)};
const ac=document.createElement('canvas');ac.width=ac.height=4;const ax=ac.getContext('2d',{willReadFrequently:true});
window.draw=T=>{
 drawFilm(T);ft.needsUpdate=true;ax.imageSmoothingQuality='high';ax.drawImage(film,0,0,4,4);const d=ax.getImageData(0,0,4,4).data,av=[0,0,0];for(let i=0;i<64;i+=4)for(let k=0;k<3;k++)av[k]+=Math.pow(d[i+k]/255,2.2)/16;
 const n=shotAt(T),s=SH[n],t=T-s[0],len=(SH[n+1]?.[0]??38)-s[0],u=t/len,e=u*.6+.4*ss(0,1,u),K=s[3].map((v,i)=>mix(v,s[4][i],e));
 const[x,z,yaw,wk]=s[1],ds=wk?t*SP:0;ele.position.set(x+Math.cos(yaw)*ds,0,z-Math.sin(yaw)*ds);ele.rotation.y=yaw;walk(T+.25,wk);if(!wk){part.body.rotation.z=.012*Math.sin(T*1.3);part.body.position.y=.012*Math.sin(T*1.9)}
 trunk((n==5?s[2]*ss(14.8,16.2,T):n==11?s[2]*.85*out((T-29.05)/.8):n==12?.85:s[2])+.06*Math.sin(T*1.7));
 let bm_=0;for(const b of BU){const a=T-b[0];if(a>0&&a<1.6)bm_+=Math.exp(-a*3.2)*(b[0]<31.5?.8:.4)}bm_=Math.min(bm_,1.5);U.boom.value=bm_;U.T.value=T;U.sc.value.setRGB(...av);
 ball.position.y=T<26?95:mix(95,77,cl((T-26)/3));ball.rotation.y=T*.8;ballM.emissiveIntensity=(T<26?.7:.9+.5*Math.exp(-((T%1)*5)))+(T>29?1.2:0);sign.emissiveIntensity=T<29?.06:1.5+.7*Math.exp(-(T-29)*3);tk.uniforms.off.value=T*.028;
 back1.color.setRGB(...av.map(v=>v+.02));back1.target.position.copy(ele.position).add(V(0,8,0));
 // footfalls shake the camera and everything loose
 const beat=wk&&n!=3?Math.exp(-((T*2)%1)*5):0,near=cl(26/Math.hypot(K[0]-ele.position.x,K[2]-ele.position.z)),shk=beat*.10*near*near+(T>29?Math.exp(-(T-29)*4)*.35:0),hh=(f,p)=>Math.sin(T*f+p)*.6+Math.sin(T*f*2.3+p*2)*.3;
 cam.fov=K[6];cam.position.set(K[0]+hh(1.1,0)*.10+Math.sin(T*61)*shk,K[1]+hh(.9,2)*.08+Math.cos(T*53)*shk,K[2]);cam.lookAt(K[3]+hh(.8,4)*.12,K[4]+hh(1.2,1)*.12,K[5]);cam.rotateZ(hh(.6,3)*.004);cam.updateProjectionMatrix();cam.updateMatrixWorld();U.eye.value.copy(cam.position);
 key.position.set(cam.position.x+(x<0?16:-16),26,ele.position.z+34);key.target.position.copy(ele.position).add(V(0,6,0));key.intensity=n==3?0:3300+bm_*2500;
 refl.material.uniforms.ep.value.set(ele.position.x,ele.position.z,yaw,0);
 points(T);confetti(T);con.visible=T>=29;beam.visible=n==3;
 const dt=cam.position.distanceTo(V(0,30,TZ)),de=cam.position.distanceTo(ele.position.clone().add(V(0,8,0))),foc=mix(dt,de,s[5]);pm.uniforms.foc.value=comp.uniforms.foc.value=foc;pm.uniforms.ap.value=comp.uniforms.ap.value=s[6];
 R.setRenderTarget(M0);R.setClearColor(0,1);R.clear();R.render(sc,cam);let src=M0.texture;Q.forEach(([a,b,w,h],i)=>{const q=[.75,1,1.3][i];blur.uniforms.m.value=src;blur.uniforms.d.value.set(q/w,0);pass(blur,b);blur.uniforms.m.value=b.texture;blur.uniforms.d.value.set(0,q/h);pass(blur,a);src=a.texture});
 comp.uniforms.gb.value=n==4?.35:1;comp.uniforms.ex.value=n==3?1.2+.9*ss(9.9,11.2,T):1;comp.uniforms.t.value=T%7;comp.uniforms.fl.value=T>=29?.75*Math.exp(-(T-29)*8):0;pass(comp,null);ctx.globalAlpha=1;ctx.filter='none';
 // whip at every cut
 let c=9,sg=1;SH.forEach((q,i)=>{if(i&&q[0]!=29&&Math.abs(T-q[0])<Math.abs(c)){c=T-q[0];sg=i%2?1:-1}});
 if(Math.abs(c)<.10){const m=11,v=(1-Math.abs(c)/.10)*340*sg;for(let i=0;i<m;i++){ctx.globalAlpha=1/(i+1);ctx.drawImage(R.domElement,v*(i/(m-1)-.5),0)}ctx.globalAlpha=1}else ctx.drawImage(R.domElement,0,0);
 const g=ctx.createLinearGradient(0,0,0,460);g.addColorStop(0,'rgba(0,0,0,.28)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,460);const f=ss(37.5,38,T);if(f){ctx.fillStyle=`rgba(0,0,0,${f})`;ctx.fillRect(0,0,W,H)}};
window.ready=true;
