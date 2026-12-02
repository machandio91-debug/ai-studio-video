// ---------- flat cartoon library (original designs) ----------
const W = 1920, H = 1080, TAU = Math.PI * 2;
let ctx;
const OL = '#2b1d14';
const BRONZE = '#b07a3c', BRONZE_D = '#7a4f22', BRONZE_L = '#d8a35d', JADE = '#4f9d8c', RED = '#c8372d', GOLD = '#f2c14e', CREAM = '#f6ecd6';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = x => { x = clamp(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const ein = x => { x = clamp(x); return x * x * x; };
const eob = x => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (u, a, d = 0.6) => clamp((u - a) / d);
const pop = (u, a, d = 0.45) => eob(prog(u, a, d));
const fade = (u, a, d = 0.4) => ease(prog(u, a, d));
function rng(seed) { let s = Math.abs(Math.floor(seed)) % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
const save = () => ctx.save(), restore = () => ctx.restore(), alpha = a => { ctx.globalAlpha *= a; };

function fs(fill, lw = 5) { if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (lw) { ctx.lineWidth = lw; ctx.strokeStyle = OL; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); } }
function circ(x, y, r, fill, lw = 5) { ctx.beginPath(); ctx.arc(x, y, Math.max(.1, r), 0, TAU); fs(fill, lw); }
function ell(x, y, rx, ry, fill, lw = 5, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); fs(fill, lw); }
function rr(x, y, w, h, r, fill, lw = 5) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); fs(fill, lw); }
function poly(pts, fill, lw = 5) { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); fs(fill, lw); }
function ln(x1, y1, x2, y2, col = OL, w = 5) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); }

function txt(s, x, y, size, o = {}) {
  save(); if (o.a !== undefined) alpha(o.a);
  ctx.font = `${size}px ${o.font || 'Lilita'}, sans-serif`; ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle';
  ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.s !== undefined) ctx.scale(o.s, o.s);
  if (o.stroke !== false) { ctx.lineWidth = size * (o.sw || 0.16); ctx.strokeStyle = o.strokeCol || OL; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0); }
  ctx.fillStyle = o.col || '#fff'; ctx.fillText(s, 0, 0); restore();
}
function tag(s, x, y, size, a = 1, bg = GOLD, col = OL) {
  if (a <= 0) return; save(); ctx.translate(x, y); const k = eob(a); ctx.scale(k, k); alpha(clamp(a * 2));
  ctx.font = `${size}px Lilita, sans-serif`; const w = ctx.measureText(s).width + size * 0.9;
  rr(-w / 2, -size * 0.75, w, size * 1.5, size * 0.4, bg, 5); txt(s, 0, 2, size, { col, stroke: false }); restore();
}

