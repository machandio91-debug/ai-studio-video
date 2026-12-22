// ---------- Jupiter long: art-deco poster + linocut hatching (original art) ----------
const J = { cream: '#f3e6cc', sand: '#e2c39a', tan: '#c99a6b', rust: '#c8643b', brick: '#8e3b2a', mauve: '#7d5a78', plum: '#4a3150',
  slate: '#2c3a57', navy: '#141b2e', ink: '#1a1622', teal: '#3e8e8a', gold: '#e9b949', ice: '#dfeef0', blue: '#4f86c6', green: '#6fae6a' };
const CX = W / 2, CY = 470;
// ---------- transitions: 'b' = venetian blinds, 'c' = cut ----------
function shots(u, list) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + (list[i][3] ?? 0.008) * l; cam(z); list[i][1](l, u); restore(); };
  const t0 = list[k][0], tr = list[k][2] || 'b', d = 0.7;
  if (k > 0 && tr === 'b' && u - t0 < d) {
    run(k - 1, u - list[k - 1][0]); const e = (u - t0) / d, N = 9, sh = H / N;
    save(); ctx.beginPath(); for (let i = 0; i < N; i++) { const p = ease(clamp(e * 1.6 - i * 0.07)); ctx.rect(-50, i * sh, W + 100, sh * p + 1); } ctx.clip(); run(k, u - t0); restore();
    for (let i = 0; i < N; i++) { const p = ease(clamp(e * 1.6 - i * 0.07)); if (p > 0 && p < 1) { ctx.fillStyle = J.gold; ctx.fillRect(0, i * sh + sh * p - 3, W, 6); } }
  } else run(k, u - t0);
}
// ---------- backgrounds ----------
function decoBG(u, top = J.navy, bot = J.slate, ox = CX, oy = 1200, rays = true) {
  ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [1, bot]]); ctx.fillRect(-300, -300, W + 600, H + 600);
  if (rays) { save(); ctx.translate(ox, oy); ctx.rotate(u * 0.01); for (let i = 0; i < 36; i++) { if (i % 2) continue; const a = i / 36 * TAU, b = (i + 1) / 36 * TAU; poly([[0, 0], [Math.cos(a) * 3000, Math.sin(a) * 3000], [Math.cos(b) * 3000, Math.sin(b) * 3000]], 'rgba(255,240,210,0.035)'); } restore(); }
  const r = rng(3); for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H * 0.85, s = 1 + r() * 2; save(); alpha(0.3 + 0.5 * (0.5 + 0.5 * Math.sin(u * (0.8 + r()) + i))); circ(x, y, s, J.cream); restore(); }
  hatch(0, 0, W, H, 'rgba(0,0,0,0.06)', 22);
}
function hatch(x, y, w, h, col, gap = 16, ang = 1) { save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.strokeStyle = col; ctx.lineWidth = 2;
  for (let i = -h; i < w + h; i += gap) { ctx.beginPath(); ctx.moveTo(x + i, y); ctx.lineTo(x + i - h * ang, y + h); ctx.stroke(); } restore(); }
