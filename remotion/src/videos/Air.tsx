// Long #18: We Remove Earth's Air in 8 Steps – ISOMETRIC DIORAMA look (original, genre only).
// A floating isometric beach block (sand, sea, umbrella, "you") with the air stacked above it as five translucent
// layer SLABS (troposphere → exosphere). Every step lifts a slab away; the sky colour follows "air left".
// Pastel isometric palette: sand, turquoise sea, coral, lavender / mint / peach slabs, navy → black sky.
// HUD = AIR LEFT % card + STEP n/8 chip + LAYER LIST (removed layers crossed out).
// Transition = LAYER LIFT: a big lavender slab with the chapter title lifts off the screen. No SVG filters.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type AirProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080;
const C = { ink: '#1f2238', white: '#ffffff', cream: '#fff6e8', sand: '#f4d79b', sand2: '#e2b96c', sand3: '#c99a4f', sea: '#3cc7d6', sea2: '#239fb2', sea3: '#167a8c',
  soil: '#9b6a4a', soil2: '#7d5238', rock: '#8c8fa6', coral: '#ff7a6b', gold: '#ffd23f', mint: '#7ee0c3', lav: '#b9a8ff', peach: '#ffc29a', pink: '#ff8fc0',
  sky: '#6fc3f5', night: '#06070f', navy: '#121a46', green: '#53d98b', red: '#ef4a3a', ice: '#eaf8ff', steam: '#f2f6ff', grey: '#c9ccd8', suit: '#f4f4f8' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.35) => back(prog(t, a, d));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; w: (word: string, n?: number) => number; dur: number };

// ---------- isometric helpers ----------
type O = { x: number; y: number; s: number };
const P = (o: O, X: number, Y: number, Z: number) => [o.x + (X - Y) * 0.866 * o.s, o.y + (X + Y) * 0.5 * o.s - Z * o.s];
const pts = (o: O, arr: number[][]) => arr.map(([X, Y, Z]) => P(o, X, Y, Z).map((v) => v.toFixed(1)).join(',')).join(' ');
const Box: React.FC<{ o: O; X: number; Y: number; Z: number; w: number; d: number; h: number; top: string; left: string; right: string; op?: number; stroke?: string }> = ({ o, X, Y, Z, w, d, h, top, left, right, op = 1, stroke }) => <g opacity={op}>
  <polygon points={pts(o, [[X, Y + d, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X, Y + d, Z + h]])} fill={left} stroke={stroke} strokeWidth={stroke ? 2 : 0} />
  <polygon points={pts(o, [[X + w, Y, Z], [X + w, Y + d, Z], [X + w, Y + d, Z + h], [X + w, Y, Z + h]])} fill={right} stroke={stroke} strokeWidth={stroke ? 2 : 0} />
  <polygon points={pts(o, [[X, Y, Z + h], [X + w, Y, Z + h], [X + w, Y + d, Z + h], [X, Y + d, Z + h]])} fill={top} stroke={stroke} strokeWidth={stroke ? 2 : 0} />
</g>;

// ---------- text ----------
const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: number; anchor?: 'middle' | 'start' | 'end'; children: React.ReactNode; sw?: number }> = ({ x, y, s, c = C.white, a = 1, anchor = 'middle', children, sw }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={s} fill={c} textAnchor={anchor} opacity={clamp(a)} stroke={C.ink} strokeWidth={sw ?? s * 0.12} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
const Tag: React.FC<{ x: number; y: number; text: string; s?: number; bg?: string; col?: string; a: number; rot?: number }> = ({ x, y, text, s = 46, bg = C.gold, col = C.ink, a, rot = -2 }) => {
  if (a <= 0) return null; const w = text.length * s * 0.64 + 60, h = s * 1.5;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <polygon points={`${-w / 2 + 14},${-h / 2 + 10} ${w / 2 + 14},${-h / 2 + 10} ${w / 2 + 14},${h / 2 + 10} ${-w / 2 + 14},${h / 2 + 10}`} fill={C.ink} opacity={0.35} />
    <polygon points={`${-w / 2},${-h / 2} ${w / 2},${-h / 2} ${w / 2},${h / 2} ${-w / 2},${h / 2}`} fill={bg} stroke={C.ink} strokeWidth={5} />
    <text x={0} y={s * 0.36} fontFamily={FONT} fontWeight={900} fontSize={s} fill={col} textAnchor="middle">{text}</text></g>;
};

// ---------- sky ----------
const Sky: React.FC<{ air: number; t: number; id: string; sun?: boolean }> = ({ air, t, id, sun = true }) => {
  const k = Math.pow(clamp(air), 0.45); const top = mix(C.night, '#3f9fe6', k), bot = mix('#0d1030', '#cdeeff', k); const st = 1 - clamp(air * 9);
  return <g>
    <defs><linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
    <rect width={W} height={H} fill={`url(#sky${id})`} />
    {st > 0 && [...Array(90)].map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 90) * H * 0.85} r={1 + rnd(i + 7) * 2.2} fill={C.white} opacity={st * (0.35 + 0.6 * Math.abs(Math.sin(t * 1.3 + i)))} />)}
    {sun && <g><circle cx={1620} cy={250} r={90} fill={C.gold} opacity={0.18 + 0.2 * (1 - k)} /><circle cx={1620} cy={250} r={58} fill="#fff3b0" /></g>}
  </g>;
};

