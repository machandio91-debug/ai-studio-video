// ---------- Jump SHORT (vertical): POP-ART COMIC look (halftone dots, thick black outlines, starbursts), panel-slide transitions (original art) ----------
const C = { ink: '#111018', yellow: '#ffe14d', mag: '#ff3d8b', cyan: '#22c7f0', orange: '#ff8a1f', purple: '#7b4dff', cream: '#fff6e0', red: '#ff3b30',
  blue: '#2b6cff', green: '#38d97a', grey: '#9aa0b4', sand: '#f4c27a', night: '#191338' };
const CX = W / 2, GY = 1180, V0 = 3.13; // takeoff speed (m/s) of a 0.5 m Earth jump
const OUT = (w = 8) => { ctx.strokeStyle = C.ink; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); };
// ---------- transitions: 'k' = comic panel slides in with a slanted black edge, 'c' = cut ----------
function shots(u, list) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + (list[i][3] ?? 0.008) * l; cam(z); list[i][1](l, u); restore(); };
  const t0 = list[k][0], tr = list[k][2] || 'k', d = 0.6;
  if (k > 0 && tr === 'k' && u - t0 < d) {
    run(k - 1, u - list[k - 1][0]); const e = ease((u - t0) / d), x = lerp(W + 400, -400, e);
    save(); ctx.beginPath(); ctx.moveTo(x + 300, -50); ctx.lineTo(W + 500, -50); ctx.lineTo(W + 500, H + 50); ctx.lineTo(x - 100, H + 50); ctx.closePath(); ctx.clip(); run(k, u - t0); restore();
    ctx.beginPath(); ctx.moveTo(x + 300, -50); ctx.lineTo(x - 100, H + 50); ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 8; ctx.stroke();
  } else run(k, u - t0);
}
// ---------- backgrounds ----------
function dotsBG(c0, c1, dot = 'rgba(17,16,24,0.12)', gap = 34) { ctx.fillStyle = lg(0, 0, W, H, [[0, c0], [1, c1]]); ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let y = -40; y < H + 40; y += gap) for (let x = -40 + ((y / gap) % 2) * gap / 2; x < W + 40; x += gap) circ(x, y, 2 + 6 * (y / H), dot); }
function rays(x, y, c0, c1, n = 18, u = 0) { save(); ctx.translate(x, y); ctx.rotate(u * 0.05); for (let i = 0; i < n; i++) { const a = i / n * TAU; poly([[0, 0], [Math.cos(a) * 3000, Math.sin(a) * 3000], [Math.cos(a + TAU / n / 2) * 3000, Math.sin(a + TAU / n / 2) * 3000]], i % 2 ? c0 : c1); } restore(); }
function spaceBG(u, top = C.night, bot = '#2b1b5e') { ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [1, bot]]); ctx.fillRect(-300, -300, W + 600, H + 600); const r = rng(4); for (let i = 0; i < 100; i++) { const x = r() * W, y = r() * H, s = 1.5 + r() * 3; save(); alpha(0.4 + 0.5 * (0.5 + 0.5 * Math.sin(u + i))); star4(x, y, s * 2, i % 5 ? C.cream : C.yellow); restore(); } }
function star4(x, y, s, col) { poly([[x, y - s * 2], [x + s * 0.5, y - s * 0.5], [x + s * 2, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 2], [x - s * 0.5, y + s * 0.5], [x - s * 2, y], [x - s * 0.5, y - s * 0.5]], col); }
function burst(x, y, r, col, text, size = 60, a = 1, tcol = C.ink) { if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(a); ctx.scale(k, k); ctx.rotate(-0.06);
  ctx.beginPath(); for (let i = 0; i < 28; i++) { const g = i / 28 * TAU, rr_ = i % 2 ? r * 0.72 : r; i ? ctx.lineTo(Math.cos(g) * rr_ * 1.25, Math.sin(g) * rr_ * 0.8) : ctx.moveTo(Math.cos(g) * rr_ * 1.25, 0); } ctx.closePath(); fill(col); OUT(8);
  const lines = String(text).split('\n'); lines.forEach((s, i) => txt(s, 0, (i - (lines.length - 1) / 2) * size * 1.05, size, { w: 900, col: tcol, shadow: false })); restore(); }
