// The film that plays inside the preview window.
const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const ctx=cv.getContext('2d');
export{cv as film};
await Promise.all([400,600,800].map(w=>document.fonts.load(`${w} 50px IT`)));
const {shot}=await import('./objects.js');
export const DUR=36;export{LG,BRAND};
const CR='#ece4d3',RD='#ffb01a',ALERT='#ff3a1f',BK='#0c0c10',IK='#121214',WH='#faf6ec';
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
 x.textAlign='left';x.font='600 21px IT';x.fillText('Sugow AI',78,1700);x.globalAlpha=.6;x.font='400 21px IT';x.fillText('Night shift',78,1727);x.globalAlpha=1;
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
const G2='rgba(255,170,40,.17)';
export const opt={cards:true};
export const SC=[
{a:0,n:'01 countdown',bg:BK,d(x,t,T){glow(x,540,1130,900,G2);stars(x,t);circ(x,540,1130,400*back(t/.6),RD);furn(x,WH,t);obj(x,'clock',t+.2,540,1150,.96,{t});
  words(x,T,[[["Everyone's",4.2,L,100]],[['counting',4.84,B,144],['down.',5.24,B,144,RD]]],540,300,WH)}},
{a:6.5,n:'02 hospital',bg:CR,d(x,t,T){circ(x,540,1190,390*back(t/.6),RD);circ(x,130,880,30*back((t-.2)/.4),IK);furn(x,IK,t);obj(x,'hospital',t,540,1190,.88);words(x,T,[[['Hospitals?',6.65,B,176]],[['Still',8.06,L,120],['working.',8.46,B,150,ALERT]]],540,290,IK)}},
{a:9.5,n:'03 elephant',bg:'#0e0f17',d(x,t,T){stars(x,t,110);furn(x,WH,t);glow(x,540,1130,760,'rgba(255,255,255,.13)');obj(x,'moon',t,540,1170,.98,{flat:1});
  const k=clamp((T-11.0)/1.4);if(T>10.6&&T<12.45){const s=.34+.75*k**2.2,X=1330-790*io((T-10.6)/1.3);x.save();x.filter=`brightness(${mix(.16,1.1,k*k)})`;x.translate(X,1190);x.scale(s,s);x.drawImage(shot('ele',T),-540,-540);x.restore()}
  if(T>12.45){const e=clamp((T-12.45)/.3),q=1+.015*Math.sin(T*5);x.save();x.globalAlpha=e;x.translate(540,1160);x.scale(1.3*q,1.3*q);x.setLineDash([16,12]);x.lineDashOffset=-T*40;x.lineWidth=5;x.strokeStyle=IK;for(const p of OUTL)x.stroke(p);x.setLineDash([]);x.restore();x.save();x.globalAlpha=clamp((T-12.9)*4);x.fillStyle=IK;x.beginPath();x.roundRect(300,1440,480,66,12);x.fill();x.fillStyle=WH;x.font='600 32px IT';x.textAlign='center';x.textBaseline='middle';x.fillText('elephant left the frame',540,1474);x.restore()}
  if(T>12.4&&T<12.75){x.globalAlpha=1-(T-12.4)/.35;x.fillStyle='#ffe2a0';x.fillRect(0,0,W,H);x.globalAlpha=1}
  words(x,T,[[['So',9.74,L,92],['Sugow',9.9,B,120,RD],['AI',10.46,B,120,RD],['sent',10.86,L,92]],[['an',12.05,L,120],['elephant.',12.29,B,190]]],540,270,WH)}},
{a:14.5,n:'04 night shift',bg:RD,d(x,t,T){furn(x,IK,t);circ(x,540,1080,420*back(t/.5),IK);const m=Math.floor(clamp(t/2.5)*7*60+23*60)%1440,h=Math.floor(m/60),s=`${h%12||12}:${String(m%60).padStart(2,'0')}`;x.save();x.beginPath();x.arc(540,1080,420,0,7);x.clip();sd=5;for(let i=0;i<26;i++){const a=rnd()*6.283,r=rnd()*400;x.globalAlpha=.5;circ(x,540+Math.cos(a)*r,1080+Math.sin(a)*r,2.5,WH)}x.globalAlpha=1;x.font='800 270px IT';x.letterSpacing='-14px';x.textAlign='center';x.textBaseline='middle';x.fillStyle=WH;x.fillText(s,533,1080);x.font='600 52px IT';x.letterSpacing='4px';x.fillStyle=RD;x.fillText(h>=12?'PM':'AM',540,1240);x.restore();
  for(let i=0;i<9;i++){const k=clamp((t-.15-i*.27)/.18);if(!k)continue;const a=-2.5+i*.62,r=505;x.save();x.translate(540+Math.cos(a)*r,1080+Math.sin(a)*r);x.rotate(a+1.57);x.scale(back(k),back(k));x.fillStyle=IK;x.beginPath();x.ellipse(0,0,27,31,0,0,7);x.fill();for(const q of[-19,0,19]){x.beginPath();x.arc(q,-38+Math.abs(q)*.25,8,0,7);x.fill()}x.restore()}
  words(x,T,[[['It',15.05,L,100],['walks',15.16,L,100],['every',15.64,L,100]],[['night',15.96,B,176],['shift.',16.28,B,176]]],540,235,IK)}},
{a:17.25,n:'05 never forgets',bg:CR,d(x,t,T){circ(x,540,1130,410*back(t/.5),RD);furn(x,IK,t);ghost(x,'NEVER',350,1650,IK,T-18.05,1);obj(x,'ele',t,540,1120,1.12,{t:T});words(x,T,[[['And',17.66,L,100],['it',17.77,L,100]],[['never',18.09,B,148],['forgets.',18.41,B,148]]],540,270,IK)}},
{a:19.75,n:'06 twenty-eight',bg:RD,d(x,t,T){const n=Math.round(28*out((t-.1)/.75));circ(x,540,1010,450*back(t/.5),IK);x.save();x.translate(540,1010);const k=1+.25*(1-out(t/.5));x.scale(k,k);x.font='800 700px IT';x.letterSpacing='-52px';x.textAlign='center';x.textBaseline='middle';x.fillStyle=WH;x.fillText(n,-26,38);x.restore();
  for(let i=0;i<28;i++){const e=back((t-.1-i*.026)/.3);if(e<=0)continue;const X=190+(i%14)*54,Y=1530+(i/14|0)*62;rot(x,X,Y,0,()=>{x.scale(e,e);x.fillStyle=IK;x.fillRect(-15,-18,30,36);x.fillStyle=RD;for(const[a,b]of[[-8,-10],[2,-10],[-8,0],[2,0]])x.fillRect(a,b,6,6);x.fillRect(-3,9,6,9)})}
  furn(x,IK,t);words(x,T,[[['hospitals.',20.72,B,186]]],540,275,IK)}},
{a:21.5,n:'07 logos',bg:CR,d(x,t,T){x.fillStyle=RD;x.fillRect(240,1100-560*out(t/.5),600,1120*out(t/.5));circ(x,930,480,40*back((t-.3)/.4),IK);furn(x,IK,t);
  LG.forEach((l,i)=>{const k=t-.2-i*.25;if(k<=0||!opt.cards)return;const e=back(k/.5);rot(x,540+(1-out(k/.4))*(i%2?-900:900),760+i*330,[-.028,.022,-.016][i]+(1-e)*.2,()=>{x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=40;x.shadowOffsetY=20;x.fillStyle='#fff';x.fillRect(-440,-140,880,280);x.shadowColor='transparent';if(l.i){const s=Math.min(730/l.i.width,185/l.i.height);x.drawImage(l.i,-l.i.width*s/2,-l.i.height*s/2,l.i.width*s,l.i.height*s)}else{x.fillStyle=IK;x.font='600 98px IT';x.letterSpacing='-3px';x.textAlign='center';x.textBaseline='middle';x.fillText(l.n,0,6)}circ(x,-405,-106,10,RD)})});
  words(x,T,[[['Same',21.7,B,130],['night.',21.85,B,130]],[['Lights',22.1,B,130],['on.',22.25,B,130,ALERT]]],540,230,IK)}},
...['3','2','1'].map((n,i)=>({a:24+i,n:'0'+(8+i)+' '+['three','two','one'][i],cut:i>0,bg:[RD,CR,BK][i],d(x,t){const f=[IK,IK,WH][i];x.strokeStyle=f;x.globalAlpha=.3;x.lineWidth=2;x.beginPath();x.moveTo(0,960);x.lineTo(W,960);x.moveTo(540,0);x.lineTo(540,H);x.stroke();for(const r of[400,460]){x.beginPath();x.arc(540,960,r,0,7);x.stroke()}
  x.globalAlpha=1;x.fillStyle=[WH,RD,RD][i];x.beginPath();x.moveTo(540,960);x.arc(540,960,400,-1.5708,-1.5708+6.283*clamp(t));x.fill();const k=1+.5*(1-out(t/.35))+t*.05;x.save();x.translate(540,960);x.scale(k,k);if(t<.2)x.filter=`blur(${(1-out(t/.2))*22}px)`;x.font='800 860px IT';x.textAlign='center';x.textBaseline='middle';x.fillStyle=f;x.fillText(n,0,50);x.restore()}})),
{a:27,n:'11 happy new year',cut:1,bg:BK,d(x,t,T){glow(x,540,1100,1000,'rgba(255,170,40,.30)');stars(x,t,50);fire(x,t);furn(x,WH,t);circ(x,540,1200,350*back(t/.6),RD);obj(x,'year',9,540,1200,1.0,{t:t,spin:0});confetti(x,t);words(x,T,[[['Happy',27.04,L,130]],[['New',27.44,B,220],['Year.',27.68,B,220]]],540,330,WH);if(t<.25){x.globalAlpha=1-t/.25;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.globalAlpha=1}}},
{a:30,n:'12 comment',bg:RD,d(x,t,T){snow(x,t,WH);furn(x,IK,t);circ(x,540,1010,430*back(t/.5),IK);const e=back((t-.1)/.55),w=600*e,h=w*BRAND.height/BRAND.width;if(e>0)x.drawImage(BRAND,540-w/2,900-h/2,w,h);words(x,T,[[['Sugow',30.35,B,150],['AI',30.45,B,150]]],540,1090,WH);
  words(x,T,[[['Comment',30.23,L,112]],[['2027.',30.71,B,250]]],540,190,IK);
  const b=back((T-31.2)/.4);if(b>0){x.save();x.translate(540,1560);x.scale(b,b);x.fillStyle=WH;x.beginPath();x.roundRect(-400,-62,800,124,62);x.fill();const s='2027'.slice(0,Math.floor(clamp((T-31.6)/.7)*4.01));x.font='600 58px IT';x.textAlign='left';x.textBaseline='middle';x.fillStyle=s?IK:'#9a948a';x.fillText(s||'Add a comment…',-345,3);if(s&&T%1<.55)x.fillRect(-335+x.measureText(s).width,-30,4,60);circ(x,335,0,46,T>32.6?RD:'#d9d3c6');x.strokeStyle=IK;x.lineWidth=8;x.lineCap='round';x.lineJoin='round';x.beginPath();x.moveTo(335,20);x.lineTo(335,-20);x.moveTo(318,-4);x.lineTo(335,-21);x.lineTo(352,-4);x.stroke();x.restore()}}}];
