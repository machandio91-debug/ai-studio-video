// ---------- original 2D cartoon visuals ----------
const OL = '#1d1a17';
function shots(u, list, xf = 0.5) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + 0.003 * l; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); list[i][1](l, u); restore(); };
  const t0 = list[k][0];
  if (k > 0 && u - t0 < xf) { run(k - 1, u - list[k - 1][0]); save(); alpha(ease((u - t0) / xf)); run(k, u - t0); restore(); }
  else run(k, u - t0);
}
function cartoonBG(c1 = '#fff8ec', c2 = '#f0dcb8') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function ob(fill, lw = 8) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.stroke(); }
function rrc(x, y, w, h, r, fill, lw = 8) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ob(fill, lw); }
function person(x, y, s, u, o = {}) { // original characters: round head, simple body
  save(); ctx.translate(x, y); ctx.scale(s, s); if (o.a !== undefined) alpha(o.a);
  const b = Math.sin(u * 2.2 + (o.ph || 0)) * 3, shirt = o.shirt || '#d9a441', pants = o.pants || '#4f5561';
  ctx.beginPath(); ctx.roundRect(-60, -150 + b, 120, 150, 40); ob(shirt, 8);
  rrc(-44, -2, 36, 40, 10, pants, 6); rrc(8, -2, 36, 40, 10, pants, 6);
  ctx.beginPath(); ctx.arc(0, -220 + b, 90, 0, TAU); ob('#ffffff', 10);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 32, -228 + b, 10, 0, TAU); ctx.fillStyle = OL; ctx.fill(); }
  const m = o.mood || 'smile';
  ctx.beginPath(); if (m === 'smile') ctx.arc(0, -196 + b, 28, 0.15 * Math.PI, 0.85 * Math.PI); else if (m === 'worry') ctx.arc(0, -180 + b, 24, 1.15 * Math.PI, 1.85 * Math.PI); else { ctx.moveTo(-18, -190 + b); ctx.lineTo(18, -190 + b); }
  ctx.lineWidth = 7; ctx.strokeStyle = OL; ctx.lineCap = 'round'; ctx.stroke();
  if (o.arms === 'up') { ln2([-60, -120 + b], [-110, -230 + b]); ln2([60, -120 + b], [110, -230 + b]); }
  if (o.arms === 'point') { ln2([60, -120 + b], [140, -150]); }
  restore();
}
function ln2(a, b) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke(); }
function house(x, y, s, col = '#ffe3b3') { save(); ctx.translate(x, y); ctx.scale(s, s); rrc(-150, -200, 300, 200, 8, col); ctx.beginPath(); ctx.moveTo(-180, -195); ctx.lineTo(0, -320); ctx.lineTo(180, -195); ob('#ff8787', 8); rrc(-40, -110, 80, 110, 10, '#b98a5a'); rrc(-120, -150, 60, 56, 8, '#a5d8ff'); rrc(60, -150, 60, 56, 8, '#a5d8ff'); restore(); }
function bucket(x, y, s, lvl, u) { save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-120, -200); ctx.lineTo(-90, 80); ctx.lineTo(90, 80); ctx.lineTo(120, -200); ctx.closePath(); ctx.fillStyle = '#e9ecef'; ctx.fill(); ctx.strokeStyle = OL; ctx.lineWidth = 8; ctx.stroke();
  const h = 260 * lvl; ctx.beginPath(); ctx.moveTo(-108 + 4, 80 - h); ctx.lineTo(108 - 4, 80 - h); ctx.lineTo(90, 80); ctx.lineTo(-90, 80); ctx.closePath(); ctx.fillStyle = 'rgba(77,201,240,0.9)'; ctx.fill();
  if (lvl < 1) for (let i = 0; i < 5; i++) { const t = (u * 0.8 + i / 5) % 1; ctx.beginPath(); ctx.arc(0, 90 + t * 200, 6, 0, TAU); ctx.fillStyle = 'rgba(77,201,240,' + (1 - t) + ')'; ctx.fill(); }
  restore(); }
