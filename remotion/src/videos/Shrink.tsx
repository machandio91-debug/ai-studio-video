// What If Earth Shrank Every Day and Couldn't Stop? – BLUEPRINT look (original).
// Prussian-blue drafting paper, white technical line-art, safety-orange accents, dimension arrows,
// an engineering TITLE BLOCK HUD that computes radius / gravity / air from the day number (R = 0.99^day),
// new "sheets" slide onto the desk at every chapter.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type ShrinkProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080;
const C = { p0: '#0f4687', p1: '#0a2f5f', desk: '#06152a', line: '#eaf3ff', faint: 'rgba(234,243,255,0.35)', org: '#ff8a2a', yel: '#ffd84a', red: '#ff5a4a', cyan: '#7fe0ff', ink: '#05172e' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eout = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };
const R = (day: number) => Math.pow(0.99, day);
const hash = (x: number) => { const v = Math.sin(x) * 43758.5453; return v - Math.floor(v); };
const fmt = (x: number) => Math.round(x).toLocaleString('en-US');

// ---------- primitives ----------
const Txt: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; col?: string; a?: number; anchor?: 'middle' | 'start' | 'end'; w?: number }> = ({ x, y, size, children, col = C.line, a = 1, anchor = 'middle', w = 800 }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={w} fontSize={size} fill={col} opacity={clamp(a)} textAnchor={anchor} dominantBaseline="middle" letterSpacing={size > 40 ? 2 : 1}>{children}</text>;
// callout tag: rectangle with corner ticks (drafting style)
const Tag: React.FC<{ x: number; y: number; text: string; size?: number; a?: number; col?: string }> = ({ x, y, text, size = 30, a = 1, col = C.line }) => {
  if (a <= 0) return null; const w = text.length * size * 0.68 + size * 1.4, h = size * 1.7;
  return <g opacity={clamp(a)} transform={`translate(${x},${y}) scale(${0.85 + 0.15 * eob(a)})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="rgba(6,24,52,0.85)" stroke={col} strokeWidth={3} />
    {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => <path key={i} d={`M ${sx * (w / 2 + 10)} ${sy * (h / 2 - 8)} L ${sx * (w / 2 + 10)} ${sy * (h / 2 + 10)} L ${sx * (w / 2 - 8)} ${sy * (h / 2 + 10)}`} stroke={col} strokeWidth={3} fill="none" />)}
    <text x={0} y={2} fontFamily={FONT} fontWeight={800} fontSize={size} fill={col} textAnchor="middle" dominantBaseline="middle" letterSpacing={1}>{text}</text></g>; };
// dimension line with arrow heads + label
const Dim: React.FC<{ x1: number; y1: number; x2: number; y2: number; label: string; a?: number; col?: string; size?: number; off?: number }> = ({ x1, y1, x2, y2, label, a = 1, col = C.org, size = 30, off = -26 }) => {
  if (a <= 0) return null; const ang = Math.atan2(y2 - y1, x2 - x1); const L = Math.hypot(x2 - x1, y2 - y1) * clamp(a * 1.5);
  const ex = x1 + Math.cos(ang) * L, ey = y1 + Math.sin(ang) * L; const hd = (x: number, y: number, d: number) => `M ${x} ${y} L ${x - Math.cos(ang + d) * 18} ${y - Math.sin(ang + d) * 18} M ${x} ${y} L ${x - Math.cos(ang - d) * 18} ${y - Math.sin(ang - d) * 18}`;
  const mx = (x1 + x2) / 2 - Math.sin(ang) * off, my = (y1 + y2) / 2 + Math.cos(ang) * off; const deg = (ang * 180) / Math.PI; const up = deg > 90 || deg < -90 ? deg + 180 : deg;
  return <g opacity={clamp(a * 2)}><line x1={x1} y1={y1} x2={ex} y2={ey} stroke={col} strokeWidth={3} />
    <path d={hd(ex, ey, 0.4)} stroke={col} strokeWidth={3} fill="none" /><path d={`M ${x1} ${y1} L ${x1 + Math.cos(ang + 0.4) * 18} ${y1 + Math.sin(ang + 0.4) * 18} M ${x1} ${y1} L ${x1 + Math.cos(ang - 0.4) * 18} ${y1 + Math.sin(ang - 0.4) * 18}`} stroke={col} strokeWidth={3} fill="none" />
    <g transform={`translate(${mx},${my}) rotate(${up})`}><text fontFamily={FONT} fontWeight={800} fontSize={size} fill={col} textAnchor="middle" dominantBaseline="middle" opacity={clamp(a * 2 - 0.8)} stroke={C.p1} strokeWidth={8} paintOrder="stroke">{label}</text></g></g>; };

const Paper: React.FC<{ t: number }> = ({ t }) => (<g>
  <rect width={W} height={H} fill="url(#paper)" />
  {Array.from({ length: 49 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1={0} x2={i * 40} y2={H} stroke="#fff" strokeOpacity={i % 5 ? 0.06 : 0.13} strokeWidth={i % 5 ? 1 : 2} />)}
  {Array.from({ length: 28 }, (_, i) => <line key={`h${i}`} x1={0} y1={i * 40} x2={W} y2={i * 40} stroke="#fff" strokeOpacity={i % 5 ? 0.06 : 0.13} strokeWidth={i % 5 ? 1 : 2} />)}
  <rect x={26} y={26} width={W - 52} height={H - 52} fill="none" stroke={C.faint} strokeWidth={3} /><rect x={38} y={38} width={W - 76} height={H - 76} fill="none" stroke={C.faint} strokeWidth={1.5} />
  <rect width={W} height={H} fill="url(#vig)" opacity={0.7 + 0.05 * Math.sin(t)} /></g>);

const Defs: React.FC = () => (<defs>
  <radialGradient id="paper" cx="45%" cy="40%" r="80%"><stop offset="0" stopColor={C.p0} /><stop offset="1" stopColor={C.p1} /></radialGradient>
  <radialGradient id="vig" cx="50%" cy="45%" r="75%"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} /></radialGradient>
  <pattern id="hatch" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1={0} y1={0} x2={0} y2={14} stroke={C.line} strokeOpacity={0.28} strokeWidth={3} /></pattern>
  <pattern id="hatchO" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1={0} y1={0} x2={0} y2={14} stroke={C.org} strokeOpacity={0.45} strokeWidth={3} /></pattern>
</defs>);

// engineering title block HUD (top right): everything follows from the day number
const TitleBlock: React.FC<{ day: number; a?: number }> = ({ day, a = 1 }) => {
  if (a <= 0) return null; const r = R(day); const rows: [string, string][] = [['RADIUS', r * 6371 >= 100 ? `${fmt(r * 6371)} km` : r * 6371 >= 0.1 ? `${(r * 6371).toFixed(1)} km` : `${(r * 6.371e6).toPrecision(2)} m`], ['GRAVITY', `${r >= 0.1 ? Math.round(r * 100) : r >= 0.01 ? (r * 100).toFixed(1) : (r * 100).toPrecision(2)} %`], ['AIR', r * r >= 0.1 ? `${(r * r).toFixed(2)} atm` : r * r >= 0.001 ? `${(r * r).toFixed(3)} atm` : '≈ 0 atm']];
  return <g opacity={clamp(a)} transform="translate(1440,58)">
    <rect width={430} height={222} fill="rgba(6,24,52,0.9)" stroke={C.line} strokeWidth={3} /><line x1={0} y1={84} x2={430} y2={84} stroke={C.line} strokeWidth={3} />
    <text x={20} y={44} fontFamily={FONT} fontWeight={800} fontSize={26} fill={C.faint} dominantBaseline="middle">DAY</text>
    <text x={410} y={46} fontFamily={FONT} fontWeight={900} fontSize={64} fill={C.yel} textAnchor="end" dominantBaseline="middle">{Math.floor(day)}</text>
    {rows.map(([k, v], i) => <g key={k}><line x1={0} y1={84 + (i + 1) * 46} x2={430} y2={84 + (i + 1) * 46} stroke={C.faint} strokeWidth={1.5} />
      <text x={20} y={107 + i * 46} fontFamily={FONT} fontWeight={700} fontSize={22} fill={C.faint} dominantBaseline="middle">{k}</text>
      <text x={410} y={108 + i * 46} fontFamily={FONT} fontWeight={800} fontSize={28} fill={i === 2 && r * r < 0.34 ? C.red : C.line} textAnchor="end" dominantBaseline="middle">{v}</text></g>)}</g>; };

// line-art Earth: outline, latitude/longitude, simple continents, hatched core cut-away optional
const Earth: React.FC<{ x: number; y: number; r: number; t: number; a?: number; ghost?: boolean; cut?: boolean; col?: string; id?: string }> = ({ x, y, r, t, a = 1, ghost, cut, col = C.line, id = 'e' }) => {
  if (a <= 0 || r <= 0.5) return null; const sw = Math.max(1.5, Math.min(4, r / 40));
  if (ghost) return <circle cx={x} cy={y} r={r} fill="none" stroke={col} strokeOpacity={0.45 * a} strokeWidth={sw} strokeDasharray="14 10" />;
  const sp = (t * 12) % 360;
  return <g opacity={clamp(a)} transform={`translate(${x},${y})`}>
    <circle r={r} fill="rgba(127,224,255,0.07)" /><clipPath id={`cl-${id}`}><circle r={r} /></clipPath>
    <g clipPath={`url(#cl-${id})`} stroke={col} strokeWidth={sw * 0.6} fill="none" strokeOpacity={0.55}>
      {[-0.6, -0.3, 0, 0.3, 0.6].map((k) => <ellipse key={k} cx={0} cy={k * r} rx={r * Math.sqrt(1 - k * k)} ry={r * 0.08} />)}
      {[0, 1, 2].map((k) => <ellipse key={`m${k}`} cx={0} cy={0} rx={Math.abs(Math.cos(((sp + k * 60) * Math.PI) / 180)) * r} ry={r} />)}
      <g strokeOpacity={1} strokeWidth={sw} transform={`translate(${Math.sin(t * 0.2) * r * 0.1},0)`}>
        <path d={`M ${-r * 0.55} ${-r * 0.45} q ${r * 0.25} ${-r * 0.2} ${r * 0.45} ${-r * 0.05} q ${r * 0.1} ${r * 0.3} ${-r * 0.1} ${r * 0.45} q ${-r * 0.1} ${r * 0.35} ${-r * 0.25} ${r * 0.45} q ${-r * 0.2} ${-r * 0.4} ${-r * 0.1} ${-r * 0.85} Z`} fill="url(#hatch)" />
        <path d={`M ${r * 0.1} ${-r * 0.2} q ${r * 0.35} ${-r * 0.15} ${r * 0.55} ${r * 0.1} q ${-r * 0.05} ${r * 0.3} ${-r * 0.2} ${r * 0.35} q ${-r * 0.05} ${r * 0.3} ${-r * 0.2} ${r * 0.35} q ${-r * 0.2} ${-r * 0.3} ${-r * 0.15} ${-r * 0.8} Z`} fill="url(#hatch)" /></g>
      {cut && <path d={`M 0 0 L ${r} 0 A ${r} ${r} 0 0 0 0 ${-r} Z`} fill={C.p1} stroke={col} strokeOpacity={1} strokeWidth={sw} />}
      {cut && [0.55, 0.35, 0.18].map((k, i) => <path key={k} d={`M ${k * r} 0 A ${k * r} ${k * r} 0 0 0 0 ${-k * r}`} stroke={i === 2 ? C.org : col} strokeOpacity={1} strokeWidth={sw} />)}
    </g><circle r={r} fill="none" stroke={col} strokeWidth={sw * 1.3} /></g>; };
const Body: React.FC<{ x: number; y: number; r: number; col: string; label?: string; a?: number; dash?: boolean; hatch?: string }> = ({ x, y, r, col, label, a = 1, dash, hatch }) => a <= 0 ? null : (
  <g opacity={clamp(a)}><circle cx={x} cy={y} r={r} fill={hatch ? `url(#${hatch})` : 'none'} stroke={col} strokeWidth={4} strokeDasharray={dash ? '12 9' : undefined} />
    {label && <Txt x={x} y={y + r + 34} size={28} col={col}>{label}</Txt>}</g>);
// little drafting figure (person) – feet at (x,y)
const Person: React.FC<{ x: number; y: number; h: number; col?: string; arms?: number }> = ({ x, y, h, col = C.line, arms = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${h / 100})`} stroke={col} strokeWidth={6} fill="none" strokeLinecap="round">
    <circle cx={0} cy={-88} r={12} /><line x1={0} y1={-76} x2={0} y2={-40} /><line x1={0} y1={-40} x2={-12} y2={0} /><line x1={0} y1={-40} x2={12} y2={0} />
    <line x1={0} y1={-68} x2={-20} y2={-50 - arms * 40} /><line x1={0} y1={-68} x2={20} y2={-50 - arms * 40} /></g>);
// our bubble-diver mascot (cameo)
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; tilt?: number }> = ({ x, y, s, t, wow = 0, tilt = 0 }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.2) * 6}) rotate(${tilt + Math.sin(t * 1.2) * 3}) scale(${s})`}>
    <circle r={100} fill="rgba(160,230,255,0.15)" stroke="#e8fbff" strokeWidth={6} /><ellipse cx={-38} cy={-48} rx={26} ry={12} fill="rgba(255,255,255,0.45)" transform="rotate(-34 -38 -48)" />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill="#f7f4ff" /><rect x={-30} y={20} width={60} height={12} rx={6} fill="#ff5d8f" /><circle cy={-30} r={30} fill="#f7f4ff" /><rect x={-20} y={-42} width={40} height={22} rx={11} fill="#14122e" />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill="#e2e6f5" /><rect x={30} y={-2} width={18} height={50} rx={9} fill="#e2e6f5" /><rect x={-24} y={60} width={18} height={26} rx={8} fill="#3d4a8f" /><rect x={6} y={60} width={18} height={26} rx={8} fill="#3d4a8f" />
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill="#aab8d8" /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? C.yel : '#6a5a2a'} />
    {wow > 0 && <text x={125} y={-100} fontFamily={FONT} fontWeight={900} fontSize={100} fill={C.yel} opacity={wow} stroke={C.ink} strokeWidth={12} paintOrder="stroke">!</text>}</g>);
// pressure gauge dial (0 – 1 atm)
const Gauge: React.FC<{ x: number; y: number; r: number; v: number; a?: number; mark?: [number, string][] }> = ({ x, y, r, v, a = 1, mark = [] }) => {
  if (a <= 0) return null; const ang = (k: number) => Math.PI * (0.75 + 1.5 * k);
  return <g opacity={clamp(a)} transform={`translate(${x},${y})`}><circle r={r} fill="rgba(6,24,52,0.85)" stroke={C.line} strokeWidth={4} /><circle r={r - 12} fill="none" stroke={C.faint} strokeWidth={1.5} />
    {Array.from({ length: 11 }, (_, i) => <line key={i} x1={Math.cos(ang(i / 10)) * (r - 14)} y1={Math.sin(ang(i / 10)) * (r - 14)} x2={Math.cos(ang(i / 10)) * (r - (i % 5 ? 30 : 42))} y2={Math.sin(ang(i / 10)) * (r - (i % 5 ? 30 : 42))} stroke={C.line} strokeWidth={i % 5 ? 2 : 4} />)}
    {mark.map(([k, l]) => <g key={l}><line x1={Math.cos(ang(k)) * (r - 6)} y1={Math.sin(ang(k)) * (r - 6)} x2={Math.cos(ang(k)) * (r - 48)} y2={Math.sin(ang(k)) * (r - 48)} stroke={C.red} strokeWidth={5} />
      <text x={Math.cos(ang(k)) * (r + 40)} y={Math.sin(ang(k)) * (r + 30)} fontFamily={FONT} fontWeight={800} fontSize={22} fill={C.red} textAnchor="middle" dominantBaseline="middle">{l}</text></g>)}
    <line x1={0} y1={0} x2={Math.cos(ang(v)) * (r - 40)} y2={Math.sin(ang(v)) * (r - 40)} stroke={C.org} strokeWidth={8} strokeLinecap="round" /><circle r={12} fill={C.org} />
    <text y={r * 0.5} fontFamily={FONT} fontWeight={900} fontSize={r * 0.26} fill={C.yel} textAnchor="middle" dominantBaseline="middle">{v.toFixed(2)} atm</text></g>; };
const Arc: React.FC<{ x: number; y: number; w: number; h: number; col: string; a?: number; dash?: boolean; p?: number }> = ({ x, y, w, h, col, a = 1, dash, p = 1 }) => {
  if (a <= 0) return null; const n = 40; const pts = Array.from({ length: Math.max(2, Math.round(n * clamp(p))) }, (_, i) => { const k = i / n; return `${x + k * w},${y - 4 * h * k * (1 - k)}`; });
  return <polyline points={pts.join(' ')} fill="none" stroke={col} strokeWidth={5} strokeDasharray={dash ? '12 10' : undefined} opacity={clamp(a)} />; };
const Card: React.FC<{ x: number; y: number; w: number; h: number; a: number; title: string; n?: string; children?: React.ReactNode; col?: string }> = ({ x, y, w, h, a, title, n, children, col = C.line }) => a <= 0 ? null : (
  <g opacity={clamp(a)} transform={`translate(${x},${y}) scale(${0.85 + 0.15 * eob(a)})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} fill="rgba(6,24,52,0.88)" stroke={col} strokeWidth={4} />
    <line x1={-w / 2} y1={h / 2 - 70} x2={w / 2} y2={h / 2 - 70} stroke={col} strokeWidth={2} />
    {n && <Txt x={-w / 2 + 40} y={-h / 2 + 40} size={40} col={C.yel} w={900}>{n}</Txt>}{children}
    <Txt x={0} y={h / 2 - 35} size={Math.min(30, (w * 1.3) / title.length)} col={col}>{title}</Txt></g>);

// ---------- scenes ----------
const Hook: React.FC<SP> = ({ t, s }) => {
  const g = ease(prog(t, s(3), 2.5)); const er = lerp(48, 360, g * (1 - ease(prog(t, s(3) + 2.6, 2.4)))); const rise = ease(prog(t, 0.6, 5));
  return <g><Paper t={t} /><Earth x={960} y={720} r={360} t={t} ghost /><Txt x={960} y={330} size={24} col={C.faint} a={1 - fade(t, s(3), 0.4)}>EARTH ON DAY 0</Txt>
    <Earth x={960} y={720} r={er} t={t} id="hk" />
    <path d={`M 960 ${720 - er} L 960 ${720 - er - 330 * rise}`} stroke={C.org} strokeWidth={4} strokeDasharray="10 10" />
    <Diver x={960} y={720 - er - 80 - 330 * rise} s={0.5} t={t} wow={fade(t, 1.4, 0.3)} />
    <Dim x1={960 - er} y1={720 + er + 50} x2={960 + er} y2={720 + er + 50} label={g < 0.05 ? '⌀ 3.5 km' : '⌀ 12,742 km'} a={fade(t, 0.8, 0.5) * (1 - prog(t, s(5) - 0.5, 0.3))} />
    <Tag x={500} y={300} text="ESCAPE SPEED ≈ 3 m/s" a={pop(t, 2.2) * (1 - prog(t, s(3), 0.3))} col={C.yel} />
    <Tag x={500} y={300} text="−1 % EVERY DAY" a={pop(t, s(4)) * (1 - prog(t, s(5) - 0.3, 0.3))} col={C.org} size={36} />
    {['THE MOON LEAVES', 'EVEREST AIR EVERYWHERE', 'JUMP OFF EARTH'].map((x, i) => <Tag key={x} x={420} y={260 + i * 150} text={`${i + 1}  ${x}`} a={pop(t, s(5) + 1 + i * 1.2)} size={32} />)}
    <TitleBlock day={t < s(3) ? 815 : t < s(5) ? Math.round(lerp(815, 0, prog(t, s(3), 4))) : 0} /></g>;
};

const Rules: React.FC<SP> = ({ t, s, dur }) => {
  const day = 69 * ease(prog(t, s(3), 7)); const r0 = 300; const gx = 1040, gy = 820, gw = 760, gh = 440;
  return <g><Paper t={t} /><Earth x={480} y={560} r={r0} t={t} ghost /><Earth x={480} y={560} r={r0 * R(day)} t={t} cut={t > s(1)} id="ru" />
    <Dim x1={480 - r0 * R(day)} y1={900} x2={480 + r0 * R(day)} y2={900} label={`${Math.round(R(day) * 100)} % WIDE`} a={fade(t, 0.6, 0.5)} />
    <g opacity={fade(t, s(3) - 0.4, 0.6)}><line x1={gx} y1={gy} x2={gx + gw} y2={gy} stroke={C.line} strokeWidth={3} /><line x1={gx} y1={gy} x2={gx} y2={gy - gh} stroke={C.line} strokeWidth={3} />
      <Txt x={gx + gw / 2} y={gy + 36} size={24} col={C.faint}>DAYS →</Txt><Txt x={gx - 20} y={gy - gh - 24} size={24} col={C.faint} anchor="start">WIDTH</Txt>
      {[69, 138, 207].map((d) => <g key={d}><line x1={gx + (d / 220) * gw} y1={gy} x2={gx + (d / 220) * gw} y2={gy - gh * R(d)} stroke={C.faint} strokeDasharray="6 6" /><Txt x={gx + (d / 220) * gw} y={gy + 70} size={22} col={C.yel}>{`${d}`}</Txt></g>)}
      <polyline points={Array.from({ length: 111 }, (_, i) => { const d = (i / 110) * 220 * clamp(prog(t, s(3), 4)); return `${gx + (d / 220) * gw},${gy - gh * R(d)}`; }).join(' ')} fill="none" stroke={C.org} strokeWidth={5} /></g>
    <Tag x={1420} y={260} text="HALF AS WIDE EVERY 69 DAYS" a={pop(t, s(4))} col={C.yel} size={28} />
    <Tag x={1420} y={160} text="SAME DAY · SAME ORBIT" a={pop(t, s(5)) * (1 - prog(t, s(6), 0.3))} size={28} />
    <Tag x={1420} y={160} text="HALF WIDTH = HALF GRAVITY" a={pop(t, s(7))} col={C.org} size={28} />
    <Tag x={480} y={130} text="? WHO KEEPS THEIR AIR ?" a={pop(t, s(9)) * (1 - prog(t, dur - 0.4, 0.3))} col={C.red} size={34} /></g>;
};

const Day1: React.FC<SP> = ({ t, s }) => {
  const k = ease(prog(t, 0.4, 1.4)); const cx = 760, cy = 1380, r = 1000;
  const sats = [0, 1, 2, 3].map((i) => { const a0 = -2.3 + i * 0.42 + t * 0.06; const drift = 1 + 0.12 * ease(prog(t, s(8), 3)) * (i % 2 ? 1 : 1.6); const rr = (r + 220) * drift; return [cx + Math.cos(a0) * rr, cy + Math.sin(a0) * rr]; });
  return <g><Paper t={t} /><Earth x={cx} y={cy} r={r} t={t} id="d1" /><circle cx={cx} cy={cy} r={r * (1 - 0.06 * k)} fill="none" stroke={C.org} strokeWidth={3} strokeDasharray="10 8" />
    <Dim x1={cx} y1={cy - r} x2={cx} y2={cy - r + 64 * 3} label="−64 km" a={fade(t, 0.8, 0.5)} off={-80} />
    <Tag x={1250} y={470} text="6,371 km TO THE CENTRE" a={pop(t, s(2))} size={28} />
    <g opacity={fade(t, s(4), 0.4) * (1 - prog(t, s(5), 0.4))} transform="translate(1250,640)"><rect x={-120} y={-30} width={240} height={60} fill="none" stroke={C.line} strokeWidth={4} /><Txt x={0} y={0} size={34} col={C.yel}>{`${(70 * (1 - 0.01 * prog(t, s(4) + 0.3, 1))).toFixed(1)} kg`}</Txt><Txt x={0} y={-60} size={22} col={C.faint}>BATHROOM SCALE</Txt></g>
    {sats.map(([x, y], i) => <g key={i} opacity={fade(t, s(5), 0.5)} transform={`translate(${x},${y}) rotate(${t * 20 + i * 40})`}><rect x={-14} y={-14} width={28} height={28} fill={C.p1} stroke={C.line} strokeWidth={3} /><rect x={-60} y={-8} width={40} height={16} fill="url(#hatch)" stroke={C.line} strokeWidth={2} /><rect x={20} y={-8} width={40} height={16} fill="url(#hatch)" stroke={C.line} strokeWidth={2} /></g>)}
    <circle cx={cx} cy={cy} r={r + 220} fill="none" stroke={C.faint} strokeWidth={2} strokeDasharray="6 8" opacity={fade(t, s(5), 0.5)} />
    <Tag x={1350} y={300} text="ORBITS DRIFT · GPS NEEDS FIXES" a={pop(t, s(9))} col={C.org} size={28} />
    <TitleBlock day={lerp(0, 1, prog(t, 0.2, 1))} /></g>;
};

const Day10: React.FC<SP> = ({ t, s, dur }) => {
  const day = lerp(1, 10, prog(t, 0, 1.2)); const mx = lerp(1500, 1720, ease(prog(t, s(7), dur - s(7))));
  return <g><Paper t={t} /><line x1={120} y1={820} x2={1300} y2={820} stroke={C.line} strokeWidth={4} /><rect x={120} y={820} width={1180} height={40} fill="url(#hatch)" />
    <Person x={260} y={820} h={130} arms={fade(t, s(2), 0.3)} />
    <Arc x={320} y={820} w={520} h={300} col={C.faint} dash a={fade(t, s(2), 0.4)} /><Arc x={320} y={820} w={560} h={330} col={C.org} a={fade(t, s(2) + 0.4, 0.3)} p={prog(t, s(2) + 0.4, 1.2)} />
    <Dim x1={600} y1={820 - 300} x2={600} y2={820 - 330} label="+10 %" a={fade(t, s(2) + 1.4, 0.4)} off={-70} col={C.yel} />
    <Tag x={1000} y={300} text="NEW RECORD!  NEW RECORD!" a={pop(t, s(3)) * (1 - prog(t, s(4), 0.3))} col={C.yel} size={30} />
    <g opacity={fade(t, s(4), 0.4) * (1 - prog(t, s(6), 0.4))}>{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${720 + ((t * 40 + i * 120) % 560)} 760 l 40 0 m -14 -12 l 14 12 l -14 12`} stroke={C.cyan} strokeWidth={4} fill="none" />)}<Tag x={1000} y={300} text="RIVERS & RAIN SLOW DOWN" a={1} col={C.cyan} size={30} /></g>
    <Body x={mx} y={560} r={60} col={C.line} label="MOON" a={fade(t, s(7), 0.5)} hatch="hatch" />
    <Tag x={1600} y={720} text="MOVING AWAY →" a={pop(t, s(8))} col={C.red} size={26} />
    <Diver x={1120} y={600} s={0.32} t={t} wow={fade(t, s(8), 0.3)} />
    <TitleBlock day={day} /></g>;
};

