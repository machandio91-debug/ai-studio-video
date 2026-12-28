// Short: "Your Speed Doubles Every Second" (@explainerwithmr) – NEON RACE-HUD look (original, genre only).
// Flat vector worlds that get bigger as you get faster (street -> sky -> orbit -> solar system -> light),
// one runner ("you", teal suit), a log-scale speedometer + second counter on top, word captions low.
// Frame 0 = the hook picture (runner beside a beam of light, 63% c); the last scene returns to it (loop).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type SpeedShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { ink: '#070b1c', navy: '#0e1636', navy2: '#18245a', violet: '#3a2a7a', teal: '#2fe0c8', teal2: '#17a99a',
  pink: '#ff4f8b', yellow: '#ffd23f', orange: '#ff8a3d', red: '#ff3b3b', white: '#ffffff', cream: '#fff6df', grey: '#8a93b8',
  sky: '#4fa3ff', sky2: '#9fd0ff', road: '#2a2f45', earth: '#2f7de1', land: '#3fbf6f', skin: '#f1c9a0', light: '#fffbe6' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const pop = (t: number, a: number, d = 0.35) => back(prog(t, a, d));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = 'Montserrat, sans-serif';

// speed in m/s at second n (walking 1.4 m/s, doubles every second)
const v = (n: number) => 1.4 * Math.pow(2, n);
const fmtSpeed = (ms: number) => ms < 1000 ? `${Math.round(ms * 3.6).toLocaleString('en-US')} km/h` : `${Math.round(ms / 1000).toLocaleString('en-US')} km/s`;

// ---------- pieces ----------
const Stars: React.FC<{ t: number; streak?: number; n?: number }> = ({ t, streak = 0, n = 90 }) => <g>
  {[...Array(n)].map((_, i) => { const x = rnd(i) * W, y = ((rnd(i + 50) * H + t * streak * (0.5 + rnd(i + 7)) * 60) % H);
    const L = streak * (4 + rnd(i + 3) * 10);
    return L > 2 ? <line key={i} x1={x} y1={y} x2={x} y2={y - L} stroke={C.cream} strokeWidth={2 + rnd(i) * 2} opacity={0.7} strokeLinecap="round" />
      : <circle key={i} cx={x} cy={y} r={1.5 + rnd(i + 3) * 2.5} fill={C.cream} opacity={0.4 + 0.5 * Math.abs(Math.sin(t + i))} />; })}
</g>;

// "you": runner in a teal suit with a white helmet visor stripe; run cycle from t
const Runner: React.FC<{ x: number; y: number; s?: number; t: number; speed?: number; glow?: string; squash?: number }> = ({ x, y, s = 1, t, speed = 1, glow, squash = 0 }) => {
  const ph = t * 9 * Math.min(2.2, speed); const a = Math.sin(ph) * 50, b = Math.sin(ph + Math.PI) * 50;
  const limb = (ang: number, ox: number, oy: number, L: number, col: string, w = 30) =>
    <rect x={-w / 2} y={0} width={w} height={L} rx={w / 2} fill={col} transform={`translate(${ox},${oy}) rotate(${ang})`} />;
  return <g transform={`translate(${x},${y}) scale(${s * (1 + squash * 0.12)},${s * (1 - squash * 0.18)}) rotate(${12 * Math.min(1, speed)})`}>
    
    {glow && [...Array(7)].map((_, i) => <line key={i} x1={-70} y1={-130 + i * 40} x2={-260 - (i % 3) * 120} y2={-130 + i * 40} stroke={glow} strokeWidth={14} strokeLinecap="round" opacity={0.55} />)}
    {limb(b, -10, 40, 100, C.teal2)}{limb(-b * 0.8, -20, -40, 85, C.teal2, 26)}
    <rect x={-48} y={-70} width={96} height={130} rx={36} fill={C.teal} />
    <rect x={-48} y={-14} width={96} height={14} fill={C.pink} />
    {limb(a, 10, 40, 100, C.teal)}{limb(-a * 0.8, 20, -40, 85, C.teal, 26)}
    <circle cx={6} cy={-118} r={54} fill={C.white} />
    <rect x={-6} y={-140} width={62} height={34} rx={17} fill={C.ink} />
    <rect x={8} y={-134} width={18} height={8} rx={4} fill={C.teal} opacity={0.9} />
  </g>;
};

