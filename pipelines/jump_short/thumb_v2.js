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
    spaceBG(1); comet67(560, 1450, 1.8, 1); you(520, 1150, 0, 1, { mood: 'wow', s: 1.4, fly: true }); planet('earth', 900, 1000, 60, 1);
    coverText(ctx, [{ t: 'HOW HIGH?', x: 540, y: 1560, size: 190, col: '#ff6fb5', align: 'center', rot: -4, maxW: 980 }, { t: 'ONE JUMP, 9 WORLDS', x: 540, y: 1700, size: 70, col: '#fff', align: 'center', rot: -4 }]);
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