function box(x, y, w, h, col, a = 1) { if (a <= 0) return; save(); alpha(a); rr(x + 12, y + 12, w, h, 14, C.ink); rr(x, y, w, h, 14, col); ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); OUT(7); restore(); }
function pill(s, x, y, size, a = 1, bg = C.yellow, col = C.ink) { if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(a); ctx.scale(k, k); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(s).width + size * 1.2;
  rr(-w / 2 + 8, -size * 0.8 + 8, w, size * 1.6, 12, C.ink); rr(-w / 2, -size * 0.8, w, size * 1.6, 12, bg); ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.8, w, size * 1.6, 12); OUT(6); txt(s, 0, 2, size, { w: 900, col, shadow: false }); restore(); }
// ---------- grounds (one per world) ----------
function ground(type, u) {
  const G = { rock: ['#b9b3a8', '#8f897f'], mars: ['#e0683a', '#a8401f'], moon: ['#d7d7e0', '#a8a8b8'], pluto: ['#f2e6d8', '#c9b9a8'], venus: ['#e9a43a', '#b8731e'], ceres: ['#8a8a96', '#5f5f6b'], comet: ['#6a6672', '#45414d'], earth: [C.green, '#1fae5c'] }[type];
  if (type === 'cloud') { for (let i = 0; i < 9; i++) { const x = ((i * 260 + u * 30) % (W + 400)) - 200; circ(x, GY + 120, 140, 'rgba(255,246,224,0.9)'); } rr(CX - 380, GY, 760, 46, 20, C.cyan); ctx.beginPath(); ctx.roundRect(CX - 380, GY, 760, 46, 20); OUT(7); for (const k of [-300, 300]) ln(CX + k, GY + 46, CX + k * 0.8, GY + 200, C.ink, 7); return; }
  ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, GY + Math.sin(x * 0.004 + 1) * 14 + Math.sin(x * 0.013) * 6); ctx.lineTo(W + 300, H + 300); ctx.closePath(); fill(G[0]); OUT(8);
  const r = rng(type.length * 7); for (let i = 0; i < 9; i++) { const x = r() * W, y = GY + 50 + r() * 140, s = 20 + r() * 50; ell(x, y, s * 1.6, s * 0.45, G[1]); }
}
// ---------- the jumper ("you": original character, yellow hoodie) ----------
function you(x, gy, h, u, o = {}) { // h = height of feet above ground in px
  const crouch = o.crouch || 0, y = gy - h; save(); ctx.translate(x, y); const s = o.s || 1; ctx.scale(s, s);
  const legL = 70 - 30 * crouch; if (h > 2) { ell(0, gy - y + 6, 50 / s, 12 / s, 'rgba(17,16,24,0.25)'); }
  ctx.lineCap = 'round'; ln(-16, -legL - 4, -22 - 10 * crouch, -6, C.ink, 18); ln(16, -legL - 4, 22 + 10 * crouch, -6, C.ink, 18); ln(-16, -legL - 4, -22 - 10 * crouch, -6, C.blue, 10); ln(16, -legL - 4, 22 + 10 * crouch, -6, C.blue, 10);
  ell(-26 - 10 * crouch, -2, 22, 10, C.red); ell(26 + 10 * crouch, -2, 22, 10, C.red);
  const by = -legL - 4; rr(-44, by - 110, 88, 120, 34, C.yellow); ctx.beginPath(); ctx.roundRect(-44, by - 110, 88, 120, 34); OUT(7);
  const arm = (h > 2 || o.fly) ? 2.6 : 0.25 + crouch * 0.4; for (const sd of [-1, 1]) { save(); ctx.translate(sd * 40, by - 90); ctx.rotate(-sd * arm); ln(0, 0, 0, 80, C.ink, 20); ln(0, 0, 0, 80, C.yellow, 12); circ(0, 86, 13, '#f2b48a'); restore(); }
  circ(0, by - 160, 52, '#f2b48a'); ctx.beginPath(); ctx.arc(0, by - 160, 52, 0, TAU); OUT(7); ctx.beginPath(); ctx.arc(0, by - 172, 54, Math.PI * 1.05, Math.PI * 1.95); fill(C.ink);
  circ(-18, by - 160, 7, C.ink); circ(18, by - 160, 7, C.ink); if (o.fly || h > 2) for (let k = -1; k <= 1; k++) ln(k * 30, 20, k * 40, 90, 'rgba(255,246,224,0.7)', 6);
  if (o.mood === 'wow') ell(0, by - 132, 10, 13, C.ink); else { ctx.beginPath(); ctx.arc(0, by - 142, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); }
  restore();
}
// physics hop: returns {h (m), crouch, air}
function hop(l, g, rest = 0.8) { const T = 2 * V0 / g, c = T + rest, ph = l % c; if (ph < rest) return { h: 0, crouch: Math.sin(ph / rest * Math.PI) * 0.9, air: 0 }; const t = ph - rest; return { h: Math.max(0, V0 * t - g * t * t / 2), crouch: 0, air: t, T }; }
function jumpScene(l, g, ppm, type, o = {}) { const j = hop(l, g, o.rest); ground(type, l); ruler(o.rx || 300, ppm, o.max || 3, 1); you(CX, type === 'cloud' ? GY : GY + 4, j.h * ppm, l, { crouch: j.crouch, mood: j.air ? 'wow' : 'happy', s: o.s || 1 }); if (o.watch !== false) stopwatch(o.sx || 820, o.sy || 560, j.air ? j.air : 0, 2 * V0 / g); return j; }
function ruler(x, ppm, maxM, a = 1) { if (a <= 0) return; save(); alpha(a); rr(x - 18, GY - maxM * ppm - 30, 36, maxM * ppm + 30, 10, C.cream); ctx.beginPath(); ctx.roundRect(x - 18, GY - maxM * ppm - 30, 36, maxM * ppm + 30, 10); OUT(5);
  const step = maxM > 12 ? 5 : maxM > 4 ? 1 : 0.5; for (let m = 0; m <= maxM + 1e-6; m += step) { const y = GY - m * ppm; ln(x - 18, y, x + 30, y, C.ink, 5); txt((m % 1 ? m.toFixed(1) : m) + ' m', x - 40, y, 26, { w: 900, col: C.ink, align: 'right', shadow: false }); } restore(); }
