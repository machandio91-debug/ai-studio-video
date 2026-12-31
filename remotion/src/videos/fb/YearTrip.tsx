import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Science Wonders: how far YOU travelled this year. Look: an old star atlas, gold ink on night blue. Sizes and distances are not to scale.
const GOLD = '#f2c867', PALE = '#fbeecb', NIGHT = '#0d1a38', RED = '#ff7058', SEA = '#2f6f9f', LAND = '#d9c07a';
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{children}</svg>;
const star = (x: number, y: number, r: number) => `M${x} ${y - r} L${x + r * 0.22} ${y - r * 0.22} L${x + r} ${y} L${x + r * 0.22} ${y + r * 0.22} L${x} ${y + r} L${x - r * 0.22} ${y + r * 0.22} L${x - r} ${y} L${x - r * 0.22} ${y - r * 0.22} Z`;
// Atlas page: stars that slide by (vx, vy in px/s), fine rings and a few joined constellations.
export const Atlas: React.FC<{ t: number; vx?: number; vy?: number; h?: number; streak?: number }> = ({ t, vx = 0, vy = 0, h = 1920, streak = 0 }) => {
  const at = (i: number) => { const d = 0.4 + 0.8 * rand(i + 40); return [(((rand(i) * 1240 + t * vx * d) % 1240) + 1240) % 1240 - 80, (((rand(i + 200) * (h + 160) + t * vy * d) % (h + 160)) + h + 160) % (h + 160) - 80]; };
  const L = Math.hypot(vx, vy) || 1;
  return <><defs><radialGradient id="at" cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#1f3767" /><stop offset="1" stopColor={NIGHT} /></radialGradient></defs><rect width={1080} height={h} fill="url(#at)" />
    {[380, 560, 760, 980].map((r) => <circle key={r} cx={540} cy={h * 0.5} r={r} fill="none" stroke={GOLD} strokeWidth={2} strokeDasharray={r % 3 ? '2 14' : undefined} opacity={0.2} />)}
    {[...Array(70)].map((_, i) => { const [x, y] = at(i), r = 4 + 9 * rand(i + 7); return streak ? <path key={i} d={`M${x} ${y} l${(-vx / L) * streak * (0.5 + rand(i))} ${(-vy / L) * streak * (0.5 + rand(i))}`} stroke={PALE} strokeWidth={2 + 3 * rand(i + 3)} strokeLinecap="round" opacity={0.55} /> : <path key={i} d={star(x, y, r)} fill={PALE} opacity={0.35 + 0.5 * rand(i + 3)} />; })}
    <rect x={26} y={26} width={1028} height={h - 52} fill="none" stroke={GOLD} strokeWidth={4} opacity={0.6} /><rect x={40} y={40} width={1000} height={h - 80} fill="none" stroke={GOLD} strokeWidth={1.5} opacity={0.6} /></>;
};
const LANDS = ['M-60 -70 C-20 -96 30 -80 40 -48 C20 -30 28 -8 0 0 C-14 22 -44 10 -52 -16 C-84 -24 -84 -54 -60 -70 Z', 'M-10 26 C24 18 46 40 34 66 C24 92 6 104 -4 84 C-18 68 -26 40 -10 26 Z', 'M74 -40 C112 -52 134 -30 124 0 C112 34 92 60 78 34 C60 14 54 -24 74 -40 Z'];
export const Earth: React.FC<{ x: number; y: number; r: number; t: number; id?: string }> = ({ x, y, r, t, id = 'e' }) => (
  <g transform={`translate(${x} ${y}) scale(${r / 100})`}><defs><clipPath id={`k-${id}`}><circle r={100} /></clipPath></defs><circle r={112} fill="#9fd3ff" opacity={0.2} /><circle r={100} fill={SEA} />
    <g clipPath={`url(#k-${id})`}>{[-280, 0, 280].map((o) => <g key={o} transform={`translate(${o + ((t * 26) % 280)} 0)`}>{LANDS.map((d, i) => <path key={i} d={d} fill={LAND} stroke="#5d4a1e" strokeWidth={3} />)}</g>)}
      {[...Array(9)].map((_, i) => <path key={i} d={`M${20 + i * 10} -100 C${66 + i * 9} -40 ${66 + i * 9} 40 ${20 + i * 10} 100`} stroke="#0a1730" strokeWidth={3} fill="none" opacity={0.32} />)}<path d="M-100 0 A100 26 0 0 0 100 0" stroke={PALE} strokeWidth={2} fill="none" opacity={0.6} /></g><circle r={100} fill="none" stroke={GOLD} strokeWidth={6} /></g>
);
export const Sun: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => (
  <g transform={`translate(${x} ${y})`}><circle r={r * 2.1} fill={GOLD} opacity={0.12} />{[...Array(16)].map((_, i) => <path key={i} transform={`rotate(${i * 22.5 + t * 9})`} d={i % 2 ? `M${-r * 0.12} ${-r * 1.1} Q${r * 0.16} ${-r * 1.36} 0 ${-r * 1.62} Q${r * 0.3} ${-r * 1.36} ${r * 0.14} ${-r * 1.1} Z` : `M${-r * 0.15} ${-r * 1.1} L0 ${-r * 1.72} L${r * 0.15} ${-r * 1.1} Z`} fill={GOLD} stroke="#6b4a12" strokeWidth={3} />)}
    <circle r={r} fill="#ffd977" stroke="#6b4a12" strokeWidth={5} /><path d={`M${-r * 0.42} ${-r * 0.14} q${r * 0.13} ${-r * 0.14} ${r * 0.26} 0 M${r * 0.16} ${-r * 0.14} q${r * 0.13} ${-r * 0.14} ${r * 0.26} 0 M0 ${-r * 0.1} L${-r * 0.08} ${r * 0.2} H${r * 0.07} M${-r * 0.26} ${r * 0.42} Q0 ${r * 0.6} ${r * 0.26} ${r * 0.42}`} fill="none" stroke="#6b4a12" strokeWidth={6} strokeLinecap="round" /></g>
);
const Rider: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => (
  <g transform={`translate(${x} ${y}) rotate(-6) scale(${k})`} stroke="#0a1730" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round"><path d="M-22 0 L-12 -70 H12 L24 0" fill="none" stroke="#e9e2cf" strokeWidth={20} /><rect x={-34} y={-150} width={68} height={90} rx={24} fill={RED} />
    <path d={`M-30 -130 L-84 ${-160 + 8 * Math.sin(t * 9)} M30 -130 L80 ${-178 - 8 * Math.sin(t * 9)}`} stroke={RED} strokeWidth={22} /><path d={`M-20 -146 C-70 ${-140 + 12 * Math.sin(t * 13)} -110 ${-120 - 12 * Math.sin(t * 11)} -150 ${-138 + 16 * Math.sin(t * 13)} L-146 ${-108 + 14 * Math.sin(t * 13)} C-110 -100 -60 -110 -18 -122 Z`} fill={GOLD} /><circle cy={-190} r={42} fill="#f0b98d" /><path d="M-44 -194 C-40 -250 40 -250 44 -200 C10 -222 -16 -218 -44 -194 Z" fill="#33231c" /><circle cx={14} cy={-190} r={4} fill="#0a1730" /><path d="M10 -170 Q22 -162 32 -174" fill="none" strokeWidth={5} /></g>
);
const Note: React.FC<{ y: number; size?: number; o?: number; c?: string; children: React.ReactNode }> = ({ y, size = 42, o = 1, c = PALE, children }) => <div style={{ position: 'absolute', left: 60, right: 60, top: y, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: size, color: c, opacity: o, textShadow: '0 4px 14px rgba(0,0,0,0.8)' }}>{children}</div>;

