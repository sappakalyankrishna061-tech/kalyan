// The film that plays on the city's screens.
const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
export{cv as film};
await Promise.all([400,600,800].map(w=>document.fonts.load(`${w} 50px IT`)));
const {shot}=await import('./objects.js');
export const DUR=38;export{LG,BRAND};
const CR='#ece4d3',RD='#2457ff',GO='#ffb42a',BK='#0c0c10',IK='#121214',WH='#faf6ec';
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),out=x=>1-Math.pow(1-clamp(x),4),io=x=>{x=clamp(x);return x*x*(3-2*x)},back=x=>{x=clamp(x)-1;return x*x*(2.6*x+1.6)+1};
let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
const layer=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
const grain=[0,1,2,3].map(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),d=x.createImageData(512,512);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=rnd()*255;d.data[i+3]=20}x.putImageData(d,0,0);return c});
const img=async s=>{try{const r=await fetch(s);if(!r.ok)return null;const i=new Image();i.src=s;await i.decode();return i}catch{return null}};
// Official logo files dropped in logos/ replace the typeset names automatically.
const LG=[];for(const [f,n] of[new URLSearchParams(location.search).has('trinity')?['trinity-health','Trinity Health']:['tru-health','Tru Health'],['corewell-health','Corewell Health'],['henry-ford-health','Henry Ford Health']])LG.push({n,i:await img(`logos/${f}.svg`)||await img(`logos/${f}.png`)});
const BRAND=await img('logos/sugow-ai.png');

