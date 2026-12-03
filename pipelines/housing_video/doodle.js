// ---------- hand-drawn doodle library (original) ----------
const W = 1920, H = 1080, TAU = Math.PI * 2;
let ctx, BOIL = 0, CALL = 0;
const INK = '#1e1e1e', RED = '#e03131', GREEN = '#2f9e44', YEL = '#ffd43b', BLUE = '#4dabf7', PAPER = '#fbf8f1', GREY = '#868e96';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const eob = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (u, a, d = 0.6) => clamp((u - a) / d);
const pop = (u, a, d = 0.45) => eob(prog(u, a, d));
const fade = (u, a, d = 0.35) => ease(prog(u, a, d));
function rng(seed) { let s = Math.abs(Math.floor(seed)) % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function J() { CALL++; return rng(CALL * 7919 + BOIL * 104729); }
const save = () => ctx.save(), restore = () => ctx.restore();
const alpha = a => { ctx.globalAlpha *= a; };

function paper() {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, W, H);
  const r = rng(99); ctx.fillStyle = 'rgba(120,100,60,0.035)';
  for (let i = 0; i < 260; i++) ctx.fillRect(r() * W, r() * H, 2 + r() * 3, 2 + r() * 3);
}
// rough path from points
function rPath(pts, close = false, fill = null, col = INK, w = 4.5, jit = 2.2) {
  const r = J();
  const P = pts.map(([x, y]) => [x + (r() - .5) * jit, y + (r() - .5) * jit]);
  if (fill) {
    ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x + 3, y + 3) : ctx.moveTo(x + 3, y + 3)); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
  }
  if (!col) return;
  ctx.beginPath();
  const n = close ? P.length : P.length - 1;
  ctx.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < n; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    const mx = (a[0] + b[0]) / 2 + (r() - .5) * jit * 1.5, my = (a[1] + b[1]) / 2 + (r() - .5) * jit * 1.5;
    ctx.quadraticCurveTo(mx, my, b[0], b[1]);
  }
  ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
}
const rLine = (x1, y1, x2, y2, col = INK, w = 4.5) => rPath([[x1, y1], [x2, y2]], false, null, col, w);
const rRect = (x, y, w, h, fill = null, col = INK, lw = 4.5) => rPath([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, fill, col, lw);
function rEll(cx, cy, rx, ry, fill = null, col = INK, lw = 4.5, n = 26) {
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
  rPath(pts, true, fill, col, lw, Math.min(3, rx * 0.06 + 0.8));
}
function hl(x, y, w, h, col = YEL, a = 1) { // marker highlight
  if (a <= 0) return; save(); alpha(0.75); const r = J();
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y + r() * 4); ctx.lineTo(x + w * a, y + r() * 4); ctx.lineTo(x + w * a + 6, y + h); ctx.lineTo(x - 4, y + h - r() * 4); ctx.closePath(); ctx.fill(); restore();
}
function txt(s, x, y, size, o = {}) {
  save(); if (o.a !== undefined) alpha(o.a);
  const f = o.serif ? `700 ${size}px Gelasio, serif` : `${size}px PatrickHand, sans-serif`;
  ctx.font = f; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
  if (o.s !== undefined) ctx.scale(o.s, o.s);
  ctx.fillStyle = o.col || INK; ctx.fillText(s, 0, 0);
  restore();
}
function tw(s, size, serif) { ctx.font = serif ? `700 ${size}px Gelasio, serif` : `${size}px PatrickHand, sans-serif`; return ctx.measureText(s).width; }
function label(s, x, y, size, a = 1, bg = YEL) { // highlighted handwritten label
  if (a <= 0) return; const w = tw(s, size);
  save(); alpha(clamp(a * 2)); hl(x - w / 2 - 12, y - size * 0.45, w + 24, size * 0.95, bg, eout(a)); restore();
  txt(s, x, y, size, { a: clamp(a * 2) });
}
function title(s, a, y = 140, size = 84) { if (a > 0) txt(s, W / 2, y, size, { serif: true, a, s: 0.9 + 0.1 * eob(a) }); }
function arrow(x1, y1, x2, y2, a = 1, col = INK, w = 5) {
  if (a <= 0) return; const t = eout(a), ex = lerp(x1, x2, t), ey = lerp(y1, y2, t);
  rLine(x1, y1, ex, ey, col, w); const ang = Math.atan2(y2 - y1, x2 - x1);
  rLine(ex, ey, ex + Math.cos(ang + 2.6) * 26, ey + Math.sin(ang + 2.6) * 26, col, w);
  rLine(ex, ey, ex + Math.cos(ang - 2.6) * 26, ey + Math.sin(ang - 2.6) * 26, col, w);
}
function cross(x, y, s, a = 1, col = RED) { if (a <= 0) return; const k = s * eob(a); rLine(x - k, y - k, x + k, y + k, col, 8); rLine(x + k, y - k, x - k, y + k, col, 8); }
function tick(x, y, s, a = 1, col = GREEN) { if (a <= 0) return; save(); alpha(clamp(a * 2)); rPath([[x - s, y], [x - s * .3, y + s * .7], [x + s, y - s * .8]], false, null, col, 9); restore(); }
function scribbleCircle(x, y, rx, ry, a = 1, col = RED) { if (a <= 0) return; const n = Math.floor(30 * a); const pts = []; for (let i = 0; i <= n; i++) { const t = i / 30 * TAU * 1.1 - 1; pts.push([x + Math.cos(t) * rx * (1 + i * 0.002), y + Math.sin(t) * ry]); } if (pts.length > 1) rPath(pts, false, null, col, 6); }

