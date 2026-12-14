// Short: What If Earth Shrank 1% Every Day? – RISOGRAPH PRINT look (original).
// Every frame is a 3-ink riso print on warm paper: fluorescent pink, blue and yellow, overprinted (multiply),
// halftone dot fills, a slightly mis-registered pink plate and paper grain.
// Transition = a "plate shift": at each cut the ink plates fly apart and snap back into register.
// HUD = a rubber-stamp DAY counter + an "EARTH WIDTH" bar. Loop: the last frame becomes the first.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type ShrinkShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const P = { paper: '#f3ecdc', pink: '#ff4fa3', blue: '#1f6fd1', yellow: '#ffd800', ink: '#26244a', teal: '#00a59a' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number; reg: number };
const R0 = 330; // Earth radius on screen at day 0
const rad = (day: number) => R0 * Math.pow(0.99, day);

const Defs: React.FC = () => (<defs>
  {(['pink', 'blue', 'yellow', 'ink'] as const).map((c) => (
    <pattern key={c} id={`dot-${c}`} width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx={7} cy={7} r={4.4} fill={P[c]} /></pattern>))}
  <pattern id="dotfine-blue" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(-15)"><circle cx={4.5} cy={4.5} r={2.4} fill={P.blue} /></pattern>
  <pattern id="lines-pink" width={16} height={16} patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width={7} height={16} fill={P.pink} /></pattern>
  <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={4} /><feColorMatrix values="0 0 0 0 0.15  0 0 0 0 0.13  0 0 0 0 0.25  0 0 0 0.55 -0.12" /></filter>
  <filter id="rough"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={2} seed={7} /><feDisplacementMap in="SourceGraphic" scale={6} /></filter>
  <clipPath id="earthclip"><circle r={1} /></clipPath>
</defs>);

// plate layer: ink in multiply, shifted for misregistration
const Plate: React.FC<{ dx?: number; dy?: number; children: React.ReactNode; op?: number }> = ({ dx = 0, dy = 0, children, op = 0.92 }) => (
  <g transform={`translate(${dx},${dy})`} style={{ mixBlendMode: 'multiply' }} opacity={op}>{children}</g>);

const Paper: React.FC<{ tint?: string; band?: string }> = ({ tint, band }) => (<g>
  <rect width={W} height={H} fill={P.paper} />
  {tint && <Plate><rect width={W} height={H} fill={tint} opacity={0.22} /></Plate>}
  {band && <Plate><rect x={0} y={1160} width={W} height={760} fill={band} opacity={0.35} /></Plate>}</g>);
const Grain: React.FC = () => <rect width={W} height={H} filter="url(#grain)" opacity={0.5} style={{ mixBlendMode: 'multiply' }} />;

const Txt: React.FC<{ x: number; y: number; size: number; col?: string; a?: number; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; rot?: number }> = ({ x, y, size, col = P.ink, a = 1, children, anchor = 'middle', rot = 0 }) =>
  a <= 0 ? null : <g opacity={clamp(a)} transform={`rotate(${rot} ${x} ${y})`}>
    <text x={x + 5} y={y + 4} fontFamily={FONT} fontWeight={900} fontSize={size} fill={P.pink} textAnchor={anchor} style={{ mixBlendMode: 'multiply' }} opacity={0.8}>{children}</text>
    <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor={anchor}>{children}</text></g>;

