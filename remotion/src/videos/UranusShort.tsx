// Short: What If You Fell Into Uranus? – UKIYO-E WOODBLOCK look (original, genre only).
// Cream washi paper, flat ink keylines, Prussian-blue / indigo "bokashi" gradients, teal Uranus, curling cloud-wave
// crests with claw foam, vermilion seal stamps, ochre accents, fixed paper fibres (no SVG filters).
// Transition = SHOJI SLIDE: two lattice paper screens close from the sides and slide open on the new scene.
// HUD = vertical cartouche (step title) + red seal number at top, and a right-side DEPTH SCROLL bar (cloud top → mantle).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type UranusShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const P = { paper: '#efe3c8', paper2: '#e4d4b2', ink: '#1b1a22', indigo: '#14213d', prus: '#1f3a6b', blue: '#3f6ea5', teal: '#6fc0bd', teal2: '#a9dcd3', aqua: '#4c9a9c', red: '#cf3f2c', ochre: '#d9a441', sick: '#b9b34a', white: '#fbf6e9', ice: '#d8ecf2' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

const Defs: React.FC = () => (<defs>
  <linearGradient id="skyB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.indigo} /><stop offset="0.45" stopColor={P.prus} /><stop offset="1" stopColor={P.paper} /></linearGradient>
  <linearGradient id="cloudB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.teal2} /><stop offset="0.5" stopColor={P.teal} /><stop offset="1" stopColor={P.aqua} /></linearGradient>
  <linearGradient id="deepB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.aqua} /><stop offset="0.45" stopColor={P.prus} /><stop offset="0.8" stopColor={P.indigo} /><stop offset="1" stopColor="#5a1f22" /></linearGradient>
  <linearGradient id="sickB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.teal} /><stop offset="0.6" stopColor={P.sick} /><stop offset="1" stopColor={P.ochre} /></linearGradient>
  <radialGradient id="planetB" cx="0.38" cy="0.32" r="0.75"><stop offset="0" stopColor={P.teal2} /><stop offset="0.55" stopColor={P.teal} /><stop offset="1" stopColor={P.aqua} /></radialGradient>
  <radialGradient id="glowR"><stop offset="0" stopColor={P.ochre} stopOpacity={0.9} /><stop offset="0.5" stopColor={P.red} stopOpacity={0.5} /><stop offset="1" stopColor={P.red} stopOpacity={0} /></radialGradient>
  <pattern id="fib" width={180} height={180} patternUnits="userSpaceOnUse">{[...Array(14)].map((_, i) => <path key={i} d={`M ${rnd(i) * 180} ${rnd(i + 20) * 180} q ${10 + rnd(i + 3) * 20} ${rnd(i + 7) * 10 - 5} ${24 + rnd(i + 5) * 26} ${rnd(i + 9) * 12 - 6}`} stroke="#8a7650" strokeWidth={1.4} fill="none" opacity={0.35} />)}</pattern>
  <pattern id="lattice" width={135} height={160} patternUnits="userSpaceOnUse"><rect width={135} height={160} fill={P.paper} /><rect width={135} height={160} fill="none" stroke="#6b4a2b" strokeWidth={8} /></pattern>
</defs>);

// paper + fibres (always on top at low opacity → woodblock print feel)
const Fibres: React.FC = () => <rect width={W} height={H} fill="url(#fib)" />;

// woodblock stars: little crosses
const Stars: React.FC<{ t: number; n?: number; h?: number }> = ({ t, n = 40, h = 1100 }) => <g>{[...Array(n)].map((_, i) => { const x = rnd(i) * W, y = rnd(i + 40) * h, r = 5 + rnd(i + 9) * 7; const o = 0.55 + 0.45 * Math.sin(t * 2 + i);
  return <path key={i} d={`M ${x - r} ${y} L ${x + r} ${y} M ${x} ${y - r} L ${x} ${y + r}`} stroke={P.paper} strokeWidth={3} opacity={o} />; })}</g>;

