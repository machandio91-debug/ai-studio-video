// ---------- Venus: original flat-vector scenes ----------
const V = { y0: '#fff1b8', y1: '#f6d77a', y2: '#e7b34f', y3: '#c98a2f', o0: '#ff9a3c', o1: '#e8622a', o2: '#a83a26',
  haze: '#f3c66b', acid: '#d7f25a', rock0: '#5a2f2a', rock1: '#7a3f30', rock2: '#9a5638', sky: '#ffb15a', space0: '#070818', space1: '#151438' };

function shots(u, list) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + (list[i][3] ?? 0.007) * l; cam(z); list[i][1](l, u); restore(); };
  const t0 = list[k][0], tr = list[k][2] || 'x', d = tr === 'w' ? 0.55 : 0.4;
  if (k > 0 && tr !== 'c' && u - t0 < d) {
    run(k - 1, u - list[k - 1][0]); const e = ease((u - t0) / d); save();
    if (tr === 'w') { ctx.beginPath(); const x = lerp(-300, W + 300, e); ctx.moveTo(-300, 0); ctx.lineTo(x + 200, 0); ctx.lineTo(x - 200, H); ctx.lineTo(-300, H); ctx.closePath(); ctx.clip(); } else alpha(e);
    run(k, u - t0); restore();
    if (tr === 'w') { const x = lerp(-300, W + 300, e); ln(x + 200, 0, x - 200, H, V.y1, 18); }
  } else run(k, u - t0);
}
const shake = (l, a = 10, f = 30) => ctx.translate(Math.sin(l * f) * a, Math.cos(l * f * 1.3) * a);
const flash = (l, at, d = 0.5, c = '#fff') => { const a = clamp(1 - (l - at) / d); if (l >= at && a > 0) { save(); alpha(a); ctx.fillStyle = c; ctx.fillRect(-200, -200, W + 400, H + 400); restore(); } };
function thermo(x, y, p, lab) { rr(x - 30, y - 300, 60, 330, 30, P.white); circ(x, y + 40, 55, P.white); circ(x, y + 40, 40, P.lava0); rr(x - 16, y - 280 + 290 * (1 - clamp(p)), 32, 290 * clamp(p) + 20, 16, P.lava0); if (lab) txt(lab, x + 90, y - 280 + 290 * (1 - clamp(p)), 56, { align: 'left', col: P.lava2 }); }
const space = u => nightSky(u, V.space0, V.space1, 160);

// Venus atmosphere profile (approximate, from published reference models)
const PROF = [[75, -55, 0.02], [70, -43, 0.04], [60, -10, 0.24], [55, 27, 0.53], [50, 75, 1.07], [48, 90, 1.4], [40, 143, 3.5], [30, 222, 9.9], [20, 306, 22.5], [10, 385, 47], [0, 465, 92]];
function atAlt(h) { for (let i = 0; i < PROF.length - 1; i++) { const [a0, t0, p0] = PROF[i], [a1, t1, p1] = PROF[i + 1]; if (h <= a0 && h >= a1) { const k = (a0 - h) / (a0 - a1); return [lerp(t0, t1, k), Math.exp(lerp(Math.log(p0), Math.log(p1), k))]; } } return h > 75 ? [-55, 0.02] : [465, 92]; }
// HUD: altitude / temperature / pressure
function hud(h, a = 1) {
  if (a <= 0) return; const [T, Pp] = atAlt(h); save(); alpha(a);
  rr(1500, 150, 360, 250, 26, 'rgba(10,8,30,0.55)');
  const row = (y, k, v, c) => { txt(k, 1530, y - 22, 20, { align: 'left', w: 700, col: '#b9b3ee', shadow: false }); txt(v, 1530, y + 10, 38, { align: 'left', col: c, shadow: false }); };
  row(200, 'ALTITUDE', `${Math.max(0, h).toFixed(0)} km`, V.y0);
  row(278, 'TEMPERATURE', `${T.toFixed(0)} °C`, T > 100 ? V.o0 : T > 40 ? V.y1 : P.cyan);
  row(356, 'PRESSURE', `${Pp < 1 ? Pp.toFixed(2) : Pp.toFixed(0)} × Earth`, Pp > 10 ? V.o1 : P.white);
  // altitude bar
  rr(1470, 150, 14, 250, 7, 'rgba(255,255,255,0.15)'); circ(1477, 150 + 250 * (1 - clamp(h / 75)), 12, V.y0);
  restore();
}
// the falling explorer: original heat-suited diver in a glass pod
function diver(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y + Math.sin(u * 2.4) * 6); ctx.rotate(Math.sin(u * 1.3) * 0.08 + (o.tilt || 0)); ctx.scale(s, s);
  if (o.heat) glow(0, 40, 160, 'rgba(255,120,40,0.7)', o.heat);
  circ(0, 0, 100, 'rgba(200,240,255,0.18)'); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.strokeStyle = 'rgba(230,250,255,0.75)'; ctx.lineWidth = 6; ctx.stroke();
  ell(-35, -45, 30, 16, 'rgba(255,255,255,0.35)', -0.6);
  rr(-30, -10, 60, 75, 26, '#f1f0ff'); rr(-30, 20, 60, 12, 6, V.o1); // suit + stripe
  circ(0, -30, 30, '#f1f0ff'); rr(-20, -42, 40, 22, 11, '#2a2f6b'); ell(-6, -36, 8, 4, 'rgba(255,255,255,0.6)');
  rr(-48, -2, 18, 50, 9, '#e3e2f5'); rr(30, -2, 18, 50, 9, '#e3e2f5'); rr(-24, 60, 18, 26, 8, '#3b3a66'); rr(6, 60, 18, 26, 8, '#3b3a66');
  if (o.wave) { save(); ctx.translate(39, 0); ctx.rotate(-2.2 + Math.sin(u * 6) * 0.3); rr(-9, 0, 18, 46, 9, '#e3e2f5'); restore(); }
  rr(-6, -112, 12, 22, 6, '#c9cde4'); circ(0, -116, 9, o.beacon === false ? '#888' : (Math.sin(u * 5) > 0 ? P.lime : '#6a8a2a'));
  restore();
}
function venusBall(x, y, r, u, o = {}) {
  glow(x, y, r * 1.45, 'rgba(255,214,120,0.35)');
  circ(x, y, r, rg(x - r * 0.3, y - r * 0.35, r * 0.1, r * 1.05, [[0, V.y0], [0.55, V.y1], [1, V.y3]]));
  save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  const sp = o.spin ?? 0.12;
  for (let i = 0; i < 9; i++) { const yy = y - r + (i + 0.5) * (2 * r / 9), off = (u * sp * (1 + (i % 3) * 0.2) * r) % (r * 2.4);
    for (const k of [-1, 0, 1]) { const cx = x - r * 1.2 + off + k * r * 2.4; save(); alpha(0.35); ell(cx, yy, r * 0.75, r * 0.06, i % 2 ? V.y2 : V.y0, 0.15); ell(cx + r * 0.5, yy + r * 0.05, r * 0.4, r * 0.04, V.y3, 0.15); restore(); } }
  if (o.chevron) { save(); alpha(0.45); ctx.beginPath(); ctx.moveTo(x - r * 0.9, y - r * 0.35); ctx.quadraticCurveTo(x - r * 0.1, y, x - r * 0.9, y + r * 0.35); ctx.strokeStyle = V.y3; ctx.lineWidth = r * 0.06; ctx.stroke(); restore(); }
  ctx.fillStyle = 'rgba(40,20,60,0.35)'; ctx.beginPath(); ctx.arc(x + r * 0.5, y + r * 0.2, r * 1.1, 0, TAU); ctx.fill();
  restore();
}
function earthBall(x, y, r, u) { globe(x, y, r, u); }
// soft cloud bank layer across the screen
function cloudBank(y, u, c, speed = 20, seed = 1, s = 1) { const r = rng(seed); for (let i = 0; i < 9; i++) { const w = (220 + r() * 200) * s, x = ((r() * (W + 800) + u * speed * (0.6 + r() * 0.8)) % (W + 800)) - 400, yy = y + (r() - 0.5) * 70 * s; ell(x, yy, w, w * 0.28, c); ell(x - w * 0.4, yy + w * 0.08, w * 0.6, w * 0.22, c); ell(x + w * 0.45, yy + w * 0.05, w * 0.55, w * 0.2, c); } }
function acidDrops(u, n = 90, a = 1, speed = 1) { if (a <= 0) return; save(); alpha(a); const r = rng(77); for (let i = 0; i < n; i++) { const x = (r() * W + u * 260 * speed * (0.5 + r())) % W, y = (r() * H + u * 60 * speed) % H, s = 3 + r() * 6; circ(x, y, s, i % 3 ? 'rgba(215,242,90,0.75)' : 'rgba(255,255,220,0.8)'); } restore(); }
function windLines(u, a = 1, c = 'rgba(255,255,255,0.5)', speed = 1) { if (a <= 0) return; save(); alpha(a); const r = rng(13); for (let i = 0; i < 28; i++) { const y = r() * H, len = 120 + r() * 260, x = ((r() * W + u * 1400 * speed * (0.6 + r() * 0.6)) % (W + len * 2)) - len; ln(x, y, x + len, y, c, 3 + r() * 4); } restore(); }
function bolt(x0, y0, x1, y1, a, seed = 1) { if (a <= 0) return; const r = rng(seed); const pts = [[x0, y0]]; for (let i = 1; i < 10; i++) { const k = i / 10; pts.push([lerp(x0, x1, k) + (r() - 0.5) * 120, lerp(y0, y1, k)]); } pts.push([x1, y1]); save(); alpha(a); ctx.lineJoin = 'round'; for (const [w, c] of [[30, 'rgba(180,200,255,0.35)'], [12, '#dfe8ff'], [5, '#fff']]) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); } restore(); }
function sunDisk(x, y, r, a = 1, col = '#fff6c8') { save(); alpha(a); glow(x, y, r * 4, 'rgba(255,230,150,0.5)'); circ(x, y, r, col); restore(); }
function balloonBase(x, y, s, u) { save(); ctx.translate(x, y + Math.sin(u * 1.2) * 10); ctx.scale(s, s);
  ell(0, -220, 200, 160, '#f7f4ff'); ell(-60, -270, 70, 40, 'rgba(255,255,255,0.7)', -0.4); for (let i = -2; i <= 2; i++) ln(i * 70, -90, i * 30, 20, '#c9cde4', 4);
  rr(-140, 20, 280, 90, 30, '#5a6282'); for (let i = 0; i < 5; i++) rr(-110 + i * 50, 40, 32, 32, 8, P.cyan); rr(-160, 100, 320, 16, 8, '#3b3a66'); restore(); }
