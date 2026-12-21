// Long: What If All 8 Planets Merged Into One? – MID-CENTURY SPACE-AGE POSTER look (original, genre only).
// 1960s retro-futurist print: navy night with a fixed halftone dot screen, cream poster frame, flat bold planets with
// stripe bands and a printed crescent shadow (clipPath, no filters), atomic starbursts for stars, boomerang deco,
// burnt orange / mustard / teal / cream palette. "You" = retro astronaut in a round bubble helmet; our diver = cameo.
// HUD = PLANET COUNTER (8 coloured dots fill as each planet joins, top-left) + BATHROOM-SCALE dial with needle (kg + g, top-right).
// Transition = STARBURST WIPE: a 12-point atomic starburst with the chapter title grows from the centre and opens.
// Beats keyed to words with w('word'). Labels stay above y ≈ 920 (captions at the bottom).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type MergeProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080;
const C = { cream: '#f3e6c8', cream2: '#e6d3a8', navy: '#1c2741', navy2: '#2b3a5f', navy3: '#3c4f7a', orange: '#e2622b', mustard: '#e9b33b', teal: '#2f8f8a', teal2: '#7cc4b8', red: '#c8412d', pink: '#ee9a78', ink: '#161827', white: '#fffaf0', ice: '#a8e0e3', ice2: '#5fb7c4', nep: '#2f5fb3', nep2: '#1f3f86', gold: '#d9a441', gold2: '#b9822c', rust: '#c4552f', rust2: '#8e3a22', venus: '#ead08a', venus2: '#cfa452', grey: '#9a978f', grey2: '#6d6a63', earth: '#3a86c8', land: '#6fae4f', jup: '#e8c79a', jup2: '#c98b55', ember: '#ff7a3a', glow: '#ffd36b' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; w: (word: string, n?: number) => number; dur: number };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Defs: React.FC = () => (<defs>
  <pattern id="dots" width={22} height={22} patternUnits="userSpaceOnUse"><circle cx={11} cy={11} r={2.4} fill={C.navy3} opacity={0.55} /></pattern>
  <pattern id="dotsC" width={18} height={18} patternUnits="userSpaceOnUse"><circle cx={9} cy={9} r={2} fill={C.cream2} opacity={0.8} /></pattern>
  <pattern id="dotsDark" width={14} height={14} patternUnits="userSpaceOnUse"><circle cx={7} cy={7} r={2.6} fill={C.ink} opacity={0.22} /></pattern>
  <radialGradient id="emberG"><stop offset="0" stopColor={C.glow} /><stop offset="0.6" stopColor={C.ember} /><stop offset="1" stopColor={C.red} /></radialGradient>
  <radialGradient id="haloG"><stop offset="0.55" stopColor={C.ember} stopOpacity={0.5} /><stop offset="1" stopColor={C.ember} stopOpacity={0} /></radialGradient>
  <radialGradient id="sunG"><stop offset="0" stopColor={C.white} /><stop offset="0.5" stopColor={C.glow} /><stop offset="1" stopColor={C.orange} /></radialGradient>
</defs>);

