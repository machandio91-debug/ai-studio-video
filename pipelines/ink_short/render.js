const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const b=await chromium.launch({args:['--disable-gpu']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/ink.html');await p.evaluate(()=>document.fonts.load('60px Hand'));
const mode=process.argv[2];
if(mode==='still'){for(const t of process.argv[3].split(',').map(Number)){const d=await p.evaluate(t=>{frame(t);return document.getElementById('c').toDataURL('image/jpeg',0.85)},t);require('fs').writeFileSync('s_'+t+'.jpg',Buffer.from(d.split(',')[1],'base64'));}await b.close();return;}
const FPS=30,N=Math.ceil(41.0*FPS);
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','video.mp4']);
for(let f=0;f<N;f++){const d=await p.evaluate(t=>{frame(t);return document.getElementById('c').toDataURL('image/jpeg',0.92)},f/FPS);
 if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('rendered');})();
