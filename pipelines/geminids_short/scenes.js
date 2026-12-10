// ---------- Geminids Short: low-poly winter night (original art) ----------
const G = { sky0: '#03140f', sky1: '#0a3631', sky2: '#16594f', snow: '#d9ebe6', snow1: '#9cc4bf', snow2: '#6f9c98', snow3: '#4b7774', snow4: '#355b59',
  pine: '#062420', amber: '#ffb547', gold: '#ffe3a3', ember: '#ff6a3d', ice: '#bfe8ff', ice2: '#7cc8f0',
  rockA: '#6b5a52', rockB: '#8d7566', rockC: '#463833', rockD: '#a68a76', sea: '#1f7a86', land: '#5fae7a' };
const CX = W / 2;
// ---------- transitions: 'm' = meteor-streak wipe (diagonal), 'c' = cut ----------
function shots(u, list) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + (list[i][3] ?? 0.01) * l; cam(z); list[i][1](l, u); restore(); };
  const t0 = list[k][0], tr = list[k][2] || 'm', d = 0.6;
  if (k > 0 && tr === 'm' && u - t0 < d) {
    run(k - 1, u - list[k - 1][0]); const e = ease((u - t0) / d);
    const hx = lerp(W + 700, -700, e), hy = lerp(-400, H + 400, e); // streak head travels top-right -> bottom-left
    save(); ctx.beginPath(); ctx.moveTo(hx - 3000, hy - 3000); ctx.lineTo(hx + 3000, hy + 3000); ctx.lineTo(W + 4000, -4000); ctx.closePath(); ctx.clip(); run(k, u - t0); restore();
    // the streak itself on the seam
    save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    const g = ctx.createLinearGradient(hx - 700, hy - 700, hx, hy); g.addColorStop(0, 'rgba(255,181,71,0)'); g.addColorStop(1, 'rgba(255,240,200,1)');
    ctx.strokeStyle = g; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(hx - 700, hy - 700); ctx.lineTo(hx, hy); ctx.stroke(); restore();
    glow(hx, hy, 120, 'rgba(255,220,150,0.9)');
  } else run(k, u - t0);
}
// ---------- low-poly helpers ----------
function facetBG(u, top = G.sky0, mid = G.sky1, bot = G.sky2) {
  ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [0.6, mid], [1, bot]]); ctx.fillRect(-300, -300, W + 600, H + 600);
  const R = rng(11), cs = 180; // faint triangle facets across the sky
  for (let y = -cs; y < H + cs; y += cs) for (let x = -cs; x < W + cs; x += cs) {
    const j = () => (R() - 0.5) * 70; const a = [x + j(), y + j()], b = [x + cs + j(), y + j()], c = [x + j(), y + cs + j()], d = [x + cs + j(), y + cs + j()];
    poly([a, b, c], `rgba(180,255,230,${0.015 + R() * 0.035})`); poly([b, d, c], `rgba(0,0,0,${0.02 + R() * 0.05})`);
  }
  const r = rng(5); for (let i = 0; i < 120; i++) { const x = r() * W, y = r() * H * 0.7, s = 1 + r() * 2.4; save(); alpha(0.3 + 0.6 * (0.5 + 0.5 * Math.sin(u * (1 + r() * 2) + i))); circ(x, y, s, '#eafff8'); restore(); }
}
function hills(y0, seed, cols, h = 260) { // low-poly ridge of triangles down to the bottom
  const R = rng(seed), n = 9, pts = []; for (let i = 0; i <= n; i++) pts.push([-120 + i * (W + 240) / n, y0 + (R() - 0.5) * h]);
  for (let i = 0; i < n; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], mx = (x1 + x2) / 2 + (R() - 0.5) * 60, my = Math.max(y1, y2) + 120 + R() * 80;
    poly([[x1, y1], [x2, y2], [mx, my]], cols[i % 2 ? 0 : 1]);     poly([[x1, y1], [mx, my], [mx, H + 300], [x1, H + 300]], cols[2]); poly([[x2, y2], [mx, my], [mx, H + 300], [x2, H + 300]], cols[3] || cols[2]); }
}
function pine(x, y, s, col = G.pine) { poly([[x, y - 170 * s], [x - 60 * s, y - 40 * s], [x + 60 * s, y - 40 * s]], col); poly([[x, y - 120 * s], [x - 80 * s, y + 20 * s], [x + 80 * s, y + 20 * s]], col); rr(x - 9 * s, y + 10 * s, 18 * s, 40 * s, 3, col); }
function ground(u, y0 = 1260) { hills(y0 - 60, 3, [G.snow2, G.snow1, G.snow3, G.snow2], 180); for (const [x, s] of [[90, 1.1], [190, 0.8], [930, 1.2], [1010, 0.9]]) pine(x, y0 + 20, s); hills(y0 + 120, 9, [G.snow3, G.snow2, G.snow4, G.snow3], 140); }
function meteor(x, y, ang, len, p, w = 7, col = '255,214,150') { // p: 0..1 life
  if (p <= 0 || p >= 1) return; const hx = x + Math.cos(ang) * len * p * 1.6, hy = y + Math.sin(ang) * len * p * 1.6, tl = len * Math.min(1, p * 3) * (1 - p * 0.6);
  const tx = hx - Math.cos(ang) * tl, ty = hy - Math.sin(ang) * tl, a = Math.sin(Math.PI * p);
  save(); ctx.globalCompositeOperation = 'lighter'; alpha(a); const g = ctx.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(255,250,235,1)`);
  ctx.strokeStyle = g; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke(); circ(hx, hy, w * 0.9, '#fffdf2'); restore();
}
function shower(u, rate, rx = 260, ry = 330, seed = 2) { // meteors radiating from a point (the radiant, near Gemini)
  const R = rng(seed); for (let i = 0; i < 60; i++) { const t0 = R() * 6, per = 2.4 / Math.max(0.2, rate), ang = 0.15 + R() * 1.25, d0 = 80 + R() * 380, len = 160 + R() * 260;
    if (i / 60 > rate) continue; const ph = ((u + t0) % per) / 0.9; meteor(rx + Math.cos(ang) * d0, ry + Math.sin(ang) * d0, ang, len, ph, 4 + R() * 5); }
}
function rockShape(x, y, r, seed, cols) { const R = rng(seed), n = 11, p = []; for (let i = 0; i < n; i++) { const a = i / n * TAU; const rr_ = r * (0.72 + R() * 0.32); p.push([x + Math.cos(a) * rr_, y + Math.sin(a) * rr_ * 0.86]); }
  for (let i = 0; i < n; i++) { const q = p[i], s = p[(i + 1) % n], light = Math.cos(i / n * TAU + 2.4); poly([[x - r * 0.12, y - r * 0.1], q, s], cols[light > 0.4 ? 3 : light > -0.2 ? 1 : light > -0.7 ? 0 : 2]); }
  return p; }
function phaethon(x, y, r, u, heat = 0, o = {}) {
  if (heat > 0) glow(x, y, r * 2.2, 'rgba(255,106,61,0.55)', heat);
  save(); ctx.translate(x, y); ctx.rotate(u * 0.15); const p = rockShape(0, 0, r, 31, [G.rockA, G.rockB, G.rockC, G.rockD]);
  if (heat > 0) { save(); alpha(heat); ctx.beginPath(); p.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); ctx.strokeStyle = G.ember; ctx.lineWidth = r * 0.06; ctx.lineJoin = 'round'; ctx.stroke(); restore(); }
  for (const [a, b, c, d] of [[-0.3, -0.2, 0.1, 0.25], [0.2, -0.4, 0.35, 0.05], [-0.15, 0.3, 0.25, 0.4]]) ln(a * r, b * r, c * r, d * r, heat > 0 ? `rgba(255,140,80,${0.4 + heat * 0.5})` : 'rgba(40,30,26,0.7)', r * 0.03);
  restore();
  if (o.dust) { const R = rng(77); for (let i = 0; i < 70; i++) { const k = (R() + u * 0.18) % 1, a = (o.dustAng ?? 3.6) + (R() - 0.5) * 0.7; const d = r * (1 + k * 3.2);
    save(); alpha((1 - k) * o.dust); circ(x + Math.cos(a) * d, y + Math.sin(a) * d, 3 + R() * 6, R() > 0.5 ? G.amber : G.gold); restore(); } }
}
function comet(x, y, s, u) { save(); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 5; i++) poly([[0, -60 + i * 6], [520, -200 + i * 70], [560 - i * 20, -120 + i * 60], [0, 60 - i * 6]], `rgba(191,232,255,${0.08 + i * 0.03})`);
  glow(0, 0, 160, 'rgba(160,220,255,0.7)'); rockShape(0, 0, 70, 5, [G.ice2, '#dff4ff', '#5a9cc4', '#ffffff']); restore(); }
function lpSun(x, y, r, u) { glow(x, y, r * 2.2, 'rgba(255,190,90,0.6)'); const n = 14; for (let i = 0; i < n; i++) { const a = i / n * TAU + u * 0.1, b = (i + 1) / n * TAU + u * 0.1;
  poly([[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(b) * r, y + Math.sin(b) * r]], i % 2 ? '#ffd166' : '#ffb03b'); } circ(x, y, r * 0.55, '#fff1c2'); }
function lpEarth(x, y, r, u) { const n = 16; save(); ctx.translate(x, y); ctx.rotate(u * 0.12);
  for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, R = rng(i + 40)(); poly([[0, 0], [Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * r, Math.sin(b) * r]], R > 0.6 ? G.land : (i % 2 ? G.sea : '#2a92a0')); }
  restore(); ctx.beginPath(); ctx.arc(x, y, r * 1.06, 0, TAU); ctx.strokeStyle = 'rgba(160,230,255,0.45)'; ctx.lineWidth = 10; ctx.stroke(); }
function crescent(x, y, r, col = '#f3f6e8') { save(); glow(x, y, r * 1.8, 'rgba(240,250,220,0.35)'); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.arc(x + r * 0.38, y - r * 0.12, r * 0.92, 0, TAU, true); fill(col); restore(); }
function diver(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y + Math.sin(u * 2.4) * 4); ctx.rotate(Math.sin(u * 1.3) * 0.05 + (o.tilt || 0)); ctx.scale(s, s);
  circ(0, 0, 100, 'rgba(200,240,255,0.18)'); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.strokeStyle = 'rgba(230,250,255,0.75)'; ctx.lineWidth = 6; ctx.stroke();
  ell(-35, -45, 30, 16, 'rgba(255,255,255,0.35)', -0.6); rr(-30, -10, 60, 75, 26, '#f1f0ff'); rr(-30, 20, 60, 12, 6, G.amber);
  circ(0, -30, 30, '#f1f0ff'); rr(-20, -42, 40, 22, 11, '#163c3a'); ell(-6, -36, 8, 4, 'rgba(255,255,255,0.6)');
  rr(-48, -2, 18, 50, 9, '#e3e2f5'); rr(30, -2, 18, 50, 9, '#e3e2f5'); rr(-24, 60, 18, 26, 8, '#2f4f4c'); rr(6, 60, 18, 26, 8, '#2f4f4c');
  rr(-6, -112, 12, 22, 6, '#c9cde4'); circ(0, -116, 9, Math.sin(u * 5) > 0 ? G.amber : '#8a5a20'); restore();
}
function dustBand(u, a = 1) { const R = rng(91); for (let i = 0; i < 260; i++) { const k = R(), x = lerp(-100, W + 100, k), y = lerp(1100, 380, k) + (R() - 0.5) * 210 + Math.sin(k * 7 + u * 0.4) * 30;
  save(); alpha(a * (0.35 + R() * 0.6)); circ(x + Math.sin(u + i) * 3, y, 2 + R() * 5, R() > 0.6 ? G.gold : G.amber); restore(); } }
function calendarCard(x, y, s, a) { if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(a); ctx.scale(s * k, s * k); alpha(clamp(a * 2));
  poly([[-230, -200], [230, -215], [240, 220], [-225, 230]], '#f4efe2'); poly([[-230, -200], [230, -215], [232, -110], [-228, -100]], G.ember);
  txt('DECEMBER', 0, -155, 50, { w: 900, col: '#fff', shadow: false }); txt('13–14', 0, 40, 130, { w: 900, col: '#1b2a28', shadow: false }); txt('PEAK NIGHT', 0, 165, 40, { w: 800, col: G.snow4, shadow: false }); restore(); }
// ---------- scenes ----------
const SC = {
  hook(u, S, D) { shots(u, [
    [0, l => { facetBG(l); shower(l, 0.35 + 0.5 * clamp(l / 3)); ground(l); diver(CX + 260, 1215, 0.42, l, { tilt: -1.3 }); label('EVERY DECEMBER', CX, 1120, 52, prog(l, 0.6, 0.4), G.amber, G.sky0); }, 'c', 0.012],
    [S(1), l => { facetBG(l, '#1a0c08', '#2b1410', '#3a1a12'); phaethon(CX, 800, 250, l, 0.6, { dust: 1 }); txt('?', CX + 300, 560, 220, { w: 900, col: G.amber }); label('A WEIRD ROCK', CX, 1150, 56, prog(l, 0.4, 0.4), G.ember, '#fff'); }, 'm', 0.015]]); },
  rock(u, S, D) { shots(u, [
    [0, l => { facetBG(l, '#03121c', '#0b2c3e', '#154a5e'); comet(CX - 120, 760, 1.15, l); label('ICY COMET', CX, 1150, 54, prog(l, 0.5, 0.4), G.ice, G.sky0); xmark(CX + 300, 520, 70, prog(l, S(1) - 0.6, 0.4)); }, 'c', 0.01],
    [S(1), l => { facetBG(l); phaethon(CX, 790, 300, l, 0, { dust: 0.6 }); label('3200 PHAETHON', CX, 410, 54, prog(l, 0.5, 0.4), G.amber, G.sky0); check(CX + 310, 520, 60, prog(l, 1.2, 0.4));
      const p = prog(l, 3.0, 0.5); if (p > 0) { ln(CX - 300, 1170, CX + 300, 1170, G.gold, 8); ln(CX - 300, 1145, CX - 300, 1195, G.gold, 8); ln(CX + 300, 1145, CX + 300, 1195, G.gold, 8); label('~5 KM', CX, 1170, 50, p, G.gold, G.sky0); } }, 'm', 0.012]]); },
  sun(u, S, D) { shots(u, [[0, l => { facetBG(l, '#0c0605', '#24100a', '#3a1a10'); const sx = CX - 160, sy = 760;
      lpSun(sx, sy, 110, l); ctx.setLineDash([10, 14]); ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.arc(sx, sy, 230, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      txt('MERCURY', sx, sy - 262, 30, { col: 'rgba(255,255,255,0.7)' }); circ(sx + 230 * Math.cos(l * 0.9), sy + 230 * Math.sin(l * 0.9), 16, '#b9b4c8');
      const a = 620, b = 300, cx = sx + a - 70; ctx.strokeStyle = 'rgba(255,181,71,0.5)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(cx, sy, a, b, 0, 0, TAU); ctx.stroke();
      const th = Math.PI - 0.9 + l * 0.32, px = cx + a * Math.cos(th), py = sy + b * Math.sin(th), heat = clamp(1 - Math.hypot(px - sx, py - sy) / 520);
      for (let i = 1; i < 30; i++) { const t2 = th - i * 0.03; save(); alpha((1 - i / 30) * 0.8); circ(cx + a * Math.cos(t2) + Math.sin(i) * 6, sy + b * Math.sin(t2) + Math.cos(i) * 6, 5, G.amber); restore(); }
      phaethon(px, py, 60, l, heat);
      label('700 °C+', CX + 190, 1130, 60, prog(l, S(0) + 3.0, 0.4), G.ember, '#fff'); label('SHEDS DUST', CX - 220, 470, 48, prog(l, S(0) + 5.0, 0.4), G.amber, '#1a0c08'); }, 'c', 0.012]]); },
  trail(u, S, D) { shots(u, [
    [0, l => { facetBG(l); dustBand(l); lpEarth(lerp(-60, CX, ease(prog(l, 0, 3.5))), lerp(1080, 760, ease(prog(l, 0, 3.5))), 160, l); label('DUST TRAIL', CX + 200, 420, 50, prog(l, 0.6, 0.4), G.amber, G.sky0); }, 'c', 0.01],
    [S(1), l => { facetBG(l, '#020c12', '#062431', '#0c3b48'); save(); ctx.beginPath(); ctx.arc(CX, 2650, 1500, 0, TAU); fill('#1f6f7a'); ctx.beginPath(); ctx.arc(CX, 2650, 1440, 0, TAU); fill('#2c8a6c'); restore();
      glow(CX, 1180, 700, 'rgba(120,220,255,0.25)'); const R = rng(4); for (let i = 0; i < 16; i++) { const t0 = R() * 2; meteor(100 + R() * 900, 300 + R() * 200, 1.0 + R() * 0.3, 380, ((l + t0) % 1.4) / 1.1, 9, '255,150,80'); }
      label('35 KM/S', CX, 470, 64, prog(l, 0.5, 0.4), G.ember, '#fff'); label('BURN UP', CX, 1110, 52, prog(l, S(2) - S(1) - 1.2, 0.4), G.amber, G.sky0); }, 'm', 0.015]]); },
  when(u, S, D) { shots(u, [
    [0, l => { facetBG(l); crescent(CX + 330, lerp(640, 1180, ease(prog(l, 1.0, 5))), 60); shower(l, 0.5); ground(l); calendarCard(CX - 70, 720, 1, prog(l, 0.3, 0.5)); }, 'c', 0.01],
    [S(1), l => { facetBG(l); const p = ease(prog(l, 0.2, 2.5)); shower(l, 0.25 + 0.7 * p, 300, 300, 8); ground(l);
      save(); poly([[CX - 260, 600], [CX + 260, 590], [CX + 270, 900], [CX - 250, 910]], 'rgba(3,20,15,0.8)'); restore(); txt(String(Math.round(100 * p)), CX, 720, 190, { w: 900, col: G.amber }); txt('METEORS / HOUR', CX, 850, 44, { w: 800, col: G.snow }); label('UP TO', CX, 520, 46, prog(l, 0.1, 0.4), G.snow, G.sky0); }, 'm', 0.01]]); },
  end(u, S, D) { shots(u, [[0, l => { facetBG(l); shower(l, 0.95, 280, 300, 12); ground(l); diver(CX + 40, 1200, 0.7, l, { tilt: -1.25 }); label('HOW MANY?', CX, 640, 70, prog(l, S(1) - 0.3, 0.4), G.amber, G.sky0); label('AFTER MIDNIGHT', CX, 500, 46, prog(l, 0.4, 0.4), G.snow, G.sky0); }, 'c', 0.012]]); },
};
