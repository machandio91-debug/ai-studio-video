// Short: What If a Black Hole Came for Earth? – STAINED-GLASS look (original).
// Every picture is a leaded glass window: jewel-tone panes, thick dark lead lines, light shining through.
// Hero objects are glass too (planets cut into band panes, a sun of ray panes, a black hole ringed with amber glass).
// Transitions = a sunbeam sweeping across the glass. Year plaque HUD. Loop: the last frame becomes the first.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type BlackHoleShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const LEAD = '#130e16';
const G = { ruby: '#c3243f', rose: '#e8607a', amber: '#f0a224', gold: '#ffd35c', cobalt: '#1d3fa8', sky: '#3f7fe0', ice: '#9fd8f5', emerald: '#1f9a6a', mint: '#7fdcae', violet: '#5b2f9e', plum: '#3a1d5c', navy: '#14215a', cream: '#f6ecd0', rust: '#b5562a', ink: '#0b0812' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const rng = (seed: number) => { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };
type Pt = [number, number];

// ---------- glass primitives ----------
const sector = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) => {
  const p = (r: number, a: number) => `${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`; const lg = a1 - a0 > Math.PI ? 1 : 0;
  return `M ${p(r0, a0)} L ${p(r1, a0)} A ${r1} ${r1} 0 ${lg} 1 ${p(r1, a1)} L ${p(r0, a1)} A ${r0} ${r0} 0 ${lg} 0 ${p(r0, a0)} Z`; };

// leaded mosaic background: a jittered grid of panes sharing corners (like a real window)
const MOSAICS: Record<number, { v: Pt[][]; k: number[][] }> = {};
const mosaic = (seed: number) => {
  if (MOSAICS[seed]) return MOSAICS[seed]; const r = rng(seed); const cols = 7, rows = 12, cw = W / cols, ch = H / rows;
  const v: Pt[][] = []; for (let i = 0; i <= rows; i++) { v.push([]); for (let j = 0; j <= cols; j++) { const edgeX = j === 0 || j === cols, edgeY = i === 0 || i === rows;
    v[i].push([j * cw + (edgeX ? 0 : (r() - 0.5) * cw * 0.6), i * ch + (edgeY ? 0 : (r() - 0.5) * ch * 0.6)]); } }
  const k: number[][] = []; for (let i = 0; i < rows; i++) { k.push([]); for (let j = 0; j < cols; j++) k[i].push(r()); }
  return (MOSAICS[seed] = { v, k }); };
const Mosaic: React.FC<{ pal: string[]; seed: number; t: number; glow?: Pt; dim?: number }> = ({ pal, seed, t, glow = [540, 800], dim = 0.55 }) => {
  const { v, k } = mosaic(seed); const out: React.ReactNode[] = [];
  for (let i = 0; i < k.length; i++) for (let j = 0; j < k[i].length; j++) {
    const q = [v[i][j], v[i][j + 1], v[i + 1][j + 1], v[i + 1][j]]; const cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2;
    const d = Math.hypot(cx - glow[0], cy - glow[1]); const lit = clamp(1.15 - d / 1100) * 0.55 + 0.25 + 0.08 * Math.sin(t * 1.3 + k[i][j] * 20);
    // split every pane in two along a diagonal for a richer cut
    const c1 = pal[Math.floor(k[i][j] * pal.length)], c2 = pal[Math.floor(((k[i][j] * 7.3) % 1) * pal.length)];
    out.push(<g key={`${i}-${j}`} opacity={clamp(lit * dim + 0.12)}>
      <polygon points={`${q[0]} ${q[1]} ${q[2]}`} fill={c1} /><polygon points={`${q[0]} ${q[2]} ${q[3]}`} fill={c2} /></g>);
  }
  const lines: React.ReactNode[] = [];
  for (let i = 0; i <= k.length; i++) lines.push(<polyline key={`h${i}`} points={v[i].map((p) => p.join(',')).join(' ')} />);
  for (let j = 0; j <= k[0].length; j++) lines.push(<polyline key={`v${j}`} points={v.map((row) => row[j].join(',')).join(' ')} />);
  for (let i = 0; i < k.length; i++) for (let j = 0; j < k[i].length; j++) lines.push(<line key={`d${i}-${j}`} x1={v[i][j][0]} y1={v[i][j][1]} x2={v[i + 1][j + 1][0]} y2={v[i + 1][j + 1][1]} />);
  return <g><rect width={W} height={H} fill={G.ink} />{out}<g stroke={LEAD} strokeWidth={9} fill="none" strokeLinejoin="round">{lines}</g>
    <rect width={W} height={H} fill="url(#sheen)" /><rect width={W} height={H} fill="url(#vig)" /></g>; };

