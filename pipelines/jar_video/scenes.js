// ---------- scenes ----------
function shots(u, list, xf = 0.4) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const [t0, fn] = list[k];
  if (k > 0 && u - t0 < xf) { const [p0, pf] = list[k - 1]; pf(u - p0, u); save(); alpha(ease((u - t0) / xf)); fn(u - t0, u); restore(); }
  else fn(u - t0, u);
}
const ZH = { robe: '#2f5d7c', hat: 'official', beard: true };           // Zhang Heng
const EMP = { robe: '#d9a628', trim: RED, hat: 'emperor', beard: true }; // emperor
const OFF = (c, ph) => ({ robe: c, hat: 'official', ph });               // officials
const BIG = (s, y = 160, a = 1, size = 96, col = '#fff') => txt(s, W / 2, y, size, { a, col, s: 0.85 + 0.15 * eob(a) });

const SC = {
intro(u, S) {
  shots(u, [
    [0, (l, u) => { landscape(u, 'dusk'); palace(W / 2, 980, 1.6); BIG('YEAR 138', 200, fade(l, 0.3), 130, GOLD); txt('Luoyang, capital of the Han Empire', W / 2, 320, 54, { a: fade(l, 1.5) }); }],
    [S(1), (l, u) => {
      hall(u); const dp = clamp((l - 2.5) / 2.2);
      jar(W / 2, 1040, 1.05, u, { drop: 2, dp, caught: dp >= 1 ? 2 : undefined });
      if (dp >= 1) txt('clink.', 1400, 640, 90, { col: GOLD, a: fade(l, 4.7), rot: -0.1 });
    }],
    [S(2), (l, u) => {
      hall(u); jar(560, 1040, 0.7, u, { caught: 2 });
      person(1300, 1000, 1.4, u, { ...OFF('#6b4c8a'), mood: 'neutral', arms: 'shrug' });
      BIG("THAT'S IT.", 220, fade(l, 0), 120);
      if (l > S(3) - S(2)) tag('the whole event', 1300, 380, 48, fade(l, S(3) - S(2)));
    }],
    [S(4), (l, u) => {
      landscape(u, 'day'); palace(W / 2, 1020, 1.4);
      for (let i = 0; i < 5; i++) person(200 + i * 380, 1060, 0.8, u, { ...OFF(['#6b4c8a', '#8a4c4c', '#4c7a8a', '#7a8a4c', '#8a6a4c'][i], i), hat: i % 2 ? 'bun' : 'official', mood: 'happy' });
      const t = S(5) - S(4);
      if (l > t) { save(); alpha(fade(l, t)); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0, 0, W, H); restore(); teacup(W / 2, 640, 2.2 * pop(l, t), 0); txt('not even a wobble', W / 2, 820, 60, { a: fade(l, t + 1.2) }); }
    }],
    [S(6), (l, u) => {
      hall(u); person(760, 1020, 1.6, u, { ...ZH, mood: 'smug', arms: 'point' });
      bubble(1330, 360, 620, 170, 'Somewhere... it SHOOK.', fade(l, S(7) - S(6)), -1);
    }],
    [S(8), (l, u) => {
      hall(u); person(360, 1020, 1.3, u, { ...ZH, mood: 'worry' });
      for (let i = 0; i < 4; i++) person(900 + i * 260, 1020, 1.1, u, { ...OFF(['#6b4c8a', '#8a4c4c', '#4c7a8a', '#7a8a4c'][i], i), mood: i % 2 ? 'smug' : 'angry', look: -1, flip: true });
      txt('?!', 1300, 300, 140, { col: GOLD, a: fade(l, 1) });
    }],
    [S(9), (l, u) => {
      landscape(u, 'day'); const p = (l * 0.18) % 1;
      horse(lerp(-300, W + 300, p), 960, 1.2, u, { rider: true });
      if (l > S(10) - S(9)) tag('the inventor was RIGHT', W / 2, 200, 60, fade(l, S(10) - S(9)));
    }],
  ]);
},

