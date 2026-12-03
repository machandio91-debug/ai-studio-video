// ---------- scenes (original) ----------
// shots with crossfade + slow Ken Burns push-in
function shots(u, list, xf = 0.6) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + 0.0045 * l; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); list[i][1](l, u); restore(); };
  const t0 = list[k][0];
  if (k > 0 && u - t0 < xf) { run(k - 1, u - list[k - 1][0]); save(); alpha(ease((u - t0) / xf)); run(k, u - t0); restore(); }
  else run(k, u - t0);
}
const RIPE = { stage: 2.3, amount: 1 };
function branchCU(u, stage, amount = 1, o = {}) { // big branch close-up
  sky(o.sky || 'noon', H); ctx.fillStyle = rg(1400, 200, 50, 900, [[0, 'rgba(255,250,220,0.6)'], [1, 'rgba(255,250,220,0)']]); ctx.fillRect(0, 0, W, H);
  save(); ctx.filter = 'blur(6px)'; for (let i = 0; i < 40; i++) { const R = rng(i + 50); leafShape(R() * W, R() * H, 2.4, R() * 6, ['#4e8a3e', '#6aa04c', '#3c6e32'][i % 3], false); } restore();
  const sw = Math.sin(u * 0.9) * 8;
  ctx.beginPath(); ctx.moveTo(-50, 760 + sw); ctx.bezierCurveTo(500, 650 + sw, 1100, 560, W + 60, 380); ctx.strokeStyle = '#6b4a2c'; ctx.lineWidth = 38; ctx.lineCap = 'round'; ctx.stroke();
  ctx.strokeStyle = '#8a6440'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-50, 748 + sw); ctx.bezierCurveTo(500, 640 + sw, 1100, 548, W + 60, 370); ctx.stroke();
  const R = rng(77);
  for (let i = 0; i < 12; i++) { const t = 0.06 + i * 0.08, bx = lerp(-50, W + 60, t), by = lerp(760 + sw, 380, t) - 30 * Math.sin(t * 3); const c = o.stress ? ['#a4a443', '#b8ae4f'][i % 2] : ['#3f7a34', '#58983f', '#4b8a39'][i % 3]; leafShape(bx, by, 2.8 + R(), -0.6 - R() * 1.2 + Math.sin(u + i) * 0.04, c); if (i % 2) leafShape(bx + 30, by + 20, 2.5, 2.6 + R() * 0.6, c); }
  if (amount > 0) for (let i = 0; i < 9 * amount; i++) { const t = 0.1 + i * 0.095, bx = lerp(-50, W + 60, t) + 20, by = lerp(760 + sw, 380, t) + 70 - 30 * Math.sin(t * 3); berry(bx, by + Math.sin(u * 2 + i) * 3, stage < 1 ? 1.6 : 3.2, berryCol(stage + (i % 3) * 0.12), Math.sin(u + i) * 0.15); }
}
function field(u, m = 'noon', o = {}) { desertBG(u, m, o); sandField(600, m); }

const SC = {
intro(u, S) {
  shots(u, [
    [0, (l, u) => { field(u, 'noon'); blowingSand(u, 60, 0.6, 600); thermometer(1600, 520, 1.4, clamp(l / 3) * 0.9); label('45°C+', 1600, 760, 48, fade(l, 2), { col: '#c0392b' }); }],
    [S(1), (l, u) => { sky('haze', 400); dunes(380, [['#f0d3a0', '#e4bf82'], ['#e9c58c', '#d8ab6c'], ['#e2bb7c', '#cf9f5d']], u, 120); blowingSand(u, 200, 1.2, 380); }],
    [S(2), (l, u) => { field(u, 'noon'); const R = rng(3); for (let i = 0; i < 4; i++) { save(); alpha(0.6); ell(300 + i * 420 + Math.sin(u * 0.2) * 40, 160 + R() * 60, 120, 28, 'rgba(255,255,255,0.35)'); restore(); } label('rain: a few days a year', W / 2, 860, 44, fade(l, 1)); }],
    [S(3), (l, u) => { field(u, 'noon'); blowingSand(u, 50, 0.5, 600); label('a fruit orchard… here?', W / 2, 860, 46, fade(l, 0.8)); }],
    [S(4), (l, u) => { field(u, 'morning'); orchard(u, { g: 1, fruit: RIPE, rows: 4, drip: true }); }],
    [S(5), (l, u) => { branchCU(u, 2.25, 1); label('White Mulberries', 520, 160, 54, fade(l, 0.6), { dot: '#f4efd8' }); }],
    [S(6), (l, u) => {
      field(u, 'morning'); orchard(u, { g: 1, fruit: RIPE, rows: 4 }); save(); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H); restore();
      title('From Bare Sand to Harvest', 'a desert orchard, start to finish', fade(l, 0.6));
    }],
  ]);
},