const Defs: React.FC = () => (<defs>
  <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity={0.14} /><stop offset="0.45" stopColor="#fff" stopOpacity={0} /><stop offset="0.7" stopColor="#fff" stopOpacity={0.06} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
  <radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.6} /></radialGradient>
  <radialGradient id="hl" cx="30%" cy="25%" r="60%"><stop offset="0" stopColor="#fff" stopOpacity={0.55} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.08} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></radialGradient>
  <radialGradient id="shine" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff4c8" stopOpacity={0.9} /><stop offset="0.4" stopColor={G.gold} stopOpacity={0.35} /><stop offset="1" stopColor={G.gold} stopOpacity={0} /></radialGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff8dc" stopOpacity={0} /><stop offset="0.5" stopColor="#fff8dc" stopOpacity={0.85} /><stop offset="1" stopColor="#fff8dc" stopOpacity={0} /></linearGradient>
</defs>);

const Txt: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; col?: string; a?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ x, y, size, children, col = G.cream, a = 1, anchor = 'middle' }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} opacity={clamp(a)} textAnchor={anchor} dominantBaseline="middle" stroke={LEAD} strokeWidth={size * 0.2} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
// a leaded glass label (cream pane in a lead frame)
const Label: React.FC<{ x: number; y: number; text: string; size?: number; a?: number; col?: string; fg?: string }> = ({ x, y, text, size = 40, a = 1, col = G.cream, fg = LEAD }) => {
  if (a <= 0) return null; const w = text.length * size * 0.68 + size * 1.4, h = size * 1.75;
  return <g opacity={clamp(a)} transform={`translate(${x},${y}) scale(${0.8 + 0.2 * eob(a)})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={col} stroke={LEAD} strokeWidth={9} /><rect x={-w / 2 + 8} y={-h / 2 + 8} width={w - 16} height={h * 0.35} rx={6} fill="#fff" opacity={0.25} />
    <text x={0} y={3} fontFamily={FONT} fontWeight={900} fontSize={size} fill={fg} textAnchor="middle" dominantBaseline="middle" letterSpacing={1}>{text}</text></g>; };
// YEAR plaque (top HUD): ruby glass plate
const Year: React.FC<{ v: string; a?: number; t: number }> = ({ v, a = 1, t }) => a <= 0 ? null : (
  <g opacity={clamp(a)} transform={`translate(540,200) scale(${0.9 + 0.1 * pop(t, 0.05, 0.4)})`}>
    <rect x={-250} y={-62} width={500} height={124} rx={18} fill={G.ruby} stroke={LEAD} strokeWidth={10} /><line x1={-110} y1={-62} x2={-110} y2={62} stroke={LEAD} strokeWidth={8} />
    <rect x={-240} y={-54} width={480} height={36} rx={10} fill="#fff" opacity={0.18} />
    <text x={-180} y={4} fontFamily={FONT} fontWeight={900} fontSize={40} fill={G.cream} textAnchor="middle" dominantBaseline="middle">YEAR</text>
    <text x={70} y={6} fontFamily={FONT} fontWeight={900} fontSize={80} fill={G.gold} textAnchor="middle" dominantBaseline="middle" stroke={LEAD} strokeWidth={10} paintOrder="stroke">{v}</text></g>);

// glass planet: horizontal band panes clipped to a circle, lead lines, highlight
const Planet: React.FC<{ id: string; x: number; y: number; r: number; bands: string[]; land?: boolean; ring?: boolean; rot?: number; a?: number; dark?: number }> = ({ id, x, y, r, bands, land, ring, rot = 0, a = 1, dark = 0 }) => {
  if (a <= 0 || r <= 0) return null; const n = bands.length; const bh = (2 * r) / n;
  return <g opacity={clamp(a)} transform={`translate(${x},${y}) rotate(${rot})`}>
    {ring && <ellipse rx={r * 1.85} ry={r * 0.5} fill="none" stroke={G.gold} strokeWidth={r * 0.22} transform="rotate(-14)" />}
    {ring && <ellipse rx={r * 1.85} ry={r * 0.5} fill="none" stroke={LEAD} strokeWidth={6} transform="rotate(-14)" />}
    <clipPath id={`c-${id}`}><circle r={r} /></clipPath>
    <g clipPath={`url(#c-${id})`}>
      {bands.map((c, i) => <path key={i} d={`M ${-r} ${-r + i * bh} Q 0 ${-r + i * bh + (i % 2 ? 1 : -1) * bh * 0.35} ${r} ${-r + i * bh} L ${r} ${-r + (i + 1) * bh + 2} L ${-r} ${-r + (i + 1) * bh + 2} Z`} fill={c} />)}
      {land && <g fill={G.emerald} stroke={LEAD} strokeWidth={Math.max(3, r * 0.04)}><path d={`M ${-r * 0.7} ${-r * 0.35} q ${r * 0.3} ${-r * 0.35} ${r * 0.6} ${-r * 0.1} q ${r * 0.1} ${r * 0.4} ${-r * 0.2} ${r * 0.55} q ${-r * 0.35} ${r * 0.05} ${-r * 0.4} ${-r * 0.45} Z`} />
        <path d={`M ${r * 0.15} ${r * 0.05} q ${r * 0.45} ${-r * 0.2} ${r * 0.6} ${r * 0.15} q ${-r * 0.05} ${r * 0.45} ${-r * 0.4} ${r * 0.5} q ${-r * 0.3} ${-r * 0.25} ${-r * 0.2} ${-r * 0.65} Z`} /></g>}
      {bands.slice(1).map((_, i) => <path key={i} d={`M ${-r} ${-r + (i + 1) * bh} Q 0 ${-r + (i + 1) * bh + ((i + 1) % 2 ? 1 : -1) * bh * 0.35} ${r} ${-r + (i + 1) * bh}`} stroke={LEAD} strokeWidth={Math.max(3, r * 0.045)} fill="none" />)}
      <circle r={r} fill="url(#hl)" />{dark > 0 && <circle r={r} fill="#000" opacity={dark} />}
    </g><circle r={r} fill="none" stroke={LEAD} strokeWidth={Math.max(5, r * 0.07)} /></g>; };
const EARTH = [G.ice, G.sky, G.cobalt, G.sky, G.cobalt, G.navy];
const NEPTUNE = [G.ice, G.sky, '#2c63c9', G.sky, G.cobalt];
const JUPITER = [G.cream, '#e2b77a', G.rust, G.cream, '#d9925a', G.rust, '#e2b77a'];

// glass sun: amber core + ray panes
const Sun: React.FC<{ x: number; y: number; r: number; t: number; a?: number }> = ({ x, y, r, t, a = 1 }) => a <= 0 ? null : (
  <g opacity={clamp(a)} transform={`translate(${x},${y})`}><circle r={r * 2.6} fill="url(#shine)" />
    <g transform={`rotate(${t * 8})`}>{Array.from({ length: 16 }, (_, i) => { const a0 = (i / 16) * Math.PI * 2; const L = r * (i % 2 ? 1.45 : 1.75);
      return <polygon key={i} points={`${Math.cos(a0 - 0.17) * r * 1.05},${Math.sin(a0 - 0.17) * r * 1.05} ${Math.cos(a0) * L},${Math.sin(a0) * L} ${Math.cos(a0 + 0.17) * r * 1.05},${Math.sin(a0 + 0.17) * r * 1.05}`} fill={i % 2 ? G.amber : G.gold} stroke={LEAD} strokeWidth={Math.max(3, r * 0.06)} strokeLinejoin="round" />; })}</g>
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={sector(0, 0, r * 0.45, r, (i / 6) * Math.PI * 2, ((i + 1) / 6) * Math.PI * 2)} fill={i % 2 ? G.amber : G.gold} stroke={LEAD} strokeWidth={Math.max(3, r * 0.06)} />)}
    <circle r={r * 0.45} fill="#fff1b0" stroke={LEAD} strokeWidth={Math.max(3, r * 0.06)} /><circle r={r} fill="url(#hl)" /></g>);

