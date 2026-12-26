import {feature,mesh} from './node_modules/topojson-client/src/index.js';
const cv=document.getElementById('c'),W=1080,H=1920,ctx=cv.getContext('2d');
await Promise.all([400,600,800].map(w=>document.fonts.load(`${w} 50px IT`)));
const {shot}=await import('./objects.js');
export const DUR=34;
const CR='#ece4d3',RD='#ff2a12',BK='#0c0c10',IK='#121214',WH='#faf6ec';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),out=x=>1-Math.pow(1-clamp(x),4),io=x=>{x=clamp(x);return x*x*(3-2*x)},back=x=>{x=clamp(x)-1;return x*x*(2.6*x+1.6)+1};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const layer=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const grain=[0,1,2,3].map(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),d=x.createImageData(512,512);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=rnd()*255;d.data[i+3]=20}x.putImageData(d,0,0);return c});
const img=async s=>{try{const r=await fetch(s);if(!r.ok)return null;const i=new Image();i.src=s;await i.decode();return i}catch{return null}};
// Official logo files dropped in logos/ replace the typeset names automatically.
const LG=[];for(const [f,n] of[new URLSearchParams(location.search).has('trinity')?['trinity-health','Trinity Health']:['tru-health','Tru Health'],['corewell-health','Corewell Health'],['henry-ford-health','Henry Ford Health']])LG.push({n,i:await img(`logos/${f}.svg`)||await img(`logos/${f}.png`)});
const BRAND=await img('logos/sugow-ai.svg')||await img('logos/sugow-ai.png');
const us=await (await fetch('node_modules/us-atlas/states-albers-10m.json')).json();
const nat=feature(us,us.objects.nation).features[0].geometry;const MS=.95,MX=(W-975*MS)/2,MY=800;
const natP=new Path2D();for(const pg of nat.type=='Polygon'?[nat.coordinates]:nat.coordinates)for(const ring of pg)ring.forEach(([x,y],i)=>natP[i?'lineTo':'moveTo'](x,y));
const stP=new Path2D();for(const l of mesh(us,us.objects.states,(a,b)=>a!==b).coordinates)l.forEach(([x,y],i)=>stP[i?'lineTo':'moveTo'](x,y));
const dots=[];for(let y=0,j=0;y<612;y+=11,j++)for(let x=j%2*6.5;x<975;x+=13)if(ctx.isPointInPath(natP,x,y))dots.push([x,y,rnd()]);

function rot(x,X,Y,a,f){x.save();x.translate(X,Y);x.rotate(a);f();x.restore()}
function circ(x,X,Y,r,c){x.fillStyle=c;x.beginPath();x.arc(X,Y,Math.max(0,r),0,7);x.fill()}
function furn(x,fg,t,n){ // poster furniture
 x.fillStyle=fg;x.strokeStyle=fg;x.lineWidth=2;circ(x,86,206,8,fg);x.fillRect(102,198,16,16);x.strokeRect(130,192,86,28);x.font='600 19px IT';x.textAlign='center';x.textBaseline='middle';x.fillText('2027',173,207);
 x.textAlign='left';x.font='600 21px IT';x.fillText('Sugow AI',78,1700);x.globalAlpha=.6;x.font='400 21px IT';x.fillText('New Year film',78,1727);x.globalAlpha=1;
 x.lineWidth=1.5;x.globalAlpha=.35;x.beginPath();x.moveTo(78,260);x.lineTo(78,260+520*out(t/1.2));x.stroke();x.globalAlpha=1;
 rot(x,985,1712,t*.5,()=>{x.lineWidth=3;x.beginPath();for(const a of[0,.785,1.57,2.355]){x.moveTo(-13*Math.cos(a),-13*Math.sin(a));x.lineTo(13*Math.cos(a),13*Math.sin(a))}x.stroke()});}