// curling cloud-wave crest (great-wave genre, original shape): body + claw foam fingers
const Crest: React.FC<{ x: number; y: number; s: number; col?: string; flip?: boolean; t: number; ph?: number }> = ({ x, y, s, col = P.prus, flip, t, ph = 0 }) => {
  const sw = Math.sin(t * 1.6 + ph) * 6;
  return <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s}) rotate(${sw})`}>
    <path d="M -260 120 C -220 -20 -80 -150 60 -140 C 170 -132 220 -60 190 -10 C 165 30 110 20 112 -20 C 114 -55 70 -70 30 -50 C -40 -10 -60 80 -40 120 Z" fill={col} stroke={P.ink} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -200 110 C -160 10 -60 -90 40 -100" stroke={P.paper} strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.85} />
    <path d="M -150 115 C -120 40 -50 -40 10 -60" stroke={P.paper} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.7} />
    {[...Array(7)].map((_, i) => { const a = -2.6 + i * 0.42; const bx = 60 + Math.cos(a) * 120, by = -40 + Math.sin(a) * 100;
      return <path key={i} d={`M ${bx} ${by} q ${Math.cos(a) * 30} ${Math.sin(a) * 30 - 10} ${Math.cos(a + 0.6) * 46} ${Math.sin(a + 0.6) * 46}`} stroke={P.white} strokeWidth={10} fill="none" strokeLinecap="round" />; })}
  </g>;
};

// flat band clouds (horizontal woodblock bands)
const Bands: React.FC<{ t: number; y0: number; col: string; n?: number; sp?: number }> = ({ t, y0, col, n = 4, sp = 30 }) => <g>{[...Array(n)].map((_, i) => {
  const off = ((t * sp * (1 + i * 0.3)) % 400) - 200; const y = y0 + i * 70;
  return <path key={i} d={`M ${-200 + off} ${y} q 60 -40 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0 l 0 22 l -1200 0 Z`} fill={col} stroke={P.ink} strokeWidth={4} opacity={0.9} />; })}</g>;

// the faller: woodblock astronaut, flat colours + ink keyline. rot in degrees, frost 0..1, burn 0..1
const Faller: React.FC<{ x: number; y: number; s: number; rot?: number; t: number; frost?: number; burn?: number; sniff?: number }> = ({ x, y, s, rot = 0, t, frost = 0, burn = 0, sniff = 0 }) => {
  const suit = frost > 0.5 ? P.ice : P.white; const kick = Math.sin(t * 5) * 10;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {burn > 0 && <g opacity={burn}>{[...Array(9)].map((_, i) => { const a = -Math.PI / 2 + (i - 4) * 0.22; const L = 260 + 120 * rnd(i) + 30 * Math.sin(t * 14 + i);
      return <path key={i} d={`M ${Math.cos(a + 0.3) * 70} ${-Math.sin(a + 0.3) * 40 - 60} Q ${Math.cos(a) * L * 0.6} ${-L * 0.6} ${Math.cos(a) * 30} ${-L}`} stroke={i % 2 ? P.ochre : P.red} strokeWidth={34 - Math.abs(i - 4) * 4} fill="none" strokeLinecap="round" />; })}
      <ellipse cx={0} cy={-70} rx={120} ry={90} fill={P.ochre} stroke={P.ink} strokeWidth={6} /></g>}
    <rect x={-62} y={-120} width={124} height={150} rx={20} fill={P.prus} stroke={P.ink} strokeWidth={7} />
    {[-1, 1].map((sd) => { const d = `M ${sd * 34} 40 L ${sd * (70 + kick * 0.4)} 150 L ${sd * 60} 250`; return <g key={sd}>
      <path d={d} stroke={P.ink} strokeWidth={76} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={suit} strokeWidth={60} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <rect x={sd * 60 - 40} y={238} width={80} height={44} rx={16} fill={P.red} stroke={P.ink} strokeWidth={6} /></g>; })}
    {[-1, 1].map((sd) => { const d = `M ${sd * 60} -80 L ${sd * 150} ${-60 + kick} L ${sd * 215} -10`; return <g key={sd}>
      <path d={d} stroke={P.ink} strokeWidth={60} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke={suit} strokeWidth={44} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={sd * 215} cy={-10} r={28} fill={P.ochre} stroke={P.ink} strokeWidth={6} /></g>; })}
    <rect x={-70} y={-110} width={140} height={170} rx={50} fill={suit} stroke={P.ink} strokeWidth={7} />
    <rect x={-40} y={-70} width={80} height={40} rx={10} fill={P.red} stroke={P.ink} strokeWidth={5} />
    <circle cy={-175} r={78} fill={suit} stroke={P.ink} strokeWidth={7} />
    <path d="M -50 -190 Q 0 -230 50 -190 L 50 -160 Q 0 -140 -50 -160 Z" fill={P.ochre} stroke={P.ink} strokeWidth={6} />
    <path d="M -30 -195 Q -10 -208 10 -200" stroke={P.white} strokeWidth={6} fill="none" strokeLinecap="round" />
    {frost > 0 && <g opacity={frost}>{[...Array(8)].map((_, i) => { const fx = -60 + rnd(i) * 120, fy = -240 + rnd(i + 5) * 420;
      return <g key={i} transform={`translate(${fx},${fy})`}>{[0, 60, 120].map((a) => <line key={a} x1={-14} y1={0} x2={14} y2={0} transform={`rotate(${a})`} stroke={P.prus} strokeWidth={4} />)}</g>; })}</g>}
    {sniff > 0 && <g opacity={sniff}>{[0, 1, 2].map((i) => <path key={i} d={`M ${-120 - i * 40} ${-210 + i * 30} q -30 -20 0 -40 q 30 -20 0 -40`} stroke={P.sick} strokeWidth={10} fill="none" strokeLinecap="round" />)}
      <text x={110} y={-250} fontFamily={FONT} fontWeight={900} fontSize={90} fill={P.sick} stroke={P.ink} strokeWidth={8} paintOrder="stroke">!?</text></g>}
  </g>;
};

// tiny cameo: our bubble-diver mascot printed in woodblock colours
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; tilt?: number }> = ({ x, y, s, t, wow = 0, tilt = 0 }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.4) * 6}) rotate(${tilt + Math.sin(t * 1.3) * 4}) scale(${s})`}>
    <circle r={100} fill={P.teal2} opacity={0.55} stroke={P.ink} strokeWidth={7} />
    <rect x={-30} y={-10} width={60} height={75} rx={26} fill={P.ochre} stroke={P.ink} strokeWidth={5} />
    <circle cy={-30} r={30} fill={P.white} stroke={P.ink} strokeWidth={5} /><rect x={-20} y={-42} width={40} height={22} rx={11} fill={P.prus} />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill={P.ochre} stroke={P.ink} strokeWidth={4} /><rect x={30} y={-2} width={18} height={50} rx={9} fill={P.ochre} stroke={P.ink} strokeWidth={4} />
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill={P.ink} /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? P.red : P.ochre} />
    <path d="M -60 -60 Q -20 -95 30 -88" stroke={P.white} strokeWidth={8} fill="none" strokeLinecap="round" />
    {wow > 0 && <text x={110} y={-80} fontFamily={FONT} fontWeight={900} fontSize={110} fill={P.red} opacity={wow} stroke={P.paper} strokeWidth={10} paintOrder="stroke">!</text>}</g>);

