// Long: What If Earth Suddenly Turned Flat? The First 2 Hours – VINTAGE ATLAS ENGRAVING look (original).
// Aged parchment, sepia copper-plate ink lines, line hatching for shade, faded watercolour tints (teal sea, ochre land,
// brick red), brass compass details. The flat Earth itself is drawn as an old azimuthal chart on a disc.
// Transition = MAP FOLD: an accordion-folded parchment sheet with the chapter cartouche collapses to the left.
// HUD = brass COMPASS CLOCK (minute counter) + gravity / tilt readouts top-right, map SCALE BAR top-left.
// Beats keyed to words with w('word'). No SVG filters. Labels stay above y ≈ 920 (captions live at the bottom).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type FlatEarthProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080;
const C = { parch: '#efe0bf', parch2: '#e3cf9f', edge: '#c9a96c', ink: '#43301c', ink2: '#6b5233', red: '#b5432f', sea: '#6aa5a0', sea2: '#94c2b8', deep: '#3f7f86', land: '#d6aa5c', land2: '#c18f44', ice: '#f7f1e2', night: '#1d2540', night2: '#2c3658', gold: '#c99a3a', brass: '#b88a35', lava: '#f07a2a', glow: '#ffd36b', rock: '#9a7b57', rock2: '#7d6243' };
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

const Defs: React.FC = () => (<defs>
  <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75"><stop offset="0.55" stopColor={C.parch} stopOpacity={0} /><stop offset="1" stopColor={C.ink2} stopOpacity={0.45} /></radialGradient>
  <radialGradient id="lavaG"><stop offset="0" stopColor={C.glow} /><stop offset="0.5" stopColor={C.lava} /><stop offset="1" stopColor={C.red} /></radialGradient>
  <radialGradient id="glowG"><stop offset="0" stopColor={C.glow} stopOpacity={0.8} /><stop offset="1" stopColor={C.lava} stopOpacity={0} /></radialGradient>
  <radialGradient id="moonG" cx="0.4" cy="0.35"><stop offset="0" stopColor="#fbf4dc" /><stop offset="1" stopColor="#d8c79d" /></radialGradient>
  <linearGradient id="spaceG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.night} /><stop offset="1" stopColor={C.night2} /></linearGradient>
  <pattern id="hatch" width={14} height={14} patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><line x1={0} y1={0} x2={0} y2={14} stroke={C.ink} strokeWidth={2.2} opacity={0.55} /></pattern>
  <pattern id="hatch2" width={10} height={10} patternUnits="userSpaceOnUse" patternTransform="rotate(-40)"><line x1={0} y1={0} x2={0} y2={10} stroke={C.ink} strokeWidth={1.6} opacity={0.45} /></pattern>
  <pattern id="speck" width={240} height={240} patternUnits="userSpaceOnUse">{[...Array(26)].map((_, i) => <circle key={i} cx={rnd(i) * 240} cy={rnd(i + 50) * 240} r={0.8 + rnd(i + 9) * 2} fill={C.ink2} opacity={0.18 + rnd(i + 3) * 0.2} />)}</pattern>
</defs>);

const Parch: React.FC = () => <g><rect width={W} height={H} fill={C.parch} /><rect width={W} height={H} fill="url(#speck)" /></g>;
const Overlay: React.FC = () => <g><rect width={W} height={H} fill="url(#vig)" /><rect x={18} y={18} width={W - 36} height={H - 36} fill="none" stroke={C.ink} strokeWidth={4} opacity={0.6} /><rect x={30} y={30} width={W - 60} height={H - 60} fill="none" stroke={C.ink} strokeWidth={1.5} opacity={0.5} /></g>;
const Space: React.FC<{ t: number }> = ({ t }) => <g><rect width={W} height={H} fill="url(#spaceG)" />
  {[...Array(70)].map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 70) * H} r={1 + rnd(i + 5) * 2.4} fill={C.parch} opacity={0.4 + 0.4 * Math.sin(t * 1.5 + i)} />)}</g>;

