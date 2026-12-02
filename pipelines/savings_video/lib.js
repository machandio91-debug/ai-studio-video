// ---------- pseudo-3D (isometric) + 2D character library (original) ----------
const W = 1920, H = 1080, TAU = Math.PI * 2;
let ctx;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const eob = x => { x = clamp(x); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (u, a, d = 0.6) => clamp((u - a) / d);
const fade = (u, a, d = 0.5) => ease(prog(u, a, d));
const save = () => ctx.save(), restore = () => ctx.restore();
const alpha = a => { ctx.globalAlpha *= a; };
const C = { navy: '#0b1433', blue: '#2b6cb0', teal: '#2ec4b6', gold: '#ffd166', red: '#ef476f', green: '#06d6a0', white: '#f8f9fa', grey: '#8d99ae', ink: '#101418' };

// isometric projection: world (x right, y depth, z up)
const ISO = { ox: W / 2, oy: 720, s: 0.85 };
function iso(x, y, z) { return [ISO.ox + (x - y) * 0.866 * 60 * ISO.s, ISO.oy + (x + y) * 0.5 * 60 * ISO.s - z * 60 * ISO.s]; }
function poly(pts, fill, stroke = null, lw = 2) { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } }
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const r = Math.round(((n >> 16) & 255) * f), g = Math.round(((n >> 8) & 255) * f), b = Math.round((n & 255) * f); return `rgb(${r},${g},${b})`; }
// axis-aligned 3D box at (x,y,z) size (w,d,h)
function box3(x, y, z, w, d, h, col, a = 1) {
  if (a <= 0) return; save(); alpha(a);
  const p = (dx, dy, dz) => iso(x + dx, y + dy, z + dz);
  poly([p(0, d, 0), p(w, d, 0), p(w, d, h), p(0, d, h)], shade(col, 0.7));       // front-left
  poly([p(w, 0, 0), p(w, d, 0), p(w, d, h), p(w, 0, h)], shade(col, 0.5));       // front-right
  poly([p(0, 0, h), p(w, 0, h), p(w, d, h), p(0, d, h)], col, 'rgba(0,0,0,0.12)', 2); // top
  restore();
}
// coin: thin cylinder lying flat or standing; (x,y,z) base center on floor
function coin(x, y, z, r, a = 1, col = '#f4c542') {
  if (a <= 0) return; save(); alpha(a);
  const [cx, cy] = iso(x, y, z), [tx, ty] = iso(x, y, z + 0.12);
  const rx = r * 60 * ISO.s * 1.1, ry = r * 60 * ISO.s * 0.55;
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); ctx.lineTo(cx - rx, ty); ctx.ellipse(tx, ty, rx, ry, 0, Math.PI, 0, true); ctx.closePath();
  ctx.fillStyle = shade(col, 0.6); ctx.fill();
  ctx.beginPath(); ctx.ellipse(tx, ty, rx, ry, 0, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(120,80,0,0.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(tx, ty, rx * 0.55, ry * 0.55, 0, 0, TAU); ctx.strokeStyle = 'rgba(255,240,180,0.7)'; ctx.stroke();
  restore();
}
function coinStack(x, y, n, a = 1, r = 0.55, col) { for (let i = 0; i < n; i++) { const k = clamp(a * n - i); if (k > 0) coin(x, y, i * 0.14, r, k, col); } }
// bill: flat 3D rectangle on floor, or standing
function bill(x, y, z, w = 1.6, d = 0.8, a = 1, col = '#7bc47f', lab = '$') {
  if (a <= 0) return; save(); alpha(a);
  const p = (dx, dy, dz) => iso(x + dx, y + dy, z + dz);
  poly([p(0, 0, z - z), p(w, 0, 0), p(w, d, 0), p(0, d, 0)], col, '#2d6a3e', 2);
  const c = p(w / 2, d / 2, 0); ctx.font = '700 28px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1e4d2b'; ctx.fillText(lab, c[0], c[1]);
  restore();
}
// bank tower (isometric block with windows)
function towerBuilding(x, y, h, col = '#3b5b92', a = 1) {
  save(); alpha(a);
  box3(x, y, 0, 3, 3, h, col);
  for (let f = 0; f < h; f++) for (let k = 0; k < 2; k++) {
    const p = iso(x + 3, y + 0.6 + k * 1.4, f + 0.3); ctx.fillStyle = 'rgba(255,240,180,0.85)'; ctx.fillRect(p[0] - 14, p[1] - 6, 14, 16);
  }
  restore();
}
// ground grid (isometric floor)
function floor(a = 1) { save(); alpha(a); for (let i = -8; i <= 8; i++) { const a1 = iso(i * 2, -16, 0), b1 = iso(i * 2, 16, 0); ln(a1, b1, 'rgba(255,255,255,0.07)', 2); const c1 = iso(-16, i * 2, 0), d1 = iso(16, i * 2, 0); ln(c1, d1, 'rgba(255,255,255,0.07)', 2); } restore(); }
function ln(a, b, col, w = 3) { ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }

// text
function txt(s, x, y, size, o = {}) {
  save(); if (o.a !== undefined) alpha(o.a);
  ctx.font = `${o.w || 800} ${size}px ${o.font || 'Montserrat'}, sans-serif`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  ctx.translate(x, y); if (o.s !== undefined) ctx.scale(o.s, o.s);
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4; }
  ctx.fillStyle = o.col || '#fff'; ctx.fillText(s, 0, 0); restore();
}
function tag(s, x, y, size, a = 1, bg = '#ffd166', col = '#101418') {
  if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(a); ctx.scale(k, k); alpha(clamp(a * 2));
  ctx.font = `800 ${size}px Montserrat, sans-serif`; const w = ctx.measureText(s).width + size * 1.1, h = size * 1.7;
  ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, 0, 2); restore();
}
function bg(c1 = '#0b1433', c2 = '#1d2d5c') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function glow(x, y, r, col, a = 0.5) { save(); const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace(')', `,${a})`).replace('rgb', 'rgba')); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); restore(); }