const mix=(a,b,k)=>a+(b-a)*k;const OUTL=[[[471,72],[413,19],[326,19],[298,39],[296,90],[285,144],[351,125],[258,178],[288,92],[278,31],[324,2],[129,51],[2,216],[61,194],[19,344],[82,345],[95,304],[133,279],[223,279],[254,307],[245,345],[307,345],[328,272],[388,233],[457,317],[515,290],[515,257],[502,247],[492,271],[469,271],[447,159]]].map(p=>{const q=new Path2D();p.forEach(([x,y],i)=>q[i?'lineTo':'moveTo'](x-258,y-172));q.closePath();return q});
function rot(x,X,Y,a,f){x.save();x.translate(X,Y);x.rotate(a);f();x.restore()}
function circ(x,X,Y,r,c){x.fillStyle=c;x.beginPath();x.arc(X,Y,Math.max(0,r),0,7);x.fill()}
function furn(x,fg,t,n){ // poster furniture
 x.fillStyle=fg;x.strokeStyle=fg;x.lineWidth=2;circ(x,86,206,8,fg);x.fillRect(102,198,16,16);x.strokeRect(130,192,86,28);x.font='600 19px IT';x.textAlign='center';x.textBaseline='middle';x.fillText('2027',173,207);
 x.textAlign='left';x.font='600 21px IT';x.fillText('Sugow AI',78,1700);x.globalAlpha=.6;x.font='400 21px IT';x.fillText('City of 28',78,1727);x.globalAlpha=1;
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
function fire(x,t){sd=1234;const B=[[.0,300,560],[.18,800,470],[.75,900,1010],[1.0,190,860],[1.25,900,800],[1.65,160,1000],[1.95,330,430],[2.15,850,600]];B.forEach(([d,X,Y],b)=>{const n=90,k=t-d;const rs=[...Array(n)].map(()=>[rnd()*6.283,.35+rnd()*.65,rnd()]);if(k<0||k>1.9)return;const c=[WH,RD,GO][b%3];x.lineCap='round';
  if(k<.12){x.globalAlpha=1-k/.12;glow(x,X,Y,520,'rgba(255,220,190,.55)')}
  for(const[a,v,q]of rs){const R=u=>370*v*(1-Math.exp(-3.1*u)),u0=Math.max(0,k-.13),f=clamp(1.15-k/1.75)*(k>.9?(.45+.55*Math.sin(k*38+q*40)):1);if(f<=0)continue;x.globalAlpha=clamp(f);x.strokeStyle=q>.86?WH:c;x.lineWidth=3.6*(1-k/2.4);x.beginPath();x.moveTo(X+Math.cos(a)*R(u0),Y+Math.sin(a)*R(u0)+115*u0*u0);x.lineTo(X+Math.cos(a)*R(k),Y+Math.sin(a)*R(k)+115*k*k);x.stroke()}});x.globalAlpha=1}
function confetti(x,t){sd=77;for(let i=0;i<110;i++){const a=-1.57+(rnd()-.5)*1.7,v=1100+rnd()*1500,s=rnd()*20+10,q=rnd(),X=W/2+Math.cos(a)*v*(1-Math.exp(-1.5*t))*.62,Y=2000+Math.sin(a)*v*(1-Math.exp(-1.7*t))+230*t*t,c=[RD,WH,GO,IK][i%4];rot(x,X,Y,q*6+t*(q*8-4),()=>{x.scale(1,Math.cos(t*7+q*9));x.fillStyle=c;x.fillRect(-s/2,-s/4,s,s/2)})}}
function ecg(x,y,p,c,lw=7){const f=u=>{const v=((u%360)+360)%360;return v<120?0:v<140?-Math.sin((v-120)/20*3.14)*26:v<165?0:v<175?(v-165)*3.4:v<190?34-(v-175)*17:v<206?-221+(v-190)*18.6:v<216?77-(v-206)*7.7:v<250?0:v<285?-Math.sin((v-250)/35*3.14)*38:0};x.strokeStyle=c;x.lineWidth=lw;x.lineJoin='round';x.lineCap='round';x.beginPath();const e=W*p;for(let X=0;X<=e;X+=2)x[X?'lineTo':'moveTo'](X,y+f(X));x.stroke();if(p<1)circ(x,e,y+f(e),14,c)}
const L=400,B=800;
const G2='rgba(60,110,255,.30)';
const card=(x,t)=>LG.forEach((l,i)=>{const k=t-.12-i*.18;if(k<=0||!opt.cards)return;const e=back(k/.45);rot(x,540+(1-out(k/.35))*(i%2?-900:900),760+i*340,[-.02,.016,-.012][i]+(1-e)*.2,()=>{x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=40;x.shadowOffsetY=20;x.fillStyle='#fff';x.fillRect(-470,-148,940,296);x.shadowColor='transparent';if(l.i){const s=Math.min(790/l.i.width,200/l.i.height);x.drawImage(l.i,-l.i.width*s/2,-l.i.height*s/2,l.i.width*s,l.i.height*s)}else{x.fillStyle=IK;x.font='600 108px IT';x.letterSpacing='-3px';x.textAlign='center';x.textBaseline='middle';x.fillText(l.n,0,6)}})});
export const opt={cards:true};
export const SC=[
{a:0,bg:RD,d(x,t,T){furn(x,WH,t);circ(x,540,1180,430*back((t+.4)/.6),IK);obj(x,'ele',t+.6,540,1180,1.1,{t:T});words(x,T,[[["There's",.2,L,104],['an',.4,L,104]],[['elephant',.78,B,196]],[['loose.',1.86,B,250,GO]]],540,185,WH)}},
{a:4,bg:BK,d(x,t,T){glow(x,540,1130,900,G2);stars(x,t);circ(x,540,1180,400*back(t/.6),RD);furn(x,WH,t);obj(x,'clock',t+.2,540,1200,.98,{t});words(x,T,[[["Everyone's",4.25,L,110]],[['looking',4.8,B,190],['up.',5.13,B,190,GO]]],540,280,WH)}},
{a:6.5,bg:CR,d(x,t,T){circ(x,540,1220,390*back(t/.5),RD);furn(x,IK,t);obj(x,'steth',t,540,1230,1.0);words(x,T,[[["Nobody's",6.65,L,110],['asking',6.89,L,110]],[["who's",7.69,B,176],['still',7.93,B,176]],[['at',8.17,B,176],['work.',8.33,B,176,RD]]],540,235,IK)}},
{a:9.75,bg:RD,d(x,t,T){const n=Math.round(28*out((t-.15)/.8));circ(x,540,1040,480*back(t/.5),IK);x.save();x.translate(540,1040);const k=1+.25*(1-out(t/.5));x.scale(k,k);x.font='800 740px IT';x.letterSpacing='-54px';x.textAlign='center';x.textBaseline='middle';x.fillStyle=GO;x.fillText(n,-26,38);x.restore();furn(x,WH,t);words(x,T,[[['hospitals',10.53,B,190],['are.',11.17,B,190]]],540,290,WH)}},
{a:12,bg:CR,d(x,t,T){x.fillStyle=RD;x.fillRect(200,1100-620*out(t/.5),680,1240*out(t/.5));furn(x,IK,t);card(x,t);words(x,T,[[['Still',12.1,B,150],['awake.',12.25,B,150,RD]]],540,300,IK)}},
{a:14.5,bg:'#0b1030',d(x,t,T){stars(x,t,100);furn(x,WH,t);glow(x,540,1180,820,G2);obj(x,'moon',t,540,1200,1.05,{flat:1});const e=back((T-14.87)/.5),w=640*e,h=w*BRAND.height/BRAND.width;if(e>0){x.save();x.shadowColor='rgba(0,0,0,.6)';x.shadowBlur=50;x.drawImage(BRAND,540-w/2,1200-h/2,w,h);x.restore()}words(x,T,[[['So',14.68,L,104],['Sugow',14.87,B,140,GO],['AI',15.43,B,140,GO]],[['is',15.91,L,130],['up,',16.07,B,190],['too.',16.31,B,190]]],540,260,WH)}},
{a:17.5,cut:1,bg:CR,d(x,t,T){circ(x,540,1220,400*back(t/.4),RD);furn(x,IK,t);obj(x,'hospital',t+.3,540,1200,.96,{t:t*2+1});words(x,T,[[['Every',17.55,L,140]],[['floor.',17.87,B,280]]],540,215,IK)}},
{a:18.75,cut:1,bg:RD,d(x,t,T){circ(x,540,1180,430*back(t/.35),IK);furn(x,WH,t);const m=Math.floor(clamp(t/1.2)*10*60+21*60)%1440,h=Math.floor(m/60);x.font='800 285px IT';x.letterSpacing='-14px';x.textAlign='center';x.textBaseline='middle';x.fillStyle=WH;x.fillText(`${h%12||12}:${String(m%60).padStart(2,'0')}`,533,1180);x.font='600 54px IT';x.letterSpacing='4px';x.fillStyle=GO;x.fillText(h>=12?'PM':'AM',540,1350);words(x,T,[[['Every',18.78,L,140]],[['shift.',19.15,B,280]]],540,215,WH)}},
{a:20,cut:1,bg:BK,d(x,t,T){stars(x,t+3,130);glow(x,540,1200,900,G2);furn(x,WH,t);obj(x,'moon',t+.3,540,1210,1.1,{flat:1});words(x,T,[[['Every',20.0,L,140]],[['night.',20.31,B,280,GO]]],540,215,WH)}},
{a:21.4,bg:RD,d(x,t,T){furn(x,WH,t);circ(x,540,1190,400*back(t/.5),IK);x.globalAlpha=.9;ecg(x,1230,clamp(t/1.3),GO,12);x.globalAlpha=1;obj(x,'heart',t,540,1190,.72,{t});words(x,T,[[['It',21.55,L,120],['never',21.77,L,120]],[['sleeps.',22.15,B,250]]],540,240,WH)}},
{a:23.25,bg:CR,d(x,t,T){circ(x,540,1150,420*back(t/.5),RD);furn(x,IK,t);ghost(x,'NEVER',340,1690,IK,T-23.7,1);obj(x,'ele',t,540,1130,1.14,{t:T});words(x,T,[[['It',23.4,L,120],['never',23.7,L,120]],[['forgets.',24.1,B,226]]],540,240,IK)}},
...['3','2','1'].map((n,i)=>({a:26+i,cut:i>0,bg:[RD,CR,BK][i],d(x,t){const f=[WH,IK,WH][i];x.strokeStyle=f;x.globalAlpha=.3;x.lineWidth=2;x.beginPath();x.moveTo(0,960);x.lineTo(W,960);x.moveTo(540,0);x.lineTo(540,H);x.stroke();for(const r of[430,490]){x.beginPath();x.arc(540,960,r,0,7);x.stroke()}
  x.globalAlpha=1;x.fillStyle=[GO,RD,GO][i];x.beginPath();x.moveTo(540,960);x.arc(540,960,430,-1.5708,-1.5708+6.283*clamp(t));x.fill();const k=1+.5*(1-out(t/.35))+t*.05;x.save();x.translate(540,960);x.scale(k,k);x.font='800 980px IT';x.textAlign='center';x.textBaseline='middle';x.fillStyle=f;x.fillText(n,0,56);x.restore()}})),
{a:29,cut:1,bg:'#0a0f2c',d(x,t,T){glow(x,540,1100,1000,'rgba(255,170,40,.32)');stars(x,t,50);fire(x,t);furn(x,WH,t);circ(x,540,1200,370*back(t/.6),GO);obj(x,'year',9,540,1200,1.04,{t:t,spin:0});confetti(x,t);words(x,T,[[['Happy',29.04,L,150]],[['New',29.44,B,236],['Year.',29.68,B,236]]],540,300,WH);if(t<.2){x.globalAlpha=1-t/.2;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalAlpha=1}}},
{a:32,bg:RD,d(x,t,T){snow(x,t,WH);furn(x,WH,t);circ(x,540,1090,450*back(t/.5),IK);const e=back((t-.1)/.55),w=640*e,h=w*BRAND.height/BRAND.width;if(e>0)x.drawImage(BRAND,540-w/2,970-h/2,w,h);words(x,T,[[['Sugow',32.35,B,160],['AI',32.45,B,160]]],540,1160,WH);
  words(x,T,[[['Comment',32.2,L,130]],[['2027.',32.5,B,300,GO]]],540,170,WH);words(x,T,[[['for',33.8,L,68],['everyone',33.96,B,68],['working',34.5,B,68],['tonight',34.92,B,68]]],540,1560,WH)}}];
const A=layer(),ax=A.getContext('2d'),Bv=layer(),bx=Bv.getContext('2d');
function scene(x,i,T){const s=SC[i],t=T-s.a;x.save();x.filter='none';x.globalAlpha=1;x.fillStyle=s.bg;x.fillRect(0,0,W,H);const z=1+.012*Math.max(0,t);x.translate(540,960);x.scale(z,z);x.translate(-540,-960);s.d(x,t,T);x.restore()}
const TR=.36; // whip-pan centred on each cut, directions alternate


export function drawFilm(T){let i=SC.length-1;while(i&&SC[i].a>T)i--;
 let j=-1;if(i<SC.length-1&&!SC[i+1].cut&&SC[i+1].a-T<TR/2)j=i+1;else if(i&&!SC[i].cut&&T-SC[i].a<TR/2)j=i;ctx.globalAlpha=1;ctx.filter='none';
 if(j<0){scene(ax,i,T);ctx.drawImage(A,0,0)}
 else{const u=clamp((T-SC[j].a+TR/2)/TR),e=x=>x<.5?8*x**4:1-(-2*x+2)**4/2,ver=j%3==0,D=(ver?H:W)*(j%2?1:-1),p=e(u),v=D*(e(u+.05)-e(u-.05))*.62;scene(ax,j-1,T);scene(bx,j,Math.max(T,SC[j].a));ctx.fillStyle=SC[j].bg;ctx.fillRect(0,0,W,H);
  const n=Math.abs(v)<4?1:16;for(let q=0;q<n;q++){ctx.globalAlpha=1/(q+1);const o=-D*p+v*(n>1?q/(n-1)-.5:0),a=o,b=o+D;ctx.drawImage(A,ver?0:a,ver?a:0);ctx.drawImage(Bv,ver?0:b,ver?b:0)}ctx.globalAlpha=1}
 const g=grain[Math.floor(T*15)%4];ctx.globalCompositeOperation='overlay';for(let y=0;y<H;y+=512)for(let x=0;x<W;x+=512)ctx.drawImage(g,x,y);ctx.globalCompositeOperation='source-over';return i}
