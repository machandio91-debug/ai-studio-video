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
// ---------- Mercury Short (original art) ----------
const bg = u => nightSky(u, '#060716', '#1b1450', 170);
const CX = W / 2, CY = 820;
function sunDisk(x, y, r, u) { glow(x, y, r * 1.8, 'rgba(255,190,80,0.55)'); circ(x, y, r, rg(x, y, r * 0.1, r, [[0, '#fff6c8'], [0.6, '#ffc65a'], [1, '#ff8a2a']])); }
function mercury(x, y, r, u, o = {}) { glow(x, y, r * 1.3, 'rgba(200,200,220,0.25)');
  circ(x, y, r, rg(x - r * 0.3, y - r * 0.3, r * 0.1, r * 1.1, [[0, '#d8d4e6'], [0.6, '#9a96ad'], [1, '#5d5a72']]));
  save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip(); const R = rng(4); const rot = (o.rot ?? u * 0.02);
  for (let i = 0; i < 26; i++) { const cx = x + ((R() + rot) % 1 * 2.4 - 1.2) * r, cy = y + (R() * 2 - 1) * r, cr = r * (0.04 + R() * 0.12); circ(cx, cy, cr, 'rgba(70,66,90,0.55)'); circ(cx - cr * 0.2, cy - cr * 0.2, cr * 0.75, 'rgba(160,156,180,0.5)'); }
  if (o.shade !== false) { ctx.fillStyle = 'rgba(8,6,30,0.55)'; ctx.beginPath(); ctx.arc(x + r * 0.55, y + r * 0.1, r * 1.05, 0, TAU); ctx.fill(); }
  restore(); }
function bar(x, y, w, h, p, col) { rr(x, y, w, h, h / 2, 'rgba(255,255,255,0.15)'); rr(x, y, Math.max(h, w * clamp(p)), h, h / 2, col); }
function probe(x, y, s, u) { save(); ctx.translate(x, y); ctx.rotate(Math.sin(u) * 0.1); ctx.scale(s, s); rr(-210, -22, 150, 44, 8, '#3a6fd8'); rr(60, -22, 150, 44, 8, '#3a6fd8');
  for (const sx of [-180, -150, -120, -90, 90, 120, 150, 180]) ln(sx, -20, sx, 20, '#8fb3ff', 3); rr(-60, -60, 120, 120, 18, '#e8e2c8'); circ(0, -80, 18, '#c9cde4'); glow(0, 70, 50, 'rgba(120,200,255,0.6)'); restore(); }
const SC = {
  hook(u, S, D) { shots(u, [[0, l => { bg(l); sunDisk(-80, 380, 330, l); mercury(CX + 60, CY + 40, 300, l); diver(CX + 330, CY - 380, 0.8, l, { wave: true }); label('1 DAY > 2 YEARS', CX, CY + 420, 56, prog(l, 1.0, 0.4), P.yellow, P.ink); }, 'c', 0.015]]); },
  spin(u, S, D) { shots(u, [[0, l => { bg(l); sunDisk(CX, CY, 110, l); ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 4; ctx.setLineDash([12, 14]); ctx.beginPath(); ctx.ellipse(CX, CY, 400, 330, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      const a = l * 0.9; const mx = CX + Math.cos(a) * 400, my = CY + Math.sin(a) * 330; mercury(mx, my, 70, l, { shade: false });
      label('YEAR = 88 DAYS', CX, 420, 50, prog(l, S(0) + 4.5, 0.4), P.cyan, P.ink); label('DAY = 176 DAYS', CX, CY + 440, 50, prog(l, S(0) + 1.8, 0.4), P.yellow, P.ink); }, 'c', 0.01]]); },
  temp(u, S, D) { shots(u, [[0, l => { bg(l); mercury(CX, CY - 40, 330, l, { shade: false });
      save(); ctx.beginPath(); ctx.arc(CX, CY - 40, 330, 0, TAU); ctx.clip(); ctx.fillStyle = 'rgba(255,90,30,0.35)'; ctx.fillRect(CX - 330, CY - 370, 330, 660); ctx.fillStyle = 'rgba(60,120,255,0.4)'; ctx.fillRect(CX, CY - 370, 330, 660); restore();
      label('+430 °C', CX - 200, CY + 370, 56, prog(l, S(0) + 3.0, 0.4), P.lava1, P.white); label('−180 °C', CX + 200, CY + 370, 56, prog(l, S(0) + 6.0, 0.4), P.cyan, P.ink);
      txt('DAY', CX - 170, CY - 40, 54); txt('NIGHT', CX + 170, CY - 40, 54); }, 'c', 0.01]]); },
  ice(u, S, D) { shots(u, [[0, l => { bg(l); ell(CX, CY + 260, 520, 140, '#5d5a72'); ell(CX, CY + 250, 380, 95, '#2c2a44'); ell(CX, CY + 270, 300, 60, '#121028');
      const p = fade(l, 1.2, 0.8); save(); alpha(p); ell(CX, CY + 275, 220, 38, '#bfefff'); ell(CX - 60, CY + 265, 90, 14, '#ffffff'); restore(); glow(CX, CY + 270, 220, 'rgba(160,230,255,0.5)', p);
      sunDisk(W + 60, 300, 200, l); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(-200, CY - 50, W + 400, 60);
      label('ICE ❄', CX, CY + 440, 58, prog(l, 1.5, 0.4), P.cyan, P.ink); diver(CX - 300, CY - 200, 0.8, l); }, 'c', 0.012]]); },
  core(u, S, D) { shots(u, [[0, l => { bg(l); const sh = 1 - 0.06 * ease(prog(l, S(1), 1.5)); const r = 360 * sh;
      circ(CX, CY, r, '#6a6680'); circ(CX, CY, r * 0.9, '#8a5a3a'); circ(CX, CY, r * 0.82, rg(CX, CY, 10, r * 0.82, [[0, '#ffe7b0'], [0.5, '#e0a050'], [1, '#b06a2a']])); glow(CX, CY, r * 0.5, 'rgba(255,200,120,0.4)');
      label('IRON CORE', CX, CY - r - 70, 52, prog(l, 0.8, 0.4), P.lava2, P.ink); label('SHRINKING', CX, CY + r + 80, 52, prog(l, S(1) + 0.4, 0.4), P.pink, P.white);
      if (l > S(1)) for (const s of [-1, 1]) arrow(CX + s * (r + 200), CY, CX + s * (r + 40), CY, prog(l, S(1) + 0.2, 0.5), P.white, 10); }, 'c', 0.01]]); },
  bepi(u, S, D) { shots(u, [[0, l => { bg(l); mercury(CX - 120, CY + 300, 300, l); const p = ease(prog(l, 0, 3)); probe(lerp(W + 200, CX + 180, p), lerp(300, CY - 260, p), 1.1, l);
      label('BEPICOLOMBO', CX, 400, 52, prog(l, 1.4, 0.4), P.white, P.ink); diver(CX + 340, CY + 140, 0.7, l, { wave: true }); }, 'c', 0.01]]); },
  end(u, S, D) { shots(u, [[0, l => { bg(l); sunDisk(-80, 380, 330, l); mercury(CX + 60, CY + 40, 300, l); diver(CX + 330, CY - 380, 0.8, l, { wave: true }); label('1 DAY > 2 YEARS', CX, CY + 420, 56, prog(l, 0.4, 0.4), P.yellow, P.ink); }, 'c', 0.015]]); },
};