// ---------- "you" (iso-friendly flat figure) ----------
// gear: 0 t-shirt, 1 hat, 2 oxygen mask, 3 pressure suit
const You: React.FC<{ x: number; y: number; s?: number; gear?: number; t: number; wave?: boolean; dizzy?: boolean }> = ({ x, y, s = 1, gear = 0, t, wave, dizzy }) => {
  const suit = gear >= 3; const body = suit ? C.suit : C.coral; const arm = wave ? -150 + Math.sin(t * 6) * 20 : -15;
  const sway = dizzy ? Math.sin(t * 3) * 6 : 0;
  return <g transform={`translate(${x},${y}) scale(${s}) rotate(${sway})`}>
    <ellipse cx={0} cy={4} rx={40} ry={12} fill={C.ink} opacity={0.2} />
    <rect x={-22} y={-70} width={18} height={70} rx={9} fill={suit ? C.grey : C.sea3} /><rect x={4} y={-70} width={18} height={70} rx={9} fill={suit ? C.grey : C.sea3} />
    <rect x={-30} y={-150} width={60} height={88} rx={22} fill={body} stroke={C.ink} strokeWidth={4} />
    <rect x={-12} y={0} width={20} height={70} rx={10} fill={body} stroke={C.ink} strokeWidth={4} transform={`translate(-30,-140) rotate(${-arm * 0.15 + 20})`} />
    <rect x={-10} y={0} width={20} height={70} rx={10} fill={body} stroke={C.ink} strokeWidth={4} transform={`translate(30,-140) rotate(${arm})`} />
    <circle cx={0} cy={-182} r={30} fill="#f1c9a0" stroke={C.ink} strokeWidth={4} />
    <circle cx={-10} cy={-186} r={4} fill={C.ink} /><circle cx={10} cy={-186} r={4} fill={C.ink} />
    {dizzy ? <path d="M-8,-168 q8,-6 16,0" stroke={C.ink} strokeWidth={3} fill="none" /> : <path d="M-9,-170 q9,8 18,0" stroke={C.ink} strokeWidth={3} fill="none" />}
    {gear === 1 && <g><ellipse cx={0} cy={-206} rx={52} ry={12} fill={C.gold} stroke={C.ink} strokeWidth={4} /><path d="M-26,-206 Q-24,-236 0,-238 Q24,-236 26,-206Z" fill={C.gold} stroke={C.ink} strokeWidth={4} /></g>}
    {gear === 2 && <g><path d="M-18,-176 h36 v16 q-18,14 -36,0z" fill={C.mint} stroke={C.ink} strokeWidth={4} /><path d="M18,-168 q30,10 26,60" stroke={C.ink} strokeWidth={5} fill="none" /><rect x={30} y={-120} width={26} height={60} rx={10} fill={C.mint} stroke={C.ink} strokeWidth={4} /></g>}
    {suit && <g><circle cx={0} cy={-184} r={46} fill="#bfe6ff" opacity={0.45} stroke={C.ink} strokeWidth={5} /><path d="M-30,-205 q10,-18 28,-22" stroke={C.white} strokeWidth={6} fill="none" strokeLinecap="round" />
      <rect x={-34} y={-134} width={68} height={22} rx={6} fill={C.coral} /></g>}
    {dizzy && [0, 1, 2].map((i) => <circle key={i} cx={Math.cos(t * 4 + i * 2.1) * 40} cy={-230 + Math.sin(t * 4 + i * 2.1) * 8} r={6} fill={C.gold} stroke={C.ink} strokeWidth={2} />)}
  </g>;
};

// our bubble-diver mascot cameo (flat)
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; shock?: boolean }> = ({ x, y, s = 1, t, shock }) =>
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 6}) scale(${s})`}>
    <rect x={-48} y={30} width={96} height={90} rx={34} fill={C.pink} stroke={C.ink} strokeWidth={5} />
    <circle cx={0} cy={0} r={70} fill="#bfe6ff" opacity={0.85} stroke={C.ink} strokeWidth={5} /><circle cx={0} cy={6} r={46} fill="#f1c9a0" />
    <circle cx={-16} cy={0} r={shock ? 11 : 7} fill="#fff" stroke={C.ink} strokeWidth={4} /><circle cx={16} cy={0} r={shock ? 11 : 7} fill="#fff" stroke={C.ink} strokeWidth={4} />
    <circle cx={-16} cy={1} r={4} fill={C.ink} /><circle cx={16} cy={1} r={4} fill={C.ink} />
    <ellipse cx={0} cy={26} rx={shock ? 10 : 8} ry={shock ? 12 : 4} fill={C.ink} />
    <path d="M-48,-30 Q-30,-58 0,-62" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /></g>;

// ---------- the beach diorama + air column ----------
const O0: O = { x: 960, y: 420, s: 0.72 };
const LAYERS = [
  { key: 'tropo', name: 'TROPOSPHERE', km: '0–12 km', h: 150, col: C.mint },
  { key: 'strato', name: 'STRATOSPHERE', km: '12–50 km', h: 95, col: C.peach },
  { key: 'meso', name: 'MESOSPHERE', km: '50–85 km', h: 70, col: C.lav },
  { key: 'thermo', name: 'THERMOSPHERE', km: '85–700 km', h: 70, col: C.pink },
  { key: 'exo', name: 'EXOSPHERE', km: '700+ km', h: 60, col: '#9fd8ff' },
];
// removed = how many slabs from the top are gone (0..5); lift = 0..1 animation of the next slab leaving; tropo = remaining fraction of the bottom slab
type Dio = { o?: O; removed?: number; lift?: number; tropo?: number; boil?: number; ice?: number; steam?: number; gear?: number; t: number; labels?: number; you?: boolean; dizzy?: boolean };
const Diorama: React.FC<Dio> = ({ o = O0, removed = 0, lift = 0, tropo = 1, boil = 0, ice = 0, steam = 0, gear = 0, t, labels = 0, you = true, dizzy }) => {
  const S = 520; const seaX = 300;
  const slabs: React.ReactNode[] = []; let z = 0;
  LAYERS.forEach((L, i) => {
    const topIdx = LAYERS.length - 1 - i; // 0 = exosphere
    const gone = topIdx < removed; const leaving = topIdx === removed && lift > 0;
    const h = L.key === 'tropo' ? L.h * tropo : L.h;
    if (!gone) {
      const dz = leaving ? ease(lift) * 700 : 0; const op = leaving ? 1 - ease(prog(lift, 0.4, 0.6)) : 1;
      slabs.push(<g key={L.key} opacity={op}>
        <Box o={o} X={0} Y={0} Z={z + dz} w={S} d={S} h={h} top={L.col} left={mix(L.col, C.ink, 0.25)} right={mix(L.col, C.ink, 0.12)} op={0.42} stroke={mix(L.col, C.white, 0.5)} />
        {labels > 0 && h > 20 && (() => { const [lx, ly] = P(o, S, S * 0.5, z + dz + h * 0.5); return <g opacity={labels}>
          <line x1={lx} y1={ly} x2={lx + 90} y2={ly} stroke={C.white} strokeWidth={3} opacity={0.8} />
          <T x={lx + 100} y={ly + 2} s={26} anchor="start" c={L.col} sw={6}>{L.name}</T>
          <T x={lx + 100} y={ly + 30} s={20} anchor="start" c={C.white} sw={5}>{L.km}</T></g>; })()}
      </g>);
    }
    z += h;
  });
  return <g>
    {/* ground block */}
    <Box o={o} X={0} Y={0} Z={-150} w={S} d={S} h={40} top={C.soil2} left="#5e3d29" right="#6d4630" />
    <Box o={o} X={0} Y={0} Z={-110} w={S} d={S} h={110} top={C.sand} left={C.soil2} right={C.soil} />
    <Box o={o} X={seaX} Y={0} Z={-18} w={S - seaX} d={S} h={18} top={ice > 0.5 ? C.ice : C.sea} left={C.sea3} right={C.sea2} />
    {/* sea surface details */}
    {[...Array(9)].map((_, i) => { const X = seaX + 20 + rnd(i) * (S - seaX - 40), Y = 20 + rnd(i + 9) * (S - 40); const [x, y] = P(o, X, Y, 0);
      const b = boil > 0 ? Math.abs(Math.sin(t * 5 + i)) : 0;
      return <g key={i}>
        {boil === 0 && ice < 0.5 && <path d={`M${x - 18},${y} q9,-6 18,0 t18,0`} stroke={C.white} strokeWidth={3} fill="none" opacity={0.7} />}
        {boil > 0 && <circle cx={x} cy={y - b * 10 * boil} r={4 + b * 10 * boil} fill="none" stroke={C.white} strokeWidth={3} opacity={boil * (1 - b * 0.6)} />}
        {ice > 0 && ice < 1 && rnd(i + 3) < ice && <ellipse cx={x} cy={y} rx={34} ry={17} fill={C.ice} opacity={0.95} />}
      </g>; })}
    {steam > 0 && [...Array(7)].map((_, i) => { const X = seaX + 30 + rnd(i + 30) * (S - seaX - 60), Y = 30 + rnd(i + 40) * (S - 60); const [x, y] = P(o, X, Y, 0); const ph = (t * 0.6 + rnd(i)) % 1;
      return <path key={i} d={`M${x},${y - ph * 160} q14,-25 0,-50 t0,-50`} stroke={C.steam} strokeWidth={10} strokeLinecap="round" fill="none" opacity={steam * (1 - ph) * 0.8} />; })}
    {/* umbrella + palm */}
    {(() => { const [ux, uy] = P(o, 110, 140, 0); return <g>
      <line x1={ux} y1={uy} x2={ux} y2={uy - 120} stroke={C.ink} strokeWidth={6} />
      <path d={`M${ux - 80},${uy - 110} Q${ux},${uy - 190} ${ux + 80},${uy - 110}Z`} fill={C.coral} stroke={C.ink} strokeWidth={5} />
      <path d={`M${ux - 27},${uy - 136} Q${ux},${uy - 190} ${ux + 27},${uy - 136}`} fill={C.cream} /></g>; })()}
    {(() => { const [px, py] = P(o, 60, 420, 0); return <g>
      <path d={`M${px},${py} Q${px + 14},${py - 90} ${px + 4},${py - 170}`} stroke="#8b5a32" strokeWidth={14} fill="none" strokeLinecap="round" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${px + 4},${py - 170} q${-70 + i * 35},${-30 + Math.abs(i - 2) * 12} ${-110 + i * 55},${20 + Math.abs(i - 2) * 12}`} stroke={C.green} strokeWidth={14} fill="none" strokeLinecap="round" />)}</g>; })()}
    {you && (() => { const [yx, yy] = P(o, 190, 330, 0); return <You x={yx} y={yy} s={0.74} gear={gear} t={t} dizzy={dizzy} />; })()}
    {slabs}
  </g>;
};