// rubber stamp label (rotated box)
const Stamp: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; a?: number; rot?: number }> = ({ x, y, text, size = 46, col = P.pink, a = 1, rot = -6 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.66 + 50; const k = 0.85 + 0.15 * eob(a);
  return <g opacity={clamp(a)} transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`} filter="url(#rough)">
    <rect x={-w / 2} y={-size * 0.9} width={w} height={size * 1.5} rx={10} fill={P.paper} fillOpacity={0.92} stroke={col} strokeWidth={7} />
    <text x={0} y={size * 0.28} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor="middle">{text}</text></g>; };

// riso Earth: blue halftone ocean, pink continents (mis-registered), yellow terminator glow
const CONT = 'M -0.55 -0.45 C -0.3 -0.7 0.05 -0.55 0.05 -0.3 C 0.1 -0.1 -0.2 0.0 -0.15 0.25 C -0.1 0.5 -0.35 0.6 -0.45 0.35 C -0.6 0.1 -0.8 -0.2 -0.55 -0.45 Z M 0.3 -0.05 C 0.5 -0.2 0.75 0.0 0.7 0.3 C 0.65 0.55 0.4 0.7 0.3 0.5 C 0.2 0.3 0.15 0.1 0.3 -0.05 Z M 0.25 -0.75 C 0.4 -0.8 0.55 -0.65 0.45 -0.55 C 0.35 -0.5 0.2 -0.6 0.25 -0.75 Z';
const Earth: React.FC<{ x: number; y: number; r: number; reg: number; rot?: number; ghost?: number }> = ({ x, y, r, reg, rot = 0, ghost }) => (
  <g transform={`translate(${x},${y})`}>
    {ghost && <circle r={ghost} fill="none" stroke={P.ink} strokeWidth={5} strokeDasharray="18 14" opacity={0.55} />}
    <Plate><circle r={r} fill="url(#dot-blue)" /><circle r={r} fill={P.blue} opacity={0.35} /></Plate>
    <Plate dx={6 + reg} dy={-4 + reg * 0.4}><g transform={`scale(${r}) rotate(${rot})`}><path d={CONT} fill={P.pink} /></g></Plate>
    <Plate><circle cx={-r * 0.32} cy={-r * 0.32} r={r * 0.5} fill={P.yellow} opacity={0.3} /></Plate>
    <circle r={r} fill="none" stroke={P.ink} strokeWidth={Math.max(3, r * 0.025)} />
  </g>);

// our bubble-diver mascot (cameo), printed in blue + pink
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; tilt?: number; tank?: boolean }> = ({ x, y, s, t, wow = 0, tilt = 0, tank }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.4) * 5}) rotate(${tilt + Math.sin(t * 1.3) * 3}) scale(${s})`}>
    {tank && <rect x={34} y={-20} width={30} height={80} rx={12} fill={P.yellow} stroke={P.ink} strokeWidth={5} />}
    <circle r={100} fill="#fff" opacity={0.55} /><circle r={100} fill="none" stroke={P.ink} strokeWidth={8} />
    <Plate dx={4} dy={3}><circle r={100} fill="none" stroke={P.blue} strokeWidth={10} opacity={0.6} /></Plate>
    <ellipse cx={-40} cy={-50} rx={26} ry={11} fill="#fff" transform="rotate(-34 -40 -50)" />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill="#fff" stroke={P.ink} strokeWidth={5} /><rect x={-30} y={20} width={60} height={12} rx={6} fill={P.pink} />
    <circle cy={-30} r={30} fill="#fff" stroke={P.ink} strokeWidth={5} /><rect x={-20} y={-42} width={40} height={22} rx={11} fill={P.ink} />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill="#fff" stroke={P.ink} strokeWidth={4} /><rect x={30} y={-2} width={18} height={50} rx={9} fill="#fff" stroke={P.ink} strokeWidth={4} />
    <rect x={-24} y={60} width={18} height={26} rx={8} fill={P.blue} /><rect x={6} y={60} width={18} height={26} rx={8} fill={P.blue} />
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill={P.ink} /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? P.yellow : P.pink} />
    {wow > 0 && <text x={120} y={-90} fontFamily={FONT} fontWeight={900} fontSize={110} fill={P.pink} opacity={wow} stroke={P.ink} strokeWidth={8} paintOrder="stroke">!</text>}</g>);

