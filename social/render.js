// Renders daily Facebook post cards (1080x1350 PNG) for every page.
// Usage: node render.js content/2026-W49.json   -> out/<date>_<page>.png + out/manifest.json
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const pages = JSON.parse(fs.readFileSync(path.join(__dirname, 'pages.json'), 'utf8'));
const contentFile = process.argv[2];
if (!contentFile) { console.error('usage: node render.js <content.json>'); process.exit(1); }
const days = JSON.parse(fs.readFileSync(contentFile, 'utf8'));

const THEMES = {
  science: { bg: 'radial-gradient(120% 80% at 80% 10%, #1d4e8f 0%, #0B1D3A 55%, #050d1c 100%)',
             ink: '#ffffff', sub: '#cfe9ff', accent: '#00D4FF', chipInk: '#0B1D3A' },
  nature:  { bg: 'radial-gradient(120% 80% at 85% 5%, #2f7a4f 0%, #12402c 55%, #0a2619 100%)',
             ink: '#ffffff', sub: '#dcefd9', accent: '#a6e35b', chipInk: '#0a2619' },
  desert:  { bg: 'linear-gradient(180deg, #fbe7c2 0%, #f3c98b 60%, #e3a05a 100%)',
             ink: '#3b2412', sub: '#5c3a1e', accent: '#c4561d', chipInk: '#fff7ea' },
  rooms:   { bg: '#f6f1ea', ink: '#2b2622', sub: '#5a5049', accent: '#c8643b', chipInk: '#fff7f0' },
};

function stars(n, seed, w, h) {
  let s = seed, out = '';
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) {
    const rad = r() < 0.92 ? r() * 1.4 + 0.4 : r() * 2 + 1.6;
    out += `<circle cx="${(r() * w).toFixed(1)}" cy="${(r() * h).toFixed(1)}" r="${rad.toFixed(2)}" fill="#fff" opacity="${(0.3 + r() * 0.7).toFixed(2)}"/>`;
  }
  return out;
}

function art(theme, seed) {
  if (theme === 'science') return `
    ${stars(160, seed, 1080, 1350)}
    <g transform="translate(900,215)" opacity=".95">
      <ellipse rx="150" ry="34" transform="rotate(-20)" fill="none" stroke="#7fe9ff" stroke-width="10" opacity=".55"/>
      <circle r="92" fill="url(#pl)"/>
      <path d="M -150 0 A 150 34 0 0 0 150 0" transform="rotate(-20)" fill="none" stroke="#bff4ff" stroke-width="10"/>
    </g>
    <defs><radialGradient id="pl" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="#8ff0ff"/><stop offset=".45" stop-color="#1b6fc4"/><stop offset="1" stop-color="#071830"/></radialGradient></defs>`;
  if (theme === 'nature') {
    const leaf = (x, y, s, rot, o) => `<path transform="translate(${x},${y}) rotate(${rot}) scale(${s})" d="M0 0 C 40 -60 120 -70 170 0 C 120 70 40 60 0 0 Z M0 0 L170 0" fill="#a6e35b" stroke="#12402c" stroke-width="3" opacity="${o}"/>`;
    return leaf(820, 140, 1.3, -30, .9) + leaf(900, 260, 1, 20, .6) + leaf(760, 300, .8, -70, .5) +
           leaf(1000, 1330, 1.3, -140, .22) + leaf(1080, 1220, 1, -160, .15);
  }
  if (theme === 'desert') return `
    <circle cx="860" cy="230" r="120" fill="#fff4d6" opacity=".85"/>
    <path d="M0 1180 C 220 1100 420 1120 620 1190 C 800 1250 960 1210 1080 1160 L1080 1350 L0 1350 Z" fill="#d98b45" opacity=".55"/>
    <path d="M0 1260 C 260 1200 520 1230 760 1290 C 900 1320 1000 1300 1080 1280 L1080 1350 L0 1350 Z" fill="#b8692e" opacity=".6"/>
    <g transform="translate(960,1215) scale(.8)" fill="#3f6b35">
      <rect x="-14" y="-170" width="28" height="200" rx="14"/>
      <rect x="-62" y="-110" width="24" height="80" rx="12"/><rect x="-62" y="-54" width="60" height="22" rx="11"/>
      <rect x="38" y="-140" width="24" height="70" rx="12"/><rect x="0" y="-92" width="60" height="22" rx="11"/>
    </g>`;
  if (theme === 'rooms') return `
    <rect x="0" y="0" width="1080" height="14" fill="#c8643b"/>
    <g transform="translate(800,90)" fill="none" stroke="#c8643b" stroke-width="5" opacity=".9">
      <path d="M0 260 L0 110 A 110 110 0 0 1 220 110 L220 260 Z"/>
      <path d="M110 260 L110 40"/><path d="M0 150 L220 150"/>
    </g>
    <g transform="translate(740,1030) scale(.85)" fill="none" stroke="#c8643b" stroke-width="4" opacity=".35">
      <path d="M0 120 L0 40 Q 0 0 40 0 L260 0 Q 300 0 300 40 L300 120"/><path d="M-20 120 L320 120"/>
      <path d="M20 120 L20 160 M280 120 L280 160"/>
    </g>`;
  return '';
}

