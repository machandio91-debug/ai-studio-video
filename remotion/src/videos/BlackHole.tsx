// What If a Black Hole Entered the Solar System? – BRASS ORRERY + SPACETIME GRID look (original).
// Deep teal-black space, polished brass planets on engraved orbits, copper warp-grid around the black hole,
// real gravitational-lensing of background stars (lens equation), odometer YEAR counter, "pull meter" bars.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type BlackHoleProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080;
const C = { bg0: '#0b2229', bg1: '#040d11', brass: '#d6a64a', brass2: '#f1cf7a', copper: '#c0703a', ivory: '#f4ead2', red: '#e0482f', teal: '#5fc9b8', ink: '#061014' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const rng = (seed: number) => { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };

const CLUSTER = (() => { const r = rng(9); return Array.from({ length: 320 }, () => { const g = r() * 6.283, d = Math.pow(r(), 0.7) * 380; return { x: 1340 + Math.cos(g) * d * 1.3, y: 380 + Math.sin(g) * d, m: 1 + r() * 2.2, b: 0.55 + r() * 0.45 }; }); })();
const STARS = (() => { const r = rng(42); return Array.from({ length: 420 }, () => ({ x: r() * W, y: r() * H, m: 0.6 + r() * 2.2, b: 0.35 + r() * 0.65 })); })();

// ---------- primitives ----------
const Txt: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; col?: string; a?: number; anchor?: 'middle' | 'start' | 'end'; w?: number }> = ({ x, y, size, children, col = C.ivory, a = 1, anchor = 'middle', w = 900 }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={w} fontSize={size} fill={col} opacity={a} textAnchor={anchor} dominantBaseline="middle" stroke={C.ink} strokeWidth={size * 0.16} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
const Chip: React.FC<{ x: number; y: number; text: string; size?: number; a?: number; col?: string }> = ({ x, y, text, size = 30, a = 1, col = C.brass2 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.7 + size * 1.4;
  return <g opacity={clamp(a)} transform={`translate(${x},${y}) scale(${0.85 + 0.15 * eob(a)})`}><rect x={-w / 2} y={-size * 0.9} width={w} height={size * 1.8} rx={size * 0.9} fill="rgba(6,16,20,0.88)" stroke={col} strokeWidth={3} />
    <text x={0} y={2} fontFamily={FONT} fontWeight={800} fontSize={size} fill={col} textAnchor="middle" dominantBaseline="middle" letterSpacing={1}>{text}</text></g>; };
const Stamp: React.FC<{ x: number; y: number; text: string; size: number; a: number; col?: string }> = ({ x, y, text, size, a, col = C.brass2 }) =>
  a <= 0 ? null : <g transform={`translate(${x},${y}) scale(${1.35 - 0.35 * eob(a)})`} opacity={clamp(a * 2)}><Txt x={0} y={0} size={size} col={col}>{text}</Txt></g>;

const Defs: React.FC = () => (<defs>
  <radialGradient id="bg" cx="50%" cy="45%" r="75%"><stop offset="0" stopColor={C.bg0} /><stop offset="1" stopColor={C.bg1} /></radialGradient>
  <radialGradient id="brass" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#fff1c4" /><stop offset="0.35" stopColor={C.brass2} /><stop offset="0.75" stopColor={C.brass} /><stop offset="1" stopColor="#6b4a17" /></radialGradient>
  <radialGradient id="copper" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#ffd2b0" /><stop offset="0.4" stopColor="#e08c55" /><stop offset="1" stopColor="#5a2a10" /></radialGradient>
  <radialGradient id="steel" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#f2fbff" /><stop offset="0.45" stopColor="#9fc3cf" /><stop offset="1" stopColor="#24434d" /></radialGradient>
  <radialGradient id="earth" cx="35%" cy="30%" r="75%"><stop offset="0" stopColor="#d9fff4" /><stop offset="0.45" stopColor={C.teal} /><stop offset="1" stopColor="#0f3a40" /></radialGradient>
  <radialGradient id="sun" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#fff6d8" /><stop offset="0.5" stopColor="#ffd66b" /><stop offset="0.85" stopColor="#e7962e" /><stop offset="1" stopColor="#b8641a" /></radialGradient>
  <radialGradient id="sunglow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="rgba(255,214,107,0.55)" /><stop offset="1" stopColor="rgba(255,214,107,0)" /></radialGradient>
  <radialGradient id="ring" cx="50%" cy="50%" r="50%"><stop offset="0.55" stopColor="rgba(244,234,210,0)" /><stop offset="0.68" stopColor="rgba(244,234,210,0.85)" /><stop offset="0.8" stopColor="rgba(241,207,122,0.25)" /><stop offset="1" stopColor="rgba(241,207,122,0)" /></radialGradient>
</defs>);

// background + lensed star field. bh = black hole screen position, re = Einstein radius in px (0 = no lens)
const Sky: React.FC<{ t: number; bh?: [number, number]; re?: number; dim?: number; drift?: number; cluster?: boolean }> = ({ t, bh, re = 0, dim = 1, drift = 6, cluster = false }) => {
  const out: React.ReactNode[] = [];
  (cluster ? STARS.concat(CLUSTER) : STARS).forEach((st, i) => {
    const x = i >= STARS.length ? st.x : ((st.x - t * drift * st.m * 0.3) % W + W) % W, y = st.y;
    if (!bh || re <= 0) { out.push(<circle key={i} cx={x} cy={y} r={st.m} fill={C.ivory} opacity={st.b * dim} />); return; }
    const dx = x - bh[0], dy = y - bh[1], b = Math.hypot(dx, dy) + 0.01, ux = dx / b, uy = dy / b;
    const root = Math.sqrt(b * b + 4 * re * re), tp = (b + root) / 2, tm = (b - root) / 2;
    [[tp, 1], [tm, 0.6]].forEach(([th, k], j) => {
      const ang = Math.atan2(uy, ux) * 180 / Math.PI + 90, stretch = clamp(Math.abs(th / b), 1, 9), amp = clamp(Math.abs(th * th / (b * b)), 0.3, 3);
      out.push(<ellipse key={i + '_' + j} cx={bh[0] + ux * th} cy={bh[1] + uy * th} rx={st.m * Math.min(stretch, 6) * 1.1} ry={st.m * 0.8} transform={`rotate(${ang} ${bh[0] + ux * th} ${bh[1] + uy * th})`} fill={C.ivory} opacity={clamp(st.b * dim * k * amp)} />);
    });
  });
  return <><rect x={0} y={0} width={W} height={H} fill="url(#bg)" />{out}</>;
};
// one bright background star seen through the lens: two arcs, or a full Einstein ring when aligned
const LensedStar: React.FC<{ sx: number; sy: number; bh: [number, number]; re: number; a?: number }> = ({ sx, sy, bh, re, a = 1 }) => {
  const dx = sx - bh[0], dy = sy - bh[1], b = Math.hypot(dx, dy) + 0.01, ang = Math.atan2(dy, dx); const root = Math.sqrt(b * b + 4 * re * re); const tp = (b + root) / 2, tm = (root - b) / 2;
  const arc = (r: number, a0: number, w: number, k: number) => { const x1 = bh[0] + Math.cos(a0 - w) * r, y1 = bh[1] + Math.sin(a0 - w) * r, x2 = bh[0] + Math.cos(a0 + w) * r, y2 = bh[1] + Math.sin(a0 + w) * r; return <path d={`M${x1} ${y1} A ${r} ${r} 0 ${w > Math.PI / 2 ? 1 : 0} 1 ${x2} ${y2}`} stroke={C.brass2} strokeWidth={6 * k} fill="none" strokeLinecap="round" opacity={a} style={{ filter: 'drop-shadow(0 0 8px #f1cf7a)' }} />; };
  if (b < re * 0.12) return <circle cx={bh[0]} cy={bh[1]} r={re} fill="none" stroke={C.brass2} strokeWidth={7} opacity={a} style={{ filter: 'drop-shadow(0 0 12px #f1cf7a)' }} />;
  const w = clamp(re / b * 0.9, 0.06, 2.6);
  return <g>{arc(tp, ang, w, 1)}{arc(tm, ang + Math.PI, w * 0.8, 0.7)}</g>; };
const BH: React.FC<{ x: number; y: number; r: number; t: number; a?: number }> = ({ x, y, r, t, a = 1 }) => a <= 0 ? null : (
  <g opacity={a}><circle cx={x} cy={y} r={r * 2.4} fill="url(#ring)" opacity={0.9} />
    <circle cx={x} cy={y} r={r} fill="#000" /><circle cx={x} cy={y} r={r * 1.18} fill="none" stroke={C.ivory} strokeWidth={2.5} opacity={0.7 + 0.2 * Math.sin(t * 3)} /></g>);
// spacetime warp grid: points pulled toward the black hole
const Grid: React.FC<{ bh: [number, number]; k: number; a?: number; step?: number; col?: string }> = ({ bh, k, a = 0.35, step = 80, col = C.copper }) => {
  if (a <= 0) return null; const paths: string[] = [];
  const warp = (x: number, y: number) => { const dx = bh[0] - x, dy = bh[1] - y, d = Math.hypot(dx, dy) + 1; const f = Math.min(k * 9000 / (d + 120), d * 0.85); return [x + dx / d * f, y + dy / d * f]; };
  for (let gx = -step; gx <= W + step; gx += step) { let p = ''; for (let gy = -step; gy <= H + step; gy += 20) { const [x, y] = warp(gx, gy); p += (p ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } paths.push(p); }
  for (let gy = -step; gy <= H + step; gy += step) { let p = ''; for (let gx = -step; gx <= W + step; gx += 20) { const [x, y] = warp(gx, gy); p += (p ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } paths.push(p); }
  return <g opacity={a}>{paths.map((p, i) => <path key={i} d={p} fill="none" stroke={col} strokeWidth={1.6} />)}</g>; };
const Planet: React.FC<{ x: number; y: number; r: number; fill?: string; ring?: boolean; label?: string; la?: number }> = ({ x, y, r, fill = 'url(#brass)', ring, label, la = 1 }) => (
  <g>{ring && <ellipse cx={x} cy={y} rx={r * 2.1} ry={r * 0.55} fill="none" stroke={C.brass2} strokeWidth={r * 0.18} opacity={0.85} transform={`rotate(-14 ${x} ${y})`} />}
    <circle cx={x} cy={y} r={r} fill={fill} stroke="#3a2a0e" strokeWidth={2} /><circle cx={x} cy={y} r={r * 0.62} fill="none" stroke="rgba(0,0,0,0.18)" strokeWidth={1.5} />
    {label && <Txt x={x} y={y + r + 30} size={24} a={la} w={800} col={C.brass2}>{label}</Txt>}</g>);
const Sun: React.FC<{ x: number; y: number; r: number; t: number; a?: number }> = ({ x, y, r, t, a = 1 }) => (
  <g opacity={a}><circle cx={x} cy={y} r={r * 2.6} fill="url(#sunglow)" />{Array.from({ length: 16 }, (_, i) => { const g = i / 16 * Math.PI * 2 + t * 0.1; return <line key={i} x1={x + Math.cos(g) * r * 1.15} y1={y + Math.sin(g) * r * 1.15} x2={x + Math.cos(g) * r * (1.45 + 0.08 * Math.sin(t * 2 + i))} y2={y + Math.sin(g) * r * (1.45 + 0.08 * Math.sin(t * 2 + i))} stroke={C.brass2} strokeWidth={r * 0.08} strokeLinecap="round" />; })}
    <circle cx={x} cy={y} r={r} fill="url(#sun)" stroke="#8a5a14" strokeWidth={3} /></g>);
const Orbit: React.FC<{ x: number; y: number; rx: number; ry?: number; rot?: number; a?: number; col?: string; dash?: boolean }> = ({ x, y, rx, ry, rot = 0, a = 0.7, col = C.brass, dash = true }) =>
  <ellipse cx={x} cy={y} rx={rx} ry={ry ?? rx} transform={`rotate(${rot} ${x} ${y})`} fill="none" stroke={col} strokeWidth={2.2} strokeDasharray={dash ? '10 8' : undefined} opacity={a} />;

// HUD: odometer YEAR (top-left) and the pull meter (top-right)
const Year: React.FC<{ v: string; a?: number }> = ({ v, a = 1 }) => a <= 0 ? null : (
  <g opacity={a} transform="translate(60,52)"><rect x={0} y={0} width={330} height={96} rx={16} fill="rgba(6,16,20,0.85)" stroke={C.brass} strokeWidth={4} />
    <text x={22} y={50} fontFamily={FONT} fontWeight={800} fontSize={26} fill={C.brass} dominantBaseline="middle">YEAR</text>
    {v.split('').map((ch, i) => <g key={i}><rect x={112 + i * 42} y={16} width={36} height={64} rx={6} fill={C.ivory} /><text x={130 + i * 42} y={50} fontFamily={FONT} fontWeight={900} fontSize={42} fill={C.ink} textAnchor="middle" dominantBaseline="middle">{ch}</text></g>)}</g>);
const Pull: React.FC<{ sun: number; bh: number; a?: number; bhText?: string }> = ({ sun, bh, a = 1, bhText }) => {
  if (a <= 0) return null; const L = (v: number) => clamp(Math.log10(1 + v * 9) / Math.log10(2500), 0.02, 1) * 300;
  return <g opacity={a} transform="translate(1440,52)"><rect x={0} y={0} width={420} height={150} rx={16} fill="rgba(6,16,20,0.85)" stroke={C.brass} strokeWidth={4} />
    <text x={210} y={26} fontFamily={FONT} fontWeight={800} fontSize={20} fill={C.brass} textAnchor="middle" dominantBaseline="middle">PULL ON THE PLANET</text>
    <text x={20} y={68} fontFamily={FONT} fontWeight={800} fontSize={22} fill={C.ivory} dominantBaseline="middle">SUN</text><rect x={100} y={56} width={L(sun)} height={24} rx={6} fill="url(#sun)" />
    <text x={20} y={114} fontFamily={FONT} fontWeight={800} fontSize={22} fill={C.ivory} dominantBaseline="middle">HOLE</text><rect x={100} y={102} width={L(bh)} height={24} rx={6} fill={C.red} />
    {bhText && <text x={400} y={116} fontFamily={FONT} fontWeight={900} fontSize={24} fill={C.ivory} textAnchor="end" dominantBaseline="middle">{bhText}</text>}</g>; };

// our bubble-diver mascot (cameo)
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; stretch?: number; tilt?: number }> = ({ x, y, s, t, wow = 0, stretch = 1, tilt = 0 }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.2) * 6}) rotate(${tilt + Math.sin(t * 1.2) * 3}) scale(${s / Math.sqrt(stretch)},${s * stretch})`}>
    <circle r={100} fill="rgba(160,230,255,0.12)" stroke="#e8fbff" strokeWidth={6} /><ellipse cx={-38} cy={-48} rx={26} ry={12} fill="rgba(255,255,255,0.45)" transform="rotate(-34 -38 -48)" />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill="#f7f4ff" /><rect x={-30} y={20} width={60} height={12} rx={6} fill="#ff5d8f" /><circle cy={-30} r={30} fill="#f7f4ff" /><rect x={-20} y={-42} width={40} height={22} rx={11} fill="#14122e" />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill="#e2e6f5" /><rect x={30} y={-2} width={18} height={50} rx={9} fill="#e2e6f5" /><rect x={-24} y={60} width={18} height={26} rx={8} fill="#3d4a8f" /><rect x={6} y={60} width={18} height={26} rx={8} fill="#3d4a8f" />
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill="#aab8d8" /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? C.brass2 : '#6a5a2a'} />
    {wow > 0 && <text x={130} y={-110} fontFamily={FONT} fontWeight={900} fontSize={90} fill={C.brass2} opacity={wow} stroke={C.ink} strokeWidth={12} paintOrder="stroke">!</text>}</g>);
const Comet: React.FC<{ x: number; y: number; ang: number; len: number; a?: number }> = ({ x, y, ang, len, a = 1 }) => (
  <g opacity={a} transform={`translate(${x},${y}) rotate(${ang})`}><path d={`M0 0 L${-len} ${-len * 0.06} L${-len} ${len * 0.06} Z`} fill="rgba(244,234,210,0.45)" /><circle r={5} fill={C.ivory} /></g>);
const Card: React.FC<{ x: number; y: number; w: number; h: number; a: number; title: string; n?: string; children?: React.ReactNode; col?: string }> = ({ x, y, w, h, a, title, n, children, col = C.brass }) => a <= 0 ? null : (
  <g transform={`translate(${x},${y}) scale(${eob(a)})`} opacity={clamp(a * 2)}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={26} fill="rgba(6,16,20,0.9)" stroke={col} strokeWidth={5} />
    {n && <Txt x={0} y={-h / 2 + 60} size={64} col={C.brass2}>{n}</Txt>}{children}<Txt x={0} y={h / 2 - 50} size={30} w={800}>{title}</Txt></g>);

// solar-system layout (display radii, not to scale)
const SYS = { cx: 960, cy: 560 };
const PL = [
  { n: 'MERCURY', r: 70, s: 8, f: 'url(#steel)' }, { n: 'VENUS', r: 105, s: 12, f: 'url(#brass)' }, { n: 'EARTH', r: 145, s: 13, f: 'url(#earth)' }, { n: 'MARS', r: 185, s: 10, f: 'url(#copper)' },
  { n: 'JUPITER', r: 260, s: 26, f: 'url(#brass)' }, { n: 'SATURN', r: 335, s: 21, f: 'url(#brass)', ring: true }, { n: 'URANUS', r: 410, s: 16, f: 'url(#steel)' }, { n: 'NEPTUNE', r: 480, s: 16, f: 'url(#earth)' },
];
const Orrery: React.FC<{ t: number; cx?: number; cy?: number; z?: number; skip?: string[]; labels?: number; tilt?: number; speed?: number; sunR?: number }> = ({ t, cx = SYS.cx, cy = SYS.cy, z = 1, skip = [], labels = 0, tilt = 0.42, speed = 1, sunR = 34 }) => (
  <g>{PL.map((p) => <Orbit key={p.n + 'o'} x={cx} y={cy} rx={p.r * z} ry={p.r * z * tilt} a={0.55} />)}<Sun x={cx} y={cy} r={sunR * z} t={t} />
    {PL.map((p, i) => { if (skip.includes(p.n)) return null; const g = t * speed * 0.6 / Math.pow(p.r / 100, 1.5) + i * 1.7; return <Planet key={p.n} x={cx + Math.cos(g) * p.r * z} y={cy + Math.sin(g) * p.r * z * tilt} r={p.s * Math.max(z, 0.6)} fill={p.f} ring={p.ring} label={labels > 0 ? p.n : undefined} la={labels} />; })}</g>);

// ---------- scenes ----------
const Hook: React.FC<SP> = ({ t, s, dur }) => {
  const zoom = ease(prog(t, s(3) - 0.3, 2.2));
  const bh: [number, number] = [lerp(1180, 1500, t / dur), lerp(430, 300, t / dur)];
  if (zoom < 1) return <g><Sky t={t} bh={bh} re={lerp(90, 40, zoom)} cluster /><BH x={bh[0]} y={bh[1]} r={lerp(26, 14, zoom)} t={t} a={fade(t, s(2), 1.2)} />
    <path d={`M0 ${H} L0 ${H - 120} Q 300 ${H - 190} 620 ${H - 140} T 1300 ${H - 160} T ${W} ${H - 120} L ${W} ${H} Z`} fill="#020708" opacity={1 - zoom} />
    <Diver x={300} y={H - 230} s={0.55} t={t} wow={prog(t, s(1), 0.3)} /><LensedStar sx={1330} sy={400} bh={bh} re={90} a={fade(t, s(0) + 0.5)} /><Chip x={bh[0]} y={bh[1] + 190} text="NOTHING IS THERE…?" a={fade(t, s(2)) * (1 - prog(t, s(3) - 0.5, 0.5))} /></g>;
  const k = prog(t, s(4), 6); const hx = lerp(1700, 1200, ease(k)), hy = lerp(150, 330, ease(k));
  const cards = [['1', 'WHICH PLANET GOES FIRST?'], ['2', 'THE EQUAL-PULL DISTANCE'], ['3', 'WHAT HAPPENS TO US']];
  const ca = (i: number) => pop(t, s(5 + i));
  return <g><Sky t={t} bh={[hx, hy]} re={40} /><Grid bh={[hx, hy]} k={1} a={0.22 * zoom} /><Orrery t={t} z={0.95} />
    <BH x={hx} y={hy} r={16} t={t} /><path d={`M${hx} ${hy} L ${SYS.cx} ${SYS.cy}`} stroke={C.red} strokeWidth={4} strokeDasharray="14 10" opacity={fade(t, s(4))} />
    <Chip x={hx} y={hy - 70} text="7 SUNS OF MASS · INVISIBLE" a={fade(t, s(3) + 0.5)} />
    {ca(0) > 0 && <rect x={0} y={0} width={W} height={H} fill="rgba(4,13,17,0.55)" opacity={ca(0)} />}
    {cards.map(([n, tt], i) => <Card key={n} x={420 + i * 540} y={560} w={480} h={420} a={ca(i)} title={tt} n={n}>
      {i === 0 && <Planet x={0} y={10} r={46} fill="url(#earth)" />}{i === 1 && <g><circle cx={-80} cy={10} r={36} fill="url(#sun)" /><circle cx={80} cy={10} r={24} fill="#000" stroke={C.ivory} strokeWidth={2} /><Txt x={0} y={10} size={52} col={C.brass2}>=</Txt></g>}
      {i === 2 && <Diver x={0} y={15} s={0.6} t={t} wow={1} />}</Card>)}</g>;
};

const Rules: React.FC<SP> = ({ t, s }) => {
  const ph = t < s(3) ? 0 : t < s(5) ? 1 : t < s(7) ? 2 : t < s(9) ? 3 : 4;
  const bh: [number, number] = [960, 470];
  return <g><Sky t={t} bh={ph === 0 ? [lerp(700, 1200, prog(t, 0, s(3))), 470] : bh} re={ph === 0 ? 55 : 30} dim={ph === 0 ? 1 : 0.6} />
    {ph === 0 && <g><Chip x={960} y={140} text="2022 · FIRST BLACK HOLE FOUND ALONE" size={34} a={fade(t, s(1))} /><Chip x={960} y={840} text="~5,000 LIGHT-YEARS AWAY" size={32} a={fade(t, s(2))} />
      <LensedStar sx={960} sy={470} bh={[lerp(700, 1220, prog(t, 0, s(3))), 485]} re={70} /><BH x={lerp(700, 1220, prog(t, 0, s(3)))} y={485} r={14} t={t} /><Chip x={960} y={700} text="A STAR'S LIGHT BENDS · HUBBLE SEES IT" size={26} a={fade(t, s(1) + 1.5)} /></g>}
    {ph === 1 && <g>{Array.from({ length: 7 }, (_, i) => <circle key={i} cx={560 + i * 70} cy={600 - Math.abs(i - 3) * 14} r={34 * pop(t, s(3) + i * 0.12)} fill="url(#sun)" />)}
      <Txt x={760} y={460} size={60} col={C.brass2} a={fade(t, s(3))}>7 SUNS OF MASS</Txt><Txt x={1360} y={460} size={52} a={fade(t, s(4))}>→ 40 km BALL</Txt>
      <BH x={1360} y={600} r={30 * pop(t, s(4))} t={t} /><Chip x={1360} y={720} text="ABOUT AS WIDE AS A CITY" size={28} a={fade(t, s(4) + 1)} /></g>}
    {ph === 2 && <g><BH x={960} y={470} r={60} t={t} /><Chip x={960} y={640} text="GIVES OFF NO LIGHT" size={36} a={fade(t, s(5))} />
      <Diver x={1450} y={560} s={0.6} t={t} wow={prog(t, s(5) + 0.5, 0.3)} /><Txt x={960} y={780} size={56} col={C.brass2} a={fade(t, s(6))}>50 km EVERY SECOND</Txt></g>}
    {ph === 3 && <g><Sun x={260} y={520} r={60} t={t} />{Array.from({ length: 11 }, (_, i) => <g key={i} opacity={fade(t, s(7) + i * 0.15, 0.3)}><line x1={330 + i * 130} y1={520} x2={330 + i * 130} y2={560} stroke={C.brass} strokeWidth={4} /><Planet x={330 + i * 130} y={520} r={i === 0 ? 12 : 0.1} fill="url(#earth)" /></g>)}
      <line x1={330} y1={560} x2={1630} y2={560} stroke={C.brass} strokeWidth={4} /><Txt x={980} y={650} size={46} a={fade(t, s(8))} col={C.brass2}>≈ 10 × EARTH–SUN DISTANCE · EVERY YEAR</Txt>
      <BH x={lerp(1700, 1640, prog(t, s(7), 4))} y={430} r={20} t={t} /></g>}
    {ph === 4 && <g><BH x={960} y={420} r={34} t={t} /><path d="M960 470 C 960 600, 640 620, 560 760" stroke={C.brass} strokeWidth={6} fill="none" opacity={fade(t, s(9))} /><path d="M960 470 C 960 600, 1280 620, 1360 760" stroke={C.copper} strokeWidth={6} fill="none" opacity={fade(t, s(9) + 0.4)} />
      <Chip x={560} y={810} text="ANSWER 1" a={fade(t, s(9) + 0.8)} /><Chip x={1360} y={810} text="ANSWER 2" col={C.copper} a={fade(t, s(9) + 1.1)} /><Txt x={960} y={720} size={110} col={C.brass2} a={pop(t, s(9) + 1.5)}>?</Txt></g>}
    <Year v="—" a={0} /></g>;
};

const Comets: React.FC<SP> = ({ t, s, dur }) => {
  const bh: [number, number] = [lerp(1880, 1700, t / dur), lerp(150, 190, t / dur)]; const r = rng(7);
  const cloud = Array.from({ length: 260 }, () => { const g = r() * Math.PI * 2, d = 330 + r() * 90; return [SYS.cx + Math.cos(g) * d * 1.25, SYS.cy + Math.sin(g) * d * 0.9, g, d] as number[]; });
  const nudge = fade(t, s(4), 3);
  return <g><Sky t={t} bh={bh} re={30} dim={0.7} /><Grid bh={bh} k={0.6} a={0.15} />
    {cloud.map(([x, y, g, d], i) => { const pick = i % 9 === 0; const k = pick ? ease(clamp((t - s(4) - (i % 5) * 0.8) / 7)) : 0; const px = lerp(x, SYS.cx, k * 0.85), py = lerp(y, SYS.cy, k * 0.85);
      return pick && k > 0 ? <Comet key={i} x={px} y={py} ang={Math.atan2(SYS.cy - y, SYS.cx - x) * 180 / Math.PI} len={40 + 60 * k} /> : <circle key={i} cx={x} cy={y} r={2.4} fill={C.ivory} opacity={0.55} />; })}
    <Sun x={SYS.cx} y={SYS.cy} r={14} t={t} /><Orbit x={SYS.cx} y={SYS.cy} rx={120} ry={60} a={0.6} />
    <Chip x={SYS.cx} y={SYS.cy + 110} text="ALL THE PLANETS" size={24} a={fade(t, s(2)) * (1 - prog(t, s(4), 0.5))} /><Chip x={SYS.cx} y={150} text="OORT CLOUD · ICY COMETS" a={fade(t, s(3))} />
    <BH x={bh[0]} y={bh[1]} r={12} t={t} /><Chip x={1560} y={300} text="~2,000 × EARTH–SUN DISTANCE" size={24} a={fade(t, s(1))} />
    {t > s(6) && <g opacity={fade(t, s(6))}>{Array.from({ length: 6 }, (_, i) => <Comet key={i} x={200 + i * 300 + (t - s(6)) * 30} y={700 + (i % 2) * 70} ang={-160} len={140} />)}<Chip x={960} y={860} text="MORE COMETS THAN USUAL" a={1} /></g>}
    <Year v={'-200'} a={1} /><Diver x={210} y={880} s={0.45} t={t} wow={prog(t, s(7), 0.3)} /></g>;
};

const Lens: React.FC<SP> = ({ t, s }) => {
  const bx = lerp(300, 1650, clamp((t - s(3)) / (s(6) - s(3))));
  const bh: [number, number] = t < s(3) ? [1500, 460] : [bx, 470];
  return <g><Sky t={t} bh={bh} re={t < s(3) ? 40 : 110} drift={2} cluster={t < s(3)} />
    {t >= s(3) && t < s(6) && <g><LensedStar sx={960} sy={470} bh={[bx, 470]} re={110} /><Chip x={960} y={300} text="A DISTANT STAR" size={26} a={fade(t, s(3))} /><BH x={bx} y={470} r={22} t={t} /><Chip x={960} y={680} text="ITS LIGHT BENDS INTO A RING" a={fade(t, s(4) + 0.5)} /></g>}
    {t < s(3) && <g><BH x={1500} y={460} r={16} t={t} /><Chip x={1500} y={560} text="~100 × EARTH–SUN DISTANCE" size={26} a={fade(t, s(1))} /><Chip x={1500} y={620} text="STILL INVISIBLE" size={26} a={fade(t, s(1) + 0.6)} /></g>}
    {t >= s(6) && <g opacity={fade(t, s(6))}><rect x={0} y={0} width={W} height={H} fill="rgba(4,13,17,0.5)" />
      <g transform="translate(520,640) rotate(-28)"><rect x={-180} y={-40} width={360} height={80} rx={14} fill="url(#brass)" stroke="#3a2a0e" strokeWidth={3} /><rect x={180} y={-52} width={40} height={104} rx={8} fill="url(#copper)" /><line x1={-60} y1={40} x2={-120} y2={260} stroke={C.brass} strokeWidth={14} /><line x1={-60} y1={40} x2={20} y2={260} stroke={C.brass} strokeWidth={14} /></g>
      <path d={`M 760 600 Q 1150 300 1700 220`} stroke={C.red} strokeWidth={5} strokeDasharray="16 10" fill="none" opacity={fade(t, s(7))} /><BH x={1700} y={220} r={20} t={t} />
      <Stamp x={1150} y={800} text="NO WAY TO STOP IT" size={70} a={prog(t, s(9), 0.4)} col={C.red} /></g>}
    <Year v={'-10'} /></g>;
};

const Neptune: React.FC<SP> = ({ t, s }) => {
  const nx0 = 1460, ny0 = 560; const yank = ease(prog(t, s(7), 3));
  const bh: [number, number] = [lerp(1900, 1560, ease(prog(t, 0, s(3)))), lerp(80, 300, ease(prog(t, 0, s(3))))];
  const nx = lerp(nx0, bh[0] + 80, yank), ny = lerp(ny0, bh[1] + 40, yank);
  const ratio = t < s(5) ? 0 : 250 * fade(t, s(5), 1.5);
  return <g><Sky t={t} bh={bh} re={50} dim={0.7} /><Grid bh={bh} k={1.2} a={0.25} />
    <g transform={`translate(${-300},0)`}><Orrery t={t} z={1} skip={['NEPTUNE']} /></g><Orbit x={660} y={SYS.cy} rx={800} ry={336} a={0.5} />
    <Planet x={nx} y={ny} r={26} fill="url(#earth)" label="NEPTUNE" />
    <BH x={bh[0]} y={bh[1]} r={20} t={t} />
    {t > s(4) && t < s(7) && <line x1={nx0} y1={ny0} x2={bh[0]} y2={bh[1]} stroke={C.brass2} strokeWidth={3} strokeDasharray="8 8" opacity={fade(t, s(4))} />}
    <Chip x={1450} y={680} text="30 × EARTH–SUN DISTANCE FROM THE SUN" size={22} a={fade(t, s(2)) * (1 - prog(t, s(4), 0.4))} />
    <Stamp x={1000} y={840} text="≈ 250 × STRONGER" size={64} a={prog(t, s(5) + 1.5, 0.4) * (1 - prog(t, s(7), 0.4))} col={C.red} />
    {t > s(8) && <g opacity={fade(t, s(8))}><path d={`M ${nx} ${ny} Q 1700 700 1880 820`} stroke={C.brass2} strokeWidth={4} strokeDasharray="10 8" fill="none" /><Chip x={1650} y={860} text="THROWN OUT?" a={1} />
      <circle cx={bh[0]} cy={bh[1]} r={110} fill="none" stroke={C.copper} strokeWidth={4} strokeDasharray="10 8" opacity={fade(t, s(9))} /><Chip x={1180} y={200} text="OR KIDNAPPED?" col={C.copper} a={fade(t, s(9))} /></g>}
    <Year v={'0'} /><Pull sun={1} bh={ratio} bhText={ratio > 1 ? `×${Math.round(ratio)}` : undefined} a={fade(t, s(4))} /></g>;
};

const Giants: React.FC<SP> = ({ t, s, dur }) => {
  const yr = t < s(2) ? '1' : t < s(8) ? '2' : '2.4';
  const bh: [number, number] = [lerp(1500, 1180, t / dur), lerp(250, 380, t / dur)];
  const st = ease(prog(t, s(4), 3));
  const jup = t >= s(8);
  return <g><Sky t={t} bh={bh} re={45} dim={0.7} /><Grid bh={bh} k={1.3} a={0.25} />
    {!jup && <g>{PL.slice(4, 7).map((p, i) => <Orbit key={p.n} x={SYS.cx - 200} y={SYS.cy} rx={p.r * 1.3 * (1 + st * 0.25 * (i + 1) / 3)} ry={p.r * 1.3 * 0.42 * (1 - st * 0.35)} rot={st * 12 * (i + 1)} a={0.65} col={st > 0 ? C.copper : C.brass} />)}
      <Sun x={SYS.cx - 200} y={SYS.cy} r={30} t={t} />
      <Planet x={SYS.cx - 200 + 410 * 1.3 * Math.cos(t * 0.2 + 1)} y={SYS.cy + 410 * 1.3 * 0.42 * Math.sin(t * 0.2 + 1)} r={18} fill="url(#steel)" label="URANUS" la={fade(t, s(0))} />
      <Planet x={SYS.cx - 200 + 335 * 1.3 * Math.cos(t * 0.3 + 3.6)} y={SYS.cy + 335 * 1.3 * 0.42 * Math.sin(t * 0.3 + 3.6)} r={22} ring label="SATURN" la={fade(t, s(1))} />
      <Chip x={700} y={870} text="ORBITS STRETCHED INTO OVALS" a={fade(t, s(4)) * (1 - prog(t, s(8), 0.4))} />
      {t > s(6) && Array.from({ length: 14 }, (_, i) => { const r = rng(i + 3); const g = r() * 6.28; const d = 200 + (t - s(6)) * (90 + r() * 80); return <circle key={i} cx={SYS.cx - 200 + Math.cos(g) * d} cy={SYS.cy + Math.sin(g) * d * 0.6} r={4} fill={C.ivory} opacity={0.8} />; })}</g>}
    {jup && <g><Planet x={lerp(760, 700, prog(t, s(8), 4))} y={600} r={130 * pop(t, s(8))} fill="url(#brass)" /><Chip x={760} y={800} text="JUPITER · BIGGEST PLANET" a={fade(t, s(8) + 0.3)} />
      <Stamp x={760} y={330} text="≈ 190 × STRONGER" size={60} a={prog(t, s(9) + 1.5, 0.4)} col={C.red} />
      {t > s(10) && <g opacity={fade(t, s(10))}><path d="M 760 600 Q 300 500 -100 200" stroke={C.brass2} strokeWidth={5} strokeDasharray="12 10" fill="none" /><Chip x={360} y={420} text="LIKE A PEBBLE" a={1} /></g>}</g>}
    <BH x={bh[0]} y={bh[1]} r={20} t={t} /><Year v={yr} /><Pull sun={1} bh={jup ? 190 * fade(t, s(9), 1.5) : 60 * st} bhText={jup && t > s(9) + 1 ? '×190' : undefined} a={1} />
    <Diver x={1700} y={880} s={0.45} t={t} wow={prog(t, s(12), 0.3)} /></g>;
};

const Earth: React.FC<SP> = ({ t, s }) => {
  const ex = 760, ey = 560; const bh: [number, number] = [lerp(1700, 1340, ease(prog(t, 0, s(3)))), lerp(300, 420, ease(prog(t, 0, s(3))))];
  const ring = 560; const eq = fade(t, s(3), 1.5); const stretch = ease(prog(t, s(6), 3));
  const g = t * 0.35; const orx = 300 * (1 + stretch * 0.35), ory = 300 * (1 - stretch * 0.3);
  const px = 420 + Math.cos(g) * orx, py = ey + Math.sin(g) * ory;
  return <g><Sky t={t} bh={bh} re={45} /><Grid bh={bh} k={1} a={0.2} />
    {t < s(6) ? <g><Planet x={ex} y={ey} r={40} fill="url(#earth)" label="EARTH" /><circle cx={ex} cy={ey} r={ring * eq} fill="none" stroke={C.brass2} strokeWidth={3} strokeDasharray="12 10" opacity={eq} />
      <line x1={ex} y1={ey} x2={ex + ring} y2={ey} stroke={C.brass2} strokeWidth={3} opacity={eq} /><Txt x={ex + ring / 2} y={ey - 30} size={36} col={C.brass2} a={eq}>2.65 × EARTH–SUN</Txt>
      <Sun x={ex - 300} y={ey} r={36} t={t} /><Chip x={ex - 300} y={ey + 80} text="1 ×" size={24} a={eq} /></g>
      : <g><Orbit x={420} y={ey} rx={300} ry={300} a={0.35 * (1 - stretch)} /><Orbit x={420} y={ey} rx={orx} ry={ory} a={0.8} col={C.copper} /><Sun x={420} y={ey} r={40} t={t} /><Planet x={px} y={py} r={22} fill="url(#earth)" />
        <Txt x={1080} y={760} size={46} a={fade(t, s(7))} col="#ff9a6a">WARM MONTHS</Txt><Txt x={1080} y={840} size={46} a={fade(t, s(8))} col={C.teal}>FREEZING MONTHS</Txt>
        <Chip x={1080} y={660} text="365 DAYS? NOT ANYMORE" a={fade(t, s(10))} /></g>}
    <BH x={bh[0]} y={bh[1]} r={20} t={t} /><Year v={'2.6'} /><Pull sun={1} bh={t < s(3) ? 0.3 : 1 * eq + 0.3 * (1 - eq)} bhText={t > s(3) + 1 ? '= SUN' : undefined} />
    <Diver x={1700} y={900} s={0.45} t={t} wow={prog(t, s(4), 0.3)} /></g>;
};

const SunScene: React.FC<SP> = ({ t, s }) => {
  const sx = 860, sy = 560; const tear = t >= s(3) && t < s(5); const drag = ease(prog(t, s(5), 4));
  const bhx = t < s(5) ? lerp(1500, 1250, prog(t, 0, 6)) : lerp(1250, 1450, prog(t, s(5), 6));
  return <g><Sky t={t} bh={[bhx, 360]} re={45} /><Grid bh={[bhx, 360]} k={1.2} a={0.2} />
    <Sun x={sx + drag * 160} y={sy - drag * 60} r={140} t={t} />
    {t > s(1) && t < s(5) && <g><circle cx={sx} cy={sy} r={360} fill="none" stroke={C.red} strokeWidth={4} strokeDasharray="14 10" opacity={fade(t, s(1))} /><Chip x={sx} y={150} text="1.3 MILLION km ≈ 2 SUN WIDTHS" a={fade(t, s(1) + 0.4)} /></g>}
    {tear && <path d={`M ${sx + 120} ${sy - 50} Q ${sx + 380} ${sy - 300} ${bhx} 360`} stroke="url(#sun)" strokeWidth={46 * fade(t, s(3) + 0.5)} fill="none" strokeLinecap="round" opacity={0.9} />}
    {t > s(4) && t < s(5) && <Chip x={1450} y={760} text="MOST PATHS MISS BY FAR MORE" a={fade(t, s(4))} />}
    {t >= s(5) && <g opacity={fade(t, s(5))}>{[0, 1, 2].map((i) => <Planet key={i} x={sx + drag * 160 + Math.cos(t * 0.6 + i * 2.1) * (230 + i * 60)} y={sy - drag * 60 + Math.sin(t * 0.6 + i * 2.1) * (100 + i * 30)} r={12} fill={i === 1 ? 'url(#earth)' : 'url(#brass)'} />)}
      <path d={`M ${sx} ${sy} L ${sx + 220} ${sy - 80}`} stroke={C.brass2} strokeWidth={6} markerEnd="" /><Chip x={1350} y={800} text="THE SUN GETS DRAGGED" a={fade(t, s(5) + 0.5)} /></g>}
    <BH x={bhx} y={360} r={22} t={t} /><Year v={'2.8'} /></g>;
};

const You: React.FC<SP> = ({ t, s }) => {
  const k = ease(prog(t, s(1), 6)); const st = 1 + 2.6 * ease(prog(t, s(2), 4));
  return <g><Sky t={t} bh={[1500, 540]} re={160} drift={1} /><Grid bh={[1500, 540]} k={2.5} a={0.3} />
    <BH x={1500} y={540} r={70} t={t} /><Chip x={1500} y={700} text="40 km · POINT OF NO RETURN" size={24} a={fade(t, s(4))} />
    <line x1={lerp(500, 900, k)} y1={860} x2={1500} y2={860} stroke={C.brass2} strokeWidth={3} strokeDasharray="10 8" opacity={fade(t, s(1))} /><Chip x={lerp(700, 1150, k)} y={910} text="~1,500 km" a={fade(t, s(1))} />
    <Diver x={lerp(450, 900, k)} y={540} s={0.9} t={t} stretch={st} tilt={-90 * ease(prog(t, s(2), 2))} wow={prog(t, 0.6, 0.3)} />
    <Stamp x={700} y={200} text="SPAGHETTIFICATION" size={78} a={prog(t, s(3), 0.4)} /></g>;
};

const Versions: React.FC<SP> = ({ t, s }) => {
  const v2 = t >= s(5) && t < s(7), v3 = t >= s(7);
  return <g><Sky t={t} dim={0.6} />
    {t < s(5) && <g><Chip x={960} y={120} text="VERSION 1 · KIDNAPPED" size={36} a={fade(t, s(2))} /><Chip x={960} y={200} text="PAVLÍK & SHORE · 2021 · ASTRONOMY & ASTROPHYSICS" size={24} a={fade(t, s(3))} />
      <BH x={960} y={580} r={36} t={t} /><Grid bh={[960, 580]} k={1} a={0.2} />{[150, 230, 320].map((r, i) => <g key={i} opacity={fade(t, s(3) + 1 + i * 0.5)}><Orbit x={960} y={580} rx={r} ry={r * 0.5} col={C.copper} a={0.7} /><Planet x={960 + Math.cos(t * (0.9 - i * 0.2) + i * 2) * r} y={580 + Math.sin(t * (0.9 - i * 0.2) + i * 2) * r * 0.5} r={12 + i * 6} fill={i === 0 ? 'url(#earth)' : 'url(#brass)'} /></g>)}
      <Chip x={960} y={860} text="A NEW, DARK PLANETARY SYSTEM" a={fade(t, s(4))} /></g>}
    {v2 && <g><Chip x={960} y={120} text="VERSION 2 · FLUNG INTO SPACE" size={36} a={fade(t, s(5))} /><Sun x={960} y={560} r={40} t={t} />
      {Array.from({ length: 6 }, (_, i) => { const g = i / 6 * 6.28 + 0.4, d = 120 + (t - s(5)) * 70; return <g key={i}><line x1={960 + Math.cos(g) * 120} y1={560 + Math.sin(g) * 120} x2={960 + Math.cos(g) * d} y2={560 + Math.sin(g) * d} stroke={C.brass} strokeWidth={2} strokeDasharray="6 8" /><Planet x={960 + Math.cos(g) * d} y={560 + Math.sin(g) * d} r={14} fill={i === 2 ? 'url(#earth)' : 'url(#steel)'} /></g>; })}
      <Chip x={960} y={860} text="ROGUE PLANETS · NO SUN · FROZEN" a={fade(t, s(5) + 1.5)} /></g>}
    {v3 && <g>{t < s(8) ? <g><Chip x={960} y={120} text="OR… THEY BARELY NOTICE" size={36} a={fade(t, s(7))} /><Orrery t={t} z={0.9} /><BH x={1800} y={160} r={14} t={t} /></g>
      : <g><Chip x={960} y={120} text="IT ALL DEPENDS ON THE PATH" size={36} a={fade(t, s(8))} /><Sun x={960} y={600} r={40} t={t} />
        {[-1, 0, 1].map((k, i) => <g key={i} opacity={fade(t, s(8) + 0.3 + i * 0.4)}><path d={`M ${960 + k * 380} 120 Q ${960 + k * 260} 600 ${960 + k * 380} 1000`} stroke={[C.copper, C.red, C.brass2][i]} strokeWidth={5} strokeDasharray="14 10" fill="none" />
          <Chip x={960 + k * 560} y={380} text={['KIDNAPPED', 'TORN APART', 'BARELY NOTICE'][i]} size={26} col={[C.copper, C.red, C.brass2][i]} a={1} /></g>)}</g>}</g>}
    <Txt x={960} y={1000} size={0} a={0}>.</Txt></g>;
};

const Real: React.FC<SP> = ({ t, s }) => {
  const L = (ly: number) => 300 + ly / 5000 * 1350;
  return <g><Sky t={t} dim={0.7} /><line x1={300} y1={560} x2={1650} y2={560} stroke={C.brass} strokeWidth={4} />
    <Planet x={300} y={560} r={22} fill="url(#earth)" label="US" />
    <g opacity={fade(t, s(1))}><BH x={L(1560)} y={560} r={16} t={t} /><Chip x={L(1560)} y={460} text="NEAREST KNOWN · ~1,500 LIGHT-YEARS" size={24} a={1} /></g>
    <g opacity={fade(t, s(1) + 1)}><BH x={L(5000)} y={560} r={16} t={t} /><Chip x={L(5000) - 120} y={660} text="THE LONE ONE · ~5,000 LY" size={24} a={1} /></g>
    <Stamp x={960} y={820} text="NOTHING IS HEADING OUR WAY" size={56} a={prog(t, s(2) + 2, 0.4)} col={C.teal} /><Diver x={1650} y={850} s={0.45} t={t} /></g>;
};

const End: React.FC<SP> = ({ t, s }) => {
  const recap = ['FIRST WARNING: COMETS, 200 YEARS EARLY', 'NEPTUNE GOES FIRST', 'EQUAL PULL AT 2.65 × EARTH–SUN'];
  if (t < s(3)) return <g><Sky t={t} dim={0.6} />{recap.map((r, i) => <g key={i} opacity={fade(t, s(1 + i) - 0.2)}><rect x={430} y={330 + i * 150} width={1060} height={110} rx={22} fill="rgba(6,16,20,0.9)" stroke={C.brass} strokeWidth={4} />
      <path d={`M 480 ${385 + i * 150} l 22 22 l 40 -44`} stroke={C.teal} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" /><Txt x={1000} y={387 + i * 150} size={36} w={800}>{r}</Txt></g>)}</g>;
  return <g><Sky t={t} dim={0.6} />
    <Card x={620} y={520} w={520} h={560} a={pop(t, s(4))} title="KIDNAPPED" n="A"><BH x={0} y={20} r={40} t={t} /><Orbit x={0} y={20} rx={120} ry={60} col={C.copper} /><Planet x={Math.cos(t) * 120} y={20 + Math.sin(t) * 60} r={16} fill="url(#earth)" /></Card>
    <Card x={1300} y={520} w={520} h={560} a={pop(t, s(4) + 0.4)} title="ROGUE PLANET" n="B" col={C.copper}><Planet x={(t * 30) % 200 - 100} y={20} r={40} fill="url(#earth)" /><line x1={-200} y1={20} x2={(t * 30) % 200 - 140} y2={20} stroke={C.brass} strokeDasharray="6 8" strokeWidth={3} /></Card>
    {t > s(7) && <g opacity={fade(t, s(7))}><Sun x={1700} y={870} r={50} t={t} /><Chip x={1400} y={870} text="NEXT: WE FELL INTO THE SUN" size={26} a={1} /></g>}</g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, comets: Comets, lens: Lens, neptune: Neptune, giants: Giants, earth: Earth, sun: SunScene, you: You, versions: Versions, real: Real, end: End };
const TITLES: Record<string, string> = { comets: '200 YEARS BEFORE', lens: '10 YEARS BEFORE', neptune: 'NEPTUNE', giants: 'THE GIANT PLANETS', earth: 'EARTH', sun: 'THE SUN', you: 'IF YOU FELL IN', versions: 'TWO VERSIONS', real: 'SHOULD WE WORRY?', end: 'YOUR TURN' };

const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; title?: string }> = ({ comp: Comp, s, dur, title }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const fin = clamp(1 - t / 0.35), fout = clamp(1 - (dur - t) / 0.35);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Comp t={t} s={s} dur={dur} />
    {title && t < 3 && <g opacity={fade(t, 0.2, 0.4) * (1 - prog(t, 2.5, 0.5))}><Txt x={960} y={H - 230} size={44} col={C.brass2}>{title}</Txt></g>}
    {Math.max(fin, fout) > 0 && <rect x={0} y={0} width={W} height={H} fill="#020708" opacity={Math.max(fin, fout) * 0.9} />}</svg></AbsoluteFill>;
};

export const BlackHole: React.FC<BlackHoleProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.bg1 }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}><SceneView comp={Comp} s={s} dur={sc.dur} title={TITLES[sc.key]} /></Sequence>; })}
    <Captions words={words} hot={/\d|BLACK|HOLE|SUN|SUNS|NEPTUNE|JUPITER|SATURN|URANUS|EARTH|COMETS?|PULL|KIDNAPS?|ROGUE|VERSION|SPAGHETTIFICATION|STRONGER|^A$|^B$/} accent={C.brass2} bottom={60} size={68} />
  </AbsoluteFill>;
};

// thumbnail hero art (SCIENCE ALERT frame is added on top by pipelines/blackhole_long/thumb_alert.js)
export const BlackHoleThumbArt: React.FC = () => {
  const bh: [number, number] = [1340, 380];
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Sky t={0} bh={bh} re={150} cluster />
    <Grid bh={bh} k={1.6} a={0.28} /><LensedStar sx={1300} sy={420} bh={bh} re={150} /><BH x={bh[0]} y={bh[1]} r={70} t={0.5} />
    <Orbit x={1000} y={690} rx={330} ry={110} a={0.6} col={C.copper} /><Sun x={1000} y={690} r={46} t={0} /><Planet x={1300} y={740} r={22} fill="url(#earth)" />
    <path d="M 1300 740 Q 1400 600 1340 470" stroke={C.red} strokeWidth={6} strokeDasharray="14 10" fill="none" />
    <Diver x={1600} y={650} s={0.55} t={0.4} wow={1} /></svg></AbsoluteFill>;
};