// atomic starburst (n points)
const burst = (r1: number, r2: number, n = 4) => 'M ' + [...Array(n * 2)].map((_, i) => { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2; const r = i % 2 ? r2 : r1; return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`; }).join(' L ') + ' Z';
const Star: React.FC<{ x: number; y: number; r: number; c?: string; rot?: number; n?: number }> = ({ x, y, r, c = C.cream, rot = 0, n = 4 }) => <path d={burst(r, r * 0.22, n)} fill={c} transform={`translate(${x},${y}) rotate(${rot})`} />;

const Sky: React.FC<{ t: number; tint?: string }> = ({ t, tint }) => <g>
  <rect width={W} height={H} fill={tint || C.navy} /><rect width={W} height={H} fill="url(#dots)" />
  {[...Array(26)].map((_, i) => <Star key={i} x={rnd(i) * W} y={rnd(i + 40) * 900} r={(6 + rnd(i + 7) * 14) * (0.8 + 0.2 * Math.sin(t * 2 + i))} c={i % 5 ? C.cream : C.mustard} rot={i * 20} />)}
  <path d="M 1560 980 q 120 -60 260 10" stroke={C.teal} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.35} />
</g>;
const Frame: React.FC = () => <g><rect x={0} y={0} width={W} height={H} fill="none" stroke={C.cream} strokeWidth={36} /><rect x={24} y={24} width={W - 48} height={H - 48} fill="none" stroke={C.orange} strokeWidth={5} /></g>;

const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode; stroke?: string }> = ({ x, y, s, c = C.cream, a = 1, anchor = 'middle', children, stroke = C.ink }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={s} fill={c} textAnchor={anchor} opacity={clamp(a)} stroke={stroke} strokeWidth={s * 0.16} paintOrder="stroke" letterSpacing={s * 0.03}>{children}</text>;

// retro label: rounded pill with an offset print shadow
const Tag: React.FC<{ x: number; y: number; text: string; a: number; bg?: string; c?: string; s?: number; rot?: number }> = ({ x, y, text, a, bg = C.orange, c = C.cream, s = 44, rot = -2 }) => {
  if (a <= 0) return null; const w = text.length * s * 0.68 + 70, h = s * 1.6;
  return <g opacity={clamp(a * 2)} transform={`translate(${x},${y}) rotate(${rot}) scale(${0.8 + 0.2 * eob(a)})`}>
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w} height={h} rx={h / 2} fill={C.ink} opacity={0.55} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={C.ink} strokeWidth={4} />
    <text x={0} y={s * 0.36} fontFamily={FONT} fontWeight={900} fontSize={s} fill={c} textAnchor="middle" letterSpacing={s * 0.03}>{text}</text></g>; };

// ---------- planets ----------
type Kind = 'earth' | 'mars' | 'venus' | 'mercury' | 'uranus' | 'neptune' | 'saturn' | 'jupiter' | 'rocky' | 'ice' | 'ice2' | 'giant' | 'ember';
const BASE: Record<Kind, [string, string]> = { earth: [C.earth, C.land], mars: [C.rust, C.rust2], venus: [C.venus, C.venus2], mercury: [C.grey, C.grey2], uranus: [C.ice, C.ice2], neptune: [C.nep, C.nep2], saturn: [C.gold, C.gold2], jupiter: [C.jup, C.jup2], rocky: [C.venus2, C.rust], ice: [C.ice, C.ice2], ice2: [C.nep, C.ice2], giant: [C.jup, C.jup2], ember: [C.ember, C.red] };
let uid = 0;
const Planet: React.FC<{ kind: Kind; x: number; y: number; r: number; t?: number; ring?: number; spin?: number; label?: string; la?: number }> = ({ kind, x, y, r, t = 0, ring = 0, spin = 0, label, la = 0 }) => {
  const id = `cp${kind}${Math.round(x)}${Math.round(y)}${Math.round(r)}${uid++ % 1}`; const [a, b] = BASE[kind];
  const bands = kind === 'jupiter' || kind === 'giant' || kind === 'saturn' ? 7 : kind === 'neptune' || kind === 'uranus' || kind === 'ice' || kind === 'ice2' ? 3 : 0;
  const RingBack = ring > 0 ? <path d={`M ${-r * 2.1} 0 A ${r * 2.1} ${r * 0.5} 0 0 1 ${r * 2.1} 0`} stroke={C.cream2} strokeWidth={r * 0.28} fill="none" opacity={ring} /> : null;
  const RingFront = ring > 0 ? <g opacity={ring}><path d={`M ${-r * 2.1} 0 A ${r * 2.1} ${r * 0.5} 0 0 0 ${r * 2.1} 0`} stroke={C.cream2} strokeWidth={r * 0.28} fill="none" /><path d={`M ${-r * 2.1} 0 A ${r * 2.1} ${r * 0.5} 0 0 0 ${r * 2.1} 0`} stroke={C.gold2} strokeWidth={r * 0.06} fill="none" /></g> : null;
  return <g transform={`translate(${x},${y})`}>
    <clipPath id={id}><circle r={r} /></clipPath>
    {kind === 'ember' && <circle r={r * 1.5} fill="url(#haloG)" opacity={0.8 + 0.2 * Math.sin(t * 3)} />}
    <g transform="rotate(-18)">{RingBack}</g>
    <circle cx={r * 0.06} cy={r * 0.06} r={r} fill={C.ink} opacity={0.5} />
    <g clipPath={`url(#${id})`}>
      <circle r={r} fill={kind === 'ember' ? 'url(#emberG)' : a} />
      {kind === 'earth' && [[-0.3, -0.2, 0.35], [0.35, 0.25, 0.3], [0.1, -0.55, 0.18], [-0.4, 0.5, 0.2]].map(([px, py, s], i) => <ellipse key={i} cx={px * r + Math.sin(spin) * r * 0.1} cy={py * r} rx={s * r} ry={s * r * 0.7} fill={b} />)}
      {kind === 'mars' && <g><ellipse cx={0} cy={-r * 0.92} rx={r * 0.5} ry={r * 0.2} fill={C.white} />{[[-0.3, 0.1, 0.22], [0.35, -0.2, 0.16], [0.1, 0.45, 0.2]].map(([px, py, s], i) => <ellipse key={i} cx={px * r} cy={py * r} rx={s * r} ry={s * r * 0.6} fill={b} />)}</g>}
      {kind === 'venus' && [...Array(5)].map((_, i) => <path key={i} d={`M ${-r} ${(-0.6 + i * 0.3) * r} q ${r * 0.5} ${-r * 0.15} ${r} 0 t ${r} 0`} stroke={b} strokeWidth={r * 0.1} fill="none" />)}
      {kind === 'mercury' && [[-0.3, -0.3, 0.16], [0.3, 0.1, 0.22], [-0.1, 0.45, 0.12], [0.45, -0.45, 0.1]].map(([px, py, s], i) => <circle key={i} cx={px * r} cy={py * r} r={s * r} fill={b} stroke={C.ink} strokeWidth={2} opacity={0.8} />)}
      {kind === 'rocky' && <g><circle r={r} fill={C.venus} /><ellipse cx={-r * 0.2} cy={-r * 0.1} rx={r * 0.5} ry={r * 0.3} fill={C.rust} opacity={0.8} /><ellipse cx={r * 0.4} cy={r * 0.35} rx={r * 0.3} ry={r * 0.18} fill={C.grey} /><ellipse cx={r * 0.2} cy={-r * 0.5} rx={r * 0.25} ry={r * 0.14} fill={C.earth} /></g>}
      {bands > 0 && [...Array(bands)].map((_, i) => <rect key={i} x={-r} y={-r + (i + 0.5) * (2 * r / bands) - r * 0.06 + Math.sin(t * 0.6 + i) * r * 0.02} width={2 * r} height={r * (kind === 'saturn' || kind === 'jupiter' || kind === 'giant' ? 0.12 : 0.09)} fill={i % 2 ? b : C.cream} opacity={kind === 'uranus' || kind === 'ice' ? 0.35 : 0.75} />)}
      {(kind === 'jupiter' || kind === 'giant') && <ellipse cx={r * 0.3} cy={r * 0.28} rx={r * 0.2} ry={r * 0.11} fill={C.red} stroke={C.ink} strokeWidth={3} />}
      {kind === 'giant' && <g><rect x={-r} y={-r * 0.45} width={2 * r} height={r * 0.16} fill={C.ice2} opacity={0.6} /><rect x={-r} y={r * 0.55} width={2 * r} height={r * 0.12} fill={C.nep} opacity={0.5} /></g>}
      {kind === 'neptune' && <ellipse cx={-r * 0.25} cy={-r * 0.1} rx={r * 0.18} ry={r * 0.1} fill={C.nep2} stroke={C.ink} strokeWidth={2} />}
      {kind === 'ember' && [...Array(9)].map((_, i) => <path key={i} d={`M ${(rnd(i) - 0.5) * 2 * r} ${(rnd(i + 9) - 0.5) * 2 * r} l ${r * 0.2} ${r * 0.1} l ${r * 0.1} ${r * 0.25}`} stroke={C.glow} strokeWidth={r * 0.03} fill="none" opacity={0.6 + 0.4 * Math.sin(t * 4 + i)} />)}
      <circle cx={-r * 0.45} cy={-r * 0.45} r={r * 1.25} fill="none" stroke={C.ink} strokeWidth={r * 0.55} opacity={0.18} transform={`translate(${r * 0.9},${r * 0.9})`} />
      <rect x={-r} y={-r} width={2 * r} height={2 * r} fill="url(#dotsDark)" opacity={0.6} />
      <circle cx={-r * 0.35} cy={-r * 0.4} r={r * 0.18} fill={C.white} opacity={0.22} />
    </g>
    <circle r={r} fill="none" stroke={C.ink} strokeWidth={Math.max(3, r * 0.03)} />
    <g transform="rotate(-18)">{RingFront}</g>
    {label && la > 0 && <T x={0} y={r + 52} s={36} a={la}>{label}</T>}
  </g>;
};

// ---------- characters ----------
// You: retro astronaut, orange suit, round bubble helmet
const You: React.FC<{ x: number; y: number; s: number; t: number; rot?: number; squash?: number; wave?: number }> = ({ x, y, s, t, rot = 0, squash = 0, wave = 0 }) => {
  const arm = wave ? Math.sin(t * 6) * 30 * wave : 0;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s * (1 + squash * 0.25)},${s * (1 - squash * 0.45)})`}>
    {[-1, 1].map((sd) => <rect key={sd} x={sd * 18 - 13} y={-70} width={26} height={70} rx={12} fill={C.orange} stroke={C.ink} strokeWidth={5} />)}
    {[-1, 1].map((sd) => <rect key={'b' + sd} x={sd * 18 - 16} y={-14} width={32} height={18} rx={8} fill={C.cream} stroke={C.ink} strokeWidth={4} />)}
    <rect x={-40} y={-160} width={80} height={100} rx={30} fill={C.orange} stroke={C.ink} strokeWidth={5} />
    <rect x={-22} y={-140} width={44} height={30} rx={8} fill={C.cream} stroke={C.ink} strokeWidth={3} /><circle cx={-8} cy={-125} r={5} fill={C.red} /><circle cx={8} cy={-125} r={5} fill={C.teal} />
    <g transform={`rotate(${-arm} -40 -140)`}><rect x={-66} y={-150} width={26} height={70} rx={12} fill={C.orange} stroke={C.ink} strokeWidth={5} /></g>
    <g transform={`rotate(${arm} 40 -140)`}><rect x={40} y={-150} width={26} height={70} rx={12} fill={C.orange} stroke={C.ink} strokeWidth={5} /></g>
    <circle cy={-200} r={48} fill={C.teal2} opacity={0.45} stroke={C.ink} strokeWidth={5} />
    <circle cy={-196} r={26} fill={C.pink} stroke={C.ink} strokeWidth={4} /><circle cx={-9} cy={-200} r={4} fill={C.ink} /><circle cx={9} cy={-200} r={4} fill={C.ink} />
    <path d={squash > 0.3 ? 'M -9 -184 q 9 -6 18 0' : 'M -9 -187 q 9 7 18 0'} stroke={C.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" />
    <path d="M -28 -228 q 12 -12 26 -12" stroke={C.white} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} /></g>;
};
// our bubble-diver mascot (cameo)
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; tilt?: number }> = ({ x, y, s, t, wow = 0, tilt = 0 }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.2) * 5}) rotate(${tilt + Math.sin(t * 1.3) * 3}) scale(${s})`}>
    <circle r={100} fill={C.teal2} opacity={0.5} stroke={C.ink} strokeWidth={6} />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill={C.mustard} stroke={C.ink} strokeWidth={5} />
    <circle cy={-30} r={30} fill={C.white} stroke={C.ink} strokeWidth={5} /><rect x={-20} y={-42} width={40} height={22} rx={11} fill={C.navy2} />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill={C.mustard} stroke={C.ink} strokeWidth={4} /><rect x={30} y={-2} width={18} height={50} rx={9} fill={C.mustard} stroke={C.ink} strokeWidth={4} />
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill={C.ink} /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? C.red : C.mustard} />
    {wow > 0 && <text x={110} y={-80} fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.orange} opacity={wow} stroke={C.ink} strokeWidth={9} paintOrder="stroke">!</text>}</g>);
