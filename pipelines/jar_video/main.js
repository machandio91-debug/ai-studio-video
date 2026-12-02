let TL, WORDS = [];
function setup(tl) {
  TL = tl; const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
  // word timings: distribute each sentence's duration by word length
  for (const sc of TL) for (const se of sc.sents) {
    const ws = se.text.split(/\s+/); const tot = ws.reduce((a, w) => a + w.length + 2, 0); let t = sc.start + se.start; const d = se.end - se.start;
    for (const w of ws) { const dd = d * (w.length + 2) / tot; WORDS.push([t, t + dd, w]); t += dd; }
  }
}
function caption(t) {
  let i = WORDS.findIndex(([a, b]) => t >= a && t < b + 0.15); if (i < 0) return;
  const [a, , w] = WORDS[i]; const k = eob(clamp((t - a) / 0.12));
  const s = w.replace(/[.,!?:;"]+$/,'').replace(/^"/, '').toUpperCase(); if (!s) return;
  save(); ctx.translate(W / 2, 935); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k);
  ctx.font = '86px Lucky, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 18; ctx.strokeStyle = '#1a1210'; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0);
  ctx.fillStyle = /\d/.test(s) || ['DRAGON', 'JAR', 'EMPIRE', 'EARTHQUAKE', 'BALL', 'TOAD'].some(k => s.startsWith(k)) ? GOLD : '#fff'; ctx.fillText(s, 0, 0); restore();
}
function frame(t) {
  let sc = TL[TL.length - 1], idx = TL.length - 1;
  for (let i = 0; i < TL.length; i++) if (t >= TL[i].start && t < TL[i].start + TL[i].dur) { sc = TL[i]; idx = i; break; }
  const u = t - sc.start, S = i => (sc.sents[i] ? sc.sents[i].start : sc.dur);
  ctx.save(); ctx.globalAlpha = 1; SC[sc.key](u, S, sc.dur); ctx.restore();
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  if (idx > 0) { const a = clamp(Math.min(u / 0.4, (3.5 - u) / 0.4)); if (a > 0) tag(sc.title, 60 + (sc.title.length * 15 + 40), 70, 36, a, '#fff'); }
  caption(t);
  const fin = clamp(1 - u / 0.3), fout = clamp(1 - (sc.dur - u) / 0.3), d = Math.max(fin, fout);
  if (d > 0) { ctx.fillStyle = `rgba(10,6,4,${d})`; ctx.fillRect(0, 0, W, H); }
}
