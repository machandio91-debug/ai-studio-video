const V = { o1: '#e8622a' };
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
// ---------- Europa long (original art) – palette: ice blue + violet + aqua + coral; paper-cut layers ----------
const E = { ice0: '#eefaff', ice1: '#c4ecff', ice2: '#86cdee', ice3: '#4f9fcf', deep0: '#0b3557', deep1: '#061727', deep2: '#030a12', vio0: '#2a1f66', vio1: '#4a2f9a', aqua: '#29d3c3', coral: '#ff7a59', rust: '#b5653d', sand: '#d9b38c', jup0: '#f0d2a8', jup1: '#c98d5a', jup2: '#8f5b3c' };
function shotsI(u, list) { // transitions: 'i' iris, 's' slide, 'c' cut
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + (list[i][3] ?? 0.008) * l; cam(z, list[i][4] ? -l * list[i][4] : 0); list[i][1](l, u); restore(); };
  const t0 = list[k][0], tr = list[k][2] || 'i', d = 0.6;
  if (k > 0 && tr !== 'c' && u - t0 < d) { run(k - 1, u - list[k - 1][0]); const e = ease((u - t0) / d); save();
    if (tr === 'i') { ctx.beginPath(); ctx.arc(W / 2, H / 2, e * 1200, 0, TAU); ctx.clip(); } else { ctx.translate((1 - e) * W, 0); }
    run(k, u - t0); restore(); if (tr === 'i') { ctx.beginPath(); ctx.arc(W / 2, H / 2, e * 1200, 0, TAU); ctx.strokeStyle = E.aqua; ctx.lineWidth = 14; ctx.stroke(); } }
  else run(k, u - t0); }
function cut(fn, dx = 10, dy = 14, sh = 'rgba(0,0,0,0.28)') { save(); ctx.translate(dx, dy); ctx.globalCompositeOperation = 'source-over'; fn(sh); restore(); fn(null); }
function spaceBG(u) { ctx.fillStyle = lg(0, 0, W, H, [[0, '#120b33'], [1, E.vio0]]); ctx.fillRect(-300, -300, W + 600, H + 600); const r = rng(21); for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * H; save(); alpha(0.3 + 0.6 * Math.abs(Math.sin(u + i))); circ(x, y, 1 + r() * 2.5, E.ice1); restore(); } }
function jupiter(x, y, r, u) { glow(x, y, r * 1.25, 'rgba(255,200,150,0.25)'); circ(x, y, r, E.jup0); save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  const bands = [E.jup1, E.jup0, E.jup2, E.jup0, E.jup1, '#e8bf8a', E.jup2]; for (let i = 0; i < bands.length; i++) { const yy = y - r + (i + 0.5) * 2 * r / bands.length; ell(x + Math.sin(u * 0.3 + i) * 20, yy, r * 1.2, r * 0.09, bands[i]); }
  ell(x + r * 0.35, y + r * 0.3, r * 0.16, r * 0.09, '#c4573a'); ctx.fillStyle = 'rgba(20,10,40,0.35)'; ctx.beginPath(); ctx.arc(x + r * 0.5, y + r * 0.2, r * 1.05, 0, TAU); ctx.fill(); restore(); }
function europa(x, y, r, u, o = {}) { glow(x, y, r * 1.3, 'rgba(190,235,255,0.25)'); circ(x, y, r, rg(x - r * 0.3, y - r * 0.3, r * 0.1, r, [[0, E.ice0], [0.7, E.ice1], [1, E.ice2]]));
  save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); const R = rng(6); ctx.lineCap = 'round';
  for (let i = 0; i < 16; i++) { ctx.beginPath(); let px = x - r + R() * 2 * r, py = y - r + R() * 2 * r; ctx.moveTo(px, py); for (let j = 0; j < 4; j++) { px += (R() - 0.4) * r * 0.6; py += (R() - 0.5) * r * 0.3; ctx.lineTo(px, py); } ctx.strokeStyle = 'rgba(181,101,61,0.7)'; ctx.lineWidth = r * 0.02; ctx.stroke(); }
  if (o.cut) { const a = o.cut; ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 1.01, -0.5 * a, 0.9 * a); ctx.closePath(); ctx.clip();
    circ(x, y, r * 1.01, E.ice0); circ(x, y, r * 0.88, E.ice3); circ(x, y, r * 0.64, '#7a6252'); circ(x, y, r * 0.3, '#c98d5a'); glow(x, y, r * 0.3, 'rgba(255,170,110,0.5)'); ctx.restore(); }
  ctx.fillStyle = 'rgba(20,10,50,0.3)'; ctx.beginPath(); ctx.arc(x + r * 0.55, y + r * 0.25, r * 1.05, 0, TAU); ctx.fill(); restore(); }
