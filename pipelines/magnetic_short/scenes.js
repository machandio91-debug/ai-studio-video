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
// ---------- Magnetic field Short (original art) ----------
const M = { s0: '#070818', s1: '#1a1650', shield: 'rgba(90,200,255,', core0: '#fff1a8', core1: '#ffb347', core2: '#ff6a2a', mantle: '#b0473a', crust: '#5b3b8c' };
const bg = u => nightSky(u, M.s0, M.s1, 170);
const EX = W / 2, EY = 820;
function fieldLines(x, y, r, a, u) { if (a <= 0) return; save(); alpha(a); ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (let i = 1; i <= 5; i++) { const k = 1 + i * 0.42; for (const sgn of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + sgn * r * k * 0.55, y, r * k * 0.62, r * k * 0.9, 0, 0, TAU); ctx.strokeStyle = M.shield + (0.55 - i * 0.07) + ')'; ctx.stroke(); } }
  // moving sparks along lines
  for (let i = 0; i < 18; i++) { const k = 1 + (1 + i % 5) * 0.42, sgn = i % 2 ? 1 : -1, th = u * 0.9 + i * 0.7; circ(x + sgn * r * k * 0.55 + Math.cos(th) * r * k * 0.62, y + Math.sin(th) * r * k * 0.9, 6, '#bff4ff'); }
  restore(); glow(x, y, r * 2.2, 'rgba(60,170,255,0.18)', a); }
function particles(u, x0, y0, tx, ty, n, a, deflect = 0) { if (a <= 0) return; save(); alpha(a); const r = rng(9);
  for (let i = 0; i < n; i++) { const k = ((u * 0.35 + r()) % 1), sp = (r() - 0.5) * 420; let x = lerp(x0, tx, k), y = lerp(y0 + sp, ty + sp * 0.4, k);
    if (deflect) { const dx = x - EX, dy = y - EY, d = Math.hypot(dx, dy); if (d < 560) { const push = (560 - d) * deflect; x += dx / d * push; y += dy / d * push; } }
    circ(x, y, 5 + r() * 4, i % 3 ? P.lava2 : P.pink); } restore(); }
function compass(x, y, r, ang) { circ(x, y, r + 16, '#2a2f6b'); circ(x, y, r, P.white); for (let i = 0; i < 4; i++) { const a = i * TAU / 4; ln(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, P.ink, 8); }
  txt('N', x, y - r * 0.62, r * 0.28, { col: P.ink, shadow: false, w: 900 });
  save(); ctx.translate(x, y); ctx.rotate(ang); poly([[0, -r * 0.7], [r * 0.12, 0], [-r * 0.12, 0]], P.lava0); poly([[0, r * 0.7], [r * 0.12, 0], [-r * 0.12, 0]], '#7a7898'); restore(); circ(x, y, r * 0.08, P.ink); }
function turtle(x, y, s, u, lost) { save(); ctx.translate(x, y); ctx.rotate(lost ? Math.sin(u * 1.7) * 0.9 : 0); ctx.scale(s, s);
  for (const [fx, fy] of [[-60, -45], [60, -45], [-55, 50], [55, 50]]) ell(fx, fy + Math.sin(u * 4 + fx) * 6, 30, 16, '#5ee39a', fx > 0 ? 0.5 : -0.5);
  ell(0, -95, 30, 34, '#5ee39a'); circ(-11, -105, 5, P.ink); circ(11, -105, 5, P.ink);
  ell(0, 0, 80, 95, '#2ec4b6'); ell(0, 0, 60, 74, '#1f9e8f'); for (const [hx, hy] of [[0, -30], [-28, 15], [28, 15], [0, 48]]) ell(hx, hy, 20, 18, '#2ec4b6');
  restore(); }