const MoonScene: React.FC<SP> = ({ t, s }) => {
  const day = lerp(10, 16, prog(t, s(1), s(3) - s(1) + 0.5)); const r = R(day); const ex = 620, ey = 540;
  const orb = 230 / (r * r * r); const hill = 520 * r; const gone = ease(prog(t, s(4), 3)); const ang = -0.6 + t * 0.25;
  const mxy = [ex + Math.cos(ang) * orb + gone * 900, ey + Math.sin(ang) * orb - gone * 200];
  return <g><Paper t={t} /><Earth x={ex} y={ey} r={110 * r} t={t} id="mo" />
    <circle cx={ex} cy={ey} r={hill} fill="none" stroke={C.org} strokeWidth={4} strokeDasharray="16 10" /><Txt x={ex} y={ey - hill - 26} size={26} col={C.org} a={fade(t, s(1), 0.5)}>{"EARTH'S GRIP"}</Txt>
    <circle cx={ex} cy={ey} r={orb} fill="none" stroke={C.faint} strokeWidth={2} strokeDasharray="6 8" opacity={1 - gone} />
    <Body x={mxy[0]} y={mxy[1]} r={34} col={C.line} hatch="hatch" />
    <Tag x={1450} y={420} text="−10 % WIDE = −27 % MASS" a={pop(t, s(2))} col={C.yel} size={28} />
    <Tag x={1450} y={560} text="THE MOON LEAVES" a={pop(t, s(3) + 0.3)} col={C.red} size={36} />
    <g opacity={fade(t, s(6), 0.5)} transform="translate(1250,640)"><Txt x={200} y={0} size={26} col={C.faint}>OCEAN TIDES</Txt>
      <rect x={60} y={40} width={110} height={200} fill="none" stroke={C.line} strokeWidth={3} /><rect x={60} y={40} width={110} height={200} fill="url(#hatch)" />
      <rect x={230} y={240 - 200 * lerp(1, 0.32, ease(prog(t, s(6) + 0.4, 1)))} width={110} height={200 * lerp(1, 0.32, ease(prog(t, s(6) + 0.4, 1)))} fill="url(#hatchO)" stroke={C.org} strokeWidth={3} />
      <Txt x={115} y={270} size={22}>BEFORE</Txt><Txt x={285} y={270} size={22} col={C.org}>≈ 1/3</Txt></g>
    <TitleBlock day={t < s(1) ? 10 : day} /></g>;
};

