import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Science Wonders: sunsets on four worlds. Flat gradient skies, one sinking Sun, a small traveller. Sun size shrinks with distance (not to exact scale).
const ACC = '#ffc46b';
export type World = 'earth' | 'mars' | 'titan' | 'uranus';
type C3 = [number, number, number];
const mix = (a: C3, b: C3, p: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(',')})`;
// [top, middle, horizon] by day -> at sunset
const SKY: Record<World, { day: [C3, C3, C3]; dusk: [C3, C3, C3]; sun: string; glow: string; r: number; ground: string; far: string }> = {
  earth: { day: [[70, 140, 215], [130, 190, 235], [205, 228, 240]], dusk: [[46, 30, 84], [204, 66, 62], [255, 160, 66]], sun: '#fff0b8', glow: '#ff7a3a', r: 92, ground: '#1a1224', far: '#47223f' },
  mars: { day: [[176, 128, 88], [206, 158, 112], [226, 184, 138]], dusk: [[66, 50, 50], [118, 104, 108], [122, 164, 196]], sun: '#f2fbff', glow: '#6fc4ff', r: 62, ground: '#3a1c14', far: '#6b3a28' },
  titan: { day: [[196, 118, 38], [224, 146, 56], [238, 170, 82]], dusk: [[44, 24, 12], [82, 44, 18], [122, 68, 26]], sun: '#ffdf9c', glow: '#ffb14a', r: 0, ground: '#1c0f08', far: '#3a200f' },
  uranus: { day: [[70, 178, 232], [122, 212, 240], [182, 238, 244]], dusk: [[14, 26, 110], [26, 66, 178], [62, 178, 196]], sun: '#ffffff', glow: '#c8f6ff', r: 13, ground: '#2a78b4', far: '#4aa6cc' },
};
// p 0 = day, 1 = Sun on the horizon
export const WorldSky: React.FC<{ w: World; p: number; t: number; man?: boolean; hz?: number; sx?: number; id?: string; close?: number; crop?: [number, number] }> = ({ w, p, t, man = true, hz = 1240, sx = 540, id = '', close = 1, crop }) => {
  const k = SKY[w], u = `${w}${id}`, sy = hz - 500 + 460 * p, r = k.r * close;
  return <svg viewBox={crop ? `210 ${1130 - (330 * crop[1]) / crop[0] - 60} 660 ${(660 * crop[1]) / crop[0]}` : '0 0 1080 1920'} width={crop ? crop[0] : 1080} height={crop ? crop[1] : 1920} preserveAspectRatio="xMidYMid slice" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id={`g-${u}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix(k.day[0], k.dusk[0], p)} /><stop offset="0.55" stopColor={mix(k.day[1], k.dusk[1], p)} /><stop offset="1" stopColor={mix(k.day[2], k.dusk[2], p)} /></linearGradient>
      <radialGradient id={`s-${u}`}><stop offset="0" stopColor={k.glow} stopOpacity={0.95} /><stop offset="0.3" stopColor={k.glow} stopOpacity={0.5} /><stop offset="1" stopColor={k.glow} stopOpacity={0} /></radialGradient>
    </defs>
    <rect width={1080} height={hz + 10} fill={`url(#g-${u})`} />
    {w === 'earth' || w === 'uranus' ? [...Array(16)].map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={rand(i + 40) * 620} r={2 + rand(i + 9) * 3} fill="#fff" opacity={Math.max(0, p - 0.45) * (0.7 + 0.3 * Math.sin(t * 3 + i))} />) : null}
    <circle cx={sx} cy={sy} r={(w === 'titan' ? 520 : w === 'mars' ? 430 : w === 'uranus' ? 380 : 560) * close} fill={`url(#s-${u})`} opacity={w === 'titan' ? 0.75 - 0.4 * p : 0.55 + 0.45 * p} />
    {w === 'titan' ? null : <circle cx={sx} cy={sy} r={r} fill={k.sun} />}
    {w === 'earth' ? [0, 1, 2].map((i) => <rect key={i} x={120 + i * 290 + t * 9} y={hz - 330 + i * 78} width={330 - i * 40} height={26} rx={13} fill="#ff9a6a" opacity={0.55 * p} />) : null}
    {w === 'titan' ? [0, 1, 2, 3, 4].map((i) => <rect key={i} x={-300 + ((i * 330 + t * (14 + i * 4)) % 900)} y={hz - 640 + i * 124} width={1000} height={74} rx={37} fill="#ffcf8a" opacity={0.07 + 0.05 * (1 - p)} />) : null}
    {w === 'mars' ? [...Array(46)].map((_, i) => <circle key={i} cx={(rand(i) * 1080 + t * (16 + 22 * rand(i + 5))) % 1080} cy={hz - 760 * rand(i + 77)} r={2 + 3.5 * rand(i + 3)} fill="#f0b48a" opacity={0.42} />) : null}
    {w === 'uranus' ? <g>{/* no solid ground: a cloud deck */}
      {[...Array(9)].map((_, i) => <ellipse key={i} cx={i * 150 - 60 + 14 * Math.sin(t * 0.8 + i)} cy={hz + 12} rx={130} ry={46} fill={k.far} opacity={1 - 0.45 * p} />)}
      <rect y={hz + 14} width={1080} height={700} fill={k.ground} opacity={1} />{[...Array(12)].map((_, i) => <ellipse key={i} cx={(i * 211) % 1080} cy={hz + 90 + i * 46} rx={230} ry={40} fill="#8fe0ee" opacity={0.13} />)}
      <rect y={hz - 40} width={1080} height={760} fill="#0a1660" opacity={0.42 * p} /></g>
      : <g><path d={w === 'earth' ? `M0 ${hz} H1080 V1920 H0 Z` : `M0 ${hz - 30} L150 ${hz - 90} L300 ${hz - 96} L390 ${hz - 34} L640 ${hz - 20} L760 ${hz - 118} L930 ${hz - 122} L1010 ${hz - 40} L1080 ${hz - 50} V1920 H0 Z`} fill={k.far} />
        {w === 'earth' ? [...Array(13)].map((_, i) => <rect key={i} x={sx - (170 - i * 9) / 2 + 16 * Math.sin(t * 2.4 + i)} y={hz + 22 + i * 26} width={170 - i * 9} height={9} rx={5} fill="#ffb26a" opacity={0.75 * p} />) : null}
        <path d={`M0 ${hz + 130} Q300 ${hz + 60} 620 ${hz + 120} T1080 ${hz + 90} V1920 H0 Z`} fill={k.ground} />
        {w === 'titan' ? <ellipse cx={760} cy={hz + 220} rx={280} ry={34} fill="#6b3c18" opacity={0.8} /> : null}</g>}
    {man && w !== 'uranus' ? <g transform={`translate(300 ${hz + 96})`} fill="#0b0a12"><rect x={-26} y={-104} width={52} height={66} rx={18} /><circle cy={-128} r={30} /><path d="M-6 -140 h30 v22 h-30 z" fill={k.glow} opacity={0.85} /><rect x={-24} y={-48} width={18} height={50} rx={8} /><rect x={6} y={-48} width={18} height={50} rx={8} /><rect x={-44} y={-100} width={20} height={50} rx={8} /></g> : null}
    {man && w === 'uranus' ? <g transform={`translate(${250 + 12 * Math.sin(t)} ${hz - 190 + 14 * Math.sin(t * 1.3)})`}><path d="M-80 -90 a80 92 0 0 1 160 0 q0 60 -56 92 h-48 q-56 -32 -56 -92 z" fill="#f4f6fb" /><path d="M-30 -178 a80 92 0 0 0 0 176 h20 a50 92 0 0 1 0 -178 z" fill="#ff8f6b" /><path d="M-22 4 L-16 44 M22 4 L16 44" stroke="#0c1230" strokeWidth={5} /><rect x={-26} y={42} width={52} height={36} rx={8} fill="#0c1230" /></g> : null}
  </svg>;
};
const L: React.CSSProperties = { position: 'absolute', fontFamily: 'Montserrat', fontWeight: 900, color: '#fff', textAlign: 'center', textShadow: '0 4px 18px rgba(0,0,0,0.65)' };
const ease = (x: number) => x * x * (3 - 2 * x);
const Hook: React.FC<SceneProps> = ({ s }) => {
  const t = useT(), b = s(1), e = ease(ramp(t, b - 0.15, b + 0.55)), x = 540 - 540 * e;
  return <AbsoluteFill>
    <WorldSky w="mars" p={0.72 + 0.17 * ramp(t, 0, 4.4)} t={t} sx={770 - 230 * e} />
    <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 ${1080 - x}px 0 0)` }}><WorldSky w="earth" p={0.8 + 0.1 * ramp(t, 0, 4)} t={t} sx={270} man={false} /></div>
    <div style={{ position: 'absolute', left: x - 5, top: 0, width: 10, height: 1920, background: '#fff', opacity: 1 - e }} />
    <div style={{ ...L, left: 0, width: 540, top: 470, fontSize: 70, opacity: 1 - e }}>EARTH</div><div style={{ ...L, left: 540 - 540 * e, width: 540 + 540 * e, top: 470, fontSize: 70 + 30 * e }}>MARS</div>
    <Title text="Why is this sunset BLUE?" t={1} size={92} /></AbsoluteFill>;
};
const Mars: React.FC<SceneProps> = ({ dur }) => {
  const t = useT(), m = dur * 0.42, y0 = 800;
  return <AbsoluteFill><WorldSky w="mars" p={0.86} t={t} sx={540} man={false} />
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      {[0, 1, 2].map((i) => { const c = ['#ff6a4a', '#ffd25a', '#5ec1ff'][i], blue = i === 2, y = y0 + i * 110, q = ramp(t, 0.5 + i * 0.25, 1.6 + i * 0.25), end = blue ? 990 : 520;
        return <g key={i}><path d={`M110 ${y} H${110 + (end - 110) * q}`} stroke={c} strokeWidth={blue ? 26 : 20} strokeLinecap="round" opacity={0.95} />
          {!blue && q > 0.98 ? [-1, 0, 1].map((d) => <path key={d} d={`M520 ${y} l${88 * ramp(t, m, m + 0.4)} ${d * 62 * ramp(t, m, m + 0.4)}`} stroke={c} strokeWidth={9} strokeLinecap="round" opacity={0.6} />) : null}</g>; })}
      {[...Array(26)].map((_, i) => <circle key={i} cx={470 + 160 * rand(i + 4)} cy={740 + 340 * rand(i + 31)} r={7 + 7 * rand(i)} fill="#d98a5c" stroke="#5a2c1a" strokeWidth={3} />)}
    </svg>
    <div style={{ ...L, left: 380, width: 340, top: 660, fontSize: 44 }}>fine dust</div>
    <Title text="Blue slips through best" t={t} size={88} color="#a8dcff" />
    <div style={{ ...L, left: 0, right: 0, top: 440, fontSize: 38, opacity: 0.95 }}>Seen by NASA's Curiosity rover, 2015</div></AbsoluteFill>;
};
const Titan: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1), p = ease(ramp(t, b, dur - 0.3));
  return <AbsoluteFill><WorldSky w="titan" p={p} t={t} /><Title text="Titan: orange to brown" t={t} size={88} /></AbsoluteFill>;
};
const Uranus: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1), p = ease(ramp(t, b + 0.6, dur - 0.5));
  return <AbsoluteFill><WorldSky w="uranus" p={p} t={t} sx={720} /><Title text={t < b ? 'And on Uranus?' : 'Uranus: blue on blue'} t={t} at={t < b ? 0 : b} size={92} color="#c9f4ff" />
    <div style={{ ...L, left: 0, right: 0, top: 440, fontSize: 38, opacity: ramp(t, b, b + 0.3) }}>Colors from a NASA computer model</div></AbsoluteFill>;
};
export const FourSkies: React.FC<{ t: number; h: number; show?: (i: number) => number; id?: string }> = ({ t, h, show = () => 1, id = 'q' }) => <>
  {(['earth', 'mars', 'titan', 'uranus'] as World[]).map((w, i) => <div key={w} style={{ position: 'absolute', left: (i % 2) * 545, top: Math.floor(i / 2) * (h / 2 + 5), width: 535, height: h / 2 - 5, overflow: 'hidden', opacity: show(i), transform: `scale(${0.92 + 0.08 * show(i)})` }}>
    <WorldSky w={w} p={w === 'titan' ? 0.75 : 0.9} t={t} man={false} id={id} crop={[535, h / 2 - 5]} />
    <div style={{ ...L, left: 0, right: 0, bottom: 22, fontSize: 58 }}>{w[0].toUpperCase() + w.slice(1)}</div></div>)}</>;
const Four: React.FC<SceneProps> = () => {
  const t = useT();
  return <AbsoluteFill style={{ background: '#06060f' }}><div style={{ position: 'absolute', left: 0, top: 440, width: 1080, height: 1020 }}><FourSkies t={t} h={1020} show={(i) => ramp(t, i * 0.12, i * 0.12 + 0.25)} /></div>
    <Title text="Same Sun, four sunsets" t={t} size={88} color={ACC} /></AbsoluteFill>;
};
export const Sunsets: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Science Wonders" accent={ACC} bg="#06060f" hot={/red|blue|orange|brown|turquoise|dust|haze|royal|four/i}
    scenes={{ hook: Hook, mars: Mars, titan: Titan, uranus: Uranus, four: Four }} />
);
