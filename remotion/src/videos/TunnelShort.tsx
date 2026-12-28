// Short #20: You Fell Through Earth for 38 Minutes – PAPER-CUT DIORAMA look (original, genre only).
// Everything is layered cut paper on kraft card: each shape is drawn twice, a soft offset shadow copy (class "sh",
// recoloured by a <style> rule, no SVG filters) and the coloured sheet on top, plus fixed paper speckles.
// Earth = paper cross-section (crust / mantle / outer core / inner core) with a pole-to-pole tunnel.
// HUD = paper COUNTDOWN CLOCK (minutes 0 → 38, filled wedge) + a pinned paper tag (depth / speed) + mini-Earth locator.
// Transition = PAPER PEEL: the next sheet slides up from the bottom with a torn edge. Loop: end → hook art.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type TunnelShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { kraft: '#e6cfa7', kraft2: '#d9bd8f', ink: '#2b1d14', land: '#5f9447', land2: '#4a7a37', sea: '#3d79a8', sea2: '#2c5d86',
  crust: '#8a5a3c', mantle: '#d9733a', mantle2: '#c45f2c', outer: '#f2b134', inner: '#fff1c1', tunnel: '#22160f',
  red: '#d6402b', cream: '#fff8ea', blue: '#7fb6e0', yellow: '#ffd23f', ice: '#f4fbff', glow: '#ff8a2a', white: '#ffffff' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.35) => back(prog(t, a, d));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };

const PaperStyle = () => <style>{`.sh *{fill:rgba(70,40,15,0.32)!important;stroke:none!important}`}</style>;
// cut-paper layer: shadow copy + the sheet
const Cut: React.FC<{ dx?: number; dy?: number; children: React.ReactNode }> = ({ dx = 7, dy = 9, children }) =>
  <g><g className="sh" transform={`translate(${dx},${dy})`}>{children}</g>{children}</g>;

const Txt: React.FC<{ x: number; y: number; size: number; col?: string; a?: number; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; sc?: number }> = ({ x, y, size, col = C.ink, a = 1, children, anchor = 'middle', sc = 1 }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor={anchor} opacity={clamp(a)} transform={`translate(${x},${y}) scale(${sc}) translate(${-x},${-y})`} letterSpacing={size * 0.02}>{children}</text>;

// paper label (torn-corner card) with text; pops in
const Label: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; bg?: string; a: number; rot?: number }> = ({ x, y, text, size = 64, col = C.ink, bg = C.cream, a, rot = -2 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.66 + 70, h = size * 1.55;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}><Cut dx={8} dy={10}>
    <path d={`M${-w / 2},${-h / 2} L${w / 2 - 18},${-h / 2} L${w / 2},${-h / 2 + 16} L${w / 2},${h / 2} L${-w / 2 + 14},${h / 2} L${-w / 2},${h / 2 - 12} Z`} fill={bg} />
    <circle cx={-w / 2 + 26} cy={-h / 2 + 22} r={9} fill={C.red} /></Cut>
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor="middle">{text}</text></g>;
};

const Kraft: React.FC<{ col?: string }> = ({ col = C.kraft }) => <g><rect width={W} height={H} fill={col} />
  {[...Array(140)].map((_, i) => <rect key={i} x={rnd(i) * W} y={rnd(i + 140) * H} width={2 + rnd(i + 3) * 5} height={1.5 + rnd(i + 5) * 2} fill={rnd(i + 9) > 0.5 ? C.kraft2 : '#f2e2c4'} opacity={0.8} transform={`rotate(${rnd(i + 7) * 180} ${rnd(i) * W} ${rnd(i + 140) * H})`} />)}</g>;