// ---------- HUD ----------
const STEP_LAYER = ['', 'EXOSPHERE', 'THERMOSPHERE', 'MESOSPHERE', 'STRATOSPHERE', 'TROPOSPHERE'];
const Hud: React.FC<{ air: string; step?: number; removed: number; tropo?: number; a?: number }> = ({ air, step, removed, tropo = 1, a = 1 }) => <g opacity={a}>
  <g transform="translate(40,36)">
    <rect x={8} y={10} width={330} height={150} fill={C.ink} opacity={0.35} />
    <rect x={0} y={0} width={330} height={150} fill={C.cream} stroke={C.ink} strokeWidth={5} />
    <text x={22} y={42} fontFamily={FONT} fontWeight={900} fontSize={28} fill={C.ink}>AIR LEFT</text>
    <text x={22} y={124} fontFamily={FONT} fontWeight={900} fontSize={air.length > 6 ? 56 : 78} fill={C.coral} stroke={C.ink} strokeWidth={4} paintOrder="stroke">{air}</text>
    {step !== undefined && <g transform="translate(196,14)"><rect x={0} y={0} width={122} height={40} fill={C.ink} /><text x={61} y={29} fontFamily={FONT} fontWeight={900} fontSize={24} fill={C.gold} textAnchor="middle">{step ? `STEP ${step}/8` : 'START'}</text></g>}
  </g>
  <g transform="translate(1560,36)">
    <rect x={8} y={10} width={320} height={236} fill={C.ink} opacity={0.35} />
    <rect x={0} y={0} width={320} height={236} fill={C.cream} stroke={C.ink} strokeWidth={5} />
    {[...LAYERS].reverse().map((L, i) => { const gone = i < removed || (L.key === 'tropo' && tropo < 1); const part = L.key === 'tropo' && tropo < 1 && i >= removed;
      return <g key={L.key} transform={`translate(18,${24 + i * 42})`}>
        <rect x={0} y={0} width={30} height={30} fill={L.col} stroke={C.ink} strokeWidth={3} opacity={gone && !part ? 0.35 : 1} />
        <text x={44} y={24} fontFamily={FONT} fontWeight={900} fontSize={22} fill={C.ink} opacity={gone && !part ? 0.4 : 1}>{L.name}</text>
        {gone && !part && <line x1={40} y1={14} x2={270} y2={14} stroke={C.red} strokeWidth={5} />}
        {part && <text x={290} y={24} fontFamily={FONT} fontWeight={900} fontSize={20} fill={C.red} textAnchor="end">{Math.round(tropo * 100)}%</text>}
      </g>; })}
  </g>
</g>;

// small vignette card (white iso-ish card at the side)
const Card: React.FC<{ x: number; y: number; w: number; h: number; a: number; children: React.ReactNode; bg?: string }> = ({ x, y, w, h, a, children, bg = C.cream }) => a <= 0 ? null :
  <g transform={`translate(${x + w / 2},${y + h / 2}) scale(${a}) translate(${-x - w / 2},${-y - h / 2})`}>
    <rect x={x + 10} y={y + 12} width={w} height={h} fill={C.ink} opacity={0.35} />
    <rect x={x} y={y} width={w} height={h} fill={bg} stroke={C.ink} strokeWidth={5} />{children}</g>;

const Thermo: React.FC<{ x: number; y: number; f: number; col?: string; label: string; a: number }> = ({ x, y, f, col = C.red, label, a }) => a <= 0 ? null : <g transform={`translate(${x},${y}) scale(${a})`}>
  <rect x={-24} y={-200} width={48} height={210} rx={24} fill={C.white} stroke={C.ink} strokeWidth={5} /><circle cx={0} cy={30} r={42} fill={col} stroke={C.ink} strokeWidth={5} />
  <rect x={-12} y={-186 + 196 * (1 - f)} width={24} height={196 * f + 20} fill={col} />
  <T x={0} y={120} s={44} c={col}>{label}</T></g>;

