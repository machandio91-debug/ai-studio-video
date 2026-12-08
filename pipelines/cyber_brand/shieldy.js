// Shieldy: original mascot for the cyber safety channel (a round robot whose body is a shield).
const C = { bg0: '#0a1230', bg1: '#071a2e', teal: '#19d3c5', teal2: '#0e9c94', red: '#ff4d5a', green: '#44e08a', white: '#f4f7ff', ink: '#0b1024', steel: '#c9d3ea', steel2: '#8d9abb' };
let ctx;
function shieldPath(x, y, s) { // shield outline centred at x,y, height ~2.3s
  ctx.beginPath(); ctx.moveTo(x, y - 1.1 * s);
  ctx.bezierCurveTo(x + 0.55 * s, y - 0.85 * s, x + 0.9 * s, y - 0.95 * s, x + s, y - 1.0 * s);
  ctx.bezierCurveTo(x + 1.05 * s, y - 0.1 * s, x + 0.75 * s, y + 0.8 * s, x, y + 1.2 * s);
  ctx.bezierCurveTo(x - 0.75 * s, y + 0.8 * s, x - 1.05 * s, y - 0.1 * s, x - s, y - 1.0 * s);
  ctx.bezierCurveTo(x - 0.9 * s, y - 0.95 * s, x - 0.55 * s, y - 0.85 * s, x, y - 1.1 * s); ctx.closePath();
}
function glowCirc(x, y, r, col) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
function shieldy(x, y, s, mood = 'calm') {
  glowCirc(x, y, s * 2.2, 'rgba(25,211,197,0.35)');
  // antenna
  ctx.strokeStyle = C.steel2; ctx.lineWidth = s * 0.08; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y - 1.1 * s); ctx.lineTo(x, y - 1.45 * s); ctx.stroke();
  ctx.fillStyle = mood === 'alarm' ? C.red : C.green; ctx.beginPath(); ctx.arc(x, y - 1.52 * s, s * 0.12, 0, 7); ctx.fill();
  // arms
  ctx.strokeStyle = C.steel; ctx.lineWidth = s * 0.16;
  ctx.beginPath(); ctx.moveTo(x - 0.95 * s, y); ctx.quadraticCurveTo(x - 1.4 * s, y + 0.1 * s, x - 1.35 * s, y + (mood === 'alarm' ? -0.55 : 0.45) * s); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 0.95 * s, y); ctx.quadraticCurveTo(x + 1.4 * s, y - 0.2 * s, x + 1.3 * s, y - 0.7 * s); ctx.stroke();
  // body
  shieldPath(x, y, s); const g = ctx.createLinearGradient(x - s, y - s, x + s, y + s); g.addColorStop(0, C.teal); g.addColorStop(1, C.teal2); ctx.fillStyle = g; ctx.fill();
  ctx.lineWidth = s * 0.09; ctx.strokeStyle = C.white; ctx.stroke();
  // face screen
  ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(x - 0.62 * s, y - 0.62 * s, 1.24 * s, 0.82 * s, 0.25 * s); ctx.fill();
  ctx.fillStyle = C.teal;
  if (mood === 'alarm') { for (const dx of [-0.27, 0.27]) { ctx.beginPath(); ctx.arc(x + dx * s, y - 0.24 * s, 0.13 * s, 0, 7); ctx.fill(); } ctx.fillStyle = C.red; ctx.beginPath(); ctx.ellipse(x, y + 0.02 * s, 0.09 * s, 0.07 * s, 0, 0, 7); ctx.fill(); }
  else { ctx.lineWidth = s * 0.08; ctx.strokeStyle = C.teal; for (const dx of [-0.27, 0.27]) { ctx.beginPath(); ctx.arc(x + dx * s, y - 0.18 * s, 0.11 * s, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(x, y - 0.06 * s, 0.17 * s, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }
  // check badge on chest
  ctx.strokeStyle = C.white; ctx.lineWidth = s * 0.1; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - 0.22 * s, y + 0.45 * s); ctx.lineTo(x - 0.05 * s, y + 0.62 * s); ctx.lineTo(x + 0.25 * s, y + 0.3 * s); ctx.stroke();
}
function bg(w, h) { const g = ctx.createLinearGradient(0, 0, w, h); g.addColorStop(0, C.bg0); g.addColorStop(1, C.bg1); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(25,211,197,0.08)'; ctx.lineWidth = 2; const st = Math.max(w, h) / 24; for (let i = 0; i < w; i += st) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, h); ctx.stroke(); } for (let j = 0; j < h; j += st) { ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(w, j); ctx.stroke(); } }
function text(s, x, y, size, col, align = 'center', weight = 900) { ctx.font = `${weight} ${size}px Montserrat, sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(s, x, y); }
function setup(w, h) { const cv = document.getElementById('c'); cv.width = w; cv.height = h; ctx = cv.getContext('2d'); return cv; }
function drawLogo() { const cv = setup(800, 800); bg(800, 800); shieldy(400, 430, 220); return cv.toDataURL('image/png'); }
function drawBanner(name, tag) { // YouTube banner 2560x1440; safe area for all devices: centre 1546x423
  const cv = setup(2560, 1440); bg(2560, 1440); const cx = 1280, cy = 720;
  shieldy(cx - 560, cy + 10, 130, 'calm');
  text(name, cx + 90, cy - 55, 150, C.white); text(tag, cx + 90, cy + 85, 58, C.teal, 'center', 700);
  // red flags as decoration outside safe area
  for (const [fx, fy] of [[350, 300], [2200, 1150], [420, 1180], [2150, 260]]) { ctx.strokeStyle = C.steel2; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(fx, fy + 70); ctx.lineTo(fx, fy - 60); ctx.stroke(); ctx.fillStyle = C.red; ctx.beginPath(); ctx.moveTo(fx, fy - 60); ctx.lineTo(fx + 80, fy - 35); ctx.lineTo(fx, fy - 10); ctx.fill(); }
  return cv.toDataURL('image/png'); }