// glass black hole: black pane, gold rim, rotating amber ring of panes, lensing halo
const BH: React.FC<{ x: number; y: number; r: number; t: number; a?: number }> = ({ x, y, r, t, a = 1 }) => a <= 0 ? null : (
  <g opacity={clamp(a)} transform={`translate(${x},${y})`}>
    <circle r={r * 2.4} fill="none" stroke={G.ice} strokeWidth={r * 0.06} opacity={0.35} /><circle r={r * 2.1} fill="none" stroke={G.ice} strokeWidth={r * 0.03} opacity={0.25} />
    <g transform={`rotate(${t * 25})`}>{Array.from({ length: 14 }, (_, i) => <path key={i} d={sector(0, 0, r * 1.12, r * 1.6, (i / 14) * Math.PI * 2, ((i + 1) / 14) * Math.PI * 2)} fill={[G.amber, G.gold, G.ruby, G.rust][i % 4]} stroke={LEAD} strokeWidth={Math.max(3, r * 0.07)} />)}</g>
    <circle r={r * 1.12} fill={LEAD} /><circle r={r} fill="#000" stroke={G.gold} strokeWidth={Math.max(3, r * 0.06)} /></g>);

// background stars bent by the black hole (lens equation): images at θ± = (β ± √(β²+4θE²))/2
const STARS = (() => { const r = rng(17); return Array.from({ length: 70 }, () => ({ x: r() * W, y: r() * H, m: 5 + r() * 9 })); })();
const LensSky: React.FC<{ bh: Pt; re: number; a?: number }> = ({ bh, re, a = 1 }) => a <= 0 ? null : (
  <g opacity={clamp(a)}>{STARS.map((st, i) => { const dx = st.x - bh[0], dy = st.y - bh[1]; const b = Math.hypot(dx, dy) + 0.01; const ux = dx / b, uy = dy / b;
    if (re < 2 || b > re * 3.4) return <circle key={i} cx={st.x} cy={st.y} r={st.m} fill={G.cream} stroke={LEAD} strokeWidth={3} />;
    const tp = (b + Math.sqrt(b * b + 4 * re * re)) / 2, tm = (b - Math.sqrt(b * b + 4 * re * re)) / 2; const ang = Math.atan2(uy, ux);
    const arc = (rad: number, w: number) => { const sp = clamp((st.m * 3) / Math.abs(rad) * (re / (b * 0.5 + re * 0.5)), 0.05, 1.3); const r0 = Math.abs(rad); const aa = rad < 0 ? ang + Math.PI : ang;
      return <path d={`M ${bh[0] + Math.cos(aa - sp) * r0} ${bh[1] + Math.sin(aa - sp) * r0} A ${r0} ${r0} 0 0 1 ${bh[0] + Math.cos(aa + sp) * r0} ${bh[1] + Math.sin(aa + sp) * r0}`} stroke={G.cream} strokeWidth={w} strokeLinecap="round" fill="none" />; };
    return <g key={i}>{arc(tp, st.m * 1.1)}{Math.abs(tm) > re * 0.3 && arc(tm, st.m * 0.7)}</g>; })}</g>);

