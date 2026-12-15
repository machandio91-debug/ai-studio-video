// Long: What If Earth's Gravity Doubled Every Day and Couldn't Stop? – SWISS POSTER look (original).
// International-typographic-style posters: off-white paper, a visible 12-column grid, heavy black geometry, signal red
// and cobalt accents, huge numbers. Gravity is the theme, so the transition is a HYDRAULIC PRESS: a black slab slams
// down, holds, and lifts on the next chapter. HUD = left column with DAY, the g multiplier and "YOU WEIGH" readout,
// plus a doubling bar chart. Camera: slow push / drift per beat; beats are keyed to words in the narration.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type GravityProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080;
const C = { paper: '#f1eee6', ink: '#121212', red: '#e3261b', blue: '#1d47c9', grey: '#bdb8ad', soft: '#e2ddd1', gold: '#f2b705', white: '#ffffff' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const FONT = 'Montserrat, sans-serif';
const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
// t = scene time, w(word, n) = start time of the n-th sentence containing word (scene-relative)
type SP = { t: number; w: (word: string, n?: number) => number; dur: number };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- primitives ----------
const Paper: React.FC<{ dark?: boolean }> = ({ dark }) => (<g>
  <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={dark ? C.ink : C.paper} />
  {[...Array(13)].map((_, i) => <line key={i} x1={160 + i * 133.3} y1={-300} x2={160 + i * 133.3} y2={H + 300} stroke={dark ? '#262626' : C.soft} strokeWidth={2} />)}
  {[...Array(7)].map((_, i) => <line key={i} x1={-300} y1={i * 180} x2={W + 300} y2={i * 180} stroke={dark ? '#262626' : C.soft} strokeWidth={2} />)}
</g>);
const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode; wt?: number; ls?: number }> = ({ x, y, s, c = C.ink, a = 1, anchor = 'start', children, wt = 900, ls = 0 }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={wt} fontSize={s} fill={c} textAnchor={anchor} opacity={clamp(a)} letterSpacing={ls}>{children}</text>;
// red label bar (pops in from the left)
const Tag: React.FC<{ x: number; y: number; text: string; a: number; c?: string; s?: number }> = ({ x, y, text, a, c = C.red, s = 44 }) => {
  if (a <= 0) return null; const w = text.length * s * 0.64 + 48; const k = clamp(a);
  return <g><rect x={x} y={y - s * 1.05} width={w * eob(k)} height={s * 1.45} fill={c} />
    <T x={x + 24} y={y} s={s} c={C.white} a={prog(a, 0.4, 0.3) + (a >= 1 ? 1 : 0)}>{text}</T></g>; };
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; c?: string; w?: number }> = ({ x1, y1, x2, y2, k, c = C.ink, w = 10 }) => {
  if (k <= 0) return null; const ang = Math.atan2(y2 - y1, x2 - x1); const ex = lerp(x1, x2, clamp(k)), ey = lerp(y1, y2, clamp(k)); const h = 30;
  return <g><line x1={x1} y1={y1} x2={ex} y2={ey} stroke={c} strokeWidth={w} />
    <path d={`M ${ex} ${ey} L ${ex - h * Math.cos(ang - 0.45)} ${ey - h * Math.sin(ang - 0.45)} L ${ex - h * Math.cos(ang + 0.45)} ${ey - h * Math.sin(ang + 0.45)} Z`} fill={c} /></g>; };

// Earth in poster style: cobalt disc, black land blocks, red pin
const Earth: React.FC<{ x: number; y: number; r: number; rot?: number; glow?: number; hot?: number }> = ({ x, y, r, rot = 0, glow = 0, hot = 0 }) => {
  const sea = hot > 0 ? (hot > 0.66 ? C.white : hot > 0.33 ? C.gold : C.red) : C.blue;
  return <g transform={`translate(${x},${y})`}>
    {glow > 0 && [3, 2.2, 1.6].map((k, i) => <circle key={i} r={r * k} fill={hot > 0.66 ? C.white : C.gold} opacity={glow * (0.08 + i * 0.07)} />)}
    <circle r={r} fill={sea} />
    {hot < 0.5 && <g transform={`rotate(${rot}) scale(${r / 100})`}><clipPath id={`ec${Math.round(r)}`}><circle r={100} /></clipPath>
      <g clipPath={`url(#ec${Math.round(r)})`} fill={hot > 0 ? C.ink : C.ink} opacity={0.9}>
        <rect x={-70} y={-60} width={50} height={36} /><rect x={-40} y={-24} width={28} height={60} /><rect x={20} y={-50} width={60} height={30} /><rect x={30} y={-20} width={26} height={70} /><rect x={-90} y={40} width={40} height={20} /></g></g>}
    <circle r={r} fill="none" stroke={C.ink} strokeWidth={Math.max(4, r * 0.03)} />
  </g>; };
const Moon: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <g transform={`translate(${x},${y})`}>
  <circle r={r} fill={C.grey} stroke={C.ink} strokeWidth={Math.max(3, r * 0.05)} /><circle cx={-r * 0.3} cy={-r * 0.2} r={r * 0.22} fill={C.ink} opacity={0.25} /><circle cx={r * 0.3} cy={r * 0.3} r={r * 0.15} fill={C.ink} opacity={0.25} /></g>;
const Sun: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <g transform={`translate(${x},${y})`}>
  {[...Array(12)].map((_, i) => <rect key={i} x={-r * 0.06} y={-r * 1.45} width={r * 0.12} height={r * 0.3} fill={C.gold} transform={`rotate(${i * 30})`} />)}
  <circle r={r} fill={C.gold} stroke={C.ink} strokeWidth={Math.max(4, r * 0.03)} /></g>;
