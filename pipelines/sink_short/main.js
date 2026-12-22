let TL, WORDS = [];
function setup(tl) {
  TL = tl; const cv = document.getElementById('c'); cv.width = W; cv.height = H; ctx = cv.getContext('2d');
  for (const sc of TL) for (const se of sc.sents) { const ws = se.text.split(/\s+/); const tot = ws.reduce((a, w) => a + w.length + 2, 0); let t = sc.start + se.start; const d = se.end - se.start; for (const w of ws) { const dd = d * (w.length + 2) / tot; WORDS.push([t, t + dd, w]); t += dd; } }
}
const HOT = /\d|OCEAN|SUNLIGHT|FOREVER|WHALE|BREATH|TITANIC|FOAM|SHRUNK|FISH|DEEPEST|BOTTOM|ATMOSPHERES|PLASTIC|BAG|THOUSAND|HUNDRED|^A$|^B$/;
function caption(t) {
  const hit = WORDS.find(([a, b]) => t >= a && t < b + 0.1); if (!hit) return;
  const s = hit[2].replace(/[.,!?:;"]+$/, '').replace(/^"/, '').toUpperCase(); if (!s) return;
  const k = eob(clamp((t - hit[0]) / 0.1));
  save(); ctx.translate(W / 2, 1420); ctx.scale(0.85 + 0.15 * k, 0.85 + 0.15 * k);
  let fs = 104; ctx.font = `900 ${fs}px Montserrat, sans-serif`; while (ctx.measureText(s).width > W - 140 && fs > 50) { fs -= 4; ctx.font = `900 ${fs}px Montserrat, sans-serif`; }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 20; ctx.strokeStyle = '#0a0f1c'; ctx.lineJoin = 'round'; ctx.strokeText(s, 0, 0);
  ctx.fillStyle = HOT.test(s) ? P.yellow : '#fff'; ctx.fillText(s, 0, 0); restore();
}
function frame(t) {
  let sc = TL[TL.length - 1], idx = TL.length - 1;
  for (let i = 0; i < TL.length; i++) if (t >= TL[i].start && t < TL[i].start + TL[i].dur) { sc = TL[i]; idx = i; break; }
  const u = t - sc.start, S = i => (sc.sents[i] ? sc.sents[i].start : sc.dur);
  ctx.save(); ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0); SC[sc.key](u, S, sc.dur); ctx.restore();
  const ttl = (sc.key === 'end' && u > S(2) - 0.1) ? TL[0].title : sc.title; label(ttl, W / 2, 250, 40, clamp(Math.min(idx === 0 ? 1 : u / 0.3, idx === TL.length - 1 ? 1 : (sc.dur - u) / 0.3)), P.white, P.ink);
  txt('EXPLAINER WITH MR', W / 2, 150, 30, { col: 'rgba(255,255,255,0.7)', w: 700, shadow: false });
  caption(t);
  const fin = clamp(1 - u / 0.2), fout = idx === TL.length - 1 ? 0 : clamp(1 - (sc.dur - u) / 0.2), d = Math.max(fin, fout) * (idx === 0 && u < 0.2 ? 0 : 1); if (d > 0) { ctx.fillStyle = `rgba(0,0,0,${d * 0.35})`; ctx.fillRect(0, 0, W, H); }
}
