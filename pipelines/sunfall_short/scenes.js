// ---------- "Fall Into the Sun" Short: THERMAL-CAMERA look (false-colour heat map, isotherms, scanlines) ----------
const HEAT = [[0, [10, 4, 26]], [0.18, [46, 10, 92]], [0.36, [120, 16, 140]], [0.52, [210, 22, 92]], [0.66, [255, 84, 20]], [0.8, [255, 170, 0]], [0.92, [255, 232, 90]], [1, [255, 252, 238]]];
function heat(v, a = 1) { v = clamp(v); let i = 0; while (i < HEAT.length - 2 && v > HEAT[i + 1][0]) i++; const [p0, c0] = HEAT[i], [p1, c1] = HEAT[i + 1], k = (v - p0) / (p1 - p0 || 1); const c = c0.map((x, j) => Math.round(lerp(x, c1[j], k))); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; }
const fmt = n => Math.round(n).toLocaleString('en-US');
const ZT = 330, ZB = 1340; // picture zone (title above, captions below)

function thermBG(v0, v1, u, seed = 1, o = {}) { // full-screen background first (no stale canvas)
  ctx.fillStyle = lg(0, 0, 0, H, [[0, heat(v0)], [1, heat(v1)]]); ctx.fillRect(-200, -200, W + 400, H + 400);
  const r = rng(seed), n = o.lines ?? 14;
  for (let k = 0; k < n; k++) { const y0 = (k + 0.5) / n * H, v = lerp(v0, v1, y0 / H), amp = 30 + r() * 50, f = 0.004 + r() * 0.006, ph = r() * 6;
    ctx.beginPath(); for (let x = -40; x <= W + 40; x += 24) { const y = y0 + Math.sin(x * f + ph + u * 0.6) * amp + Math.sin(x * f * 2.3 + ph * 2 - u * 0.4) * amp * 0.35; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.strokeStyle = heat(v + 0.12, 0.45); ctx.lineWidth = 3; ctx.stroke(); }
}
function scan(u) { save(); for (let y = 0; y < H; y += 6) { ctx.fillStyle = 'rgba(0,0,0,0.07)'; ctx.fillRect(0, y, W, 2); } const sy = ((u * 260) % (H + 200)) - 100; ctx.fillStyle = lg(0, sy - 60, 0, sy + 60, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.06)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(0, sy - 60, W, 120); restore(); }
function brackets(a = 1) { save(); alpha(a * 0.7); const L = 70, c = '#fff'; [[60, ZT, 1, 1], [960, ZT, -1, 1], [60, ZB, 1, -1], [960, ZB, -1, -1]].forEach(([x, y, sx, sy]) => { ln(x, y, x + L * sx, y, c, 5); ln(x, y, x, y + L * sy, c, 5); }); ln(510, 835, 570, 835, c, 3); ln(540, 805, 540, 865, c, 3); restore(); }
function legend(level, a = 1) { // thermal scale bar, right edge
  save(); alpha(a); const x = 995, y0 = 420, y1 = 1260; rr(x - 6, y0 - 6, 42, y1 - y0 + 12, 12, 'rgba(0,0,0,0.5)');
  for (let y = y0; y < y1; y += 4) { ctx.fillStyle = heat(1 - (y - y0) / (y1 - y0)); ctx.fillRect(x, y, 30, 5); }
  txt('HOT', x + 15, y0 - 34, 22, { w: 900, shadow: false }); txt('COLD', x + 15, y1 + 34, 22, { w: 900, shadow: false });
  const my = lerp(y1, y0, clamp(level)); poly([[x - 8, my], [x - 34, my - 16], [x - 34, my + 16]], '#fff'); restore(); }
function readout(l1, v1, l2, v2, a = 1, o = {}) { // bottom HUD (below captions)
  if (a <= 0) return; save(); alpha(a); rr(60, 1560, 960, 250, 30, 'rgba(8,4,20,0.78)'); ctx.beginPath(); ctx.roundRect(60, 1560, 960, 250, 30); ctx.strokeStyle = heat(o.hv ?? 0.8, 0.9); ctx.lineWidth = 4; ctx.stroke();
  txt(l1, 110, 1620, 30, { align: 'left', w: 800, col: heat(0.85), shadow: false }); txt(v1, 110, 1715, o.s1 || 84, { align: 'left', w: 900, shadow: false });
  if (l2) { txt(l2, 970, 1620, 30, { align: 'right', w: 800, col: heat(0.85), shadow: false }); txt(v2, 970, 1715, o.s2 || 70, { align: 'right', w: 900, shadow: false }); }
  restore(); }
function blob(x, y, r, v, u, rings = 6, seed = 3) { // thermal body: hot centre, contour rings
  const rr_ = rng(seed); for (let i = rings; i >= 0; i--) { const k = i / rings, rad = r * (0.25 + 0.75 * k); ctx.beginPath(); for (let a = 0; a <= TAU + 0.01; a += 0.12) { const w = 1 + 0.06 * Math.sin(a * 3 + u * 1.5 + i) + 0.04 * Math.sin(a * 5 - u + rr_()); const px = x + Math.cos(a) * rad * w, py = y + Math.sin(a) * rad * w; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); fill(heat(v - k * 0.45)); ctx.strokeStyle = heat(v - k * 0.45 + 0.1, 0.8); ctx.lineWidth = 3; ctx.stroke(); } }
function sunBlob(x, y, r, u) { glow(x, y, r * 1.6, 'rgba(255,190,40,0.5)'); blob(x, y, r, 1.0, u, 7, 9); }
function earthBlob(x, y, r, u) { blob(x, y, r, 0.42, u, 5, 4); }
function diver(x, y, s, u, o = {}) { // our bubble-diver mascot, seen through the thermal camera (body warm = magenta/orange)
  save(); ctx.translate(x, y + Math.sin(u * 2.4) * 5); ctx.rotate(Math.sin(u * 1.3) * 0.08 + (o.tilt || 0)); ctx.scale(s, s * (o.squash || 1));
  glow(0, 0, 150, 'rgba(255,120,60,0.35)'); circ(0, 0, 100, 'rgba(255,255,255,0.12)'); ctx.beginPath(); ctx.arc(0, 0, 100, 0, TAU); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke();
  rr(-30, -10, 60, 75, 26, heat(0.62)); rr(-30, 20, 60, 12, 6, heat(0.85)); circ(0, -30, 30, heat(0.7)); rr(-20, -42, 40, 22, 11, heat(0.05));
  rr(-48, -2, 18, 50, 9, heat(0.55)); rr(30, -2, 18, 50, 9, heat(0.55)); rr(-24, 60, 18, 26, 8, heat(0.45)); rr(6, 60, 18, 26, 8, heat(0.45));
  rr(-6, -112, 12, 22, 6, '#ddd'); circ(0, -116, 9, Math.sin(u * 5) > 0 ? '#fff' : heat(0.3)); restore(); }
function chip(s, x, y, size, a, hv = 0.92) { label(s, x, y, size, a, heat(hv), '#160826'); }
function speedLines(u, a = 1, v = 0.9) { if (a <= 0) return; save(); alpha(a); const r = rng(12); for (let i = 0; i < 26; i++) { const x = 80 + r() * 920, L = 80 + r() * 200, y = ((r() * H - u * (900 + r() * 700)) % (H + 400) + H + 400) % (H + 400) - 200; ln(x, y, x, y + L, heat(v, 0.5), 4); } restore(); }

// the hook picture (also the last frame -> loop)
function hookPic(u, fall = 0) {
  thermBG(0.04, 0.22, u, 2); earthBlob(540, 520, 150, u); sunBlob(540, 1330, 330 + fall * 60, u);
  diver(lerp(700, 560, eout(fall)), lerp(560, 880, ease(fall)), 0.62, u, { tilt: -0.5 * fall });
  if (fall < 0.15) arrow(700, 640, 700, 760, 1, '#fff', 10);
  scan(u); brackets(); legend(0.08 + fall * 0.08);
}

const SC = {
  hook(u, S, D) { const f = clamp(u / D); hookPic(u, f); chip('YOU', 790, 450, 34, pop(u, 0.15)); chip('THE SUN', 540, 1180, 40, pop(u, 0.4)); readout('DAY', '0', 'TEMP HERE', '20 °C', 1, { hv: 0.5 }); },
  fall(u, S, D) {
    const g = ease(prog(u, 0, D)); thermBG(0.08, 0.45, u, 3); speedLines(u, 0.9);
    sunBlob(540, lerp(1500, 1250, g), lerp(380, 900, g), u); diver(540, 760, 0.66, u, { tilt: -0.6 });
    const d = Math.round(65 * ease(prog(u, 0, S(1) + 0.3))), sp = 2000000 * ease(prog(u, S(1), 2.2));
    chip('NO BRAKES', 540, 470, 36, pop(u, S(1) + 0.4), 0.8);
    scan(u); brackets(); legend(lerp(0.15, 0.55, g)); readout('DAY', String(d), 'SPEED', fmt(sp) + ' km/h', 1, { s2: 56, hv: 0.7 });
  },
  corona(u, S, D) {
    thermBG(0.03, 0.12, u, 4, { lines: 6 }); const r = rng(31);
    for (let i = 0; i < 70; i++) { const x = r() * W, y = ((r() * H - u * (40 + r() * 80)) % H + H) % H, s = 3 + r() * 6; glow(x, y, s * 5, 'rgba(255,240,180,0.6)'); circ(x, y, s, heat(0.97)); }
    diver(540, 830, 0.7, u); chip('ALMOST EMPTY', 540, 500, 38, pop(u, S(1) + 1.2), 0.95);
    const T = 1000000 * ease(prog(u, S(1), 1.4)); pointer(380, 640, 300, 560, fade(u, S(1) + 1.6), '#fff'); txt('1 particle', 300, 525, 30, { a: fade(u, S(1) + 1.6), w: 800 });
    scan(u); brackets(); legend(lerp(0.2, 0.97, ease(prog(u, S(1), 1.4)))); readout('TEMP', u < S(1) ? '…' : fmt(T) + (T >= 999999 ? '+' : '') + ' °C', 'YOU FEEL', u > S(1) + 2.2 ? 'BARELY' : '…', 1, { s1: 62, s2: 46, hv: 0.97 });
  },
  surface(u, S, D) {
    thermBG(0.62, 0.78, u, 5, { lines: 0 }); const r = rng(44);
    for (let i = 0; i < 46; i++) { const x = r() * W, y = ZT - 120 + r() * (H - ZT), rad = 70 + r() * 70; blob(x, y + Math.sin(u + i) * 8, rad, 0.86 + r() * 0.08, u + i, 3, i); }
    const k = pop(u, S(1) + 2.2, 0.6); diver(540, 820 + 40 * k, 0.7, u, { squash: 1 - 0.28 * k });
    for (let j = 0; j < 3; j++) arrow(380 + j * 140, 520, 380 + j * 140, 640, prog(u, S(1) + 2.3 + j * 0.1, 0.4), '#fff', 12);
    chip('28× EARTH GRAVITY', 540, 1120, 40, pop(u, S(1) + 2.4), 0.98);
    const T = lerp(1000000, 5500, ease(prog(u, 0.2, 1.2)));
    scan(u); brackets(); legend(lerp(0.97, 0.78, ease(prog(u, 0.2, 1.2)))); readout('TEMP', fmt(T) + ' °C', 'GRAVITY', u > S(1) + 2.2 ? '28× EARTH' : '…', 1, { s2: 56 });
  },
  maze(u, S, D) {
    thermBG(0.74, 0.88, u, 6); const r = rng(7); let x = 540, y = 840; const pts = [[x, y]]; for (let i = 0; i < 160; i++) { const a = r() * TAU, d = 30 + r() * 40; x = clamp(x + Math.cos(a) * d, 120, 940); y = clamp(y + Math.sin(a) * d, ZT + 60, ZB - 60); pts.push([x, y]); }
    const n = Math.floor(pts.length * ease(prog(u, 0.2, 4.6))); save(); ctx.beginPath(); pts.slice(0, n + 1).forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.strokeStyle = heat(0.12, 0.9); ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3; ctx.stroke(); restore();
    const [hx, hy] = pts[Math.min(n, pts.length - 1)]; glow(hx, hy, 60, 'rgba(255,255,255,0.9)'); circ(hx, hy, 12, '#fff');
    chip('LIGHT', hx, hy - 60, 30, pop(u, 0.3), 0.98); diver(860, 1180, 0.45, u, { tilt: 0.3 });
    const Y = 170000 * ease(prog(u, 1.6, 2.6)); chip('ONE ESTIMATE', 540, 470, 32, pop(u, 3.5), 0.7);
    scan(u); brackets(); legend(0.88); readout('LIGHT STUCK FOR', '~' + fmt(Y) + ' YEARS', null, null, 1, { s1: 74 });
  },
  core(u, S, D) {
    thermBG(0.86, 0.98, u, 8, { lines: 0 }); const cx = 540, cy = 830;
    for (let i = 9; i >= 0; i--) { const rad = 70 + i * 70 + Math.sin(u * 4 - i) * 10 * (1 + prog(u, S(1), 0.4)); circ(cx, cy, rad, heat(1 - i * 0.03)); ctx.beginPath(); ctx.arc(cx, cy, rad, 0, TAU); ctx.strokeStyle = heat(0.86 - i * 0.02, 0.7); ctx.lineWidth = 4; ctx.stroke(); }
    diver(cx, cy, 0.55 * (1 - 0.3 * fade(u, S(1) + 1)), u, { tilt: 0.2 });
    const T = lerp(2000000, 15000000, ease(prog(u, S(1), 1.4))); chip('MAX', 900, 360, 40, pop(u, S(1) + 1.5), 1);
    scan(u); brackets(); legend(lerp(0.9, 1, prog(u, S(1), 1.4))); readout('TEMP', fmt(T) + ' °C', null, null, 1, { s1: 84, hv: 1 });
  },
  twist(u, S, D) {
    thermBG(0.06, 0.2, u, 9);
    const bx = 170, base = 1200, w = 260, hS = 70, hC = 820 * eob(prog(u, 1.2, 0.9));
    rr(bx, base - hS, w, hS, 16, heat(0.82)); txt('SURFACE', bx + w / 2, base + 50, 34, { w: 900 }); txt('5,500 °C', bx + w / 2, base - hS - 40, 40, { w: 900 });
    if (hC > 2) { rr(650, base - hC, w, hC, 16, lg(0, base - hC, 0, base, [[0, heat(1)], [1, heat(0.7)]])); glow(780, base - hC, 140, 'rgba(255,240,200,0.7)'); }
    txt('CORONA', 780, base + 50, 34, { w: 900 }); txt('1,000,000+ °C', 780, base - hC - 40, 40, { w: 900, a: fade(u, 1.6) });
    txt('outside', 780, base + 95, 28, { w: 700, col: heat(0.85) }); ln(80, base, 1000, base, '#fff', 4);
    save(); const k = pop(u, S(1), 0.5); ctx.translate(300, 800); ctx.scale(k, k); txt('?', 0, 0, 300, { col: heat(0.95) }); restore();
    chip('NOBODY IS SURE WHY', 310, 470, 34, pop(u, S(1) + 0.4), 0.95);
    scan(u); brackets(); legend(0.97); readout('CORONA (OUTSIDE)', 'HOTTER', 'SURFACE', 'COOLER', 1, { s1: 70, s2: 70 });
  },
  end(u, S, D) {
    const back = fade(u, S(2) - 0.1, 0.5); // fall back to the hook picture -> loop
    if (back < 1) {
      thermBG(0.08, 0.3, u, 10); const pa = pop(u, 0.1), pb = pop(u, 0.35);
      [[300, 'A', 'CORONA', pa], [780, 'B', 'CORE', pb]].forEach(([x, L, n, k]) => { if (k <= 0) return; save(); ctx.translate(x, 820); ctx.scale(k, k);
        rr(-200, -300, 400, 560, 36, 'rgba(8,4,20,0.85)'); ctx.beginPath(); ctx.roundRect(-200, -300, 400, 560, 36); ctx.strokeStyle = heat(0.95); ctx.lineWidth = 6; ctx.stroke();
        if (L === 'A') { const r = rng(5); for (let i = 0; i < 26; i++) circ(-160 + r() * 320, -220 + r() * 300, 4 + r() * 5, heat(0.97)); } else blob(0, -70, 140, 1, u, 6, 2);
        txt(L, 0, 150, 90, { col: heat(0.95) }); txt(n, 0, 225, 42, { w: 900 }); restore(); });
      chip('COMMENT A OR B', 540, 1190, 40, pop(u, S(1)), 0.95);
      scan(u); brackets();
    }
    if (back > 0) { save(); alpha(back); hookPic(u, 0); readout('DAY', '0', 'TEMP HERE', '20 °C', 1, { hv: 0.5 }); restore(); }
  },
};
