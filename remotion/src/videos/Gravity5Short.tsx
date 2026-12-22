// Short: What If Gravity Doubled for 5 Seconds? – THERMAL CAMERA look (original).
// Every frame is seen through an infrared camera: cold black-violet background, bodies drawn in the "iron" heat palette
// (purple → magenta → red → orange → yellow → white-hot), viewfinder brackets, crosshair, temperature scale bar.
// Transition = a white-hot RECALIBRATION sweep (a bright band scans down, new image above it).
// HUD = a 5-segment stopwatch ring (T+ N S) + a g-meter. Teaser for Long #13 (Gravity). Loop: the end becomes the hook.
// No SVG filters (speed rule): heat glow = layered strokes + radial gradients.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type Gravity5ShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const P = { bg: '#07020f', cold: '#170b3d', ui: '#9fe7ff', white: '#fff6d8', hot: '#ffc23a', red: '#e5304a', mag: '#9b1f8f' };
const IRON = ['#120838', '#3a1678', '#7c1c8e', '#c22a63', '#ec5a26', '#f9a21e', '#ffe066', '#fffbe8'];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
// heat value 0..1 -> iron palette colour
const iron = (v: number) => { v = clamp(v) * (IRON.length - 1); const i = Math.min(IRON.length - 2, Math.floor(v)); const f = v - i;
  const a = hex(IRON[i]), b = hex(IRON[i + 1]); return `rgb(${a.map((x, j) => Math.round(lerp(x, b[j], f))).join(',')})`; };

const Defs: React.FC = () => (<defs>
  <radialGradient id="glowHot"><stop offset="0" stopColor={IRON[6]} stopOpacity={0.55} /><stop offset="0.5" stopColor={IRON[4]} stopOpacity={0.25} /><stop offset="1" stopColor={IRON[2]} stopOpacity={0} /></radialGradient>
  <radialGradient id="glowCold"><stop offset="0" stopColor={IRON[2]} stopOpacity={0.5} /><stop offset="1" stopColor={IRON[0]} stopOpacity={0} /></radialGradient>
  <linearGradient id="scale" x1="0" y1="1" x2="0" y2="0">{IRON.map((c, i) => <stop key={i} offset={i / (IRON.length - 1)} stopColor={c} />)}</linearGradient>
  <linearGradient id="sweep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={IRON[7]} stopOpacity={0} /><stop offset="0.55" stopColor={IRON[6]} stopOpacity={0.9} /><stop offset="0.8" stopColor={IRON[7]} /><stop offset="1" stopColor={IRON[3]} stopOpacity={0.6} /></linearGradient>
  <pattern id="scan" width={8} height={6} patternUnits="userSpaceOnUse"><rect width={8} height={2} fill="#000" opacity={0.35} /></pattern>
</defs>);

// cold room: dark floor + faint warm wall patches
const Room: React.FC<{ t: number; floor?: number; heat?: number }> = ({ t, floor = 1380, heat = 0 }) => (<g>
  <rect width={W} height={H} fill={P.bg} />
  {[...Array(9)].map((_, i) => <circle key={i} cx={rnd(i) * W} cy={200 + rnd(i + 30) * 1000} r={120 + rnd(i + 60) * 200} fill="url(#glowCold)" opacity={0.35 + 0.15 * Math.sin(t * 0.8 + i)} />)}
  <rect x={0} y={floor} width={W} height={H - floor} fill={P.cold} />
  <line x1={0} y1={floor} x2={W} y2={floor} stroke={IRON[2]} strokeWidth={6} />
  {heat > 0 && <ellipse cx={540} cy={floor + 10} rx={360} ry={60} fill="url(#glowHot)" opacity={heat} />}
</g>);

