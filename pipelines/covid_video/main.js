let TL;
function setup(timeline) { TL = timeline; const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d'); }
function frame(t) {
  let sc = TL[TL.length - 1], idx = TL.length - 1;
  for (let i = 0; i < TL.length; i++) if (t >= TL[i].start && t < TL[i].start + TL[i].dur) { sc = TL[i]; idx = i; break; }
  const u = t - sc.start;
  const S = i => (sc.sents[i] ? sc.sents[i].start : sc.dur);
  ctx.save(); ctx.globalAlpha = 1;
  SCENES_FN[sc.key](u, S, sc.dur);
  ctx.restore();
  vignette(0.35);
  // chapter pill
  if (idx > 0 && idx < TL.length - 1) {
    const a = clamp(Math.min(u / 0.5, (4.0 - u) / 0.5));
    if (a > 0) {
      save(); alpha(a);
      ctx.font = '700 30px Inter, sans-serif';
      const label = `CHAPTER ${idx}`, tw = ctx.measureText(sc.title).width;
      fillRR(60, 50, tw + 230, 64, 32, 'rgba(13,27,62,0.75)');
      text(label, 80, 83, 22, C.yellow, { align: 'left', weight: 800, shadow: false });
      text(sc.title, 230, 83, 30, C.light, { align: 'left', weight: 700, shadow: false });
      restore();
    }
  }
  // watermark-free; fade through dark at scene boundaries
  const fin = clamp(1 - u / 0.4), fout = clamp(1 - (sc.dur - u) / 0.4);
  const d = Math.max(fin, fout) * 0.9;
  if (idx === 0 && u < 0.4) ctx.fillStyle = `rgba(0,0,0,${fin})`; else ctx.fillStyle = `rgba(5,8,20,${d})`;
  if (d > 0 || (idx === 0 && u < 0.4)) ctx.fillRect(0, 0, W, H);
}
