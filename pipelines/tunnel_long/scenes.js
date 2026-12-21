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
// ---------- Tunnel through Earth – NEW LOOK: warm geology poster, terracotta/gold/charcoal, geometric strata + halftone dots ----------
const T = { sand: '#f3e3c3', terra: '#c4572e', gold: '#f2b632', coal: '#1e1a1a', magma: '#ff5a1f', brown: '#5a2e1c', teal: '#2f8f8a', crust: '#8a6a4a', mantle: '#d9732f', outer: '#f2a33a', inner: '#fff1b0' };
function shotsD(u, list) { let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + (list[i][3] ?? 0.008) * l; cam(z); list[i][1](l, u); restore(); };
  const t0 = list[k][0], tr = list[k][2] || 'd', d = 0.55;
  if (k > 0 && tr !== 'c' && u - t0 < d) { run(k - 1, u - list[k - 1][0]); const e = ease((u - t0) / d); save();
    if (tr === 'd') { ctx.beginPath(); ctx.rect(-300, -300, W + 600, (H + 300) * e); ctx.clip(); } else { const s = 0.2 + 0.8 * e; ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2); alpha(e); }
    run(k, u - t0); restore(); if (tr === 'd') { rr(-300, (H + 300) * e - 300 - 12, W + 600, 24, 0, T.gold); } } else run(k, u - t0); }
function halftone(x, y, w, h, col, s = 22, a = 0.18) { save(); alpha(a); for (let yy = y; yy < y + h; yy += s) for (let xx = x + ((yy / s) % 2) * s / 2; xx < x + w; xx += s) circ(xx, yy, s * 0.22, col); restore(); }
function warmBG(u, c0 = T.terra, c1 = T.coal) { ctx.fillStyle = rg(W / 2, H * 0.45, 50, W * 0.8, [[0, c0], [1, c1]]); ctx.fillRect(-300, -300, W + 600, H + 600); halftone(-200, -200, W + 400, H + 400, T.sand, 26, 0.08); }
function earthSection(x, y, r, u, o = {}) { glow(x, y, r * 1.15, 'rgba(255,150,60,0.25)');
  const layers = [[1, T.crust], [0.985, T.mantle], [0.55, T.outer], [0.19, T.inner]]; for (const [k, c] of layers) circ(x, y, r * k, c);
  halftone(x - r, y - r, 2 * r, 2 * r, T.coal, 18, 0.08); glow(x, y, r * 0.3, 'rgba(255,240,170,0.6)');
  save(); ctx.beginPath(); ctx.arc(x, y, r, Math.PI * 1.05, Math.PI * 1.45); ctx.lineTo(x, y); ctx.closePath(); ctx.fillStyle = 'rgba(30,26,26,0.0)'; ctx.fill(); restore();
  if (o.tunnel) { const t = o.tunnel; rr(x - 10, y - r, 20, 2 * r * t, 6, T.coal); }
  if (o.labels) { const L = [['CRUST', 0.995, T.sand], ['MANTLE', 0.77, T.sand], ['OUTER CORE', 0.37, T.coal], ['INNER CORE', 0.08, T.coal]]; L.forEach(([n, k, c], i) => { const a = prog(o.lt || 99, 0.4 + i * 0.5, 0.4); if (a > 0) { pointer(x + r * 0.15, y - r * k, x + r + 120, y - r * k - 40 + i * 30, a, T.sand); label(n, x + r + 260, y - r * k - 40 + i * 30, 36, a, T.sand, T.coal); } }); }
  if (o.marker !== undefined) { const my = y - r + 2 * r * o.marker; circ(x, my, 16, T.gold); glow(x, my, 50, 'rgba(242,182,50,0.8)'); } }
function strata(u, scroll, cols) { const bh = 120; for (let i = -2; i < 14; i++) { const y = i * bh - (scroll % bh); const c = cols[(i + Math.floor(scroll / bh)) % cols.length + (i + Math.floor(scroll / bh) < 0 ? cols.length : 0)] || cols[0];
    ctx.beginPath(); ctx.moveTo(-300, y); for (let x = -300; x <= W + 300; x += 80) ctx.lineTo(x, y + Math.sin(x * 0.006 + i) * 18); ctx.lineTo(W + 300, y + bh + 30); ctx.lineTo(-300, y + bh + 30); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); }
  halftone(-200, -200, W + 400, H + 400, T.coal, 20, 0.12); }