function html(pageKey, page, post, seed) {
  const t = THEMES[page.theme];
  const long = post.headline.length > 34;
  return `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;800;900&family=Inter:wght@400;500;600&display=block" rel="stylesheet">
<style>
html,body{margin:0;width:1080px;height:1350px;overflow:hidden}
body{background:${t.bg};font-family:Inter,'Inter Display',sans-serif;color:${t.ink};position:relative}
svg{position:absolute;inset:0}
.brand{position:absolute;top:70px;left:90px;font:800 30px Montserrat,sans-serif;letter-spacing:.04em;color:${t.ink};opacity:.92}
.wrap{position:absolute;left:90px;right:90px;top:420px}
.kicker{display:inline-block;background:${t.accent};color:${t.chipInk};font:800 26px Montserrat,sans-serif;letter-spacing:.18em;padding:12px 24px;border-radius:999px}
h1{font:900 ${long ? 80 : 92}px/1.04 Montserrat,sans-serif;margin:38px 0 0;letter-spacing:-.01em}
.bar{width:120px;height:10px;border-radius:5px;background:${t.accent};margin:44px 0 38px}
p{font:500 40px/1.45 Inter,sans-serif;color:${t.sub};margin:0}
.foot{position:absolute;left:90px;right:90px;bottom:80px;font:600 28px Inter,sans-serif;color:${t.ink};opacity:.85;display:flex;align-items:center;gap:16px}
.foot b{width:16px;height:16px;border-radius:50%;background:${t.accent};display:inline-block}
</style></head><body>
<svg width="1080" height="1350" viewBox="0 0 1080 1350">${art(page.theme, seed)}</svg>
<div class="brand">${page.name.toUpperCase()}</div>
<div class="wrap"><span class="kicker">${page.kicker}</span><h1>${post.headline}</h1><div class="bar"></div><p>${post.body}</p></div>
<div class="foot"><b></b>${page.footer}</div>
</body></html>`;
}

(async () => {
  const outDir = path.join(__dirname, 'out');
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const p = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const manifest = [];
  let seed = 11;
  for (const day of days) {
    for (const [key, page] of Object.entries(pages)) {
      const post = day[key];
      if (!post) continue;
      await p.setContent(html(key, page, post, seed++), { waitUntil: 'networkidle' });
      await p.evaluate(() => document.fonts.ready);
      const file = path.join(outDir, `${day.date}_${key}.png`);
      await p.screenshot({ path: file });
      manifest.push({ date: day.date, page: key, account: page.account, file,
        caption: `${post.headline}\n\n${post.body}\n\n💬 ${post.question}\n🔔 ${page.footer}!\n\n${page.tags}` });
    }
  }
  fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
  await browser.close();
  console.log(`rendered ${manifest.length} cards`);
})();