// ---------- objects ----------
function house(x, y, s, o = {}) { // x,y = bottom center
  save(); ctx.translate(x, y); ctx.scale(s, s); if (o.a !== undefined) alpha(o.a);
  const c = o.col || '#ffe8cc';
  rRect(-90, -130, 180, 130, c);
  rPath([[-110, -125], [0, -215], [110, -125]], true, o.roof || '#ff8787');
  rRect(-22, -70, 44, 70, '#c2a079');
  rRect(-72, -105, 36, 34, '#a5d8ff'); rRect(36, -105, 36, 34, '#a5d8ff');
  if (o.new) { txt('NEW', 0, -165, 34, { col: '#fff' }); }
  restore();
  if (o.sign) forSale(x + 120 * s, y, s * 0.9, o.sign === true ? 'FOR SALE' : o.sign, o.signA ?? 1);
  if (o.lock) padlock(x, y - 70 * s, 50 * s * o.lock);
  if (o.price) priceTag(x + 70 * s, y - 210 * s, o.price, s, o.priceA ?? 1, o.priceCol);
}
function forSale(x, y, s, t = 'FOR SALE', a = 1) {
  if (a <= 0) return; save(); ctx.translate(x, y); ctx.scale(s, s * eob(a)); alpha(clamp(a * 2));
  rLine(0, 0, 0, -150, '#8d6e63', 8); rRect(-70, -170, 140, 60, '#fff'); txt(t, 0, -140, t.length > 8 ? 26 : 32, { col: RED });
  restore();
}
function priceTag(x, y, t, s = 1, a = 1, col = '#fff') {
  if (a <= 0) return; save(); ctx.translate(x, y); ctx.scale(s * eob(a), s * eob(a)); ctx.rotate(0.12);
  const w = tw(t, 38) + 50;
  rPath([[-w / 2, -30], [w / 2 - 20, -30], [w / 2, 0], [w / 2 - 20, 30], [-w / 2, 30]], true, col);
  txt(t, -6, 0, 38); restore();
}
function padlock(x, y, s) {
  if (s <= 0) return; save(); ctx.translate(x, y);
  ctx.beginPath(); ctx.arc(0, -s * 0.55, s * 0.45, Math.PI, 0); ctx.strokeStyle = INK; ctx.lineWidth = s * 0.14; ctx.stroke();
  ctx.strokeStyle = '#adb5bd'; ctx.lineWidth = s * 0.07; ctx.stroke();
  rRect(-s * 0.65, -s * 0.6, s * 1.3, s * 1.05, YEL); rEll(0, -s * 0.15, s * 0.12, s * 0.15, INK, INK, 2);
  restore();
}
function bill(x, y, s = 1, rot = 0) {
  save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rRect(-60, -30, 120, 60, '#b2f2bb'); rEll(0, 0, 18, 18, null, GREEN, 3); txt('$', 0, 1, 30, { col: GREEN }); restore();
}
function moneyBag(x, y, s = 1, t = '$') {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  rEll(0, 20, 70, 62, '#e9c46a'); rPath([[-25, -40], [25, -40], [10, -25], [-10, -25]], true, '#e9c46a');
  txt(t, 0, 25, t.length > 2 ? 34 : 56, { col: '#6b4f12' }); restore();
}
function coin(x, y, r = 22) { rEll(x, y, r, r, YEL); txt('$', x, y + 1, r * 1.1, { col: '#8a6d00' }); }
function calendar(x, y, s, t, a = 1) {
  if (a <= 0) return; save(); ctx.translate(x, y); ctx.scale(s * eob(a), s * eob(a));
  rRect(-90, -80, 180, 170, '#fff'); rRect(-90, -80, 180, 48, '#ff8787');
  txt(t, 0, -56, 36, { col: '#fff' });
  for (let i = 0; i < 9; i++) rRect(-70 + (i % 3) * 50, -18 + Math.floor(i / 3) * 34, 36, 24, null, GREY, 2.5);
  restore();
}
function doc(x, y, s, head, lines = 4, a = 1, rot = 0) {
  if (a <= 0) return; save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * eob(a), s * eob(a));
  rRect(-90, -120, 180, 240, '#fff'); txt(head, 0, -85, 32, { serif: true });
  for (let i = 0; i < lines; i++) rLine(-65, -40 + i * 32, 65 - (i % 2) * 30, -40 + i * 32, GREY, 3);
  restore();
}
function crane(x, y, s, swing = 0) {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  rRect(-20, -420, 40, 420, YEL); for (let i = 0; i < 8; i++) rLine(-20, -i * 52, 20, -i * 52 - 52, INK, 2.5);
  rRect(-140, -450, 420, 30, YEL);
  const hx = 200 + swing * 40; rLine(hx, -420, hx, -260, INK, 3); rRect(hx - 30, -260, 60, 30, '#adb5bd');
  restore();
}
function bank(x, y, s, t = 'BANK') {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  rPath([[-180, -260], [0, -350], [180, -260]], true, '#e9ecef'); rRect(-180, -260, 360, 30, '#e9ecef');
  for (let i = 0; i < 5; i++) rRect(-150 + i * 70, -225, 24, 195, '#f8f9fa');
  rRect(-200, -30, 400, 30, '#e9ecef'); txt(t, 0, -290, t.length > 6 ? 30 : 40, { serif: true }); restore();
}
function capitol(x, y, s) {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  rRect(-260, -150, 520, 150, '#f1f3f5'); for (let i = 0; i < 7; i++) rRect(-225 + i * 70, -130, 20, 120, '#fff');
  rRect(-90, -210, 180, 60, '#f1f3f5'); rEll(0, -220, 95, 85, '#f1f3f5'); rRect(-8, -340, 16, 40, '#f1f3f5'); rLine(0, -340, 0, -380); rPath([[0, -380], [40, -370], [0, -360]], true, RED, INK, 3);
  restore();
}
function clock(x, y, r, t) {
  rEll(x, y, r, r, '#fff'); rLine(x, y, x + Math.cos(t) * r * 0.75, y + Math.sin(t) * r * 0.75, INK, 5); rLine(x, y, x + Math.cos(t / 12) * r * 0.5, y + Math.sin(t / 12) * r * 0.5, INK, 6);
}
function bubble(x, y, w, h, s, a = 1, tailX = 0) {
  if (a <= 0) return; save(); ctx.translate(x, y); ctx.scale(eob(a), eob(a));
  rPath([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [tailX + 20, h / 2], [tailX - 10, h / 2 + 40], [tailX - 10, h / 2], [-w / 2, h / 2]], true, '#fff');
  txt(s, 0, 0, Math.min(46, h * 0.5)); restore();
}