const Sat: React.FC<{ x: number; y: number; s?: number; rot?: number; burn?: number }> = ({ x, y, s = 1, rot = 0, burn = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  {burn > 0 && <path d="M -10 0 L -90 -14 L -90 14 Z" fill={C.red} opacity={burn} />}
  <rect x={-12} y={-12} width={24} height={24} fill={C.ink} /><rect x={-50} y={-6} width={34} height={12} fill={C.blue} /><rect x={16} y={-6} width={34} height={12} fill={C.blue} /></g>;

// our bubble-diver mascot (cameo), flat poster colours; squash = 0..1 how flattened by gravity
const Diver: React.FC<{ x: number; y: number; s: number; t: number; squash?: number; wow?: number; lie?: boolean }> = ({ x, y, s, t, squash = 0, wow = 0, lie }) => (
  <g transform={`translate(${x},${y}) scale(${s}) rotate(${lie ? -90 : 0}) scale(${1 + squash * 0.25},${1 - squash * 0.35})`}>
    <g transform={`translate(0,${-100 + Math.sin(t * 2.2) * 4 * (1 - squash)})`}>
      <circle r={100} fill={C.white} opacity={0.6} /><circle r={100} fill="none" stroke={C.ink} strokeWidth={8} />
      <path d="M -62 -50 A 80 80 0 0 1 -20 -86" stroke={C.white} strokeWidth={10} fill="none" strokeLinecap="round" />
      <rect x={-30} y={-10} width={60} height={75} rx={26} fill={C.white} stroke={C.ink} strokeWidth={5} /><rect x={-30} y={20} width={60} height={12} fill={C.red} />
      <circle cy={-30} r={30} fill={C.white} stroke={C.ink} strokeWidth={5} /><rect x={-20} y={-42} width={40} height={22} rx={11} fill={C.ink} />
      <rect x={-48} y={-2} width={18} height={50} rx={9} fill={C.white} stroke={C.ink} strokeWidth={4} /><rect x={30} y={-2} width={18} height={50} rx={9} fill={C.white} stroke={C.ink} strokeWidth={4} />
      <rect x={-24} y={60} width={18} height={26} rx={8} fill={C.blue} /><rect x={6} y={60} width={18} height={26} rx={8} fill={C.blue} />
      <rect x={-6} y={-112} width={12} height={22} rx={6} fill={C.ink} /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? C.gold : C.red} />
      {wow > 0 && <text x={110} y={-80} fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.red} opacity={wow}>!</text>}</g></g>);

// HUD: left column (DAY, g, weight) – drawn on top of every chapter scene
const gOf = (day: number) => Math.pow(2, day);
const Hud: React.FC<{ day: number; a?: number }> = ({ day, a = 1 }) => {
  const g = gOf(day); const kg = 70 * g;
  return <g opacity={a}>
    <rect x={0} y={0} width={300} height={H} fill={C.ink} />
    <T x={40} y={80} s={28} c={C.grey} ls={6}>DAY</T>
    <T x={36} y={200} s={day >= 10 ? 120 : 150} c={C.white}>{day}</T>
    <rect x={40} y={240} width={220} height={6} fill={C.red} />
    <T x={40} y={300} s={28} c={C.grey} ls={6}>GRAVITY</T>
    <T x={36} y={380} s={g >= 100000 ? 50 : g >= 1000 ? 64 : 84} c={C.red}>{`${fmt(g)} g`}</T>
    <T x={40} y={450} s={28} c={C.grey} ls={6}>YOU WEIGH</T>
    <T x={36} y={515} s={kg >= 1e6 ? 40 : kg >= 10000 ? 48 : 60} c={C.white}>{kg >= 1e6 ? `${(kg / 1e6).toFixed(1)}M KG` : `${fmt(kg)} KG`}</T>
    {/* doubling chart: one bar per day, log height */}
    <g transform="translate(40,980)">{[...Array(21)].map((_, d) => { const hgt = 6 + (d / 20) * 330; const on = d <= day;
      return <rect key={d} x={d * 10.5} y={-hgt} width={7} height={hgt} fill={d === day ? C.red : on ? C.white : '#333'} />; })}
      <T x={0} y={40} s={22} c={C.grey} ls={3}>×2 EVERY DAY</T></g>
  </g>; };

// ---------- scenes (art area x 300..1920) ----------
const CX = 1110; // centre of the art area

// HOOK / DAY 19: glowing white Earth next to the Sun, half a million g
const HookArt: React.FC<{ t: number; still?: boolean }> = ({ t, still }) => {
  const k = still ? 1 : fade(t, 0.2, 2.5); const cam = still ? 1 : lerp(1.15, 1, ease(prog(t, 0, 6)));
  return <g><Paper dark />
    <g transform={`translate(${CX},540) scale(${cam}) translate(${-CX},-540)`}>
      {[...Array(60)].map((_, i) => <rect key={i} x={300 + rnd(i) * 1620} y={rnd(i + 99) * 1080} width={4} height={4} fill={C.white} opacity={0.5} />)}
      <Sun x={CX + 430} y={430} r={150} />
      <path d={`M ${CX - 560} 760 A 600 220 0 0 0 ${CX + 680} 560`} fill="none" stroke={C.grey} strokeWidth={4} strokeDasharray="14 14" opacity={0.6} />
      <Earth x={CX - 260} y={600} r={lerp(170, 120, k)} glow={0.9} hot={1} />
      <T x={CX - 260} y={880} s={34} c={C.white} anchor="middle" ls={4}>EARTH</T>
      <T x={CX + 430} y={680} s={34} c={C.gold} anchor="middle" ls={4}>SUN</T>
    </g>
    {!still && <><T x={CX} y={150} s={120} c={C.red} anchor="middle" a={pop(t, 2.2)}>524,288 g</T>
      <Tag x={CX - 330} y={1010} text="HEAVIER THAN THE SUN" a={pop(t, 4.0)} /></>}</g>;
};
const Hook: React.FC<SP> = ({ t, w }) => {
  const promises = w('three things'); const k1 = fade(t, w('satellite')), k2 = fade(t, w('poisonous')), k3 = fade(t, w('should not exist'));
  if (t < promises) return <HookArt t={t} />;
  return <g><Paper />
    <T x={CX} y={190} s={70} anchor="middle" a={pop(t, promises)}>3 THINGS YOU WILL SEE</T>
    {[['DAY 1', 'EVERY SATELLITE FALLS', k1, C.blue], ['DAY 3', 'THE AIR TURNS POISONOUS', k2, C.red], ['DAY 20', 'EARTH BECOMES…?', k3, C.ink]].map(([d, txt, k, col], i) =>
      <g key={i} opacity={k as number} transform={`translate(${380 + (1 - (k as number)) * -80},${330 + i * 220})`}>
        <rect width={1440} height={170} fill={col as string} />
        <T x={50} y={115} s={90} c={C.white}>{d as string}</T><T x={460} y={110} s={64} c={C.white}>{txt as string}</T></g>)}</g>;
};