// ---------- backgrounds ----------
function sky(top, bot) { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
function hills(y, col, amp, seed, freq = 0.004) { ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, y - amp * (0.5 + 0.5 * Math.sin(x * freq + seed)) - amp * 0.3 * Math.sin(x * freq * 2.7 + seed * 2)); ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
function cloud(x, y, s, col = '#fff') { save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; for (const [a, b, r] of [[-60, 10, 40], [-15, -10, 55], [40, 5, 45], [80, 15, 30]]) { ctx.beginPath(); ctx.arc(a, b, r, 0, TAU); ctx.fill(); } ctx.fillRect(-90, 10, 190, 40); restore(); }
function landscape(u, mood = 'day') {
  const P = { day: ['#7cc6e8', '#f3e3b8', '#9cb88a', '#7a9c6c', '#5c7f52'], dusk: ['#f0965c', '#f6d38a', '#a77f6a', '#7f5d55', '#5a4048'], night: ['#1b2447', '#3c3f6e', '#2f3a5a', '#253049', '#1a2238'] }[mood];
  sky(P[0], P[1]);
  if (mood === 'night') { const r = rng(3); for (let i = 0; i < 90; i++) { circ(r() * W, r() * H * 0.6, 1 + r() * 2.5, `rgba(255,255,230,${0.4 + 0.5 * Math.abs(Math.sin(u + i))})`, 0); } }
  else { circ(1500, 220, 80, mood === 'dusk' ? '#ffd08a' : '#fff4c2', 0); for (let i = 0; i < 3; i++) cloud(((200 + i * 700 + u * 15) % (W + 400)) - 200, 150 + i * 60, 1 - i * 0.15); }
  hills(760, P[2], 180, 1); hills(860, P[3], 120, 4); hills(960, P[4], 70, 9);
}
function floorBG(c1 = '#e9cfa1', c2 = '#c99c62') { sky('#7a2e22', '#5a1f17'); ctx.fillStyle = c1; ctx.fillRect(0, 760, W, 320); for (let i = 0; i < 12; i++) ln(i * 180 - 200, 1080, i * 180 + 60, 760, c2, 3); ln(0, 760, W, 760, OL, 6); }
function hall(u) { // palace interior
  floorBG();
  for (let i = 0; i < 6; i++) { const x = 120 + i * 340; rr(x - 32, 120, 64, 645, 6, RED, 5); rr(x - 48, 110, 96, 30, 6, GOLD, 5); }
  ctx.fillStyle = '#3d1712'; ctx.fillRect(0, 0, W, 110); ln(0, 110, W, 110, OL, 6);
  for (let i = 0; i < 3; i++) lantern(400 + i * 560, 170 + Math.sin(u + i) * 4);
}
function lantern(x, y) { ln(x, 110, x, y - 40, OL, 3); ell(x, y, 34, 44, RED, 4); rr(x - 20, y - 52, 40, 10, 3, GOLD, 3); rr(x - 20, y + 42, 40, 10, 3, GOLD, 3); }
function palace(x, y, s) {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-360, -40, 720, 40, 4, '#d9c4a0'); rr(-300, -80, 600, 40, 4, '#e4d2b0');
  for (let i = 0; i < 6; i++) rr(-250 + i * 100 - 14, -280, 28, 200, 3, RED, 4);
  ctx.beginPath(); ctx.moveTo(-400, -260); ctx.quadraticCurveTo(-330, -290, -290, -360); ctx.lineTo(290, -360); ctx.quadraticCurveTo(330, -290, 400, -260); ctx.quadraticCurveTo(0, -300, -400, -260); fs('#3a4a55');
  ctx.beginPath(); ctx.moveTo(-240, -360); ctx.quadraticCurveTo(-190, -380, -170, -430); ctx.lineTo(170, -430); ctx.quadraticCurveTo(190, -380, 240, -360); ctx.closePath(); fs('#3a4a55');
  rr(-180, -440, 360, 14, 5, GOLD, 4);
  restore();
}