function depthGauge(x, y, h, km, maxKm, label0) { rr(x - 22, y, 44, h, 22, 'rgba(255,255,255,0.15)'); const p = clamp(km / maxKm); rr(x - 22, y, 44, Math.max(44, h * p), 22, E.aqua);
  circ(x, y + h * p, 30, E.ice0); txt(Math.round(km) + ' km', x + 60, y + h * p, 40, { align: 'left', col: E.ice0 }); txt(label0 || 'DEPTH', x, y - 40, 30, { col: E.ice1 }); }
function iceField(u, hy) { ctx.fillStyle = lg(0, 0, 0, hy, [[0, '#07051a'], [1, E.vio0]]); ctx.fillRect(-300, -300, W + 600, hy + 300);
  const r = rng(3); for (let i = 0; i < 90; i++) { save(); alpha(0.5); circ(r() * W, r() * hy * 0.8, 1 + r() * 2, E.ice1); restore(); }
  cut(sh => { ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 60) ctx.lineTo(x, hy + Math.sin(x * 0.01) * 14); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = sh || lg(0, hy, 0, H, [[0, E.ice0], [1, E.ice2]]); ctx.fill(); }, 0, -12, 'rgba(120,180,230,0.6)');
  const R = rng(8); ctx.lineCap = 'round'; for (let i = 0; i < 10; i++) { let x = R() * W, y = hy + 30 + R() * (H - hy - 60); ctx.beginPath(); ctx.moveTo(x, y); for (let j = 0; j < 5; j++) { x += 60 + R() * 80; y += (R() - 0.5) * 40; ctx.lineTo(x, y); } ctx.strokeStyle = E.rust; ctx.lineWidth = 7; ctx.stroke(); } }
function oceanBG(u, depth = 0) { ctx.fillStyle = lg(0, 0, 0, H, [[0, lerpCol(E.deep0, E.deep2, depth)], [1, E.deep2]]); ctx.fillRect(-300, -300, W + 600, H + 600);
  const r = rng(13); for (let i = 0; i < 70; i++) { const x = r() * W, y = (r() * H - u * (20 + r() * 30)) % H; save(); alpha(0.35); circ(x, (y + H) % H, 2 + r() * 3, E.aqua); restore(); }
  for (let i = 0; i < 5; i++) { save(); alpha(0.06); poly([[200 + i * 360, -50], [320 + i * 360, -50], [140 + i * 360 + Math.sin(u + i) * 60, H], [40 + i * 360 + Math.sin(u + i) * 60, H]], E.ice1); restore(); } }
function lerpCol(a, b, t) { const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16); const c = [16, 8, 0].map(s => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, clamp(t)))); return `rgb(${c[0]},${c[1]},${c[2]})`; }
function iceSlice(u, p) { ctx.fillStyle = lg(0, 0, 0, H, [[0, E.ice0], [0.6, E.ice2], [1, E.ice3]]); ctx.fillRect(-300, -300, W + 600, H + 600);
  const r = rng(31); for (let i = 0; i < 40; i++) { save(); alpha(0.25); ell(r() * W, r() * H, 60 + r() * 140, 6 + r() * 10, '#ffffff', (r() - 0.5) * 0.4); restore(); } }
function vent(x, y, s, u, a = 1) { save(); alpha(a); cut(sh => poly([[x - 50 * s, y], [x + 50 * s, y], [x + 22 * s, y - 220 * s], [x - 22 * s, y - 220 * s]], sh || '#3b2f3a'), 10, 10);
  for (let i = 0; i < 14; i++) { const k = ((u * 0.4 + i / 14) % 1); circ(x + Math.sin(i * 3 + u) * 30 * s * k, y - 230 * s - k * 320 * s, (14 + k * 40) * s, `rgba(255,140,100,${0.5 * (1 - k)})`); }
  glow(x, y - 220 * s, 120 * s, 'rgba(255,122,89,0.7)'); restore(); }