// wavy circle path (cut-paper edge)
const blob = (cx: number, cy: number, r: number, wob = 0.012, n = 64, seed = 0) => {
  let d = ''; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; const rr = r * (1 + wob * Math.sin(a * 7 + seed) + wob * 0.6 * Math.sin(a * 13 + seed * 2));
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`; } return d + 'Z'; };

// paper Earth cross-section with tunnel; pos = 0 (north pole) .. 1 (south pole) of "you"; glow = core glow pulse
const Earth: React.FC<{ cx: number; cy: number; R: number; pos?: number; you?: boolean; path?: number; t: number }> = ({ cx, cy, R, pos = 0, you = true, path = 0, t }) => {
  const ty = cy - R + pos * 2 * R;
  return <g>
    <Cut dx={R * 0.025} dy={R * 0.03}><path d={blob(cx, cy, R, 0.01, 72, 1)} fill={C.sea} />
      {[0, 1, 2, 3].map((i) => { const a0 = i * 1.6 + 0.4; const a1 = a0 + 0.7 + rnd(i) * 0.5;
        return <path key={i} d={`M${cx + Math.cos(a0) * R * 1.003},${cy + Math.sin(a0) * R * 1.003} A${R} ${R} 0 0 1 ${cx + Math.cos(a1) * R * 1.003},${cy + Math.sin(a1) * R * 1.003} L${cx + Math.cos(a1) * R * 0.95},${cy + Math.sin(a1) * R * 0.95} A${R * 0.95} ${R * 0.95} 0 0 0 ${cx + Math.cos(a0) * R * 0.95},${cy + Math.sin(a0) * R * 0.95}Z`} fill={i % 2 ? C.land : C.land2} />; })}
    </Cut>
    <Cut dx={R * 0.02} dy={R * 0.024}><path d={blob(cx, cy, R * 0.94, 0.008, 72, 2)} fill={C.crust} /></Cut>
    <Cut dx={R * 0.02} dy={R * 0.024}><path d={blob(cx, cy, R * 0.9, 0.01, 72, 3)} fill={C.mantle} /></Cut>
    <path d={blob(cx, cy, R * 0.74, 0.02, 72, 4)} fill={C.mantle2} opacity={0.5} />
    <Cut dx={R * 0.018} dy={R * 0.022}><path d={blob(cx, cy, R * 0.546, 0.012, 64, 5)} fill={C.outer} /></Cut>
    <Cut dx={R * 0.015} dy={R * 0.018}><path d={blob(cx, cy, R * 0.19 * (1 + 0.03 * Math.sin(t * 4)), 0.02, 48, 6)} fill={C.inner} /></Cut>
    {/* tunnel */}
    <rect x={cx - R * 0.035} y={cy - R * 1.01} width={R * 0.07} height={R * 2.02} fill={C.tunnel} />
    {[...Array(14)].map((_, i) => <rect key={i} x={cx - R * 0.035} y={cy - R + (i + 0.5) * R / 7} width={R * 0.07} height={2} fill={C.cream} opacity={0.12} />)}
    {/* ice caps at both poles */}
    <Cut dx={4} dy={5}><path d={`M${cx - R * 0.2},${cy - R * 0.985} Q${cx},${cy - R * 1.06} ${cx + R * 0.2},${cy - R * 0.985} L${cx + R * 0.05},${cy - R * 0.97} L${cx - R * 0.05},${cy - R * 0.97}Z`} fill={C.ice} />
      <path d={`M${cx - R * 0.2},${cy + R * 0.985} Q${cx},${cy + R * 1.06} ${cx + R * 0.2},${cy + R * 0.985} L${cx + R * 0.05},${cy + R * 0.97} L${cx - R * 0.05},${cy + R * 0.97}Z`} fill={C.ice} /></Cut>
    {path > 0 && <path d={`M${cx + R * 0.09},${cy - R} L${cx + R * 0.09},${cy - R + 2 * R * path}`} stroke={C.red} strokeWidth={Math.max(3, R * 0.014)} strokeDasharray={`${R * 0.04} ${R * 0.03}`} fill="none" />}
    {you && <circle cx={cx} cy={ty} r={Math.max(7, R * 0.045)} fill={C.yellow} stroke={C.ink} strokeWidth={Math.max(2, R * 0.01)} />}
  </g>;
};

// "you": paper cut-out person in a yellow suit. pose: 0 fall (arms up), 1 float (star), 2 reach (one arm up)
const You: React.FC<{ x: number; y: number; s?: number; pose?: number; rot?: number; t: number }> = ({ x, y, s = 1, pose = 0, rot = 0, t }) => {
  const wig = Math.sin(t * 9) * 8; const arm = pose === 1 ? [-60, 60] : pose === 2 ? [-170, 40] : [-150 + wig, 150 - wig];
  const leg = pose === 1 ? [-30, 30] : [-12 - wig / 2, 12 + wig / 2];
  const limb = (ang: number, ox: number, oy: number, L: number, col: string) => <rect x={-13} y={0} width={26} height={L} rx={13} fill={col} transform={`translate(${ox},${oy}) rotate(${ang})`} />;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}><Cut dx={6} dy={8}>
    {limb(arm[0], -30, -40, 85, C.yellow)}{limb(arm[1], 30, -40, 85, C.yellow)}
    {limb(leg[0], -18, 40, 95, C.ink)}{limb(leg[1], 18, 40, 95, C.ink)}
    <rect x={-42} y={-60} width={84} height={120} rx={30} fill={C.yellow} />
    <rect x={-42} y={-10} width={84} height={16} fill={C.red} />
    <circle cx={0} cy={-100} r={44} fill="#f1c9a0" />
    <path d="M-44,-108 Q0,-160 44,-108 L44,-118 Q0,-170 -44,-118Z" fill={C.ink} /></Cut>
    <circle cx={-15} cy={-100} r={6} fill={C.ink} /><circle cx={15} cy={-100} r={6} fill={C.ink} />
    <ellipse cx={0} cy={-78} rx={pose === 1 ? 14 : 9} ry={pose === 1 ? 6 : 11} fill={C.ink} /></g>;
};

// our bubble-diver cameo (paper): big round bubble helmet, wide eyes
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; shock?: boolean }> = ({ x, y, s = 1, t, shock }) =>
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 6}) scale(${s})`}><Cut dx={6} dy={8}>
    <rect x={-48} y={30} width={96} height={90} rx={34} fill={C.red} />
    <circle cx={0} cy={0} r={70} fill={C.blue} opacity={0.9} /><circle cx={0} cy={6} r={46} fill="#f1c9a0" /></Cut>
    <circle cx={-16} cy={0} r={shock ? 11 : 7} fill={C.white} stroke={C.ink} strokeWidth={4} /><circle cx={16} cy={0} r={shock ? 11 : 7} fill={C.white} stroke={C.ink} strokeWidth={4} />
    <circle cx={-16} cy={1} r={4} fill={C.ink} /><circle cx={16} cy={1} r={4} fill={C.ink} />
    <ellipse cx={0} cy={26} rx={shock ? 10 : 8} ry={shock ? 12 : 4} fill={C.ink} />
    <path d="M-48,-30 Q-30,-58 0,-62" stroke={C.white} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /></g>;

