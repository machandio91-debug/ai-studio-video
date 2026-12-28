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
    wash(250, 1); ctx.fillStyle = lg(0, 700, 0, H, [[0, 'rgba(8,6,18,0)'], [0.55, 'rgba(8,6,18,0.92)'], [1, 'rgba(8,6,18,1)']]); ctx.fillRect(0, 0, W, H); school(760, 900, 1, 5, INK, -1, 0.9, 8); bubbles(560, 1060, 1, 12); diver(560, 1060, 1.35, 0, { light: Math.PI / 2, tilt: 0.1 }); snailfish(560, 1500, 0.9, 1, CREAM, 0.55); tape(260, 1);
    coverText(ctx, [{ t: '11 KM', x: 70, y: 1240, size: 240, col: '#5ef1ff', align: 'left', maxW: 940 }, { t: 'STRAIGHT DOWN', x: 80, y: 1340, size: 80, col: '#fff', align: 'left' }]);
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
