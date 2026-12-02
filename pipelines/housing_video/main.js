let TL;
function setup(tl) { TL = tl; const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d'); }
function frame(t) {
  BOIL = Math.floor(t * 8); CALL = 0;
  let sc = TL[TL.length - 1], idx = TL.length - 1;
  for (let i = 0; i < TL.length; i++) if (t >= TL[i].start && t < TL[i].start + TL[i].dur) { sc = TL[i]; idx = i; break; }
  const u = t - sc.start, S = i => (sc.sents[i] ? sc.sents[i].start : sc.dur);
  ctx.save(); ctx.globalAlpha = 1; SC[sc.key](u, S, sc.dur); ctx.restore();
  if (idx > 0) { const a = clamp(Math.min(u / 0.4, (4 - u) / 0.4)); if (a > 0) { save(); alpha(a); const w = tw(sc.title, 36) + 60; rRect(40, 30, w, 70, '#fff'); txt(sc.title, 40 + w / 2, 66, 36); restore(); } }
  const fin = clamp(1 - u / 0.3), fout = clamp(1 - (sc.dur - u) / 0.3), d = Math.max(fin, fout);
  if (d > 0) { ctx.fillStyle = `rgba(251,248,241,${d})`; ctx.fillRect(0, 0, W, H); }
}
