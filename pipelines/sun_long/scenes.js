// ---------- Sun long: PAPER CUT-OUT look (layered hand-cut paper, soft drop shadows, warm inks), "torn page" transition (original art) ----------
const K = { night: '#16122e', night2: '#2a1f4f', cream: '#fdf0d5', paper: '#f6e7c8', y: '#ffc93c', o: '#ff8c32', r: '#e8453c', dr: '#a3242a', deep: '#6b1530',
  teal: '#2a9d8f', blue: '#3a6ea5', ink: '#1b1530', plum: '#5b2a6e', white: '#fffaf0' };
const CX = W / 2, CY = 470;
// ---------- paper helpers ----------
let FIB = null;
function fibrePat() { if (FIB) return FIB; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = rng(91);
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '0,0,0'},${0.03 + r() * 0.05})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 2, 1 + r() * 2); }
  for (let i = 0; i < 40; i++) { g.strokeStyle = `rgba(255,255,255,${0.03 + r() * 0.04})`; g.lineWidth = 1; g.beginPath(); const x = r() * 256, y = r() * 256; g.moveTo(x, y); g.quadraticCurveTo(x + r() * 30, y + r() * 30, x + r() * 60 - 30, y + r() * 60 - 30); g.stroke(); }
  FIB = ctx.createPattern(c, 'repeat'); return FIB; }
function fibre(a = 1) { save(); alpha(a); ctx.fillStyle = fibrePat(); ctx.fillRect(-300, -300, W + 600, H + 600); restore(); }
function bg(top = K.night, bot = K.night2) { ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [1, bot]]); ctx.fillRect(-300, -300, W + 600, H + 600); fibre(); }
function stars(u, n = 80) { const r = rng(12); for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, s = 2 + r() * 4; save(); alpha(0.4 + 0.4 * Math.sin(u * 1.5 + i)); poly([[x, y - s], [x + s * 0.35, y], [x, y + s], [x - s * 0.35, y]], K.cream); restore(); } }
// a wobbly hand-cut circle path
function cutPath(x, y, r, seed = 1, wob = 0.02) { const rr_ = rng(seed); ctx.beginPath(); const n = 48; for (let i = 0; i <= n; i++) { const a = i / n * TAU, k = 1 + (rr_() - 0.5) * wob * 2; const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); }
function disc(x, y, r, col, seed = 1, sh = 1, wob = 0.02) { if (sh) { save(); ctx.translate(r * 0.03 + 6, r * 0.04 + 8); cutPath(x, y, r, seed, wob); fill('rgba(10,5,20,0.35)'); restore(); } cutPath(x, y, r, seed, wob); fill(col); save(); cutPath(x, y, r, seed, wob); ctx.clip(); fibre(0.8); restore(); }
function card(x, y, w, h, col, a = 1) { if (a <= 0) return; save(); alpha(a); rr(x + 8, y + 10, w, h, 10, 'rgba(10,5,20,0.35)'); rr(x, y, w, h, 10, col); save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.clip(); fibre(0.8); restore(); restore(); }
function chip(s, x, y, size, a = 1, bg_ = K.cream, col = K.ink) { if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(a); ctx.scale(k, k); ctx.rotate(-0.02); ctx.font = `900 ${size}px Montserrat`; const w = ctx.measureText(s).width + size * 1.1;
  rr(-w / 2 + 6, -size * 0.75 + 8, w, size * 1.5, 8, 'rgba(10,5,20,0.35)'); rr(-w / 2, -size * 0.75, w, size * 1.5, 8, bg_); txt(s, 0, 2, size, { w: 900, col, shadow: false }); restore(); }
function big(s, x, y, size, a = 1, col = K.y) { if (a <= 0) return; save(); alpha(clamp(a * 2)); const k = 0.8 + 0.2 * eob(a); txt(s, x + 6, y + 8, size * k, { w: 900, col: 'rgba(10,5,20,0.45)', shadow: false }); txt(s, x, y, size * k, { w: 900, col, shadow: false }); restore(); }
// ---------- transition: 't' = torn paper page slides down over the old shot, 'c' = cut ----------
function tornEdge(y, seed) { const r = rng(seed); ctx.lineTo(W + 300, y); for (let x = W + 300; x >= -300; x -= 40) ctx.lineTo(x, y + (r() - 0.5) * 40); }
function shots(u, list) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + (list[i][3] ?? 0.008) * l; cam(z); list[i][1](l, u); restore(); };
  const t0 = list[k][0], tr = list[k][2] || 't', d = 0.65;
  if (k > 0 && tr === 't' && u - t0 < d) {
    run(k - 1, u - list[k - 1][0]); const e = ease((u - t0) / d), y = lerp(-60, H + 80, e);
    save(); ctx.beginPath(); ctx.moveTo(-300, -300); ctx.lineTo(W + 300, -300); tornEdge(y, k * 7); ctx.closePath(); ctx.clip(); run(k, u - t0); restore();
    save(); ctx.beginPath(); ctx.moveTo(-300, y - 4); tornEdge(y, k * 7); ctx.strokeStyle = K.cream; ctx.lineWidth = 14; ctx.stroke(); restore();
  } else run(k, u - t0);
}
// ---------- the Sun, in paper layers ----------
function flames(x, y, r, u, col, n = 22, len = 0.14, seed = 3) { const rr_ = rng(seed); ctx.beginPath(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * TAU + u * 0.05, out = i % 2 ? 1 : 1 + len * (0.6 + 0.8 * rr_()) * (1 + 0.25 * Math.sin(u * 3 + i));
  const px = x + Math.cos(a) * r * out, py = y + Math.sin(a) * r * out; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); fill(col); }