why(u, S) {
  shots(u, [
    [0, (l, u) => { field(u, 'noon'); tree(W / 2, 820, 1.6, u, { g: 0.9, wind: 3, seed: 4 }); blowingSand(u, 120, 1, 600); label('stubborn', W / 2, 160, 50, fade(l, S(1))); }],
    [S(2), (l, u) => { branchCU(u, 1, 0, { sky: 'spring' }); silkworm(760, 520, 2.4, u); silkworm(1180, 430, 2.0, u + 1); label('leaves → silkworm food', 560, 160, 46, fade(l, 2)); label('from China', 1460, 160, 46, fade(l, 0.5), { dot: '#d64545' }); }],
    [S(3), (l, u) => {
      ctx.fillStyle = lg(0, 0, 0, H, [[0, '#e9dcc0'], [1, '#d8c39b']]); ctx.fillRect(0, 0, W, H);
      const P = [[1500, 520, 'China'], [960, 470, 'Central Asia'], [460, 600, 'Middle East']];
      P.forEach(([x, y, s], i) => { const a = fade(l, i * 2); circ(x, y, 18 * a, '#3f7a34'); if (a > 0) label(s, x, y - 70, 40, a); if (i) { const [px, py] = P[i - 1]; const t = clamp((l - i * 2 + 1.5) / 1.5); save(); ctx.setLineDash([16, 12]); ln(px, py, lerp(px, x, t), lerp(py, y, t), '#7a5a3a', 5); restore(); } });
    }],
    [S(4), (l, u) => { field(u, 'noon'); tree(700, 860, 1.7, u, { g: 1, wind: 2, seed: 6 }); blowingSand(u, 80, 0.8, 600); ['heat ✓', 'wind ✓', 'long dry spells ✓'].forEach((s, i) => label(s, 1450, 360 + i * 130, 44, fade(l, 1 + i * 1.3), { dot: '#3f9a4a' })); }],
    [S(5), (l, u) => { field(u, 'morning'); const g = ease(clamp(l / 6)); tree(W / 2, 880, 1.6, u, { g: 0.08 + g * 0.92, seed: 9, fruit: { stage: 2.2, amount: clamp((l - 5) / 1.5) } }); label('year 1', 380, 300, 44, l < 3 ? fade(l, 0.3) : 0.3); label('a few years later', 1520, 300, 44, fade(l, 5)); }],
    [S(6), (l, u) => { branchCU(u, 2.6, 1); ['very sweet', 'low acid', 'honey-like'].forEach((s, i) => label(s, 1500, 760 + i * 0, 1, 0)); label('very sweet · low acid', 560, 160, 46, fade(l, 1.5)); }],
    [S(7), (l, u) => {
      ctx.fillStyle = lg(0, 0, 0, H, [[0, '#f3ead6'], [1, '#e2d4b4']]); ctx.fillRect(0, 0, W, H);
      const sq = clamp((l - (S(8) - S(7)) - 0.4) / 1);
      save(); ctx.translate(W / 2, 560); ctx.scale(1 + sq * 0.5, 1 - sq * 0.45); berry(0, 0, 10, berryCol(2.3)); restore();
      if (sq > 0.5) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; circ(W / 2 + Math.cos(a) * (180 + sq * 80), 640 + Math.sin(a) * 40, 10, 'rgba(240,230,200,0.8)'); }
      label('delicate', W / 2, 200, 54, fade(l, S(8) - S(7)), { col: '#c0392b' });
    }],
  ]);
},