function bandBG(u, cols, off = 0) { // filling the whole screen with Jupiter cloud bands (inside the planet)
  const n = cols.length, bh = H / (n - 1);
  for (let i = -1; i < n + 1; i++) { const c = cols[((i % n) + n) % n]; ctx.beginPath(); const y0 = i * bh + (off % bh);
    ctx.moveTo(-100, y0); for (let x = -100; x <= W + 100; x += 40) ctx.lineTo(x, y0 + Math.sin(x * 0.006 + i * 1.7 + u * (i % 2 ? 0.5 : -0.5)) * 26);
    ctx.lineTo(W + 100, y0 + bh + 40); ctx.lineTo(-100, y0 + bh + 40); ctx.closePath(); fill(c); }
  hatch(0, 0, W, H, 'rgba(26,22,34,0.07)', 18);
}
// ---------- hero objects ----------
const BANDS = [J.cream, J.sand, J.rust, J.cream, J.tan, J.brick, J.sand, J.cream, J.mauve, J.sand, J.cream];
function jupiter(x, y, r, u, o = {}) {
  glow(x, y, r * 1.35, 'rgba(240,200,140,0.25)');
  save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  const n = BANDS.length; for (let i = 0; i < n; i++) { const y0 = y - r + i * 2 * r / n; ctx.beginPath(); ctx.moveTo(x - r, y0);
    for (let xx = -r; xx <= r; xx += 12) ctx.lineTo(x + xx, y0 + Math.sin(xx * 0.03 + i * 2 + u * (i % 2 ? 0.8 : -0.8)) * r * 0.012);
    ctx.lineTo(x + r, y0 + 2 * r / n + 8); ctx.lineTo(x - r, y0 + 2 * r / n + 8); ctx.closePath(); fill(BANDS[i]); }
  if (o.spot !== false) { const sx = x + ((u * 0.06 + 0.15) % 1.6 - 0.8) * r * 0.9, sy = y + r * 0.28; ell(sx, sy, r * 0.17, r * 0.09, J.brick); ell(sx, sy, r * 0.11, r * 0.055, J.rust); ell(sx - r * 0.03, sy - r * 0.01, r * 0.05, r * 0.025, J.sand); }
  ctx.fillStyle = 'rgba(20,14,30,0.5)'; ctx.beginPath(); ctx.arc(x + r * 0.5, y + r * 0.08, r * 1.05, 0, TAU); ctx.fill();
  save(); ctx.beginPath(); ctx.arc(x + r * 0.55, y, r * 1.0, 0, TAU); ctx.clip(); hatch(x - r, y - r, 2 * r, 2 * r, 'rgba(20,14,30,0.35)', 14); restore();
  restore(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = J.ink; ctx.lineWidth = Math.max(4, r * 0.02); ctx.stroke();
}
function earthBall(x, y, r) { circ(x, y, r, J.blue); ell(x - r * 0.25, y - r * 0.2, r * 0.4, r * 0.28, J.green, 0.4); ell(x + r * 0.3, y + r * 0.3, r * 0.3, r * 0.2, J.green, -0.3);
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = J.ink; ctx.lineWidth = 4; ctx.stroke(); }
function decoCloud(x, y, w, col, u, outline = J.ink) { const n = Math.max(3, Math.round(w / 90)), rr_ = w / n / 2; ctx.beginPath(); ctx.moveTo(x - w / 2, y);
  for (let i = 0; i < n; i++) { const cx = x - w / 2 + rr_ * (2 * i + 1), r = rr_ * (1 + 0.25 * Math.sin(i * 1.9 + u)); ctx.arc(cx, y, r, Math.PI, 0); }
  ctx.lineTo(x + w / 2, y + 30); ctx.lineTo(x - w / 2, y + 30); ctx.closePath(); fill(col); ctx.strokeStyle = outline; ctx.lineWidth = 5; ctx.stroke(); }
function deck(y, col, u, sp = 1, seed = 1) { const R = rng(seed); for (let i = -1; i < 8; i++) { const w = 240 + R() * 200, x = ((i * 300 + u * 40 * sp + R() * 80) % (W + 600)) - 300; decoCloud(x, y + (R() - 0.5) * 40, w, col, u); } }
function bolt(x, y, s, a) { if (a <= 0) return; save(); alpha(a); glow(x, y + 60 * s, 160 * s, 'rgba(255,240,160,0.7)'); poly([[x, y], [x - 30 * s, y + 80 * s], [x - 5 * s, y + 80 * s], [x - 25 * s, y + 160 * s], [x + 35 * s, y + 60 * s], [x + 8 * s, y + 60 * s], [x + 25 * s, y]], J.gold); restore(); }
function probe(x, y, s, u, o = {}) { save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(u * 2) * 0.05);
  if (o.chute) { ctx.strokeStyle = J.ink; ctx.lineWidth = 3; for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(k * 50, -40); ctx.lineTo(k * 110, -230); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, -230, 130, Math.PI, 0); ctx.closePath(); fill(J.rust); ctx.stroke(); for (const k of [-65, 0, 65]) ln(k, -230, k * 0.6, -350, J.ink, 3); }
  if (o.fire) { glow(0, 70, 170, 'rgba(255,140,60,0.9)', o.fire); poly([[-90, 30], [90, 30], [0, 260]], `rgba(255,190,90,${0.7 * o.fire})`); }
  poly([[-90, 20], [90, 20], [55, -40], [-55, -40]], J.cream); ctx.strokeStyle = J.ink; ctx.lineWidth = 5; ctx.stroke(); ell(0, 22, 95, 26, J.brick); ctx.stroke(); rr(-22, -62, 44, 24, 6, J.gold); restore(); }