// RULES: doubling chart, 1 → 2 → 4 → 8 → 16 … explodes
const Rules: React.FC<SP> = ({ t, w }) => {
  const chart = w('Two, then four'); const grow = ease(prog(t, chart, 7)); const q = w('one question');
  return <g><Paper />
    <T x={380} y={170} s={80}>THE RULES</T>
    <g opacity={1 - fade(t, chart - 0.5, 0.5) * 0.85}>
      <Earth x={700} y={600} r={170} rot={t * 5} />
      <T x={980} y={500} s={56} a={fade(t, 0.5)}>EVERY 24 HOURS:</T>
      <T x={980} y={600} s={90} c={C.red} a={pop(t, 1.2)}>MASS × 2</T>
      <T x={980} y={700} s={56} a={fade(t, w('size stays'))}>SIZE: THE SAME</T>
      <T x={980} y={800} s={56} c={C.blue} a={fade(t, w('pull you feel'))}>GRAVITY × 2</T></g>
    {t > chart - 0.5 && <g opacity={fade(t, chart - 0.5, 0.5)} transform="translate(380,960)">
      {[...Array(21)].map((_, d) => { const v = Math.pow(2, d); const shown = d <= grow * 20; const hh = Math.min(700, v / Math.pow(2, Math.max(4, grow * 20)) * 700);
        return shown ? <g key={d}><rect x={d * 70} y={-hh} width={52} height={hh} fill={d === Math.floor(grow * 20) ? C.red : C.ink} />
          <T x={d * 70 + 26} y={40} s={22} anchor="middle" c={C.ink}>{d}</T></g> : null; })}
      <T x={0} y={-720} s={46} a={fade(t, chart + 1)} c={C.red}>{`DAY ${Math.floor(grow * 20)}: ${fmt(Math.pow(2, Math.floor(grow * 20)))} g`}</T></g>}
    <Tag x={980} y={1010} text="ONE NUMBER SCIENTISTS STILL ARGUE ABOUT" a={pop(t, q)} c={C.blue} s={34} /></g>;
};

// TODAY: 70 kg, 1 kg/cm² of air, ISS 7.7 km/s
const Today: React.FC<SP> = ({ t, w }) => {
  const air = w('air above'); const iss = w('International'); const ang = t * 0.9;
  return <g><Paper />
    {t < iss ? <g>
      <rect x={300} y={880} width={1620} height={200} fill={C.ink} />
      <Diver x={760} y={880} s={1.1} t={t} />
      <g transform="translate(1300,880)"><rect x={-130} y={-180} width={260} height={180} fill={C.blue} /><T x={0} y={-70} s={70} c={C.white} anchor="middle">70 KG</T></g>
      {t > air && <g opacity={fade(t, air)}>{[...Array(8)].map((_, i) => <Arrow key={i} x1={420 + i * 190} y1={160} x2={420 + i * 190} y2={lerp(160, 360, fade(t, air + i * 0.08, 0.6))} k={1} c={C.red} w={8} />)}
        <Tag x={1180} y={480} text="1 KG ON EVERY CM²" a={pop(t, air + 1)} /></g>}
    </g> : <g>
      <Earth x={CX} y={560} r={260} rot={t * 4} />
      <circle cx={CX} cy={560} r={380} fill="none" stroke={C.ink} strokeWidth={4} strokeDasharray="12 12" />
      <Sat x={CX + Math.cos(ang) * 380} y={560 + Math.sin(ang) * 380} rot={ang * 57 + 90} s={1.2} />
      <Tag x={1430} y={200} text="ISS: 7.7 KM/S" a={pop(t, iss + 1)} c={C.blue} />
      <T x={1430} y={300} s={40} a={fade(t, w('exactly fast'))}>FAST ENOUGH TO</T>
      <T x={1430} y={350} s={40} c={C.red} a={fade(t, w('exactly fast') + 0.5)}>KEEP MISSING EARTH</T></g>}
    <Hud day={0} /></g>;
};

