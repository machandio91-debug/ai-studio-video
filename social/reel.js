// Renders a 9:16 animated Reel (1080x1920, 30fps MP4) for one Science Wonders post.
// Usage: node reel.js content/week-01.json 2026-12-01 [voice.wav]
// Output: out/<date>_science_reel.mp4  (if voice.wav is given it is mixed in and sets the length)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const { chromium } = require('playwright');

const [contentFile, date, voice] = process.argv.slice(2);
const day = JSON.parse(fs.readFileSync(contentFile, 'utf8')).find(d => d.date === date);
if (!day) { console.error('no content for', date); process.exit(1); }
const post = day.science;
const FPS = 30;
let seconds = 14;
if (voice) {
  const d = parseFloat(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice]).toString());
  seconds = Math.max(8, Math.ceil(d + 1.5));
}
const frames = seconds * FPS;

function stars(n, seed) {
  let s = seed, out = '';
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const rad = r() < 0.9 ? r() * 1.6 + 0.4 : r() * 2.2 + 1.8;
    out += `<circle class="tw" style="animation-delay:-${(r() * 3).toFixed(2)}s" cx="${(r() * 1080).toFixed(0)}" cy="${(r() * 1920).toFixed(0)}" r="${rad.toFixed(2)}" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`;
  }
  return out;
}

const words = post.body.split(' ').map((w, i) => `<span style="animation-delay:${(2.2 + i * 0.12).toFixed(2)}s">${w}</span>`).join(' ');
const ctaAt = Math.max(6, seconds - 3.2);
const html = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@800;900&family=Inter:wght@500;600&display=block" rel="stylesheet">
<style>
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:#050d1c}
.bg{position:absolute;inset:-80px;background:radial-gradient(90% 60% at 75% 15%,#1d4e8f 0%,#0B1D3A 55%,#050d1c 100%);animation:drift ${seconds}s linear forwards}
@keyframes drift{from{transform:scale(1.05)}to{transform:scale(1.18) translate(-20px,20px)}}
svg{position:absolute;inset:0}
.tw{animation:tw 3s ease-in-out infinite alternate}@keyframes tw{from{opacity:.2}to{opacity:1}}
.planet{position:absolute;left:640px;top:170px;animation:float 6s ease-in-out infinite alternate}
@keyframes float{from{transform:translateY(0) rotate(0)}to{transform:translateY(30px) rotate(4deg)}}
.brand{position:absolute;top:120px;left:90px;font:900 34px Montserrat;color:#fff;letter-spacing:.05em;opacity:0;animation:in .6s .1s forwards}
.wrap{position:absolute;left:90px;right:90px;top:620px}
.kicker{display:inline-block;background:#00D4FF;color:#0B1D3A;font:900 32px Montserrat;letter-spacing:.18em;padding:14px 28px;border-radius:999px;opacity:0;animation:pop .5s .3s forwards}
h1{font:900 96px/1.05 Montserrat;color:#fff;margin:44px 0 0;opacity:0;animation:up .8s .7s cubic-bezier(.2,.8,.2,1) forwards}
.bar{width:0;height:12px;border-radius:6px;background:#00D4FF;margin:50px 0 46px;animation:bar .6s 1.6s forwards}
p{font:500 50px/1.45 Inter;color:#d8eeff;margin:0}
p span{opacity:0;display:inline-block;animation:in .35s forwards}
.cta{position:absolute;left:90px;right:90px;bottom:260px;text-align:center;font:800 46px Montserrat;color:#0B1D3A;background:#00D4FF;border-radius:28px;padding:34px;opacity:0;animation:pop .6s ${ctaAt}s forwards;box-shadow:0 0 60px rgba(0,212,255,.5)}
@keyframes in{to{opacity:1}}
@keyframes up{from{opacity:0;transform:translateY(60px)}to{opacity:1;transform:none}}
@keyframes pop{0%{opacity:0;transform:scale(.7)}70%{opacity:1;transform:scale(1.06)}100%{opacity:1;transform:scale(1)}}
@keyframes bar{to{width:160px}}
</style></head><body>
<div class="bg"></div>
<svg width="1080" height="1920">${stars(220, 5)}</svg>
<svg class="planet" width="380" height="300" viewBox="-190 -150 380 300" style="position:absolute">
 <defs><radialGradient id="pl" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8ff0ff"/><stop offset=".45" stop-color="#1b6fc4"/><stop offset="1" stop-color="#071830"/></radialGradient></defs>
 <ellipse rx="180" ry="40" transform="rotate(-20)" fill="none" stroke="#7fe9ff" stroke-width="12" opacity=".5"/>
 <circle r="110" fill="url(#pl)"/>
 <path d="M -180 0 A 180 40 0 0 0 180 0" transform="rotate(-20)" fill="none" stroke="#bff4ff" stroke-width="12"/>
</svg>
<div class="brand">SCIENCE WONDERS</div>
<div class="wrap"><span class="kicker">DID YOU KNOW?</span><h1>${post.headline}</h1><div class="bar"></div><p>${words}</p></div>
<div class="cta">Follow for daily science</div>
</body></html>`;

(async () => {
  const outDir = path.join(__dirname, 'out');
  const frameDir = path.join(outDir, 'frames');
  fs.rmSync(frameDir, { recursive: true, force: true });
  fs.mkdirSync(frameDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate(() => document.getAnimations().forEach(a => a.pause()));
  for (let f = 0; f < frames; f++) {
    const t = (f / FPS) * 1000;
    await page.evaluate(t => document.getAnimations().forEach(a => { a.currentTime = t; }), t);
    await page.screenshot({ path: path.join(frameDir, `f${String(f).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 90 });
  }
  await browser.close();
  const out = path.join(outDir, `${date}_science_reel.mp4`);
  const args = ['-y', '-framerate', String(FPS), '-i', path.join(frameDir, 'f%04d.jpg')];
  if (voice) args.push('-i', voice, '-c:a', 'aac', '-b:a', '160k', '-af', 'adelay=600|600');
  else args.push('-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-c:a', 'aac', '-shortest');
  args.push('-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-preset', 'medium', '-crf', '20', '-r', String(FPS), '-t', String(seconds), '-movflags', '+faststart', out);
  execFileSync('ffmpeg', args, { stdio: 'ignore' });
  fs.rmSync(frameDir, { recursive: true, force: true });
  console.log('reel:', out, seconds + 's');
})();
