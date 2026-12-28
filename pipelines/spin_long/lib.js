// ---------- flat-vector science library (original art) ----------
const W = 1920, H = 1080, TAU = Math.PI * 2;
let ctx;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const eob = x => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (u, a, d = 0.5) => clamp((u - a) / d);
const pop = (u, a, d = 0.45) => eob(prog(u, a, d));
const fade = (u, a, d = 0.4) => ease(prog(u, a, d));
function rng(s) { s = Math.abs(Math.floor(s)) % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const save = () => ctx.save(), restore = () => ctx.restore(), alpha = a => { ctx.globalAlpha *= clamp(a); };

// palette
const P = {
  night0: '#0d0f2b', night1: '#1d1a4f', night2: '#3b2a6e', deep: '#090a1f',
  rock0: '#3c2f63', rock1: '#52407f', rock2: '#6b55a0', rockDark: '#271f45',
  lava0: '#ff3d2e', lava1: '#ff7b1c', lava2: '#ffb703', glow: '#ffe28a',
  sea0: '#0a6fb0', sea1: '#00b4d8', sea2: '#063a6b', sky0: '#58c4f5', sky1: '#bde9ff',
  grass: '#2ec4b6', ash: '#7a7898', ash2: '#a7a5c2', white: '#f7f4ff', ink: '#14122e',
  pink: '#ff5d8f', lime: '#b8f35a', cyan: '#36e6ff', yellow: '#ffd23f', green: '#5ee39a', rad: '#c6ff3d'
};

function fill(f) { ctx.fillStyle = f; ctx.fill(); }
function circ(x, y, r, f) { ctx.beginPath(); ctx.arc(x, y, Math.max(.1, r), 0, TAU); fill(f); }
function ell(x, y, rx, ry, f, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); fill(f); }
function rr(x, y, w, h, r, f) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); fill(f); }
function poly(p, f) { ctx.beginPath(); p.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); fill(f); }
function ln(x1, y1, x2, y2, c, w = 6) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }
function lg(x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rg(x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function glow(x, y, r, col, a = 1) { save(); alpha(a); ctx.globalCompositeOperation = 'lighter'; circ(x, y, r, rg(x, y, 0, r, [[0, col], [1, 'rgba(0,0,0,0)']])); restore(); }

function txt(s, x, y, size, o = {}) {
  save(); if (o.a !== undefined) alpha(o.a);
  ctx.font = `${o.w || 800} ${size}px Montserrat, sans-serif`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.s !== undefined) ctx.scale(o.s, o.s);
  if (o.shadow !== false) { ctx.fillStyle = 'rgba(10,8,40,0.45)'; ctx.fillText(s, size * 0.04, size * 0.06); }
  ctx.fillStyle = o.col || P.white; ctx.fillText(s, 0, 0); restore();
}
function label(s, x, y, size, a = 1, bg = P.white, col = P.ink) { // pill label
  if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(a); ctx.scale(k, k); alpha(clamp(a * 2));
  ctx.font = `800 ${size}px Montserrat, sans-serif`; const w = ctx.measureText(s).width + size * 1.1;
  rr(-w / 2, -size * 0.8, w, size * 1.6, size * 0.8, bg); txt(s, 0, 2, size, { col, shadow: false }); restore();
}
function pointer(x1, y1, x2, y2, a = 1, c = P.white) { if (a <= 0) return; save(); alpha(a); ln(x1, y1, lerp(x1, x2, eout(a)), lerp(y1, y2, eout(a)), c, 4); circ(x2, y2, 9 * eob(a), c); restore(); }
function arrow(x1, y1, x2, y2, a = 1, c = P.white, w = 12) { if (a <= 0) return; const t = eout(a), ex = lerp(x1, x2, t), ey = lerp(y1, y2, t); ln(x1, y1, ex, ey, c, w); const g = Math.atan2(y2 - y1, x2 - x1); poly([[ex + Math.cos(g) * w * 2, ey + Math.sin(g) * w * 2], [ex + Math.cos(g + 2.4) * w * 2.2, ey + Math.sin(g + 2.4) * w * 2.2], [ex + Math.cos(g - 2.4) * w * 2.2, ey + Math.sin(g - 2.4) * w * 2.2]], c); }
function xmark(x, y, s, a = 1) { if (a <= 0) return; const k = s * eob(a); save(); alpha(clamp(a * 2)); ln(x - k, y - k, x + k, y + k, P.lava0, s * 0.32); ln(x + k, y - k, x - k, y + k, P.lava0, s * 0.32); restore(); }
function check(x, y, s, a = 1) { if (a <= 0) return; save(); alpha(clamp(a * 2)); ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x - s * .3, y + s * .7); ctx.lineTo(x + s, y - s * .8); ctx.strokeStyle = P.green; ctx.lineWidth = s * .3; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); restore(); }

