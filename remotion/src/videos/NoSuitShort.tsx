// Short #23: You Have 15 Seconds in Space Without a Suit – X-RAY / MEDICAL MONITOR look (original, genre only).
// Dark x-ray film + cyan scan grid, "you" drawn as a glowing x-ray body (skeleton, pink lungs, red heart), a hospital-style
// vitals monitor HUD on top (timer, ECG trace, O2 %, outside pressure). Transition = SCANNER BAR: a bright horizontal bar sweeps
// down and reveals the next scene. No SVG filters. Loop: end → hook art.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type NoSuitShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { film: '#04101a', film2: '#082033', grid: '#0f3a55', cyan: '#5fe3ff', cyan2: '#2bb7d9', ice: '#c9f6ff',
  green: '#3dffa0', red: '#ff4d5e', pink: '#ff8fb1', amber: '#ffb347', white: '#ffffff', ink: '#02080d', skin: '#f1c9a0', blue: '#8fc9f0' };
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

// ---------- film + space ----------
const Film: React.FC<{ t: number; earth?: boolean }> = ({ t, earth = true }) => <g>
  <defs><radialGradient id="vig" cx="50%" cy="48%" r="70%"><stop offset="0%" stopColor={C.film2} /><stop offset="100%" stopColor={C.film} /></radialGradient></defs>
  <rect width={W} height={H} fill="url(#vig)" />
  {[...Array(19)].map((_, i) => <line key={'v' + i} x1={i * 60} y1={0} x2={i * 60} y2={H} stroke={C.grid} strokeWidth={i % 5 ? 1 : 2.5} opacity={0.55} />)}
  {[...Array(33)].map((_, i) => <line key={'h' + i} x1={0} y1={i * 60} x2={W} y2={i * 60} stroke={C.grid} strokeWidth={i % 5 ? 1 : 2.5} opacity={0.55} />)}
  {[...Array(55)].map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 55) * H} r={1.5 + rnd(i + 7) * 2.5} fill={C.ice} opacity={0.35 + 0.5 * Math.abs(Math.sin(t * (0.7 + rnd(i)) + i))} />)}
  {earth && <g opacity={0.9}>
    <circle cx={540} cy={H + 1500} r={1900} fill={C.film2} stroke={C.cyan2} strokeWidth={6} />
    {[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={540} cy={H + 1500} rx={1900 - i * 30} ry={1900 - i * 300} fill="none" stroke={C.cyan2} strokeWidth={2} opacity={0.35} />)}
  </g>}
</g>;

