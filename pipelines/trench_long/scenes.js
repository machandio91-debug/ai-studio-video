// ---------- "Mariana Trench" long: BIOLUMINESCENT NEON LINE-ART + SONAR look ----------
const N = { cy: '#3ff3ff', mg: '#ff4fd8', lm: '#b6ff4a', am: '#ffc24a', wh: '#eafcff', rd: '#ff5a5a', bl: '#4aa8ff', ink: '#020814', mud: '#3a3550' };
const fmt = n => Math.round(n).toLocaleString('en-US');
const CXc = 850; // content centre (right column = HUD)
// neon stroke: wide soft halo + thin bright core (no shadowBlur, fast)
function neonPath(build, col, w = 4, a = 1) { save(); alpha(a); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; build(); ctx.strokeStyle = col; ctx.globalAlpha *= 0.22; ctx.lineWidth = w * 4; ctx.stroke(); ctx.globalAlpha /= 0.22; ctx.lineWidth = w; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = Math.max(1, w * 0.35); ctx.stroke(); restore(); }
function nCirc(x, y, r, col, w = 4, a = 1) { neonPath(() => { ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, TAU); }, col, w, a); }
function nLine(x1, y1, x2, y2, col, w = 4, a = 1) { neonPath(() => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }, col, w, a); }
function nPoly(p, col, w = 4, a = 1, close = true) { neonPath(() => { ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (close) ctx.closePath(); }, col, w, a); }
function nRect(x, y, w, h, r, col, lw = 4, a = 1) { save(); alpha(a); rr(x, y, w, h, r, 'rgba(2,8,20,0.72)'); restore(); neonPath(() => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }, col, lw, a); }
function nTxt(s, x, y, size, col, o = {}) { if ((o.a ?? 1) <= 0) return; save(); alpha(o.a ?? 1); ctx.font = `${o.w || 900} ${size}px Montserrat, sans-serif`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.translate(x, y); if (o.s !== undefined) ctx.scale(o.s, o.s);
  ctx.globalAlpha *= 0.35; ctx.strokeStyle = col; ctx.lineWidth = size * 0.18; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); ctx.globalAlpha /= 0.35; ctx.fillStyle = o.fill || N.wh; ctx.fillText(s, 0, 0); restore(); }
function chip(s, x, y, size, a, col = N.cy) { if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(a); ctx.scale(k, k); ctx.font = `800 ${size}px Montserrat, sans-serif`; const w = ctx.measureText(s).width + size * 1.2; nRect(-w / 2, -size * 0.85, w, size * 1.7, size * 0.85, col, 3, clamp(a * 2)); nTxt(s, 0, 2, size, col, { w: 800, a: clamp(a * 2) }); restore(); }
function bigNum(s, x, y, size, col, a) { if (a <= 0) return; nTxt(s, x, y, size, col, { a: clamp(a * 2), s: 0.8 + 0.2 * eob(a) }); }

// ---------- depth model (metres) ----------
function depthOf(key, u, S, D) {
  const P_ = (pts) => { for (let i = 0; i < pts.length - 1; i++) { const [t0, d0] = pts[i], [t1, d1] = pts[i + 1]; if (u < t1) return lerp(d0, d1, ease(clamp((u - t0) / (t1 - t0 || 1)))); } return pts[pts.length - 1][1]; };
  switch (key) {
    case 'hook': return u < S(11) ? -1 : 0;
    case 'rules': return u < S(10) ? 0 : lerp(0, 5, prog(u, S(10), 2));
    case 'sun': return P_([[0, 5], [S(3), 30], [S(4) + 2, 120], [S(5), 332], [S(8), 600], [S(10), 1000], [D, 1000]]);
    case 'midnight': return P_([[0, 1000], [S(11), 1700], [S(12), 2000], [D, 2000]]);
    case 'whale': return P_([[0, 2000], [S(1), 2992], [S(5), 3000], [D, 3150]]);
    case 'titanic': return P_([[0, 3150], [S(1), 3800], [S(5), 3950], [D, 4000]]);
    case 'abyss': return P_([[0, 4000], [S(6), 5400], [S(8), 6000], [D, 6000]]);
    case 'hadal': return P_([[0, 6000], [S(6), 7000], [S(7), 8000], [D, 8100]]);
    case 'fish': return P_([[0, 8100], [S(1), 8336], [S(5), 8400], [D, 8400]]);
    case 'versions': return P_([[0, 8400], [D, 9400]]);
    case 'bottom': return P_([[0, 9500], [S(1), 10000], [S(2), 10500], [S(3), 10935], [D, 10935]]);
    default: return 10935;
  }
}
const ZONES = [[0, 200, 'SUNLIGHT', N.am], [200, 1000, 'TWILIGHT', N.bl], [1000, 4000, 'MIDNIGHT', N.mg], [4000, 6000, 'ABYSS', N.lm], [6000, 11000, 'HADAL', N.rd]];
function hud(d, a = 1) { // right column: depth, pressure, zone ruler
  if (a <= 0 || d < 0) return; save(); alpha(a); const x = 1700, w = 190;
  nRect(x, 110, w, 830, 22, N.cy, 2.5);
  nTxt('DEPTH', x + w / 2, 150, 22, N.cy, { w: 800 }); nTxt(fmt(d) + ' m', x + w / 2, 192, d >= 10000 ? 34 : 38, N.cy);
  nTxt('PRESSURE', x + w / 2, 250, 22, N.mg, { w: 800 }); nTxt('≈' + fmt(1 + d / 10) + ' atm', x + w / 2, 290, 30, N.mg);
  const y0 = 340, y1 = 910, rx = x + 46, L = d2 => lerp(y0, y1, d2 / 11000);
  ZONES.forEach(([a0, a1, n, c]) => { save(); ctx.fillStyle = c; ctx.globalAlpha *= 0.25; ctx.fillRect(rx - 10, L(a0), 20, L(a1) - L(a0)); restore(); nTxt(n, rx + 26, (L(a0) + L(Math.min(a1, 11000))) / 2, 17, c, { align: 'left', w: 800 }); });
  nLine(rx, y0, rx, y1, N.wh, 2); for (let k = 0; k <= 11; k++) ln(rx - 14, L(k * 1000), rx - 4, L(k * 1000), 'rgba(234,252,255,0.6)', 2);
  const my = L(clamp(d, 0, 11000)); circ(rx, my, 11, N.cy); nCirc(rx, my, 16, N.cy, 3); restore(); }

