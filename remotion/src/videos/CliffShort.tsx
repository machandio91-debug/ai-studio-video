// Short #22: You Fall Off a Cliff for 12 Minutes – ART-DECO TRAVEL POSTER look (original, genre only).
// Flat screen-print bands on midnight navy, gold double-line poster frame with stepped corners, sunburst rays behind a
// huge teal Uranus (rings almost vertical), stepped geometric cliff planes (Verona Rupes on Miranda), stencil type.
// HUD = deco STOPWATCH ring (minutes 0 → 12) top-left + ALTIMETER tape on the right (20 km → 0). No SVG filters.
// Transition = VENETIAN BLINDS: the next poster opens through 12 horizontal slats. Loop: end → hook art.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type CliffShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { night: '#0d1733', night2: '#15244a', night3: '#1f3463', gold: '#e8b04b', gold2: '#f6d58b', cream: '#f4e7cf',
  teal: '#7fd3cf', teal2: '#5bb4b2', teal3: '#a9e6e1', coral: '#ef6f5a', coral2: '#c94f3e', rock: '#8592ad', rock2: '#66728f',
  rock3: '#4a5574', rock4: '#343e5a', ice: '#d5e1ee', ink: '#0a1126', white: '#ffffff', skin: '#f1c9a0', blue: '#8fc9f0' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.35) => back(prog(t, a, d));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };

// ---------- poster pieces ----------
const Sky: React.FC<{ t: number; top?: string; bot?: string }> = ({ t, top = C.night, bot = C.night3 }) => <g>
  {[...Array(8)].map((_, i) => <rect key={i} x={0} y={i * H / 8} width={W} height={H / 8 + 1} fill={i < 3 ? top : i < 6 ? C.night2 : bot} />)}
  {[...Array(70)].map((_, i) => { const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.8 + rnd(i + 9)) + i));
    return <circle key={i} cx={rnd(i) * W} cy={rnd(i + 70) * H * 0.75} r={1.5 + rnd(i + 3) * 3} fill={C.cream} opacity={tw * 0.8} />; })}
</g>;

// gold double frame with stepped deco corners (poster border)
const Frame: React.FC = () => { const a = 26, b = 44, st = 46;
  const stepped = (o: number) => `M${o + st},${o} L${W - o - st},${o} L${W - o - st},${o + st * 0.5} L${W - o - st * 0.5},${o + st * 0.5} L${W - o - st * 0.5},${o + st} L${W - o},${o + st}
    L${W - o},${H - o - st} L${W - o - st * 0.5},${H - o - st} L${W - o - st * 0.5},${H - o - st * 0.5} L${W - o - st},${H - o - st * 0.5} L${W - o - st},${H - o}
    L${o + st},${H - o} L${o + st},${H - o - st * 0.5} L${o + st * 0.5},${H - o - st * 0.5} L${o + st * 0.5},${H - o - st} L${o},${H - o - st}
    L${o},${o + st} L${o + st * 0.5},${o + st} L${o + st * 0.5},${o + st * 0.5} L${o + st},${o + st * 0.5} Z`;
  return <g fill="none"><path d={stepped(a)} stroke={C.gold} strokeWidth={6} /><path d={stepped(b)} stroke={C.gold} strokeWidth={2.5} opacity={0.8} /></g>; };

// sunburst rays (deco) around a point
const Rays: React.FC<{ cx: number; cy: number; r: number; t: number; n?: number; col?: string; a?: number }> = ({ cx, cy, r, t, n = 32, col = C.gold, a = 0.14 }) => <g opacity={a}>
  {[...Array(n)].map((_, i) => { const a0 = (i / n) * Math.PI * 2 + t * 0.04; const w = Math.PI / n * 0.5;
    return i % 2 ? null : <path key={i} d={`M${cx},${cy} L${cx + Math.cos(a0 - w) * r},${cy + Math.sin(a0 - w) * r} L${cx + Math.cos(a0 + w) * r},${cy + Math.sin(a0 + w) * r}Z`} fill={col} />; })}
</g>;