// ---------- character (original: bean head, round glasses, beanie) ----------
function guy(x, y, s, u, o = {}) { // x,y = feet center
  save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); if (o.a !== undefined) alpha(o.a);
  const bob = Math.sin(u * 3 + (o.ph || 0)) * 2;
  const shirt = o.shirt || '#74c0fc';
  // legs
  rLine(-14, -95, -22, 0, INK, 6); rLine(14, -95, 22, 0, INK, 6);
  rLine(-22, 0, -38, 0, INK, 6); rLine(22, 0, 38, 0, INK, 6);
  // body
  rPath([[-34, -190 + bob], [34, -190 + bob], [30, -95], [-30, -95]], true, shirt);
  if (o.tie) rPath([[0, -185 + bob], [10, -160], [0, -120], [-10, -160]], true, RED, INK, 3);
  // arms
  const arm = o.arms || 'down';
  const sw = Math.sin(u * 4 + (o.ph || 0)) * 6;
  if (arm === 'down') { rLine(-34, -180 + bob, -50, -110 + sw); rLine(34, -180 + bob, 50, -110 - sw); }
  else if (arm === 'up') { rLine(-34, -180 + bob, -70, -260 + sw); rLine(34, -180 + bob, 70, -260 - sw); }
  else if (arm === 'point') { rLine(-34, -180 + bob, -50, -110); rLine(34, -180 + bob, 110, -200); }
  else if (arm === 'hold') { rLine(-34, -180 + bob, -60, -150); rLine(-60, -150, -20, -140); rLine(34, -180 + bob, 60, -150); rLine(60, -150, 20, -140); }
  else if (arm === 'head') { rLine(-34, -180 + bob, -50, -110); rLine(34, -180 + bob, 70, -230); rLine(70, -230, 45, -270); }
  // head (bean)
  const hy = -255 + bob;
  rEll(0, hy, 52, 62, o.skin || '#ffe0bd');
  // glasses
  rEll(-20, hy - 4, 15, 15, '#fff', INK, 3.5); rEll(20, hy - 4, 15, 15, '#fff', INK, 3.5); rLine(-5, hy - 4, 5, hy - 4, INK, 3);
  const lk = o.look || 0;
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-20 + lk * 5, hy - 3, 5, 0, TAU); ctx.arc(20 + lk * 5, hy - 3, 5, 0, TAU); ctx.fill();
  // mouth
  const m = o.mood || 'smile';
  if (m === 'smile') rPath([[-16, hy + 26], [0, hy + 34], [16, hy + 26]], false, null, INK, 4);
  else if (m === 'sad') rPath([[-16, hy + 34], [0, hy + 26], [16, hy + 34]], false, null, INK, 4);
  else if (m === 'shock') rEll(0, hy + 32, 9, 12, INK, INK, 2);
  else if (m === 'flat') rLine(-14, hy + 30, 14, hy + 30, INK, 4);
  else if (m === 'grin') rPath([[-22, hy + 22], [0, hy + 40], [22, hy + 22]], true, '#fff', INK, 4);
  if (o.sweat) { save(); ctx.fillStyle = '#74c0fc'; ctx.beginPath(); ctx.ellipse(50, hy - 20 + (u * 40 % 30), 7, 11, 0, 0, TAU); ctx.fill(); restore(); }
  if (o.grey) rPath([[-50, hy - 30], [-40, hy - 55], [-20, hy - 62]], false, null, '#adb5bd', 8);
  // hat
  const hat = o.hat ?? 'beanie';
  if (hat === 'beanie') { rPath([[-54, hy - 28], [-48, hy - 62], [-20, hy - 80], [20, hy - 80], [48, hy - 62], [54, hy - 28]], true, o.hatCol || '#20c997'); rEll(0, hy - 86, 12, 12, '#fff', INK, 3); }
  else if (hat === 'hard') { rPath([[-62, hy - 32], [-50, hy - 70], [0, hy - 88], [50, hy - 70], [62, hy - 32]], true, YEL); rLine(-66, hy - 32, 66, hy - 32, INK, 6); }
  else if (hat === 'grey') { rPath([[-52, hy - 30], [-30, hy - 66], [30, hy - 66], [52, hy - 30]], false, null, '#ced4da', 10); }
  restore();
}