// HUD: countdown clock (minutes elapsed of 38), tag (depth / speed), mini-Earth locator
const Hud: React.FC<{ min: number; tag?: string; tag2?: string; pos?: number; t: number }> = ({ min, tag, tag2, pos, t }) => {
  const f = clamp(min / 38); const a = f * Math.PI * 2 - Math.PI / 2; const cx = 170, cy = 250, r = 100;
  const wedge = f >= 1 ? `M${cx},${cy - r}A${r} ${r} 0 1 1 ${cx - 0.01},${cy - r}Z` : `M${cx},${cy}L${cx},${cy - r}A${r} ${r} 0 ${f > 0.5 ? 1 : 0} 1 ${cx + Math.cos(a) * r},${cy + Math.sin(a) * r}Z`;
  return <g>
    <Cut dx={7} dy={9}><circle cx={cx} cy={cy} r={r + 18} fill={C.cream} /></Cut>
    <path d={wedge} fill={C.red} opacity={0.85} />
    {[...Array(12)].map((_, i) => <rect key={i} x={cx - 3} y={cy - r - 12} width={6} height={16} fill={C.ink} transform={`rotate(${i * 30} ${cx} ${cy})`} />)}
    <line x1={cx} y1={cy} x2={cx + Math.cos(a) * r * 0.9} y2={cy + Math.sin(a) * r * 0.9} stroke={C.ink} strokeWidth={10} strokeLinecap="round" />
    <circle cx={cx} cy={cy} r={12} fill={C.ink} />
    <Cut dx={5} dy={6}><rect x={cx - 92} y={cy + 132} width={184} height={70} rx={10} fill={C.ink} /></Cut>
    <text x={cx} y={cy + 182} fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.yellow} textAnchor="middle">{`${Math.floor(min)}:${String(Math.floor((min % 1) * 60)).padStart(2, '0')}`}</text>
    {tag && <g transform="translate(560,150) rotate(2)"><Cut dx={7} dy={9}><rect x={0} y={0} width={460} height={tag2 ? 190 : 120} fill={C.cream} /></Cut>
      <circle cx={230} cy={14} r={11} fill={C.red} />
      <text x={230} y={86} fontFamily={FONT} fontWeight={900} fontSize={tag.length > 12 ? 48 : 58} fill={C.ink} textAnchor="middle">{tag}</text>
      {tag2 && <text x={230} y={160} fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.red} textAnchor="middle">{tag2}</text>}</g>}
    {pos !== undefined && <g><Earth cx={950} cy={490} R={95} pos={pos} t={t} /></g>}
  </g>;
};