zhang(u, S) {
  shots(u, [
    [0, (l, u) => { hall(u); jar(1350, 1040, 0.75, u); txt('?', 1350, 160, 140, { col: GOLD, a: fade(l, 0.5) }); person(560, 1020, 1.4, u, { ...OFF('#6b4c8a'), mood: 'worry', look: 1 }); }],
    [S(1), (l, u) => {
      landscape(u, 'day'); person(W / 2, 1020, 1.9 * pop(l, 0), u, { ...ZH, mood: 'happy' });
      txt('ZHANG HENG', W / 2, 160, 120, { col: GOLD, a: fade(l, 0.3) });
      if (l > S(2) - S(1)) tag('born 78 AD', W / 2 + 420, 420, 54, fade(l, S(2) - S(1) + 0.5));
      if (l > S(2) - S(1) + 3) for (let i = 0; i < 3; i++) person(330 + i * 120, 1040, 0.6, u, { ...OFF('#8a8a8a', i), mood: 'sad', hat: 'bun' });
    }],
    [S(3), (l, u) => {
      sky('#f3e3b8', '#e7cf98');
      const items = [['POET', S(3)], ['PAINTER', S(4)], ['MATH', S(5)], ['STARS', S(6)]].map(([s, t]) => [s, t - S(3)]);
      items.forEach(([s, t], i) => {
        const a = pop(l, t); if (a <= 0) return; const x = 300 + i * 440, y = 560;
        save(); ctx.translate(x, y); ctx.scale(a, a); rr(-190, -260, 380, 520, 30, '#fff8e6', 6);
        if (i === 0) scroll(0, -30, 0.7, 4);
        if (i === 1) { rr(-120, -150, 240, 200, 6, '#fff', 5); hills(0, 'rgba(0,0,0,0)', 0, 0); ctx.save(); ctx.beginPath(); ctx.rect(-120, -150, 240, 200); ctx.clip(); ctx.beginPath(); ctx.moveTo(-120, 50); ctx.lineTo(-40, -80); ctx.lineTo(20, -10); ctx.lineTo(80, -100); ctx.lineTo(120, 50); fs('#7a9c6c', 4); ctx.restore(); ln(60, 80, 140, -60, '#8a5a3b', 12); }
        if (i === 2) txt('π ≈ 3.16', 0, -40, 80, { col: OL, stroke: false });
        if (i === 3) starmap(0, -40, 140, u);
        txt(s, 0, 190, 64, { col: GOLD });
        restore();
      });
    }],
    [S(7), (l, u) => { landscape(u, 'night'); armillary(W / 2, 470, 260, u); tag('water-powered model of the heavens', W / 2, 120, 50, fade(l, 1.5)); }],
    [S(8), (l, u) => {
      hall(u); person(1300, 1020, 1.4, u, { ...EMP, mood: 'happy', arms: 'point', flip: true }); person(560, 1020, 1.4, u, { ...ZH, mood: 'happy', arms: 'bow' });
      tag('Chief Astronomer', 560, 300, 60, fade(l, 1));
      if (l > S(9) - S(8)) { landscape(u, 'night'); person(W / 2, 1020, 1.4, u, { ...ZH, mood: 'happy', look: 0 }); starmap(W / 2, 330, 200, u, fade(l, S(9) - S(8))); }
      if (l > S(10) - S(8)) { save(); alpha(0.5); ctx.fillStyle = RED; ctx.fillRect(0, 0, W, H); restore(); BIG('IT WAS NOT.', 540, fade(l, S(10) - S(8)), 150); }
    }],
  ]);
},