// ---------- camera ----------
function cam(z = 1, px = 0, py = 0, cx = W / 2, cy = H / 2) { ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx + px, -cy + py); }

// ---------- backgrounds ----------
function nightSky(u, top = P.night0, bot = P.night2, stars = 140) {
  ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [1, bot]]); ctx.fillRect(-200, -200, W + 400, H + 400);
  const r = rng(7); for (let i = 0; i < stars; i++) { const x = r() * W, y = r() * H * 0.75, s = 1 + r() * 2.5, tw = 0.5 + 0.5 * Math.sin(u * (1 + r() * 2) + i); save(); alpha(0.35 + 0.6 * tw); circ(x, y, s, '#fff'); restore(); }
}
function daySky(top = P.sky0, bot = P.sky1) { ctx.fillStyle = lg(0, 0, 0, H, [[0, top], [1, bot]]); ctx.fillRect(-200, -200, W + 400, H + 400); }
function flatBG(c0, c1) { ctx.fillStyle = lg(0, 0, 0, H, [[0, c0], [1, c1]]); ctx.fillRect(-200, -200, W + 400, H + 400); }
function hills(y, col, amp = 40, seed = 1, f = 0.004) { ctx.beginPath(); ctx.moveTo(-3000, H + 3000); for (let x = -3000; x <= W + 3000; x += 20) ctx.lineTo(x, y + Math.sin(x * f + seed) * amp + Math.sin(x * f * 2.7 + seed * 3) * amp * 0.4); ctx.lineTo(W + 3000, H + 3000); ctx.closePath(); fill(col); }
function sea(y, u, c0 = P.sea1, c1 = P.sea2) { ctx.fillStyle = lg(0, y, 0, H, [[0, c0], [1, c1]]); ctx.beginPath(); ctx.moveTo(-200, H + 200); for (let x = -200; x <= W + 200; x += 20) ctx.lineTo(x, y + Math.sin(x * 0.01 + u * 2) * 6); ctx.lineTo(W + 200, H + 200); ctx.closePath(); ctx.fill(); }
function clouds(u, y, col = 'rgba(255,255,255,0.12)', seed = 3) { const r = rng(seed); for (let i = 0; i < 6; i++) { const x = ((r() * W + u * (10 + r() * 20)) % (W + 600)) - 300, yy = y + r() * 120, s = 80 + r() * 90; ell(x, yy, s * 1.8, s * 0.45, col); ell(x + s * 0.6, yy - s * 0.25, s, s * 0.45, col); } }