const Balloon: React.FC<{ x: number; y: number; s: number; t: number; sway?: number }> = ({ x, y, s, t, sway = 1 }) => <g transform={`translate(${x},${y}) rotate(${Math.sin(t * 1.4) * 6 * sway}) scale(${s})`}>
  <line x1={-40} y1={-150} x2={-30} y2={-20} stroke={C.ink} strokeWidth={4} /><line x1={40} y1={-150} x2={30} y2={-20} stroke={C.ink} strokeWidth={4} />
  <ellipse cx={0} cy={-260} rx={130} ry={150} fill={C.red} stroke={C.ink} strokeWidth={6} />
  {[-1, 0, 1].map((k) => <path key={k} d={`M ${k * 60} -400 Q ${k * 110} -260 ${k * 35} -120`} stroke={C.cream} strokeWidth={k === 0 ? 30 : 22} fill="none" opacity={0.9} />)}
  <rect x={-50} y={-30} width={100} height={60} rx={8} fill={C.mustard} stroke={C.ink} strokeWidth={5} />
  <You x={0} y={-10} s={0.38} t={t} wave={1} /></g>;

// ---------- HUD ----------
const ORDER: Kind[] = ['earth', 'mars', 'venus', 'mercury', 'uranus', 'neptune', 'saturn', 'jupiter'];
const Hud: React.FC<{ n: number; kg: number; g: number; a?: number }> = ({ n, kg, g, a = 1 }) => (<g opacity={a}>
  <g transform="translate(70,62)">
    <rect x={0} y={0} width={420} height={86} rx={43} fill={C.cream} stroke={C.ink} strokeWidth={4} />
    <text x={30} y={34} fontFamily={FONT} fontWeight={900} fontSize={20} fill={C.ink} letterSpacing={2}>PLANETS MERGED</text>
    {ORDER.map((k, i) => <circle key={k} cx={42 + i * 46} cy={60} r={15} fill={i < n ? BASE[k][0] : C.cream2} stroke={C.ink} strokeWidth={3} />)}
    <text x={400} y={34} fontFamily={FONT} fontWeight={900} fontSize={22} fill={C.orange} textAnchor="end">{Math.floor(n)}/8</text></g>
  <g transform="translate(1745,140)">
    <rect x={-115} y={-90} width={230} height={200} rx={40} fill={C.cream} stroke={C.ink} strokeWidth={5} />
    <path d="M -80 -10 A 80 80 0 0 1 80 -10" fill={C.white} stroke={C.ink} strokeWidth={4} />
    {[...Array(7)].map((_, i) => <line key={i} x1={0} y1={-78} x2={0} y2={-64} stroke={C.ink} strokeWidth={3} transform={`translate(0,-10) rotate(${-75 + i * 25})`} />)}
    <line x1={0} y1={-10} x2={0} y2={-80} stroke={C.red} strokeWidth={6} strokeLinecap="round" transform={`rotate(${-75 + clamp(kg / 300) * 150} 0 -10)`} />
    <circle cy={-10} r={9} fill={C.ink} />
    <text y={44} fontFamily={FONT} fontWeight={900} fontSize={40} fill={kg > 100 ? C.red : C.ink} textAnchor="middle">{Math.round(kg)} KG</text>
    <text y={84} fontFamily={FONT} fontWeight={900} fontSize={28} fill={C.teal} textAnchor="middle">{g.toFixed(2)} g</text></g>
</g>);
const KG = [70, 73.5, 95, 96, 70, 110, 90, 250]; const GG = [1, 1.05, 1.35, 1.37, 1.03, 1.58, 1.3, 3.5];
const step = (t: number, at: number, i: number) => { const k = ease(prog(t, at, 1.6)); return { kg: lerp(KG[i - 1], KG[i], k), g: lerp(GG[i - 1], GG[i], k) }; };