function drill(x, y, s, u) { save(); ctx.translate(x, y); ctx.scale(s, s); rr(-40, -400, 80, 360, 10, '#9c9a94'); for (let i = 0; i < 6; i++) ln(-40, -380 + i * 60 + (u * 200 % 60), 40, -350 + i * 60 + (u * 200 % 60), '#6d6b66', 6);
  poly([[-50, -40], [50, -40], [0, 60]], T.gold); glow(0, 50, 60, 'rgba(255,200,80,0.6)'); restore(); }
function depthRuler(km, maxKm, labels) { const x = W - 150, y0 = 140, h = 760; rr(x - 8, y0, 16, h, 8, 'rgba(243,227,195,0.35)'); for (const [k, n] of labels) { const yy = y0 + h * k / maxKm; ln(x - 26, yy, x + 26, yy, T.sand, 4); txt(n, x - 40, yy, 26, { align: 'right', col: T.sand, w: 700 }); }
  const yy = y0 + h * clamp(km / maxKm); poly([[x + 20, yy], [x + 60, yy - 22], [x + 60, yy + 22]], T.gold); txt(Math.round(km).toLocaleString('en-US') + ' km', x + 70, yy + 46, 30, { align: 'right', col: T.gold }); }
function loopArrow(x, y, r, u, col) { save(); ctx.translate(x, y); ctx.rotate(u * 0.6); ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 1.6); ctx.strokeStyle = col; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); const a = Math.PI * 1.6; poly([[Math.cos(a) * r + 20, Math.sin(a) * r], [Math.cos(a) * r - 20, Math.sin(a) * r + 10], [Math.cos(a) * r - 5, Math.sin(a) * r - 25]], col); restore(); }
function swirl(u, col, n = 14) { const r = rng(7); for (let i = 0; i < n; i++) { const x = r() * W, y = 200 + r() * 700, rad = 60 + r() * 120; save(); alpha(0.5); ctx.beginPath(); ctx.arc(x + Math.sin(u + i) * 40, y, rad, u * (0.5 + r()) + i, u * (0.5 + r()) + i + 2.2); ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke(); restore(); } }
function clock(x, y, r, mins, maxM) { circ(x, y, r, T.sand); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.strokeStyle = T.coal; ctx.lineWidth = 10; ctx.stroke(); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.85, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(mins / 60)); ctx.closePath(); ctx.fillStyle = T.gold; ctx.fill();
  txt(Math.round(mins) + ' MIN', x, y + r + 50, 44, { col: T.sand }); }