// Uranus: flat teal disc, vertical soft bands, rings almost vertical (axis tilted ~98 deg)
const Uranus: React.FC<{ cx: number; cy: number; R: number; id: string; t?: number }> = ({ cx, cy, R, id, t = 0 }) => <g>
  <ellipse cx={cx} cy={cy} rx={R * 0.38} ry={R * 1.75} fill="none" stroke={C.teal3} strokeWidth={Math.max(2, R * 0.022)} opacity={0.55} transform={`rotate(-8 ${cx} ${cy})`} />
  <defs><clipPath id={id}><circle cx={cx} cy={cy} r={R} /></clipPath></defs>
  <circle cx={cx} cy={cy} r={R} fill={C.teal} />
  <g clipPath={`url(#${id})`}>
    {[...Array(6)].map((_, i) => <rect key={i} x={cx - R + i * R * 0.34 + Math.sin(t * 0.3) * 4} y={cy - R} width={R * 0.12} height={R * 2} fill={i % 2 ? C.teal3 : C.teal2} opacity={0.35} transform={`rotate(-8 ${cx} ${cy})`} />)}
    <circle cx={cx + R * 0.45} cy={cy + R * 0.1} r={R * 0.95} fill={C.teal2} opacity={0.45} />
  </g>
  <path d={`M${cx},${cy - R * 1.75} A${R * 0.38} ${R * 1.75} 0 0 1 ${cx},${cy + R * 1.75}`} fill="none" stroke={C.cream} strokeWidth={Math.max(2.5, R * 0.03)} opacity={0.85} transform={`rotate(-8 ${cx} ${cy})`} />
</g>;

// stepped deco cliff face: left wall from x=0 to edge x; scroll = vertical offset (falling = rock moves up)
const Cliff: React.FC<{ edge: number; top: number; scroll?: number; bottom?: number }> = ({ edge, top, scroll = 0, bottom = H }) => {
  const band = 220; const off = ((scroll % band) + band) % band; const n = Math.ceil((bottom - top) / band) + 2;
  return <g>
    <rect x={0} y={top} width={edge} height={bottom - top} fill={C.rock3} />
    {[...Array(n)].map((_, i) => { const y = top + i * band - off; const k = Math.floor((scroll + i * band) / band); const j = edge - 40 - 60 * rnd(k);
      return <g key={i}>
        <path d={`M${j},${y} L${edge},${y + 30} L${edge},${y + band + 30} L${j + 20},${y + band}Z`} fill={k % 2 ? C.rock : C.rock2} />
        <path d={`M${j * 0.55},${y + 10} L${j},${y} L${j + 20},${y + band} L${j * 0.55 + 20},${y + band + 10}Z`} fill={C.rock2} opacity={0.8} />
        <rect x={0} y={y + band - 8} width={j} height={8} fill={C.rock4} opacity={0.6} />
      </g>; })}
    <rect x={0} y={top} width={edge} height={8} fill={C.ice} />
  </g>;
};

// "you": astronaut in a coral suit, cream helmet. pose 0 fall (arms up), 1 float (star), 2 chute pull, 3 thumbs-up calm
const You: React.FC<{ x: number; y: number; s?: number; pose?: number; rot?: number; t: number; jet?: boolean }> = ({ x, y, s = 1, pose = 0, rot = 0, t, jet }) => {
  const wig = Math.sin(t * 5) * 6; const arm = pose === 1 ? [-65, 65] : pose === 2 ? [-20, 160] : pose === 3 ? [-40, 150] : [-155 + wig, 155 - wig];
  const leg = pose === 1 ? [-28, 28] : [-10 - wig / 2, 10 + wig / 2];
  const limb = (ang: number, ox: number, oy: number, L: number, col: string) => <rect x={-14} y={0} width={28} height={L} rx={14} fill={col} transform={`translate(${ox},${oy}) rotate(${ang})`} />;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {jet && <g><rect x={-38} y={-50} width={76} height={90} rx={14} fill={C.rock2} />
      <path d={`M-30,40 L30,40 L0,${130 + Math.sin(t * 30) * 20}Z`} fill={C.gold} /><path d={`M-16,40 L16,40 L0,${95 + Math.sin(t * 34) * 12}Z`} fill={C.cream} /></g>}
    {limb(arm[0], -32, -40, 82, C.coral)}{limb(arm[1], 32, -40, 82, C.coral)}
    {pose === 3 && <circle cx={32 + Math.sin((150 * Math.PI) / 180) * -82} cy={-40 + Math.cos((150 * Math.PI) / 180) * 82} r={18} fill={C.cream} />}
    {limb(leg[0], -18, 42, 92, C.coral2)}{limb(leg[1], 18, 42, 92, C.coral2)}
    <rect x={-44} y={-62} width={88} height={124} rx={30} fill={C.coral} />
    <rect x={-44} y={-6} width={88} height={14} fill={C.gold} />
    <circle cx={0} cy={-104} r={50} fill={C.cream} />
    <ellipse cx={0} cy={-100} rx={34} ry={28} fill={C.night} />
    <circle cx={-12} cy={-104} r={5} fill={C.cream} /><circle cx={12} cy={-104} r={5} fill={C.cream} />
    <path d={pose === 0 ? 'M-9,-88 Q0,-94 9,-88' : 'M-10,-91 Q0,-82 10,-91'} stroke={C.cream} strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d="M-30,-128 Q-14,-146 10,-146" stroke={C.white} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.7} />
  </g>;
};