// merging: newcomer slides in from (fx,fy) toward the world and vanishes into it
const Incoming: React.FC<{ kind: Kind; t: number; a: number; d: number; fx: number; fy: number; tx: number; ty: number; r: number; ring?: number }> = ({ kind, t, a, d, fx, fy, tx, ty, r, ring }) => {
  const k = ease(prog(t, a, d)); if (k >= 1) return null;
  return <Planet kind={kind} x={lerp(fx, tx, k)} y={lerp(fy, ty, k)} r={r * lerp(1, 0.75, k * k)} t={t} ring={ring} />;
};
const Flash: React.FC<{ t: number; at: number; x: number; y: number; r: number }> = ({ t, at, x, y, r }) => { const k = prog(t, at, 0.9); if (k <= 0 || k >= 1) return null;
  return <g transform={`translate(${x},${y}) rotate(${k * 40})`} opacity={1 - k}><path d={burst(r * (0.6 + k), r * 0.3, 8)} fill={C.mustard} stroke={C.ink} strokeWidth={4} /></g>; };

// ---------- scenes ----------
const Horizon: React.FC<{ c?: string; c2?: string }> = ({ c = C.teal, c2 = C.earth }) => <g>
  <ellipse cx={960} cy={1620} rx={1500} ry={820} fill={c2} stroke={C.ink} strokeWidth={6} />
  <ellipse cx={960} cy={1650} rx={1500} ry={820} fill={c} />
  <ellipse cx={960} cy={1650} rx={1500} ry={820} fill="url(#dotsDark)" opacity={0.5} /></g>;

const Hook: React.FC<SP> = ({ t, w }) => {
  const fall = ease(prog(t, 0.2, 14)); const pr = w('which planet');
  return <g><Sky t={t} />
    <Planet kind="jupiter" x={960} y={lerp(-520, -40, fall)} r={lerp(420, 620, fall)} t={t} />
    <Horizon />
    <You x={960} y={880} s={0.9} t={t} rot={Math.sin(t * 2) * 3} />
    <Diver x={1500} y={640} s={0.55} t={t} wow={fade(t, w('falling'), 0.3)} tilt={-10} />
    <Tag x={960} y={560} text="JUPITER IS FALLING" a={pop(t, w('Jupiter fills'))} s={56} rot={-3} />
    {[['HEAVY?', 0], ['LIGHT AGAIN?', 0.6], ['A NEW STAR?', 1.4]].map(([txt, d], i) => <Tag key={i} x={360 + i * 600} y={380} text={txt as string} a={pop(t, (i === 2 ? w('new star') : pr) + (d as number))} s={44} bg={i === 2 ? C.mustard : C.teal} c={i === 2 ? C.ink : C.cream} rot={i % 2 ? 3 : -3} />)}
    <Hud n={1} kg={70} g={1} a={fade(t, w('Today'), 0.5)} /></g>;
};

const Rules: React.FC<SP> = ({ t, w }) => {
  const sizes: [Kind, number][] = [['mercury', 22], ['venus', 50], ['earth', 52], ['mars', 30], ['jupiter', 210], ['saturn', 170], ['uranus', 90], ['neptune', 88]];
  const gap = 30; const tot = sizes.reduce((a, [, r]) => a + 2 * r + gap, -gap); const sc = 1640 / tot; let x = (W - 1640) / 2;
  const pos = sizes.map(([k, r]) => { const p = x + r * sc; x += (2 * r + gap) * sc; return { k, r: r * sc, x: p }; });
  return <g><Sky t={t} />
    {pos.map((p, i) => <g key={p.k} opacity={fade(t, 0.6 + i * 0.3, 0.4)}><Planet kind={p.k} x={p.x} y={540} r={p.r} t={t} ring={p.k === 'saturn' ? 1 : 0} /></g>)}
    {(['ROCKY', 'ICE GIANTS', 'GAS GIANTS'] as const).map((txt, i) => <Tag key={i} x={[330, 1430, 1000][i]} y={[760, 760, 820][i]} text={txt} a={pop(t, w(['rocky', 'ice giants', 'two biggest'][i]))} s={34} bg={[C.rust, C.teal, C.mustard][i]} c={i === 2 ? C.ink : C.cream} />)}
    {['SUIT', 'BALLOON', 'SCALE', 'THERMOMETER'].map((txt, i) => <Tag key={txt} x={330 + i * 420} y={200} text={txt} a={pop(t, w('pressure suit') + i * 0.35) * (1 - fade(t, w('four hundred') - 0.5, 0.4))} s={34} bg={C.cream} c={C.ink} rot={i % 2 ? 2 : -2} />)}
    <Tag x={960} y={250} text="ALL PLANETS = 447 EARTHS" a={pop(t, w('four hundred'))} s={58} />
    <Hud n={1} kg={70} g={1} /></g>;
};

// standard merge scene layout: world centre (760, 500)
const WX = 760, WY = 500;
const Mars: React.FC<SP> = ({ t, w }) => {
  const at = w('Mars arrives') + 0.3; const m = step(t, w('scale'), 1);
  return <g><Sky t={t} />
    <Planet kind="earth" x={WX} y={WY} r={lerp(230, 240, prog(t, at + 2.5, 1))} t={t} spin={t * 0.3} />
    <Incoming kind="mars" t={t} a={at} d={2.6} fx={1650} fy={300} tx={WX} ty={WY} r={110} />
    <Flash t={t} at={at + 2.4} x={WX} y={WY} r={260} />
    <Tag x={1400} y={420} text="+0.1 EARTH" a={pop(t, w('tenth'))} s={48} bg={C.rust} />
    <Tag x={1400} y={540} text="GRAVITY +5%" a={pop(t, w('five percent'))} s={44} bg={C.teal} />
    <g opacity={fade(t, w('Olympus'), 0.5) * (1 - fade(t, w('very little air'), 0.4))}><path d="M 1180 840 L 1400 700 L 1440 690 L 1660 840 Z" fill={C.rust} stroke={C.ink} strokeWidth={5} /><T x={1420} y={660} s={36}>OLYMPUS MONS · 22 KM</T></g>
    <Tag x={1400} y={760} text="AIR < 1%" a={pop(t, w('very little air'))} s={40} bg={C.cream} c={C.ink} />
    <Hud n={lerp(1, 2, prog(t, at + 2.4, 0.1))} kg={m.kg} g={m.g} /></g>;
};

