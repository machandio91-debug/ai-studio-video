// Long: The Sky You'd See From 9 Other Worlds – LOW-POLY look (original, genre only).
// Everything is faceted: skies are triangle meshes shaded top → bottom, ground is a strip of triangles with
// alternating shades, planets/moons are ring meshes lit from one side. Each world gets its own real sky colour.
// HUD = WORLD n/9 chip (top-left) + SUN-SIZE card (top-right: dashed ring = the Sun from Earth vs the Sun here, ×width).
// Transition = FACET SHATTER: a mesh of dark triangles collapses in a diagonal wave, chapter title in the middle.
// Beats keyed to words with w('word'). Labels stay above y ≈ 920 (captions at the bottom). No SVG filters.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type SkiesProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080;
const C = { ink: '#0e1420', white: '#ffffff', cream: '#fff6e0', sun: '#fff3c4', gold: '#ffc83d', red: '#ff5a4f', blue: '#3fa9f5', mint: '#5be3c4', suit: '#eef2f7', suit2: '#c9d3df', visor: '#ffb347' };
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
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t))).toString(16).padStart(2, '0')).join(''); };
const SUN0 = 34; // radius of the Sun as seen from Earth (and of the Moon)

// faceted sky: triangle mesh, colour from top to bottom, tiny jitter per facet
const Sky: React.FC<{ top: string; bot: string; seed?: number; stars?: number; t: number }> = ({ top, bot, seed = 0, stars = 0, t }) => {
  const cols = 10, rows = 6, cw = W / cols, ch = H / rows; const out: React.ReactNode[] = [];
  const P = (i: number, j: number) => [i * cw + (i > 0 && i < cols ? (rnd(i * 7 + j * 13 + seed) - 0.5) * cw * 0.5 : 0), j * ch + (j > 0 && j < rows ? (rnd(i * 11 + j * 5 + seed) - 0.5) * ch * 0.5 : 0)];
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const [a, b, c, d] = [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)];
    [[a, b, c], [a, c, d]].forEach((tri, k) => { const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3; const f = cy / H + (rnd(i * 31 + j * 17 + k + seed) - 0.5) * 0.08;
      out.push(<polygon key={`${i}_${j}_${k}`} points={tri.map((p) => p.join(',')).join(' ')} fill={mix(top, bot, f)} stroke={mix(top, bot, f)} strokeWidth={1} />); });
  }
  return <g>{out}{[...Array(stars)].map((_, i) => <polygon key={'s' + i} points={`0,-5 4,0 0,5 -4,0`} fill={C.white} opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} transform={`translate(${rnd(i + seed) * W},${rnd(i + 99 + seed) * 700}) scale(${0.6 + rnd(i + 5) * 0.9})`} />)}</g>;
};

// faceted ground strip from y0 (ridge) to bottom
const Ground: React.FC<{ y0: number; c1: string; c2: string; seed?: number; amp?: number; n?: number }> = ({ y0, c1, c2, seed = 0, amp = 60, n = 16 }) => {
  const sx = W / n; const ridge = [...Array(n + 1)].map((_, i) => [i * sx, y0 - rnd(i + seed) * amp]); const low = [...Array(n + 1)].map((_, i) => [i * sx + (i % 2 ? sx / 2 : 0), y0 + 120 + rnd(i + seed + 40) * 60]);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const t1 = [ridge[i], ridge[i + 1], low[i]], t2 = [ridge[i + 1], low[i + 1], low[i]];
    [t1, t2].forEach((tri, k) => { const f = rnd(i * 3 + k + seed) * 0.6 + (k ? 0.3 : 0); out.push(<polygon key={i + '_' + k} points={tri.map((p) => p.join(',')).join(' ')} fill={mix(c1, c2, f)} stroke={mix(c1, c2, f)} strokeWidth={1} />); });
    out.push(<polygon key={'b' + i} points={`${low[i].join(',')} ${low[i + 1].join(',')} ${low[i + 1][0]},${H} ${low[i][0]},${H}`} fill={mix(c1, c2, 0.8 + rnd(i + seed + 70) * 0.2)} />);
  }
  return <g>{out}</g>;
};

// faceted sphere: rings x sectors, colour by latitude (band fn), lit from the upper left
const Ball: React.FC<{ x: number; y: number; r: number; col: (lat: number) => string; light?: number; rot?: number; n?: number }> = ({ x, y, r, col, light = 0.55, rot = 0, n = 14 }) => {
  const out: React.ReactNode[] = []; const rings = 7;
  const pt = (ring: number, s: number) => { const rr = r * ring / rings; const a = s / n * Math.PI * 2 + rot + ring * 0.2; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; };
  for (let ring = 0; ring < rings; ring++) for (let s = 0; s < n; s++) {
    const tris = ring === 0 ? [[[x, y], pt(1, s), pt(1, s + 1)]] : [[pt(ring, s), pt(ring + 1, s), pt(ring + 1, s + 1)], [pt(ring, s), pt(ring + 1, s + 1), pt(ring, s + 1)]];
    tris.forEach((tri, k) => { const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3, cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
      const nx = (cx - x) / r, ny = (cy - y) / r; const lit = clamp(0.5 - (nx * 0.7 + ny * 0.7) * light + (rnd(ring * 50 + s * 3 + k) - 0.5) * 0.12);
      const base = col(ny); const c = lit > 0.5 ? mix(base, '#ffffff', (lit - 0.5) * 0.7) : mix(base, '#000000', (0.5 - lit) * 1.1);
      out.push(<polygon key={`${ring}_${s}_${k}`} points={tri.map((p) => p.join(',')).join(' ')} fill={c} stroke={c} strokeWidth={1} />); });
  }
  return <g>{out}</g>;
};
const solid = (c: string) => () => c;
const bands = (cs: string[]) => (lat: number) => cs[Math.floor(clamp((lat + 1) / 2, 0, 0.999) * cs.length)];
const JUP = bands(['#c9a98a', '#f1e2c8', '#b8774e', '#f3e7d1', '#d29a6a', '#efe0c4', '#b06c44', '#f0dcc0', '#c9a98a']);

