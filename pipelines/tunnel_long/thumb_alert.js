const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/alert_style.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    warmBG(0); earthSection(1380, 540, 520, 0, { tunnel: 1 }); diver(1380, 200, 0.9, 0.3, { tilt: 0.4 });
    alertFrame(ctx, W, H, { top: 'A HOLE THROUGH', big: 'THE EARTH', banner: 'HOW LONG IS THE FALL? 38 OR 42 MINUTES', side: 'right' });
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