// our bubble-diver mascot cameo (deco flat)
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; shock?: boolean }> = ({ x, y, s = 1, t, shock }) =>
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 6}) scale(${s})`}>
    <rect x={-48} y={30} width={96} height={90} rx={34} fill={C.gold} />
    <circle cx={0} cy={0} r={70} fill={C.blue} opacity={0.9} /><circle cx={0} cy={6} r={46} fill={C.skin} />
    <circle cx={-16} cy={0} r={shock ? 11 : 7} fill={C.white} stroke={C.ink} strokeWidth={4} /><circle cx={16} cy={0} r={shock ? 11 : 7} fill={C.white} stroke={C.ink} strokeWidth={4} />
    <circle cx={-16} cy={1} r={4} fill={C.ink} /><circle cx={16} cy={1} r={4} fill={C.ink} />
    <ellipse cx={0} cy={26} rx={shock ? 10 : 8} ry={shock ? 12 : 4} fill={C.ink} />
    <path d="M-48,-30 Q-30,-58 0,-62" stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /></g>;

// deco plaque label (stepped ends)
const Plaque: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; bg?: string; a: number; rot?: number }> = ({ x, y, text, size = 70, col = C.ink, bg = C.gold, a, rot = 0 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.68 + 90, h = size * 1.5, st = h * 0.22;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <path d={`M${-w / 2 + st},${-h / 2} L${w / 2 - st},${-h / 2} L${w / 2 - st},${-h / 2 + st} L${w / 2},${-h / 2 + st} L${w / 2},${h / 2 - st} L${w / 2 - st},${h / 2 - st} L${w / 2 - st},${h / 2} L${-w / 2 + st},${h / 2} L${-w / 2 + st},${h / 2 - st} L${-w / 2},${h / 2 - st} L${-w / 2},${-h / 2 + st} L${-w / 2 + st},${-h / 2 + st}Z`} fill={bg} />
    <path d={`M${-w / 2 + st + 10},${-h / 2 + 10} L${w / 2 - st - 10},${-h / 2 + 10}`} stroke={col} strokeWidth={3} opacity={0.5} />
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor="middle" letterSpacing={size * 0.06}>{text}</text></g>;
};

// HUD: deco stopwatch (minutes of 12) + altimeter tape (km above the ground)
const Hud: React.FC<{ min: number; km: number; t: number }> = ({ min, km, t }) => {
  const f = clamp(min / 12); const a = f * Math.PI * 2 - Math.PI / 2; const cx = 175, cy = 235, r = 92;
  const wedge = f >= 1 ? `M${cx},${cy - r}A${r} ${r} 0 1 1 ${cx - 0.01},${cy - r}Z` : `M${cx},${cy}L${cx},${cy - r}A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}Z`;
  const mm = Math.floor(min), ss = Math.floor((min % 1) * 60);
  const tx = 955, ty0 = 230, th = 1120; // altimeter tape
  const pxPerKm = 70; const yNow = ty0 + th / 2;
  return <g>
    <circle cx={cx} cy={cy} r={r + 22} fill={C.night} stroke={C.gold} strokeWidth={6} />
    <path d={wedge} fill={C.coral} opacity={0.9} />
    {[...Array(12)].map((_, i) => <rect key={i} x={cx - 3} y={cy - r - 14} width={6} height={i % 3 ? 12 : 20} fill={C.gold} transform={`rotate(${i * 30} ${cx} ${cy})`} />)}
    <line x1={cx} y1={cy} x2={cx + Math.cos(a) * r * 0.9} y2={cy + Math.sin(a) * r * 0.9} stroke={C.cream} strokeWidth={9} strokeLinecap="round" />
    <circle cx={cx} cy={cy} r={11} fill={C.gold} />
    <rect x={cx - 92} y={cy + 128} width={184} height={66} fill={C.gold} />
    <text x={cx} y={cy + 176} fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.ink} textAnchor="middle">{`${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`}</text>
    {/* altimeter tape */}
    <rect x={tx - 58} y={ty0} width={116} height={th} fill={C.night} stroke={C.gold} strokeWidth={5} />
    <defs><clipPath id="alt"><rect x={tx - 56} y={ty0 + 2} width={112} height={th - 4} /></clipPath></defs>
    <g clipPath="url(#alt)">
      {[...Array(21)].map((_, k) => { const y = yNow - (k - km) * pxPerKm;
        return <g key={k}><rect x={tx - 56} y={y - 2} width={k % 5 ? 22 : 40} height={4} fill={C.gold} />
          {k % 5 === 0 && <text x={tx + 34} y={y + 12} fontFamily={FONT} fontWeight={900} fontSize={32} fill={C.cream} textAnchor="middle">{k}</text>}</g>; })}
      <rect x={tx - 56} y={yNow + km * pxPerKm} width={112} height={th} fill={C.rock3} />
    </g>
    <path d={`M${tx - 92},${yNow - 26} L${tx - 56},${yNow} L${tx - 92},${yNow + 26}Z`} fill={C.coral} />
    <rect x={tx - 70} y={ty0 - 70} width={140} height={58} fill={C.gold} />
    <text x={tx} y={ty0 - 28} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.ink} textAnchor="middle">{`${km < 10 ? km.toFixed(1) : Math.round(km)} KM`}</text>
    <text x={tx} y={ty0 + th + 44} fontFamily={FONT} fontWeight={900} fontSize={26} fill={C.gold} textAnchor="middle" opacity={0.85 + 0.15 * Math.sin(t * 3)}>ALT</text>
  </g>;
};

// km above the ground after m minutes of free fall (g = 0.079 m/s^2, 20 km cliff)
const kmAt = (min: number) => Math.max(0, 20 - 0.5 * 0.079 * Math.pow(min * 60, 2) / 1000);

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; y?: number; clock?: number; calm?: number; label?: number }> = ({ t, y = 860, clock = 1, calm = 0, label = 1 }) => <g>
  <Sky t={t} />
  <Rays cx={760} cy={520} r={1100} t={t} />
  <Uranus cx={760} cy={520} R={330} id="uhook" t={t} />
  <Cliff edge={330} top={330} scroll={t * 60} />
  <You x={560 + Math.sin(t * 1.4) * 14} y={y + Math.sin(t * 2) * 10} s={1.25} pose={calm > 0.5 ? 3 : 1} rot={-8 + Math.sin(t * 1.2) * 6} t={t} />
  <g transform={`translate(745,1210) scale(${clock})`}>
    <circle r={150} fill={C.night} stroke={C.gold} strokeWidth={10} /><circle r={124} fill="none" stroke={C.gold} strokeWidth={3} />
    <text y={34} fontFamily={FONT} fontWeight={900} fontSize={120} fill={C.gold2} textAnchor="middle">12</text>
    <text y={92} fontFamily={FONT} fontWeight={900} fontSize={38} fill={C.coral} textAnchor="middle" letterSpacing={6}>MIN</text></g>
  <Plaque x={540} y={150} text="FALLING" size={58} a={label} bg={C.gold} />
  <Diver x={210} y={1260} s={0.85} t={t} shock />
  <Frame />
</g>;

const Hook: React.FC<SP> = ({ t, s }) => <HookArt t={t} y={lerp(700, 900, prog(t, 0, s(1) + 2))} clock={1 + 0.18 * Math.sin(Math.PI * prog(t, s(1), 0.45))} calm={fade(t, s(2), 0.3)} />;

const Where: React.FC<SP> = ({ t, s }) => {
  const z = ease(prog(t, 0, 1.0)); const cmp = fade(t, s(2) - 0.2, 0.5); const ht = ease(prog(t, s(1), 1.0));
  return <g><Sky t={t} />
    <Rays cx={540} cy={560} r={1200} t={t} a={0.1} />
    <g opacity={1 - cmp}>
      <Uranus cx={lerp(760, 300, z)} cy={lerp(520, 420, z)} R={lerp(330, 210, z)} id="uwhere" t={t} />
      {/* Miranda: patchwork moon with chevron + grooved "coronae" */}
      <g transform={`translate(640,760) scale(${pop(t, 0.2, 0.5)})`}>
        <circle r={190} fill={C.rock} />
        <path d="M-120,-80 L-20,-150 L60,-60 L-40,10Z" fill={C.rock2} />
        {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-150 + i * 18},${40 + i * 14} Q0,${-10 + i * 18} ${150 - i * 18},${40 + i * 14}`} stroke={C.rock3} strokeWidth={8} fill="none" />)}
        <path d="M30,-40 L70,30 L50,30 L90,90" stroke={C.cream} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8 * fade(t, s(1), 0.3)} />
        <circle r={190} fill="none" stroke={C.gold} strokeWidth={5} /></g>
      <Plaque x={640} y={1080} text="MIRANDA" size={74} a={pop(t, 0.4)} />
      <Plaque x={330} y={680} text="URANUS" size={46} a={pop(t, 0.7)} bg={C.teal} />
      <Plaque x={720} y={430} text="~20 KM CLIFF" size={48} a={pop(t, s(1))} bg={C.cream} col={C.coral2} />
    </g>
    {cmp > 0 && <g opacity={cmp}>
      <rect x={60} y={1320} width={960} height={10} fill={C.gold} />
      {/* Everest */}
      <path d={`M150,1320 L300,${1320 - 440 * ht} L360,${1320 - 380 * ht} L450,1320Z`} fill={C.ice} />
      <path d={`M300,${1320 - 440 * ht} L330,${1320 - 410 * ht} L280,1320 L230,1320Z`} fill={C.rock} opacity={0.6} />
      <Plaque x={300} y={1400} text="EVEREST 8.8" size={40} a={1} bg={C.cream} />
      {/* the cliff */}
      <path d={`M560,1320 L560,${1320 - 1000 * ht} L700,${1320 - 1000 * ht} L700,1320Z`} fill={C.rock} />
      <path d={`M700,${1320 - 1000 * ht} L760,${1320 - 950 * ht} L760,1320 L700,1320Z`} fill={C.rock2} />
      <rect x={560} y={1320 - 1000 * ht} width={140} height={8} fill={C.ice} />
      <You x={630} y={1320 - 1000 * ht - 40} s={0.35} pose={3} t={t} />
      <Plaque x={720} y={1400} text="CLIFF ~20 KM" size={40} a={1} bg={C.gold} />
      <Plaque x={540} y={230} text="2× EVEREST+" size={70} a={pop(t, s(2) + 0.3)} bg={C.coral} col={C.cream} />
    </g>}
    <Frame /></g>;
};