const Venus: React.FC<SP> = ({ t, w }) => {
  const at = w('Venus arrives') + 0.3; const m = step(t, w('scale'), 2); const haze = fade(t, w('carbon dioxide'), 3);
  const press = Math.round(lerp(1, 90, ease(prog(t, w('ninety times today'), 2))));
  return <g><Sky t={t} tint={haze > 0.5 ? '#3a2f3f' : undefined} />
    <Planet kind={prog(t, at + 2.4, 0.1) >= 1 ? 'rocky' : 'earth'} x={WX} y={WY} r={lerp(240, 280, prog(t, at + 2.4, 1))} t={t} />
    {haze > 0 && <g opacity={haze}><circle cx={WX} cy={WY} r={330} fill="none" stroke={C.venus} strokeWidth={70} opacity={0.6} /><circle cx={WX} cy={WY} r={295} fill="none" stroke={C.mustard} strokeWidth={22} opacity={0.6} /></g>}
    <Incoming kind="venus" t={t} a={at} d={2.6} fx={1700} fy={250} tx={WX} ty={WY} r={200} />
    <Flash t={t} at={at + 2.4} x={WX} y={WY} r={300} />
    <g transform="translate(1420,470)" opacity={fade(t, w('ninety times more air'), 0.4)}>
      <circle r={150} fill={C.cream} stroke={C.ink} strokeWidth={6} /><circle r={130} fill="none" stroke={C.ink} strokeWidth={2} />
      {[...Array(10)].map((_, i) => <line key={i} x1={0} y1={-128} x2={0} y2={-110} stroke={C.ink} strokeWidth={4} transform={`rotate(${-120 + i * 26.7})`} />)}
      <line x1={0} y1={0} x2={0} y2={-112} stroke={C.red} strokeWidth={8} strokeLinecap="round" transform={`rotate(${-120 + press / 100 * 240})`} /><circle r={12} fill={C.ink} />
      <text y={70} fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.red} textAnchor="middle">{press}× AIR</text>
      <text y={-50} fontFamily={FONT} fontWeight={900} fontSize={20} fill={C.ink} textAnchor="middle" letterSpacing={2}>PRESSURE</text></g>
    <Tag x={1420} y={720} text="= 900 M UNDER THE SEA" a={pop(t, w('under the sea'))} s={36} bg={C.teal} />
    <Tag x={1420} y={200} text="400°C+" a={pop(t, w('four hundred degrees'))} s={60} bg={C.red} />
    <Diver x={260} y={780} s={0.5} t={t} wow={fade(t, w('boil away'), 0.3)} tilt={8} />
    <Hud n={lerp(2, 3, prog(t, at + 2.4, 0.1))} kg={m.kg} g={m.g} /></g>;
};

const Mercury: React.FC<SP> = ({ t, w }) => {
  const at = w('Mercury arrives') + 0.3; const m = step(t, w('ninety-six') - 1, 3); const cut = fade(t, w('iron'), 0.8); const core = ease(prog(t, w('sinks'), 2));
  return <g><Sky t={t} />
    <Planet kind="rocky" x={WX} y={WY} r={lerp(280, 290, prog(t, at + 2.4, 1))} t={t} />
    {cut > 0 && <g opacity={cut} transform={`translate(${WX},${WY})`}>
      <path d="M 0 0 L 290 0 A 290 290 0 0 1 0 290 Z" fill={C.orange} stroke={C.ink} strokeWidth={5} />
      <path d="M 0 0 L 190 0 A 190 190 0 0 1 0 190 Z" fill={C.mustard} stroke={C.ink} strokeWidth={4} />
      <path d={`M 0 0 L ${lerp(90, 135, core)} 0 A ${lerp(90, 135, core)} ${lerp(90, 135, core)} 0 0 1 0 ${lerp(90, 135, core)} Z`} fill={C.grey} stroke={C.ink} strokeWidth={4} />
      <T x={250} y={330} s={30} a={core}>BIGGER IRON CORE</T></g>}
    <Incoming kind="mercury" t={t} a={at} d={2.4} fx={1700} fy={200} tx={WX} ty={WY} r={70} />
    <Flash t={t} at={at + 2.2} x={WX} y={WY} r={240} />
    <Tag x={1430} y={300} text="70% IRON" a={pop(t, w('seventy percent'))} s={56} bg={C.grey} />
    <Tag x={1430} y={480} text="SUPER EARTH" a={pop(t, w('super Earth'))} s={60} bg={C.mustard} c={C.ink} />
    <Tag x={1430} y={620} text="2× MASS · 1.2× WIDE" a={pop(t, w('twice'))} s={38} bg={C.teal} />
    <Tag x={1430} y={780} text="NEXT: 7× HEAVIER" a={pop(t, w('seven times'))} s={40} bg={C.red} />
    <Hud n={lerp(3, 4, prog(t, at + 2.2, 0.1))} kg={m.kg} g={m.g} /></g>;
};

const Uranus: React.FC<SP> = ({ t, w }) => {
  const at = w('Uranus arrives') + 0.3; const grow = ease(prog(t, at + 1.5, 2.5)); const cut = fade(t, w('buried'), 0.8); const bal = fade(t, w('balloon'), 0.8);
  const m = step(t, w('step on the scale'), 4);
  return <g><Sky t={t} />
    <Planet kind={grow > 0.5 ? 'ice' : 'rocky'} x={lerp(WX, 700, grow)} y={WY + 40} r={lerp(290, 420, grow)} t={t} />
    {cut > 0 && <g opacity={cut * (1 - bal * 0.4)} transform={`translate(700,${WY + 40})`}><circle r={330} fill={C.ice2} stroke={C.ink} strokeWidth={4} opacity={0.6} /><circle r={115} fill="url(#emberG)" stroke={C.ink} strokeWidth={5} /><T x={0} y={10} s={26} c={C.cream}>OLD GROUND</T></g>}
    <Incoming kind="uranus" t={t} a={at} d={2.0} fx={1800} fy={150} tx={700} ty={WY + 40} r={300} />
    {bal > 0 && <g opacity={bal}><Balloon x={lerp(1500, 1180, bal)} y={360} s={0.75} t={t} /></g>}
    <Tag x={1450} y={520} text="NO GROUND" a={pop(t, w('no ground')) * (1 - bal)} s={60} bg={C.red} />
    <Tag x={1500} y={600} text="BACK TO 1 g!" a={pop(t, w('seventy kilos again'))} s={56} bg={C.teal} />
    <Tag x={1500} y={720} text="16× MASS · 4× WIDE" a={pop(t, w('four times wider'))} s={40} bg={C.cream} c={C.ink} />
    <Tag x={1500} y={830} text="−200°C" a={pop(t, w('minus two hundred'))} s={54} bg={C.ice2} c={C.ink} />
    <Hud n={lerp(4, 5, prog(t, at + 1.8, 0.1))} kg={m.kg} g={m.g} /></g>;
};