// HUD: stamped day counter (top) + Earth width bar
const Hud: React.FC<{ day: number; t: number; label?: string }> = ({ day, t, label }) => {
  const w = Math.pow(0.99, day);
  return <g>
    <g transform="translate(540,210) rotate(-3)" filter="url(#rough)">
      <rect x={-260} y={-95} width={520} height={160} rx={14} fill={P.paper} stroke={P.ink} strokeWidth={8} />
      <Plate dx={5} dy={4}><rect x={-260} y={-95} width={520} height={160} rx={14} fill="none" stroke={P.pink} strokeWidth={8} /></Plate>
      <text x={0} y={35} fontFamily={FONT} fontWeight={900} fontSize={label && label.length > 7 ? 92 : 112} fill={P.ink} textAnchor="middle">{label ?? `DAY ${day}`}</text></g>
    <g transform="translate(140,350)">
      <rect x={-24} y={-56} width={848} height={106} rx={14} fill={P.paper} stroke={P.ink} strokeWidth={4} />
      <text x={0} y={-12} fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.ink}>EARTH WIDTH</text>
      <rect x={0} y={0} width={800} height={34} rx={17} fill="none" stroke={P.ink} strokeWidth={5} />
      <Plate><rect x={4} y={4} width={792 * w} height={26} rx={13} fill="url(#lines-pink)" /></Plate>
      <text x={800} y={-12} fontFamily={FONT} fontWeight={900} fontSize={34} fill={P.blue} textAnchor="end">{w >= 0.1 ? `${Math.round(w * 100)} %` : w >= 0.001 ? `${(w * 100).toFixed(2)} %` : `${(w * 100).toFixed(3)} %`}</text>
      {t < 0 && null}</g></g>; };

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; reg?: number; notext?: boolean }> = ({ t, reg = 0, notext }) => {
  const r = lerp(R0, rad(1) * 0.94, ease(prog(t, 0.3, 3.2)));
  return <g><Paper tint={P.yellow} />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={540} cy={1000} r={R0 + 60 + i * 70} fill="none" stroke={P.blue} strokeWidth={4} strokeDasharray="6 16" opacity={0.35} />)}
    <Earth x={540} y={1000} r={r} reg={reg} rot={t * 6} ghost={R0 + 4} />
    {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const a = (i / 8) * Math.PI * 2 + 0.2; const d = R0 + 40; const L = 50;
      return <line key={i} x1={540 + Math.cos(a) * (d + L)} y1={1000 + Math.sin(a) * (d + L)} x2={540 + Math.cos(a) * d} y2={1000 + Math.sin(a) * d} stroke={P.pink} strokeWidth={10} strokeLinecap="round" />; })}
    <Diver x={540} y={1000 - r - 70} s={0.62} t={t} wow={notext ? 1 : fade(t, 1.2, 0.3)} />
    {!notext && <><Hud day={1} t={t} /><Stamp x={800} y={600} text="−1% / DAY" size={52} a={pop(t, 0.6)} /></>}</g>;
};
const Hook: React.FC<SP> = ({ t, reg }) => <HookArt t={t} reg={reg} />;

const Day10: React.FC<SP> = ({ t, s, reg }) => {
  const jump = Math.abs(Math.sin(t * 2.2)); const k = fade(t, s(1), 0.4);
  return <g><Paper tint={P.blue} band={P.yellow} />
    <Earth x={540} y={1700} r={rad(10) * 2.1} reg={reg} rot={t * 3} />
    {/* jump height bars */}
    <g transform="translate(230,1000)"><Plate><rect x={-50} y={-230} width={100} height={230} fill="url(#dot-ink)" /></Plate>
      <text x={0} y={60} fontFamily={FONT} fontWeight={900} fontSize={34} fill={P.ink} textAnchor="middle">DAY 0</text></g>
    <g transform="translate(850,1000)" opacity={k}><Plate><rect x={-50} y={-253 * k} width={100} height={253 * k} fill="url(#dot-pink)" /></Plate>
      <text x={0} y={60} fontFamily={FONT} fontWeight={900} fontSize={34} fill={P.ink} textAnchor="middle">DAY 10</text>
      <Txt x={0} y={-290} size={54} col={P.pink} a={pop(t, s(1) + 0.6)}>+11%</Txt></g>
    <Diver x={540} y={1180 - 260 * jump * (1 + 0.11 * k)} s={0.5} t={t} wow={fade(t, s(1) + 0.9, 0.3)} />
    <g transform="translate(540,1350)"><rect x={-130} y={-30} width={260} height={70} rx={14} fill={P.paper} stroke={P.ink} strokeWidth={6} />
      <text x={0} y={22} fontFamily={FONT} fontWeight={900} fontSize={48} fill={P.blue} textAnchor="middle">{`${Math.round(lerp(70, 63, k))} KG`}</text></g>
    <Hud day={10} t={t} /><Stamp x={540} y={560} text="10% LIGHTER" size={50} a={pop(t, s(1) + 0.2)} rot={4} /></g>;
};