function satellite(x, y, s, u) { save(); ctx.translate(x, y); ctx.rotate(Math.sin(u) * 0.15); ctx.scale(s, s); rr(-150, -30, 100, 60, 8, '#3a6fd8'); rr(50, -30, 100, 60, 8, '#3a6fd8'); for (const sx of [-130, -100, -70, 70, 100, 130]) ln(sx, -28, sx, 28, '#8fb3ff', 3); rr(-50, -45, 100, 90, 16, '#d9dcf0'); circ(0, -60, 14, P.lava2); restore(); }
const SC = {
  hook(u, S, D) { shots(u, [[0, l => { bg(l); fieldLines(EX, EY, 230, l < S(1) ? 1 : clamp(1 - (l - S(1)) * 1.5) * (Math.sin(l * 40) > 0 ? 1 : 0.3), l); globe(EX, EY, 230, l); diver(EX + 300, EY - 330, 0.9, l, { wave: true });
      if (l > S(1)) label('SHIELD: OFF', EX, EY + 380, 54, prog(l, S(1) + 0.3, 0.4), P.lava0, P.white); }, 'c', 0.012]]); },
  core(u, S, D) { shots(u, [[0, l => { bg(l); const r = 360; glow(EX, EY, r * 1.3, 'rgba(255,140,60,0.25)');
      circ(EX, EY, r, M.crust); circ(EX, EY, r * 0.86, M.mantle); circ(EX, EY, r * 0.55, rg(EX, EY, 10, r * 0.55, [[0, M.core0], [0.5, M.core1], [1, M.core2]]));
      save(); ctx.beginPath(); ctx.arc(EX, EY, r * 0.55, 0, TAU); ctx.clip(); for (let i = 0; i < 6; i++) { const a = l * 1.2 + i; ctx.beginPath(); ctx.arc(EX, EY, r * (0.3 + i * 0.04), a, a + 1.6); ctx.strokeStyle = 'rgba(255,240,200,0.55)'; ctx.lineWidth = 10; ctx.stroke(); } restore();
      circ(EX, EY, r * 0.22, M.core0); glow(EX, EY, r * 0.4, 'rgba(255,230,150,0.6)');
      label('LIQUID IRON', EX, EY + r + 90, 50, prog(l, 1.2, 0.4), P.lava2, P.ink); pointer(EX + 200, EY + r + 50, EX + 120, EY + 120, prog(l, 1.2, 0.5));
      diver(EX - 330, EY - 420, 0.7, l); }, 'c', 0.01]]); },
  wind(u, S, D) { shots(u, [[0, l => { bg(l); glow(120, 420, 420, 'rgba(255,200,80,0.55)'); circ(60, 380, 170, rg(60, 380, 10, 170, [[0, '#fff6c8'], [1, '#ffb347']]));
      particles(l, 120, 460, W + 200, EY + 200, 90, 1, 0.9); fieldLines(EX + 120, EY + 80, 170, 1, l); globe(EX + 120, EY + 80, 170, l);
      label('SOLAR WIND', 300, 700, 46, prog(l, 0.6, 0.4), P.lava2, P.ink); check(EX + 120, EY + 380, 50, prog(l, S(0) + 3.5, 0.4)); }, 'c', 0.01]]); },
  lost(u, S, D) { shots(u, [[0, l => { bg(l); compass(EX, EY - 40, 270, Math.sin(l * 1.3) * 2.6 + Math.sin(l * 3.1) * 0.7); label('N = ???', EX, EY + 320, 56, prog(l, 0.8, 0.4), P.lava0, P.white); }, 'c', 0.01],
      [S(0) + 2.6, l => { bg(l); sea(1150, l, '#0a6fb0', '#063a6b'); turtle(EX, EY + 40, 1.6, l, true); for (let i = 0; i < 3; i++) txt('?', EX - 260 + i * 260, EY - 330 + Math.sin(l * 3 + i) * 20, 120, { col: P.yellow, w: 900 }); }, 'x', 0.01]]); },
  rad(u, S, D) { shots(u, [[0, l => { bg(l); globe(EX, EY + 520, 420, l); satellite(EX, EY - 260, 1.4, l); particles(l, -100, 300, W + 100, EY, 70, 1, 0); glow(EX, EY - 260, 200, 'rgba(255,80,60,0.45)', 0.5 + 0.5 * Math.sin(l * 6));
      radIcon(EX + 300, EY - 470, 60, P.rad, prog(l, 0.8, 0.4)); diver(EX - 280, EY - 50, 0.75, l, { heat: 0.6 }); }, 'c', 0.01],
      [S(1), l => { bg(l); const gy = 1180; ctx.fillStyle = lg(0, gy - 420, 0, gy, [[0, 'rgba(90,200,255,0)'], [1, 'rgba(90,200,255,0.55)']]); ctx.fillRect(-200, gy - 420, W + 400, 420); particles(l, -100, 200, W + 100, gy - 560, 60, 1, 0);
        hills(gy, '#2ec4b6', 40, 2); human(EX, gy - 10, 1.4, l); label('ATMOSPHERE', EX, gy - 470, 50, prog(l, 0.5, 0.4), P.cyan, P.ink); check(EX + 240, gy - 260, 50, prog(l, 1.5, 0.4)); }, 'x', 0.01]]); },
  flip(u, S, D) { shots(u, [[0, l => { bg(l); const f = ease(prog(l, 1.0, 1.6)); fieldLines(EX, EY, 230, 1, l); globe(EX, EY, 230, l);
      const nY = lerp(EY - 300, EY + 300, f); label('N', EX, nY, 60, 1, P.lava0, P.white); label('S', EX, EY * 2 - nY, 60, 1, P.cyan, P.ink); diver(EX + 320, EY - 360, 0.75, l, { wave: true }); }, 'c', 0.01],
      [S(2), l => { bg(l); const x0 = 120, x1 = W - 120, y = EY; ln(x0, y, x1, y, P.white, 8); for (let i = 0; i <= 6; i++) { const x = lerp(x0, x1, i / 6); ln(x, y - 30, x, y + 30, P.white, 6); }
        const px = lerp(x1, x0 + (x1 - x0) * 0.35, ease(prog(l, 0.3, 1.2))); circ(px, y, 26, P.yellow); glow(px, y, 80, 'rgba(255,210,63,0.6)');
        txt('NOW', x1, y + 90, 46, { col: P.white }); label('~780,000 YEARS AGO', EX, y - 160, 50, prog(l, 1.3, 0.4), P.yellow, P.ink); }, 'x', 0.01]]); },
  end(u, S, D) { shots(u, [[0, l => { bg(l); fieldLines(EX, EY, 230, ease(prog(l, 0.2, 0.8)), l); globe(EX, EY, 230, l); diver(EX + 300, EY - 330, 0.9, l, { wave: true }); label('SHIELD: ON', EX, EY + 380, 54, prog(l, 0.4, 0.4), P.green, P.ink); }, 'c', 0.012]]); },
};