// thermal human figure. k = knee bend 0..1, hop = lift in px, heat per part: head / body / legs
type Heat = { head: number; body: number; legs: number };
const Person: React.FC<{ x: number; y: number; s?: number; k?: number; hop?: number; heat?: Heat; arms?: number; t: number }> = ({ x, y, s = 1, k = 0, hop = 0, heat = { head: 0.85, body: 0.8, legs: 0.7 }, arms = 0, t }) => {
  const hipY = -300 + 175 * k, neckY = hipY - 230 + 25 * k;
  const knee = (sd: number) => [sd * (34 + 110 * k), lerp(-150, -95, k)];
  const limb = (d: string, v: number, w: number) => <g>
    <path d={d} stroke={iron(v - 0.32)} strokeWidth={w * 1.45} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={iron(v)} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={iron(v + 0.22)} strokeWidth={w * 0.42} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>;
  const legs = [-1, 1].map((sd) => { const [kx, ky] = knee(sd); return `M ${sd * 24} ${hipY} L ${kx} ${ky} L ${sd * 44} 0`; });
  const armA = lerp(0.35, -0.9, arms) + Math.sin(t * 3) * 0.04;
  const armsD = [-1, 1].map((sd) => `M ${sd * 52} ${neckY + 30} L ${sd * (52 + Math.cos(armA) * 70)} ${neckY + 30 + Math.sin(armA + 0.9) * 120} L ${sd * (60 + Math.cos(armA) * 110)} ${neckY + 30 + Math.sin(armA + 1.2) * 220}`);
  return <g transform={`translate(${x},${y - hop}) scale(${s})`}>
    <ellipse cx={0} cy={hipY + 40} rx={240} ry={360} fill="url(#glowHot)" opacity={0.35 + 0.4 * heat.body} />
    {legs.map((d, i) => <g key={i}>{limb(d, heat.legs, 64)}</g>)}
    {armsD.map((d, i) => <g key={i}>{limb(d, heat.body - 0.08, 44)}</g>)}
    {limb(`M 0 ${hipY} L 0 ${neckY + 40}`, heat.body, 128)}
    <circle cx={0} cy={neckY - 62} r={78} fill={iron(heat.head - 0.32)} />
    <circle cx={0} cy={neckY - 62} r={62} fill={iron(heat.head)} />
    <circle cx={0} cy={neckY - 56} r={30} fill={iron(heat.head + 0.22)} />
    {[-1, 1].map((sd) => <ellipse key={sd} cx={sd * 44} cy={4} rx={44} ry={16} fill={iron(heat.legs - 0.1)} />)}
  </g>;
};

// tiny cameo: our bubble-diver mascot as seen in infrared (cool helmet, warm body)
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; tilt?: number }> = ({ x, y, s, t, wow = 0, tilt = 0 }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.4) * 5}) rotate(${tilt + Math.sin(t * 1.3) * 3}) scale(${s})`}>
    <circle r={100} fill={IRON[1]} opacity={0.5} /><circle r={100} fill="none" stroke={P.ui} strokeWidth={8} />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill={iron(0.7)} /><rect x={-22} y={0} width={44} height={50} rx={18} fill={iron(0.85)} />
    <circle cy={-30} r={30} fill={iron(0.82)} /><rect x={-20} y={-42} width={40} height={22} rx={11} fill={IRON[1]} />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill={iron(0.6)} /><rect x={30} y={-2} width={18} height={50} rx={9} fill={iron(0.6)} />
    <rect x={-24} y={60} width={18} height={26} rx={8} fill={iron(0.5)} /><rect x={6} y={60} width={18} height={26} rx={8} fill={iron(0.5)} />
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill={P.ui} /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? IRON[6] : P.red} />
    {wow > 0 && <text x={120} y={-90} fontFamily={FONT} fontWeight={900} fontSize={110} fill={IRON[6]} opacity={wow} stroke={P.bg} strokeWidth={8} paintOrder="stroke">!</text>}</g>);

const Txt: React.FC<{ x: number; y: number; size: number; col?: string; a?: number; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; rot?: number }> = ({ x, y, size, col = P.white, a = 1, children, anchor = 'middle', rot = 0 }) =>
  a <= 0 ? null : <g opacity={clamp(a)} transform={`rotate(${rot} ${x} ${y})`}>
    <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor={anchor} stroke={P.bg} strokeWidth={size * 0.14} paintOrder="stroke">{children}</text></g>;

// viewfinder tag: bracketed readout
const Tag: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; a?: number }> = ({ x, y, text, size = 50, col = IRON[6], a = 1 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.66 + 60, h = size * 1.5; const k = 0.85 + 0.15 * eob(a);
  return <g opacity={clamp(a)} transform={`translate(${x},${y}) scale(${k})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={P.bg} opacity={0.75} />
    {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sy], i) => <path key={i} d={`M ${sx * w / 2} ${sy * (h / 2 - 22)} L ${sx * w / 2} ${sy * h / 2} L ${sx * (w / 2 - 22)} ${sy * h / 2}`} stroke={col} strokeWidth={7} fill="none" />)}
    <text x={0} y={size * 0.35} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor="middle">{text}</text></g>; };