// the Sun as a faceted star; f = width vs Earth's Sun
const Sun: React.FC<{ x: number; y: number; f: number; t: number; glow?: string }> = ({ x, y, f, t, glow = C.sun }) => {
  const r = Math.max(4, SUN0 * f);
  return <g><polygon points={[...Array(12)].map((_, i) => { const a = i / 12 * Math.PI * 2 + t * 0.1; const rr = (i % 2 ? 1.6 : 2.6) * r + 10; return `${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}`; }).join(' ')} fill={glow} opacity={0.35} />
    <Ball x={x} y={y} r={r} col={solid('#fff1b0')} light={0.3} n={10} /></g>;
};

// "you": low-poly astronaut seen from behind (looking at the sky)
const You: React.FC<{ x: number; y: number; s?: number; arms?: number; wings?: number; t: number }> = ({ x, y, s = 1, arms = 0, wings = 0, t }) => {
  const flap = wings ? Math.sin(t * 7) * 35 : 0;
  return <g transform={`translate(${x},${y}) scale(${s})`}>
    {wings > 0 && [-1, 1].map((d) => <polygon key={d} points={`0,-90 ${d * 230},${-150 - flap} ${d * 200},${-70 - flap / 2} ${d * 120},-40`} fill={d < 0 ? '#e9f2ff' : '#c6d7ee'} stroke={C.ink} strokeWidth={3} opacity={wings} />)}
    <polygon points="-38,-20 38,-20 30,70 -30,70" fill={C.suit2} />
    <polygon points="-44,-110 44,-110 50,-10 -50,-10" fill={C.suit} /><polygon points="-30,-100 30,-100 32,-30 -32,-30" fill={C.suit2} />
    <polygon points={`-50,-100 -95,${-40 - arms * 90} -80,${-30 - arms * 90} -45,-70`} fill={C.suit} /><polygon points={`50,-100 95,${-40 - arms * 90} 80,${-30 - arms * 90} 45,-70`} fill={C.suit2} />
    <polygon points="-28,70 -6,70 -10,140 -32,140" fill={C.suit} /><polygon points="6,70 28,70 32,140 10,140" fill={C.suit2} />
    <polygon points="0,-200 40,-180 52,-140 36,-108 0,-100 -36,-108 -52,-140 -40,-180" fill={C.suit} /><polygon points="0,-200 40,-180 52,-140 0,-150" fill="#ffffff" />
  </g>;
};