const One: React.FC<SP> = ({ t, s }) => {
  const step = ease(prog(t, 0.1, 0.6)); const drop = ease(prog(t, 0.6, 1.0)); const g = fade(t, s(2) - 0.2, 0.4);
  return <g><Sky t={t} />
    <Uranus cx={820} cy={330} R={210} id="uone" t={t} />
    <Cliff edge={470} top={1000} scroll={0} />
    <rect x={470} y={1000} width={W - 470} height={8} fill={C.ice} opacity={0.4} />
    <You x={lerp(380, 560, step)} y={900 + drop * 40} s={1.15} pose={step < 1 ? 3 : 1} t={t} />
    {/* ruler 4 cm */}
    <g opacity={fade(t, s(1), 0.3)} transform="translate(720,860)">
      <rect x={0} y={0} width={60} height={200} fill={C.cream} />
      {[...Array(9)].map((_, i) => <rect key={i} x={0} y={i * 25} width={i % 2 ? 22 : 40} height={4} fill={C.ink} />)}
      <rect x={-10} y={40 - 4} width={80} height={8} fill={C.coral} transform={`translate(0,${drop * 40})`} />
    </g>
    <Plaque x={540} y={1210} text="4 CM" size={110} a={pop(t, s(1) + 0.3)} />
    {g > 0 && <g opacity={g} transform="translate(540,560)">
      <rect x={-330} y={-110} width={660} height={220} fill={C.night} stroke={C.gold} strokeWidth={6} />
      <text x={-160} y={-20} fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.cream} textAnchor="middle">EARTH</text>
      <text x={160} y={-20} fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.teal} textAnchor="middle">HERE</text>
      <rect x={-200} y={20} width={80} height={60} fill={C.coral} />
      <rect x={140} y={66} width={40} height={14} fill={C.teal} />
      <text x={0} y={70} fontFamily={FONT} fontWeight={900} fontSize={58} fill={C.gold} textAnchor="middle">÷100+</text></g>}
    <Hud min={lerp(0, 1 / 60, prog(t, 0.6, 1))} km={20} t={t} />
    <Frame /></g>;
};

