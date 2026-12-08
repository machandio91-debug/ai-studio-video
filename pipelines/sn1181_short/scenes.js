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
// ---------- SN 1181 Short (original art) ----------
const bg = u => nightSky(u, '#060716', '#1b1450', 190);
const CX = W / 2, CY = 820;
function newStar(x, y, s, u, a = 1) { if (a <= 0) return; save(); alpha(a); const p = 1 + 0.15 * Math.sin(u * 6); glow(x, y, 220 * s * p, 'rgba(255,240,190,0.6)');
  for (let i = 0; i < 4; i++) { const ang = i * Math.PI / 2 + u * 0.1; ln(x - Math.cos(ang) * 150 * s * p, y - Math.sin(ang) * 150 * s * p, x + Math.cos(ang) * 150 * s * p, y + Math.sin(ang) * 150 * s * p, 'rgba(255,250,220,0.8)', 6 * s); }
  circ(x, y, 22 * s, '#fffbe8'); restore(); }
function pavilion(x, gy, s) { save(); ctx.translate(x, gy); ctx.scale(s, s); const c = '#0b0a22';
  rr(-260, -40, 520, 40, 6, c); for (const px of [-200, -70, 70, 200]) rr(px - 14, -230, 28, 190, 6, c);
  poly([[-330, -230], [330, -230], [260, -300], [-260, -300]], c); poly([[-360, -225], [-300, -260], [-300, -230]], c); poly([[360, -225], [300, -260], [300, -230]], c);
  poly([[-230, -300], [230, -300], [160, -360], [-160, -360]], c); rr(-30, -400, 60, 40, 8, c); restore(); }
function scroll(x, y, w, h, u, p) { rr(x - w / 2 - 30, y - h / 2, 40, h, 20, '#8a5a3a'); rr(x + w / 2 - 10, y - h / 2, 40, h, 20, '#8a5a3a'); rr(x - w / 2, y - h / 2 + 20, w * clamp(p), h - 40, 6, '#f3e6c4');
  const R = rng(8); for (let c = 0; c < 7; c++) for (let r = 0; r < 9; r++) { const xx = x + w / 2 - 60 - c * (w - 100) / 6, yy = y - h / 2 + 70 + r * (h - 140) / 8; if ((x + w / 2 - xx) / w < clamp(p) && R() > 0.2) rr(xx - 12, yy - 10, 24, 18, 4, 'rgba(40,30,30,0.8)'); } }
function filaments(x, y, r, u, a = 1) { if (a <= 0) return; save(); alpha(a); const R = rng(17); glow(x, y, r * 1.2, 'rgba(120,180,255,0.25)');
  for (let i = 0; i < 90; i++) { const ang = R() * TAU, l0 = r * (0.25 + R() * 0.2), l1 = r * (0.6 + R() * 0.5) * (0.92 + 0.08 * Math.sin(u * 2 + i));
    ln(x + Math.cos(ang) * l0, y + Math.sin(ang) * l0, x + Math.cos(ang) * l1, y + Math.sin(ang) * l1, i % 3 ? 'rgba(255,150,120,0.75)' : 'rgba(255,230,140,0.85)', 4);
    circ(x + Math.cos(ang) * l1, y + Math.sin(ang) * l1, 6, i % 3 ? '#ff8a6a' : P.yellow); } restore(); }
const SC = {
  hook(u, S, D) { shots(u, [[0, l => { bg(l); newStar(CX + 120, 560, 1.2, l, fade(l, 1.0, 0.6)); hills(1240, '#141236', 30, 4); pavilion(CX - 120, 1250, 1.0); label('1181', CX, 400, 64, prog(l, 0.3, 0.4), P.yellow, P.ink); }, 'c', 0.012],
      [S(0) + 5.2, l => { bg(l); newStar(CX, CY - 60, 1.6, l); const p = ease(prog(l, 0.3, 2.5)); bar(CX - 300, CY + 330, 600, 40, p, P.yellow); label('~6 MONTHS', CX, CY + 430, 52, prog(l, 0.6, 0.4), P.white, P.ink); }, 'x', 0.01]]); },
  scroll(u, S, D) { shots(u, [[0, l => { bg(l); scroll(CX, CY, 760, 620, l, ease(prog(l, 0.2, 2.5))); label('CHINA', CX - 220, CY + 420, 50, prog(l, 1.0, 0.4), P.lava0, P.white); label('JAPAN', CX + 220, CY + 420, 50, prog(l, 1.6, 0.4), P.white, P.ink); }, 'c', 0.01]]); },
  lost(u, S, D) { shots(u, [[0, l => { bg(l); const y = Math.round(lerp(1181, 2026, ease(prog(l, 0.3, 3.5)))); txt(String(y), CX, CY - 80, 190, { col: P.yellow, w: 900 });
      for (let i = 0; i < 3; i++) txt('?', CX - 300 + i * 300, CY + 220 + Math.sin(l * 3 + i) * 20, 130, { col: P.white, w: 900 }); diver(CX + 330, CY - 420, 0.8, l); }, 'c', 0.01]]); },
  boom(u, S, D) { shots(u, [[0, l => { bg(l); circ(CX, CY, 70, '#e8f4ff'); glow(CX, CY, 160, 'rgba(200,230,255,0.6)'); label('WHITE DWARF', CX, CY + 300, 52, prog(l, S(1) + 0.2, 0.4), P.cyan, P.ink); }, 'c', 0.012],
      [S(1) + 2.6, l => { bg(l); const k = prog(l, 0, 1.2); shockRing(CX, CY, 80 + 520 * eout(k), 1 - k); glow(CX, CY, 400 * (1 - k * 0.6), 'rgba(255,220,150,0.8)', 1 - k * 0.5);
        circ(CX, CY, 40, '#cfe8ff'); glow(CX, CY, 100, 'rgba(140,200,255,0.8)'); label('STILL ALIVE?!', CX, CY + 380, 56, prog(l, 1.6, 0.4), P.pink, P.white); flash(l, 0, 0.5, '#fff6d8'); }, 'x', 0.012]]); },
  zombie(u, S, D) { shots(u, [[0, l => { bg(l); filaments(CX, CY, 470, l, fade(l, 0.2, 1.0)); glow(CX, CY, 140, 'rgba(120,200,255,0.9)'); circ(CX, CY, 38, '#e6f6ff');
      label('ZOMBIE STAR', CX, 400, 56, prog(l, 0.4, 0.4), P.green, P.ink); diver(CX + 340, CY + 400, 0.7, l, { wave: true }); }, 'c', 0.014]]); },
  end(u, S, D) { shots(u, [[0, l => { bg(l); filaments(CX, CY - 40, 360, l); glow(CX, CY - 40, 120, 'rgba(120,200,255,0.9)'); circ(CX, CY - 40, 30, '#e6f6ff'); label('1181 → TODAY', CX, CY + 380, 56, prog(l, 0.4, 0.4), P.yellow, P.ink); }, 'c', 0.014]]); },
};
function bar(x, y, w, h, p, col) { rr(x, y, w, h, h / 2, 'rgba(255,255,255,0.15)'); rr(x, y, Math.max(h, w * clamp(p)), h, h / 2, col); }
