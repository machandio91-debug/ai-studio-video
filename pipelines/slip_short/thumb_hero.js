// BIG HERO cover: hook art rendered in Remotion (SlipShortCover) + coverText on top.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/cover_text.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const art = 'data:image/png;base64,' + fs.readFileSync(__dirname + '/thumb_art.png').toString('base64');
  const d = await p.evaluate(async (art) => {
    const cv = document.getElementById('c'); cv.width = 1080; cv.height = 1920; const ctx = cv.getContext('2d');
    const im = new Image(); im.src = art; await im.decode(); ctx.drawImage(im, 0, 0, 1080, 1920);
    coverText(ctx, [{ t: '216 DAYS', x: 540, y: 1590, size: 215, col: '#ffc83d', stroke: '#0d1733', align: 'center', rot: -4, maxW: 960 }, { t: 'OF FALLING', x: 540, y: 1710, size: 96, col: '#fff', stroke: '#0d1733', align: 'center', rot: -4 }]);
    return cv.toDataURL('image/jpeg', 0.92);
  }, art);
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