function stopwatch(x, y, t, T) { circ(x + 8, y + 8, 120, C.ink); circ(x, y, 120, C.cream); ctx.beginPath(); ctx.arc(x, y, 120, 0, TAU); OUT(8); rr(x - 22, y - 160, 44, 36, 8, C.red);
  ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 100, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(t / Math.max(T, 1)) ); ctx.closePath(); fill('rgba(255,61,139,0.35)');
  txt(t.toFixed(1) + ' s', x, y + 6, 52, { w: 900, col: C.ink, shadow: false }); txt('IN THE AIR', x, y + 60, 20, { w: 900, col: C.ink, shadow: false }); }
// ---------- worlds ----------
function planet(kind, x, y, r, u) {
  const P2 = { jupiter: [C.sand, [C.orange, C.cream, '#c9733c', C.cream, C.sand]], neptune: [C.blue, ['#4f86ff', C.blue, '#1b47c4']], saturn: [C.yellow, [C.sand, C.yellow, '#e8b84a']], uranus: [C.cyan, ['#7fe3f5', C.cyan]],
    venus: ['#f2c55b', ['#f7d77c', '#e9a43a']], mercury: [C.grey, [C.grey]], mars: ['#e0683a', ['#e0683a', '#c4502a']], moon: ['#d7d7e0', ['#d7d7e0']], pluto: ['#f2e6d8', ['#e6d2bd', '#f2e6d8']], ceres: ['#8a8a96', ['#8a8a96']], earth: [C.blue, [C.blue]] }[kind];
  if (kind === 'saturn' || kind === 'uranus') { save(); ctx.translate(x, y); ctx.rotate(kind === 'uranus' ? 1.5 : -0.25); ctx.beginPath(); ctx.ellipse(0, 0, r * 2, r * 0.5, 0, Math.PI, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.28; ctx.stroke(); ctx.strokeStyle = kind === 'uranus' ? '#bff3fb' : C.sand; ctx.lineWidth = r * 0.16; ctx.stroke(); restore(); }
  circ(x + r * 0.08, y + r * 0.08, r, C.ink); circ(x, y, r, P2[0]); save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); const b = P2[1]; for (let i = 0; i < 7; i++) { ctx.fillStyle = b[i % b.length]; ctx.fillRect(x - r, y - r + i * 2 * r / 7 + Math.sin(u + i) * 3, 2 * r, 2 * r / 7 + 1); }
  if (['mercury', 'moon', 'ceres'].includes(kind)) { const R_ = rng(kind.length); for (let i = 0; i < 8; i++) circ(x + (R_() - 0.5) * r * 1.5, y + (R_() - 0.5) * r * 1.5, r * (0.08 + R_() * 0.12), 'rgba(17,16,24,0.18)'); }
  if (kind === 'pluto') { ctx.beginPath(); const hx = x + r * 0.15, hy = y + r * 0.1, s = r * 0.45; ctx.moveTo(hx, hy + s * 0.8); ctx.bezierCurveTo(hx - s * 1.3, hy - s * 0.2, hx - s * 0.6, hy - s * 1.1, hx, hy - s * 0.4); ctx.bezierCurveTo(hx + s * 0.6, hy - s * 1.1, hx + s * 1.3, hy - s * 0.2, hx, hy + s * 0.8); fill('#fffaf3'); }
  if (kind === 'jupiter') ell(x + r * 0.3, y + r * 0.35, r * 0.2, r * 0.1, C.red);
  for (let yy = y - r; yy < y + r; yy += 14) for (let xx = x; xx < x + r; xx += 14) if ((xx - x) ** 2 + (yy - y) ** 2 < r * r && xx - x > r * 0.25) circ(xx, yy, 3 * (xx - x) / r, 'rgba(17,16,24,0.25)');
  restore(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); OUT(Math.max(6, r * 0.04));
}
function comet67(x, y, s, u) { save(); ctx.translate(x, y); ctx.rotate(Math.sin(u * 0.3) * 0.1); ctx.scale(s, s); circ(10, 10, 1, C.ink);
  ell(-90, 30, 150, 110, C.ink); ell(110, -40, 105, 85, C.ink); ell(-100, 20, 150, 110, '#6a6672'); ell(100, -50, 105, 85, '#7a7682'); ell(10, -5, 60, 50, '#6a6672');
  ctx.beginPath(); ctx.ellipse(-100, 20, 150, 110, 0, 0, TAU); OUT(8); ctx.beginPath(); ctx.ellipse(100, -50, 105, 85, 0, 0, TAU); OUT(8); for (let i = 0; i < 5; i++) { save(); alpha(0.25); circ(-160 + i * 70, 40 + (i % 2) * 30, 16, C.ink); restore(); }
  for (let i = 0; i < 6; i++) { const k = (u * 0.3 + i / 6) % 1; save(); alpha(0.5 * (1 - k)); circ(120 + k * 300, -120 - k * 260 + i * 10, 20 + k * 40, '#dfe8ff'); restore(); } restore(); }