// ---------- volcano ----------
// side view stratovolcano with crater lake. x center, base y, half-width w, height h
function volcano(x, by, w, h, u, o = {}) {
  const cw = w * 0.16, ty = by - h;
  const lavaA = o.lava ?? 1;
  // glow behind crater
  if (lavaA > 0) glow(x, ty, w * 0.5 * (0.9 + 0.1 * Math.sin(u * 3)), 'rgba(255,120,40,0.55)', lavaA);
  poly([[x - w, by], [x - cw, ty], [x + cw, ty], [x + w, by]], o.col || P.rock1);
  poly([[x, by], [x + cw * 0.2, ty], [x + cw, ty], [x + w, by]], o.col2 || P.rock2); // lit facet
  poly([[x - w, by], [x - cw, ty], [x - cw * 0.5, ty + h * 0.25], [x - w * 0.55, by]], o.col0 || P.rock0); // shadow facet
  // crater lip & lava lake
  ell(x, ty + 4, cw * 1.05, cw * 0.22, P.rockDark);
  if (lavaA > 0) { save(); alpha(lavaA); ell(x, ty + 6, cw * 0.85, cw * 0.15, lg(0, ty - 10, 0, ty + 20, [[0, P.lava2], [1, P.lava0]])); restore(); }
  // lava streaks
  if (o.flows) { const r = rng(5); for (let i = 0; i < 3; i++) { const sx = x + (r() - 0.5) * cw, len = h * (0.3 + 0.4 * r()) * clamp(o.flows); save(); alpha(0.9); ctx.beginPath(); ctx.moveTo(sx, ty + 8); ctx.quadraticCurveTo(sx + (i - 1) * w * 0.15, ty + len * 0.5, sx + (i - 1) * w * 0.25, ty + len); ctx.strokeStyle = P.lava1; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); restore(); } }
  if (o.smoke !== false) smoke(x, ty - 10, u, o.smokeScale || 1, o.smokeCol);
}
function smoke(x, y, u, s = 1, col = 'rgba(200,190,230,0.35)') { for (let i = 0; i < 7; i++) { const k = ((u * 0.25 + i / 7) % 1); circ(x + Math.sin(i * 2 + u) * 30 * s + k * 120 * s, y - k * 380 * s, (30 + k * 70) * s, col.replace(/[\d.]+\)$/, (0.4 * (1 - k)).toFixed(2) + ')')); } }

// cross-section of volcano interior. x center, ground y
function crossSection(x, gy, u, o = {}) {
  const a = o.a ?? 1;
  // ground layers
  const layers = [[0, '#5a3f7a'], [120, '#4a3369'], [280, '#3b2858'], [480, '#2e1f47'], [720, '#241838']];
  layers.forEach(([d, c], i) => { ctx.fillStyle = c; ctx.fillRect(-200, gy + d, W + 400, 2000); });
  // mountain above ground
  volcano(x, gy, 620, 380, u, { smoke: true });
  // conduit
  const cy0 = gy - 380, ry = gy + (o.resY || 560);
  ctx.beginPath(); ctx.moveTo(x - 22, cy0 + 10); ctx.bezierCurveTo(x - 30, gy + 100, x + 40, gy + 250, x - 20, ry - 80); ctx.lineTo(x + 20, ry - 80); ctx.bezierCurveTo(x + 80, gy + 250, x + 10, gy + 100, x + 22, cy0 + 10); ctx.closePath(); fill(lg(0, cy0, 0, ry, [[0, P.lava2], [1, P.lava0]]));
  // reservoir = mush sponge
  const rw = o.resW || 420, rh = o.resH || 150;
  ell(x, ry, rw, rh, '#7a2e4a');
  const r = rng(11), melt = o.melt ?? 1;
  for (let i = 0; i < 240; i++) { const ang = r() * TAU, rad = Math.sqrt(r()); const px = x + Math.cos(ang) * rad * rw * 0.95, py = ry + Math.sin(ang) * rad * rh * 0.9; const hot = r() < 0.12; circ(px, py, 5 + r() * 9, hot ? (melt > 0.5 ? P.lava1 : P.lava2) : '#a1506a'); }
  glow(x, ry, rw * 0.9, 'rgba(255,90,40,0.35)', a * (0.6 + 0.2 * Math.sin(u * 2)));
}

