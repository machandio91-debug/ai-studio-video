// Short: What If the Moon Came 20x Closer? – LINOCUT PRINT look (original).
// Every frame is a hand-carved lino block print: navy-black ink on warm cream paper, carved white gouge lines
// (hatching), two extra inks (vermilion + gold). Transition = an "ink roller": a brayer rolls down the frame
// and leaves the next print behind it. HUD = a carved distance block + a "MOON WIDTH" ruler.
// Teaser for Long #12 (MoonFall). Loop: the last frame becomes the first.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type MoonFallShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const P = { paper: '#efe6d2', ink: '#151b30', red: '#e0452b', gold: '#eab53c', sea: '#2f5f8a', mid: '#3a4466' };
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
const M0 = 70; // Moon radius on screen at today's distance
const mr = (d: number) => M0 * D0 / d;

// pseudo-random but stable
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
// wobbly "carved" circle path
const carvedCircle = (r: number, seed = 1, k = 0.018) => {
  const n = 28; let d = '';
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI * 2; const rr = r * (1 + (rnd(i + seed * 31) - 0.5) * k * 2);
    d += `${i ? 'L' : 'M'} ${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)} `; }
  return d + 'Z';
};

const Defs: React.FC = () => (<defs>
  <pattern id="gouge" width={18} height={18} patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width={18} height={4} fill={P.paper} /></pattern>
  <pattern id="gougeFine" width={11} height={11} patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width={11} height={2.4} fill={P.paper} /></pattern>
  <pattern id="gougeRed" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(60)"><rect width={16} height={4} fill={P.red} /></pattern>
  <pattern id="inkHatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><rect width={14} height={4} fill={P.ink} /></pattern>
  <radialGradient id="glow"><stop offset="0" stopColor={P.gold} stopOpacity={0.55} /><stop offset="1" stopColor={P.gold} stopOpacity={0} /></radialGradient>
</defs>);

// paper texture without filters: fixed speckles (fast to render)
const Speckle: React.FC = () => <g opacity={0.35}>{[...Array(140)].map((_, i) =>
  <circle key={i} cx={rnd(i) * W} cy={rnd(i + 500) * H} r={1 + rnd(i + 900) * 2.2} fill={i % 3 ? P.paper : P.ink} />)}</g>;

const Sky: React.FC<{ t: number; light?: number }> = ({ t, light = 0 }) => (<g>
  <rect width={W} height={H} fill={P.ink} />
  <rect width={W} height={H} fill="url(#gougeFine)" opacity={0.08 + light * 0.25} />
  {[...Array(46)].map((_, i) => { const x = rnd(i + 3) * W, y = rnd(i + 70) * 1300; const s = 5 + rnd(i + 9) * 9; const tw = 0.6 + 0.4 * Math.sin(t * 2 + i);
    return <path key={i} d={`M ${x - s} ${y} L ${x + s} ${y} M ${x} ${y - s} L ${x} ${y + s}`} stroke={P.paper} strokeWidth={3} opacity={tw * (1 - light * 0.7)} />; })}
</g>);

const Txt: React.FC<{ x: number; y: number; size: number; col?: string; a?: number; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; rot?: number }> = ({ x, y, size, col = P.paper, a = 1, children, anchor = 'middle', rot = 0 }) =>
  a <= 0 ? null : <g opacity={clamp(a)} transform={`rotate(${rot} ${x} ${y})`}>
    <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor={anchor} stroke={P.ink} strokeWidth={size * 0.12} paintOrder="stroke">{children}</text></g>;