// original 2D character: Maya (bob haircut, mustard jacket, round glasses)
function maya(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y); ctx.scale(s, s); if (o.a !== undefined) alpha(o.a);
  const bob = Math.sin(u * 2.4) * 3;
  const jacket = o.jacket || '#e0a526', skin = '#f2c3a0';
  ctx.beginPath(); ctx.moveTo(-70, 0); ctx.quadraticCurveTo(-80, -150, -60, -230 + bob); ctx.lineTo(60, -230 + bob); ctx.quadraticCurveTo(80, -150, 70, 0); ctx.closePath(); ctx.fillStyle = jacket; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -230 + bob); ctx.lineTo(0, -180); ctx.lineTo(40, -230 + bob); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -300 + bob, 64, 0, TAU); ctx.fillStyle = skin; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-70, -300 + bob); ctx.quadraticCurveTo(-74, -380 + bob, 0, -372 + bob); ctx.quadraticCurveTo(74, -380 + bob, 70, -300 + bob); ctx.quadraticCurveTo(70, -250 + bob, 60, -240 + bob); ctx.lineTo(50, -270 + bob); ctx.lineTo(-50, -270 + bob); ctx.lineTo(-60, -240 + bob); ctx.quadraticCurveTo(-70, -250 + bob, -70, -300 + bob); ctx.fillStyle = '#3b2a22'; ctx.fill(); ctx.stroke();
  const m = o.mood || 'smile';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 22, -300 + bob, 26, 0, TAU); ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 4; ctx.stroke(); ctx.beginPath(); ctx.arc(sd * 22, -300 + bob, 6, 0, TAU); ctx.fillStyle = '#2b1d14'; ctx.fill(); }
  ln([-48, -300 + bob], [-22, -300 + bob], '#2b1d14', 4); ln([22, -300 + bob], [48, -300 + bob], '#2b1d14', 4);
  ctx.beginPath();
  if (m === 'smile') ctx.arc(0, -262 + bob, 22, 0.15 * Math.PI, 0.85 * Math.PI);
  else if (m === 'worry') ctx.arc(0, -246 + bob, 20, 1.15 * Math.PI, 1.85 * Math.PI);
  else ctx.moveTo(-18, -255 + bob), ctx.lineTo(18, -255 + bob);
  ctx.lineWidth = 5; ctx.strokeStyle = '#2b1d14'; ctx.stroke();
  restore();
}

// bar/line chart helpers in screen space
function barChart(x, y, w, h, vals, cols, p, labels) {
  const n = vals.length, bw = w / n * 0.6;
  vals.forEach((v, i) => { const bh = h * (v / Math.max(...vals)) * eout(clamp(p * n - i * 0.6)); const bx = x + i * (w / n) + (w / n - bw) / 2; ctx.fillStyle = cols[i]; ctx.beginPath(); ctx.roundRect(bx, y - bh, bw, bh, 12); ctx.fill(); if (labels) txt(labels[i], bx + bw / 2, y + 40, 30, { w: 700, shadow: false }); });
  ln([x - 20, y], [x + w + 20, y], 'rgba(255,255,255,0.6)', 4);
}
function line2(x, y, w, h, data, col, p, dash = false) {
  const n = data.length - 1, k = p * n; ctx.beginPath();
  for (let i = 0; i <= Math.floor(k); i++) { const px = x + i / n * w, py = y - data[i] * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  if (dash) ctx.setLineDash([16, 12]); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke(); ctx.setLineDash([]);
}