// lava surface close-up (fills lower part of screen)
function lavaSurface(y, u, crust = 0.5) {
  ctx.fillStyle = lg(0, y, 0, H, [[0, P.lava2], [0.3, P.lava1], [1, P.lava0]]); ctx.fillRect(-200, y, W + 400, H - y + 200);
  const r = rng(21); for (let i = 0; i < 30; i++) { const cx = r() * W, cy = y + 30 + r() * (H - y), s = 40 + r() * 90; if (r() > crust + 0.25) continue; const pts = []; for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + r() * 0.4; pts.push([cx + Math.cos(a) * s * (0.7 + 0.3 * r()) + Math.sin(u * 0.5 + i) * 6, cy + Math.sin(a) * s * 0.4]); } poly(pts, '#3a1d2e'); }
  for (let i = 0; i < 8; i++) { const k = (u * 0.4 + i / 8) % 1, bx = (i * 263) % W; save(); alpha(1 - k); circ(bx, y + 60 + (i * 97) % (H - y - 80), 6 + k * 30, P.glow); restore(); }
  glow(W / 2, y, W * 0.7, 'rgba(255,180,60,0.35)');
}

// ---------- hardware ----------
function bomb(x, y, s, rot = 0, heat = 0) {
  save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const body = heat > 0 ? `rgb(${lerp(110, 255, heat) | 0},${lerp(120, 90, heat) | 0},${lerp(140, 40, heat) | 0})` : '#7d86a6';
  poly([[-30, -150], [30, -150], [70, -200], [-70, -200]], '#5a6282'); // tail fins
  rr(-60, -160, 120, 260, 60, body);
  rr(-60, -160, 40, 260, [20, 0, 0, 20], 'rgba(255,255,255,0.15)');
  ell(0, -40, 60, 10, 'rgba(0,0,0,0.18)');
  if (heat > 0.3) glow(0, 0, 220, 'rgba(255,120,40,0.6)', heat);
  restore();
}
function plane(x, y, s, dir = 1) { save(); ctx.translate(x, y); ctx.scale(s * dir, s);
  rr(-260, -34, 480, 68, 34, '#c9cde4'); poly([[220, -34], [300, -6], [220, 30]], '#c9cde4');
  poly([[-40, 0], [60, 0], [-80, 170], [-150, 170]], '#9aa0c3'); poly([[-40, 0], [60, 0], [-60, -130], [-120, -130]], '#aeb3d4');
  poly([[-230, -20], [-180, -20], [-260, -120], [-300, -120]], '#9aa0c3');
  for (let i = 0; i < 6; i++) circ(140 - i * 50, -10, 8, '#5a6282'); restore(); }

// fireball with particles. p = 0..1 growth
function fireball(x, y, r, u) {
  glow(x, y, r * 2.4, 'rgba(255,200,120,0.8)');
  circ(x, y, r, rg(x - r * 0.2, y - r * 0.2, r * 0.1, r, [[0, '#fffbe6'], [0.35, P.glow], [0.7, P.lava2], [1, P.lava1]]));
  const rr0 = rng(31); for (let i = 0; i < 40; i++) { const a = rr0() * TAU, d = r * (0.95 + 0.4 * rr0()) + Math.sin(u * 4 + i) * 6; circ(x + Math.cos(a) * d, y + Math.sin(a) * d, r * (0.05 + 0.08 * rr0()), i % 2 ? P.lava2 : P.lava1); }
}
function mushroom(x, gy, s, p, u, dirty = 0) {
  if (p <= 0) return; const h = 700 * s * eout(p);
  const col = dirty ? '#7b6a7f' : '#e9d9c6', col2 = dirty ? '#5b4b63' : '#d4bfae';
  save(); rr(x - 50 * s, gy - h, 100 * s, h, 40 * s, col2);
  for (let i = 0; i < 5; i++) circ(x + Math.sin(u + i) * 10 * s, gy - h * (i / 5), (60 + i * 6) * s * eout(p), col);
  const cw = 330 * s * eout(p); ell(x, gy - h, cw, cw * 0.42, col); ell(x - cw * 0.45, gy - h + 20 * s, cw * 0.55, cw * 0.3, col2); ell(x + cw * 0.45, gy - h + 20 * s, cw * 0.55, cw * 0.3, col2);
  ell(x, gy - h - cw * 0.18, cw * 0.65, cw * 0.28, dirty ? '#8e7b90' : '#fff2df');
  if (!dirty) glow(x, gy - h, cw, 'rgba(255,150,60,0.35)');
  ell(x, gy, 260 * s * eout(p), 50 * s, col2);
  restore();
}
function shockRing(x, y, r, a) { if (a <= 0) return; save(); alpha(a); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.3, 0, 0, TAU); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.stroke(); restore(); }
function radIcon(x, y, r, col = P.rad, a = 1) { if (a <= 0) return; save(); alpha(a); circ(x, y, r, col); for (let i = 0; i < 3; i++) { const a0 = i * TAU / 3 - Math.PI / 2 - 0.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r * 0.85, a0, a0 + 1.0); ctx.closePath(); fill(P.ink); } circ(x, y, r * 0.22, col); circ(x, y, r * 0.15, P.ink); restore(); }
function fallout(x, y, w, u, a = 1) { if (a <= 0) return; save(); alpha(a); const r = rng(41); for (let i = 0; i < 160; i++) { const px = x + r() * w, py = y + ((r() * 600 + u * (60 + r() * 60)) % 600); circ(px, py, 3 + r() * 4, i % 4 ? P.rad : '#8f9a5a'); } restore(); }

