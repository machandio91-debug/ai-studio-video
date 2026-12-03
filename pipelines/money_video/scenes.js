// ---------- scenes (original) ----------
function shots(u, list, xf = 0.5) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const run = (i, l) => { save(); const z = 1 + 0.004 * l; ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); list[i][1](l, u); restore(); };
  const t0 = list[k][0];
  if (k > 0 && u - t0 < xf) { run(k - 1, u - list[k - 1][0]); save(); alpha(ease((u - t0) / xf)); run(k, u - t0); restore(); }
  else run(k, u - t0);
}
const money = v => '$' + Math.round(v).toLocaleString('en-US');

const SC = {
hook(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457'); floor(0.6);
      // city of banks
      const hs = [[-8, -6, 4], [-4, -6, 6], [0, -5, 3.5], [4, -6, 5], [-6, 0, 3], [2, 0, 7], [-2, 5, 4.5], [6, 4, 3]];
      hs.forEach(([x, y, h], i) => box3(x, y, 0, 3, 3, h * fade(l, i * 0.15, 0.6), ['#3b5b92', '#2c4a7a', '#4a6aa6'][i % 3]));
      // a thief hand grabbing coins out of the account
      coinStack(0, -1, 8, fade(l, 1.5), 0.7); bill(-3, 1, 0, 1.6, 0.8, fade(l, 2.5), '#7bc47f', '$');
      txt('someone is taking money', W / 2, 150, 76, { s: 1 + 0.02 * Math.sin(u * 4) });
      txt('from your bank account', W / 2, 240, 76, { col: '#ffd166', a: fade(l, 2.5) });
      tag('EVERY SINGLE DAY', W / 2, 800, 48, fade(l, 4), '#ef476f', '#fff');
    }],
    [S(1), (l, u) => {
      bg('#070d24', '#152457');
      txt('And it\'s completely legal.', W / 2, 180, 60, { col: '#ffd166', a: fade(l, 0.1) });
      // account card with frozen balance
      save(); alpha(fade(l, 0.3)); rrect(560, 320, 800, 420, 36, '#1e3a78'); restore();
      txt('SAVINGS', 620, 390, 40, { w: 700, align: 'left', a: fade(l, 0.4), shadow: false, col: '#9fc2ff' });
      txt('$50,000.00', 620, 520, 120, { a: fade(l, 0.6) });
      txt('balance never drops', 960, 680, 44, { w: 600, col: '#9fc2ff', a: fade(l, 1.4), shadow: false });
      txt('but life gets more expensive', W / 2, 860, 50, { w: 700, a: fade(l, 3), col: '#ef476f' });
    }],
    [S(2), (l, u) => { bg('#070d24', '#152457'); txt('Meet Maya', W / 2, 150, 90, { col: '#ffd166', a: fade(l, 0) }); maya(960, 950, 1.5, u, { mood: 'smile' }); tag('32 · got her first real bonus', W / 2 + 520, 520, 40, fade(l, 1.5)); tag('$50,000', W / 2 - 520, 520, 46, fade(l, 3), '#06d6a0', '#101418'); }],
  ]);
},

maya(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#1d2d5c'); floor(0.4);
      txt('Maya kept it safe', W / 2, 160, 76, { col: '#fff', a: fade(l, 0.2) });
      box3(-4, -2, 0, 6, 4, 4, '#3b5b92'); txt('BANK', iso(-1, 0, 4.4)[0], iso(-1, 0, 4.4)[1], 40, { w: 800, shadow: false });
      maya(W / 2 - 260, 880, 1.2, u, { mood: 'smile' });
      tag('high-street savings account', W / 2 + 320, 860, 40, fade(l, 1.5), '#fff', '#101418');
    }],
    [S(2), (l, u) => {
      bg('#070d24', '#1d2d5c');
      txt('10 years later…', W / 2, 150, 70, { col: '#ffd166', a: fade(l, 0) });
      const bal = 50000; txt(money(bal), W / 2, 380, 150, { a: fade(l, 0.5) }); txt('still looks the same. safe.', W / 2, 520, 48, { w: 600, col: '#9fc2ff', a: fade(l, 1.5), shadow: false });
      maya(W / 2, 980, 1.0, u, { mood: 'smile' });
    }],
  ]);
},