// ---------- characters ----------
// person: x,y feet. o: robe, hat('official'|'emperor'|'none'|'band'), beard, mood, arms, look, skin
function person(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); if (o.a !== undefined) alpha(o.a);
  const bob = Math.sin(u * 2.4 + (o.ph || 0)) * 3 + (o.jump ? -Math.abs(Math.sin(u * 8)) * 20 : 0);
  ctx.translate(0, bob);
  const robe = o.robe || '#3f6e8c', trim = o.trim || GOLD;
  // robe
  ctx.beginPath(); ctx.moveTo(-40, -200); ctx.quadraticCurveTo(-58, -100, -78, 0); ctx.lineTo(78, 0); ctx.quadraticCurveTo(58, -100, 40, -200); ctx.closePath(); fs(robe);
  ctx.beginPath(); ctx.moveTo(-16, -200); ctx.lineTo(8, -120); ctx.lineTo(24, -200); fs(null, 4);
  rr(-52, -118, 104, 16, 4, trim, 4);
  // sleeves/arms
  const arm = o.arms || 'down', sw = Math.sin(u * 3 + (o.ph || 0)) * 0.1;
  const sleeve = (side, ang) => { save(); ctx.translate(side * 40, -185); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ctx.lineTo(30 * side + 10, 100); ctx.lineTo(-20 + 10 * side, 100); ctx.closePath(); fs(robe); circ(5 * side, 106, 13, o.skin || '#f3c9a0', 4); restore(); };
  if (arm === 'down') { sleeve(-1, 0.15 + sw); sleeve(1, -0.15 - sw); }
  else if (arm === 'up') { sleeve(-1, 2.6 + sw); sleeve(1, -2.6 - sw); }
  else if (arm === 'point') { sleeve(-1, 0.15); sleeve(1, -1.6 + sw * 0.5); }
  else if (arm === 'bow') { sleeve(-1, -0.9); sleeve(1, 0.9); }
  else if (arm === 'shrug') { sleeve(-1, 1.2 + sw); sleeve(1, -1.2 - sw); }
  // head
  const hy = -262, sk = o.skin || '#f3c9a0';
  circ(0, hy, 62, sk);
  const lk = o.look || 0, m = o.mood || 'neutral';
  // eyes
  for (const sd of [-1, 1]) {
    if (m === 'happy') { ctx.beginPath(); ctx.arc(sd * 22, hy - 2, 9, Math.PI * 1.1, Math.PI * 1.9); fs(null, 5); }
    else { ell(sd * 22 + lk * 5, hy - 4, 7, m === 'shock' ? 11 : 9, OL, 0); circ(sd * 22 + lk * 5 + 2, hy - 7, 2.5, '#fff', 0); }
    const by = hy - 24;
    if (m === 'angry' || m === 'smug') ln(sd * 34, by - 6, sd * 12, by + (m === 'angry' ? 6 : 0), OL, 5);
    else if (m === 'worry' || m === 'sad') ln(sd * 34, by + 4, sd * 12, by - 6, OL, 5);
    else ln(sd * 32, by - 2, sd * 13, by - 3, OL, 4);
  }
  circ(-38, hy + 16, 9, 'rgba(230,110,110,0.35)', 0); circ(38, hy + 16, 9, 'rgba(230,110,110,0.35)', 0);
  // mouth
  ctx.beginPath();
  if (m === 'happy' || m === 'smug') { ctx.arc(0, hy + 18, 14, 0.15 * Math.PI, 0.85 * Math.PI); fs(null, 5); }
  else if (m === 'shock') { ell(0, hy + 26, 9, 13, '#6b1f1f', 4); }
  else if (m === 'sad' || m === 'angry') { ctx.arc(0, hy + 34, 12, 1.15 * Math.PI, 1.85 * Math.PI); fs(null, 5); }
  else if (m === 'talk') { ell(0, hy + 26, 10, 4 + 6 * Math.abs(Math.sin(u * 12)), '#6b1f1f', 4); }
  else { ln(-10, hy + 26, 10, hy + 26, OL, 5); }
  if (o.beard) { ctx.beginPath(); ctx.moveTo(-18, hy + 44); ctx.quadraticCurveTo(0, hy + 100, 18, hy + 44); fs('#3a2a22', 4); ln(-22, hy + 38, -6, hy + 34, '#3a2a22', 5); ln(22, hy + 38, 6, hy + 34, '#3a2a22', 5); }
  if (o.sweat) ell(58, hy - 20 + (u * 40 % 30), 7, 11, '#8ecdf0', 3);
  // hats
  const hat = o.hat || 'official';
  if (hat === 'official') { poly([[-44, hy - 40], [-34, hy - 100], [30, hy - 112], [44, hy - 40]], '#22201f'); rr(-50, hy - 50, 100, 18, 6, '#22201f'); }
  else if (hat === 'emperor') { rr(-34, hy - 98, 68, 52, 8, '#22201f'); rr(-80, hy - 112, 160, 18, 4, '#22201f'); for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { ln(sd * 72, hy - 94, sd * 72, hy - 94 + 10 + i * 14, OL, 2); circ(sd * 72, hy - 80 + i * 14, 5, i % 2 ? '#e9d7a5' : JADE, 2); } }
  else if (hat === 'band') { rr(-62, hy - 40, 124, 16, 6, RED); ctx.beginPath(); ctx.arc(0, hy - 30, 60, Math.PI * 1.05, Math.PI * 1.95); fs('#2a211c', 4); }
  else if (hat === 'bun') { circ(0, hy - 78, 24, '#2a211c', 4); ctx.beginPath(); ctx.arc(0, hy - 20, 62, Math.PI * 1.1, Math.PI * 1.9); fs('#2a211c', 4); rr(-6, hy - 108, 12, 40, 4, GOLD, 3); }
  restore();
}
function horse(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s);
  const g = u * 12; const b = Math.abs(Math.sin(g)) * 8;
  for (const [lx, ph] of [[-80, 0], [-50, 1.6], [70, 3.1], [100, 4.7]]) { const a = Math.sin(g + ph) * 0.5; save(); ctx.translate(lx, -120 - b); ctx.rotate(a); rr(-9, 0, 18, 115, 8, '#8a5a3b', 4); restore(); }
  ell(0, -150 - b, 140, 55, '#a86c45');
  save(); ctx.translate(110, -190 - b); ctx.rotate(-0.6); rr(-24, -90, 48, 110, 20, '#a86c45'); restore();
  ell(170, -260 - b, 52, 30, '#a86c45', 5, 0.4); circ(176, -270 - b, 5, OL, 0);
  ctx.beginPath(); ctx.moveTo(110, -250 - b); for (let i = 0; i < 6; i++) ctx.lineTo(80 - i * 8 + Math.sin(u * 20 + i) * 6, -220 - b + i * 14); fs(null, 0); ln(100, -270 - b, 60, -200 - b, '#3a2618', 14);
  ctx.beginPath(); ctx.moveTo(-135, -165 - b); ctx.quadraticCurveTo(-200 + Math.sin(u * 14) * 10, -140, -190, -60); fs(null, 0); ln(-135, -165 - b, -195 + Math.sin(u * 14) * 15, -80, '#3a2618', 14);
  if (o.rider) person(-10, -170 - b, 0.7, u, { robe: '#7c4a2a', hat: 'band', mood: o.riderMood || 'shock', arms: 'up', ph: 1 });
  restore();
  // dust
  for (let i = 0; i < 5; i++) { const t = (u * 2 + i / 5) % 1; circ(x - (o.flip ? -1 : 1) * (120 + t * 200) * s, y - 10 - t * 30, (10 + t * 30) * s, `rgba(210,180,140,${0.5 * (1 - t)})`, 0); }
}