const Moon: React.FC<SP> = ({ t, s, reg }) => {
  const brk = s(1) + 1.0; const go = ease(prog(t, brk, 2.6)); const ang = t * 0.9 - 0.4;
  const orbit = 400; const mx0 = 540 + Math.cos(ang) * orbit, my0 = 1000 + Math.sin(ang) * orbit * 0.55;
  const mx = lerp(mx0, 930, go), my = lerp(my0, 560, go); const ms = lerp(1, 0.55, go);
  const snap = prog(t, brk, 0.25);
  return <g><Paper tint={P.pink} />
    <ellipse cx={540} cy={1000} rx={orbit} ry={orbit * 0.55} fill="none" stroke={P.ink} strokeWidth={4} strokeDasharray="12 14" opacity={1 - go * 0.6} />
    <Earth x={540} y={1000} r={rad(16) * 0.5} reg={reg} rot={t * 4} />
    {snap < 1 ? <line x1={540} y1={1000} x2={mx} y2={my} stroke={P.pink} strokeWidth={14} strokeDasharray="4 10" strokeLinecap="round" opacity={0.9} />
      : <g opacity={1 - prog(t, brk + 0.25, 0.6)}><line x1={540} y1={1000} x2={lerp(540, mx, 0.4)} y2={lerp(1000, my, 0.4)} stroke={P.pink} strokeWidth={14} strokeLinecap="round" />
        <Txt x={(540 + mx) / 2} y={(1000 + my) / 2 - 40} size={90} col={P.pink}>✂</Txt></g>}
    <g transform={`translate(${mx},${my}) scale(${ms})`}><Plate><circle r={70} fill="url(#dot-ink)" /><circle r={70} fill={P.yellow} opacity={0.5} /></Plate><circle r={70} fill="none" stroke={P.ink} strokeWidth={5} />
      {[[-20, -15, 14], [22, 18, 10], [5, -35, 8]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill={P.paper} opacity={0.7} />)}</g>
    <Diver x={230} y={1330} s={0.38} t={t} wow={fade(t, brk + 0.3, 0.3)} />
    <Hud day={16} t={t} /><Stamp x={540} y={1280} text="GRIP FAILS" size={56} a={pop(t, brk)} rot={-5} /><Stamp x={720} y={1400} text="BYE, MOON" size={44} col={P.blue} a={pop(t, brk + 1.2)} rot={5} /></g>;
};

const Mountain: React.FC<{ x: number; y: number; w: number; h: number; reg: number; snow?: boolean }> = ({ x, y, w, h, reg, snow }) => (<g>
  <Plate><polygon points={`${x - w / 2},${y} ${x},${y - h} ${x + w / 2},${y}`} fill="url(#dot-blue)" /></Plate>
  <Plate dx={reg + 5}><polygon points={`${x},${y - h} ${x + w / 2},${y} ${x + w * 0.1},${y}`} fill={P.pink} opacity={0.6} /></Plate>
  {snow && <polygon points={`${x - w * 0.12},${y - h * 0.76} ${x},${y - h} ${x + w * 0.12},${y - h * 0.76} ${x + w * 0.04},${y - h * 0.8} ${x - w * 0.04},${y - h * 0.74}`} fill="#fff" />}
  <polygon points={`${x - w / 2},${y} ${x},${y - h} ${x + w / 2},${y}`} fill="none" stroke={P.ink} strokeWidth={5} strokeLinejoin="round" /></g>);

const Gauge: React.FC<{ x: number; y: number; v: number; t: number; label: string }> = ({ x, y, v, label }) => {
  const a = lerp(-210, 30, clamp(v)) * Math.PI / 180;
  return <g transform={`translate(${x},${y})`}><circle r={120} fill={P.paper} stroke={P.ink} strokeWidth={8} />
    <Plate><path d="M -104 60 A 120 120 0 1 1 104 60" fill="none" stroke={P.yellow} strokeWidth={22} /></Plate>
    {[...Array(9)].map((_, i) => { const b = lerp(-210, 30, i / 8) * Math.PI / 180; return <line key={i} x1={Math.cos(b) * 88} y1={Math.sin(b) * 88} x2={Math.cos(b) * 108} y2={Math.sin(b) * 108} stroke={P.ink} strokeWidth={5} />; })}
    <line x1={0} y1={0} x2={Math.cos(a) * 92} y2={Math.sin(a) * 92} stroke={P.pink} strokeWidth={12} strokeLinecap="round" /><circle r={14} fill={P.ink} />
    <text x={0} y={80} fontFamily={FONT} fontWeight={900} fontSize={34} fill={P.ink} textAnchor="middle">{label}</text></g>; };