// words: [text, absTime, weight, size, colour?]; each word snaps in on its spoken time
function words(x,T,lines,cx,y,col,al='center'){for(const L of lines){const sz=Math.max(...L.map(w=>w[3]));y+=sz*1.02;let tw=0;const ms=L.map((w,i)=>{x.font=`${w[2]} ${w[3]}px IT`;x.letterSpacing=(-w[3]*.045)+'px';const m=x.measureText(w[0]).width,g=i<L.length-1?w[3]*.235:0;tw+=m+g;return[m,g]});
  let X=al=='center'?cx-tw/2:cx;L.forEach((w,i)=>{const k=clamp((T-w[1]+.05)/.24),e=out(k);if(k>0){x.save();x.font=`${w[2]} ${w[3]}px IT`;x.letterSpacing=(-w[3]*.045)+'px';x.textAlign='left';x.textBaseline='alphabetic';x.globalAlpha=clamp(k*2.2);if(k<1)x.filter=`blur(${(1-e)*18}px)`;x.fillStyle=w[4]||col;x.translate(X+ms[i][0]/2,y+(1-e)*34);x.scale(1+(1-e)*.12,1+(1-e)*.12);x.fillText(w[0],-ms[i][0]/2,0);x.restore()}X+=ms[i][0]+ms[i][1]})}}
function obj(x,n,t,X,Y,s,o={}){const e=back(t/.55);const c=shot(n,o.t??t);x.save();x.translate(X,Y+(1-e)*160);x.rotate((o.r||0)+(1-e)*(o.spin??-.25));x.scale(s*(.7+.3*e),s*(.7+.3*e));x.globalAlpha=clamp(t/.12);if(!o.flat){x.shadowColor='rgba(0,0,0,.42)';x.shadowBlur=36;x.shadowOffsetX=16;x.shadowOffsetY=26}x.drawImage(c,-540,-540);x.restore()}
function ghost(x,s,sz,y,c,t,d=1){if(t<0)return;x.save();x.font=`800 ${sz}px IT`;x.letterSpacing=-sz*.06+'px';x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=c;x.fillText(s,W/2-sz*.03,y+(1-out(t/.6))*260*d);x.restore()}
function stars(x,t,n=70){sd=99;for(let i=0;i<n;i++){const X=rnd()*W,Y=rnd()*1500,p=rnd()*7,s=rnd()*2.4+.6;x.globalAlpha=.25+.55*Math.abs(Math.sin(t*1.7+p));circ(x,X,Y,s,WH)}x.globalAlpha=1}
function glow(x,X,Y,r,c){const g=x.createRadialGradient(X,Y,0,X,Y,r);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H)}
function snow(x,t,c,n=60){sd=41;for(let i=0;i<n;i++){const X=rnd()*W,s=rnd()*3+1.5,v=60+s*45,Y=(rnd()*H+t*v)%H;x.globalAlpha=.75;circ(x,X+Math.sin(t+i)*22,Y,s,c)}x.globalAlpha=1}
function fire(x,t){sd=1234;const B=[[.0,300,560],[.18,800,470],[.75,900,1010],[1.0,190,860],[1.25,900,800],[1.65,160,1000],[1.95,330,430],[2.15,850,600]];B.forEach(([d,X,Y],b)=>{const n=90,k=t-d;const rs=[...Array(n)].map(()=>[rnd()*6.283,.35+rnd()*.65,rnd()]);if(k<0||k>1.9)return;const c=[WH,RD,'#ffc46b'][b%3];x.lineCap='round';
  if(k<.12){x.globalAlpha=1-k/.12;glow(x,X,Y,520,'rgba(255,220,190,.55)')}
  for(const[a,v,q]of rs){const R=u=>370*v*(1-Math.exp(-3.1*u)),u0=Math.max(0,k-.13),f=clamp(1.15-k/1.75)*(k>.9?(.45+.55*Math.sin(k*38+q*40)):1);if(f<=0)continue;x.globalAlpha=clamp(f);x.strokeStyle=q>.86?WH:c;x.lineWidth=3.6*(1-k/2.4);x.beginPath();x.moveTo(X+Math.cos(a)*R(u0),Y+Math.sin(a)*R(u0)+115*u0*u0);x.lineTo(X+Math.cos(a)*R(k),Y+Math.sin(a)*R(k)+115*k*k);x.stroke()}});x.globalAlpha=1}