soil(u, S) {
  shots(u, [
    [0, (l, u) => { field(u, 'morning'); farmer(820, 900, 1.6, u, { pose: 'dig', tool: 'shovel' }); for (let i = 0; i < 4; i++) ell(1150 + i * 180, 905, 70, 16, 'rgba(120,85,45,0.5)'); }],
    [S(1), (l, u) => { field(u, 'noon'); drySoilSection(460, 260, 1000, 600, u, {}); for (let i = 0; i < 12; i++) { const t = (l * 0.8 + i / 12) % 1; ell(700 + (i % 6) * 100, 280 + t * 560, 6, 10, 'rgba(70,140,210,0.85)'); } label('water drains straight through', W / 2, 180, 44, fade(l, 0.8)); label('few nutrients', W / 2, 940, 40, fade(l, 3)); }],
    [S(2), (l, u) => {
      field(u, 'morning'); const c = ease(clamp((l - 2) / 3));
      drySoilSection(760, 280, 900, 580, u, { compost: c, water: clamp((l - 5) / 2) * 0.9, wy: 120 });
      wheelbarrow(400, 900, 1.6); label('compost + aged manure', 1210, 200, 44, fade(l, 1)); label('holds water like a sponge', 1210, 940, 40, fade(l, 6));
    }],
    [S(3), (l, u) => { field(u, 'noon'); drySoilSection(460, 260, 1000, 600, u, { salt: fade(l, 1, 1), roots: 0.8 }); label('salt near the surface', W / 2, 180, 44, fade(l, 1.2)); if (l > S(4) - S(3)) label('young roots hate it', W / 2, 940, 42, fade(l, S(4) - S(3) + 1), { col: '#c0392b' }); }],
    [S(5), (l, u) => {
      const wb = fade(l, S(7) - S(5), 1.4);
      field(u, 'haze'); blowingSand(u, Math.floor(220 * (1 - wb * 0.75)), 1.4 - wb, 520);
      for (let i = 0; i < 5; i++) tree(500 + i * 260, 900, 0.75, u, { g: 0.25, wind: 6 * (1 - wb) + 0.5, seed: i, stress: wb < 0.5 && l > 4 });
      windbreak(120, 1840, 980, 300 * wb, wb); for (let i = 0; i < 6; i++) if (wb > 0) tallTree(180 + i * 320, 990, 0.9 * wb, u);
      label('hot, sandy wind', W / 2, 160, 44, fade(l, 1) * (1 - wb)); label('windbreak', W / 2, 160, 48, wb, { dot: '#3f7a34' });
    }],
  ]);
},

planting(u, S) {
  shots(u, [
    [0, (l, u) => { field(u, 'morning', { sunY: 260 }); for (let i = 0; i < 6; i++) ell(260 + i * 280, 880, 60, 14, 'rgba(110,80,45,0.55)'); label('cooler months', W / 2, 160, 48, fade(l, 1), { dot: '#4c9ad6' }); }],
    [S(1), (l, u) => {
      field(u, 'morning'); ell(980, 900, 110, 26, '#6a4a2a');
      sapling(980, 905, 1.6, u, { g: 0.1, seed: 2 }); farmer(700, 905, 1.6, u, { pose: 'kneel' });
      if (l > 5) { save(); ctx.translate(1180, 760); ctx.rotate(0.6); rect(-40, -30, 80, 60, '#3d7a6c', 10); restore(); for (let i = 0; i < 6; i++) dropAnim(1100 + i * 8, 800, u + i * 0.2, 1, 100); }
    }],
    [S(2), (l, u) => {
      field(u, 'noon'); const p = clamp((l - 1.5) / 3);
      tree(W / 2, 960, 3.2, u, { g: 0.25, seed: 3, paint: p });
      farmer(1300, 960, 1.4, u, { pose: 'stand', tool: 'brush', flip: true });
      label('white-painted trunks', W / 2, 160, 48, fade(l, 1));
      if (l > S(3) - S(2)) { for (let i = 0; i < 5; i++) { const t = (u * 0.6 + i / 5) % 1; ln(lerp(1700, W / 2 + 30, t), lerp(100, 700, t), lerp(1700, W / 2 + 30, t) + 30, lerp(100, 700, t) + 20, `rgba(255,240,170,${1 - t})`, 6); } label('reflects sun → prevents sunscald', W / 2, 950, 40, fade(l, S(3) - S(2) + 2)); }
    }],
    [S(4), (l, u) => { field(u, 'noon'); orchard(u, { g: 0.1, rows: 3, shade: fade(l, 0.5) > 0.5, paint: 1, spacing: 420 }); label('shade cloth for year one', W / 2, 160, 46, fade(l, 1.2)); }],
  ]);
},

