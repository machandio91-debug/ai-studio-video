// New cover 28 Dec 2026 (risk fix): own text place and colours, no SCIENCE ALERT frame.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/alert_style.js' });
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/cover_text.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    thermBG(0.05, 0.3, 1, 2); sunBlob(540, 1500, 560, 1); earthBlob(260, 760, 110, 1); diver(620, 1000, 1.0, 0, { tilt: -0.6 }); speedLines(0.5, 0.7); legend(0.95);
    coverText(ctx, [{ t: '65 DAYS', x: 540, y: 960, size: 230, col: '#fff36b', align: 'center', maxW: 980 }, { t: 'FALLING TO THE CORE', x: 540, y: 1060, size: 66, col: '#fff', align: 'center', box: '#7a1f0c' }]);
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
