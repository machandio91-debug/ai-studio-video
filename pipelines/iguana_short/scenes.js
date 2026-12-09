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
// ---------- Iguana / dengue Short – NEW LOOK: cream lab paper, thick ink line-art, emerald/lime/magenta ----------
const G = { paper: '#f5f0dc', paper2: '#e9e1c2', ink: '#16241c', em: '#13704a', lime: '#b6f23b', mag: '#e0407a', grey: '#a9a79a', sky: '#9fd8c8' };
const CX = W / 2, CY = 820;
function paperBG(u, tint = G.paper) { ctx.fillStyle = tint; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.strokeStyle = 'rgba(22,36,28,0.07)'; ctx.lineWidth = 2;
  for (let x = -300; x < W + 300; x += 60) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); } for (let y = -300; y < H + 300; y += 60) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); } }
function ink(fill, w = 9) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } ctx.strokeStyle = G.ink; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function blob(x, y, rx, ry, fill, rot = 0, w = 9) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ink(fill, w); }
function leaf(x, y, s, rot, col) { save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(80 * s, -60 * s, 200 * s, 0); ctx.quadraticCurveTo(80 * s, 60 * s, 0, 0); ink(col, 7); ctx.beginPath(); ctx.moveTo(10 * s, 0); ctx.lineTo(180 * s, 0); ink(null, 4); restore(); }
function iguana(x, y, s, u, o = {}) { save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s); const b = Math.sin(u * 3) * 6;
  ctx.beginPath(); ctx.moveTo(-200, 40); ctx.quadraticCurveTo(-420, 80 + b, -520, -20 + b); ink(null, 22); ctx.beginPath(); ctx.moveTo(-200, 40); ctx.quadraticCurveTo(-420, 80 + b, -520, -20 + b); ctx.strokeStyle = G.em; ctx.lineWidth = 12; ctx.stroke();
  for (const [lx, ly] of [[-150, 60], [-40, 70], [90, 60], [170, 55]]) { ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 20, ly + 70); ink(null, 18); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 20, ly + 70); ctx.strokeStyle = G.em; ctx.lineWidth = 9; ctx.stroke(); }
  blob(0, 20, 230, 80, G.em); for (let i = 0; i < 9; i++) { const sx = -170 + i * 42; ctx.beginPath(); ctx.moveTo(sx, -50); ctx.lineTo(sx + 14, -95 - (i % 2) * 15); ctx.lineTo(sx + 28, -48); ink(G.lime, 6); }
  blob(230, -20, 95, 62, G.em, -0.15); blob(200, 40, 30, 40, '#e8d06a', 0, 6); circ(255, -40, 16, '#fff'); ctx.beginPath(); ctx.arc(255, -40, 16, 0, TAU); ink(null, 5); circ(260 + Math.sin(u) * 3, -40, 7, G.ink);
  for (let i = 0; i < 6; i++) circ(-120 + i * 50, 30 + (i % 2) * 20, 9, 'rgba(182,242,59,0.7)'); restore(); }
function virus(x, y, r, u, col = G.mag) { save(); ctx.translate(x, y); ctx.rotate(u * 0.6); for (let i = 0; i < 10; i++) { const a = i * TAU / 10; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); ctx.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); ink(null, 7); circ(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5, r * 0.14, col); }
  blob(0, 0, r, r, col, 0, 7); circ(-r * 0.3, -r * 0.3, r * 0.22, 'rgba(255,255,255,0.5)'); restore(); }
function mosquito(x, y, s, u) { save(); ctx.translate(x, y); ctx.scale(s, s); for (const k of [-1, 1]) { save(); ctx.rotate(k * (0.4 + 0.25 * Math.sin(u * 40))); blob(k * 60, -60, 70, 26, 'rgba(159,216,200,0.6)', k * 0.5, 5); restore(); }
  blob(0, 0, 120, 26, '#6d6a5a'); for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 30, 10); ctx.lineTo(i * 40, 90); ink(null, 5); } blob(140, -6, 34, 30, '#4a473c'); ctx.beginPath(); ctx.moveTo(170, 0); ctx.lineTo(260, 30); ink(null, 5); restore(); }
