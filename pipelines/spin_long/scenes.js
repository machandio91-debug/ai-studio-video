// ---------- Spin long: RISOGRAPH print look (paper grain + misregistered ink), clock-hand pie wipe (original art) ----------
const R = { paper: '#f4ecdf', paper2: '#eadcc5', coral: '#ff6f5e', blue: '#2f5fd0', mint: '#3fc1a5', mustard: '#f2b632', ink: '#1e2a4a',
  pink: '#ff9ec4', sea: '#3a7be0', land: '#6cbf7a', sand: '#e9c98f', night: '#17203d', night2: '#2a2f63', red: '#e8473a' };
const CX = W / 2, CY = 470;
let GRAIN = null;
function grainPat() { if (GRAIN) return GRAIN; const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); const r = rng(77);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(30,42,74,0.55)' : 'rgba(255,255,255,0.6)'; g.fillRect(r() * 256, r() * 256, 1 + r() * 1.6, 1 + r() * 1.6); }
  GRAIN = ctx.createPattern(c, 'repeat'); return GRAIN; }
function grain(a = 0.16) { save(); alpha(a); ctx.fillStyle = grainPat(); ctx.fillRect(-300, -300, W + 600, H + 600); restore(); }
// ---------- transitions: 'p' = clock-hand pie wipe, 'c' = cut ----------
function shots(u, list) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + (list[i][3] ?? 0.008) * l; cam(z); list[i][1](l, u); restore(); };
  const t0 = list[k][0], tr = list[k][2] || 'p', d = 0.75;
  if (k > 0 && tr === 'p' && u - t0 < d) {
    run(k - 1, u - list[k - 1][0]); const e = ease((u - t0) / d), a0 = -Math.PI / 2, a1 = a0 + e * TAU;
    save(); ctx.beginPath(); ctx.moveTo(CX, H / 2); ctx.arc(CX, H / 2, 2400, a0, a1); ctx.closePath(); ctx.clip(); run(k, u - t0); restore();
    save(); ctx.translate(CX, H / 2); ctx.rotate(a1); ln(0, 0, 2400, 0, R.mustard, 10); ln(0, 0, 2400, 0, R.ink, 3); restore(); circ(CX, H / 2, 16, R.ink);
  } else run(k, u - t0);
}
// ---------- backgrounds ----------
function paperBG(top = R.paper, bot = R.paper2) { ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [1, bot]]); ctx.fillRect(-300, -300, W + 600, H + 600);
  save(); alpha(0.5); for (let i = 0; i < 7; i++) circ(200 + i * 260, 120 + (i % 3) * 300, 140, 'rgba(255,158,196,0.08)'); restore(); grain(0.12); }
function spaceBG(u, top = R.night, bot = R.night2) { ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [1, bot]]); ctx.fillRect(-300, -300, W + 600, H + 600);
  const r = rng(5); for (let i = 0; i < 110; i++) { const x = r() * W, y = r() * H, s = 1.5 + r() * 2.5; save(); alpha(0.4 + 0.5 * (0.5 + 0.5 * Math.sin(u * (0.7 + r()) + i))); circ(x, y, s, i % 7 ? R.paper : R.mustard); restore(); } grain(0.1); }