function tubeWorms(x, y, s, u) { for (let i = 0; i < 7; i++) { const xx = x + (i - 3) * 26 * s, h = (90 + (i % 3) * 40) * s; rr(xx - 8 * s, y - h, 16 * s, h, 8 * s, '#f3efe6'); circ(xx + Math.sin(u * 2 + i) * 4, y - h - 8 * s, 14 * s, '#e8413a'); } }
function crab(x, y, s, u) { save(); ctx.translate(x + Math.sin(u) * 20, y); ctx.scale(s, s); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) ln(k * 30, 0, k * (60 + i * 8), 30 - i * 10, '#f4f0ea', 6); ell(0, 0, 44, 28, '#f4f0ea'); circ(-12, -22, 5, P.ink); circ(12, -22, 5, P.ink); restore(); }
function seafloor(u, gy) { cut(sh => { ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 50) ctx.lineTo(x, gy + Math.sin(x * 0.006) * 40 + Math.sin(x * 0.02) * 10); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fillStyle = sh || lg(0, gy, 0, H, [[0, '#4a3a44'], [1, '#1d1620']]); ctx.fill(); }, 0, -14, 'rgba(255,122,89,0.25)'); }
function clipper(x, y, s, u) { save(); ctx.translate(x, y); ctx.rotate(Math.sin(u * 0.7) * 0.06); ctx.scale(s, s); rr(-330, -26, 260, 52, 10, '#3a6fd8'); rr(70, -26, 260, 52, 10, '#3a6fd8'); for (let i = 0; i < 6; i++) { ln(-310 + i * 44, -24, -310 + i * 44, 24, '#9fc0ff', 3); ln(90 + i * 44, -24, 90 + i * 44, 24, '#9fc0ff', 3); }
  rr(-70, -80, 140, 160, 22, '#e7e3d6'); ell(0, -110, 90, 30, '#cfd4e8'); ln(0, 80, 0, 200, '#cfd4e8', 6); restore(); }
function bar(x, y, w, h, p, col) { rr(x, y, w, h, h / 2, 'rgba(255,255,255,0.15)'); rr(x, y, Math.max(h, w * clamp(p)), h, h / 2, col); }