const Txt: React.FC<{ x: number; y: number; size: number; col?: string; a?: number; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end'; rot?: number; stroke?: string }> = ({ x, y, size, col = P.ink, a = 1, children, anchor = 'middle', rot = 0, stroke = P.paper }) =>
  a <= 0 ? null : <g opacity={clamp(a)} transform={`rotate(${rot} ${x} ${y})`}>
    <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor={anchor} stroke={stroke} strokeWidth={size * 0.16} paintOrder="stroke">{children}</text></g>;

// cartouche label: cream slip with ink border + red corner seal
const Slip: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; a?: number; rot?: number }> = ({ x, y, text, size = 56, col = P.ink, a = 1, rot = 0 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.68 + 70, h = size * 1.55; const k = 0.8 + 0.2 * eob(a);
  return <g opacity={clamp(a)} transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w} height={h} fill={P.ink} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={P.paper} stroke={P.ink} strokeWidth={6} />
    <rect x={w / 2 - 26} y={-h / 2 - 12} width={34} height={34} fill={P.red} />
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor="middle">{text}</text></g>; };

// red seal stamp (square, carved border)
const Seal: React.FC<{ x: number; y: number; text: string; size?: number; a?: number; rot?: number }> = ({ x, y, text, size = 64, a = 1, rot = -6 }) => {
  if (a <= 0) return null; const w = Math.max(size * 1.6, text.length * size * 0.66 + 50), h = size * 1.6; const k = 1.6 - 0.6 * eob(a);
  return <g opacity={clamp(a * 1.4)} transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={8} fill={P.red} />
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w - 20} height={h - 20} rx={4} fill="none" stroke={P.paper} strokeWidth={5} />
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={P.paper} textAnchor="middle">{text}</text></g>; };

