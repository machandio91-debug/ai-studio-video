const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/alert_style.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    spaceBG(1); earth(1350, 560, 380, 0.3, { flat: 0.35, water: 0.9 }); spinArcs(1350, 560, 420, 0.4, 3); spinArcs(1350, 560, 420, 0.9, 3);
    diver(1720, 190, 0.7, 0.3, { tilt: 0.9 });
    alertFrame(ctx, W, H, { top: 'SPINNING', big: 'TOO FAST', banner: 'WHAT BREAKS FIRST?', side: 'right' });
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
