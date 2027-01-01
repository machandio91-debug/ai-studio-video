import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Science Wonders: planets hung at the Moon's distance. One true scale: 24 px = 1 degree of sky. Look: dusk screen print (few inks + halftone dots).
const INK = '#1b1238', CREAM = '#ffe9c4', ACC = '#ffd27a', CORAL = '#ff8f6b';
const PX = 940 / 273550;                       // px per km at the Moon's distance
const MOON = (3474 * PX) / 2;                  // radius of the Moon in px (about 6)
const ease = (x: number) => x * x * (3 - 2 * x);

const Sky: React.FC<{ t: number; glow?: number }> = ({ t, glow = 1 }) => <>
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#20164a" /><stop offset="0.45" stopColor="#5a2f78" /><stop offset="0.72" stopColor="#d65f76" /><stop offset="0.84" stopColor="#ffb07a" /></linearGradient>
    <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="7" cy="7" r="2.6" fill={INK} /></pattern>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="0.6" stopColor="#000" /></linearGradient><mask id="top"><rect width="1080" height="1920" fill="url(#fade)" /></mask>
  </defs>
  <rect x={-20} y={-20} width={1120} height={1960} fill="url(#sky)" /><rect width={1080} height={1920} fill="url(#dots)" mask="url(#top)" opacity={0.35 * glow} />
  {[...Array(46)].map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={rand(i + 90) * 1000} r={1.5 + rand(i + 7) * 2.6} fill={CREAM} opacity={0.35 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))} />)}
</>;
const Town: React.FC<{ t: number; wave?: boolean }> = ({ t, wave }) => <g>
  <path d="M-20 1470 C120 1380 260 1430 400 1400 C560 1360 700 1440 860 1390 C960 1365 1040 1390 1100 1380 V1940 H-20 Z" fill="#6d2c66" />
  <g fill="#35184f">{[[30, 1390, 90], [130, 1350, 70], [215, 1410, 110], [690, 1400, 90], [790, 1340, 74], [875, 1390, 120], [1005, 1350, 90]].map(([x, y, w], i) => <g key={i}><rect x={x} y={y} width={w} height={600} /><path d={`M${x - 8} ${y} L${x + w / 2} ${y - 46} L${x + w + 8} ${y} Z`} />
    {[0, 1].map((k) => <rect key={k} x={x + 16 + k * (w - 50)} y={y + 26} width={18} height={24} fill={ACC} opacity={0.55 + 0.35 * Math.sin(t * 2 + i * 3 + k)} />)}</g>)}</g>
  <path d="M-20 1500 C250 1440 420 1452 540 1452 C700 1452 860 1450 1100 1505 V1940 H-20 Z" fill={INK} />
  <g transform="translate(540 1452)" fill={INK} stroke={INK} strokeLinecap="round"><circle cy={-128} r={21} stroke="none" /><path d="M-22 -98 H22 L16 -40 H-16 Z" strokeWidth={6} /><path d="M-9 -40 V0 M9 -40 V0" strokeWidth={13} />
    <path d={wave ? `M20 -92 L${46 + 7 * Math.sin(t * 9)} -142 M-20 -92 L-40 -58` : 'M20 -92 L40 -58 M-20 -92 L-40 -58'} strokeWidth={11} /></g></g>;

const Ball: React.FC<{ id: string; r: number; c: [string, string, string]; bands?: [number, number, string][]; children?: React.ReactNode }> = ({ id, r, c, bands = [], children }) => <g>
  <defs><radialGradient id={`b${id}`} cx="0.36" cy="0.32" r="0.8"><stop offset="0" stopColor={c[0]} /><stop offset="0.6" stopColor={c[1]} /><stop offset="1" stopColor={c[2]} /></radialGradient><clipPath id={`c${id}`}><circle r={r} /></clipPath>
    <radialGradient id={`s${id}`} cx="0.36" cy="0.32" r="0.8"><stop offset="0.55" stopColor="#fff" stopOpacity={0} /><stop offset="1" stopColor={INK} stopOpacity={0.5} /></radialGradient></defs>
  <circle r={r} fill={`url(#b${id})`} /><g clipPath={`url(#c${id})`}>{bands.map(([y, h, f], i) => <path key={i} d={`M${-r} ${y * r} Q0 ${(y + 0.09) * r} ${r} ${y * r} V${(y + h) * r} Q0 ${(y + h + 0.09) * r} ${-r} ${(y + h) * r} Z`} fill={f} />)}{children}<circle r={r} fill={`url(#s${id})`} /></g></g>;
