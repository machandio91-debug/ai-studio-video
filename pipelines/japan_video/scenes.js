// ---------- original explainer visuals ----------
function shots(u, list, xf = 0.5) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + 0.004 * l; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); list[i][1](l, u); restore(); };
  const t0 = list[k][0];
  if (k > 0 && u - t0 < xf) { run(k - 1, u - list[k - 1][0]); save(); alpha(ease((u - t0) / xf)); run(k, u - t0); restore(); }
  else run(k, u - t0);
}
function dot(x, y, col = '#ffd166', r = 12) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); }
function bob(x, y, s, u, o = {}) { // original character: round glasses, teal cardigan
  save(); ctx.translate(x, y); ctx.scale(s, s);
  const b = Math.sin(u * 2.4) * 3;
  ctx.beginPath(); ctx.roundRect(-60, -170 + b, 120, 170, 40); ctx.fillStyle = '#2ec4b6'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#101418'; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -230 + b, 58, 0, TAU); ctx.fillStyle = '#f2c3a0'; ctx.fill(); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 22, -236 + b, 22, 0, TAU); ctx.strokeStyle = '#101418'; ctx.lineWidth = 4; ctx.stroke(); dot(sd * 22, -236 + b, '#101418', 5); }
  ctx.beginPath(); if (o.worry) ctx.arc(0, -200 + b, 18, 1.15 * Math.PI, 1.85 * Math.PI); else ctx.arc(0, -206 + b, 20, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = '#101418'; ctx.lineWidth = 5; ctx.stroke();
  restore();
}
function flow(x1, y1, x2, y2, u, n = 8, col = '#ffd166', r = 12) {
  for (let i = 0; i < n; i++) { const t = (u * 0.5 + i / n) % 1; dot(lerp(x1, x2, t), lerp(y1, y2, t) + Math.sin(t * 6 + i) * 10, col, r); }
}
const SC = {
hook(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457'); floor(0.35);
      box3(-3, -3, 0, 4, 4, 2.5 + fade(l, 0.5), '#3b5b92'); box3(2, 1, 0, 4, 4, 3.5 + fade(l, 1), '#2c4a7a');
      txt('The biggest threat to the system', W / 2, 150, 66, { a: fade(l, 0) });
      txt('is a boring bond from Tokyo', W / 2, 240, 66, { col: '#ffd166', a: fade(l, 1.5) });
    }],
    [S(1), (l, u) => {
      bg('#070d24', '#152457');
      txt('Why are mortgage rates stuck?', W / 2, 160, 66, { a: fade(l, 0) });
      tag('mortgages', 520, 560, 50, fade(l, 1), '#ef476f', '#fff');
      tag('markets wobble', W / 2, 700, 50, fade(l, 2.5), '#ffd166', '#101418');
      tag('a Tokyo bond', 1400, 560, 50, fade(l, 4), '#06d6a0', '#101418');
    }],
  ]);
},
lost(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457');
      txt("Japan's lost decades", W / 2, 150, 72, { col: '#ffd166', a: fade(l, 0) });
      const p = clamp((l - 0.5) / 4);
      line2(420, 860, 1080, 520, [0.9, 0.85, 0.7, 0.55, 0.3, 0.2, 0.12, 0.08, 0.06, 0.05, 0.05], '#4cc9f0', p);
      txt('early 1990s: bubble bursts', 1480, 360, 40, { w: 700, a: fade(l, 2.5), col: '#fff' });
      txt('rates near zero for decades', 1480, 440, 40, { w: 600, a: fade(l, 4), col: '#9fc2ff' });
    }],
    [S(2), (l, u) => {
      bg('#070d24', '#152457');
      txt('Savers get almost nothing at home', W / 2, 150, 62, { a: fade(l, 0) });
      bob(W / 2, 960, 1.1, u, { worry: true });
      tag('domestic bonds ≈ 0%', W / 2 - 480, 520, 46, fade(l, 2), '#ef476f', '#fff');
      tag('so: look overseas', W / 2 + 480, 520, 46, fade(l, 3.5), '#06d6a0', '#101418');
    }],
  ]);
},
carry(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457');
      txt('The yen carry trade', W / 2, 140, 70, { col: '#ffd166', a: fade(l, 0) });
      bob(360, 960, 1.0, u);
      txt('Bob', 360, 1040, 40, { shadow: false, a: fade(l, 0.5) });
      tag('1. borrow yen at ~0%', 900, 360, 44, fade(l, 1), '#ffd166', '#101418');
      tag('2. buy US bonds at ~4%', 900, 480, 44, fade(l, 3), '#06d6a0', '#101418');
      tag('3. keep the gap (after costs)', 900, 600, 44, fade(l, 5), '#4cc9f0', '#101418');
      flow(440, 760, 1400, 760, u, 6, '#ffd166', 14);
    }],
    [S(4), (l, u) => {
      bg('#070d24', '#152457');
      txt('Thousands of Bobs', W / 2, 150, 70, { col: '#fff', a: fade(l, 0) });
      for (let i = 0; i < 12; i++) { const x = 240 + (i % 6) * 260, y = 560 + Math.floor(i / 6) * 220, a = fade(l, i * 0.15); save(); alpha(a); ctx.beginPath(); ctx.ellipse(x, y, 70, 30, 0, 0, TAU); ctx.fillStyle = '#f4c542'; ctx.fill(); ctx.strokeStyle = '#7a5a00'; ctx.lineWidth = 4; ctx.stroke(); restore(); }
      txt('cheap yen money flows abroad', W / 2, 990, 46, { w: 600, col: '#ffd166', a: fade(l, 4) });
    }],
  ]);
},
unwind(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457');
      txt('Then the math flips', W / 2, 140, 74, { col: '#ef476f', a: fade(l, 0) });
      txt('Japan raises rates (2024)', W / 2, 280, 52, { a: fade(l, 1) });
      const p = clamp((l - 2) / 3);
      barChart(520, 880, 880, 400, [1, 1, 1, 1 + p * 0.9], ['#4cc9f0', '#4cc9f0', '#4cc9f0', '#ffd166'], 1, ['old', '', '', 'new']);
      tag('borrowing in yen gets costlier', 960, 560, 40, fade(l, 3.5), '#ef476f', '#fff');
    }],
    [S(2), (l, u) => {
      bg('#070d24', '#152457');
      txt('Money flows home', W / 2, 140, 70, { col: '#ffd166', a: fade(l, 0) });
      flow(1400, 480, 520, 700, u * 0.8, 9, '#06d6a0', 14);
      tag('repatriation', 960, 820, 52, fade(l, 1), '#06d6a0', '#101418');
      txt('Aug 2024: Japan\'s main index had its worst day since 1987', W / 2, 960, 40, { w: 600, col: '#fff', a: fade(l, 4) });
    }],
  ]);
},
yields(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457');
      txt('Who sets long-term rates?', W / 2, 140, 66, { col: '#ffd166', a: fade(l, 0) });
      tag('Central bank: short-term rates', 560, 380, 44, fade(l, 1), '#4cc9f0', '#101418');
      tag('Supply & demand: long-term yields', 1360, 380, 44, fade(l, 3), '#06d6a0', '#101418');
      txt('10-year yield', W / 2, 620, 60, { col: '#fff', a: fade(l, 5) });
    }],
    [S(3), (l, u) => {
      bg('#070d24', '#152457');
      txt('If a big buyer steps back…', W / 2, 140, 62, { a: fade(l, 0) });
      const p = clamp((l - 1) / 4);
      line2(420, 860, 1080, 480, [0.2, 0.22, 0.25, 0.3, 0.38, 0.45, 0.55, 0.6, 0.65, 0.7, 0.72], '#ef476f', p);
      txt('long yields stay high', 1480, 420, 46, { w: 700, col: '#ef476f', a: fade(l, 3) });
    }],
    [S(5), (l, u) => {
      bg('#070d24', '#152457');
      txt('What depends on that yield?', W / 2, 140, 62, { a: fade(l, 0) });
      tag('mortgage rates', 480, 460, 48, fade(l, 1), '#ffd166', '#101418');
      tag('corporate borrowing', 960, 560, 48, fade(l, 2.2), '#ffd166', '#101418');
      tag('stock valuations', 1440, 460, 48, fade(l, 3.4), '#ffd166', '#101418');
    }],
  ]);
},
wrap(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457');
      const steps = ['low yields at home', 'savers go abroad', 'global buying fades', 'long rates stay high', 'your borrowing costs'];
      steps.forEach((s, i) => tag(`${i + 1}. ${s}`, W / 2, 230 + i * 150, 46, fade(l, i * 1.6), i === 4 ? '#ef476f' : '#ffd166', '#101418'));
    }],
    [S(5), (l, u) => {
      bg('#070d24', '#152457');
      txt('Don\'t panic. Watch the long end.', W / 2, 360, 66, { col: '#06d6a0', a: fade(l, 0) });
      txt('Follow for more money explained clearly', W / 2, 520, 44, { w: 600, shadow: false, a: fade(l, 2) });
      tag('SUBSCRIBE', W / 2, 680, 56, fade(l, 3.5), '#ffd166', '#101418');
    }],
  ]);
},
};