function confetti(x,t){sd=77;for(let i=0;i<110;i++){const a=-1.57+(rnd()-.5)*1.7,v=1100+rnd()*1500,s=rnd()*20+10,q=rnd(),X=W/2+Math.cos(a)*v*(1-Math.exp(-1.5*t))*.62,Y=2000+Math.sin(a)*v*(1-Math.exp(-1.7*t))+230*t*t,c=[RD,WH,'#ffc46b',IK][i%4];rot(x,X,Y,q*6+t*(q*8-4),()=>{x.scale(1,Math.cos(t*7+q*9));x.fillStyle=c;x.fillRect(-s/2,-s/4,s,s/2)})}}
function ecg(x,y,p,c,lw=7){const f=u=>{const v=((u%360)+360)%360;return v<120?0:v<140?-Math.sin((v-120)/20*3.14)*26:v<165?0:v<175?(v-165)*3.4:v<190?34-(v-175)*17:v<206?-221+(v-190)*18.6:v<216?77-(v-206)*7.7:v<250?0:v<285?-Math.sin((v-250)/35*3.14)*38:0};x.strokeStyle=c;x.lineWidth=lw;x.lineJoin='round';x.lineCap='round';x.beginPath();const e=W*p;for(let X=0;X<=e;X+=2)x[X?'lineTo':'moveTo'](X,y+f(X));x.stroke();if(p<1)circ(x,e,y+f(e),14,c)}
const L=400,B=800;
const SC=[
{a:0,bg:BK,d(x,t,T){glow(x,540,1130,900,'rgba(255,60,30,.16)');stars(x,t);circ(x,540,1130,400*back(t/.6),RD);furn(x,WH,t);
  rot(x,540,1130,0,()=>{x.strokeStyle=WH;x.globalAlpha=.4;x.lineWidth=2;for(let i=0;i<60;i++){const a=i/60*6.283-1.57;if(i/60>t/2.2)break;x.beginPath();x.moveTo(Math.cos(a)*440,Math.sin(a)*440);x.lineTo(Math.cos(a)*(i%5?456:474),Math.sin(a)*(i%5?456:474));x.stroke()}x.globalAlpha=1});
  obj(x,'clock',t+.25,540,1150,.96,{t});words(x,T,[[['One',.5,L,92],['minute',.82,L,92],['to',1.14,L,92]],[['midnight.',1.3,B,190]]],540,300,WH)}},
{a:2.4,bg:CR,d(x,t,T){circ(x,540,1190,390*back(t/.6),RD);circ(x,130,880,30*back((t-.2)/.4),IK);furn(x,IK,t);obj(x,'hospital',t,540,1190,.86);words(x,T,[[['And',2.52,L,84],['somewhere,',3.04,L,84]],[['a',4,L,84],['hospital',4.16,B,120],['is',4.88,L,84]],[['still',5.16,B,150],['awake.',5.36,B,150,RD]]],540,265,IK)}},
{a:6.4,bg:RD,d(x,t,T){circ(x,540,1190,400*back(t/.55),'#ece4d3');circ(x,930,770,34*back((t-.2)/.4),WH);furn(x,WH,t);obj(x,'steth',t,515,1215,.98);
  words(x,T,[[['This',6.5,L,92],['year,',6.74,L,92]],[['Sugow',7.38,B,200],['AI',7.86,B,200]],[['stood',8.34,L,100],['beside',8.6,L,100]]],540,270,WH)}},
{a:9.0,bg:CR,d(x,t,T){const n=Math.round(28*out(t/.75));circ(x,540,1010,470*back(t/.5),RD);
  x.save();x.translate(540,1010);const k=1+.25*(1-out(t/.5));x.scale(k,k);x.font='800 740px IT';x.letterSpacing='-55px';x.textAlign='center';x.textBaseline='middle';x.fillStyle=IK;x.fillText(n,-28,40);x.restore();
  for(let i=0;i<28;i++){const e=back((t-.1-i*.026)/.3);if(e<=0)continue;const X=190+(i%14)*54,Y=1530+(i/14|0)*62;rot(x,X,Y,0,()=>{x.scale(e,e);x.fillStyle=i==27?RD:IK;x.fillRect(-15,-18,30,36);x.fillStyle=CR;for(const[a,b]of[[-8,-10],[2,-10],[-8,0],[2,0]])x.fillRect(a,b,6,6);x.fillRect(-3,9,6,9)})}
  furn(x,IK,t);words(x,T,[[['hospitals.',9.94,B,180]]],540,275,IK)}},
{a:11.1,bg:BK,d(x,t,T){glow(x,540,1110,800,'rgba(255,60,30,.2)');stars(x,t,40);furn(x,WH,t);x.save();x.translate(540,1110);const z=1.0+t*.035;x.scale(z,z);x.translate(-540,-1110);x.translate(MX,MY);x.scale(MS,MS);
  const w=t*760-60;for(const[X,Y,q]of dots){const D=Math.hypot(X-487,Y-300),k=(w-D)/70;if(k<0){x.globalAlpha=.16;circ(x,X,Y,3.2,WH);continue}const pulse=Math.exp(-k*.55);x.globalAlpha=1;circ(x,X,Y,3.7+pulse*4.2,pulse>.12||q>.8?RD:WH)}x.globalAlpha=.4*clamp(t/.6);x.strokeStyle=WH;x.lineWidth=1.6;x.stroke(natP);x.globalAlpha=.14*clamp(t);x.stroke(stP);x.restore();
  words(x,T,[[['All',11.27,L,92],['across',11.63,L,92]],[['the',12.15,B,210],['USA.',12.31,B,210,RD]]],540,290,WH)}},
{a:13.4,bg:CR,d(x,t,T){rot(x,540,1100,.0,()=>{x.fillStyle=RD;x.fillRect(-300,-520*out(t/.5),600,1040*out(t/.5))});circ(x,930,640,40*back((t-.3)/.4),IK);furn(x,IK,t);
  LG.forEach((l,i)=>{const k=t-.35-i*.4;if(k<=0)return;const e=back(k/.5);rot(x,540+(1-out(k/.4))*(i%2?-900:900),790+i*310,[-.028,.022,-.016][i]+(1-e)*.2,()=>{x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=40;x.shadowOffsetY=20;x.fillStyle='#fff';x.fillRect(-410,-130,820,260);x.shadowColor='transparent';
   if(l.i){const s=Math.min(660/l.i.width,170/l.i.height);x.drawImage(l.i,-l.i.width*s/2,-l.i.height*s/2,l.i.width*s,l.i.height*s)}else{x.fillStyle=IK;x.font='600 88px IT';x.letterSpacing='-3px';x.textAlign='center';x.textBaseline='middle';x.fillText(l.n,0,6)}
   circ(x,-378,-98,10,RD)})});
  words(x,T,[[['Names',13.56,L,84],['that',14.04,L,84]],[['families',14.28,B,150],['trust.',14.84,B,150]]],540,255,IK)}},
{a:17.4,bg:RD,d(x,t,T){circ(x,540,1160,400*back(t/.5),WH);furn(x,WH,t);obj(x,'steth',t,515,1180,.98,{t:t+1.5,spin:.4});words(x,T,[[['To',17.5,L,100],['every',17.76,L,100]],[['doctor.',18.08,B,220]]],540,290,WH)}},
{a:18.9,bg:BK,d(x,t,T){circ(x,540,1130,410*back(t/.5),RD);ecg(x,1130,out(t/.9),WH,8);furn(x,WH,t);obj(x,'heart',t,540,1150,.9,{t:T});words(x,T,[[['Every',18.99,L,100]],[['nurse.',19.39,B,230]]],540,290,WH)}},
{a:20.15,bg:'#101119',d(x,t,T){stars(x,t,110);furn(x,WH,t);glow(x,540,1130,760,'rgba(255,255,255,.13)');obj(x,'moon',t,540,1170,.98,{flat:1});words(x,T,[[['Every',20.24,L,100]],[['night',20.64,B,190],['shift.',20.96,B,190]]],540,290,WH)}},
{a:21.85,bg:CR,d(x,t,T){furn(x,IK,t);ecg(x,1200,clamp(t/1.5),RD,10);x.save();const z=1+t*.02;x.translate(540,850);x.scale(z,z);x.translate(-540,-850);words(x,T,[[['Thank',22.02,B,300]],[['you.',22.34,B,300,RD]]],540,480,IK);x.restore()}},
...['3','2','1'].map((n,i)=>({a:[23.95,25,26][i],cut:i>0,bg:[RD,CR,BK][i],d(x,t){const f=[WH,IK,WH][i];x.strokeStyle=f;x.globalAlpha=.3;x.lineWidth=2;x.beginPath();x.moveTo(0,960);x.lineTo(W,960);x.moveTo(540,0);x.lineTo(540,H);x.stroke();for(const r of[400,460]){x.beginPath();x.arc(540,960,r,0,7);x.stroke()}
  x.globalAlpha=1;x.fillStyle=[IK,RD,RD][i];x.beginPath();x.moveTo(540,960);x.arc(540,960,400,-1.5708,-1.5708+6.283*clamp(t));x.fill();const k=1+.5*(1-out(t/.35))+t*.05;x.save();x.translate(540,960);x.scale(k,k);if(t<.2)x.filter=`blur(${(1-out(t/.2))*22}px)`;x.font='800 860px IT';x.textAlign='center';x.textBaseline='middle';x.fillStyle=f;x.fillText(n,0,50);x.restore()}})),
{a:27,cut:1,bg:BK,d(x,t,T){glow(x,540,1100,1000,'rgba(255,60,30,.28)');stars(x,t,50);fire(x,t);furn(x,WH,t);const e=back(t/.6);circ(x,540,1200,350*e,RD);obj(x,'year',9,540,1200,1.0,{t:t,spin:0});confetti(x,t);words(x,T,[[['Happy',27.02,L,130]],[['New',27.42,B,220],['Year.',27.66,B,220]]],540,330,WH);
  if(t<.25){x.globalAlpha=1-t/.25;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalAlpha=1}}},
{a:29.4,bg:RD,d(x,t,T){snow(x,t,WH);furn(x,WH,t);circ(x,540,1060,T<30.72?46*back(t/.5)+10*Math.sin(t*9):56+384*back((T-30.72)/.45),IK);
  words(x,T,[[['From',29.52,L,84],['all',29.84,L,84],['of',30.04,L,84],['us',30.16,L,84],['at',30.64,L,84]]],540,300,WH);
  const k=T-30.8;if(k>0){if(BRAND){const s=Math.min(720/BRAND.width,300/BRAND.height)*back(k/.5);x.drawImage(BRAND,540-BRAND.width*s/2,1060-BRAND.height*s/2,BRAND.width*s,BRAND.height*s)}else words(x,T,[[['Sugow',30.8,B,190],['AI',31.28,B,190]]],540,905,WH)}
  words(x,T,[[['28',31.9,600,56],['hospitals.',31.95,600,56],['One',32.2,600,56],['new',32.25,600,56],['year.',32.3,600,56]]],540,1195,WH);
  ghost(x,'2027',430,1630,WH,T-31.9,1)}}];
