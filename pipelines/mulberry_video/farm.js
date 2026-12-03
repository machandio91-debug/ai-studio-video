// ---------- semi-realistic illustrated farm library (original) ----------
const W = 1920, H = 1080, TAU = Math.PI * 2;
let ctx;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const ein = x => { x = clamp(x); return x * x; };
const eob = x => { x = clamp(x); const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (u, a, d = 0.6) => clamp((u - a) / d);
const fade = (u, a, d = 0.5) => ease(prog(u, a, d));
function rng(seed) { let s = Math.abs(Math.floor(seed * 9973)) % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const save = () => ctx.save(), restore = () => ctx.restore(), alpha = a => { ctx.globalAlpha *= a; };
function mix(c1, c2, t) { const a = c1.match(/\w\w/g).map(h => parseInt(h, 16)), b = c2.match(/\w\w/g).map(h => parseInt(h, 16)); return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], clamp(t)))).join(',')})`; }
function circ(x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, Math.max(.1, r), 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function ell(x, y, rx, ry, fill, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
function rect(x, y, w, h, fill, r = 0) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
function ln(x1, y1, x2, y2, col, w = 3) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
function lg(x1, y1, x2, y2, stops) { const g = ctx.createLinearGradient(x1, y1, x2, y2); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rg(x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }

// ---------- text overlays (documentary style) ----------
function label(s, x, y, size = 40, a = 1, o = {}) {
  if (a <= 0) return; save(); alpha(a);
  ctx.font = `700 ${size}px Montserrat, sans-serif`; const w = ctx.measureText(s).width + size * 1.2, h = size * 1.7;
  ctx.translate(x, y + (1 - eout(a)) * 20);
  ctx.shadowColor = 'rgba(0,0,0,0.3)'; ctx.shadowBlur = 20; rect(-w / 2, -h / 2, w, h, o.bg || 'rgba(255,255,255,0.92)', h / 2); ctx.shadowBlur = 0;
  if (o.dot) circ(-w / 2 + size * 0.8, 0, size * 0.22, o.dot);
  ctx.fillStyle = o.col || '#2d2a24'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, o.dot ? size * 0.35 : 0, 2);
  restore();
}
function title(s, sub, a) {
  if (a <= 0) return; save(); alpha(a);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 30;
  ctx.font = '800 96px Montserrat, sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(s, W / 2, 470);
  if (sub) { ctx.font = '600 44px Montserrat, sans-serif'; ctx.fillStyle = '#ffe7b0'; ctx.fillText(sub, W / 2, 570); }
  restore();
}
function callout(x1, y1, x2, y2, s, a) { if (a <= 0) return; save(); alpha(a); ln(x1, y1, lerp(x1, x2, eout(a)), lerp(y1, y2, eout(a)), 'rgba(255,255,255,0.9)', 4); circ(x1, y1, 9, '#fff'); restore(); label(s, x2, y2, 36, a); }

// ---------- environment ----------
const SKIES = {
  noon: ['#5aa9e6', '#bfe0f2', '#f5e1b5'], morning: ['#6fa6d9', '#f6c99a', '#f8e2c0'], sunset: ['#3b4a8c', '#e98c5a', '#f7c27a'],
  night: ['#0b1330', '#22305e', '#3a3f6a'], spring: ['#6cb6e8', '#cfe9f5', '#eef3dc'], haze: ['#c9a46b', '#e6c48e', '#f3dcb0'],
};
function sky(m = 'noon', hor = 600) { const c = SKIES[m]; ctx.fillStyle = lg(0, 0, 0, hor, [[0, c[0]], [0.7, c[1]], [1, c[2]]]); ctx.fillRect(0, 0, W, hor + 2); }
function sun(x, y, r, col = '#fff6d6', glow = 'rgba(255,230,160,0.5)') { ctx.fillStyle = rg(x, y, r * 0.5, r * 6, [[0, glow], [1, 'rgba(255,230,160,0)']]); ctx.fillRect(x - r * 6, y - r * 6, r * 12, r * 12); circ(x, y, r, col); }
function moon(x, y, r) { ctx.fillStyle = rg(x, y, r, r * 5, [[0, 'rgba(200,210,255,0.3)'], [1, 'rgba(200,210,255,0)']]); ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10); circ(x, y, r, '#eef0f8'); circ(x + r * 0.3, y - r * 0.2, r * 0.18, '#d6d9e6'); }
function stars(n = 120) { const R = rng(4); for (let i = 0; i < n; i++) circ(R() * W, R() * 520, R() * 1.8 + 0.4, `rgba(255,255,255,${0.3 + R() * 0.6})`); }
function dunes(base, cols, u = 0, amp = 70) {
  cols.forEach((c, k) => {
    const y0 = base + k * 70, a = amp * (1 - k * 0.15), ph = k * 2.1;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) ctx.lineTo(x, y0 - a * (0.55 + 0.45 * Math.sin(x * 0.0032 + ph)) - a * 0.35 * Math.sin(x * 0.009 + ph * 1.7));
    ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = lg(0, y0 - a, 0, y0 + 200, [[0, c[0]], [1, c[1]]]); ctx.fill();
  });
}
function desertBG(u, m = 'noon', o = {}) {
  sky(m, 620);
  if (m === 'night') { stars(); moon(1500, 180, 50); } else sun(o.sunX ?? 1480, o.sunY ?? 170, 60, m === 'sunset' ? '#ffd9a0' : '#fffbe8');
  const D = m === 'night' ? [['#3b3f63', '#2a2d4a'], ['#33375a', '#232641'], ['#2a2e4d', '#1d2038']] : m === 'sunset' ? [['#e0a46f', '#c98955'], ['#d39360', '#b9784a'], ['#c5844f', '#a86a3f']] : [['#efd29b', '#e2bb7c'], ['#e8c58a', '#d7ab6b'], ['#e2bb7c', '#cf9f5d']];
  dunes(560, D, u);
  if (o.shimmer !== false && m !== 'night') shimmer(u, 560);
}
function shimmer(u, y) { save(); for (let i = 0; i < 6; i++) { alpha(1); ctx.globalAlpha = 0.06; ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y + i * 6 + Math.sin(x * 0.02 + u * 3 + i) * 3); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); } restore(); }
function sandField(y, m = 'noon') {
  const c = m === 'sunset' ? ['#d9995d', '#b97b45'] : m === 'night' ? ['#2b2f4c', '#1f2238'] : ['#ead09b', '#d6b276'];
  ctx.fillStyle = lg(0, y, 0, H, [[0, c[0]], [1, c[1]]]); ctx.fillRect(0, y, W, H - y);
  const R = rng(11); ctx.fillStyle = 'rgba(120,85,40,0.12)'; for (let i = 0; i < 500; i++) { const yy = y + Math.pow(R(), 1.5) * (H - y); ctx.fillRect(R() * W, yy, 2 + (yy - y) * 0.01, 1 + (yy - y) * 0.005); }
}
function blowingSand(u, n = 120, strength = 1, yTop = 500) { const R = rng(31); save(); for (let i = 0; i < n; i++) { const sp = (300 + R() * 600) * strength, y = yTop + R() * (H - yTop); const x = ((R() * W + u * sp) % (W + 200)) - 100; ctx.globalAlpha = 0.25 + R() * 0.3; ln(x, y + Math.sin(u * 3 + i) * 6, x + 14 + 30 * strength, y + Math.sin(u * 3 + i) * 6, '#f3dfb5', 2); } restore(); }

// ---------- plants ----------
function leafShape(x, y, s, rot, col, vein = true) {
  save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-28, -6, -34, -40, -6, -60); ctx.quadraticCurveTo(0, -56, 2, -64); ctx.bezierCurveTo(34, -42, 30, -8, 0, 0);
  ctx.fillStyle = col; ctx.fill();
  if (vein) { ln(0, -2, 0, -56, 'rgba(255,255,255,0.25)', 1.5 / s); }
  restore();
}
function berry(x, y, s, col, rot = 0) { // drupelet cluster
  save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ell(0, 0, 9, 18, col);
  const R = rng(7); for (let i = 0; i < 24; i++) { const row = Math.floor(i / 3), c = i % 3; const yy = -15 + row * 4.2, w = 1 - Math.pow((row - 3.5) / 4.5, 2) * 0.6; const xx = (c - 1) * 4.6 * w + (R() - 0.5) * 1.2; circ(xx, yy, 3.9, col); circ(xx - 1.1, yy - 1.1, 1.4, 'rgba(255,255,255,0.5)'); circ(xx + 0.8, yy + 1, 1.2, 'rgba(0,0,0,0.06)'); }
  ln(0, -18, 0, -26, '#6c8a3c', 2.2); restore();
}
function berryCol(stage) { // 0 flower .. 1 green .. 2 white .. 3 pink-ish
  if (stage < 1) return mix('b9cf7a', '7fae4a', stage);
  if (stage < 2) return mix('7fae4a', 'f4efd8', stage - 1);
  return mix('f4efd8', 'efcdd2', stage - 2);
}
// tree at ground point x,y; s scale; g growth 0..1; fruit {stage, amount}
function tree(x, y, s, u, o = {}) {
  const g = o.g ?? 1, R = rng(o.seed ?? 1), sway = Math.sin(u * 1.2 + (o.seed || 0)) * 0.02 * (o.wind ?? 1);
  save(); ctx.translate(x, y); ctx.scale(s, s);
  // shadow
  ell(0, 4, 160 * g + 20, 22 * g + 6, 'rgba(90,60,20,0.25)');
  if (o.mulch) { ell(0, 2, 120, 26, '#b58a4c'); const M = rng(5); for (let i = 0; i < 60; i++) { const a = M() * TAU, d = M(); ln(Math.cos(a) * 110 * d, Math.sin(a) * 22 * d, Math.cos(a) * 110 * d + 10, Math.sin(a) * 22 * d - 2, '#d8b56e', 2); } }
  if (o.sheet) { ctx.beginPath(); ctx.moveTo(-230, -6); ctx.lineTo(230, -6); ctx.lineTo(260, 40); ctx.lineTo(-260, 40); ctx.closePath(); ctx.fillStyle = '#f1f0ea'; ctx.fill(); }
  const th = 60 + 140 * g, tw = 6 + 16 * g;
  ctx.rotate(sway);
  // trunk
  ctx.beginPath(); ctx.moveTo(-tw, 0); ctx.quadraticCurveTo(-tw * 0.7, -th * 0.5, -tw * 0.5, -th); ctx.lineTo(tw * 0.5, -th); ctx.quadraticCurveTo(tw * 0.7, -th * 0.5, tw, 0); ctx.closePath();
  ctx.fillStyle = lg(-tw, 0, tw, 0, [[0, '#5b3f26'], [0.6, '#8a6440'], [1, '#4a321e']]); ctx.fill();
  if (o.paint) { const p = clamp(o.paint); ctx.save(); ctx.clip(); rect(-tw - 2, -th * 0.55 * p, tw * 2 + 4, th * 0.55 * p, '#f3f1ea'); ctx.restore(); }
  // branches
  const nb = 5, br = [];
  for (let i = 0; i < nb; i++) { const a = -Math.PI / 2 + (i - (nb - 1) / 2) * 0.42 * (o.open ? 1.35 : 1), L = (50 + 90 * g) * (0.8 + R() * 0.4); const bx = Math.cos(a) * L, by = -th + Math.sin(a) * L; ln(0, -th, bx, by, '#6b4a2c', Math.max(2, tw * 0.6)); br.push([bx, by]); if (o.cut && i % 2 === 0) { ln(bx, by, bx + Math.cos(a) * 40 * (1 - o.cut), by + Math.sin(a) * 40 * (1 - o.cut), '#6b4a2c', 4); } }
  // canopy
  const cw = 40 + 160 * g, ch = 30 + 110 * g, cy = -th - ch * 0.55;
  const greens = o.stress ? ['#8f9a3a', '#a7a446', '#b8a84c'] : ['#3f7a34', '#58983f', '#74b24c', '#2f6429'];
  const nl = Math.floor(30 + 120 * g);
  const L = rng((o.seed ?? 1) + 2);
  const leaves = [];
  for (let i = 0; i < nl; i++) { const a = L() * TAU, d = Math.sqrt(L()); leaves.push([Math.cos(a) * d * cw, cy + Math.sin(a) * d * ch * (o.open ? 0.75 : 1), L()]); }
  leaves.sort((p, q) => p[1] - q[1]);
  for (const [lx, ly, r] of leaves) { const c = greens[Math.floor(r * greens.length) % greens.length]; leafShape(lx + Math.sin(u * 2 + r * 9) * 2, ly + 22, 0.45 + g * 0.35, (r - 0.5) * 2.2 + Math.sin(u * 1.7 + r * 6) * 0.08, c, false); }
  // light from top
  ctx.fillStyle = rg(-cw * 0.3, cy - ch * 0.6, 10, cw * 1.3, [[0, 'rgba(255,250,210,0.22)'], [1, 'rgba(255,250,210,0)']]); ctx.beginPath(); ctx.ellipse(0, cy, cw * 1.1, ch * 1.1, 0, 0, TAU); ctx.fill();
  // fruit
  if (o.fruit && o.fruit.amount > 0) {
    const F = rng((o.seed ?? 1) + 5), n = Math.floor(70 * o.fruit.amount * g);
    for (let i = 0; i < n; i++) { const a = F() * TAU, d = Math.sqrt(F()) * 0.95; berry(Math.cos(a) * d * cw, cy + Math.sin(a) * d * ch + 18, (o.fruit.stage < 1 ? 0.35 : 0.55) * (0.7 + g * 0.4), berryCol(o.fruit.stage), (F() - 0.5) * 0.6); }
  }
  if (o.net) { save(); alpha(0.55); ctx.beginPath(); ctx.ellipse(0, cy + 20, cw * 1.25, ch * 1.4, 0, Math.PI, 0); ctx.lineTo(cw * 1.25, 0); ctx.lineTo(-cw * 1.25, 0); ctx.closePath(); ctx.fillStyle = 'rgba(230,240,250,0.18)'; ctx.fill(); ctx.clip(); for (let k = -30; k < 30; k++) { ln(k * 18, cy - ch * 2, k * 18 + 300, 20, 'rgba(255,255,255,0.5)', 1.2); ln(k * 18, cy - ch * 2, k * 18 - 300, 20, 'rgba(255,255,255,0.5)', 1.2); } restore(); }
  restore();
}
function sapling(x, y, s, u, o = {}) { tree(x, y, s, u, { ...o, g: o.g ?? 0.08 }); }

// ---------- orchard in perspective ----------
// opts: rows, g, fruit, drip, wet, mood, vpY
function orchard(u, o = {}) {
  const vpX = W / 2 + (o.panX || 0), hor = o.hor ?? 600, f = 700, camH = 240;
  const rows = o.rows ?? 4, spacing = o.spacing ?? 380;
  const items = [];
  for (let r = -rows; r <= rows; r++) for (let z = 900; z <= 9000; z += 650) items.push([r * spacing + (o.offX || 0), z, r]);
  items.sort((a, b) => b[1] - a[1]);
  // drip lines first
  if (o.drip) for (let r = -rows; r <= rows; r++) { const xw = r * spacing + (o.offX || 0) + 40; ctx.beginPath(); ctx.moveTo(vpX + xw * f / 9000, hor + camH * f / 9000); ctx.lineTo(vpX + xw * f / 700, hor + camH * f / 700); ctx.strokeStyle = 'rgba(30,30,30,0.85)'; ctx.lineWidth = 3; ctx.stroke(); }
  for (const [xw, z, r] of items) {
    const sc = f / z, x = vpX + xw * sc, y = hor + camH * sc;
    if (x < -300 || x > W + 300) continue;
    if (o.wet) { ell(x + 40 * sc, y, 90 * sc * (0.6 + 0.4 * o.wet), 18 * sc * (0.6 + 0.4 * o.wet), `rgba(110,80,45,${0.45 * o.wet})`); }
    if (o.shade) { save(); rect(x - 120 * sc, y - 260 * sc, 240 * sc, 12 * sc, 'rgba(40,90,50,0.85)'); ln(x - 110 * sc, y - 255 * sc, x - 110 * sc, y, '#777', 3 * sc); ln(x + 110 * sc, y - 255 * sc, x + 110 * sc, y, '#777', 3 * sc); restore(); }
    tree(x, y, sc * (o.treeScale ?? 1.1), u, { seed: xw * 0.013 + z * 0.0007, g: o.g ?? 1, fruit: o.fruit, paint: o.paint, mulch: o.mulch, net: o.net });
  }
}

// ---------- people & props ----------
function farmer(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); if (o.a !== undefined) alpha(o.a);
  const pose = o.pose || 'stand', shirt = o.shirt || '#4f7ea8', pants = o.pants || '#4b4a45', skin = o.skin || '#b88560';
  const walk = pose === 'walk' ? Math.sin(u * 6) : 0;
  ell(0, 4, 60, 12, 'rgba(60,40,20,0.25)');
  if (pose === 'kneel') {
    rect(-34, -70, 70, 26, pants, 12); rect(10, -60, 26, 60, pants, 10); rect(-40, -60, 26, 40, pants, 10); rect(-46, -10, 40, 12, '#3a2a1e', 5);
    ctx.translate(0, 70);
  } else {
    for (const sd of [-1, 1]) { save(); ctx.translate(sd * 14, -100); ctx.rotate(sd * walk * 0.3); rect(-11, 0, 22, 100, pants, 8); rect(-13, 90, 32, 14, '#3a2a1e', 5); restore(); }
  }
  // torso
  ctx.beginPath(); ctx.moveTo(-34, -205); ctx.quadraticCurveTo(-40, -150, -30, -95); ctx.lineTo(30, -95); ctx.quadraticCurveTo(40, -150, 34, -205); ctx.closePath(); ctx.fillStyle = lg(-34, 0, 34, 0, [[0, shirt], [1, mix(shirt.slice(1), '1e2a36', 0.25)]]); ctx.fill();
  // arms
  const arm = (side, a1, a2) => { save(); ctx.translate(side * 30, -195); ctx.rotate(a1); rect(-9, 0, 18, 60, shirt, 8); ctx.translate(0, 56); ctx.rotate(a2); rect(-8, 0, 16, 52, shirt, 7); circ(0, 56, 9, '#7a6a52'); restore(); };
  const sh = Math.sin(u * 14) * 0.15;
  if (pose === 'shake') { arm(-1, 2.6 + sh, 0.2); arm(1, -2.6 - sh, -0.2); }
  else if (pose === 'carry') { arm(-1, 0.4, -1.2); arm(1, -0.4, 1.2); }
  else if (pose === 'dig') { arm(-1, 0.6 + Math.sin(u * 3) * 0.2, -0.6); arm(1, -0.2 + Math.sin(u * 3) * 0.2, -0.8); }
  else if (pose === 'reach') { arm(-1, 0.2, 0.1); arm(1, -2.2, -0.3); }
  else if (pose === 'kneel') { arm(-1, 0.9 + Math.sin(u * 2) * 0.1, -0.8); arm(1, -0.9 - Math.sin(u * 2) * 0.1, 0.8); }
  else { arm(-1, 0.15 + walk * 0.3, -0.1); arm(1, -0.15 - walk * 0.3, 0.1); }
  // head + hat
  rect(-8, -222, 16, 20, skin, 4); ell(0, -245, 24, 28, skin);
  ell(0, -262, 60, 13, '#d8b46a'); ell(0, -272, 30, 20, '#e2c27a'); ln(-30, -264, 30, -264, '#8a5a2b', 4);
  ell(0, -240, 22, 10, 'rgba(0,0,0,0.12)');
  if (o.tool === 'shovel') { save(); ctx.translate(36, -120); ctx.rotate(-0.3 + Math.sin(u * 3) * 0.2); ln(0, -60, 0, 110, '#8a6440', 6); ctx.beginPath(); ctx.moveTo(-14, 100); ctx.lineTo(14, 100); ctx.lineTo(10, 140); ctx.lineTo(-10, 140); ctx.closePath(); ctx.fillStyle = '#9aa0a6'; ctx.fill(); restore(); }
  if (o.tool === 'crate') { rect(-55, -170, 110, 46, '#b98a52', 4); for (let i = 0; i < 7; i++) berry(-42 + i * 14, -170, 0.5, berryCol(2.2)); }
  if (o.tool === 'brush') { save(); ctx.translate(40, -120); ln(0, 0, 30, -30, '#8a6440', 6); rect(26, -44, 16, 16, '#f3f1ea', 3); restore(); }
  restore();
}
function crate(x, y, s, fill = 1, stage = 2.3) { save(); ctx.translate(x, y); ctx.scale(s, s); rect(-100, -60, 200, 60, '#a8783f', 6); for (let i = 0; i < 3; i++) ln(-100, -45 + i * 18, 100, -45 + i * 18, 'rgba(0,0,0,0.15)', 2); const R = rng(3); for (let i = 0; i < 26 * fill; i++) berry(-85 + (i % 13) * 14 + R() * 3, -62 - Math.floor(i / 13) * 8 + R() * 3, 0.55, berryCol(stage + R() * 0.6), (R() - 0.5)); rect(-100, -30, 200, 30, '#bd8b4c', 4); restore(); }
function wheelbarrow(x, y, s, load = '#4a3524') { save(); ctx.translate(x, y); ctx.scale(s, s); circ(70, -30, 30, '#333'); circ(70, -30, 10, '#999'); ctx.beginPath(); ctx.moveTo(-100, -110); ctx.lineTo(90, -110); ctx.lineTo(60, -50); ctx.lineTo(-60, -50); ctx.closePath(); ctx.fillStyle = '#3d7a6c'; ctx.fill(); ell(-5, -112, 92, 22, load); ln(-60, -50, -160, -70, '#666', 6); ln(-50, -50, -60, 0, '#666', 6); restore(); }
function windbreak(x1, x2, y, h, a = 1) { if (a <= 0) return; save(); alpha(a); for (let x = x1; x <= x2; x += 120) ln(x, y, x, y - h, '#6b5137', 8); ctx.fillStyle = 'rgba(40,70,50,0.55)'; ctx.fillRect(x1, y - h * 0.95, x2 - x1, h * 0.85); for (let x = x1; x < x2; x += 12) ln(x, y - h * 0.95, x, y - h * 0.1, 'rgba(255,255,255,0.12)', 1); restore(); }
function tallTree(x, y, s, u) { save(); ctx.translate(x, y); ctx.scale(s, s); ln(0, 0, 0, -260, '#6b4a2c', 12); for (let i = 0; i < 26; i++) { const R = rng(i + 3); ell((R() - 0.5) * 120 + Math.sin(u + i) * 3, -200 - R() * 200, 50, 70, ['#4e7a3e', '#5f8f48', '#3d6433'][i % 3]); } restore(); }
function bird(x, y, s, u) { const f = Math.sin(u * 14) * 0.6; save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-30, -f * 20); ctx.quadraticCurveTo(-12, -10, 0, 0); ctx.quadraticCurveTo(12, -10, 30, -f * 20); ctx.strokeStyle = '#3a3a40'; ctx.lineWidth = 5; ctx.stroke(); ell(0, 2, 8, 5, '#3a3a40'); restore(); }
function silkworm(x, y, s, u) { save(); ctx.translate(x, y); ctx.scale(s, s); for (let i = 0; i < 10; i++) circ(i * 16, Math.sin(u * 4 + i * 0.6) * 4, 12 - Math.abs(i - 4) * 0.6, i === 9 ? '#d8d3c4' : '#eeeadd'); circ(150, -2 + Math.sin(u * 4 + 5.4) * 4, 3, '#333'); restore(); }
function thermometer(x, y, s, lvl) { save(); ctx.translate(x, y); ctx.scale(s, s); rect(-18, -170, 36, 200, 'rgba(255,255,255,0.9)', 18); circ(0, 40, 32, 'rgba(255,255,255,0.9)'); circ(0, 40, 22, '#e5483b'); rect(-8, 30 - 180 * lvl, 16, 180 * lvl, '#e5483b', 8); restore(); }
function dropAnim(x, y, u, n = 3, len = 60, col = 'rgba(120,190,240,0.9)') { for (let i = 0; i < n; i++) { const t = (u * 1.2 + i / n) % 1; ell(x, y + t * len, 4, 7, col); } }
function drySoilSection(x, y, w, h, u, o = {}) { // cross-section box
  save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.clip();
  ctx.fillStyle = lg(0, y, 0, y + h, [[0, '#e3c48d'], [1, '#c99d60']]); ctx.fillRect(x, y, w, h);
  const R = rng(8); for (let i = 0; i < 700; i++) circ(x + R() * w, y + R() * h, R() * 2.2 + 0.4, `rgba(${R() < 0.5 ? '255,240,210' : '120,80,40'},0.35)`);
  if (o.compost) { ctx.fillStyle = `rgba(80,55,30,${0.75 * o.compost})`; ctx.beginPath(); ctx.ellipse(x + w / 2, y + 80, w * 0.32 * o.compost, h * 0.35, 0, 0, Math.PI); ctx.fill(); const C = rng(2); for (let i = 0; i < 120 * o.compost; i++) circ(x + w / 2 + (C() - 0.5) * w * 0.55 * o.compost, y + 80 + C() * h * 0.3, 3, 'rgba(50,35,20,0.6)'); }
  if (o.roots) { const r = o.roots; save(); ctx.strokeStyle = '#7a5a3a'; ctx.lineCap = 'round'; const draw = (px, py, a, l, d) => { if (d === 0 || l < 6) return; const nx = px + Math.cos(a) * l, ny = py + Math.sin(a) * l; ctx.lineWidth = d * 2; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke(); draw(nx, ny, a - 0.4, l * 0.72, d - 1); draw(nx, ny, a + 0.45, l * 0.7, d - 1); }; draw(x + w / 2, y, Math.PI / 2, 70 * r * (o.deep ? 1.6 : 1), 5); restore(); }
  if (o.water) { ctx.fillStyle = rg(x + w / 2 + (o.wx || 0), y + (o.wy || 40), 10, h * 0.6 * o.water, [[0, 'rgba(70,140,210,0.55)'], [1, 'rgba(70,140,210,0)']]); ctx.fillRect(x, y, w, h); }
  if (o.salt) { const S = rng(6); for (let i = 0; i < 90; i++) { const sx = x + S() * w, sy = y + 6 + S() * 50 + (o.saltDown || 0) * (h - 80) * (0.6 + S() * 0.4); ctx.save(); ctx.translate(sx, sy); ctx.rotate(S()); ctx.fillStyle = `rgba(255,255,255,${0.85 * o.salt})`; ctx.fillRect(-3, -3, 6, 6); ctx.restore(); } }
  restore();
  ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 20); ctx.stroke();
}
function rackDry(x, y, w, h, t, u) { // drying rack; t: 0 fresh .. 1 dried
  save(); rect(x - 10, y + h, 12, 120, '#7a5a3a'); rect(x + w - 2, y + h, 12, 120, '#7a5a3a');
  ctx.save(); ctx.translate(0, 0); ctx.beginPath(); ctx.moveTo(x, y + h); ctx.lineTo(x + 60, y); ctx.lineTo(x + w + 60, y); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fillStyle = '#d9d4c4'; ctx.fill(); ctx.clip();
  for (let k = 0; k < 60; k++) ln(x + k * 22, y, x + k * 22 - 60, y + h, 'rgba(120,120,120,0.3)', 1);
  const R = rng(9); for (let i = 0; i < 240; i++) { const py = R(), px = R(); berry(x + px * w + 60 * (1 - py), y + py * h, 0.42 * (1 - t * 0.3), t < 0.5 ? berryCol(2.2 + R() * 0.5) : mix('f1e3c8', 'c79a52', (t - 0.5) * 2), R() * 3); }
  ctx.restore(); restore();
}