// ---------- the dragon jar (original stylized reconstruction) ----------
// drop: index (0..4 visible dragons, left->right) of dragon dropping; dp: 0..1 progress
function jar(x, y, s, u, o = {}) {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  const shake = o.shake ? Math.sin(u * 50) * 6 * o.shake : 0; ctx.translate(shake, 0);
  // toads (visible 5)
  const pos = [-1, -0.6, 0, 0.6, 1].map(k => [k * 250, Math.cos(k * Math.PI / 2)]);
  const drawToad = (i) => { const [tx, d] = pos[i]; const sc = 0.75 + 0.25 * d; save(); ctx.translate(tx * 1.25, -10); ctx.scale(sc, sc); ell(0, -45, 62, 45, '#8a6a32'); ell(-34, -86, 18, 16, '#8a6a32'); ell(34, -86, 18, 16, '#8a6a32'); circ(-34, -88, 6, OL, 0); circ(34, -88, 6, OL, 0); ell(0, -62, 28, 18, '#3a2410', 4); ell(-50, -10, 22, 12, '#8a6a32'); ell(50, -10, 22, 12, '#8a6a32'); if (o.caught === i) circ(0, -66, 16, GOLD, 4); restore(); };
  [0, 4, 1, 3, 2].forEach(i => { if (pos[i][1] < 0.6) drawToad(i); });
  // body
  ctx.beginPath(); ctx.moveTo(-230, -120); ctx.quadraticCurveTo(-290, -330, -230, -520); ctx.lineTo(230, -520); ctx.quadraticCurveTo(290, -330, 230, -120); ctx.closePath(); fs(BRONZE, 6);
  const g = ctx.createLinearGradient(-260, 0, 260, 0); g.addColorStop(0, 'rgba(0,0,0,0.25)'); g.addColorStop(0.35, 'rgba(255,230,180,0.25)'); g.addColorStop(1, 'rgba(0,0,0,0.3)'); ctx.fillStyle = g; ctx.fill();
  rr(-250, -140, 500, 34, 10, BRONZE_D, 5); rr(-250, -540, 500, 34, 10, BRONZE_D, 5);
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-200 + i * 50, -330, 18, 0, Math.PI); fs(null, 3); }
  // lid
  ctx.beginPath(); ctx.moveTo(-240, -540); ctx.quadraticCurveTo(-200, -700, 0, -720); ctx.quadraticCurveTo(200, -700, 240, -540); fs(BRONZE_L, 6);
  circ(0, -735, 26, BRONZE_D, 5);
  // dragons
  [0, 4, 1, 3, 2].forEach(i => {
    const [tx, d] = pos[i]; const sc = 0.7 + 0.3 * d;
    save(); ctx.translate(tx, -470); ctx.scale(sc * (tx < 0 ? -1 : 1), sc);
    const open = o.drop === i ? clamp(o.dp * 3) : 0;
    // body curl
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(60, -80, 70, 30, 20, 60); ctx.lineTo(-10, 40); ctx.bezierCurveTo(30, 10, 20, -40, -10, -40); ctx.closePath(); fs(JADE, 5);
    // head
    save(); ctx.translate(10, 70);
    poly([[-40, -10], [40, -24], [80, 0], [74, 14], [20, 14]], '#5fb3a0', 5);
    save(); ctx.rotate(open * 0.5); poly([[20, 14], [74, 14], [70, 34], [10, 30]], '#5fb3a0', 5); restore();
    circ(20, -8, 7, '#fff', 3); circ(22, -8, 3, OL, 0);
    poly([[-30, -10], [-50, -40], [-14, -16]], GOLD, 4);
    if (o.drop !== i || o.dp < 0.05) circ(72, 22, 16, GOLD, 4);
    restore(); restore();
  });
  // falling ball
  if (o.drop !== undefined && o.dp > 0.05) {
    const [tx, d] = pos[o.drop]; const sc = 0.7 + 0.3 * d; const sx = tx + (tx < 0 ? -1 : 1) * 82 * sc * (tx === 0 ? 0 : 1) + (tx === 0 ? 82 * sc : 0), sy = -470 + 92 * sc;
    const ex = tx * 1.25, ey = -10 - 66 * (0.75 + 0.25 * d);
    const t = ein(clamp((o.dp - 0.1) / 0.9));
    if (o.caught !== o.drop) circ(lerp(sx, ex, t), lerp(sy, ey, t), 16, GOLD, 4);
  }
  [0, 4, 1, 3, 2].forEach(i => { if (pos[i][1] >= 0.6) drawToad(i); });
  restore();
}