// DAY 1: weight, stairs, falls; then satellites spiral down and burn
const Day1: React.FC<SP> = ({ t, w }) => {
  const sky = w('look up'); const k = fade(t, 0.5, 1.2);
  if (t < sky) {
    const fall = w('fall from a table');
    return <g><Paper />
      <rect x={300} y={880} width={1620} height={200} fill={C.ink} />
      <Diver x={660} y={880} s={1.1} t={t} squash={0.15 * k} wow={fade(t, 1.5, 0.3)} />
      <g transform={`translate(660,${lerp(500, 560, k)})`} opacity={fade(t, w('second person'))}><Diver x={0} y={0} s={0.55} t={t} /></g>
      <g transform="translate(1150,880)"><rect x={-130} y={-180 - 140 * k} width={260} height={180 + 140 * k} fill={C.red} /><T x={0} y={-70 - 140 * k} s={70} c={C.white} anchor="middle">{`${Math.round(lerp(70, 140, k))} KG`}</T></g>
      {t > fall && <g opacity={fade(t, fall)}><rect x={1400} y={700} width={260} height={24} fill={C.ink} /><rect x={1420} y={724} width={16} height={156} fill={C.ink} /><rect x={1624} y={724} width={16} height={156} fill={C.ink} />
        <Arrow x1={1700} y1={560} x2={1700} y2={860} k={fade(t, fall + 0.4)} c={C.red} /><T x={1740} y={720} s={44} c={C.red} a={fade(t, fall + 0.8)}>×2</T></g>}
      <Tag x={1150} y={200} text="2 ATM: LIKE 10 M UNDERWATER" a={pop(t, w('air presses'))} c={C.blue} s={40} />
      <Hud day={1} /></g>;
  }
  const r0 = 380; const st = t - sky;
  return <g><Paper dark />
    <Earth x={CX} y={560} r={250} rot={t * 4} />
    {[...Array(9)].map((_, i) => { const r = lerp(r0 + (i % 3) * 60, 240, ease(prog(st, 1 + i * 0.6, 7 + i * 0.5))); const a = t * (1.2 + i * 0.1) + i;
      const dead = r <= 252; return dead ? null : <Sat key={i} x={CX + Math.cos(a) * r} y={560 + Math.sin(a) * r} rot={a * 57 + 90} s={0.7} burn={r < 300 ? 1 : 0} />; })}
    <path d={[...Array(120)].map((_, i) => { const a = i * 0.15; const r = lerp(440, 250, i / 120); return `${i ? 'L' : 'M'} ${CX + Math.cos(a) * r} ${560 + Math.sin(a) * r}`; }).join(' ')} fill="none" stroke={C.grey} strokeWidth={3} strokeDasharray="8 10" opacity={0.5} />
    <Tag x={1500} y={260} text="TOO SLOW" a={pop(t, sky + 1.5)} />
    <Tag x={1500} y={380} text="GPS: OFF" a={pop(t, w('maps freeze'))} c={C.blue} />
    <Tag x={1500} y={500} text="DAY 3: ALL GONE" a={pop(t, w('By day three'))} />
    <Hud day={1} /></g>;
};

// DAY 2: black-out, lie down, bridges, narcosis
const Day2: React.FC<SP> = ({ t, w }) => {
  const lie = w('everyone lies'); const bridge = w('Old bridges'); const narc = w('four times denser');
  const grey = clamp(fade(t, w('vision'), 1.5) - fade(t, lie, 0.6));
  return <g><Paper />
    {t < bridge ? <g>
      <rect x={300} y={880} width={1620} height={200} fill={C.ink} />
      <Diver x={t < lie ? 800 : 820} y={t < lie ? 880 : 860} s={1.1} t={t} squash={0.3} lie={t >= lie} wow={fade(t, w('vision') + 0.6, 0.3)} />
      <g transform="translate(1350,880)"><rect x={-140} y={-460} width={280} height={460} fill={C.red} /><T x={0} y={-370} s={70} c={C.white} anchor="middle">280 KG</T></g>
      <Tag x={420} y={200} text="FIGHTER PILOTS: SECONDS ONLY" a={pop(t, w('Fighter'))} c={C.blue} s={40} />
      <rect x={300} y={0} width={1620} height={H} fill={C.ink} opacity={grey * 0.85} />
    </g> : t < narc ? <g>
      <rect x={300} y={880} width={1620} height={200} fill={C.ink} />
      {/* bridge sagging */}
      {(() => { const sag = fade(t, bridge + 2, 2.5) * 140; return <g>
        <path d={`M 420 600 Q ${CX} ${600 + sag * 2} 1800 600`} fill="none" stroke={C.ink} strokeWidth={36} />
        {[...Array(9)].map((_, i) => { const x = 520 + i * 150; const yy = 600 + Math.sin((i + 1) / 10 * Math.PI) * sag; return <line key={i} x1={x} y1={yy} x2={x} y2={880} stroke={C.ink} strokeWidth={8} />; })}
        <rect x={400} y={600} width={40} height={280} fill={C.ink} /><rect x={1780} y={600} width={40} height={280} fill={C.ink} /></g>; })()}
      <g transform={`translate(1500,400) rotate(${fade(t, w('Cranes'), 1.5) * 70} 0 480)`}><rect x={-10} y={0} width={20} height={480} fill={C.gold} /><rect x={-10} y={0} width={320} height={18} fill={C.gold} /></g>
      <Tag x={420} y={200} text="BUILT FOR 1 g + A MARGIN" a={pop(t, bridge + 0.5)} />
    </g> : <g>
      {/* dive ruler */}
      <rect x={300} y={300} width={1620} height={780} fill={C.blue} />
      {[0, 10, 20, 30].map((m, i) => <g key={m}><line x1={420} y1={300 + i * 220} x2={540} y2={300 + i * 220} stroke={C.white} strokeWidth={6} /><T x={560} y={316 + i * 220} s={44} c={C.white}>{`${m} M`}</T></g>)}
      <Diver x={1100} y={lerp(420, 1000, fade(t, narc, 3))} s={0.8} t={t} />
      <Tag x={1350} y={560} text="4 ATM = 30 M DIVE" a={pop(t, narc + 1)} c={C.red} />
      <Tag x={1350} y={700} text="NITROGEN NARCOSIS" a={pop(t, w('nitrogen'))} c={C.ink} />
      {t > w('drunk') && [...Array(6)].map((_, i) => <circle key={i} cx={1100 + Math.cos(t * 3 + i) * 120} cy={lerp(420, 1000, fade(t, narc, 3)) - 260 + Math.sin(t * 3 + i) * 30} r={14} fill={C.gold} opacity={fade(t, w('drunk'))} />)}
    </g>}
    <Hud day={2} /></g>;
};