function lander(x, y, s, rot) { save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-60, -40, 120, 80, 10, '#d9dde8'); ctx.beginPath(); ctx.roundRect(-60, -40, 120, 80, 10); OUT(6); rr(-50, -30, 100, 30, 4, C.blue); for (const k of [-1, 0, 1]) ln(k * 40, 40, k * 75, 95, C.ink, 7); restore(); }
function diver(x, y, s, u, o = {}) { save(); ctx.translate(x, y + Math.sin(u * 2.4) * 5); ctx.rotate(Math.sin(u * 1.3) * 0.08 + (o.tilt || 0)); ctx.scale(s, s);
  circ(0, 0, 100, 'rgba(255,255,255,0.3)'); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); OUT(7); rr(-30, -10, 60, 75, 26, '#fff'); rr(-30, 20, 60, 12, 6, C.mag); circ(0, -30, 30, '#fff'); rr(-20, -42, 40, 22, 11, C.ink); rr(-24, 60, 18, 26, 8, C.purple); rr(6, 60, 18, 26, 8, C.purple); circ(0, -116, 9, C.yellow); restore(); }
function bones(x, y, s, frac, a = 1) { if (a <= 0) return; save(); alpha(a); ctx.translate(x, y); ctx.scale(s, s); const col = frac > 0.95 ? C.cream : `rgba(255,246,224,${0.4 + 0.6 * frac})`;
  for (const sy of [-1, 1]) { circ(-120, sy * 18, 34, col); circ(120, sy * 18, 34, col); } rr(-120, -26, 240, 52, 20, col); ctx.beginPath(); ctx.roundRect(-120, -26, 240, 52, 20); OUT(6);
  const r = rng(3); for (let i = 0; i < 30 * (1 - frac); i++) circ(-100 + r() * 200, -16 + r() * 32, 3 + r() * 5, 'rgba(17,16,24,0.5)'); restore(); }
