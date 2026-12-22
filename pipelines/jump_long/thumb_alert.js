const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/alert_style.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    spaceBG(1); comet67(1420, 960, 2.4, 1); you(1500, 560, 0, 1, { mood: 'wow', s: 1.3, fly: true }); planet('earth', 1780, 140, 70, 1);
    alertFrame(ctx, W, H, { top: 'ONE JUMP', big: 'NEVER LAND', banner: 'WHERE IS THIS?', side: 'right' });
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
