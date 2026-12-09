// "Science Alert" thumbnail frame for @explainerwithmr (our own design: no network names/logos).
// Usage inside a page that already drew the hero art on ctx (W x H canvas):
//   alertFrame(ctx, W, H, { top: 'IT GOES', big: 'STRAIGHT THROUGH', banner: 'WHAT IF YOU JUMPED IN?', side: 'right' })
function alertFrame(c, W, H, o) {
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
if (typeof module !== 'undefined') module.exports = { alertFrame };