const AirScene: React.FC<SP> = ({ t, s }) => {
  const day = lerp(16, 31, prog(t, 0, 1.5)); const p = R(day) ** 2;
  return <g><Paper t={t} />
    {[0, 1].map((i) => { const x = 220 + i * 360; const n = i ? Math.round(60 * p) : 60; return <g key={i}><rect x={x} y={200} width={220} height={560} fill="none" stroke={C.line} strokeWidth={3} />
      {Array.from({ length: n }, (_, j) => <circle key={j} cx={x + 20 + 180 * hash(j * 12.9898)} cy={740 - 520 * hash(j * 78.233) * (i ? 0.75 : 1) - Math.sin(t * 2 + j) * 6} r={7} fill={i ? C.org : C.cyan} />)}
      <Txt x={x + 110} y={800} size={26} col={i ? C.org : C.cyan}>{i ? `DAY ${Math.round(day)}` : 'DAY 0'}</Txt></g>; })}
    <Gauge x={1250} y={500} r={210} v={p} a={fade(t, s(3) - 0.5, 0.5)} />
    <g opacity={fade(t, s(4), 0.5)}><path d="M 1480 860 L 1640 560 L 1700 640 L 1780 480 L 1880 860 Z" fill="url(#hatch)" stroke={C.line} strokeWidth={3} /><line x1={1470} y1={560} x2={1890} y2={560} stroke={C.yel} strokeWidth={3} strokeDasharray="8 8" /><Txt x={1680} y={530} size={22} col={C.yel}>5,000 m AIR</Txt></g>
    <Tag x={1250} y={840} text="WATER BOILS AT ≈ 83 °C" a={pop(t, s(8))} col={C.org} size={28} />
    <Diver x={1000} y={240} s={0.3} t={t} wow={fade(t, s(5) + 0.5, 0.3)} tilt={-15} />
    <TitleBlock day={day} /></g>;
};

