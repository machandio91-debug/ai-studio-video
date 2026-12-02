const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const b=await chromium.launch({args:['--disable-gpu']});const p=await b.newPage({viewport:{width:1080,height:1920}});
await p.goto('file://'+__dirname+'/scene.html');
const FPS=30,DUR=8,N=FPS*DUR;
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-c:v','png','-i','-','-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart','reading_scene.mp4']);
for(let f=0;f<N;f++){const d=await p.evaluate(t=>{frame(t);return document.getElementById('c').toDataURL('image/png');},f/FPS);
 if(f===0) require('fs').writeFileSync('still.png',Buffer.from(d.split(',')[1],'base64'));
 if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done');})();