const Neptune: React.FC<SP> = ({ t, w }) => {
  const at = w('Neptune arrives') + 0.3; const m = step(t, w('one hundred ten') - 1.2, 5); const wind = fade(t, w('winds'), 0.6); const dia = fade(t, w('diamonds'), 0.6);
  return <g><Sky t={t} />
    <Planet kind={prog(t, at + 2, 0.1) >= 1 ? 'ice2' : 'ice'} x={620} y={WY + 40} r={lerp(420, 440, prog(t, at + 2, 1))} t={t} />
    {dia > 0 && <g opacity={dia} transform={`translate(620,${WY + 40})`}><circle r={250} fill={C.nep2} stroke={C.ink} strokeWidth={4} />{[...Array(14)].map((_, i) => { const yy = ((t * 60 + rnd(i) * 400) % 400) - 200; return <path key={i} d="M 0 -14 L 10 0 L 0 14 L -10 0 Z" fill={C.white} stroke={C.ink} strokeWidth={2} transform={`translate(${(rnd(i + 3) - 0.5) * 300},${yy})`} />; })}
      <T x={0} y={-270} s={32}>DIAMOND RAIN?</T></g>}
    <Incoming kind="neptune" t={t} a={at} d={2.2} fx={1800} fy={900} tx={620} ty={WY + 40} r={300} />
    {wind > 0 && [...Array(9)].map((_, i) => { const xx = ((t * 900 + rnd(i) * 1900) % 2300) - 200; return <path key={i} d={`M ${xx} ${180 + i * 70} q 80 -20 160 0 t 160 0`} stroke={C.cream} strokeWidth={6} fill="none" opacity={0.5 * wind} strokeLinecap="round" />; })}
    {wind > 0 && <g opacity={wind}><Balloon x={1300 + Math.sin(t * 3) * 120} y={460 + Math.cos(t * 2.3) * 40} s={0.6} t={t * 3} /></g>}
    <Tag x={1300} y={190} text="2,000 KM/H WINDS" a={pop(t, w('two thousand'))} s={50} bg={C.nep} />
    <Tag x={1300} y={310} text="FASTER THAN SOUND" a={pop(t, w('speed of sound'))} s={38} bg={C.cream} c={C.ink} />
    <Tag x={1450} y={800} text="34 EARTHS" a={pop(t, w('thirty-four'))} s={48} bg={C.teal} />
    <Hud n={lerp(5, 6, prog(t, at + 2, 0.1))} kg={m.kg} g={m.g} /></g>;
};

const Saturn: React.FC<SP> = ({ t, w }) => {
  const at = w('Saturn arrives') + 0.3; const puff = ease(prog(t, w('puffs'), 2)); const m = step(t, w('Heavier planet') - 2, 6); const ring = fade(t, w('rings came'), 1);
  const water = fade(t, w('less dense'), 0.5) * (1 - fade(t, w('surprise'), 0.5));
  return <g><Sky t={t} />
    <Planet kind={prog(t, at + 2, 0.1) >= 1 ? 'giant' : 'ice2'} x={760} y={WY + 30} r={lerp(330, 400, puff)} t={t} ring={ring} />
    <Incoming kind="saturn" t={t} a={at} d={2.2} fx={1750} fy={120} tx={760} ty={WY + 30} r={260} ring={1} />
    {water > 0 && <g opacity={water} transform="translate(1450,560)"><rect x={-220} y={-40} width={440} height={180} rx={30} fill={C.teal2} stroke={C.ink} strokeWidth={6} /><rect x={-220} y={-40} width={440} height={40} fill={C.ice} opacity={0.8} />
      <Planet kind="saturn" x={0} y={-40} r={70} t={t} ring={1} /><T x={0} y={220} s={34}>LIGHTER THAN WATER</T></g>}
    <Tag x={1300} y={230} text="129 EARTHS" a={pop(t, w('one hundred twenty-nine'))} s={52} bg={C.gold} c={C.ink} />
    <Tag x={1300} y={360} text="10× WIDER → 1.3 g" a={pop(t, w('puffs'))} s={42} bg={C.teal} />
    <Tag x={1450} y={800} text="HEAVIER PLANET, LIGHTER YOU" a={pop(t, w('Heavier planet'))} s={34} bg={C.orange} />
    <Diver x={1700} y={560} s={0.45} t={t} wow={fade(t, w('beautiful'), 0.3)} tilt={-8} />
    <Hud n={lerp(6, 7, prog(t, at + 2, 0.1))} kg={m.kg} g={m.g} /></g>;
};

const Jupiter: React.FC<SP> = ({ t, w }) => {
  const at = w('Jupiter arrives') + 0.3; const merged = prog(t, at + 3.4, 0.1) >= 1; const m = step(t, w('one last time'), 7);
  const cmp = fade(t, w('same size'), 0.6) * (1 - fade(t, w('three and a half'), 0.5)); const sq = fade(t, w("can't stand"), 0.6);
  return <g><Sky t={t} />
    {cmp <= 0 && <g>
      <Planet kind={merged ? 'giant' : 'giant'} x={760} y={WY + 20} r={400} t={t} ring={0.6} />
      <Incoming kind="jupiter" t={t} a={at} d={3.5} fx={1900} fy={-300} tx={760} ty={WY + 20} r={460} />
      <Flash t={t} at={at + 3.3} x={760} y={WY + 20} r={500} /></g>}
    {cmp > 0 && <g opacity={cmp}><Planet kind="jupiter" x={560} y={500} r={330} t={t} label="JUPITER TODAY" la={1} /><Planet kind="giant" x={1360} y={500} r={340} t={t} label="ALL 8 PLANETS" la={1} />
      <T x={960} y={140} s={64} c={C.mustard}>+40% MASS · SAME SIZE</T></g>}
    <Tag x={1100} y={160} text="447 EARTHS = 1.4 JUPITERS" a={pop(t, w('four hundred forty-seven')) * (1 - cmp)} s={40} bg={C.mustard} c={C.ink} />
    <Tag x={1500} y={380} text="3.5 g" a={pop(t, w('three and a half'))} s={90} bg={C.red} />
    {sq > 0 && <g opacity={sq}><ellipse cx={1450} cy={840} rx={360} ry={50} fill={C.jup2} stroke={C.ink} strokeWidth={5} /><You x={1450} y={830} s={0.75} t={t} squash={0.8} rot={0} /><T x={1450} y={620} s={44} c={C.cream}>70 KG → 250 KG</T></g>}
    <Hud n={lerp(7, 8, prog(t, at + 3.3, 0.1))} kg={m.kg} g={m.g} /></g>;
};

const Glow: React.FC<SP> = ({ t, w }) => {
  const heat = fade(t, 0.5, 6);
  return <g><Sky t={t} tint={C.navy} />
    <g opacity={1 - heat}><Planet kind="giant" x={700} y={WY + 20} r={400} t={t} /></g>
    <g opacity={heat}><Planet kind="ember" x={700} y={WY + 20} r={400} t={t} /></g>
    <g transform="translate(1520,320)" opacity={fade(t, w("Sun's entire output"), 0.6)}><circle r={130} fill="url(#sunG)" stroke={C.ink} strokeWidth={5} />{[...Array(12)].map((_, i) => <path key={i} d={burst(30, 8, 2)} fill={C.mustard} transform={`rotate(${i * 30 + t * 8}) translate(0,-175)`} />)}
      <T x={0} y={240} s={40} c={C.mustard}>150 YEARS OF SUNLIGHT</T></g>
    <Tag x={1180} y={130} text="~2 × 10³⁶ JOULES" a={pop(t, w('joules'))} s={46} bg={C.orange} />
    <Tag x={1500} y={720} text="~2,000 °C EMBER" a={pop(t, w('two thousand degrees'))} s={46} bg={C.red} />
    <Tag x={1500} y={840} text="GLOWS ~1 MILLION YEARS" a={pop(t, w('million years'))} s={38} bg={C.mustard} c={C.ink} />
    <Diver x={240} y={820} s={0.45} t={t} wow={fade(t, w('ember'), 0.3)} tilt={10} />
    <Hud n={8} kg={250} g={3.5} /></g>;
};