const Everest: React.FC<SP> = ({ t, s }) => {
  const day = lerp(31, 55, prog(t, 0, 1.5)); const drop = ease(prog(t, s(2), 2.2)); const ly = lerp(250, 800, drop);
  return <g><Paper t={t} /><path d="M 120 800 L 520 560 L 640 630 L 900 250 L 1060 420 L 1180 380 L 1560 800 Z" fill="url(#hatch)" stroke={C.line} strokeWidth={4} />
    <line x1={80} y1={800} x2={1840} y2={800} stroke={C.line} strokeWidth={4} /><Txt x={900} y={220} size={26} col={C.faint}>EVEREST · 8,849 m</Txt>
    <rect x={80} y={ly} width={1760} height={800 - ly} fill={C.red} opacity={0.12 * drop} />
    <line x1={80} y1={ly} x2={1840} y2={ly} stroke={C.red} strokeWidth={5} strokeDasharray="20 12" /><Txt x={1700} y={ly - 30} size={28} col={C.red} a={fade(t, s(1), 0.4)}>0.33 atm</Txt>
    <Tag x={1450} y={420} text="DEATH ZONE · EVERYWHERE" a={pop(t, s(3))} col={C.red} size={32} />
    <g opacity={fade(t, s(5), 0.5)}>{[0, 1, 2].map((i) => <g key={i} transform={`translate(${1500 + i * 140},800)`}><path d="M -60 0 A 60 60 0 0 1 60 0" fill="url(#hatch)" stroke={C.cyan} strokeWidth={4} /><rect x={-20} y={-38} width={40} height={38} fill="none" stroke={C.line} strokeWidth={2} /></g>)}</g>
    <Person x={300} y={800} h={90} col={C.line} /><circle cx={330} cy={740} r={14} fill="none" stroke={C.cyan} strokeWidth={4} opacity={fade(t, s(4), 0.3)} />
    <Diver x={430} y={600} s={0.3} t={t} wow={fade(t, s(3), 0.3)} />
    <TitleBlock day={day} /></g>;
};