thief(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457');
      txt('Prices kept climbing', W / 2, 150, 72, { col: '#ef476f', a: fade(l, 0.3) });
      // isometric price-tower rising
      floor(0.5);
      for (let i = 0; i < 10; i++) { const h = 0.8 + i * 0.5 * fade(l, i * 0.1, 0.8); box3(-8 + i * 1.6, -3, 0, 1.2, 1.2, h, '#ef476f', 0.95); }
      txt('groceries · rent · bus fare · haircut', W / 2, 800, 44, { w: 600, col: '#9fc2ff', a: fade(l, 1.5), shadow: false });
    }],
    [S(1), (l, u) => {
      bg('#070d24', '#152457');
      txt('This is inflation', W / 2, 150, 76, { col: '#ffd166', a: fade(l, 0) });
      txt('3% a year looks harmless…', W / 2, 260, 48, { w: 600, shadow: false, a: fade(l, 0.5) });
      // buying power bar falling
      const p = clamp((l - 2) / 6); const bp = lerp(50000, 37205, eout(p));
      barChart(560, 880, 800, 500, [50000, bp], ['#4cc9f0', '#ef476f'], 1, ['today', 'after 10 years']);
            tag('same $50,000 buys ~$37,000 of stuff', W / 2, 340, 40, fade(l, 4), '#ffd166', '#101418');
      txt('she didn\'t lose a dollar in the account…', W / 2, 200, 40, { w: 600, shadow: false, col: '#fff', a: fade(l, 6) });
    }],
  ]);
},

reveal(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457');
      txt('The gap', W / 2, 150, 84, { col: '#ffd166', a: fade(l, 0) });
      const p = clamp((l - 0.5) / 3);
      barChart(640, 880, 640, 560, [250, 1500], ['#06d6a0', '#ef476f'], p, ['her savings grew', 'prices grew']);
      txt('$250 / year', 960, 360 - 0, 60, { a: fade(l, 3), col: '#06d6a0' });
      txt('$1,500 / year', 960 + 0, 300, 0, { a: 0 });
      tag('the bank earned MORE from her money', W / 2, 250, 36, fade(l, 5), '#ffd166', '#101418');
    }],
    [S(3), (l, u) => {
      bg('#070d24', '#152457');
      txt('Money held in cash', W / 2, 150, 70, { col: '#fff', a: fade(l, 0) });
      maya(W / 2, 960, 1.1, u, { mood: 'worry' });
      txt('doing nothing has a price', W / 2, 360, 66, { col: '#ffd166', a: fade(l, 0.8) });
    }],
  ]);
},

choice(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457');
      txt('The other path', W / 2, 150, 84, { col: '#06d6a0', a: fade(l, 0) });
      floor(0.5);
      coinStack(0, 0, 20, clamp(l / 3), 0.9);
      txt('index fund: hundreds of companies', W / 2, 800, 42, { w: 600, shadow: false, a: fade(l, 1) });
      txt('no return is guaranteed, values can fall', W / 2, 850, 30, { w: 600, shadow: false, col: '#9fc2ff', a: fade(l, 2), shadow: false });
    }],
    [S(4), (l, u) => {
      bg('#070d24', '#152457');
      txt('10 years, same $50,000', W / 2, 150, 66, { col: '#fff', a: fade(l, 0) });
      const p = clamp((l - 0.5) / 4);
      const lerpV = lerp(50000, 98358, p);
      line2(480, 880, 900, 560, [0, 0.12, 0.25, 0.4, 0.55, 0.65, 0.75, 0.85, 0.92, 0.96, 1.0].map(v => v), '#06d6a0', clamp(p * 1.0));
      txt(money(lerpV), 1450, 520, 90, { col: '#06d6a0', a: fade(l, 0.3) });
      tag('after inflation: ~$73,000 real value', 1450, 680, 36, fade(l, 4.2), '#ffd166', '#101418');
      txt('compare: cash → $37,000 real value', W / 2, 800, 42, { w: 600, shadow: false, col: '#ef476f', a: fade(l, 5) });
    }],
  ]);
},

lesson(u, S) {
  shots(u, [
    [0, (l, u) => {
      bg('#070d24', '#152457');
      maya(W / 2, 960, 1.2, u, { mood: 'smile' });
      txt('Before you move a dollar, ask:', W / 2, 150, 66, { col: '#ffd166', a: fade(l, 0) });
    }],
    [S(1), (l, u) => {
      bg('#070d24', '#152457');
      txt('1. What is my money earning after inflation?', W / 2, 360, 52, { a: fade(l, 0), w: 700 });
      txt('2. What will it be really worth in 10 years?', W / 2, 500, 52, { a: fade(l, 1.5), w: 700 });
      tag('if the answer makes you uncomfortable…', W / 2, 720, 40, fade(l, 3), '#ef476f', '#fff');
    }],
    [S(2), (l, u) => {
      bg('#070d24', '#152457');
      txt('…you\'ve found your next step.', W / 2, 400, 70, { col: '#06d6a0', a: fade(l, 0) });
      txt('Follow for more money stories', W / 2, 560, 50, { w: 600, shadow: false, a: fade(l, 2) });
      txt('behind the numbers', W / 2, 630, 50, { w: 600, shadow: false, a: fade(l, 2.6) });
      tag('SUBSCRIBE', W / 2, 800, 60, fade(l, 3.5), '#ffd166', '#101418');
    }],
  ]);
},
};

function rrect(x, y, w, h, r, fill) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