const StarSc: React.FC<SP> = ({ t, w }) => {
  const bars: [string, number, string, string][] = [['ALL PLANETS', 1.4, C.ember, 'planets'], ['BROWN DWARF', 13, C.rust, 'brown dwarf'], ['SMALLEST STAR', 80, C.mustard, 'seventy-five']];
  const pie = fade(t, w('ninety-nine'), 0.8);
  return <g><Sky t={t} />
    <g opacity={1 - pie}>
      <T x={140} y={210} s={40} anchor="start" c={C.mustard}>MASS IN JUPITERS</T>
      {bars.map(([lab, v, c, k], i) => { const a = fade(t, i === 0 ? 0.6 : w(k), 1.2); const len = 1050 * Math.sqrt(v / 80) * a;
        return <g key={i} transform={`translate(140,${270 + i * 160})`}><rect x={0} y={0} width={Math.max(8, len)} height={100} rx={20} fill={c} stroke={C.ink} strokeWidth={5} />
          <T x={Math.max(8, len) + 24} y={66} s={44} anchor="start" a={a}>{`${lab} · ${v}`}</T></g>; })}
      <Tag x={1350} y={810} text="57× TOO SMALL" a={pop(t, w('fifty-seven'))} s={52} bg={C.red} />
      <Tag x={600} y={810} text="NOT A STAR" a={pop(t, w('the answer is no'))} s={50} bg={C.teal} />
    </g>
    {pie > 0 && <g opacity={pie} transform="translate(960,500)">
      <circle r={300} fill="url(#sunG)" stroke={C.ink} strokeWidth={6} />
      <path d={`M 0 0 L 0 -300 A 300 300 0 0 1 ${300 * Math.sin(0.0126)} ${-300 * Math.cos(0.0126)} Z`} fill={C.teal} stroke={C.ink} strokeWidth={3} />
      <T x={0} y={20} s={90} c={C.ink} stroke={C.cream}>SUN 99.8%</T>
      <Tag x={430} y={-280} text="PLANETS: CRUMBS" a={pop(t, w('crumbs'))} s={40} bg={C.teal} /></g>}
    <Hud n={8} kg={250} g={3.5} /></g>;
};

const Versions: React.FC<SP> = ({ t, w }) => {
  const v2 = w('Version two'); const studies: [string, string][] = [['1975 · THEIA HIT EARTH → MOON', 'Hartmann'], ['2018 · URANUS KNOCKED SIDEWAYS', 'Kegerreis'], ['2019 · JUPITER FUZZY CORE HIT', 'Liu']];
  const win = fade(t, w('So planets do merge'), 0.5);
  return <g><rect width={W} height={H} fill={C.cream} /><rect width={W} height={H} fill="url(#dotsC)" />
    {[0, 1].map((i) => { const x = i ? 1340 : 520; const a = pop(t, i ? v2 : 0.4);
      return <g key={i} opacity={clamp(a) * (i === 0 ? lerp(1, 0.5, win) : 1)} transform={`translate(${x},480) scale(${0.85 + 0.15 * eob(a)})`}>
        <rect x={-370 + 12} y={-340 + 12} width={i ? 820 : 680} height={660} rx={40} fill={C.ink} opacity={0.5} />
        <rect x={-370} y={-340} width={i ? 820 : 680} height={660} rx={40} fill={i ? C.navy : C.teal} stroke={C.ink} strokeWidth={6} />
        <T x={i ? 40 : -30} y={-260} s={46} c={i ? C.mustard : C.cream}>{i ? 'VERSION 2: GIANT IMPACTS' : 'VERSION 1: GENTLE'}</T>
        {i ? <g>{[0, 1, 2].map((j) => <g key={j} transform={`translate(-310,${-170 + j * 150})`} opacity={fade(t, w(studies[j][1]), 0.4)}>
            <path d={burst(46, 14, 6)} fill={C.orange} stroke={C.ink} strokeWidth={3} transform="translate(40,10)" />
            <text x={110} y={24} fontFamily={FONT} fontWeight={900} fontSize={32} fill={C.cream}>{studies[j][0]}</text></g>)}</g>
          : <g><Planet kind="giant" x={-30} y={-20} r={170} t={t} /><T x={-30} y={240} s={34}>NEVER HAPPENS</T></g>}</g>; })}
    {win > 0 && <rect x={910} y={120} width={880} height={720} rx={50} fill="none" stroke={C.orange} strokeWidth={16} opacity={win} />}
    <Tag x={1340} y={870} text="VIOLENT · NEVER ALL AT ONCE" a={pop(t, w('never all at once'))} s={34} bg={C.red} />
  </g>;
};

const End: React.FC<SP> = ({ t, w }) => <g><Sky t={t} />
  <g opacity={1 - fade(t, w('A:') - 0.6, 0.5)}><Planet kind="ember" x={960} y={560} r={330} t={t} /></g>
  {[0, 1].map((i) => { const x = i ? 1380 : 540; const a = pop(t, w(i ? 'Or B' : 'A:') - 0.2);
    return <g key={i} opacity={clamp(a)} transform={`translate(${x},500) scale(${0.85 + 0.15 * eob(a)})`}>
      <rect x={-330 + 12} y={-330 + 12} width={660} height={640} rx={40} fill={C.ink} opacity={0.5} />
      <rect x={-330} y={-330} width={660} height={640} rx={40} fill={i ? C.teal : C.rust} stroke={C.ink} strokeWidth={6} />
      <T x={0} y={-220} s={110} c={C.mustard}>{i ? 'B' : 'A'}</T>
      {i ? <g><Planet kind="ice" x={0} y={170} r={130} t={t} /><Balloon x={120} y={60} s={0.42} t={t} /></g>
        : <g><Planet kind="rocky" x={0} y={60} r={150} t={t} /></g>}
      <T x={0} y={290} s={38}>{i ? 'ICE GIANT · 1 g' : 'SUPER EARTH · 90× AIR'}</T></g>; })}
  {[['VENUS = HEAVY', 'Venus makes'], ['URANUS = LIGHT AGAIN', 'Uranus makes'], ['250 KG', 'two hundred fifty'], ['NOT A STAR', 'not a star']].map(([txt, k], i) => <Tag key={i} x={300 + i * 440} y={110} text={txt} a={pop(t, w(k) + 0.4) * (1 - fade(t, w('Now your turn'), 0.5))} s={34} bg={[C.venus2, C.teal, C.red, C.mustard][i]} c={i === 3 ? C.ink : C.cream} />)}
  <T x={960} y={140} s={80} c={C.mustard} a={pop(t, w('Now your turn'))}>YOUR PICK?</T></g>;

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, mars: Mars, venus: Venus, mercury: Mercury, uranus: Uranus, neptune: Neptune, saturn: Saturn, jupiter: Jupiter, glow: Glow, star: StarSc, versions: Versions, end: End };