const Day31: React.FC<SP> = ({ t, s, reg }) => {
  const k = fade(t, s(1), 1.2); const P31 = lerp(1, 0.54, k);
  return <g><Paper tint={P.yellow} />
    <Mountain x={760} y={1250} w={820} h={620} reg={reg} snow />
    <line x1={300} y1={lerp(1250, 750, k)} x2={1060} y2={lerp(1250, 750, k)} stroke={P.pink} strokeWidth={6} strokeDasharray="14 10" />
    <Txt x={1040} y={lerp(1250, 750, k) - 20} size={40} col={P.pink} anchor="end" a={k}>5 KM UP</Txt>
    {/* beach */}
    <Plate><rect x={0} y={1250} width={W} height={700} fill="url(#dot-yellow)" /></Plate>
    <Plate><path d={`M 0 1250 Q 135 ${1215 + Math.sin(t * 3) * 10} 270 1250 T 540 1250 T 810 1250 T 1080 1250 L 1080 1330 L 0 1330 Z`} fill={P.blue} opacity={0.75} /></Plate>
    <g transform="translate(300,1500)"><line x1={0} y1={0} x2={30} y2={-260} stroke={P.ink} strokeWidth={8} />
      <Plate><path d="M -150 -230 Q 30 -390 210 -290 Z" fill="url(#lines-pink)" /></Plate><path d="M -150 -230 Q 30 -390 210 -290 Z" fill="none" stroke={P.ink} strokeWidth={6} /></g>
    <Diver x={600} y={1400} s={0.42} t={t} wow={fade(t, s(1) + 1.6, 0.3)} tilt={Math.sin(t * 6) * 4 * k} />
    <Gauge x={200} y={720} v={P31} t={t} label={`${P31.toFixed(2)} ATM`} />
    <Hud day={31} t={t} /><Stamp x={600} y={1000} text="MOUNTAIN AIR AT THE BEACH" size={36} a={pop(t, s(1) + 1.2)} rot={-3} /></g>;
};

const Everest: React.FC<SP> = ({ t, s, reg }) => {
  const k = fade(t, s(1), 1.0); const cam = lerp(1, 1.12, ease(prog(t, 0, 5)));
  return <g><Paper tint={P.blue} />
    <g transform={`translate(540,1100) scale(${cam}) translate(-540,-1100)`}>
      <Mountain x={540} y={1500} w={1100} h={900} reg={reg} snow />
      <g transform="translate(540,600)"><line x1={0} y1={0} x2={0} y2={-120} stroke={P.ink} strokeWidth={7} />
        <Plate><path d={`M 0 -120 L ${90 + Math.sin(t * 7) * 8} -95 L 0 -70 Z`} fill={P.pink} /></Plate></g>
      {/* sealed city dome at the foot */}
      <g transform="translate(260,1500)"><Plate><path d="M -170 0 A 170 140 0 0 1 170 0 Z" fill={P.yellow} opacity={0.6} /></Plate>
        {[-110, -50, 10, 70].map((x, i) => <rect key={i} x={x} y={-40 - (i % 2) * 40} width={46} height={40 + (i % 2) * 40} fill={P.ink} />)}
        <path d="M -170 0 A 170 140 0 0 1 170 0" fill="none" stroke={P.ink} strokeWidth={6} /></g>
    </g>
    <Diver x={800} y={1300} s={0.45} t={t} tank wow={fade(t, s(1) + 1.4, 0.3)} />
    <Gauge x={850} y={720} v={lerp(0.54, 0.33, k)} t={t} label={`${lerp(0.54, 0.33, k).toFixed(2)} ATM`} />
    <Hud day={55} t={t} /><Stamp x={330} y={760} text="EVEREST AIR" size={50} a={pop(t, s(1) + 0.5)} rot={-6} /><Stamp x={330} y={880} text="EVERYWHERE" size={50} col={P.blue} a={pop(t, s(1) + 1.0)} rot={4} /></g>;
};