function diver(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y + Math.sin(u * 2.4) * 5); ctx.rotate(Math.sin(u * 1.3) * 0.08 + (o.tilt || 0)); ctx.scale(s, s);
  circ(0, 0, 100, 'rgba(230,245,255,0.2)'); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.strokeStyle = 'rgba(240,250,255,0.85)'; ctx.lineWidth = 6; ctx.stroke();
  ell(-35, -45, 30, 16, 'rgba(255,255,255,0.4)', -0.6); rr(-30, -10, 60, 75, 26, '#f6f1ff'); rr(-30, 20, 60, 12, 6, J.teal);
  circ(0, -30, 30, '#f6f1ff'); rr(-20, -42, 40, 22, 11, J.slate); ell(-6, -36, 8, 4, 'rgba(255,255,255,0.6)');
  rr(-48, -2, 18, 50, 9, '#e6e1f2'); rr(30, -2, 18, 50, 9, '#e6e1f2'); rr(-24, 60, 18, 26, 8, J.plum); rr(6, 60, 18, 26, 8, J.plum);
  rr(-6, -112, 12, 22, 6, '#c9cde4'); circ(0, -116, 9, Math.sin(u * 5) > 0 ? J.gold : '#7a5a20'); restore();
}
// ---------- data visuals ----------
function decoBox(x, y, w, h, title, val, col, a = 1) { if (a <= 0) return; save(); alpha(a); rr(x, y, w, h, 6, 'rgba(26,22,34,0.82)'); ctx.strokeStyle = J.gold; ctx.lineWidth = 3; ctx.strokeRect(x + 7, y + 7, w - 14, h - 14);
  txt(title, x + w / 2, y + 30, 20, { w: 800, col: J.gold, shadow: false }); txt(val, x + w / 2, y + h - 34, 36, { w: 900, col: col || J.cream, shadow: false }); restore(); }
function depthHUD(depthFrac, dLabel, pLabel, tLabel, a = 1) { // right-side column: cloud tops (0) -> centre (1)
  if (a <= 0) return; save(); alpha(a); const x = 1800, y0 = 150, y1 = 860; rr(x - 10, y0, 20, y1 - y0, 10, 'rgba(243,230,204,0.25)');
  const marks = [[0, 'CLOUDS'], [0.25, 'H₂ FLUID'], [0.55, 'METAL H'], [1, 'CORE?']]; for (const [f, s] of marks) { const yy = lerp(y0, y1, f); ln(x - 22, yy, x + 22, yy, J.gold, 4); txt(s, x - 34, yy, 18, { align: 'right', w: 800, col: J.cream, shadow: false }); }
  const yy = lerp(y0, y1, clamp(depthFrac)); circ(x, yy, 18, J.rust); ctx.strokeStyle = J.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, yy, 18, 0, TAU); ctx.stroke();
  decoBox(1440, 150, 230, 110, 'DEPTH', dLabel, J.cream); decoBox(1440, 280, 230, 110, 'PRESSURE', pLabel, J.gold); decoBox(1440, 410, 230, 110, 'TEMP', tLabel, J.rust); restore(); }
