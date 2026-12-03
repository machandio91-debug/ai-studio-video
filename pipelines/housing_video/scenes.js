// ---------- scenes (original visuals) ----------
function shots(u, list, xf = 0.35) {
  let k = 0; for (let i = 0; i < list.length; i++) if (u >= list[i][0]) k = i;
  const [t0, fn] = list[k];
  if (k > 0 && u - t0 < xf) { const [p0, pf] = list[k - 1]; pf(u - p0, u); save(); alpha(ease((u - t0) / xf)); paper(); fn(u - t0, u); restore(); }
  else fn(u - t0, u);
}
const P = (l, u) => paper();

const SC = {
hook(u, S) {
  shots(u, [
    [0, (l, u) => { paper(); title("This shouldn't be possible.", fade(l, 0.1), 300, 96); guy(W / 2, 980, 1.6, u, { arms: 'head', mood: 'flat' }); }],
    [S(1), (l, u) => {
      paper(); title('Sellers vs. Buyers', fade(l, 0), 110, 70);
      for (let i = 0; i < 6; i++) { const a = pop(l, 0.3 + i * 0.25); if (a > 0) { save(); ctx.translate(180 + (i % 3) * 210, 0); guy(0, 620 + Math.floor(i / 3) * 360, 0.95 * a, u, { ph: i, shirt: '#ffa8a8', hatCol: '#ff8787' }); restore(); forSale(260 + (i % 3) * 210, 420 + Math.floor(i / 3) * 360, 0.7, 'SELL', a); } }
      for (let i = 0; i < 4; i++) { const a = pop(l, 2 + i * 0.3); if (a > 0) guy(1180 + (i % 2) * 260, 620 + Math.floor(i / 2) * 360, 0.95 * a, u, { ph: i + 3, shirt: '#8ce99a' }); }
      txt('SELLERS', 390, 1030, 52, { a: fade(l, 1.2), col: RED }); txt('BUYERS', 1310, 1030, 52, { a: fade(l, 2.4), col: GREEN });
      txt('>', 860, 640, 200, { serif: true, a: fade(l, 4.5) });
    }],
    [S(2), (l, u) => {
      paper(); title('What normally happens', fade(l, 0), 110, 64);
      chart(300, 880, 1300, 600, series(20, t => 0.85 - 0.55 * t + 0.03 * Math.sin(t * 20)), clamp(l / 3), { xl: 'time', yl: 'price', col: GREEN, dash: true });
      const t2 = S(3) - S(2);
      priceTag(700, 400, '-5%', 1, fade(l, t2 + 0.3)); priceTag(1050, 520, '-10%', 1, fade(l, t2 + 1)); priceTag(1400, 640, '-15%', 1, fade(l, t2 + 1.7));
      if (l > t2 + 2.4) guy(1700, 1060, 0.7, u, { arms: 'up', mood: 'grin', shirt: '#8ce99a' });
    }],
    [S(4), (l, u) => {
      paper(); title('What actually happened', fade(l, 0), 110, 64);
      const e = chart(300, 880, 1300, 600, series(24, t => 0.25 + 0.6 * t + 0.03 * Math.sin(t * 25)), clamp((l - 0.4) / 5), { xl: 'time', yl: 'home prices', col: RED, fill: 'rgba(224,49,49,0.12)' });
      if (l > S(5) - S(4) + 2) label('near record highs', 1380, 230, 46, fade(l, S(5) - S(4) + 2));
      const mr = fade(l, S(5) - S(4) + 5);
      if (mr > 0) { save(); alpha(mr); rRect(1240, 640, 380, 220, '#fff'); chart(1270, 830, 320, 150, [0.1, 0.1, 0.15, 0.6, 0.8, 0.85], clamp((l - S(5) + S(4) - 5) / 1.5), { col: BLUE, lw: 5, axes: true }); txt('mortgage rates', 1430, 670, 30); restore(); }
    }],
    [S(6), (l, u) => {
      paper();
      const rows = [['Expensive loans', 0.2], ['Lots of sellers', S(7) - S(6) + 0.2]];
      rows.forEach(([s, t], i) => { const y = 380 + i * 240; txt(s, 300, y, 72, { align: 'left', a: fade(l, t) }); arrow(900, y, 1160, y, prog(l, t + 0.5, 0.5)); txt('prices ↓', 1220, y, 72, { align: 'left', a: fade(l, t + 0.8), col: GREEN }); });
      const q = fade(l, S(8) - S(6));
      if (q > 0) { cross(1560, 380, 50, q); cross(1560, 620, 50, q); txt('???', W / 2, 900, 120, { serif: true, a: q, col: RED }); }
    }],
    [S(9), (l, u) => {
      paper(); title('The market rewired itself', fade(l, 0.2), 110, 72);
      house(700, 860, 2.2, { lock: eob(prog(l, 3, 0.5)) });
      for (let i = 0; i < 5; i++) { const a = prog(l, 0.8 + i * 0.3, 0.6); rPath([[500 + i * 90, 400], [470 + i * 90 + Math.sin(u * 3 + i) * 20, 300], [540 + i * 90, 220]], false, null, ['#e03131', '#1971c2', '#2f9e44', '#f08c00', '#9c36b5'][i], 6 * a + 0.1); }
      guy(1450, 980, 1.3, u, { mood: 'sad', look: -1, shirt: '#ffc078' });
      label("doesn't own a home yet", 1450, 1040, 40, fade(l, 4));
    }],
  ]);
},

lock(u, S) {
  shots(u, [
    [0, (l, u) => {
      paper(); title('Who already owns?', fade(l, 0), 110, 70);
      for (let i = 0; i < 10; i++) { const a = pop(l, 0.4 + i * 0.1); const paid = i < 4 && l > S(1) + 1; house(230 + i * 160, 560, 0.62 * a, { col: paid ? '#b2f2bb' : '#ffe8cc', roof: paid ? '#40c057' : '#ff8787' }); }
      label('~4 in 10: no mortgage at all', 560, 680, 48, fade(l, S(1) + 1.5), '#b2f2bb');
      if (l > S(2)) { guy(1350, 1020, 1.05, u, { mood: 'grin', shirt: '#8ce99a' }); bubble(1560, 760, 360, 110, 'No payment!', fade(l, S(2) + 0.3)); txt('no reason to sell', 560, 820, 50, { a: fade(l, S(2) + 2.5), col: GREEN }); }
    }],
    [S(3), (l, u) => {
      paper();
      calendar(420, 400, 1.3, '2020-21', pop(l, S(4) - S(3)));
      doc(980, 560, 1.6, 'Mortgage', 4, pop(l, 0.3), -0.05);
      txt('3%', 980, 650, 120, { serif: true, col: GREEN, a: fade(l, S(4) - S(3) + 2) });
      guy(1500, 980, 1.3, u, { mood: 'grin', arms: 'hold', shirt: '#74c0fc' });
      label('would never give it up', 1500, 300, 44, fade(l, 0.8));
    }],
    [S(5), (l, u) => {
      paper();
      txt('3%', 520, 520, 220, { serif: true, col: GREEN });
      arrow(800, 520, 1100, 520, prog(l, 0.4, 0.6));
      txt('×2', 950, 420, 70, { a: fade(l, 0.6) });
      txt('6%+', 1420, 520, 220, { serif: true, col: RED, a: fade(l, 0.8), s: pop(l, 0.8) });
      label("today's rates", 1420, 720, 48, fade(l, 1.2));
    }],
    [S(6), (l, u) => {
      paper(); title('Selling = swapping loans', fade(l, 0), 110, 64);
      house(420, 760, 1.2, { col: '#d3f9d8' }); txt('your home', 420, 820, 40);
      arrow(640, 600, 1180, 600, prog(l, 0.8, 0.8)); txt('move', 910, 560, 44, { a: fade(l, 1) });
      house(1450, 760, 1.45, { col: '#ffe3e3', price: '$$$', priceA: fade(l, S(7) - S(6)) }); txt('pricier home', 1450, 820, 40);
      const t3 = S(8) - S(6);
      if (l > t3) { save(); alpha(fade(l, t3)); bars(560, 1030, [0.35, 0.85], 160, 160, 520, ['#8ce99a', '#ff8787'], clamp((l - t3) / 1.5)); restore(); txt('monthly payment', 960, 1000, 34, { a: fade(l, t3) }); label('+ hundreds / month', 1300, 870, 40, fade(l, t3 + 1.5), '#ffc9c9'); }
    }],
    [S(9), (l, u) => {
      paper();
      house(820, 960, 2.6, { col: '#d3f9d8' });
      guy(1450, 980, 1.3, u, { mood: 'smile', arms: 'point', flip: true });
      txt('STAY.', 1450, 380, 130, { serif: true, a: fade(l, S(10) - S(9)), col: RED });
    }],
    [S(11), (l, u) => {
      paper(); title('The Lock-In Effect', fade(l, 0), 140, 96);
      house(W / 2, 900, 2.2, { lock: eob(prog(l, 0.6, 0.6)) * 1.6 });
      for (let i = 0; i < 2; i++) { const a = prog(l, 1 + i * 0.3, 0.6); rPath(series(10, t => t).map(t => [lerp(i ? 1500 : 420, W / 2 + (i ? 60 : -60), t * a), 820 + Math.sin(t * 10) * 14]), false, null, '#868e96', 10); }
    }],
    [S(12), (l, u) => {
      paper(); title('Higher rates…', fade(l, 0), 100, 70);
      const yA = 330, yB = 720;
      txt('harder to afford', 620, yA, 54, { a: fade(l, 0.8) }); arrow(900, yA, 1120, yA, prog(l, 1.5, 0.5)); txt('prices ↓', 1300, yA, 60, { a: fade(l, 2), col: GREEN });
      const t2 = S(13) - S(12);
      txt("owners won't sell", 560, yB, 54, { a: fade(l, t2) });
      const t3 = S(14) - S(12);
      arrow(820, yB, 960, yB, prog(l, t3, 0.4)); txt('fewer listings', 1120, yB, 52, { a: fade(l, t3 + 0.4) }); arrow(1290, yB, 1420, yB, prog(l, t3 + 1.6, 0.4)); txt('prices ↑', 1580, yB, 60, { a: fade(l, t3 + 2.2), col: RED });
      scribbleCircle(1580, yB, 150, 70, prog(l, t3 + 3, 1));
      guy(200, 1060, 0.7, u, { arms: 'point' });
    }],
    [S(15), (l, u) => {
      paper();
      house(W / 2, 880, 2.4);
      const ice = fade(l, 0.8, 1);
      save(); alpha(ice * 0.55); rRect(W / 2 - 300, 300, 600, 600, '#a5d8ff', '#74c0fc', 8); restore();
      for (let i = 0; i < 12; i++) { const r = rng(i); txt('❄', 300 + r() * 1300, ((u * 60 + r() * 1080) % 1080), 40, { col: '#74c0fc', a: ice }); }
      title('Cool it down? → Froze it.', fade(l, 0.3), 140, 72);
    }],
    [S(16), (l, u) => {
      paper();
      const pulled = l > S(17) - S(16) + 0.8;
      house(700, 880, 2.0, { sign: pulled ? 'MAYBE LATER' : 'FOR SALE', signA: 1 });
      if (!pulled) priceTag(700, 380, 'offers too low', 1, fade(l, 1.5), '#ffe3e3');
      guy(1400, 1000, 1.3, u, { mood: l > S(18) - S(16) ? 'grin' : 'flat', arms: 'hold' });
      clock(1680, 360, 110, u * 3);
      label('they can afford to wait', 1400, 1050, 44, fade(l, S(19) - S(16)));
    }],
  ]);
},

cities(u, S) {
  const austin = t => t < 0.55 ? 0.3 + 0.6 * (t / 0.55) : 0.9 - 0.45 * ((t - 0.55) / 0.45);
  const ne = t => 0.25 + 0.65 * t;
  shots(u, [
    [0, (l, u) => {
      paper(); title('Prices ARE falling… somewhere', fade(l, 0), 120, 72);
      chart(500, 880, 900, 520, series(20, austin), clamp(l / 3), { col: GREEN, yl: 'price' });
      const g = fade(l, S(1)); rEll(1500, 500, 110, 110, null, INK, 10); rLine(1580, 580, 1700, 700, INK, 18); save(); alpha(g); restore();
      txt('where?', 1500, 500, 60, { a: g });
    }],
    [S(2), (l, u) => {
      paper();
      crane(450, 960, 1.4, Math.sin(u)); crane(1550, 960, 1.1, Math.cos(u));
      for (let i = 0; i < 12; i++) { const a = pop(l, 0.3 + i * 0.12); house(560 + (i % 6) * 150, 760 + Math.floor(i / 6) * 220, 0.55 * a, { col: '#fff3bf' }); }
      label('built a lot → prices fell', W / 2, 160, 56, fade(l, 1.5));
    }],
    [S(3), (l, u) => {
      paper(); txt('AUSTIN, TX', 480, 140, 84, { serif: true, a: fade(l, 0) });
      const b = clamp((l - (S(4) - S(3))) / 7);
      for (let i = 0; i < 40; i++) { const a = eob(clamp(b * 40 - i)); if (a > 0) house(100 + (i % 8) * 110, 400 + Math.floor(i / 8) * 140, 0.38 * a, { col: '#fff3bf' }); }
      rRect(1000, 260, 820, 640, '#fff');
      chart(1060, 840, 700, 500, series(30, austin), clamp((l - 1) / (S(5) - S(3) + 1)), { col: RED, yl: 'home prices', fill: 'rgba(224,49,49,0.1)' });
      if (l > S(5) - S(3)) label('well below the peak', 1500, 620, 44, fade(l, S(5) - S(3)), '#b2f2bb');
    }],
    [S(6), (l, u) => {
      paper(); txt('NORTHEAST & MIDWEST', 560, 140, 68, { serif: true, a: fade(l, 0) });
      for (let i = 0; i < 6; i++) house(150 + (i % 3) * 250, 520 + Math.floor(i / 3) * 320, 0.75, { col: '#e9ecef', roof: '#a5a5a5' });
      label('built very little', 470, 960, 44, fade(l, 1.5));
      rRect(1000, 260, 820, 640, '#fff');
      chart(1060, 840, 700, 500, series(30, ne), clamp((l - 0.5) / 5), { col: RED, yl: 'home prices', fill: 'rgba(224,49,49,0.1)' });
    }],
    [S(8), (l, u) => {
      paper();
      rRect(120, 240, 780, 560, '#fff'); rRect(1020, 240, 780, 560, '#fff');
      chart(170, 740, 680, 440, series(30, austin), 1, { col: RED }); chart(1070, 740, 680, 440, series(30, ne), 1, { col: RED });
      txt('Austin', 510, 290, 44, { serif: true }); txt('Northeast', 1410, 290, 44, { serif: true });
      txt('Same country.', 480, 900, 56, { a: fade(l, 0) }); txt('Same rates.', 1100, 900, 56, { a: fade(l, S(9) - S(8)) });
      txt('Opposite results.', W / 2, 1000, 64, { a: fade(l, S(10) - S(8)), col: RED });
      const t = S(11) - S(8); if (l > t) { save(); alpha(fade(l, t)); ctx.fillStyle = 'rgba(251,248,241,0.85)'; ctx.fillRect(0, 0, W, H); restore(); txt('SUPPLY', W / 2, 560, 220, { serif: true, a: fade(l, t), s: pop(l, t) }); }
    }],
    [S(12), (l, u) => {
      paper();
      house(520, 840, 1.6, { lock: 1.2 }); guy(800, 980, 1, u, { mood: 'smile', hat: 'beanie' });
      cross(560, 400, 80, fade(l, 1.5));
      crane(1350, 980, 1.0, Math.sin(u)); guy(1600, 980, 1.2, u, { hat: 'hard', mood: 'grin', shirt: '#ffa94d', arms: 'up' });
      tick(1600, 380, 70, fade(l, S(13) - S(12)));
      txt('owners', 640, 1040, 44); txt('builders', 1500, 1040, 44, { a: fade(l, S(13) - S(12)) });
    }],
  ]);
},

builders(u, S) {
  shots(u, [
    [0, (l, u) => {
      paper();
      rLine(W / 2, 150, W / 2, 1000, GREY, 3);
      house(420, 760, 1.3, { col: '#d3f9d8' }); guy(680, 1000, 0.9, u, { mood: 'grin', arms: 'hold' }); txt('3% owner', 520, 200, 56, { serif: true }); label('can wait for years', 520, 1050, 44, fade(l, 1.5));
      const b = fade(l, S(1)); save(); alpha(b); guy(1350, 1000, 1.2, u, { hat: 'hard', mood: 'shock', sweat: true, shirt: '#ffa94d' }); clock(1650, 500, 100, u * 6); txt('builder', 1440, 200, 56, { serif: true }); restore();
      label("can't", 1440, 1050, 52, fade(l, S(1) + 0.5), '#ffc9c9');
    }],
    [S(2), (l, u) => {
      paper(); title('How a builder survives', fade(l, 0), 110, 64);
      const nodes = [['borrow $', 560, 360], ['buy land', 1360, 360], ['build', 1360, 760], ['sell', 560, 760]];
      nodes.forEach(([s, x, y], i) => { const a = pop(l, 0.5 + i * 0.9); if (a > 0) { rEll(x, y, 170 * a, 90 * a, ['#fff3bf', '#d3f9d8', '#d0ebff', '#ffe3e3'][i]); txt(s, x, y, 56, { a }); } });
      arrow(760, 360, 1160, 360, prog(l, 1, 0.5)); arrow(1360, 470, 1360, 650, prog(l, 1.9, 0.5)); arrow(1160, 760, 760, 760, prog(l, 2.8, 0.5)); arrow(560, 650, 560, 470, prog(l, 3.7, 0.5));
      const t3 = S(3) - S(2);
      if (l > t3) { save(); alpha(fade(l, t3)); ctx.fillStyle = 'rgba(251,248,241,0.9)'; ctx.fillRect(0, 0, W, H); restore(); house(W / 2, 800, 2, { a: fade(l, t3), sign: true }); for (let i = 0; i < 6; i++) { const yy = ((u * 160 + i * 70) % 420); coin(W / 2 + 280 + (i % 2) * 40, 420 + yy, 24); } label('empty = losing money every month', W / 2, 980, 46, fade(l, t3 + 1)); }
    }],
    [S(4), (l, u) => {
      paper(); house(560, 860, 2, { col: '#fff3bf', new: true });
      guy(1100, 1000, 1.1, u, { hat: 'hard', shirt: '#ffa94d', arms: 'point' });
      const t1 = S(5) - S(4);
      priceTag(1420, 380, '$450,000', 1.2, fade(l, 0.3)); if (l > t1) rLine(1260, 380, 1600, 380, RED, 10);
      priceTag(1450, 540, '$420,000', 1.2, fade(l, t1 + 0.4), '#d3f9d8');
      priceTag(1450, 720, 'lower rate!', 1.2, fade(l, S(6) - S(4)), '#d0ebff');
    }],
    [S(7), (l, u) => {
      paper(); title('The Rate Buydown', fade(l, 0), 110, 80);
      guy(320, 980, 1.1, u, { hat: 'hard', shirt: '#ffa94d', arms: 'hold' });
      const m = ease(clamp((l - 1) / 2)); moneyBag(lerp(420, 1000, m), 700 - Math.sin(m * Math.PI) * 200, 1);
      bank(1150, 980, 1.2, 'LENDER');
      const g = fade(l, 4); save(); alpha(g); guy(1650, 980, 1.1, u, { mood: 'grin', shirt: '#8ce99a' }); restore();
      label('lower interest rate', 1650, 520, 44, fade(l, 4.5), '#b2f2bb');
    }],
    [S(8), (l, u) => {
      paper();
      house(560, 820, 1.7, { col: '#fff3bf', new: true, price: '$', priceA: fade(l, 1), priceCol: '#d3f9d8' });
      house(1380, 820, 1.7, { col: '#e9ecef', roof: '#a5a5a5', price: '$$', priceA: fade(l, 1.6), priceCol: '#ffe3e3' });
      txt('brand new', 560, 900, 48); txt('used', 1380, 900, 48);
      txt('<', W / 2, 640, 200, { serif: true, a: fade(l, 2.5), col: RED });
      label('new can cost LESS than used', W / 2, 1000, 50, fade(l, 3.5));
    }],
    [S(9), (l, u) => {
      paper(); title('But builders have limits', fade(l, S(10) - S(9)), 110, 72);
      guy(300, 1000, 1, u, { hat: 'hard', shirt: '#ffa94d', mood: 'sad' });
      const t = S(11) - S(9);
      if (l > t) { const k = ease(clamp((l - t) / 3)); rRect(620, 900 - 500 * (1 - k * 0.65), 220, 500 * (1 - k * 0.65), '#8ce99a'); txt('profit margin', 730, 960, 40); rLine(580, 900, 900, 900); }
      if (l > t + 2) { rRect(1080, 420, 600, 360, '#e9fac8'); txt('LAND', 1380, 520, 70, { serif: true }); label('bought for a hotter market', 1380, 680, 40, fade(l, t + 2.5), '#ffc9c9'); }
      const t2 = S(12) - S(9); if (l > t2) { save(); ctx.setLineDash([20, 14]); rLine(560, 610, 920, 610, RED, 5); restore(); txt('limit', 980, 610, 44, { col: RED, align: 'left', a: fade(l, t2) }); }
    }],
    [S(13), (l, u) => {
      paper(); title('The deeper problem', fade(l, 0), 110, 72);
      house(330, 760, 1.4, { col: '#fff3bf', new: true }); txt('model home', 330, 820, 40);
      for (let i = 0; i < 5; i++) { const x = 720 + i * 230; guy(x, 960, 0.85, u, { ph: i, shirt: ['#74c0fc', '#ffc078', '#b197fc', '#8ce99a', '#ffa8a8'][i] }); const st = prog(l, S(14) - S(13) + 1 + i * 0.4, 0.35); if (st > 0 && i % 2 === 0 || (st > 0 && i === 3)) { save(); ctx.translate(x, 600); ctx.rotate(-0.2); ctx.scale(eob(st), eob(st)); rRect(-100, -38, 200, 76, null, RED, 7); txt('DENIED', 0, 0, 48, { col: RED, serif: true }); restore(); } }
      const t = S(15) - S(13); priceTag(330, 380, '−$10,000', 1.2, fade(l, t), '#d3f9d8');
      if (l > t + 2) label('still not approved', 1180, 1040, 46, fade(l, t + 2), '#ffc9c9');
    }],
    [S(16), (l, u) => {
      paper();
      crane(380, 980, 1.2, 0); txt('PAUSED', 520, 400, 60, { col: RED, serif: true, a: fade(l, 0.6), rot: -0.15 });
      rRect(860, 240, 940, 640, '#fff');
      chart(920, 820, 820, 480, series(20, t => 0.85 - 0.5 * ease(t)), clamp(l / 4), { col: RED, yl: 'new homes being built' });
      label('less future supply', 1330, 960, 50, fade(l, S(17) - S(16)));
    }],
  ]);
},

policy(u, S) {
  shots(u, [
    [0, (l, u) => {
      paper(); capitol(560, 900, 1.5);
      guy(1250, 1000, 1.2, u, { hat: 'none', tie: true, shirt: '#495057', arms: 'point', skin: '#f1c27d' });
      bubble(1500, 500, 520, 140, 'We can fix this!', fade(l, 1));
    }],
    [S(1), (l, u) => {
      paper(); title('The usual fixes', fade(l, 0), 110, 72);
      const items = [['Push rates down', 0.1], ['Longer loans', S(2) - S(1)], ['Use retirement savings', S(3) - S(1)], ['Credits & grants', S(4) - S(1)]];
      items.forEach(([s, t], i) => { const a = fade(l, t); rRect(300, 250 + i * 160, 70, 70, '#fff'); tick(335, 285 + i * 160, 26, prog(l, t + 0.3, 0.3)); txt(s, 420, 285 + i * 160, 62, { align: 'left', a }); });
      const t5 = S(5) - S(1);
      if (l > t5) { arrow(1100, 500, 1350, 500, prog(l, t5, 0.5), GREEN); guy(1580, 900, 1.2, u, { mood: 'grin', shirt: '#8ce99a' }); moneyBag(1580, 560, pop(l, t5 + 0.6), '+$'); label('more money for buyers', 1500, 980, 44, fade(l, t5 + 1.2), '#b2f2bb'); }
    }],
    [S(6), (l, u) => {
      paper(); title('Same houses, more money', fade(l, 0), 110, 70);
      house(W / 2, 640, 1.6, { price: l > 3 ? '$$$$' : '$$', priceA: 1 });
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI + Math.PI * 0.05; const x = W / 2 + Math.cos(a) * 640, y = 1040 - Math.sin(a) * 50; guy(x, y, 0.65, u, { ph: i, shirt: '#8ce99a' }); bill(x, y - 300 + Math.sin(u * 3 + i) * 10, 0.6); }
      arrow(1300, 400, 1300, 200, prog(l, 3, 0.6), RED); label('price ↑', 1440, 260, 50, fade(l, 3.4), '#ffc9c9');
    }],
    [S(7), (l, u) => {
      paper(); title('Think of an auction', fade(l, 0), 100, 72);
      rRect(760, 520, 400, 260, '#e9c46a'); house(W / 2, 500, 0.9);
      const t1 = S(8) - S(7), t2 = S(9) - S(7);
      const bid = l < t2 ? '$400,000' : '$410,000';
      rRect(1300, 200, 460, 140, '#fff'); txt(bid, 1530, 270, 70, { serif: true, col: l < t2 ? INK : RED });
      for (let i = 0; i < 5; i++) { const x = 300 + i * 340; const up = l > t2 && i === (Math.floor(u * 2) % 5); guy(x, 1060, 0.7, u, { ph: i, arms: up ? 'up' : 'down', shirt: ['#74c0fc', '#ffc078', '#b197fc', '#8ce99a', '#ffa8a8'][i] }); if (l > t1) bill(x + 60, 820, 0.55 * pop(l, t1 + i * 0.15), 0.2); }
      if (l > t1) label('+$10,000 each', 960, 940, 42, fade(l, t1 + 0.8), '#b2f2bb');
    }],
    [S(10), (l, u) => {
      paper(); title('Where the help ends up', fade(l, 0), 110, 72);
      guy(420, 1000, 1.2, u, { shirt: '#8ce99a', mood: 'sad' }); txt('buyer', 420, 1050, 40);
      guy(1500, 1000, 1.2, u, { shirt: '#ffa8a8', mood: 'grin' }); txt('seller', 1500, 1050, 40);
      for (let i = 0; i < 6; i++) { const t = ((u * 0.5 + i / 6) % 1); bill(lerp(520, 1400, t), 600 - Math.sin(t * Math.PI) * 260, 0.7, t * 3); }
      label("seller's pocket", 1500, 560, 50, fade(l, S(11) - S(10) + 2));
    }],
  ]);
},