const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode; stroke?: string; italic?: boolean }> = ({ x, y, s, c = C.ink, a = 1, anchor = 'middle', children, stroke = C.parch, italic }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontStyle={italic ? 'italic' : 'normal'} fontSize={s} fill={c} textAnchor={anchor} opacity={clamp(a)} stroke={stroke} strokeWidth={s * 0.14} paintOrder="stroke">{children}</text>;

// cartouche label: scroll banner with curled ends
const Tag: React.FC<{ x: number; y: number; text: string; a: number; c?: string; s?: number; rot?: number }> = ({ x, y, text, a, c = C.red, s = 44, rot = 0 }) => {
  if (a <= 0) return null; const w = text.length * s * 0.66 + 60, h = s * 1.55;
  return <g opacity={clamp(a * 2)} transform={`translate(${x},${y}) rotate(${rot}) scale(${0.8 + 0.2 * eob(a)})`}>
    <path d={`M ${-w / 2 - 34} ${-h / 2 + 14} l 34 -14 v ${h} l -34 14 l 14 ${-h / 2} Z M ${w / 2 + 34} ${-h / 2 + 14} l -34 -14 v ${h} l 34 14 l -14 ${-h / 2} Z`} fill={C.parch2} stroke={C.ink} strokeWidth={3} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={C.parch} stroke={C.ink} strokeWidth={4} />
    <rect x={-w / 2 + 7} y={-h / 2 + 7} width={w - 14} height={h - 14} fill="none" stroke={C.ink} strokeWidth={1.5} />
    <text x={0} y={s * 0.36} fontFamily={FONT} fontWeight={900} fontSize={s} fill={c} textAnchor="middle">{text}</text></g>; };

// engraved arrow (gravity / flow)
const Arrow: React.FC<{ x: number; y: number; ang: number; len: number; c?: string; wd?: number; a?: number }> = ({ x, y, ang, len, c = C.red, wd = 10, a = 1 }) => a <= 0 ? null : <g opacity={clamp(a)} transform={`translate(${x},${y}) rotate(${ang})`}>
  <line x1={0} y1={0} x2={len - wd * 2} y2={0} stroke={C.ink} strokeWidth={wd + 5} strokeLinecap="round" /><line x1={0} y1={0} x2={len - wd * 2} y2={0} stroke={c} strokeWidth={wd} strokeLinecap="round" />
  <path d={`M ${len} 0 L ${len - wd * 3.2} ${-wd * 2.1} L ${len - wd * 3.2} ${wd * 2.1} Z`} fill={c} stroke={C.ink} strokeWidth={3} strokeLinejoin="round" /></g>;

// ---- the flat Earth: azimuthal chart on a disc (oblique view). k = squash (ry/rx), water = ocean pooling 0..1, ball = collapse 0..1
const CONT = [[0.32, 0.2, 0.16], [0.55, 1.4, 0.2], [0.6, 2.4, 0.17], [0.45, 3.4, 0.22], [0.62, 4.3, 0.16], [0.4, 5.3, 0.18], [0.7, 0.8, 0.1]];
const blob = (r: number, a: number, sz: number, R: number, i: number) => { const cx = Math.cos(a) * r * R, cy = Math.sin(a) * r * R; const n = 9;
  return 'M ' + [...Array(n)].map((_, j) => { const an = j / n * Math.PI * 2; const rr = sz * R * (0.7 + 0.45 * rnd(i * 13 + j)); return `${(cx + Math.cos(an) * rr * 1.25).toFixed(1)} ${(cy + Math.sin(an) * rr).toFixed(1)}`; }).join(' L ') + ' Z'; };
const Disc: React.FC<{ cx: number; cy: number; R: number; k?: number; th?: number; t: number; water?: number; ball?: number; glow?: number; crack?: number; spin?: number }> = ({ cx, cy, R, k = 0.38, th = 60, t, water = 0, ball = 0, glow = 0, crack = 0, spin = 0 }) => {
  const kk = lerp(k, 1, ball); const RR = R * lerp(1, 0.62, ball); const tt = th * (1 - ball);
  return <g transform={`translate(${cx},${cy})`}>
    {glow > 0 && <circle r={RR * 1.6} fill="url(#glowG)" opacity={glow} />}
    {/* side wall */}
    {tt > 1 && <g><path d={`M ${-RR} 0 A ${RR} ${RR * kk} 0 0 0 ${RR} 0 L ${RR} ${tt} A ${RR} ${RR * kk} 0 0 1 ${-RR} ${tt} Z`} fill={C.rock} stroke={C.ink} strokeWidth={4} />
      <path d={`M ${-RR} 0 A ${RR} ${RR * kk} 0 0 0 ${RR} 0 L ${RR} ${tt} A ${RR} ${RR * kk} 0 0 1 ${-RR} ${tt} Z`} fill="url(#hatch)" />
      {[0.33, 0.66].map((f) => <path key={f} d={`M ${-RR} ${tt * f} A ${RR} ${RR * kk} 0 0 0 ${RR} ${tt * f}`} stroke={C.ink} strokeWidth={2} fill="none" opacity={0.6} />)}</g>}
    {/* top face */}
    <g transform={`scale(1,${kk}) rotate(${spin})`}>
      <circle r={RR} fill={C.sea} stroke={C.ink} strokeWidth={4 / kk} />
      {CONT.map(([r, a, sz], i) => <path key={i} d={blob(r, a, sz, RR, i)} fill={C.land} stroke={C.ink} strokeWidth={2.5 / kk} />)}
      {CONT.map(([r, a, sz], i) => <path key={'h' + i} d={blob(r, a, sz * 0.7, RR, i)} fill="url(#hatch2)" opacity={0.5} />)}
      <circle r={RR * 0.93} fill="none" stroke={C.ice} strokeWidth={RR * 0.1} />
      <circle r={RR * 0.93} fill="none" stroke={C.ink} strokeWidth={1.5 / kk} strokeDasharray="6 8" />
      {[0.25, 0.5, 0.75].map((f) => <circle key={f} r={RR * f} fill="none" stroke={C.ink} strokeWidth={1.4 / kk} opacity={0.5} />)}
      {[...Array(12)].map((_, i) => <line key={i} x1={0} y1={0} x2={Math.cos(i * Math.PI / 6) * RR} y2={Math.sin(i * Math.PI / 6) * RR} stroke={C.ink} strokeWidth={1.2 / kk} opacity={0.4} />)}
      {water > 0 && <g><circle r={RR * 0.29 * water} fill={C.deep} stroke={C.ink} strokeWidth={2 / kk} opacity={0.95} /><circle r={RR * 0.18 * water} fill={C.night2} opacity={0.5} /></g>}
      {crack > 0 && [...Array(8)].map((_, i) => { const a = i * 0.8 + 0.3; let d = `M ${Math.cos(a) * RR * 0.15} ${Math.sin(a) * RR * 0.15}`;
        for (let j = 1; j <= 6; j++) { const rr = RR * (0.15 + 0.8 * j / 6 * crack); const aa = a + (rnd(i * 7 + j) - 0.5) * 0.25; d += ` L ${Math.cos(aa) * rr} ${Math.sin(aa) * rr}`; }
        return <path key={i} d={d} stroke={C.red} strokeWidth={5 / kk} fill="none" strokeLinejoin="round" />; })}
      <circle r={RR * 0.025} fill={C.red} stroke={C.ink} strokeWidth={2} />
      {ball > 0 && <circle r={RR} fill="url(#lavaG)" opacity={glow * 0.9} />}
    </g>
  </g>;
};

// "you": explorer in a brass-helmet pressure suit, engraved style. a = arm wave, step = walk phase
const You: React.FC<{ x: number; y: number; s: number; rot?: number; t: number; walk?: number; jump?: number }> = ({ x, y, s, rot = 0, t, walk = 0, jump = 0 }) => {
  const ph = Math.sin(t * 7) * walk;
  return <g transform={`translate(${x},${y - jump}) rotate(${rot}) scale(${s})`}>
    {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 14} -70 L ${sd * 16 + ph * 22 * sd} -30 L ${sd * 14 + ph * 30 * sd} 0`} stroke={C.ink} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
    {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 14} -70 L ${sd * 16 + ph * 22 * sd} -30 L ${sd * 14 + ph * 30 * sd} 0`} stroke={C.ice} strokeWidth={17} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
    {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 26} -140 L ${sd * 44} ${-104 - ph * 16 * sd} L ${sd * 50} -70`} stroke={C.ink} strokeWidth={22} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
    {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 26} -140 L ${sd * 44} ${-104 - ph * 16 * sd} L ${sd * 50} -70`} stroke={C.ice} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
    <rect x={-32} y={-160} width={64} height={96} rx={20} fill={C.ice} stroke={C.ink} strokeWidth={5} />
    <rect x={-32} y={-160} width={64} height={96} rx={20} fill="url(#hatch2)" opacity={0.35} />
    <rect x={-46} y={-150} width={18} height={66} rx={6} fill={C.brass} stroke={C.ink} strokeWidth={4} />
    <circle cy={-196} r={40} fill={C.brass} stroke={C.ink} strokeWidth={5} />
    <circle cx={6} cy={-196} r={24} fill={C.night2} stroke={C.ink} strokeWidth={4} />
    <path d="M -4 -208 q 8 -6 16 0" stroke={C.parch} strokeWidth={4} fill="none" strokeLinecap="round" />
    <rect x={-22} y={-126} width={44} height={16} fill={C.red} stroke={C.ink} strokeWidth={3} />
  </g>;
};

