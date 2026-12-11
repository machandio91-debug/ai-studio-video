// Usage: node make_brand.js "ScamProof" "Spot scams. Stay safe."   -> logo.png (800x800) + banner.png (2560x1440)
const { chromium } = require('playwright'); const fs = require('fs');
const [,, name = 'ScamProof', tag = 'Spot scams. Stay safe.'] = process.argv;
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + __dirname + '/brand.html'); await p.evaluate(() => document.fonts.load('900 40px Montserrat'));
  const save = (f, d) => fs.writeFileSync(__dirname + '/' + f, Buffer.from(d.split(',')[1], 'base64'));
  save('logo.png', await p.evaluate(() => drawLogo()));
  save('banner.png', await p.evaluate(([n, t]) => drawBanner(n, t), [name, tag]));
  await b.close(); console.log('logo.png + banner.png written');
})();