// ---------- backgrounds ----------
function water(d, u) { // full screen first
  const k = clamp(d / 1000), k2 = clamp((d - 1000) / 5000);
  const top = d < 1000 ? `rgb(${Math.round(lerp(14, 3, k))},${Math.round(lerp(120, 24, k))},${Math.round(lerp(178, 52, k))})` : `rgb(${Math.round(lerp(3, 1, k2))},${Math.round(lerp(24, 6, k2))},${Math.round(lerp(52, 16, k2))})`;
  const bot = d < 1000 ? `rgb(${Math.round(lerp(6, 1, k))},${Math.round(lerp(70, 10, k))},${Math.round(lerp(120, 28, k))})` : `rgb(${Math.round(lerp(1, 0, k2))},${Math.round(lerp(10, 2, k2))},${Math.round(lerp(28, 6, k2))})`;
  ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [1, bot]]); ctx.fillRect(-300, -300, W + 600, H + 600);
  if (d < 400) { save(); alpha((1 - d / 400) * 0.5); for (let i = 0; i < 7; i++) { const x = 150 + i * 240 + Math.sin(u * 0.4 + i) * 40; poly([[x - 30, -10], [x + 30, -10], [x + 160, H], [x + 40, H]], 'rgba(200,240,255,0.08)'); } restore(); }
  // sonar grid scrolling up as we sink
  save(); const off = (d * 0.6 + u * 25) % 90; ctx.strokeStyle = `rgba(63,243,255,${0.05 + 0.04 * clamp(d / 2000)})`; ctx.lineWidth = 1; for (let y = -off; y < H; y += 90) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1680, y); ctx.stroke(); } restore();
  snow(u, d);
}
function snow(u, d, n) { const r = rng(17), cnt = n ?? Math.round(40 + clamp(d / 4000) * 90); save(); for (let i = 0; i < cnt; i++) { const x = r() * 1680, s = 1 + r() * 2.5, y = ((r() * H - u * (18 + r() * 30) - d * 0.3) % H + H) % H; ctx.globalAlpha = 0.25 + r() * 0.4; circ(x, y, s, '#dff6ff'); } restore(); }
function ping(x, y, u, col = N.cy, per = 2.2) { for (let j = 0; j < 3; j++) { const k = ((u / per) + j / 3) % 1; nCirc(x, y, 40 + k * 420, col, 2, (1 - k) * 0.5); } }
function mud(y, u, col = N.mud) { ctx.beginPath(); ctx.moveTo(-100, H + 100); for (let x = -100; x <= 1800; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.006) * 14 + Math.sin(x * 0.021 + 1) * 6); ctx.lineTo(1800, H + 100); ctx.closePath(); fill('#0b0a18'); neonPath(() => { ctx.beginPath(); for (let x = -100; x <= 1800; x += 30) { const yy = y + Math.sin(x * 0.006) * 14 + Math.sin(x * 0.021 + 1) * 6; x > -100 ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); } }, '#8f86c9', 3, 0.8); }
function lamp(x, y, ang, len, spread, a = 1) { save(); alpha(a); const g = ctx.createRadialGradient(x, y, 10, x, y, len); g.addColorStop(0, 'rgba(220,250,255,0.35)'); g.addColorStop(1, 'rgba(220,250,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, len, ang - spread, ang + spread); ctx.closePath(); ctx.fill(); restore(); }

// ---------- characters & props (all original, neon outline) ----------
function bubble(x, y, s, u, o = {}) { // our bubble-diver mascot
  save(); ctx.translate(x, y + Math.sin(u * 2.2) * 6 + (o.shake ? Math.sin(u * 60) * 4 : 0)); ctx.rotate(Math.sin(u * 1.2) * 0.06 + (o.tilt || 0)); ctx.scale(s, s);
  if (o.light) lamp(0, 0, o.light, 520, 0.4, 0.9);
  circ(0, 0, 100, 'rgba(120,230,255,0.08)'); nCirc(0, 0, 100, N.cy, 4); ell(-35, -45, 28, 14, 'rgba(255,255,255,0.35)', -0.6);
  rr(-30, -10, 60, 75, 26, '#f2f7ff'); rr(-30, 20, 60, 12, 6, N.mg); circ(0, -30, 30, '#f2f7ff'); rr(-20, -42, 40, 22, 11, '#0a1630');
  rr(-48, -2, 18, 50, 9, '#dfe8f5'); rr(30, -2, 18, 50, 9, '#dfe8f5'); rr(-24, 60, 18, 26, 8, '#3a4a8a'); rr(6, 60, 18, 26, 8, '#3a4a8a');
  rr(-6, -112, 12, 22, 6, '#9fb3d6'); circ(0, -116, 9, Math.sin(u * 5) > 0 ? N.am : '#5a4a20');
  if (o.crack) { const c = clamp(o.crack); nPoly([[60, -70], [40, -40], [62, -20], [44, 10]].slice(0, 1 + Math.ceil(c * 3)), N.rd, 3, 1, false); }
  if (o.wow) nTxt('!', 120, -110, 70, N.am, { a: o.wow }); restore(); }
function fish(x, y, s, col, dir = 1, u = 0, a = 1) { save(); ctx.translate(x, y); ctx.scale(s * dir, s); const t = Math.sin(u * 8) * 0.25;
  neonPath(() => { ctx.beginPath(); ctx.moveTo(60, 0); ctx.quadraticCurveTo(20, -32, -30, -6); ctx.lineTo(-60, -26 + t * 20); ctx.lineTo(-52, 0); ctx.lineTo(-60, 26 + t * 20); ctx.lineTo(-30, 6); ctx.quadraticCurveTo(20, 32, 60, 0); }, col, 3, a); circ(35, -6, 4, col); restore(); }
function school(cx, cy, u, n, col, dir = 1, a = 1, seed = 3) { const r = rng(seed); for (let i = 0; i < n; i++) fish(cx + (r() - 0.5) * 520 + dir * u * 30, cy + (r() - 0.5) * 260 + Math.sin(u + i) * 10, 0.5 + r() * 0.4, col, dir, u + i, a); }
function turtle(x, y, s, u, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(u) * 0.05); neonPath(() => { ctx.beginPath(); ctx.ellipse(0, 0, 90, 60, 0, 0, TAU); }, N.lm, 4, a); neonPath(() => { ctx.beginPath(); ctx.ellipse(0, 0, 55, 36, 0, 0, TAU); }, N.lm, 2, a * 0.6); nCirc(110, -8, 24, N.lm, 3, a);
  [[-50, -55, -1], [40, -55, -1], [-50, 55, 1], [40, 55, 1]].forEach(([fx, fy, d], i) => { const f = Math.sin(u * 3 + i) * 0.4; nLine(fx, fy, fx + 40 * Math.cos(f) * (fx > 0 ? 1 : -1), fy + d * 40, N.lm, 4, a); }); restore(); }
function dolphin(x, y, s, u, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(u * 1.5) * 0.12); neonPath(() => { ctx.beginPath(); ctx.moveTo(140, 10); ctx.quadraticCurveTo(110, -40, 20, -40); ctx.lineTo(0, -75); ctx.lineTo(-20, -38); ctx.quadraticCurveTo(-100, -30, -140, 0); ctx.lineTo(-180, -25); ctx.lineTo(-170, 10); ctx.lineTo(-185, 40); ctx.lineTo(-140, 15); ctx.quadraticCurveTo(-40, 30, 80, 20); ctx.lineTo(140, 10); }, N.bl, 4, a); circ(95, -12, 5, N.bl); restore(); }
function jelly(x, y, s, u, col = N.mg, a = 1) { save(); ctx.translate(x, y + Math.sin(u * 1.4) * 12); ctx.scale(s, s * (1 + Math.sin(u * 2.5) * 0.06)); neonPath(() => { ctx.beginPath(); ctx.arc(0, 0, 60, Math.PI, 0); ctx.quadraticCurveTo(30, 18, 0, 10); ctx.quadraticCurveTo(-30, 18, -60, 0); }, col, 4, a);
  for (let i = -2; i <= 2; i++) neonPath(() => { ctx.beginPath(); ctx.moveTo(i * 22, 12); for (let k = 1; k <= 6; k++) ctx.lineTo(i * 22 + Math.sin(u * 3 + k + i) * 10, 12 + k * 22); }, col, 2, a * 0.8, false); glow(0, -20, 90, col.replace('#', '#') + '55', a * 0.5); restore(); }
function angler(x, y, s, u, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); neonPath(() => { ctx.beginPath(); ctx.moveTo(90, 10); ctx.quadraticCurveTo(80, -70, -20, -60); ctx.quadraticCurveTo(-90, -40, -110, 0); ctx.lineTo(-160, -40); ctx.lineTo(-150, 0); ctx.lineTo(-160, 40); ctx.lineTo(-110, 10); ctx.quadraticCurveTo(-40, 60, 60, 40); ctx.lineTo(90, 10); }, N.mg, 4, a);
  for (let i = 0; i < 5; i++) nLine(80 - i * 12, 18, 74 - i * 12, 34, N.wh, 2, a); nCirc(40, -25, 12, N.mg, 3, a); neonPath(() => { ctx.beginPath(); ctx.moveTo(10, -58); ctx.quadraticCurveTo(60, -140, 130, -100); }, N.mg, 3, a, false);
  glow(130, -100, 70, 'rgba(182,255,74,0.9)', a * (0.7 + 0.3 * Math.sin(u * 4))); circ(130, -100, 10, N.lm); restore(); }