// misregistered ink: pink ghost behind the shape
function misreg(fn, dx = 7, dy = 5, col = 'rgba(255,111,94,0.45)') { save(); ctx.translate(dx, dy); ctx.globalCompositeOperation = 'multiply'; fn(col); restore(); fn(null); }
// ---------- hero objects ----------
// Earth seen from the side. flat = flattening 0..0.6, water = ocean pulled to equator 0..1, rot = spin phase
function earth(x, y, r, rot, o = {}) {
  const flat = o.flat || 0, water = o.water || 0, rx = r * (1 + flat * 0.45), ry = r * (1 - flat);
  misreg(c => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); fill(c || R.sea); });
  save(); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.clip();
  // continents scroll sideways = spin
  const blobs = [[0.05, -0.35, 0.3, 0.2], [0.3, 0.15, 0.22, 0.32], [0.55, -0.15, 0.35, 0.22], [0.78, 0.3, 0.16, 0.14], [0.9, -0.55, 0.22, 0.1]];
  for (const [lx, ly, bw, bh] of blobs) for (const off of [-1, 0, 1]) { const cx = x + (((lx + rot) % 1 + off) * 2 - 1) * rx * 1.25; ell(cx, y + ly * ry, bw * rx, bh * ry, R.land); ell(cx + bw * rx * 0.3, y + ly * ry - bh * ry * 0.3, bw * rx * 0.5, bh * ry * 0.5, '#86d28f'); }
  // poles drain: exposed seabed
  if (water > 0) { const cap = ry * 0.5 * water; ell(x, y - ry, rx * 0.9, cap, R.sand); ell(x, y + ry, rx * 0.9, cap, R.sand);
    // equator ocean bulge band
    save(); alpha(0.85); ctx.fillStyle = R.blue; ctx.fillRect(x - rx, y - ry * 0.12 * (1 + water), rx * 2, ry * 0.24 * (1 + water)); restore();
    for (let i = 0; i < 6; i++) { const yy = y + (i - 2.5) * ry * 0.06 * (1 + water); ln(x - rx, yy, x + rx, yy, 'rgba(244,236,223,0.25)', 2); } }
  // night side shading + halftone dots
  ctx.fillStyle = 'rgba(23,32,61,0.38)'; ctx.beginPath(); ctx.ellipse(x + rx * 0.55, y + ry * 0.05, rx * 1.05, ry * 1.1, 0, 0, TAU); ctx.fill();
  restore();
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.strokeStyle = R.ink; ctx.lineWidth = Math.max(4, r * 0.022); ctx.stroke();
  if (o.eq) { save(); ctx.setLineDash([16, 12]); ln(x - rx - 30, y, x + rx + 30, y, R.mustard, 5); restore(); }
}
function spinArcs(x, y, r, u, sp = 1, a = 1) { if (a <= 0) return; save(); alpha(a); for (let i = 0; i < 4; i++) { const s = (u * sp * 1.6 + i / 4) % 1, st = -0.4 + i * 0.5; ctx.beginPath(); ctx.ellipse(x, y, r * 1.25, r * 0.32, 0, st + s * 0.8, st + s * 0.8 + 0.6); ctx.strokeStyle = i % 2 ? R.coral : R.mustard; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke(); } restore(); }
function sunR(x, y, r, u) { glow(x, y, r * 2.2, 'rgba(242,182,50,0.55)'); misreg(c => circ(x, y, r, c || R.mustard)); save(); ctx.translate(x, y); ctx.rotate(u * 0.3); for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); rr(r * 1.15, -7, r * 0.35, 14, 7, R.mustard); } restore(); }
function moonR(x, y, r) { misreg(c => circ(x, y, r, c || '#d9d3c7')); circ(x - r * 0.3, y - r * 0.2, r * 0.18, '#bdb5a6'); circ(x + r * 0.25, y + r * 0.3, r * 0.12, '#bdb5a6'); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = R.ink; ctx.lineWidth = 4; ctx.stroke(); }
function sat(x, y, s, rot = 0, col = R.mint) { save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); rr(-90, -16, 60, 32, 4, R.blue); rr(30, -16, 60, 32, 4, R.blue); for (const k of [-75, -55, 45, 65]) ln(k, -16, k, 16, R.paper, 2); rr(-26, -26, 52, 52, 8, col); ctx.strokeStyle = R.ink; ctx.lineWidth = 4; ctx.strokeRect(-26, -26, 52, 52); ln(0, -26, 0, -50, R.ink, 4); circ(0, -54, 7, R.coral); restore(); }
function city(x, gy, s, col = R.ink) { const r = rng(x | 0); for (let i = 0; i < 7; i++) { const w = (26 + r() * 30) * s, h = (50 + r() * 140) * s; rr(x + (i - 3.5) * 40 * s, gy - h, w, h, 4, col); for (let k = 1; k < h / (24 * s); k++) rr(x + (i - 3.5) * 40 * s + 6 * s, gy - h + k * 22 * s, 8 * s, 8 * s, 2, R.mustard); } }
function waves(y, u, col = R.blue, amp = 18, sp = 1) { ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.012 + u * 2 * sp) * amp + Math.sin(x * 0.031 - u * 3) * amp * 0.3); ctx.lineTo(W + 300, H + 300); ctx.closePath(); fill(col);
  save(); alpha(0.4); for (let i = 0; i < 10; i++) { const xx = ((i * 230 + u * 80 * sp) % (W + 200)) - 100; ln(xx, y + 40 + (i % 3) * 40, xx + 70, y + 40 + (i % 3) * 40, R.paper, 4); } restore(); }
function windBands(u, n, a = 1, sp = 1) { if (a <= 0) return; save(); alpha(a); const bh = H / n; for (let i = 0; i < n; i++) { const dir = i % 2 ? 1 : -1, y = bh * (i + 0.5);
  for (let k = 0; k < 7; k++) { const x = ((k * 330 + dir * u * 260 * sp) % (W + 400) + W + 400) % (W + 400) - 200; arrow(x, y, x + dir * 150, y, 1, i % 2 ? R.coral : R.paper, 8); } } restore(); }