// DAY 3: chest weight, O2 toxicity, boiling at 170 °C, move to a spaceship
const Day3: React.FC<SP> = ({ t, w }) => {
  const ox = w('real danger'); const boil = w('Water now boils'); const ship = w('From here on');
  return <g><Paper />
    {t < ox ? <g>
      <rect x={300} y={880} width={1620} height={200} fill={C.ink} />
      <Diver x={820} y={860} s={1.1} t={t} squash={0.45} lie />
      <g transform="translate(820,560)"><rect x={-240} y={-120} width={480} height={240} fill={C.ink} /><T x={0} y={30} s={84} c={C.white} anchor="middle">560 KG</T></g>
      <Arrow x1={820} y1={700} x2={820} y2={800} k={1} c={C.red} w={14} />
    </g> : t < boil ? <g>
      {/* oxygen gauge */}
      <g transform={`translate(${CX},600)`}>
        <path d="M -380 0 A 380 380 0 0 1 380 0" fill="none" stroke={C.soft} strokeWidth={70} />
        <path d="M -380 0 A 380 380 0 0 1 380 0" fill="none" stroke={C.red} strokeWidth={70} strokeDasharray={`${Math.PI * 380 * 0.42} 4000`} strokeDashoffset={-Math.PI * 380 * 0.58} />
        {(() => { const v = lerp(0.21, 1.68, fade(t, ox + 1, 3)); const a = Math.PI * (1 - v / 2); return <g>
          <line x1={0} y1={0} x2={Math.cos(a) * 330} y2={-Math.sin(a) * 330} stroke={C.ink} strokeWidth={16} /><circle r={30} fill={C.ink} />
          <T x={0} y={130} s={90} anchor="middle">{`${v.toFixed(2)} ATM`}</T><T x={0} y={190} s={36} anchor="middle" c={C.grey} ls={4}>OXYGEN IN YOUR LUNGS</T></g>; })()}
        <T x={300} y={-310} s={34} c={C.red}>TOXIC &gt; 1.4</T></g>
      <Tag x={380} y={200} text="THE AIR IS POISON" a={pop(t, w('turned poisonous'))} />
    </g> : t < ship ? <g>
      <g transform={`translate(${CX},800)`}><rect x={-260} y={-260} width={520} height={260} fill={C.ink} /><rect x={-300} y={-280} width={600} height={30} fill={C.ink} />
        {[...Array(10)].map((_, i) => { const ph = (t * 0.7 + i * 0.13) % 1; return <circle key={i} cx={-200 + i * 45} cy={-260 - ph * 260} r={10 + (i % 3) * 6} fill="none" stroke={C.red} strokeWidth={6} opacity={1 - ph} />; })}
        <rect x={-360} y={0} width={720} height={40} fill={C.red} /></g>
      <T x={CX} y={300} s={160} c={C.red} anchor="middle" a={pop(t, boil)}>170 °C</T>
      <T x={CX} y={380} s={40} anchor="middle" a={fade(t, boil + 0.6)} ls={4}>BOILING POINT OF WATER</T>
    </g> : <g>
      <rect x={300} y={0} width={1620} height={H} fill={C.ink} />
      <Earth x={1500} y={760} r={lerp(380, 160, fade(t, ship, 3))} rot={t * 3} />
      <g transform={`translate(${lerp(1200, 700, fade(t, ship, 3))},${lerp(500, 300, fade(t, ship, 3))})`}><path d="M -90 0 L 60 -34 L 110 0 L 60 34 Z" fill={C.white} /><rect x={-130} y={-12} width={40} height={24} fill={C.red} /></g>
      <Tag x={420} y={1000} text="WE WATCH FROM A SHIP" a={pop(t, ship + 0.6)} c={C.blue} />
    </g>}
    <Hud day={3} /></g>;
};

// DAY 4: towers fold, forests flat, waterfalls hammer
const Day4: React.FC<SP> = ({ t, w }) => {
  const tall = w('Tall buildings'); const fold = w('One by one'); const water = w('Rivers');
  return <g><Paper />
    <rect x={300} y={880} width={1620} height={200} fill={C.ink} />
    {t < water ? <g>
      {[...Array(7)].map((_, i) => { const x = 420 + i * 210; const h = 300 + rnd(i) * 360; const f = fade(t, fold + i * 0.5, 1.2); const hh = h * (1 - f * 0.75);
        return <g key={i}><rect x={x} y={880 - hh} width={150} height={hh} fill={i % 2 ? C.ink : C.blue} />
          {[...Array(Math.floor(hh / 60))].map((_, j) => <rect key={j} x={x + 30} y={880 - hh + 25 + j * 60} width={90} height={14} fill={C.paper} opacity={0.6} />)}</g>; })}
      <Tag x={420} y={200} text="DESIGNED FOR ~2×, NOT 16×" a={pop(t, tall + 1)} />
      <T x={1880} y={200} s={110} c={C.red} a={pop(t, 0.6)} anchor="end">1,120 KG</T>
    </g> : <g>
      <rect x={1100} y={300} width={420} height={580} fill={C.blue} />
      {[...Array(8)].map((_, i) => { const ph = (t * 1.8 + i * 0.125) % 1; return <rect key={i} x={1120 + i * 48} y={300 + ph * 560} width={26} height={60} fill={C.white} opacity={0.8} />; })}
      <rect x={700} y={250} width={420} height={60} fill={C.ink} />
      {[...Array(10)].map((_, i) => <rect key={i} x={400 + i * 55} y={860} width={44} height={14} fill="#2e7d32" transform={`rotate(${-fade(t, w('Forests'), 0.8) * 0} 0 0)`} />)}
      <Tag x={340} y={200} text="WATERFALLS HIT LIKE HAMMERS" a={pop(t, water + 1)} c={C.blue} />
      <Tag x={420} y={320} text="A DIFFERENT KIND OF WORLD" a={pop(t, w('different kind'))} />
    </g>}
    <Hud day={4} /></g>;
};

