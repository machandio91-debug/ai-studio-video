// "Science Alert" thumbnail frame for @explainerwithmr (our own design: no network names/logos).
// Usage inside a page that already drew the hero art on ctx (W x H canvas):
//   alertFrame(ctx, W, H, { top: 'IT GOES', big: 'STRAIGHT THROUGH', banner: 'WHAT IF YOU JUMPED IN?', side: 'right' })
function alertFrame(c, W, H, o) {
  if (H > W) return alertFrameV(c, W, H, o);
  const s = W / 1920, F = 'Montserrat';
  // darken text side + bottom for contrast
  const L = o.side === 'left' ? W : 0;
  let g = c.createLinearGradient(L === 0 ? 0 : W, 0, L === 0 ? W * 0.62 : W * 0.38, 0);
  g.addColorStop(0, 'rgba(0,0,0,0.85)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  g = c.createLinearGradient(0, H * 0.6, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.8)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  // red frame edge
  c.strokeStyle = '#e3141b'; c.lineWidth = 14 * s; c.strokeRect(7 * s, 7 * s, W - 14 * s, H - 14 * s);
  // badge (top-left)
  const bx = 60 * s, by = 56 * s, bh = 92 * s;
  c.font = `900 ${50 * s}px ${F}`; const t1 = 'SCIENCE', t2 = 'ALERT';
  const w1 = c.measureText(t1).width + 60 * s, w2 = c.measureText(t2).width + 60 * s;
  c.fillStyle = '#ffd21f'; c.fillRect(bx, by, w1, bh);
  c.fillStyle = '#e3141b'; c.fillRect(bx + w1, by, w2, bh);
  c.textBaseline = 'middle'; c.textAlign = 'left';
  c.fillStyle = '#111'; c.fillText(t1, bx + 30 * s, by + bh / 2 + 3 * s);
  c.fillStyle = '#fff'; c.fillText(t2, bx + w1 + 30 * s, by + bh / 2 + 3 * s);
  // pulsing dot look
  c.fillStyle = '#e3141b'; c.beginPath(); c.arc(bx + w1 + w2 + 46 * s, by + bh / 2, 18 * s, 0, 7); c.fill();
  c.strokeStyle = 'rgba(227,20,27,0.5)'; c.lineWidth = 8 * s; c.beginPath(); c.arc(bx + w1 + w2 + 46 * s, by + bh / 2, 32 * s, 0, 7); c.stroke();
  // headline block
  const x = o.side === 'left' ? W - 70 * s : 70 * s; c.textAlign = o.side === 'left' ? 'right' : 'left';
  const stroke = (t, y, sz, col) => {
    c.font = `900 ${sz}px ${F}`;
    while (c.measureText(t).width > W * 0.6) { sz -= 6; c.font = `900 ${sz}px ${F}`; }
    c.lineJoin = 'round'; c.lineWidth = sz * 0.16; c.strokeStyle = '#000'; c.strokeText(t, x, y);
    c.fillStyle = col; c.fillText(t, x, y); return sz;
  };
  if (o.top) stroke(o.top, 300 * s, 120 * s, '#fff');
  if (o.big) stroke(o.big, 470 * s, 190 * s, '#ffd21f');
  if (o.big2) stroke(o.big2, 640 * s, 190 * s, '#ffd21f');
  // bottom banner
  const yb = H - 210 * s, hb = 140 * s;
  c.fillStyle = '#e3141b'; c.fillRect(0, yb, W, hb);
  c.fillStyle = '#ffd21f'; c.fillRect(0, yb - 14 * s, W, 14 * s);
  c.fillStyle = '#111'; c.fillRect(0, yb + hb, W, 22 * s);
  c.textAlign = 'center'; c.font = `900 ${84 * s}px ${F}`; let sz = 84 * s;
  while (c.measureText(o.banner).width > W - 520 * s) { sz -= 4; c.font = `900 ${sz}px ${F}`; }
  c.fillStyle = '#fff'; c.fillText(o.banner, W / 2 - 130 * s, yb + hb / 2 + 4 * s); // keep clear of YouTube time badge (bottom-right)
}
// Vertical (Shorts cover, 1080x1920): text kept inside Shorts safe zone (y 250-1450)
function alertFrameV(c, W, H, o) {
  const s = W / 1080, F = 'Montserrat';
  let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.45, 'rgba(0,0,0,0.15)');
  g.addColorStop(0.65, 'rgba(0,0,0,0.15)'); g.addColorStop(1, 'rgba(0,0,0,0.8)'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.strokeStyle = '#e3141b'; c.lineWidth = 14 * s; c.strokeRect(7 * s, 7 * s, W - 14 * s, H - 14 * s);
  c.font = `900 ${46 * s}px ${F}`; c.textBaseline = 'middle'; c.textAlign = 'left';
  const t1 = 'SCIENCE', t2 = 'ALERT', bh = 86 * s, w1 = c.measureText(t1).width + 50 * s, w2 = c.measureText(t2).width + 50 * s;
  const bx = (W - w1 - w2) / 2, by = 260 * s;
  c.fillStyle = '#ffd21f'; c.fillRect(bx, by, w1, bh); c.fillStyle = '#e3141b'; c.fillRect(bx + w1, by, w2, bh);
  c.fillStyle = '#111'; c.fillText(t1, bx + 25 * s, by + bh / 2 + 3 * s); c.fillStyle = '#fff'; c.fillText(t2, bx + w1 + 25 * s, by + bh / 2 + 3 * s);
  c.textAlign = 'center';
  const stroke = (t, y, sz, col) => { c.font = `900 ${sz}px ${F}`;
    while (c.measureText(t).width > W * 0.88) { sz -= 6; c.font = `900 ${sz}px ${F}`; }
    c.lineJoin = 'round'; c.lineWidth = sz * 0.16; c.strokeStyle = '#000'; c.strokeText(t, W / 2, y); c.fillStyle = col; c.fillText(t, W / 2, y); };
  if (o.top) stroke(o.top, 470 * s, 100 * s, '#fff');
  if (o.big) stroke(o.big, 610 * s, 150 * s, '#ffd21f');
  if (o.big2) stroke(o.big2, 760 * s, 150 * s, '#ffd21f');
  const yb = 1290 * s, hb = 130 * s;
  c.fillStyle = '#ffd21f'; c.fillRect(0, yb - 12 * s, W, 12 * s); c.fillStyle = '#e3141b'; c.fillRect(0, yb, W, hb);
  c.fillStyle = '#111'; c.fillRect(0, yb + hb, W, 18 * s);
  let sz = 64 * s; c.font = `900 ${sz}px ${F}`; while (c.measureText(o.banner).width > W - 80 * s) { sz -= 3; c.font = `900 ${sz}px ${F}`; }
  c.fillStyle = '#fff'; c.fillText(o.banner, W / 2, yb + hb / 2 + 4 * s);
}
if (typeof module !== 'undefined') module.exports = { alertFrame };
// "BIG HERO" thumbnail (Dec 14 strategy, from vidIQ winners): hero art fills 60%+ of the frame,
// ONE giant number/word (max 3 words), no badge, no bottom bar, nothing in the bottom-right corner.
// heroFrame(ctx, W, H, { big: '100x', small: 'GRAVITY', side: 'left', color: '#ffd21f' })
function heroFrame(c, W, H, o) {
  const v = H > W, s = v ? W / 1080 : W / 1920, F = 'Montserrat';
  const left = o.side !== 'right';
  // light vignette only on the text corner so the hero stays bright
  const g = c.createRadialGradient(left ? 0 : W, v ? H * 0.2 : 0, 0, left ? 0 : W, v ? H * 0.2 : 0, W * 0.75);
  g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
  const x = v ? W / 2 : (left ? 70 * s : W - 70 * s);
  c.textAlign = v ? 'center' : (left ? 'left' : 'right');
  const put = (t, y, sz, col, maxW) => {
    c.font = `900 ${sz}px ${F}`;
    while (c.measureText(t).width > maxW) { sz -= 6; c.font = `900 ${sz}px ${F}`; }
    c.lineWidth = sz * 0.2; c.strokeStyle = '#000'; c.strokeText(t, x, y);
    c.fillStyle = col; c.fillText(t, x, y); return sz;
  };
  const maxW = v ? W * 0.9 : W * 0.5;
  const y0 = v ? 520 * s : 330 * s;
  const sz = put(o.big, y0, (v ? 300 : 330) * s, o.color || '#ffd21f', maxW);
  if (o.small) put(o.small, y0 + sz * 0.72, (v ? 130 : 140) * s, '#fff', maxW);
}
if (typeof module !== 'undefined') module.exports.heroFrame = heroFrame;

