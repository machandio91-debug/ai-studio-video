const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/alert_style.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    facetBG(0.5); shower(1.3, 0.9, 260, 330, 12); ground(0); phaethon(780, 1060, 120, 0.4, 0.7, { dust: 1 });
    alertFrame(ctx, W, H, { top: 'SHOOTING STARS', big: 'FROM A ROCK', banner: 'WHERE DO THE GEMINIDS COME FROM?' });
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