const Armstrong: React.FC<SP> = ({ t, s, reg }) => {
  const k = fade(t, s(1), 1.2); const temp = lerp(100, 37, k);
  return <g><Paper tint={P.pink} band={P.blue} />
    {/* thermometer */}
    <g transform="translate(220,1050)"><rect x={-40} y={-480} width={80} height={520} rx={40} fill={P.paper} stroke={P.ink} strokeWidth={7} />
      <Plate><rect x={-24} y={-460 + (100 - temp) * 4.4} width={48} height={460 - (100 - temp) * 4.4 + 30} rx={24} fill={P.pink} /></Plate>
      <circle cy={70} r={70} fill={P.pink} stroke={P.ink} strokeWidth={7} />
      <text x={0} y={92} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#fff" textAnchor="middle">{`${Math.round(temp)}°`}</text>
      <text x={70} y={-470} fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.ink}>WATER BOILS AT</text></g>
    {/* glass of water boiling */}
    <g transform="translate(680,1180)"><Plate><rect x={-150} y={-180} width={300} height={260} fill="url(#dotfine-blue)" /></Plate>
      <path d="M -170 -260 L -150 80 L 150 80 L 170 -260" fill="none" stroke={P.ink} strokeWidth={8} strokeLinejoin="round" />
      {[...Array(14)].map((_, i) => { const ph = (t * (0.8 + (i % 4) * 0.3) + i * 0.37) % 1; const x = -120 + ((i * 53) % 240); const b = k * (1 - ph);
        return <circle key={i} cx={x + Math.sin(ph * 9 + i) * 8} cy={60 - ph * 240} r={6 + (i % 3) * 5} fill="none" stroke={P.ink} strokeWidth={4} opacity={clamp(b * 1.5)} />; })}</g>
    <Diver x={560} y={830} s={0.4} t={t} tank wow={fade(t, s(1) + 1.0, 0.3)} />
    <Hud day={139} t={t} /><Stamp x={700} y={520} text="ARMSTRONG LIMIT" size={46} a={pop(t, s(1) + 0.3)} rot={-4} /><Stamp x={760} y={630} text="0.06 ATM" size={46} col={P.blue} a={pop(t, s(1) + 0.9)} rot={3} /></g>;
};

const Twist: React.FC<SP> = ({ t, s, reg }) => {
  const zoom = ease(prog(t, 0.2, 1.6)); const er = lerp(260, 140, zoom); const jumpT = s(2);
  const rise = ease(prog(t, jumpT, 2.6)); const dy = rise * 400;
  return <g><Paper tint={P.blue} />
    <Plate><rect width={W} height={H} fill={P.blue} opacity={0.75} /></Plate>
    {[...Array(40)].map((_, i) => <circle key={i} cx={(i * 263) % W} cy={(i * 547) % H} r={2 + (i % 3)} fill={i % 2 ? P.yellow : '#fff'} />)}
    <Earth x={540} y={1200 + 0} r={er} reg={reg} rot={t * 8} />
    {/* tiny town on top */}
    <g transform={`translate(540,${1200 + 0 - er})`}>{[-50, -20, 10, 38].map((x, i) => <rect key={i} x={x} y={-30 - (i % 2) * 22} width={24} height={30 + (i % 2) * 22} fill={P.yellow} stroke={P.ink} strokeWidth={3} />)}</g>
    <Diver x={540 + rise * 60} y={1200 + 0 - er - 70 - dy} s={0.35} t={t} wow={fade(t, jumpT + 0.4, 0.3)} tilt={rise * 20} />
    {rise > 0.05 && <line x1={540} y1={1200 + 0 - er - 40} x2={540 + rise * 60} y2={1200 + 0 - er - 40 - dy} stroke={P.pink} strokeWidth={6} strokeDasharray="10 12" />}
    <g opacity={fade(t, s(1) + 0.5, 0.4)}><line x1={540 - er} y1={1200 + 0 + er + 60} x2={540 + er} y2={1200 + 0 + er + 60} stroke={P.yellow} strokeWidth={8} />
      <Txt x={540} y={1200 + 0 + er + 140} size={56} col={P.yellow}>3.5 KM</Txt></g>
    <Hud day={815} t={t} /><Stamp x={330} y={880} text="ESCAPE SPEED ≈ 3 M/S" size={40} col={P.yellow} a={pop(t, jumpT + 0.8)} rot={-4} /></g>;
};