function mouse(x, y, s, u) { save(); ctx.translate(x, y); ctx.scale(s, s); ell(0, 0, 60, 36, '#f4f4f8'); ctx.beginPath(); ctx.ellipse(0, 0, 60, 36, 0, 0, TAU); OUT(5); circ(-50, -24, 16, '#f4f4f8'); circ(-50, -24, 8, C.mag); circ(-64, -6, 5, C.ink); ctx.beginPath(); ctx.moveTo(58, 4); ctx.quadraticCurveTo(110, 20 + Math.sin(u * 4) * 10, 130, -10); ctx.strokeStyle = C.mag; ctx.lineWidth = 5; ctx.stroke(); restore(); }
function flash(l, at, d = 0.5, c = '#fff') { const a = clamp(1 - (l - at) / d); if (l >= at && a > 0) { save(); alpha(a); ctx.fillStyle = c; ctx.fillRect(-300, -300, W + 600, H + 600); restore(); } }
function vs(x, y, w, h, t, col) { box(x, y, w, h, C.cream); rr(x + w / 2 - 120, y - 30, 240, 60, 12, col); ctx.beginPath(); ctx.roundRect(x + w / 2 - 120, y - 30, 240, 60, 12); OUT(6); txt(t, x + w / 2, y, 34, { w: 900, col: C.ink, shadow: false }); }
// ---------- short scenes (1080x1920; title label y=250, captions y=1420) ----------
function worldHop(l, g, ppm, type, maxM, name, info, bg) { bg(); const j = jumpScene(l, g, ppm, type, { max: maxM, rx: 150, sx: 820, sy: 560, rest: 0.5 }); pill(info, CX, 1290, 52, prog(l, 0.3, 0.4)); return j; }
const SC = {
  hook(u, S, D) { shots(u, [
    [0, l => { dotsBG(C.cyan, '#7fe3f5'); worldHop(l, 9.81, 400, 'earth', 1, 'EARTH', 'EARTH · 0.6 s', () => {}); }, 'c', 0.01],
    [S(1), l => { spaceBG(l); const ks = ['mars', 'moon', 'pluto', 'ceres']; ks.forEach((k, i) => { const a = prog(l, 0.15 + i * 0.25, 0.35); if (a > 0) { save(); alpha(a); planet(k, 270 + (i % 2) * 540, 620 + Math.floor(i / 2) * 420, 150, l); restore(); } }); txt('?', CX, 830, 160, { w: 900, col: C.yellow, a: prog(l, 1.2, 0.3) }); }, 'k', 0.01]]); },
  mars(u, S, D) { shots(u, [[0, l => { worldHop(l, 3.71, 260, 'mars', 2, 'MARS', 'MARS · 1.3 m', () => dotsBG('#ffb08a', '#e0683a')); planet('mars', 860, 860, 90, l); }, 'c', 0.006]]); },
  moon(u, S, D) { shots(u, [[0, l => { worldHop(l, 1.62, 175, 'moon', 4, 'MOON', 'MOON · 3 m', () => spaceBG(l)); planet('earth', 880, 860, 70, l); }, 'c', 0.006]]); },
  pluto(u, S, D) { shots(u, [[0, l => { spaceBG(l, '#1b1540', '#3b2f6e'); ground('pluto', l); ruler(150, 85, 9, 1);
      for (let k = 0; k < 3; k++) { rr(680, GY - 227 * (k + 1), 260, 227, 6, k % 2 ? '#d0c4f0' : '#e6dcff'); for (let w = 0; w < 2; w++) rr(710 + w * 120, GY - 227 * (k + 1) + 60, 80, 90, 6, C.cyan); }
      ctx.beginPath(); ctx.rect(680, GY - 681, 260, 681); OUT(6); poly([[650, GY - 681], [810, GY - 760], [970, GY - 681]], C.red);
      const j = hop(l, 0.62, 0.5); you(400, GY + 4, j.h * 85, l, { crouch: j.crouch, mood: j.air ? 'wow' : 'happy', s: 0.75 }); stopwatch(850, 290, j.air, 10.1); pill('PLUTO · 8 m · 10 s', CX, 1290, 52, prog(l, 0.3, 0.4)); }, 'c', 0.004]]); },
  comet(u, S, D) { shots(u, [
    [0, l => { spaceBG(l); comet67(CX, 1250, 1.6, l); const up = Math.max(0, l - 0.6); you(CX - 60, Math.max(720, 1000 - up * 140), 0, l, { crouch: l < 0.6 ? 0.9 : 0, mood: 'wow', s: 0.9, fly: l >= 0.6 }); burst(820, 600, 150, C.yellow, 'NEVER\nCOMES DOWN', 36, prog(l, 1.2, 0.4)); }, 'c', 0.008],
    [S(1), l => { spaceBG(l); comet67(CX, 1250 + l * 60, 1.6 - l * 0.08, l); you(CX - 60, Math.max(420, 560 - l * 40), 0, l, { mood: 'wow', s: Math.max(0.35, 0.6 - l * 0.04), fly: true }); pill('BYE!', CX, 760, 60, prog(l, 0.6, 0.4), C.mag, C.cream); }, 'k', 0.004]]); },
  end(u, S, D) { shots(u, [
    [0, l => { dotsBG(C.cream, '#ffe9b8'); vs(70, 420, 440, 560, 'A', C.cyan); vs(570, 420, 440, 560, 'B', C.mag); planet('moon', 290, 650, 130, l); planet('pluto', 790, 650, 130, l); pill('THE MOON', 290, 880, 40, prog(l, 0.3, 0.4)); pill('PLUTO', 790, 880, 40, prog(l, 0.9, 0.4)); pill('COMMENT A OR B', CX, 1130, 48, prog(l, S(1), 0.4), C.ink, C.yellow); }, 'c', 0.004],
    [S(2), l => { dotsBG(C.cyan, '#7fe3f5'); worldHop(l + 0.3, 9.81, 400, 'earth', 1, 'EARTH', 'EARTH · 0.6 s', () => {}); }, 'k', 0.01]]); },
};