function jupMini(x, y, r, u) { misreg(c => circ(x, y, r, c || R.sand)); save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); const cols = [R.sand, R.coral, R.paper, '#c98a5b', R.sand, R.coral, R.paper, '#c98a5b']; for (let i = 0; i < 8; i++) { ctx.fillStyle = cols[i]; ctx.fillRect(x - r, y - r + i * r / 4, 2 * r, r / 4 + 1); } restore(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = R.ink; ctx.lineWidth = 5; ctx.stroke(); }
function diver(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y + Math.sin(u * 2.4) * 5); ctx.rotate(Math.sin(u * 1.3) * 0.08 + (o.tilt || 0)); ctx.scale(s, s);
  circ(0, 0, 100, 'rgba(255,255,255,0.25)'); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.strokeStyle = R.ink; ctx.lineWidth = 6; ctx.stroke();
  ell(-35, -45, 30, 16, 'rgba(255,255,255,0.5)', -0.6); rr(-30, -10, 60, 75, 26, '#fffaf2'); rr(-30, 20, 60, 12, 6, R.coral);
  circ(0, -30, 30, '#fffaf2'); rr(-20, -42, 40, 22, 11, R.ink); ell(-6, -36, 8, 4, 'rgba(255,255,255,0.6)');
  rr(-48, -2, 18, 50, 9, '#efe6d6'); rr(30, -2, 18, 50, 9, '#efe6d6'); rr(-24, 60, 18, 26, 8, R.blue); rr(6, 60, 18, 26, 8, R.blue);
  rr(-6, -112, 12, 22, 6, '#c9cde4'); circ(0, -116, 9, Math.sin(u * 5) > 0 ? R.mustard : '#7a5a20'); restore();
}
// ---------- data visuals (top-right riso HUD) ----------
function hud(hours, kmh, weight, a = 1) { if (a <= 0) return; save(); alpha(a);
  const x = 1500, y = 40; rr(x, y, 380, 330, 18, 'rgba(244,236,223,0.92)'); ctx.strokeStyle = R.ink; ctx.lineWidth = 4; ctx.strokeRect(x + 8, y + 8, 364, 314);
  // clock dial: wedge = one day
  const cx = x + 95, cy = y + 110, r = 70; circ(cx, cy, r, '#fff'); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(hours / 24)); ctx.closePath(); fill(R.coral);
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.strokeStyle = R.ink; ctx.lineWidth = 4; ctx.stroke(); for (let i = 0; i < 12; i++) { const g = i / 12 * TAU; ln(cx + Math.cos(g) * r * 0.82, cy + Math.sin(g) * r * 0.82, cx + Math.cos(g) * r, cy + Math.sin(g) * r, R.ink, 3); }
  txt('ONE DAY', x + 270, y + 70, 22, { w: 800, col: R.ink, shadow: false }); txt(hours, x + 270, y + 120, 44, { w: 900, col: R.coral, shadow: false });
  txt('EQUATOR SPEED', x + 190, y + 210, 22, { w: 800, col: R.ink, shadow: false }); txt(kmh, x + 190, y + 250, 38, { w: 900, col: R.blue, shadow: false });
  txt('YOUR WEIGHT', x + 110, y + 296, 18, { w: 800, col: R.ink, shadow: false }); rr(x + 190, y + 284, 160, 24, 12, R.paper2); rr(x + 190, y + 284, 160 * clamp(weight), 24, 12, R.mint); restore(); }
