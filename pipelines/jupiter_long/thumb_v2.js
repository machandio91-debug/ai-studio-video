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
    decoBG(0.5, J.navy, J.plum, 1400, 560); jupiter(1420, 560, 470, 0.5); diver(1180, 170, 0.75, 0.3, { tilt: 0.5 });
    coverText(ctx, [{ t: 'FALL FOREVER?', x: 70, y: 900, size: 150, col: '#fff', maxW: 1000 }, { t: 'NO GROUND ON JUPITER', x: 80, y: 1010, size: 64, col: '#111', box: '#ffb347', maxW: 1000 }]);
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