water(u, S) {
  shots(u, [
    [0, (l, u) => { field(u, 'morning'); orchard(u, { g: 0.6, rows: 4, drip: true, wet: 0.6 }); label('every drop counts', W / 2, 160, 48, fade(l, 1), { dot: '#4c9ad6' }); }],
    [S(1), (l, u) => {
      sandField(0, 'noon'); const R = rng(2);
      ctx.fillStyle = 'rgba(30,30,30,0.95)'; ctx.fillRect(0, 520, W, 22); for (let i = 0; i < 3; i++) { const x = 380 + i * 580; rect(x - 18, 506, 36, 50, '#2a2a2a', 6); const w = clamp((l - 1 - i * 0.6) / 6); ell(x, 640, 60 + 220 * w, 20 + 90 * w, `rgba(110,75,40,${0.55})`); dropAnim(x, 556, u + i * 0.3, 3, 80); }
      label('drip irrigation', W / 2, 160, 52, fade(l, 0.6)); label('slow water, right at each tree', W / 2, 930, 42, fade(l, 4));
    }],
    [S(2), (l, u) => {
      field(u, 'noon'); drySoilSection(460, 240, 1000, 640, u, { roots: 1, water: clamp(l / 3), wy: 30 });
      for (let i = 0; i < 6; i++) { const t = (u * 0.5 + i / 6) % 1; save(); alpha((1 - t) * fade(l, 2)); ln(560 + i * 30, 230 - t * 120, 560 + i * 30 + Math.sin(u * 3 + i) * 10, 200 - t * 120, 'rgba(255,255,255,0.7)', 3); restore(); }
      label('down to the roots', 1300, 940, 42, fade(l, 1.5)); label('not lost to the air', 560, 140, 40, fade(l, 3));
    }],
    [S(3), (l, u) => {
      const n = fade(l, S(4) - S(3) + 2, 1.5);
      save(); alpha(1 - n); field(u, 'noon', { sunY: 120 }); for (let i = 0; i < 10; i++) { const t = (u * 0.6 + i / 10) % 1; save(); alpha(1 - t); ln(200 + i * 160, 860 - t * 300, 200 + i * 160 + Math.sin(u * 4 + i) * 12, 830 - t * 300, 'rgba(255,255,255,0.7)', 4); restore(); } label('midday: evaporation', W / 2, 160, 44, fade(l, 0.4)); restore();
      if (n > 0) { save(); alpha(n); field(u, 'night'); orchard(u, { g: 0.7, rows: 3, drip: true, wet: 0.8 }); label('water at night or early morning', W / 2, 160, 44, 1, { dot: '#4c9ad6' }); restore(); }
    }],
    [S(5), (l, u) => {
      field(u, 'morning');
      drySoilSection(160, 420, 760, 560, u, { roots: 0.6, water: 0.35 * (0.6 + 0.4 * Math.sin(u * 3)), wy: 20 });
      drySoilSection(1000, 420, 760, 560, u, { roots: 1, deep: true, water: clamp((l - S(7) + S(5)) / 2) * 0.9, wy: 260 });
      sapling(540, 420, 1.2, u, { g: 0.12, seed: 1 }); tree(1380, 420, 0.8, u, { g: 0.9, seed: 3 });
      label('small & often', 540, 140, 40, fade(l, S(6) - S(5))); label('deep & less often', 1380, 140, 40, fade(l, S(7) - S(5)));
    }],
  ]);
},

