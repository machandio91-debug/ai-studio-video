// SCIENCE ALERT thumbnail: hero art rendered in Remotion (BeachThumbArt) + alertFrame on top.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/page.html');
  await p.addScriptTag({ path: __dirname + '/../../channel-plan/tools/alert_style.js' });
  await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const art = 'data:image/png;base64,' + fs.readFileSync(__dirname + '/thumb_art.png').toString('base64');
  const d = await p.evaluate(async (art) => {
    const cv = document.getElementById('c'); cv.width = 1920; cv.height = 1080; const ctx = cv.getContext('2d');
    const im = new Image(); im.src = art; await im.decode(); ctx.drawImage(im, 30, 0, 150, 1080, 0, 0, 330, 1080); ctx.drawImage(im, 180, 0, 1590, 1080, 330, 0, 1590, 1080);
    alertFrame(ctx, 1920, 1080, { top: '1 BILLION YEARS', big: "WHO'S LEFT?", banner: 'SEA, AIR, OR ONE CRAB.', side: 'right' });
    return cv.toDataURL('image/jpeg', 0.92);
  }, art);
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