heaven(u, S) {
  shots(u, [
    [0, (l, u) => { landscape(u, 'dusk'); for (let i = 0; i < 6; i++) cloud(300 + i * 280, 300 + Math.sin(u + i) * 20, 1.2, '#fff0d8'); if (l > S(1)) BIG('MESSAGES', 560, fade(l, S(1)), 150, GOLD); }],
    [S(2), (l, u) => {
      sky('#f6d38a', '#f0965c'); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + u * 0.1; ln(W / 2, 300, W / 2 + Math.cos(a) * 1400, 300 + Math.sin(a) * 1400, 'rgba(255,255,230,0.25)', 40); }
      person(W / 2, 1040, 1.7, u, { ...EMP, mood: 'smug', arms: 'up' });
      txt('MANDATE OF HEAVEN', W / 2, 140, 96, { col: '#fff', a: fade(l, 0.5) });
      tag('...as long as you rule WELL', W / 2, 260, 48, fade(l, 6), '#fff');
    }],
    [S(3), (l, u) => {
      landscape(u, 'night'); const t = l;
      comet(lerp(300, 900, clamp(t / 3)), 250, 1.5);
      if (t > 2.2) { save(); alpha(fade(t, 2.2)); ctx.fillStyle = 'rgba(70,130,200,0.55)'; ctx.fillRect(0, 900 - 120 * fade(t, 2.2, 1.5) + Math.sin(u * 3) * 10, W, 300); restore(); }
      if (t > 4.4) { cracks(1300, 880, 1.6, fade(t, 4.4)); }
      if (t > S(4) - S(3)) BIG('A WARNING', 560, fade(t, S(4) - S(3)), 150, GOLD);
    }],
    [S(5), (l, u) => {
      hall(u); person(W / 2, 1020, 1.6, u, { ...EMP, mood: l > S(7) - S(5) ? 'shock' : 'worry', sweat: l > S(6) - S(5) });
      bubble(480, 300, 560, 140, 'Heaven unhappy?', fade(l, 0.2), 1);
      bubble(1440, 300, 560, 140, 'Emperor wrong?', fade(l, S(6) - S(5)), -1);
      if (l > S(7) - S(5)) tag('time for a NEW emperor?!', W / 2, 560, 60, fade(l, S(7) - S(5)), RED, '#fff');
    }],
    [S(8), (l, u) => {
      sky('#e7cf98', '#d9b97a'); chinaMap(W / 2, 560, 1.7);
      city(1080, 470, 'Capital', fade(l, 0.5));
      if (l > S(9) - S(8)) { const p = ((l - S(9) + S(8)) * 0.15) % 1; horse(lerp(1080, 400, p), 640, 0.35, u, { rider: true, flip: true }); tag('news = speed of a horse', W / 2, 140, 54, fade(l, S(9) - S(8) + 0.5)); }
    }],
    [S(10), (l, u) => {
      sky('#e7cf98', '#d9b97a'); chinaMap(W / 2, 560, 1.7); city(1080, 470, 'Capital', 1); quake(420, 520, u, 1); cracks(420, 540, 0.6, 1);
      const days = Math.min(20, Math.floor(l * 1.2) + 1);
      rr(1380, 700, 360, 220, 20, '#fff8e6', 6); txt(`DAY ${days}`, 1560, 770, 72, { col: RED }); txt('no news yet...', 1560, 860, 40, { col: OL, stroke: false });
      if (l > S(11) - S(10)) tag('no help sent', 420, 260, 50, fade(l, S(11) - S(10)), RED, '#fff');
      if (l > S(12) - S(10)) tag('rumors spreading', 1080, 260, 50, fade(l, S(12) - S(10)));
      if (l > S(13) - S(10)) BIG('DANGEROUS.', 620, fade(l, S(13) - S(10) + 4), 110, GOLD);
    }],
  ]);
},

