let TL;
function setup(tl) { TL = tl; const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d'); }
function frame(t) {
  let sc = TL[TL.length - 1], idx = TL.length - 1;
  for (let i = 0; i < TL.length; i++) if (t >= TL[i].start && t < TL[i].start + TL[i].dur) { sc = TL[i]; idx = i; break; }
  const u = t - sc.start, S = i => (sc.sents[i] ? sc.sents[i].start : sc.dur);
  ctx.save(); SC[sc.key](u, S, sc.dur); ctx.restore();
  // captions (word-level, bottom)
  const ws = []; for (const se of sc.sents) { const a = sc.start + se.start, d = se.end - se.start, all = se.text.split(/\s+/); const tot = all.reduce((q, w) => q + w.length + 2, 0); let tt = a; for (const w of all) { const dd = d * (w.length + 2) / tot; ws.push([tt, tt + dd, w]); tt += dd; } }
  const hit = ws.find(([a, b]) => t >= a && t < b + 0.1);
  if (hit) { const s = hit[2].replace(/[.,!?:;"]+$/, '').toUpperCase(); if (s) { ctx.save(); ctx.font = '800 74px Montserrat'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.lineJoin = 'round'; ctx.strokeText(s, W / 2, 1010); ctx.fillStyle = /\$|\d/.test(s) ? '#ffd166' : '#fff'; ctx.fillText(s, W / 2, 1010); ctx.restore(); } }
  if (idx > 0) { const a = clamp(Math.min(u / 0.4, (3 - u) / 0.4)); if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.font = '800 34px Montserrat'; const w = ctx.measureText(sc.title).width + 50; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.roundRect(50, 40, w, 60, 30); ctx.fill(); ctx.fillStyle = '#101418'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(sc.title, 75, 72); ctx.restore(); } }
  const fin = clamp(1 - u / 0.4), fout = clamp(1 - (sc.dur - u) / 0.4), d = Math.max(fin, fout);
  if (d > 0) { ctx.fillStyle = `rgba(5,8,20,${d})`; ctx.fillRect(0, 0, W, H); }
}