const MarsScene: React.FC<SP> = ({ t, s }) => {
  const day = lerp(55, 63, prog(t, 0, 1.2)); const r = 320 * R(day) / R(55); const sky = prog(t, s(8), 3);
  return <g><Paper t={t} /><Earth x={560} y={500} r={r} t={t} id="ma" /><Body x={560} y={500} r={320 * 0.532 / R(55)} col={C.org} dash a={fade(t, s(1), 0.5)} />
    <Txt x={560} y={500 + 330 + 10} size={28} col={C.org} a={fade(t, s(1) + 0.2, 0.4)}>MARS OUTLINE</Txt>
    <g transform="translate(1100,300)" opacity={fade(t, s(3), 0.5)}>{[['MARS', 0.38, C.org], ['SHRUNK EARTH', 0.53, C.cyan], ['OLD EARTH', 1, C.faint]].map(([l, v, c], i) => <g key={i as number} transform={`translate(0,${i * 110})`}>
      <Txt x={0} y={0} size={26} col={c as string} anchor="start">{l as string}</Txt><rect x={0} y={24} width={600 * (v as number) * ease(prog(t, s(3) + 0.3 + i * 0.3, 0.8))} height={40} fill={i === 1 ? 'url(#hatchO)' : 'url(#hatch)'} stroke={c as string} strokeWidth={3} />
      <Txt x={620} y={44} size={30} col={c as string} anchor="start">{`${Math.round((v as number) * 100)} %`}</Txt></g>)}</g>
    <g opacity={fade(t, s(8), 0.5)} transform="translate(1100,680)"><Txt x={0} y={0} size={24} col={C.faint} anchor="start">SKY COLOUR</Txt>
      <rect x={0} y={24} width={600} height={80} fill={`rgb(${lerp(110, 20, sky)},${lerp(170, 40, sky)},${lerp(240, 110, sky)})`} stroke={C.line} strokeWidth={3} /></g>
    <Tag x={560} y={130} text="EARTH = MARS WIDTH" a={pop(t, s(1))} col={C.yel} size={30} />
    <TitleBlock day={day} /></g>;
};