const SC = {
  hook(u, S) { shotsI(u, [
    [0, l => { spaceBG(l); jupiter(1450, 600, 520, l); europa(560, 520, 210, l); diver(820, 330, 0.8, l, { wave: true }); }, 'c', 0.01],
    [S(1), l => { spaceBG(l); europa(W / 2, H / 2 + 40, 380, l, { cut: ease(prog(l, 0.3, 1.2)) }); label('ICE', 1380, 330, 44, prog(l, 1.0, 0.4), E.ice0, P.ink); label('OCEAN', 1400, 470, 44, prog(l, 1.6, 0.4), E.aqua, P.ink); }, 'i', 0.008],
    [S(2), l => { spaceBG(l); const p = ease(prog(l, 0.2, 1.2)); circ(620, 520, 220 * p + 1, rg(620, 520, 10, 220, [[0, E.aqua], [1, E.ice3]])); circ(1300, 560, 175 * p + 1, rg(1300, 560, 10, 175, [[0, '#7fd3ff'], [1, '#2a7ad0']]));
      label('EUROPA WATER', 620, 820, 40, prog(l, 0.8, 0.4), E.aqua, P.ink); label("ALL EARTH'S OCEANS", 1300, 820, 40, prog(l, 1.2, 0.4), E.ice0, P.ink); txt('≈ 2×', W / 2 + 10, 540, 90, { col: E.coral }); }, 's', 0.006],
    [S(3), l => { oceanBG(l, 0.6); diver(W / 2, 520, 1.1, l); label('NO SUNLIGHT', W / 2, 820, 46, prog(l, 0.4, 0.4), E.vio1, P.white); }, 'i', 0.01],
    [S(5), l => { iceField(l, 640); diver(W / 2 - 200, 520, 0.9, l); check(1250, 380, 40, prog(l, 0.6, 0.4)); label('SCIENCE', 1250, 470, 40, prog(l, 0.6, 0.4), P.green, P.ink); txt('?', 1550, 380, 110, { col: E.coral, a: prog(l, 2.0, 0.4) }); label('MYSTERY', 1550, 470, 40, prog(l, 2.0, 0.4), E.coral, P.white); }, 'i', 0.008, 6]]); },
  surface(u, S) { shotsI(u, [
    [0, l => { iceField(l, 700); jupiter(1500, 330, 300, l); label('SMALLER THAN OUR MOON', 560, 300, 40, prog(l, 0.8, 0.4), E.ice0, P.ink); }, 'c', 0.008, 8],
    [S(1), l => { iceField(l, 560); glow(W / 2, 760, 500, 'rgba(255,255,255,0.15)'); label('REDDISH-BROWN CRACKS', W / 2, 360, 44, prog(l, 0.6, 0.4), E.rust, P.white); }, 'i', 0.012],
    [S(2), l => { iceField(l, 700); const x = 1500, y = 520; rr(x - 30, y - 300, 60, 330, 30, E.ice0); circ(x, y + 40, 55, E.ice0); circ(x, y + 40, 40, E.ice3); rr(x - 16, y - 280 + 290 * 0.85, 32, 290 * 0.15 + 20, 16, E.ice3);
      label('−160 °C', x - 330, y - 120, 70, prog(l, 0.6, 0.4), E.ice3, P.white); diver(600, 520, 0.9, l); }, 's', 0.008],
    [S(3), l => { spaceBG(l); jupiter(W / 2, H / 2, 240, l); for (let i = 0; i < 4; i++) { save(); alpha(0.5 - i * 0.1); ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 420 + i * 90, 160 + i * 40, 0, 0, TAU); ctx.strokeStyle = E.coral; ctx.lineWidth = 10; ctx.stroke(); restore(); }
      const a = l * 0.6; europa(W / 2 + Math.cos(a) * 560, H / 2 + Math.sin(a) * 210, 50, l); radIcon(1650, 200, 60, P.rad, prog(l, 1.0, 0.4)); }, 'i', 0.008],
    [S(5), l => { iceField(l, 700); diver(W / 2, 520, 1.1, l, { heat: 0.8 }); label('DEADLY DOSE IN ~1 DAY', W / 2, 260, 50, prog(l, 0.5, 0.4), E.coral, P.white); radIcon(1500, 380, 50, P.rad); }, 'i', 0.012],
    [S(7), l => { iceField(l, 560); diver(W / 2, 440, 1.0, l); for (let i = 0; i < 6; i++) circ(W / 2 + Math.sin(l * 12 + i) * 30, 560 + i * 12, 10, E.ice0); label("LET'S DIG", W / 2, 260, 52, prog(l, 0.3, 0.4), E.aqua, P.ink); }, 's', 0.01]]); },
  ice(u, S) { shotsI(u, [
    [0, l => { iceSlice(l); const km = lerp(0, 20, ease(prog(l, 0.3, 4))); depthGauge(140, 180, 700, km, 25, 'ICE'); diver(W / 2, 260 + km * 22, 0.9, l); label('15–25 km THICK', 1450, 300, 48, prog(l, 1.0, 0.4), E.vio1, P.white); }, 'c', 0.006],
    [S(1), l => { iceSlice(l); const by = 900; for (let i = 0; i < 2; i++) { const x0 = 700 + i * 330; cut(sh => poly([[x0, by], [x0 + 300, by], [x0 + 150, by - 380 * ease(prog(l, 0.3 + i * 0.5, 0.6))]], sh || E.vio1), 10, 10); }
      bar(1500, 300, 60, 600, 1, 'rgba(0,0,0,0)'); cut(sh => rr(1480, by - 760, 90, 760, 20, sh || E.ice3), 10, 10); txt('ICE SHELL', 1525, by + 50, 36); txt('2× EVEREST', 850, by + 50, 36); }, 'i', 0.008],
    [S(2), l => { iceSlice(l); const r = rng(4); for (let i = 0; i < 9; i++) { const x = 300 + r() * 1300, y = 250 + r() * 600, s = 50 + r() * 70; cut(sh => ell(x, y, s * (1 + 0.05 * Math.sin(l * 2 + i)), s * 0.6, sh || E.aqua), 6, 8); }
      label('SALTY WATER POCKETS?', W / 2, 160, 48, prog(l, 0.5, 0.4), E.coral, P.white); }, 'i', 0.01],
    [S(4), l => { iceSlice(l); ctx.fillStyle = E.ice0; ctx.fillRect(-300, -300, W + 600, 500); for (let i = 0; i < 3; i++) { const x = 500 + i * 450, k = ease(prog(l, 0.4 + i * 0.3, 1.2)); rr(x - 14, 200, 28, 700, 14, E.rust); rr(x - 10, 900 - 700 * k, 20, 700 * k, 10, E.aqua); arrow(x, 880, x, 880 - 600 * k, k, E.coral, 10); } }, 's', 0.008]]); },
  ocean(u, S) { shotsI(u, [
    [0, l => { oceanBG(l, 0.2); ctx.fillStyle = lg(0, 0, 0, 220, [[0, E.ice1], [1, E.ice3]]); ctx.fillRect(-300, -300, W + 600, 520); diver(W / 2, 420 + l * 20, 1.1, l); flash(l, 0, 0.6, E.ice0); }, 'c', 0.01],
    [S(1), l => { oceanBG(l, 0.5); const km = lerp(25, 150, ease(prog(l, 0.3, 5))); depthGauge(140, 180, 700, km, 170, 'OCEAN'); diver(W / 2 + Math.sin(l) * 60, 500, 1.0, l); label('60–150 km DEEP', 1450, 300, 48, prog(l, 1.0, 0.4), E.aqua, P.ink); }, 'i', 0.006],
    [S(2), l => { oceanBG(l, 0.6); const p = ease(prog(l, 0.3, 1.2)); cut(sh => rr(600, 200, 220, 70 * p + 1, 12, sh || E.coral), 8, 8); cut(sh => rr(1100, 200, 220, 700 * p + 1, 12, sh || E.aqua), 8, 8);
      txt('EARTH 11 km', 710, 140, 38); txt('EUROPA up to ~150 km', 1210, 140, 38); }, 's', 0.006],
    [S(3), l => { spaceBG(l); jupiter(560, H / 2, 320, l); const a = l * 0.9, sq = 1 + 0.18 * Math.sin(a * 2); save(); ctx.translate(1350, H / 2); ctx.scale(sq, 2 - sq); europa(0, 0, 160, l); restore(); for (let i = 0; i < 3; i++) arrow(900 + i * 40, H / 2 - 120 + i * 120, 1150, H / 2 - 120 + i * 120, 1, 'rgba(255,255,255,0.6)', 8); label('SQUEEZE = HEAT', 1350, 880, 46, prog(l, S(4) - S(3), 0.4), E.coral, P.white); }, 'i', 0.008],
    [S(6), l => { spaceBG(l); europa(700, H / 2, 260, l); for (let i = 1; i <= 4; i++) { save(); alpha(0.6 - i * 0.1); ctx.beginPath(); ctx.ellipse(700, H / 2, 260 + i * 70 + 20 * Math.sin(l * 2 + i), 300 + i * 80, 0, 0, TAU); ctx.strokeStyle = E.aqua; ctx.lineWidth = 8; ctx.stroke(); restore(); }
      const p = ease(prog(l, 0.3, 2)); clipper(lerp(W + 300, 1450, p), 300, 0.7, l); label('GALILEO ~2000', 1450, 520, 46, prog(l, 1.5, 0.4), E.ice0, P.ink); label('SALTY OCEAN ✓', 1450, 640, 46, prog(l, 3.0, 0.4), P.green, P.ink); }, 's', 0.006]]); },
  floor(u, S) { shotsI(u, [
    [0, l => { oceanBG(l, 1); seafloor(l, 760); diver(W / 2, 380 + l * 15, 0.9, l); label('TOTAL DARKNESS', W / 2, 160, 46, prog(l, 0.6, 0.4), E.vio1, P.white); }, 'c', 0.01],
    [S(2), l => { oceanBG(l, 1); seafloor(l, 780); vent(700, 800, 1.2, l, fade(l, 0.2, 0.6)); vent(1250, 790, 0.9, l, fade(l, 0.8, 0.6)); label('1977: HOT VENTS ON EARTH', W / 2, 160, 46, prog(l, 0.4, 0.4), E.coral, P.white); }, 'i', 0.008],
    [S(3), l => { oceanBG(l, 1); seafloor(l, 800); vent(1500, 810, 1.0, l); tubeWorms(700, 820, 1.4, l); crab(1050, 830, 1.2, l); const r = rng(2); for (let i = 0; i < 40; i++) circ(400 + r() * 1200, 600 + r() * 220, 4, 'rgba(180,255,200,0.7)'); label('NO SUNLIGHT NEEDED', W / 2, 160, 46, prog(l, 4.0, 0.4), P.green, P.ink); }, 'i', 0.01],
    [S(4), l => { oceanBG(l, 1); seafloor(l, 780); vent(W / 2, 790, 1.3, l); diver(W / 2 + 320, 420, 0.9, l, { wave: true }); txt('?', W / 2 - 360, 420, 140, { col: E.aqua }); }, 's', 0.01]]); },
  question(u, S) { shotsI(u, [
    [0, l => { oceanBG(l, 1); seafloor(l, 820); txt('IS ANYTHING ALIVE?', W / 2, 360, 96, { col: E.ice0, s: 0.9 + 0.1 * pop(l, 0.2) }); }, 'c', 0.008],
    [S(2), l => { spaceBG(l); panel(60, 150, 880, 700, () => { oceanBG(l, 1); seafloor(l, 760); vent(W / 2 - 200, 780, 1.4, l); vent(W / 2 + 250, 770, 1.0, l); tubeWorms(W / 2 + 500, 790, 1.4, l); });
      panel(980, 150, 880, 700, () => { oceanBG(l, 1); seafloor(l, 760); txt('ZZZ', W / 2, 500, 140, { col: 'rgba(200,220,255,0.4)' }); }, 30);
      label('VERSION 1: ACTIVE VENTS', 500, 920, 40, prog(l, 0.3, 0.4), E.coral, P.white); label('VERSION 2: QUIET FLOOR', 1420, 920, 40, prog(l, S(4) - S(2), 0.4), E.vio1, P.white);
      if (l > S(4) - S(2)) { save(); alpha(0.5); ctx.fillStyle = '#000'; ctx.fillRect(60, 150, 880, 700); restore(); } else if (l > 0.3) { save(); alpha(0.4); ctx.fillStyle = '#000'; ctx.fillRect(980, 150, 880, 700); restore(); } }, 'i', 0.004],
    [S(6), l => { spaceBG(l); jupiter(1550, 600, 300, l); const p = ease(prog(l, 0, 4)); clipper(lerp(300, 1100, p), lerp(300, 520, p), 0.6, l); bar(260, 900, 1400, 30, p, E.aqua); txt('2024', 260, 960, 40); txt('2030', 1660, 960, 40); label('EUROPA CLIPPER', 700, 180, 48, prog(l, 0.5, 0.4), E.ice0, P.ink); }, 's', 0.006],
    [S(8), l => { spaceBG(l); jupiter(560, H / 2, 260, l); for (let i = 0; i < 3; i++) { save(); alpha(0.4); ctx.beginPath(); ctx.ellipse(1150, H / 2, 300 + i * 40, 120 + i * 20, 0.3 * i, 0, TAU); ctx.strokeStyle = E.aqua; ctx.lineWidth = 4; ctx.setLineDash([16, 14]); ctx.stroke(); ctx.setLineDash([]); restore(); }
      europa(1150, H / 2, 110, l); const a = l * 1.2; clipper(1150 + Math.cos(a) * 340, H / 2 + Math.sin(a) * 130, 0.25, l); label('DOZENS OF FLYBYS', 1150, 860, 46, prog(l, 0.6, 0.4), E.aqua, P.ink); }, 'i', 0.006]]); },
  end(u, S) { shotsI(u, [
    [0, l => { spaceBG(l); europa(W / 2, H / 2, 330, l, { cut: 1 }); glow(W / 2, H / 2, 300, 'rgba(41,211,195,0.25)'); }, 'c', 0.008],
    [S(2), l => { spaceBG(l); circ(560, 520, 170, rg(560, 520, 10, 170, [[0, '#ffffff'], [1, '#bcd2e8']])); circ(1360, 520, 230, rg(1360, 520, 10, 230, [[0, '#c9bba8'], [1, '#7d6c5a']]));
      label('ENCELADUS?', 560, 800, 48, prog(l, 0.5, 0.4), E.ice0, P.ink); label('GANYMEDE?', 1360, 800, 48, prog(l, 1.2, 0.4), E.sand, P.ink); diver(W / 2, 330, 0.9, l, { wave: true }); }, 'i', 0.008],
    [S(4), l => { spaceBG(l); europa(W / 2, 480, 260, l); txt('SUBSCRIBE', W / 2, 850, 90, { col: E.aqua, s: pop(l, 0.3) }); }, 's', 0.006]]); },
};
