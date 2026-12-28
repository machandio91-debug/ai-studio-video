const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/page.html'); await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    warmBG(0); earthSection(1330, 560, 470, 0, { tunnel: 1 }); diver(1330, 250, 1.0, 0.3, { tilt: 0.4 });
    arrow(700, 720, 1300, 620, 1, T.gold, 26);
    txt('JUMP', 520, 230, 190, { col: '#fff' }); txt('THROUGH', 520, 420, 150, { col: T.gold });
    label('38 OR 42 MIN?', 520, 640, 70, 1, T.magma, '#fff');
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
