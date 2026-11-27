// ---------- explainer scenes (original) ----------
function shots(u, list, xf = 0.5) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + 0.004 * l; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); list[i][1](l, u); restore(); };
  const t0 = list[k][0];
  if (k > 0 && u - t0 < xf) { run(k - 1, u - list[k - 1][0]); save(); alpha(ease((u - t0) / xf)); run(k, u - t0); restore(); }
  else run(k, u - t0);
}
function phone(x, y, s, pct, col = '#ffffff', screen = true) {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-150, -290, 300, 580, 46); ctx.fillStyle = '#1b2236'; ctx.fill();
  ctx.beginPath(); ctx.roundRect(-136, -276, 272, 552, 34); ctx.fillStyle = screen ? '#0d1424' : '#0b1020'; ctx.fill();
  if (screen) {
    txt('20%', 0, -150, 90, { col: pct > 0.3 ? '#fff' : '#ef476f', shadow: false });
    ctx.beginPath(); ctx.roundRect(-70, -90, 140, 60, 12); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = pct > 0.3 ? '#06d6a0' : '#ef476f'; ctx.fillRect(-62, -82, 124 * pct, 44);
    ctx.fillStyle = '#fff'; ctx.fillRect(70, -70, 10, 24);
  }
  restore();
}
function battery(x, y, s, fill, col = '#06d6a0') {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-220, -110, 440, 220, 30); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.fillRect(220, -40, 26, 80);
  ctx.beginPath(); ctx.roundRect(-200, -90, 400 * fill, 180, 18); ctx.fillStyle = col; ctx.fill();
  restore();
}
function ions(x, y, w, h, u, n = 16, dirX = 1, slow = 1) {
  const R = rng(5);
  for (let i = 0; i < n; i++) {
    const sp = (0.3 + R() * 0.4) * slow, ph = R(), yy = y + R() * h;
    const t = (u * sp + ph) % 1; const xx = x + (dirX > 0 ? t : 1 - t) * w;
    ctx.beginPath(); ctx.arc(xx, yy + Math.sin(u * 3 + i) * 8, 13, 0, TAU); ctx.fillStyle = '#ffd166'; ctx.fill(); ctx.strokeStyle = '#2b1d14'; ctx.lineWidth = 3; ctx.stroke();
  }
}
function rng(seed) { let s = seed * 9973 % 2147483646 + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function thermometer(x, y, s, lvl, col = '#4cc9f0') {
  save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.roundRect(-30, -260, 60, 340, 30); ctx.fillStyle = '#1b2236'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 120, 70, 0, TAU); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = col; ctx.fillRect(-16, 120 - 330 * lvl, 32, 330 * lvl);
  restore();
}

