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
// ---------- Empty universe Short (original art) ----------
const bg = u => nightSky(u, '#060716', '#1b1450', 170);
const CX = W / 2, CY = 820;
function galaxy(x, y, r, u, a = 1) { save(); alpha(a); glow(x, y, r * 1.2, 'rgba(160,120,255,0.35)'); const R = rng(5);
  for (let i = 0; i < 520; i++) { const arm = i % 2, t = R() * 3.2, ang = t * 2.2 + arm * Math.PI + u * 0.15, rr0 = t / 3.2 * r, sp = (R() - 0.5) * r * 0.12;
    const px = x + Math.cos(ang) * rr0 + sp, py = y + Math.sin(ang) * rr0 * 0.55 + sp * 0.5; circ(px, py, 2 + R() * 3, i % 7 ? '#d9ccff' : P.yellow); }
  glow(x, y, r * 0.35, 'rgba(255,230,170,0.9)'); circ(x, y, r * 0.08, '#fff5d6'); restore(); }
function grain(x, y, s, u) { glow(x, y, 70 * s, 'rgba(255,210,120,0.7)'); poly([[x - 14 * s, y - 6 * s], [x - 4 * s, y - 16 * s], [x + 12 * s, y - 10 * s], [x + 15 * s, y + 6 * s], [x + 2 * s, y + 14 * s], [x - 12 * s, y + 9 * s]], '#f3c66b'); }
function cubeOutline(x, y, s, a) { if (a <= 0) return; save(); alpha(a); ctx.strokeStyle = 'rgba(120,200,255,0.8)'; ctx.lineWidth = 6; const d = s * 0.35;
  ctx.strokeRect(x - s / 2, y - s / 2, s, s); ctx.strokeRect(x - s / 2 + d, y - s / 2 - d, s, s); for (const [ax, ay] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ln(x + ax * s / 2, y + ay * s / 2, x + ax * s / 2 + d, y + ay * s / 2 - d, 'rgba(120,200,255,0.8)', 6); restore(); }
const SC = {
  hook(u, S, D) { shots(u, [[0, l => { bg(l); galaxy(CX, CY, 420, l); diver(CX + 320, CY - 380, 0.85, l, { wave: true }); label('EMPTY?', CX, CY + 380, 58, prog(l, 0.6, 0.4), P.yellow, P.ink); }, 'c', 0.015],
      [S(1), l => { bg(l); human(CX, CY + 300, 2.4, l); diver(CX + 300, CY - 330, 0.8, l); label('YOU TOO?', CX, CY + 420, 58, prog(l, 0.2, 0.4), P.pink, P.white); }, 'x', 0.012]]); },
  space(u, S, D) { shots(u, [[0, l => { bg(l); const k = 1 + 0.03 * l; cubeOutline(CX - 60, CY + 60, 520 * k, fade(l, 0.2)); const p = 0.6 + 0.4 * Math.sin(l * 4);
      glow(CX - 20, CY + 30, 90, 'rgba(120,230,255,0.8)', p); circ(CX - 20, CY + 30, 12, '#dff8ff');
      label('1 m³', CX - 60, CY - 290, 50, prog(l, 0.5, 0.4), P.white, P.ink); label('~1 ATOM', CX, CY + 420, 56, prog(l, 1.6, 0.4), P.cyan, P.ink); diver(CX + 330, CY - 420, 0.7, l); }, 'c', 0.012]]); },
  stars(u, S, D) { shots(u, [[0, l => { bg(l); const g = ease(prog(l, 0.3, 1.2)); grain(CX - 330, CY, 2.2, l); circ(CX - 330, CY, lerp(170, 0.1, g), rg(CX - 330, CY, 10, 170, [[0, '#fff6c8'], [1, '#ffb347']]));
      label('SUN', CX - 330, CY + 170, 44, prog(l, 1.4, 0.4), P.yellow, P.ink); }, 'c', 0.01],
      [S(0) + 3.2, l => { bg(l); grain(140, CY, 1.6, l); grain(W - 140, CY, 1.6, l); const p = ease(prog(l, 0.2, 1.4)); ctx.setLineDash([18, 18]); ln(190, CY, lerp(190, W - 190, p), CY, P.white, 6); ctx.setLineDash([]);
        label('~30 km', CX, CY - 110, 60, prog(l, 1.2, 0.4), P.yellow, P.ink); txt('SUN', 140, CY + 110, 40); txt('NEXT STAR', W - 160, CY + 110, 40); diver(CX, CY + 330, 0.7, l); }, 'x', 0.008]]); },
  atom(u, S, D) { shots(u, [[0, l => { bg(l); const R = rng(3); for (let i = 0; i < 60; i++) { const a = R() * TAU + l * (0.6 + R()), rr0 = 140 + R() * 260; circ(CX + Math.cos(a) * rr0, CY + Math.sin(a) * rr0 * 0.9, 5, 'rgba(120,220,255,0.7)'); }
      glow(CX, CY, 70, 'rgba(255,120,80,0.8)'); circ(CX, CY, 16, P.lava1); label('ATOM', CX, CY - 470, 50, prog(l, 0.4, 0.4), P.cyan, P.ink); }, 'c', 0.015],
      [S(1), l => { bg(l); ell(CX, CY, 470, 300, '#1f6f4a'); ell(CX, CY, 400, 240, '#2ec4b6'); ell(CX, CY, 300, 160, '#3fd18c'); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(CX, CY, 300, 160, 0, 0, TAU); ctx.stroke();
        const p = 0.6 + 0.4 * Math.sin(l * 5); glow(CX, CY, 60, 'rgba(255,90,60,0.9)', p); circ(CX, CY, 9, P.lava0); pointer(CX + 220, CY - 290, CX + 14, CY - 10, prog(l, 1.0, 0.5)); label('NUCLEUS = MARBLE', CX, CY - 340, 46, prog(l, 1.0, 0.4), P.yellow, P.ink); }, 'x', 0.012]]); },
  humans(u, S, D) { shots(u, [[0, l => { bg(l); const g = ease(prog(l, 2.2, 2.5)); const R = rng(11);
      for (let i = 0; i < 70; i++) { const hx = 120 + R() * (W - 240), hy = 520 + R() * 620; const tx = CX, ty = CY + 40; human(lerp(hx, tx, g), lerp(hy, ty, g), 0.55 * (1 - g * 0.95), l + i); }
      const c = prog(l, 4.2, 0.5); if (c > 0) { save(); alpha(c); rr(CX - 70, CY - 30, 140, 140, 14, '#ffffff'); rr(CX - 70, CY - 30, 140, 30, 10, '#e8e6ff'); restore(); }
      label('ALL HUMANS', CX, 400, 54, prog(l, 0.4, 0.4), P.pink, P.white); label('≈ SUGAR CUBE', CX, CY + 330, 56, prog(l, 4.6, 0.4), P.yellow, P.ink); }, 'c', 0.01]]); },
  end(u, S, D) { shots(u, [[0, l => { bg(l); galaxy(CX, CY, 420, l); diver(CX + 320, CY - 380, 0.85, l, { wave: true }); label('MOSTLY EMPTY', CX, CY + 380, 56, prog(l, 0.4, 0.4), P.yellow, P.ink); }, 'c', 0.015]]); },
};