// HUD: stopwatch ring + g-meter (top), viewfinder frame + temperature scale (always)
const Hud: React.FC<{ sec: number; g: number; t: number }> = ({ sec, g, t }) => (<g>
  <g transform="translate(250,250)">
    <circle r={118} fill={P.bg} opacity={0.8} />
    {[...Array(5)].map((_, i) => { const a0 = -90 + i * 72 + 4, a1 = a0 + 64; const on = i < sec;
      const p = (a: number, r: number) => `${(Math.cos(a * Math.PI / 180) * r).toFixed(1)} ${(Math.sin(a * Math.PI / 180) * r).toFixed(1)}`;
      return <path key={i} d={`M ${p(a0, 104)} A 104 104 0 0 1 ${p(a1, 104)}`} stroke={on ? iron(0.55 + i * 0.1) : '#2a1d4f'} strokeWidth={22} fill="none" />; })}
    <text y={-28} fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.ui} textAnchor="middle" letterSpacing={4}>T +</text>
    <text y={52} fontFamily={FONT} fontWeight={900} fontSize={96} fill={P.white} textAnchor="middle">{sec}<tspan fontSize={44}> S</tspan></text></g>
  <g transform="translate(470,170)">
    <text x={0} y={0} fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.ui} letterSpacing={4}>GRAVITY</text>
    <text x={0} y={110} fontFamily={FONT} fontWeight={900} fontSize={120} fill={g > 1.05 ? IRON[6] : P.white}>{g.toFixed(1)}<tspan fontSize={60}> g</tspan></text>
    <rect x={0} y={140} width={440} height={26} fill="#2a1d4f" />
    <rect x={0} y={140} width={440 * clamp(g / 2)} height={26} fill={g > 1.05 ? IRON[5] : P.ui} /></g>
</g>);

const Frame: React.FC<{ t: number }> = ({ t }) => (<g>
  <rect width={W} height={H} fill="url(#scan)" opacity={0.5} />
  {[[60, 60, 1, 1], [1020, 60, -1, 1], [60, 1860, 1, -1], [1020, 1860, -1, -1]].map(([x, y, sx, sy], i) =>
    <path key={i} d={`M ${x} ${y + sy * 90} L ${x} ${y} L ${x + sx * 90} ${y}`} stroke={P.ui} strokeWidth={7} fill="none" opacity={0.8} />)}
  <g transform="translate(1015,560)"><rect x={-22} y={0} width={30} height={560} fill="url(#scale)" stroke={P.ui} strokeWidth={3} />
    <text x={-30} y={20} fontFamily={FONT} fontWeight={800} fontSize={24} fill={P.white} textAnchor="end">38°</text>
    <text x={-30} y={556} fontFamily={FONT} fontWeight={800} fontSize={24} fill={P.white} textAnchor="end">12°</text></g>
  <circle cx={930} cy={98} r={14} fill={P.red} opacity={Math.sin(t * 6) > 0 ? 1 : 0.25} />
  <text x={900} y={110} fontFamily={FONT} fontWeight={900} fontSize={32} fill={P.white} textAnchor="end">IR</text>
</g>);