// DAY 5: atmosphere squashed (8.5 km → 270 m), Everest pokes into space, Moon dives in → ring
const Day5: React.FC<SP> = ({ t, w }) => {
  const moon = w('Meanwhile'); const ring = w('breaks into a ring');
  if (t < moon) {
    const sq = fade(t, w('At thirty two'), 2.5); const top = lerp(250, 830, sq);
    return <g><Paper />
      <rect x={300} y={top} width={1620} height={880 - top} fill={C.blue} opacity={0.35} />
      <rect x={300} y={top} width={1620} height={10} fill={C.blue} />
      <polygon points={`700,880 1050,${880 - 560} 1400,880`} fill={C.ink} /><polygon points={`990,${880 - 470} 1050,${880 - 560} 1110,${880 - 470}`} fill={C.white} />
      <rect x={300} y={880} width={1620} height={200} fill={C.ink} />
      <T x={1880} y={lerp(300, 790, sq)} s={44} c={C.blue} anchor="end">{sq < 0.5 ? 'AIR: 8.5 KM DEEP' : 'AIR: 270 M DEEP'}</T>
      <Tag x={420} y={200} text="EVEREST STICKS INTO SPACE" a={pop(t, w('Everest'))} />
      <Hud day={5} /></g>;
  }
  const k = fade(t, moon + 1, 10); const a = lerp(-0.3, 2.6, k); const rr = lerp(560, 230, k);
  return <g><Paper dark />
    <Earth x={CX} y={560} r={150} rot={t * 4} />
    <circle cx={CX} cy={560} r={lerp(180, 260, fade(t, w('tidal reach'), 2))} fill="none" stroke={C.red} strokeWidth={5} strokeDasharray="10 10" />
    {t < ring ? <Moon x={CX + Math.cos(a) * rr} y={560 + Math.sin(a) * rr * 0.7} r={50} />
      : <g>{[...Array(60)].map((_, i) => { const b = i / 60 * Math.PI * 2 + t * 0.3; const f = fade(t, ring, 2); const r2 = lerp(230 + rnd(i) * 30, 270 + rnd(i) * 40, f);
        return <rect key={i} x={CX + Math.cos(b) * r2 * 1.3} y={560 + Math.sin(b) * r2 * 0.45} width={10} height={10} fill={C.grey} />; })}</g>}
    <Tag x={1290} y={220} text="ROUGH ESTIMATE: ~1 WEEK" a={pop(t, w('rough estimate'))} c={C.blue} s={36} />
    <Tag x={1390} y={940} text="THE MOON BREAKS" a={pop(t, ring)} />
    <Hud day={5} /></g>;
};

// DAY 10: 3 Jupiters in an Earth-size ball, 360 km/s escape speed, glowing
const Day10: React.FC<SP> = ({ t, w }) => {
  const esc = w('To escape'); const glow = w('glow');
  return <g><Paper dark />
    {t < esc ? <g>
      <g transform="translate(560,0)">{[0, 1, 2].map((i) => <g key={i} transform={`translate(${i * 360 + 80},560)`} opacity={fade(t, 1 + i * 0.4)}>
        <circle r={150} fill="#c98b4a" stroke={C.ink} strokeWidth={6} />{[-60, -10, 40, 90].map((y, j) => <rect key={j} x={-148} y={y - 20} width={296} height={16} fill="#8a5a2b" opacity={0.6} />)}</g>)}
      </g>
      <T x={1440} y={860} s={110} c={C.gold} anchor="middle" a={pop(t, 2.6)}>=</T>
      <Earth x={1720} y={830} r={70} rot={t * 6} hot={0.2} glow={0.4} />
      <T x={1110} y={200} s={70} c={C.white} anchor="middle" a={pop(t, 0.4)}>3 JUPITERS, EARTH-SIZED</T>
    </g> : t < glow ? <g>
      {[['FASTEST SPACECRAFT', 16, C.grey], ['ESCAPE EARTH TODAY', 11.2, C.blue], ['ESCAPE DAY 10', 360, C.red]].map(([lab, v, col], i) => {
        const wd = Math.min(1400, (v as number) / 360 * 1400) * fade(t, esc + 0.4 + i * 0.5, 1);
        return <g key={i} transform={`translate(400,${380 + i * 200})`}><rect y={-70} width={wd} height={90} fill={col as string} />
          <T x={0} y={-90} s={34} c={C.white} ls={3}>{lab as string}</T><T x={wd + 20} y={0} s={54} c={C.white}>{`${v} KM/S`}</T></g>; })}
    </g> : <g>
      <Earth x={CX} y={560} r={260} glow={fade(t, glow, 3)} hot={lerp(0.2, 0.5, fade(t, glow, 4))} />
      <Tag x={420} y={1000} text="CRUSHED + HEATING UP" a={pop(t, glow + 0.5)} />
    </g>}
    <Hud day={10} /></g>;
};

