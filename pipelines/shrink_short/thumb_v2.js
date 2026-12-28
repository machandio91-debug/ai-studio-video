// New cover 28 Dec 2026 (risk fix): own text place and colours, no SCIENCE ALERT frame.
// SCIENCE ALERT thumbnail: hero art rendered in Remotion (ShrinkShortCover) + alertFrame on top.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/alert_style.js' });
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/cover_text.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const art = 'data:image/png;base64,' + fs.readFileSync(__dirname + '/thumb_art.png').toString('base64');
  const d = await p.evaluate(async (art) => {
    const cv = document.getElementById('c'); cv.width = 1080; cv.height = 1920; const ctx = cv.getContext('2d');
    const im = new Image(); im.src = art; await im.decode(); ctx.drawImage(im, 0, 0, 1080, 1920);
    coverText(ctx, [{ t: '1% A DAY', x: 1010, y: 300, size: 190, col: '#9dff6b', align: 'right', rot: 3, maxW: 940 }, { t: 'EARTH KEEPS SHRINKING', x: 1010, y: 400, size: 58, col: '#fff', align: 'right', rot: 3 }]);
    return cv.toDataURL('image/jpeg', 0.92);
  }, art);
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