summer(u, S) {
  shots(u, [
    [0, (l, u) => { field(u, 'noon', { sunY: 110 }); orchard(u, { g: 0.85, rows: 4, drip: true }); save(); ctx.fillStyle = 'rgba(255,200,120,0.12)'; ctx.fillRect(0, 0, W, H); restore(); label('the real test', W / 2, 160, 48, fade(l, 0.6), { col: '#c0392b' }); }],
    [S(1), (l, u) => {
      field(u, 'noon'); const m = fade(l, 1, 2.5);
      tree(W / 2, 900, 2.0, u, { g: 0.8, seed: 5, mulch: m > 0.1 });
      label('straw · wood chips · prunings', W / 2, 160, 44, fade(l, 1.5));
      if (l > S(2) - S(1)) { label('cooler roots', 520, 900, 42, fade(l, S(2) - S(1) + 0.5), { dot: '#4c9ad6' }); label('less evaporation', 1400, 900, 42, fade(l, S(2) - S(1) + 1.8), { dot: '#4c9ad6' }); }
    }],
    [S(3), (l, u) => { const st = fade(l, S(4) - S(3) + 0.5, 2); branchCU(u, 1, 0, { stress: st > 0.5 }); label(st > 0.5 ? 'curling / yellowing = stress' : 'watching the leaves', W / 2, 160, 46, fade(l, 0.6), { col: st > 0.5 ? '#b7791f' : '#2d2a24' }); }],
    [S(5), (l, u) => { field(u, 'morning'); drySoilSection(460, 240, 1000, 640, u, { roots: 1, salt: 1, saltDown: ease(clamp((l - 1) / 4)), water: clamp((l - 0.5) / 2) * 0.9, wy: 200 }); label('deep watering flushes salt down', W / 2, 160, 44, fade(l, 1)); }],
    [S(6), (l, u) => { field(u, 'morning'); const c = clamp((l - 1) / 2); tree(820, 920, 2.0, u, { g: 0.95, seed: 8, open: c > 0.5, cut: c }); farmer(1340, 920, 1.5, u, { pose: 'reach', flip: true }); label('low & open', W / 2, 160, 48, fade(l, S(7) - S(6))); }],
  ]);
},

fruit(u, S) {
  shots(u, [
    [0, (l, u) => { branchCU(u, 0.1, 1, { sky: 'spring' }); label('spring: tiny flower clusters', W / 2, 160, 44, fade(l, 1)); }],
    [S(2), (l, u) => { branchCU(u, 0.3 + clamp(l / 4) * 0.7, 1, { sky: 'spring' }); label('green, bumpy fruit', W / 2, 160, 46, fade(l, 1)); }],
    [S(3), (l, u) => { const st = 1 + clamp(l / 6) * 1.5; branchCU(u, st, 1); label(st < 1.6 ? 'green' : st < 2.2 ? 'creamy white' : 'soft pink blush', W / 2, 160, 46, 1, { dot: berryCol(st) }); }],
    [S(4), (l, u) => {
      branchCU(u, 2.4, 1); const t = ein(clamp((l - 1.5) / 1.2));
      berry(1100, lerp(620, 1100, t), 3.2, berryCol(2.5), t * 2); label('so ripe it drops on its own', W / 2, 160, 44, fade(l, 0.6));
    }],
    [S(5), (l, u) => {
      field(u, 'morning'); const n = fade(l, S(6) - S(5) + 2, 1.5);
      tree(W / 2, 900, 2.1, u, { g: 1, seed: 4, fruit: RIPE, net: n > 0.05 });
      for (let i = 0; i < 6; i++) { const t = (u * 0.15 + i / 6) % 1; bird(lerp(-100, W + 100, t), 180 + Math.sin(u * 2 + i) * 40 + i * 30, 1.1, u + i); }
      label('birds love them too', W / 2, 160, 46, fade(l, 0.8)); label('netting', 1500, 520, 44, n, { dot: '#8aa0b5' });
    }],
  ]);
},