// tunnel close-up: two paper walls scrolling up (you fall); colour by depth band
const Walls: React.FC<{ t: number; speed: number; col: string; col2: string; glow?: number; dir?: number }> = ({ t, speed, col, col2, glow = 0, dir = 1 }) => {
  const band = 160; const off = ((t * speed * dir) % band + band) % band;
  return <g>
    <rect width={W} height={H} fill={C.tunnel} />
    {glow > 0 && <rect x={250} y={0} width={580} height={H} fill={C.glow} opacity={0.16 * glow} />}
    {[0, 1].map((side) => <g key={side}><Cut dx={side ? -10 : 10} dy={0}>
      {[...Array(15)].map((_, i) => { const y = i * band - off - band; const xw = 250 + 30 * Math.sin(i * 1.9 + Math.floor((t * speed * dir) / band) * 0.7);
        return <path key={i} d={side ? `M${W},${y} L${W - xw},${y + 20} L${W - xw + 20},${y + band + 10} L${W},${y + band}Z` : `M0,${y} L${xw},${y + 10} L${xw - 18},${y + band + 20} L0,${y + band}Z`} fill={i % 2 ? col : col2} />; })}
    </Cut></g>)}
    {[...Array(16)].map((_, i) => { const x = 300 + rnd(i) * 480; const y = ((rnd(i + 20) * H - t * speed * 2.2 * dir) % H + H) % H;
      return <rect key={i} x={x} y={y} width={5} height={speed * 0.35} fill={C.cream} opacity={0.35} />; })}
  </g>;
};

const Hook: React.FC<SP> = ({ t, s }) => <HookArt t={t} clock={1 + 0.15 * Math.sin(Math.PI * prog(t, s(1), 0.4))} path={fade(t, s(2), 0.9)} />;
const HookArt: React.FC<{ t: number; clock?: number; path?: number }> = ({ t, clock = 1, path = 0 }) => <g>
  <Kraft />
  <Earth cx={540} cy={930} R={500} pos={0} you={false} path={path} t={t} />
  <You x={540} y={300 + Math.sin(t * 3) * 6} s={0.95} pose={0} t={t} />
  <Label x={540} y={1530 - 100} text="POLE → POLE" size={50} bg={C.cream} a={1} rot={-3} />
  <g transform={`translate(830,250) scale(${clock}) rotate(4)`}>
    <Cut dx={10} dy={12}><circle cx={0} cy={0} r={175} fill={C.cream} /></Cut>
    <circle cx={0} cy={0} r={150} fill="none" stroke={C.red} strokeWidth={14} />
    <text x={0} y={34} fontFamily={FONT} fontWeight={900} fontSize={112} fill={C.ink} textAnchor="middle">38</text>
    <text x={0} y={92} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.red} textAnchor="middle">MIN</text></g>
  <Diver x={150} y={250} s={0.9} t={t} shock />
