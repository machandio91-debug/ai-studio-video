let TL;
function setup(tl) { TL = tl; const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d'); }
function frame(t) {
  let sc = TL[TL.length - 1], idx = TL.length - 1;
  for (let i = 0; i < TL.length; i++) if (t >= TL[i].start && t < TL[i].start + TL[i].dur) { sc = TL[i]; idx = i; break; }
  const u = t - sc.start, S = i => (sc.sents[i] ? sc.sents[i].start : sc.dur);
  ctx.save(); ctx.globalAlpha = 1; SC[sc.key](u, S, sc.dur); ctx.restore();
  ctx.fillStyle = rg(W / 2, H / 2, H * 0.45, H * 1.05, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.32)']]); ctx.fillRect(0, 0, W, H);
  if (idx > 0) { const a = clamp(Math.min(u / 0.6, (4 - u) / 0.6)); if (a > 0) { save(); alpha(a); ctx.font = '600 26px Montserrat'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.textAlign = 'left'; ctx.fillText('CHAPTER ' + idx, 80, 90); ctx.font = '800 46px Montserrat'; ctx.fillStyle = '#fff'; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.fillText(sc.title, 80, 140); restore(); } }
  const fin = clamp(1 - u / 0.5), fout = clamp(1 - (sc.dur - u) / 0.5), d = Math.max(fin, fout);
  if (d > 0) { ctx.fillStyle = `rgba(0,0,0,${d})`; ctx.fillRect(0, 0, W, H); }
}