harvest(u, S) {
  shots(u, [
    [0, (l, u) => { field(u, 'morning'); orchard(u, { g: 1, fruit: RIPE, rows: 4 }); farmer(1250, 1000, 1.6, u, { pose: 'walk', tool: 'crate', flip: true }); label('Harvest Day', W / 2, 160, 56, fade(l, 0.6), { dot: '#f4efd8' }); }],
    [S(2), (l, u) => { field(u, 'morning'); const sp = clamp(l / 2.5); tree(W / 2, 880, 2.2, u, { g: 1, seed: 7, fruit: RIPE, sheet: sp > 0.05 }); label('a clean sheet under the tree', W / 2, 160, 44, fade(l, 0.8)); }],
    [S(3), (l, u) => {
      field(u, 'morning'); tree(W / 2, 880, 2.2, u, { g: 1, seed: 7, fruit: { stage: 2.3, amount: Math.max(0.35, 1 - l / 12) }, sheet: true, wind: 4 });
      farmer(W / 2 + 300, 880, 1.5, u, { pose: 'shake', flip: true });
      const R = rng(12); for (let i = 0; i < 60; i++) { const t0 = R() * 8, dur = 0.9; const t = clamp((l - 1 - t0) / dur); if (t <= 0) continue; const x = W / 2 + (R() - 0.5) * 620, y0 = 360 + R() * 260; berry(x, lerp(y0, 880 + R() * 60, ein(t)), 1.1, berryCol(2.3 + R() * 0.4), R() * 3); }
      label('gently shake → ripe berries fall', W / 2, 160, 44, fade(l, 1.5));
    }],
    [S(5), (l, u) => { sandField(0, 'morning'); for (let i = 0; i < 3; i++) crate(420 + i * 540, 700, 1.9, clamp((l - i * 0.8) / 2)); label('shallow crates — never piled deep', W / 2, 200, 44, fade(l, 1.5)); }],
    [S(6), (l, u) => {
      ctx.fillStyle = lg(0, 0, 0, H, [[0, '#cfb48a'], [1, '#a88a5c']]); ctx.fillRect(0, 0, W, H); rect(160, 420, 1600, 520, '#e9e4d6', 20);
      const R = rng(4); for (let i = 0; i < 90; i++) berry(260 + R() * 1400, 480 + R() * 400, 1.6, berryCol(2.2 + R() * 0.5), R() * 3);
      for (let i = 0; i < 3; i++) { const t = clamp((l - 1 - i * 1.5) / 1); leafShape(lerp(600 + i * 300, 200 + i * 80, t), lerp(650, 250, t), 2.4, 0.5, '#4b8a39'); }
      label('sort fast: remove leaves & damaged fruit', W / 2, 200, 42, fade(l, 0.8));
    }],
    [S(7), (l, u) => { field(u, 'noon'); rect(560, 420, 800, 480, '#dfe6ea', 12); rect(560, 380, 800, 60, '#9fb1bb', 8); rect(860, 600, 200, 300, '#7d8f99', 6); label('❄ cold storage', 960, 520, 44, fade(l, 0.4), { col: '#2d6fa3' }); label('fresh: only a few days', W / 2, 160, 46, fade(l, 1.5), { col: '#c0392b' }); }],
  ]);
},

dry(u, S) {
  shots(u, [
    [0, (l, u) => { field(u, 'noon', { sunY: 140 }); label('enemy → ally', W / 2, 860, 52, fade(l, 1.5), { dot: '#f0b429' }); }],
    [S(1), (l, u) => { field(u, 'noon'); const t = clamp((l - (S(2) - S(1)) - 1) / 8); rackDry(260, 560, 1320, 300, t, u); label('sun-drying on clean racks', W / 2, 160, 46, fade(l, 0.8)); if (t > 0.6) label('lasts for months', W / 2, 960, 44, fade(t, 0.6, 0.2)); }],
    [S(3), (l, u) => { field(u, 'sunset'); orchard(u, { g: 1, fruit: { stage: 2.3, amount: 0.5 }, rows: 4, drip: true }); ['sand', 'sun', 'very little water'].forEach((s, i) => label(s, 560 + i * 400, 160, 42, fade(l, i * 0.8))); }],
    [S(5), (l, u) => { field(u, 'sunset'); orchard(u, { g: 1, fruit: RIPE, rows: 4, drip: true, panX: -l * 6 }); title('Something Surprisingly Sweet', 'grown in the sand', fade(l, 2)); }],
    [S(6), (l, u) => { field(u, 'sunset'); orchard(u, { g: 1, fruit: RIPE, rows: 4 }); save(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(0, 0, W, H); restore(); title('Thanks for watching', 'subscribe for more desert farming', fade(l, 0.5)); }],
  ]);
},
};
