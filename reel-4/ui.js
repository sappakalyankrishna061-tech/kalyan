// The editing app on the laptop screen. Everything is drawn here; no real product is shown.
import {film,drawFilm,SC,BRAND,opt} from './poster.js';
export const UW=2400,UH=1560,PV={x:1600,y:96,w:744,h:1322};
export const ui=document.createElement('canvas');ui.width=UW;ui.height=UH;const x=ui.getContext('2d');
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),out=v=>1-Math.pow(1-cl(v),4),io=v=>{v=cl(v);return v*v*(3-2*v)},mix=(a,b,k)=>a+(b-a)*k,h=n=>{const s=Math.sin(n*127.1)*43758.5;return s-Math.floor(s)};
const GD='#ffb01a',CO=['#ff7ac0','#8f7bff','#48d1b5','#ffd23e','#ff5f57','#59b8ff','#ff9640'],AG=['Trunk · cuts','Tusk · music','Ears · voice','Ivory · type','Stomp · beats','Tail · colour','Mama · checks'];
const thumbs=[];opt.cards=false;SC.forEach((s,i)=>{const e=i<SC.length-1?SC[i+1].a:36;drawFilm(Math.max(s.a,4)*.3+e*.7-(i==2?1.3:0));const c=document.createElement('canvas');c.width=180;c.height=320;const q=c.getContext('2d');q.imageSmoothingQuality='high';q.drawImage(film,0,0,180,320);thumbs.push(c)});opt.cards=true;
const TL={x:120,w:1370,y:930},px=t=>TL.x+(t-4)/32*TL.w;
const F=(w,s)=>x.font=`${w} ${s}px IT`,txt=(s,X,Y,c,w=600,z=22,al='left')=>{F(w,z);x.fillStyle=c;x.textAlign=al;x.textBaseline='middle';x.letterSpacing='0px';x.fillText(s,X,Y)},rr=(X,Y,w,hh,r,c)=>{x.fillStyle=c;x.beginPath();x.roundRect(X,Y,w,hh,r);x.fill()};
// clips: track, start, end, colour, label. They drop in during the opening build.
const CL=[];SC.forEach((s,i)=>{const a=Math.max(4,s.a),e=i<SC.length-1?SC[i+1].a:36;CL.push([0,a,e,'#d99a1e',s.n,i]);CL.push([1,a+.12,mix(a,e,.8),['#c9365a','#2f7fd0','#3d9a4b'][i%3],'type',-1]);if(i%2==0)CL.push([2,a+.3,mix(a,e,.65),'#7f5fd0','object',-1])});
for(const[a,b]of[[4.15,5.9],[6.6,7.5],[8,9.2],[9.7,11.4],[12,13.1],[15,17],[17.6,19.4],[20,21.7],[24,26.6],[27,28.6],[30.2,34.2]])CL.push([3,a,b,'#1f7f9c','voice',-2]);CL.push([4,4,36,'#2d6b3a','night shift score',-3]);
const TY=[0,92,146,200,262],TH=[84,46,46,54,72];
function cursor(X,Y,i,s=1){x.save();x.translate(X,Y);x.scale(s,s);x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=12;x.fillStyle='#fff';x.strokeStyle='#111';x.lineWidth=2;x.beginPath();x.moveTo(0,0);x.lineTo(0,36);x.lineTo(9,28);x.lineTo(16,42);x.lineTo(23,39);x.lineTo(16,25);x.lineTo(28,24);x.closePath();x.fill();x.stroke();F(600,26);const w=x.measureText(AG[i]).width;rr(24,40,w+32,44,10,CO[i]);x.shadowBlur=0;x.fillStyle='#17130c';x.textAlign='left';x.textBaseline='middle';x.fillText(AG[i],40,63);x.restore()}
const beat=T=>Math.exp(-((T*2)%1)*4);
export function drawUI(T){
 const build=cl((T-1.7)/2.1),Pt=T<4?null:T;
 // the preview: empty stage, then a fast scrub through the shots while the timeline fills, then the film itself
 let si=0;if(T<4){const q=[8.9,11.6,18.9,5.8,21,16.6,11.9,25.45,28.4,32.8];const k=T<1.7?4:Math.floor((T-1.7)/.23);si=drawFilm(T<1.7?18.9+T*.3:q[Math.min(k,9)]+(T%0.23))}else si=drawFilm(T);
 x.fillStyle='#0c0d11';x.fillRect(0,0,UW,UH);rr(0,0,UW,78,0,'#15171d');
 rr(24,17,44,44,10,'#000');x.drawImage(BRAND,30,26,32,21.5);txt('sugow studio',84,40,'#fff',800,26);['File','Edit','Scene','Sound','Agents'].forEach((s,i)=>txt(s,290+i*92,40,'#8d93a3',400,22));txt('night_shift_2027',980,32,'#fff',600,22,'center');txt('saved, 12 scenes',980,57,'#737a8b',400,17,'center');
 for(let i=0;i<7;i++){x.fillStyle=CO[i];x.beginPath();x.arc(1420+i*24,40,15,0,7);x.fill()}txt('7 elephants online',1620,40,'#fff',600,22);txt('Share',2085,40,'#c9cedb',600,24);rr(2176,14,190,50,10,GD);txt('Export',2271,40,'#17130c',800,26,'center');
 // library
 rr(16,94,470,780,12,'#14161c');txt('LIBRARY',40,124,'#737a8b',600,18);txt(`${Math.round(12*cl(build*1.4))} of 12`,462,124,'#737a8b',400,18,'right');
 thumbs.forEach((c,i)=>{const k=cl((T<1.7?1:(build*1.5-i*.07)*5)),X=36+(i%4)*110,Y=152+(i/4|0)*236;rr(X,Y,102,182,8,'#1d2029');if(k>0){x.save();x.globalAlpha=k;x.beginPath();x.roundRect(X,Y,102,182,8);x.clip();x.drawImage(c,X,Y,102,182);x.restore();if(i==si&&T>=4){x.lineWidth=5;x.strokeStyle=GD;x.beginPath();x.roundRect(X-3,Y-3,108,188,10);x.stroke()}}txt(SC[i].n.slice(0,2)+'.mov',X+2,Y+202,'#8d93a3',400,17)});
 // agents panel with a live log
 rr(500,94,560,780,12,'#14161c');txt('ELEPHANTS AT WORK',524,124,'#737a8b',600,18);
 AG.forEach((s,i)=>{const Y=172+i*50,on=(Math.floor(T*1.7+i*2.3)%4)!=0;x.fillStyle=CO[i];x.beginPath();x.arc(538,Y,9,0,7);x.fill();txt(s,560,Y,'#e6e9f1',600,23);const p=(T*.31+h(i))%1;rr(830,Y-5,180,10,5,'#262a35');rr(830,Y-5,180*(on?p:1),10,5,on?CO[i]:'#3d9a4b')});
 const LOG=['reading the night shift schedule','cut 03 lands on "elephant"','28 hospital lights: on','kick and clap on the beat','gold matched to the logo','checking every spelling twice','snare moved 40 ms earlier','clock hands set to 11:58','logo files: official versions','fireworks held until midnight','trunk raised','nobody forgot anything'];
 x.save();x.beginPath();x.rect(500,530,560,335);x.clip();const lo=T*1.6;for(let i=Math.floor(lo)-9;i<=lo;i++){if(i<-9)continue;const Y=842-(lo-i)*36,q=((i%12)+12)%12;x.globalAlpha=cl((Y-530)/80);txt('›',524,Y,CO[(q*3)%7],800,20);txt(LOG[q],548,Y,'#a9b0c0',400,20)}x.restore();
 // motion curve + sliders
 rr(1074,94,500,780,12,'#14161c');txt('MOTION',1098,124,'#737a8b',600,18);rr(1098,146,452,250,8,'#0d0e13');x.strokeStyle='#232733';x.lineWidth=1;for(let i=1;i<6;i++){x.beginPath();x.moveTo(1098+i*75,146);x.lineTo(1098+i*75,396);x.moveTo(1098,146+i*42);x.lineTo(1550,146+i*42);x.stroke()}
 x.strokeStyle=GD;x.lineWidth=5;x.beginPath();for(let i=0;i<=60;i++){const u=i/60,v=1-Math.pow(1-u,3+1.5*Math.sin(T*.8))*Math.cos(u*(4+2*Math.sin(T*.5)));x[i?'lineTo':'moveTo'](1112+u*424,376-v*190)}x.stroke();const u=(T*.5)%1;x.fillStyle='#fff';x.beginPath();x.arc(1112+u*424,376-(1-Math.pow(1-u,3+1.5*Math.sin(T*.8))*Math.cos(u*(4+2*Math.sin(T*.5))))*190,9,0,7);x.fill();
 ['Position','Scale','Glow','Grain','Tusk shine'].forEach((s,i)=>{const Y=440+i*48,v=.5+.42*Math.sin(T*(.5+i*.13)+i*2);txt(s,1098,Y,'#c9cedb',400,22);rr(1250,Y-3,240,6,3,'#2b303c');rr(1250,Y-3,240*v,6,3,GD);x.fillStyle='#fff';x.beginPath();x.arc(1250+240*v,Y,10,0,7);x.fill();txt(Math.round(v*100)+'%',1550,Y,'#8d93a3',400,19,'right')});
 txt('PROJECT COLOURS',1098,702,'#737a8b',600,18);['#ffb01a','#ece4d3','#121214','#ff3a1f','#faf6ec'].forEach((c,i)=>{rr(1098+i*70,724,56,56,8,c);x.strokeStyle='#3a3f4d';x.lineWidth=1.5;x.stroke()});txt('one gold, on paper and ink',1098,816,'#737a8b',400,20);
 // timeline
 rr(16,888,1558,656,12,'#14161c');const cur=T<4?4+32*(T<1.7?.5:((T-1.7)*.9)%1):T;const f=Math.floor(Math.max(0,cur-4)*30);txt(`00:00:${String(Math.floor(f/30)).padStart(2,'0')}:${String(f%30).padStart(2,'0')}`,40,924,GD,800,30);txt(T>=4?'▶ PLAYING':'● BUILDING',250,924,T>=4?'#4fd06b':'#ff5f57',800,20);txt('1080 × 1920, 30 fps',1550,924,'#737a8b',400,20,'right');
 for(let i=0;i<=32;i++){x.fillStyle=i%4?'#3a3f4d':'#8d93a3';x.fillRect(px(4+i),958,2,i%4?8:15);if(i%4==0)txt('0:'+String(i).padStart(2,'0'),px(4+i)+5,985,'#8d93a3',400,16)}
 for(let i=0;i<28;i++){x.fillStyle=i%4?GD:'#ff5f57';x.beginPath();const X=px(4+i*1.143);x.moveTo(X-5,944);x.lineTo(X+5,944);x.lineTo(X,953);x.fill()}
 const y0=1010;['V3','V2','V1','A1','A2'].forEach((s,i)=>{rr(28,y0+TY[i],78,TH[i],6,'#1d2029');txt(s,67,y0+TY[i]+TH[i]/2,'#8d93a3',600,19,'center')});
 CL.forEach(([tr,a,e,c,l,ti],n)=>{const k=T<1.7?1:cl((build*1.25-(a-4)/32*.95-tr*.05)/.10);if(k<=0)return;const X=px(a),w=px(e)-X-3,Y=y0+TY[tr]-(1-out(k))*90,H=TH[tr];x.save();x.globalAlpha=k;x.beginPath();x.roundRect(X,Y,w,H,7);x.fillStyle=c;x.fill();x.clip();
  if(ti>=0){for(let q=0;q<w;q+=48)x.drawImage(thumbs[ti],0,60,180,300-60,X+q,Y+20,48,H-20);x.fillStyle='rgba(0,0,0,.45)';x.fillRect(X,Y,w,20);txt(l,X+6,Y+11,'#fff',600,14)}
  else if(ti<=-2){x.fillStyle=ti==-2?'#8fe3ff':'#83dd8e';for(let q=2;q<w;q+=4){const v=(.25+.75*h(n*31+q))*(ti==-2?Math.sin(q/w*3.14)**.4:.35+.65*cl((q/w-.1)*1.4))*H*.42;x.fillRect(X+q,Y+H/2-v,2.4,v*2)}}
  else txt(l,X+7,Y+H/2,'rgba(255,255,255,.9)',600,15);if(cur>=a&&cur<e&&T>=4){x.fillStyle='rgba(255,255,255,.16)';x.fillRect(X,Y,w,H)}x.restore()});
 // transition markers row
 for(let i=0;i<64;i++){const X=px(4+i*.5);x.fillStyle=i%2?'#2b303c':'#59b8ff';x.fillRect(X,y0+350,i%2?3:5,26)}rr(TL.x,y0+396,TL.w,10,5,'#1d2029');rr(TL.x,y0+396,TL.w*cl((cur-4)/32),10,5,GD);
 const X=px(cur);x.fillStyle='#fff';x.fillRect(X-1.5,940,3,480);x.beginPath();x.moveTo(X-12,934);x.lineTo(X+12,934);x.lineTo(X+12,950);x.lineTo(X,964);x.lineTo(X-12,950);x.fill();
 for(let q=0;q<2;q++){const v=T<1.7?.6:cl(.45+.5*beat(T)*(T>6.5||T<4?1:.5)+.12*h(Math.floor(T*15)+q));rr(1524+q*20,1010,14,390,3,'#1d2029');const g=x.createLinearGradient(0,1400,0,1010);g.addColorStop(0,'#35c759');g.addColorStop(.7,'#d9e04a');g.addColorStop(1,'#ff5f57');x.fillStyle=g;x.fillRect(1524+q*20,1400-390*v,14,390*v)}
 // preview panel
 rr(1588,86,768+28,1458,12,'#1a1d26');txt('PREVIEW',1604,1440,'#737a8b',600,18);x.drawImage(film,PV.x,PV.y,PV.w,PV.h);txt(`scene ${String(si+1).padStart(2,'0')} of 12`,PV.x+PV.w,1440,'#a9b0c0',400,20,'right');
 rr(PV.x,1468,PV.w,6,3,'#2b303c');rr(PV.x,1468,PV.w*cl((cur-4)/32),6,3,GD);x.fillStyle='#fff';for(const s of[-1,1]){x.beginPath();x.moveTo(1972+s*70+s*14,1510);x.lineTo(1972+s*70-s*8,1498);x.lineTo(1972+s*70-s*8,1522);x.fill()}if(T>=4){x.fillRect(1962,1496,7,28);x.fillRect(1975,1496,7,28)}else{x.beginPath();x.moveTo(1962,1496);x.lineTo(1986,1510);x.lineTo(1962,1524);x.fill()}
 // cursors: swarm while building, then drift and visit the preview on scene changes
 AG.forEach((s,i)=>{const w=t=>{const k=Math.floor(t),f=io((t-k)*1.6),P=q=>T<4?[px(4+((q*.137+i*.143)%1)*32),1010+h(q*7+i)*300]:(q+i)%5==0&&T<20.5&&(T<9||T>14.5)?[PV.x+80+h(q+i*9)*520,PV.y+300+h(q*3+i)*800]:[560+h(q*5+i*3)*820,180+h(q*2+i*11)*1100];const a=P(k),b=P(k+1);return[mix(a[0],b[0],f),mix(a[1],b[1],f)]};const[a,b]=w(T*(T<4?2.4:.55)+i*.37);cursor(a,b,i)});
 return si}