const Plane: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <rect x={-90} y={-14} width={180} height={28} rx={14} fill={C.white} stroke={C.ink} strokeWidth={4} />
  <polygon points="-10,-10 30,-10 -30,-70 -50,-70" fill={C.coral} stroke={C.ink} strokeWidth={4} /><polygon points="-10,10 30,10 -30,70 -50,70" fill={C.coral} stroke={C.ink} strokeWidth={4} />
  <polygon points="-80,-10 -60,-10 -80,-44 -96,-44" fill={C.coral} stroke={C.ink} strokeWidth={4} />
  {[0, 1, 2, 3].map((i) => <circle key={i} cx={-30 + i * 22} cy={-2} r={5} fill={C.sea2} />)}</g>;

const Meteor: React.FC<{ x: number; y: number; len?: number; a?: number }> = ({ x, y, len = 120, a = 1 }) => <g opacity={a}>
  <line x1={x} y1={y} x2={x - len} y2={y - len * 0.6} stroke={C.gold} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
  <circle cx={x} cy={y} r={10} fill="#fff3b0" stroke={C.coral} strokeWidth={4} /></g>;

// ---------- scenes ----------
const Hook: React.FC<SP> = ({ t, w }) => {
  const peel = prog(t, w('Layer by layer'), 4.5); const three = w('Three things');
  const rem = Math.min(5, Math.floor(peel * 5)); const lift = (peel * 5) % 1;
  const air = peel > 0 && peel < 1 ? 1 - peel : 0; const showCol = peel > 0 && peel < 1;
  return <g>
    <Sky air={air} t={t} id="hook" />
    <Diorama removed={showCol ? rem : 5} lift={showCol ? lift : 0} tropo={showCol ? 1 : 0} boil={showCol ? 0 : 1} steam={showCol ? 0 : 1} ice={showCol ? 0 : 0.35} gear={3} t={t} labels={showCol ? 1 : 0} />
    <Tag x={1360} y={560} text="25 °C" s={84} bg={C.gold} a={pop(t, w('25')) * (showCol ? 0 : 1)} rot={4} />
    <Tag x={1380} y={700} text="BOILING" s={52} bg={C.sea} col={C.white} a={pop(t, w('25') + 0.4) * (showCol ? 0 : 1)} rot={-3} />
    <Tag x={500} y={330} text="NO SOUND" s={46} bg={C.cream} a={pop(t, w('no sound')) * (showCol ? 0 : 1) * (1 - fade(t, w('Layer by layer'), 0.3))} rot={-4} />
    <T x={960} y={110} s={70} c={C.gold} a={fade(t, w('eight steps'), 0.3) * (1 - fade(t, three - 0.3, 0.3))}>8 STEPS</T>
    {[0, 1, 2].map((i) => { const a = pop(t, w(['airplane', 'spit', 'very end'][i])); const x = 420 + i * 540;
      return a > 0 && <Card key={i} x={x - 170} y={640} w={340} h={240} a={a * (1 - fade(t, w('empty') + 0.6, 0.3))}>
        {i === 0 && <Plane x={x} y={740} s={0.8} rot={18} />}
        {i === 1 && <g><path d={`M${x},${690} q40,60 0,90 q-40,-30 0,-90z`} fill={C.sea} stroke={C.ink} strokeWidth={5} />{[0, 1, 2].map((j) => <circle key={j} cx={x - 30 + j * 30} cy={700 - ((t * 60 + j * 20) % 50)} r={7} fill="none" stroke={C.ink} strokeWidth={3} />)}</g>}
        {i === 2 && <g><rect x={x - 120} y={670} width={240} height={110} fill={C.night} /><text x={x} y={750} fontFamily={FONT} fontWeight={900} fontSize={72} fill={C.gold} textAnchor="middle">?</text></g>}
        <text x={x} y={850} fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.ink} textAnchor="middle">{['PLANES LAND', 'SPIT BOILS', 'THE LAST SKY'][i]}</text></Card>; })}
    <Diver x={1700} y={820} s={0.7} t={t} shock />
  </g>;
};

const Rules: React.FC<SP> = ({ t, w }) => {
  const tonne = pop(t, w('ten tonnes')); const spread = fade(t, w('spreads out'), 1.5);
  return <g><Sky air={1} t={t} id="rules" />
    <Diorama t={t} labels={fade(t, w('layers'), 0.6) || (t > w('layers') ? 1 : 0)} tropo={1 - 0.3 * Math.sin(Math.PI * spread)} />
    <Card x={70} y={360} w={420} h={420} a={tonne}>
      <polygon points="280,470 380,520 280,570 180,520" fill={C.sand} stroke={C.ink} strokeWidth={4} />
      <rect x={210} y={420 - 140 * (1 - 0.06 * Math.sin(t * 3))} width={140} height={140} fill={C.rock} stroke={C.ink} strokeWidth={5} />
      <text x={280} y={360} fontFamily={FONT} fontWeight={900} fontSize={48} fill={C.white} textAnchor="middle" stroke={C.ink} strokeWidth={6} paintOrder="stroke">10 t</text>
      <text x={280} y={620} fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.ink} textAnchor="middle">AIR ON 1 m²</text>
      <text x={280} y={700} fontFamily={FONT} fontWeight={800} fontSize={26} fill={C.ink} textAnchor="middle">pushes from every side</text></Card>
    <Tag x={1500} y={760} text="REMEMBER 25" s={48} bg={C.gold} a={pop(t, w('Remember the number'))} rot={3} />
    <Hud air="100%" step={0} removed={0} a={fade(t, w('one number'), 0.4) || (t > w('one number') ? 1 : 0)} />
  </g>;
};