// carved label block (red ink with paper letters)
const Block: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; a?: number; rot?: number }> = ({ x, y, text, size = 50, col = P.red, a = 1, rot = -4 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.66 + 56; const k = 0.82 + 0.18 * eob(a);
  return <g opacity={clamp(a)} transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-w / 2 + 8} y={-size * 0.9 + 8} width={w} height={size * 1.5} fill={P.ink} />
    <rect x={-w / 2} y={-size * 0.9} width={w} height={size * 1.5} fill={col} />
    <rect x={-w / 2} y={-size * 0.9} width={w} height={size * 1.5} fill="url(#gougeFine)" opacity={0.25} />
    <text x={0} y={size * 0.3} fontFamily={FONT} fontWeight={900} fontSize={size} fill={P.paper} textAnchor="middle">{text}</text></g>; };

// linocut Moon: gold disc, carved craters, gouge hatch on the night side, optional cracks
const Moon: React.FC<{ x: number; y: number; r: number; cracks?: number; glow?: number; seed?: number }> = ({ x, y, r, cracks = 0, glow = 0, seed = 2 }) => (
  <g transform={`translate(${x},${y})`}>
    {glow > 0 && <circle r={r * 2.4} fill="url(#glow)" opacity={glow} />}
    <path d={carvedCircle(r, seed)} fill={P.gold} />
    <clipPath id={`mc${seed}`}><path d={carvedCircle(r, seed)} /></clipPath>
    <g clipPath={`url(#mc${seed})`}><path d={`M ${r * 0.25} ${-r * 1.1} A ${r * 0.9} ${r * 1.1} 0 0 1 ${r * 0.25} ${r * 1.1} L ${r * 1.2} ${r * 1.1} L ${r * 1.2} ${-r * 1.1} Z`} fill="url(#inkHatch)" opacity={0.6} /></g>
    {[[-0.35, -0.3, 0.2], [0.3, 0.25, 0.16], [0.05, -0.55, 0.11], [-0.2, 0.42, 0.13], [0.5, -0.2, 0.09]].map(([cx, cy, cr], i) =>
      <g key={i}><circle cx={cx * r} cy={cy * r} r={cr * r} fill={P.ink} opacity={0.85} /><circle cx={cx * r - cr * r * 0.25} cy={cy * r - cr * r * 0.25} r={cr * r * 0.62} fill={P.gold} /></g>)}
    {cracks > 0 && <g stroke={P.red} strokeWidth={Math.max(4, r * 0.035)} fill="none" strokeLinecap="round" strokeDasharray={`${cracks * 1200} 2000`}>
      <path d={`M ${-r * 0.95} ${-r * 0.1} L ${-r * 0.5} ${-r * 0.05} L ${-r * 0.2} ${-r * 0.25} L ${r * 0.15} ${-r * 0.1} L ${r * 0.55} ${-r * 0.32} L ${r * 0.97} ${-r * 0.18}`} />
      <path d={`M ${-r * 0.2} ${-r * 0.25} L ${-r * 0.1} ${r * 0.3} L ${r * 0.2} ${r * 0.62} L ${r * 0.1} ${r * 0.98}`} />
      <path d={`M ${r * 0.15} ${-r * 0.1} L ${r * 0.4} ${r * 0.3} L ${r * 0.85} ${r * 0.48}`} /></g>}
    <path d={carvedCircle(r, seed)} fill="none" stroke={P.ink} strokeWidth={Math.max(5, r * 0.04)} />
  </g>);

// carved hills + tiny town at the bottom of the frame
const Ground: React.FC<{ y?: number; t: number }> = ({ y = 1500 }) => (<g>
  <path d={`M 0 ${y} Q 200 ${y - 70} 420 ${y - 20} T 820 ${y - 50} T 1080 ${y - 10} L 1080 ${H} L 0 ${H} Z`} fill={P.mid} />
  <path d={`M 0 ${y} Q 200 ${y - 70} 420 ${y - 20} T 820 ${y - 50} T 1080 ${y - 10} L 1080 ${H} L 0 ${H} Z`} fill="url(#gouge)" opacity={0.3} />
  {[[140, 60, 40], [200, 90, 46], [262, 50, 36], [690, 80, 44], [750, 120, 40], [806, 70, 52]].map(([x, h, w], i) =>
    <g key={i}><rect x={x} y={y - 40 - h} width={w} height={h + 60} fill={P.ink} />
      {[0, 1].map((j) => <rect key={j} x={x + 10} y={y - 30 - h + j * 30} width={10} height={12} fill={P.gold} />)}</g>)}
  <path d={`M 0 ${y + 40} Q 300 ${y - 10} 560 ${y + 30} T 1080 ${y + 20} L 1080 ${H} L 0 ${H} Z`} fill={P.ink} />
</g>);