</g>;

const One: React.FC<SP> = ({ t, s }) => {
  const sp = lerp(400, 1500, prog(t, 0, 6)); const kmh = Math.round(lerp(0, 2000, ease(prog(t, s(2) - 0.6, 1.2))));
  return <g><Walls t={t} speed={sp} col={C.crust} col2="#6e452c" />
    <You x={540 + Math.sin(t * 2) * 20} y={900} s={1.4} pose={0} t={t} />
    <g opacity={fade(t, s(1), 0.3)} transform="translate(540,560)"><Cut dx={7} dy={9}><circle r={95} fill={C.cream} /></Cut>
      <text y={-6} fontFamily={FONT} fontWeight={900} fontSize={52} fill={C.ink} textAnchor="middle">AIR</text>
      <text y={44} fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.ink} textAnchor="middle">0 %</text>
      <line x1={-80} y1={70} x2={80} y2={-70} stroke={C.red} strokeWidth={16} strokeLinecap="round" /></g>
    <Label x={540} y={1300} text={`${kmh.toLocaleString('en-US')} KM/H`} size={92} a={pop(t, s(2) - 0.5)} bg={C.yellow} />
    <Hud min={lerp(0, 1, prog(t, 0, 1.5))} tag="18 KM DOWN" pos={0.003} t={t} /></g>;
};

const Two: React.FC<SP> = ({ t, s }) => {
  const g = fade(t, s(2), 1.0); const deg = Math.round(lerp(0, 2000, ease(prog(t, s(3), 1.0))));
  return <g><Walls t={t} speed={1800} col={g > 0.5 ? C.mantle : C.crust} col2={g > 0.5 ? C.mantle2 : '#6e452c'} glow={g} />
    <You x={540} y={880} s={1.3} pose={0} rot={Math.sin(t) * 6} t={t} />
    <g transform="translate(860,1040)" opacity={fade(t, s(3) - 0.2, 0.3)}><Cut dx={6} dy={8}><rect x={-34} y={-260} width={68} height={300} rx={34} fill={C.cream} /><circle cx={0} cy={60} r={56} fill={C.cream} /></Cut>
      <rect x={-16} y={-240 + 260 * (1 - deg / 2000)} width={32} height={260 * deg / 2000 + 20} fill={C.red} /><circle cx={0} cy={60} r={40} fill={C.red} /></g>
    <Label x={430} y={1300} text={`~${deg.toLocaleString('en-US')} °C`} size={86} a={pop(t, s(3) - 0.2)} bg={C.cream} col={C.red} />
    <Diver x={180} y={1150} s={0.8} t={t} shock />
    <Hud min={lerp(9.9, 10, prog(t, 0, 1))} tag="1,700 KM DOWN" pos={0.13} t={t} /></g>;
};