// ---------- charts ----------
function chart(x, y, w, h, data, p, o = {}) {
  // data: array of values 0..1 ; p: draw progress 0..1
  if (o.axes !== false) { rLine(x, y, x, y - h, INK, 4); rLine(x, y, x + w, y, INK, 4); }
  if (o.xl) txt(o.xl, x + w - 10, y + 36, 30, { align: 'right', col: GREY });
  if (o.yl) txt(o.yl, x + 10, y - h - 24, 30, { align: 'left', col: GREY });
  const n = data.length - 1, k = p * n;
  const pts = [];
  for (let i = 0; i <= Math.floor(k); i++) pts.push([x + i / n * w, y - data[i] * h]);
  if (k < n && k > 0) { const i = Math.floor(k), f = k - i; pts.push([x + k / n * w, y - lerp(data[i], data[i + 1], f) * h]); }
  if (pts.length < 2) return null;
  if (o.fill) { save(); ctx.beginPath(); ctx.moveTo(pts[0][0], y); pts.forEach(([a, b]) => ctx.lineTo(a, b)); ctx.lineTo(pts[pts.length - 1][0], y); ctx.closePath(); ctx.fillStyle = o.fill; ctx.fill(); restore(); }
  if (o.dash) { save(); ctx.setLineDash([18, 14]); }
  rPath(pts, false, null, o.col || RED, o.lw || 7, 1.5);
  if (o.dash) restore();
  const e = pts[pts.length - 1]; rEll(e[0], e[1], 10, 10, o.col || RED, INK, 3);
  return e;
}
function bars(x, y, vals, w, h, gap, cols, p, labels) {
  vals.forEach((v, i) => { const bh = h * v * ease(clamp(p * vals.length - i * 0.5)); if (bh > 2) rRect(x + i * (w + gap), y - bh, w, bh, cols[i % cols.length]); if (labels) txt(labels[i], x + i * (w + gap) + w / 2, y + 34, 32); });
  rLine(x - 20, y, x + vals.length * (w + gap), y);
}
function series(n, f) { const a = []; for (let i = 0; i <= n; i++) a.push(f(i / n)); return a; }