// ---------- the x-ray body ("you", no suit) ----------
type BodyP = { x: number; y: number; s?: number; t: number; swell?: number; lung?: number; eyes?: number; glow?: number; rot?: number; crack?: number; bubbles?: number };
const Body: React.FC<BodyP> = ({ x, y, s = 1, t, swell = 0, lung = 1, eyes = 1, glow = 1, rot = 0, crack = 0, bubbles = 0 }) => {
  const k = 1 + swell * 0.28; const beat = 1 + 0.12 * Math.max(0, Math.sin(t * 7)) ** 8;
  const limb = (ang: number, ox: number, oy: number, L: number, wd: number) => <g transform={`translate(${ox},${oy}) rotate(${ang})`}>
    <rect x={-wd * k / 2} y={0} width={wd * k} height={L} rx={wd * k / 2} fill={C.cyan} fillOpacity={0.16 * glow} stroke={C.cyan} strokeWidth={4} />
    <line x1={0} y1={8} x2={0} y2={L - 10} stroke={C.ice} strokeWidth={5} strokeLinecap="round" opacity={0.85} /></g>;
  const wig = Math.sin(t * 1.6) * 8;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={0} rx={190 * k} ry={330} fill={C.cyan} opacity={0.06 * glow} />
    {limb(-130 + wig, -58 * k, -110, 170, 44)}{limb(130 - wig, 58 * k, -110, 170, 44)}
    {limb(-14 - wig / 2, -30 * k, 95, 210, 52)}{limb(14 + wig / 2, 30 * k, 95, 210, 52)}
    <rect x={-80 * k} y={-140} width={160 * k} height={250} rx={60 * k} fill={C.cyan} fillOpacity={0.16 * glow} stroke={C.cyan} strokeWidth={5} />
    {swell > 0 && <rect x={-88 * k} y={-148} width={176 * k} height={266} rx={66 * k} fill="none" stroke={C.green} strokeWidth={4} strokeDasharray="14 10" opacity={swell} />}
    {/* spine + ribs + pelvis */}
    <line x1={0} y1={-140} x2={0} y2={95} stroke={C.ice} strokeWidth={7} strokeDasharray="12 6" />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-6,${-118 + i * 26} Q${-62 * k},${-108 + i * 26} ${-50 * k},${-86 + i * 26} M6,${-118 + i * 26} Q${62 * k},${-108 + i * 26} ${50 * k},${-86 + i * 26}`} stroke={C.ice} strokeWidth={4} fill="none" opacity={0.75} />)}
    <path d={`M${-50 * k},70 Q0,40 ${50 * k},70 L${36 * k},105 L${-36 * k},105Z`} fill="none" stroke={C.ice} strokeWidth={4} opacity={0.75} />
    {/* lungs */}
    {[-1, 1].map((d) => <g key={d} transform={`translate(${d * 34 * k},-62) scale(${lung * (1 + swell * 0.1)})`}>
      <path d={`M0,-58 Q${d * 46},-56 ${d * 44},20 Q${d * 30},52 0,40 Z`} fill={C.pink} opacity={0.55} stroke={C.pink} strokeWidth={3} />
      {crack > 0 && <path d={`M${d * 6},-30 L${d * 22},-10 L${d * 12},4 L${d * 30},24`} stroke={C.red} strokeWidth={5} fill="none" opacity={crack} />}</g>)}
    <circle cx={-12} cy={-40} r={16 * beat} fill={C.red} opacity={0.85} />
    {/* head + skull */}
    <rect x={-20} y={-178} width={40} height={44} fill={C.cyan} fillOpacity={0.16 * glow} stroke={C.cyan} strokeWidth={4} />
    <circle cx={0} cy={-240} r={78 * (1 + swell * 0.08)} fill={C.cyan} fillOpacity={0.16 * glow} stroke={C.cyan} strokeWidth={5} />
    <path d="M-52,-252 Q0,-330 52,-252 Q56,-206 30,-190 L-30,-190 Q-56,-206 -52,-252Z" fill="none" stroke={C.ice} strokeWidth={4} opacity={0.75} />
    {eyes > 0.5 ? <g><circle cx={-24} cy={-246} r={11} fill={C.white} /><circle cx={24} cy={-246} r={11} fill={C.white} />
      <circle cx={-24} cy={-244} r={5} fill={C.ink} /><circle cx={24} cy={-244} r={5} fill={C.ink} /></g>
      : <g stroke={C.white} strokeWidth={5} strokeLinecap="round"><line x1={-34} y1={-244} x2={-14} y2={-244} /><line x1={14} y1={-244} x2={34} y2={-244} /></g>}
    <ellipse cx={0} cy={-206} rx={16} ry={bubbles > 0 ? 12 : 5} fill={C.ink} stroke={C.ice} strokeWidth={3} />
    {bubbles > 0 && [...Array(8)].map((_, i) => { const ph = (t * 1.3 + rnd(i)) % 1; return <circle key={i} cx={-10 + rnd(i + 3) * 20 + Math.sin(t * 5 + i) * 8} cy={-206 - ph * 90} r={4 + rnd(i + 9) * 7} fill="none" stroke={C.ice} strokeWidth={3} opacity={bubbles * (1 - ph)} />; })}
  </g>;
};

// our bubble-diver mascot cameo (as the "doctor" watching the monitor)
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; shock?: boolean }> = ({ x, y, s = 1, t, shock }) =>
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 6}) scale(${s})`}>
    <rect x={-48} y={30} width={96} height={90} rx={34} fill={C.white} /><rect x={-10} y={40} width={20} height={70} fill={C.red} opacity={0.8} />
    <circle cx={0} cy={0} r={70} fill={C.blue} opacity={0.9} /><circle cx={0} cy={6} r={46} fill={C.skin} />
    <circle cx={-16} cy={0} r={shock ? 11 : 7} fill={C.white} stroke={C.ink} strokeWidth={4} /><circle cx={16} cy={0} r={shock ? 11 : 7} fill={C.white} stroke={C.ink} strokeWidth={4} />
    <circle cx={-16} cy={1} r={4} fill={C.ink} /><circle cx={16} cy={1} r={4} fill={C.ink} />
    <ellipse cx={0} cy={26} rx={shock ? 10 : 8} ry={shock ? 12 : 4} fill={C.ink} />
    <path d="M-48,-30 Q-30,-58 0,-62" stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /></g>;