function squid(x, y, s, u, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); nPoly([[0, -110], [40, -40], [34, 30], [-34, 30], [-40, -40]], N.am, 4, a); for (let i = -3; i <= 3; i++) neonPath(() => { ctx.beginPath(); ctx.moveTo(i * 10, 30); for (let k = 1; k <= 5; k++) ctx.lineTo(i * 10 + i * k * 3 + Math.sin(u * 3 + k + i) * 8, 30 + k * 26); }, N.am, 2.5, a, false); restore(); }
function spermWhale(x, y, s, u, a = 1, col = N.bl) { save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(u * 0.6) * 0.03);
  neonPath(() => { ctx.beginPath(); ctx.moveTo(320, -90); ctx.lineTo(320, 40); ctx.quadraticCurveTo(300, 90, 180, 90); ctx.quadraticCurveTo(-120, 100, -280, 30); ctx.lineTo(-380, -30 + Math.sin(u * 2) * 20); ctx.lineTo(-360, 10); ctx.lineTo(-390, 60 + Math.sin(u * 2) * 20); ctx.lineTo(-290, 40); ctx.quadraticCurveTo(-120, -110, 120, -100); ctx.quadraticCurveTo(260, -110, 320, -90); }, col, 5, a);
  nLine(320, 40, 200, 70, col, 3, a); circ(230, -30, 7, col); nPoly([[20, 90], [60, 150], [90, 95]], col, 3, a); restore(); }
function beaked(x, y, s, u, a = 1, rot = 0.5) { save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); neonPath(() => { ctx.beginPath(); ctx.moveTo(230, 0); ctx.lineTo(170, -18); ctx.quadraticCurveTo(60, -60, -120, -30); ctx.lineTo(-200, -60 + Math.sin(u * 3) * 14); ctx.lineTo(-180, 0); ctx.lineTo(-200, 60 + Math.sin(u * 3) * 14); ctx.lineTo(-120, 30); ctx.quadraticCurveTo(60, 60, 170, 18); ctx.lineTo(230, 0); }, N.cy, 4, a); circ(140, -10, 5, N.cy); nPoly([[-20, -45], [10, -80], [30, -48]], N.cy, 3, a); restore(); }
function titanic(x, y, s, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); const c = '#9fd8ff';
  nPoly([[-420, 0], [380, 0], [460, -120], [-400, -110]], c, 4, a); nPoly([[-300, -110], [260, -110], [260, -170], [-300, -170]], c, 3, a);
  [-200, -60, 80, 220].forEach((fx, i) => { if (i === 3) return; nPoly([[fx, -170], [fx + 50, -170], [fx + 40, -260], [fx + 10, -260]], c, 3, a); });
  for (let i = 0; i < 14; i++) circ(-360 + i * 52, -60, 6, c); nPoly([[-420, 0], [-460, 60], [380, 60], [380, 0]], '#6c6aa6', 2, a * 0.6); restore(); }
function sub(x, y, s, a = 1, col = N.am) { save(); ctx.translate(x, y); ctx.scale(s, s); nPoly([[-200, -40], [160, -40], [210, 0], [160, 40], [-200, 40], [-230, 0]], col, 4, a); nCirc(0, 80, 46, col, 4, a); nLine(0, 40, 0, 34, col, 3, a); nCirc(14, 80, 12, col, 2, a); nPoly([[-60, -40], [-40, -80], [40, -80], [60, -40]], col, 3, a); restore(); }
function snailfish(x, y, s, u, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); const t = Math.sin(u * 2) * 10; const c = '#ffd9f0';
  save(); alpha(a * 0.25); ctx.beginPath(); ctx.moveTo(120, 0); ctx.quadraticCurveTo(110, -70, 20, -60); ctx.quadraticCurveTo(-120, -40, -230, t); ctx.quadraticCurveTo(-120, 50, 20, 60); ctx.quadraticCurveTo(110, 70, 120, 0); fill(c); restore();
  neonPath(() => { ctx.beginPath(); ctx.moveTo(120, 0); ctx.quadraticCurveTo(110, -70, 20, -60); ctx.quadraticCurveTo(-120, -40, -230, t); ctx.quadraticCurveTo(-120, 50, 20, 60); ctx.quadraticCurveTo(110, 70, 120, 0); }, c, 4, a);
  nCirc(70, -18, 12, c, 3, a); neonPath(() => { ctx.beginPath(); ctx.moveTo(40, 40); ctx.quadraticCurveTo(10 + t, 110, -40, 90); }, c, 3, a, false); neonPath(() => { ctx.beginPath(); ctx.moveTo(-10, -52); ctx.quadraticCurveTo(-90, -100 + t, -170, -20); }, c, 2, a * 0.7, false); restore(); }
function amphipod(x, y, s, u, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); const c = '#ffe6c2'; neonPath(() => { ctx.beginPath(); ctx.moveTo(-60, 0); ctx.quadraticCurveTo(0, -50, 60, -6); }, c, 6, a, false);
  for (let i = 0; i < 6; i++) { const lx = -45 + i * 20, w = Math.sin(u * 10 + i) * 6; nLine(lx, -12 + Math.abs(lx) * 0.2 - 18, lx - 6 + w, 22, c, 2, a); } nLine(58, -8, 90, -30, c, 2, a); nLine(58, -8, 92, -10, c, 2, a); restore(); }
function bag(x, y, s, u, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(u * 0.8) * 0.05); const c = N.wh;
  save(); alpha(a * 0.15); ctx.beginPath(); ctx.moveTo(-90, -60); ctx.quadraticCurveTo(-110, 60, -70, 90); ctx.lineTo(80, 95); ctx.quadraticCurveTo(110, 40, 90, -60); ctx.closePath(); fill(c); restore();
  nPoly([[-90, -60], [-110, 30], [-70, 90], [80, 95], [110, 30], [90, -60]], c, 4, a); neonPath(() => { ctx.beginPath(); ctx.moveTo(-90, -60); ctx.quadraticCurveTo(-70, -130, -40, -60); ctx.moveTo(40, -60); ctx.quadraticCurveTo(70, -130, 90, -60); }, c, 4, a, false); nLine(-40, 0, 30, 20, c, 2, a * 0.6); restore(); }
function scuba(x, y, s, u, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(u) * 0.05); const c = N.am; nCirc(-80, -10, 24, c, 3, a); nPoly([[-60, -30], [60, -24], [70, 10], [-56, 14]], c, 3, a); rr(-30, -54, 80, 22, 10, 'rgba(255,194,74,0.25)'); nRect(-30, -54, 80, 22, 10, c, 2, a);
  nLine(60, -10, 140, -30 + Math.sin(u * 4) * 10, c, 4, a); nLine(60, 6, 140, 22 + Math.sin(u * 4 + 1) * 10, c, 4, a); restore(); }