// our bubble-diver mascot as a little engraved cameo
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; tilt?: number }> = ({ x, y, s, t, wow = 0, tilt = 0 }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.2) * 5}) rotate(${tilt + Math.sin(t * 1.3) * 3}) scale(${s})`}>
    <circle r={100} fill={C.sea2} opacity={0.55} stroke={C.ink} strokeWidth={6} />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill={C.land} stroke={C.ink} strokeWidth={5} />
    <circle cy={-30} r={30} fill={C.ice} stroke={C.ink} strokeWidth={5} /><rect x={-20} y={-42} width={40} height={22} rx={11} fill={C.night2} />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill={C.land} stroke={C.ink} strokeWidth={4} /><rect x={30} y={-2} width={18} height={50} rx={9} fill={C.land} stroke={C.ink} strokeWidth={4} />
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill={C.ink} /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? C.red : C.gold} />
    {wow > 0 && <text x={110} y={-80} fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.red} opacity={wow} stroke={C.parch} strokeWidth={9} paintOrder="stroke">!</text>}</g>);

// HUD: compass clock + readouts (top-right), scale bar (top-left)
const Hud: React.FC<{ min: number; g?: string; tilt?: string; t: number; a?: number }> = ({ min, g, tilt, t, a = 1 }) => (<g opacity={a}>
  <g transform="translate(1790,135)">
    <circle r={98} fill={C.parch} stroke={C.ink} strokeWidth={5} /><circle r={84} fill="none" stroke={C.brass} strokeWidth={10} />
    {[...Array(24)].map((_, i) => <line key={i} x1={0} y1={-74} x2={0} y2={i % 6 === 0 ? -58 : -66} stroke={C.ink} strokeWidth={i % 6 === 0 ? 4 : 2} transform={`rotate(${i * 15})`} />)}
    <path d={`M 0 -66 L 9 0 L 0 14 L -9 0 Z`} fill={C.red} stroke={C.ink} strokeWidth={2} transform={`rotate(${min / 120 * 360})`} />
    <circle r={8} fill={C.ink} />
    <text y={44} fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.ink} textAnchor="middle">{min}</text>
    <text y={-28} fontFamily={FONT} fontWeight={800} fontSize={16} fill={C.ink2} textAnchor="middle" letterSpacing={2}>MINUTE</text></g>
  {(g || tilt) && <g transform="translate(1560,64)">
    <rect x={-150} y={0} width={240} height={tilt ? 130 : 72} fill={C.parch} stroke={C.ink} strokeWidth={4} />
    {g && <text x={-30} y={50} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.ink} textAnchor="middle">{g}</text>}
    {tilt && <text x={-30} y={110} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.red} textAnchor="middle">{tilt}</text>}</g>}
  <g transform="translate(70,70)">
    {[0, 1, 2, 3].map((i) => <rect key={i} x={i * 70} y={0} width={70} height={14} fill={i % 2 ? C.parch : C.ink} stroke={C.ink} strokeWidth={2} />)}
    <text x={0} y={44} fontFamily={FONT} fontWeight={800} fontSize={20} fill={C.ink}>0</text>
    <text x={280} y={44} fontFamily={FONT} fontWeight={800} fontSize={20} fill={C.ink} textAnchor="middle">10,000 KM</text>
    <text x={0} y={-12} fontFamily={FONT} fontWeight={800} fontSize={18} fill={C.ink2} letterSpacing={3} opacity={0.8 + 0.2 * Math.sin(t)}>FLAT EARTH · 40,000 KM</text></g>
</g>);

// compass rose ornament
const Rose: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => <g transform={`translate(${x},${y}) scale(${s}) rotate(${Math.sin(t * 0.4) * 4})`}>
  <circle r={70} fill="none" stroke={C.ink} strokeWidth={3} /><circle r={58} fill="none" stroke={C.ink} strokeWidth={1.5} />
  {[0, 90, 180, 270].map((a) => <path key={a} d="M 0 -90 L 14 0 L 0 14 L -14 0 Z" fill={a ? C.parch2 : C.red} stroke={C.ink} strokeWidth={2.5} transform={`rotate(${a})`} />)}
  {[45, 135, 225, 315].map((a) => <path key={a} d="M 0 -55 L 9 0 L -9 0 Z" fill={C.ink2} transform={`rotate(${a})`} />)}
  <text y={-98} fontFamily={FONT} fontWeight={900} fontSize={26} fill={C.ink} textAnchor="middle">N</text></g>;

// cross-section of the disc (side view, long slab) with gravity arrows tilting toward the centre
const Section: React.FC<{ y: number; t: number; arrows?: number; tilts?: boolean; crack?: number; squeeze?: number }> = ({ y, t, arrows = 0, tilts, crack = 0, squeeze = 0 }) => {
  const x0 = 160, x1 = 1760, h = 110; const cx = (x0 + x1) / 2;
  return <g>
    <rect x={x0} y={y} width={x1 - x0} height={h} fill={C.rock} stroke={C.ink} strokeWidth={5} /><rect x={x0} y={y} width={x1 - x0} height={h} fill="url(#hatch)" />
    <rect x={x0} y={y - 10} width={x1 - x0} height={12} fill={C.land} stroke={C.ink} strokeWidth={3} />
    <rect x={x0 - 6} y={y - 30} width={60} height={32} fill={C.ice} stroke={C.ink} strokeWidth={3} /><rect x={x1 - 54} y={y - 30} width={60} height={32} fill={C.ice} stroke={C.ink} strokeWidth={3} />
    <T x={cx} y={y + h + 50} s={28} c={C.ink2}>NORTH POLE</T><T x={x0 + 40} y={y + h + 50} s={24} c={C.ink2}>RIM</T><T x={x1 - 40} y={y + h + 50} s={24} c={C.ink2}>RIM</T>
    {arrows > 0 && [-1, -0.9, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 0.9, 1].map((f, i) => { const tiltD = [0, 8, 16, 29, 42, 90][[0, 0.25, 0.5, 0.75, 0.9, 1].indexOf(Math.abs(f))];
      const ang = f > 0 ? 90 + tiltD : 90 - tiltD;
      const ax = cx + f * (x1 - x0) / 2 - (Math.abs(f) === 1 ? Math.sign(f) * 70 : 0); const ay = Math.abs(f) === 1 ? y + h / 2 : y - 150;
      return <g key={i} opacity={clamp(arrows * 3 - Math.abs(f) * 1.5)}>
        <Arrow x={ax} y={ay} ang={Math.abs(f) === 1 ? (f > 0 ? 180 : 0) : ang} len={Math.abs(f) === 1 ? 110 : 120} c={C.red} wd={9} />
        {tilts && Math.abs(f) >= 0.5 && Math.abs(f) < 1 && <T x={ax} y={ay - 30} s={28} c={C.red}>{tiltD}°</T>}</g>; })}
    {crack > 0 && [...Array(10)].map((_, i) => { const xx = x0 + 80 + i * 160; let d = `M ${xx} ${y}`; for (let j = 1; j <= 4; j++) d += ` L ${xx + (rnd(i * 5 + j) - 0.5) * 40} ${y + h * j / 4 * crack}`;
      return <path key={i} d={d} stroke={C.red} strokeWidth={5} fill="none" />; })}
    {squeeze > 0 && [-1, 1].map((sd) => [0, 1, 2].map((j) => { const p = ((t * 0.8 + j / 3) % 1);
      return <Arrow key={`${sd}${j}`} x={cx + sd * lerp(780, 140, p)} y={y + h / 2} ang={sd > 0 ? 180 : 0} len={90} c={C.gold} wd={8} a={squeeze * (1 - p)} />; }))}
  </g>;
};

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; still?: boolean }> = ({ t, still }) => (<g><Space t={t} />
  <Disc cx={960} cy={560} R={720} k={0.3} th={70} t={t} spin={t * 2} />
  <You x={1590} y={500} s={0.55} t={t} />
  {!still && <Arrow x={1745} y={575} ang={90} len={110} c={C.gold} wd={8} />}
  <Diver x={300} y={250} s={0.45} t={t} wow={1} tilt={-10} /></g>);
const Hook: React.FC<SP> = ({ t, w }) => <g><HookArt t={t} />
  <Tag x={1520} y={760} text="862 KM DEEP" a={pop(t, w('cliff') + 1.4)} s={40} />
  <Tag x={960} y={150} text="FLAT EARTH" a={pop(t, w('flat'))} c={C.ink} s={56} />
  <Tag x={960} y={250} text="2 HOURS LEFT" a={pop(t, w('two hours') + 1.0)} s={46} />
  {[['FALL OFF?', 'fall off'], ['OCEANS?', 'oceans'], ['GRAVITY?', 'angry']].map(([txt, k], i) => <Tag key={i} x={420 + i * 540} y={860} text={txt} a={pop(t, w(k) + 1.0)} c={C.red} s={42} />)}
  <Hud min={0} t={t} a={0} /></g>;

const Rules: React.FC<SP> = ({ t, w }) => {
  const obl = ease(prog(t, w('thick') - 0.5, 1.4)); const k = lerp(1, 0.3, obl);
  return <g><Parch /><Rose x={250} y={820} s={0.8} t={t} />
    <Disc cx={960} cy={lerp(540, 480, obl)} R={lerp(380, 640, obl)} k={k} th={lerp(0, 80, obl)} t={t} />
    <g opacity={1 - obl}><T x={960} y={560} s={30} c={C.red} a={fade(t, w('North Pole'), 0.4)}>NORTH POLE</T>
      <T x={960} y={140} s={34} c={C.ink} a={fade(t, w('Antarctica'), 0.4)}>ANTARCTICA (THE RIM)</T>
      <g opacity={fade(t, w('wide'), 0.4)}><line x1={580} y1={950} x2={1340} y2={950} stroke={C.ink} strokeWidth={4} /><path d="M 580 950 l 24 -14 v 28 Z M 1340 950 l -24 -14 v 28 Z" fill={C.ink} />
        <T x={960} y={936} s={40} c={C.red}>40,000 KM</T></g></g>
    <g opacity={obl}><line x1={1640} y1={480} x2={1640} y2={560} stroke={C.ink} strokeWidth={4} /><Tag x={1640} y={660} text="~860 KM THICK" a={pop(t, w('thick') + 0.6)} s={40} /></g>
    <You x={1650} y={900} s={0.55} t={t} />
    <Tag x={1650} y={420} text="PRESSURE SUIT" a={pop(t, w('suit'))} c={C.ink} s={30} />
    <Tag x={960} y={860} text="REMEMBER: 860" a={pop(t, w('Remember'))} s={50} />
    <Hud min={0} t={t} a={fade(t, 0.3, 0.5)} /></g>;
};

const M0: React.FC<SP> = ({ t, w }) => {
  const light = fade(t, w('one fifth'), 0.8); const kg = Math.round(lerp(70, 14, ease(prog(t, w('fourteen') - 0.4, 1.2))));
  const jt = w('jump'); const jp = Math.max(0, Math.sin(clamp((t - jt) / 3.2) * Math.PI)); const jumpH = jp * lerp(60, 380, light);
  return <g><Parch />
    <path d="M 0 800 L 1920 800 L 1920 1080 L 0 1080 Z" fill={C.ice} stroke={C.ink} strokeWidth={4} /><rect x={0} y={800} width={1920} height={280} fill="url(#hatch2)" opacity={0.3} />
    <line x1={960} y1={800} x2={960} y2={560} stroke={C.ink} strokeWidth={6} /><path d="M 960 560 l 90 25 l -90 25 Z" fill={C.red} stroke={C.ink} strokeWidth={3} />
    {/* car silhouette */}
    <g transform="translate(1290,800)" opacity={fade(t, w('car') - 0.3, 0.4)}><path d="M -120 0 v -40 q 10 -30 60 -34 l 40 -36 h 90 l 40 36 q 40 4 40 34 v 40 Z" fill={C.red} stroke={C.ink} strokeWidth={4} /><circle cx={-70} cy={0} r={24} fill={C.ink} /><circle cx={80} cy={0} r={24} fill={C.ink} /></g>
    <You x={lerp(700, 1290, clamp((t - w('car')) / 1.8)) * (t > w('car') ? 1 : 0) + (t > w('car') ? 0 : 700)} y={800} s={0.9} t={t} jump={t > w('car') ? Math.sin(clamp((t - w('car')) / 1.8) * Math.PI) * 320 : jumpH} />
    {/* weight scale */}
    <g transform="translate(330,520)"><rect x={-150} y={-80} width={300} height={170} rx={20} fill={C.parch} stroke={C.ink} strokeWidth={5} />
      <T x={0} y={30} s={74} c={kg < 50 ? C.red : C.ink}>{kg} KG</T><T x={0} y={-100} s={28} c={C.ink2}>YOU FEEL</T></g>
    <g transform="translate(1560,520)" opacity={fade(t, w('gravity'), 0.4)}><rect x={-30} y={-200} width={60} height={300} fill={C.parch} stroke={C.ink} strokeWidth={4} />
      <rect x={-22} y={100 - 290 * lerp(1, 0.2, light)} width={44} height={290 * lerp(1, 0.2, light)} fill={C.red} />
      <T x={0} y={150} s={40}>{lerp(1, 0.2, light).toFixed(1)} g</T></g>
    <Tag x={960} y={460} text="1/5 GRAVITY" a={pop(t, w('one fifth') + 0.3)} s={48} />
    <Tag x={960} y={360} text="0.5 M → 2.5 M" a={pop(t, w('half a meter') + 1.5)} c={C.ink} s={40} />
    <Hud min={0} g={`${lerp(1, 0.2, light).toFixed(1)} g`} t={t} /></g>;
};

const M1: React.FC<SP> = ({ t, w }) => {
  const p = lerp(100, 8, ease(prog(t, w('eight percent') - 0.3, 1.4))); const ang = lerp(-120, 120, p / 100);
  const alt = fade(t, w('eighteen'), 0.8);
  return <g><Parch />
    {/* barometer */}
    <g transform="translate(560,520)"><circle r={250} fill={C.parch} stroke={C.ink} strokeWidth={7} /><circle r={226} fill="none" stroke={C.brass} strokeWidth={14} />
      {[...Array(11)].map((_, i) => <g key={i} transform={`rotate(${-120 + i * 24})`}><line x1={0} y1={-200} x2={0} y2={-170} stroke={C.ink} strokeWidth={4} />
        <text y={-140} fontFamily={FONT} fontWeight={800} fontSize={22} fill={C.ink} textAnchor="middle">{i * 10}</text></g>)}
      <path d="M -120 -40 A 210 210 0 0 1 -100 -90" stroke={C.red} strokeWidth={18} fill="none" transform="rotate(-80)" />
      <g transform={`rotate(${ang})`}><path d="M 0 -190 L 12 0 L 0 30 L -12 0 Z" fill={C.red} stroke={C.ink} strokeWidth={3} /></g><circle r={16} fill={C.ink} />
      <T x={0} y={120} s={70} c={p < 20 ? C.red : C.ink}>{Math.round(p)}%</T><T x={0} y={170} s={26} c={C.ink2}>AIR PRESSURE</T></g>
    {/* altitude ladder */}
    <g transform="translate(1300,0)" opacity={alt}>
      <line x1={0} y1={160} x2={0} y2={880} stroke={C.ink} strokeWidth={5} />
      {[0, 5, 10, 15, 20].map((km) => <g key={km}><line x1={-16} y1={880 - km * 34} x2={16} y2={880 - km * 34} stroke={C.ink} strokeWidth={4} /><T x={-30} y={890 - km * 34} s={26} anchor="end">{km} KM</T></g>)}
      <g transform={`translate(120,${880 - 11 * 34})`}><path d="M -60 0 L 60 -6 L 70 0 L 60 6 Z M -10 -2 L 20 -40 L 30 -40 L 20 0 Z M -10 2 L 20 40 L 30 40 L 20 0 Z" fill={C.ink2} /><T x={150} y={10} s={26} anchor="start">JETS 11 KM</T></g>
      <g transform={`translate(130,${880 - 18 * 34 + 40})`}><You x={0} y={0} s={0.4} t={t} /><T x={60} y={-40} s={30} c={C.red} anchor="start">YOU: LIKE 18 KM</T></g></g>
    {fade(t, w('boil'), 0.4) > 0 && [...Array(14)].map((_, i) => { const yy = 860 - ((t * 120 + i * 60) % 240); return <circle key={i} cx={430 + rnd(i) * 260} cy={yy} r={8 + rnd(i + 2) * 10} fill="none" stroke={C.sea} strokeWidth={4} opacity={fade(t, w('boil'), 0.4)} />; })}
    <Tag x={960} y={150} text="CAN'T BREATHE" a={pop(t, w('nothing comes in'))} s={50} />
    <Diver x={1700} y={760} s={0.4} t={t} wow={fade(t, w('seconds'), 0.3)} tilt={14} />
    <Hud min={1} g="0.2 g" t={t} /></g>;
};

const M5: React.FC<SP> = ({ t, w }) => {
  const walk = clamp((t - w('walking')) / 22); const ar = fade(t, w('pulls toward'), 0.8);
  const f = lerp(0, 0.9, walk); const x = 960 + f * 800; const tiltD = f < 0.5 ? f / 0.5 * 16 : lerp(16, 42, (f - 0.5) / 0.4);
  const ball = clamp((t - w('ball')) / 2.2);
  return <g><Parch />
    <Section y={640} t={t} arrows={ar} tilts />
    <You x={x} y={630} s={0.6} rot={-tiltD * fade(t, w('Your feet'), 0.6)} t={t} walk={1} />
    <circle cx={lerp(1500, 980, ease(ball))} cy={618} r={18} fill={C.red} stroke={C.ink} strokeWidth={4} opacity={ball > 0 ? 1 : 0} />
    <Tag x={960} y={160} text="FLAT... OR UPHILL?" a={pop(t, w('Your eyes'))} s={48} c={C.ink} />
    <Tag x={1400} y={300} text={`TILT ${Math.round(tiltD)}°`} a={pop(t, w('tilted'))} s={46} />
    <Hud min={5} g="0.2 g" tilt={`${Math.round(tiltD)}°`} t={t} /></g>;
};

const M10: React.FC<SP> = ({ t, w }) => {
  const wtr = ease(prog(t, w('pile up') - 1, 5)); const flows = fade(t, w('drain'), 0.6);
  return <g><Parch /><Rose x={200} y={800} s={0.7} t={t} />
    <Disc cx={760} cy={520} R={470} k={0.52} th={50} t={t} water={wtr * 1.3} />
    {[...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2 + 0.3; const p = ((t * 0.35 + rnd(i)) % 1); const r = lerp(430, 120, p);
      return <Arrow key={i} x={760 + Math.cos(a) * r} y={520 + Math.sin(a) * r * 0.52} ang={a * 180 / Math.PI + 180} len={70} c={C.sea} wd={8} a={flows * (1 - p) * 1.4} />; })}
    {/* depth compare */}
    <g transform="translate(1520,210)" opacity={fade(t, w('Mariana'), 0.5)}>
      <rect x={-200} y={-50} width={400} height={640} fill={C.parch} stroke={C.ink} strokeWidth={4} />
      <rect x={-140} y={0} width={110} height={56} fill={C.sea} stroke={C.ink} strokeWidth={3} /><T x={-85} y={90} s={24}>TRENCH</T><T x={-85} y={120} s={24}>11 KM</T>
      <rect x={30} y={0} width={110} height={520 * wtr} fill={C.deep} stroke={C.ink} strokeWidth={3} /><T x={85} y={560} s={24} c={C.red}>POLE SEA ~100 KM</T></g>
    <Tag x={760} y={920 - 60} text="DOWNHILL = MIDDLE" a={pop(t, w('downhill'))} s={42} />
    <Tag x={760} y={130} text="~100 KM DEEP" a={pop(t, w('hundred kilometers'))} s={46} />
    <Hud min={10} g="0.2 g" t={t} /></g>;
};

const M20: React.FC<SP> = ({ t, w }) => {
  const over = clamp((t - w('walk over')) / 7); // path: top → corner → side
  const cx = 1100, top = 420, side = 1500; let px = 0, py = 0, rot = 0;
  if (over < 0.45) { px = lerp(700, side - 20, over / 0.45); py = top; rot = 0; }
  else if (over < 0.6) { const a = (over - 0.45) / 0.15 * 90; px = side - 20 + Math.sin(a * Math.PI / 180) * 20; py = top + (1 - Math.cos(a * Math.PI / 180)) * 20; rot = a; }
  else { px = side; py = lerp(top + 20, 780, (over - 0.6) / 0.4); rot = 90; }
  return <g><Space t={t} />
    <path d={`M 0 ${top} L ${side} ${top} Q ${side + 20} ${top} ${side + 20} ${top + 20} L ${side + 20} ${H} L 0 ${H} Z`} fill={C.rock} stroke={C.ink} strokeWidth={5} />
    <path d={`M 0 ${top} L ${side} ${top} Q ${side + 20} ${top} ${side + 20} ${top + 20} L ${side + 20} ${H} L 0 ${H} Z`} fill="url(#hatch)" />
    <rect x={0} y={top - 40} width={side} height={42} fill={C.ice} stroke={C.ink} strokeWidth={4} />
    <You x={px} y={py - (over < 0.45 ? 40 : 0)} s={0.8} rot={rot} t={t} walk={over > 0 && over < 1 ? 1 : 0} />
    <Arrow x={side + 260} y={640} ang={180} len={200} c={C.gold} wd={12} a={fade(t, w('sideways'), 0.5)} />
    <T x={side + 160} y={560} s={40} c={C.gold} stroke={C.night} a={fade(t, w('third'), 0.5)}>0.3 g</T>
    <Tag x={700} y={180} text="THE EDGE OF THE WORLD" a={pop(t, w('edge of the world'))} s={46} />
    <Tag x={700} y={290} text="YOU CAN'T FALL OFF" a={pop(t, w("can't fall off"))} s={46} c={C.ink} />
    <Diver x={1760} y={260} s={0.4} t={t} wow={fade(t, w('walk over') + 3, 0.3)} tilt={-14} />
    <Hud min={20} g="0.3 g" tilt="90°" t={t} /></g>;
};

const M30: React.FC<SP> = ({ t, w }) => {
  const shake = fade(t, 0.6, 0.5) * Math.sin(t * 40) * 4; const bars = fade(t, w('Granite'), 0.5);
  return <g transform={`translate(${shake},0)`}><Parch />
    <Section y={300} t={t} crack={fade(t, w('Cracks'), 1.5)} squeeze={fade(t, w('pulled'), 0.6)} />
    {fade(t, w('volcanoes'), 0.5) > 0 && [0, 1, 2].map((i) => <g key={i} transform={`translate(${520 + i * 440},300)`} opacity={fade(t, w('volcanoes') + i * 0.4, 0.4)}>
      <path d="M -60 0 L 0 -90 L 60 0 Z" fill={C.rock2} stroke={C.ink} strokeWidth={4} />{[...Array(4)].map((_, j) => <circle key={j} cx={(rnd(j + i * 4) - 0.5) * 50} cy={-110 - ((t * 60 + j * 30) % 120)} r={16 + j * 4} fill={C.ink2} opacity={0.5} />)}
      <path d="M -10 -90 L 0 -110 L 10 -90 Z" fill={C.lava} /></g>)}
    <g transform="translate(260,600)" opacity={bars}>
      <T x={0} y={40} s={34} anchor="start">GRANITE CAN HOLD</T><rect x={420} y={10} width={8} height={40} fill={C.sea} stroke={C.ink} strokeWidth={3} /><T x={450} y={42} s={30} anchor="start">0.2 GPa</T>
      <T x={0} y={140} s={34} anchor="start" c={C.red}>THE DISC NEEDS</T><rect x={420} y={110} width={1000 * fade(t, w('Granite') + 0.6, 1.2)} height={40} fill={C.red} stroke={C.ink} strokeWidth={3} /><T x={1300} y={200} s={30} c={C.red}>~100 GPa</T></g>
    <Tag x={960} y={150} text="1,000,000 ATMOSPHERES" a={pop(t, w('million times'))} s={44} />
    <Hud min={30} g="0.2 g" t={t} /></g>;
};

const M45: React.FC<SP> = ({ t, w }) => {
  const slide = ease(prog(t, w('sliding'), 8)); const spd = lerp(0, 1.2, slide);
  return <g><Space t={t} />
    <g transform="translate(330,250)"><circle r={150} fill="url(#moonG)" stroke={C.ink} strokeWidth={5} />{[[40, -30, 26], [-50, 40, 34], [-20, -70, 18], [70, 60, 20]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#cdbb8e" stroke={C.ink} strokeWidth={2} />)}</g>
    <path d="M 160 250 A 700 300 0 0 0 1760 260" stroke={C.parch} strokeWidth={3} strokeDasharray="10 14" fill="none" opacity={0.6} />
    <Disc cx={1100} cy={620} R={lerp(560, 470, slide)} k={lerp(0.32, 0.4, slide)} th={lerp(60, 90, slide)} t={t} crack={0.8} />
    {[...Array(8)].map((_, i) => { const a = i / 8 * Math.PI * 2; return <Arrow key={i} x={1100 + Math.cos(a) * 600} y={620 + Math.sin(a) * 600 * 0.35} ang={a * 180 / Math.PI + 180} len={90} c={C.gold} wd={9} a={fade(t, w('sliding'), 0.6)} />; })}
    <Tag x={330} y={460} text="SAME MASS · SAME ORBIT" a={pop(t, w('mass'))} s={34} c={C.ink} />
    <Tag x={1100} y={150} text={`RIM: ${spd.toFixed(1)} KM/S`} a={pop(t, w('sliding'))} s={46} />
    <Hud min={45} g="0.2 g" t={t} /></g>;
};

const M60: React.FC<SP> = ({ t, w }) => {
  const fold = ease(prog(t, 0.3, 26)); const glow = fade(t, w('heat') - 0.5, 4);
  return <g><Space t={t} />
    <Disc cx={960} cy={520} R={560} k={0.32} th={70} t={t} ball={fold} glow={glow} crack={1} />
    {/* Sun comparison */}
    <g transform="translate(1640,260)" opacity={fade(t, w('Sun'), 0.5)}><circle r={90} fill={C.glow} stroke={C.ink} strokeWidth={4} />{[...Array(12)].map((_, i) => <line key={i} x1={0} y1={-105} x2={0} y2={-140} stroke={C.glow} strokeWidth={8} transform={`rotate(${i * 30 + t * 10})`} />)}
      <T x={0} y={200} s={36} c={C.glow} stroke={C.night}>≈ 4 DAYS OF SUN</T></g>
    <Tag x={420} y={180} text="10³² JOULES" a={pop(t, w('joules'))} s={52} />
    <Tag x={420} y={290} text="MELT ×10" a={pop(t, w('melt'))} s={44} c={C.ink} />
    <Diver x={300} y={760} s={0.45} t={t} wow={fade(t, w('flower'), 0.3)} tilt={10} />
    <Hud min={60} t={t} /></g>;
};

const Arrokoth: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => <g transform={`translate(${x},${y}) scale(${s}) rotate(-15)`}>
  <ellipse cx={-70} cy={0} rx={110} ry={60} fill={C.rock} stroke={C.ink} strokeWidth={5} /><ellipse cx={90} cy={6} rx={78} ry={52} fill={C.rock2} stroke={C.ink} strokeWidth={5} />
  <ellipse cx={-70} cy={0} rx={110} ry={60} fill="url(#hatch2)" opacity={0.5} /></g>;

const Versions: React.FC<SP> = ({ t, w }) => {
  const v2 = w('Version two'); const win = fade(t, w('So the answer'), 0.5); const magma = fade(t, w('magma'), 1.0);
  return <g><Parch />
    {[0, 1].map((i) => { const x = i ? 1400 : 520; const a = pop(t, i ? v2 : 0.4);
      return <g key={i} opacity={clamp(a) * (i === 0 ? lerp(1, 0.45, win) : 1)} transform={`translate(${x},470) scale(${0.85 + 0.15 * eob(a)})`}>
        <rect x={-340} y={-330} width={680} height={640} fill={C.parch} stroke={C.ink} strokeWidth={6} /><rect x={-326} y={-316} width={652} height={612} fill="none" stroke={C.ink} strokeWidth={2} />
        <T x={0} y={-250} s={46} c={C.red}>{i ? 'VERSION 2: ROUND' : 'VERSION 1: FLAT'}</T>
        {i ? <g><circle cx={0} cy={-20} r={150} fill={magma > 0 ? 'url(#lavaG)' : C.sea} stroke={C.ink} strokeWidth={5} />{magma <= 0 && CONT.slice(0, 4).map(([r, aa, sz], j) => <path key={j} d={blob(r * 0.8, aa, sz, 150, j)} fill={C.land} stroke={C.ink} strokeWidth={3} transform="translate(0,-20)" />)}
          <T x={0} y={200} s={30}>LINEWEAVER & NORMAN 2010</T><T x={0} y={245} s={30}>IAU PLANET RULE 2006</T></g>
          : <g><Arrokoth x={0} y={-30} s={1.3} /><T x={0} y={180} s={34}>ARROKOTH · 36 KM</T><T x={0} y={225} s={30}>NEW HORIZONS 2019</T></g>}</g>; })}
    <Tag x={960} y={120} text="ROUND ABOVE ~300 KM" a={pop(t, w('few hundred'))} s={40} c={C.ink} />
    {win > 0 && <rect x={1050} y={130} width={700} height={680} fill="none" stroke={C.red} strokeWidth={14} opacity={win} />}
    <Tag x={1400} y={870} text="THEIA · 4.5 BILLION YRS AGO" a={pop(t, w('Theia'))} s={30} />
    <Hud min={120} t={t} a={0} /></g>;
};

const End: React.FC<SP> = ({ t, w }) => <g><Parch />
  <g opacity={1 - fade(t, w('A:') - 0.6, 0.5)}><Disc cx={960} cy={540} R={560} k={0.34} th={70} t={t} spin={t * 3} /><You x={1480} y={480} s={0.5} t={t} /></g>
  {[0, 1].map((i) => { const x = i ? 1400 : 520; const a = pop(t, w(i ? 'Or B' : 'A:') - 0.2);
    return <g key={i} opacity={clamp(a)} transform={`translate(${x},500) scale(${0.85 + 0.15 * eob(a)})`}>
      <rect x={-330} y={-330} width={660} height={630} fill={i ? C.night : C.sea2} stroke={C.ink} strokeWidth={6} />
      <T x={0} y={-230} s={110} c={C.red}>{i ? 'B' : 'A'}</T>
      {i ? <g><rect x={-250} y={-60} width={360} height={260} fill={C.rock} stroke={C.ink} strokeWidth={4} /><rect x={-250} y={-60} width={360} height={260} fill="url(#hatch)" /><You x={140} y={40} s={0.5} rot={90} t={t} walk={1} /></g>
        : <g><ellipse cx={0} cy={110} rx={260} ry={70} fill={C.deep} stroke={C.ink} strokeWidth={4} /><You x={-150} y={70} s={0.5} t={t} jump={Math.abs(Math.sin(t * 1.5)) * 120} /></g>}
      <T x={0} y={270} s={40} c={i ? C.parch : C.ink} stroke={i ? C.night : C.parch}>{i ? 'WALK OVER THE EDGE' : 'NORTH POLE SEA'}</T></g>; })}
  {[['NO FALLING OFF', 'fall off'], ['OCEANS → MIDDLE', 'oceans'], ['MELTS INTO A BALL', 'melts']].map(([txt, k], i) => <Tag key={i} x={400 + i * 560} y={110} text={txt} a={pop(t, w(k) + 0.6) * (1 - fade(t, w('Now your turn'), 0.5))} s={36} />)}
  <T x={960} y={140} s={80} c={C.red} a={pop(t, w('Now your turn'))}>YOUR PICK?</T>
  <Hud min={120} t={t} a={0} /></g>;

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, m0: M0, m1: M1, m5: M5, m10: M10, m20: M20, m30: M30, m45: M45, m60: M60, versions: Versions, end: End };

// map fold: an accordion of 4 parchment strips with the chapter cartouche folds away to the left
const SceneView: React.FC<{ comp: React.FC<SP>; w: SP['w']; dur: number; first: boolean; title: string }> = ({ comp: Comp, w, dur, first, title }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0.5, 0.6)); const cam = 1 + 0.02 * Math.sin(t * 0.13);
  const sw = (W / 4) * (1 - k);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
    <g transform={`translate(${W / 2},${H / 2}) scale(${cam}) translate(${-W / 2},${-H / 2})`}><Comp t={t} w={w} dur={dur} /></g>
    <Overlay />
    {k < 1 && <g>{[0, 1, 2, 3].map((i) => <g key={i}><rect x={i * sw} y={0} width={sw + 1} height={H} fill={C.parch} /><rect x={i * sw} y={0} width={sw + 1} height={H} fill="url(#speck)" />
        <rect x={i * sw} y={0} width={sw + 1} height={H} fill={C.ink} opacity={i % 2 ? 0.16 * (1 + k) : 0.04} /></g>)}
      <g transform={`translate(${2 * sw},${H / 2}) scale(${1 - k},1)`}><rect x={-560} y={-110} width={1120} height={220} fill={C.parch} stroke={C.ink} strokeWidth={6} />
        <rect x={-544} y={-94} width={1088} height={188} fill="none" stroke={C.ink} strokeWidth={2} />
        <text x={0} y={42} fontFamily={FONT} fontWeight={900} fontSize={120} fill={C.red} textAnchor="middle">{title}</text></g></g>}
  </svg></AbsoluteFill>;
};

export const FlatEarth: React.FC<FlatEarthProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.parch }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key];
      const w = (word: string, n = 0) => { const hits = sc.sents.filter((s) => s.text.toLowerCase().includes(word.toLowerCase())); return hits[n] ? hits[n].start : 9999; };
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}>
        <SceneView comp={Comp} w={w} dur={sc.dur} first={i === 0} title={sc.title} /></Sequence>; })}
    <Captions words={words} hot={/\d|FLAT|EDGE|GRAVITY|OCEANS|RIM|NORTH|POLE|FIFTH|MAGMA|ROUND|MOON|SUN|^A$|^B$|THEIA|ARROKOTH|GRANITE/} accent={C.gold} bottom={70} size={62} />
  </AbsoluteFill>;
};

// thumbnail art: a huge bright flat Earth disc floating in space, explorer peeking over the edge, diver in shock;
// bottom-right kept calm for the time badge, left side for the frame text
export const FlatThumbArt: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
  <Space t={0.5} />
  <circle cx={1240} cy={470} r={760} fill="url(#glowG)" opacity={0.35} />
  <Disc cx={1240} cy={470} R={660} k={0.34} th={110} t={0} />
  <You x={1650} y={330} s={0.9} rot={20} t={0} />
  <Diver x={560} y={860} s={0.8} t={0} wow={1} tilt={-12} /></svg></AbsoluteFill>;

// Thumbnail v2 (28 Dec, CTR fix): round globe → arrow → big cracking flat disc with YOU on the rim. One clear idea.
export const FlatThumbArt2: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
  <Space t={0.5} />
  <circle cx={1240} cy={620} r={760} fill="url(#glowG)" opacity={0.4} />
  <Disc cx={1240} cy={640} R={600} k={0.36} th={110} t={0} crack={0.55} />
  <You x={1720} y={520} s={1.1} rot={16} t={0} />
  <g transform="translate(330,800)">
    <Disc cx={0} cy={0} R={210} k={0.38} th={40} t={0} ball={1} />
  </g>
  <path d="M560,800 Q620,740 700,740" stroke="#ffd21f" strokeWidth={26} fill="none" strokeLinecap="round" />
  <path d="M672,700 L730,742 L676,790" stroke="#ffd21f" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
</svg></AbsoluteFill>;