function sun(x, y, r, u, o = {}) { glow(x, y, r * 2, 'rgba(255,150,50,0.45)'); if (o.corona !== false) { save(); alpha(0.92); flames(x, y, r * 1.18, u, '#ff9f1c', 18, 0.35, 5); restore(); }
  flames(x, y, r * 1.02, u, K.o, 26, 0.12, 9); disc(x, y, r, K.y, 4, 1, 0.015); save(); cutPath(x, y, r, 4, 0.015); ctx.clip();
  const R2 = rng(8); for (let i = 0; i < 24; i++) { const a = R2() * TAU, d = R2() * r * 0.9; circ(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.05 + R2() * 0.08), 'rgba(255,140,50,0.35)'); }
  if (o.spots) { circ(x + r * 0.3, y - r * 0.2, r * 0.07, K.deep); circ(x + r * 0.4, y - r * 0.15, r * 0.04, K.deep); circ(x - r * 0.35, y + r * 0.3, r * 0.05, K.deep); }
  restore(); if (o.face !== false && r < 400) { } }
function planetP(x, y, r, col, seed = 2, band) { disc(x, y, r, col, seed, 1); if (band) { save(); cutPath(x, y, r, seed); ctx.clip(); rr(x - r, y - r * 0.15, r * 2, r * 0.3, 0, band); restore(); } }
function earthP(x, y, r) { disc(x, y, r, K.blue, 6); save(); cutPath(x, y, r, 6); ctx.clip(); poly([[x - r * 0.6, y - r * 0.3], [x - r * 0.1, y - r * 0.55], [x + r * 0.1, y - r * 0.1], [x - r * 0.3, y + r * 0.2]], K.teal); poly([[x + r * 0.3, y + r * 0.1], [x + r * 0.7, y + r * 0.2], [x + r * 0.4, y + r * 0.6]], K.teal); restore(); }
function probe(x, y, s, rot = 0, hot = 0) { save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ell(-6, 8, 20, 90, 'rgba(10,5,20,0.35)'); ell(-14, 0, 20, 90, hot ? K.o : K.cream); rr(0, -40, 90, 80, 8, '#c9c4d8'); rr(90, -60, 16, 120, 4, K.blue); rr(-6, -4, 12, 8, 2, K.ink); restore(); }
function diver(x, y, s, u, o = {}) { // our bubble-diver mascot, in paper
  save(); ctx.translate(x, y + Math.sin(u * 2.4) * 5); ctx.rotate(Math.sin(u * 1.3) * 0.08 + (o.tilt || 0)); ctx.scale(s, s);
  circ(8, 10, 100, 'rgba(10,5,20,0.3)'); circ(0, 0, 100, 'rgba(255,250,240,0.22)'); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.strokeStyle = K.cream; ctx.lineWidth = 6; ctx.stroke();
  ell(-35, -45, 30, 16, 'rgba(255,255,255,0.45)', -0.6); rr(-30, -10, 60, 75, 26, K.white); rr(-30, 20, 60, 12, 6, K.r); circ(0, -30, 30, K.white); rr(-20, -42, 40, 22, 11, K.ink);
  rr(-48, -2, 18, 50, 9, '#efe6d6'); rr(30, -2, 18, 50, 9, '#efe6d6'); rr(-24, 60, 18, 26, 8, K.plum); rr(6, 60, 18, 26, 8, K.plum);
  rr(-6, -112, 12, 22, 6, '#c9cde4'); circ(0, -116, 9, Math.sin(u * 5) > 0 ? K.y : '#7a5a20'); restore(); }
// ---------- descent HUD (paper strip, top-right) ----------
const LAYERS = [['SPACE', '—', '150 M km'], ['CORONA', '1,000,000+ °C', 'ABOVE SURFACE'], ['SURFACE', '5,500 °C', '0 km'], ['BOILING ZONE', 'UP TO 2,000,000 °C', '0 – 200,000 km'], ['LIGHT MAZE', 'MILLIONS °C', '200,000 – 520,000 km'], ['CORE', '15,000,000 °C', '~700,000 km']];
function hud(i, a = 1) { if (a <= 0) return; const [n, t, d] = LAYERS[i]; save(); alpha(a); card(1500, 40, 380, 300, K.cream);
  txt('LAYER', 1690, 80, 24, { w: 800, col: K.plum, shadow: false }); txt(n, 1690, 125, n.length > 10 ? 36 : 44, { w: 900, col: K.ink, shadow: false });
  txt('TEMPERATURE', 1690, 180, 22, { w: 800, col: K.plum, shadow: false }); txt(t, 1690, 215, t.length > 14 ? 26 : 34, { w: 900, col: K.r, shadow: false });
  txt('DEPTH', 1690, 262, 22, { w: 800, col: K.plum, shadow: false }); txt(d, 1690, 296, d.length > 14 ? 24 : 30, { w: 900, col: K.ink, shadow: false });
  for (let k = 0; k < 6; k++) circ(1530, 70 + k * 48, 9, k <= i ? K.o : 'rgba(27,21,48,0.2)'); restore(); }
// ---------- props ----------
function granules(x0, y0, w, h, u, cs = 120, a = 1) { save(); alpha(a); ctx.beginPath(); ctx.rect(x0, y0, w, h); ctx.clip(); ctx.fillStyle = K.dr; ctx.fillRect(x0, y0, w, h); const r = rng(21);
  for (let y = y0 - cs; y < y0 + h + cs; y += cs) for (let x = x0 - cs; x < x0 + w + cs; x += cs) { const jx = (r() - 0.5) * cs * 0.5, jy = (r() - 0.5) * cs * 0.5, ph = r() * TAU, s = 0.36 + 0.08 * Math.sin(u * 1.2 + ph);
    disc(x + jx + ((y / cs) % 2) * cs * 0.5, y + jy, cs * s, r() < 0.5 ? K.y : K.o, (x * 7 + y) | 0, 0, 0.12); } restore(); }
