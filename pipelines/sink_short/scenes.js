// "What If You Sank 11 km Into the Ocean?" – WATERCOLOUR WASH + SILHOUETTE look (original).
// One continuous fall: the wash colour follows depth (peach-gold surface -> turquoise -> indigo -> ink black),
// everything we pass is a flat silhouette (dark ink in the light, cream paper in the dark).
// HUD: yellow measuring tape on the left + analog pressure gauge top-right.

const INK = '#0f1d30', CREAM = '#f3e4c2', TAPE = '#f2c14e', RED = '#e8484a';
const STOPS = [ // depth, top colour, bottom colour
  [0, [255, 206, 140], [94, 205, 196]], [300, [92, 207, 192], [30, 140, 160]], [1000, [44, 108, 158], [34, 60, 120]],
  [3000, [40, 40, 96], [24, 22, 64]], [6000, [28, 18, 54], [17, 11, 34]], [11000, [14, 9, 24], [7, 5, 13]]];
function mix(a, b, t) { return a.map((v, i) => Math.round(v + (b[i] - v) * t)); }
function washCol(d) { for (let i = 0; i < STOPS.length - 1; i++) { const [d0, t0, b0] = STOPS[i], [d1, t1, b1] = STOPS[i + 1]; if (d <= d1) { const t = clamp((d - d0) / (d1 - d0)); return [mix(t0, t1, t), mix(b0, b1, t)]; } } return [STOPS[5][1], STOPS[5][2]]; }
const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
const silCol = d => d < 900 ? INK : CREAM;

let GRAIN = null;
function grain() { if (GRAIN) return GRAIN; GRAIN = document.createElement('canvas'); GRAIN.width = 540; GRAIN.height = 960; const g = GRAIN.getContext('2d'); const im = g.createImageData(540, 960); const r = rng(77);
  for (let i = 0; i < im.data.length; i += 4) { const v = 110 + r() * 140; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); return GRAIN; }

