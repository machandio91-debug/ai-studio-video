// Long: What If the Moon Fell Toward Earth and Couldn't Stop? – CHALKBOARD look (original).
// A dark green school board, everything drawn in coloured chalk that "writes on" (stroke draw-on), chalk grain + smudges,
// a teacher-style DISTANCE ruler HUD on the right (km + tide multiplier), sky-view scenes from a chalk horizon,
// slow camera pans across the board between beats, ERASER-WIPE transitions (a dusty swipe clears the board).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type MoonFallProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080;
const C = { board: '#1c2924', board2: '#22332c', w: '#f1efe4', y: '#f6e27c', p: '#f39bb6', b: '#8fd4f2', o: '#f6b46c', g: '#a9e5a0', dim: 'rgba(241,239,228,0.35)' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };
const D0 = 384400;
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

const Defs: React.FC = () => (<defs>
  <filter id="chalk" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves={2} seed={3} result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale={5} result="d" />
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.8 1.62" result="m" />
    <feComposite in="d" in2="m" operator="in" /></filter>
  <filter id="smudge"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.02" numOctaves={3} seed={11} /><feColorMatrix values="0 0 0 0 0.9  0 0 0 0 0.95  0 0 0 0 0.9  0 0 0 0.12 -0.02" /></filter>
  <filter id="dust"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.3" numOctaves={2} seed={5} /><feColorMatrix values="0 0 0 0 0.95  0 0 0 0 0.95  0 0 0 0 0.92  0 0 0 0.9 -0.15" /></filter>
  <radialGradient id="vig" cx="50%" cy="50%" r="75%"><stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.5} /></radialGradient>
  <radialGradient id="glow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor={C.y} stopOpacity={0.35} /><stop offset="1" stopColor={C.y} stopOpacity={0} /></radialGradient>
  <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1={0} y1={0} x2={0} y2={14} stroke={C.w} strokeWidth={3} opacity={0.5} /></pattern>
  <pattern id="hatchB" width={12} height={12} patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><line x1={0} y1={0} x2={0} y2={12} stroke={C.b} strokeWidth={3} opacity={0.55} /></pattern>
</defs>);

const Board: React.FC<{ seed?: number }> = () => (<g><rect x={-400} y={-400} width={W + 800} height={H + 800} fill={C.board} />
  <rect x={-400} y={-400} width={W + 800} height={H + 800} filter="url(#smudge)" /></g>);

// ---------- chalk primitives ----------
// draw-on: k 0..1
const Ln: React.FC<{ d: string; k?: number; col?: string; w?: number; dash?: string; fill?: string }> = ({ d, k = 1, col = C.w, w = 6, dash, fill = 'none' }) => k <= 0 ? null :
  dash ? <path d={d} fill={fill} stroke={col} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash} opacity={clamp(k * 1.4)} />
    : <path d={d} pathLength={1} fill={fill} stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 1" strokeDashoffset={1 - clamp(k)} />;
const circ = (x: number, y: number, r: number) => `M ${x + r} ${y} A ${r} ${r} 0 1 1 ${x - r} ${y} A ${r} ${r} 0 1 1 ${x + r} ${y}`;
const ell = (x: number, y: number, rx: number, ry: number) => `M ${x + rx} ${y} A ${rx} ${ry} 0 1 1 ${x - rx} ${y} A ${rx} ${ry} 0 1 1 ${x + rx} ${y}`;
const Txt: React.FC<{ x: number; y: number; size: number; col?: string; a?: number; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; rot?: number; w?: number }> = ({ x, y, size, col = C.w, a = 1, children, anchor = 'middle', rot = 0, w = 800 }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={w} fontSize={size} fill={col} textAnchor={anchor} opacity={clamp(a)} transform={rot ? `rotate(${rot} ${x} ${y})` : undefined}>{children}</text>;
// chalk box label that "pops"
const Box: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; a: number; wd?: number }> = ({ x, y, text, size = 40, col = C.y, a, wd }) => {
  if (a <= 0) return null; const w = wd ?? text.length * size * 0.62 + 60; const h = size * 1.7;
  return <g opacity={clamp(a * 1.5)} transform={`translate(${x},${y}) scale(${0.9 + 0.1 * eob(a)})`}>
    <Ln d={`M ${-w / 2} ${-h / 2} L ${w / 2} ${-h / 2 + 3} L ${w / 2 - 2} ${h / 2} L ${-w / 2 + 3} ${h / 2 - 2} Z`} k={a} col={col} w={5} />
    <Txt x={0} y={size * 0.35} size={size} col={col}>{text}</Txt></g>; };
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; col?: string; w?: number }> = ({ x1, y1, x2, y2, k, col = C.w, w = 7 }) => {
  if (k <= 0) return null; const ang = Math.atan2(y2 - y1, x2 - x1); const ex = lerp(x1, x2, clamp(k)), ey = lerp(y1, y2, clamp(k)); const h = 26;
  return <g><path d={`M ${x1} ${y1} L ${ex} ${ey}`} stroke={col} strokeWidth={w} strokeLinecap="round" />
    {k > 0.9 && <path d={`M ${ex - Math.cos(ang - 0.5) * h} ${ey - Math.sin(ang - 0.5) * h} L ${ex} ${ey} L ${ex - Math.cos(ang + 0.5) * h} ${ey - Math.sin(ang + 0.5) * h}`} stroke={col} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />}</g>; };

// Moon in chalk: outline, hatched shading, craters; crack 0..1, stretch >1 = rugby ball
const CRATERS: [number, number, number][] = [[-0.35, -0.3, 0.18], [0.3, -0.1, 0.13], [0.05, 0.38, 0.2], [-0.42, 0.25, 0.1], [0.4, 0.42, 0.08], [0.1, -0.55, 0.09]];
const CRACKS = ['M -0.7 -0.2 L -0.3 -0.05 L -0.1 -0.25 L 0.25 -0.15 L 0.6 -0.4', 'M -0.2 0.75 L -0.05 0.35 L 0.2 0.25 L 0.35 -0.1', 'M 0.75 0.2 L 0.45 0.3 L 0.3 0.6', 'M -0.6 0.45 L -0.3 0.3 L -0.25 0.0'];
const Moon: React.FC<{ x: number; y: number; r: number; k?: number; crack?: number; stretch?: number; glow?: number; rot?: number }> = ({ x, y, r, k = 1, crack = 0, stretch = 1, glow = 0, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${stretch},${1 / Math.sqrt(stretch)})`}>
    {glow > 0 && <circle r={r * 2.2} fill="url(#glow)" opacity={glow} />}
    <circle r={r} fill={C.board2} opacity={k > 0 ? 0.9 : 0} />
    <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${r * 0.55} ${r} 0 0 0 0 ${-r}`} fill="url(#hatch)" opacity={clamp(k * 2 - 1)} />
    <Ln d={circ(0, 0, r)} k={k} w={Math.max(4, r * 0.035)} />
    {CRATERS.map(([cx, cy, cr], i) => <Ln key={i} d={circ(cx * r, cy * r, cr * r)} k={k * 1.4 - 0.4 - i * 0.05} w={Math.max(3, r * 0.022)} col={C.dim} />)}
    {crack > 0 && CRACKS.map((d, i) => <g key={i} transform={`scale(${r})`}><Ln d={d} k={crack * 1.6 - i * 0.2} col={C.p} w={6 / r * 1.2 + 0.012} /></g>)}
  </g>);