jar(u, S) {
  shots(u, [
    [0, (l, u) => { hall(u); person(460, 1020, 1.4, u, { ...ZH, mood: 'happy', arms: 'point' }); jar(1250, 1040, 0.95 * pop(l, 1.5), u); BIG('YEAR 132', 200, fade(l, 0.2), 110, GOLD); }],
    [S(1), (l, u) => {
      hall(u); jar(1100, 1040, 1.0, u);
      person(420, 1020, 1.0, u, { ...OFF('#6b4c8a'), mood: 'shock', look: 1 });
      ln(820, 440, 1380, 440, '#fff', 6); ln(820, 420, 820, 460, '#fff', 6); ln(1380, 420, 1380, 460, '#fff', 6);
      tag('≈ 2 meters across', 1100, 380, 50, fade(l, 2)); tag('like a giant wine jar', 1550, 200, 46, fade(l, 4.5), '#fff');
    }],
    [S(2), (l, u) => {
      sky('#2d3a5c', '#1b2447');
      // top view: circle with 8 dragons
      const cx = W / 2, cy = 560; circ(cx, cy, 260, BRONZE, 6); circ(cx, cy, 120, BRONZE_L, 5);
      const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
      for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i / 8 * TAU, k = pop(l, 0.3 + i * 0.25); if (k <= 0) continue; const x = cx + Math.cos(a) * 300, y = cy + Math.sin(a) * 300; circ(x, y, 46 * k, JADE, 5); circ(x + Math.cos(a) * 40 * k, y + Math.sin(a) * 40 * k, 16 * k, GOLD, 4); const tl = S(3) - S(2); if (l > tl) txt(dirs[i], cx + Math.cos(a) * 420, cy + Math.sin(a) * 420, 60, { a: fade(l, tl + i * 0.3), col: GOLD }); }
      tag('8 dragons = 8 directions', W / 2, 110, 52, fade(l, 1.5));
    }],
    [S(4), (l, u) => {
      hall(u); jar(W / 2, 1040, 1.0, u);
      tag('bronze ball in each mouth', 480, 220, 48, fade(l, 0.5));
      if (l > S(5) - S(4)) tag('toad waiting below', 1450, 860, 48, fade(l, S(5) - S(4) + 1.5), JADE, '#fff');
    }],
    [S(6), (l, u) => {
      hall(u);
      const t1 = S(7) - S(6); const dp = clamp((l - t1 - 1.5) / 2);
      jar(780, 1040, 1.0, u, { drop: 3, dp, caught: dp >= 1 ? 3 : undefined, shake: l > t1 && l < t1 + 1.6 ? 1 : 0 });
      if (dp >= 1) txt('CLANG!', 1150, 520, 110, { col: GOLD, rot: -0.15, s: pop(l, t1 + 3.5) });
      if (l > S(8) - S(6)) { person(1550, 1020, 1.2, u, { ...OFF('#8a4c4c'), mood: 'shock', arms: 'point', flip: true }); tag('quake came from THAT way', 1500, 280, 46, fade(l, S(8) - S(6) + 1)); }
      if (l < t1) BIG('SIMPLE IDEA', 200, fade(l, 0), 100, GOLD);
    }],
  ]);
},

