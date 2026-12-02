const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await p.goto('file://' + __dirname + '/page.html'); await p.evaluate(() => document.fonts.load("900 40px Montserrat"));
  const d = await p.evaluate(() => {
    const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
    space(0); glow(W / 2, 1250, 1100, 'rgba(255,120,40,0.55)');
    venusBall(W / 2, 1350, 820, 0.5, { chevron: true }); glow(W / 2, 600, 500, 'rgba(255,200,90,0.35)');
    for (let i = 0; i < 5; i++) ln(W / 2 + 330 + i * 18, 330 - i * 40, W / 2 + 230 + i * 18, 470 - i * 40, 'rgba(255,255,255,0.35)', 6);
    diver(W / 2 + 160, 560, 1.7, 0.3, { heat: 0.9, tilt: 0.35 });
    arrow(W / 2 - 430, 760, W / 2 - 120, 620, 1, P.lava0, 26);
    txt('FALL INTO VENUS', W / 2, 140, 150, { col: '#fff' });
    label('465 °C BELOW', W / 2 - 520, 860, 64, 1, V.o0, P.white);
    return cv.toDataURL('image/jpeg', 0.92);
  });
  fs.writeFileSync(process.argv[2], Buffer.from(d.split(',')[1], 'base64')); await b.close();
})();