const Two: React.FC<SP> = ({ t, s }) => {
  const kmh = Math.round(lerp(0, 17, ease(prog(t, 0.2, 1.2)))); const quiet = fade(t, s(2), 0.3); const noair = fade(t, s(4) - 0.1, 0.3);
  return <g><Sky t={t} />
    <Uranus cx={860} cy={420} R={250} id="utwo" t={t} />
    <Cliff edge={360} top={0} scroll={t * 260} />
    <You x={560 + Math.sin(t * 1.3) * 18} y={850} s={1.25} pose={0} rot={Math.sin(t) * 5} t={t} />
    {/* bicycle (flat deco) */}
    <g transform={`translate(560,1220) scale(${pop(t, s(1))})`} opacity={prog(t, s(1), 0.01)}>
      <circle cx={-110} cy={20} r={62} fill="none" stroke={C.gold} strokeWidth={12} /><circle cx={110} cy={20} r={62} fill="none" stroke={C.gold} strokeWidth={12} />
      <path d="M-110,20 L-20,20 L40,-60 L-50,-60 Z M40,-60 L110,20 M-50,-60 L-62,-92 M40,-60 L48,-96 L80,-96" stroke={C.cream} strokeWidth={10} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </g>
    <Plaque x={540} y={1060} text={`${kmh} KM/H`} size={80} a={pop(t, s(1) + 0.2)} bg={C.cream} />
    {quiet > 0 && <g opacity={quiet} transform="translate(540,500)">
      {[0, 1, 2].map((i) => <path key={i} d={`M${60 + i * 40},-${60 + i * 25} Q${110 + i * 50},0 ${60 + i * 40},${60 + i * 25}`} stroke={C.cream} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />)}
      <path d="M-70,-40 L-20,-40 L30,-90 L30,90 L-20,40 L-70,40Z" fill={C.cream} />
      <line x1={-110} y1={110} x2={190} y2={-110} stroke={C.coral} strokeWidth={20} strokeLinecap="round" /></g>}
    <Plaque x={540} y={330} text="AIR 0%" size={66} a={noair} bg={C.coral} col={C.cream} />
    <Hud min={lerp(0.98, 1, prog(t, 0, 1))} km={kmAt(1)} t={t} />
    <Frame /></g>;
};