inside(u, S) {
  const cut = (u, swing, lever, drop) => {
    sky('#203050', '#121c33');
    ctx.beginPath(); ctx.moveTo(660, 900); ctx.quadraticCurveTo(560, 600, 660, 300); ctx.lineTo(1260, 300); ctx.quadraticCurveTo(1360, 600, 1260, 900); ctx.closePath(); fs('rgba(216,163,93,0.45)', 6);
    ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(660, 300); ctx.lineTo(1260, 300); fs(null, 4); ctx.setLineDash([]);
    rr(940, 300, 40, 20, 4, BRONZE_D, 4);
    const a = swing; const px = 960 + Math.sin(a) * 320, py = 320 + Math.cos(a) * 320;
    ln(960, 320, px, py, BRONZE_L, 14); circ(px, py, 70, BRONZE_D, 6);
    // lever to dragon
    ln(px + 60, py - 20, 1280, 400 - lever * 40, '#d8d0c0', 10);
    save(); ctx.translate(1330, 400); poly([[-40, -20], [40, -34], [80, -10], [74, 4], [20, 4]], '#5fb3a0', 5); save(); ctx.rotate(lever * 0.5); poly([[20, 4], [74, 4], [70, 24], [10, 20]], '#5fb3a0', 5); restore(); restore();
    const bt = ein(drop); if (drop < 1) circ(1400 + bt * 20, 410 + bt * 420, 16, GOLD, 4);
    ell(1420, 880, 70, 40, '#8a6a32'); ell(1420, 860, 30, 16, '#3a2410', 4); if (drop >= 1) circ(1420, 858, 15, GOLD, 4);
  };
  shots(u, [
    [0, (l, u) => { hall(u); jar(W / 2, 1040, 1.0, u); BIG('BUT WHAT WAS INSIDE?', 200, fade(l, 0.3), 96, GOLD); txt('?', W / 2, 620, 220, { col: GOLD, a: fade(l, S(1)) * (0.6 + 0.4 * Math.sin(u * 4)) }); }],
    [S(2), (l, u) => {
      sky('#e7cf98', '#d9b97a'); scroll(560, 540, 1.6, 5, pop(l, 0.2), 'Old Records');
      tag('original: LOST', 1400, 320, 60, fade(l, 1.5), RED, '#fff');
      tag('"a central pillar..."', 1400, 560, 54, fade(l, 5));
      tag('"...linked to 8 dragons"', 1400, 720, 54, fade(l, 7.5), '#fff');
    }],
    [S(3), (l, u) => { cut(u, Math.sin(u * 1.5) * 0.08, 0, 0); tag('a PENDULUM?', W / 2, 140, 66, fade(l, 0.8)); tag('heavy weight', 700, 780, 44, fade(l, 3), '#fff'); }],
    [S(4), (l, u) => {
      const sh = Math.sin(u * 30) * 10 * clamp((l - 1) / 1) * (l < S(5) - S(4) + 1 ? 1 : 0);
      save(); ctx.translate(sh, 0); cut(u, -sh * 0.004, 0, 0); restore();
      for (let k = 0; k < 3; k++) { const t = (u * 0.8 + k / 3) % 1; save(); alpha(1 - t); ctx.beginPath(); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 1000 + Math.sin(x * 0.02 - u * 8) * 20 * (1 - t)); ctx.strokeStyle = '#ff8c5a'; ctx.lineWidth = 6; ctx.stroke(); restore(); }
      tag('jar moves... weight stays put', W / 2, 140, 54, fade(l, 3));
    }],
    [S(5), (l, u) => {
      const lv = clamp((l - 1) / 1.5), dp = clamp((l - 3.5) / 1.5);
      cut(u, -0.12 * lv, lv, dp);
      tag('lever', 1160, 520, 44, fade(l, 1)); tag('mouth opens', 1520, 300, 44, fade(l, 2.6), '#fff');
    }],
    [S(6), (l, u) => {
      hall(u); jar(W / 2, 1040, 1.0, u, { caught: 1 });
      for (const x of [500, 1420]) { save(); ctx.translate(x, 260); circ(0, 0, 40, GOLD, 5); rr(-50, 0, 100, 80, 10, GOLD, 5); restore(); }
      tag('LOCKED — only one ball drops', W / 2, 120, 56, fade(l, S(7) - S(6) + 1));
      if (l > S(8) - S(6)) tag('first ball = direction', W / 2, 220, 52, fade(l, S(8) - S(6)), JADE, '#fff');
    }],
  ]);
},

doubt(u, S) {
  shots(u, [
    [0, (l, u) => { hall(u); jar(W / 2, 1040, 1.0, u); const R = rng(4); for (let i = 0; i < 10; i++) { const t = (u * 0.2 + R()) % 1; circ(500 + R() * 900, 300 + t * 500, 4, 'rgba(255,240,200,0.6)', 0); } tag('years pass...', W / 2, 160, 60, fade(l, 0.5)); }],
    [S(1), (l, u) => {
      hall(u); const t = S(3) - S(1); const dp = clamp((l - 1) / (t - 0.2));
      jar(W / 2, 1040, 1.05, u, { drop: 0, dp, caught: dp >= 1 ? 0 : undefined });
      BIG('YEAR 138', 160, fade(l, 0), 100, GOLD);
      if (l > S(2) - S(1)) txt('CLINK.', 1450, 560, 120, { col: GOLD, s: pop(l, S(2) - S(1)), rot: -0.1 });
    }],
    [S(4), (l, u) => {
      landscape(u, 'day'); palace(W / 2, 1000, 1.3);
      tag('Luoyang', W / 2, 160, 70, fade(l, 0.3));
      teacup(1500, 900, 1.2, 0); txt('felt: NOTHING', 1500, 680, 54, { a: fade(l, 1.5) });
    }],
    [S(5), (l, u) => {
      hall(u);
      for (let i = 0; i < 4; i++) person(300 + i * 280, 1020, 1.05, u, { ...OFF(['#6b4c8a', '#8a4c4c', '#4c7a8a', '#7a8a4c'][i], i), mood: i % 2 ? 'smug' : 'angry', arms: i === 1 ? 'point' : 'down' });
      person(1550, 1020, 1.3, u, { ...ZH, mood: 'worry', sweat: true, flip: true });
      bubble(700, 330, 540, 150, 'Fancy bronze toy!', fade(l, S(6) - S(5) + 1), 1);
      bubble(1100, 520, 520, 130, 'Detecting NOTHING!', fade(l, S(6) - S(5) + 5), -1);
    }],
    [S(7), (l, u) => {
      hall(u); person(1300, 1020, 1.6, u, { ...EMP, mood: 'smug', flip: true }); person(540, 1020, 1.4, u, { ...ZH, mood: 'talk', arms: 'up', sweat: true });
      tag('the ground SHOOK!', 540, 340, 52, fade(l, 3), '#fff');
      tag('(it did not)', 1300, 300, 50, fade(l, 7), RED, '#fff');
    }],
  ]);
},