tax(u, S) {
  shots(u, [
    [0, (l, u) => { paper(); doc(W / 2, 560, 2.2, 'TAX CODE', 5, pop(l, 0.2)); rEll(1200, 480, 120, 120, 'rgba(165,216,255,0.3)', INK, 10); rLine(1290, 570, 1430, 710, INK, 20); title('A quieter force', fade(l, 0.4), 120, 72); }],
    [S(1), (l, u) => {
      paper(); title('Taxable value is capped', fade(l, 0), 110, 64);
      chart(300, 900, 1300, 620, series(20, t => 0.15 + 0.8 * t * t), clamp(l / 4), { col: RED, yl: 'value', xl: 'years owned' });
      chart(300, 900, 1300, 620, series(20, t => 0.15 + 0.25 * t), clamp((l - 1) / 4), { col: BLUE, axes: false });
      label('market value', 1480, 230, 42, fade(l, 3), '#ffc9c9'); label('taxed value', 1480, 680, 42, fade(l, 4), '#d0ebff');
    }],
    [S(2), (l, u) => {
      paper();
      const cards = [['California', '2% / year', 0.2], ['Florida', '3% / year', S(3) - S(2)]];
      cards.forEach(([s, v, t], i) => { const a = pop(l, t); if (a <= 0) return; save(); ctx.translate(560 + i * 800, 540); ctx.scale(a, a); rRect(-300, -230, 600, 460, '#fff'); txt(s, 0, -130, 70, { serif: true }); txt(v, 0, 20, 110, { serif: true, col: BLUE }); txt(i ? 'primary homes' : 'max increase', 0, 150, 44, { col: GREY }); restore(); });
    }],
    [S(4), (l, u) => { paper(); house(700, 900, 2.2, { col: '#d3f9d8' }); guy(1300, 1000, 1.3, u, { hat: 'grey', grey: true, mood: 'smile', shirt: '#b197fc' }); label("don't tax people out of their homes", W / 2, 160, 52, fade(l, 0.5)); }],
    [S(5), (l, u) => {
      paper(); title('Same street. Different bills.', fade(l, 0), 110, 70);
      house(560, 700, 1.6); house(1360, 700, 1.6);
      txt('bought long ago', 560, 770, 42); txt('bought recently', 1360, 770, 42);
      const a = fade(l, 3); save(); alpha(a); doc(560, 930, 0.8, 'TAX', 1); doc(1360, 930, 0.8, 'TAX', 1); restore();
      txt('$', 560, 975, 70, { col: GREEN, a, serif: true }); txt('$$$', 1360, 975, 70, { col: RED, a, serif: true });
    }],
    [S(6), (l, u) => {
      paper();
      txt('years in home →', 560, 300, 56, { a: fade(l, 0) });
      bars(300, 800, [0.2, 0.4, 0.6, 0.8, 1], 90, 380, 40, ['#8ce99a'], clamp(l / 2.4));
      txt('your discount', 560, 880, 44);
      const t = S(7) - S(6);
      house(1400, 760, 1.4, { sign: 'SOLD', signA: fade(l, t) });
      if (l > t + 0.8) { txt('RESET', 1400, 300, 110, { serif: true, col: RED, s: pop(l, t + 0.8), rot: -0.1 }); }
    }],
    [S(8), (l, u) => {
      paper();
      for (let i = 0; i < 8; i++) { const gone = l > S(9) - S(8) && i % 2 === 1; house(200 + i * 220, 800, 0.7, { a: gone ? 1 - fade(l, S(9) - S(8) + i * 0.1) : 1, sign: true }); }
      txt('One more reason to stay put.', W / 2, 260, 66, { serif: true, a: fade(l, 0) });
      label('fewer homes for sale', W / 2, 980, 50, fade(l, S(9) - S(8) + 0.6));
    }],
  ]);
},