function lander(x, y, s, u, o = {}) { save(); ctx.translate(x, y); ctx.scale(s, s); const hot = o.hot || 0;
  rr(-170, -20, 340, 40, 20, '#8d93b3'); for (let i = -3; i <= 3; i++) poly([[i * 48 - 10, 20], [i * 48 + 10, 20], [i * 48 + 18, 50], [i * 48 - 18, 50]], '#6b7193');
  circ(0, -150, 120, `rgb(${lerp(190, 255, hot) | 0},${lerp(196, 150, hot) | 0},${lerp(220, 90, hot) | 0})`); ell(-40, -200, 45, 25, 'rgba(255,255,255,0.35)', -0.5);
  rr(-30, -300, 60, 60, 12, '#6b7193'); ln(0, -300, 0, -380, '#c9cde4', 6); ell(0, -385, 40, 12, '#c9cde4');
  rr(-120, -60, 240, 30, 10, '#5a6282'); circ(70, -150, 22, '#2a2f6b'); circ(70, -150, 10, P.cyan);
  if (hot) glow(0, -120, 260, 'rgba(255,120,40,0.6)', hot); restore(); }
function plains(y, u, col0 = V.rock1, col1 = V.rock0) { ctx.fillStyle = lg(0, y, 0, H, [[0, col0], [1, col1]]); ctx.fillRect(-300, y, W + 600, H - y + 400);
  const r = rng(9); for (let i = 0; i < 40; i++) { const x = r() * W, yy = y + 20 + r() * (H - y), w = 40 + r() * 140; poly([[x - w, yy], [x - w * 0.6, yy - w * 0.18], [x + w * 0.5, yy - w * 0.22], [x + w, yy]], i % 2 ? V.rock2 : '#6a3528'); } }
function shield(x, by, w, h, u, o = {}) { // broad shield volcano
  poly([[x - w, by], [x - w * 0.25, by - h], [x + w * 0.25, by - h], [x + w, by]], o.col || V.rock1);
  poly([[x, by], [x + w * 0.05, by - h], [x + w * 0.25, by - h], [x + w, by]], o.col2 || V.rock2);
  ell(x, by - h + 4, w * 0.22, h * 0.08, '#3a1d1a');
  if (o.lava) { save(); alpha(o.lava); glow(x, by - h, w * 0.5, 'rgba(255,110,40,0.6)'); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + (i - 1) * w * 0.1, by - h + 6); ctx.quadraticCurveTo(x + (i - 1) * w * 0.3, by - h * 0.5, x + (i - 1) * w * 0.55, by); ctx.strokeStyle = i === 1 ? P.lava2 : P.lava1; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); } restore(); }
}
function venusSky(top = '#ffb15a', bot = '#c25a26') { ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [1, bot]]); ctx.fillRect(-300, -300, W + 600, H + 600); }
function dial(x, y, r, p, lab, val, col = V.o1) { circ(x, y, r, 'rgba(10,8,30,0.6)'); ctx.beginPath(); ctx.arc(x, y, r * 0.8, Math.PI * 0.75, Math.PI * 2.25); ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = r * 0.16; ctx.stroke();
  ctx.beginPath(); ctx.arc(x, y, r * 0.8, Math.PI * 0.75, Math.PI * (0.75 + 1.5 * clamp(p))); ctx.strokeStyle = col; ctx.stroke(); txt(val, x, y, r * 0.34, { col: P.white }); label(lab, x, y + r * 1.2, Math.max(28, r * 0.18), 1, P.white, P.ink); }