const Three: React.FC<SP> = ({ t, s }) => {
  const zoom = ease(prog(t, 0, 1.6)); const w0 = fade(t, s(3), 0.4);
  return <g><Kraft col="#2a1c12" />
    {[...Array(8)].map((_, i) => <Cut key={i} dx={8} dy={10}><circle cx={540} cy={880} r={lerp(900, 300 + i * 70, zoom) * (1 + i * 0.06)} fill={i < 3 ? C.inner : i < 6 ? C.outer : C.mantle} opacity={i === 0 ? 1 : 0} /></Cut>)}
    <Cut dx={10} dy={12}><path d={blob(540, 880, lerp(1400, 520, zoom), 0.02, 64, 8)} fill={C.outer} /></Cut>
    <Cut dx={10} dy={12}><path d={blob(540, 880, lerp(900, 330, zoom), 0.025, 64, 9)} fill={C.inner} /></Cut>
    <rect x={500} y={0} width={80} height={H} fill={C.tunnel} opacity={0.85} />
    <You x={540 + Math.sin(t * 1.3) * 30} y={880 + Math.cos(t * 1.1) * 20} s={1.35} pose={w0 > 0.5 ? 1 : 0} rot={t * 25 * w0} t={t} />
    <Label x={540} y={1190} text="28,000+ KM/H" size={80} a={pop(t, s(2))} bg={C.yellow} rot={2} />
    <g transform="translate(540,1385)" opacity={w0}><Cut dx={7} dy={9}><rect x={-190} y={-70} width={380} height={130} rx={24} fill={C.cream} /></Cut>
      <text y={28} fontFamily={FONT} fontWeight={900} fontSize={84} fill={C.red} textAnchor="middle">0 KG</text></g>
    <Hud min={lerp(18.9, 19, prog(t, 0, 1))} tag="THE CENTER" tag2="~5,200 °C" pos={0.5} t={t} /></g>;
};

const Four: React.FC<SP> = ({ t, s }) => {
  const sp = lerp(1800, 500, prog(t, s(2), 2.5)); const pull = fade(t, s(1), 0.4);
  return <g><Walls t={t} speed={sp} col={C.mantle} col2={C.mantle2} glow={0.5} />
    <You x={540} y={820} s={1.3} pose={0} rot={180} t={t} />
    {[0, 1, 2].map((i) => <g key={i} opacity={pull} transform={`translate(${380 + i * 160},${1120 + ((t * 120 + i * 40) % 140)})`}>
      <Cut dx={5} dy={6}><path d="M-22,-90 L22,-90 L22,0 L50,0 L0,70 L-50,0 L-22,0Z" fill={C.red} /></Cut></g>)}
    <Label x={540} y={670} text="GRAVITY PULLS BACK" size={50} a={pop(t, s(1))} bg={C.cream} rot={-2} />
    <Hud min={lerp(29.9, 30, prog(t, 0, 1))} tag="CLIMBING UP" tag2="SLOWER…" pos={0.8} t={t} /></g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const rise = ease(prog(t, 0, s(1) + 1.2)); const back2 = ease(prog(t, s(3) - 0.3, 1.2)); const reach = fade(t, s(2), 0.5);
  const y = lerp(1500, 1010, rise) + back2 * 700;
  return <g><Kraft col="#cfe3f2" />
    <circle cx={430} cy={260} r={60} fill={C.yellow} opacity={0.9} />
    <rect x={470} y={1060} width={140} height={H - 1060} fill={C.tunnel} />
    <You x={540} y={y} s={1.25} pose={2} t={0} />
    <Cut dx={8} dy={10}><path d={`M0,1060 L470,1060 L470,${H} L0,${H}Z`} fill={C.ice} /><path d={`M610,1060 L${W},1060 L${W},${H} L610,${H}Z`} fill={C.ice} /></Cut>
    {[0, 1, 2, 3].map((i) => <rect key={i} x={i % 2 ? 640 + i * 70 : 60 + i * 90} y={1120 + i * 60} width={120} height={14} rx={7} fill="#d6ebf7" />)}
    <Label x={540} y={560} text="0 KM/H" size={92} a={pop(t, s(1) + 1.0)} bg={C.yellow} />
    <Label x={540} y={760} text="GRAB THE EDGE!" size={62} a={pop(t, s(2))} bg={C.cream} col={C.red} rot={2} />
    <g opacity={fade(t, s(3) - 0.2, 0.3)} transform="translate(540,1290)"><Cut dx={7} dy={9}><rect x={-170} y={-80} width={340} height={150} rx={30} fill={C.cream} /></Cut>
      <text y={40} fontFamily={FONT} fontWeight={900} fontSize={130} fill={C.red} textAnchor="middle">∞</text></g>
    <Diver x={880} y={920} s={0.85} t={t} shock={reach > 0.5} />
    <Hud min={lerp(37, 38, prog(t, 0, s(1) + 0.8))} tag="SOUTH POLE" pos={1 - back2 * 0.3} t={t} /></g>;
};