// big falling-pressure arrows
const Arrows: React.FC<{ t: number; a: number; y?: number }> = ({ t, a, y = 560 }) => a <= 0 ? null : <g opacity={a}>
  {[200, 540, 880].map((x, i) => { const dy = ((t * 1.6 + i * 0.33) % 1) * 90;
    return <path key={i} d={`M ${x} ${y + dy} l 0 110 M ${x - 46} ${y + 70 + dy} l 46 46 l 46 -46`} stroke={IRON[6]} strokeWidth={18} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={1 - dy / 120} />; })}</g>;

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; notext?: boolean }> = ({ t, notext }) => {
  const k = notext ? 0.55 : ease(prog(t, 0.3, 1.4)) * 0.55; const flash = Math.sin(t * 8) > 0 ? 1 : 0.55;
  return <g><Room t={t} heat={0.6 + 0.4 * k} />
    <Arrows t={t} a={notext ? 1 : 1} y={notext ? 470 : 520} />
    <Person x={540} y={1380} s={1.15} k={k} t={t} heat={{ head: 0.9, body: 0.88, legs: 0.82 }} arms={0.2} />
    <Diver x={900} y={1250} s={0.5} t={t} wow={notext ? 1 : fade(t, 1.0, 0.3)} tilt={10} />
    {!notext && <><Hud sec={0} g={lerp(1, 2, ease(prog(t, 0.1, 0.8)))} t={t} />
      <Tag x={540} y={470} text="2× GRAVITY" size={70} col={IRON[6]} a={flash * pop(t, 0.2)} /></>}</g>;
};
const Hook: React.FC<SP> = ({ t }) => <HookArt t={t} />;

const One: React.FC<SP> = ({ t, s }) => {
  const kg = Math.round(lerp(70, 140, ease(prog(t, s(2), 2.2)))); const k = ease(prog(t, s(3) - 0.4, 0.8));
  return <g><Room t={t} floor={1300} heat={0.5} />
    <Arrows t={t} a={0.6} y={520} />
    {/* bathroom scale under the feet */}
    <rect x={330} y={1300} width={420} height={70} rx={20} fill={iron(0.35)} stroke={P.ui} strokeWidth={5} />
    <Person x={540} y={1300} s={1.05} k={0.15 + k * 0.6} t={t} heat={{ head: 0.85, body: 0.85, legs: 0.85 }} />
    <Tag x={540} y={1430} text={`${kg} KG`} size={68} col={kg > 100 ? IRON[6] : P.ui} a={pop(t, s(1) + 0.2)} />
    <Tag x={760} y={760} text="KNEES FOLD" size={44} col={P.red} a={pop(t, s(3) - 0.2)} />
    <Hud sec={1} g={2} t={t} /></g>;
};

const Two: React.FC<SP> = ({ t, s }) => {
  const b = ease(prog(t, s(1), 2.0)); const beat = 1 + 0.12 * Math.max(0, Math.sin(t * 9));
  return <g><Room t={t} heat={0.3} />
    <Person x={540} y={1380} s={1.15} k={0.45} t={t} heat={{ head: lerp(0.85, 0.32, b), body: lerp(0.85, 0.7, b), legs: lerp(0.75, 1.0, b) }} />
    {/* heart pumping up against the pull */}
    <g transform={`translate(540,${1380 - 1.15 * 400}) scale(${beat})`}><path d="M 0 30 C -60 -20 -50 -70 -16 -70 C 0 -70 0 -50 0 -46 C 0 -50 0 -70 16 -70 C 50 -70 60 -20 0 30 Z" fill={P.red} stroke={P.white} strokeWidth={5} /></g>
    <path d={`M 640 ${930 - (t * 120 % 80)} l 0 -110 M 610 ${850 - (t * 120 % 80)} l 30 -30 l 30 30`} stroke={P.ui} strokeWidth={12} fill="none" strokeLinecap="round" opacity={fade(t, s(2), 0.4)} />
    <Tag x={260} y={560} text="BRAIN: COLD" size={42} col={P.ui} a={pop(t, s(2) + 0.3)} />
    <Tag x={210} y={1180} text="LEGS: HOT" size={42} col={IRON[6]} a={pop(t, s(1) + 0.6)} />
    <Hud sec={2} g={2} t={t} /></g>;
};