const Exo: React.FC<SP> = ({ t, w }) => {
  const lift = prog(t, w('We remove it'), 2.2);
  return <g><Sky air={1} t={t} id="exo" />
    <Diorama t={t} removed={0} lift={lift} />
    {[...Array(14)].map((_, i) => <circle key={i} cx={760 + rnd(i) * 420} cy={60 + rnd(i + 5) * 120 - ease(lift) * 500} r={5} fill={C.white} stroke={C.ink} strokeWidth={2} opacity={1 - fade(t, w('We remove it') + 1.2, 0.5)} />)}
    <Card x={70} y={380} w={430} h={330} a={pop(t, w('single atom'))}>
      <circle cx={140} cy={520} r={22} fill={C.lav} stroke={C.ink} strokeWidth={4} />
      <line x1={170} y1={520} x2={380} y2={520} stroke={C.ink} strokeWidth={4} strokeDasharray="10 10" />
      <circle cx={420} cy={520} r={22} fill={C.lav} stroke={C.ink} strokeWidth={4} />
      <text x={285} y={620} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.ink} textAnchor="middle">100s OF KM</text>
      <text x={285} y={665} fontFamily={FONT} fontWeight={800} fontSize={26} fill={C.ink} textAnchor="middle">between hits</text></Card>
    <g opacity={fade(t, w('GPS'), 0.4)} transform={`translate(${1680 + Math.sin(t * 0.5) * 30},560)`}>
      <rect x={-30} y={-30} width={60} height={60} fill={C.gold} stroke={C.ink} strokeWidth={4} /><rect x={-120} y={-16} width={80} height={32} fill={C.sea2} stroke={C.ink} strokeWidth={4} /><rect x={40} y={-16} width={80} height={32} fill={C.sea2} stroke={C.ink} strokeWidth={4} />
      <T x={0} y={90} s={36} c={C.gold}>GPS: FINE</T></g>
    <Tag x={1560} y={780} text="NOTHING HAPPENS" s={42} bg={C.cream} a={pop(t, w('And nothing happens'))} rot={-3} />
    <Hud air="100%" step={1} removed={lift > 0.6 ? 1 : 0} />
  </g>;
};

const Thermo2: React.FC<SP> = ({ t, w }) => {
  const lift = prog(t, w('Now that drag is gone'), 2.0); const aur = 1 - fade(t, w('No air, no auroras'), 0.6);
  return <g><Sky air={0.999} t={t} id="thermo" />
    {aur > 0 && [...Array(6)].map((_, i) => <path key={i} d={`M${200 + i * 260},${60} q60,${120 + Math.sin(t * 2 + i) * 30} 0,${260} q-40,40 30,120`} stroke={i % 2 ? C.green : C.mint} strokeWidth={36} fill="none" opacity={aur * fade(t, w('northern lights'), 0.6) * 0.55} strokeLinecap="round" />)}
    <Diorama t={t} removed={1} lift={lift} />
    <g transform={`translate(${lerp(200, 1700, prog(t, 0, w('Now that drag is gone') + 1))},${210 - ease(lift) * 300})`} opacity={1 - fade(t, w('Now that drag is gone') + 1.3, 0.4)}>
      <rect x={-70} y={-10} width={140} height={20} fill={C.grey} stroke={C.ink} strokeWidth={4} />{[-1, 1].map((k) => <rect key={k} x={k * 90 - 30} y={-40} width={60} height={80} fill={C.sea2} stroke={C.ink} strokeWidth={4} />)}
      <T x={0} y={-60} s={30} c={C.white}>ISS · 400 KM</T></g>
    <Thermo x={240} y={560} f={0.95} col={C.coral} label="1,000+ °C" a={pop(t, w('thousand degrees'))} />
    <Tag x={330} y={830} text="BUT TOO THIN TO FEEL" s={30} bg={C.cream} a={pop(t, w('warm your hand'))} rot={-2} />
    <Tag x={1520} y={500} text="NO AURORAS" s={46} bg={C.green} a={pop(t, w('No air, no auroras') + 0.3)} rot={3} />
    {[0, 1, 2].map((i) => <line key={i} x1={1640 - i * 60} y1={260} x2={1300 - i * 60} y2={560} stroke={C.lav} strokeWidth={10} strokeDasharray="20 14" opacity={fade(t, w('X-rays'), 0.4)} />)}
    <Tag x={1530} y={660} text="X-RAYS GO LOWER" s={36} bg={C.lav} a={pop(t, w('X-rays') + 0.3)} rot={-2} />
    <Hud air="99.9%" step={2} removed={lift > 0.6 ? 2 : 1} />
  </g>;
};

const Meso: React.FC<SP> = ({ t, w }) => {
  const rm = w('Remove this layer'); const lift = prog(t, rm, 2.0); const low = fade(t, rm + 1.0, 0.6);
  return <g><Sky air={0.999} t={t} id="meso" />
    <Diorama t={t} removed={2} lift={lift} />
    {[0, 1, 2, 3].map((i) => { const ph = (t * 0.45 + i * 0.27) % 1; const y0 = lerp(80, 260, ph) + low * 150; const x0 = 700 + i * 160 + ph * 140;
      return <Meteor key={i} x={x0} y={y0} len={110} a={fade(t, w('shooting stars'), 0.4) * (1 - Math.abs(ph - 0.5) * 1.6)} />; })}
    <Thermo x={250} y={560} f={0.08} col={C.sea2} label="−90 °C" a={pop(t, w('coldest'))} />
    <Tag x={1500} y={420} text="TENS OF TONS / DAY" s={36} bg={C.gold} a={pop(t, w('tens of tons'))} rot={2} />
    <Card x={1290} y={560} w={480} h={260} a={pop(t, w('thousandth'))}>
      <rect x={1330} y={600} width={400} height={50} fill={C.mint} stroke={C.ink} strokeWidth={4} />
      <rect x={1726} y={600} width={4} height={50} fill={C.coral} />
      <text x={1530} y={710} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.ink} textAnchor="middle">TOP 3 LAYERS</text>
      <text x={1530} y={765} fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.coral} textAnchor="middle">&lt; 0.1 %</text></Card>
    <Hud air="99.9%" step={3} removed={lift > 0.6 ? 3 : 2} />
  </g>;
};

const Strato: React.FC<SP> = ({ t, w }) => {
  const rm = w('We remove it'); const lift = prog(t, rm, 2.0); const uv = fade(t, rm + 1.2, 0.6); const hat = t > w('hat') ? 1 : 0;
  return <g><Sky air={lerp(1, 0.8, fade(t, rm, 2))} t={t} id="strato" />
    <Diorama t={t} removed={3} lift={lift} gear={hat} />
    <Plane x={lerp(300, 700, prog(t, w('Airliners'), 8))} y={330 - ease(lift) * 0} s={0.55} rot={-3} />
    {[0, 1, 2, 3, 4].map((i) => { const ph = (t * 0.8 + i * 0.2) % 1; const x1 = 1560 - i * 40, y1 = 260; const reach = lerp(0.35, 1, uv);
      return <line key={i} x1={x1} y1={y1} x2={lerp(x1, 1020 - i * 50, ph * reach)} y2={lerp(y1, 560, ph * reach)} stroke="#c06bff" strokeWidth={8} strokeLinecap="round" strokeDasharray="22 12" opacity={fade(t, w('ultraviolet'), 0.4)} />; })}
    <Tag x={360} y={540} text="90% OF THE OZONE" s={40} bg={C.peach} a={pop(t, w('ninety percent'))} rot={-3} />
    <Tag x={360} y={680} text="LIKE 2 KM UP" s={44} bg={C.cream} a={pop(t, w('mountain town'))} rot={2} />
    <Tag x={1520} y={700} text="SUNBURN IN MINUTES?" s={36} bg="#e8c6ff" a={pop(t, w('sunburn'))} rot={-2} />
    <Hud air={t > w('eighty percent') ? '~80%' : '99.9%'} step={4} removed={lift > 0.6 ? 4 : 3} />
  </g>;
};

