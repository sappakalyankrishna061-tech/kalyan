// 3D props, rendered with three.js then pushed through a halftone print shader.
import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {FontLoader} from 'three/addons/loaders/FontLoader.js';
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const S=1080, R=0xff2a12;
const r=new THREE.WebGLRenderer({alpha:true,preserveDrawingBuffer:true,antialias:false});
r.setSize(S,S,false); r.setClearColor(0,0);
const env=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.03).texture;
const rt=new THREE.WebGLRenderTarget(S,S,{samples:4,type:THREE.HalfFloatType});
const post=new THREE.ShaderMaterial({transparent:true,blending:THREE.NoBlending,uniforms:{m:{value:rt.texture},cell:{value:7}},
 vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 u;uniform sampler2D m;uniform float cell;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
 void main(){vec4 c=texture2D(m,u);float a=c.a;vec3 k=pow(max(c.rgb/max(a,.001),0.),vec3(1./2.2));
 float red=smoothstep(.18,.4,k.r-max(k.g,k.b));
 float l=dot(k,vec3(.3,.59,.11));if(red>.0)l=mix(l,k.r,red);
 l=smoothstep(.10,.93,l);
 vec2 p=gl_FragCoord.xy;p=mat2(.7071,-.7071,.7071,.7071)*p/cell*6.2832;
 float s=.5+.25*(cos(p.x)+cos(p.y));float d=smoothstep(s-.16,s+.16,l*1.04);
 float g=mix(l,d,.5)+(h(gl_FragCoord.xy)-.5)*.09;g=clamp(g,0.,1.);
 vec3 bw=mix(vec3(.045,.043,.05),vec3(.965,.945,.90),g);
 vec3 rd=mix(vec3(.02,.06,.36),vec3(.42,.60,1.),g);
 vec3 o=mix(bw,rd,red);gl_FragColor=vec4(o*a,a);}`});
const quad=new THREE.Scene();quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),post));
const qc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const M=(c,ro=.35,me=.1)=>new THREE.MeshStandardMaterial({color:c,roughness:ro,metalness:me,envMapIntensity:.75});
const chrome=()=>M(0xffffff,.16,1), white=()=>M(0xe8e8e8,.45,0), black=()=>M(0x151515,.3,.2), red=()=>new THREE.MeshStandardMaterial({color:R,roughness:.5,emissive:R,emissiveIntensity:.35});
function mesh(g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o}
function tex(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
r.shadowMap.enabled=true;
function stage(cam=[0,0,9],fov=32){const s=new THREE.Scene();s.environment=env;s.environmentIntensity=.55;
 const k=new THREE.DirectionalLight(0xffffff,3.4);k.position.set(-4,5,5);k.castShadow=true;k.shadow.mapSize.set(2048,2048);Object.assign(k.shadow.camera,{left:-4,right:4,top:4,bottom:-4});k.shadow.bias=-.0006;k.shadow.normalBias=.03;s.add(k);
 const b=new THREE.DirectionalLight(0xffffff,1.6);b.position.set(5,1,-3);s.add(b);
 const c=new THREE.PerspectiveCamera(fov,1,.1,60);c.position.set(...cam);c.lookAt(0,0,0);const g=new THREE.Group();s.add(g);return {s,c,g}}
const O={};
{ // alarm clock
 const o=O.clock=stage();const g=o.g;
 const body=mesh(new THREE.CylinderGeometry(1.75,1.75,.8,96),black());body.rotation.x=Math.PI/2;g.add(body);
 g.add(mesh(new THREE.TorusGeometry(1.72,.15,24,120),chrome(),0,0,.42));
 const f=tex(1024,1024,(x,w)=>{x.fillStyle='#f6f3ea';x.fillRect(0,0,w,w);x.translate(512,512);for(let i=0;i<60;i++){x.save();x.rotate(i*Math.PI/30);x.fillStyle='#111';const b=i%5==0;x.fillRect(b?-8:-3,-470,b?16:6,b?56:26);x.restore()}
  x.fillStyle='#111';x.font='800 104px IT';x.textAlign='center';x.textBaseline='middle';for(let i=1;i<=12;i++){const a=i*Math.PI/6;x.fillText(i,Math.sin(a)*342,-Math.cos(a)*342+6)}});
 const face=mesh(new THREE.CircleGeometry(1.62,96),new THREE.MeshStandardMaterial({map:f,roughness:.7}),0,0,.43);g.add(face);
 const hand=(l,w,m,z)=>{const p=new THREE.Group();const h=mesh(new THREE.BoxGeometry(w,l,.05),m);h.position.y=l/2-.15;p.add(h);p.position.z=z;g.add(p);return p};
 o.h=hand(.98,.13,black(),.5);o.m=hand(1.4,.09,black(),.56);o.sec=hand(1.5,.04,red(),.62);
 g.add(mesh(new THREE.SphereGeometry(.11,24,24),red(),0,0,.64));
 o.b=[];for(const s of[-1,1]){const b=new THREE.Group();b.add(mesh(new THREE.SphereGeometry(.72,48,24,0,7,0,Math.PI/2),chrome()));b.add(mesh(new THREE.CylinderGeometry(.74,.74,.07,48),chrome()));b.add(mesh(new THREE.SphereGeometry(.1,16,16),chrome(),0,.75,0));b.position.set(s*1.08,1.72,0);b.rotation.z=-s*.56;g.add(b);o.b.push(b);
  const l=mesh(new THREE.CapsuleGeometry(.12,.7,8,16),chrome(),s*1.15,-1.8,0);l.rotation.z=s*.6;g.add(l)}
 o.ham=mesh(new THREE.CapsuleGeometry(.06,.55,8,16),chrome(),0,2.05,0);g.add(o.ham);const hh=mesh(new THREE.CapsuleGeometry(.13,.2,8,16),chrome(),0,2.38,0);hh.rotation.z=1.57;g.add(hh);
 g.position.y=-.15;g.scale.setScalar(.95);
 o.up=(t)=>{const s=Math.floor(t*2)/2,k=t*2-Math.floor(t*2),e=k<.18?Math.sin(k/.18*1.57):1;const a=(56.5+Math.floor(t*2)+e-1)*Math.PI/30;o.sec.rotation.z=-a;o.m.rotation.z=.105-.02;o.h.rotation.z=.02;g.rotation.y=-.38+t*.09;g.rotation.x=.08;}
}
{ // hospital
 const o=O.hospital=stage([5.4,2.0,8.6],30);o.c.lookAt(0,.3,0);const g=o.g;o.w=[];
 const blk=(x,y,z,w,h,d,nx,ny,nz)=>{g.add(mesh(new THREE.BoxGeometry(w,h,d),white(),x,y,z));g.add(mesh(new THREE.BoxGeometry(w+.1,.1,d+.1),black(),x,y+h/2+.02,z));
  const add=(px,py,pz,ry,ww,hh)=>{const m=new THREE.MeshStandardMaterial({color:0x1b1b1f,roughness:.15,metalness:.4,emissive:0xff2a12,emissiveIntensity:0});const p=mesh(new THREE.BoxGeometry(ww,hh,.05),m,px,py,pz);p.rotation.y=ry;p.castShadow=false;g.add(p);o.w.push(m)};
  for(let j=0;j<ny;j++){const yy=y-h/2+(j+.62)*h/(ny+.2);for(let i=0;i<nx;i++)add(x-w/2+(i+.5)*w/nx,yy,z+d/2,0,w/nx*.68,h/ny*.52);for(let i=0;i<nz;i++)add(x+w/2,yy,z-d/2+(i+.5)*d/nz,1.5708,d/nz*.68,h/ny*.52)}};
 blk(-.5,.35,-.3,2.1,4.1,1.7,5,9,4);blk(1.25,-.75,.1,1.6,1.9,1.9,4,4,4);blk(-1.85,-1.05,.35,1.2,1.3,1.6,3,3,3);
 g.add(mesh(new THREE.BoxGeometry(5.6,.14,3.6),black(),0,-1.76,.2));g.add(mesh(new THREE.BoxGeometry(1.2,.1,.7),black(),-.4,-1.15,.9));
 const h=(x,y,w,hh)=>g.add(mesh(new THREE.BoxGeometry(w,hh,.14),red(),-.5+x,3.0+y,.2));h(-.27,0,.17,.85);h(.27,0,.17,.85);h(0,0,.5,.17);
 g.add(mesh(new THREE.BoxGeometry(.06,.3,.06),black(),-.77,2.5,.2));g.add(mesh(new THREE.BoxGeometry(.06,.3,.06),black(),-.23,2.5,.2));
 g.position.y=-.35;g.scale.setScalar(.93);
 o.up=(t)=>{g.rotation.y=.12-t*.05;o.w.forEach((m,i)=>{const k=((i*7919)%101)/101;const on=k<.72&&t>.35+k*2.6;m.emissiveIntensity=on?1.5:0;m.color.set(on?R:0x1b1b1f)})}
}
{ // stethoscope
 const o=O.steth=stage();const g=o.g;const V=(...a)=>new THREE.Vector3(...a);
 const tube=(p,rad,m)=>g.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),160,rad,20),m));
 for(const s of[-1,1]){tube([V(s*.05,.35,0),V(s*.5,.95,.05),V(s*.92,1.7,0),V(s*.78,2.35,0),V(s*.42,2.62,.1)],.065,chrome());g.add(mesh(new THREE.SphereGeometry(.15,24,24),black(),s*.38,2.64,.1));tube([V(0,-.1,0),V(s*.12,.2,0),V(s*.32,.68,.03),V(s*.55,1.02,.05)],.125,black())}
 tube([V(0,-.05,0),V(-.1,-.7,.1),V(-.95,-1.35,.2),V(-1.75,-.75,.1),V(-1.5,.15,.0),V(-.7,.1,.25),V(.1,-.8,.45),V(.75,-1.45,.35),V(1.3,-1.25,.2)],.125,black());
 const c=new THREE.Group();for(const [a,b,h,z,m] of[[.72,.8,.2,0,chrome()],[.66,.66,.06,.13,white()],[.45,.5,.24,-.2,chrome()]]){const q=mesh(new THREE.CylinderGeometry(a,b,h,64),m,0,0,z);q.rotation.x=1.5708;c.add(q)}
 const ring=mesh(new THREE.TorusGeometry(.68,.07,16,80),chrome(),0,0,.13);c.add(ring);c.position.set(1.5,-1.2,.35);c.rotation.set(-.1,-.3,0);g.add(c);
 g.position.set(-.05,-.35,0);g.scale.setScalar(.92);o.up=t=>{g.rotation.y=-.35+t*.16;g.rotation.z=.08}
}
{ // heart
 const o=O.heart=stage();const s=new THREE.Shape();s.moveTo(0,-1.5);s.bezierCurveTo(-.5,-1.0,-1.75,-.3,-1.75,.65);s.bezierCurveTo(-1.75,1.5,-.55,1.85,0,.85);s.bezierCurveTo(.55,1.85,1.75,1.5,1.75,.65);s.bezierCurveTo(1.75,-.3,.5,-1.0,0,-1.5);
 const e=new THREE.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelSize:.32,bevelThickness:.5,bevelSegments:16,curveSegments:48});e.center();o.g.add(mesh(e,M(0xffffff,.32,.7)));
 o.up=t=>{const p=(t*2)%1,b=Math.exp(-p*7)*.09+Math.exp(-Math.abs(p-.28)*16)*.05;o.g.scale.setScalar(1.12+b);o.g.rotation.y=-.45+t*.3;o.g.rotation.x=.08}
}
{ // moon
 const o=O.moon=stage();const n=v=>{let s=0,a=1,f=1.3;for(let i=0;i<5;i++){s+=a*Math.sin(v.x*f+i*2.1+Math.sin(v.y*f*1.3+i))*Math.cos(v.y*f*1.1-i*1.7+Math.sin(v.z*f*1.2));a*=.5;f*=2.05}return s};
 let q=1;const rnd=()=>(q=(q*16807)%2147483647)/2147483647;const cr=[...Array(150)].map(()=>{const z=rnd()*2-1,a=rnd()*6.283,k=Math.sqrt(1-z*z);return{p:new THREE.Vector3(k*Math.cos(a),z,k*Math.sin(a)),r:.04+Math.pow(rnd(),4)*.26}});
 const ge=new THREE.IcosahedronGeometry(2.1,90),p=ge.attributes.position,v=new THREE.Vector3(),col=[];
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let d=n(v)*.012;for(const c of cr){const x=v.distanceTo(c.p)/c.r;if(x<1.4)d+=c.r*(x<1?(x*x-1)*.16+.03:.03*(1.4-x)/.4)}const m=.62+.38*THREE.MathUtils.smoothstep(n(v),-.6,.5);col.push(m,m,m);v.multiplyScalar(2.1*(1+d));p.setXYZ(i,v.x,v.y,v.z)}
 ge.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 // averaged normals across duplicated icosphere vertices
 ge.computeVertexNormals();const nn=ge.attributes.normal,mp=new Map();const key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(a=>a.toFixed(4)).join();
 for(let i=0;i<p.count;i++){const k=key(i),a=mp.get(k)||[0,0,0];a[0]+=nn.getX(i);a[1]+=nn.getY(i);a[2]+=nn.getZ(i);mp.set(k,a)}for(let i=0;i<p.count;i++){const a=mp.get(key(i)),l=Math.hypot(...a);nn.setXYZ(i,a[0]/l,a[1]/l,a[2]/l)}
 const m=mesh(ge,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));m.castShadow=m.receiveShadow=false;o.g.add(m);o.s.environmentIntensity=.12;o.up=t=>{o.g.rotation.y=2+t*.14}
}
const font=await new Promise(k=>new FontLoader().load('node_modules/three/examples/fonts/helvetiker_bold.typeface.json',k));
{ // 2027
 const o=O.year=stage([0,0,9],38);o.d=[];[...'2027'].forEach((c,i)=>{const t=new TextGeometry(c,{font,size:1.75,depth:.35,curveSegments:32,bevelEnabled:true,bevelSize:.1,bevelThickness:.16,bevelSegments:12});t.center();const m=mesh(t,M(0xffffff,.26,.85));m.position.x=(i-1.5)*1.42;o.g.add(m);o.d.push(m)});
 const bo=(x)=>{const s=1.9;x=Math.min(Math.max(x,0),1)-1;return x*x*((s+1)*x+s)+1};
 o.up=t=>{o.d.forEach((m,i)=>{const k=(t-i*.07)/.5;m.scale.setScalar(Math.max(.001,bo(k)));m.rotation.y=(1-bo(k))*2.4+Math.sin(t*1.3+i*.7)*.22;m.position.y=Math.sin(t*1.6+i)*.07});o.g.rotation.x=-.06}
}
{ // elephant, same sculpture as the gold one on the desk
 const o=O.ele=stage([0,.1,9.4],32),E=await(await fetch('elephant.json')).json(),HIP={rearN:[-1.62,1.35],foreN:[.42,1.15],rearF:[-1.25,1.05],foreF:[.8,1.15]},m=new THREE.MeshStandardMaterial({color:0x8a8a8a,roughness:.42,metalness:.35,flatShading:true}),P={};
 for(const n in E){const h=HIP[n]||[0,0],a=new Float32Array(E[n]);for(let i=0;i<a.length;i+=3){a[i]-=h[0];a[i+1]-=h[1]}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));g.computeVertexNormals();P[n]=mesh(g,m,h[0],h[1]);o.g.add(P[n])}
 o.g.position.y=-1.7;o.up=t=>{const w=t*3;[['rearN',0],['foreN',1.7],['rearF',3.14],['foreF',4.84]].forEach(([n,p])=>P[n].rotation.z=.24*Math.sin(w+p));o.g.rotation.y=-.18+.12*Math.sin(t*.8)}
}
export function shot(n,t){const o=O[n];o.up(t);r.setRenderTarget(rt);r.clear();r.render(o.s,o.c);r.setRenderTarget(null);r.clear();r.render(quad,qc);return r.domElement}