const R = (km: number) => km * PX;
const ring = (half: 0 | 1, k: number) => [[65, 90, '#a98a8a', 0.5], [92, 104, '#ffe3b0', 0.95], [104, 117.5, '#f7c98c', 0.95], [122, 133, '#e8b98a', 0.9], [134, 136.7, '#ffe3b0', 0.8]].map(([a, b, c, o], i) => {
  const r = R(((a as number) + (b as number)) / 2 * 1000) * k, w = R(((b as number) - (a as number)) * 1000) * k, q = 0.3;
  // squashed ring: fill between two ellipses, front or back half
  const e = (x: number, d: number) => `A${x} ${x * q} 0 0 ${d} ${d === half ? x : -x} 0`;
  const o1 = r + w / 2, i1 = r - w / 2;
  return <path key={i} d={`M${-o1} 0 A${o1} ${o1 * q} 0 0 ${half ? 0 : 1} ${o1} 0 L${i1} 0 A${i1} ${i1 * q} 0 0 ${half ? 1 : 0} ${-i1} 0 Z`} fill={c as string} opacity={o as number} data-e={e.length} />;
});
export const Saturn: React.FC<{ x: number; y: number; k?: number; rot?: number; id?: string; t?: number }> = ({ x, y, k = 1, rot = -14, id = 'sat', t = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>{ring(0, k)}
    <Ball id={id} r={R(60268) * k} c={['#fff2cf', '#f3c887', '#c8796a']} bands={[[-0.72, 0.16, 'rgba(214,140,110,0.35)'], [-0.42, 0.1, 'rgba(255,245,215,0.5)'], [-0.2, 0.2, 'rgba(214,140,110,0.3)'], [0.18, 0.1, 'rgba(255,245,215,0.4)'], [0.42, 0.24, 'rgba(190,110,105,0.3)']]}>
      {[0, 1, 2].map((i) => <ellipse key={i} cx={(((t * 34 + i * 150) % 520) - 260) * k} cy={(-60 + i * 62) * k} rx={34 * k} ry={6 * k} fill="#fff6dc" opacity={0.55} />)}</Ball>{ring(1, k)}</g>);
const Jup: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => <g transform={`translate(${x} ${y}) rotate(-5)`}>
  <Ball id="jup" r={R(69910)} c={['#fff3dc', '#f2c39a', '#b8666a']} bands={[[-0.74, 0.14, 'rgba(183,94,84,0.5)'], [-0.42, 0.2, 'rgba(183,84,70,0.75)'], [-0.12, 0.16, 'rgba(255,248,230,0.7)'], [0.14, 0.22, 'rgba(190,92,74,0.75)'], [0.56, 0.1, 'rgba(183,94,84,0.45)']]}>
    <g transform={`translate(${30 + t * 5} 92)`}><ellipse rx={37} ry={21} fill="#fff0d8" /><ellipse rx={R(7100)} ry={15} fill="#d9402f" /><ellipse rx={13} ry={7} fill="#f0705a" /></g></Ball></g>;
const Mn: React.FC<{ x: number; y: number; k?: number; id?: string }> = ({ x, y, k = 1, id = 'mn' }) => <g transform={`translate(${x} ${y}) scale(${k})`}><circle r={MOON} fill="#fffaf0" /><circle cx={-1.6} cy={-1.2} r={1.5} fill="#cfc6cf" /><circle cx={1.9} cy={1.6} r={1.9} fill="#d8cfd6" /><circle cx={1.4} cy={-2.8} r={0.9} fill="#cfc6cf" data-id={id} /></g>;
const Lab: React.FC<{ x: number; y: number; o?: number; size?: number; c?: string; children: React.ReactNode }> = ({ x, y, o = 1, size = 46, c = '#fff', children }) =>
  <text x={x} y={y} opacity={o} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={size} fill={c} stroke={INK} strokeWidth={size / 4.4} strokeLinejoin="round" paintOrder="stroke">{children}</text>;
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{children}</svg>;
// camera: zoom z around the sky point (540, 830)
const Cam: React.FC<{ z: number; children: React.ReactNode }> = ({ z, children }) => <g transform={`translate(540 830) scale(${z}) translate(-540 -830)`}>{children}</g>;
const Hand: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y})`} fill="#f2b28c" stroke={INK} strokeWidth={2.4} strokeLinejoin="round">
  <path d="M-10 -2 C-10 -16 10 -16 10 -2 L12 60 C40 56 74 62 78 84 C82 130 74 170 60 200 H-2 C-16 160 -14 120 -12 80 Z" /><path d="M14 66 C14 100 22 104 30 96 M36 64 C36 100 44 104 52 96 M58 68 C58 100 66 104 74 94" fill="none" /><path d="M-6 -3 C-6 -12 6 -12 6 -3 V5 H-6 Z" fill="#ffd9c0" strokeWidth={1.4} /></g>;

export const SaturnSky: React.FC<{ t: number; rise?: number; wave?: boolean; row?: number }> = ({ t, rise = 0, wave, row }) => <><Sky t={t} /><Saturn x={540} y={830 + rise} t={t} />
  {row !== undefined ? <g>{[...Array(Math.round(78 * row))].map((_, i) => <Mn key={i} x={76 + i * 11.94} y={1120} />)}</g> : null}<Town t={t} wave={wave} /></>;

const Hook: React.FC<SceneProps> = ({ dur }) => { const t = useT(), p = ramp(t, 0, 1.5), q = 1 - (1 - p) * (1 - p); return <AbsoluteFill>
  <Svg><SaturnSky t={t} rise={330 * (1 - q)} /></Svg><Title text="What if Saturn was our Moon?" t={1} size={96} color={ACC} /></AbsoluteFill>; };
const MoonSc: React.FC<SceneProps> = ({ dur }) => { const t = useT(), z = 1 + 6 * ease(ramp(t, 0.05, 0.75)), h = ease(ramp(t, 0.9, 1.5)) * (1 - 0.9 * ease(ramp(t, dur - 0.55, dur - 0.1))); return <AbsoluteFill>
  <Svg><Sky t={t} /><Cam z={z}><circle cx={540} cy={830} r={MOON + 9} fill="#fffaf0" opacity={0.16} /><Mn x={540} y={830} /><Hand x={540 + 62 * (1 - h)} y={828 + 16 * (1 - h)} /></Cam>{z < 2 ? <g opacity={2 - z}><Town t={t} /></g> : null}</Svg>
  <Title text="Our real Moon" t={t} size={100} /></AbsoluteFill>; };
const Mars: React.FC<SceneProps> = () => { const t = useT(), p = ease(ramp(t, 0, 0.4)); return <AbsoluteFill>
  <Svg><Sky t={t} /><Cam z={7 + 7 * p}><Mn x={540 - 20 * p} y={830} /><g transform={`translate(${551} 830) scale(${p})`}><Ball id="mars" r={R(3390)} c={['#ffb98a', '#e0633f', '#8f2f35']} bands={[[-1, 0.13, '#fff'], [0.1, 0.3, 'rgba(120,40,45,0.35)']]} /></g></Cam>
    <Lab x={260} y={985} o={p} size={44}>Moon</Lab></Svg><Title text="Mars: 2x as wide" t={t} size={100} color={CORAL} /></AbsoluteFill>; };
const Nep: React.FC<SceneProps> = () => { const t = useT(), p = ease(ramp(t, 0, 0.45)), z = 14 - 11 * p; return <AbsoluteFill>
  <Svg><Sky t={t} /><Cam z={z}><Mn x={413} y={830} /><g transform={`translate(${560} 830) scale(${p})`}><Ball id="nep" r={R(24622)} c={['#bfe9ff', '#4f8fe8', '#253a9b']} bands={[[-0.5, 0.1, 'rgba(255,255,255,0.35)'], [0.05, 0.16, 'rgba(25,45,140,0.35)'], [0.5, 0.08, 'rgba(255,255,255,0.3)']]}><ellipse cx={-22} cy={22} rx={17} ry={7} fill="#22358f" opacity={0.7} /></Ball></g></Cam>
    <Lab x={165} y={930} o={p} size={40}>Moon</Lab></Svg><Title text="Neptune: 14x" t={t} size={110} color="#9fd8ff" /></AbsoluteFill>; };
const JupSc: React.FC<SceneProps> = ({ s }) => { const t = useT(), p = ease(ramp(t, 0, 0.5)), b = s(1), f = ease(ramp(t, b, b + 0.5)), z = 1 + 3.6 * f; return <AbsoluteFill>
  <Svg><Sky t={t} /><g transform={`translate(${560 - 40 * f} ${830}) scale(${z}) translate(${-560 - 70 * f} ${-830 - 95 * f})`}><Mn x={270} y={830} /><g transform={`translate(560 830) scale(${0.35 + 0.65 * p}) translate(-560 -830)`}><Jup x={560} y={830} t={t} /></g>
    {f > 0 ? <rect x={560 + 4 + t * 5} y={830 + 117} width={60} height={22} rx={8} fill={INK} opacity={ramp(t, b + 0.7, b + 0.9)} /> : null}{f > 0 ? [0, 1, 2, 3].map((i) => { const o = ramp(t, b + 0.9 + i * 0.28, b + 1.05 + i * 0.28); return <g key={i} opacity={o}><Mn x={560 + 30 + t * 5 - 18 + i * 12.2 + 6} y={830 + 128} /></g>; }) : null}</g>
    {f > 0 ? <rect width={1080} height={430} fill={INK} opacity={0.86 * f} /> : null}{f < 0.3 ? <><Lab x={225} y={885} size={38} o={p * (1 - f * 3)}>Moon</Lab><g opacity={1 - f * 3}><Town t={t} /></g></> : null}</Svg>
  <Title text={t < b ? 'Jupiter: 40x' : 'This storm: 4 Moons wide'} t={t} at={t < b ? 0 : b} size={t < b ? 110 : 96} color={t < b ? ACC : '#fff'} /></AbsoluteFill>; };
const Sat: React.FC<SceneProps> = ({ s }) => { const t = useT(), b = s(1), p = ease(ramp(t, 0, 0.9)); return <AbsoluteFill>
  <Svg><Sky t={t} /><Saturn x={540} y={1240 - 410 * p} t={t} /><g>{[...Array(Math.round(78 * ramp(t, b - 0.1, b + 1.3)))].map((_, i) => <Mn key={i} x={76 + i * 11.94} y={1125} />)}</g><Lab x={540} y={1200} o={ramp(t, b + 1.2, b + 1.5)} size={42}>79 Moons in a row</Lab><Town t={t} /></Svg>
  <Title text={t < b ? "And Saturn?" : "Saturn: almost 80x"} t={t} at={t < b ? 0 : b} size={t < b ? 110 : 100} color={ACC} /></AbsoluteFill>; };
export const Orbit: React.FC<{ t: number; x?: number; y?: number }> = ({ t, x = 540, y = 850 }) => { const a = t * 1.5 + 2.2, ex = x + 440 * Math.cos(a), ey = y + 190 * Math.sin(a), front = Math.sin(a) > 0;
  const earth = <g transform={`translate(${ex} ${ey}) scale(${1 + 0.18 * Math.sin(a)})`}><circle r={46} fill="#2f7fd6" /><path d="M-34 -18 C-16 -40 8 -36 4 -18 C0 -2 -22 2 -34 -18 Z M6 8 C24 -4 40 4 34 22 C22 38 8 30 6 8 Z" fill="#8ed081" /><circle r={46} fill="none" stroke="#dff2ff" strokeWidth={5} opacity={0.8} /></g>;
  return <g><ellipse cx={x} cy={y} rx={440} ry={190} fill="none" stroke={CREAM} strokeWidth={5} strokeDasharray="4 18" strokeLinecap="round" opacity={0.8} />{front ? null : earth}<Saturn x={x} y={y} k={0.62} id="so" t={t} />{front ? earth : null}</g>; };
const Twist: React.FC<SceneProps> = ({ s, dur }) => { const t = useT(), b = s(1), c = s(2), end = dur - 2.35; // the last seconds return to the first picture
  if (t >= end) return <AbsoluteFill><Svg><SaturnSky t={t} wave row={undefined} /></Svg><Title text="We would be ITS moon" t={t} at={end - 1} size={96} color={ACC} /></AbsoluteFill>;
  return <AbsoluteFill><Svg><rect width={1080} height={1920} fill="#1a1140" /><rect width={1080} height={1920} fill="url(#dots)" opacity={0.3} /><Sky t={t} glow={0} /><rect width={1080} height={1920} fill="#160e38" opacity={0.86} /><Orbit t={t} />
    {t < b ? <><Lab x={540} y={1180} size={54}>1 Saturn = 95 Earths</Lab><Lab x={540} y={1240} size={34} c={CREAM}>in mass</Lab></> : null}<Lab x={540} y={1400} size={30} c={CREAM} o={0.85}>Distance not to scale here</Lab></Svg>
    <Title text={t < b ? '95x heavier than Earth' : t < c ? 'Not our moon...' : 'We would be ITS moon'} t={t} at={t < b ? 0 : t < c ? b : c} size={96} color={t < c ? '#fff' : ACC} /></AbsoluteFill>; };

export const SaturnMoon: React.FC<ReelProps> = (p) => <Reel {...p} scenes={{ hook: Hook, moon: MoonSc, mars: Mars, neptune: Nep, jupiter: JupSc, saturn: Sat, twist: Twist }} accent={ACC} page="Science Wonders" bg="#20164a" ctaTop={1100}
  hot={/saturn|moon|mars|neptune|jupiter|eighty|forty|fourteen|ninety/i} />;