// ---------- characters ----------
// Pebble: original mascot, a round basalt pebble with big eyes
function pebble(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y + Math.sin(u * 3 + (o.ph || 0)) * 4 * (o.bob ?? 1)); ctx.scale(s * (o.flip ? -1 : 1), s);
  const hot = o.hot || 0;
  ell(0, 0, 70, 58, hot ? `rgb(${lerp(96, 255, hot) | 0},${lerp(88, 110, hot) | 0},${lerp(130, 60, hot) | 0})` : '#6a6390');
  ell(-18, -22, 36, 20, 'rgba(255,255,255,0.18)', -0.3);
  const blink = (Math.sin(u * 1.3 + (o.ph || 0)) > 0.97) ? 0.15 : 1;
  const m = o.mood || 'happy';
  for (const sx of [-22, 22]) { ell(sx, -6, 15, 18 * blink, '#fff'); circ(sx + 3, -4, 7 * blink, P.ink); }
  if (m === 'happy') { ctx.beginPath(); ctx.arc(0, 18, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); }
  else if (m === 'shock') ell(0, 24, 9, 12, P.ink);
  else if (m === 'worry') { ctx.beginPath(); ctx.arc(0, 32, 12, 1.15 * Math.PI, 1.85 * Math.PI); ctx.strokeStyle = P.ink; ctx.lineWidth = 5; ctx.stroke(); }
  else ln(-10, 22, 10, 22, P.ink, 5);
  if (o.sweat) ell(55, -30, 8, 12, P.cyan);
  if (o.goggles) { rr(-46, -24, 92, 36, 18, 'rgba(54,230,255,0.45)'); ln(-70, -6, -46, -6, P.ink, 6); ln(46, -6, 70, -6, P.ink, 6); }
  ell(-30, 52, 18, 8, '#4c4670'); ell(30, 52, 18, 8, '#4c4670');
  restore();
}
// simple flat human (scientist / pilot)
function human(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y); ctx.scale(s * (o.flip ? -1 : 1), s);
  const coat = o.coat || '#f1f0ff', skin = o.skin || '#f2b48a';
  rr(-26, -10, 22, 90, 10, '#3b3a66'); rr(4, -10, 22, 90, 10, '#3b3a66');
  rr(-48, -140, 96, 150, 40, coat);
  const wave = o.wave ? Math.sin(u * 6) * 0.4 : 0;
  save(); ctx.translate(40, -120); ctx.rotate(o.point ? -1.2 : 0.2 + wave); rr(-12, 0, 24, 90, 12, coat); circ(0, 92, 13, skin); restore();
  save(); ctx.translate(-40, -120); ctx.rotate(-0.2); rr(-12, 0, 24, 90, 12, coat); circ(0, 92, 13, skin); restore();
  circ(0, -185, 48, skin); ctx.beginPath(); ctx.arc(0, -195, 50, Math.PI, TAU); fill(o.hair || '#3a2a4f');
  circ(-16, -182, 5, P.ink); circ(16, -182, 5, P.ink);
  if (o.helmet) { ctx.beginPath(); ctx.arc(0, -195, 56, Math.PI, TAU); fill(o.helmet); }
  restore();
}