function thermo(x, y, val, lvl, col = N.bl, a = 1) { if (a <= 0) return; save(); alpha(a); nRect(x - 22, y - 160, 44, 190, 22, col, 3); nCirc(x, y + 50, 36, col, 3); circ(x, y + 50, 26, col); rr(x - 9, y + 20 - 170 * lvl, 18, 170 * lvl, 9, col); nTxt(val, x + 70, y - 60, 46, col, { align: 'left' }); restore(); }
function clock(x, y, r, p, col = N.am, a = 1) { if (a <= 0) return; save(); alpha(a); nCirc(x, y, r, col, 4); for (let i = 0; i < 12; i++) { const g = i * TAU / 12; ln(x + Math.cos(g) * r * 0.82, y + Math.sin(g) * r * 0.82, x + Math.cos(g) * r * 0.92, y + Math.sin(g) * r * 0.92, col, 3); } const g = -Math.PI / 2 + p * TAU; nLine(x, y, x + Math.cos(g) * r * 0.75, y + Math.sin(g) * r * 0.75, col, 4); nLine(x, y, x + Math.cos(g / 12 - 1.4) * r * 0.5, y + Math.sin(g / 12 - 1.4) * r * 0.5, col, 5); restore(); }
function car(x, y, s, a = 1, col = N.rd) { save(); ctx.translate(x, y); ctx.scale(s, s); nPoly([[-120, 0], [-110, -40], [-60, -46], [-30, -86], [50, -86], [90, -46], [120, -40], [124, 0]], col, 4, a); nCirc(-70, 6, 24, col, 4, a); nCirc(76, 6, 24, col, 4, a); restore(); }
function everest(x, base, h, a = 1, col = N.wh) { save(); alpha(a * 0.25); poly([[x - h * 0.42, base], [x - h * 0.1, base - h * 0.75], [x, base - h], [x + h * 0.12, base - h * 0.8], [x + h * 0.42, base]], col); restore(); nPoly([[x - h * 0.42, base], [x - h * 0.1, base - h * 0.75], [x, base - h], [x + h * 0.12, base - h * 0.8], [x + h * 0.42, base]], col, 4, a); nPoly([[x - h * 0.06, base - h * 0.88], [x, base - h], [x + h * 0.07, base - h * 0.88], [x, base - h * 0.82]], col, 2, a); }
function trenchSection(u, o = {}) { // side cross-section of the ocean & trench, coordinates in the content area
  const sx = o.x ?? 120, sy = o.y ?? 170, w = o.w ?? 1460, h = o.h ?? 700, d2y = d => sy + h * d / 11000;
  nLine(sx, sy, sx + w, sy, N.bl, 3); for (let x = sx; x < sx + w; x += 60) ln(x, sy - 6 + Math.sin(x * 0.05 + u * 2) * 4, x + 30, sy - 6 + Math.sin((x + 30) * 0.05 + u * 2) * 4, 'rgba(74,168,255,0.6)', 3);
  const fl = d2y(3700), tx = sx + w * 0.62;
  nPoly([[sx, fl], [tx - 260, fl + 10], [tx - 70, d2y(10935)], [tx + 40, d2y(10935)], [tx + 220, fl - 10], [sx + w, fl - 30]], '#8f86c9', 3, 1, false);
  save(); ctx.beginPath(); ctx.moveTo(sx, fl); ctx.lineTo(tx - 260, fl + 10); ctx.lineTo(tx - 70, d2y(10935)); ctx.lineTo(tx + 40, d2y(10935)); ctx.lineTo(tx + 220, fl - 10); ctx.lineTo(sx + w, fl - 30); ctx.lineTo(sx + w, sy + h + 40); ctx.lineTo(sx, sy + h + 40); ctx.closePath(); fill('rgba(30,26,60,0.85)'); restore();
  return { sx, sy, w, h, d2y, tx };
}
function promise(i, x, y, a, title, draw, col) { if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(a); ctx.scale(k, k); nRect(-230, -210, 460, 420, 30, col, 4, clamp(a * 2)); nTxt(String(i), -180, -160, 50, col, { a: clamp(a * 2) }); draw(); nTxt(title, 0, 160, 34, col, { a: clamp(a * 2) }); restore(); }
function wipe(u) { const k = clamp(u / 0.9); if (k >= 1) return; nCirc(CXc, 540, 60 + k * 1300, N.cy, 6, (1 - k) * 0.8); }

