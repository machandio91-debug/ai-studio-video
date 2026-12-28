// New cover 28 Dec 2026 (risk fix): own text place and colours, no SCIENCE ALERT frame.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/alert_style.js' });
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/cover_text.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    spaceBG(1); earth(1350, 560, 380, 0.3, { flat: 0.35, water: 0.9 }); spinArcs(1350, 560, 420, 0.4, 3); spinArcs(1350, 560, 420, 0.9, 3);
    diver(1720, 190, 0.7, 0.3, { tilt: 0.9 });
    coverText(ctx, [{ t: '24 H → 2 H', x: 960, y: 220, size: 190, col: '#7ef9ff', align: 'center', maxW: 1500 }, { t: 'ONE DAY ON EARTH', x: 960, y: 320, size: 72, col: '#fff', align: 'center' }]);
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
