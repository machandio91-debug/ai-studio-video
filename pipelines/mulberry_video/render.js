const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const [,, mode, a1, a2, a3] = process.argv;
const TL = JSON.parse(fs.readFileSync(__dirname + '/timeline.json'));
const FPS = 30;
(async () => {
  const b = await chromium.launch({ args: ['--disable-gpu'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + __dirname + '/page.html');
  await p.evaluate(tl => setup(tl), TL);
  await p.evaluate(() => Promise.all([document.fonts.load("700 40px Montserrat"),document.fonts.load("800 40px Montserrat")]));
  if (mode === 'still') {
    for (const t of a1.split(',').map(Number)) {
      const d = await p.evaluate(t => { frame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.85); }, t);
      fs.writeFileSync(`${a2}/f_${t.toFixed(1)}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
    }
  } else { // seg start end out
    const f0 = +a1, f1 = +a2;
    const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', a3]);
    for (let f = f0; f < f1; f++) {
      const d = await p.evaluate(t => { frame(t); return document.getElementById('c').toDataURL('image/jpeg', 0.93); }, f / FPS);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 300 === 0) console.log(a3, f, '/', f1);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  if (errs.length) console.log('ERRORS', [...new Set(errs)].slice(0, 5));
  await b.close();
})();