function co2(x, y, s, u, i = 0) { save(); ctx.translate(x, y + Math.sin(u * 2 + i) * 8); ctx.scale(s, s); ctx.rotate(Math.sin(u + i) * 0.3); ln(-40, 0, 40, 0, '#fff', 8); circ(0, 0, 26, '#3b3a66'); circ(-48, 0, 22, V.o1); circ(48, 0, 22, V.o1); restore(); }
function split(l, fnL, fnR, a = 1) { panel(40, 160, 900, 780, fnL); panel(980, 160, 900, 780, fnR); }

const SC = {
// =====================================================================
hook(u, S) {
  shots(u, [
    [0, (l, u) => { space(u); venusBall(W / 2, 1250, 900, u); const sx = lerp(-300, 760, eout(l / 3)); rr(sx - 200, 330, 300, 120, 50, '#c9cde4'); circ(sx + 60, 390, 30, P.cyan); diver(lerp(sx, W / 2 + 120, ease(clamp((l - 2.4) / 2.5))), lerp(400, 560, ease(clamp((l - 2.4) / 2.5))), 0.8, u, { wave: l < 3 }); }],
    [S(1), (l, u) => { venusSky('#a9d8ff', '#fff1b8'); cloudBank(820, u, 'rgba(255,255,255,0.85)', 30, 4, 1.4); cloudBank(980, u, 'rgba(255,241,184,0.9)', 50, 6, 1.6); diver(W / 2, 470, 1.1, u); label('the most Earth-like place', W / 2, 160, 48, fade(l, 0.6), P.white, P.ink); label('outside Earth', W / 2, 250, 40, fade(l, 1.6), P.cyan, P.ink); }, 'c'],
    [S(2), (l, u) => { venusSky('#a9d8ff', '#fff1b8'); cloudBank(900, u, 'rgba(255,255,255,0.85)', 30, 4, 1.4); diver(W / 2 - 300, 520, 1.1, u); dial(W / 2 + 400, 430, 180, 0.33, 'PRESSURE', '≈ 1 ×', P.green); }, 'c'],
    [S(3), (l, u) => { venusSky('#a9d8ff', '#fff1b8'); cloudBank(900, u, 'rgba(255,255,255,0.85)', 30, 4, 1.4); sunDisk(1500, 240, 80); thermo(W / 2, 640, ease(clamp(l / 1.5)) * 0.42, ''); label('summer afternoon', W / 2 + 280, 450, 44, fade(l, 0.4), P.white, P.ink); }, 'c'],
    [S(4), (l, u) => { shake(l, 6); venusSky('#ffb15a', '#7a2a18'); plains(780, u); shield(1300, 790, 600, 220, u, { lava: 1 }); diver(560, 520, 1, u, { heat: 0.8 }); txt('…then HELL', W / 2, 200, 110, { col: V.y0, s: pop(l, 0.3) }); }, 'w'],
    [S(5), (l, u) => { space(u); earthBall(620, H / 2, 300, u); venusBall(1300, H / 2, 285, u); txt('EARTH', 620, 900, 54, { a: fade(l, 0.3) }); txt('VENUS', 1300, 900, 54, { col: V.y1, a: fade(l, 0.6) }); label('≈ 95% of Earth\'s width', W / 2 + 330, 140, 40, fade(l, 1.2)); }, 'w'],
    [S(6), (l, u) => { space(u); const r = rng(3); for (let i = 0; i < 120; i++) { const a = r() * TAU, d = 120 + r() * 520 * (1 - ease(clamp(l / 3)) * 0.5); circ(W / 2 + Math.cos(a + l * 0.3) * d, H / 2 + Math.sin(a + l * 0.3) * d * 0.4, 4 + r() * 9, i % 2 ? '#a88a7a' : '#8c7a9c'); } sunDisk(W / 2, H / 2, 60); circ(W / 2 - 330, H / 2 + 60, 40 * ease(clamp(l / 2)), '#4fa3f0'); circ(W / 2 - 240, H / 2 - 70, 38 * ease(clamp(l / 2)), V.y1); label('same ingredients, same time', W / 2, 880, 44, fade(l, 1)); }, 'c'],
    [S(7), (l, u) => { space(u); const k = ease(clamp(l / 2.5)); earthBall(W / 2 - 260, H / 2, 260, u); venusBall(W / 2 + 260, H / 2, 260, u); txt('?', W / 2, H / 2, 260 * pop(l, 0.3), { col: V.y0 }); }, 'c'],
    [S(8), (l, u) => { const d = l * 0.18; venusSky(`hsl(${lerp(205, 30, clamp(d))},80%,${lerp(75, 55, clamp(d))}%)`, '#8a3a1e'); for (let i = 0; i < 6; i++) { save(); ctx.translate(0, ((i * 200 - l * 220) % 1200 + 1200) % 1200 - 100); cloudBank(0, u, i % 2 ? 'rgba(255,241,184,0.6)' : 'rgba(255,214,120,0.5)', 40, i + 2, 1); restore(); } diver(W / 2, H / 2, 1.1, u); txt('LAYER BY LAYER', W / 2, 160, 90, { s: pop(l, 0.2) }); }, 'c'],
    [S(9), (l, u) => { flatBG('#1d1a4f', '#0d0f2b'); check(W / 2 - 420, H / 2, 70, fade(l, 0.2)); txt('SOLID SCIENCE', W / 2 + 60, H / 2, 90, { col: P.green, a: fade(l, 0.2) }); }, 'c'],
    [S(10), (l, u) => { flatBG('#1d1a4f', '#0d0f2b'); txt('?', W / 2 - 480, H / 2, 160, { col: V.y1, s: pop(l, 0.1) }); txt('STILL A MYSTERY', W / 2 + 80, H / 2, 90, { col: V.y1, a: fade(l, 0.2) }); }, 'c'],
  ]);
},
// =====================================================================
above(u, S) {
  shots(u, [
    [0, (l, u) => { space(u); venusBall(W / 2, H / 2, 380 * (1 + 0.04 * l), u); sunDisk(200, 160, 40); }],
    [S(1), (l, u) => { space(u); venusBall(W / 2, H / 2, 420, u, { chevron: true }); label('no ground visible', W / 2, 880, 44, fade(l, 0.4)); }, 'c'],
    [S(2), (l, u) => { space(u); venusBall(W / 2, H / 2, 440, u * 6, { spin: 0.2, chevron: true }); windLines(u, 0.5, 'rgba(255,241,184,0.6)', 0.6); }, 'c'],
    [S(3), (l, u) => { space(u); venusBall(W / 2, H / 2, 380, u * 6, { spin: 0.2 }); const a = l * 1.4; save(); ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 480, 150, -0.1, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.setLineDash([16, 18]); ctx.stroke(); restore(); circ(W / 2 + Math.cos(a) * 480, H / 2 + Math.sin(a) * 150, 18, V.o0); label('~360 km/h', W / 2, 140, 60, pop(l, 0.3), V.y0); label('around the planet in ~4 days', W / 2, 880, 44, fade(l, 1.5)); }, 'c'],
    [S(4), (l, u) => { space(u); venusBall(W / 2, H / 2, 420, u, { spin: 0.01 }); txt('…but the planet barely turns', W / 2, 880, 56, { a: fade(l, 0.2) }); }, 'w'],
    [S(5), (l, u) => { flatBG('#1d1a4f', '#0d0f2b'); hbars(520, 420, 760, [['1 DAY', 243, V.o0, '≈ 243 Earth days'], ['1 YEAR', 225, V.y1, '≈ 225 Earth days']], ease(clamp(l / 2)), 243, { bh: 90, gap: 70 }); txt('ON VENUS', W / 2, 240, 80, { col: V.y0 }); }, 'c'],
    [S(6), (l, u) => { flatBG('#1d1a4f', '#0d0f2b'); hbars(520, 420, 760, [['1 DAY', 243, V.o0, '≈ 243 Earth days'], ['1 YEAR', 225, V.y1, '≈ 225 Earth days']], 1, 243, { bh: 90, gap: 70 }); label('DAY > YEAR', W / 2, 800, 64, pop(l, 0.2), V.o0, P.white); }],
    [S(7), (l, u) => { venusSky('#ffcf7a', '#c25a26'); const sy = lerp(900, 420, ease(clamp(l / 3))); sunDisk(1500, sy, 70, 1, '#fff2c0'); plains(760, u); txt('WEST', 1500, 880, 50, { col: P.white }); txt('E', 300, 880, 50, { a: 0.5 }); arrow(1500, 760, 1500, sy + 120, fade(l, 0.5), '#fff', 8); label('the Sun rises in the west', 700, 200, 52, fade(l, 1)); }, 'w'],
  ]);
},
// =====================================================================
clouds(u, S) {
  const D = S(99); const h = l => l < S(1) ? lerp(75, 70, l / S(1)) : l < S(2) ? lerp(70, 56, (l - S(1)) / (S(2) - S(1))) : lerp(55, 53, clamp((l - S(2)) / (D - S(2))));
  shots(u, [
    [0, (l, u) => { venusSky('#2a2560', '#f6d77a'); for (let i = 0; i < 4; i++) cloudBank(780 + i * 90, u, `rgba(255,${230 - i * 15},${170 - i * 30},0.8)`, 30 + i * 10, i + 1, 1.3); diver(W / 2, lerp(250, 520, ease(clamp(l / 3))), 1, u); hud(h(u)); }],
    [S(1), (l, u) => { venusSky('#8fc6ef', '#fff1b8'); cloudBank(950, u, 'rgba(255,241,184,0.9)', 40, 2, 1.5); diver(W / 2, 520, 1.1, u); hud(h(u)); }, 'c'],
    [S(2), (l, u) => { venusSky('#a9d8ff', '#fff1b8'); cloudBank(950, u, 'rgba(255,255,255,0.85)', 30, 4, 1.4); diver(480, 540, 1.1, u); dial(1050, 540, 200, 0.33, 'AIR PRESSURE', '≈ 1 ×', P.green); label('like sea level on Earth', 1050, 840, 40, fade(l, 1), P.white, P.ink); hud(h(u)); }, 'c'],
    [S(3), (l, u) => { venusSky('#a9d8ff', '#fff1b8'); cloudBank(950, u, 'rgba(255,255,255,0.85)', 30, 4, 1.4); sunDisk(1300, 230, 70); thermo(900, 650, 0.42, ''); label('like a warm day', 1150, 450, 44, fade(l, 0.4), P.white, P.ink); hud(h(u)); }, 'c'],
    [S(4), (l, u) => { flatBG('#2d2a6e', '#1a1846'); const bounce = (x, g) => Math.abs(Math.sin(l * 3)) * 260 * g; earthBall(560, 760 - bounce(0, 1), 90, u); venusBall(1360, 760 - bounce(0, 0.9), 90, u); txt('EARTH 100%', 560, 920, 48); txt('VENUS ~90%', 1360, 920, 48, { col: V.y1 }); txt('GRAVITY', W / 2, 180, 90); }, 'w'],
    [S(5), (l, u) => { space(u); venusBall(W / 2, H / 2, 380, u); save(); alpha(fade(l, 0.3)); ctx.beginPath(); ctx.arc(W / 2, H / 2, 440, 0, TAU); ctx.strokeStyle = P.green; ctx.lineWidth = 26; ctx.setLineDash([40, 22]); ctx.stroke(); restore(); label('50–55 km up', W / 2 + 470, 220, 48, fade(l, 0.8), P.green, P.ink); }, 'c'],
    [S(6), (l, u) => { venusSky('#a9d8ff', '#fff1b8'); cloudBank(980, u, 'rgba(255,255,255,0.85)', 30, 4, 1.4); balloonBase(700, 620, 1.1, u); balloonBase(1400, 520, 0.6, u + 2); label('an idea, not a plan (yet)', W / 2, 140, 44, fade(l, 2), V.y0, P.ink); }, 'c'],
    [S(7), (l, u) => { venusSky('#a9d8ff', '#fff1b8'); cloudBank(980, u, 'rgba(255,255,255,0.85)', 30, 4, 1.4); diver(W / 2, 520, 1.2, u); txt('!', W / 2 + 200, 330, 200, { col: V.o1, s: pop(l, 0.2) }); }, 'c'],
    [S(8), (l, u) => { flatBG('#3a2a1e', '#1a0f0a'); for (let i = 0; i < 14; i++) co2(200 + (i % 7) * 260, 330 + Math.floor(i / 7) * 330, 1.4, u, i); label('≈ 96% CO₂', W / 2, 900, 64, pop(l, 0.5), V.o0, P.white); xmark(W / 2, 160, 70, fade(l, 1.5)); }, 'w'],
    [S(9), (l, u) => { flatBG('#0e3a66', '#06223f'); for (let i = 0; i < 30; i++) { const r = rng(i); circ(r() * W, (r() * H + l * 200) % H, 20, P.cyan); } xmark(W / 2, H / 2, 200, fade(l, 0.5)); txt('NOT WATER', W / 2, 160, 100, { a: fade(l, 0.4) }); }, 'c'],
    [S(10), (l, u) => { flatBG('#4a5a12', '#1f2a08'); acidDrops(u, 160, 1, 0.4); circ(W / 2, H / 2, 170 * pop(l, 0.1), V.acid); ell(W / 2 - 50, H / 2 - 60, 50, 30, 'rgba(255,255,255,0.5)', -0.5); txt('H₂SO₄', W / 2, H / 2 + 10, 90, { col: '#28330a', shadow: false }); label('SULFURIC ACID', W / 2, 900, 70, pop(l, 0.6), V.acid, P.ink); }, 'c'],
  ]);
},
// =====================================================================
storm(u, S) {
  const D = S(99); const h = l => 53 - 5 * clamp(l / D);
  shots(u, [
    [0, (l, u) => { venusSky('#f6d77a', '#e7b34f'); cloudBank(300, u, 'rgba(255,241,184,0.5)', 60, 2, 1.6); cloudBank(800, u, 'rgba(231,179,79,0.6)', 80, 3, 1.8); diver(W / 2, 540, 1.1, u); acidDrops(u, 60, 0.6); hud(h(u)); }],
    [S(1), (l, u) => { flatBG('#c9b04a', '#7a6a20'); acidDrops(u, 200, 1, 1); diver(W / 2, 540, 1.6, u); label('STING', W / 2 - 420, 260, 60, pop(l, 0.2), V.acid, P.ink); label('CORRODE', W / 2 + 420, 300, 60, pop(l, 0.6), V.acid, P.ink); hud(h(u)); }, 'c'],
    [S(2), (l, u) => { flatBG('#c9b04a', '#7a6a20'); acidDrops(u, 120, 0.7); const k = ease(clamp(l / 3)); save(); ctx.translate(560, 560); rr(-120, -80, 240, 160, 26, '#5a6282'); circ(40, 0, 50, '#2a2f6b'); circ(40, 0, 25, P.cyan); for (let i = 0; i < 12; i++) { const r = rng(i + 3); save(); alpha(k); circ((r() - 0.5) * 220, (r() - 0.5) * 140, 8 + r() * 18, '#7a8a2a'); restore(); } restore(); balloonBase(1350, 700, 0.8, u); save(); alpha(k * 0.8); for (let i = 0; i < 14; i++) { const r = rng(i + 30); circ(1350 + (r() - 0.5) * 300, 520 + (r() - 0.5) * 200, 8 + r() * 14, '#7a8a2a'); } restore(); txt('eaten away', W / 2, 180, 80, { a: fade(l, 1.2) }); }, 'c'],
    [S(3), (l, u) => { venusSky('#f6d77a', '#e7b34f'); windLines(u, 0.8, 'rgba(255,255,255,0.7)', 1.3); cloudBank(540, u, 'rgba(255,241,184,0.4)', 400, 5, 1.6); diver(W / 2 + Math.sin(l * 2) * 40, 540, 1.1, u, { tilt: 0.3 }); label('faster than a race car', W / 2, 160, 52, fade(l, 0.4), P.white, P.ink); hud(h(u)); }, 'c'],
    [S(4), (l, u) => { venusSky('#7a6a3a', '#3a2a1a'); cloudBank(300, u, 'rgba(120,100,60,0.7)', 30, 2, 1.8); cloudBank(800, u, 'rgba(90,70,40,0.7)', 40, 3, 1.8); bolt(900, 0, 1100, 800, (l % 1.6) < 0.15 ? 1 : 0, Math.floor(l / 1.6)); flash(l % 1.6, 0, 0.15, 'rgba(255,255,255,0.4)'); txt('LIGHTNING?', W / 2, 880, 110, { col: V.y0, s: pop(l, 0.2) }); }, 'c'],
    [S(5), (l, u) => { space(u); venusBall(1350, H / 2, 380, u); save(); ctx.translate(480, 420); rr(-120, -60, 240, 120, 20, '#c9cde4'); rr(-330, -30, 200, 60, 10, '#3e5fbf'); rr(130, -30, 200, 60, 10, '#3e5fbf'); restore(); for (let i = 0; i < 5; i++) { const k = (l * 0.8 + i / 5) % 1; save(); alpha(1 - k); ctx.beginPath(); ctx.arc(1050, 520, 60 + k * 420, Math.PI * 0.85, Math.PI * 1.15); ctx.strokeStyle = P.cyan; ctx.lineWidth = 8; ctx.stroke(); restore(); } label('radio signals', 480, 600, 48, fade(l, 0.4)); }, 'c'],
    [S(6), (l, u) => { space(u); venusBall(1350, H / 2, 380, u); save(); ctx.translate(480, 420); rr(-120, -60, 240, 120, 20, '#c9cde4'); rr(-330, -30, 200, 60, 10, '#3e5fbf'); rr(130, -30, 200, 60, 10, '#3e5fbf'); restore(); txt('other causes?', 520, 640, 64, { col: V.y1, a: fade(l, 0.3) }); }],
    [S(7), (l, u) => { flatBG('#1d1a4f', '#0d0f2b'); txt('?', W / 2, 480, 300 * pop(l, 0.1), { col: V.y1 }); label('STILL DEBATED', W / 2, 820, 64, fade(l, 0.6), V.y1, P.ink); }, 'c'],
    [S(8), (l, u) => { venusSky('#f6d77a', '#c98a2f'); for (let i = 0; i < 6; i++) { save(); ctx.translate(0, ((i * 210 - l * 300) % 1260 + 1260) % 1260 - 100); cloudBank(0, u, 'rgba(255,241,184,0.55)', 30, i + 9, 1.2); restore(); } diver(W / 2, H / 2, 1, u); label('~20 km of acid clouds', W / 2, 140, 50, fade(l, 0.4), V.acid, P.ink); hud(h(u)); }, 'c'],
    [S(9), (l, u) => { const k = ease(clamp(l / 2)); venusSky('#f6d77a', '#e8822a'); save(); ctx.translate(0, -k * 900); cloudBank(700, u, 'rgba(255,241,184,0.95)', 20, 3, 2.2); cloudBank(880, u, 'rgba(231,179,79,0.95)', 30, 4, 2.2); restore(); diver(W / 2, 560, 1, u); hud(h(u)); }, 'c'],
  ]);
},
// =====================================================================
oven(u, S) {
  const D = S(99); const h = l => 48 - 46 * clamp(l / D);
  const sky = l => { const k = clamp(l / D); return [`hsl(${lerp(38, 22, k)},${lerp(90, 85, k)}%,${lerp(62, 42, k)}%)`, `hsl(${lerp(28, 12, k)},${lerp(80, 75, k)}%,${lerp(45, 25, k)}%)`]; };
  shots(u, [
    [0, (l, u) => { const [a, b] = sky(u); venusSky(a, b); cloudBank(120, u, 'rgba(255,214,120,0.5)', 20, 5, 1.8); diver(W / 2, 560, 1, u, { heat: clamp(u / D) }); hud(h(u)); }],
    [S(1), (l, u) => { const [a, b] = sky(u); venusSky(a, b); shake(l, 4); diver(W / 2, 560, 1.4, u, { heat: 0.6 }); txt('VERY HOT', W / 2, 180, 120, { col: V.o0, s: pop(l, 0.1) }); hud(h(u)); }, 'c'],
    [S(2), (l, u) => { const [a, b] = sky(u); venusSky(a, b); diver(500, 560, 1, u, { heat: clamp(u / D) }); const [T, Pp] = atAlt(h(u)); dial(1050, 520, 170, T / 465, 'TEMP', `${T.toFixed(0)}°`, V.o0); dial(1450, 520, 170, Math.log(Pp + 1) / Math.log(93), 'PRESSURE', `${Pp.toFixed(0)}×`, V.o1); }, 'c'],
    [S(3), (l, u) => { const [a, b] = sky(u); venusSky(a, b); sunDisk(W / 2, 220, 90, 0.5, '#ffd98a'); diver(W / 2, 600, 1, u, { heat: 0.5 }); hud(h(u)); }, 'c'],
    [S(4), (l, u) => { venusSky('#e98a3a', '#7a2a18'); sunDisk(W / 2, 260, 110, 0.35, '#ffcf7a'); plains(880, u, '#8a4a30', '#4a2018'); label('dim, orange light', W / 2, 600, 56, fade(l, 0.4), V.o0, P.white); hud(h(u)); }, 'c'],
    [S(5), (l, u) => { flatBG('#3a1a14', '#1a0a08'); txt('WHY SO HOT?', W / 2, H / 2, 130, { col: V.o0, s: pop(l, 0.1) }); }, 'w'],
    [S(6), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(850, u, '#8a4a30', '#4a2018'); txt('RUNAWAY', W / 2, 260, 110, { col: V.y0, s: pop(l, 0.1) }); txt('GREENHOUSE EFFECT', W / 2, 400, 90, { col: V.o0, s: pop(l, 0.4) }); thermo(W / 2, 760, clamp(l / 3), ''); }, 'c'],
    [S(7), (l, u) => { flatBG('#3a2a1e', '#1a0f0a'); const r = rng(5); const n = Math.floor(lerp(4, 60, ease(clamp(l / 3)))); for (let i = 0; i < n; i++) co2(r() * W, 150 + r() * 780, 0.9, u, i); label('≈ 96% carbon dioxide', W / 2, 880, 54, fade(l, 0.4), V.o0, P.white); }, 'c'],
    [S(8), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(820, u, '#8a4a30', '#4a2018'); save(); alpha(0.85); rr(-100, 340, W + 200, 80, 0, 'rgba(255,200,120,0.25)'); restore(); const k = clamp(l / 3);
      for (let i = 0; i < 4; i++) { const x = 300 + i * 420; arrow(x, -40, x + 60, 800, fade(l, i * 0.2), '#fff2c0', 10); }
      for (let i = 0; i < 4; i++) { const x = 400 + i * 420, yy = lerp(800, 420, ease(clamp((l - 1 - i * 0.2) / 1.2))); arrow(x, 800, x - 20, yy, fade(l, 1 + i * 0.2), V.o0, 10); xmark(x - 20, 380, 30, fade(l, 2.4)); }
      label('heat trapped', W / 2, 160, 54, fade(l, 2.4), V.o1, P.white); }, 'c'],
    [S(9), (l, u) => { space(u); sunDisk(160, H / 2, 120); circ(560, H / 2, 40, '#a8a0a0'); txt('MERCURY', 560, H / 2 + 100, 36); txt('~170 °C avg', 560, H / 2 + 150, 30, { w: 600 }); venusBall(1000, H / 2, 70, u); txt('VENUS', 1000, H / 2 + 130, 36, { col: V.y1 }); txt('~465 °C', 1000, H / 2 + 180, 40, { col: V.o0 }); label('HOTTEST PLANET', 1500, H / 2, 54, pop(l, 1.2), V.o0, P.white); }, 'w'],
  ]);
},
// =====================================================================
surface(u, S) {
  shots(u, [
    [0, (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(800, u); const y = lerp(300, 700, ease(clamp(l / 1.6))); diver(W / 2, y, 1, u, { heat: 0.8 }); if (l > 1.6) { save(); alpha(clamp(1 - (l - 1.6))); ell(W / 2, 800, 260 * (l - 1.2), 40, 'rgba(255,220,180,0.5)'); restore(); } hud(Math.max(0, 2 - l * 1.25)); }],
    [S(1), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(760, u); shield(1500, 770, 500, 160, u); diver(700, 640, 1, u, { heat: 0.8, wave: true }); txt('WELCOME TO VENUS', W / 2, 200, 100, { s: pop(l, 0.2) }); hud(0); }, 'c'],
    [S(2), (l, u) => { flatBG('#4a1a10', '#1a0806'); thermo(700, 650, ease(clamp(l / 2)) * 0.95, '465 °C'); txt('≈', 1250, 520, 120, { col: V.o0 }); txt('OVEN × 2', 1350, 650, 70, { a: fade(l, 1.5), w: 900 }); }, 'c'],
    [S(3), (l, u) => { flatBG('#4a1a10', '#1a0806'); const m = ease(clamp(l / 2.5)); rr(660, 400, 600, 150, 20, '#8b93a8'); txt('Pb', 960, 475, 80, { col: '#3b3a66', shadow: false }); for (let i = 0; i < 6; i++) rr(690 + i * 95, 540, 50, 20 + m * (80 + (i * 53) % 90), 25, '#8b93a8'); glow(960, 480, 400, 'rgba(255,120,40,0.4)', m); label('lead melts at ~327 °C', W / 2, 860, 48, fade(l, 1), P.white, P.ink); }, 'c'],
    [S(4), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(800, u); const p = ease(clamp(l / 2)); dial(W / 2, 480, 260, p, 'PRESSURE', `${(p * 92).toFixed(0)} ×`, V.o1); }, 'w'],
    [S(5), (l, u) => { const k = ease(clamp(l / 3)); flatBG(`hsl(205,70%,${lerp(45, 8, k)}%)`, '#020818'); for (let i = 0; i < 40; i++) { const r = rng(i); save(); alpha(0.4); circ(r() * W, (r() * H - l * 80 + H) % H, 4 + r() * 6, '#9fd8ff'); restore(); } diver(W / 2, 520, 1, u, { beacon: true }); ln(1600, 100, 1600, 100 + 800 * k, P.white, 5); txt(`${(k * 900).toFixed(0)} m`, 1640, 100 + 800 * k, 54, { align: 'left' }); label('like ~900 m under the sea', W / 2, 880, 48, fade(l, 1.4), P.cyan, P.ink); }, 'c'],
    [S(6), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(800, u); windLines(u, 0.4, 'rgba(255,220,180,0.5)', 0.15); diver(W / 2 + Math.sin(l) * 30, 640, 1, u, { tilt: 0.25 }); for (let i = 0; i < 5; i++) arrow(200, 400 + i * 80, 500, 400 + i * 80, fade(l, 0.4 + i * 0.1), 'rgba(255,240,220,0.8)', 10); label('slow wind… thick air', W / 2, 180, 52, fade(l, 0.5)); }, 'c'],
    [S(7), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(820, u); lander(W / 2, lerp(200, 800, ease(clamp(l / 2))), 0.8, u); }, 'w'],
    [S(8), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(820, u); lander(1300, 820, 0.8, u); label('VENERA 13 · 1982', 560, 300, 56, pop(l, 0.2), V.y0, P.ink); panel(240, 420, 640, 360, () => { venusSky('#f0b070', '#a85a2a'); plains(560, u, '#8a5a40', '#5a3020'); }); }, 'c'],
    [S(9), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(820, u); lander(W / 2, 820, 0.9, u, { hot: ease(clamp(l / 4)) }); const m = Math.floor(clamp(l / 4) * 127); txt(`${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`, W / 2, 200, 120, { col: V.y0 }); label('then: silence', W / 2, 330, 44, fade(l, 4), P.white, P.ink); }, 'c'],
    [S(10), (l, u) => { flatBG('#1d1a4f', '#0d0f2b'); hbars(520, 420, 760, [['VENERA 13', 127, V.o0, '≈ 127 min'], ['ONE MOVIE', 120, P.cyan, '≈ 120 min']], ease(clamp(l / 2)), 127, { bh: 90, gap: 70 }); }, 'w'],
  ]);
},
// =====================================================================
volcano(u, S) {
  shots(u, [
    [0, (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(820, u); for (let i = 0; i < 6; i++) shield(150 + i * 330, 830, 200 + (i % 3) * 60, 60 + (i % 2) * 50, u); diver(W / 2, 640, 0.8, u); }],
    [S(1), (l, u) => { space(u); venusBall(W / 2, H / 2, 420, u); const r = rng(8); const n = Math.floor(lerp(0, 160, ease(clamp(l / 3)))); save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, 420, 0, TAU); ctx.clip(); for (let i = 0; i < n; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 400; circ(W / 2 + Math.cos(a) * d, H / 2 + Math.sin(a) * d, 6, V.o1); } restore(); label('many thousands of volcanoes', W / 2, 880, 50, fade(l, 1)); }, 'c'],
    [S(2), (l, u) => { venusSky('#e98a3a', '#7a2a18'); const k = ease(clamp(l / 2.5)); poly([[300, 900], [760, 900 - 600 * k], [900, 900 - 560 * k], [1500, 900]], V.rock1); poly([[760, 900 - 600 * k], [900, 900 - 560 * k], [1500, 900], [1000, 900]], V.rock2); poly([[1500, 900], [1640, 900 - 480 * k], [1780, 900]], '#cfd6e6'); plains(900, u); txt('MAXWELL MONTES ~11 km', 830, 200, 54, { a: fade(l, 1) }); txt('EVEREST ~8.8 km', 1640, 340, 38, { a: fade(l, 1.6) }); }, 'c'],
    [S(3), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(820, u); shield(W / 2, 830, 650, 260, u); txt('alive?', W / 2, 260, 100, { col: V.y0, a: fade(l, 0.3) }); }, 'c'],
    [S(4), (l, u) => { space(u); save(); ctx.translate(1300, 380); rr(-100, -70, 200, 140, 20, '#c9cde4'); rr(-60, 70, 120, 40, 10, '#8d93b3'); ell(0, -110, 110, 40, '#c9cde4'); restore(); label('MAGELLAN · early 1990s', 1300, 600, 46, fade(l, 0.3)); label('re-checked in 2023', 560, 600, 46, fade(l, 1.4), V.y0, P.ink); venusBall(560, 360, 160, u); }, 'w'],
    [S(5), (l, u) => { flatBG('#1a1414', '#0a0808'); const k = l > 2.2 ? 1 : 0; for (const [x, after] of [[560, 0], [1360, 1]]) { panel(x - 360, 220, 720, 560, () => { ctx.fillStyle = '#3a3a3a'; ctx.fillRect(0, 0, W, H); const r = rng(4); for (let i = 0; i < 400; i++) circ(r() * W, r() * H, 3 + r() * 10, `rgba(${150 + r() * 80 | 0},${150 + r() * 80 | 0},${150 + r() * 80 | 0},0.5)`); ell(W / 2, H / 2, after ? 360 : 220, after ? 280 : 200, '#111'); }); txt(after ? 'LATER' : 'BEFORE', x, 840, 50, { a: after ? fade(l, 1) : 1 }); } arrow(940, 500, 980, 500, fade(l, 0.8), V.y0, 10); label('vent grew in ~8 months', W / 2, 150, 48, fade(l, 1.6), V.o0, P.white); }, 'c'],
    [S(6), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(820, u); shield(W / 2, 830, 600, 240, u, { lava: ease(clamp(l / 1.5)) }); label('fresh lava flows?', W / 2, 200, 56, fade(l, 0.6), V.o0, P.white); }, 'c'],
    [S(7), (l, u) => { shake(l, 5); venusSky('#e98a3a', '#5a1a10'); plains(820, u); shield(W / 2, 830, 700, 300, u, { lava: 1 }); smoke(W / 2, 520, u, 2.2, 'rgba(90,60,50,0.6)'); txt('ERUPTING NOW?', W / 2, 180, 110, { col: V.y0, s: pop(l, 0.2) }); }, 'c'],
  ]);
},
// =====================================================================
twins(u, S) {
  const young = (u, wet) => { venusSky(wet ? '#8fd0ff' : '#ffd38a', wet ? '#e8f6ff' : '#e08a3a'); if (wet) { sea(720, u, '#2aa6d6', '#0a4a7a'); ell(600, 730, 300, 40, '#c9a46a'); } else { plains(720, u, '#c98a4a', '#7a4a2a'); } sunDisk(1500, 200, 70); };
  shots(u, [
    [0, (l, u) => { space(u); earthBall(620, H / 2, 280, u); venusBall(1300, H / 2, 280, u); txt('?', W / 2, H / 2, 200, { col: V.y0, s: pop(l, 0.3) }); }],
    [S(1), (l, u) => { flatBG('#1d1a4f', '#0d0f2b'); const k = ease(clamp(l / 1.5)); venusBall(W / 2 - 300 * k, H / 2, 260, u); venusBall(W / 2 + 300 * k, H / 2, 260, u); txt('1', W / 2 - 300 * k, H / 2, 160, { col: P.cyan, a: k }); txt('2', W / 2 + 300 * k, H / 2, 160, { col: V.o0, a: k }); }, 'c'],
    [S(2), (l, u) => { young(u, true); txt('VERSION 1', W / 2, 180, 110, { col: P.white, s: pop(l, 0.1) }); }, 'w'],
    [S(3), (l, u) => { young(u, true); clouds(u * 6, 120, 'rgba(255,255,255,0.7)', 3); }, 'c'],
    [S(4), (l, u) => { young(u, true); label('shallow oceans?', W / 2, 200, 56, fade(l, 0.4), P.cyan, P.ink); label('maybe billions of years', W / 2, 310, 44, fade(l, 1.6), P.white, P.ink); label('climate models', W / 2, 880, 36, fade(l, 2.5), '#2d2a6e', P.white); }, 'c'],
    [S(5), (l, u) => { young(u, true); txt('…then it tipped', W / 2, 200, 90, { col: V.o0, a: fade(l, 0.3) }); }, 'c'],
    [S(6), (l, u) => { const k = ease(clamp(l / 5)); venusSky(`hsl(${lerp(205, 25, k)},80%,${lerp(75, 50, k)}%)`, `hsl(${lerp(200, 15, k)},70%,${lerp(90, 30, k)}%)`); if (k < 0.8) { save(); alpha(1 - k / 0.8); sea(720 + 200 * k, u, '#2aa6d6', '#0a4a7a'); restore(); } plains(800 + 100 * (1 - k), u); shield(1300, 820, 400, 200, u, { lava: k }); for (let i = 0; i < Math.floor(k * 30); i++) { const r = rng(i); co2(r() * W, 100 + r() * 500, 0.7, u, i); } thermo(260, 700, k * 0.95, ''); }, 'c'],
    [S(7), (l, u) => { young(u, true); txt('life?', W / 2, 300, 120, { col: P.green, s: pop(l, 0.2) }); label('if this version is right', W / 2, 880, 40, fade(l, 0.8)); }, 'c'],
    [S(8), (l, u) => { young(u, false); txt('VERSION 2', W / 2, 180, 110, { col: P.white, s: pop(l, 0.1) }); }, 'w'],
    [S(9), (l, u) => { young(u, false); xmark(600, 700, 90, fade(l, 0.4)); label('no oceans at all', W / 2, 300, 56, fade(l, 0.4), V.o0, P.white); }, 'c'],
    [S(10), (l, u) => { venusSky('#2a1a40', '#5a2a3a'); plains(760, u, '#7a4a3a', '#3a1a14'); cloudBank(200, u, 'rgba(255,214,120,0.6)', 20, 2, 1.6); for (let i = 0; i < 4; i++) { const x = 400 + i * 360, yy = lerp(740, 300, ease(clamp((l - i * 0.2) / 1.5))); arrow(x, 740, x, yy, fade(l, i * 0.2), V.o0, 10); } label('2021 study: heat trapped at night', W / 2, 880, 46, fade(l, 0.8)); }, 'c'],
    [S(11), (l, u) => { venusSky('#e98a3a', '#7a2a18'); plains(820, u); shield(W / 2, 830, 520, 220, u, { lava: 0.6 }); for (let i = 0; i < 8; i++) { const k = ((l * 0.4 + i / 8) % 1); save(); alpha(1 - k); circ(W / 2 + Math.sin(i * 2) * 60, 600 - k * 420, 30 + 40 * k, '#cfc6b8'); restore(); } label('volcanic gases look DRY', W / 2, 160, 54, fade(l, 1), V.y0, P.ink); label('2024 study', W / 2, 260, 36, fade(l, 1.6)); }, 'c'],
    [S(12), (l, u) => { young(u, false); txt('A DESERT FROM DAY ONE?', W / 2, 220, 90, { col: V.o1, s: pop(l, 0.2) }); }, 'c'],
    [S(13), (l, u) => { split(l, () => young(u, true), () => young(u, false)); txt('1', 490, 240, 120, { col: P.white }); txt('2', 1430, 240, 120, { col: P.white }); txt('?', W / 2, H / 2 + 40, 200, { col: V.y0, s: pop(l, 0.3) }); }, 'w'],
    [S(14), (l, u) => { split(l, () => young(u, true), () => young(u, false)); label("WE DON'T KNOW YET", W / 2, H / 2 + 40, 70, pop(l, 0.2), V.y0, P.ink); }],
    [S(15), (l, u) => { flatBG('#1d1a4f', '#0d0f2b'); check(W / 2 - 360, 420, 60, fade(l, 0.2)); txt('serious ideas', W / 2 + 40, 420, 64, { a: fade(l, 0.2) }); txt('evidence still coming in', W / 2, 620, 60, { col: V.y1, a: fade(l, 1) }); }, 'c'],
  ]);
},
// =====================================================================
end(u, S) {
  shots(u, [
    [0, (l, u) => { space(u); venusBall(W / 2, 1300, 900, u); save(); ctx.translate(lerp(-200, 900, eout(l / 4)), 380); rr(-120, -60, 240, 120, 20, '#c9cde4'); rr(-330, -30, 200, 60, 10, '#3e5fbf'); rr(130, -30, 200, 60, 10, '#3e5fbf'); restore(); label('new missions planned', W / 2, 140, 52, fade(l, 0.5)); }],
    [S(1), (l, u) => { split(l, () => { venusSky('#8fd0ff', '#e8f6ff'); sea(720, u, '#2aa6d6', '#0a4a7a'); }, () => { venusSky('#ffd38a', '#e08a3a'); plains(720, u, '#c98a4a', '#7a4a2a'); }); txt('?', W / 2, H / 2 + 40, 200, { col: V.y0 }); }, 'c'],
    [S(2), (l, u) => { space(u); earthBall(W / 2, H / 2, 300, u); }, 'c'],
    [S(3), (l, u) => { space(u); const k = ease(clamp(l / 3)); earthBall(W / 2 - 340 * k, H / 2, 280, u); venusBall(W / 2 + 340 * k, H / 2, 280, u); label('PARADISE', W / 2 - 340, 900, 54, fade(l, 2), P.green, P.ink); label('OVEN', W / 2 + 340, 900, 54, fade(l, 2.6), V.o0, P.white); }, 'c'],
    [S(4), (l, u) => { space(u); sunDisk(W / 2, H / 2, 60, 1, '#ffe8b0'); const a = l * 0.4; circ(W / 2 + Math.cos(a) * 380, H / 2 + Math.sin(a) * 160, 50, '#7aa0c0'); txt('EARTH?', W / 2 - 300, 820, 80, { col: P.cyan, a: fade(l, 1) }); txt('or VENUS?', W / 2 + 300, 820, 80, { col: V.o0, a: fade(l, 1.6) }); }, 'c'],
    [S(5), (l, u) => { space(u); venusBall(W / 2, H / 2 + 80, 300, u); diver(W / 2 + 330, 360, 0.9, u, { wave: true }); txt('WHICH WORLD NEXT?', W / 2, 160, 90, { col: V.y0, s: pop(l, 0.2) }); label('SUBSCRIBE', W / 2, 870, 60, pop(l, 1.2), P.lava0, P.white); }, 'c'],
  ]);
},
};