parents(u, S) {
  shots(u, [
    [0, (l, u) => {
      paper(); title('Insiders vs. outsiders', fade(l, 0), 100, 70);
      for (let i = 0; i < 14; i++) rLine(900 + i * 70, 640, 900 + i * 70, 1000, '#8d6e63', 8); rLine(880, 700, 1880, 700, '#8d6e63', 8); rLine(880, 900, 1880, 900, '#8d6e63', 8);
      house(1400, 640, 1.2, { col: '#d3f9d8' }); guy(1150, 1000, 0.8, u, { mood: 'grin', hat: 'grey', shirt: '#b197fc' }); guy(1680, 1000, 0.8, u, { mood: 'grin', shirt: '#ffa8a8' });
      guy(500, 1000, 1.2, u, { mood: 'sad', look: 1, shirt: '#ffc078' });
      label('comfortable', 1400, 220, 46, fade(l, 3), '#b2f2bb'); label('very hard to get in', 500, 560, 46, fade(l, 5), '#ffc9c9');
    }],
    [S(1), (l, u) => {
      paper(); title('First-time buyers: share of purchases', fade(l, 0), 110, 56);
      const e = chart(300, 900, 1300, 600, series(24, t => 0.75 - 0.15 * Math.sin(t * 4) * (1 - t) - 0.45 * t * t), clamp(l / 3.5), { col: RED, xl: 'decades', yl: '' });
      if (l > 3.5) label('lowest in decades', 1450, 640, 46, fade(l, 3.5), '#ffc9c9');
    }],
    [S(2), (l, u) => {
      paper(); title('Typical first-time buyer', fade(l, 0), 110, 64);
      const t = S(3) - S(2);
      save(); alpha(fade(l, t)); guy(560, 980, 1.3, u, { mood: 'grin', shirt: '#74c0fc' }); txt('early 1980s', 560, 300, 56, { serif: true }); txt('late 20s', 560, 1040, 52); restore();
      guy(1360, 980, 1.3, u, { mood: 'flat', grey: true, hat: 'none', shirt: '#ffc078' }); txt('today', 1360, 300, 56, { serif: true }); txt('~40', 1360, 1040, 64, { col: RED });
    }],
    [S(4), (l, u) => {
      paper(); txt('Who gets in?', W / 2, 120, 84, { serif: true });
      const t = S(6) - S(4);
      bank(560, 960, 1.4, 'MOM & DAD'); txt('the bank of', 560, 400, 44, { a: fade(l, t) });
      guy(1150, 1000, 1.0, u, { grey: true, hat: 'grey', mood: 'smile', shirt: '#b197fc', arms: 'hold' });
      const ck = fade(l, t + 1); save(); alpha(ck); rRect(1240, 700, 300, 130, '#e7f5ff'); txt('Pay to: kid', 1390, 740, 34); txt('$$$$$', 1390, 790, 40, { col: GREEN }); restore();
      guy(1700, 1000, 1.0, u, { mood: 'grin', shirt: '#8ce99a' });
      if (l > S(7) - S(4)) label("it's not how hard you work…", 1250, 240, 44, fade(l, S(7) - S(4)), '#ffc9c9');
      if (l > S(8) - S(4)) label('…it is who can write a check', 1250, 320, 44, fade(l, S(8) - S(4)));
    }],
    [S(9), (l, u) => {
      paper(); title('Stretching without help', fade(l, 0), 110, 64);
      rRect(300, 260, 1300, 640, '#fff');
      chart(360, 840, 1180, 520, series(20, t => 0.85 - 0.02 * t), 1, { col: INK, lw: 5, dash: true, yl: 'what you owe' });
      chart(360, 840, 1180, 520, series(20, t => t < 0.4 ? 0.9 : 0.9 - 0.2 * (t - 0.4) / 0.6), clamp((l - 1) / 4), { col: RED, axes: false });
      const t = S(10) - S(9); if (l > t) { save(); alpha(0.3 * fade(l, t)); ctx.fillStyle = RED; ctx.fillRect(1100, 380, 440, 130); restore(); label('owe more than it is worth', 1220, 960, 46, fade(l, t), '#ffc9c9'); }
    }],
  ]);
},