function bigNum(s, x, y, size, a = 1, col = J.gold) { if (a <= 0) return; txt(s, x, y, size * (0.8 + 0.2 * eob(a)), { w: 900, col, a: clamp(a * 2) }); }
function fieldLines(x, y, r, u, a = 1) { save(); alpha(a); ctx.strokeStyle = 'rgba(120,220,210,0.55)'; ctx.lineWidth = 4; for (let k = 1; k <= 5; k++) { const s = r * (1 + k * 0.55);
  for (const d of [-1, 1]) { ctx.beginPath(); for (let t = -1.25; t <= 1.25; t += 0.05) { const px = x + d * s * Math.cos(t) ** 3 * 1.2, py = y - s * Math.sin(t) * Math.cos(t) * 1.4; t === -1.25 ? ctx.moveTo(px, py) : ctx.lineTo(px, py); } ctx.stroke(); } }
  for (let i = 0; i < 8; i++) { const t = (u * 0.3 + i / 8) % 1, ang = t * TAU; circ(x + Math.cos(ang) * r * 2.4, y + Math.sin(ang) * r * 1.1, 6, J.teal); } restore(); }
function sunDeco(x, y, r, u) { glow(x, y, r * 2, 'rgba(255,200,110,0.55)'); save(); ctx.translate(x, y); ctx.rotate(u * 0.05); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; poly([[Math.cos(a - 0.08) * r, Math.sin(a - 0.08) * r], [Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5], [Math.cos(a + 0.08) * r, Math.sin(a + 0.08) * r]], J.gold); } restore(); circ(x, y, r, J.gold); circ(x, y, r * 0.7, '#ffe6a6'); }
function vframe(x, y, w, h, tag, col) { rr(x, y, w, h, 10, 'rgba(26,22,34,0.55)'); ctx.strokeStyle = col; ctx.lineWidth = 6; ctx.strokeRect(x + 10, y + 10, w - 20, h - 20); label(tag, x + w / 2, y + 10, 34, 1, col, J.ink); }
// ---------- scenes ----------
const SC = {
  hook(u, S, D) { shots(u, [
    [0, l => { decoBG(l); jupiter(CX, 1350 - 90 * ease(prog(l, 0, 12)), 900, l); diver(CX + 260, 330 + 40 * Math.sin(l), 0.9, l, { tilt: 0.3 }); }, 'c', 0.01],
    [S(1), l => { bandBG(l, [J.sand, J.cream, J.tan, J.rust, J.cream], l * 60); decoBox(CX - 170, 360, 340, 140, 'SOLID GROUND', 'NONE', J.rust, prog(l, 0.3, 0.4)); xmark(CX + 220, 300, 50, prog(l, 0.8, 0.4)); diver(CX, 720, 0.7, l, { tilt: -0.2 }); }, 'b', 0.012],
    [S(4), l => { decoBG(l, J.navy, J.plum); jupiter(CX + 450, 480, 330, l); probe(CX - 380, 380 + l * 12, 1.1, l, { fire: 0.6 }); label('1 MACHINE · < 1 HOUR', CX - 380, 760, 40, prog(l, 0.6, 0.4), J.gold, J.ink); }, 'b', 0.01],
    [S(7), l => { decoBG(l); jupiter(CX, CY + 40, 360, l); txt('?', CX, CY + 40, 200, { w: 900, col: J.cream }); label('LAYER BY LAYER', CX, 880, 44, prog(l, 0.4, 0.4), J.gold, J.ink); }, 'b', 0.012]]); },
  above(u, S, D) { shots(u, [
    [0, l => { decoBG(l); jupiter(CX - 120, CY + 20, 400, l); const p = prog(l, S(1) - 0.2, 0.6); for (let i = 0; i < 11; i++) if (p * 11 > i) earthBall(CX - 120 - 400 + 36 + i * 72.7, CY + 20, 34);
      label('11 EARTHS ACROSS', CX - 120, 900, 44, prog(l, S(1) + 1.5, 0.4), J.gold, J.ink); bigNum('1,300+', 1560, 380, 110, prog(l, S(1) + 4.0, 0.5)); txt('EARTHS INSIDE', 1560, 470, 30, { w: 800, a: prog(l, S(1) + 4.0, 0.5) }); }, 'c', 0.008],
    [S(2), l => { decoBG(l, J.navy, J.slate); jupiter(CX, CY, 330, l); sunDeco(260, 250, 90, l); label('HYDROGEN + HELIUM', CX, 880, 44, prog(l, 0.4, 0.4), J.cream, J.ink); }, 'b', 0.01],
    [S(3), l => { decoBG(l); jupiter(CX, CY, 360, l * 4); ctx.strokeStyle = J.gold; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(CX, CY, 420, -0.6 + l * 2, 0.6 + l * 2); ctx.stroke();
      bigNum('~10 h', 1560, 360, 110, prog(l, S(4) - S(3), 0.5)); txt('ONE DAY', 1560, 450, 30, { w: 800, a: prog(l, S(4) - S(3), 0.5) });
      if (l > S(5) - S(3)) for (let i = 0; i < 4; i++) arrow(CX - 260 + (i % 2) * 520, CY - 150 + i * 90, CX - 260 + (i % 2) * 520 + (i % 2 ? -1 : 1) * 160, CY - 150 + i * 90, prog(l, S(5) - S(3) + i * 0.2, 0.5), i % 2 ? J.cream : J.ink, 10); }, 'b', 0.006],
    [S(6), l => { decoBG(l, J.slate, J.plum); jupiter(CX, 1300, 850, l); diver(CX, 420 + 80 * ease(prog(l, 0, 4)), 1.1, l); bigNum('2.5×', 1560, 360, 120, prog(l, 0.8, 0.5), J.rust); txt('GRAVITY', 1560, 460, 32, { w: 800, a: prog(l, 0.8, 0.5) }); }, 'b', 0.01]]); },
  clouds(u, S, D) { const dep = lerp(0, 0.06, clamp(u / D));
    shots(u, [
    [0, l => { decoBG(l, '#8fa8c4', '#dfe6ee', CX, 1400); deck(760, J.cream, l, 1, 2); deck(880, '#f7f1e6', l, 1.4, 3); diver(CX - 200, 430, 0.9, l); bigNum('−145 °C', CX + 120, 300, 100, prog(l, S(1) - 0.1, 0.5), J.slate); label('AMMONIA ICE', CX + 120, 410, 40, prog(l, S(2), 0.4), J.ice, J.ink); }, 'c', 0.008],
    [S(3), l => { decoBG(l, J.tan, J.brick, CX, 1400); deck(300, J.sand, l, 0.8, 5); deck(780, J.rust, l, 1.2, 6); diver(CX - 250, 520, 0.8, l); label('AMMONIUM HYDROSULFIDE', CX, 160, 40, prog(l, 0.5, 0.4), J.sand, J.ink); }, 'b', 0.008],
    [S(4), l => { decoBG(l, J.slate, J.navy, CX, 1400); deck(320, '#5b6f8f', l, 0.7, 8); deck(820, '#3f5274', l, 1.1, 9); for (let i = 0; i < 3; i++) bolt(400 + i * 520, 380, 1.3, Math.max(0, Math.sin(l * 3 + i * 2)) * prog(l, 0.6, 0.3)); label('WATER CLOUDS + LIGHTNING', CX, 160, 40, prog(l, 0.4, 0.4), J.ice, J.ink); }, 'b', 0.008],
    [S(5), l => { decoBG(l, J.navy, J.slate); jupiter(CX - 200, 1100, 900, l, { spot: false }); save(); ctx.translate(CX - 120, 430); ctx.rotate(l * 0.4); for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(0, 0, 330 - i * 50, 170 - i * 26, 0, 0, TAU); fill([J.brick, J.rust, '#d8774a', J.rust, J.brick, J.sand][i]); } restore();
      earthBall(1500, 430, 120); label('EARTH', 1500, 600, 34, prog(l, 1.0, 0.4), J.cream, J.ink); label('GREAT RED SPOT', CX - 120, 680, 40, prog(l, 0.5, 0.4), J.rust, J.cream); label('150+ YEARS', CX - 120, 790, 34, prog(l, 3.5, 0.4), J.gold, J.ink); }, 'b', 0.008]]);
    if (u > S(1)) depthHUD(dep, '0 KM', '~1 BAR', '−145 °C', prog(u, S(1), 0.5) * (u < S(5) ? 1 : 0)); },
  probe(u, S, D) { shots(u, [
    [0, l => { decoBG(l); jupiter(CX + 380, 560, 330, l); probe(lerp(200, CX + 120, ease(prog(l, 0, 6))), lerp(150, 380, ease(prog(l, 0, 6))), 0.9, l); label('NASA GALILEO PROBE', CX - 300, 820, 44, prog(l, 0.5, 0.4), J.gold, J.ink); }, 'c', 0.008],
    [S(1), l => { decoBG(l, J.brick, J.rust, CX, 1300); probe(CX, 420, 1.3, l, { fire: 1 }); bigNum('DEC 7, 1995', 420, 260, 64, prog(l, 0.4, 0.5), J.cream); bigNum('170,000 KM/H', 1500, 260, 64, prog(l, 2.0, 0.5), J.gold); }, 'b', 0.01],
    [S(2), l => { decoBG(l, '#e7c79a', J.tan, CX, 1300); deck(820, J.cream, l, 1.5, 12); probe(CX - 200, 420 + 20 * Math.sin(l), 1.0, l, { chute: true });
      const p = prog(l, S(3) - S(2), 6); depthHUD(0.003 + 0.004 * p, Math.round(150 * p) + ' KM', Math.round(1 + 22 * p) + ' BAR', Math.round(-145 + 297 * p) + ' °C', 1);
      bigNum('58 MIN', CX + 260, 640, 80, prog(l, S(3) - S(2), 0.5), J.ink); }, 'b', 0.006],
    [S(6), l => { decoBG(l); const R = 380; circ(CX - 250, CY + 40, R, J.sand); circ(CX - 250, CY + 40, R * 0.75, J.rust); circ(CX - 250, CY + 40, R * 0.45, J.mauve); circ(CX - 250, CY + 40, R * 0.18, J.brick);
      ctx.strokeStyle = J.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(CX - 250, CY + 40, R, 0, TAU); ctx.stroke(); ln(CX - 250, CY + 40 - R, CX - 250, CY + 40 - R + 6, J.gold, 14); arrow(CX + 260, CY - 300, CX - 230, CY + 40 - R - 6, prog(l, 0.3, 0.6), J.gold, 8);
      label('PROBE: 150 KM', CX + 330, CY - 320, 38, prog(l, 0.3, 0.4), J.gold, J.ink); label('JUPITER: ~70,000 KM DEEP', CX + 380, CY + 40, 38, prog(l, 1.5, 0.4), J.cream, J.ink); }, 'b', 0.008]]); },
  deep(u, S, D) { const f = lerp(0.05, 0.55, clamp(u / D));
    shots(u, [
    [0, l => { bandBG(l, [J.rust, J.brick, J.plum, J.brick, J.rust], l * 90); diver(CX - 300, 460 + Math.sin(l) * 20, 0.85, l, { tilt: 0.2 }); for (let i = 0; i < 40; i++) { const R = rng(i + 3); const x = R() * W * 0.7, y = ((R() * H - l * 160) % H + H) % H; circ(x, y, 3 + R() * 6, 'rgba(255,200,150,0.35)'); } }, 'c', 0.006],
    [S(2), l => { ctx.fillStyle = lg(0, 0, 0, H, [[0, J.rust], [0.5, J.plum], [1, '#26152e']]); ctx.fillRect(-300, -300, W + 600, H + 600); for (let i = 0; i < 9; i++) { ctx.beginPath(); for (let x = -50; x <= W; x += 30) { const y = 120 + i * 95 + Math.sin(x * 0.008 + l * 1.2 + i) * 18; x === -50 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = `rgba(243,230,204,${0.08 + i * 0.03})`; ctx.lineWidth = 5; ctx.stroke(); }
      hatch(0, 0, W, H, 'rgba(0,0,0,0.08)', 20); label('GAS → HOT FLUID', CX - 260, 300, 46, prog(l, 0.6, 0.4), J.gold, J.ink); label('NO SURFACE', CX - 260, 430, 40, prog(l, 0.2, 0.4), J.cream, J.ink); }, 'b', 0.006],
    [S(4), l => { ctx.fillStyle = lg(0, 0, 0, H, [[0, '#2a1834'], [1, '#120c1c']]); ctx.fillRect(-300, -300, W + 600, H + 600);
      for (let i = 0; i < 14; i++) { const R = rng(i + 50), y = 120 + R() * 700, x0 = ((R() * W + l * 300 * (0.5 + R())) % (W + 400)) - 200; save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.moveTo(x0, y); for (let k = 1; k < 8; k++) ctx.lineTo(x0 + k * 45, y + (R() - 0.5) * 50); ctx.strokeStyle = 'rgba(110,230,220,0.7)'; ctx.lineWidth = 4; ctx.stroke(); restore(); }
      bigNum('1,000,000×', CX - 230, 330, 110, prog(l, 0.4, 0.5), J.gold); txt("EARTH'S AIR PRESSURE", CX - 230, 420, 32, { w: 800, a: prog(l, 0.4, 0.5) }); label('METALLIC HYDROGEN', CX - 230, 640, 46, prog(l, S(5) - S(4), 0.4), J.teal, J.ink); }, 'b', 0.006],
    [S(6), l => { decoBG(l, J.navy, J.slate); jupiter(CX - 100, CY + 20, 230, l); fieldLines(CX - 100, CY + 20, 230, l, prog(l, 0.3, 1)); label('STRONGEST MAGNETIC FIELD', CX - 100, 880, 42, prog(l, 1.0, 0.4), J.teal, J.ink); }, 'b', 0.008]]);
    if (u < S(6)) depthHUD(f, Math.round(lerp(1, 20, clamp(u / S(6)))) + ',000 KM', u > S(4) ? '>1M BAR' : '1,000s BAR', u > S(4) ? '~10,000 °C' : '~2,000 °C', clamp(u / 0.5)); },
  core(u, S, D) { shots(u, [
    [0, l => { decoBG(l, J.navy, '#2a1834'); save(); ctx.beginPath(); ctx.arc(CX - 150, CY + 30, 380, 0, TAU); ctx.clip(); for (let i = 0; i < 6; i++) circ(CX - 150, CY + 30, 380 * (1 - i * 0.16), [J.sand, J.rust, J.brick, J.plum, J.mauve, '#2a1834'][i]); restore();
      txt('?', CX - 150, CY + 30, 220, { w: 900, col: J.gold }); depthHUD(0.97, '~70,000 KM', '???', '~20,000 °C', prog(l, 0.5, 0.5)); }, 'c', 0.006],
    [S(2), l => { decoBG(l, J.navy, J.slate); vframe(240, 120, 1440, 780, 'VERSION 1', J.gold); for (let i = 0; i < 4; i++) circ(CX, CY + 40, 300 - i * 50, [J.sand, J.tan, J.rust, J.brick][i]); circ(CX, CY + 40, 110, rg(CX, CY + 40, 10, 110, [[0, '#fff3c4'], [0.6, J.gold], [1, J.rust]])); glow(CX, CY + 40, 200, 'rgba(255,220,140,0.6)');
      ctx.strokeStyle = J.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(CX, CY + 40, 110, 0, TAU); ctx.stroke(); label('SOLID CORE · ~10 EARTHS', CX, 820, 38, prog(l, 1.0, 0.4), J.gold, J.ink); bigNum('~20,000 °C', 1380, 300, 52, prog(l, S(4) - S(2) + 2, 0.5), J.rust); }, 'b', 0.006],
    [S(5), l => { decoBG(l, J.navy, J.slate); vframe(240, 120, 1440, 780, 'VERSION 2', J.teal); for (let i = 0; i < 4; i++) circ(CX, CY + 40, 300 - i * 50, [J.sand, J.tan, J.rust, J.brick][i]);
      const R = rng(9); for (let i = 0; i < 260; i++) { const a = R() * TAU, d = Math.pow(R(), 0.7) * 280 * (0.3 + 0.7 * ease(prog(l, S(7) - S(5), 2))); circ(CX + Math.cos(a) * d, CY + 40 + Math.sin(a) * d, 5 + R() * 6, `rgba(255,230,170,${0.35 + R() * 0.5})`); }
      label('JUNO · 2017: FUZZY CORE', CX, 820, 38, prog(l, S(6) - S(5) + 1.5, 0.4), J.teal, J.ink); probe(1480, 260, 0.5, l); }, 'b', 0.006],
    [S(9), l => { decoBG(l, J.navy, J.plum); const t = ease(prog(l, 0.3, 2.5)); circ(CX - 40, CY + 60, 260, J.rust); circ(CX - 40, CY + 60, 120, J.gold);
      const ix = lerp(-200, CX - 260, t), iy = lerp(150, CY - 80, t); if (t < 1) circ(ix, iy, 110, J.mauve); else { flash(l, 2.8, 0.5, '#fff2d0'); const R = rng(3); for (let i = 0; i < 120; i++) { const a = R() * TAU, d = R() * 240 * clamp((l - 2.8) / 1.5); circ(CX - 40 + Math.cos(a) * d, CY + 60 + Math.sin(a) * d, 6, J.gold); } }
      label('2019: A GIANT CRASH?', CX - 40, 820, 40, prog(l, 0.5, 0.4), J.gold, J.ink); label('~10 EARTH MASSES', 1450, 300, 34, prog(l, 1.5, 0.4), J.mauve, J.cream); }, 'b', 0.006],
    [S(11), l => { decoBG(l); vframe(120, 160, 780, 640, 'VERSION 1', J.gold); vframe(1020, 160, 780, 640, 'VERSION 2', J.teal); circ(510, 500, 200, J.rust); circ(510, 500, 80, J.gold);
      circ(1410, 500, 200, J.rust); const R = rng(4); for (let i = 0; i < 140; i++) { const a = R() * TAU, d = Math.pow(R(), 0.7) * 190; circ(1410 + Math.cos(a) * d, 500 + Math.sin(a) * d, 5, 'rgba(255,230,170,0.7)'); }
      txt('?', CX, 470, 140, { w: 900, col: J.cream }); }, 'b', 0.004]]); },
  end(u, S, D) { shots(u, [
    [0, l => { decoBG(l, J.navy, J.slate, 200, 540); sunDeco(200, 540, 90, l); for (const [r, col, s] of [[260, J.blue, 14], [420, J.rust, 12], [700, J.sand, 40]]) { ctx.strokeStyle = 'rgba(243,230,204,0.25)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(200, 540, r, r * 0.42, 0, 0, TAU); ctx.stroke(); const a = l * (0.6 / Math.sqrt(r / 260)) + r; if (s > 20) jupiter(200 + Math.cos(a) * r, 540 + Math.sin(a) * r * 0.42, s, l); else circ(200 + Math.cos(a) * r, 540 + Math.sin(a) * r * 0.42, s, col); }
      label('PLANET SHAPER', 1350, 300, 44, prog(l, S(1), 0.4), J.gold, J.ink); }, 'c', 0.006],
    [S(3), l => { decoBG(l); jupiter(CX - 260, CY + 60, 330, l); const a = l * 0.5; probe(CX - 260 + Math.cos(a) * 470, CY + 60 + Math.sin(a) * 200, 0.55, l); label('JUNO · STILL ORBITING', CX + 420, 330, 40, prog(l, 0.4, 0.4), J.teal, J.ink); }, 'b', 0.006],
    [S(4), l => { decoBG(l, J.slate, J.plum); diver(CX, 400, 1.2, l, { tilt: 0.2 }); for (const [i, s] of ['SATURN?', 'THE SUN?', 'A BLACK HOLE?'].entries()) label(s, 420 + i * 540, 760, 42, prog(l, 0.4 + i * 0.4, 0.4), [J.sand, J.gold, J.mauve][i], J.ink); label('WHICH WORLD NEXT?', CX, 150, 50, prog(l, 0.2, 0.4), J.cream, J.ink); }, 'b', 0.008]]); },
};
function flash(l, at, d = 0.5, c = '#fff') { const a = clamp(1 - (l - at) / d); if (l >= at && a > 0) { save(); alpha(a); ctx.fillStyle = c; ctx.fillRect(-300, -300, W + 600, H + 600); restore(); } }