const Three: React.FC<SP> = ({ t, s }) => {
  const showJump = fade(t, s(2) - 0.1, 0.4);
  // phones: 1 m drop at 1 g (0.45 s) vs 2 g (0.32 s), drawn slowed down x4
  const drop = (T: number) => { const c = ((t - s(1)) % 2.4 + 2.4) % 2.4; return clamp(c / (T * 4)) ** 2; };
  return <g><Room t={t} floor={1340} />
    <g opacity={1 - showJump}>
      {[{ x: 330, T: 0.45, lab: '1 g', sub: '0.45 S', col: P.ui }, { x: 750, T: 0.32, lab: '2 g', sub: '0.32 S', col: IRON[6] }].map((p, i) => <g key={i}>
        <line x1={p.x} y1={560} x2={p.x} y2={1340} stroke={P.ui} strokeWidth={3} strokeDasharray="10 12" opacity={0.5} />
        <g transform={`translate(${p.x},${lerp(600, 1290, drop(p.T))})`}><rect x={-44} y={-80} width={88} height={160} rx={16} fill={iron(0.75)} stroke={P.white} strokeWidth={4} /><rect x={-34} y={-66} width={68} height={120} rx={8} fill={iron(0.45)} /></g>
        <Txt x={p.x} y={1430} size={70} col={p.col}>{p.lab}</Txt><Txt x={p.x} y={520} size={56} col={p.col} a={pop(t, s(1) + 0.8)}>{p.sub}</Txt></g>)}
    </g>
    {showJump > 0 && <g opacity={showJump}>
      {[{ x: 330, h: 500, lab: 'TODAY', col: P.ui }, { x: 750, h: 500 * lerp(1, 0.42, ease(prog(t, s(3), 1.0))), lab: '2 g', col: IRON[6] }].map((p, i) => <g key={i}>
        <rect x={p.x - 90} y={1340 - p.h} width={180} height={p.h} fill={p.col} opacity={0.85} />
        <Txt x={p.x} y={1310 - p.h} size={60} col={p.col}>{i ? '< HALF' : 'JUMP'}</Txt>
        <Txt x={p.x} y={1430} size={60} col={p.col}>{p.lab}</Txt></g>)}
      <Diver x={750} y={1300 - 500 * lerp(1, 0.42, ease(prog(t, s(3), 1.0))) - 160} s={0.42} t={t} wow={fade(t, s(3) + 0.8, 0.3)} /></g>}
    <Hud sec={3} g={2} t={t} /></g>;
};

const Plane: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (<g transform={`translate(${x},${y}) scale(${s}) rotate(4)`}>
  <ellipse rx={300} ry={70} fill="url(#glowHot)" opacity={0.6} />
  <path d="M -280 0 C -250 -36 200 -40 280 -10 C 300 0 300 10 280 18 C 200 40 -250 36 -280 0 Z" fill={iron(0.45)} stroke={iron(0.62)} strokeWidth={6} />
  <path d="M -40 0 L 80 -170 L 130 -170 L 70 0 Z M -40 10 L 80 180 L 130 180 L 70 10 Z" fill={iron(0.4)} />
  <path d="M -250 -10 L -290 -110 L -250 -110 L -200 -12 Z" fill={iron(0.4)} />
  {[-1, 1].map((sd) => <g key={sd}><ellipse cx={40} cy={sd * 90} rx={46} ry={20} fill={iron(0.9)} /><ellipse cx={-10} cy={sd * 90} rx={50} ry={10} fill={iron(0.75 + 0.1 * Math.sin(t * 20))} opacity={0.8} /></g>)}
</g>);