function coins(x, y, n, s = 1) { for (let i = 0; i < n; i++) { save(); ctx.translate(x + (i % 4) * 46, y - Math.floor(i / 4) * 26); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, 0, 40, 18, 0, 0, TAU); ob('#f4c542', 6); restore(); } }
const SC = {
hook(u, S) {
  shots(u, [
    [0, (l, u) => { cartoonBG(); bucket(W / 2, 560, 1.6, 1 - clamp(l / 6) * 0.3, u); txt('A tiny hole. A slow leak.', W / 2, 150, 70, { col: OL, shadow: false, w: 800 }); }],
    [S(1), (l, u) => { cartoonBG(); bucket(W / 2, 560, 1.6, 0.7, u); txt('Inflation does the same to savings', W / 2, 150, 60, { col: OL, shadow: false, w: 800 }); }],
  ]);
},
savers(u, S) {
  shots(u, [
    [0, (l, u) => { cartoonBG(); person(560, 880, 1.4, u, { mood: 'smile', shirt: '#d9a441' }); person(1360, 880, 1.4, u, { mood: 'smile', shirt: '#74c0fc' }); txt('Sam', 560, 1020, 60, { col: OL, shadow: false }); txt('Nadia', 1360, 1020, 60, { col: OL, shadow: false }); }],
    [S(2), (l, u) => { cartoonBG(); txt('Sam: savings account, balance never drops', W / 2, 180, 52, { col: OL, shadow: false, w: 700 }); txt('Nadia: cash, then a low-cost fund', W / 2, 260, 52, { col: OL, shadow: false, w: 700 }); coins(560, 880, 8, fade(l, 1)); coins(1160, 880, 8, fade(l, 1)); }],
  ]);
},
inflation(u, S) {
  shots(u, [
    [0, (l, u) => { cartoonBG(); txt('Prices rise over time', W / 2, 150, 70, { col: OL, shadow: false, w: 800 }); const p = clamp((l - 1) / 5); ctx.beginPath(); for (let i = 0; i <= 100 * p; i++) { const x = 300 + i * 13, y = 880 - i * 3.2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); ln2([260, 900], [1620, 900]); txt('prices', 1500, 760, 40, { col: '#ef476f', shadow: false }); }],
    [S(2), (l, u) => { cartoonBG(); txt('1% savings vs 3% prices', W / 2, 150, 66, { col: OL, shadow: false, w: 800 }); const p = clamp((l - 0.5) / 4); ctx.beginPath(); for (let i = 0; i <= 80 * p; i++) { const x = 400 + i * 14, y = 880 - i * 2.2; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = '#06d6a0'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); ctx.beginPath(); for (let i = 0; i <= 80 * p; i++) { const x = 400 + i * 14, y = 880 - i * 3.6; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 12; ctx.stroke(); txt('savings', 1300, 700, 40, { col: '#06d6a0', shadow: false }); txt('prices', 1300, 560, 40, { col: '#ef476f', shadow: false }); }],
  ]);
},
mortgage(u, S) {
  shots(u, [
    [0, (l, u) => { cartoonBG(); house(W / 2, 800, 1.8); txt('Mortgage rate', W / 2, 180, 70, { col: OL, shadow: false, w: 800 }); }],
    [S(2), (l, u) => { cartoonBG(); txt('long bond yields rise', 560, 300, 54, { col: OL, shadow: false }); txt('mortgage rates rise', 560, 420, 54, { col: '#ef476f', shadow: false }); ln2([420, 520], [1500, 520]); const a = fade(l, 3); person(1400, 880, 1.2 * (0.9 + 0.1 * a), u, { mood: 'worry', shirt: '#74c0fc' }); }],
  ]);
},
pension(u, S) {
  shots(u, [
    [0, (l, u) => { cartoonBG(); txt('Pension funds', W / 2, 160, 70, { col: OL, shadow: false, w: 800 }); person(960, 880, 1.4, u, { mood: 'smile', shirt: '#b197fc', arms: 'up' }); }],
    [S(3), (l, u) => { cartoonBG(); txt('promises for years → steady, long bonds', W / 2, 160, 52, { col: OL, shadow: false, w: 700 }); coins(600, 820, 10, fade(l, 1)); txt('defined contribution = workers choose', W / 2, 960, 46, { col: OL, shadow: false, w: 600 }); }],
  ]);
},
action(u, S) {
  shots(u, [
    [0, (l, u) => { cartoonBG(); person(960, 900, 1.4, u, { mood: 'smile', shirt: '#d9a441', arms: 'point' }); txt('Sam\'s three moves', W / 2, 160, 70, { col: OL, shadow: false, w: 800 }); }],
    [S(1), (l, u) => { cartoonBG(); const items = ['1. Emergency fund in savings', '2. Check rate against inflation', '3. Automatic monthly investing']; items.forEach((s, i) => txt(s, W / 2, 360 + i * 170, 58, { col: OL, shadow: false, w: 700, a: fade(l, i * 1.2) })); }],
    [S(5), (l, u) => { cartoonBG(); txt('Not personal financial advice.', W / 2, 500, 52, { col: OL, shadow: false, w: 700 }); txt('Follow for more money explained', W / 2, 620, 52, { col: '#ef476f', shadow: false, w: 800 }); }],
  ]);
},
};
