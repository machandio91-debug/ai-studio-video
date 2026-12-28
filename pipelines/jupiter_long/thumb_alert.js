const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/alert_style.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    decoBG(0.5, J.navy, J.plum, 1400, 560); jupiter(1420, 560, 470, 0.5); diver(1180, 170, 0.75, 0.3, { tilt: 0.5 });
    alertFrame(ctx, W, H, { top: 'NO GROUND', big: 'JUST FALLING', banner: 'WHAT IS AT JUPITER\'S CENTRE?', side: 'right' });
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