export const RideArt: React.FC<{ t: number; y?: number; h?: number }> = ({ t, y = 0, h = 1920 }) => <svg viewBox={`0 0 1080 ${h}`} width={1080} height={h} style={{ position: 'absolute', inset: 0 }}><Atlas t={t} vx={-1500} vy={260} streak={150} h={h} /><g transform={`translate(0 ${y})`}><Earth x={540 + 6 * Math.sin(t * 7)} y={1270} r={350} t={t} /><Rider x={545 + 6 * Math.sin(t * 7)} y={925} k={1.25} t={t} /></g></svg>;
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const t = useT(), n = Math.round(584 * (0.25 + 0.75 * ramp(t, 0, dur * 0.72)));
  return <AbsoluteFill><RideArt t={t} /><Title text="This year YOU flew" t={1} size={84} /><Title text={`${n} million miles`} t={1} top={318} size={92} color={GOLD} /></AbsoluteFill>;
};
const Speed: React.FC<SceneProps> = ({ s }) => {
  const t = useT(), b = s(1), a = -1.1 + t * 1.5, q = ramp(t, b + 0.2, b + 2.1);
  const px = 250 + 600 * q, py = 1010 - 300 * Math.sin(Math.PI * q) - 60 * q;
  return <AbsoluteFill><Svg><Atlas t={t} vx={-60} />{t < b ? <><ellipse cx={540} cy={960} rx={410} ry={410} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="18 14" /><Sun x={540} y={960} r={120} t={t} />
      {[...Array(9)].map((_, i) => <circle key={i} cx={540 + 410 * Math.cos(a - 0.05 - i * 0.06)} cy={960 + 410 * Math.sin(a - 0.05 - i * 0.06)} r={34 - i * 3} fill={PALE} opacity={0.3 - i * 0.03} />)}<Earth x={540 + 410 * Math.cos(a)} y={960 + 410 * Math.sin(a)} r={76} t={t} id="o" /></>
      : <><path d="M-20 700 C140 640 260 740 230 860 C300 930 250 1060 170 1100 C120 1220 40 1260 -20 1270 Z" fill={LAND} stroke="#5d4a1e" strokeWidth={6} /><path d="M1100 640 C960 640 900 760 860 800 C800 820 810 920 870 950 C900 1010 1000 1000 1100 1060 Z" fill={LAND} stroke="#5d4a1e" strokeWidth={6} />
        {[...Array(12)].map((_, i) => <path key={i} d={`M${330 + (i % 4) * 130} ${1080 + Math.floor(i / 4) * 70} q22 -20 44 0 q22 20 44 0`} stroke="#7fb4dd" strokeWidth={5} fill="none" opacity={0.6} />)}
        <path d={`M250 1010 ${[...Array(41)].map((_, i) => i / 40).filter((v) => v <= q).map((v) => `L${250 + 600 * v} ${1010 - 300 * Math.sin(Math.PI * v) - 60 * v}`).join(' ')}`} fill="none" stroke={RED} strokeWidth={12} strokeLinecap="round" />
        <circle cx={250} cy={1010} r={20} fill={RED} stroke="#fff" strokeWidth={6} /><circle cx={850} cy={950} r={20} fill={RED} stroke="#fff" strokeWidth={6} /><g fontFamily="Montserrat" fontWeight={900} fontSize={42} fill="#fff" textAnchor="middle" stroke={NIGHT} strokeWidth={10} paintOrder="stroke"><text x={250} y={1080}>New York</text><text x={850} y={1020}>London</text></g><Earth x={px} y={py} r={46} t={t} id="f" /></>}</Svg>
    <Title text={t < b ? '67,000 mph' : 'New York to London:'} t={t} at={t < b ? 0 : b} size={t < b ? 124 : 82} color={t < b ? GOLD : '#fff'} />{t >= b ? <Title text="3 minutes" t={t} at={b + 0.4} top={316} size={120} color={GOLD} /> : <Note y={352}>about 107,000 km/h</Note>}</AbsoluteFill>;
};
const Flag: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y})`}><path d="M0 0 V-130" stroke="#fff" strokeWidth={8} strokeLinecap="round" /><path d="M0 -130 L92 -102 L0 -70 Z" fill={RED} stroke={NIGHT} strokeWidth={5} /></g>;
const Twist: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1), c = s(2), a = -Math.PI / 2 + Math.PI * 2 * ramp(t, 0, b), m = Math.pow(ramp(t, c, dur), 1.6) * 230;
  return <AbsoluteFill><Svg><Atlas t={t} vx={t > c ? -200 : 0} /><g opacity={ramp(t, c, c + 0.4)}><path d="M540 960 L900 780" stroke={GOLD} strokeWidth={10} strokeDasharray="4 26" strokeLinecap="round" /></g><g transform={`translate(${m} ${-m * 0.5})`}><circle cx={540} cy={960} r={380} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="18 14" /><Sun x={540} y={960} r={120} t={t} /><Earth x={540 + 380 * Math.cos(a)} y={960 + 380 * Math.sin(a)} r={70} t={t} id="w" /></g><Flag x={540} y={560} /></Svg>
    <Title text={t < b ? 'Back where you started?' : t < c ? 'NOT EVEN CLOSE' : 'The Sun moves too'} t={t} at={t < b ? 0 : t < c ? b : c} size={t < b ? 84 : t < c ? 100 : 88} color={t < b ? '#fff' : t < c ? RED : GOLD} /></AbsoluteFill>;
};
// Side view: the Sun moves up and to the right, the Earth winds around its path like a spring. One turn = one year.
const pos = (p: number, turns = 1): [number, number, number] => { const x = 190 + 640 * p, y = 1330 - 720 * p, a = -0.6 + p * Math.PI * 2 * turns; return [x + Math.cos(a) * 165 * 0.75, y + Math.cos(a) * 165 * 0.66, Math.sin(a)]; };
export const Spring: React.FC<{ p: number; t: number }> = ({ p, t }) => { const [ex, ey, z] = pos(p), sx = 190 + 640 * p, sy = 1330 - 720 * p, pts = [...Array(80)].map((_, i) => (i / 79) * p).map((q) => pos(q)); const e = <Earth x={ex} y={ey} r={52 + 8 * z} t={t} id="s" />; return <>
  <path d={`M190 1330 L${sx} ${sy}`} stroke={GOLD} strokeWidth={9} strokeDasharray="4 24" strokeLinecap="round" /><path d={`M${pts.map((v) => `${v[0]} ${v[1]}`).join(' L')}`} fill="none" stroke="#8fd0ff" strokeWidth={9} strokeLinecap="round" opacity={0.85} />{z < 0 ? e : null}<Sun x={sx} y={sy} r={74} t={t} />{z >= 0 ? e : null}</>; };
const Drift: React.FC<SceneProps> = ({ dur }) => {
  const t = useT(), p = 0.06 + 0.8 * ramp(t, 0, dur);
  return <AbsoluteFill><Svg><Atlas t={t} vx={-260} vy={200} /><Spring p={p} t={t} /></Svg><Title text={`${Math.max(1, Math.round(4 * ramp(t, 0, dur * 0.6)))} BILLION miles`} t={1} size={104} color={GOLD} /><Note y={340} size={40} o={ramp(t, 1.2, 1.6)}>farther than Neptune is from the Sun</Note></AbsoluteFill>;
};
export const GhostArt: React.FC<{ t: number; q: number; y?: number; h?: number }> = ({ t, q, y = 0, h = 1920 }) => <svg viewBox={`0 0 1080 ${h}`} width={1080} height={h} style={{ position: 'absolute', inset: 0 }}><Atlas t={t} vx={-90} vy={70} h={h} /><g transform={`translate(0 ${y})`}><path d={`M400 1090 L${640 + 200 * q} ${850 - 180 * q}`} stroke="#8fd0ff" strokeWidth={8} strokeDasharray="4 26" strokeLinecap="round" />
  <g transform="translate(330 1160)" opacity={0.6 + 0.3 * Math.sin(t * 4)}><circle r={190} fill="#0a1329" stroke="#fff" strokeWidth={8} strokeDasharray="26 20" /><path d="M-20 -194 L-12 -256 H12 L20 -194 M-34 -330 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0 M-30 -290 H30 V-250 H-30 Z" fill="none" stroke="#fff" strokeWidth={7} strokeDasharray="14 10" /></g>
  <Earth x={720 + 160 * q} y={770 - 170 * q} r={150 - 78 * q} t={t} id="g" /><Rider x={722 + 160 * q} y={625 - 97 * q} k={0.52 - 0.27 * q} t={t} /><text x={330} y={1150} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={42} fill="#fff"><tspan x={330}>last New</tspan><tspan x={330} dy={50}>Year's Eve</tspan></text></g></svg>;
const Empty: React.FC<SceneProps> = ({ s, dur }) => { const t = useT(), b = s(1); return <AbsoluteFill><GhostArt t={t} q={ramp(t, 0, dur)} y={60} /><Title text={t < b ? 'Where you stood...' : 'EMPTY SPACE now'} t={t} at={t < b ? 0 : b} size={t < b ? 92 : 90} color={t < b ? '#fff' : GOLD} /></AbsoluteFill>; };
export const YearTrip: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Science Wonders" accent={GOLD} bg={NIGHT} ctaTop={390} hot={/five|hundred|eighty-four|million|billion|thousand|three|minutes|close|moving|empty|space|galaxy/i}
    scenes={{ hook: Hook, speed: Speed, twist: Twist, drift: Drift, empty: Empty }} />
);