// monitor label (rounded tag with a status light)
const Tag: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; a: number; rot?: number; fill?: boolean }> = ({ x, y, text, size = 64, col = C.cyan, a, rot = 0, fill }) => {
  if (a <= 0) return null; const w = text.length * size * 0.66 + 110, h = size * 1.55;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.22} fill={fill ? col : C.ink} stroke={col} strokeWidth={6} />
    <circle cx={-w / 2 + 34} cy={0} r={11} fill={fill ? C.ink : col} />
    <text x={18} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill ? C.ink : col} textAnchor="middle" letterSpacing={size * 0.04}>{text}</text></g>;
};

// big "X" over an idea
const Nope: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) => a <= 0 ? null : <g opacity={a} stroke={C.red} strokeWidth={22} strokeLinecap="round">
  <line x1={x - r * a} y1={y - r * a} x2={x + r * a} y2={y + r * a} /><line x1={x + r * a} y1={y - r * a} x2={x - r * a} y2={y + r * a} /></g>;

// ---------- vitals monitor HUD ----------
const Monitor: React.FC<{ sec: number; o2: number; t: number; hr?: number; flat?: number }> = ({ sec, o2, t, hr = 110, flat = 0 }) => {
  const x0 = 70, y0 = 90, w = 940, h = 250; const ex = 430, ew = 300, ey = y0 + 130;
  const pts: string[] = []; const ph = t * hr / 60;
  for (let i = 0; i <= 190; i++) { const u = i / 190; const b = ((u * 2.2 + ph) % 1); let v = 0;
    if (b > 0.3 && b < 0.34) v = -0.25; else if (b >= 0.34 && b < 0.37) v = 1; else if (b >= 0.37 && b < 0.4) v = -0.45; else if (b > 0.55 && b < 0.68) v = 0.18 * Math.sin((b - 0.55) / 0.13 * Math.PI);
    pts.push(`${ex + u * ew},${ey - v * 70 * (1 - flat)}`); }
  const low = o2 < 70;
  return <g>
    <rect x={x0} y={y0} width={w} height={h} rx={26} fill={C.ink} stroke={C.cyan2} strokeWidth={5} opacity={0.94} />
    <text x={x0 + 34} y={y0 + 58} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.cyan} letterSpacing={3}>IN VACUUM</text>
    <text x={x0 + 34} y={y0 + 190} fontFamily={FONT} fontWeight={900} fontSize={132} fill={sec >= 14.5 ? C.red : C.green}>{`0:${String(Math.floor(sec)).padStart(2, '0')}`}</text>
    <polyline points={pts.join(' ')} fill="none" stroke={C.green} strokeWidth={5} strokeLinejoin="round" />
    <text x={ex + ew / 2} y={y0 + 214} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.green} textAnchor="middle" letterSpacing={3}>{`HEART ${Math.round(hr)}`}</text>
    <text x={x0 + w - 34} y={y0 + 58} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.cyan} textAnchor="end" letterSpacing={3}>BLOOD O₂</text>
    <text x={x0 + w - 34} y={y0 + 150} fontFamily={FONT} fontWeight={900} fontSize={84} fill={low ? C.red : C.cyan} textAnchor="end" opacity={low ? 0.6 + 0.4 * Math.abs(Math.sin(t * 6)) : 1}>{`${Math.round(o2)}%`}</text>
    <text x={x0 + w - 34} y={y0 + 214} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.amber} textAnchor="end" letterSpacing={2}>AIR 0 kPa</text>
  </g>;
};

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; big?: number; nope?: number; tags?: number }> = ({ t, big = 1, nope = 1, tags = 1 }) => <g>
  <Film t={t} />
  <Body x={540 + Math.sin(t * 0.9) * 16} y={1010 + Math.sin(t * 1.3) * 12} s={1.2} rot={-6 + Math.sin(t) * 4} t={t} />
  <g transform={`translate(820,1310) scale(${big})`}>
    <circle r={140} fill={C.ink} stroke={C.green} strokeWidth={10} />
    <path d={`M0,-140 A140 140 0 1 1 ${-0.01},-140`} fill="none" stroke={C.red} strokeWidth={10} strokeDasharray={`${880 * clamp(t / 4)} 900`} />
    <text y={40} fontFamily={FONT} fontWeight={900} fontSize={128} fill={C.green} textAnchor="middle">15</text>
    <text y={96} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.cyan} textAnchor="middle" letterSpacing={6}>SEC</text></g>
  <Tag x={250} y={470} text="NO SUIT" size={56} a={tags} col={C.amber} />
  {/* explosion icon crossed out */}
  <g transform="translate(250,1330)" opacity={tags}>
    {[...Array(10)].map((_, i) => { const a = (i / 10) * Math.PI * 2; const r = i % 2 ? 60 : 110; const a2 = a + Math.PI / 10;
      return <path key={i} d={`M0,0 L${Math.cos(a) * r},${Math.sin(a) * r} L${Math.cos(a2) * 50},${Math.sin(a2) * 50}Z`} fill={C.amber} opacity={0.8} />; })}
    <Nope x={0} y={0} r={100} a={nope} /></g>
  <Diver x={890} y={560} s={0.75} t={t} shock />