messenger(u, S) {
  shots(u, [
    [0, (l, u) => {
      landscape(u, 'dusk'); const p = clamp(l / 7);
      horse(lerp(-200, 1100, p), 980, 1.3, u, { rider: true });
      tag('from LONGXI', 1500, 220, 64, fade(l, 1)); tag('hundreds of miles west', 1500, 340, 46, fade(l, 3), '#fff');
    }],
    [S(1), (l, u) => {
      hall(u); person(560, 1020, 1.4, u, { robe: '#7c4a2a', hat: 'band', mood: 'talk', arms: 'up' });
      sky; save(); ctx.translate(1350, 500); rr(-300, -220, 600, 440, 30, '#e7cf98', 6); ctx.restore();
      quake(1350, 520, u, 0.9); cracks(1350, 560, 0.9, 1);
      tag('EARTHQUAKE in Longxi', 1350, 180, 56, fade(l, 0.5), RED, '#fff');
      if (l > S(2) - S(1)) tag('same time the ball dropped!', 1350, 800, 52, fade(l, S(2) - S(1)));
    }],
    [S(3), (l, u) => {
      hall(u); jar(W / 2, 1040, 1.0, u, { caught: 0 });
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + u; circ(W / 2 + Math.cos(a) * 420, 600 + Math.sin(a) * 260, 10, GOLD, 0); }
      for (let i = 0; i < 2; i++) person(240 + i * 1440, 1020, 1.1, u, { ...OFF(i ? '#4c7a8a' : '#6b4c8a', i), mood: 'shock', arms: 'up', jump: true, flip: i === 1 });
      tag('toy  →  TREASURE', W / 2, 140, 66, fade(l, 1.5));
    }],
    [S(4), (l, u) => {
      sky('#e7cf98', '#d9b97a'); scroll(600, 560, 1.7, 5, pop(l, 0.2), 'Han History');
      tag('"amazed at how it worked"', 1350, 380, 52, fade(l, 3));
      if (l > S(5) - S(4)) { tag('NEW RULE:', 1350, 600, 56, fade(l, S(5) - S(4)), RED, '#fff'); tag('record every quake\'s direction', 1350, 720, 46, fade(l, S(5) - S(4) + 1)); }
    }],
  ]);
},

