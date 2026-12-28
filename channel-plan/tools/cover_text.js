// Free text for covers (28 Dec 2026, risk fix): every cover places its own text (where, colour, size, tilt, optional box).
// No shared frame or banner, so two covers never share one template. Usage in a page with Montserrat loaded:
//   coverText(ctx, [{ t: 'FALL FOREVER?', x: 80, y: 860, size: 150, col: '#fff', align: 'left', rot: -3, box: '#e8552d' }, ...])
function coverText(c, items) {
  for (const o of items) {
    c.save(); c.translate(o.x, o.y); c.rotate(((o.rot || 0) * Math.PI) / 180);
    let sz = o.size; c.font = `900 ${sz}px Montserrat`;
    if (o.maxW) while (c.measureText(o.t).width > o.maxW) { sz -= 4; c.font = `900 ${sz}px Montserrat`; }
    c.textAlign = o.align || 'left'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    const w = c.measureText(o.t).width, x0 = c.textAlign === 'center' ? -w / 2 : c.textAlign === 'right' ? -w : 0;
    if (o.box) { c.fillStyle = o.box; const p = sz * 0.22; c.beginPath(); c.roundRect(x0 - p, -sz * 0.86 - p * 0.4, w + 2 * p, sz * 1.02 + p * 0.8, sz * 0.18); c.fill(); }
    else { c.lineWidth = sz * 0.18; c.strokeStyle = o.stroke || '#000'; c.strokeText(o.t, 0, 0); }
    c.fillStyle = o.col || '#fff'; c.fillText(o.t, 0, 0); c.restore();
  }
}
if (typeof module !== 'undefined') module.exports.coverText = coverText;