const SC = {
  hook(u, S, D) {
    const d = u < S(4) ? 10898 : 0;
    if (u < S(4)) { // flash-forward to the bottom
      water(10900, u); const z = 1 + 0.25 * ease(prog(u, S(3), 1.4)); save(); cam(z, 0, 0, CXc, 640);
      mud(760, u); sub(360, 420, 0.7, 0.9, N.am); lamp(560, 450, 0.55, 900, 0.32, 1);
      bag(CXc + 120, 700, 0.9, u, fade(u, S(3) - 0.2, 0.6) * 0.9 + 0.1); restore();
      fish(CXc - 200, 520, 1.3, N.cy, 1, u, prog(u, S(1), 0.3) * (1 - prog(u, S(2), 0.3))); xmark(CXc - 200, 520, 70, prog(u, S(1) + 0.4, 0.3) * (1 - prog(u, S(2), 0.2)));
      angler(CXc - 150, 540, 1.1, u, prog(u, S(2), 0.3) * (1 - prog(u, S(3), 0.3))); xmark(CXc - 150, 520, 80, prog(u, S(2) + 0.4, 0.3) * (1 - prog(u, S(3), 0.2)));
      chip('10,898 m DOWN', CXc, 170, 40, pop(u, 1.2), N.cy); chip('A PLASTIC BAG', CXc + 120, 900, 40, pop(u, S(3) + 0.4), N.wh);
    } else if (u < S(8)) {
      water(0, u); const T = trenchSection(u); nTxt('MARIANA TRENCH', T.tx - 20, T.d2y(5200), 46, N.rd, { a: fade(u, S(4) + 0.6) }); chip('DEEPEST PLACE ON EARTH', T.tx - 20, T.d2y(6400), 30, pop(u, S(4) + 1.6), N.rd);
      nLine(T.tx - 15, T.sy, T.tx - 15, T.d2y(10935), N.wh, 2, 0.5 * fade(u, S(4) + 0.8)); nTxt('~11 km', T.tx + 90, T.d2y(8500), 40, N.wh, { a: fade(u, S(4) + 1.2) });
      const bx = T.tx - 15, by = T.sy - 10; bubble(bx, by, 0.5 * pop(u, S(5)), u, {});
      sub(bx - 330, by + 120, 0.6, fade(u, S(6)) * (1 - fade(u, S(7) + 0.6)), N.am); xmark(bx - 330, by + 120, 60, prog(u, S(6) + 0.5, 0.3) * (1 - fade(u, S(7) + 0.6)));
      chip('YOU', bx + 120, by - 40, 34, pop(u, S(5) + 0.3), N.cy); chip('A BUBBLE', bx + 150, by + 60, 34, pop(u, S(7)), N.lm);
    } else { // 3 promises, then the drop
      water(0, u); const dropA = prog(u, S(11), 0.5);
      if (dropA < 1) { save(); alpha(1 - dropA);
        promise(1, 380, 540, pop(u, S(8)), 'SUNLIGHT DIES', () => { const k = 1 - fade(u, S(8) + 1.0, 1.5); circ(0, -20, 60, `rgba(255,194,74,${0.2 + 0.8 * k})`); nCirc(0, -20, 70, N.am, 3, 0.3 + 0.7 * k); }, N.am);
        promise(2, 850, 540, pop(u, S(9)), 'CRUSHING PRESSURE', () => { car(0, 10, 1 - 0.0, 1); for (let j = 0; j < 3; j++) arrow(-80 + j * 80, -150, -80 + j * 80, -80 * (0.8 + 0.2 * Math.sin(u * 4)), 1, N.rd, 7); }, N.rd);
        promise(3, 1320, 540, pop(u, S(10)), 'THE FISH STOP', () => { fish(-30, -20, 1.1, N.mg, 1, u, 1); nTxt('?', 110, -40, 110, N.mg); }, N.mg); restore(); }
      if (dropA > 0) { save(); alpha(dropA); const yy = lerp(150, 560, ease(prog(u, S(11), D - S(11)))); nLine(0, 150, 1680, 150, N.bl, 4); bubble(CXc, yy, 0.9, u, { light: Math.PI / 2 }); ping(CXc, yy, u); restore(); }
      chip('LET\'S SINK', CXc, 900, 40, pop(u, S(11) + 0.2), N.cy);
    }
    hud(depthOf('hook', u, S, D), fade(u, S(11)));
  },
  rules(u, S, D) {
    water(0, u); wipe(u); const d = depthOf('rules', u, S, D);
    if (u < S(3)) { const z = 1 + 0.08 * Math.sin(u * 0.4); save(); cam(z, 0, 0, CXc, 520); bubble(CXc, 520, 1.6, u, { light: 0.3 }); restore();
      [['UNBREAKABLE', 480, 260, S(1) + 0.4, N.cy], ['AIR', 1230, 300, S(1) + 1.6, N.lm], ['HEAT', 1250, 640, S(1) + 2.4, N.am], ['A SMALL LIGHT', 470, 760, S(1) + 3.2, N.wh]].forEach(([s, x, y, t, c]) => { pointer(x, y, lerp(x, CXc, 0.55), lerp(y, 520, 0.55), prog(u, t, 0.4), c); chip(s, x, y, 34, pop(u, t), c); });
      chip('OUTSIDE: ALL REAL', CXc, 900, 38, pop(u, S(2)), N.mg);
    } else if (u < S(5)) { const T = trenchSection(u); nLine(T.tx - 15, T.sy, T.tx - 15, T.d2y(10935), N.wh, 3); nTxt('≈ 11 km', T.tx + 100, T.d2y(5600), 52, N.wh);
      if (u > S(4)) { clock(380, 520, 150, (u - S(4)) / 6, N.am); nTxt('~4 HOURS', 380, 730, 52, N.am); sub(380, 260, 0.6, fade(u, S(4) + 0.3), N.am); chip('TRIESTE 1960: 4 h 47 min', 380, 850, 28, pop(u, S(4) + 1.5), N.am); }
    } else if (u < S(7)) { // pressure stacking
      const n = Math.floor(clamp((u - S(5)) / 5) * 10); bubble(CXc, 820, 0.8, u, {});
      for (let i = 0; i < n; i++) { const y = 690 - i * 56; nRect(CXc - 160, y - 48, 320, 50, 10, N.bl, 2.5, 1); nTxt('10 m', CXc, y - 22, 24, N.bl, { w: 800 }); }
      bigNum('+' + n + ' atm', 1300, 470, 100, N.mg, pop(u, S(5) + 0.3)); chip('EVERY 10 m = +1 ATMOSPHERE', 1300, 640, 30, pop(u, S(5) + 0.8), N.mg);
      if (u > S(6)) { arrow(1400, 300, 1660, 240, prog(u, S(6) + 0.3, 0.5), N.cy, 8); chip('DEPTH + PRESSURE', 1300, 220, 30, pop(u, S(6) + 0.2), N.cy); }
    } else if (u < S(9)) { snailfish(CXc, 520, 1.3 * eob(prog(u, S(7), 0.6)), u, fade(u, S(7))); nTxt('?', CXc + 330, 420, 160, N.mg, { a: fade(u, S(8)) }); chip('THE MYSTERY · AT THE END', CXc, 860, 34, pop(u, S(8) + 0.3), N.mg);
    } else { nLine(0, 330, 1680, 330, N.bl, 4); bigNum('READY?', CXc, 200, 110, N.cy, pop(u, S(9)) * (1 - prog(u, S(10), 0.3))); const yy = lerp(330, 640, ease(prog(u, S(10), 2.5))); bubble(CXc, yy, 1.0, u, { light: Math.PI / 2 }); ping(CXc, yy, u);
      for (let i = 0; i < 12; i++) { const k = prog(u, S(10), 0.8); circ(CXc + Math.cos(i) * 120 * k, 330 - Math.abs(Math.sin(i * 2)) * 160 * k + 200 * k * k, 8 * (1 - k), N.wh); } }
    hud(d);
  },
  sun(u, S, D) {
    const d = depthOf('sun', u, S, D); water(d, u); wipe(u);
    if (u < S(3)) { school(700, 420, u, 9, N.am, 1, 1, 4); turtle(1300, 640, 0.9, u, pop(u, S(2))); dolphin(lerp(1500, 400, prog(u, S(2), 6)), 260, 0.9, u, fade(u, S(2) + 0.3)); bubble(CXc, 700, 0.6, u, {}); chip('SUNLIGHT ZONE · 0–200 m', CXc, 880, 34, pop(u, 0.4), N.am); }
    else if (u < S(6)) { bubble(CXc + 200, 600, 0.7, u, {}); scuba(500, 320, 0.9, u, pop(u, S(3))); chip('30 m · NORMAL SCUBA LIMIT', 500, 450, 28, pop(u, S(3) + 0.4), N.am);
      const k = pop(u, S(4) + 0.5); if (k > 0) { scuba(500, 640, 1.0, u + 1, k); chip('332 m · AHMED GABR · 2014', 500, 790, 30, pop(u, S(4) + 1.4), N.lm); bigNum('DEEPEST SCUBA DIVE', 500, 880, 34, N.lm, pop(u, S(4) + 2.4)); }
      chip('NO ONE DEEPER ON AIR', 1200, 300, 32, pop(u, S(5)), N.cy); }
    else if (u < S(9)) { const k = fade(u, S(6), 3); bubble(CXc, 560, 0.8, u, { light: 1.3 }); school(500, 360, u, 5, N.am, -1, 1 - k, 9);
      for (let i = 0; i < 4; i++) { const x = 300 + i * 300; neonPath(() => { ctx.beginPath(); ctx.moveTo(x, 420); for (let j = 1; j <= 8; j++) ctx.lineTo(x + Math.sin(u * 1.5 + j * 0.8 + i) * 18, 420 - j * 32); }, N.lm, 5, 0.9 * (1 - k * 0.7), false); xmark(x + 10, 280, 40, prog(u, S(7) + 1.2 + i * 0.2, 0.3)); }
      chip('NOT ENOUGH LIGHT FOR PLANTS', CXc, 830, 32, pop(u, S(7) + 0.6), N.bl); bigNum('TWILIGHT ZONE', CXc, 200, 70, N.bl, pop(u, S(8))); }
    else { const k = fade(u, S(9), 2); save(); ctx.fillStyle = `rgba(0,0,0,${0.5 * k})`; ctx.fillRect(0, 0, 1680, H); restore(); bubble(CXc, 560, 0.9, u, { light: Math.PI / 2 }); ping(CXc, 560, u, N.mg);
      bigNum('1,000 m', CXc, 230, 110, N.am, pop(u, S(9) + 0.6)); chip('LAST SUNLIGHT: GONE', CXc, 360, 36, pop(u, S(9) + 1.4), N.am); chip('NIGHT · FOREVER', CXc, 820, 40, pop(u, S(10)), N.mg); bubble(CXc, 560, 0.0001, u, { wow: pop(u, S(11)) }); }
    hud(d);
  },
  midnight(u, S, D) {
    const d = depthOf('midnight', u, S, D); water(d, u); wipe(u);
    if (u < S(3)) { bubble(CXc, 520, 0.9, u, { light: Math.PI / 2 }); bigNum('MIDNIGHT ZONE', CXc, 190, 70, N.mg, pop(u, 0.4)); thermo(350, 560, '4 °C', 0.15, N.bl, fade(u, S(1)));
      if (u > S(2)) { nTxt('100 kg', 1310, 420, 70, N.mg, { a: fade(u, S(2) + 0.4) }); nTxt('ON EVERY cm²', 1310, 500, 34, N.mg, { a: fade(u, S(2) + 0.8) }); nRect(1270, 560, 80, 80, 6, N.mg, 3, fade(u, S(2) + 1.2)); for (let j = 0; j < 3; j++) arrow(1280 + j * 30, 640 - 160, 1280 + j * 30, 552, prog(u, S(2) + 1.4, 0.4), N.mg, 5); } }
    else if (u < S(10)) { const r = rng(5); for (let i = 0; i < 26; i++) { const x = 80 + r() * 1540, y = 140 + r() * 760, ph = r() * 6, on = Math.max(0, Math.sin(u * (1.5 + r() * 2) + ph)); glow(x, y, 50, ['rgba(63,243,255,0.9)', 'rgba(182,255,74,0.9)', 'rgba(255,79,216,0.8)'][i % 3], on * fade(u, S(3) + 0.4)); }
      jelly(420, 380, 1.1, u, N.mg, fade(u, S(5))); angler(1250, 640, 1.0, u, fade(u, S(6))); bubble(CXc, 560, 0.7, u, { wow: pop(u, S(4)) });
      chip('MOST MAKE THEIR OWN LIGHT', CXc, 180, 34, pop(u, S(6) + 0.3), N.lm); [['HUNT', 470, S(7), N.lm], ['HIDE', CXc, S(8), N.cy], ['FIND A PARTNER', 1250, S(9), N.mg]].forEach(([s, x, t, c]) => chip(s, x, 860, 36, pop(u, t), c)); }
    else { const p = prog(u, S(10), D - S(10) - 1); const z = 1 + 0.15 * Math.sin(u * 0.5); save(); cam(z, 0, 0, CXc, 540); spermWhale(lerp(2200, -400, p), 470, 1.25, u, 1); squid(lerp(2600, 100, p), 720, 0.7, u, 1); restore(); bubble(CXc, 800, 0.5, u, { wow: pop(u, S(10) + 0.5), shake: u < S(11) + 1 });
      chip('SPERM WHALE · ~2,000 m · ONE BREATH', CXc, 180, 32, pop(u, S(11) + 0.6), N.bl); chip('NOT THE DEEPEST DIVER…', CXc, 900, 34, pop(u, S(12)), N.cy); }
    hud(d);
  },
  whale(u, S, D) {
    const d = depthOf('whale', u, S, D); water(d, u); wipe(u);
    if (u < S(5)) { const p = prog(u, 0, S(4)); beaked(lerp(300, 1300, p), lerp(220, 680, p), 1.2, u, 1, 0.45); bubble(1350, 300, 0.5, u, {});
      bigNum('2,992 m', CXc, 190, 110, N.cy, pop(u, 0.8)); chip("CUVIER'S BEAKED WHALE · 2014", CXc, 320, 32, pop(u, S(1) + 0.8), N.cy);
      if (u > S(3)) { clock(400, 640, 120, (u - S(3)) / 3, N.am, fade(u, S(3))); nTxt('2 h 17 min', 400, 820, 48, N.am, { a: fade(u, S(3) + 0.5) }); }
      chip('DEEPEST MAMMAL DIVE EVER RECORDED', CXc, 900, 32, pop(u, S(4)), N.lm); }
    else if (u < S(7)) { bubble(CXc, 560, 1.0, u, { light: Math.PI / 2 }); ping(CXc, 560, u); bigNum('3,000 m', 470, 360, 100, N.cy, pop(u, S(5))); bigNum('300 atm', 1250, 360, 100, N.mg, pop(u, S(6))); }
    else { const k = prog(u, S(7), 0.6); bubble(CXc, 560, 1.1, u, { crack: k * 3, shake: true }); if (k > 0.5) { const L = 600 * prog(u, S(7) + 0.5, 0.4); nLine(CXc + 70, 470, CXc + 70 + L, 470 - L * 0.4, N.wh, 6); nLine(CXc + 70, 470, CXc + 70 + L, 470 - L * 0.4, N.cy, 14, 0.3); }
      chip('A JET LIKE A LASER', 1250, 260, 34, pop(u, S(7) + 1.0), N.rd); bigNum('8 km TO GO', CXc, 880, 70, N.cy, pop(u, S(8))); }
    hud(d);
  },
  titanic(u, S, D) {
    const d = depthOf('titanic', u, S, D); water(d, u); wipe(u);
    if (u < S(3)) { const z = 1 + 0.1 * ease(prog(u, 0, S(3))); save(); cam(z, 0, 0, CXc, 650); mud(800, u); titanic(CXc + 40, 790, 1.15, fade(u, 0.8, 1.2)); lamp(380, 300, 0.6, 1300, 0.38, fade(u, 0.5)); restore(); bubble(380, 300, 0.55, u, { wow: pop(u, S(1)) });
      bigNum('THE TITANIC', CXc, 170, 80, '#9fd8ff', pop(u, S(1))); chip('~3,800 m', 1400, 300, 36, pop(u, 1.4), N.cy);
      if (u > S(2)) { nLine(500, 900, 1400, 900, N.am, 3, fade(u, S(2))); chip('SANK 1912', 500, 900, 30, pop(u, S(2) + 0.4), N.am); chip('FOUND 1985', 1400, 900, 30, pop(u, S(2) + 2.6), N.am); nTxt('73 YEARS', 950, 860, 34, N.am, { a: fade(u, S(2) + 3.2) }); } }
    else { const T = trenchSection(u); const fy = T.d2y(3700); nLine(T.sx, fy, T.sx + T.w, fy, N.lm, 2, fade(u, S(3)) * 0.7); chip('AVERAGE OCEAN ≈ 3,700 m', 420, fy - 40, 30, pop(u, S(3) + 0.3), N.lm);
      const by = T.d2y(d); bubble(T.tx - 15, by, 0.35, u, {}); chip('YOU', T.tx + 80, by, 28, pop(u, S(4)), N.cy);
      chip('MOST OF THE OCEAN ENDS HERE', 500, T.d2y(5200), 30, pop(u, S(5)), N.wh); arrow(T.tx - 15, T.d2y(5200), T.tx - 15, T.d2y(9800), prog(u, S(6) + 0.3, 1.2), N.rd, 10); chip('THE TRENCH KEEPS GOING', T.tx + 230, T.d2y(8600), 30, pop(u, S(7)), N.rd); }
    hud(d);
  },
  abyss(u, S, D) {
    const d = depthOf('abyss', u, S, D); water(d, u); wipe(u);
    if (u < S(4)) { const p = (u * 40) % 160; save(); alpha(0.6); for (let i = -8; i <= 8; i++) nLine(CXc + i * 60, 560, CXc + i * 400, 1100, '#8f86c9', 2, 0.5); for (let j = 0; j < 6; j++) { const y = 560 + Math.pow((j * 160 + p) / 960, 2) * 540; nLine(0, y, 1680, y, '#8f86c9', 2, 0.5); } restore();
      bubble(CXc, 380, 0.8, u, { light: Math.PI / 2 }); bigNum('THE ABYSS', CXc, 170, 90, N.lm, pop(u, S(1))); chip('FLAT MUD · THOUSANDS OF km', CXc, 860, 32, pop(u, S(2) + 0.6), N.lm); thermo(300, 420, '~1 °C', 0.08, N.bl, fade(u, S(3))); chip('FOOD: VERY RARE', 1350, 420, 32, pop(u, S(3) + 1.2), N.am); }
    else if (u < S(6)) { { const r = rng(23); for (let i = 0; i < 220; i++) { const x = r() * 1680, y = ((r() * H + u * (40 + r() * 50)) % H), s = 2 + r() * 4; save(); alpha(0.5 + r() * 0.5); circ(x, y, s, '#e8f8ff'); restore(); } } mud(860, u); const k = prog(u, S(4) + 3, 2); save(); alpha(fade(u, S(4) + 3)); for (let i = 0; i < 9; i++) nLine(700 + i * 40, 850, 720 + i * 40, 800, N.wh, 3); nLine(680, 830, 1080, 830, N.wh, 3); restore();
      bubble(1300, 450, 0.6, u, {}); chip('WHALE FALL', 880, 760, 28, pop(u, S(4) + 3.5), N.wh); bigNum('MARINE SNOW', CXc, 200, 90, N.wh, pop(u, S(5))); }
    else if (u < S(8)) { bubble(CXc, 520, 1.2, u, { shake: u > S(7), crack: prog(u, S(7), 0.5) * 1.5 }); bigNum('600 atm', CXc, 190, 100, N.mg, pop(u, S(6))); chip('*CREAK*', 1300, 650, 40, pop(u, S(7) + 0.2), N.rd); }
    else { const p = ease(prog(u, S(8), 2.5)); save(); cam(1, -p * 300, 0); mud(700, u); save(); ctx.fillStyle = '#000208'; ctx.fillRect(1250, 690, 1200, 600); restore(); nLine(1250, 700, 1250, 1200, '#8f86c9', 4); restore(); bubble(lerp(CXc, 1000, p), 560, 0.7, u, { light: 0.4, wow: pop(u, S(9)) });
      bigNum('A CLIFF', CXc, 200, 90, N.rd, pop(u, S(9))); chip('THE EDGE OF THE TRENCH', CXc, 880, 36, pop(u, S(10)), N.rd); }
    hud(d);
  },
  hadal(u, S, D) {
    const d = depthOf('hadal', u, S, D); water(d, u); wipe(u);
    if (u < S(1)) { bubble(CXc, 560, 0.9, u, { light: Math.PI / 2 }); bigNum('HADAL ZONE', CXc, 200, 90, N.rd, pop(u, 0.5)); chip('NAMED AFTER HADES · THE UNDERWORLD', CXc, 860, 32, pop(u, 2.4), N.rd); }
    else if (u < S(3)) { const p = prog(u, S(1), 8); const dx = p * 60; nPoly([[100 + dx, 400], [820 + dx, 400], [980 + dx * 0.5, 760], [920 + dx * 0.5, 800], [770 + dx, 470], [100 + dx, 470]], N.cy, 4); nPoly([[900, 400], [1600, 400], [1600, 470], [960, 470]], N.am, 4); arrow(1300, 330, 950, 330, prog(u, S(1) + 0.5, 1), N.am, 8); nTxt('PLATE', 450, 435, 30, N.cy); nTxt('PLATE', 1300, 435, 30, N.am);
      chip('ONE PLATE SLIDES UNDER ANOTHER', CXc, 200, 32, pop(u, S(1) + 0.4), N.wh); if (u > S(2)) { chip('2,500+ km LONG', CXc, 880, 40, pop(u, S(2) + 0.4), N.rd); } }
    else if (u < S(6)) { const T = trenchSection(u, { y: 140, h: 760 }); const drop = ease(prog(u, S(4), 2)); const base = T.d2y(10935), hh = T.d2y(10935) - T.d2y(10935 - 8849);
      everest(T.tx - 15, lerp(T.sy - 50, base, drop), hh, fade(u, S(4)), N.wh); if (u > S(5)) { const pk = T.d2y(10935 - 8849); nLine(T.tx - 15, T.sy, T.tx - 15, pk, N.cy, 4); chip('PEAK STILL ~2 km UNDER WATER', T.tx + 280, (T.sy + pk) / 2, 30, pop(u, S(5) + 0.3), N.cy); }
      chip('MOUNT EVEREST · 8,849 m', 420, 300, 32, pop(u, S(4) + 0.6), N.wh); }
    else { bubble(CXc, 520, 0.9, u, { light: Math.PI / 2 }); ping(CXc, 520, u, N.rd, 1.6); bigNum(u < S(7) ? '7,000 m' : '8,000 m', CXc, 200, 110, N.rd, pop(u, u < S(7) ? S(6) : S(7)));
      const n = u < S(9) ? 5 : u < S(10) ? 3 : 1; for (let i = 0; i < n; i++) fish(400 + i * 220, 820, 0.8, N.mg, 1, u + i, fade(u, S(9) - 0.5)); chip('FISH: FEWER AND FEWER', 1350, 700, 30, pop(u, S(9)), N.mg); }
    hud(d);
  },
  fish(u, S, D) {
    const d = depthOf('fish', u, S, D); water(d, u); wipe(u);
    if (u < S(5)) { const z = 1 + 0.12 * ease(prog(u, S(3), 6)); save(); cam(z, 0, 0, CXc, 520); snailfish(lerp(1500, CXc, ease(prog(u, 0.5, 6))), 520, 1.7, u, fade(u, 0.5, 1)); restore(); bubble(300, 300, 0.45, u, { wow: pop(u, S(1)) });
      bigNum('8,336 m', CXc, 180, 100, '#ffd9f0', pop(u, 0.8)); chip('A SNAILFISH', 1350, 820, 34, pop(u, S(1) + 0.3), '#ffd9f0'); chip('2022 · TRENCH NEAR JAPAN', 520, 820, 30, pop(u, S(2) + 0.6), N.cy); chip('DEEPEST FISH EVER FILMED', CXc, 900, 36, pop(u, S(3)), N.lm); chip('800+ atm', 1350, 300, 34, pop(u, S(4) + 3.5), N.mg); }
    else { const yL = 560; snailfish(500, yL - 160, 0.8, u, 1); nLine(80, yL, 1600, yL, N.rd, 4); for (let x = 80; x < 1600; x += 40) ln(x, yL + 10, x + 20, yL + 10, 'rgba(255,90,90,0.5)', 3);
      chip('8,400 m', 1450, yL - 40, 30, pop(u, S(5)), N.rd); chip('NO FISH CONFIRMED BELOW', CXc, yL + 90, 36, pop(u, S(5) + 0.5), N.rd); bigNum('WHY?', CXc, 800, 130, N.mg, pop(u, S(7)));
      if (u > S(9)) { chip('IDEA 1', 600, 200, 34, pop(u, S(9) + 0.3), N.cy); chip('IDEA 2', 1100, 200, 34, pop(u, S(9) + 0.7), N.am); } }
    hud(d);
  },
  versions(u, S, D) {
    const d = depthOf('versions', u, S, D); water(d, u); wipe(u); const v2 = u >= S(5);
    if (!v2) { chip('VERSION 1 · CHEMISTRY', CXc, 170, 40, pop(u, 0.2), N.cy);
      if (u < S(3)) { // TMAO molecule
        const x = 520, y = 560, k = pop(u, S(1) + 1); if (k > 0) { save(); ctx.translate(x, y); ctx.scale(k, k); nCirc(0, 0, 50, N.cy, 4); nTxt('N', 0, 0, 50, N.cy); [[-130, -60], [130, -60], [0, 140]].forEach(([a, b]) => { nLine(0, 0, a * 0.62, b * 0.62, N.cy, 4); nCirc(a, b, 40, N.lm, 3); nTxt('CH₃', a, b, 28, N.lm); }); nLine(0, -50, 0, -110, N.cy, 6); nCirc(0, -150, 40, N.rd, 3); nTxt('O', 0, -150, 40, N.rd); restore(); }
        nTxt('TMAO', 1200, 420, 110, N.cy, { a: fade(u, S(1) + 1.5) }); chip('KEEPS PROTEINS WORKING', 1200, 560, 32, pop(u, S(1) + 3), N.lm); chip('DEEPER → NEEDS MORE', 1200, 700, 32, pop(u, S(2)), N.am); }
      else { const gx = 220, gy = 880, gw = 1100, gh = 600; nLine(gx, gy, gx + gw, gy, N.wh, 3); nLine(gx, gy, gx, gy - gh, N.wh, 3); nTxt('DEPTH →', gx + gw - 60, gy + 40, 26, N.wh); nTxt('TMAO', gx - 10, gy - gh - 30, 26, N.wh);
        const p = prog(u, S(3) + 0.5, 3); neonPath(() => { ctx.beginPath(); for (let i = 0; i <= 50 * p; i++) { const x = gx + i / 50 * gw * 0.85, y = gy - Math.pow(i / 50, 1.4) * gh * 0.9; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } }, N.cy, 5, 1, false);
        const wx = gx + gw * 0.78; nLine(wx, gy, wx, gy - gh, N.rd, 5, fade(u, S(3) + 3.5)); chip('WALL ≈ 8,200 m', wx, gy - gh - 10, 30, pop(u, S(3) + 4), N.rd); chip('YANCEY ET AL. · PNAS 2014', 560, 330, 28, pop(u, S(3) + 1), N.cy);
        if (u > S(4)) { const c = 1 + 0.15 * prog(u, S(4) + 1, 3); nCirc(1500, 560, 90 * c, N.lm, 4); for (let j = 0; j < 6; j++) { const g = j * TAU / 6; arrow(1500 + Math.cos(g) * 240, 560 + Math.sin(g) * 240, 1500 + Math.cos(g) * 120 * c, 560 + Math.sin(g) * 120 * c, prog(u, S(4) + 1.5, 0.6), N.bl, 5); } chip('WATER RUSHES IN', 1500, 780, 28, pop(u, S(4) + 2.5), N.bl); } }
    } else { chip('VERSION 2 · TEMPERATURE', CXc, 170, 40, pop(u, S(5)), N.am);
      thermo(420, 520, 'COLD', 0.15, N.bl, fade(u, S(6))); thermo(1200, 520, 'A BIT WARMER', 0.35, N.am, fade(u, S(6) + 1)); snailfish(520, 820, 0.5, u, fade(u, S(6))); snailfish(1300, 860, 0.5, u + 2, fade(u, S(6) + 1)); chip('DEEPER FISH HERE?', 1300, 730, 28, pop(u, S(6) + 4), N.am);
      if (u > S(7) && u < S(9)) { const wy = 360 + Math.sin((u - S(7)) * 1.6) * 60; nLine(80, wy, 1600, wy, N.rd, 5, fade(u, S(7))); chip('THE WALL MAY MOVE', CXc, wy - 50, 32, pop(u, S(8)), N.rd); }
      if (u > S(9)) { save(); ctx.fillStyle = `rgba(0,0,0,${0.85 * fade(u, S(9))})`; ctx.fillRect(0, 0, 1680, H); restore(); bigNum('NOBODY KNOWS FOR SURE', CXc, 460, 76, N.wh, pop(u, S(9))); chip('EVERY DIVE = A NEW CLUE', CXc, 620, 36, pop(u, S(10)), N.cy); } }
    hud(d);
  },
  bottom(u, S, D) {
    const d = depthOf('bottom', u, S, D); water(d, u); wipe(u);
    if (u < S(5)) { const land = ease(prog(u, S(2), 2)); mud(800, u); bubble(CXc, lerp(300, 690, land), 0.9, u, { light: Math.PI / 2 }); if (u > S(2) + 2) for (let i = 0; i < 14; i++) { const k = prog(u, S(2) + 2, 1.5); circ(CXc + Math.cos(i) * 260 * k, 790 - Math.abs(Math.sin(i * 1.7)) * 90 * k, 14 * (1 - k), '#8f86c9'); }
      bigNum(fmt(d) + ' m', CXc, 180, 110, N.rd, pop(u, 0.3)); chip('CHALLENGER DEEP', CXc, 320, 44, pop(u, S(4)), N.rd); }
    else if (u < S(8)) { bigNum('1,000+ atm', CXc, 190, 100, N.mg, pop(u, S(5))); if (u > S(6)) { car(CXc, 430, 1.4, fade(u, S(6))); for (let j = 0; j < 3; j++) arrow(CXc - 60 + j * 60, 480, CXc - 60 + j * 60, 600, prog(u, S(6) + 0.8, 0.5), N.rd, 6); nRect(CXc - 50, 620, 100, 100, 8, N.wh, 3, fade(u, S(6) + 1)); chip('1 cm²', CXc, 770, 34, pop(u, S(6) + 1.3), N.wh); }
      thermo(1350, 560, '~2 °C', 0.1, N.bl, fade(u, S(7))); }
    else if (u < S(10)) { mud(800, u); bubble(CXc, 690, 0.9, u, { light: 0, wow: pop(u, S(8) + 0.3) }); const r = rng(3); for (let i = 0; i < 7; i++) amphipod(300 + r() * 1100 + Math.sin(u + i) * 30, 780 - r() * 40, 0.8, u + i, fade(u, S(8) + 0.8 + i * 0.2)); chip('AMPHIPODS', 1300, 380, 40, pop(u, S(9) + 0.5), '#ffe6c2'); chip('NOT ALONE', 480, 380, 40, pop(u, S(8)), N.cy); }
    else if (u < S(14)) { chip('ONLY A FEW PEOPLE EVER', CXc, 170, 36, pop(u, S(10)), N.wh); [[S(11), 'TRIESTE · 1960', 'WALSH & PICCARD', 380], [S(12), 'DEEPSEA CHALLENGER · 2012', 'JAMES CAMERON', CXc], [S(13), 'LIMITING FACTOR · 2019', 'VICTOR VESCOVO', 1320]].forEach(([t, a, b, x]) => { sub(x, 520, 0.8, fade(u, t), N.am); chip(a, x, 680, 26, pop(u, t + 0.3), N.am); nTxt(b, x, 760, 30, N.wh, { a: fade(u, t + 0.6) }); }); }
    else { const z = 1 + 0.2 * ease(prog(u, S(14), 4)); save(); cam(z, 0, 0, CXc + 100, 620); mud(780, u); lamp(400, 300, 0.6, 1300, 0.35, 1); bag(CXc + 100, 700, 1.0, u, fade(u, S(14) + 0.3)); restore(); bubble(400, 300, 0.5, u, { wow: pop(u, S(14) + 1) });
      chip('10,898 m · FILMED 1998', CXc + 100, 200, 36, pop(u, S(14) + 1.5), N.wh); chip('CHIBA ET AL. 2018', CXc + 100, 300, 28, pop(u, S(14) + 2.5), N.cy); chip('WE GOT HERE FIRST', CXc + 100, 920, 36, pop(u, S(15)), N.rd); }
    hud(d);
  },
  end(u, S, D) {
    const d = 10935; water(d, u); wipe(u);
    if (u >= S(4) - 0.2 && u < S(5)) bigNum('YOUR TURN', CXc, 480, 120, N.cy, pop(u, S(4)));
    if (u < S(4)) { [['SUNLIGHT DIES AT 1,000 m', S(1), N.am], ['PRESSURE: A CAR ON EVERY cm²', S(2), N.rd], ['FISH STOP AT ~8,300 m · WHY? STILL OPEN', S(3), N.mg]].forEach(([s, t, c], i) => { const y = 300 + i * 200, k = pop(u, t); if (k <= 0) return; nRect(200, y - 70, 1300, 140, 30, c, 4, clamp(k * 2)); check(290, y, 34, k); nTxt(s, 900, y, 40, c, { a: clamp(k * 2) }); }); }
    else if (u < S(7)) { const pa = pop(u, S(5)), pb = pop(u, S(5) + 1.5);
      [[520, 'A', 'WITH THE SNAILFISH', pa, '#ffd9f0', () => snailfish(0, -60, 0.6, u, 1)], [1180, 'B', 'AT THE VERY BOTTOM', pb, '#ffe6c2', () => { amphipod(-60, -40, 0.9, u, 1); amphipod(80, -80, 0.7, u + 2, 1); }]].forEach(([x, L, s, k, c, art]) => { if (k <= 0) return; save(); ctx.translate(x, 520); ctx.scale(k, k); nRect(-270, -300, 540, 600, 36, c, 4); art(); nTxt(L, 0, 120, 120, c); nTxt(s, 0, 230, 34, c); restore(); });
      chip('COMMENT A OR B', CXc, 900, 40, pop(u, S(6)), N.cy); }
    else { const k = pop(u, S(7)); bubble(520, 560, 0.9, u, {}); if (k > 0) { save(); ctx.translate(1200, 520); ctx.scale(k, k); glow(0, 0, 360, 'rgba(255,194,74,0.7)'); circ(0, 0, 190, '#ffb02e'); nCirc(0, 0, 200, N.am, 5); restore(); } chip('NEXT: WE FELL INTO THE SUN', 1200, 860, 36, pop(u, S(7) + 0.8), N.am); }
    hud(d);
  },
};