// HUD: step seal + title cartouche (top-left), depth scroll (right)
const LAYERS = ['SPACE', 'CLOUD TOP', 'WINDS', 'H2S CLOUDS', 'DEEP'];
const Hud: React.FC<{ step: number; title: string; depth: number; t: number }> = ({ step, title, depth }) => (<g>
  <g transform="translate(90,110)">
    <rect x={8} y={8} width={130} height={130} fill={P.ink} /><rect width={130} height={130} fill={P.red} stroke={P.ink} strokeWidth={6} />
    <rect x={12} y={12} width={106} height={106} fill="none" stroke={P.paper} strokeWidth={4} />
    <text x={65} y={100} fontFamily={FONT} fontWeight={900} fontSize={step > 0 ? 92 : 50} fill={P.paper} textAnchor="middle">{step > 0 ? step : 'GO'}</text>
    <rect x={160} y={18} width={title.length * 46 + 60} height={96} fill={P.paper} stroke={P.ink} strokeWidth={6} />
    <text x={190} y={88} fontFamily={FONT} fontWeight={900} fontSize={66} fill={P.ink}>{title}</text></g>
  <g transform="translate(1000,420)">
    <rect x={-20} y={-14} width={40} height={828} rx={20} fill={P.paper} stroke={P.ink} strokeWidth={5} />
    <rect x={-12} y={0} width={24} height={800 * clamp(depth)} rx={12} fill={P.prus} />
    {LAYERS.map((l, i) => <g key={l}><line x1={-30} y1={i * 200} x2={-20} y2={i * 200} stroke={P.ink} strokeWidth={5} />
      <text x={-40} y={i * 200 + 10} fontFamily={FONT} fontWeight={900} fontSize={24} fill={P.ink} textAnchor="end" stroke={P.paper} strokeWidth={6} paintOrder="stroke">{l}</text></g>)}
    <circle cy={800 * clamp(depth)} r={22} fill={P.red} stroke={P.ink} strokeWidth={5} /></g>
</g>);

// Uranus: teal disc, soft woodblock bands, near-vertical thin rings (the planet is tipped on its side)
const Uranus: React.FC<{ x: number; y: number; r: number; t: number }> = ({ x, y, r, t }) => (<g transform={`translate(${x},${y})`}>
  <g transform="rotate(-82)"><path d={`M ${-r * 1.75} 0 A ${r * 1.75} ${r * 0.34} 0 0 1 ${r * 1.75} 0`} stroke={P.paper} strokeWidth={r * 0.03} fill="none" opacity={0.85} />
    <path d={`M ${-r * 1.55} 0 A ${r * 1.55} ${r * 0.3} 0 0 1 ${r * 1.55} 0`} stroke={P.teal2} strokeWidth={r * 0.02} fill="none" opacity={0.8} /></g>
  <circle r={r + 10} fill={P.ink} />
  <circle r={r} fill="url(#planetB)" />
  {[...Array(5)].map((_, i) => <ellipse key={i} cx={0} cy={-r * 0.55 + i * r * 0.28} rx={r * Math.sqrt(1 - Math.pow(-0.55 + i * 0.28, 2)) * 0.98} ry={r * 0.05} fill={i % 2 ? P.teal2 : P.aqua} opacity={0.45} />)}
  <path d={`M ${-r * 0.55} ${-r * 0.6} A ${r * 0.85} ${r * 0.85} 0 0 1 ${r * 0.35} ${-r * 0.82}`} stroke={P.white} strokeWidth={r * 0.06} fill="none" strokeLinecap="round" opacity={0.7} />
  <g transform="rotate(-82)"><path d={`M ${r * 1.75} 0 A ${r * 1.75} ${r * 0.34} 0 0 1 ${-r * 1.75} 0`} stroke={P.paper} strokeWidth={r * 0.03} fill="none" opacity={0.85} />
    <path d={`M ${r * 1.55} 0 A ${r * 1.55} ${r * 0.3} 0 0 1 ${-r * 1.55} 0`} stroke={P.teal2} strokeWidth={r * 0.02} fill="none" opacity={0.8} /></g>
  <circle r={r + 10 + 4 * Math.sin(t * 2)} fill="none" stroke={P.teal2} strokeWidth={4} opacity={0.3} />
</g>);