const Three: React.FC<SP> = ({ t, s }) => {
  const zoom = ease(prog(t, 0, 2.2)); const cmp = fade(t, s(2), 0.5);
  return <g><Sky t={t} />
    <Rays cx={540} cy={700} r={1300} t={t} a={0.12} />
    <Uranus cx={540} cy={700} R={lerp(330, 520, zoom)} id="uthree" t={t} />
    <Cliff edge={170} top={0} scroll={t * 420} />
    <You x={620} y={1250} s={0.55} pose={1} rot={Math.sin(t) * 10} t={t} />
    {cmp > 0 && <g opacity={cmp}>
      <circle cx={760} cy={1250} r={12} fill={C.cream} />
      <Plaque x={760} y={1330} text="OUR MOON" size={30} a={1} bg={C.cream} />
      <Plaque x={540} y={190} text="~40× WIDER" size={70} a={pop(t, s(2) + 0.2)} bg={C.gold} />
    </g>}
    <Plaque x={420} y={1080} text="3.5 KM DOWN" size={56} a={pop(t, 0.3)} bg={C.cream} />
    <Hud min={lerp(4.98, 5, prog(t, 0, 1))} km={kmAt(5)} t={t} />
    <Frame /></g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const chute = ease(prog(t, s(2), 0.6)); const flop = fade(t, s(3), 0.5);
  return <g><Sky t={t} />
    <Uranus cx={880} cy={300} R={200} id="utwist" t={t} />
    <Cliff edge={300} top={0} scroll={t * 900} />
    {[...Array(14)].map((_, i) => { const x = 360 + rnd(i) * 640; const y = ((rnd(i + 30) * H - t * 1800) % H + H) % H;
      return <rect key={i} x={x} y={y} width={6} height={160} fill={C.cream} opacity={0.35} />; })}
    {/* parachute: pops out, then hangs limp (no air) */}
    {chute > 0 && <g transform={`translate(600,${lerp(820, 560, chute)})`}>
      <path d={`M-${lerp(40, 220, chute * (1 - flop * 0.75))},${flop * 120} Q0,${lerp(-40, -200, chute * (1 - flop))} ${lerp(40, 220, chute * (1 - flop * 0.75))},${flop * 120} Z`} fill={C.gold} />
      {[-1, 0, 1].map((k) => <line key={k} x1={k * lerp(30, 180, chute * (1 - flop * 0.75))} y1={flop * 110} x2={0} y2={250} stroke={C.cream} strokeWidth={4} opacity={0.8} />)}
    </g>}
    <You x={600} y={900} s={1.2} pose={chute > 0 ? 2 : 0} rot={Math.sin(t * 6) * 4} t={t} />
    <Plaque x={540} y={1250} text="170 KM/H" size={92} a={pop(t, 0.25)} bg={C.gold} />
    <Plaque x={560} y={360} text="NO AIR" size={92} a={pop(t, s(3) + 0.2)} bg={C.coral} col={C.cream} rot={-4} />
    <Diver x={180} y={1120} s={0.8} t={t} shock={flop > 0.5} />
    <Hud min={lerp(9.98, 10, prog(t, 0, 1))} km={kmAt(10)} t={t} />
    <Frame /></g>;
};