function bar(x, y, w, h, p, col) { rr(x, y, w, h, h / 2, 'rgba(255,255,255,0.15)'); rr(x, y, Math.max(h, w * clamp(p)), h, h / 2, col); }
const RL = [[0, '0'], [70, 'CRUST'], [2900, 'MANTLE'], [5150, 'OUTER CORE'], [6371, 'CENTER']];
const SC = {
  hook(u, S) { shotsD(u, [
    [0, l => { warmBG(l); earthSection(W / 2, H / 2, 420, l, { tunnel: ease(prog(l, 0.6, 2.5)) }); diver(W / 2 + 430, 170, 0.7, l, { wave: true }); }, 'c', 0.01],
    [S(2), l => { warmBG(l, T.brown); const p = ease(prog(l, 0.2, 1.5)); rr(560, 160, 140, 760 * p + 1, 10, T.gold); rr(1220, 900 - 2 * p, 140, 2 * p + 2, 2, T.magma); label('TUNNEL ~12,700 km', 630, 100, 40, 1, T.gold, T.coal); label('DEEPEST HOLE ~12 km', 1290, 820, 40, 1, T.magma, '#fff'); circ(1290, 898, 10, T.magma); }, 's', 0.006],
    [S(4), l => { warmBG(l); earthSection(W / 2, H / 2, 420, l, { tunnel: 1, labels: true, lt: l }); }, 'd', 0.006],
    [S(5), l => { warmBG(l, T.terra); diver(W / 2, 420 + l * 40, 1.2, l); for (let i = 0; i < 8; i++) ln(W / 2 - 200 + i * 55, 140 - (l * 400 + i * 90) % 300, W / 2 - 200 + i * 55, 220 - (l * 400 + i * 90) % 300, 'rgba(243,227,195,0.5)', 6); label('HOW LONG IS THE FALL?', W / 2, 820, 50, prog(l, 0.4, 0.4), T.gold, T.coal); }, 's', 0.01],
    [S(7), l => { warmBG(l, T.brown); check(760, 480, 60, prog(l, 0.3, 0.4)); label('SOLID SCIENCE', 760, 640, 44, prog(l, 0.3, 0.4), T.teal, '#fff'); txt('?', 1180, 480, 160, { col: T.magma, a: prog(l, 1.0, 0.4) }); label('MYSTERY', 1180, 640, 44, prog(l, 1.0, 0.4), T.magma, '#fff'); }, 'd', 0.008]]); },
  crust(u, S) { shotsD(u, [
    [0, l => { strata(l, l * 40, ['#a7805c', '#8a6a4a', '#b48d63', '#7a5a3e']); depthRuler(lerp(0, 70, ease(prog(l, 0.5, 8))), 6371 * 0 + 120, [[0, '0'], [10, 'OCEAN CRUST'], [70, 'CONTINENT']]); diver(700, 420, 0.9, l); }, 'c', 0.004],
    [S(4), l => { warmBG(l); save(); ctx.translate(W / 2, H / 2 + 40); circ(0, 0, 340, '#d8483b'); circ(0, 0, 320, '#f5e9c8'); ctx.beginPath(); ctx.arc(0, 0, 340, -0.4, 0.4); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = '#f5e9c8'; ctx.fill(); restore();
      label('CRUST ≈ APPLE SKIN', W / 2, 140, 50, prog(l, 0.4, 0.4), T.gold, T.coal); }, 'i', 0.008],
    [S(5), l => { strata(l, 300 + l * 90, ['#9a7550', '#7f5f42', '#a27a52', '#6d4f37']); drill(W / 2, 520 + Math.min(l, 6) * 20, 1.0, l); depthRuler(lerp(0, 12.2, ease(prog(l, 0.3, 9))), 14, [[0, '0'], [12.2, 'KOLA 12.2']]); label('KOLA BOREHOLE 1970–1989', 520, 150, 44, prog(l, 0.3, 0.4), T.gold, T.coal); }, 's', 0.004],
    [S(7), l => { strata(l, 1400, ['#c05a2a', '#a8471f', '#d06a32']); glow(W / 2, 760, 400, 'rgba(255,120,40,0.6)'); drill(W / 2, 700, 1.0, l * 0.2); label('~180 °C', W / 2, 220, 70, prog(l, 0.3, 0.4), T.magma, '#fff'); }, 'd', 0.008],
    [S(9), l => { warmBG(l); earthSection(W / 2, H / 2 + 60, 380, l, { marker: 0.004 }); label('WE STOPPED HERE', W / 2 + 330, 180, 44, prog(l, 0.3, 0.4), T.gold, T.coal); arrow(W / 2 + 200, 220, W / 2 + 20, 290, prog(l, 0.5, 0.4), T.gold, 10); }, 's', 0.008]]); },
  mantle(u, S) { shotsD(u, [
    [0, l => { warmBG(l, T.mantle, T.brown); depthRuler(lerp(70, 2900, ease(prog(l, 0.3, 6))), 6371, RL); for (let i = 0; i < 3; i++) loopArrow(380 + i * 420, 560, 140, l + i, 'rgba(255,241,176,0.8)'); diver(W / 2, 260, 0.8, l); }, 'c', 0.006],
    [S(1), l => { warmBG(l, T.mantle, T.brown); swirl(l * 0.2, 'rgba(255,200,120,0.6)'); label('SOLID… BUT FLOWS', W / 2, 160, 54, prog(l, 0.3, 0.4), T.sand, T.coal); }, 'i', 0.008],
    [S(2), l => { warmBG(l, T.brown); save(); ctx.translate(W / 2 - 200, 560); ctx.scale(2.2, 2.2); rr(-60, -120, 120, 240, 60, '#f0c9a8'); rr(-50, -110, 100, 70 + 10 * Math.sin(l), 40, '#ffe8d6'); restore(); label('≈ FINGERNAIL SPEED', W / 2 + 300, 520, 50, prog(l, 0.4, 0.4), T.gold, T.coal); txt('a few cm / year', W / 2 + 300, 640, 40, { col: T.sand }); }, 's', 0.008],
    [S(3), l => { warmBG(l); const gx = 0; ctx.fillStyle = T.crust; ctx.beginPath(); ctx.moveTo(-300, 700); ctx.lineTo(700 + Math.min(l, 4) * 20, 700); ctx.lineTo(820, 450); ctx.lineTo(940, 700); ctx.lineTo(W + 300, 700); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
      glow(820, 450, 120, 'rgba(255,90,31,0.8)', 0.6 + 0.4 * Math.sin(l * 4)); for (let i = 0; i < 3; i++) loopArrow(300 + i * 650, 880, 90, l + i, T.magma); label('CONTINENTS • MOUNTAINS • VOLCANOES', W / 2, 160, 44, prog(l, 0.3, 0.4), T.sand, T.coal); }, 'd', 0.008]]); },
  outer(u, S) { shotsD(u, [
    [0, l => { warmBG(l, T.outer, T.terra); swirl(l, 'rgba(255,241,176,0.8)', 20); depthRuler(lerp(2900, 5150, ease(prog(l, 0.3, 8))), 6371, RL); label('LIQUID METAL', W / 2, 160, 56, prog(l, 0.3, 0.4), T.coal, T.gold); diver(W / 2, 520, 0.85, l, { heat: 0.7 }); }, 'c', 0.006],
    [S(1), l => { warmBG(l, T.outer, T.terra); const x = 600, y = 540; rr(x - 30, y - 300, 60, 330, 30, T.sand); circ(x, y + 40, 55, T.sand); circ(x, y + 40, 40, T.magma); rr(x - 16, y - 260, 32, 300, 16, T.magma); label('4,000–5,000 °C', x + 420, y - 100, 60, prog(l, 0.3, 0.4), T.magma, '#fff'); txt('IRON + NICKEL', x + 420, y + 40, 48, { col: T.coal }); }, 's', 0.008],
    [S(2), l => { warmBG(l, T.coal, '#0d0b0b'); earthSection(W / 2, H / 2, 230, l); for (let i = 1; i <= 4; i++) { save(); alpha(0.7 - i * 0.12); ctx.beginPath(); ctx.ellipse(W / 2, H / 2, 230 + i * 80, 330 + i * 90, 0, 0, TAU); ctx.strokeStyle = T.teal; ctx.lineWidth = 9; ctx.stroke(); restore(); } label('MAGNETIC SHIELD', W / 2, 140, 50, prog(l, 0.5, 0.4), T.teal, '#fff'); }, 'i', 0.008]]); },
  inner(u, S) { shotsD(u, [
    [0, l => { warmBG(l, T.inner, T.outer); depthRuler(lerp(5150, 6371, ease(prog(l, 0.3, 6))), 6371, RL); circ(W / 2 - 100, 540, 260, T.inner); glow(W / 2 - 100, 540, 380, 'rgba(255,241,176,0.9)'); halftone(W / 2 - 360, 280, 520, 520, T.gold, 20, 0.25); }, 'c', 0.008],
    [S(1), l => { warmBG(l, T.coal, '#0d0b0b'); circ(620, 540, 240, T.inner); glow(620, 540, 320, 'rgba(255,241,176,0.7)'); circ(1300, 540, 340, '#c9c3b8'); halftone(960, 200, 680, 680, '#8d877c', 22, 0.35); label('INNER CORE ~2,400 km', 620, 140, 40, 1, T.gold, T.coal); label('OUR MOON ~3,500 km', 1300, 140, 40, 1, T.sand, T.coal); }, 's', 0.006],
    [S(2), l => { warmBG(l, T.inner, T.magma); circ(560, 520, 200, T.inner); glow(560, 520, 280, 'rgba(255,255,255,0.7)'); circ(1360, 520, 200, '#ffd36b'); glow(1360, 520, 300, 'rgba(255,200,80,0.8)'); txt('≈', W / 2, 520, 140, { col: T.coal }); label('CORE 5,000+ °C', 560, 820, 44, 1, T.coal, T.gold); label('SUN SURFACE ~5,500 °C', 1360, 820, 44, 1, T.coal, T.gold); }, 'i', 0.006],
    [S(4), l => { warmBG(l, T.outer, T.terra); circ(W / 2, 540, 180, T.inner); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, k = 0.5 + 0.5 * Math.sin(l * 4); arrow(W / 2 + Math.cos(a) * (420 - 30 * k), 540 + Math.sin(a) * (420 - 30 * k), W / 2 + Math.cos(a) * 220, 540 + Math.sin(a) * 220, 1, T.coal, 12); } label('3 MILLION × AIR PRESSURE', W / 2, 150, 48, prog(l, 0.8, 0.4), T.coal, T.gold); }, 'd', 0.008],
    [S(8), l => { warmBG(l); earthSection(W / 2, H / 2 + 40, 380, l); const R = rng(3); for (let i = 0; i < 5; i++) { const a0 = -2.3 + i * 0.25, p = (l * 0.4 + i * 0.15) % 1; ctx.beginPath(); ctx.moveTo(W / 2 + Math.cos(a0) * 380, H / 2 + 40 + Math.sin(a0) * 380); const tx = W / 2 + Math.cos(a0 + 2.8) * 380 * p, ty = H / 2 + 40 + Math.sin(a0 + 2.8) * 380 * p; ctx.lineTo(lerp(W / 2 + Math.cos(a0) * 380, tx, 1), lerp(H / 2 + 40 + Math.sin(a0) * 380, ty, 1)); ctx.strokeStyle = 'rgba(47,143,138,0.9)'; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]); }
      label('1936 – INGE LEHMANN', W / 2, 140, 48, prog(l, 0.8, 0.4), T.teal, '#fff'); }, 's', 0.006],
    [S(10), l => { warmBG(l, T.outer, T.coal); circ(W / 2, 520, 220, T.inner); halftone(W / 2 - 220, 300, 440, 440, T.gold, 20, 0.3); loopArrow(W / 2, 520, 300, Math.sin(l * 0.8) * 1.2, T.sand); txt('?', W / 2 + 420, 300, 140, { col: T.magma }); label('2023 STUDY: SPIN PAUSED?', W / 2, 140, 46, prog(l, 0.4, 0.4), T.magma, '#fff'); label('DEBATED', W / 2 + 440, 470, 40, prog(l, 4.0, 0.4), T.sand, T.coal); }, 'i', 0.006]]); },
  fall(u, S) { shotsD(u, [
    [0, l => { warmBG(l, T.brown); rr(W / 2 - 90, -300, 180, H + 600, 40, '#120f0f'); diver(W / 2, 200 + l * 60, 0.9, l, { tilt: 0.3 }); label('NO AIR, NO MELTING (PRETEND)', W / 2, 140, 40, prog(l, 0.6, 0.4), T.sand, T.coal); }, 'c', 0.006],
    [S(2), l => { warmBG(l); earthSection(W / 2 - 200, H / 2, 380, l, { tunnel: 1, marker: clamp(l / 6) }); const v = Math.sin(Math.PI * clamp(l / 6)) * 7.9; bar(1150, 500, 600, 50, v / 8, T.gold); txt(v.toFixed(1) + ' km/s', 1450, 620, 56, { col: T.sand }); txt('SPEED', 1450, 440, 40, { col: T.sand }); }, 's', 0.004],
    [S(5), l => { warmBG(l, T.brown); clock(W / 2, 480, 220, lerp(0, 42, ease(prog(l, 0.2, 3))), 60); label('?', W / 2, 140, 60, 1, T.gold, T.coal); }, 'i', 0.006],
    [S(6), l => { warmBG(l, T.coal, '#0d0b0b'); panel(60, 260, 880, 495, () => { warmBG(l, T.terra); clock(W / 2, 430, 260, lerp(0, 42, ease(prog(l, 0.3, 2))), 60); txt('~42 MIN', W / 2, 860, 150, { col: T.sand }); }); panel(980, 260, 880, 495, () => { warmBG(l, T.teal, T.coal); clock(W / 2, 430, 260, lerp(0, 38, ease(prog(l, S(8) - S(6), 2))), 60); txt('~38 MIN', W / 2, 860, 150, { col: T.sand, a: prog(l, S(8) - S(6), 0.4) }); }, 30);
      label('VERSION 1: EVEN EARTH', 500, 840, 40, prog(l, 0.3, 0.4), T.gold, T.coal); label('VERSION 2: KLOTZ 2015', 1420, 840, 40, prog(l, S(8) - S(6), 0.4), T.teal, '#fff'); }, 'd', 0.003]]); },
  end(u, S) { shotsD(u, [
    [0, l => { warmBG(l); earthSection(W / 2, H / 2 + 40, 400, l, { marker: 0.003 }); label('WE BARELY SCRATCHED IT', W / 2, 140, 50, prog(l, 0.4, 0.4), T.gold, T.coal); }, 'c', 0.008],
    [S(3), l => { warmBG(l, T.coal, '#0d0b0b'); circ(600, 520, 220, '#c4572e'); halftone(380, 300, 440, 440, '#7a2e14', 22, 0.4); circ(1320, 520, 200, '#cfcac0'); halftone(1120, 320, 400, 400, '#8d877c', 22, 0.4); drill(600, 300, 0.5, l); drill(1320, 320, 0.5, l);
      label('MARS?', 600, 820, 54, prog(l, 0.4, 0.4), T.magma, '#fff'); label('MOON?', 1320, 820, 54, prog(l, 1.0, 0.4), T.sand, T.coal); diver(W / 2, 260, 0.8, l, { wave: true }); }, 'i', 0.008],
    [S(5), l => { warmBG(l); earthSection(W / 2, 470, 300, l, { tunnel: 1 }); txt('SUBSCRIBE', W / 2, 830, 90, { col: T.gold, s: pop(l, 0.3) }); }, 's', 0.006]]); },
};