function bigNum(s, x, y, size, a = 1, col = R.coral) { if (a <= 0) return; save(); alpha(clamp(a * 2)); const k = 0.8 + 0.2 * eob(a); txt(s, x + 6, y + 5, size * k, { w: 900, col: 'rgba(47,95,208,0.5)', shadow: false }); txt(s, x, y, size * k, { w: 900, col, shadow: false }); restore(); }
function tag(s, x, y, size, a, bg = R.mustard, col = R.ink) { label(s, x, y, size, a, bg, col); }
function stepCard(n, title, l, col) { paperBG(); const k = pop(l, 0.1, 0.5); bigNum('STEP ' + n, CX, 330, 150, k, col); tag(title, CX, 520, 70, prog(l, 0.5, 0.4), R.ink, R.paper); }
function flash(l, at, d = 0.5, c = '#fff') { const a = clamp(1 - (l - at) / d); if (l >= at && a > 0) { save(); alpha(a); ctx.fillStyle = c; ctx.fillRect(-300, -300, W + 600, H + 600); restore(); } }
function gaugeCurve(x, y, w, h, p, a = 1) { // push vs speed: y = x^2
  if (a <= 0) return; save(); alpha(a); rr(x, y, w, h, 14, 'rgba(255,255,255,0.85)'); ctx.strokeStyle = R.ink; ctx.lineWidth = 4; ctx.strokeRect(x + 6, y + 6, w - 12, h - 12);
  ln(x + 60, y + h - 50, x + w - 30, y + h - 50, R.ink, 4); ln(x + 60, y + h - 50, x + 60, y + 30, R.ink, 4);
  ctx.beginPath(); const N = 40; for (let i = 0; i <= N * clamp(p); i++) { const f = i / N, px = x + 60 + f * (w - 100), py = y + h - 50 - f * f * (h - 90); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = R.coral; ctx.lineWidth = 10; ctx.stroke();
  txt('SPIN SPEED →', x + w / 2 + 20, y + h - 22, 24, { w: 800, col: R.ink, shadow: false }); txt('PUSH', x + 40, y + 50, 24, { w: 800, col: R.ink, shadow: false, rot: -Math.PI / 2 }); restore(); }
// ---------- scenes ----------
const SC = {
  hook(u, S, D) { shots(u, [
    [0, l => { paperBG(); earth(CX, 1450, 820, l * 0.02, { eq: true }); spinArcs(CX, 1450, 820, l, 1.5 + l * 0.3); diver(CX, 560 - 60 * ease(prog(l, S(1), 3)), 0.9, l, { tilt: 0.1 }); tag('YOU, ON THE EQUATOR', CX, 160, 46, prog(l, 0.2, 0.4)); bigNum(Math.round(1670 + 420 * l * l).toLocaleString('en-US') + ' KM/H', 1480, 330, 80, 1, R.coral); txt('AND RISING', 1480, 410, 30, { w: 900, col: R.ink, shadow: false }); }, 'c', 0.01],
    [S(2), l => { paperBG('#dff0f2', '#bfe1ea'); waves(lerp(900, 640, ease(prog(l, 0, 3))), l, R.sea, 26, 1.4); city(CX, 980, 1.2); tag('THE OCEAN RISES', CX, 160, 46, prog(l, 0.3, 0.4), R.blue, R.paper); }, 'p', 0.01],
    [S(3), l => { const f = clamp(l / 4); paperBG('#ffe3c8', '#ffc9a8'); const a = -Math.PI + f * Math.PI * 2.2; sunR(CX + Math.cos(a) * 760, 880 + Math.sin(a) * 620, 90, l); hills(900, R.mint, 30, 2); hills(960, '#2fa58b', 24, 5); tag('SUNSET BEFORE LUNCH', CX, 160, 46, prog(l, 0.3, 0.4)); }, 'p', 0.01],
    [S(5), l => { spaceBG(l); earth(CX - 200, CY + 30, 300, l * 0.6, { flat: 0.25 * ease(prog(l, 0, 6)), water: 0.6 * ease(prog(l, 0, 6)) }); spinArcs(CX - 200, CY + 30, 300, l, 2); diver(CX + 420, 300 - l * 30, 0.7, l, { tilt: 0.6 }); }, 'p', 0.01],
    [S(6), l => { paperBG(); const qs = ['OCEANS MOVE?', 'SATELLITES FAIL?', 'REAL DAY LENGTH?']; qs.forEach((q, i) => { const k = prog(l, (S(7 + i) - S(6)), 0.4); misreg(c => rr(240 + i * 500, 380, 440, 260, 24, c || [R.blue, R.mint, R.coral][i])); txt(q, 460 + i * 500, 510, 38, { w: 900, col: R.paper, a: k, shadow: false }); txt(String(i + 1), 460 + i * 500, 300, 90, { w: 900, col: R.ink, a: k, shadow: false }); }); tag('STILL DEBATED', 1460, 720, 40, prog(l, S(10) - S(6), 0.4), R.ink, R.paper); }, 'p', 0.004],
    [S(11), l => { spaceBG(l); earth(CX, CY + 40, 340, l * 0.3 + l * l * 0.05, {}); spinArcs(CX, CY + 40, 340, l, 1 + l); txt('FASTER', CX, 880, 90, { w: 900, col: R.mustard, a: prog(l, 0.4, 0.3) }); }, 'p', 0.012]]); },
  rules(u, S, D) { shots(u, [
    [0, l => { paperBG(); txt('THE RULES', CX, CY - 40, 150 * (0.85 + 0.15 * pop(l, 0.05)), { w: 900, col: R.ink }); }, 'c', 0.01],
    [S(1), l => { spaceBG(l); earth(CX - 260, CY + 40, 330, l * 0.04, { eq: true }); hud('24 h', '1,670 KM/H', 1, prog(l, 0.5, 0.5)); diver(CX - 260, CY + 40 - 330 - 70, 0.6, l); tag('YOU', CX - 260, CY - 420, 30, prog(l, 0.8, 0.4)); }, 'p', 0.008],
    [S(3), l => { paperBG(); earth(CX, CY + 40, 330, l * 0.04, { flat: 0.08 }); ln(CX - 330 * 1.04, CY + 40, CX - 330 * 1.04 - 140, CY + 40, R.coral, 6); ln(CX, CY + 40 - 330 * 0.92, CX, CY + 40 - 330 * 0.92 - 120, R.blue, 6);
      tag('+21 KM AT THE EQUATOR', CX - 420, CY + 120, 38, prog(l, S(4) - S(3) + 2, 0.4), R.coral, R.paper); tag('−⅓ % WEIGHT', CX + 420, CY - 300, 38, prog(l, S(5) - S(3) + 1, 0.4), R.mint, R.ink); }, 'p', 0.008],
    [S(6), l => { spaceBG(l); earth(CX - 300, CY + 40, 250, l * 0.03); moonR(CX + 450, CY - 50, 90); for (let i = 0; i < 3; i++) arrow(CX + 300, CY - 30 + i * 40, CX - 20, CY - 30 + i * 40, prog(l, S(7) - S(6) + 0.3 + i * 0.2, 0.5), R.coral, 8);
      bigNum('+1.8 ms', CX + 450, 760, 80, prog(l, S(8) - S(6) + 2.5, 0.5), R.mustard); txt('PER CENTURY', CX + 450, 840, 30, { w: 800, a: prog(l, S(8) - S(6) + 2.5, 0.5) }); }, 'p', 0.008],
    [S(9), l => { paperBG(); tag('THOUGHT EXPERIMENT', CX, 330, 60, prog(l, 0.2, 0.4), R.ink, R.paper); check(CX - 300, 560, 50, prog(l, S(10) - S(9), 0.4)); txt('REAL PHYSICS', CX + 60, 560, 64, { w: 900, col: R.ink, a: prog(l, S(10) - S(9), 0.4), shadow: false }); }, 'p', 0.006],
    [S(11), l => { paperBG(); gaugeCurve(220, 140, 900, 700, prog(l, 0.5, 4)); bigNum('2× SPIN', 1450, 330, 90, prog(l, S(12) - S(11), 0.5), R.blue); bigNum('4× PUSH', 1450, 520, 110, prog(l, S(12) - S(11) + 1.5, 0.5), R.coral); }, 'p', 0.006]]); },
  h22(u, S, D) { const hd = () => hud('22 h', '1,820 KM/H', 0.997, prog(u, S(3), 0.5) * (u < S(11) ? 1 : 0)); shots(u, [
    [0, l => stepCard(1, '22-HOUR DAY', l, R.blue), 'c', 0.01],
    [S(3), l => { paperBG('#fff4e2', '#f6dfc0'); circ(CX - 300, CY, 230, '#fff'); ctx.strokeStyle = R.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(CX - 300, CY, 230, 0, TAU); ctx.stroke();
      for (let i = 0; i < 12; i++) { const g = i / 12 * TAU; ln(CX - 300 + Math.cos(g) * 190, CY + Math.sin(g) * 190, CX - 300 + Math.cos(g) * 225, CY + Math.sin(g) * 225, R.ink, 6); }
      save(); ctx.translate(CX - 300, CY); ctx.rotate(l * 2.2); ln(0, 0, 0, -170, R.coral, 12); restore(); save(); ctx.translate(CX - 300, CY); ctx.rotate(l * 0.3); ln(0, 0, 0, -110, R.ink, 14); restore();
      tag('CLOCKS ARE WRONG', CX + 330, CY + 20, 44, prog(l, S(4) - S(3), 0.4)); tag('ZZZ…?', CX + 330, CY + 150, 44, prog(l, S(4) - S(3) + 1.5, 0.4), R.pink, R.ink); }, 'p', 0.006],
    [S(5), l => { spaceBG(l); earth(CX - 200, CY + 30, 320, l * 0.05, { water: 0.25 * ease(prog(l, S(8) - S(5), 4)), eq: true }); for (const s of [-1, 1]) arrow(CX - 200, CY + 30 + s * 300, CX - 200, CY + 30 + s * 110, prog(l, S(8) - S(5), 0.6), R.paper, 10);
      tag('ROCK: STIFF', CX + 440, CY + 60, 40, prog(l, S(6) - S(5), 0.4), R.sand, R.ink); tag('WATER: FLOWS', CX + 440, CY + 190, 40, prog(l, S(7) - S(5), 0.4), R.blue, R.paper); }, 'p', 0.006],
    [S(9), l => { paperBG('#dff0f2', '#bfe1ea'); waves(lerp(860, 600, ease(prog(l, 0.5, 6))), l, R.sea, 22); city(CX, 980, 1.1); tag('EQUATOR: SEA RISES', 460, 420, 40, prog(l, 0.3, 0.4), R.blue, R.paper); tag('POLES: SEA DRAINS', 1460, 420, 40, prog(l, 1.5, 0.4), R.sand, R.ink); }, 'p', 0.008],
    [S(11), l => { spaceBG(l); earth(CX, CY + 40, 330, l * 0.05); save(); ctx.translate(CX, CY + 40); for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * 2.1 + l * 0.8); ctx.strokeStyle = 'rgba(244,236,223,0.8)'; ctx.lineWidth = 9; ctx.beginPath(); for (let t = 0; t < 4.5; t += 0.1) { const r = 30 + t * 22, px = 160 + Math.cos(t * 2) * r * 0.4, py = Math.sin(t * 2) * r * 0.4; t ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); ctx.restore(); } restore();
      tag('THE AIR MOVES TOO', CX, 900, 46, prog(l, 0.4, 0.4), R.mint, R.ink); txt("…BUT THAT'S NOT THE WORST PART", CX, 160, 46, { w: 900, col: R.mustard, a: prog(l, S(14) - S(11), 0.4) }); }, 'p', 0.008]]); hd(); },
  h12(u, S, D) { const hd = () => hud('12 h', '3,340 KM/H', 0.99, prog(u, S(2), 0.5) * (u < S(6) ? 1 : 0)); shots(u, [
    [0, l => stepCard(2, '12-HOUR DAY', l, R.mint), 'c', 0.01],
    [S(2), l => { const f = (l * 0.18) % 1; const day = f < 0.5; paperBG(day ? '#ffe3c8' : '#31346b', day ? '#ffc9a8' : '#17203d'); const a = -Math.PI + f * TAU; if (day) sunR(CX + Math.cos(a) * 760, 900 + Math.sin(a) * 640, 80, l); else moonR(CX + Math.cos(a + Math.PI) * 760, 900 + Math.sin(a + Math.PI) * 640, 60);
      hills(900, R.mint, 30, 2); hills(960, '#2fa58b', 24, 5); tag('6 H LIGHT · 6 H DARK', 520, 150, 40, prog(l, 0.4, 0.4)); bigNum('−1 %', 1480, 470, 120, prog(l, S(3) - S(2), 0.5), R.coral); txt('WEIGHT', 1480, 560, 32, { w: 800, a: prog(l, S(3) - S(2), 0.5) }); }, 'p', 0.006],
    [S(4), l => { spaceBG(l); earth(CX - 120, CY + 40, 330, l * 0.1, { water: 0.35 + 0.15 * ease(prog(l, 0, 6)), flat: 0.05 }); tag('OCEAN BULGE', CX - 120, 880, 44, prog(l, S(5) - S(4), 0.4), R.blue, R.paper); }, 'p', 0.008],
    [S(6), l => { spaceBG(l); earth(CX, CY + 60, 220, l * 0.1); ctx.strokeStyle = 'rgba(244,236,223,0.4)'; ctx.lineWidth = 3; ctx.setLineDash([12, 12]); ctx.beginPath(); ctx.ellipse(CX, CY + 60, 640, 300, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      const lag = l > S(8) - S(6) ? (l - (S(8) - S(6))) * 0.25 : 0, ang = -Math.PI / 2 + l * 0.2 - lag; sat(CX + Math.cos(ang) * 640, CY + 60 + Math.sin(ang) * 300, 0.8, 0, R.mint); ln(CX, CY + 60, CX + Math.cos(l * 0.2 - Math.PI / 2) * 220, CY + 60 + Math.sin(l * 0.2 - Math.PI / 2) * 220, R.coral, 6);
      tag('36,000 KM', CX, 120, 42, prog(l, S(7) - S(6) + 1, 0.4)); xmark(CX + 500, 200, 50, prog(l, S(8) - S(6) + 1, 0.4)); }, 'p', 0.006],
    [S(10), l => { spaceBG(l); earth(CX - 300, CY + 60, 200, l * 0.1); const o1 = 620, o2 = 400; for (const [r, a] of [[o1, 0.3], [o2, 1]]) { save(); alpha(a); ctx.strokeStyle = R.paper; ctx.lineWidth = 3; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.ellipse(CX - 300, CY + 60, r, r * 0.45, 0, 0, TAU); ctx.stroke(); restore(); } ctx.setLineDash([]);
      const k = ease(prog(l, 0.3, 2)); sat(CX - 300 + lerp(o1, o2, k), CY + 60, 0.8, 0, R.mint); tag('NEW HOVER ORBIT: ~20,000 KM', CX + 380, 220, 40, prog(l, 1.5, 0.4)); tag('= WHERE GPS FLIES', CX + 380, 330, 40, prog(l, 3.5, 0.4), R.blue, R.paper); }, 'p', 0.006]]); hd(); },
  h6(u, S, D) { const hd = () => hud('6 h', '6,680 KM/H', 0.95, prog(u, S(2), 0.5) * (u < S(6) ? 1 : 0)); shots(u, [
    [0, l => stepCard(3, '6-HOUR DAY', l, R.coral), 'c', 0.01],
    [S(2), l => { const f = (l * 0.4) % 1; const day = f < 0.5; paperBG(day ? '#ffe3c8' : '#31346b', day ? '#ffc9a8' : '#17203d'); const a = -Math.PI + f * TAU; if (day) sunR(CX + Math.cos(a) * 760, 900 + Math.sin(a) * 640, 80, l); else moonR(CX + Math.cos(a + Math.PI) * 760, 900 + Math.sin(a + Math.PI) * 640, 60); hills(900, R.mint, 30, 2);
      bigNum('16× PUSH', 520, 520, 110, prog(l, S(3) - S(2), 0.5), R.coral); bigNum('−5 %', 1420, 560, 110, prog(l, S(3) - S(2) + 2.5, 0.5), R.blue); }, 'p', 0.006],
    [S(4), l => { spaceBG(l); earth(CX - 150, CY + 40, 330, l * 0.2, { water: 0.85, flat: 0.12, eq: true }); tag('NEW LAND AT THE POLES', CX + 420, 820, 40, prog(l, S(5) - S(4), 0.4), R.sand, R.ink); }, 'p', 0.008],
    [S(6), l => { paperBG(); windBands(l, 4, 1, 0.6); txt('TODAY', 200, 90, 40, { w: 900, col: R.ink, align: 'left', shadow: false }); }, 'p', 0.004],
    [S(7), l => { spaceBG(l); jupMini(CX - 260, CY + 40, 300, l); bigNum('~10 h', CX + 420, CY - 60, 120, prog(l, S(8) - S(7), 0.5), R.mustard); txt('ONE JUPITER DAY', CX + 420, CY + 40, 34, { w: 800, a: prog(l, S(8) - S(7), 0.5) }); }, 'p', 0.008],
    [S(9), l => { paperBG(); windBands(l, 9, 1, 1.6); tag('MODELS: MORE, NARROWER WIND BELTS', CX, 160, 40, prog(l, 0.4, 0.4), R.ink, R.paper); }, 'p', 0.004],
    [S(11), l => { spaceBG(l); const sh = Math.sin(l * 40) * 3 * prog(l, 0.5, 1); earth(CX + sh, CY + 40, 340, l * 0.2, { flat: 0.12 + 0.08 * ease(prog(l, 0, 4)), water: 0.85 });
      txt("…STILL NOT THE END", CX, 900, 60, { w: 900, col: R.mustard, a: prog(l, S(12) - S(11), 0.4) }); }, 'p', 0.008]]); hd(); },
  h2(u, S, D) { shots(u, [
    [0, l => stepCard(4, '2-HOUR DAY', l, R.mustard), 'c', 0.01],
    [S(2), l => { const f = (l * 0.9) % 1; paperBG('#ffe3c8', '#ffc9a8'); const a = -Math.PI + f * TAU; sunR(CX + Math.cos(a) * 760, 900 + Math.sin(a) * 640, 80, l); hills(900, R.mint, 30, 2); hud('2 h', '20,000 KM/H', 0.5, prog(l, S(3) - S(2), 0.5)); }, 'p', 0.004],
    [S(4), l => { paperBG(); hills(880, R.mint, 20, 3); const j = Math.abs(Math.sin(l * 1.1)); diver(560, 760 - 80 * j, 0.7, l); diver(1360, 760 - 160 * j, 0.7, l); tag('TODAY', 560, 940, 38, 1, R.ink, R.paper); tag('2-HOUR DAY', 1360, 940, 38, 1, R.coral, R.paper); bigNum('2× HIGHER', CX, 180, 90, prog(l, 0.3, 0.5)); }, 'p', 0.004],
    [S(6), l => { spaceBG(l); const sq = ease(prog(l, 0, 5)); earth(CX, CY + 40, 330, l * 0.5, { flat: 0.2 + 0.18 * sq, water: 0.9 }); for (const s of [-1, 1]) { arrow(CX + s * 380, CY + 40, CX + s * 600, CY + 40, prog(l, S(7) - S(6), 0.6), R.coral, 12); arrow(CX, CY + 40 + s * 380, CX, CY + 40 + s * 260, prog(l, S(7) - S(6) + 0.5, 0.6), R.blue, 12); } spinArcs(CX, CY + 40, 380, l, 3);
      tag('EQUATOR: PULLED OUT', CX - 560, 160, 36, prog(l, S(7) - S(6), 0.4), R.coral, R.paper); tag('POLES: SQUASHED', CX + 560, 160, 36, prog(l, S(7) - S(6) + 1, 0.4), R.blue, R.paper); }, 'p', 0.008]]); },
  break(u, S, D) { shots(u, [
    [0, l => { stepCard(5, 'THE BREAKING POINT', l, R.red); }, 'c', 0.01],
    [S(2), l => { spaceBG(l); earth(CX - 250, CY + 40, 300, l * 1.2, { flat: 0.42, water: 1 }); spinArcs(CX - 250, CY + 40, 330, l, 5); hud('1 h 24 m', '28,000 KM/H', 0.03, prog(l, 0.5, 0.5)); }, 'p', 0.006],
    [S(4), l => { spaceBG(l); earth(CX, 1500, 1100, l * 0.3); ctx.strokeStyle = 'rgba(244,236,223,0.5)'; ctx.lineWidth = 3; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.ellipse(CX, 1500, 1260, 1260, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.setLineDash([]);
      sat(CX + 300 - l * 40, 260, 0.9, 0.1, R.mustard); tag('SPACE STATION SPEED', CX + 300, 130, 40, prog(l, 0.3, 0.4)); diver(CX - 380, 330, 0.6, l); tag('YOU', CX - 380, 200, 32, prog(l, S(5) - S(4), 0.4), R.coral, R.paper); }, 'p', 0.006],
    [S(6), l => { paperBG('#e7f3ff', '#cfe4fb'); hills(900, R.mint, 20, 4); const up = ease(prog(l, S(8) - S(6), 5)); diver(CX, 720 - up * 620, 0.9, l, { tilt: up * 0.8 }); bigNum('0 KG', CX + 480, 400, 130, prog(l, S(7) - S(6), 0.5), R.coral); }, 'p', 0.006],
    [S(9), l => { spaceBG(l); earth(CX, CY + 80, 300, l * 1.2, { flat: 0.45, water: 1 }); const r = rng(12); for (let i = 0; i < 70; i++) { const s = (l * 0.25 + r()) % 1, side = r() < 0.5 ? -1 : 1, yy = CY + 80 + (r() - 0.5) * 60; circ(CX + side * (430 + s * 800), yy + (r() - 0.5) * s * 200, 4 + r() * 10, [R.blue, R.sand, R.paper, R.mint][i % 4]); }
      tag('AIR · WATER · ROCK LIFT OFF', CX, 900, 44, prog(l, 0.4, 0.4), R.coral, R.paper); }, 'p', 0.006],
    [S(12), l => { spaceBG(l, '#2a0f1f', R.night); const k = ease(prog(l, 0.2, 3)); save(); ctx.translate(CX, CY + 40); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.save(); ctx.translate(Math.cos(a) * k * 120, Math.sin(a) * k * 90); ctx.rotate(k * (i - 3) * 0.08); ctx.beginPath(); ctx.moveTo(0, 0); ctx.ellipse(0, 0, 420, 250, 0, a, a + TAU / 6); ctx.closePath(); fill(i % 2 ? R.sea : R.land); ctx.strokeStyle = R.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); } restore();
      flash(l, 0.2, 0.4, '#fff3d6'); txt('BUT HERE IS THE TWIST…', CX, 920, 56, { w: 900, col: R.mustard, a: prog(l, S(14) - S(12), 0.4) }); }, 'p', 0.006]]); },
  past(u, S, D) { shots(u, [
    [0, l => { paperBG(); bigNum('1.4 BILLION', CX, 260, 120, pop(l, 0.2), R.ink); txt('YEARS AGO', CX, 360, 44, { w: 900, col: R.ink, shadow: false, a: prog(l, 0.4, 0.4) }); hud('~19 h', '', 1, prog(l, 1.2, 0.5)); for (let i = 0; i < 9; i++) rr(260, 520 + i * 44, 1000, 30, 6, [R.sand, R.coral, '#c98a5b', R.paper2][i % 4]); tag('2018 STUDY: CLUES IN ROCK LAYERS', 760, 450, 36, prog(l, S(1), 0.4), R.ink, R.paper); }, 'c', 0.006],
    [S(2), l => { spaceBG(l); earth(CX - 400, CY + 40, 200, l * 0.1); const d = lerp(500, 760, ease(prog(l, 0.5, 5))); moonR(CX - 400 + d, CY + 40, 70); tag('+~4 CM / YEAR', CX + 300, 220, 42, prog(l, 1, 0.4)); arrow(CX - 400 + 560, CY + 200, CX - 400 + 800, CY + 200, prog(l, 1.5, 0.6), R.coral, 10); bigNum('19 h → 24 h ?', CX, 880, 80, prog(l, S(3) - S(2), 0.5), R.mustard); }, 'p', 0.006],
    [S(4), l => { paperBG(); rr(160, 120, 1600, 760, 24, 'rgba(255,255,255,0.7)'); label('VERSION 1', CX, 140, 44, 1, R.blue, R.paper); ln(260, 800, 1660, 800, R.ink, 4); ln(260, 800, 260, 220, R.ink, 4); txt('DAY', 220, 240, 28, { w: 800, col: R.ink, shadow: false });
      ctx.beginPath(); const p = ease(prog(l, 0.5, 4)); for (let i = 0; i <= 50 * p; i++) { const f = i / 50; const x = 260 + f * 1400, y = 700 - f * 400; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = R.blue; ctx.lineWidth = 12; ctx.stroke(); txt('PAST', 300, 840, 28, { w: 800, col: R.ink, shadow: false }); txt('TODAY', 1620, 840, 28, { w: 800, col: R.ink, shadow: false }); tag('STEADY SLOWDOWN', 1240, 640, 38, prog(l, 2, 0.4), R.blue, R.paper); }, 'p', 0.004],
    [S(6), l => { paperBG(); rr(160, 120, 1600, 760, 24, 'rgba(255,255,255,0.7)'); label('VERSION 2', CX, 140, 44, 1, R.coral, R.paper); ln(260, 800, 1660, 800, R.ink, 4); ln(260, 800, 260, 220, R.ink, 4);
      const p = ease(prog(l, 0.5, 5)), pts = f => f < 0.3 ? 700 - f / 0.3 * 160 : f < 0.65 ? 540 : 540 - (f - 0.65) / 0.35 * 240; ctx.beginPath(); for (let i = 0; i <= 60 * p; i++) { const f = i / 60; i ? ctx.lineTo(260 + f * 1400, pts(f)) : ctx.moveTo(260, pts(0)); } ctx.strokeStyle = R.coral; ctx.lineWidth = 12; ctx.stroke();
      tag('STUCK AT ~19 H FOR ~1 BILLION YEARS', 960, 460, 36, prog(l, S(7) - S(6) + 2, 0.4), R.coral, R.paper); tag('MITCHELL & KIRSCHER · 2023', 960, 215, 32, prog(l, S(7) - S(6) + 0.5, 0.4), R.ink, R.paper); }, 'p', 0.004],
    [S(8), l => { spaceBG(l); earth(CX, CY + 60, 230, l * 0.08); moonR(CX + 520, CY + 60, 60); sunR(260, CY + 60, 90, l); const pull = Math.sin(l * 2) * 20; arrow(CX - 260, CY + 60, CX - 420 + pull, CY + 60, 1, R.mustard, 14); arrow(CX + 260, CY + 60, CX + 420 + pull, CY + 60, 1, R.paper, 14); tag('SUN-HEATED AIR', 420, 860, 36, prog(l, 0.5, 0.4)); tag('MOON', CX + 520, 860, 36, prog(l, 0.8, 0.4), R.paper, R.ink); tag('TUG OF WAR', CX, 160, 46, prog(l, 1.5, 0.4), R.coral, R.paper); }, 'p', 0.006],
    [S(9), l => { paperBG(); vframe2(140, 170, 780, 600, 'VERSION 1', R.blue); vframe2(1000, 170, 780, 600, 'VERSION 2', R.coral); txt('STEADY', 530, 470, 70, { w: 900, col: R.blue, shadow: false }); txt('19 H PAUSE', 1390, 470, 70, { w: 900, col: R.coral, shadow: false }); tag('TORONTO 2023: ~19.5 H PAUSE', 1390, 640, 30, prog(l, 0.5, 0.4), R.ink, R.paper); tag('"THE BORING BILLION"', CX, 870, 40, prog(l, S(10) - S(9), 0.4), R.mustard, R.ink); txt('?', CX, 470, 140, { w: 900, col: R.ink, a: prog(l, S(12) - S(9), 0.4) }); }, 'p', 0.004]]); },
  end(u, S, D) { shots(u, [
    [0, l => { paperBG(); const items = [['WATER MOVES', R.blue], ['SATELLITES SLIP', R.mint], ['WINDS STRIPE', R.coral], ['EQUATOR LIFTS OFF', R.mustard]]; items.forEach(([s, c], i) => tag((i + 1) + '. ' + s, CX, 240 + i * 150, 52, prog(l, S(1 + i) - 0.2, 0.4), c, R.ink)); }, 'c', 0.004],
    [S(5), l => { spaceBG(l); earth(CX - 200, CY + 40, 300, l * 0.02); moonR(CX + 380, CY - 60, 70); hud('24 h ↑', '', 1, prog(l, 0.5, 0.5)); }, 'p', 0.006],
    [S(7), l => { paperBG(); vframe2(140, 170, 780, 600, 'A', R.mint); vframe2(1000, 170, 780, 600, 'B', R.coral); bigNum('12 h DAY', 530, 470, 100, prog(l, S(8) - S(7), 0.5), R.mint); bigNum('36 h DAY', 1390, 470, 100, prog(l, S(8) - S(7) + 1.5, 0.5), R.coral); diver(CX, 470, 0.6, l); tag('TELL US IN THE COMMENTS', CX, 880, 46, prog(l, S(9) - S(7), 0.4), R.ink, R.paper); }, 'p', 0.004]]); },
};
function vframe2(x, y, w, h, t, col) { rr(x, y, w, h, 18, 'rgba(255,255,255,0.75)'); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.strokeRect(x + 12, y + 12, w - 24, h - 24); label(t, x + w / 2, y + 12, 40, 1, col, R.paper); }