const SC = {
hook(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#0a1330', '#1b2d5e');
      txt('Your phone says 20%…', W / 2, 120, 76, { col: '#ffd166', a: fade(l, 0) });
      phone(W / 2, 560, 1.1 * eob(prog(l, 0.2)), 0.2);
      tag('ten minutes ago it was 50%', W / 2 + 430, 360, 42, fade(l, 2.5));
    }],
    [S(1), (l, u) => {
      bg('#0a1330', '#1b2d5e');
      thermometer(W / 2 - 500, 540, 1.3, 0.12 + 0.02 * Math.sin(u));
      txt('it\'s the cold, not a broken battery', W / 2, 160, 60, { col: '#fff', a: fade(l, 0) });
      txt('−15°C', W / 2 - 500, 920, 60, { col: '#4cc9f0', a: fade(l, 1) });
      phone(W / 2 + 350, 560, 1.0, 0.2);
      tag('the battery still has charge', W / 2 + 350, 800, 40, fade(l, 3));
    }],
  ]);
},
inside(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#0a1330', '#1b2d5e');
      txt('A lithium-ion battery', W / 2, 130, 66, { col: '#ffd166', a: fade(l, 0) });
      // cell cross-section
      save(); ctx.beginPath(); ctx.roundRect(360, 300, 1200, 500, 40); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); restore();
      rrect2(400, 340, 180, 420, '#4cc9f0'); txt('anode', 490, 800, 40, { shadow: false });
      rrect2(1340, 340, 180, 420, '#ef476f'); txt('cathode', 1430, 800, 40, { shadow: false });
      txt('electrolyte', W / 2, 800, 40, { col: '#9fc2ff', a: fade(l, 2) });
      ions(590, 360, 740, 380, u * fade(l, 2.5), 14, 1, 0.8);
    }],
    [S(2), (l, u) => {
      bg('#0a1330', '#1b2d5e');
      txt('Ions move back and forth', W / 2, 150, 66, { col: '#fff', a: fade(l, 0) });
      tag('using it → ions flow one way', W / 2, 330, 46, fade(l, 0.5));
      tag('charging → ions flow back', W / 2, 480, 46, fade(l, 2), '#06d6a0', '#101418');
      ions(440, 600, 1040, 220, u, 18, u % 4 < 2 ? 1 : -1, 1);
    }],
  ]);
},
cold(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#0a1330', '#1b2d5e');
      txt('Cold means slow', W / 2, 140, 76, { col: '#4cc9f0', a: fade(l, 0) });
      thermometer(W / 2, 560, 1.4, 0.2);
      tag('the electrolyte thickens', W / 2, 920, 46, fade(l, 2));
    }],
    [S(2), (l, u) => {
      bg('#0a1330', '#1b2d5e');
      txt('Ions get stuck', W / 2, 140, 70, { col: '#fff', a: fade(l, 0) });
      // thick vs thin medium
      save(); ctx.fillStyle = 'rgba(76,201,240,0.25)'; ctx.fillRect(400, 300, 1120, 480); restore();
      ions(440, 340, 1040, 420, u, 16, 1, 0.35);
      txt('internal resistance ↑', W / 2, 880, 52, { col: '#ffd166', a: fade(l, 3) });
    }],
  ]);
},
voltage(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#0a1330', '#1b2d5e');
      txt('Your phone reads VOLTAGE', W / 2, 130, 66, { col: '#fff', a: fade(l, 0) });
      const p = clamp((l - 1) / 4);
      // voltage line dropping under load
      save(); ctx.beginPath(); ctx.moveTo(360, 380); for (let i = 0; i <= 100 * p; i++) { const x = 360 + i * 12, y = 380 + (i > 40 ? (i - 40) * 3 : 0); ctx.lineTo(x, Math.min(y, 800)); } ctx.strokeStyle = '#ef476f'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke(); restore();
      ln([340, 820], [1560, 820], '#fff', 5); ln([340, 300], [340, 820], '#fff', 5);
      txt('voltage', 300, 300, 36, { align: 'right', shadow: false });
      txt('time', 1520, 870, 36, { shadow: false });
    }],
    [S(2), (l, u) => {
      bg('#0a1330', '#1b2d5e');
      tag('low voltage under load', W / 2, 320, 56, fade(l, 0), '#ef476f', '#fff');
      phone(W / 2, 680, 0.9, 0.0, '#fff', true);
      tag('phone shuts off… charge still there', W / 2, 820, 44, fade(l, 3), '#ffd166', '#101418');
    }],
    [S(4), (l, u) => {
      bg('#0a1330', '#1b2d5e');
      thermometer(W / 2 - 400, 540, 1.2, 0.85, '#ff9f43');
      phone(W / 2 + 350, 560, 1.0, 0.45);
      txt('warm it up → percentage comes back', W / 2, 170, 56, { col: '#06d6a0', a: fade(l, 0.4) });
    }],
  ]);
},
tips(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#0a1330', '#1b2d5e');
      txt('How to protect it', W / 2, 130, 72, { col: '#ffd166', a: fade(l, 0) });
      const items = ['keep it close to your body', 'not in a freezing car', 'warm it before panicking'];
      items.forEach((s, i) => { const a = fade(l, 1.5 + i * 2.5); tag(`${i + 1}. ${s}`, W / 2, 380 + i * 170, 50, a, i === 2 ? '#06d6a0' : '#ffd166', '#101418'); });
    }],
    [S(5), (l, u) => {
      bg('#0a1330', '#1b2d5e');
      txt('Follow for more science', W / 2, 360, 72, { col: '#fff', a: fade(l, 0) });
      tag('SUBSCRIBE', W / 2, 560, 60, fade(l, 1.5), '#ffd166', '#101418');
    }],
  ]);
},
};
function rrect2(x, y, w, h, col) { ctx.beginPath(); ctx.roundRect(x, y, w, h, 24); ctx.fillStyle = col; ctx.fill(); }