legacy(u, S) {
  shots(u, [
    [0, (l, u) => { hall(u); jar(1350, 1040, 0.8, u); person(560, 1020, 1.4, u, { ...EMP, mood: 'happy' }); BIG('SAVED THE EMPIRE?', 160, fade(l, 0.3), 96, GOLD); if (l > S(1)) tag('not exactly.', 560, 330, 56, fade(l, S(1)), '#fff'); }],
    [S(2), (l, u) => { landscape(u, 'night'); starmap(W / 2, 320, 200, u, 0.8); txt('Zhang Heng', W / 2, 680, 90, { col: GOLD, a: fade(l, 0.3) }); txt('78 – 139 AD', W / 2, 790, 64, { a: fade(l, 1) }); }],
    [S(3), (l, u) => {
      landscape(u, 'dusk'); palace(W / 2, 1000, 1.3);
      const f = fade(l, 3, 3); for (let i = 0; i < 8; i++) { const R = rng(i); save(); alpha(f * 0.7); ctx.fillStyle = 'rgba(60,40,40,0.5)'; ctx.beginPath(); ctx.arc(300 + R() * 1300, 500 - ((u * 40 + R() * 300) % 400), 60 + R() * 60, 0, TAU); ctx.fill(); restore(); }
      tag('Han dynasty falls: 220 AD', W / 2, 160, 62, fade(l, 4), RED, '#fff');
      ['rebellion', 'corruption', 'war'].forEach((s, i) => tag(s, 420 + i * 540, 340, 46, fade(l, 6 + i * 0.8), '#fff'));
      if (l > S(4) - S(3)) { jar(W / 2, 1060, 0.45, u); txt('can\'t catch THAT', W / 2, 640, 64, { a: fade(l, S(4) - S(3)), col: GOLD }); }
    }],
    [S(5), (l, u) => { sky('#e7cf98', '#d9b97a'); scroll(W / 2, 540, 2.0, 2, pop(l, 0.2), 'a few lines...'); tag('device: VANISHED', W / 2, 150, 56, fade(l, 1.5), RED, '#fff'); }],
    [S(6), (l, u) => {
      sky('#e8eef5', '#c9d6e3');
      const k = clamp((l - (S(7) - S(6))) / 6);
      jar(W / 2, 1040, 0.95, u, { a: k });
      ctx.setLineDash([18, 14]); for (let i = 0; i < 12; i++) ln(0, 120 + i * 80, W, 120 + i * 80, 'rgba(70,110,160,0.25)', 2); ctx.setLineDash([]);
      tag('20th century: rebuilding it', W / 2, 140, 58, fade(l, S(7) - S(6)));
      if (l > S(8) - S(6)) tag('some designs worked!', 1550, 400, 50, fade(l, S(8) - S(6) + 1), JADE, '#fff');
    }],
    [S(9), (l, u) => {
      floorBG('#ece4d4', '#c9bba0'); sky; rr(560, 700, 800, 80, 10, '#e0d6c4', 6); jar(W / 2, 700, 0.75, u);
      ctx.fillStyle = 'rgba(180,220,255,0.15)'; ctx.fillRect(560, 160, 800, 540);
      tag('MUSEUM REPLICA', W / 2, 100, 54, fade(l, 0.5));
      tag('pioneer of earthquake science', W / 2, 820, 52, fade(l, 3), '#fff');
    }],
    [S(10), (l, u) => { landscape(u, 'night'); moon(620, 520, 280, u); tag('a Moon crater', 620, 170, 54, fade(l, 0.6)); circ(1450, 420, 60 * pop(l, 2.2), '#9a8f84', 6); tag('an asteroid', 1450, 600, 54, fade(l, 2.6), '#fff'); }],
  ]);
},

outro(u, S) {
  shots(u, [
    [0, (l, u) => { sky('#e7cf98', '#d9b97a'); jar(560, 1040, 0.8, u); txt('132 AD', 560, 160, 80, { col: GOLD }); txt('1500+ years later...', 1380, 300, 60, { a: fade(l, 1.5) }); txt('Europe catches up', 1380, 420, 60, { a: fade(l, 3) }); }],
    [S(1), (l, u) => { landscape(u, 'day'); phone(W / 2 - 200, 560, 1.6, l); jar(1450, 1040, 0.65, u); tag('remember the dragons', W / 2, 170, 56, fade(l, 3)); }],
    [S(2), (l, u) => { landscape(u, 'night'); starmap(W / 2, 330, 220, u, 0.9); person(560, 1040, 1.3, u, { ...ZH, mood: 'happy' }); jar(1350, 1060, 0.7, u); }],
    [S(3), (l, u) => {
      hall(u); const dp = clamp((l - 2) / 2);
      jar(W / 2, 1040, 1.05, u, { drop: 2, dp, caught: dp >= 1 ? 2 : undefined });
      if (l > 4.6) { save(); alpha(fade(l, 4.6, 1)); ctx.fillStyle = 'rgba(20,10,8,0.65)'; ctx.fillRect(0, 0, W, H); restore(); BIG('THE JAR THAT', 460, fade(l, 4.8), 110, '#fff'); BIG('WARNED AN EMPIRE', 600, fade(l, 5.2), 130, GOLD); }
    }],
  ]);
},
};
