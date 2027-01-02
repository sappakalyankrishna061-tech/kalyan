// node render.mjs            -> frames piped to video.mp4 (4 parallel browsers)
// node render.mjs --stills 1,2.5  -> stills/*.jpg for review
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import {spawn,execFileSync} from 'child_process';
const {chromium}=createRequire(import.meta.url)('playwright');
const FPS=30,DUR=23,ty={js:'text/javascript',json:'application/json',html:'text/html',woff2:'font/woff2',svg:'image/svg+xml',png:'image/png'};
const srv=http.createServer((q,s)=>{const f='.'+decodeURIComponent(q.url.split('?')[0]).replace(/\.\./g,'');fs.readFile(f=='./'?'./index.html':f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':ty[f.split('.').pop()]||'text/html'});s.end(d)})}).listen(0);
const port=srv.address().port;
const open=async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>{console.error('PAGE',e.stack);process.exit(1)});p.on('console',m=>(m.type()=='error'||m.text().startsWith('hits'))&&!/404/.test(m.text())&&console.error(m.text()));await p.goto(`http://localhost:${port}/${process.env.POST?"?post":""}`);await p.waitForFunction('window.ready',null,{timeout:90000});return[b,p]};
const grab=async(p,t)=>Buffer.from(await p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.96).slice(23)},t),'base64');
const a=process.argv.indexOf('--stills');
if(process.env.POST){const[b,p]=await open();fs.writeFileSync('post.png',Buffer.from(await p.evaluate(()=>{draw(27);return document.getElementById('c').toDataURL('image/png').slice(22)}),'base64'));await b.close()}
else if(a>0){fs.mkdirSync('stills',{recursive:true});const[b,p]=await open();for(const t of process.argv[a+1].split(',')){const s=Date.now();fs.writeFileSync(`stills/${(+t).toFixed(2).padStart(5,'0')}.jpg`,await grab(p,+t));console.log(t,Date.now()-s,'ms')}await b.close()}
else{ // segments; the trinity cut only differs in segment 4 (the hospital cards)
 const N=FPS*DUR,E=[0,115,230,345,460,575,N],tri=!!process.env.TRINITY,ids=tri?[4]:[0,1,2,3,4,5],name=k=>`part-${tri?'trinity':'tru'}-${k}.mp4`;
 const one=async k=>{const[b,p]=await open();const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','18','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',name(k)],{stdio:['pipe','inherit','inherit']});
  for(let i=E[k];i<E[k+1];i++){const d=await grab(p,i/FPS);if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r))}ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()};
 await Promise.all(ids.map(one));
 fs.writeFileSync('parts.txt',[0,1,2,3,4,5].map(k=>`file part-${tri&&k==4?'trinity':'tru'}-${k}.mp4`).join('\n'));
 execFileSync('ffmpeg',['-v','error','-y','-f','concat','-i','parts.txt','-c','copy','video.mp4'])}
srv.close();