// ---------- charts ----------
function hbars(x, y, w, rows, p, max, o = {}) { // rows: [label, value, color, valueText]
  const bh = o.bh || 70, gap = o.gap || 40;
  rows.forEach(([lab, v, col, vt], i) => {
    const yy = y + i * (bh + gap), k = ease(clamp(p * rows.length - i * 0.6));
    txt(lab, x - 30, yy + bh / 2, 48, { align: 'right', a: clamp(k * 3) });
    rr(x, yy, Math.max(bh * 0.3, w * (v / max) * k), bh, bh / 2, col);
    txt(vt, x + Math.max(bh * 0.3, w * (v / max) * k) + 24, yy + bh / 2, 48, { align: 'left', a: clamp(k * 2), col: col });
  });
}
function scaleBar(x, y, len, labelText) { ln(x, y, x + len, y, P.white, 5); ln(x, y - 14, x, y + 14, P.white, 5); ln(x + len, y - 14, x + len, y + 14, P.white, 5); txt(labelText, x + len / 2, y - 36, 32, { w: 700 }); }

// ---------- globe & maps ----------
function globe(x, y, r, u, o = {}) {
  glow(x, y, r * 1.35, 'rgba(80,160,255,0.35)');
  circ(x, y, r, lg(x - r, y - r, x + r, y + r, [[0, '#2a9df4'], [1, '#14408f']]));
  save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
  const rot = (o.rot ?? u * 0.05) % 1, blobs = [[0.1, -0.3, 0.35, 0.28], [0.32, 0.2, 0.22, 0.3], [0.6, -0.2, 0.4, 0.3], [0.75, 0.35, 0.18, 0.14], [0.9, -0.45, 0.2, 0.12]];
  for (const [lx, ly, bw, bh] of blobs) for (const off of [-1, 0, 1]) { const cx = x + ((lx + rot + off) * 2 - 1) * r * 1.2; ell(cx, y + ly * r, bw * r, bh * r, P.green); ell(cx + bw * r * 0.3, y + ly * r - bh * r * 0.2, bw * r * 0.6, bh * r * 0.5, '#7af0b0'); }
  ctx.fillStyle = 'rgba(10,20,60,0.25)'; ctx.beginPath(); ctx.arc(x + r * 0.45, y + r * 0.15, r * 1.05, 0, TAU); ctx.fill();
  restore();
  if (o.ring) { save(); alpha(o.ring); for (let i = 0; i < 26; i++) { const a = Math.PI * 0.55 + i / 26 * Math.PI * 1.25; const rx = x + Math.cos(a) * r * 0.62, ry = y + Math.sin(a) * r * 0.62 * 1.05; circ(rx, ry, 9 + 3 * Math.sin(u * 4 + i), P.lava0); glow(rx, ry, 30, 'rgba(255,80,40,0.6)'); } restore(); }
}
// stylized island
function island(x, y, w, h, col = '#4f9d69') { ell(x, y, w, h, '#e8d28f'); ell(x, y - h * 0.15, w * 0.92, h * 0.85, col); ell(x - w * 0.2, y - h * 0.3, w * 0.4, h * 0.35, '#6cc283'); }

// ---------- panels / transitions ----------
function panel(x, y, w, h, fn, r = 30) { save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.clip(); ctx.translate(x, y); ctx.scale(w / W, h / H); fn(); restore(); }
function countdown(s, u, a = 1) { const k = (u % 1); save(); alpha(a * (1 - k * 0.6)); txt(s, W / 2, H / 2 - 40, 340 * (1.15 - k * 0.15), { col: P.white }); restore(); }