const MoonSize: React.FC<SP> = ({ t, s }) => {
  const day = t < s(3) ? lerp(63, 129, prog(t, 0, 1.6)) : lerp(129, 139, prog(t, s(3), 1.2)); const p = R(day) ** 2;
  return <g><Paper t={t} /><Earth x={420} y={480} r={330 * R(day) / R(63)} t={t} id="ms" /><Body x={420} y={480} r={330 * 0.2727 / R(63)} col={C.yel} dash a={fade(t, s(1), 0.4)} label="MOON OUTLINE" />
    <Tag x={420} y={130} text="GRAVITY 27 % > REAL MOON 17 %" a={pop(t, s(2))} size={26} col={C.yel} />
    <Gauge x={1000} y={470} r={200} v={p} a={fade(t, s(3) - 0.3, 0.4)} mark={[[0.062, 'ARMSTRONG']]} />
    <g transform="translate(1400,560)" opacity={fade(t, s(4), 0.4)}><rect x={-22} y={-260} width={44} height={260} rx={22} fill="none" stroke={C.line} strokeWidth={4} /><circle cy={20} r={40} fill={C.red} stroke={C.line} strokeWidth={4} />
      <rect x={-12} y={-150} width={24} height={170} fill={C.red} /><Txt x={60} y={-150} size={30} col={C.red} anchor="start">37 °C = BOILING</Txt>
      {[0, 1, 2, 3].map((i) => <circle key={i} cx={-10 + i * 8} cy={-170 - ((t * 60 + i * 40) % 120)} r={6} fill="none" stroke={C.cyan} strokeWidth={3} />)}</g>
    <Diver x={1600} y={330} s={0.45} t={t} wow={fade(t, s(5), 0.3)} />
    <Tag x={1400} y={760} text="SPACE SUITS · ON EARTH" a={pop(t, s(6))} col={C.org} size={30} />
    <TitleBlock day={day} /></g>;
};