function campfire(x, y, s, u) { save(); ctx.translate(x, y); ctx.scale(s, s); rr(-90, 20, 180, 26, 12, '#7a4a2a'); rr(-70, 8, 140, 22, 11, '#5a3520'); flames(0, -40, 60, u * 4, K.o, 7, 0.9, 2); flames(0, -30, 36, u * 4, K.y, 6, 0.8, 4); restore(); }
function thermo(x, y, h, p, col = K.r, a = 1) { if (a <= 0) return; save(); alpha(a); rr(x - 18, y - h, 36, h, 18, K.cream); rr(x - 10, y - 10 - (h - 30) * p, 20, (h - 30) * p + 10, 10, col); circ(x, y, 32, col); restore(); }
function eclipse(x, y, r, u, a = 1) { save(); alpha(a); for (let i = 0; i < 3; i++) { save(); alpha(0.35 - i * 0.08); flames(x, y, r * (1.25 + i * 0.25), u * (i + 1), K.cream, 14, 0.5, 11 + i); restore(); } disc(x, y, r, K.ink, 31, 1, 0.005); restore(); }
function dots(x0, y0, w, h, n, u, col = K.cream, sp = 1, seed = 3, rad = 6) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = x0 + ((r() * w + Math.sin(u * sp + i) * 30) % w + w) % w, y = y0 + ((r() * h + Math.cos(u * sp * 0.7 + i) * 30) % h + h) % h; circ(x, y, rad, col); } }
function photonWalk(x0, y0, u, steps, len = 60, seed = 5, col = K.y) { const r = rng(seed); let x = x0, y = y0; ctx.beginPath(); ctx.moveTo(x, y); const n = Math.min(steps, Math.floor(u * 14)); for (let i = 0; i < n; i++) { const a = r() * TAU; x += Math.cos(a) * len; y += Math.sin(a) * len; ctx.lineTo(x, y); }
  ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.stroke(); glow(x, y, 50, 'rgba(255,220,120,0.9)'); circ(x, y, 10, K.white); return [x, y]; }
function convCell(x, y, w, h, u, col) { save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(0, 0, w, h, 0, 0, TAU); ctx.setLineDash([60, 40]); ctx.lineDashOffset = -u * 120; ctx.stroke(); ctx.setLineDash([]); restore(); }
function scale(x, y, s, a = 1) { if (a <= 0) return; save(); alpha(a); ctx.translate(x, y); ctx.scale(s, s); rr(-160, 0, 320, 60, 12, K.cream); rr(-120, 14, 240, 30, 6, K.ink); txt('2,000 kg', 0, 30, 26, { w: 900, col: K.y, shadow: false }); restore(); }
function car(x, y, s) { save(); ctx.translate(x, y); ctx.scale(s, s); rr(-120, -50, 240, 60, 20, K.teal); rr(-70, -95, 130, 50, 18, K.teal); rr(-55, -85, 45, 32, 6, K.cream); rr(0, -85, 45, 32, 6, K.cream); circ(-70, 12, 28, K.ink); circ(70, 12, 28, K.ink); restore(); }
function rope(x0, y0, w, u, amp, col = K.cream) { ctx.beginPath(); for (let x = 0; x <= w; x += 8) { const env = x / w; const yy = y0 + Math.sin(x * 0.02 - u * 6) * amp * (0.4 + env); x ? ctx.lineTo(x0 + x, yy) : ctx.moveTo(x0 + x, yy); } ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); }
function spark(x, y, s, a, col = K.y) { if (a <= 0) return; save(); alpha(a); ctx.translate(x, y); ctx.scale(s * eob(a), s * eob(a)); poly([[0, -40], [10, -10], [40, 0], [10, 10], [0, 40], [-10, 10], [-40, 0], [-10, -10]], col); circ(0, 0, 10, K.white); restore(); }
function calendar(x, y, day, a = 1) { if (a <= 0) return; card(x - 130, y - 110, 260, 220, K.cream, a); save(); alpha(a); rr(x - 130, y - 110, 260, 60, 10, K.r); txt('DAY', x, y - 80, 30, { w: 900, col: K.cream, shadow: false }); txt(String(Math.floor(day)), x, y + 30, 100, { w: 900, col: K.ink, shadow: false }); restore(); }
function flash(l, at, d = 0.5, c = '#fff') { const a = clamp(1 - (l - at) / d); if (l >= at && a > 0) { save(); alpha(a); ctx.fillStyle = c; ctx.fillRect(-300, -300, W + 600, H + 600); restore(); } }
function vcard(x, y, w, h, t, col) { card(x, y, w, h, 'rgba(253,240,213,0.95)'); chip(t, x + w / 2, y, 40, 1, col, K.cream); }
// cut-away slice of the Sun: wedge with all layers, marker at depth f (0 surface .. 1 centre)
function slice(x, y, r, u, f = -1, hi = -1) { bg(); stars(u); const L = [[1.0, K.y], [0.7, K.o], [0.25, K.r]]; save(); ctx.translate(x, y);
  glow(0, 0, r * 1.6, 'rgba(255,150,50,0.35)'); flames(0, 0, r * 1.02, u, K.o, 26, 0.1, 9);
  L.forEach(([k, c], i) => { disc(0, 0, r * k, c, 4 + i, 1, 0.012); if (hi === i) { save(); alpha(0.4 + 0.3 * Math.sin(u * 4)); ctx.beginPath(); ctx.arc(0, 0, r * k, 0, TAU); ctx.strokeStyle = K.white; ctx.lineWidth = 10; ctx.stroke(); restore(); } });
  save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 1.1, -0.9, -0.2); ctx.closePath(); fill(K.night); restore();
  if (f >= 0) { const d = r * (1 - f); diver(Math.cos(-0.55) * d, Math.sin(-0.55) * d, 0.38, u); } restore(); }
