import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Science Wonders: the Galileo probe's one-way fall into Jupiter (7 Dec 1995). One long drop, flat vector. Sizes and depths are not to scale.
const ACC = '#ffb35c', INK = '#1a0f14';
const L: React.CSSProperties = { position: 'absolute', fontFamily: 'Montserrat', fontWeight: 900, color: '#fff', textAlign: 'center', textShadow: '0 4px 18px rgba(0,0,0,0.7)' };
const BANDS = ['#f3dcb8', '#c98f5e', '#f7e8cf', '#a9653f', '#efcf9f', '#d8a06c', '#fbeed8', '#b87448', '#ecd0a4', '#c58a5a', '#f4e0c0'];
export const Jupiter: React.FC<{ cx: number; cy: number; r: number; t: number; id?: string }> = ({ cx, cy, r, t, id = 'j' }) => {
  const h = (2 * r) / BANDS.length;
  const wave = (y: number, i: number) => { let d = `M${cx - r - 40} ${y}`; for (let k = 0; k <= 24; k++) d += ` L${cx - r - 40 + (k * (2 * r + 80)) / 24} ${y + Math.sin(k * 0.9 + i * 1.7 + t * (0.6 + (i % 3) * 0.25)) * h * 0.13}`; return d; };
  return <g><defs><clipPath id={`c-${id}`}><circle cx={cx} cy={cy} r={r} /></clipPath><radialGradient id={`s-${id}`} cx="0.36" cy="0.3" r="0.8"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#12060a" stopOpacity={0.72} /></radialGradient></defs>
    <circle cx={cx} cy={cy} r={r * 1.04} fill="#ffcf8f" opacity={0.18} />
    <g clipPath={`url(#c-${id})`}>{BANDS.map((c, i) => <path key={i} d={`${wave(cy - r + i * h, i)} V${cy + r} H${cx - r - 40} Z`} fill={c} />)}
      {[...Array(22)].map((_, i) => <ellipse key={i} cx={cx - r + ((rand(i) * 2 * r + t * (10 + 14 * rand(i + 8))) % (2 * r))} cy={cy - r + 2 * r * rand(i + 30)} rx={r * (0.04 + 0.07 * rand(i + 5))} ry={r * 0.012} fill="#fff" opacity={0.35} />)}
      <ellipse cx={cx + r * 0.34} cy={cy + r * 0.36} rx={r * 0.19} ry={r * 0.11} fill="#f0d3ac" /><ellipse cx={cx + r * 0.34} cy={cy + r * 0.36} rx={r * 0.15} ry={r * 0.08} fill="#c2512f" /></g>
    <circle cx={cx} cy={cy} r={r} fill={`url(#s-${id})`} /></g>;
};
const Stars: React.FC = () => <>{[...Array(60)].map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={rand(i + 99) * 1920} r={1.5 + 2.5 * rand(i + 7)} fill="#fff" opacity={0.35 + 0.5 * rand(i + 3)} />)}</>;
// The probe: a blunt cone heat shield (nose down) with a rounded back cover.
export const Probe: React.FC<{ x: number; y: number; k: number; rot?: number; hot?: number; t: number }> = ({ x, y, k, rot = 0, hot = 0, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    {hot > 0 ? <g opacity={hot}>{[0, 1, 2].map((i) => { const w = [250, 185, 118][i], l = [860, 620, 380][i] * (0.92 + 0.08 * Math.sin(t * 31 + i * 2)); return <path key={i} d={`M${-w} -10 C${-w} 150 ${-w * 0.5} 200 0 200 C${w * 0.5} 200 ${w} 150 ${w} -10 C${w * 0.8} ${-l * 0.5} ${w * 0.25} ${-l * 0.7} ${Math.sin(t * 17 + i) * 24} ${-l} C${-w * 0.25} ${-l * 0.7} ${-w * 0.8} ${-l * 0.5} ${-w} -10 Z`} fill={['#ff5a1f', '#ffa02e', '#fff0b0'][i]} opacity={[0.55, 0.8, 0.95][i]} />; })}</g> : null}
    <path d="M-112 6 C-104 -86 -52 -122 0 -122 C52 -122 104 -86 112 6 Z" fill="#e9e4da" stroke={INK} strokeWidth={9} /><path d="M20 -116 C70 -100 98 -60 104 6 H60 C58 -50 44 -90 20 -116 Z" fill="#b9b1a4" />
    <path d="M-128 4 H128 L34 104 Q0 134 -34 104 Z" fill={hot > 0.4 ? '#ffe7a6' : '#5b4a44'} stroke={INK} strokeWidth={9} strokeLinejoin="round" /></g>
);
const Module: React.FC<{ x: number; y: number; k: number; sway: number; chute: number; lamp?: number }> = ({ x, y, k, sway, chute, lamp = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${sway}) scale(${k})`}>
    <g opacity={ramp(chute, 0, 0.2)} transform={`translate(0 -90) scale(${0.25 + 0.75 * chute} ${0.35 + 0.65 * chute}) translate(0 90)`}>
      {[-250, -125, 0, 125, 250].map((a) => <path key={a} d={`M${a} -470 L${a * 0.12} -78`} stroke="#fff" strokeWidth={5} opacity={0.85} />)}
      {[0, 1, 2, 3, 4].map((i) => { const a = -270 + i * 108; return <path key={i} d={`M${a} -462 C${a * 0.95} -620 ${a * 0.4 - 10} -700 0 -704 C${(a + 108) * 0.4 + 10} -700 ${(a + 108) * 0.95} -620 ${a + 108} -462 Q${a + 54} -500 ${a} -462 Z`} fill={i % 2 ? '#fff6e6' : '#ff7a45'} stroke={INK} strokeWidth={7} strokeLinejoin="round" />; })}</g>
    <circle r={84} fill="#d9d3c8" stroke={INK} strokeWidth={9} /><path d="M-84 0 A84 84 0 0 0 84 0 Z" fill="#a69c8e" stroke={INK} strokeWidth={9} /><rect x={-96} y={-12} width={192} height={24} rx={10} fill="#4b4247" stroke={INK} strokeWidth={6} />
    <circle cx={-36} cy={-40} r={13} fill="#4b4247" /><circle cx={30} cy={-42} r={16} fill={lamp > 0.5 ? '#7dffb0' : '#3b3036'} stroke={INK} strokeWidth={5} /></g>
);
type C3 = [number, number, number];
const mix = (a: C3, b: C3, p: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(',')})`;
// Sky by depth: 0 bright cloud tops .. 1 dark, hot and heavy.
const Sky: React.FC<{ d: number; t: number; v: number; id: string }> = ({ d, t, v, id }) => (
  <><defs><linearGradient id={`k-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mix([244, 206, 150], [92, 34, 20], d)} /><stop offset="0.6" stopColor={mix([214, 146, 88], [54, 18, 14], d)} /><stop offset="1" stopColor={mix([158, 88, 54], [20, 7, 9], d)} /></linearGradient></defs>
    <rect width={1080} height={1920} fill={`url(#k-${id})`} />
    {[...Array(15)].map((_, i) => { const s = 0.5 + 0.9 * rand(i + 2), y = 2300 - ((rand(i) * 2700 + t * v * s) % 2700), x = rand(i + 60) * 1080; return <g key={i} opacity={(0.16 + 0.26 * rand(i + 9)) * (1 - 0.55 * d)} fill={mix([255, 246, 226], [190, 90, 50], d)}><rect x={x - 330 * s} y={y} width={660 * s} height={74 * s} rx={37 * s} /><rect x={x - 180 * s} y={y - 56 * s} width={330 * s} height={96 * s} rx={48 * s} /></g>; })}</>
);
const Svg: React.FC<{ children: React.ReactNode; shake?: number; t?: number }> = ({ children, shake = 0, t = 0 }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0, transform: `translate(${Math.sin(t * 53) * shake}px, ${Math.cos(t * 47) * shake}px) scale(${1 + shake / 300})` }}>{children}</svg>;

export const HookArt: React.FC<{ t: number; e: number }> = ({ t, e }) => <Svg><rect width={1080} height={1920} fill="#0c0713" /><Stars /><Jupiter cx={540} cy={1690 - 130 * e} r={860 + 130 * e} t={t} /><Probe x={330 + 210 * e} y={690 + 230 * e} k={1.12 - 0.42 * e} rot={-34} hot={0.95} t={t} /></Svg>;
const Hook: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1);
  return <AbsoluteFill><HookArt t={t} e={ramp(t, 0, dur)} /><Title text={t < b ? 'It fell INTO Jupiter' : 'It lasted 58 minutes'} t={1} size={96} color={t < b ? '#fff' : ACC} /></AbsoluteFill>;
};
const Entry: React.FC<SceneProps> = ({ dur }) => {
  const t = useT(), n = Math.round((70000 + 36000 * ramp(t, 0, 1)) / 1000) * 1000;
  return <AbsoluteFill><Svg shake={7} t={t}><Sky d={0.12} t={t} v={2600} id="e" />
    {[...Array(34)].map((_, i) => { const y = 2100 - ((rand(i) * 2300 + t * 5200) % 2300); return <rect key={i} x={rand(i + 12) * 1080} y={y} width={7} height={190 + 200 * rand(i + 4)} rx={4} fill="#fff" opacity={0.42} />; })}
    <Probe x={540} y={1240} k={1.08} hot={1} t={t} /></Svg>
    <Title text={`${n.toLocaleString('en-US')} mph`} t={1} size={118} color={ACC} /><div style={{ ...L, left: 0, right: 0, top: 350, fontSize: 42 }}>speed when it hit the air</div></AbsoluteFill>;
};
const Fall: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), g = s(1), k = s(2), d = 0.12 + 0.4 * ramp(t, 0, dur);
  const label = t < g ? 'Then, a parachute' : t < k ? 'No ground to land on' : 'Sky, all the way down';
  return <AbsoluteFill><Svg t={t}><Sky d={d} t={t} v={430} id="f" /><Module x={540} y={1240} k={0.98} sway={5 * Math.sin(t * 1.7)} chute={ramp(t, 0, 0.5)} />
    {t > g ? [0, 1, 2].map((i) => { const q = (t * 0.9 + i / 3) % 1; return <path key={i} d={`M-60 ${1360 + q * 130} l60 46 l60 -46`} transform="translate(540 0)" fill="none" stroke="#fff" strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" opacity={(1 - q) * 0.8} />; }) : null}</Svg>
    <Title text={label} t={t} at={t < g ? 0 : t < k ? g : k} size={92} /></AbsoluteFill>;
};
const Crush: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), p = s(1), q = s(2), off = t >= q ? 1 : 0, n = Math.round(60 + 245 * ramp(t, 0, p * 0.6)), z = Math.round(1 + 22 * ramp(t, p, p + 1.6)), sq = ramp(t, p, q);
  return <AbsoluteFill><Svg shake={off ? 0 : 3 * sq} t={t}><Sky d={0.6 + 0.4 * ramp(t, 0, q)} t={t} v={260} id="c" />
    <Module x={540} y={1090} k={0.8} sway={3 * Math.sin(t * 1.5)} chute={1} lamp={off ? 0 : Math.sin(t * 9) > -0.4 ? 1 : 0} />
    {[...Array(8)].map((_, i) => { const a = (i / 8) * Math.PI * 2 + 0.39, r = 330 - 110 * sq + 14 * Math.sin(t * 6), x = 540 + Math.cos(a) * r, y = 1090 + Math.sin(a) * r; return <g key={i} transform={`translate(${x} ${y}) rotate(${(a * 180) / Math.PI + 90})`} opacity={ramp(t, p, p + 0.3) * (off ? 0.25 : 1)}><path d="M-30 -58 H30 V14 H62 L0 78 L-62 14 H-30 Z" fill="#ff7a45" stroke={INK} strokeWidth={8} strokeLinejoin="round" transform={`scale(${0.8 + 0.25 * sq})`} /></g>; })}
    <rect width={1080} height={1920} fill="#05020a" opacity={0.62 * ramp(t, q, q + 0.25)} />
    <path d={`M90 1452 ${[...Array(61)].map((_, i) => `L${90 + i * 15} ${1452 + (off ? 0 : Math.sin(i * 0.9 + t * 14) * 34 * (0.4 + 0.6 * Math.sin(i * 0.31 + t * 3)))}`).join(' ')}`} fill="none" stroke={off ? '#ff5a4a' : '#7dffb0'} strokeWidth={9} strokeLinecap="round" /></Svg>
    <Title text={off ? 'Then, silence' : t < p ? `${n} °F` : `${z}× Earth's air pressure`} t={t} at={off ? q : t < p ? 0 : p} size={off ? 100 : t < p ? 128 : 88} color={off ? '#fff' : ACC} />
    {!off && t < p && n >= 305 ? <div style={{ ...L, left: 0, right: 0, top: 360, fontSize: 46 }}>about 152 °C</div> : null}</AbsoluteFill>;
};
export const AppleArt: React.FC<{ t: number; z: number; y?: number }> = ({ t, z, y = 0 }) => <Svg><defs><radialGradient id="ap" cx="0.36" cy="0.3" r="0.85"><stop offset="0" stopColor="#ff7a5c" /><stop offset="0.55" stopColor="#d92f2a" /><stop offset="1" stopColor="#7c1018" /></radialGradient><clipPath id="lens"><circle cx={715} cy={1130 + y} r={285} /></clipPath></defs>
  <rect width={1080} height={1920} fill="#1b1030" /><circle cx={420} cy={960 + y} r={620} fill="#4a2a6e" opacity={0.45} />
  <g transform={`translate(400 ${900 + y}) rotate(${2 * Math.sin(t * 0.9)})`}><path d="M0 -236 C10 -310 40 -350 84 -372" stroke="#5a3820" strokeWidth={26} strokeLinecap="round" fill="none" /><path d="M36 -300 C120 -400 230 -380 262 -330 C190 -262 90 -262 36 -300 Z" fill="#6cbf4a" stroke={INK} strokeWidth={8} />
    <path d="M0 -226 C-90 -300 -330 -270 -340 0 C-346 220 -170 372 -70 352 C-30 344 30 344 70 352 C170 372 346 220 340 0 C330 -270 90 -300 0 -226 Z" fill="url(#ap)" stroke={INK} strokeWidth={10} /><ellipse cx={-190} cy={-90} rx={42} ry={88} fill="#fff" opacity={0.32} transform="rotate(22 -190 -90)" /></g>
  <g opacity={ramp(z, 0, 0.3)} transform={`translate(${715 * (1 - z)} ${(1130 + y) * (1 - z)}) scale(${Math.max(0.001, z)})`}><path d={`M640 ${880 + y} L735 ${915 + y}`} stroke="#fff" strokeWidth={10} /><circle cx={715} cy={1130 + y} r={300} fill="#fff" />
    <g clipPath="url(#lens)"><rect x={400} y={820 + y} width={640} height={620} fill="#fbeec6" /><rect x={400} y={820 + y} width={640} height={190} fill="#2a1a48" /><rect x={400} y={990 + y} width={640} height={190} fill="#c9262a" /><rect x={400} y={990 + y} width={640} height={30} fill="#ff7a5c" /></g>
    <path d={`M715 ${860 + y} V${1072 + y * 1}`} stroke="#fff" strokeWidth={9} strokeDasharray="4 22" strokeLinecap="round" /><circle cx={715} cy={1086 + y} r={28 + 4 * Math.sin(t * 6)} fill="#ffd45e" stroke={INK} strokeWidth={8} />
    <g fontFamily="Montserrat" fontWeight={900} textAnchor="middle" fontSize={44}><text x={860} y={1100 + y} fill="#fff" fontSize={40}>skin</text><text x={715} y={1290 + y} fill="#8a6a2e">apple</text></g></g></Svg>;
const Apple: React.FC<SceneProps> = ({ s }) => {
  const t = useT(), b = s(1), z = ramp(t, b, b + 0.45);
  return <AbsoluteFill><AppleArt t={t} z={z} y={-60} /><Title text={t < b ? 'If Jupiter were an apple...' : 'Not even through the skin'} t={t} at={t < b ? 0 : b} size={92} color={t < b ? '#fff' : ACC} />
    <div style={{ ...L, left: 0, right: 0, top: 1395, fontSize: 38, opacity: z }}>about 112 of 43,000 miles to the center</div></AbsoluteFill>;
};
export const JupiterFall: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Science Wonders" accent={ACC} bg="#0c0713" ctaTop={470} hot={/jupiter|fifty-eight|hundred|thousand|parachute|ground|sky|twenty-three|silence|apple|skin/i}
    scenes={{ hook: Hook, entry: Entry, fall: Fall, crush: Crush, apple: Apple }} />
);