// our bubble diver (cameo): faceted bubble helmet, wide eyes
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; wow?: boolean }> = ({ x, y, s = 1, t, wow }) =>
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 6}) scale(${s})`}>
    <polygon points="-40,40 40,40 46,120 -46,120" fill={C.red} />
    <Ball x={0} y={0} r={64} col={solid('#9fd6ff')} light={0.5} n={10} />
    <polygon points="-36,-6 0,-34 36,-6 30,32 0,44 -30,32" fill="#f3c9a2" />
    {[-15, 15].map((d) => <g key={d}><circle cx={d} cy={2} r={wow ? 9 : 6} fill={C.white} stroke={C.ink} strokeWidth={3} /><circle cx={d} cy={3} r={3.5} fill={C.ink} /></g>)}
    <ellipse cx={0} cy={24} rx={wow ? 8 : 7} ry={wow ? 10 : 3} fill={C.ink} /></g>;

// angular label card (above y 920)
const Tag: React.FC<{ x: number; y: number; text: string; s?: number; a: number; c?: string; bg?: string }> = ({ x, y, text, s = 50, a, c = C.ink, bg = C.cream }) => {
  if (a <= 0) return null; const w = text.length * s * 0.66 + 60, h = s * 1.5;
  return <g transform={`translate(${x},${y}) scale(${a})`}><polygon points={`${-w / 2 - 14},${-h / 2 + 8} ${w / 2},${-h / 2} ${w / 2 + 14},${h / 2 - 6} ${-w / 2},${h / 2}`} fill={C.ink} transform="translate(8,9)" opacity={0.45} />
    <polygon points={`${-w / 2 - 14},${-h / 2 + 8} ${w / 2},${-h / 2} ${w / 2 + 14},${h / 2 - 6} ${-w / 2},${h / 2}`} fill={bg} />
    <text x={0} y={s * 0.36} fontFamily={FONT} fontWeight={900} fontSize={s} fill={c} textAnchor="middle">{text}</text></g>;
};
const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: number; children: React.ReactNode }> = ({ x, y, s, c = C.white, a = 1, children }) => a <= 0 ? null :
  <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={s} fill={c} textAnchor="middle" opacity={clamp(a)} stroke={C.ink} strokeWidth={s * 0.14} paintOrder="stroke" transform={`translate(${x},${y}) scale(${a}) translate(${-x},${-y})`}>{children}</text>;

// HUD: world chip + Sun-size card
const Hud: React.FC<{ n: number; f?: number; note?: string }> = ({ n, f, note }) => <g>
  <polygon points="40,40 330,32 342,108 48,116" fill={C.ink} opacity={0.82} />
  <text x={190} y={92} fontFamily={FONT} fontWeight={900} fontSize={42} fill={C.gold} textAnchor="middle">{n > 0 ? `WORLD ${n}/9` : 'EARTH'}</text>
  {f !== undefined && <g transform="translate(1560,40)">
    <polygon points="0,6 320,0 326,170 6,176" fill={C.ink} opacity={0.82} />
    <circle cx={86} cy={88} r={SUN0} fill="none" stroke={C.white} strokeWidth={3} strokeDasharray="7 6" opacity={0.8} />
    <circle cx={86} cy={88} r={Math.max(2.5, Math.min(70, SUN0 * f))} fill={C.sun} opacity={0.95} />
    <text x={230} y={74} fontFamily={FONT} fontWeight={900} fontSize={26} fill={C.white} textAnchor="middle">SUN WIDTH</text>
    <text x={230} y={122} fontFamily={FONT} fontWeight={900} fontSize={note && note.length > 5 ? 38 : 48} fill={C.gold} textAnchor="middle">{note ?? `×${f}`}</text>
    <text x={86} y={160} fontFamily={FONT} fontWeight={700} fontSize={18} fill={C.white} textAnchor="middle" opacity={0.8}>- - EARTH</text></g>}
</g>;

// ---------------- scenes ----------------
const PlutoArt: React.FC<{ t: number; charon?: number }> = ({ t, charon = 1 }) => <g>
  <Sky top="#05070f" bot="#1d2b4a" seed={9} stars={60} t={t} />
  {[0, 1, 2].map((i) => <rect key={i} x={0} y={610 + i * 26} width={W} height={10} fill="#5b8fd8" opacity={0.28 - i * 0.07} />)}
  <g opacity={charon}><Ball x={430} y={330} r={SUN0 * 6.8} col={bands(['#9a9aa3', '#b9b4ad', '#8e8b8f', '#a7a29b'])} light={0.7} /></g>
  <Sun x={1350} y={260} f={0.028} t={t} />
  <Ground y0={760} c1="#efe3cf" c2="#b99a7c" seed={21} amp={90} />
  <You x={1180} y={830} s={1.05} t={t} />
</g>;

const IoArt: React.FC<{ t: number; jy?: number; ecl?: number }> = ({ t, jy = 120, ecl = 0 }) => <g>
  <Sky top="#020308" bot="#0c0a10" seed={23} stars={70} t={t} />
  <g transform={`translate(960,${jy})`}><Ball x={0} y={0} r={720} col={JUP} light={0.75 - ecl * 0.6} n={22} rot={t * 0.01} />
    <ellipse cx={240} cy={310} rx={90} ry={46} fill="#c8553a" opacity={0.9} /></g>
  <Ground y0={790} c1="#e7cf4a" c2="#a66a20" seed={71} amp={60} /></g>;

const Hook: React.FC<SP> = ({ t, w }) => {
  const ecl = fade(t, w('swallows'), 0.6) * (1 - fade(t, w('Ten minutes'), 0.6));
  return <g>
  <IoArt t={t} ecl={ecl} />
  <rect width={W} height={H} fill={C.ink} opacity={0.6 * ecl} />
  <You x={1500} y={880} t={t} arms={0.4} />
  <Diver x={330} y={740} s={0.7} t={t} wow />
  <Tag x={1440} y={470} text="NEVER MOVES" s={46} a={pop(t, w('never moves')) * (1 - fade(t, w('Ten minutes'), 0.3))} />
  <Tag x={480} y={470} text="36× THE MOON" s={52} a={pop(t, w('thirty-six')) * (1 - fade(t, w('Ten minutes'), 0.3))} bg={C.gold} />
  <T x={960} y={520} s={170} c={C.gold} a={pop(t, w("It's nine")) * (1 - fade(t, w('blue') - 0.3, 0.3))}>9 SKIES</T>
  {[['BLUE SUNSET', '#3d7bd9', 'blue'], ['FLY WITH ARMS', '#e58a2e', 'fly'], ['READ BY STARLIGHT', '#3a3f55', 'read a book']].map(([txt, col, k], i) =>
    <g key={i} transform={`translate(${430 + i * 530},450) scale(${pop(t, w(k as string))})`} opacity={(pop(t, w(k as string)) > 0 ? 1 : 0) * (1 - fade(t, w('Rewind'), 0.4))}>
      <polygon points="-230,-150 230,-160 240,150 -220,160" fill={col as string} stroke={C.ink} strokeWidth={6} />
      <text x={0} y={18} fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.white} textAnchor="middle" stroke={C.ink} strokeWidth={6} paintOrder="stroke">{txt}</text></g>)}
  <Hud n={5} f={0.19} note="×0.19" />
</g>;
};

const Rules: React.FC<SP> = ({ t, w }) => <g>
  <Sky top="#2f7fd6" bot="#9fd3ff" seed={3} t={t} />
  <Sun x={960} y={300} f={1} t={t} />
  <circle cx={960} cy={300} r={SUN0 + 14} fill="none" stroke={C.white} strokeWidth={4} strokeDasharray="10 8" opacity={fade(t, w('This size'))} />
  <Tag x={960} y={430} text="THE SUN FROM EARTH = 1×" s={46} a={pop(t, w('This size'))} />
  <Ground y0={780} c1="#6fbf5a" c2="#2f7a3a" seed={5} />
  <You x={700} y={860} t={t} />
  {[...Array(9)].map((_, i) => <g key={i} transform={`translate(${560 + i * 100},610) scale(${pop(t, w('nine worlds') + i * 0.12)})`}>
    <Ball x={0} y={0} r={30} col={solid(['#b5b5b5', '#a58f7c', '#e6c27a', '#d0643a', '#e8d25b', '#e69c3c', '#8fe0e0', '#5c8ee6', '#e3d3bd'][i])} n={8} /></g>)}
  <Diver x={1500} y={700} s={0.8} t={t} wow={t > w('wrong')} />
  <Hud n={0} f={1} note="×1" />
</g>;

const Moon: React.FC<SP> = ({ t, w }) => <g>
  <Sky top="#020308" bot="#0b0e18" seed={11} stars={Math.round(80 * fade(t, w('stars at midday')))} t={t} />
  <Sun x={1500} y={240} f={1} t={t} />
  <g transform={`translate(520,330) rotate(${t * 3})`}><Ball x={0} y={0} r={SUN0 * 3.7} col={bands(['#ffffff', '#3d7bd9', '#4aa05a', '#3d7bd9', '#ffffff'])} light={0.8} /></g>
  <Ground y0={760} c1="#b9bcc2" c2="#6d7078" seed={31} amp={70} />
  <You x={1180} y={840} t={t} arms={fade(t, w('Earth.')) * 0.5} />
  <Tag x={1500} y={430} text="BLACK SKY AT NOON" s={44} a={pop(t, w('sky is black'))} />
  <Tag x={520} y={560} text="EARTH 3.7× WIDER" s={44} a={pop(t, w('four times'))} />
  <Tag x={520} y={680} text="NEVER RISES · NEVER SETS" s={36} a={pop(t, w('never rises'))} />
  <Tag x={1500} y={560} text="1 DAY = 29.5 DAYS" s={40} a={pop(t, w('twenty-nine'))} />
  <Hud n={1} f={1} />
</g>;

const Mercury: React.FC<SP> = ({ t, w }) => {
  const two = prog(t, w('rises, stops'), 6); const sy = 330 - 120 * Math.sin(two * Math.PI * 2) * (two > 0 ? 1 : 0);
  const f = lerp(2.1, 3.3, fade(t, w('three times'), 1.2));
  return <g><Sky top="#010205" bot="#141016" seed={13} stars={Math.round(60 * fade(t, w('stars are out')))} t={t} />
    <Sun x={960} y={two > 0 ? sy + 120 : 300} f={f} t={t} />
    <Ground y0={760} c1="#9a8a7c" c2="#4f4339" seed={41} amp={80} />
    {[...Array(8)].map((_, i) => <polygon key={i} points={`${i * 260 + 40},740 ${i * 260 + 120},${700 - 20 * Math.sin(t * 6 + i)} ${i * 260 + 200},740`} fill="#ffb066" opacity={0.25 * fade(t, w('four hundred'))} />)}
    <You x={1450} y={850} t={t} />
    <polygon points="1450,990 1300,1060 1330,1060" fill={C.ink} opacity={0.6 * fade(t, w('shadow'))} />
    <Tag x={500} y={300} text="SUN 3× WIDER" s={48} a={pop(t, w('three times'))} />
    <Tag x={500} y={420} text="10× BRIGHTER" s={44} a={pop(t, w('ten times'))} />
    <Tag x={1420} y={420} text="~430 °C" s={52} a={pop(t, w('four hundred'))} c={C.red} />
    <Tag x={960} y={560} text="1 DAY = 176 EARTH DAYS" s={42} a={pop(t, w('hundred and seventy-six')) * (1 - fade(t, w('Two sunrises'), 0.3))} />
    <Tag x={960} y={560} text="2 SUNRISES!" s={60} a={pop(t, w('Two sunrises'))} bg={C.gold} />
    <Hud n={2} f={Math.round(f * 10) / 10} /></g>;
};

const Venus: React.FC<SP> = ({ t, w }) => <g>
  <Sky top="#c8792a" bot="#f3c46a" seed={17} t={t} />
  {[...Array(14)].map((_, i) => <polygon key={i} points={`${i * 150 - 60 + ((t * 20) % 150)},${120 + (i % 3) * 60} ${i * 150 + 120 + ((t * 20) % 150)},${100 + (i % 3) * 60} ${i * 150 + 60 + ((t * 20) % 150)},${210 + (i % 3) * 60}`} fill="#fbe0a0" opacity={0.35} />)}
  <circle cx={760} cy={240} r={160} fill="#fff4c8" opacity={0.18} />
  <Ground y0={780} c1="#5a4436" c2="#2c211b" seed={51} amp={50} />
  <You x={1300} y={860} t={t} />
  <Tag x={560} y={420} text="NO SUN, JUST A GLOW" s={44} a={pop(t, w('No Sun'))} />
  <Tag x={1400} y={300} text="92× AIR" s={56} a={pop(t, w('ninety times'))} />
  <Tag x={1400} y={420} text="~465 °C" s={56} a={pop(t, w('pizza'))} c={C.red} />
  <Tag x={560} y={560} text="SUN RISES IN THE WEST" s={42} a={pop(t, w('west'))} bg={C.gold} />
  <Tag x={1400} y={560} text="VENERA: ~2 HOURS" s={40} a={pop(t, w('Venera'))} />
  <Hud n={3} f={1.4} note="HIDDEN" />
</g>;

const Mars: React.FC<SP> = ({ t, w }) => {
  const dusk = fade(t, w('evening'), 3); const sy = lerp(250, 640, dusk);
  return <g><Sky top={mix('#c99a6a', '#28334f', dusk)} bot={mix('#e8c493', '#a78763', dusk)} seed={19} stars={Math.round(50 * fade(t, w('look up at night')))} t={t} />
    {dusk > 0.2 && <polygon points={[...Array(16)].map((_, i) => { const a = i / 16 * Math.PI * 2; const r = (i % 2 ? 190 : 240) * dusk; return `${1300 + Math.cos(a) * r},${sy + Math.sin(a) * r * 0.7}`; }).join(' ')} fill="#5aa0ff" opacity={0.55 * dusk} />}
    <Sun x={1300} y={sy} f={0.66} t={t} glow="#cfe4ff" />
    <Ground y0={760} c1="#c2643a" c2="#6b2d18" seed={61} amp={90} />
    <You x={620} y={850} t={t} />
    {t > w('Phobos') && <Ball x={lerp(1800, 120, prog(t, w('Phobos'), 9))} y={200} r={10} col={solid('#8a7d72')} n={6} />}
    <circle cx={1650} cy={560} r={5} fill="#bfe1ff" opacity={fade(t, w('tiny bright dot'))} />
    <Tag x={1650} y={480} text="EARTH" s={34} a={pop(t, w('tiny bright dot'))} />
    <Tag x={470} y={330} text="SUN ⅔ WIDTH" s={46} a={pop(t, w('two thirds'))} />
    <Tag x={520} y={450} text="BUTTERSCOTCH SKY" s={44} a={pop(t, w('butterscotch')) * (1 - fade(t, w('evening'), 0.4))} />
    <Tag x={1250} y={330} text="BLUE SUNSET · CURIOSITY 2015" s={42} a={pop(t, w('2015'))} bg="#cfe4ff" />
    <Tag x={600} y={560} text="PHOBOS: 2× A DAY, FROM THE WEST" s={34} a={pop(t, w('Phobos'))} />
    <Hud n={4} f={0.66} note="×0.66" /></g>;
};

const Io: React.FC<SP> = ({ t, w }) => {
  const ecl = fade(t, w('shadow'), 0.8) * (1 - fade(t, w('Under your feet'), 0.8));
  return <g><IoArt t={t} jy={lerp(-260, 120, fade(t, 0.5, 2.5))} ecl={ecl} />
    {[...Array(3)].map((_, i) => { const p = fade(t, w('four hundred') + i * 0.5, 1.5); const x = 360 + i * 600;
      return <g key={i} opacity={p}><polygon points={`${x - 30},790 ${x},${790 - 260 * p} ${x + 30},790`} fill="#ff8a2a" /><polygon points={`${x - 160 * p},${790 - 240 * p} ${x},${790 - 330 * p} ${x + 160 * p},${790 - 240 * p} ${x},${790 - 270 * p}`} fill="#f3e2a0" opacity={0.7} /></g>; })}
    <rect width={W} height={H} fill={C.ink} opacity={0.6 * ecl} />
    <You x={1500} y={880} t={t} arms={0.4} />
    <Tag x={480} y={470} text="JUPITER: 36× THE MOON" s={46} a={pop(t, w('thirty-six'))} />
    <Tag x={1440} y={470} text="NEVER MOVES" s={46} a={pop(t, w('never moves'))} />
    <Tag x={960} y={600} text="SUN GOES OUT ~2 H" s={44} a={pop(t, w('shadow')) * (1 - fade(t, w('Under your feet'), 0.3))} bg={C.gold} />
    <Tag x={960} y={600} text="~400 ACTIVE VOLCANOES" s={44} a={pop(t, w('four hundred')) * (1 - fade(t, w('radiation'), 0.3))} c={C.red} />
    <Tag x={960} y={600} text="DEADLY RADIATION" s={48} a={pop(t, w('radiation'))} bg={C.gold} />
    <Hud n={5} f={0.19} note="×0.19" /></g>;
};

const Titan: React.FC<SP> = ({ t, w }) => {
  const fly = fade(t, w('Strap wings'), 0.8); const yy = 840 - 330 * fade(t, w('you could fly'), 1.5) + Math.sin(t * 3) * 14 * fly;
  return <g><Sky top="#b8641f" bot="#f0b25c" seed={29} t={t} />
    {[...Array(10)].map((_, i) => <polygon key={i} points={`${i * 220 - 100 + ((t * 10) % 220)},${140 + (i % 4) * 70} ${i * 220 + 160 + ((t * 10) % 220)},${120 + (i % 4) * 70} ${i * 220 + 60 + ((t * 10) % 220)},${190 + (i % 4) * 70}`} fill="#ffcf8a" opacity={0.3} />)}
    <circle cx={1400} cy={230} r={46} fill="#ffe2a8" opacity={0.45} /><circle cx={1400} cy={230} r={6} fill="#fff2cc" opacity={0.8} />
    <Ground y0={800} c1="#8a4f22" c2="#4a2812" seed={81} amp={50} />
    <polygon points="200,850 760,830 820,900 260,930" fill="#213a5c" opacity={fade(t, w('lakes'))} />
    {[...Array(12)].map((_, i) => <line key={i} x1={rnd(i) * W} y1={((rnd(i + 3) * 700 + t * 90) % 800)} x2={rnd(i) * W - 4} y2={((rnd(i + 3) * 700 + t * 90) % 800) + 26} stroke="#2a4a74" strokeWidth={8} strokeLinecap="round" opacity={0.6 * fade(t, w('rains'))} />)}
    <You x={960} y={yy} t={t} wings={fly} arms={fly} />
    <Tag x={480} y={330} text="1.5× AIR" s={56} a={pop(t, w('one and a half'))} />
    <Tag x={480} y={450} text="1/7 GRAVITY" s={56} a={pop(t, w('seventh'))} />
    <T x={1400} y={420} s={110} c={C.gold} a={pop(t, w('you could fly'))}>FLY!</T>
    <Tag x={1400} y={560} text="SATURN IS HIDDEN" s={40} a={pop(t, w('even Saturn')) * (1 - fade(t, w('Sun is a dim'), 0.3))} />
    <Tag x={490} y={590} text="METHANE LAKES + RAIN" s={40} a={pop(t, w('Liquid methane'))} />
    <Tag x={1400} y={560} text="HUYGENS 2005" s={44} a={pop(t, w('Huygens'))} bg={C.gold} />
    <Hud n={6} f={0.1} note="×0.1" /></g>;
};

const Clouds: React.FC<{ t: number; c1: string; c2: string; speed?: number; y0?: number }> = ({ t, c1, c2, speed = 20, y0 = 740 }) => <g>
  {[...Array(3)].map((_, row) => <g key={row}>{[...Array(9)].map((_, i) => { const x = ((i * 260 + t * speed * (row + 1)) % (W + 400)) - 200; const y = y0 + row * 90;
    return <polygon key={i} points={`${x},${y + 60} ${x + 120},${y - 20 - rnd(i + row) * 40} ${x + 260},${y + 50} ${x + 200},${y + 120} ${x + 40},${y + 120}`} fill={mix(c1, c2, row * 0.35 + rnd(i) * 0.2)} />; })}</g>)}
  <rect x={0} y={y0 + 200} width={W} height={H} fill={c2} /></g>;

const Balloon: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => <g transform={`translate(${x},${y})`}>
  <polygon points="0,-420 120,-360 150,-250 100,-150 30,-110 -30,-110 -100,-150 -150,-250 -120,-360" fill={C.red} /><polygon points="0,-420 120,-360 150,-250 0,-260" fill="#ff8a80" />
  <line x1={-30} y1={-110} x2={-50} y2={-30} stroke={C.ink} strokeWidth={4} /><line x1={30} y1={-110} x2={50} y2={-30} stroke={C.ink} strokeWidth={4} />
  <polygon points="-70,-30 70,-30 60,40 -60,40" fill="#8a5a3c" />
  <g transform="translate(0,-10) scale(0.55)"><You x={0} y={0} t={t} /></g></g>;

const Uranus: React.FC<SP> = ({ t, w }) => <g>
  <Sky top="#4aa6b8" bot="#aee8e0" seed={37} t={t} />
  <Sun x={1350} y={230} f={0.052} t={t} />
  <Clouds t={t} c1="#c9f2ee" c2="#6cc2c6" />
  <Balloon x={700} y={700 + Math.sin(t) * 10} t={t} />
  <Tag x={1350} y={360} text="SUN 1/19 WIDTH" s={44} a={pop(t, w('nineteen'))} />
  <Tag x={1350} y={480} text="1,000+ FULL MOONS" s={44} a={pop(t, w('thousand full'))} />
  <Tag x={420} y={200} text="METHANE EATS RED" s={40} a={pop(t, w('Methane')) * (1 - fade(t, w('seasons'), 0.3))} />
  <Tag x={1250} y={620} text="~ −200 °C" s={50} a={pop(t, w('minus two hundred')) * (1 - fade(t, w('seasons'), 0.3))} c="#2f6f9a" />
  <Tag x={1250} y={620} text="42 YEARS OF DAY" s={52} a={pop(t, w('forty-two years'))} bg={C.gold} />
  <Hud n={7} f={0.052} note="×0.05" />
</g>;

const Neptune: React.FC<SP> = ({ t, w }) => <g>
  <Sky top="#3d78c9" bot="#9cc9ef" seed={41} t={t} />
  <Sun x={1350} y={230} f={0.033} t={t} />
  <Ball x={420} y={250} r={22} col={solid('#d9cfc5')} n={8} />
  <Tag x={420} y={320} text="TRITON ↺" s={30} a={pop(t, w('Triton'))} />
  {[...Array(10)].map((_, i) => <polygon key={i} points={`${((i * 300 + t * 900) % (W + 600)) - 300},${180 + i * 50} ${((i * 300 + t * 900) % (W + 600)) - 40},${170 + i * 50} ${((i * 300 + t * 900) % (W + 600)) - 140},${195 + i * 50}`} fill={C.white} opacity={0.5 * fade(t, w('wind'))} />)}
  <Clouds t={t} c1="#bfe0ff" c2="#4f86c9" speed={160} />
  <Balloon x={760 + Math.sin(t * 4) * 50 * fade(t, w('leaf'))} y={690 + Math.cos(t * 5) * 30 * fade(t, w('leaf'))} t={t} />
  <Tag x={1350} y={360} text="SUN 1/30 WIDTH" s={44} a={pop(t, w('thirty times'))} />
  <Tag x={1350} y={480} text="STILL 400 FULL MOONS" s={42} a={pop(t, w('four hundred'))} />
  <Tag x={1350} y={600} text="WIND 2,000 KM/H" s={46} a={pop(t, w('two thousand'))} bg={C.gold} />
  <T x={760} y={140} s={90} c={C.white} a={pop(t, w('deep, deep blue'))}>DEEP BLUE?</T>
  <Hud n={8} f={0.033} note="×0.03" />
</g>;

const Pluto: React.FC<SP> = ({ t, w }) => <g>
  <PlutoArt t={t} />
  <g transform="translate(1380,560)" opacity={fade(t, w('read a book'))}><polygon points="-70,-50 0,-40 70,-50 70,40 0,50 -70,40" fill={C.cream} stroke={C.ink} strokeWidth={4} /><line x1={0} y1={-40} x2={0} y2={50} stroke={C.ink} strokeWidth={3} /></g>
  <Tag x={1380} y={440} text="PLUTO TIME" s={50} a={pop(t, w('Pluto time'))} bg={C.gold} />
  <Tag x={960} y={150} text="BLUE HAZE · NEW HORIZONS 2015" s={40} a={pop(t, w('New Horizons'))} />
  <Tag x={430} y={640} text="CHARON 7× · NEVER SETS" s={40} a={pop(t, w('Charon'))} />
  <Tag x={1380} y={680} text="~ −230 °C" s={50} a={pop(t, w('two hundred and thirty')) * (1 - fade(t, w('read a book'), 0.3))} c="#2f6f9a" />
  <Hud n={9} f={0.028} note="×0.03" />
</g>;

const Versions: React.FC<SP> = ({ t, w }) => {
  const v2 = fade(t, w('Version two'), 0.6);
  return <g><Sky top="#0a0f1e" bot="#1b2440" seed={47} stars={70} t={t} />
    <polygon points={`0,0 ${lerp(W, 960, v2)},0 ${lerp(W, 940, v2)},${H} 0,${H}`} fill="#0e1630" opacity={0.6} />
    <g transform={`translate(${lerp(560, 480, v2)},0)`}>
      <T x={0} y={150} s={60} c={C.gold}>V1 · VOYAGER 2</T><T x={0} y={215} s={38}>1986 · 1989</T>
      <Ball x={-170} y={470} r={150} col={solid('#9fd9d6')} light={0.7} /><Ball x={170} y={470} r={150} col={solid('#1f4fd6')} light={0.7} />
      <T x={-170} y={690} s={36}>URANUS</T><T x={170} y={690} s={36}>NEPTUNE</T></g>
    <g opacity={v2} transform="translate(1440,0)">
      <T x={0} y={150} s={60} c={C.mint}>V2 · OXFORD 2024</T><T x={0} y={215} s={38}>IRWIN ET AL. · HUBBLE + VLT</T>
      <Ball x={-170} y={470} r={150} col={solid('#a8dcd6')} light={0.7} /><Ball x={170} y={470} r={150} col={solid('#93cbdc')} light={0.7} />
      <T x={-170} y={690} s={36}>URANUS</T><T x={170} y={690} s={36}>NEPTUNE</T></g>
    <Tag x={1440} y={810} text="ALMOST THE SAME COLOR" s={44} a={pop(t, w('same color'))} bg={C.mint} />
    <Tag x={480} y={810} text="PICTURES BOOSTED" s={44} a={pop(t, w('boosted'))} bg={C.gold} />
    <Diver x={960} y={820} s={0.7} t={t} wow={t > w('boosted')} /></g>;
};

const End: React.FC<SP> = ({ t, w }) => {
  const ab = fade(t, w('your pick'), 0.5);
  const recap: [string, string, string][] = [['#05070a', '#9a9aa3', 'MOON'], ['#05070a', '#9a8a7c', 'MERCURY'], ['#c8792a', '#5a4436', 'VENUS'], ['#3a4a7a', '#c2643a', 'MARS'], ['#05070a', '#e7cf4a', 'IO'], ['#b8641f', '#8a4f22', 'TITAN'], ['#4aa6b8', '#c9f2ee', 'URANUS'], ['#3d78c9', '#bfe0ff', 'NEPTUNE'], ['#05070f', '#efe3cf', 'PLUTO']];
  return <g><Sky top="#2f7fd6" bot="#9fd3ff" seed={53} t={t} />
    <Ground y0={820} c1="#6fbf5a" c2="#2f7a3a" seed={5} />
    <g opacity={1 - ab}>{recap.map(([sky, gr, name], i) => { const x = 230 + (i % 5) * 365, y = 230 + Math.floor(i / 5) * 330; const a = pop(t, 0.6 + i * 0.9);
      return <g key={i} transform={`translate(${x + (i >= 5 ? 180 : 0)},${y}) scale(${a})`} opacity={a > 0 ? 1 : 0}>
        <polygon points="-160,-120 160,-128 168,120 -152,128" fill={sky} stroke={C.ink} strokeWidth={6} /><polygon points="-152,40 -40,10 60,30 168,0 168,120 -152,128" fill={gr} />
        <text x={0} y={-60} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.white} textAnchor="middle" stroke={C.ink} strokeWidth={5} paintOrder="stroke">{name}</text></g>; })}</g>
    <T x={960} y={200} s={70} c={C.gold} a={pop(t, w('Ours')) * (1 - ab)}>ONLY EARTH: BLUE + AIR</T>
    {[0, 1].map((i) => { const a = pop(t, w('your pick') + 0.3 + i * 0.4); const x = i ? 1360 : 560;
      return <g key={i} transform={`translate(${x},500) scale(${a})`} opacity={a > 0 ? 1 : 0}>
        <polygon points="-330,-300 330,-310 340,300 -320,310" fill={i ? '#e89a45' : '#0a0c14'} stroke={C.ink} strokeWidth={8} />
        {i ? <g><You x={0} y={60} s={0.75} wings={1} arms={1} t={t} /></g> : <g><Ball x={0} y={-60} r={190} col={JUP} light={0.7} /><polygon points="-320,200 -100,150 120,190 340,160 340,300 -320,310" fill="#e7cf4a" /></g>}
        <text x={0} y={-220} fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.gold} textAnchor="middle" stroke={C.ink} strokeWidth={12} paintOrder="stroke">{i ? 'B' : 'A'}</text>
        <text x={0} y={270} fontFamily={FONT} fontWeight={900} fontSize={42} fill={C.white} textAnchor="middle" stroke={C.ink} strokeWidth={6} paintOrder="stroke">{i ? 'FLY ON TITAN' : 'JUPITER OVER IO'}</text></g>; })}
    <T x={960} y={110} s={80} c={C.gold} a={pop(t, w('your pick'))}>YOUR PICK?</T></g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, moon: Moon, mercury: Mercury, venus: Venus, mars: Mars, io: Io, titan: Titan, uranus: Uranus, neptune: Neptune, pluto: Pluto, versions: Versions, end: End };

// FACET SHATTER: a mesh of dark triangles collapses in a diagonal wave; chapter title in the middle
const SceneView: React.FC<{ comp: React.FC<SP>; w: SP['w']; dur: number; first: boolean; title: string }> = ({ comp: Comp, w, dur, first, title }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const cam = 1 + 0.03 * Math.sin(t * 0.1); const cols = 12, rows = 7, cw = W / cols, ch = H / rows;
  const tris: React.ReactNode[] = [];
  if (!first && t < 1.4) for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) [0, 1].forEach((k) => {
    const d = (i + j) / (cols + rows) * 0.6 + rnd(i * 9 + j * 4 + k) * 0.15; const s = 1 - ease(prog(t, 0.55 + d, 0.4)); if (s <= 0) return;
    const pts = k ? [[i * cw, j * ch], [(i + 1) * cw, j * ch], [(i + 1) * cw, (j + 1) * ch]] : [[i * cw, j * ch], [(i + 1) * cw, (j + 1) * ch], [i * cw, (j + 1) * ch]];
    const cx = (pts[0][0] + pts[1][0] + pts[2][0]) / 3, cy = (pts[0][1] + pts[1][1] + pts[2][1]) / 3;
    tris.push(<polygon key={`${i}_${j}_${k}`} points={pts.map((p) => p.join(',')).join(' ')} fill={mix('#0e1420', '#1d2840', rnd(i + j * 3 + k))} stroke="#0e1420" strokeWidth={1} transform={`translate(${cx},${cy}) scale(${s * 1.02}) translate(${-cx},${-cy})`} />); });
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <g transform={`translate(${W / 2},${H / 2}) scale(${cam}) translate(${-W / 2},${-H / 2})`}><Comp t={t} w={w} dur={dur} /></g>
    {tris}
    {!first && t < 1.1 && <T x={960} y={570} s={120} c={C.gold} a={1 - fade(t, 0.65, 0.4)}>{title.toUpperCase()}</T>}
  </svg></AbsoluteFill>;
};

export const Skies: React.FC<SkiesProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.ink }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key];
      const w = (word: string, n = 0) => { const hits = sc.sents.filter((s) => s.text.toLowerCase().includes(word.toLowerCase())); return hits[n] ? hits[n].start : 9999; };
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}>
        <SceneView comp={Comp} w={w} dur={sc.dur} first={i === 0} title={sc.title} /></Sequence>; })}
    <Captions words={words} hot={/\d|MOON|MERCURY|VENUS|MARS|JUPITER|^IO$|TITAN|SATURN|URANUS|NEPTUNE|PLUTO|CHARON|EARTH|SUN|BLUE|BLACK|ORANGE|FLY|NINE|THIRTY|FORTY|HUNDRED|THOUSAND|TIMES|NEVER|^A$|^B$/} accent={C.gold} bottom={70} size={62} />
  </AbsoluteFill>;
};

// thumbnail art: you (small) under a GIANT bright Jupiter filling the sky over Io's yellow ground; Sun tiny; diver shocked.
// Left side kept for the hero text, bottom-right calm.
export const SkiesThumbArt: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Sky top="#04050b" bot="#141026" seed={61} stars={50} t={0} />
  <Ball x={1240} y={360} r={620} col={bands(['#e9c9a0', '#fff1d6', '#d98a52', '#fff3dc', '#e8a66a', '#fff0d0', '#cf7c48', '#fbe6c6'])} light={0.75} n={22} />
  <ellipse cx={1460} cy={620} rx={120} ry={60} fill="#e0573a" />
  <Ground y0={880} c1="#ffe14d" c2="#c47a1c" seed={71} amp={50} />
  <You x={980} y={960} s={0.8} arms={0.6} t={0} />
  <Diver x={1700} y={900} s={0.75} t={0} wow /></svg></AbsoluteFill>;