</g>;

const Hook: React.FC<SP> = ({ t, s }) => <g>
  <HookArt t={t} big={1 + 0.14 * Math.sin(Math.PI * prog(t, 0.05, 0.45))} nope={pop(t, s(2) + 0.3)} tags={pop(t, s(1))} />
  <Monitor sec={0} o2={98} t={t} />
</g>;

const One: React.FC<SP> = ({ t, s }) => {
  const out = ease(prog(t, s(1), 0.9)); const bad = fade(t, s(2), 0.4);
  return <g><Film t={t} />
    <Body x={540} y={1150} s={1.45} t={t} lung={lerp(1.15, 0.8, out)} crack={bad * (Math.sin(t * 8) > 0 ? 1 : 0.6)} />
    {/* breath leaving the mouth */}
    {out > 0 && out < 1 && [0, 1, 2].map((i) => { const k = (out * 1.6 + i * 0.25) % 1; return <path key={i} d={`M${560 + k * 220},${700 - k * 80} q30,-20 60,0 q30,20 60,0`} stroke={C.ice} strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - k} />; })}
    <Tag x={540} y={500} text="BREATHE OUT" size={64} a={pop(t, s(1))} col={C.green} />
    <g opacity={bad}><Tag x={540} y={625} text="HOLD = TEAR" size={64} a={1} col={C.red} fill /></g>
    <Monitor sec={1} o2={97} t={t} />
  </g>;
};

const Two: React.FC<SP> = ({ t, s }) => {
  const z = ease(prog(t, 0, 0.9)); const b = fade(t, 0.4, 0.5);
  return <g><Film t={t} earth={false} />
    <Body x={540} y={lerp(1060, 1500, z)} s={lerp(1.2, 2.6, z)} t={t} bubbles={b} />
    {/* thermometer: boiling point drops to body heat */}
    <g transform="translate(905,760)" opacity={fade(t, s(1) - 0.6, 0.4)}>
      <rect x={-30} y={-250} width={60} height={420} rx={30} fill={C.ink} stroke={C.cyan} strokeWidth={5} />
      <circle cx={0} cy={200} r={52} fill={C.red} />
      <rect x={-14} y={lerp(-200, 40, ease(prog(t, s(1) - 0.4, 1.2)))} width={28} height={220} fill={C.red} />
      <text x={-56} y={-190} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.cyan} textAnchor="end">100°</text>
      <text x={-56} y={60} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.green} textAnchor="end">37°</text></g>
    <Tag x={460} y={470} text="SPIT BOILS" size={70} a={pop(t, 0.5)} col={C.amber} fill />
    <Tag x={460} y={610} text="AT 37 °C" size={52} a={pop(t, s(1))} col={C.cyan} />
    <Monitor sec={3} o2={92} t={t} />
  </g>;
};