// ---------- props ----------
function scroll(x, y, s, lines = 5, a = 1, head) {
  if (a <= 0) return; save(); ctx.translate(x, y); ctx.scale(s * eob(a), s * eob(a));
  rr(-200, -150, 400, 300, 8, CREAM, 5); rr(-220, -170, 440, 30, 14, '#8a5a3b', 5); rr(-220, 140, 440, 30, 14, '#8a5a3b', 5);
  if (head) txt(head, 0, -100, 40, { col: OL, stroke: false });
  for (let i = 0; i < lines; i++) for (let j = 0; j < 8; j++) rr(-150 + j * 40, -60 + i * 40, 26, 22, 3, 'rgba(43,29,20,0.6)', 0);
  restore();
}
function starmap(x, y, r, u, a = 1) {
  save(); alpha(a); circ(x, y, r, '#1b2447', 6); const R = rng(8);
  const pts = []; for (let i = 0; i < 70; i++) { const ang = R() * TAU, d = Math.sqrt(R()) * r * 0.9; pts.push([x + Math.cos(ang + u * 0.05) * d, y + Math.sin(ang + u * 0.05) * d]); }
  for (let i = 0; i < 20; i++) ln(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], 'rgba(255,240,180,0.5)', 2);
  pts.forEach(([a, b], i) => circ(a, b, 2 + (i % 3), '#fff6c8', 0)); restore();
}
function armillary(x, y, r, u) {
  for (let i = 0; i < 3; i++) { ell(x, y, r, Math.abs(Math.cos(u * 0.6 + i * 1.05)) * r + 4, null, 8, i * 0.6); ctx.strokeStyle = BRONZE_L; ctx.lineWidth = 4; ctx.stroke(); }
  circ(x, y, r * 0.18, '#4f86c6'); rr(x - 12, y + r, 24, 120, 4, BRONZE_D); rr(x - 90, y + r + 110, 180, 30, 8, BRONZE_D);
  for (let i = 0; i < 4; i++) { const t = (u * 0.8 + i * 0.25) % 1; circ(x + r + 40, y - r + t * (2 * r), 7, `rgba(120,190,240,${1 - t})`, 0); }
}
function chinaMap(x, y, s, o = {}) {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); const P = [[-420, -60], [-330, -220], [-140, -260], [40, -300], [230, -250], [380, -170], [420, -20], [330, 110], [300, 230], [120, 300], [-60, 250], [-230, 190], [-370, 100]];
  ctx.moveTo(...P[0]); for (let i = 1; i <= P.length; i++) { const a = P[i % P.length], b = P[(i + 1) % P.length]; ctx.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); } fs('#e9d3a2', 6);
  ctx.beginPath(); ctx.moveTo(-200, -40); ctx.bezierCurveTo(-60, -120, 80, 40, 360, -60); ctx.strokeStyle = '#7fb3d5'; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-260, 120); ctx.bezierCurveTo(-40, 60, 120, 180, 330, 120); ctx.stroke();
  restore();
}
function city(x, y, label, a = 1, col = RED) { if (a <= 0) return; circ(x, y, 16 * eob(a), col, 5); txt(label, x, y - 46, 44, { a }); }
function quake(x, y, u, a = 1, col = '255,120,60') { for (let k = 0; k < 4; k++) { const t = (u * 0.7 + k / 4) % 1; save(); alpha(a * (1 - t)); circ(x, y, 20 + t * 220, null, 0); ctx.strokeStyle = `rgb(${col})`; ctx.lineWidth = 8; ctx.stroke(); restore(); } }
function cracks(x, y, s, a = 1) { if (a <= 0) return; save(); alpha(a); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.moveTo(-200, 0); ctx.lineTo(-120, 20); ctx.lineTo(-60, -10); ctx.lineTo(0, 25); ctx.lineTo(70, -5); ctx.lineTo(140, 30); ctx.lineTo(220, 0); ctx.moveTo(0, 25); ctx.lineTo(20, 80); ctx.moveTo(-120, 20); ctx.lineTo(-140, 70); fs(null, 9); restore(); }
function comet(x, y, s) { save(); ctx.translate(x, y); ctx.rotate(-0.5); const g = ctx.createLinearGradient(-300 * s, 0, 0, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,240,200,0.9)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-300 * s, -10 * s); ctx.lineTo(0, -24 * s); ctx.lineTo(0, 24 * s); ctx.lineTo(-300 * s, 10 * s); ctx.fill(); circ(0, 0, 26 * s, '#fff6c8', 4); restore(); }
function teacup(x, y, s, wob = 0) { save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(wob); ctx.beginPath(); ctx.moveTo(-60, -70); ctx.lineTo(60, -70); ctx.quadraticCurveTo(55, 0, 0, 0); ctx.quadraticCurveTo(-55, 0, -60, -70); fs('#f4f1ea'); ell(0, -70, 60, 12, '#9c6b30', 4); ln(-40, -40, 40, -40, '#5aa0b5', 6); restore(); }
function moon(x, y, r, u) { circ(x, y, r, '#e8e6df', 6); for (const [a, b, c] of [[-0.3, -0.2, 0.18], [0.35, 0.1, 0.12], [-0.05, 0.4, 0.15], [0.2, -0.45, 0.09]]) circ(x + a * r, y + b * r, c * r, '#cfccc2', 3); }
function phone(x, y, s, buzz = 0) { save(); ctx.translate(x + Math.sin(buzz * 60) * 6 * clamp(buzz), y); ctx.scale(s, s); rr(-90, -170, 180, 340, 26, '#222', 6); rr(-76, -140, 152, 270, 10, '#f4f1ea', 0); rr(-66, -80, 132, 120, 12, '#ffcf5c', 4); txt('EARTHQUAKE', 0, -48, 22, { col: OL, stroke: false }); txt('ALERT', 0, -10, 34, { col: RED, stroke: false }); restore(); }
function bubble(x, y, w, h, s, a = 1, tail = -1) { if (a <= 0) return; save(); ctx.translate(x, y); ctx.scale(eob(a), eob(a)); ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 26); fs('#fff', 5); poly([[tail * 40, h / 2 - 3], [tail * 90, h / 2 + 50], [tail * 5, h / 2 - 3]], '#fff', 0); ln(tail * 40, h / 2, tail * 90, h / 2 + 50, OL, 5); ln(tail * 90, h / 2 + 50, tail * 5, h / 2, OL, 5); txt(s, 0, 0, Math.min(52, h * 0.42), { col: OL, stroke: false }); restore(); }
