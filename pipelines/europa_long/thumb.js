const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/page.html'); await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    spaceBG(0); europa(1300, 620, 470, 0.5, { cut: 1 }); glow(1300, 620, 420, 'rgba(41,211,195,0.35)');
    diver(330, 880, 1.0, 0.3, { tilt: 0.2 }); arrow(620, 820, 1540, 760, 1, E.coral, 26);
    txt('OCEAN UNDER', 560, 220, 130, { col: '#fff' }); txt('THE ICE', 560, 380, 150, { col: E.aqua });
    label('2× EARTH\'S WATER', 520, 640, 64, 1, E.coral, '#fff');
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