const Three: React.FC<SP> = ({ t, s }) => {
  const sw = ease(prog(t, 0.2, 1.4)); const hold = fade(t, s(1) - 0.3, 0.4);
  return <g><Film t={t} />
    <Body x={540} y={1150} s={1.35} t={t} swell={sw} />
    <Tag x={540} y={500} text="SWELLING" size={66} a={pop(t, 0.3)} col={C.amber} />
    <g opacity={hold}><Tag x={540} y={625} text="SKIN HOLDS" size={70} a={1} col={C.green} fill /></g>
    <Monitor sec={8} o2={lerp(85, 78, prog(t, 0, 2))} t={t} />
  </g>;
};

const Four: React.FC<SP> = ({ t, s, dur }) => {
  const dark = ease(prog(t, s(2), Math.max(0.6, dur - s(2) - 0.2)));
  return <g><Film t={t} />
    <Body x={540} y={1060} s={1.35} t={t} swell={1} eyes={dark > 0.4 ? 0 : 1} glow={1 - dark * 0.6} rot={dark * 18} />
    {/* brain oxygen bar */}
    <g transform="translate(540,520)" opacity={fade(t, s(1) - 0.3, 0.4)}>
      <rect x={-300} y={-40} width={600} height={80} rx={40} fill={C.ink} stroke={C.cyan} strokeWidth={5} />
      <rect x={-290} y={-30} width={580 * lerp(0.55, 0.08, ease(prog(t, s(1), 1.6)))} height={60} rx={30} fill={C.red} />
      <text x={0} y={-62} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.cyan} textAnchor="middle" letterSpacing={3}>BRAIN OXYGEN</text></g>
    <rect width={W} height={H} fill={C.film} opacity={dark * 0.85} />
    <Monitor sec={15} o2={lerp(70, 45, prog(t, 0, 2.5))} t={t} hr={lerp(110, 60, dark)} />
  </g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const rush = fade(t, s(2), 0.5); const wake = prog(t, s(2) + 1.0, 0.3) > 0.5;
  return <g><Film t={t} earth={false} />
    {/* 1966 vacuum chamber: big steel cylinder seen end-on */}
    <g transform="translate(540,1060)" opacity={pop(t, s(1) - 0.3)}>
      <circle r={430} fill={C.film2} stroke={C.ice} strokeWidth={10} /><circle r={400} fill="none" stroke={C.cyan2} strokeWidth={4} strokeDasharray="20 14" />
      {[...Array(16)].map((_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={Math.cos(a) * 415} cy={Math.sin(a) * 415} r={9} fill={C.ice} />; })}
      {rush > 0 && [...Array(12)].map((_, i) => { const a = (i / 12) * Math.PI * 2; const k = (t * 1.4 + rnd(i)) % 1; const r0 = lerp(400, 120, k);
        return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * (r0 - 70)} y2={Math.sin(a) * (r0 - 70)} stroke={C.green} strokeWidth={8} strokeLinecap="round" opacity={rush * (1 - k)} />; })}
    </g>
    <Body x={540} y={1110} s={0.95} t={t} swell={lerp(1, 0, rush)} eyes={wake ? 1 : 0} rot={lerp(14, 0, rush)} />
    <Tag x={540} y={470} text="NOT DEAD" size={76} a={pop(t, 0.1)} col={C.green} fill />
    <Tag x={540} y={610} text="NASA TEST 1966" size={46} a={pop(t, s(1))} col={C.cyan} />
    <Tag x={540} y={1430} text="AIR BACK" size={70} a={pop(t, s(2) + 0.2)} col={C.green} />
    <Diver x={900} y={1380} s={0.65} t={t} shock={!wake} />
    <Monitor sec={15} o2={lerp(45, 96, ease(prog(t, s(2), 2)))} t={t} hr={wake ? 120 : 60} />
  </g>;
};