const Half: React.FC<SP> = ({ t, w }) => {
  const cut = fade(t, w('We remove the top half'), 2.0); const mask = t > w('oxygen mask') ? 2 : 1;
  return <g><Sky air={lerp(0.8, 0.5, cut)} t={t} id="half" />
    {[0, 1, 2].map((i) => <path key={i} d={`M${260 + i * 520},${150 + i * 30} q80,-30 160,0 q60,-20 120,10`} stroke={C.white} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8 * (1 - fade(t, w('ice clouds'), 0.8))} />)}
    <Diorama t={t} removed={4} tropo={lerp(1, 0.5, cut)} gear={mask} dizzy={t > w('altitude sickness') && mask < 2} />
    <Tag x={330} y={430} text="= 5.5 KM UP" s={48} bg={C.cream} a={pop(t, w('Base Camp'))} rot={-3} />
    <Card x={80} y={540} w={420} h={300} a={pop(t, w('Andes'))}>
      <polygon points="120,800 250,600 380,800" fill={C.rock} stroke={C.ink} strokeWidth={5} /><polygon points="215,654 250,600 285,654 250,640" fill={C.white} />
      <polygon points="290,800 360,690 450,800" fill="#a3a6bc" stroke={C.ink} strokeWidth={5} />
      <text x={290} y={590} fontFamily={FONT} fontWeight={900} fontSize={28} fill={C.ink} textAnchor="middle">ANDES · TIBET</text>
      <text x={290} y={826} fontFamily={FONT} fontWeight={900} fontSize={26} fill={C.red} textAnchor="middle">TOP OF THE WORLD</text></Card>
    <Tag x={1520} y={560} text="EVERYONE DIZZY" s={42} bg={C.gold} a={pop(t, w('altitude sickness'))} rot={3} />
    <Tag x={1520} y={700} text="NO HIGH CLOUDS" s={40} bg={C.cream} a={pop(t, w('ice clouds'))} rot={-2} />
    <Hud air={cut > 0.6 ? '50%' : '~80%'} step={5} removed={4} tropo={lerp(1, 0.5, cut)} />
  </g>;
};

const Everest: React.FC<SP> = ({ t, w }) => {
  const land = prog(t, w('Pilots'), 5);
  return <g><Sky air={0.33} t={t} id="ev" />
    <Diorama t={t} removed={4} tropo={0.33} gear={2} />
    <g transform="translate(330,560)" opacity={fade(t, w('Mount Everest'), 0.5)}>
      <polygon points="-230,280 0,-200 230,280" fill={C.rock} stroke={C.ink} strokeWidth={6} /><polygon points="-62,-70 0,-200 62,-70 20,-90 0,-60 -24,-92" fill={C.white} stroke={C.ink} strokeWidth={4} />
      <T x={0} y={-230} s={36} c={C.white}>EVEREST = SEA LEVEL</T></g>
    <Tag x={330} y={880 - 40} text="PASS OUT IN MINUTES" s={30} bg={C.coral} col={C.white} a={pop(t, w('pass out'))} rot={-2} />
    <Card x={1380} y={330} w={380} h={250} a={pop(t, w('seventy degrees'))}>
      <path d="M1480,520 h180 l-20,-110 h-140z" fill={C.grey} stroke={C.ink} strokeWidth={5} /><path d="M1660,450 q50,0 40,40" stroke={C.ink} strokeWidth={6} fill="none" />
      {[0, 1].map((i) => <path key={i} d={`M${1540 + i * 50},${400 - ((t * 40) % 30)} q12,-18 0,-36`} stroke={C.ink} strokeWidth={4} fill="none" opacity={0.6} />)}
      <text x={1570} y={565} fontFamily={FONT} fontWeight={900} fontSize={36} fill={C.coral} textAnchor="middle">BOILS AT 70 °C</text></Card>
    <Plane x={lerp(1900, 1400, ease(land))} y={lerp(640, 810, ease(land))} s={0.7} rot={lerp(8, 0, land)} />
    <rect x={1240} y={850} width={660} height={20} fill={C.ink} opacity={fade(t, w('Pilots'), 0.4) * 0.8} />
    <Tag x={1560} y={680} text="EVERY PLANE: LAND" s={34} bg={C.gold} a={pop(t, w('They have to'))} rot={2} />
    <Hud air="33%" step={6} removed={4} tropo={0.33} />
  </g>;
};

const Armstrong: React.FC<SP> = ({ t, w }) => {
  const suit = t > w('full pressure suit') ? 3 : 2;
  return <g><Sky air={0.06} t={t} id="arm" />
    <Diorama t={t} removed={4} tropo={0.06} gear={suit} />
    <Tag x={960} y={110} text="ARMSTRONG LIMIT" s={56} bg={C.gold} a={pop(t, w('The Armstrong limit'))} rot={-1} />
    <Card x={80} y={360} w={420} h={430} a={pop(t, w('thirty-seven'))}>
      <path d="M290,420 q90,110 0,170 q-90,-60 0,-170z" fill={C.sea} stroke={C.ink} strokeWidth={6} />
      {[0, 1, 2, 3].map((j) => <circle key={j} cx={250 + j * 26} cy={560 - ((t * 70 + j * 25) % 90)} r={8} fill="none" stroke={C.white} strokeWidth={4} />)}
      <text x={290} y={680} fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.coral} textAnchor="middle">37 °C</text>
      <text x={290} y={740} fontFamily={FONT} fontWeight={900} fontSize={28} fill={C.ink} textAnchor="middle">YOUR BODY HEAT</text></Card>
    <g opacity={fade(t, w('no plane can fly'), 0.4)}>
      <Plane x={1540} y={560} s={0.7} /><line x1={1400} y1={460} x2={1680} y2={660} stroke={C.red} strokeWidth={16} strokeLinecap="round" />
      <g transform="translate(1560,760)" opacity={fade(t, w('No birds'), 0.4)}><path d="M-60,0 q30,-30 60,0 q30,-30 60,0" stroke={C.white} strokeWidth={10} fill="none" /><line x1={-70} y1={-40} x2={70} y2={30} stroke={C.red} strokeWidth={12} /></g></g>
    <Hud air="6%" step={7} removed={4} tropo={0.06} />
  </g>;
};