// Earth in chalk: blue outline, green continents, ocean bulge ellipse along angle
const CONT = 'M -0.55 -0.45 C -0.3 -0.7 0.05 -0.55 0.05 -0.3 C 0.1 -0.1 -0.2 0.0 -0.15 0.25 C -0.1 0.5 -0.35 0.6 -0.45 0.35 C -0.6 0.1 -0.8 -0.2 -0.55 -0.45 Z M 0.3 -0.05 C 0.5 -0.2 0.75 0.0 0.7 0.3 C 0.65 0.55 0.4 0.7 0.3 0.5 C 0.2 0.3 0.15 0.1 0.3 -0.05 Z';
const Earth: React.FC<{ x: number; y: number; r: number; k?: number; bulge?: number; ang?: number; spin?: number }> = ({ x, y, r, k = 1, bulge = 0, ang = 0, spin = 0 }) => (
  <g transform={`translate(${x},${y})`}>
    {bulge > 0 && <g transform={`rotate(${ang})`}><path d={ell(0, 0, r * (1 + bulge), r * (1 - bulge * 0.35))} fill="url(#hatchB)" stroke={C.b} strokeWidth={4} opacity={0.9} /></g>}
    <circle r={r} fill={C.board} />
    <g transform={`rotate(${spin}) scale(${r})`} opacity={clamp(k * 2 - 0.6)}><path d={CONT} fill="none" stroke={C.g} strokeWidth={4 / r} /></g>
    <Ln d={circ(0, 0, r)} k={k} col={C.b} w={Math.max(4, r * 0.04)} /></g>);