function dish(x, y, r) { blob(x, y + 18, r, r * 0.32, G.paper2); blob(x, y, r, r * 0.32, '#dff3ec'); }
function dna(x, y, h, u, a = 1) { save(); alpha(a); for (let i = 0; i < 14; i++) { const t = i / 13, yy = y - h / 2 + t * h, ph = u * 3 + t * 6; const x1 = x + Math.sin(ph) * 50, x2 = x - Math.sin(ph) * 50; ln(x1, yy, x2, yy, G.ink, 5); circ(x1, yy, 12, G.lime); circ(x2, yy, 12, G.em); } restore(); }
function cellGrid(u, deadP, x0, y0, cols, rows, gap, liveIdx) { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c, x = x0 + c * gap, y = y0 + r * gap; const alive = liveIdx.includes(i); const k = alive ? 0 : clamp(deadP * 1.4 - (i % 5) * 0.08);
  blob(x, y, gap * 0.4, gap * 0.36, alive ? G.lime : (k > 0.5 ? G.grey : '#f7c6d6'), 0, 6); circ(x, y, gap * 0.1, alive ? G.em : '#6d6a5a'); if (k > 0.5) { ln(x - 20, y - 20, x + 20, y + 20, G.ink, 5); ln(x + 20, y - 20, x - 20, y + 20, G.ink, 5); }
  if (alive) glow(x, y, gap * 0.6, 'rgba(182,242,59,0.35)', 0.5 + 0.5 * Math.sin(u * 4)); } }