function wash(d, u) { // full-screen watercolour background for depth d
  const [top, bot] = washCol(d); ctx.fillStyle = lg(0, 0, 0, H, [[0, rgb(top)], [1, rgb(bot)]]); ctx.fillRect(-200, -200, W + 400, H + 400);
  const r = rng(5), scroll = d * 0.9;
  for (let i = 0; i < 11; i++) { const x = r() * W, y = (((r() * (H + 800) - scroll * (0.6 + r() * 0.5)) % (H + 800)) + H + 800) % (H + 800) - 400, s = 220 + r() * 320, lite = r() > 0.5;
    const c = lite ? mix(top, [255, 255, 255], 0.18) : mix(bot, [0, 0, 0], 0.25); circ(x + Math.sin(u * 0.3 + i) * 20, y, s, rg(x, y, 0, s, [[0, rgb(c, 0.32)], [0.7, rgb(c, 0.12)], [1, rgb(c, 0)]])); }
  for (let i = 0; i < 7; i++) { const y = ((((i * 330) - scroll * 1.4) % (H + 300)) + H + 300) % (H + 300) - 150; ctx.beginPath(); ctx.moveTo(-50, y);
    for (let x = -50; x <= W + 50; x += 40) ctx.lineTo(x, y + Math.sin(x * 0.006 + i * 2) * 18); ctx.lineTo(W + 50, y + 26); for (let x = W + 50; x >= -50; x -= 40) ctx.lineTo(x, y + 26 + Math.sin(x * 0.007 + i) * 14); ctx.closePath(); fill(rgb(i % 2 ? [255, 255, 255] : [0, 0, 0], 0.035)); }
  if (d < 900) { const a = clamp(1 - d / 900); save(); alpha(a * 0.5); ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = 200 + i * 190 + Math.sin(u * 0.5 + i) * 30; poly([[x, -50], [x + 70, -50], [x - 120, H * 0.75], [x - 260, H * 0.75]], lg(0, 0, 0, H * 0.75, [[0, 'rgba(255,240,200,0.45)'], [1, 'rgba(255,240,200,0)']])); } restore(); }
  const fr = rng(9); for (let i = 0; i < 46; i++) { const x = fr() * W, y = (((fr() * H - u * (60 + fr() * 80) - scroll * 0.3) % H) + H) % H; circ(x, y, 2 + fr() * 3, d < 900 ? 'rgba(255,255,255,0.35)' : 'rgba(243,228,194,0.35)'); }
  save(); ctx.globalAlpha = 0.13; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(grain(), 0, 0, W, H); restore();
  ctx.fillStyle = rg(W / 2, H / 2, 500, 1200, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${0.25 + clamp(d / 6000) * 0.35})`]]); ctx.fillRect(0, 0, W, H);
}
function streaks(u, a = 1) { if (a <= 0) return; save(); alpha(a); const r = rng(21); for (let i = 0; i < 22; i++) { const x = 160 + r() * 880, L = 120 + r() * 260, y = ((r() * H - u * 2400) % (H + 400) + H + 400) % (H + 400) - 200; ln(x, y, x, y + L, 'rgba(255,255,255,0.22)', 3); } restore(); }

// ---------- silhouettes (solid fill + soft watercolour bleed) ----------
function sil(path, col, a = 1) { if (a <= 0) return; save(); alpha(a); path(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = col; ctx.lineJoin = 'round'; ctx.globalAlpha *= 0.28; ctx.lineWidth = 16; ctx.stroke(); restore(); }
function smallFish(x, y, s, col, dir = 1, u = 0, a = 1) { save(); ctx.translate(x, y); ctx.scale(s * dir, s); const t = Math.sin(u * 9) * 8;
  sil(() => { ctx.beginPath(); ctx.moveTo(60, 0); ctx.quadraticCurveTo(15, -34, -30, -6); ctx.lineTo(-62, -26 + t); ctx.lineTo(-52, 0); ctx.lineTo(-62, 26 + t); ctx.lineTo(-30, 6); ctx.quadraticCurveTo(15, 34, 60, 0); ctx.closePath(); }, col, a); restore(); }
function school(cx, cy, u, n, col, dir = 1, a = 1, seed = 4) { const r = rng(seed); for (let i = 0; i < n; i++) smallFish(cx + (r() - 0.5) * 560 + dir * u * 40, cy + (r() - 0.5) * 300 + Math.sin(u * 1.5 + i) * 12, 0.45 + r() * 0.35, col, dir, u + i, a); }
function whale(x, y, s, u, col, a = 1, rot = 0) { save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); const t = Math.sin(u * 2) * 22;
  sil(() => { ctx.beginPath(); ctx.moveTo(330, -80); ctx.lineTo(330, 40); ctx.quadraticCurveTo(310, 95, 180, 95); ctx.quadraticCurveTo(-120, 105, -280, 30); ctx.lineTo(-390, -35 + t); ctx.lineTo(-360, 8); ctx.lineTo(-395, 60 + t); ctx.lineTo(-290, 40); ctx.quadraticCurveTo(-120, -110, 120, -100); ctx.quadraticCurveTo(270, -105, 330, -80); ctx.closePath(); }, col, a);
  sil(() => { ctx.beginPath(); ctx.moveTo(30, 90); ctx.lineTo(70, 160); ctx.lineTo(100, 92); ctx.closePath(); }, col, a); restore(); }
function ship(x, y, s, col, a = 1, rot = 0) { save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  sil(() => { ctx.beginPath(); ctx.moveTo(-420, 0); ctx.lineTo(380, 0); ctx.lineTo(460, -120); ctx.lineTo(-400, -110); ctx.closePath(); ctx.rect(-300, -170, 560, 62); [-200, -60, 80].forEach(fx => { ctx.moveTo(fx, -168); ctx.lineTo(fx + 50, -168); ctx.lineTo(fx + 40, -255); ctx.lineTo(fx + 10, -255); ctx.closePath(); }); }, col, a);
  for (let i = 0; i < 13; i++) circ(-350 + i * 54, -58, 7, 'rgba(0,0,0,0.35)'); restore(); }
function cup(x, y, s, col, a = 1, squash = 0) { if (a <= 0) return; save(); alpha(a); ctx.translate(x, y); ctx.scale(s, s);
  sil(() => { ctx.beginPath(); ctx.moveTo(-80, -110); ctx.lineTo(80, -110); ctx.lineTo(58 + squash * 8, 110); ctx.lineTo(-58 - squash * 8, 110); ctx.closePath(); }, col, 1);
  rr(-92, -128, 184, 26, 12, col); ln(-40, -40, 40, -40, 'rgba(0,0,0,0.18)', 6); ln(-30, 20, 30, 20, 'rgba(0,0,0,0.18)', 6); restore(); }
function snailfish(x, y, s, u, col, a = 1) { save(); ctx.translate(x, y); ctx.scale(s, s); const t = Math.sin(u * 2.2) * 10;
  sil(() => { ctx.beginPath(); ctx.moveTo(120, -10); ctx.quadraticCurveTo(120, -70, 40, -60); ctx.quadraticCurveTo(-80, -40, -190, -6 + t * 0.4); ctx.lineTo(-200, 6 + t * 0.4); ctx.quadraticCurveTo(-60, 50, 60, 50); ctx.quadraticCurveTo(122, 46, 120, -10); ctx.closePath(); }, col, a * 0.85);
  circ(70, -20, 12, 'rgba(0,0,0,0.45)'); save(); alpha(a * 0.6); ctx.beginPath(); ctx.moveTo(0, -48); ctx.quadraticCurveTo(-60, -95 - t, -150, -20); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); restore(); restore(); }
function bag(x, y, s, u, col, a = 1) { if (a <= 0) return; save(); alpha(a); ctx.translate(x, y); ctx.rotate(Math.sin(u * 0.7) * 0.04 - 0.12); ctx.scale(s, s);
  [[-40, -52], [40, -52]].forEach(([hx, hy]) => { ctx.beginPath(); ctx.ellipse(hx, hy, 22, 30, 0, Math.PI * 1.05, Math.PI * 1.95 + 0.9); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.stroke(); });
  sil(() => { ctx.beginPath(); ctx.moveTo(-95, -40); ctx.lineTo(95, -40); ctx.quadraticCurveTo(112, 10, 128, 70); ctx.quadraticCurveTo(80, 96, 40, 78); ctx.quadraticCurveTo(0, 100, -40, 80); ctx.quadraticCurveTo(-90, 98, -126, 66); ctx.quadraticCurveTo(-110, 10, -95, -40); ctx.closePath(); }, col, 1);
  [[-60, -20, -30, 60], [10, -20, 0, 70], [70, -20, 60, 50]].forEach(([a1, b1, a2, b2]) => ln(a1, b1, a2, b2, 'rgba(0,0,0,0.2)', 5)); restore(); }
function amphipod(x, y, s, u, col) { save(); ctx.translate(x + Math.sin(u * 3 + x) * 6, y); ctx.scale(s, s); sil(() => { ctx.beginPath(); ctx.ellipse(0, 0, 40, 16, 0.1, 0, TAU); }, col, 0.9); for (let i = -2; i <= 2; i++) ln(i * 12, 10, i * 12 + Math.sin(u * 8 + i) * 6, 28, col, 3); ln(36, -6, 62, -26, col, 3); restore(); }
function mud(y, col) { ctx.beginPath(); ctx.moveTo(-100, H + 100); for (let x = -100; x <= W + 100; x += 30) ctx.lineTo(x, y + Math.sin(x * 0.008) * 16 + Math.sin(x * 0.023 + 1) * 7); ctx.lineTo(W + 100, H + 100); ctx.closePath(); fill(col); }
function lamp(x, y, ang, len, spread, a = 1) { save(); alpha(a); ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, len, ang - spread, ang + spread); ctx.closePath(); ctx.fillStyle = rg(x, y, 10, len, [[0, 'rgba(255,240,205,0.45)'], [1, 'rgba(255,240,205,0)']]); ctx.fill(); restore(); }

// our bubble-diver mascot (small cameo)
function diver(x, y, s, u, o = {}) {
  save(); ctx.translate(x + (o.shake ? Math.sin(u * 60) * 4 : 0), y + Math.sin(u * 2.2) * 6); ctx.rotate(Math.sin(u * 1.2) * 0.06 + (o.tilt || 0)); ctx.scale(s, s);
  if (o.light !== undefined) lamp(0, 0, o.light, 560, 0.38, 0.9);
  circ(0, 0, 100, 'rgba(200,245,255,0.14)'); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.strokeStyle = '#eafcff'; ctx.lineWidth = 6; ctx.stroke(); ell(-38, -48, 26, 12, 'rgba(255,255,255,0.45)', -0.6);
  rr(-30, -10, 60, 75, 26, '#f7f4ff'); rr(-30, 20, 60, 12, 6, '#ff5d8f'); circ(0, -30, 30, '#f7f4ff'); rr(-20, -42, 40, 22, 11, '#14122e');
  rr(-48, -2, 18, 50, 9, '#e2e6f5'); rr(30, -2, 18, 50, 9, '#e2e6f5'); rr(-24, 60, 18, 26, 8, '#3d4a8f'); rr(6, 60, 18, 26, 8, '#3d4a8f');
  rr(-6, -112, 12, 22, 6, '#aab8d8'); circ(0, -116, 9, Math.sin(u * 5) > 0 ? TAPE : '#6a5a2a');
  if (o.sweat) { save(); alpha(o.sweat); poly([[70, -70], [62, -50], [78, -50]], '#9fe8ff'); circ(70, -48, 8, '#9fe8ff'); restore(); }
  if (o.wow) { save(); alpha(o.wow); txt('!', 130, -110, 90, { col: TAPE }); restore(); }
  restore(); }
function bubbles(x, y, u, n = 10, a = 1) { const r = rng(3); for (let i = 0; i < n; i++) { const k = (u * 0.6 + r()) % 1; save(); alpha(a * (1 - k)); ctx.beginPath(); ctx.arc(x + Math.sin(i * 3 + u * 2) * 30, y - k * 420, 6 + r() * 12, 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.stroke(); restore(); } }

// ---------- HUD ----------
function tape(d, a = 1) { // left measuring tape; pointer at y=960 = current depth
  save(); alpha(a); const x0 = 0, w = 112, pxm = 0.55; rr(x0 - 20, -20, w + 20, H + 40, 0, TAPE); ln(x0 + w, 0, x0 + w, H, '#b8892a', 4);
  const step = 100; const first = Math.floor((d - 960 / pxm) / step) * step;
  for (let m = first; m < d + 960 / pxm + step; m += step) { if (m < 0) continue; const y = 960 + (m - d) * pxm; const big = m % 500 === 0; ln(x0 + w - (big ? 46 : 22), y, x0 + w, y, '#3a2a0a', big ? 5 : 3);
    if (m % 1000 === 0) txt((m / 1000) + ' km', x0 + 42, y, 26, { col: '#3a2a0a', w: 900, shadow: false }); }
  poly([[x0 + w + 4, 960], [x0 + w + 34, 938], [x0 + w + 34, 982]], RED); rr(x0 + w + 34, 924, 230, 72, 18, RED);
  txt(Math.round(d).toLocaleString('en-US') + ' m', x0 + w + 149, 961, 40, { col: '#fff', w: 900, shadow: false }); restore(); }
function gauge(d, a = 1) { // pressure gauge top-right
  save(); alpha(a); const x = 900, y = 470, r = 110, atm = 1 + d / 10; circ(x, y + 6, r + 14, 'rgba(0,0,0,0.3)'); circ(x, y, r + 12, '#2b2b3a'); circ(x, y, r, CREAM);
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25; for (let i = 0; i <= 12; i++) { const g = lerp(a0, a1, i / 12); ln(x + Math.cos(g) * r * 0.78, y + Math.sin(g) * r * 0.78, x + Math.cos(g) * r * 0.92, y + Math.sin(g) * r * 0.92, i > 9 ? RED : '#2b2b3a', i % 3 ? 3 : 6); }
  ctx.beginPath(); ctx.arc(x, y, r * 0.85, lerp(a0, a1, 10 / 12), a1); ctx.strokeStyle = 'rgba(232,72,74,0.5)'; ctx.lineWidth = 10; ctx.stroke();
  const g = lerp(a0, a1, clamp(atm / 1200)); ln(x, y, x + Math.cos(g) * r * 0.8, y + Math.sin(g) * r * 0.8, RED, 7); circ(x, y, 14, '#2b2b3a');
  txt('ATM', x, y + 44, 22, { col: '#2b2b3a', w: 900, shadow: false }); rr(x - 92, y + r + 22, 184, 54, 27, '#2b2b3a'); txt('≈ ' + Math.round(atm).toLocaleString('en-US'), x, y + r + 50, 32, { col: CREAM, w: 900, shadow: false }); restore(); }
function hud(d, a = 1) { tape(d, a); gauge(d, a); }
function chip(s, x, y, size, a, dark = false) { label(s, x, y, size, a, dark ? INK : CREAM, dark ? CREAM : INK); }
function stamp(s, x, y, size, a, col = '#fff') { if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(clamp(a)); ctx.scale(1.4 - 0.4 * k, 1.4 - 0.4 * k); alpha(clamp(a * 2)); txt(s, 0, 0, size, { col }); restore(); }

// depth model per scene: [from, to, reach-by (sentence index or seconds)]
const DEP = { hook: [0, 160], light: [160, 1000], whale: [1000, 3000], titanic: [3000, 3800], cup: [3800, 6000], fish: [6000, 8336], bottom: [8336, 10935], twist: [10935, 10935], end: [10935, 10935] };
function depth(key, u, S, D) { const [a, b] = DEP[key]; const T = key === 'bottom' ? S(1) : key === 'light' ? S(1) : Math.min(1.8, D * 0.5); return lerp(a, b, ease(u / T)); }

// the hook picture (first frame = last frame for the loop)
function hookPic(u) {
  const d = depth('hook', u, () => 0, 3.8); wash(d, u);
  const sy = 560 - u * 60; ctx.beginPath(); ctx.moveTo(-50, sy); for (let x = -50; x <= W + 50; x += 30) ctx.lineTo(x, sy + Math.sin(x * 0.012 + u * 3) * 14); ctx.lineTo(W + 50, -100); ctx.lineTo(-50, -100); ctx.closePath(); fill('rgba(255,236,200,0.55)');
  circ(760, sy - 260, 90, 'rgba(255,248,220,0.9)'); glow(760, sy - 260, 260, 'rgba(255,240,190,0.6)');
  school(640, 1180, u, 6, INK, -1, 0.85, 8); bubbles(560, 900, u, 12); diver(560, 860 + u * 30, 0.9, u, { tilt: 0.15 });
  // the dark below, already waiting
  ctx.fillStyle = lg(0, 1250, 0, H, [[0, 'rgba(10,8,24,0)'], [1, 'rgba(10,8,24,0.85)']]); ctx.fillRect(0, 1250, W, H - 1250);
  hud(d);
}

const SC = {
  hook(u, S, D) { hookPic(u); },
  light(u, S, D) { const d = depth('light', u, S, D); wash(d, u); streaks(u, 1 - prog(u, 0, 0.5));
    school(620, 700, u, 9, silCol(d), 1, 1 - prog(u, S(1), 1.5), 12); const k = prog(u, S(1), 1.6);
    circ(600, 560, 70, `rgba(255,240,200,${0.8 * (1 - k)})`); if (k > 0) { save(); alpha(k); ln(530, 490, 670, 630, RED, 14); ln(670, 490, 530, 630, RED, 14); restore(); }
    diver(600, 1000, 0.8, u, { light: u > S(1) ? Math.PI / 2 : undefined, wow: prog(u, S(1) + 0.3, 0.3) * (1 - prog(u, S(2), 0.3)) });
    if (u > S(2) - 0.2) { ctx.fillStyle = rg(600, 1000, 120, 900, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${0.55 * fade(u, S(2) - 0.2)})`]]); ctx.fillRect(0, 0, W, H); }
    hud(d); },
  whale(u, S, D) { const d = depth('whale', u, S, D); wash(d, u); streaks(u, 1 - prog(u, 0, 0.5)); const p = u / D;
    whale(lerp(1150, 380, p), lerp(560, 1130, p), 1.05, u, CREAM, 1, 0.5); bubbles(lerp(1240, 470, p), lerp(480, 1050, p), u, 8, 0.8);
    diver(860, 1180, 0.6, u, { wow: prog(u, 0.6, 0.3) * (1 - prog(u, 2.2, 0.3)) });
    chip('ONE BREATH · OVER 2 HOURS', 600, 1300, 34, fade(u, S(1) + 0.3)); hud(d); },
  titanic(u, S, D) { const d = depth('titanic', u, S, D); wash(d, u); streaks(u, 1 - prog(u, 0, 0.5)); const y = lerp(1500, 1170, ease(u / D));
    mud(y + 40, 'rgba(10,8,24,0.75)'); ship(640, y, 0.95, CREAM, 1, -0.06);
    diver(470, 700, 0.62, u, { light: 1.2, wow: prog(u, S(1), 0.3) });
    chip('TITANIC · ~3,800 m', 470, 620, 36, fade(u, S(1))); hud(d); },
  cup(u, S, D) { const d = depth('cup', u, S, D); wash(d, u); streaks(u, 1 - prog(u, 0, 0.5)); const k = ease(prog(u, S(1), 1.6));
    cup(420, 860, 1.1, CREAM, 1); chip('SURFACE', 420, 1070, 32, 1, true);
    const sk = lerp(1.1, 0.5, k); cup(800, 860 + (1.1 - sk) * 100, sk, CREAM, fade(u, S(1) - 0.3), k); chip('AFTER THE DIVE', 800, 1070, 32, fade(u, S(1)), true);
    arrow(540, 860, 670, 860, prog(u, S(1), 0.5), CREAM, 10); diver(620, 1230, 0.5, u, { sweat: prog(u, 0.4, 0.4), shake: u > S(1) }); hud(d); },
  fish(u, S, D) { const d = depth('fish', u, S, D); wash(d, u); streaks(u, 1 - prog(u, 0, 0.5));
    snailfish(lerp(1200, 600, eout(u / 2.5)), 880 + Math.sin(u) * 20, 1.6, u, CREAM, fade(u, 0.2));
    diver(400, 620, 0.55, u, { light: 0.6, wow: prog(u, S(1), 0.3) }); chip('DEEPEST FISH EVER FILMED · 2022', 600, 1180, 32, fade(u, S(1))); hud(d); },
  bottom(u, S, D) { const d = depth('bottom', u, S, D); wash(d, u); const land = S(1), k = ease(clamp(u / land)); streaks(u, 1 - prog(u, land - 0.4, 0.4));
    mud(lerp(2200, 1250, k), '#1c1626'); const dy = lerp(500, 1110, k) + (u > land ? Math.sin((u - land) * 30) * 10 * Math.exp(-(u - land) * 5) : 0);
    diver(560, dy, 0.8, u, { light: Math.PI / 2, shake: u > S(2) && u < S(2) + 1 });
    if (u > land) for (let i = 0; i < 5; i++) amphipod(260 + i * 150, 1260 + (i % 2) * 20, 0.8, u, CREAM);
    stamp('BOTTOM · 10,935 m', 540, 760, 56, prog(u, land, 0.4), CREAM); stamp('1,000+ atm', 540, 880, 96, prog(u, S(2), 0.4), RED); hud(d); },
  twist(u, S, D) { const d = 10935; wash(d, u); mud(1250, '#1c1626'); const k = fade(u, 0.3, 1.0);
    diver(330, 1080, 0.7, u, { light: 0.25, wow: prog(u, 1.4, 0.3) }); bag(760, 1200, 1.15, u, CREAM, k);
    for (let i = 0; i < 3; i++) amphipod(520 + i * 170, 1290, 0.7, u, CREAM); chip('FOUND AT 10,898 m', 760, 960, 36, fade(u, 1.6)); hud(d); },
  end(u, S, D) { const back = S(2);
    if (u < back) { const d = 10935; wash(d, u); [['A', 'THE FISH', 330, (x, y) => snailfish(x, y, 0.8, u, CREAM)], ['B', 'THE BOTTOM', 750, (x, y) => { mud(0, 'rgba(0,0,0,0)'); bag(x, y + 10, 0.6, u, CREAM); }]].forEach(([l, n, x, art], i) => {
        const a = pop(u, 0.1 + i * 0.4); if (a <= 0) return; save(); ctx.translate(x, 860); ctx.scale(a, a); rr(-190, -260, 380, 520, 40, 'rgba(15,29,48,0.85)'); ctx.lineWidth = 6; ctx.strokeStyle = CREAM; ctx.stroke(); art(0, -40);
        txt(l, 0, -180, 90, { col: TAPE }); txt(n, 0, 190, 40, { col: CREAM }); restore(); });
      hud(d); return; }
    const t = u - back, rise = clamp(t / 0.9); // rush back up to the surface -> exactly the hook frame
    if (rise < 1) { const d = lerp(10935, 160, ease(rise)); wash(d, u); streaks(-t * 3, 1); hud(d); ctx.fillStyle = `rgba(255,236,200,${ease(rise) * 0.55})`; ctx.fillRect(0, 0, W, H); }
    else hookPic(0);
  },
};