const End: React.FC<SP> = ({ t, dur, reg }) => {
  const loop = prog(t, dur - 0.55, 0.5);
  return <g><Paper tint={P.yellow} />
    {[0, 1].map((i) => { const x = i ? 800 : 280; const a = pop(t, 0.2 + i * 0.25);
      return <g key={i} opacity={clamp(a)} transform={`translate(${x},960) rotate(${i ? 3 : -3}) scale(${0.85 + 0.15 * eob(a)})`}>
        <rect x={-220} y={-320} width={440} height={640} rx={24} fill={P.paper} stroke={P.ink} strokeWidth={9} />
        <Plate dx={7} dy={6}><rect x={-220} y={-320} width={440} height={640} rx={24} fill="none" stroke={i ? P.blue : P.pink} strokeWidth={9} /></Plate>
        <Txt x={0} y={-200} size={120} col={i ? P.blue : P.pink}>{i ? 'B' : 'A'}</Txt>
        {i ? <><Earth x={0} y={80} r={60} reg={reg} rot={t * 8} /><Diver x={20} y={-60 - Math.abs(Math.sin(t * 2)) * 30} s={0.22} t={t} /></>
          : <><Plate><circle cx={0} cy={30} r={80} fill="url(#dot-ink)" /><circle cx={0} cy={30} r={80} fill={P.yellow} opacity={0.5} /></Plate><circle cx={0} cy={30} r={80} fill="none" stroke={P.ink} strokeWidth={5} /><Diver x={70} y={-60} s={0.22} t={t} /></>}
        <text x={0} y={250} fontFamily={FONT} fontWeight={900} fontSize={40} fill={P.ink} textAnchor="middle">{i ? 'LAST JUMP' : 'LEAVE WITH MOON'}</text></g>; })}
    <Txt x={540} y={430} size={86} col={P.ink} a={pop(t, 0.1)}>YOUR PICK?</Txt>
    {loop > 0 && <g opacity={loop}><HookArt t={0} /></g>}</g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, day10: Day10, moon: Moon, day31: Day31, everest: Everest, armstrong: Armstrong, twist: Twist, end: End };

const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, s, dur, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  // plate shift: right after a cut the pink plate is far out of register, then snaps back
  const k = first ? 1 : ease(prog(t, 0, 0.45)); const reg = (1 - k) * 70;
  const sh = (1 - k) * 46;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
    <g transform={`translate(${-sh * 0.5},${sh * 0.3})`}><Comp t={t} s={s} dur={dur} reg={reg} /></g>
    {!first && k < 1 && <Plate dx={sh} dy={-sh * 0.6}><rect width={W} height={H} fill={P.pink} opacity={(1 - k) * 0.35} /></Plate>}
    <Grain /></svg></AbsoluteFill>;
};

export const ShrinkShort: React.FC<ShrinkShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: P.paper }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}><SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|PERCENT|MOON|EVEREST|BOILS|JUMP|SHRINKS|PLANET|^A$|^B$/} accent={P.yellow} bottom={330} size={84} />
  </AbsoluteFill>;
};

// cover art = the hook frame (SCIENCE ALERT frame added by pipelines/shrink_short/thumb_alert.js)
export const ShrinkShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Paper tint={P.yellow} /><g transform="translate(0,170)"><HookArt t={0} notext /></g>
  <path d="M 700 1420 Q 820 1560 900 1700" fill="none" stroke={P.ink} strokeWidth={6} strokeDasharray="14 12" />
  <g transform="translate(900,1720)"><Plate><circle r={80} fill="url(#dot-ink)" /><circle r={80} fill={P.yellow} opacity={0.5} /></Plate><circle r={80} fill="none" stroke={P.ink} strokeWidth={6} /></g><Grain /></svg></AbsoluteFill>;