// our bubble-diver mascot, inked as a lino print
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; tilt?: number; book?: boolean }> = ({ x, y, s, t, wow = 0, tilt = 0, book }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.4) * 5}) rotate(${tilt + Math.sin(t * 1.3) * 3}) scale(${s})`}>
    <circle r={100} fill={P.sea} opacity={0.35} /><circle r={100} fill="none" stroke={P.paper} strokeWidth={9} />
    <path d="M -62 -50 A 80 80 0 0 1 -20 -86" stroke={P.paper} strokeWidth={9} fill="none" strokeLinecap="round" />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill={P.paper} stroke={P.ink} strokeWidth={5} /><rect x={-30} y={20} width={60} height={12} fill={P.red} />
    <circle cy={-30} r={30} fill={P.paper} stroke={P.ink} strokeWidth={5} /><rect x={-20} y={-42} width={40} height={22} rx={11} fill={P.ink} />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill={P.paper} stroke={P.ink} strokeWidth={4} /><rect x={30} y={-2} width={18} height={50} rx={9} fill={P.paper} stroke={P.ink} strokeWidth={4} />
    <rect x={-24} y={60} width={18} height={26} rx={8} fill={P.ink} /><rect x={6} y={60} width={18} height={26} rx={8} fill={P.ink} />
    {book && <g transform="translate(0,22)"><path d="M -58 -6 L 0 6 L 58 -6 L 58 40 L 0 52 L -58 40 Z" fill={P.paper} stroke={P.ink} strokeWidth={5} /><line x1={0} y1={6} x2={0} y2={52} stroke={P.ink} strokeWidth={4} /></g>}
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill={P.paper} /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? P.gold : P.red} />
    {wow > 0 && <text x={120} y={-90} fontFamily={FONT} fontWeight={900} fontSize={110} fill={P.red} opacity={wow} stroke={P.ink} strokeWidth={8} paintOrder="stroke">!</text>}</g>);

// HUD: carved distance block (top) + moon-width ruler
const Hud: React.FC<{ d: number; label?: string }> = ({ d, label }) => {
  const k = D0 / d; const txt = label ?? `${Math.round(d).toLocaleString('en-US')} KM`;
  return <g>
    <g transform="translate(540,200) rotate(-2)">
      <rect x={-300} y={-92} width={612} height={168} fill={P.ink} transform="translate(10,10)" />
      <rect x={-306} y={-98} width={612} height={168} fill={P.paper} stroke={P.ink} strokeWidth={8} />
      <rect x={-306} y={-98} width={612} height={168} fill="url(#inkHatch)" opacity={0.08} />
      <text x={0} y={30} fontFamily={FONT} fontWeight={900} fontSize={txt.length >= 10 ? 84 : 100} fill={P.ink} textAnchor="middle">{txt}</text>
      <text x={0} y={-62} fontFamily={FONT} fontWeight={900} fontSize={26} fill={P.red} textAnchor="middle" letterSpacing={6}>MOON DISTANCE</text></g>
    <g transform="translate(140,350)">
      <text x={0} y={-14} fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.paper}>MOON LOOKS</text>
      <rect x={0} y={0} width={800} height={34} fill={P.ink} stroke={P.paper} strokeWidth={4} />
      <rect x={4} y={4} width={792 * clamp(Math.log(k) / Math.log(21))} height={26} fill={P.red} />
      <rect x={4} y={4} width={792 * clamp(Math.log(k) / Math.log(21))} height={26} fill="url(#gougeFine)" opacity={0.35} />
      <text x={800} y={-14} fontFamily={FONT} fontWeight={900} fontSize={36} fill={P.gold} textAnchor="end">{`${k < 10 ? k.toFixed(1) : Math.round(k)}× WIDER`}</text></g></g>; };

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; notext?: boolean }> = ({ t, notext }) => {
  const r = lerp(250, 330, ease(prog(t, 0, 4.5))); const fy = lerp(760, 820, ease(prog(t, 0, 4.5)));
  return <g><Sky t={t} />
    {/* carved zoom rings rushing outward = it is coming at you */}
    {[...Array(5)].map((_, i) => { const ph = ((t * 0.7 + i / 5) % 1); const rr = r * (1.05 + ph * 1.6);
      return <path key={i} d={carvedCircle(rr, i + 20, 0.03)} transform={`translate(540,${fy})`} fill="none" stroke={i % 2 ? P.red : P.paper} strokeWidth={10 - ph * 6} opacity={(1 - ph) * 0.7} />; })}
    <Moon x={540} y={fy} r={r} glow={0.7} cracks={notext ? 0 : 0.25 * fade(t, 0, 3)} />
    <Ground t={t} />
    <Diver x={540} y={1380} s={0.62} t={t} wow={notext ? 1 : fade(t, 1.0, 0.3)} tilt={-8} />
    {!notext && <><Hud d={Math.round(lerp(D0, 330000, ease(prog(t, 0, 4.5))) / 100) * 100} /><Block x={820} y={1230} text="FALLING" size={56} a={1} rot={6} />
      <path d={`M 880 ${1110 - Math.abs(Math.sin(t * 5)) * 20} l 0 -90 M 850 ${1080 - Math.abs(Math.sin(t * 5)) * 20} l 30 30 l 30 -30`} stroke={P.red} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" /></>}</g>;
};
const Hook: React.FC<SP> = ({ t }) => <HookArt t={t} />;

const Half: React.FC<SP> = ({ t, s }) => {
  const k = fade(t, s(0) + 1.2, 1.2); const tide = fade(t, s(2), 1.0);
  return <g><Sky t={t} />
    <circle cx={540} cy={700} r={M0 * 2.0} fill="none" stroke={P.paper} strokeWidth={5} strokeDasharray="14 12" opacity={0.7} />
    <Txt x={540} y={700 + M0 * 2 + 50} size={30} col={P.paper} a={1 - k}>TODAY</Txt>
    <Moon x={540} y={700} r={lerp(M0 * 2.0, M0 * 2.0 * 1.92, k)} glow={0.5} seed={3} />
    {/* ocean + tide wall */}
    <rect x={0} y={1350} width={W} height={600} fill={P.sea} />
    <path d={`M 0 ${1350 - tide * 160} ${[...Array(10)].map((_, i) => `Q ${i * 108 + 54} ${1320 - tide * 160 + Math.sin(t * 3 + i) * 14} ${(i + 1) * 108} ${1350 - tide * 160}`).join(' ')} L 1080 1920 L 0 1920 Z`} fill={P.sea} />
    <path d={`M 0 ${1350 - tide * 160} ${[...Array(10)].map((_, i) => `Q ${i * 108 + 54} ${1320 - tide * 160 + Math.sin(t * 3 + i) * 14} ${(i + 1) * 108} ${1350 - tide * 160}`).join(' ')} L 1080 1920 L 0 1920 Z`} fill="url(#gouge)" opacity={0.4} />
    {/* tide pole */}
    <g transform="translate(880,1500)"><rect x={-14} y={-420} width={28} height={420} fill={P.paper} stroke={P.ink} strokeWidth={5} />
      {[...Array(7)].map((_, i) => <rect key={i} x={-14} y={-60 * (i + 1)} width={28} height={8} fill={P.red} />)}
      <Txt x={-40} y={-440} size={48} col={P.gold} anchor="end" a={pop(t, s(2) + 0.5)}>TIDES ×7</Txt></g>
    <Diver x={260} y={1240 - tide * 160} s={0.42} t={t} wow={fade(t, s(2) + 0.8, 0.3)} />
    <Hud d={200000} /><Block x={330} y={520} text="2× WIDER" size={50} a={pop(t, s(0) + 1.4)} rot={-5} /></g>;
};

const Hundred: React.FC<SP> = ({ t, s }) => {
  const k = fade(t, s(1), 1.2);
  return <g><Sky t={t} light={k} />
    {/* carved light rays */}
    <g opacity={0.25 + 0.5 * k}>{[...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2 + t * 0.08;
      return <path key={i} d={`M 540 620 L ${540 + Math.cos(a - 0.05) * 1400} ${620 + Math.sin(a - 0.05) * 1400} L ${540 + Math.cos(a + 0.05) * 1400} ${620 + Math.sin(a + 0.05) * 1400} Z`} fill={P.gold} opacity={0.35} />; })}</g>
    <Moon x={540} y={620} r={M0 * 3.84 * 0.95} glow={0.4 + 0.6 * k} seed={4} />
    <Ground y={1560} t={t} />
    <Diver x={540} y={1440} s={0.55} t={t} book wow={fade(t, s(2) + 0.6, 0.3)} />
    <Hud d={100000} /><Block x={540} y={1130} text="15× BRIGHTER" size={56} col={P.red} a={pop(t, s(1) + 0.4)} rot={3} />
    <Txt x={540} y={1250} size={46} col={P.gold} a={pop(t, s(2) + 0.2)}>READ AT MIDNIGHT</Txt></g>;
};

// top view: Earth with a tidal bulge pointing at the Moon
const Sync: React.FC<SP> = ({ t, s }) => {
  const lock = fade(t, s(1), 0.8); const spin = t * 30; const moonA = lerp(t * 70, 0, 0) * (1 - lock) + t * 30 * lock - 90;
  const bulgeA = lerp(spin * 0.4 + 40, moonA + 90, lock); const a = (moonA) * Math.PI / 180;
  return <g><Sky t={t} />
    <circle cx={540} cy={1000} r={420} fill="none" stroke={P.paper} strokeWidth={4} strokeDasharray="10 14" opacity={0.6} />
    <g transform={`translate(540,1000) rotate(${bulgeA - 90})`}><ellipse rx={260} ry={205} fill={P.sea} opacity={0.75} /><ellipse rx={260} ry={205} fill="url(#gougeFine)" opacity={0.3} /></g>
    <g transform={`translate(540,1000) rotate(${spin})`}>
      <path d={carvedCircle(190, 7)} fill={P.sea} /><path d={carvedCircle(190, 7)} fill="url(#gouge)" opacity={0.3} />
      <path d="M -90 -80 C -40 -130 40 -100 30 -40 C 20 10 -60 10 -70 60 C -80 100 -140 40 -90 -80 Z M 60 20 C 110 0 150 60 110 110 C 80 140 40 100 60 20 Z" fill={P.mid} stroke={P.ink} strokeWidth={5} />
      <path d={carvedCircle(190, 7)} fill="none" stroke={P.ink} strokeWidth={7} />
      <circle cx={0} cy={-190} r={14} fill={P.red} stroke={P.ink} strokeWidth={4} /></g>
    <Moon x={540 + Math.cos(a) * 420} y={1000 + Math.sin(a) * 420} r={95} seed={5} />
    {lock > 0.5 && <line x1={540} y1={1000} x2={540 + Math.cos(a) * 320} y2={1000 + Math.sin(a) * 320} stroke={P.red} strokeWidth={8} strokeDasharray="6 14" strokeLinecap="round" opacity={lock} />}
    <Diver x={170} y={1500} s={0.36} t={t} wow={fade(t, s(1) + 1.2, 0.3)} />
    <Hud d={42164} /><Block x={540} y={545} text="TIDES FROZEN" size={56} a={pop(t, s(1) + 1.0)} rot={-3} />
    <Txt x={540} y={660} size={40} col={P.gold} a={pop(t, s(1) + 0.4)}>SAME SPOT, ALL DAY</Txt></g>;
};

const West: React.FC<SP> = ({ t, s }) => {
  const p = ease(prog(t, s(1) - 0.2, 4.5)); const mx = lerp(80, 760, p), my = 1380 - Math.sin(p * Math.PI * 0.85) * 700;
  return <g><Sky t={t} />
    <path d={`M 80 1380 Q 420 520 1000 760`} fill="none" stroke={P.paper} strokeWidth={6} strokeDasharray="16 16" opacity={0.6} />
    <Moon x={mx} y={my} r={M0 * 15.4 * 0.2} glow={0.5} seed={6} />
    <Ground y={1470} t={t} />
    <g fontFamily={FONT} fontWeight={900}>
      <Txt x={90} y={1640} size={110} col={P.red} a={pop(t, s(1) + 0.4)}>W</Txt>
      <Txt x={990} y={1640} size={110} col={P.paper} a={0.5}>E</Txt></g>
    <Diver x={560} y={1360} s={0.45} t={t} tilt={-14} wow={fade(t, s(1) + 1.0, 0.3)} />
    <Hud d={25000} /><Block x={540} y={560} text="RISES IN THE WEST" size={50} a={pop(t, s(1) + 1.4)} rot={-3} />
    <Txt x={540} y={680} size={38} col={P.gold} a={pop(t, s(0) + 0.6)}>ONE LAP: ~11 HOURS</Txt></g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const crack = fade(t, s(0) + 0.3, 1.6); const brk = ease(prog(t, s(1) + 0.2, 2.4)); const R = 300;
  const N = 34;
  return <g><Sky t={t} light={0.1} />
    {brk < 0.98 && <g opacity={1 - brk}><Moon x={540} y={850} r={R * (1 + brk * 0.15)} cracks={crack} glow={0.5} seed={8} /></g>}
    {/* fragments spreading into a ring arc */}
    {brk > 0 && [...Array(N)].map((_, i) => { const f = i / (N - 1); const ang = lerp(-170, -10, f) * Math.PI / 180;
      const tx = 540 + Math.cos(ang) * 620, ty = 1060 + Math.sin(ang) * 380 * 0.9; const sx = 540 + (rnd(i) - 0.5) * R * 1.4, sy = 850 + (rnd(i + 40) - 0.5) * R * 1.4;
      const x = lerp(sx, tx, brk), y = lerp(sy, ty, brk); const rr = 14 + rnd(i + 80) * 34 * (1 - brk * 0.5);
      return <g key={i} transform={`translate(${x},${y}) rotate(${t * 40 + i * 30})`}><path d={carvedCircle(rr, i + 3, 0.18)} fill={P.gold} stroke={P.ink} strokeWidth={4} /></g>; })}
    {brk > 0.3 && <path d={`M ${540 - 620} 1060 A 620 342 0 0 1 ${540 + 620} 1060`} fill="none" stroke={P.gold} strokeWidth={26} opacity={(brk - 0.3) * 0.7} strokeDasharray="3 9" />}
    <Ground y={1560} t={t} />
    <Diver x={540} y={1440} s={0.5} t={t} tilt={-10} wow={fade(t, s(1) + 0.6, 0.3)} />
    <Hud d={18400} /><Block x={540} y={1250} text="IT BREAKS" size={70} a={pop(t, s(1) + 0.1)} rot={-4} />
    <Txt x={540} y={1360} size={40} col={P.gold} a={pop(t, s(1) + 1.6)}>20× CLOSER THAN TODAY</Txt></g>;
};

const End: React.FC<SP> = ({ t, dur }) => {
  const loop = prog(t, dur - 0.55, 0.5);
  return <g><rect width={W} height={H} fill={P.paper} /><rect width={W} height={H} fill="url(#inkHatch)" opacity={0.06} />
    {[0, 1].map((i) => { const x = i ? 800 : 280; const a = pop(t, 0.2 + i * 0.25);
      return <g key={i} opacity={clamp(a)} transform={`translate(${x},960) rotate(${i ? 3 : -3}) scale(${0.85 + 0.15 * eob(a)})`}>
        <rect x={-210} y={-310} width={440} height={640} fill={P.ink} transform="translate(12,12)" />
        <rect x={-220} y={-320} width={440} height={640} fill={P.ink} stroke={P.ink} strokeWidth={9} />
        <Txt x={0} y={-200} size={120} col={i ? P.gold : P.red}>{i ? 'B' : 'A'}</Txt>
        {i ? <g><rect x={-200} y={60} width={400} height={180} fill={P.sea} /><path d="M -200 60 Q -100 -80 0 -60 Q 100 -40 200 60 Z" fill={P.sea} /><path d="M -200 60 Q -100 -80 0 -60 Q 100 -40 200 60 Z" fill="url(#gouge)" opacity={0.35} />
            <Moon x={0} y={-120} r={40} seed={9} /><Diver x={120} y={170} s={0.2} t={t} /></g>
          : <g><path d="M -200 60 A 200 120 0 0 1 200 60" fill="none" stroke={P.gold} strokeWidth={20} strokeDasharray="3 8" />
            {[-150, -90, -30, 40, 110].map((x, j) => <rect key={j} x={x} y={150 - (j % 2) * 50} width={46} height={90 + (j % 2) * 50} fill={P.mid} stroke={P.paper} strokeWidth={3} />)}
            <Diver x={-120} y={20} s={0.2} t={t} /></g>}
        <text x={0} y={290} fontFamily={FONT} fontWeight={900} fontSize={40} fill={P.paper} textAnchor="middle">{i ? 'FROZEN TIDE' : 'UNDER THE RING'}</text></g>; })}
    <Txt x={540} y={430} size={86} col={P.red} a={pop(t, 0.1)}>YOUR PICK?</Txt>
    {loop > 0 && <g opacity={loop}><HookArt t={0} /></g>}</g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, half: Half, hundred: Hundred, sync: Sync, west: West, twist: Twist, end: End };

// ink roller: for the first 0.5 s a brayer rolls down; above it the new print, below it the ink still wet (solid ink)
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, s, dur, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.5)); const ry = k * (H + 120) - 60;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
    <Comp t={t} s={s} dur={dur} />
    {k < 1 && <g><rect x={0} y={ry} width={W} height={H - ry + 10} fill={P.ink} /><rect x={0} y={ry} width={W} height={H - ry + 10} fill="url(#gougeFine)" opacity={0.12} />
      <rect x={-20} y={ry - 50} width={W + 40} height={100} rx={50} fill={P.mid} stroke={P.paper} strokeWidth={6} /><rect x={0} y={ry - 18} width={W} height={10} fill={P.paper} opacity={0.4} /></g>}
    <Speckle /></svg></AbsoluteFill>;
};

export const MoonFallShort: React.FC<MoonFallShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: P.ink }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}><SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|MOON|TIDES|WEST|RING|BRIGHTER|APART|FALLING|^A$|^B$/} accent={P.gold} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art = the hook frame, bigger Moon (BIG HERO frame added by pipelines/moonfall_short/thumb_hero.js)
export const MoonFallShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Sky t={0} />
  <Moon x={560} y={900} r={420} cracks={0.7} glow={0.8} seed={8} />
  <Ground y={1560} t={0} /><Diver x={300} y={1440} s={0.6} t={0} wow={1} tilt={-10} /><Speckle /></svg></AbsoluteFill>;