// DAY 17: white dwarf, teaspoon = elephant, Sun vs Earth seesaw
const Day17: React.FC<SP> = ({ t, w }) => {
  const spoon = w('teaspoon'); const sun = w('And the Sun');
  return <g><Paper dark />
    {t < spoon ? <g>
      <Earth x={CX} y={560} r={220} glow={1} hot={0.8} />
      <T x={CX} y={190} s={70} c={C.white} anchor="middle" a={pop(t, w('white dwarf'))}>A WHITE DWARF</T>
      <T x={CX} y={930} s={44} c={C.gold} anchor="middle" a={fade(t, w('Sun, but'))}>SUN-HEAVY · EARTH-SIZED</T>
    </g> : t < sun ? <g>
      <g transform={`translate(${CX},${640})`}><path d="M -360 -60 L -200 -60 L -230 40 L -330 40 Z" fill={C.white} />
        <ellipse cx={-280} cy={-60} rx={80} ry={24} fill={C.white} /><circle cx={-280} cy={-70} r={26} fill={C.gold} />
        <rect x={-200} y={-62} width={240} height={14} fill={C.white} /></g>
      <T x={CX - 30} y={650} s={140} c={C.gold} anchor="middle" a={pop(t, spoon + 0.4)}>=</T>
      <g transform={`translate(${CX + 320},620)`} opacity={fade(t, spoon + 0.8)}><ellipse rx={190} ry={120} fill={C.grey} /><circle cx={170} cy={-70} r={80} fill={C.grey} />
        <rect x={-150} y={80} width={50} height={110} fill={C.grey} /><rect x={90} y={80} width={50} height={110} fill={C.grey} /><path d="M 230 -40 Q 300 60 260 160" stroke={C.grey} strokeWidth={34} fill="none" /></g>
      <Tag x={420} y={200} text="1 TEASPOON ≈ 5 TONNES" a={pop(t, spoon + 1)} />
    </g> : <g>
      {(() => { const tip = lerp(0, 12, fade(t, w('outweighs'), 2)); return <g transform={`translate(${CX},700)`}>
        <polygon points="-60,160 60,160 0,0" fill={C.white} />
        <g transform={`rotate(${tip})`}><rect x={-620} y={-14} width={1240} height={28} fill={C.white} />
          <Sun x={-480} y={-150} r={120} /><Earth x={480} y={-110} r={80} glow={0.8} hot={0.9} /></g></g>; })()}
      <Tag x={420} y={200} text="DAY 19: EARTH OUTWEIGHS THE SUN" a={pop(t, w('outweighs'))} />
    </g>}
    <Hud day={17} /></g>;
};

// VERSIONS: Chandrasekhar limit → neutron star; V1 (1939) vs V2 (2022) → black hole vs a city
const Versions: React.FC<SP> = ({ t, w }) => {
  const collapse = w('fraction of a second'); const v1 = w('Version one'); const v2 = w('Version two'); const bh = w('black hole');
  const day = t < w('Day twenty') ? 19 : 20;
  return <g><Paper dark={t < v1 || t >= bh} />
    {t < v1 ? <g>
      <T x={CX} y={190} s={64} c={C.white} anchor="middle" a={fade(t, w('In nineteen'))}>CHANDRASEKHAR, 1931</T>
      <T x={CX} y={300} s={110} c={C.gold} anchor="middle" a={pop(t, w('one point four'))}>LIMIT: 1.4 SUNS</T>
      <Earth x={CX} y={680} r={lerp(220, 26, fade(t, collapse, 0.8))} glow={1} hot={1} />
      <Tag x={CX - 300} y={1000} text="NEUTRON STAR · ~20 KM" a={pop(t, w('neutron star'))} c={C.blue} />
    </g> : t < bh ? <g>
      {[['VERSION 1', 'OPPENHEIMER & VOLKOFF, 1939', 'MAX < 1 SUN', v1, C.ink], ['VERSION 2', 'HEAVIEST MEASURED, 2022', '2.35 SUNS', v2, C.blue]].map(([h, who, num, at, col], i) =>
        <g key={i} opacity={fade(t, at as number)} transform={`translate(${380 + i * 780},260)`}>
          <rect width={720} height={600} fill={col as string} />
          <T x={40} y={110} s={70} c={C.white}>{h as string}</T><T x={40} y={190} s={32} c={C.grey}>{who as string}</T>
          <T x={40} y={380} s={90} c={i ? C.gold : C.red}>{num as string}</T></g>)}
      <Tag x={1160} y={960} text="LIMIT ≈ 2 – 2.5 SUNS (NOBODY KNOWS EXACTLY)" a={pop(t, w('Most scientists'))} c={C.red} s={32} />
      <T x={380} y={215} s={54} c={C.red} a={pop(t, w('Day twenty'))}>DAY 20: EARTH = 3.15 SUNS</T>
    </g> : <g>
      {/* black hole next to a city skyline for scale */}
      <rect x={300} y={880} width={1620} height={200} fill="#1c1c1c" />
      {[...Array(18)].map((_, i) => { const hh = 80 + rnd(i) * 220; return <rect key={i} x={360 + i * 88} y={880 - hh} width={70} height={hh} fill="#2a2a2a" />; })}
      <g transform={`translate(${CX},460)`}><circle r={330} fill="none" stroke={C.gold} strokeWidth={10} opacity={0.6} />
        <ellipse rx={420} ry={60} fill="none" stroke={C.gold} strokeWidth={22} opacity={0.8} transform={`rotate(${-8 + Math.sin(t) * 2})`} />
        <circle r={250} fill="#000" stroke={C.red} strokeWidth={6} /></g>
      <Arrow x1={CX - 250} y1={850} x2={CX + 250} y2={850} k={fade(t, bh + 1)} c={C.white} w={6} /><Arrow x1={CX + 250} y1={850} x2={CX - 250} y2={850} k={fade(t, bh + 1)} c={C.white} w={6} />
      <T x={CX} y={830} s={44} c={C.white} anchor="middle" a={fade(t, bh + 1.5)}>~19 KM</T>
      <Tag x={420} y={180} text="SMALLER THAN A CITY" a={pop(t, w('Smaller'))} />
    </g>}
    <Hud day={day} /></g>;
};