// ---------- scenes ----------
const SC = {
  hook(u, S, D) { shots(u, [
    [0, l => { bg(); stars(l); sun(1250, 520, 120 + l * 6, l); earthP(420, 520, 70); diver(560 + l * 14, 520, 0.45, l, { tilt: 0.3 }); big('STEP OFF…', 520, 250, 70, prog(l, 0.4, 0.4), K.cream); }, 'c', 0.01],
    [S(3), l => { bg(); stars(l); sun(CX, 500, 160 + l * 60, l); calendar(330, 480, 1 + l * 9, 1); diver(1500, 640, 0.4, l); }, 't', 0.006],
    [S(5), l => { bg(); stars(l * 4); sun(CX, 500, 420 + l * 40, l); diver(CX, 820 - l * 20, 0.5, l); for (let i = 0; i < 8; i++) ln(CX - 300 + i * 85, 980, CX - 300 + i * 85, 1080 + (l * 400 + i * 50) % 200, 'rgba(253,240,213,0.4)', 6); chip('2,000,000+ KM/H', CX, 220, 56, prog(l, S(6) - S(5), 0.4), K.r, K.cream); }, 't', 0.02],
    [S(7), l => { slice(CX, 520, 380, l, clamp(l / (S(9) - S(7))) * 0.95); chip('NO GROUND', CX - 560, 260, 46, prog(l, 0.3, 0.4)); }, 't', 0.006],
    [S(9), l => { bg(K.plum, K.night); eclipse(CX, 470, 220, l); big('?', CX, 470, 220, pop(l, 0.3), K.y); chip('A REAL PUZZLE', CX, 820, 48, prog(l, 0.8, 0.4), K.y); }, 't', 0.008],
    [S(11), l => { bg(); card(200, 260, 680, 420, K.teal); big('SOLID', 540, 410, 100, 1, K.cream); txt('SCIENCE', 540, 540, 54, { w: 900, col: K.cream, shadow: false }); const a = prog(l, S(12) - S(11), 0.4); card(1040, 260, 680, 420, K.plum, a); if (a > 0) { big('MYSTERY', 1380, 410, 100, a, K.y); txt('STILL OPEN', 1380, 540, 54, { w: 900, col: K.cream, shadow: false, a }); } }, 't', 0.004]]); },
  rules(u, S, D) { shots(u, [
    [0, l => { bg(K.paper, '#ecd6ad'); card(CX - 420, 300, 840, 300, K.r); big('THE RULES', CX, 450, 110, pop(l, 0.1), K.cream); }, 'c', 0.006],
    [S(1), l => { bg(); stars(l); diver(CX, 500, 1.4, l); chip('MAGIC SUIT', CX - 500, 300, 50, prog(l, S(2) - S(1), 0.4)); chip('NOT REAL!', CX + 500, 700, 50, prog(l, S(3) - S(1), 0.4), K.r, K.cream); }, 't', 0.006],
    [S(4), l => { bg(); stars(l); sun(1500, 500, 160, l); earthP(330, 500, 60); const a = prog(l, 0.3, 1.2); ln(410, 500, lerp(410, 1320, a), 500, K.cream, 6); chip('150 MILLION KM', 860, 410, 46, prog(l, 1, 0.4)); }, 't', 0.004],
    [S(6), l => { bg(); stars(l); sun(CX, 480, 120, l); ctx.beginPath(); ctx.ellipse(CX, 480, 420, 340, 0, 0, TAU); ctx.setLineDash([20, 18]); ctx.strokeStyle = 'rgba(253,240,213,0.6)'; ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]); const a = l * 0.5; earthP(CX + Math.cos(a) * 420, 480 + Math.sin(a) * 340, 46);
      arrow(CX + Math.cos(a) * 420, 480 + Math.sin(a) * 340, CX + Math.cos(a) * 420 - Math.sin(a) * 220, 480 + Math.sin(a) * 340 + Math.cos(a) * 180, prog(l, 0.5, 0.6), K.y, 12); chip('MOVING SIDEWAYS', 300, 220, 40, prog(l, S(7) - S(6), 0.4)); }, 't', 0.004],
    [S(8), l => { bg(); stars(l); sun(1450, 480, 140, l); earthP(330, 480, 50); diver(lerp(500, 1200, ease(clamp(l / 3))), 480, 0.4, l); xmark(800, 260, 40, prog(l, 0.3, 0.4)); chip('NO SIDEWAYS SPEED', 800, 160, 40, prog(l, 0.3, 0.4), K.r, K.cream); }, 't', 0.004],
    [S(9), l => { bg(K.paper, '#ecd6ad'); calendar(CX, 450, Math.min(65, 1 + 64 * ease(prog(l, S(10) - S(9), 2))), 1); chip('≈ 65 DAYS', CX, 760, 56, prog(l, S(10) - S(9) + 1.5, 0.4), K.r, K.cream); }, 't', 0.004]]); },
  fall(u, S, D) { shots(u, [
    [0, l => { bg(); stars(l); const p = ease(clamp(l / (S(5)))); sun(CX + 200, 500, 80 + 260 * p * p, l); planetP(lerp(1500, 300, clamp((l - S(2) + 2) / 5)), 760, 34, '#f2d49b', 3); planetP(lerp(1500, 300, clamp((l - S(3) + 2) / 4)), 260, 22, '#b9b0a2', 7);
      diver(500, 470, 0.4, l); calendar(260, 220, 1 + 56 * p, 1); chip('VENUS', 1100, 840, 34, prog(l, S(2), 0.4) * (1 - prog(l, S(3), 0.4))); chip('MERCURY', 1100, 840, 34, prog(l, S(3), 0.4) * (1 - prog(l, S(4) + 1, 0.4))); }, 'c', 0.006],
    [S(5), l => { bg(); stars(l); sun(-150, 500, 520, l); probe(lerp(800, 1100, clamp(l / 12)), 500, 1.6, 0, 1); chip('PARKER SOLAR PROBE', 1100, 230, 48, prog(l, S(6) - S(5), 0.4)); chip('DEC 2024 · 6.1 MILLION KM', 1100, 760, 38, prog(l, S(6) - S(5) + 2, 0.4), K.y); }, 't', 0.006],
    [S(7), l => { bg(K.paper, '#ecd6ad'); card(CX - 520, 240, 1040, 430, K.plum); big('692,000', CX, 400, 140, pop(l, 0.2), K.y); txt('KM/H', CX, 530, 60, { w: 900, col: K.cream, shadow: false }); chip('FASTEST THING WE EVER BUILT', CX, 780, 42, prog(l, S(8) - S(7), 0.4), K.r, K.cream); thermo(1700, 780, 300, prog(l, S(9) - S(7), 1.5), K.r, prog(l, S(9) - S(7), 0.3)); txt('~1,400 °C', 1700, 410, 34, { w: 900, col: K.ink, shadow: false, a: prog(l, S(9) - S(7), 0.4) }); }, 't', 0.004],
    [S(10), l => { bg(); sun(CX, 1300, 900, l); diver(CX, 320 + l * 25, 0.6, l); for (let i = 0; i < 10; i++) { const x = 300 + i * 150; ln(x, 0, x, (l * 900 + i * 90) % 400, 'rgba(253,240,213,0.35)', 6); } }, 't', 0.012],
    [S(11), l => { bg(K.paper, '#ecd6ad'); const bars = [['PARKER PROBE', 692, K.teal], ['YOU', 2200, K.r]]; bars.forEach(([n, v, c], i) => { const a = prog(l, i * (S(12) - S(11)), 0.8); const w = 1300 * v / 2200 * ease(a); const w2 = w * 0.92; card(500, 330 + i * 220, Math.max(10, w2), 140, c, a > 0 ? 1 : 0); txt(n, 470, 400 + i * 220, 40, { w: 900, col: K.ink, align: 'right', shadow: false }); if (a > 0.9) txt(i ? '2,200,000 KM/H' : '692,000 KM/H', 500 + w2 - 30, 400 + i * 220, 40, { w: 900, col: K.cream, align: 'right', shadow: false }); });
      chip('≈ 600 KM EVERY SECOND', CX, 220, 44, prog(l, 0.3, 0.4), K.y); chip('3× FASTER', CX, 830, 52, prog(l, S(12) - S(11) + 2, 0.4), K.r, K.cream); }, 't', 0.004],
    [S(13), l => { bg(K.plum, K.night); flash(l, 0.6, 0.6, K.y); sun(CX, 1400, 1000, l); diver(CX, 500 + l * 60, 0.6, l); }, 't', 0.02]]); hud(0, 1); },
  corona(u, S, D) { shots(u, [
    [0, l => { bg(K.plum, K.night); stars(l); eclipse(CX, 480, 230, l); chip('THE CORONA', CX, 820, 50, prog(l, 0.4, 0.4), K.y); }, 'c', 0.008],
    [S(2), l => { bg(); stars(l); sun(CX, 1750, 1000, l); big('1,000,000+ °C', CX - 150, 230, 104, pop(l, S(3) - S(2)), K.y); chip('CORONA (OUTSIDE)', CX - 150, 340, 36, prog(l, S(3) - S(2) + 0.4, 0.4), K.cream); arrow(CX - 150, 400, CX - 150, 620, prog(l, S(4) - S(2) + 0.3, 0.6), K.cream, 12); chip('SURFACE: 5,500 °C', CX - 150, 760, 60, prog(l, S(4) - S(2), 0.4), K.ink, K.y); }, 't', 0.006],
    [S(5), l => { bg(K.night, K.plum); campfire(CX, 820, 1.6, l); for (let i = 0; i < 3; i++) { const y = 600 - i * 170; thermo(CX + 500, y + 150, 120, 0.2 + i * 0.4, K.r, 1); } diver(CX - 400, lerp(700, 260, ease(clamp(l / 4))), 0.45, l); chip('HOTTER AS YOU LEAVE?!', CX, 160, 46, prog(l, 1, 0.4), K.y); }, 't', 0.006],
    [S(6), l => { bg(K.night, K.night2); dots(200, 150, 1520, 700, 18, l, K.y, 0.6, 3, 9); diver(CX, 480, 1.0, l); chip('SO THIN', CX, 830, 52, prog(l, S(7) - S(6), 0.4)); chip('FEW PARTICLES = LITTLE HEAT', CX, 200, 40, prog(l, S(8) - S(6), 0.4), K.y); probe(1550, 480, 0.8, 0, 1); }, 't', 0.006],
    [S(10), l => { bg(K.plum, K.night); eclipse(CX, 470, 200, l); big('WHY?', CX, 470, 150, pop(l, 0.2), K.y); chip('REMEMBER THIS', CX, 820, 48, prog(l, S(11) - S(10), 0.4), K.r, K.cream); }, 't', 0.008]]); hud(1, prog(u, 0.6, 0.4)); },
  surface(u, S, D) { shots(u, [
    [0, l => { slice(CX, 520, 360, l, 0, 0); chip('PHOTOSPHERE', CX - 560, 300, 44, prog(l, 0.4, 0.4)); chip('WHAT WE SEE', CX - 560, 400, 34, prog(l, S(1), 0.4), K.y); }, 'c', 0.004],
    [S(2), l => { granules(-300, -300, W + 600, H + 600, l, 150); diver(CX, 470, 0.7, l); chip('NOT SOLID · GLOWING GAS', CX, 180, 46, prog(l, 0.3, 0.4)); }, 't', 0.01],
    [S(4), l => { granules(-300, -300, W + 600, H + 600, l * 1.6, 220); chip('GRANULES', CX, 200, 56, prog(l, S(5) - S(4), 0.4)); chip('≈ AS WIDE AS FRANCE · MINUTES', CX, 800, 40, prog(l, S(6) - S(4), 0.4), K.y); }, 't', 0.008],
    [S(7), l => { granules(-300, -300, W + 600, H + 600, l, 130); disc(CX, 470, 220, K.deep, 41, 1, 0.12); disc(CX, 470, 130, '#3a0d1e', 42, 0, 0.12); chip('SUNSPOT', CX, 180, 52, prog(l, 0.3, 0.4)); chip('STILL ~3,500 °C', CX, 780, 46, prog(l, S(8) - S(7), 0.4), K.y); }, 't', 0.006],
    [S(10), l => { bg(K.dr, K.deep); granules(-300, 760, W + 600, 600, l, 120); big('28×', CX - 380, 380, 200, pop(l, 0.2), K.y); txt('EARTH GRAVITY', CX - 380, 540, 44, { w: 900, col: K.cream, shadow: false }); car(CX + 420, 520, 1.3 * eob(prog(l, S(11) - S(10), 0.5))); chip('YOU ≈ A SMALL CAR', CX + 420, 720, 40, prog(l, S(11) - S(10), 0.4)); }, 't', 0.004],
    [S(12), l => { granules(-300, -300, W + 600, H + 600, l, 150); diver(CX, 300 + l * 120, 0.6, l); save(); alpha(clamp(l / 2) * 0.6); ctx.fillStyle = K.dr; ctx.fillRect(-300, -300, W + 600, H + 600); restore(); }, 't', 0.01]]); hud(2, prog(u, 0.6, 0.4)); },
  convection(u, S, D) { shots(u, [
    [0, l => { slice(CX, 520, 360, l, 0.15, 1); chip('CONVECTION ZONE', CX - 560, 300, 40, prog(l, 0.4, 0.4)); chip('200,000 KM DEEP', CX - 560, 400, 36, prog(l, S(1), 0.4), K.y); }, 'c', 0.004],
    [S(2), l => { bg(K.o, K.dr); for (let i = 0; i < 15; i++) { const a = prog(l, 0.2 + i * 0.12, 0.3); if (a > 0) earthP(CX - 700 + i * 100, 480 + Math.sin(i) * 10, 46 * eob(a)); } chip('≈ 15 EARTHS', CX, 760, 56, prog(l, 2, 0.4), K.cream); }, 't', 0.004],
    [S(3), l => { bg(K.o, K.dr); for (let i = 0; i < 4; i++) convCell(320 + i * 430, 480, 190, 300, l * (i % 2 ? -1 : 1), i % 2 ? K.y : K.cream); for (let i = 0; i < 4; i++) { const k = (l * 0.4 + i * 0.25) % 1; circ(320 + i * 430 + 190 * (i % 2 ? -1 : 1), 780 - k * 600, 24, K.y); } chip('BOILING SOUP', CX, 160, 52, prog(l, 0.3, 0.4)); chip('UP · COOL · DOWN', CX, 860, 40, prog(l, S(4) - S(3), 0.4), K.y); }, 't', 0.004],
    [S(6), l => { bg(K.r, K.deep); diver(CX - 300, 300 + l * 40, 0.6, l); thermo(CX + 200, 820, 560, 0.2 + 0.75 * ease(clamp(l / (S(8) - S(6)))), K.y, 1); big('2,000,000 °C', CX + 200, 180, 70, prog(l, S(7) - S(6), 0.4), K.y); }, 't', 0.006],
    [S(8), l => { bg(K.night, K.plum); sun(CX - 300, 520, 300, l); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(CX - 300, 520 - 300, 80 + i * 40, 120 + i * 40 + Math.sin(l * 3 + i) * 20 * (1 + l * 0.2), 0, Math.PI, TAU); ctx.strokeStyle = i % 2 ? K.y : K.cream; ctx.lineWidth = 8; ctx.stroke(); }
      const snap = prog(l, S(10) - S(8), 0.4); if (snap > 0) { flash(l, S(10) - S(8), 0.5, K.y); for (let i = 0; i < 12; i++) spark(CX - 300 + Math.cos(i) * 420 * snap, 200 - Math.abs(Math.sin(i)) * 260 * snap, 0.8, 1 - snap * 0.5); }
      earthP(1600, 640, 60); if (prog(l, S(11) - S(8), 0.5) > 0) { save(); alpha(prog(l, S(11) - S(8), 0.8)); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(1540 + i * 40, 580); ctx.quadraticCurveTo(1560 + i * 40, 520 - i * 10, 1590 + i * 40, 560); ctx.strokeStyle = i % 2 ? K.teal : '#7ef2c8'; ctx.lineWidth = 10; ctx.stroke(); } restore(); }
      chip('MAGNETIC FIELD', CX - 300, 860, 40, prog(l, S(9) - S(8), 0.4)); chip('NORTHERN LIGHTS', 1600, 780, 34, prog(l, S(11) - S(8), 0.4), K.teal, K.cream); }, 't', 0.004]]); hud(3, prog(u, 0.6, 0.4)); },
  radiation(u, S, D) { shots(u, [
    [0, l => { slice(CX, 520, 360, l, 0.45, 2); chip('RADIATIVE ZONE', CX - 560, 300, 40, prog(l, 0.4, 0.4)); chip('STILL · DENSE', CX - 560, 400, 36, prog(l, S(1), 0.4), K.y); }, 'c', 0.004],
    [S(3), l => { bg(K.dr, K.deep); dots(0, 0, W, H, 140, l * 0.2, 'rgba(253,240,213,0.35)', 1, 9, 8); photonWalk(CX, 520, l, 400, 55, 5); chip('LIGHT', CX, 160, 56, prog(l, 0.3, 0.4), K.y); chip('BOUNCE · BOUNCE · BOUNCE', CX, 860, 40, prog(l, S(5) - S(3), 0.4)); }, 't', 0.006],
    [S(7), l => { bg(K.night, K.plum); const r = rng(4); for (let i = 0; i < 220; i++) { const x = 160 + r() * 1600, y = 180 + r() * 680; circ(x, y, 14, i % 3 ? K.plum : K.teal); circ(x, y - 22, 9, i % 3 ? '#8a5aa0' : '#5fd0c0'); } diver(CX + Math.sin(l * 2) * 200, 520 + Math.cos(l * 1.4) * 140, 0.35, l); chip('EYES CLOSED, IN A CROWD', CX, 160, 44, prog(l, 0.4, 0.4), K.y); }, 't', 0.004],
    [S(8), l => { bg(K.paper, '#ecd6ad'); card(CX - 560, 250, 1120, 420, K.plum); big('~170,000', CX, 400, 140, pop(l, S(9) - S(8)), K.y); txt('YEARS (ONE ESTIMATE)', CX, 540, 50, { w: 900, col: K.cream, shadow: false, a: prog(l, S(9) - S(8), 0.4) }); chip('OTHERS: MUCH SHORTER', CX, 790, 44, prog(l, S(10) - S(8), 0.4), K.r, K.cream); }, 't', 0.004],
    [S(11), l => { bg(K.y, K.o); disc(CX, 1500, 900, K.o, 3, 0); for (let i = 0; i < 9; i++) ln(CX - 400 + i * 100, 0, CX - 200 + i * 50, 900, 'rgba(255,250,240,0.5)', 22); diver(CX, 600, 0.9, l); chip('OLDER THAN YOU', CX, 180, 52, prog(l, 0.5, 0.4), K.ink, K.y); }, 't', 0.006]]); hud(4, prog(u, 0.6, 0.4)); },
  core(u, S, D) { shots(u, [
    [0, l => { slice(CX, 520, 360, l, 0.95, 2); chip('THE CORE', CX - 560, 300, 50, prog(l, 0.4, 0.4)); chip('15,000,000 °C', CX - 560, 410, 40, prog(l, S(1), 0.4), K.y); }, 'c', 0.004],
    [S(2), l => { bg(K.deep, '#2a0718'); const sq = 1 - 0.35 * ease(clamp(l / 2)); const r = rng(6); for (let i = 0; i < 80; i++) circ(CX + (r() - 0.5) * 1200 * sq, 470 + (r() - 0.5) * 700 * sq, 14, i % 2 ? K.y : K.o); chip('≈ 150× DENSER THAN WATER', CX, 870, 46, prog(l, 0.4, 0.4), K.cream); }, 't', 0.006],
    [S(3), l => { bg(K.night, K.deep); const t = clamp((l - 0.5) / 2.5), x = lerp(450, CX - 40, ease(t)); circ(x, 470, 60, K.r); circ(W - x, 470, 60, K.r); txt('H', x, 470, 50, { w: 900, col: K.cream, shadow: false }); txt('H', W - x, 470, 50, { w: 900, col: K.cream, shadow: false });
      if (t >= 1) { flash(l, 3, 0.5, K.y); disc(CX, 470, 90, K.y, 7, 1); txt('He', CX, 470, 60, { w: 900, col: K.ink, shadow: false }); for (let i = 0; i < 10; i++) { const k = ((l - 3) * 0.8 + i / 10) % 1; spark(CX + Math.cos(i * 0.63) * (120 + k * 600), 470 + Math.sin(i * 0.63) * (120 + k * 400), 0.6, 1 - k); } }
      chip('NUCLEAR FUSION', CX, 820, 52, prog(l, S(5) - S(3), 0.4), K.y); }, 't', 0.004],
    [S(6), l => { bg(K.paper, '#ecd6ad'); card(CX - 600, 220, 560, 420, K.o); card(CX + 40, 220, 560, 420, K.r, prog(l, S(7) - S(6), 0.3)); big('600', CX - 320, 380, 150, pop(l, 0.3), K.cream); txt('MILLION TONNES / SEC', CX - 320, 520, 32, { w: 900, col: K.ink, shadow: false }); const a = prog(l, S(7) - S(6), 0.4); if (a > 0) { big('4', CX + 320, 380, 150, a, K.y); txt('MILLION T → ENERGY', CX + 320, 520, 32, { w: 900, col: K.cream, shadow: false, a }); } chip('FUELS EVERY DAY ON EARTH', CX, 810, 44, prog(l, S(8) - S(6), 0.4), K.ink, K.y); }, 't', 0.004],
    [S(9), l => { bg(); stars(l); sun(CX, 480, 260, l); chip('4.6 BILLION YEARS', CX - 520, 300, 42, prog(l, 0.3, 0.4), K.y); chip('BILLIONS MORE', CX + 520, 660, 42, prog(l, S(10) - S(9), 0.4)); }, 't', 0.006],
    [S(11), l => { slice(CX, 520, 360, l, 1, 2); chip('YOU MADE IT', CX - 560, 300, 46, prog(l, 0.3, 0.4), K.y); txt('?', CX + 560, 520, 140, { w: 900, col: K.cream, a: prog(l, S(12) - S(11), 0.4) }); }, 't', 0.004]]); hud(5, prog(u, 0.6, 0.4)); },
  versions(u, S, D) { shots(u, [
    [0, l => { bg(K.plum, K.night); eclipse(CX, 470, 210, l); big('WHY SO HOT?', CX, 470, 100, pop(l, 0.2), K.y); chip('NOBODY KNOWS FOR SURE', CX, 820, 46, prog(l, S(1), 0.4), K.r, K.cream); }, 'c', 0.006],
    [S(3), l => { bg(K.night, K.night2); vcard(140, 170, 1640, 700, 'VERSION 1 · WAVES', K.teal); sun(420, 940, 300, l, { corona: false }); for (let i = 0; i < 3; i++) rope(560, 420 + i * 110, 1100, l + i * 0.4, 50 * (0.4 + 0.6 * clamp(l / 3)), i % 2 ? K.teal : K.o);
      chip('SHAKEN FIELD LINES', 1200, 300, 40, prog(l, S(4) - S(3), 0.4), K.y); chip('ENERGY → HEAT', 1300, 780, 40, prog(l, S(5) - S(3), 0.4), K.r, K.cream); }, 't', 0.004],
    [S(6), l => { bg(K.night, K.night2); vcard(140, 170, 1640, 700, 'VERSION 2 · TINY EXPLOSIONS', K.r); sun(CX, 1100, 420, l, { corona: false }); const r = rng(8); for (let i = 0; i < 40; i++) { const t0 = r() * 3, ph = ((l - t0) % 3) / 3; if (l > t0) spark(260 + r() * 1400, 280 + r() * 380, 0.8 + r() * 0.6, Math.max(0, 1 - ph * 2), i % 2 ? K.r : K.o); }
      chip('NANOFLARES · PARKER, 1980s', CX, 300, 40, prog(l, S(7) - S(6), 0.4), K.y); chip('TOGETHER = HOT CORONA', CX, 760, 40, prog(l, S(9) - S(6), 0.4), K.cream); }, 't', 0.004],
    [S(10), l => { bg(); stars(l); sun(-200, 500, 520, l); probe(900, 480, 1.0, 0, 1); ctx.beginPath(); for (let x = 1050; x < 1850; x += 10) { const k = (x - 1050) / 800, z = Math.sin(k * 12 - l * 2); ctx.lineTo(x, 480 + (Math.abs(z) > 0.8 ? -160 * Math.sign(z) : z * 40)); } ctx.strokeStyle = K.y; ctx.lineWidth = 10; ctx.stroke();
      chip('2019 · SWITCHBACKS', 1400, 240, 44, prog(l, 0.5, 0.4)); chip('CLUES FOR BOTH', 1400, 760, 44, prog(l, S(11) - S(10), 0.4), K.teal, K.cream); }, 't', 0.004],
    [S(12), l => { bg(K.paper, '#ecd6ad'); card(200, 270, 680, 380, K.teal); card(1040, 270, 680, 380, K.r); big('WAVES', 540, 460, 90, 1, K.cream); big('FLARES', 1380, 460, 90, 1, K.cream); big('+', CX, 460, 120, pop(l, 0.4), K.ink); chip('THE DATA IS STILL COMING IN', CX, 790, 44, prog(l, S(13) - S(12), 0.4), K.plum, K.cream); }, 't', 0.004]]); },
  end(u, S, D) { shots(u, [
    [0, l => { slice(CX, 520, 360, l, clamp(l / (S(2) - 0.5))); const items = ['2 MONTHS', 'CROWN OF FIRE', 'BOILING SURFACE', 'LIGHT MAZE', 'FUSION CORE']; items.forEach((s, i) => chip(s, 330, 220 + i * 120, 34, prog(l, S(1) + i * 0.9, 0.4), i % 2 ? K.y : K.cream)); }, 'c', 0.003],
    [S(2), l => { bg(K.night, K.night2); vcard(140, 170, 780, 640, 'A', K.teal); vcard(1000, 170, 780, 640, 'B', K.r); for (let i = 0; i < 2; i++) rope(240, 400 + i * 90, 580, l + i * 0.5, 40, i ? K.teal : K.o); const r = rng(5); for (let i = 0; i < 14; i++) spark(1100 + r() * 580, 300 + r() * 300, 0.9, 0.5 + 0.5 * Math.sin(l * 3 + i), i % 2 ? K.r : K.o);
      chip('WAVES', 530, 700, 50, prog(l, S(4) - S(2), 0.4), K.cream); chip('TINY EXPLOSIONS', 1390, 700, 44, prog(l, S(5) - S(2), 0.4), K.cream); diver(CX, 480, 0.5, l); chip('TELL US IN THE COMMENTS', CX, 890, 42, prog(l, S(6) - S(2), 0.4), K.y); }, 't', 0.004],
    [S(7), l => { bg(); stars(l); [['#f2d49b', 3], ['#b9b0a2', 7], ['#e0683a', 5], ['#d7a35b', 9], ['#7fd0e6', 11]].forEach(([c, s], i) => planetP(330 + i * 315, 480 + Math.sin(l * 2 + i) * 16, 80, c, s)); diver(CX, 220, 0.4, l); big('NEXT?', CX, 760, 110, pop(l, 0.3), K.y); }, 't', 0.006]]); },
};