const Land: React.FC<SP> = ({ t, s, dur }) => {
  const g = ease(prog(t, 0.1, s(4) + 0.1)); const hit = prog(t, s(4) + 0.15, 0.25); const flash = hit > 0 ? Math.max(0, 1 - (t - s(4) - 0.15) / 0.5) : 0;
  const groundY = lerp(1900, 1160, g);
  return <g><Sky t={t} bot={C.night2} />
    <Uranus cx={800} cy={360} R={260} id="uland" t={t} />
    <Cliff edge={260} top={0} scroll={t * 900} bottom={groundY} />
    <rect x={0} y={groundY} width={W} height={H - groundY} fill={C.rock2} />
    {[0, 1, 2, 3].map((i) => <rect key={i} x={0} y={groundY + i * 60} width={W} height={30} fill={i % 2 ? C.rock3 : C.rock} opacity={0.7} />)}
    {/* race car (flat deco) */}
    <g transform={`translate(${lerp(-300, 520, ease(prog(t, s(3) - 0.3, 0.6)))},520)`} opacity={1 - hit}>
      <path d="M-170,0 L-120,-50 L40,-50 L90,-90 L150,-90 L170,0Z" fill={C.coral} /><rect x={-170} y={-10} width={340} height={30} fill={C.coral2} />
      <circle cx={-100} cy={24} r={34} fill={C.ink} /><circle cx={110} cy={24} r={34} fill={C.ink} />
      <rect x={-260} y={-40} width={70} height={8} fill={C.cream} opacity={0.6} /><rect x={-300} y={-10} width={100} height={8} fill={C.cream} opacity={0.6} /></g>
    <You x={560} y={lerp(860, groundY - 140, Math.min(1, g * 1.02)) } s={1.15} pose={0} t={t} />
    {hit > 0 && <g transform={`translate(560,${groundY})`}>
      {[...Array(10)].map((_, i) => { const a = Math.PI + (i / 9) * Math.PI; return <circle key={i} cx={Math.cos(a) * 260 * hit} cy={Math.sin(a) * 160 * hit} r={70 * (1 - hit * 0.4)} fill={C.rock} opacity={0.85} />; })}</g>}
    <Plaque x={500} y={720} text="~200 KM/H" size={92} a={pop(t, s(2))} bg={C.gold} />
    <rect width={W} height={H} fill={C.white} opacity={flash * 0.85} />
    <Hud min={lerp(11.6, 12, prog(t, 0, s(4) + 0.2))} km={kmAt(lerp(11.6, 11.93, prog(t, 0, s(4) + 0.2)))} t={t} />
    <Frame /></g>;
};