const End: React.FC<SP> = ({ t, s }) => {
  const loop = prog(t, s(2) - 0.1, 0.5);
  return <g><Film t={t} />
    {[0, 1].map((i) => { const x = i ? 790 : 290; const a = pop(t, 0.2 + i * 0.3);
      return <g key={i} transform={`translate(${x},960) scale(${a})`} opacity={a > 0 ? 1 : 0}>
        <rect x={-220} y={-340} width={440} height={680} rx={30} fill={C.ink} stroke={i ? C.amber : C.green} strokeWidth={8} />
        {i ? <g transform="translate(0,90)"><circle r={120} fill={C.cyan} fillOpacity={0.15} stroke={C.ice} strokeWidth={8} />
              <rect x={-90} y={-50} width={180} height={90} rx={40} fill={C.cyan2} opacity={0.6} /><rect x={-70} y={110} width={140} height={40} rx={12} fill={C.ice} /></g>
          : <g transform="translate(0,90)"><rect x={-130} y={-150} width={260} height={300} rx={24} fill={C.film2} stroke={C.ice} strokeWidth={8} />
              <circle r={70} fill="none" stroke={C.ice} strokeWidth={10} />{[0, 1, 2, 3].map((k) => <line key={k} x1={0} y1={0} x2={Math.cos(k * Math.PI / 2 + t) * 70} y2={Math.sin(k * Math.PI / 2 + t) * 70} stroke={C.ice} strokeWidth={8} />)}</g>}
        <text x={0} y={-200} fontFamily={FONT} fontWeight={900} fontSize={120} fill={i ? C.amber : C.green} textAnchor="middle">{i ? 'B' : 'A'}</text>
        <text x={0} y={-130} fontFamily={FONT} fontWeight={900} fontSize={42} fill={C.ice} textAnchor="middle" letterSpacing={3}>{i ? 'HELMET' : 'DOOR'}</text></g>; })}
    <Tag x={540} y={470} text="YOUR PICK?" size={76} a={pop(t, 0.1)} col={C.cyan} fill />
    <Monitor sec={5} o2={95} t={t} />
    {loop > 0 && <g opacity={loop}><HookArt t={0} /><Monitor sec={0} o2={98} t={0} /></g>}
  </g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, one: One, two: Two, three: Three, four: Four, twist: Twist, end: End };

// SCANNER BAR: a bright bar sweeps down, revealing the next scene above it
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; idx: number }> = ({ comp: Comp, s, dur, first, idx }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.42)); const yb = k * (H + 40);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><clipPath id={`sc${idx}`}><rect x={0} y={0} width={W} height={yb} /></clipPath></defs>
    <g clipPath={k < 1 ? `url(#sc${idx})` : undefined}><Comp t={t} s={s} dur={dur} /></g>
    {k < 1 && <g><rect x={0} y={yb - 26} width={W} height={26} fill={C.cyan} opacity={0.9} /><rect x={0} y={yb - 70} width={W} height={44} fill={C.cyan} opacity={0.25} /></g>}
  </svg></AbsoluteFill>;
};

export const NoSuitShort: React.FC<NoSuitShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.film }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.42 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} idx={i} /></Sequence>; })}
    <Captions words={words} hot={/\d|FIFTEEN|EIGHT|THREE|ONE|SECOND|EXPLODE|LUNGS|BOIL|SWELLS|SKIN|OXYGEN|DARK|DEAD|NASA|AIR|DOOR|HELMET|^A$|^B$/} accent={C.green} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art: hook moment, bigger hero (BIG HERO frame added by thumb_hero.js)
export const NoSuitShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Film t={0.5} />
  <Body x={540} y={1330} s={1.55} rot={-4} t={0.3} bubbles={1} />
  <Diver x={880} y={1480} s={0.9} t={0} shock />
</svg></AbsoluteFill>;