// starburst wipe: a 12-point atomic starburst with the chapter title, grows from the centre then opens out
const SceneView: React.FC<{ comp: React.FC<SP>; w: SP['w']; dur: number; first: boolean; title: string }> = ({ comp: Comp, w, dur, first, title }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0.55, 0.55)); const cam = 1 + 0.025 * Math.sin(t * 0.12);
  const R = 1500 * (1 - k);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
    <g transform={`translate(${W / 2},${H / 2}) scale(${cam}) translate(${-W / 2},${-H / 2})`}><Comp t={t} w={w} dur={dur} /></g>
    {k < 1 && <g transform={`translate(${W / 2},${H / 2}) rotate(${k * 30})`}>
      <path d={burst(R + 400 * (1 - k), R * 0.82, 12)} fill={C.orange} stroke={C.ink} strokeWidth={8} />
      <path d={burst(R * 0.8, R * 0.66, 12)} fill={C.mustard} />
      <circle r={R * 0.62} fill={C.navy} /><circle r={R * 0.62} fill="url(#dots)" />
      <g opacity={1 - k * 2} transform={`rotate(${-k * 30})`}><text x={0} y={40} fontFamily={FONT} fontWeight={900} fontSize={120} fill={C.cream} textAnchor="middle" stroke={C.ink} strokeWidth={14} paintOrder="stroke" letterSpacing={4}>{title}</text></g></g>}
    <Frame />
  </svg></AbsoluteFill>;
};

export const Merge: React.FC<MergeProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.navy }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key];
      const w = (word: string, n = 0) => { const hits = sc.sents.filter((s) => s.text.toLowerCase().includes(word.toLowerCase())); return hits[n] ? hits[n].start : 9999; };
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}>
        <SceneView comp={Comp} w={w} dur={sc.dur} first={i === 0} title={sc.title} /></Sequence>; })}
    <Captions words={words} hot={/\d|MARS|VENUS|MERCURY|URANUS|NEPTUNE|SATURN|JUPITER|EARTH|STAR|SUN|GRAVITY|KILOS|HEAVY|LIGHT|SUPER|DIAMOND|THEIA|^A$|^B$|SEVENTY|NINETY|HUNDRED|FIFTY|FORTY|THOUSAND|MILLION/} accent={C.mustard} bottom={70} size={62} />
  </AbsoluteFill>;
};

// thumbnail art: a huge bright patchwork mega-planet (8 planets stitched together) with Saturn's ring,
// tiny scared Earth-size astronaut + diver for scale; bottom-right kept calm, left side for the frame text
export const MergeThumbArt: React.FC = () => {
  const r = 450; const cx = 1200, cy = 470;
  const parts: Kind[] = ['jupiter', 'saturn', 'neptune', 'uranus', 'venus', 'mars', 'earth', 'mercury'];
  const bright: Record<string, [string, string]> = { jupiter: ['#f6c98f', '#d9774a'], saturn: ['#ffd75e', '#e0a23a'], neptune: ['#3f7cf0', '#2453c4'], uranus: ['#9ff2f0', '#55c9d6'], venus: ['#ffe9a8', '#f0b84d'], mars: ['#ff6a3d', '#c4401f'], earth: ['#3fa2ff', '#5cd16a'], mercury: ['#c9c4bb', '#8f8a80'] };
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
    <Sky t={0.4} />
    <g transform={`translate(${cx},${cy})`}><path d={burst(r * 1.42, r * 1.12, 16)} fill={C.teal} opacity={0.9} /><path d={burst(r * 1.22, r * 1.05, 16)} fill={C.navy3} transform="rotate(11)" /></g>
    <g transform={`translate(${cx},${cy}) rotate(-16)`}><path d={`M ${-r * 1.75} 0 A ${r * 1.75} ${r * 0.38} 0 0 1 ${r * 1.75} 0`} stroke={C.cream} strokeWidth={56} fill="none" /></g>
    <clipPath id="tcl"><circle cx={cx} cy={cy} r={r} /></clipPath>
    <circle cx={cx + 22} cy={cy + 22} r={r} fill={C.ink} opacity={0.6} />
    <g clipPath="url(#tcl)">{parts.map((k, i) => { const a0 = i / 8 * Math.PI * 2 - Math.PI / 2 + 0.2, a1 = (i + 1) / 8 * Math.PI * 2 - Math.PI / 2 + 0.2; const R2 = r * 1.5; const [c1, c2] = bright[k];
      const id = `tw${i}`;
      return <g key={k}><clipPath id={id}><path d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * R2} ${cy + Math.sin(a0) * R2} L ${cx + Math.cos(a1) * R2} ${cy + Math.sin(a1) * R2} Z`} /></clipPath>
        <g clipPath={`url(#${id})`}><rect x={cx - r} y={cy - r} width={2 * r} height={2 * r} fill={c1} />
          {[...Array(9)].map((_, j) => <rect key={j} x={cx - r} y={cy - r + j * r * 0.23} width={2 * r} height={r * 0.09} fill={c2} opacity={0.75} />)}</g>
        <path d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * R2} ${cy + Math.sin(a0) * R2}`} stroke={C.ink} strokeWidth={8} /></g>; })}
      <circle cx={cx + r * 0.25} cy={cy + r * 0.2} r={r * 0.16} fill={C.red} stroke={C.ink} strokeWidth={6} />
      <circle cx={cx - r * 0.38} cy={cy - r * 0.42} r={r * 0.22} fill={C.white} opacity={0.35} />
      <circle cx={cx + r * 0.7} cy={cy + r * 0.7} r={r * 0.9} fill="none" stroke={C.ink} strokeWidth={r * 0.35} opacity={0.18} /></g>
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.ink} strokeWidth={12} />
    {[...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2 - Math.PI / 2 + 0.2; return <g key={i}>{[0.3, 0.55, 0.8].map((f) => <rect key={f} x={-5} y={-22} width={10} height={44} rx={4} fill={C.ink} transform={`translate(${cx + Math.cos(a) * r * f},${cy + Math.sin(a) * r * f}) rotate(${a * 180 / Math.PI})`} />)}</g>; })}
    <g transform={`translate(${cx},${cy}) rotate(-16)`}><path d={`M ${-r * 1.75} 0 A ${r * 1.75} ${r * 0.38} 0 0 0 ${r * 1.75} 0`} stroke={C.cream} strokeWidth={56} fill="none" /><path d={`M ${-r * 1.75} 0 A ${r * 1.75} ${r * 0.38} 0 0 0 ${r * 1.75} 0`} stroke={C.orange} strokeWidth={10} fill="none" /></g>
    <Planet kind="earth" x={260} y={820} r={60} t={0} />
    <Diver x={470} y={850} s={0.7} t={0} wow={1} tilt={-12} /></svg></AbsoluteFill>;
};