const Ceres: React.FC<SP> = ({ t, s }) => {
  const day = lerp(139, 259, prog(t, 0, 1.6)); const r = 900; const cx = 960, cy = 820 + r;
  return <g><Paper t={t} /><Earth x={300} y={300} r={120 * R(day) / R(139)} t={t} id="ce" /><Body x={300} y={300} r={120 * 0.0737 / R(139)} col={C.org} dash a={fade(t, s(1), 0.4)} />
    <Txt x={300} y={460} size={24} col={C.org} a={fade(t, s(1) + 0.2, 0.4)}>CERES SIZE</Txt>
    <path d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`} fill="url(#hatch)" stroke={C.line} strokeWidth={4} opacity={fade(t, s(3), 0.5)} />
    <g opacity={fade(t, s(3), 0.5)}><g transform="translate(1180,440)"><rect x={-60} y={-80} width={120} height={160} rx={14} fill="none" stroke={C.line} strokeWidth={4} /><Txt x={0} y={0} size={30} col={C.yel}>5 kg</Txt><Txt x={0} y={110} size={22} col={C.faint}>= YOU</Txt></g></g>
    <Person x={760} y={820} h={90} arms={1} />
    <Arc x={760} y={820} w={300} h={540 * ease(prog(t, s(4), 1.5))} col={C.org} a={fade(t, s(4), 0.3)} />
    <Dim x1={1110} y1={820} x2={1110} y2={820 - 540} label="≈ 7 m JUMP" a={fade(t, s(4) + 1.2, 0.5)} col={C.yel} off={-70} />
    <Arc x={560} y={820} w={80} h={40} col={C.faint} dash a={fade(t, s(4), 0.3)} />
    <Tag x={1000} y={200} text="GRAVITY ≈ 7 %" a={pop(t, s(2))} col={C.yel} size={34} />
    <Tag x={1450} y={680} text="HORIZON ≈ 1 km AWAY" a={pop(t, s(5))} size={28} />
    <TitleBlock day={day} /></g>;
};

const Versions: React.FC<SP> = ({ t, s }) => (<g><Paper t={t} />
  <Txt x={960} y={110} size={48} col={C.yel} a={fade(t, 0.2, 0.5)}>KEEP THE AIR, OR LOSE IT?</Txt>
  <Card x={520} y={530} w={680} h={600} a={pop(t, s(2) - 0.3)} n="V1" title="TITAN · HUYGENS PROBE · 2005" col={C.org}>
    <circle cx={0} cy={-40} r={150} fill="url(#hatchO)" stroke={C.org} strokeWidth={5} />{[0, 1, 2].map((i) => <circle key={i} cx={0} cy={-40} r={170 + i * 18 + Math.sin(t * 2 + i) * 3} fill="none" stroke={C.org} strokeOpacity={0.5 - i * 0.12} strokeWidth={4} />)}
    <Txt x={0} y={180} size={30} col={C.line} a={fade(t, s(4), 0.4)}>AIR ≈ 1.5 × EARTH · COLD</Txt></Card>
  <Card x={1400} y={530} w={680} h={600} a={pop(t, s(6) - 0.3)} n="V2" title="MARS · MAVEN MISSION · 2018" col={C.red}>
    <circle cx={0} cy={-40} r={150} fill="url(#hatch)" stroke={C.red} strokeWidth={5} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${-320 + ((t * 120 + i * 60) % 200)} ${-140 + i * 50} l 60 0`} stroke={C.yel} strokeWidth={4} />)}
    {[0, 1, 2].map((i) => <circle key={i} cx={150 + ((t * 50 + i * 40) % 140)} cy={-60 + i * 30} r={6} fill={C.cyan} />)}
    <Txt x={0} y={180} size={30} col={C.line} a={fade(t, s(7), 0.4)}>AIR LOST TO SPACE</Txt></Card>
  <Tag x={960} y={870} text="STILL DEBATED: WARMTH · MAGNETIC SHIELD" a={pop(t, s(9))} col={C.yel} size={28} />
</g>);