const Comet: React.FC<{ x: number; y: number; ang: number; len: number; a?: number }> = ({ x, y, ang, len, a = 1 }) => a <= 0 ? null : (
  <g opacity={clamp(a)} transform={`translate(${x},${y}) rotate(${ang})`}>
    <polygon points={`0,-16 ${-len},-4 ${-len * 0.6},0 ${-len},6 0,16`} fill={G.ice} stroke={LEAD} strokeWidth={5} strokeLinejoin="round" /><line x1={0} y1={0} x2={-len * 0.6} y2={0} stroke={LEAD} strokeWidth={4} />
    <circle r={20} fill={G.mint} stroke={LEAD} strokeWidth={6} /><circle r={20} fill="url(#hl)" /></g>);

// our bubble-diver mascot (small cameo), outlined in lead to match the glass
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; tilt?: number }> = ({ x, y, s, t, wow = 0, tilt = 0 }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.2) * 6}) rotate(${tilt + Math.sin(t * 1.2) * 3}) scale(${s})`}>
    <circle r={100} fill="rgba(160,230,255,0.18)" stroke={LEAD} strokeWidth={14} /><circle r={100} fill="none" stroke="#e8fbff" strokeWidth={5} /><ellipse cx={-38} cy={-48} rx={26} ry={12} fill="rgba(255,255,255,0.5)" transform="rotate(-34 -38 -48)" />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill="#f7f4ff" stroke={LEAD} strokeWidth={5} /><rect x={-30} y={20} width={60} height={12} rx={6} fill="#ff5d8f" /><circle cy={-30} r={30} fill="#f7f4ff" stroke={LEAD} strokeWidth={5} /><rect x={-20} y={-42} width={40} height={22} rx={11} fill="#14122e" />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill="#e2e6f5" stroke={LEAD} strokeWidth={4} /><rect x={30} y={-2} width={18} height={50} rx={9} fill="#e2e6f5" stroke={LEAD} strokeWidth={4} /><rect x={-24} y={60} width={18} height={26} rx={8} fill="#3d4a8f" /><rect x={6} y={60} width={18} height={26} rx={8} fill="#3d4a8f" />
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill="#aab8d8" /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? G.gold : '#6a5a2a'} />
    {wow > 0 && <text x={125} y={-100} fontFamily={FONT} fontWeight={900} fontSize={110} fill={G.gold} opacity={wow} stroke={LEAD} strokeWidth={14} paintOrder="stroke">!</text>}</g>);

const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; col: string; w?: number; a?: number }> = ({ x1, y1, x2, y2, col, w = 18, a = 1 }) => {
  if (a <= 0) return null; const ang = Math.atan2(y2 - y1, x2 - x1); const hx = x2 - Math.cos(ang) * w * 1.6, hy = y2 - Math.sin(ang) * w * 1.6;
  const n = (d: number) => [Math.cos(ang + Math.PI / 2) * d, Math.sin(ang + Math.PI / 2) * d];
  return <g opacity={clamp(a)}><line x1={x1} y1={y1} x2={hx} y2={hy} stroke={LEAD} strokeWidth={w + 12} strokeLinecap="round" /><line x1={x1} y1={y1} x2={hx} y2={hy} stroke={col} strokeWidth={w} strokeLinecap="round" />
    <polygon points={`${x2},${y2} ${hx + n(w * 1.4)[0]},${hy + n(w * 1.4)[1]} ${hx - n(w * 1.4)[0]},${hy - n(w * 1.4)[1]}`} fill={col} stroke={LEAD} strokeWidth={7} strokeLinejoin="round" /></g>; };

const NIGHT = [G.navy, G.cobalt, G.plum, G.navy, G.violet, '#1b2f7a'];

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; notext?: boolean }> = ({ t, notext }) => {
  const bh: Pt = [770 - t * 14, 640 + t * 10]; const r = 86 + t * 5;
  return <g><Mosaic pal={NIGHT} seed={3} t={t} glow={bh} /><LensSky bh={bh} re={r * 1.7} />
    <path d={`M ${bh[0] - 60} ${bh[1] + 120} Q 420 1000 520 ${1180 - 210}`} stroke={G.ruby} strokeWidth={12} strokeDasharray="26 18" fill="none" strokeLinecap="round" />
    <BH x={bh[0]} y={bh[1]} r={r} t={t} /><Planet id="hookE" x={520} y={1210} r={230} bands={EARTH} land rot={-8 + t * 2} />
    <Diver x={220} y={1010} s={0.62} t={t} wow={1} tilt={-10} />
    {!notext && <><Txt x={540} y={300} size={86}>WHAT IF A</Txt><Txt x={540} y={400} size={86} col={G.gold}>BLACK HOLE</Txt><Txt x={540} y={500} size={74}>CAME FOR EARTH?</Txt></>}</g>;
};
const Hook: React.FC<SP> = ({ t }) => <HookArt t={t} />;

const Mass: React.FC<SP> = ({ t, s }) => {
  const m = prog(t, s(0) + 2.0, 1.2); const bh: Pt = [540, 820];
  return <g><Mosaic pal={[G.plum, G.violet, G.navy, G.ruby, G.plum]} seed={11} t={t} glow={[540, 820]} />
    {Array.from({ length: 7 }, (_, i) => { const x0 = 140 + i * 133, y0 = 560 + (i % 2) * 70; const k = ease(clamp(m * 1.3 - i * 0.05));
      return <Sun key={i} x={lerp(x0, bh[0], k)} y={lerp(y0, bh[1], k)} r={lerp(46, 10, k)} t={t + i} a={pop(t, 0.05 + i * 0.08) * (1 - prog(m, 0.85, 0.15))} />; })}
    <BH x={bh[0]} y={bh[1]} r={110 * ease(prog(t, s(0) + 2.6, 0.7))} t={t} a={fade(t, s(0) + 2.6, 0.3)} />
    <Label x={540} y={400} text="7 SUNS OF MASS" size={56} col={G.gold} a={pop(t, 0.3)} />
    <Label x={540} y={1110} text="NO LIGHT AT ALL" size={44} a={pop(t, s(0) + 3.0)} /></g>;
};

const Comets: React.FC<SP> = ({ t }) => {
  const c: Pt = [540, 860];
  return <g><Mosaic pal={[G.navy, '#173a6a', G.emerald, G.navy, '#0f4c5c']} seed={21} t={t} glow={c} />
    {[1, 2, 3].map((k) => <circle key={k} cx={c[0]} cy={c[1]} r={130 + k * 120} fill="none" stroke={G.ice} strokeWidth={5} strokeDasharray="4 22" opacity={0.5} />)}
    <Sun x={c[0]} y={c[1]} r={72} t={t} />
    {Array.from({ length: 9 }, (_, i) => { const a0 = (i / 9) * Math.PI * 2 + 0.4; const st = 0.2 + i * 0.32; const p = ease(prog(t, st, 2.6));
      const R = lerp(620, 120, p); const ang = a0 + p * 0.6; return <Comet key={i} x={c[0] + Math.cos(ang) * R} y={c[1] + Math.sin(ang) * R} ang={(ang * 180) / Math.PI + 180 - 25} len={150} a={fade(t, st, 0.2) * (1 - prog(p, 0.9, 0.1))} />; })}
    <BH x={980} y={340} r={30} t={t} /><Year v="-200" t={t} /><Label x={540} y={1340} text="OORT CLOUD COMETS FALL IN" size={36} a={pop(t, 0.8)} /></g>;
};

const Lens: React.FC<SP> = ({ t }) => {
  const bh: Pt = [540, 820]; const re = 40 + 150 * ease(prog(t, 0.3, 2.6));
  return <g><Mosaic pal={[G.violet, G.plum, G.navy, G.cobalt]} seed={31} t={t} glow={bh} dim={0.45} /><LensSky bh={bh} re={re} />
    <circle cx={bh[0]} cy={bh[1]} r={re} fill="none" stroke={G.ice} strokeWidth={10} opacity={0.35 * fade(t, 1.4, 1)} />
    <BH x={bh[0]} y={bh[1]} r={46} t={t} /><Year v="-10" t={t} /><Label x={540} y={1240} text="STARLIGHT BENDS INTO RINGS" size={36} a={pop(t, 1.0)} /></g>;
};

const Neptune: React.FC<SP> = ({ t, s }) => {
  const sun: Pt = [300, 980]; const yank = ease(prog(t, s(1) - 0.2, 1.6)); const ang = -0.55 + t * 0.06;
  const np: Pt = [sun[0] + Math.cos(ang) * 560, sun[1] + Math.sin(ang) * 560]; const bh: Pt = [lerp(1150, 830, ease(prog(t, 0, 2.2))), lerp(380, 520, ease(prog(t, 0, 2.2)))];
  const p: Pt = [lerp(np[0], bh[0] - 150, yank), lerp(np[1], bh[1] + 40, yank)];
  return <g><Mosaic pal={[G.cobalt, G.navy, '#1f4f9a', G.plum]} seed={41} t={t} glow={bh} />
    <circle cx={sun[0]} cy={sun[1]} r={560} fill="none" stroke={G.ice} strokeWidth={6} strokeDasharray="18 16" opacity={0.6} />
    <Sun x={sun[0]} y={sun[1]} r={60} t={t} /><BH x={bh[0]} y={bh[1]} r={64} t={t} />
    {yank > 0.05 && <line x1={np[0]} y1={np[1]} x2={p[0]} y2={p[1]} stroke={G.ruby} strokeWidth={10} strokeDasharray="22 14" strokeLinecap="round" />}
    <Planet id="nep" x={p[0]} y={p[1]} r={72} bands={NEPTUNE} rot={yank * 160} />
    <Year v="0" t={t} /><Label x={540} y={1340} text="≈ 250 × THE SUN'S PULL" size={42} col={G.rose} a={pop(t, s(1) + 0.3)} /></g>;
};

const Jupiter: React.FC<SP> = ({ t, s }) => {
  const fl = ease(prog(t, s(1) + 0.1, 1.4)); const bh: Pt = [760, 560];
  return <g><Mosaic pal={[G.rust, G.plum, G.ruby, '#6a2a1a', G.violet]} seed={51} t={t} glow={[540, 900]} />
    <BH x={bh[0]} y={bh[1]} r={80} t={t} />
    <Planet id="jup" x={lerp(470, 1350, fl)} y={lerp(980, 260, fl) + Math.sin(fl * 3) * 40} r={lerp(230, 120, fl)} bands={JUPITER} rot={-8 + fl * 540} />
    {fl > 0.1 && fl < 0.95 && <Arrow x1={470} y1={980} x2={lerp(470, 1350, fl) - 140} y2={lerp(980, 260, fl) + 120} col={G.gold} a={1 - prog(fl, 0.7, 0.25)} />}
    <Diver x={240} y={1330} s={0.48} t={t} wow={fade(t, s(1) + 0.4, 0.3)} />
    <Year v="2" t={t} /><Label x={540} y={1180} text="THROWN LIKE A PEBBLE" size={44} col={G.gold} a={pop(t, s(1) + 0.6)} /></g>;
};

const Earth: React.FC<SP> = ({ t, s }) => {
  const k = ease(prog(t, 0.3, 1.8)); const wob = Math.sin(t * 9) * 6 * k;
  return <g><Mosaic pal={[G.emerald, '#145c48', G.navy, '#0f6f6a', G.cobalt]} seed={61} t={t} glow={[540, 860]} />
    <Sun x={170} y={860} r={95} t={t} /><BH x={920} y={860} r={70} t={t} />
    <Planet id="ear" x={540 + wob} y={860} r={110} bands={EARTH} land rot={t * 4} />
    <Arrow x1={540 - 130} y1={860} x2={lerp(420, 300, k)} y2={860} col={G.gold} a={fade(t, 0.3, 0.3)} />
    <Arrow x1={540 + 130} y1={860} x2={lerp(660, 780, k)} y2={860} col={G.ruby} a={fade(t, 0.3, 0.3)} />
    <Label x={300} y={1040} text="SUN" size={40} col={G.gold} a={pop(t, 0.5)} /><Label x={790} y={1040} text="HOLE" size={40} col={G.rose} a={pop(t, 0.6)} />
    <Label x={540} y={620} text="EQUAL PULL" size={58} col={G.cream} a={pop(t, s(1) + 0.8)} />
    <Label x={540} y={1230} text="2.65 × EARTH–SUN DISTANCE" size={36} a={pop(t, s(1) + 1.6)} />
    <Diver x={540} y={1440} s={0.4} t={t} wow={fade(t, s(1) + 1.2, 0.3)} tilt={wob} /><Year v="2.6" t={t} /></g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const z = ease(prog(t, 0.2, 1.8)); const r = lerp(300, 120, z);
  return <g><Mosaic pal={[G.ruby, G.plum, '#4a0f22', G.ruby, G.violet]} seed={71} t={t} glow={[540, 860]} dim={0.5} />
    <BH x={540} y={860} r={r} t={t} />
    <g opacity={fade(t, s(0) + 1.6, 0.4)}><line x1={540 - r} y1={860 + r * 1.9} x2={540 + r} y2={860 + r * 1.9} stroke={G.gold} strokeWidth={12} />
      <line x1={540 - r} y1={860 + r * 1.9 - 26} x2={540 - r} y2={860 + r * 1.9 + 26} stroke={G.gold} strokeWidth={10} /><line x1={540 + r} y1={860 + r * 1.9 - 26} x2={540 + r} y2={860 + r * 1.9 + 26} stroke={G.gold} strokeWidth={10} /></g>
    <Txt x={540} y={430} size={120} col={G.gold} a={pop(t, 0.1)}>WAIT...</Txt>
    <Label x={540} y={1250} text="≈ 40 KM WIDE" size={60} col={G.gold} a={pop(t, s(0) + 1.8)} /></g>;
};

const End: React.FC<SP> = ({ t, s, dur }) => {
  const loop = prog(t, dur - 0.55, 0.5);
  return <g><Mosaic pal={NIGHT} seed={81} t={t} glow={[540, 860]} />
    {[0, 1].map((i) => { const x = i ? 790 : 290; const a = pop(t, 0.2 + i * 0.25);
      return <g key={i} opacity={clamp(a)} transform={`translate(${x},860) scale(${0.85 + 0.15 * eob(a)})`}>
        <rect x={-210} y={-300} width={420} height={600} rx={210} fill={i ? G.navy : G.plum} stroke={LEAD} strokeWidth={14} /><rect x={-196} y={-286} width={392} height={190} rx={190} fill="#fff" opacity={0.1} />
        <Txt x={0} y={-200} size={110} col={G.gold}>{i ? 'B' : 'A'}</Txt>
        {i ? <><Planet id="endB" x={0} y={20} r={70} bands={EARTH} land dark={0.45} /><line x1={-150} y1={70} x2={-80} y2={40} stroke={G.ice} strokeWidth={6} strokeDasharray="10 10" /></>
          : <><BH x={0} y={20} r={50} t={t} /><circle cx={0} cy={20} r={115} fill="none" stroke={G.ice} strokeWidth={4} strokeDasharray="10 12" /><Planet id="endA" x={Math.cos(t * 1.5) * 115} y={20 + Math.sin(t * 1.5) * 115} r={28} bands={EARTH} land /></>}
        <Txt x={0} y={200} size={40}>{i ? 'ROGUE PLANET' : 'KIDNAPPED'}</Txt></g>; })}
    <Txt x={540} y={360} size={80} col={G.gold} a={pop(t, 0.1)}>YOUR PICK?</Txt>
    {loop > 0 && <g opacity={loop}><HookArt t={0} /></g>}</g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, mass: Mass, comets: Comets, lens: Lens, neptune: Neptune, jupiter: Jupiter, earth: Earth, twist: Twist, end: End };

// sunbeam transition: a bright diagonal beam sweeps across the glass at each cut
const Beam: React.FC<{ k: number }> = ({ k }) => k <= 0 || k >= 1 ? null : (
  <g transform={`translate(${lerp(-900, 1500, k)},0) rotate(18 540 960)`}><rect x={-260} y={-400} width={520} height={H + 800} fill="url(#beam)" opacity={Math.sin(k * Math.PI)} /></g>);

const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, s, dur, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Comp t={t} s={s} dur={dur} />{!first && <Beam k={t / 0.45} />}</svg></AbsoluteFill>;
};

export const BlackHoleShort: React.FC<BlackHoleShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: G.ink }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}><SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|BLACK|HOLE|SUNS?|NEPTUNE|JUPITER|EARTH|COMETS|RINGS|KIDNAPPED|DARK|PEBBLE|^A$|^B$/} accent={G.gold} bottom={330} size={84} />
  </AbsoluteFill>;
};

// cover art = the hook frame (the SCIENCE ALERT frame is added by pipelines/blackhole_short/thumb_alert.js)
export const BlackHoleShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><HookArt t={0} notext /></svg></AbsoluteFill>;