const End: React.FC<SP> = ({ t, s, dur }) => {
  const loop = prog(t, s(2) - 0.1, 0.5);
  return <g><Kraft />
    {[0, 1].map((i) => { const x = i ? 790 : 290; const a = pop(t, 0.2 + i * 0.3);
      return <g key={i} transform={`translate(${x},920) rotate(${i ? 3 : -3}) scale(${a})`} opacity={a > 0 ? 1 : 0}>
        <Cut dx={9} dy={11}><rect x={-220} y={-340} width={440} height={680} rx={20} fill={i ? C.tunnel : '#cfe3f2'} /></Cut>
        {!i && <rect x={-220} y={60} width={440} height={280} fill={C.ice} />}
        {i ? <g><text x={0} y={70} fontFamily={FONT} fontWeight={900} fontSize={220} fill={C.red} textAnchor="middle">∞</text><You x={0} y={-10 + Math.sin(t * 3) * 120} s={0.6} pose={1} rot={t * 90} t={t} /></g>
          : <You x={0} y={120} s={0.75} pose={2} t={0} />}
        <text x={0} y={-240} fontFamily={FONT} fontWeight={900} fontSize={120} fill={i ? C.yellow : C.red} textAnchor="middle">{i ? 'B' : 'A'}</text>
        <text x={0} y={300} fontFamily={FONT} fontWeight={900} fontSize={40} fill={i ? C.cream : C.ink} textAnchor="middle">{i ? 'FALL FOREVER' : 'GRAB THE EDGE'}</text></g>; })}
    <Label x={540} y={400} text="YOUR PICK?" size={84} a={pop(t, 0.1)} bg={C.yellow} />
    {loop > 0 && <g opacity={loop}><HookArt t={0} /></g>}</g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, one: One, two: Two, three: Three, four: Four, twist: Twist, end: End };

// PAPER PEEL: the new sheet slides up from below with a torn top edge and a shadow
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; idx: number }> = ({ comp: Comp, s, dur, first, idx }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.42)); const top = (1 - k) * (H + 80);
  let edge = `M0,${top}`; for (let i = 0; i <= 24; i++) edge += ` L${i * W / 24},${top + (rnd(i + idx * 31) - 0.5) * 50}`;
  const clip = `${edge} L${W},${H + 100} L0,${H + 100}Z`;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <PaperStyle />
    <defs><clipPath id={`peel${idx}`}><path d={clip} /></clipPath></defs>
    {k < 1 && <path d={clip} fill="rgba(60,35,15,0.35)" transform="translate(0,-18)" />}
    <g clipPath={k < 1 ? `url(#peel${idx})` : undefined}><Comp t={t} s={s} dur={dur} /></g>
  </svg></AbsoluteFill>;
};

export const TunnelShort: React.FC<TunnelShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.kraft }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.45 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} idx={i} /></Sequence>; })}
    <Captions words={words} hot={/\d|EARTH|MINUTE|THIRTY|EIGHT|NINETEEN|TEN|ONE|THOUSAND|HUNDRED|CENTER|NOTHING|ORANGE|DEGREES|GRAVITY|EDGE|FOREVER|NEVER|^A$|^B$/} accent={C.yellow} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art: big paper Earth cut open with the tunnel, you falling in, big clock (BIG HERO frame added by thumb_hero.js)
export const TunnelShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <PaperStyle /><Kraft />
  <Earth cx={540} cy={1330} R={560} pos={0} you={false} path={0.5} t={0} />
  <You x={540} y={900} s={1.3} pose={0} t={0.2} />
  <Diver x={890} y={1700} s={1.1} t={0} shock /></svg></AbsoluteFill>;