// stink waves (rotten-egg gas)
const Stink: React.FC<{ t: number; a: number; x: number; y: number; n?: number }> = ({ t, a, x, y, n = 5 }) => a <= 0 ? null : <g opacity={a}>
  {[...Array(n)].map((_, i) => { const dx = (i - (n - 1) / 2) * 110; const dy = ((t * 60 + i * 40) % 160);
    return <path key={i} d={`M ${x + dx} ${y - dy} q -24 -30 0 -60 q 24 -30 0 -60 q -24 -30 0 -60`} stroke={P.sick} strokeWidth={14} fill="none" strokeLinecap="round" opacity={1 - dy / 200} />; })}</g>;

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; notext?: boolean }> = ({ t, notext }) => {
  const fall = notext ? 0.6 : ease(prog(t, 0, 3.6));
  return <g><rect width={W} height={H} fill="url(#skyB)" /><Stars t={t} n={50} />
    <Uranus x={540} y={lerp(1500, 1380, fall)} r={lerp(440, 560, fall)} t={t} />
    <Faller x={lerp(600, 520, fall)} y={lerp(560, 860, fall)} s={lerp(0.75, 0.95, fall)} rot={170 + Math.sin(t * 1.5) * 12} t={t} />
    <Diver x={210} y={520} s={0.42} t={t} wow={notext ? 1 : fade(t, 1.0, 0.3)} tilt={-10} />
    {!notext && <><Stink t={t} a={fade(t, 2.3, 0.4)} x={540} y={1250} />
      <Seal x={790} y={1140} text="STINKS" size={64} a={prog(t, 2.4, 0.35)} rot={-8} /></>}</g>;
};
const Hook: React.FC<SP> = ({ t }) => <g><HookArt t={t} /><Hud step={0} title="ENTRY" depth={0.02} t={t} /></g>;

const One: React.FC<SP> = ({ t, s }) => {
  const burn = fade(t, s(1), 0.5); const bars = fade(t, s(2) - 0.2, 0.5); const grow = ease(prog(t, s(2), 1.2));
  return <g><rect width={W} height={H} fill="url(#skyB)" /><Stars t={t} n={30} h={600} />
    <path d={`M 0 1180 Q 540 1050 1080 1180 L 1080 ${H} L 0 ${H} Z`} fill="url(#cloudB)" stroke={P.ink} strokeWidth={6} />
    <Bands t={t} y0={1240} col={P.teal2} n={3} sp={60} />
    {[...Array(10)].map((_, i) => { const y = ((t * 900 + i * 190) % 1300) - 200; return <line key={i} x1={120 + rnd(i) * 840} y1={y} x2={120 + rnd(i) * 840} y2={y + 160} stroke={P.paper} strokeWidth={5} opacity={0.6} />; })}
    <Faller x={540} y={760 + Math.sin(t * 9) * 6} s={0.9} rot={180} t={t} burn={burn} />
    <Slip x={540} y={330 + 0 * t} text="21 KM / S" size={78} a={pop(t, s(1) + 0.3)} col={P.red} />
    <g opacity={bars} transform="translate(120,1300)">
      <Txt x={0} y={-24} size={40} anchor="start" col={P.ink}>BULLET</Txt>
      <rect x={250} y={-58} width={42} height={42} fill={P.ochre} stroke={P.ink} strokeWidth={5} />
      <Txt x={0} y={66} size={40} anchor="start" col={P.ink}>YOU</Txt>
      <rect x={250} y={32} width={42 + 560 * grow} height={42} fill={P.red} stroke={P.ink} strokeWidth={5} />
      <Txt x={300 + 560 * grow} y={70} size={46} anchor="start" col={P.red} a={grow}>×20</Txt></g>
    <Hud step={1} title="21 KM/S" depth={0.12} t={t} /></g>;
};