const A=layer(),ax=A.getContext('2d'),Bv=layer(),bx=Bv.getContext('2d');
function scene(x,i,T){const s=SC[i],t=T-s.a;x.save();x.filter='none';x.globalAlpha=1;x.fillStyle=s.bg;x.fillRect(0,0,W,H);const z=1+.012*Math.max(0,t);x.translate(540,960);x.scale(z,z);x.translate(-540,-960);s.d(x,t,T);x.restore()}
const TR=.36; // whip-pan centred on each cut, directions alternate


export function drawFilm(T){let i=SC.length-1;while(i&&SC[i].a>T)i--;
 let j=-1;if(i<SC.length-1&&!SC[i+1].cut&&SC[i+1].a-T<TR/2)j=i+1;else if(i&&!SC[i].cut&&T-SC[i].a<TR/2)j=i;ctx.globalAlpha=1;ctx.filter='none';
 if(j<0){scene(ax,i,T);ctx.drawImage(A,0,0)}
 else{const u=clamp((T-SC[j].a+TR/2)/TR),e=x=>x<.5?8*x**4:1-(-2*x+2)**4/2,ver=j%3==0,D=(ver?H:W)*(j%2?1:-1),p=e(u),v=D*(e(u+.05)-e(u-.05))*.62;scene(ax,j-1,T);scene(bx,j,Math.max(T,SC[j].a));ctx.fillStyle=SC[j].bg;ctx.fillRect(0,0,W,H);
  const n=Math.abs(v)<4?1:16;for(let q=0;q<n;q++){ctx.globalAlpha=1/(q+1);const o=-D*p+v*(n>1?q/(n-1)-.5:0),a=o,b=o+D;ctx.drawImage(A,ver?0:a,ver?a:0);ctx.drawImage(Bv,ver?0:b,ver?b:0)}ctx.globalAlpha=1}
 const g=grain[Math.floor(T*15)%4];ctx.globalCompositeOperation='overlay';for(let y=0;y<H;y+=512)for(let x=0;x<W;x+=512)ctx.drawImage(g,x,y);ctx.globalCompositeOperation='source-over';return i}