function zoomTo(l, d = 0.5) { const k = ease(clamp(l / d)); return 1.6 - 0.6 * k; }
const SC = {
  hook(u, S) { shots(u, [[0, l => { paperBG(l, '#eef3dc'); leaf(-40, 300, 1.4, 0.3, G.lime); leaf(W + 30, 1350, 1.6, 3.4, G.em); leaf(W - 60, 260, 1.0, 2.6, G.sky);
      save(); const z = zoomTo(l); ctx.translate(CX, CY); ctx.scale(z, z); ctx.translate(-CX, -CY); iguana(CX - 30, CY + 60, 1.15, l); restore();
      virus(CX + 300, 430, 70, l); txt('?', CX + 300, 430, 70, { col: '#fff', w: 900, shadow: false }); diver(190, 1180, 0.7, l); }, 'c', 0.01]]); },
  dengue(u, S) { shots(u, [[0, l => { paperBG(l); mosquito(CX - 60, 620 + Math.sin(l * 3) * 20, 1.4, l); const R = rng(5); for (let i = 0; i < 6; i++) virus(150 + R() * 780, 900 + R() * 330, 34 + R() * 20, l + i);
      label('MILLIONS / YEAR', CX, 400, 52, prog(l, 1.0, 0.4), G.mag, '#fff'); label('NO SIMPLE CURE', CX, 1300, 50, prog(l, S(0) + 3.2, 0.4), G.ink, G.paper); }, 'c', 0.01]]); },
  lab(u, S) { shots(u, [[0, l => { paperBG(l, '#e8f2ec'); iguana(CX - 120, 520, 0.55, l); dna(CX + 260, 520, 330, l); const p = ease(prog(l, 1.2, 1.2)); arrow(CX + 260, 720, CX + 60, lerp(720, 980, p), p, G.em, 12);
      dish(CX, 1080, 300); label('HUMAN CELLS', CX, 1250, 46, prog(l, 2.0, 0.4), G.em, '#fff'); }, 'c', 0.01],
      [S(0) + 4.6, l => { paperBG(l, '#e8f2ec'); dish(CX, 900, 380); cellGrid(l, 0, CX - 240, 760, 5, 3, 120, []); for (let i = 0; i < 5; i++) virus(150 + i * 190, 520 + Math.sin(l * 2 + i) * 30 + ease(prog(l, 0.3, 1.5)) * 150, 32, l + i); label('+ DENGUE', CX, 380, 52, prog(l, 0.2, 0.4), G.mag, '#fff'); }, 'x', 0.012]]); },
  cells(u, S) { shots(u, [[0, l => { paperBG(l, '#f3ece0'); dish(CX, 880, 420); cellGrid(l, ease(prog(l, 0.4, 2.5)), CX - 300, 700, 6, 4, 120, [8, 9, 14, 15]);
      label('ONE IGUANA GENE', CX, 400, 52, prog(l, S(0) + 3.2, 0.4), G.em, '#fff'); if (l > S(0) + 3.2) { save(); alpha(prog(l, S(0) + 3.2, 0.4)); ctx.beginPath(); ctx.arc(CX - 300 + 2.5 * 120, 700 + 1.5 * 120, 170, 0, TAU); ink(null, 8); restore(); } }, 'c', 0.012]]); },
  more(u, S) { shots(u, [[0, l => { paperBG(l, '#eef3dc'); const names = [['DENGUE', G.mag], ['YELLOW FEVER', '#f2b632'], ['WEST NILE', '#6a8cff']];
      names.forEach(([n, c], i) => { const y = 560 + i * 280, a = prog(l, 0.3 + i * 0.9, 0.4); if (a <= 0) return; save(); alpha(a); virus(260, y, 60, l + i, c); txt(n, 600, y, 50, { col: G.ink, w: 900, shadow: false });
        ctx.beginPath(); ctx.moveTo(880, y - 70); ctx.lineTo(960, y - 40); ctx.lineTo(960, y + 20); ctx.quadraticCurveTo(920, y + 80, 880, y + 95); ctx.quadraticCurveTo(840, y + 80, 800, y + 20); ctx.lineTo(800, y - 40); ctx.closePath(); ink(G.lime, 7); restore(); }); }, 'c', 0.008]]); },
  careful(u, S) { shots(u, [[0, l => { paperBG(l); blob(CX, 820, 200, 220, '#dff3ec'); ctx.beginPath(); ctx.moveTo(CX - 70, 600); ctx.lineTo(CX - 70, 450); ctx.lineTo(CX + 70, 450); ctx.lineTo(CX + 70, 600); ink('#dff3ec'); cellGrid(l, 0, CX - 80, 820, 3, 1, 80, [0, 1, 2]);
      label('LAB CELLS ONLY', CX, 1160, 52, prog(l, 0.6, 0.4), G.ink, G.paper); txt('NO IGUANA GENE FOR YOU', CX, 380, 48, { col: G.mag, w: 900, shadow: false, a: prog(l, S(1) + 0.4, 0.4) }); }, 'c', 0.008],
      [S(2), l => { paperBG(l, '#e8f2ec'); const p = pop(l, 0.3); save(); ctx.translate(CX, 820); ctx.rotate(-0.5); ctx.scale(p, p); blob(-90, 0, 110, 70, G.lime, 0, 9); blob(90, 0, 110, 70, G.em, 0, 9); rr(-90, -70, 180, 140, 0, 'rgba(0,0,0,0)'); restore();
        label('NEW ANTIVIRAL DRUG?', CX, 1120, 52, prog(l, 0.8, 0.4), G.em, '#fff'); diver(CX + 320, 480, 0.75, l, { wave: true }); }, 'x', 0.01]]); },
  end(u, S) { shots(u, [[0, l => { paperBG(l, '#eef3dc'); leaf(-40, 300, 1.4, 0.3, G.lime); leaf(W + 30, 1350, 1.6, 3.4, G.em); iguana(CX - 30, CY + 60, 1.15, l);
      ctx.beginPath(); const sx = CX + 280, sy = 470; ctx.moveTo(sx, sy - 90); ctx.lineTo(sx + 90, sy - 50); ctx.lineTo(sx + 90, sy + 20); ctx.quadraticCurveTo(sx + 45, sy + 100, sx, sy + 120); ctx.quadraticCurveTo(sx - 45, sy + 100, sx - 90, sy + 20); ctx.lineTo(sx - 90, sy - 50); ctx.closePath(); ink(G.lime, 9); }, 'c', 0.01]]); },
};