const Jump: React.FC<SP> = ({ t, s, dur }) => {
  const rise = ease(prog(t, s(4), 3)); const halv = prog(t, s(6), dur - s(6) - 0.5);
  return <g><Paper t={t} /><Earth x={700} y={700} r={150} t={t} id="ju" />
    <Dim x1={550} y1={890} x2={850} y2={890} label="⌀ 3.5 km" a={fade(t, 0.5, 0.5)} />
    <Tag x={1200} y={350} text="SMALLER THAN MANY TOWNS" a={pop(t, s(1)) * (1 - prog(t, s(2), 0.3))} size={28} />
    <Tag x={1200} y={350} text="ESCAPE SPEED ≈ 3 m/s" a={pop(t, s(2))} col={C.yel} size={32} />
    <path d={`M 700 550 L 700 ${550 - 300 * rise}`} stroke={C.org} strokeWidth={4} strokeDasharray="10 10" opacity={fade(t, s(4), 0.3)} />
    <Diver x={700} y={470 - 300 * rise} s={0.4} t={t} wow={fade(t, s(4) + 0.6, 0.3)} />
    <g opacity={fade(t, s(6), 0.5)}>{Array.from({ length: 7 }, (_, i) => { const rr = 150 / Math.pow(2, i); return <circle key={i} cx={1150 + 80 * i + rr} cy={700} r={rr} fill="none" stroke={i <= halv * 7 ? C.org : C.faint} strokeWidth={3} />; })}
      <Txt x={1500} y={850} size={26} col={C.faint}>HALF AS WIDE EVERY 69 DAYS</Txt></g>
    <Tag x={1450} y={460} text="≈ 11 YEARS → SMALLER THAN AN ATOM" a={pop(t, s(7))} col={C.red} size={28} />
    <TitleBlock day={t < s(6) ? 815 : lerp(815, 3920, ease(prog(t, s(7), 2)))} /></g>;
};

const End: React.FC<SP> = ({ t, s }) => (<g><Paper t={t} />
  {[['DAY 16', 'THE MOON LEAVES'], ['DAY 55', 'EVEREST AIR EVERYWHERE'], ['DAY 815', 'YOU CAN JUMP OFF EARTH']].map(([d, l], i) => <g key={d} opacity={fade(t, s(1 + i), 0.4) * (1 - prog(t, s(4), 0.4))}>
    <Txt x={560} y={300 + i * 150} size={46} col={C.yel} anchor="end">{d}</Txt><Txt x={620} y={300 + i * 150} size={46} anchor="start">{l}</Txt>
    <path d={`M 1480 ${300 + i * 150} l 20 20 l 40 -40`} stroke={C.org} strokeWidth={8} fill="none" /></g>)}
  <Card x={640} y={500} w={560} h={560} a={pop(t, s(5)) * 1} n="A" title="STAY UNTIL THE END"><Earth x={0} y={-30} r={120} t={t} id="ea" /><Person x={0} y={-150} h={50} /></Card>
  <Card x={1280} y={500} w={560} h={560} a={pop(t, s(5) + 0.3)} n="B" title="LAST ROCKET OUT" col={C.org}><Earth x={-110} y={60} r={60} t={t} id="eb" />
    <g transform={`translate(${60 + Math.sin(t) * 6},-80) rotate(40)`}><path d="M 0 -70 Q 30 -30 25 40 L -25 40 Q -30 -30 0 -70 Z" fill="none" stroke={C.org} strokeWidth={5} /><path d="M -12 40 L 0 80 L 12 40" stroke={C.yel} strokeWidth={5} fill="none" /></g></Card>
  <Txt x={960} y={130} size={56} col={C.yel} a={pop(t, s(4))}>YOUR TURN</Txt></g>);

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, day1: Day1, day10: Day10, moon: MoonScene, air: AirScene, everest: Everest, mars: MarsScene, moonsize: MoonSize, ceres: Ceres, versions: Versions, jump: Jump, end: End };
const TITLES: Record<string, string> = { rules: 'THE RULES', day1: 'DAY 1', day10: 'DAY 10', moon: 'DAY 16 · THE MOON', air: 'DAY 31 · THIN AIR', everest: 'DAY 55 · EVEREST EVERYWHERE', mars: 'DAY 63 · MARS SIZE', moonsize: 'DAY 129 · MOON SIZE', ceres: 'DAY 259 · CERES SIZE', versions: 'TWO VERSIONS', jump: 'DAY 815 · JUMP OFF', end: 'YOUR TURN' };

// new sheet slides onto the desk from the right; slow camera push so no shot stays still
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; title?: string; first: boolean }> = ({ comp: Comp, s, dur, title, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const slide = first ? 0 : (1 - eout(t / 0.5)) * W; const z = 1 + 0.035 * (t / Math.max(dur, 1));
  return <AbsoluteFill style={{ background: C.desk }}><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
    <g transform={`translate(${slide},0)`}>{slide > 0 && <rect x={-30} y={10} width={W} height={H} fill="#000" opacity={0.35} />}
      <g transform={`translate(${W / 2},${H / 2}) scale(${z}) translate(${-W / 2},${-H / 2})`}><Comp t={t} s={s} dur={dur} /></g>
      {title && t < 3.2 && <g opacity={fade(t, 0.4, 0.4) * (1 - prog(t, 2.7, 0.5))}><rect x={W / 2 - title.length * 17 - 40} y={H - 280} width={title.length * 34 + 80} height={70} fill={C.org} /><Txt x={W / 2} y={H - 244} size={44} col={C.ink} w={900}>{title}</Txt></g>}</g></svg></AbsoluteFill>;
};

export const Shrink: React.FC<ShrinkProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.desk }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}><SceneView comp={Comp} s={s} dur={sc.dur} title={TITLES[sc.key]} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|EARTH|MOON|MARS|CERES|TITAN|EVEREST|GRAVITY|AIR|SHRINKING|ATOM|JUMP|ARMSTRONG|MAVEN|HUYGENS|^A$|^B$/} accent={C.yel} bottom={60} size={68} />
  </AbsoluteFill>;
};

// thumbnail hero art (SCIENCE ALERT frame added by pipelines/shrink_long/thumb_alert.js)
export const ShrinkThumbArt: React.FC = () => (<AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Paper t={0} />
  <Earth x={1300} y={560} r={400} t={0} ghost /><Earth x={1300} y={560} r={260} t={0.5} ghost /><Earth x={1300} y={560} r={130} t={1} id="th" />
  <Dim x1={900} y1={1000} x2={1700} y2={1000} label="⌀ 12,742 km" col={C.faint} /><Dim x1={1170} y1={760} x2={1430} y2={760} label="−1 % / DAY" />
  <path d="M 1300 430 L 1300 200" stroke={C.org} strokeWidth={5} strokeDasharray="12 10" /><Diver x={1300} y={150} s={0.5} t={0.4} wow={1} /></svg></AbsoluteFill>);