const Four: React.FC<SP> = ({ t, s }) => {
  const sink = ease(prog(t, s(1) + 1.0, 3.0)); const iss = ease(prog(t, s(2), 2.6));
  return <g><rect width={W} height={H} fill={P.bg} />
    {[...Array(40)].map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 40) * 1400} r={2 + rnd(i + 9) * 3} fill={P.ui} opacity={0.3 + 0.3 * Math.sin(t * 2 + i)} />)}
    <path d={`M 0 1450 Q 540 1330 1080 1450 L 1080 ${H} L 0 ${H} Z`} fill={P.cold} />
    {/* ISS high up, dropping ~100 m (exaggerated on screen) */}
    <g transform={`translate(540,${lerp(560, 700, iss)})`} opacity={fade(t, s(2) - 0.4, 0.4)}>
      <rect x={-110} y={-10} width={220} height={20} fill={iron(0.55)} />{[-1, 1].map((sd) => <rect key={sd} x={sd * 120 - 40} y={-60} width={80} height={120} fill={iron(0.35)} stroke={P.ui} strokeWidth={3} />)}
      <rect x={-30} y={-26} width={60} height={52} rx={10} fill={iron(0.7)} /></g>
    <g opacity={fade(t, s(2), 0.4)}><line x1={800} y1={560} x2={800} y2={lerp(560, 700, iss)} stroke={IRON[6]} strokeWidth={8} />
      <Txt x={830} y={lerp(560, 700, iss) + 70} size={50} col={IRON[6]}>−100 M</Txt></g>
    <Plane x={400} y={lerp(880, 1060, sink)} s={1.05} t={t} />
    <path d={`M 400 ${lerp(1000, 1180, sink)} l 0 ${60 + 60 * sink} m -34 -34 l 34 34 l 34 -34`} stroke={P.red} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={sink} />
    {/* load gauge: needle at 2.0 of a 2.5 limit */}
    <g transform="translate(260,1300)" opacity={fade(t, s(1), 0.4)}>
      <path d="M -150 0 A 150 150 0 0 1 150 0" stroke="#2a1d4f" strokeWidth={26} fill="none" />
      <path d="M 106 -106 A 150 150 0 0 1 150 0" stroke={P.red} strokeWidth={26} fill="none" />
      <line x1={0} y1={0} x2={Math.cos(Math.PI * (1 - lerp(0.4, 0.8, fade(t, s(1) + 0.3, 0.8)))) * 130} y2={-Math.sin(Math.PI * (1 - lerp(0.4, 0.8, fade(t, s(1) + 0.3, 0.8)))) * 130} stroke={P.white} strokeWidth={10} strokeLinecap="round" />
      <Txt x={0} y={-178} size={40} col={P.ui}>LIMIT 2.5 g</Txt></g>
    <Tag x={720} y={1300} text="IT HOLDS" size={50} col={P.ui} a={pop(t, s(1) + 0.8)} />
    <Hud sec={4} g={2} t={t} /></g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const back = ease(prog(t, s(1), 0.4)); const hopT = prog(t, s(2) + 0.2, 1.1); const hop = Math.sin(hopT * Math.PI) * 330;
  const k = lerp(0.6, 0, ease(prog(t, s(2) + 0.1, 0.3)));
  return <g><Room t={t} heat={0.4 + 0.6 * Math.sin(hopT * Math.PI)} />
    <Person x={540} y={1380} s={1.1} k={hopT > 0 && hopT < 1 ? 0.05 : k} hop={hop} arms={clamp(hopT * 3)} t={t} heat={{ head: 0.92, body: 0.95, legs: 0.98 }} />
    {hopT > 0 && [...Array(10)].map((_, i) => <line key={i} x1={540 + (i - 4.5) * 50} y1={1360} x2={540 + (i - 4.5) * 80} y2={1360 - 60 - 40 * rnd(i)} stroke={IRON[6]} strokeWidth={6} opacity={(1 - hopT) * 0.9} />)}
    <Tag x={540} y={520} text="HOP!" size={110} col={IRON[6]} a={pop(t, s(2) + 0.5)} />
    <Diver x={200} y={1200} s={0.45} t={t} wow={fade(t, s(2) + 0.6, 0.3)} tilt={-12} />
    <Hud sec={5} g={lerp(2, 1, back)} t={t} /></g>;
};