// generic sprinter (not a real person): orange vest, simple shape, falls behind
const Sprinter: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const a = Math.sin(t * 10) * 45;
  return <g transform={`translate(${x},${y}) scale(${s}) rotate(8)`}>
    <rect x={-13} y={30} width={26} height={90} rx={13} fill={C.ink} transform={`rotate(${a} 0 30)`} />
    <rect x={-13} y={30} width={26} height={90} rx={13} fill="#2a2f45" transform={`rotate(${-a} 0 30)`} />
    <rect x={-36} y={-60} width={72} height={100} rx={28} fill={C.orange} />
    <text x={0} y={-2} fontFamily={FONT} fontWeight={900} fontSize={26} fill={C.ink} textAnchor="middle">FAST</text>
    <circle cx={0} cy={-92} r={36} fill="#c98b5e" />
  </g>;
};

// our bubble-diver mascot cameo
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; shock?: boolean }> = ({ x, y, s = 1, t, shock }) =>
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 6}) scale(${s})`}>
    <rect x={-48} y={30} width={96} height={90} rx={34} fill={C.yellow} />
    <circle cx={0} cy={0} r={70} fill={C.sky2} opacity={0.9} /><circle cx={0} cy={6} r={46} fill={C.skin} />
    <circle cx={-16} cy={0} r={shock ? 11 : 7} fill={C.white} stroke={C.ink} strokeWidth={4} /><circle cx={16} cy={0} r={shock ? 11 : 7} fill={C.white} stroke={C.ink} strokeWidth={4} />
    <circle cx={-16} cy={1} r={4} fill={C.ink} /><circle cx={16} cy={1} r={4} fill={C.ink} />
    <ellipse cx={0} cy={26} rx={shock ? 10 : 8} ry={shock ? 12 : 4} fill={C.ink} />
    <path d="M-48,-30 Q-30,-58 0,-62" stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /></g>;

const Badge: React.FC<{ x: number; y: number; text: string; a: number; size?: number; bg?: string; col?: string; rot?: number }> = ({ x, y, text, a, size = 76, bg = C.yellow, col = C.ink, rot = -3 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.66 + 70, h = size * 1.45;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <rect x={-w / 2 + 10} y={-h / 2 + 12} width={w} height={h} rx={22} fill={C.ink} opacity={0.6} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill={bg} />
    <text x={0} y={size * 0.35} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor="middle">{text}</text></g>;
};

// HUD: second counter + log speedometer (1 m/s .. 3e8 m/s) + digital speed
const Hud: React.FC<{ sec: number; ms: number; t: number; redline?: boolean }> = ({ sec, ms, t, redline }) => {
  const cx = 540, cy = 330, r = 210; const L = (x: number) => clamp(Math.log10(Math.max(1, x)) / Math.log10(3e8));
  const ang = (f: number) => Math.PI * (1 + f);
  const marks = [[1, 'WALK'], [12.4, 'SPRINTER'], [343, 'SOUND'], [11200, 'ESCAPE'], [3e8, 'LIGHT']] as const;
  const f = L(ms) + (redline ? Math.sin(t * 40) * 0.006 : 0); const a = ang(f);
  return <g>
    <rect x={60} y={70} width={W - 120} height={420} rx={40} fill={C.ink} opacity={0.72} />
    <path d={`M${cx - r},${cy} A${r} ${r} 0 0 1 ${cx + r},${cy}`} fill="none" stroke={C.navy2} strokeWidth={34} />
    <path d={`M${cx - r},${cy} A${r} ${r} 0 0 1 ${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}`} fill="none" stroke={redline ? C.red : C.teal} strokeWidth={34} />
    {marks.map(([x, lab], i) => { const q = ang(L(x)); return <g key={i}>
      <line x1={cx + Math.cos(q) * (r - 30)} y1={cy + Math.sin(q) * (r - 30)} x2={cx + Math.cos(q) * (r + 30)} y2={cy + Math.sin(q) * (r + 30)} stroke={x === 3e8 ? C.red : C.cream} strokeWidth={6} />
      <text x={cx + Math.cos(q) * (r + 70)} y={cy + Math.sin(q) * (r + 70) + 10} fontFamily={FONT} fontWeight={800} fontSize={24} fill={x === 3e8 ? C.red : C.grey} textAnchor="middle">{lab}</text></g>; })}
    <line x1={cx} y1={cy} x2={cx + Math.cos(a) * (r - 20)} y2={cy + Math.sin(a) * (r - 20)} stroke={C.yellow} strokeWidth={12} strokeLinecap="round" />
    <circle cx={cx} cy={cy} r={22} fill={C.yellow} />
    <text x={cx} y={cy + 100} fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.white} textAnchor="middle">{fmtSpeed(ms)}</text>
    <rect x={92} y={100} width={190} height={90} rx={20} fill={C.pink} />
    <text x={187} y={163} fontFamily={FONT} fontWeight={900} fontSize={54} fill={C.white} textAnchor="middle">{`${sec} s`}</text>
    <rect x={W - 282} y={100} width={190} height={90} rx={20} fill={C.navy2} />
    <text x={W - 187} y={163} fontFamily={FONT} fontWeight={900} fontSize={54} fill={C.yellow} textAnchor="middle">×2</text>
  </g>;
};

type SP = { t: number; s: (i: number) => number; dur: number };

// ---------- scenes ----------
const LightRace: React.FC<{ t: number; pct?: number; badge?: boolean }> = ({ t, pct = 63, badge = true }) => <g>
  <rect width={W} height={H} fill={C.ink} />
  <Stars t={t} streak={6} />
  {/* the beam of light, always ahead */}
  <rect x={0} y={1010} width={W} height={46} fill={C.light} opacity={0.9} />
  <rect x={0} y={990} width={W} height={86} fill={C.yellow} opacity={0.25} />
  <circle cx={W - 60 + Math.sin(t * 3) * 10} cy={1033} r={70} fill={C.light} />
  <circle cx={W - 60 + Math.sin(t * 3) * 10} cy={1033} r={130} fill={C.yellow} opacity={0.25} />
  <Runner x={430} y={1220} s={1.35} t={t} speed={2} glow={C.sky2} />
  {badge && <Badge x={540} y={720} text={`${pct}% OF LIGHT`} a={1} size={70} bg={C.light} />}
</g>;

const Hook: React.FC<SP> = ({ t, s }) => <g>
  <LightRace t={t} />
  <Badge x={540} y={860} text="LIGHT WINS" a={pop(t, s(1) - 0.05)} size={64} bg={C.pink} col={C.white} rot={3} />
  <Hud sec={27} ms={v(27)} t={t} />
</g>;

const Street: React.FC<{ t: number; scroll: number }> = ({ t, scroll }) => <g>
  <rect width={W} height={H} fill={C.sky2} />
  {[...Array(7)].map((_, i) => { const x = ((i * 220 - scroll * 0.3) % (W + 220) + W + 220) % (W + 220) - 220; const h = 380 + rnd(i) * 420;
    return <g key={i}><rect x={x} y={1250 - h} width={190} height={h} fill={i % 2 ? '#7f95d6' : '#6a7fc4'} />
      {[...Array(Math.floor(h / 90))].map((_, j) => <rect key={j} x={x + 30} y={1250 - h + 30 + j * 90} width={130} height={40} fill={C.cream} opacity={0.5} />)}</g>; })}
  <rect x={0} y={1250} width={W} height={H - 1250} fill={C.road} />
  {[...Array(8)].map((_, i) => <rect key={i} x={((i * 260 - scroll) % (W + 260) + W + 260) % (W + 260) - 260} y={1440} width={150} height={20} rx={10} fill={C.cream} opacity={0.8} />)}
  <rect x={0} y={1250} width={W} height={30} fill="#9aa3c7" />
</g>;

const Premise: React.FC<SP> = ({ t, s }) => { const walk = t < s(1); const sec = walk ? 0 : Math.min(3, Math.floor((t - s(1)) * 1.4));
  return <g>
    <Street t={t} scroll={t * (walk ? 120 : 120 * Math.pow(2, sec))} />
    <Runner x={460} y={1160} s={1.2} t={t} speed={walk ? 0.4 : 0.7 + sec * 0.3} />
    <Badge x={540} y={700} text="1.4 m/s" a={pop(t, 0.2)} size={70} bg={C.cream} />
    <Badge x={600} y={850} text="×2 EVERY SECOND" a={pop(t, s(1) + 0.1)} size={58} bg={C.pink} col={C.white} rot={4} />
    <Hud sec={sec} ms={v(sec)} t={t} />
    <Diver x={900} y={1080} s={0.8} t={t} />
  </g>; };

const Four: React.FC<SP> = ({ t, s }) => <g>
  <Street t={t} scroll={t * 1400} />
  {[...Array(14)].map((_, i) => <line key={i} x1={0} y1={700 + i * 40} x2={W * (0.3 + rnd(i) * 0.5)} y2={700 + i * 40} stroke={C.white} strokeWidth={4} opacity={0.5} />)}
  <Sprinter x={420 - Math.max(0, t - s(1)) * 260} y={1150} s={1.1} t={t} />
  <Runner x={700} y={1150} s={1.2} t={t} speed={1.2} />
  <Badge x={540} y={700} text="81 km/h" a={pop(t, s(0) + 1.0)} size={84} />
  <Badge x={540} y={860} text="2× A SPRINTER" a={pop(t, s(1) + 0.4)} size={52} bg={C.orange} rot={-5} />
  <Hud sec={4} ms={v(4)} t={t} />
</g>;

const Seven: React.FC<SP> = ({ t, s }) => { const sq = clamp((t - s(0) - 1.0) / 0.6) * (0.8 + 0.2 * Math.sin(t * 20)); const blk = clamp((t - s(1)) / 1.2);
  return <g>
    <rect width={W} height={H} fill={C.sky} />
    {[...Array(12)].map((_, i) => <ellipse key={i} cx={((rnd(i) * W - t * 900 * (0.6 + rnd(i + 2))) % (W + 400) + W + 400) % (W + 400) - 200} cy={600 + rnd(i + 5) * 900} rx={160} ry={50} fill={C.white} opacity={0.7} />)}
    <Runner x={540} y={1200} s={1.5} t={t} speed={2} squash={sq} />
    <Badge x={540} y={720} text="9 g" a={pop(t, s(0) + 1.0)} size={130} bg={C.red} col={C.white} />
    <rect width={W} height={H} fill={C.ink} opacity={0.55 * blk} />
    <Badge x={540} y={880} text="BLACKOUT ZONE" a={pop(t, s(1) + 0.1)} size={54} bg={C.ink} col={C.red} rot={2} />
    <Hud sec={7} ms={v(7)} t={t} />
  </g>; };

const Eight: React.FC<SP> = ({ t, s }) => { const b = s(1); const fl = clamp(1 - (t - b) / 0.5) * (t > b ? 1 : 0);
  return <g>
    <rect width={W} height={H} fill="#5aa8ff" /><rect y={H * 0.6} width={W} height={H * 0.4} fill="#3b86e0" />
    <g transform={`translate(560,1120)`}>
      {t > b - 0.1 && <path d={`M-40,-160 Q-${420 + (t - b) * 80},0 -40,160`} fill="none" stroke={C.white} strokeWidth={40} opacity={0.75} />}
      {t > b - 0.1 && <ellipse cx={-120} cy={0} rx={150} ry={210} fill={C.white} opacity={0.45} />}
    </g>
    <Runner x={600} y={1150} s={1.3} t={t} speed={2} />
    {[...Array(6)].map((_, i) => { const r = (t - b) * 900 + i * 60; return t > b && r > 0 ? <circle key={i} cx={520} cy={1120} r={r} fill="none" stroke={C.white} strokeWidth={10 - i} opacity={clamp(1 - r / 1400) * 0.7} /> : null; })}
    <Badge x={540} y={730} text="BOOM" a={pop(t, b, 0.25)} size={150} bg={C.yellow} rot={-6} />
    <Badge x={540} y={890} text="FASTER THAN SOUND" a={pop(t, s(2))} size={56} bg={C.ink} col={C.yellow} />
    <rect width={W} height={H} fill={C.white} opacity={fl * 0.8} />
    <Hud sec={8} ms={v(8)} t={t} />
  </g>; };

const Earth: React.FC<{ cx: number; cy: number; R: number }> = ({ cx, cy, R }) => <g>
  <circle cx={cx} cy={cy} r={R * 1.08} fill={C.sky2} opacity={0.35} />
  <circle cx={cx} cy={cy} r={R} fill={C.earth} />
  <path d={`M${cx - R * 0.6},${cy - R * 0.3} q${R * 0.3},-${R * 0.4} ${R * 0.6},-${R * 0.1} q${R * 0.1},${R * 0.3} -${R * 0.2},${R * 0.5} q-${R * 0.3},${R * 0.1} -${R * 0.4},-${R * 0.4}Z`} fill={C.land} />
  <path d={`M${cx + R * 0.2},${cy + R * 0.2} q${R * 0.4},-${R * 0.1} ${R * 0.5},${R * 0.3} q-${R * 0.2},${R * 0.4} -${R * 0.5},${R * 0.1}Z`} fill={C.land} />
</g>;

const Thirteen: React.FC<SP> = ({ t, s }) => { const R = 900 - t * 70;
  return <g>
    <rect width={W} height={H} fill={C.navy} /><Stars t={t} streak={1} />
    <Earth cx={540} cy={1900 + (900 - R) * 0.6} R={R} />
    <Runner x={540} y={1200 - t * 20} s={1.1} t={t} speed={2} glow={t > s(2) ? C.orange : undefined} />
    <Badge x={540} y={700} text="11 km/s" a={pop(t, s(0) + 0.8)} size={96} />
    <Badge x={540} y={850} text="ESCAPE VELOCITY" a={pop(t, s(1))} size={54} bg={C.orange} />
    <Hud sec={13} ms={v(13)} t={t} />
  </g>; };

const Fifteen: React.FC<SP> = ({ t, s }) => <g>
  <rect width={W} height={H} fill={C.ink} /><Stars t={t} streak={2.5} />
  <circle cx={250} cy={1350} r={120} fill={C.yellow} /><circle cx={250} cy={1350} r={200} fill={C.orange} opacity={0.25} />
  {[260, 420, 600].map((r, i) => <circle key={i} cx={250} cy={1350} r={r} fill="none" stroke={C.grey} strokeWidth={3} opacity={0.4} strokeDasharray="8 14" />)}
  <circle cx={250 + 420 * Math.cos(-0.7)} cy={1350 + 420 * Math.sin(-0.7)} r={20} fill={C.earth} />
  <path d={`M${250 + 420 * Math.cos(-0.7)},${1350 + 420 * Math.sin(-0.7)} Q 650,1050 ${Math.min(860, 700 + t * 30)},${Math.max(900, 1060 - t * 30)}`} fill="none" stroke={C.teal} strokeWidth={8} strokeDasharray="20 14" />
  <Runner x={Math.min(860, 700 + t * 30)} y={Math.max(900, 1060 - t * 30) + 60} s={0.9} t={t} speed={2} glow={C.teal} />
  <Badge x={540} y={700} text="46 km/s" a={pop(t, s(0) + 0.8)} size={96} />
  <Badge x={360} y={1120} text="SUN: LET GO" a={pop(t, s(1))} size={50} bg={C.yellow} rot={-4} />
  <Hud sec={15} ms={v(15)} t={t} />
  <Diver x={880} y={1500} s={0.75} t={t} shock />
</g>;

const Twist: React.FC<SP> = ({ t, s }) => { const x2 = t > s(0) + 1.2; const no = t > s(1);
  return <g>
    <LightRace t={t} pct={x2 ? 99 : 63} />
    <rect x={W - 140} y={600} width={60} height={900} fill={C.red} opacity={0.6 + 0.3 * Math.sin(t * 12)} />
    <Badge x={540} y={870} text={no ? 'NOT ALLOWED' : '376,000 km/s?'} a={pop(t, s(0) + 1.2)} size={66} bg={no ? C.red : C.cream} col={no ? C.white : C.ink} />
    <Badge x={540} y={590} text="LIGHT: 299,792 km/s" a={pop(t, s(0) + 1.5)} size={42} bg={C.light} rot={2} />
    <Hud sec={28} ms={no ? 2.99e8 : v(28)} t={t} redline />
  </g>; };

const End: React.FC<SP> = ({ t, s }) => <g>
  <LightRace t={t} />
  <Badge x={300} y={870} text="BODY: 7 s" a={pop(t, 0.2)} size={52} bg={C.red} col={C.white} rot={-3} />
  <Badge x={780} y={870} text="PHYSICS: 28 s" a={pop(t, s(1))} size={52} bg={C.yellow} rot={3} />
  <Hud sec={27} ms={v(27)} t={t} />
</g>;

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, premise: Premise, four: Four, seven: Seven, eight: Eight, thirteen: Thirteen, fifteen: Fifteen, twist: Twist, end: End };

const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, s, dur, first }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const t = f / fps;
  const inA = first ? 1 : clamp(t / 0.25); const outA = clamp((dur + 0.42 - t) / 0.3);
  const shake = t < 0.25 && !first ? Math.sin(t * 90) * 10 * (1 - t / 0.25) : 0;
  return <AbsoluteFill style={{ opacity: Math.min(inA, outA) }}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ transform: `translate(${shake}px,0) scale(${1 + 0.06 * (1 - inA)})` }}>
      <Comp t={t} s={s} dur={dur} /></svg></AbsoluteFill>;
};

export const SpeedShort: React.FC<SpeedShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.ink }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.42 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|SECOND|LIGHT|SOUND|BOOM|EARTH|SUN|PHYSICS|DOUBLE|THIRDS|EIGHTY|NINE|THREE|ELEVEN|FORTY|TWENTY|SEVEN|BOLT/} accent={C.yellow} bottom={330} size={84} />
  </AbsoluteFill>;
};

// cover art = hook moment (frame 0 picture) with a big title band
export const SpeedShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <LightRace t={0.4} badge={false} />
  <Badge x={540} y={430} text="CATCH" a={1} size={160} bg={C.yellow} rot={-3} />
  <Badge x={540} y={680} text="LIGHT?" a={1} size={160} bg={C.pink} col={C.white} rot={2} />
  <Badge x={540} y={1560} text="×2 EVERY SECOND" a={1} size={64} bg={C.cream} rot={-2} />
</svg></AbsoluteFill>;