const Boil: React.FC<SP> = ({ t, w }) => {
  const b = fade(t, w('So the sea starts to boil'), 0.8); const ice = fade(t, w('starts to freeze'), 2.5); const zero = fade(t, w('Zero'), 1.0);
  return <g><Sky air={lerp(0.03, 0, zero)} t={t} id="boil" />
    <Diorama t={t} removed={4} tropo={lerp(0.03, 0, zero) * 2} gear={3} boil={b} steam={b} ice={ice * 0.6} />
    <Tag x={360} y={420} text="REMEMBER 25?" s={46} bg={C.gold} a={pop(t, w('Remember 25'))} rot={-3} />
    <Tag x={360} y={560} text="BOILS AT 25 °C" s={44} bg={C.sea} col={C.white} a={pop(t, w('boils when'))} rot={2} />
    <Tag x={1520} y={520} text="BOIL + FREEZE" s={46} bg={C.ice} a={pop(t, w('Boiling and freezing'))} rot={-2} />
    <g opacity={fade(t, w('no sound'), 0.4)} transform="translate(1530,700)">
      <rect x={-110} y={-60} width={220} height={120} fill={C.cream} stroke={C.ink} strokeWidth={5} />
      <path d="M-70,-20 h30 l40,-30 v100 l-40,-30 h-30z" fill={C.ink} /><line x1={30} y1={-30} x2={80} y2={30} stroke={C.red} strokeWidth={10} /><line x1={80} y1={-30} x2={30} y2={30} stroke={C.red} strokeWidth={10} /></g>
    <Tag x={360} y={720} text="THE MOON, WITH AN OCEAN" s={30} bg={C.cream} a={pop(t, w('This is the Moon'))} rot={-2} />
    <Hud air={zero > 0.5 ? '0%' : '3%'} step={8} removed={zero > 0.5 ? 5 : 4} tropo={lerp(0.03, 0, zero)} />
  </g>;
};

const After: React.FC<SP> = ({ t, w }) => {
  const steam = fade(t, w('Water vapor rises'), 2); const cold = fade(t, w('minus eighteen'), 1.5);
  return <g><Sky air={lerp(0, 0.04, steam)} t={t} id="after" />
        <Diorama t={t} removed={5} gear={3} steam={1 - cold * 0.5} ice={lerp(0.4, 1, cold)} boil={0} />
    <Card x={80} y={360} w={430} h={330} a={pop(t, w('surface of Mars'))}>
      <circle cx={200} cy={510} r={70} fill="#d9774a" stroke={C.ink} strokeWidth={5} /><circle cx={180} cy={490} r={14} fill="#b85a35" />
      <text x={300} y={520} fontFamily={FONT} fontWeight={900} fontSize={60} fill={C.ink}>≈</text>
      <circle cx={420} cy={510} r={60} fill={C.steam} stroke={C.ink} strokeWidth={5} />
      <text x={295} y={640} fontFamily={FONT} fontWeight={900} fontSize={32} fill={C.ink} textAnchor="middle">STEAM AIR, MARS-THIN</text></Card>
    <Thermo x={1560} y={560} f={lerp(0.6, 0.15, cold)} col={cold > 0.5 ? C.sea2 : C.coral} label={cold > 0.5 ? '−18 °C' : '15 °C'} a={pop(t, w('fifteen degrees'))} />
    <Hud air="STEAM" step={8} removed={5} tropo={0} />
  </g>;
};

const Planet: React.FC<{ x: number; y: number; r: number; col: string; col2: string }> = ({ x, y, r, col, col2 }) => <g>
  <circle cx={x} cy={y} r={r} fill={col} stroke={C.ink} strokeWidth={6} />
  <path d={`M${x + r * 0.2},${y - r * 0.98} A${r} ${r} 0 0 1 ${x + r * 0.2},${y + r * 0.98} A${r * 0.8} ${r} 0 0 0 ${x + r * 0.2},${y - r * 0.98}Z`} fill={col2} opacity={0.6} /></g>;

const Versions: React.FC<SP> = ({ t, w }) => {
  const v2 = w('Version two');
  return <g><Sky air={0} t={t} id="ver" sun={false} />
    <circle cx={160} cy={540} r={70} fill={C.gold} />
    {[...Array(10)].map((_, i) => { const ph = (t * 0.5 + i * 0.1) % 1; return <line key={i} x1={240 + ph * 500} y1={380 + i * 32} x2={280 + ph * 500} y2={380 + i * 32} stroke={C.gold} strokeWidth={4} opacity={0.6} />; })}
    <g opacity={fade(t, w('Version one'), 0.4)}>
      <Planet x={620} y={520} r={150} col="#d9774a" col2="#8a3f22" />
      {[...Array(8)].map((_, i) => { const ph = (t * 0.6 + i * 0.125) % 1; return <circle key={i} cx={680 + ph * 300} cy={420 + i * 28 + ph * 20} r={6} fill="#f6b38f" opacity={1 - ph} />; })}
      <g transform={`translate(${620 + Math.cos(t * 0.7) * 230},${520 + Math.sin(t * 0.7) * 110})`}><rect x={-22} y={-14} width={44} height={28} fill={C.grey} stroke={C.ink} strokeWidth={3} /><rect x={-70} y={-8} width={44} height={16} fill={C.sea2} /><rect x={26} y={-8} width={44} height={16} fill={C.sea2} /></g>
      <T x={620} y={250} s={44} c={C.gold}>MARS · MAVEN</T>
      <Tag x={620} y={770} text="~100 g / SECOND" s={38} bg={C.peach} a={pop(t, w('hundred grams'))} />
    </g>
    <g opacity={fade(t, w('Venus'), 0.4) * (1 - fade(t, v2, 0.3))}>
      <Planet x={1280} y={520} r={150} col="#f0c27a" col2="#a7763a" /><circle cx={1280} cy={520} r={185} fill="none" stroke="#f6dca8" strokeWidth={30} opacity={0.6} />
      <T x={1280} y={250} s={44} c={C.gold}>VENUS: NO FIELD</T><Tag x={1280} y={770} text="90× OUR AIR" s={40} bg={C.gold} a={pop(t, w('ninety times'))} /></g>
    <g opacity={fade(t, v2, 0.4)}>
      <Planet x={1320} y={520} r={170} col="#3f86d1" col2="#1d4f86" />
      <path d="M1250,420 q60,-40 110,0 q20,40 -40,60 q-50,0 -70,-60z" fill={C.green} />
      {[...Array(10)].map((_, i) => { const ph = (t * 0.4 + i * 0.1) % 1; const a = i * 0.63; return <circle key={i} cx={1320 + Math.cos(a) * (190 + ph * 160)} cy={520 + Math.sin(a) * (190 + ph * 160)} r={5} fill={C.white} opacity={1 - ph} />; })}
      <T x={1320} y={240} s={44} c={C.gold}>GUNELL ET AL. 2018</T>
      <Tag x={1320} y={780} text="EARTH LEAKS ~3 kg/s" s={36} bg={C.mint} a={pop(t, w('three kilograms'))} />
      <Tag x={1680} y={640} text="OUTLASTS THE SUN" s={32} bg={C.gold} a={pop(t, w('outlast'))} rot={4} />
    </g>
    <Diver x={1780} y={300} s={0.6} t={t} shock={t > w('leaking')} />
  </g>;
};