const End: React.FC<SP> = ({ t, dur }) => {
  const loop = prog(t, dur - 0.55, 0.5);
  return <g><Room t={t} />
    {[0, 1].map((i) => { const x = i ? 770 : 290; const a = pop(t, 0.2 + i * 0.25);
      return <g key={i} opacity={clamp(a)} transform={`translate(${x},940) scale(${0.85 + 0.15 * eob(a)})`}>
        <rect x={-220} y={-330} width={440} height={660} fill={P.bg} stroke={i ? P.ui : IRON[6]} strokeWidth={8} />
        <Txt x={0} y={-220} size={120} col={i ? P.ui : IRON[6]}>{i ? 'B' : 'A'}</Txt>
        <g transform="translate(0,-40)">{i
          ? <Person x={0} y={230 - 50 * Math.sin(t * 1.6)} s={0.48} k={0} arms={1} t={t} heat={{ head: 0.7, body: 0.65, legs: 0.6 }} />
          : <Person x={0} y={230} s={0.48} k={0.7} t={t} heat={{ head: 0.95, body: 0.95, legs: 0.95 }} />}</g>
        <text x={0} y={300} fontFamily={FONT} fontWeight={900} fontSize={46} fill={P.white} textAnchor="middle">{i ? 'ZERO g' : 'DOUBLE g'}</text></g>; })}
    <Txt x={540} y={480} size={90} col={IRON[6]} a={pop(t, 0.1)}>YOUR PICK?</Txt>
    {loop > 0 && <g opacity={loop}><HookArt t={0} /></g>}</g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, one: One, two: Two, three: Three, four: Four, twist: Twist, end: End };

// recalibration sweep: a white-hot band scans down; above it the new image, below it the cold "no signal" screen
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, s, dur, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.5)); const ry = k * (H + 160) - 80;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
    <Comp t={t} s={s} dur={dur} />
    {k < 1 && <g><rect x={0} y={ry} width={W} height={H - ry + 10} fill={P.cold} /><rect x={0} y={ry} width={W} height={H - ry + 10} fill="url(#scan)" />
      <rect x={0} y={ry - 110} width={W} height={140} fill="url(#sweep)" /></g>}
    <Frame t={t} /></svg></AbsoluteFill>;
};

export const Gravity5Short: React.FC<Gravity5ShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: P.bg }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}><SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|DOUBLE|GRAVITY|HEART|BRAIN|HALF|SINK|HOP|ZERO|^A$|^B$|KILOS|FORTY|SEVENTY|HUNDRED|ONE|TWO|THREE|FOUR|FIVE/} accent={IRON[6]} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art = the hook, bigger hero (BIG HERO frame added by pipelines/gravity5_short/thumb_hero.js)
export const Gravity5ShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Room t={0} floor={1560} heat={1} />
  <Arrows t={0.3} a={1} y={560} />
  <Person x={640} y={1560} s={1.3} k={0.62} t={0} heat={{ head: 0.95, body: 0.95, legs: 1 }} arms={0.15} />
  <Diver x={230} y={1430} s={0.55} t={0} wow={1} tilt={-10} /><Frame t={0.1} /></svg></AbsoluteFill>;