const End: React.FC<SP> = ({ t, w }) => {
  const pick = w('Now your pick');
  return <g><Paper />
    {t < pick ? <g>
      {[['DAY 1', 'SATELLITES FALL', C.blue], ['DAY 3', 'POISON AIR', C.red], ['DAY 20', 'BLACK HOLE', C.ink]].map(([d, txt, col], i) =>
        <g key={i} opacity={fade(t, 0.5 + i * 2.2)} transform={`translate(${380 + i * 520},300)`}><rect width={480} height={480} fill={col as string} />
          <T x={40} y={120} s={80} c={C.white}>{d as string}</T><T x={40} y={420} s={48} c={C.white}>{txt as string}</T></g>)}
    </g> : <g>
      {[0, 1].map((i) => { const a = pop(t, pick + 0.5 + i * 0.4);
        return <g key={i} opacity={clamp(a)} transform={`translate(${380 + i * 780},200)`}>
          <rect width={720} height={700} fill={i ? C.ink : C.blue} />
          <T x={50} y={150} s={150} c={i ? C.red : C.gold}>{i ? 'B' : 'A'}</T>
          {i ? <g transform="translate(360,400)"><circle r={130} fill="#000" stroke={C.red} strokeWidth={6} /><ellipse rx={190} ry={30} fill="none" stroke={C.gold} strokeWidth={12} /></g>
            : <g transform="translate(360,400)"><Earth x={0} y={0} r={90} /><ellipse rx={220} ry={50} fill="none" stroke={C.grey} strokeWidth={16} strokeDasharray="6 10" /></g>}
          <T x={50} y={650} s={50} c={C.white}>{i ? 'EARTH → BLACK HOLE' : 'THE MOON BREAKS'}</T></g>; })}
    </g>}
  </g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, today: Today, day1: Day1, day2: Day2, day3: Day3, day4: Day4, day5: Day5, day10: Day10, day17: Day17, versions: Versions, end: End };

// hydraulic press transition: a black slab slams down (end of a chapter is hidden by it), then lifts in the new chapter
const SceneView: React.FC<{ comp: React.FC<SP>; w: SP['w']; dur: number; first: boolean; title: string }> = ({ comp: Comp, w, dur, first, title }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const lift = first ? 1 : ease(prog(t, 0.35, 0.55)); const slab = (1 - lift) * H; // slab bottom edge
  const drift = 1 + 0.03 * Math.sin(t * 0.15); const shake = first ? 0 : (1 - prog(t, 0, 0.35)) * 10 * Math.sin(t * 90);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <g transform={`translate(${shake},0) translate(${W / 2},${H / 2}) scale(${drift}) translate(${-W / 2},${-H / 2})`}><Comp t={t} w={w} dur={dur} /></g>
    {slab > 0 && <g><rect x={0} y={0} width={W} height={slab} fill={C.ink} /><rect x={0} y={slab - 26} width={W} height={26} fill={C.red} />
      <T x={W / 2} y={slab / 2 + 40} s={110} c={C.white} anchor="middle">{title}</T></g>}
  </svg></AbsoluteFill>;
};

export const Gravity: React.FC<GravityProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.paper }}>
    {timeline.map((sc, i) => {
      const Comp = SCENES[sc.key];
      const w = (word: string, n = 0) => { const hits = sc.sents.filter((s) => s.text.toLowerCase().includes(word.toLowerCase())); return hits[n] ? hits[n].start : 9999; };
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}>
        <SceneView comp={Comp} w={w} dur={sc.dur} first={i === 0} title={sc.title} /></Sequence>;
    })}
    <Captions words={words} hot={/\d|GRAVITY|SATELLITE|POISON|MOON|SUN|BLACK|NEUTRON|DOUBL|^A$|^B$/} accent={C.red} bottom={70} size={62} />
  </AbsoluteFill>;
};

// thumbnail art (BIG HERO): a giant Earth slamming down on a squashed city, diver flattened in shock (bottom-right kept clear)
const BLOBS = 'M -60 -70 C -20 -95 30 -80 25 -45 C 20 -15 -15 -10 -10 20 C -5 50 -40 60 -55 30 C -70 0 -95 -45 -60 -70 Z M 40 0 C 70 -15 95 15 80 50 C 65 80 35 75 35 45 C 35 25 25 10 40 0 Z';
export const GravityThumbArt: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <rect width={W} height={H} fill={C.paper} />
  <g transform="translate(1180,360)">{[...Array(24)].map((_, i) => <path key={i} d="M 0 0 L 1400 -70 L 1400 70 Z" fill={i % 2 ? C.red : C.paper} opacity={0.9} transform={`rotate(${i * 15})`} />)}</g>
  <g transform="translate(1180,360)"><circle r={410} fill={C.ink} /><circle r={392} fill={C.blue} />
    <g transform="scale(3.6) rotate(-15)"><path d={BLOBS} fill="#2f9e44" stroke={C.ink} strokeWidth={2.5} /></g>
    <path d="M -300 -230 A 380 380 0 0 1 120 -370" stroke={C.white} strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.6} /></g>
  {[...Array(7)].map((_, i) => <Arrow key={i} x1={860 + i * 105} y1={790} x2={860 + i * 105} y2={880} k={1} c={C.red} w={20} />)}
  <rect x={0} y={930} width={W} height={150} fill={C.ink} />
  {[...Array(12)].map((_, i) => { const hh = 40 + rnd(i) * 40; return <g key={i}><rect x={780 + i * 66} y={930 - hh} width={56} height={hh} fill={i % 2 ? C.ink : C.red} transform={`rotate(${(rnd(i + 5) - 0.5) * 16} ${808 + i * 66} 930)`} /></g>; })}
  <Diver x={560} y={935} s={1.25} t={0.3} squash={0.45} wow={1} />
</svg></AbsoluteFill>;