fix(u, S) {
  shots(u, [
    [0, (l, u) => { paper(); txt('So what would help?', W / 2, 300, 80, { serif: true }); txt('MORE HOMES.', W / 2, 620, 200, { serif: true, a: fade(l, S(1) - 0.2), s: pop(l, S(1)) }); hl(560, 700, 800, 30, YEL, prog(l, S(1) + 0.6, 0.6)); }],
    [S(2), (l, u) => {
      paper(); title('Smaller, cheaper, where people live', fade(l, 0), 110, 60);
      for (let i = 0; i < 24; i++) { const a = pop(l, 0.3 + i * 0.15); house(180 + (i % 8) * 220, 480 + Math.floor(i / 8) * 230, 0.5 * a, { col: ['#fff3bf', '#d3f9d8', '#d0ebff', '#ffe3e3'][i % 4] }); }
    }],
    [S(3), (l, u) => {
      paper(); title('Update zoning', fade(l, 0), 110, 72);
      rRect(240, 300, 620, 600, '#e9fac8'); house(550, 780, 1.3); txt('only big houses', 550, 860, 40);
      arrow(920, 600, 1060, 600, prog(l, 1.5, 0.5));
      rRect(1080, 300, 620, 600, '#e9fac8'); for (let i = 0; i < 4; i++) house(1170 + i * 150, 780, 0.55 * pop(l, 2 + i * 0.2), { col: '#d0ebff' }); for (let i = 0; i < 3; i++) house(1240 + i * 150, 540, 0.55 * pop(l, 2.8 + i * 0.2), { col: '#fff3bf' });
      txt('more homes, same land', 1390, 860, 40, { a: fade(l, 3) });
    }],
    [S(4), (l, u) => {
      paper(); title('Cut the red tape', fade(l, 0), 110, 72);
      const cut = prog(l, 2, 0.5);
      rPath(series(20, t => t).map(t => [200 + t * 1500, 560 + Math.sin(t * 14 + u) * 40 + (t > 0.5 ? cut * 120 * (t - 0.5) : 0)]), false, null, RED, 26);
      save(); ctx.translate(lerp(300, 960, ease(clamp(l / 2))), 560); rEll(-40, -30, 26, 26, '#fff'); rEll(-40, 30, 26, 26, '#fff'); rLine(-20, -18, 90, 10 - cut * 20, INK, 8); rLine(-20, 18, 90, -10 + cut * 20, INK, 8); restore();
      txt('delays · permits · paperwork', W / 2, 820, 52, { a: fade(l, 0.8) });
    }],
    [S(5), (l, u) => { paper(); rLine(W / 2, 1000, W / 2, 620, '#8d6e63', 10); rRect(W / 2 - 360, 260, 720, 360, '#fff'); txt('BUILD MORE HOMES', W / 2, 400, 64, { serif: true }); txt('(not very catchy)', W / 2, 500, 46, { col: GREY }); guy(1500, 1000, 1, u, { mood: 'flat', hat: 'none', tie: true, shirt: '#495057' }); }],
    [S(6), (l, u) => {
      paper();
      save(); ctx.translate(W / 2, 560); for (let i = 0; i < 6; i++) { const a = u * 0.8 + i / 6 * TAU; bill(Math.cos(a) * 320, Math.sin(a) * 220, 0.8, a); } restore();
      rEll(W / 2, 560, 340, 240, null, GREY, 3);
      label('moving money around', W / 2, 900, 52, fade(l, 1.5));
      txt('until supply catches up', W / 2, 160, 60, { serif: true, a: fade(l, 0.3) });
    }],
    [S(7), (l, u) => {
      paper();
      house(700, 860, 2.1, { col: '#d3f9d8' }); guy(420, 1000, 0.9, u, { mood: 'grin', grey: true, hat: 'grey', shirt: '#b197fc', arms: 'up' }); guy(980, 1000, 0.9, u, { mood: 'grin', shirt: '#ffa8a8', arms: 'up' });
      txt('Not broken.', 1450, 300, 80, { serif: true, a: fade(l, 0.4) }); txt('Working as set up.', 1450, 420, 64, { serif: true, a: fade(l, S(8) - S(7)), col: RED });
      const t = S(8) - S(7) + 4; guy(1500, 1000, 1.1, u, { mood: 'shock', shirt: '#ffc078', look: -1 }); doc(1660, 760, 0.7, 'THE BILL', 3, fade(l, t), 0.2);
      label('whoever comes next', 1500, 1050, 40, fade(l, t + 1));
    }],
    [S(9), (l, u) => { paper(); txt('Thanks for watching', W / 2, 480, 110, { serif: true, a: fade(l, 0) }); guy(W / 2, 1020, 1.0, u, { arms: 'up', mood: 'grin' }); }],
  ]);
},
};