const Two: React.FC<SP> = ({ t, s }) => {
  const frost = fade(t, s(1), 1.4); const temp = Math.round(lerp(20, -224, ease(prog(t, s(1), 1.6)))); const cmp = fade(t, s(2), 0.5);
  return <g><rect width={W} height={H} fill={P.teal2} />
    <Bands t={t} y0={200} col={P.white} n={3} sp={20} /><Bands t={t} y0={1180} col={P.teal} n={4} sp={28} />
    {[...Array(26)].map((_, i) => { const x = rnd(i) * W, y = (rnd(i + 3) * 1500 + t * 80 * (0.5 + rnd(i + 8))) % 1500 + 100; const r = 10 + rnd(i + 1) * 16;
      return <g key={i} transform={`translate(${x},${y}) rotate(${t * 40 + i * 20})`}>{[0, 60, 120].map((a) => <line key={a} x1={-r} y1={0} x2={r} y2={0} transform={`rotate(${a})`} stroke={P.white} strokeWidth={5} />)}</g>; })}
    {/* thermometer */}
    <g transform="translate(250,460)">
      <rect x={-34} y={0} width={68} height={720} rx={34} fill={P.paper} stroke={P.ink} strokeWidth={7} />
      <circle cy={760} r={66} fill={P.prus} stroke={P.ink} strokeWidth={7} />
      <rect x={-18} y={lerp(80, 690, clamp((20 - temp) / 244))} width={36} height={720 - lerp(80, 690, clamp((20 - temp) / 244))} fill={P.prus} />
      <Txt x={0} y={-30} size={70} col={P.prus}>{temp}°C</Txt></g>
    <Faller x={680} y={900} s={0.82} rot={190 + Math.sin(t) * 8} t={t} frost={frost} />
    <g opacity={cmp} transform="translate(560,1300)">
      <rect x={-20} y={-60} width={440} height={170} fill={P.paper} stroke={P.ink} strokeWidth={6} />
      <Txt x={0} y={-4} size={40} anchor="start" col={P.ink}>NEPTUNE −218°</Txt>
      <Txt x={0} y={74} size={46} anchor="start" col={P.red}>URANUS −224°</Txt></g>
    <Seal x={820} y={460} text="COLDEST" size={56} a={prog(t, s(2) + 0.3, 0.35)} rot={6} />
    <Hud step={2} title="−224 °C" depth={0.27} t={t} /></g>;
};

const Three: React.FC<SP> = ({ t, s }) => {
  const blow = ease(prog(t, s(1), 1.4)); const cmp = fade(t, s(2) - 0.2, 0.5);
  const fx = lerp(540, 330, blow) + Math.sin(t * 3) * 30;
  return <g><rect width={W} height={H} fill="url(#cloudB)" />
    <Bands t={t} y0={250} col={P.teal2} n={3} sp={180} />
    {[0, 1, 2, 3].map((i) => <Crest key={i} x={((1300 - t * 260 * (1 + i * 0.15) - i * 330) % 1600 + 1600) % 1600 - 260} y={620 + i * 230} s={0.85 + (i % 2) * 0.2} col={i % 2 ? P.prus : P.blue} t={t} ph={i} />)}
    {[...Array(12)].map((_, i) => { const y = 420 + rnd(i) * 900; const x = W - ((t * 1400 + i * 260) % (W + 400)); return <line key={i} x1={x} y1={y} x2={x + 160} y2={y} stroke={P.white} strokeWidth={6} strokeLinecap="round" opacity={0.8} />; })}
    <Faller x={fx} y={900} s={0.8} rot={-80 + t * 160} t={t} />
    <Slip x={600} y={360} text="900 KM/H" size={76} col={P.red} a={pop(t, s(1) + 0.3)} />
    <g opacity={cmp} transform="translate(150,1300)">
      <rect x={-30} y={-70} width={800} height={180} fill={P.paper} stroke={P.ink} strokeWidth={6} />
      <Txt x={0} y={-10} size={40} anchor="start">EARTH HURRICANE</Txt><rect x={460} y={-44} width={95} height={40} fill={P.ochre} stroke={P.ink} strokeWidth={4} />
      <Txt x={0} y={74} size={40} anchor="start" col={P.red}>URANUS WIND</Txt><rect x={460} y={42} width={95 + 190 * fade(t, s(2), 0.8)} height={40} fill={P.red} stroke={P.ink} strokeWidth={4} /></g>
    <Diver x={880} y={1130} s={0.38} t={t} wow={fade(t, s(1) + 1.0, 0.3)} tilt={30 + t * 40} />
    <Hud step={3} title="900 KM/H" depth={0.48} t={t} /></g>;
};

