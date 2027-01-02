import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useVideoConfig } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Desert Crops World: the green circles of Wadi As-Sirhan. Real Copernicus Sentinel-2 picture (20 April 2018) + Pixabay clips + our own drawn arm, well and old rain.
const ACC = '#8be04e', SAND = '#e0a05a', WATER = '#3fb8ff', INK = '#22130a', RED = '#ff6a4d';
const ease = (p: number) => p * p * (3 - 2 * p);
const mix = (a: number, b: number, p: number) => a + (b - a) * p;
const Shade = () => <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(20,8,0,0.72) 0%, rgba(20,8,0,0.4) 20%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.5) 100%)' }} />;
// z = zoom, (fx, fy) = the point of the picture (0..1) kept in the middle of the screen
const Sat: React.FC<{ src?: string; z: number; fx: number; fy: number; rot?: number }> = ({ src = 'sat', z, fx, fy, rot = 0 }) => {
  const h = 0.5 / z, x = Math.min(1 - h, Math.max(h, fx)), y = Math.min(1 - h, Math.max(h, fy));
  return <AbsoluteFill style={{ overflow: 'hidden', background: '#a8622f' }}><AbsoluteFill style={{ transform: `rotate(${rot}deg) scale(${z * (1 + Math.abs(rot) * 0.03)}) translate(${(0.5 - x) * 100}%, ${(0.5 - y) * 100}%)` }}>
    <Img src={staticFile(`fb_circles/${src}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></AbsoluteFill></AbsoluteFill>;
};
const Clip: React.FC<{ src: string; dur: number }> = ({ src, dur }) => { const t = useT(); return <AbsoluteFill style={{ overflow: 'hidden' }}>
  <OffthreadVideo muted src={staticFile(`fb_circles/clips/${src}.mp4`)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + 0.07 * Math.min(1, t / dur)})` }} /><Shade /></AbsoluteFill>; };
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{children}</svg>;
const T: React.FC<{ x: number; y: number; size?: number; c?: string; o?: number; a?: 'middle' | 'start' | 'end'; children: React.ReactNode }> = ({ x, y, size = 50, c = '#fff', o = 1, a = 'middle', children }) => (
  <text x={x} y={y} textAnchor={a} fontFamily="Montserrat" fontWeight={900} fontSize={size} fill={c} opacity={o} stroke={INK} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">{children}</text>);

const Hook: React.FC<SceneProps> = ({ dur }) => { const t = useT(), p = ease(ramp(t, 0, dur)); return <AbsoluteFill><Sat z={Math.exp(mix(Math.log(5.2), Math.log(1.5), p))} fx={0.56} fy={mix(0.81, 0.74, p)} rot={mix(-7, 0, p)} /><Shade /><Title text="What are these dots?" t={1} size={112} color={ACC} /></AbsoluteFill>; };
const Size: React.FC<SceneProps> = ({ dur }) => { const t = useT(), z = mix(1.5, 1.72, ramp(t, 0, dur)), r = ramp(t, 1.3, 2); return <AbsoluteFill><Sat src="sat2" z={z} fx={0.5} fy={0.5} /><Shade />
  <Svg><g stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={r}><path d={`M${540 - 180 * r} 1292 H${540 + 180 * r}`} /><path d={`M${540 - 180 * r} 1262 V1322 M${540 + 180 * r} 1262 V1322`} /></g><T x={540} y={1235} size={76} c={ACC} o={r}>1 km</T></Svg>
  <Title text="Each one is a FARM FIELD" t={t} size={100} /></AbsoluteFill>; };
const Arm: React.FC<SceneProps> = ({ dur }) => { const t = useT(), deg = 360 * Math.min(1, t / (dur * 0.86)), a = (deg * Math.PI) / 180, R = 285, ex = R * Math.sin(a), ey = -R * Math.cos(a);
  return <AbsoluteFill><Clip src="arm" dur={dur} /><Svg><g transform="translate(540 1110)" stroke={INK} strokeLinejoin="round"><rect x={-345} y={-345} width={690} height={690} rx={60} fill={SAND} strokeWidth={10} />
    {deg >= 359.5 ? <circle r={R} fill="#4fa52c" stroke="none" /> : <path d={`M0 0 V${-R} A${R} ${R} 0 ${deg > 180 ? 1 : 0} 1 ${ex} ${ey} Z`} fill="#4fa52c" stroke="none" />}
    {[60, 120, 180, 240].map((r) => <circle key={r} r={r} fill="none" stroke="rgba(0,60,0,0.22)" strokeWidth={5} />)}
    <g transform={`rotate(${deg})`}>{[...Array(14)].map((_, i) => { const u = (t * 2.2 + rand(i)) % 1; return <circle key={i} cx={-14 - u * 46} cy={-30 - i * 19} r={6 * (1 - u) + 2} fill={WATER} stroke="none" />; })}
      <path d={`M0 0 V${-R}`} strokeWidth={24} strokeLinecap="round" /><path d={`M0 0 V${-R}`} stroke="#f4f7f8" strokeWidth={12} strokeLinecap="round" />{[95, 190, 280].map((r) => <rect key={r} x={-20} y={-r - 9} width={40} height={18} rx={6} fill={INK} stroke="none" />)}</g>
    <circle r={26} fill={WATER} strokeWidth={9} /></g></Svg><Title text={t < dur * 0.6 ? 'One rolling arm' : 'So it grows in a CIRCLE'} t={1} size={100} color={t < dur * 0.6 ? '#fff' : ACC} /></AbsoluteFill>; };
const Rain: React.FC<SceneProps> = ({ s, dur }) => { const t = useT(), b = s(1); return <AbsoluteFill><Clip src="road" dur={dur} /><Title text={t < b ? 'Almost NO rain here' : 'So where is the water?'} t={t} at={t < b ? 0 : b} size={108} color={t < b ? RED : WATER} /></AbsoluteFill>; };

// The ground cut open. cam = how many metres are above the middle of the screen; 1 m = 2.6 px
const K = 2.6;
const Ground: React.FC<{ cam: number; well: number; level?: number; green?: number; t: number; drops?: number }> = ({ cam, well, level = 1, green = 0, t, drops = 0 }) => {
  const Y = (m: number) => 960 + (m - cam) * K; const L: [number, number, string][] = [[0, 90, '#e0a05a'], [90, 260, '#c98548'], [260, 470, '#ad6c3b'], [470, 700, '#8f5631'], [700, 900, '#734428'], [900, 1900, '#4a2c1c']];
  return <g><rect width={1080} height={Math.max(0, Y(0))} fill={green ? '#9cc9dd' : '#f3d3a0'} />{L.map(([a, b, c]) => <rect key={a} x={0} y={Y(a)} width={1080} height={(b - a) * K + 2} fill={c} />)}
    {[...Array(70)].map((_, i) => <ellipse key={i} cx={rand(i) * 1080} cy={Y(20 + rand(i + 99) * 860)} rx={14 + rand(i + 7) * 34} ry={6 + rand(i + 5) * 9} fill="rgba(40,18,6,0.17)" />)}
    <rect x={0} y={Y(900)} width={1080} height={230 * K} fill="#2d4f66" /><rect x={0} y={Y(900 + 230 * (1 - level))} width={1080} height={230 * K * level} fill={WATER} opacity={0.9} />
    <path d={`M0 ${Y(900 + 230 * (1 - level))} ${[...Array(28)].map((_, i) => `L${i * 40} ${Y(900 + 230 * (1 - level)) + 9 * Math.sin(i * 0.9 + t * 4)}`).join(' ')} V${Y(900 + 230 * (1 - level)) + 30} H0 Z`} fill="#8fdcff" />
    {[...Array(60)].map((_, i) => <circle key={i} cx={rand(i + 300) * 1080} cy={Y(915 + rand(i + 400) * 205)} r={10 + rand(i) * 20} fill="rgba(10,40,70,0.22)" />)}
    {[...Array(Math.round(44 * drops))].map((_, i) => { const u = (t * 0.32 + rand(i + 50)) % 1; return <path key={i} transform={`translate(${rand(i + 20) * 1060 + 10} ${Y(u * 900)})`} d="M0 -22 C12 -4 14 4 0 14 C-14 4 -12 -4 0 -22 Z" fill="#bfeaff" opacity={Math.min(1, 4 * (1 - u))} />; })}
    {well > 0 ? <g><rect x={500} y={Y(0) - 60} width={80} height={60 + well * K} fill={INK} /><rect x={516} y={Y(0) - 60} width={48} height={60 + well * K} fill={well > 890 ? WATER : '#f4f7f8'} />{well > 890 ? [...Array(12)].map((_, i) => <circle key={i} cx={540} cy={Y(0) + ((((i / 12 - t * 0.5) % 1) + 1) % 1) * well * K} r={12} fill="#dff5ff" />) : <path d={`M490 ${Y(well)} H590 L540 ${Y(well) + 70} Z`} fill="#dfe6e8" stroke={INK} strokeWidth={10} />}</g> : null}</g>;
};
const Deep: React.FC<SceneProps> = ({ dur }) => { const t = useT(), d = 960 * ease(ramp(t, 0.1, dur - 0.5)); return <AbsoluteFill><Svg><Ground cam={d * 0.98 + 40} well={d} t={t} /><g opacity={ramp(t, 0.1, 0.3)}><T x={630} y={990} size={110} a="start" c="#fff">{`${Math.round((d / 960) * 100) * 10} m`}</T></g></Svg><Shade />
  <Title text={d < 940 ? 'Down... down... down' : 'Up to 1 km deep'} t={1} size={104} color={d < 940 ? '#fff' : WATER} /></AbsoluteFill>; };
const Old: React.FC<SceneProps> = ({ dur }) => { const t = useT(), c = mix(60, 760, ease(ramp(t, 1.9, dur - 0.4))), sy = 960 - c * K; return <AbsoluteFill><Svg><Ground cam={c} well={0} t={t} green={1} drops={1} />
  <rect y={sy - 14} width={1080} height={44} fill="#4fa52c" />{[...Array(30)].map((_, i) => <path key={i} d={`M${i * 37} ${sy} q${-8 + 6 * Math.sin(t * 2 + i)} -40 -14 -62 M${i * 37 + 8} ${sy} q4 -36 ${12 + 6 * Math.sin(t * 2 + i)} -54`} stroke="#3c8a22" strokeWidth={9} fill="none" strokeLinecap="round" />)}
  {[150, 820].map((x, i) => <g key={x} transform={`translate(${x} ${sy})`}><rect x={-15} y={-190} width={30} height={190} fill="#6b4528" /><ellipse cy={-225} rx={125 - i * 20} ry={80} fill="#3c8a22" /><ellipse cx={-24} cy={-250} rx={70} ry={44} fill="#5db53a" /></g>)}
  {[...Array(40)].map((_, i) => { const y = ((t * 1.5 + rand(i)) % 1) * 1250 - 200; return y < sy - 20 ? <path key={i} d={`M${rand(i + 9) * 1080} ${y} l-8 46`} stroke="#eaf8ff" strokeWidth={7} strokeLinecap="round" /> : null; })}</Svg><Shade /><Title text="Tens of thousands of years ago" t={t} size={92} color={ACC} /></AbsoluteFill>; };
const Refill: React.FC<SceneProps> = ({ dur }) => { const t = useT(); return <AbsoluteFill><Svg><Ground cam={870} well={1000} level={mix(1, 0.52, ramp(t, 0, dur))} t={t} /><g transform={`translate(540 ${mix(470, 1010, (t * 0.9) % 1)})`}><path d="M200 -44 C224 -8 228 8 200 28 C172 8 176 -8 200 -44 Z" fill="#dff5ff" stroke={INK} strokeWidth={6} /></g></Svg><Shade /><Title text="Today's rain can't refill it" t={t} size={100} color={RED} /></AbsoluteFill>; };
const Wheat: React.FC<SceneProps> = ({ s, dur }) => { const t = useT(), b = s(1), k = ramp(t, b, b + 0.8); return <AbsoluteFill><AbsoluteFill style={{ filter: `grayscale(${k * 0.85}) brightness(${1 - 0.3 * k})` }}><Clip src="wheat" dur={dur} /></AbsoluteFill>
  <Title text={t < b ? 'Enough wheat to SELL ABROAD' : 'Ended, to save water'} t={t} at={t < b ? 0 : b} size={100} color={t < b ? '#ffd35c' : WATER} /></AbsoluteFill>; };
const Back: React.FC<SceneProps> = ({ dur }) => { const t = useT(), p = ease(ramp(t, 0, dur)); return <AbsoluteFill><Sat z={Math.exp(mix(Math.log(4.2), 0.02, p))} fx={0.56} fy={mix(0.81, 0.5, p)} rot={mix(6, 0, p)} /><Shade /><Title text="Drinking Ice Age rain" t={t} size={108} color={WATER} /></AbsoluteFill>; };
export const DesertCircles: React.FC<ReelProps> = (p) => <Reel {...p} scenes={{ hook: Hook, size: Size, arm: Arm, rain: Rain, deep: Deep, old: Old, refill: Refill, wheat: Wheat, back: Back }} accent={ACC} page="Desert Crops World" bg="#a8622f" ctaTop={1300}
  hot={/green|dots|desert|kilometer|circle|rain|water|thousands|wheat|ice|age/i} />;