const A=layer(),ax=A.getContext('2d'),Bv=layer(),bx=Bv.getContext('2d');
function scene(x,i,T){const s=SC[i],t=T-s.a;x.save();x.filter='none';x.globalAlpha=1;x.fillStyle=s.bg;x.fillRect(0,0,W,H);const z=1+.012*Math.max(0,t);x.translate(540,960);x.scale(z,z);x.translate(-540,-960);s.d(x,t,T);x.restore()}
const TR=.36; // whip-pan centred on each cut, directions alternate

window.draw=T=>{T=Math.min(T,DUR-.001);let i=SC.length-1;while(i&&SC[i].a>T)i--;
 let j=-1;if(i<SC.length-1&&!SC[i+1].cut&&SC[i+1].a-T<TR/2)j=i+1;else if(i&&!SC[i].cut&&T-SC[i].a<TR/2)j=i;
 ctx.globalAlpha=1;ctx.filter='none';
 if(j<0){scene(ax,i,T);ctx.drawImage(A,0,0)}
 else{const u=clamp((T-SC[j].a+TR/2)/TR),e=x=>x<.5?8*x**4:1-(-2*x+2)**4/2,ver=j%3==0,D=(ver?H:W)*(j%2?1:-1),p=e(u),v=D*(e(u+.05)-e(u-.05))*.62;
  scene(ax,j-1,T);scene(bx,j,Math.max(T,SC[j].a));ctx.fillStyle=SC[j].bg;ctx.fillRect(0,0,W,H);
  // composite both panels into one strip so the smear stays seamless
  const n=Math.abs(v)<4?1:30;for(let q=0;q<n;q++){ctx.globalAlpha=1/(q+1);const o=-D*p+v*(n>1?q/(n-1)-.5:0);const a=o,b=o+D;ctx.drawImage(A,ver?0:a,ver?a:0);ctx.drawImage(Bv,ver?0:b,ver?b:0)}ctx.globalAlpha=1}

 const g=grain[Math.floor(T*15)%4];ctx.globalCompositeOperation='overlay';for(let y=0;y<H;y+=512)for(let x=0;x<W;x+=512)ctx.drawImage(g,x,y);ctx.globalCompositeOperation='source-over';
 const vg=ctx.createRadialGradient(540,960,700,540,960,1250);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.28)');ctx.fillStyle=vg;ctx.fillRect(0,0,W,H);
 const f=T>DUR-.4?(T-DUR+.4)/.4:0;if(f){ctx.fillStyle=`rgba(0,0,0,${f})`;ctx.fillRect(0,0,W,H)}};
window.ready=true;
if(!navigator.webdriver){const t0=performance.now();(function l(){draw((performance.now()-t0)/1000%DUR);requestAnimationFrame(l)})()}