const Egg: React.FC<{ x: number; y: number; s: number; crack: number }> = ({ x, y, s, crack }) => (<g transform={`translate(${x},${y}) scale(${s})`}>
  <g transform={`translate(${-20 * crack},0) rotate(${-14 * crack})`}><path d="M -70 0 C -70 -110 -30 -160 0 -160 C 30 -160 70 -110 70 0 L 40 -20 L 15 5 L -10 -22 L -35 4 Z" fill={P.white} stroke={P.ink} strokeWidth={7} /></g>
  <g transform={`translate(${20 * crack},${10 * crack}) rotate(${10 * crack})`}><path d="M -70 0 L -35 4 L -10 -22 L 15 5 L 40 -20 L 70 0 C 70 70 40 100 0 100 C -40 100 -70 70 -70 0 Z" fill={P.white} stroke={P.ink} strokeWidth={7} /></g>
</g>);

const Four: React.FC<SP> = ({ t, s }) => {
  const gas = fade(t, s(2), 1.0); const crack = ease(prog(t, s(2) + 1.4, 0.5));
  return <g><rect width={W} height={H} fill="url(#sickB)" />
    {[...Array(7)].map((_, i) => { const x = ((rnd(i) * 1400 + t * 40 * (1 + rnd(i + 2))) % 1400) - 160; const y = 380 + rnd(i + 4) * 1000; const r = 120 + rnd(i + 6) * 120;
      return <g key={i} opacity={0.35 + 0.55 * gas}><circle cx={x} cy={y} r={r} fill={P.sick} stroke={P.ink} strokeWidth={5} /><circle cx={x + r * 0.7} cy={y + 20} r={r * 0.7} fill={P.ochre} stroke={P.ink} strokeWidth={5} /><circle cx={x - r * 0.6} cy={y + 30} r={r * 0.6} fill={P.sick} stroke={P.ink} strokeWidth={5} /></g>; })}
    <Faller x={540} y={880} s={0.85} rot={200 + Math.sin(t * 2) * 10} t={t} sniff={fade(t, s(1), 0.4)} />
    <Stink t={t} a={gas} x={540} y={1340} n={6} />
    <Egg x={250} y={1300} s={0.9} crack={crack} />
    <Slip x={600} y={360} text="H₂S" size={96} col={P.ink} a={pop(t, s(2) + 0.1)} />
    <Txt x={600} y={470} size={44} col={P.ink} a={fade(t, s(2) + 0.8, 0.4)}>ROTTEN-EGG GAS</Txt>
    <Seal x={800} y={1290} text="2018" size={70} a={prog(t, s(3), 0.35)} rot={-8} />
    <Hud step={4} title="H₂S" depth={0.7} t={t} /></g>;
};

const Diamond: React.FC<{ x: number; y: number; s: number; r: number }> = ({ x, y, s, r }) => (<g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}>
  <path d="M -40 -20 L -22 -42 L 22 -42 L 40 -20 L 0 46 Z" fill={P.white} stroke={P.ink} strokeWidth={5} strokeLinejoin="round" />
  <path d="M -40 -20 L 40 -20 M -22 -42 L -10 -20 L 0 46 L 10 -20 L 22 -42" stroke={P.blue} strokeWidth={3} fill="none" />
  <path d="M -14 -36 L -4 -26" stroke={P.teal2} strokeWidth={5} strokeLinecap="round" /></g>);

const Twist: React.FC<SP> = ({ t, s }) => {
  const sink = ease(prog(t, s(1), 3.5)); const dia = fade(t, s(2) + 2.0, 0.8);
  return <g><rect width={W} height={H} fill="url(#deepB)" />
    <ellipse cx={540} cy={1900} rx={900} ry={520} fill="url(#glowR)" opacity={0.5 + 0.5 * sink} />
    <Bands t={t} y0={260} col={P.aqua} n={2} sp={10} />
    {dia > 0 && [...Array(18)].map((_, i) => { const x = 80 + rnd(i) * 920; const y = ((t * 160 * (0.6 + rnd(i + 2)) + rnd(i + 5) * 1600) % 1500) + 180;
      return <g key={i} opacity={dia}><Diamond x={x} y={y} s={0.6 + rnd(i + 9) * 0.6} r={t * 50 + i * 30} /></g>; })}
    <Faller x={540} y={lerp(700, 980, sink)} s={lerp(0.85, 0.7, sink)} rot={180 + Math.sin(t) * 10} t={t} />
    <Slip x={540} y={380} text="NO GROUND" size={70} col={P.ink} a={pop(t, s(1) + 0.2) * (1 - fade(t, s(2) + 2.0, 0.4))} />
    <Slip x={540} y={380} text="DIAMOND RAIN?" size={72} col={P.red} a={pop(t, s(2) + 2.0)} />
    <Txt x={540} y={1340} size={46} col={P.paper} stroke={P.ink} a={fade(t, s(2) + 0.2, 0.4)}>THICKER · HOTTER</Txt>
    <Diver x={880} y={1180} s={0.38} t={t} wow={fade(t, s(2) + 2.4, 0.3)} tilt={14} />
    <Hud step={5} title="DIAMONDS" depth={0.95} t={t} /></g>;
};