const End: React.FC<SP> = ({ t, w }) => {
  const pick = w('Now your pick');
  const recap = ['top three', 'stratosphere', 'Half the air', 'Everest', 'Armstrong', 'ocean boils'];
  return <g><Sky air={t > pick ? 1 : lerp(1, 0, prog(t, 0, pick))} t={t} id="end" />
    {t < pick && <g><Diorama t={t} removed={Math.min(5, Math.floor(prog(t, 0, pick) * 6))} tropo={lerp(1, 0, prog(t, 0, pick))} />
      {recap.map((k, i) => <Tag key={k} x={i % 2 ? 1560 : 360} y={330 + Math.floor(i / 2) * 150} text={['1-3: NOTHING', '4: NO OZONE', '5: 50% AIR', '6: EVEREST', '7: SPIT BOILS', '8: SEA BOILS'][i]} s={36} bg={i % 2 ? C.cream : C.gold} a={pop(t, w(k))} rot={i % 2 ? 2 : -2} />)}</g>}
    {t >= pick && [0, 1].map((i) => { const a = pop(t, w(i ? 'Or B' : 'A: step') + 0.1); const x = i ? 1360 : 560;
      return <g key={i} transform={`translate(${x},470) scale(${a})`} opacity={a > 0 ? 1 : 0}>
        <rect x={-330} y={-300} width={660} height={600} fill={C.ink} opacity={0.35} transform="translate(12,14)" />
        <rect x={-330} y={-300} width={660} height={600} fill={i ? '#2a3170' : '#bfe6ff'} stroke={C.ink} strokeWidth={8} />
        {i ? <g><polygon points="-220,240 0,-120 220,240" fill={C.rock} stroke={C.ink} strokeWidth={6} /><polygon points="-50,-30 0,-120 50,-30 0,-50" fill={C.white} /><You x={140} y={250} s={0.8} gear={2} t={t} /></g>
          : <g><circle cx={200} cy={-180} r={60} fill={C.gold} />{[0, 1, 2].map((j) => <line key={j} x1={160 - j * 30} y1={-140} x2={-40 - j * 40} y2={150} stroke="#c06bff" strokeWidth={8} strokeDasharray="20 12" />)}
            <rect x={-330} y={170} width={660} height={130} fill={C.sand} /><You x={-80} y={250} s={0.8} gear={1} t={t} /></g>}
        <T x={0} y={-200} s={110} c={C.gold}>{i ? 'B' : 'A'}</T>
        <T x={0} y={360} s={40} c={C.white}>{i ? 'EVEREST AT SEA LEVEL' : 'NO OZONE'}</T></g>; })}
    {t >= pick && <T x={960} y={110} s={80} c={C.gold} a={pop(t, pick)}>YOUR PICK?</T>}
  </g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, exo: Exo, thermo: Thermo2, meso: Meso, strato: Strato, half: Half, everest: Everest, armstrong: Armstrong, boil: Boil, after: After, versions: Versions, end: End };

// LAYER LIFT: a big lavender slab carrying the chapter title lifts off the screen and reveals the new scene
const SceneView: React.FC<{ comp: React.FC<SP>; w: SP['w']; dur: number; first: boolean; title: string }> = ({ comp: Comp, w, dur, first, title }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const cam = 1 + 0.025 * Math.sin(t * 0.12);
  const k = first ? 1 : ease(prog(t, 0.45, 0.6)); const y = -k * (H + 260);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <g transform={`translate(${W / 2},${H / 2}) scale(${cam}) translate(${-W / 2},${-H / 2})`}><Comp t={t} w={w} dur={dur} /></g>
    {k < 1 && <g transform={`translate(0,${y})`}>
      <polygon points={`0,0 ${W},0 ${W},${H} ${W / 2},${H + 200} 0,${H}`} fill={C.lav} />
      <polygon points={`0,${H} ${W / 2},${H + 200} ${W},${H} ${W},${H + 40} ${W / 2},${H + 240} 0,${H + 40}`} fill={mix(C.lav, C.ink, 0.3)} />
      {[...Array(24)].map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 30) * H} r={4} fill={C.white} opacity={0.5} />)}
      <T x={960} y={570} s={110} c={C.white}>{title.toUpperCase()}</T></g>}
  </svg></AbsoluteFill>;
};

export const Air: React.FC<AirProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.night }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key];
      const w = (word: string, n = 0) => { const hits = sc.sents.filter((s) => s.text.toLowerCase().includes(word.toLowerCase())); return hits[n] ? hits[n].start : 9999; };
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}>
        <SceneView comp={Comp} w={w} dur={sc.dur} first={i === 0} title={sc.title} /></Sequence>; })}
    <Captions words={words} hot={/\d|AIR|LAYER|OZONE|EVEREST|ARMSTRONG|BOIL|FREEZE|STEAM|MARS|VENUS|SUN|EIGHT|SEVEN|SIX|FIVE|FOUR|THREE|HALF|PERCENT|HUNDRED|THOUSAND|NINETY|EIGHTY|MINUS|ZERO|NOTHING|^A$|^B$/} accent={C.gold} bottom={70} size={62} />
  </AbsoluteFill>;
};

// thumbnail art: a big bright isometric beach chunk on the right, ocean boiling under a black sky with the Sun,
// you in a suit, steam pouring up. Left side kept for the hero text, bottom-right calm.
export const AirThumbArt: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Sky air={0} t={0.4} id="thumb" />
  <Diorama o={{ x: 1300, y: 380, s: 0.95 }} t={0.6} removed={5} boil={1} steam={1} ice={0.25} gear={3} labels={0} />
  <Diver x={1780} y={170} s={0.7} t={0} shock /></svg></AbsoluteFill>;
