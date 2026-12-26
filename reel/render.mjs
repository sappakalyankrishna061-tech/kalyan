// node render.mjs            -> frames piped to video.mp4 (4 parallel browsers)
// node render.mjs --stills 1,2.5  -> stills/*.jpg for review
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import {spawn,execFileSync} from 'child_process';
const {chromium}=createRequire(import.meta.url)('playwright');
const FPS=30,DUR=34,ty={js:'text/javascript',json:'application/json',html:'text/html',woff2:'font/woff2',svg:'image/svg+xml',png:'image/png'};
const srv=http.createServer((q,s)=>{const f='.'+decodeURIComponent(q.url.split('?')[0]).replace(/\.\./g,'');fs.readFile(f=='./'?'./index.html':f,(e,d)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':ty[f.split('.').pop()]||'text/html'});s.end(d)})}).listen(0);
const port=srv.address().port;
const open=async()=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.error('PAGE',e.message));p.on('console',m=>m.type()=='error'&&console.error(m.text(),m.location().url));await p.goto(`http://localhost:${port}/${process.env.TRINITY?"?trinity":""}`);await p.waitForFunction('window.ready',null,{timeout:45000});return[b,p]};
const grab=async(p,t)=>Buffer.from(await p.evaluate(t=>{draw(t);return document.getElementById('c').toDataURL('image/jpeg',.96).slice(23)},t),'base64');
const a=process.argv.indexOf('--stills');
if(a>0){fs.mkdirSync('stills',{recursive:true});const[b,p]=await open();for(const t of process.argv[a+1].split(',')){const s=Date.now();fs.writeFileSync(`stills/${(+t).toFixed(2).padStart(5,'0')}.jpg`,await grab(p,+t));console.log(t,Date.now()-s,'ms')}await b.close()}
else{const N=FPS*DUR,K=4;await Promise.all([...Array(K)].map(async(_,k)=>{const[b,p]=await open();const lo=Math.floor(N*k/K),hi=Math.floor(N*(k+1)/K);const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',FPS,'-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','20','-preset','medium','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',`part${k}.mp4`],{stdio:['pipe','inherit','inherit']});
 for(let i=lo;i<hi;i++){const d=await grab(p,i/FPS);if(!ff.stdin.write(d))await new Promise(r=>ff.stdin.once('drain',r));if(i%60==0)console.log(i,'/',N)}ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close()}));
 fs.writeFileSync('parts.txt',[...Array(K)].map((_,k)=>`file part${k}.mp4`).join('\n'));
 execFileSync('ffmpeg',['-v','error','-y','-f','concat','-i','parts.txt','-c','copy','video.mp4']);for(let k=0;k<K;k++)fs.unlinkSync(`part${k}.mp4`);fs.unlinkSync('parts.txt')}
srv.close();