const End: React.FC<SP> = ({ t, dur }) => {
  const loop = prog(t, dur - 0.55, 0.5);
  return <g><rect width={W} height={H} fill={P.paper} />
    {[0, 1].map((i) => { const x = i ? 780 : 300; const a = pop(t, 0.2 + i * 0.25);
      return <g key={i} opacity={clamp(a)} transform={`translate(${x},960) scale(${0.85 + 0.15 * eob(a)})`}>
        <rect x={-214} y={-324} width={440} height={660} fill={P.ink} />
        <rect x={-224} y={-334} width={440} height={660} fill={i ? P.indigo : P.teal2} stroke={P.ink} strokeWidth={8} />
        {i ? [...Array(7)].map((_, k) => <Diamond key={k} x={-160 + rnd(k) * 320} y={-120 + ((rnd(k + 3) * 300 + t * 90) % 360)} s={0.55} r={t * 40 + k * 50} />)
          : [...Array(10)].map((_, k) => <g key={k} transform={`translate(${-170 + rnd(k) * 340},${-140 + rnd(k + 4) * 380}) rotate(${t * 30 + k * 20})`}>{[0, 60, 120].map((r) => <line key={r} x1={-14} y1={0} x2={14} y2={0} transform={`rotate(${r})`} stroke={P.white} strokeWidth={5} />)}</g>)}
        <Faller x={0} y={60} s={0.5} rot={i ? 180 : 0} t={t} frost={i ? 0 : 1} />
        <Seal x={0} y={-240} text={i ? 'B' : 'A'} size={80} a={1} rot={0} />
        <text x={0} y={300} fontFamily={FONT} fontWeight={900} fontSize={46} fill={i ? P.paper : P.ink} textAnchor="middle">{i ? 'DIAMONDS' : 'FREEZE'}</text></g>; })}
    <Txt x={540} y={470} size={96} col={P.red} a={pop(t, 0.1)}>YOUR PICK?</Txt>
    {loop > 0 && <g opacity={loop}><HookArt t={0} /></g>}</g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, one: One, two: Two, three: Three, four: Four, twist: Twist, end: End };

// shoji slide: two lattice paper screens start closed and slide out to the sides
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, s, dur, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0.05, 0.5)); const off = k * (W / 2 + 40);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
    <Comp t={t} s={s} dur={dur} />
    <Fibres />
    {k < 1 && <g>
      <g transform={`translate(${-off},0)`}><rect x={0} y={0} width={W / 2} height={H} fill="url(#lattice)" /><rect x={W / 2 - 16} y={0} width={16} height={H} fill="#6b4a2b" /><Fibres /></g>
      <g transform={`translate(${off},0)`}><rect x={W / 2} y={0} width={W / 2} height={H} fill="url(#lattice)" /><rect x={W / 2} y={0} width={16} height={H} fill="#6b4a2b" /></g></g>}
  </svg></AbsoluteFill>;
};

export const UranusShort: React.FC<UranusShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: P.paper }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}><SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|URANUS|STINKS|COLDEST|NEPTUNE|WINDS|HURRICANE|SMELL|SULFIDE|EGG|DIAMONDS|GROUND|FREEZE|^A$|^B$|TWENTY|HUNDRED|ONE|TWO|THREE|FOUR|FIVE/} accent={P.red} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art = the hook with a bigger hero planet (BIG HERO frame added by pipelines/uranus_short/thumb_hero.js)
export const UranusShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
  <rect width={W} height={H} fill="url(#skyB)" /><Stars t={0.4} n={50} />
  <Uranus x={600} y={1420} r={600} t={0} />
  <Faller x={660} y={1080} s={1.05} rot={165} t={0.2} />
  <Stink t={0.6} a={1} x={600} y={1250} />
  <Diver x={220} y={1180} s={0.5} t={0} wow={1} tilt={-10} /><Fibres /></svg></AbsoluteFill>;