const End: React.FC<SP> = ({ t, s }) => {
  const loop = prog(t, s(2) - 0.1, 0.5);
  return <g><Sky t={t} />
    <Rays cx={540} cy={900} r={1300} t={t} a={0.1} />
    {[0, 1].map((i) => { const x = i ? 790 : 290; const a = pop(t, 0.2 + i * 0.3);
      return <g key={i} transform={`translate(${x},930) scale(${a})`} opacity={a > 0 ? 1 : 0}>
        <rect x={-220} y={-340} width={440} height={680} fill={i ? C.night2 : C.night3} stroke={C.gold} strokeWidth={8} />
        <rect x={-200} y={-320} width={400} height={640} fill="none" stroke={C.gold} strokeWidth={2.5} />
        <defs><clipPath id={`card${i}`}><rect x={-216} y={-336} width={432} height={672} /></clipPath></defs>
        {i ? <g clipPath={`url(#card${i})`}><g transform="translate(-220,0)"><Cliff edge={230} top={150} scroll={0} bottom={340} /></g><You x={-60} y={10} s={0.8} pose={3} t={t} /></g>
          : <You x={0} y={80 + Math.sin(t * 2) * 20} s={0.85} pose={1} t={t} jet />}
        <text x={0} y={-220} fontFamily={FONT} fontWeight={900} fontSize={120} fill={i ? C.coral : C.gold} textAnchor="middle">{i ? 'B' : 'A'}</text>
        <text x={0} y={-150} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.cream} textAnchor="middle" letterSpacing={3}>{i ? 'NEVER JUMP' : 'JETPACK'}</text></g>; })}
    <Plaque x={540} y={420} text="YOUR PICK?" size={80} a={pop(t, 0.1)} />
    {loop > 0 && <g opacity={loop}><HookArt t={0} y={700} /></g>}
    <Frame /></g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, where: Where, one: One, two: Two, three: Three, twist: Twist, land: Land, end: End };

// VENETIAN BLINDS: 12 horizontal slats open from their centre lines
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; idx: number }> = ({ comp: Comp, s, dur, first, idx }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.4)); const n = 12, sh = H / n;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><clipPath id={`bl${idx}`}>{[...Array(n)].map((_, i) => <rect key={i} x={0} y={i * sh + sh / 2 * (1 - k)} width={W} height={sh * k + 1} />)}</clipPath></defs>
    <g clipPath={k < 1 ? `url(#bl${idx})` : undefined}><Comp t={t} s={s} dur={dur} /></g>
    {k < 1 && [...Array(n)].map((_, i) => <rect key={i} x={0} y={i * sh + sh / 2 * (1 - k) - 3} width={W} height={6} fill={C.gold} opacity={0.8 * (1 - k)} />)}
  </svg></AbsoluteFill>;
};

export const CliffShort: React.FC<CliffShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.night }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.42 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} idx={i} /></Sequence>; })}
    <Captions words={words} hot={/\d|TWELVE|TWENTY|FOUR|HUNDRED|SEVENTY|FIVE|MINUTE|SECOND|NOTHING|EVEREST|MIRANDA|URANUS|AIR|PARACHUTE|ROCK|FORTY|^A$|^B$/} accent={C.gold2} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art: hook moment, bigger hero (BIG HERO frame added by thumb_hero.js)
export const CliffShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Sky t={0.5} /><Rays cx={720} cy={560} r={1300} t={0} a={0.16} />
  <Uranus cx={720} cy={560} R={400} id="ucover" />
  <Cliff edge={300} top={380} scroll={0} />
  <You x={600} y={1150} s={1.7} pose={1} rot={-10} t={0.3} />
  <Diver x={880} y={1650} s={1.0} t={0} shock />
  <Frame /></svg></AbsoluteFill>;