// our bubble-diver mascot, chalk version (cameo)
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; flip?: boolean }> = ({ x, y, s, t, wow = 0, flip }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.2) * 5}) scale(${flip ? -s : s},${s}) rotate(${Math.sin(t * 1.3) * 3})`}>
    <circle r={100} fill={C.board} /><Ln d={circ(0, 0, 100)} w={7} col={C.b} />
    <path d="M -50 -62 Q -40 -76 -22 -80" stroke={C.w} strokeWidth={6} fill="none" strokeLinecap="round" />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill="none" stroke={C.w} strokeWidth={6} /><line x1={-28} y1={26} x2={28} y2={26} stroke={C.p} strokeWidth={10} />
    <circle cy={-30} r={30} fill={C.board} stroke={C.w} strokeWidth={6} /><rect x={-19} y={-41} width={38} height={20} rx={10} fill={C.b} opacity={0.7} />
    <line x1={-40} y1={0} x2={-46} y2={44} stroke={C.w} strokeWidth={10} strokeLinecap="round" /><line x1={40} y1={0} x2={46} y2={44} stroke={C.w} strokeWidth={10} strokeLinecap="round" />
    <line x1={0} y1={-92} x2={0} y2={-112} stroke={C.w} strokeWidth={6} /><circle cy={-116} r={8} fill={Math.sin(t * 5) > 0 ? C.y : C.p} />
    {wow > 0 && <text x={flip ? -170 : 120} y={-90} fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.y} opacity={wow} transform={flip ? 'scale(-1,1)' : undefined}>!</text>}</g>);

// sky view: chalk horizon + little town; moon above
const Horizon: React.FC<{ t: number; k?: number; y?: number }> = ({ k = 1, y = 820 }) => (<g>
  <Ln d={`M -100 ${y} Q 300 ${y - 30} 700 ${y - 6} T 1400 ${y - 10} T 2100 ${y}`} k={k} w={6} />
  {[[180, 70], [260, 110], [330, 60], [1500, 90], [1580, 130], [1660, 70], [1730, 100]].map(([x, h], i) => <Ln key={i} d={`M ${x} ${y - 4} L ${x} ${y - h} L ${x + 60} ${y - h} L ${x + 60} ${y - 4}`} k={k * 1.3 - i * 0.05} w={5} col={C.dim} />)}
  <Ln d={`M 980 ${y - 8} L 980 ${y - 90} M 950 ${y - 70} L 980 ${y - 120} L 1010 ${y - 70}`} k={k} w={5} col={C.g} /></g>);
const Compass: React.FC<{ x: number; y: number; a: number; hot?: 'W' | 'E' }> = ({ x, y, a, hot }) => a <= 0 ? null : (<g opacity={clamp(a)}>
  <Txt x={x - 60} y={y} size={46} col={hot === 'W' ? C.y : C.w}>W</Txt><Txt x={x + 60} y={y} size={46} col={hot === 'E' ? C.y : C.w}>E</Txt>
  <Ln d={`M ${x - 30} ${y - 16} L ${x + 30} ${y - 16}`} w={4} col={C.dim} /></g>);

// teacher's distance ruler HUD (right side)
const STOPS = [384400, 200000, 100000, 42164, 25000, 18000];
const yOf = (km: number) => lerp(150, 690, Math.log(D0 / km) / Math.log(D0 / 18000));
const Hud: React.FC<{ km: number; prev: number; t: number; label?: string }> = ({ km, prev, t, label }) => {
  const v = Math.exp(lerp(Math.log(prev), Math.log(km), ease(prog(t, 0.3, 1.6)))); const y = yOf(v); const tide = Math.pow(D0 / v, 3);
  return <g transform="translate(1690,0)">
    <rect x={-30} y={70} width={230} height={800} fill={C.board} opacity={0.75} />
    <Txt x={85} y={112} size={26} col={C.dim}>DISTANCE</Txt>
    <line x1={40} y1={150} x2={40} y2={690} stroke={C.w} strokeWidth={5} />
    {STOPS.map((d) => <g key={d}><line x1={28} y1={yOf(d)} x2={52} y2={yOf(d)} stroke={C.w} strokeWidth={4} /><Txt x={64} y={yOf(d) + 9} size={22} anchor="start" col={C.dim} w={700}>{d >= 100000 ? `${d / 1000}k` : `${Math.round(d / 1000)}k`}</Txt></g>)}
    <circle cx={40} cy={y} r={16} fill={C.y} /><Moon x={40} y={y} r={13} />
    <Txt x={85} y={760} size={34} col={C.y} w={900}>{fmt(v)}</Txt><Txt x={85} y={792} size={22} col={C.dim}>KM</Txt>
    <Txt x={85} y={846} size={30} col={C.b} w={900}>{label ?? `TIDES ×${tide < 10 ? tide.toFixed(1) : fmt(tide)}`}</Txt></g>; };

// tide gauge at a harbour
const Gauge: React.FC<{ x: number; y: number; lvl: number; max: number; t: number; a: number; label: string }> = ({ x, y, lvl, max, t, a, label }) => {
  if (a <= 0) return null; const hgt = 420; const wl = y - hgt * clamp(lvl / max) + Math.sin(t * 1.5) * 6;
  return <g opacity={clamp(a * 1.5)}>
    <line x1={x} y1={y} x2={x} y2={y - hgt} stroke={C.w} strokeWidth={6} />
    {[...Array(11)].map((_, i) => <g key={i}><line x1={x} y1={y - (hgt * i) / 10} x2={x + (i % 5 ? 18 : 34)} y2={y - (hgt * i) / 10} stroke={C.w} strokeWidth={4} />{i % 5 === 0 && <Txt x={x + 44} y={y - (hgt * i) / 10 + 10} size={26} anchor="start" col={C.dim}>{`${(max * i) / 10} m`}</Txt>}</g>)}
    <path d={`M ${x - 260} ${wl} Q ${x - 200} ${wl - 10} ${x - 130} ${wl} T ${x} ${wl} L ${x} ${y} L ${x - 260} ${y} Z`} fill="url(#hatchB)" stroke={C.b} strokeWidth={5} />
    <Ln d={`M ${x - 300} ${y - 130} L ${x - 170} ${y - 130} M ${x - 290} ${y - 130} L ${x - 290} ${y} M ${x - 190} ${y - 130} L ${x - 190} ${y}`} w={5} col={C.o} />
    <Txt x={x - 130} y={y + 60} size={34} col={C.y}>{label}</Txt></g>; };

// ---------- camera ----------
type Key = [number, number, number, number]; // time, cx, cy, zoom
const camAt = (t: number, keys: Key[]) => { let a = keys[0], b = keys[0];
  for (let i = 0; i < keys.length; i++) { if (keys[i][0] <= t) { a = keys[i]; b = keys[i + 1] ?? keys[i]; } }
  const k = b === a ? 0 : ease(clamp((t - a[0]) / Math.min(2.2, b[0] - a[0])));
  return { cx: lerp(a[1], b[1], k), cy: lerp(a[2], b[2], k), z: lerp(a[3], b[3], k) }; };
const Cam: React.FC<{ t: number; keys: Key[]; children: React.ReactNode }> = ({ t, keys, children }) => {
  const c = camAt(t, keys); return <g transform={`translate(${W / 2},${H / 2}) scale(${c.z}) translate(${-c.cx},${-c.cy})`}>{children}</g>; };

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; notext?: boolean }> = ({ t, notext }) => {
  const rise = ease(prog(t, 0, 14)); const mx = lerp(380, 820, rise), my = lerp(760, 360, rise);
  return <g><Horizon t={t} /><Moon x={mx} y={my} r={300} crack={notext ? 1 : fade(t, 4, 3)} glow={0.6} rot={-10} />
    <Arrow x1={mx - 240} y1={my + 260} x2={mx - 120} y2={my + 120} k={notext ? 0 : fade(t, 1.5, 0.8)} col={C.y} />
    <Compass x={260} y={960} a={notext ? 0 : fade(t, 2.5, 0.6)} hot="W" />
    <Diver x={1300} y={720} s={0.55} t={t} wow={notext ? 1 : fade(t, 3, 0.3)} flip /></g>;
};
const Hook: React.FC<SP> = ({ t, s }) => (<g>
  <Cam t={t} keys={[[0, 960, 560, 1.05], [s(2), 900, 520, 1.0], [s(3), 960, 540, 1.0]]}>
    <g opacity={1 - fade(t, s(3), 0.6)}><HookArt t={t} /></g>
    <g opacity={fade(t, s(3), 0.6)}>
      <Txt x={810} y={200} size={60} col={C.y} a={fade(t, s(3), 0.6)} w={900}>3 THINGS YOU WILL SEE</Txt>
      {[['TIDES FREEZE', s(4)], ['MOON RISES IN THE WEST', s(5)], ['THE MOON BREAKS', s(6)]].map(([txt, at], i) => <g key={i}>
        <Box x={810} y={360 + i * 170} text={`${i + 1}.  ${txt}`} size={48} col={[C.b, C.o, C.p][i]} a={pop(t, at as number)} wd={900} /></g>)}
      <Moon x={810} y={880} r={60} crack={fade(t, s(6), 1)} /></g>
  </Cam></g>);

const Rules: React.FC<SP> = ({ t, s }) => {
  const spiral = (k: number) => { const pts: string[] = []; for (let i = 0; i <= 80; i++) { const a = (i / 80) * Math.PI * 6; const r = lerp(380, 120, i / 80); pts.push(`${i ? 'L' : 'M'} ${640 + Math.cos(a) * r} ${520 + Math.sin(a) * r * 0.62}`); } return <Ln d={pts.join(' ')} k={k} col={C.y} w={5} />; };
  const a2 = fade(t, s(5), 0.6); const ma = Math.PI * 2 * ease(prog(t, s(1), 8)) * 1.5; const mr = lerp(380, 220, ease(prog(t, s(1), 8)));
  return <g><Cam t={t} keys={[[0, 900, 540, 1.0], [s(5), 1000, 540, 1.0], [s(8), 1000, 540, 1.0]]}>
    <g opacity={1 - a2}><Earth x={640} y={520} r={110} spin={t * 20} />{spiral(fade(t, s(1), 4))}
      <Moon x={640 + Math.cos(ma) * mr} y={520 + Math.sin(ma) * mr * 0.62} r={44} />
      <Box x={1150} y={250} text="SOMETHING STEALS ITS SPEED" size={40} col={C.p} a={pop(t, s(1))} />
      <Box x={1150} y={760} text="EARTH STILL SPINS: 24 H" size={40} col={C.b} a={pop(t, s(3))} /></g>
    <g opacity={a2}>
      <Ln d="M 1000 140 L 1000 860" k={fade(t, s(5), 0.8)} col={C.dim} w={5} />
      <Txt x={560} y={190} size={50} col={C.y}>2× CLOSER</Txt><Txt x={1440} y={190} size={50} col={C.y}>2× CLOSER</Txt>
      <Moon x={430} y={470} r={70} k={fade(t, s(5) + 0.5, 1)} /><Moon x={700} y={470} r={140} k={fade(t, s(6), 1)} />
      <Txt x={560} y={720} size={56} a={pop(t, s(6) + 0.6)}>LOOKS 2× WIDER</Txt>
      {[1, 8].map((v, i) => <g key={i}><rect x={1260 + i * 220} y={700 - v * 60 * fade(t, s(7) + i * 0.6, 0.8)} width={120} height={v * 60 * fade(t, s(7) + i * 0.6, 0.8)} fill="url(#hatchB)" stroke={C.b} strokeWidth={5} />
        <Txt x={1320 + i * 220} y={760} size={40} col={C.b}>{i ? 'NOW' : 'BEFORE'}</Txt></g>)}
      <Txt x={1440} y={830} size={56} col={C.p} a={pop(t, s(7) + 1.4)} w={900}>TIDES ×8</Txt>
    </g>
    <g opacity={fade(t, s(9), 0.5)}><rect x={300} y={330} width={1320} height={360} fill={C.board} opacity={0.95} />
      <Box x={960} y={510} text="HOW LONG WOULD A BROKEN MOON LAST?" size={50} col={C.y} a={pop(t, s(9))} wd={1240} /></g>
  </Cam></g>;
};

const Today: React.FC<SP> = ({ t, s }) => {
  const k1 = fade(t, s(0), 3); const mir = fade(t, s(4), 0.6);
  return <g><Cam t={t} keys={[[0, 960, 540, 1.0], [s(1), 960, 520, 1.0], [s(2), 520, 520, 1.6], [s(4), 960, 500, 1.0], [s(6), 960, 540, 1.0]]}>
    <Earth x={220} y={520} r={95} spin={t * 10} bulge={fade(t, s(2), 1) * 0.22} ang={0} /><Moon x={1500} y={520} r={26} k={fade(t, 0.5, 1)} />
    {[...Array(30)].map((_, i) => <circle key={i} cx={330 + i * 38} cy={520} r={15} fill="none" stroke={C.b} strokeWidth={3} opacity={clamp(k1 * 30 - i) * 0.8} />)}
    <Txt x={860} y={440} size={44} col={C.y} a={fade(t, s(1), 0.6)}>30 EARTHS FIT IN THE GAP</Txt>
    <Txt x={860} y={640} size={36} a={fade(t, 0.8, 0.6)} col={C.dim}>384,400 KM</Txt>
    <Box x={330} y={300} text="≈ 0.5 M" size={34} col={C.b} a={pop(t, s(2) + 0.6)} />
    <g opacity={mir * (1 - fade(t, s(6), 0.5))}><Ln d={`M 300 500 L ${lerp(300, 1480, fade(t, s(4) + 0.4, 1.2))} 518`} col={C.p} w={5} />
      <rect x={1470} y={490} width={34} height={22} fill="none" stroke={C.y} strokeWidth={4} /><Txt x={1490} y={420} size={34} col={C.y}>APOLLO MIRROR</Txt>
      <Txt x={1300} y={760} size={52} col={C.g} a={pop(t, s(3))} w={900}>+3.8 CM / YEAR →</Txt></g>
    <g opacity={fade(t, s(6), 0.5)}><Arrow x1={1450} y1={700} x2={1000} y2={700} k={fade(t, s(6), 0.8)} col={C.p} w={10} /><Txt x={1220} y={790} size={48} col={C.p}>IN OUR STORY</Txt></g>
    <Diver x={250} y={830} s={0.42} t={t} wow={fade(t, s(6) + 0.6, 0.3)} />
  </Cam></g>;
};

const Calendar: React.FC<{ x: number; y: number; days: number; a: number }> = ({ x, y, days, a }) => a <= 0 ? null : (<g opacity={clamp(a * 1.5)}>
  <Ln d={`M ${x - 150} ${y - 120} L ${x + 150} ${y - 120} L ${x + 150} ${y + 130} L ${x - 150} ${y + 130} Z`} w={5} />
  <Txt x={x} y={y - 70} size={30} col={C.dim}>1 MONTH =</Txt><Txt x={x} y={y + 40} size={110} col={C.y} w={900}>{days}</Txt><Txt x={x} y={y + 100} size={30} col={C.dim}>DAYS</Txt></g>);

const Half: React.FC<SP> = ({ t, s }) => {
  const sky = 1 - fade(t, s(5), 0.6);
  return <g><Cam t={t} keys={[[0, 960, 520, 1.0], [s(3), 900, 500, 1.06], [s(5), 960, 540, 1.0], [s(7), 1000, 560, 1.05]]}>
    <g opacity={sky}><Horizon t={t} /><Moon x={760} y={360} r={lerp(52, 100, fade(t, s(1), 1.4))} glow={0.4} />
      <Moon x={1180} y={330} r={52} k={1 - fade(t, s(1), 1.2)} />
      <Txt x={760} y={560} size={46} col={C.y} a={pop(t, s(1) + 0.4)}>≈ 2× WIDER · 4× BRIGHTER</Txt>
      <Calendar x={1350} y={450} days={10} a={pop(t, s(3))} /><Diver x={420} y={700} s={0.4} t={t} wow={fade(t, s(2), 0.3)} /></g>
    <g opacity={1 - sky}>
      <Gauge x={760} y={800} lvl={lerp(3, 21, fade(t, s(5) + 0.8, 3))} max={25} t={t} a={fade(t, s(5), 0.5)} label="3 M → ~20 M" />
      <Txt x={1300} y={300} size={70} col={C.b} w={900} a={pop(t, s(5))}>TIDES ×7</Txt>
      <Txt x={1300} y={390} size={36} col={C.dim} a={fade(t, s(6), 0.5)}>TWICE A DAY</Txt>
      {[0, 1, 2].map((i) => <g key={i} opacity={fade(t, s(7) + i * 0.3, 0.4)}><Ln d={`M ${1180 + i * 120} 620 L ${1180 + i * 120} 560 L ${1220 + i * 120} 530 L ${1260 + i * 120} 560 L ${1260 + i * 120} 620 Z`} w={5} col={C.o} />
        <Arrow x1={1220 + i * 120} y1={660} x2={1300 + i * 120} y2={660} k={fade(t, s(7) + 0.6 + i * 0.2, 0.6)} col={C.o} w={5} /></g>)}
      <Txt x={1360} y={740} size={36} col={C.o} a={fade(t, s(7) + 0.8, 0.5)}>MOVING INLAND</Txt></g>
  </Cam></g>;
};

const Hundred: React.FC<SP> = ({ t, s }) => {
  const sc2 = fade(t, s(4), 0.6); const sc3 = fade(t, s(7), 0.6); const ph = (t * 1.6) % (Math.PI * 2);
  return <g><Cam t={t} keys={[[0, 960, 520, 1.0], [s(1), 880, 480, 1.12], [s(2), 960, 520, 1.0], [s(4), 960, 540, 1.0], [s(7), 960, 540, 1.0], [s(8), 900, 560, 1.08]]}>
    <g opacity={(1 - sc2)}><Horizon t={t} /><Moon x={820} y={380} r={200} glow={0.8} />
      <Txt x={820} y={680} size={46} col={C.y} a={pop(t, s(1))}>15× BRIGHTER</Txt>
      <g transform="translate(1350,640)" opacity={fade(t, s(1) + 1, 0.5)}><Ln d="M -80 0 L 0 -20 L 80 0 L 80 60 L 0 40 L -80 60 Z M 0 -20 L 0 40" w={5} /><Txt x={0} y={120} size={30} col={C.dim}>READ AT MIDNIGHT</Txt></g>
      <g opacity={fade(t, s(2), 0.5)} transform="translate(1450,260)"><circle r={60} fill="none" stroke={C.w} strokeWidth={5} /><ellipse rx={Math.abs(Math.cos(ph)) * 60} ry={60} fill={C.w} opacity={0.85} transform={`translate(${Math.cos(ph) > 0 ? 0 : 0},0)`} />
        <Txt x={0} y={110} size={30} col={C.y}>3.5-DAY MONTH</Txt></g></g>
    <g opacity={sc2 * (1 - sc3)}><Earth x={700} y={520} r={190} spin={t * 6} bulge={0.3 * fade(t, s(4), 1.2)} ang={0} /><Moon x={1300} y={520} r={60} />
      <Txt x={700} y={170} size={70} col={C.b} w={900} a={pop(t, s(4))}>TIDES ×57</Txt>
      <Box x={1080} y={820} text="BULGE: TENS OF METRES" size={38} col={C.b} a={pop(t, s(5) + 0.4)} /></g>
    <g opacity={sc3}><Txt x={900} y={250} size={56} col={C.o} w={900}>THE GROUND FLEXES</Txt>
      <Ln d={Array.from({ length: 120 }, (_, i) => `${i ? 'L' : 'M'} ${300 + i * 10} ${560 + Math.sin(i * 0.15 + t * 3) * 30 * fade(t, s(7), 1) + (prog(t, s(8), 0.1) > 0 ? Math.sin(i * 2.7 + t * 40) * 60 * Math.exp(-Math.abs(i - 70) / 10) * fade(t, s(8), 0.3) : 0)}`).join(' ')} k={fade(t, s(7), 1)} col={C.o} w={6} />
      <Txt x={900} y={760} size={40} col={C.p} a={pop(t, s(8) + 0.4)}>MORE EARTHQUAKES?</Txt>
      <Txt x={900} y={900} size={64} col={C.y} w={900} a={pop(t, s(9))}>BUT THAT'S NOT THE WORST PART…</Txt></g>
  </Cam></g>;
};

const Sync: React.FC<SP> = ({ t, s }) => {
  const d1 = 1 - fade(t, s(5), 0.6); const d2 = fade(t, s(5), 0.6) * (1 - fade(t, s(8), 0.6)); const d3 = fade(t, s(8), 0.6);
  const spin = t * 30;
  return <g><Cam t={t} keys={[[0, 900, 540, 1.0], [s(2), 900, 540, 1.1], [s(3), 960, 540, 1.0], [s(5), 960, 540, 1.0], [s(8), 960, 540, 1.0]]}>
    <g opacity={d1}><Earth x={760} y={540} r={150} spin={spin} k={1} />
      <Ln d={circ(760, 540, 320)} k={fade(t, s(0), 1.2)} col={C.y} w={4} />
      {[0, 1, 2, 3, 4].map((i) => { const a = (spin * Math.PI) / 180 + (i / 5) * Math.PI * 2; return <g key={i} opacity={fade(t, s(1), 0.6)} transform={`translate(${760 + Math.cos(a) * 320},${540 + Math.sin(a) * 320}) rotate(${(a * 180) / Math.PI})`}><rect x={-12} y={-8} width={24} height={16} fill={C.w} /><line x1={-34} y1={0} x2={34} y2={0} stroke={C.b} strokeWidth={6} /></g>; })}
      <g opacity={fade(t, s(3), 0.6)}>{(() => { const a = (spin * Math.PI) / 180 - 0.6; return <><Moon x={760 + Math.cos(a) * 320} y={540 + Math.sin(a) * 320} r={70} /><line x1={760 + Math.cos(a) * 150} y1={540 + Math.sin(a) * 150} x2={760 + Math.cos(a) * 250} y2={540 + Math.sin(a) * 250} stroke={C.p} strokeWidth={5} strokeDasharray="10 10" /></>; })()}</g>
      <Box x={1350} y={260} text="42,164 KM" size={48} col={C.y} a={pop(t, s(0) + 0.5)} /><Box x={1350} y={420} text="1 ORBIT = 1 DAY" size={44} col={C.b} a={pop(t, s(2))} />
      <Txt x={1290} y={620} size={40} col={C.p} a={pop(t, s(3) + 0.8)}>THE MOON STOPS MOVING</Txt></g>
    <g opacity={d2}><Earth x={760} y={540} r={200} bulge={0.55 * fade(t, s(5) + 0.4, 2)} ang={0} spin={20} /><Moon x={1420} y={540} r={130} glow={0.4} />
      <Txt x={760} y={160} size={64} col={C.b} w={900} a={pop(t, s(5))}>THE TIDES FREEZE</Txt>
      <Box x={760} y={900} text="BULGE: HUNDREDS OF METRES" size={38} col={C.b} a={pop(t, s(6))} />
      <Txt x={760} y={330} size={32} col={C.o} a={pop(t, s(7))}>OCEANS DRAIN HERE ↓</Txt></g>
    <g opacity={d3}><Earth x={960} y={560} r={240} spin={20} /><path d="M 960 320 A 240 240 0 0 1 960 800 Z" fill={C.y} opacity={0.12} />
      <Moon x={1520} y={560} r={110} glow={0.5} />
      <Box x={500} y={250} text="NEVER SEES THE MOON" size={40} col={C.dim} a={pop(t, s(8) + 0.4)} />
      <Box x={1300} y={250} text="MOON NEVER SETS" size={40} col={C.y} a={pop(t, s(9))} /></g>
  </Cam></g>;
};

const West: React.FC<SP> = ({ t, s }) => {
  const a1 = 1 - fade(t, s(2), 0.6); const a2 = fade(t, s(2), 0.6) * (1 - fade(t, s(5), 0.6)); const a3 = fade(t, s(5), 0.6) * (1 - fade(t, s(7), 0.6)); const a4 = fade(t, s(7), 0.6);
  const cross = ((t - s(2)) / 9) % 1;
  return <g><Cam t={t} keys={[[0, 960, 540, 1.0], [s(1), 940, 530, 1.0], [s(2), 960, 540, 1.0], [s(4), 960, 500, 1.06], [s(5), 960, 540, 1.0], [s(7), 960, 540, 1.0]]}>
    <g opacity={a1}><Earth x={760} y={540} r={170} spin={t * 30} />
      <Ln d={circ(760, 540, 290)} col={C.y} w={4} dash="10 14" k={1} />
      {(() => { const a = t * 1.1; return <Moon x={760 + Math.cos(a) * 290} y={540 + Math.sin(a) * 290} r={60} />; })()}
      <Txt x={1260} y={340} size={38} col={C.y} a={pop(t, s(0) + 1)}>FASTER THAN EARTH SPINS</Txt>
      <Box x={1290} y={500} text="25,000 KM · 1 LAP ≈ 11 H" size={36} col={C.b} a={pop(t, s(1))} /></g>
    <g opacity={a2}><Horizon t={t} /><Moon x={lerp(80, 1800, clamp(cross))} y={760 - Math.sin(clamp(cross) * Math.PI) * 560} r={180} glow={0.5} crack={0.2} />
      <Compass x={300} y={890} a={1} hot="W" /><Arrow x1={300} y1={300} x2={700} y2={180} k={fade(t, s(3), 0.8)} col={C.y} />
      <Txt x={960} y={130} size={54} col={C.y} a={pop(t, s(3))} w={900}>RISES IN THE WEST</Txt>
      <Box x={1380} y={300} text="EVERY ~20 HOURS" size={38} col={C.o} a={pop(t, s(4))} /><Diver x={1300} y={720} s={0.4} t={t} wow={fade(t, s(3), 0.3)} flip /></g>
    <g opacity={a3}><circle cx={760} cy={540} r={220} fill="none" stroke={C.o} strokeWidth={7} /><path d="M 700 470 Q 760 440 820 500 M 650 600 Q 700 560 760 620" stroke={C.o} strokeWidth={4} fill="none" />
      {(() => { const a = t * 1.6; return <g transform={`translate(${760 + Math.cos(a) * 330},${540 + Math.sin(a) * 330})`}><ellipse rx={36} ry={26} fill="none" stroke={C.w} strokeWidth={5} /><circle cx={-8} cy={-4} r={7} fill="none" stroke={C.dim} strokeWidth={3} /></g>; })()}
      <Txt x={760} y={240} size={54} col={C.o} w={900}>MARS</Txt><Box x={1280} y={420} text="PHOBOS DOES THIS TODAY" size={38} col={C.y} a={pop(t, s(5) + 0.6)} />
      <Txt x={1280} y={600} size={36} col={C.dim} a={fade(t, s(6), 0.5)}>…AND IT IS FALLING TOO</Txt></g>
    <g opacity={a4}><Earth x={760} y={540} r={220} spin={t * 30} bulge={0.35} ang={(t * 1.1 * 180) / Math.PI - 15} />
      {(() => { const a = t * 1.1; return <Moon x={760 + Math.cos(a) * 400} y={540 + Math.sin(a) * 400} r={70} />; })()}
      <Box x={1300} y={160} text="WAVES CHASE THE MOON" size={38} col={C.b} a={pop(t, s(7) + 0.5)} /><Txt x={1300} y={260} size={36} col={C.dim} a={fade(t, s(8), 0.5)}>AGAIN AND AGAIN</Txt></g>
  </Cam></g>;
};

const Cracks: React.FC<SP> = ({ t, s }) => {
  const st = lerp(1, 1.35, fade(t, s(2), 1.6)); const shake = prog(t, s(4), 0.1) > 0 ? Math.sin(t * 50) * 6 * fade(t, s(4), 0.3) * (1 - fade(t, s(7), 0.5)) : 0;
  return <g><Cam t={t} keys={[[0, 960, 540, 1.0], [s(1), 1060, 540, 1.1], [s(4), 960, 540, 1.0], [s(5), 1100, 500, 1.25], [s(6), 960, 540, 1.0]]}>
    <Earth x={300} y={540} r={170} spin={t * 20} />
    <g transform={`translate(${shake},0)`}><Moon x={1100} y={540} r={240} stretch={st} crack={fade(t, s(5), 2.2)} /></g>
    <Arrow x1={820} y1={540} x2={480} y2={540} k={fade(t, s(1), 0.8)} col={C.p} w={14} /><Arrow x1={1380} y1={540} x2={1200} y2={540} k={fade(t, s(1) + 0.4, 0.8)} col={C.p} w={6} />
    <Txt x={650} y={470} size={36} col={C.p} a={fade(t, s(1), 0.5)}>STRONG</Txt><Txt x={1420} y={470} size={30} col={C.p} a={fade(t, s(1) + 0.4, 0.5)}>WEAK</Txt>
    <Box x={1100} y={150} text="STRETCHED LIKE A RUGBY BALL" size={40} col={C.y} a={pop(t, s(2) + 0.5)} />
    <Box x={1100} y={850} text="MOONQUAKES: STRONG + CONSTANT" size={38} col={C.o} a={pop(t, s(4))} />
    <g opacity={fade(t, s(6), 0.6)}><Ln d={circ(300, 540, 420)} col={C.p} w={6} dash="18 14" k={1} /><Txt x={300} y={90} size={44} col={C.p} w={900}>ROCHE LIMIT</Txt></g>
    <Diver x={1700} y={880} s={0.38} t={t} wow={fade(t, s(4), 0.3)} flip />
  </Cam></g>;
};

const PIECES = Array.from({ length: 26 }, (_, i) => { const a = i * 2.39996; const d = Math.sqrt((i + 0.5) / 26); return { x: Math.cos(a) * d, y: Math.sin(a) * d, r: 0.07 + ((i * 37) % 10) / 100 }; });
const Roche: React.FC<SP> = ({ t, s }) => {
  const brk = fade(t, s(3), 6); const sky = fade(t, s(7), 0.6);
  return <g><Cam t={t} keys={[[0, 960, 540, 1.0], [s(1), 760, 400, 1.15], [s(3), 1000, 540, 1.0], [s(5), 1100, 540, 1.15], [s(7), 960, 540, 1.0]]}>
    <g opacity={1 - sky}><Earth x={330} y={540} r={150} spin={t * 20} /><Ln d={circ(330, 540, 470)} col={C.p} w={6} dash="18 14" k={1} /><Txt x={330} y={1010} size={36} col={C.p}>≈ 18,000 KM</Txt>
      <Box x={760} y={150} text="1848 · ÉDOUARD ROCHE" size={40} col={C.y} a={pop(t, s(1))} />
      {brk <= 0.01 ? <Moon x={1100} y={540} r={230} stretch={1.35} crack={1} />
        : <g>{PIECES.map((p, i) => { const sp = brk * (0.6 + (i % 5) * 0.12); const ang = Math.atan2(p.y, p.x);
          return <g key={i} transform={`translate(${1100 + p.x * 200 * 1.35 + Math.cos(ang) * sp * 160},${540 + p.y * 180 + Math.sin(ang) * sp * 110 - sp * 30})`}><Ln d={circ(0, 0, p.r * 240)} col={i % 4 ? C.w : C.o} w={5} k={1} /></g>; })}
          <ellipse cx={1100} cy={540} rx={320 + brk * 200} ry={220 + brk * 120} fill="none" stroke={C.dim} strokeWidth={3} strokeDasharray="2 14" /></g>}
      {['DUST', 'MOUNTAINS', 'COUNTRY-SIZED BLOCKS'].map((w, i) => <Txt key={w} x={[620, 940, 1320][i]} y={250} size={36} col={[C.dim, C.w, C.o][i]} a={pop(t, s(4 + i))}>{w}</Txt>)}</g>
    <g opacity={sky}><Horizon t={t} /><g transform="translate(900,450)">{PIECES.map((p, i) => <Ln key={i} d={circ(p.x * 440, p.y * 300, p.r * 440)} col={i % 4 ? C.w : C.o} w={6} k={1} />)}</g>
      <Txt x={900} y={110} size={56} col={C.y} w={900} a={pop(t, s(7) + 0.3)}>20× WIDER, COMING APART</Txt></g>
  </Cam></g>;
};

const RingDiagram: React.FC<{ t: number; k: number; tilt: number }> = ({ t, k, tilt }) => (<g transform="translate(760,540)">
  <g transform={`rotate(${tilt})`}>{Array.from({ length: 90 }, (_, i) => { const a = (i / 90) * Math.PI * 2 + t * 0.4; const spread = clamp(k * 1.3 - (i % 9) / 12);
    const r = 330 + ((i * 13) % 7) * 8; return <circle key={i} cx={Math.cos(a) * r * lerp(0.1, 1, spread) + (1 - spread) * 330} cy={Math.sin(a) * r * 0.28 * lerp(0.1, 1, spread)} r={4 + (i % 4)} fill={C.w} opacity={0.85} />; })}</g>
  <Earth x={0} y={0} r={150} spin={t * 20} /></g>);
const Ring: React.FC<SP> = ({ t, s }) => {
  const v1 = 1 - fade(t, s(3), 0.6); const v2 = fade(t, s(3), 0.6) * (1 - fade(t, s(4), 0.6)); const v3 = fade(t, s(4), 0.6) * (1 - fade(t, s(5), 0.6)); const v4 = fade(t, s(5), 0.6);
  return <g><Cam t={t} keys={[[0, 960, 540, 1.0], [s(1), 860, 540, 1.1], [s(3), 960, 540, 1.0], [s(5), 960, 540, 1.0], [s(6), 960, 520, 1.06]]}>
    <g opacity={v1}><RingDiagram t={t} k={fade(t, s(0), 6)} tilt={lerp(-24, 0, fade(t, s(2), 3))} />
      <Box x={1320} y={300} text="EARTH HAS A RING" size={46} col={C.y} a={pop(t, s(1))} /><Txt x={1320} y={460} size={36} col={C.dim} a={fade(t, s(2), 0.5)}>PULLED TO THE EQUATOR</Txt></g>
    <g opacity={v2}><Horizon t={t} /><rect x={930} y={-100} width={60} height={920} fill={C.w} opacity={0.18} /><Ln d="M 960 820 L 960 -100" col={C.w} w={10} k={fade(t, s(3), 1.5)} />
      <Txt x={1300} y={300} size={44} col={C.y} a={pop(t, s(3) + 0.6)}>FROM THE EQUATOR</Txt></g>
    <g opacity={v3}><Horizon t={t} /><Ln d="M 120 820 Q 960 -60 1800 820" col={C.w} w={26} k={fade(t, s(4), 1.6)} /><Ln d="M 160 820 Q 960 0 1760 820" col={C.board} w={6} k={fade(t, s(4) + 0.6, 1.6)} />
      <path d="M 820 230 Q 960 200 1100 230 L 1060 300 Q 960 280 860 300 Z" fill={C.board} opacity={0.9} />
      <Txt x={960} y={130} size={44} col={C.y} a={pop(t, s(4) + 0.6)}>FROM THE FAR NORTH: AN ARCH</Txt></g>
    <g opacity={v4}><g transform="translate(760,520)"><ellipse rx={420} ry={110} fill="none" stroke={C.o} strokeWidth={14} /><ellipse rx={340} ry={85} fill="none" stroke={C.y} strokeWidth={8} />
      <circle r={190} fill={C.board} /><Ln d={circ(0, 0, 190)} col={C.o} w={7} k={1} /><path d="M -186 -30 Q 0 -10 186 -30 M -180 40 Q 0 60 180 40" stroke={C.o} strokeWidth={4} fill="none" />
      <path d="M -420 0 A 420 110 0 0 0 420 0" fill="none" stroke={C.o} strokeWidth={14} /></g>
      <Txt x={760} y={160} size={54} col={C.o} w={900}>SATURN</Txt>
      <Box x={760} y={830} text="HOW LONG WOULD IT LAST?" size={44} col={C.y} a={pop(t, s(6))} /></g>
  </Cam></g>;
};

const Versions: React.FC<SP> = ({ t, s }) => {
  const ours = fade(t, s(8), 0.6);
  const Sat: React.FC<{ x: number; drops?: number; clean?: boolean }> = ({ x, drops = 0 }) => (<g transform={`translate(${x},460)`}>
    <ellipse rx={300} ry={80} fill="none" stroke={C.y} strokeWidth={12} /><circle r={140} fill={C.board} /><Ln d={circ(0, 0, 140)} col={C.o} w={6} k={1} />
    <path d="M -300 0 A 300 80 0 0 0 300 0" fill="none" stroke={C.y} strokeWidth={12} />
    {drops > 0 && [...Array(10)].map((_, i) => { const ph = (t * 0.6 + i * 0.1) % 1; const xx = lerp(i % 2 ? 240 : -240, i % 2 ? 60 : -60, ph);
      return <circle key={i} cx={xx} cy={lerp(10, -110 + (i % 3) * 30, ph) * (i % 2 ? 1 : -1)} r={6} fill={C.b} opacity={drops * (1 - ph)} />; })}</g>);
  return <g><Cam t={t} keys={[[0, 960, 540, 1.0], [s(1), 520, 520, 1.15], [s(4), 960, 540, 1.0], [s(5), 1400, 520, 1.15], [s(8), 960, 540, 1.0]]}>
    <g opacity={1 - ours}>
      <Ln d="M 960 90 L 960 900" k={1} col={C.dim} w={5} />
      <Txt x={480} y={110} size={50} col={C.g} w={900}>VERSION 1: IT LASTS</Txt><Txt x={1440} y={110} size={50} col={C.p} w={900} a={fade(t, s(4), 0.6)}>VERSION 2: IT RAINS AWAY</Txt>
      <g opacity={fade(t, s(1), 0.6)}><Sat x={480} /></g>
      <Box x={480} y={680} text="HYODO ET AL. 2024 · NATURE GEOSCIENCE" size={28} col={C.y} a={pop(t, s(2))} />
      <Txt x={480} y={800} size={44} col={C.g} a={pop(t, s(3) + 1)} w={900}>BILLIONS OF YEARS?</Txt>
      <g opacity={fade(t, s(4), 0.6)}><Sat x={1440} drops={fade(t, s(5), 1)} /></g>
      <Box x={1440} y={680} text="NASA-LED · CASSINI + KECK · 2018" size={28} col={C.y} a={pop(t, s(5))} />
      <Txt x={1440} y={800} size={44} col={C.p} a={pop(t, s(6))} w={900}>≈ 300 MILLION YEARS</Txt></g>
    <g opacity={ours}><RingDiagram t={t} k={1} tilt={0} />
      <Box x={1350} y={260} text="ROCK, NOT ICE" size={46} col={C.o} a={pop(t, s(8))} /><Box x={1350} y={420} text="CLOSE TO OUR AIR" size={40} col={C.b} a={pop(t, s(8) + 1)} />
      <Txt x={1350} y={720} size={200} col={C.y} w={900} a={pop(t, s(9))}>?</Txt></g>
  </Cam></g>;
};

const Rain: React.FC<SP> = ({ t, s }) => {
  const imp = s(4) + 0.6; const fl = prog(t, imp - 1.2, 1.2); const boom = prog(t, imp, 1.2);
  return <g><Cam t={t} keys={[[0, 960, 540, 1.0], [s(2), 960, 500, 1.06], [s(4), 1200, 600, 1.15], [s(6), 960, 540, 1.0]]}>
    <Horizon t={t} /><Ln d="M 120 820 Q 960 -60 1800 820" col={C.w} w={14} k={1} />
    {[...Array(14)].map((_, i) => { const ph = (t * 0.7 + i * 0.137) % 1; const x0 = (i * 211) % 1700 + 100; const a = fade(t, s(1), 0.6);
      return <line key={i} x1={x0 + ph * 260} y1={60 + ph * 420 + (i % 3) * 40} x2={x0 + ph * 260 - 90} y2={60 + ph * 420 + (i % 3) * 40 - 60} stroke={C.y} strokeWidth={5} strokeLinecap="round" opacity={a * Math.sin(ph * Math.PI)} />; })}
    <Txt x={960} y={210} size={52} col={C.y} a={pop(t, s(1))} w={900}>SHOOTING STARS ALL NIGHT</Txt>
    {fl > 0 && boom < 1 && <g opacity={1 - boom}><circle cx={lerp(700, 1300, fl)} cy={lerp(100, 800, fl)} r={46} fill={C.board} stroke={C.o} strokeWidth={8} />
      <line x1={lerp(700, 1300, fl)} y1={lerp(100, 800, fl)} x2={lerp(700, 1300, fl) - 200} y2={lerp(100, 800, fl) - 230} stroke={C.o} strokeWidth={18} strokeLinecap="round" opacity={0.6} /></g>}
    {boom > 0 && <g opacity={1 - prog(t, imp + 3, 1)}>{[...Array(12)].map((_, i) => { const a = -Math.PI + (i / 11) * Math.PI; return <line key={i} x1={1300} y1={810} x2={1300 + Math.cos(a) * 380 * ease(boom)} y2={810 + Math.sin(a) * 300 * ease(boom)} stroke={i % 2 ? C.o : C.y} strokeWidth={8} strokeLinecap="round" />; })}</g>}
    <Box x={960} y={600} text="LIKE THE DINOSAUR IMPACT · 66 MILLION YEARS AGO" size={30} col={C.o} a={pop(t, s(4) + 1)} />
    <Diver x={380} y={720} s={0.4} t={t} wow={fade(t, imp, 0.3)} />
    <Txt x={960} y={560} size={56} col={C.y} a={pop(t, s(7))} w={900}>THE 3 ANSWERS…</Txt>
  </Cam></g>;
};

const End: React.FC<SP> = ({ t, s }) => {
  const p1 = 1 - fade(t, s(3), 0.6); const p2 = fade(t, s(3), 0.6) * (1 - fade(t, s(6), 0.6)); const p3 = fade(t, s(6), 0.6) * (1 - fade(t, s(8) + 3, 0.6)); const p4 = fade(t, s(8) + 3, 0.6);
  return <g><Cam t={t} keys={[[0, 960, 540, 1.0], [s(3), 960, 540, 1.0], [s(6), 960, 540, 1.0], [s(9), 960, 540, 1.0]]}>
    <g opacity={p1}>{[['TIDES FREEZE', '42,164 KM'], ['RISES IN THE WEST', 'BELOW 42,164 KM'], ['THE MOON BREAKS', '≈ 18,000 KM']].map(([a, b], i) => <g key={i}>
      <Box x={760} y={260 + i * 200} text={`${i + 1}.  ${a}`} size={46} col={[C.b, C.o, C.p][i]} a={pop(t, s(i))} wd={820} />
      <Txt x={1220} y={276 + i * 200} size={46} col={C.y} anchor="start" a={pop(t, s(i) + 1)} w={900}>{`✓ ${b}`}</Txt></g>)}</g>
    <g opacity={p2}><Earth x={500} y={540} r={130} spin={t * 20} /><Moon x={lerp(1200, 1450, fade(t, s(4), 3))} y={540} r={60} />
      <Arrow x1={1250} y1={700} x2={1600} y2={700} k={fade(t, s(4), 1)} col={C.g} w={9} /><Txt x={1420} y={790} size={46} col={C.g} w={900}>+3.8 CM / YEAR</Txt>
      <Txt x={960} y={200} size={60} col={C.y} w={900} a={pop(t, s(3))}>NONE OF THIS IS HAPPENING</Txt></g>
    <g opacity={p3}>{[0, 1].map((i) => { const x = i ? 1300 : 620; const a = pop(t, s(6) + i * 0.4);
      return <g key={i} opacity={clamp(a)}><Ln d={`M ${x - 280} 200 L ${x + 280} 204 L ${x + 276} 860 L ${x - 278} 856 Z`} col={i ? C.b : C.y} w={6} k={a} />
        <Txt x={x} y={290} size={90} col={i ? C.b : C.y} w={900}>{i ? 'B' : 'A'}</Txt>
        {i ? <g><Ln d={`M ${x - 240} 760 Q ${x} 330 ${x + 240} 760`} col={C.w} w={16} k={1} /><Txt x={x} y={820} size={36}>A RING ACROSS THE SKY</Txt></g>
          : <g><Moon x={x} y={560} r={180} glow={0.5} /><Txt x={x} y={820} size={36}>A MOON 9× WIDER</Txt></g>}</g>; })}
      <Txt x={960} y={130} size={52} col={C.w} w={900} a={pop(t, s(6))}>ONE NIGHT. WHICH SKY?</Txt></g>
    <g opacity={p4}><Txt x={960} y={220} size={46} col={C.dim}>WATCH NEXT</Txt>
      <Ln d="M 560 300 L 1360 304 L 1356 760 L 564 756 Z" col={C.y} w={6} k={fade(t, s(8) + 3, 1)} />
      <Earth x={960} y={520} r={lerp(170, 90, (t % 4) / 4)} spin={t * 20} /><Ln d={circ(960, 520, 170)} col={C.dim} w={4} dash="10 12" k={1} />
      <Txt x={960} y={850} size={44} col={C.y} w={900}>WHAT IF EARTH SHRANK EVERY DAY?</Txt></g>
  </Cam></g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, today: Today, half: Half, hundred: Hundred, sync: Sync, west: West, cracks: Cracks, roche: Roche, ring: Ring, versions: Versions, rain: Rain, end: End };
const DIST: Record<string, [number, number, string?]> = { hook: [25000, 25000], rules: [384400, 384400], today: [384400, 384400], half: [384400, 200000], hundred: [200000, 100000], sync: [100000, 42164], west: [42164, 25000], cracks: [25000, 21000], roche: [21000, 18000], ring: [18000, 18000, 'BROKEN'] };
const TITLES: Record<string, string> = { rules: 'THE RULES', today: '384,400 KM · TODAY', half: '200,000 KM', hundred: '100,000 KM', sync: '42,164 KM · TIDES FREEZE', west: '25,000 KM · RISING IN THE WEST', cracks: 'CRACKS', roche: '18,000 KM · THE ROCHE LIMIT', ring: 'A RING AROUND EARTH', versions: 'TWO VERSIONS', rain: 'MOON RAIN', end: 'YOUR TURN' };

// eraser wipe: a dusty band sweeps right-to-left, revealing the new board behind it
const Eraser: React.FC<{ k: number }> = ({ k }) => k <= 0 || k >= 1 ? null : (() => { const x = lerp(W + 300, -500, ease(k));
  return <g><rect x={x + 150} y={-50} width={W + 600} height={H + 100} fill={C.board} opacity={1 - ease(k) * 0.0} />
    <rect x={x - 120} y={-50} width={300} height={H + 100} filter="url(#dust)" opacity={0.85} />
    <g transform={`translate(${x + 30},${H / 2 + Math.sin(k * 20) * 40})`}><rect x={-70} y={-160} width={140} height={320} rx={18} fill="#8a6a46" /><rect x={-70} y={-160} width={140} height={60} rx={18} fill="#c9c3b5" /></g></g>; })();

const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; dist?: [number, number, string?]; title?: string }> = ({ comp: Comp, s, dur, first, dist, title }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Board />
    <g filter="url(#chalk)"><Comp t={t} s={s} dur={dur} />
      {dist && <Hud km={dist[1]} prev={dist[0]} t={t} label={dist[2]} />}
      {title && t < 3.4 && <g opacity={fade(t, 0.5, 0.4) * (1 - prog(t, 2.9, 0.5))}><rect x={W / 2 - title.length * 15 - 40} y={H - 300} width={title.length * 30 + 80} height={74} fill={C.board} />
        <Ln d={`M ${W / 2 - title.length * 15 - 40} ${H - 300} l ${title.length * 30 + 80} 2 l -2 72 l ${-(title.length * 30 + 76)} -2 Z`} col={C.y} w={5} k={fade(t, 0.5, 0.6)} />
        <Txt x={W / 2} y={H - 248} size={42} col={C.y} w={900}>{title}</Txt></g>}</g>
    <rect width={W} height={H} fill="url(#vig)" />
    {!first && <Eraser k={t / 0.7} />}</svg></AbsoluteFill>;
};

export const MoonFall: React.FC<MoonFallProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.board }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} dist={DIST[sc.key]} title={TITLES[sc.key]} /></Sequence>; })}
    <Captions words={words} hot={/\d|MOON|EARTH|TIDES?|WEST|RING|ROCHE|SATURN|PHOBOS|MARS|APOLLO|FREEZE|BREAKS?|^A$|^B$/} accent={C.y} bottom={60} size={66} />
  </AbsoluteFill>;
};

// thumbnail hero art (SCIENCE ALERT frame added by pipelines/moonfall_long/thumb_alert.js)
export const MoonFallThumbArt: React.FC = () => (<AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Board />
  <g filter="url(#chalk)"><Horizon t={0} y={900} /><Moon x={1250} y={480} r={420} crack={1} glow={0.7} rot={-10} />
    <Diver x={420} y={780} s={0.6} t={0} wow={1} /></g><rect width={W} height={H} fill="url(#vig)" /></svg></AbsoluteFill>);
