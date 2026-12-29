// Short #30: What If You Slipped Off the Space Station? – EMBROIDERED MISSION PATCH look (original, genre only).
// Navy canvas weave, felt shapes with a drop shadow, satin-stitch hatching and a dashed running stitch inside every edge.
// HUD: a woven name-tag with a DAY counter. Transition = PATCH IRIS (the next scene opens as a round patch with a merrowed rim).
// Structure: one question (why does the fall take 216 days?). No SVG filters. Loop: end (holding on) → hook (slipping off).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { CtaButton } from '../components/CtaButton';
import { Timeline, toWords } from '../timeline';

export type SlipShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { navy: '#17264d', weave: '#22366a', sea: '#2c8fc9', land: '#5fb56a', air: '#a9e3f5', white: '#fbf6ea', grey: '#b9c2cf', dark: '#0d1733',
  red: '#e4483c', gold: '#ffc83d', orange: '#ff8a3c', skin: '#f3c39b', visor: '#cfeefb', panel: '#8a4fd0', thread: '#fff3cf' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const pop = (t: number, a: number, d = 0.35) => (t < a ? 0 : back(prog(t, a, d)));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };

// ---------- embroidery primitives ----------
const Defs: React.FC = () => <defs>
  <pattern id="weave" width={16} height={16} patternUnits="userSpaceOnUse"><rect width={16} height={16} fill={C.navy} /><path d="M0,4 h8 M8,12 h8" stroke={C.weave} strokeWidth={5} /></pattern>
  <pattern id="satin" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><rect width={4} height={9} fill="#fff" opacity={0.13} /><rect x={5} width={2} height={9} fill="#000" opacity={0.09} /></pattern>
</defs>;
const Canvas: React.FC<{ t: number; stars?: number; tint?: string }> = ({ t, stars = 26, tint }) => <g>
  <rect width={W} height={H} fill="url(#weave)" />{tint && <rect width={W} height={H} fill={tint} opacity={0.6} />}
  {[...Array(stars)].map((_, i) => { const x = 40 + rnd(i) * 1000, y = 180 + rnd(i + 50) * 1250, r = 7 + rnd(i + 90) * 9 + Math.sin(t * 3 + i) * 1.5;
    return <path key={i} d={`M${x - r},${y} h${2 * r} M${x},${y - r} v${2 * r}`} stroke={C.thread} strokeWidth={4} strokeLinecap="round" opacity={0.7} />; })}
</g>;
// felt piece: shadow, colour, satin hatching, running stitch
const Felt: React.FC<{ d: string; fill: string; st?: string; sw?: number; sh?: number }> = ({ d, fill, st = '#ffffff', sw = 5, sh = 8 }) => <g>
  <path d={d} fill="#000" opacity={0.28} transform={`translate(${sh},${sh * 1.3})`} />
  <path d={d} fill={fill} /><path d={d} fill="url(#satin)" />
  <path d={d} fill="none" stroke={fill} strokeWidth={sw * 1.6} strokeLinejoin="round" />
  <path d={d} fill="none" stroke={st} strokeWidth={sw} strokeDasharray={`${sw * 3.2} ${sw * 2.4}`} strokeLinecap="round" opacity={0.8} />
</g>;
const circ = (x: number, y: number, r: number) => `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
const box = (x: number, y: number, w: number, h: number, r = 14) => `M${x + r},${y} h${w - 2 * r} q${r},0 ${r},${r} v${h - 2 * r} q0,${r} ${-r},${r} h${-(w - 2 * r)} q${-r},0 ${-r},${-r} v${-(h - 2 * r)} q0,${-r} ${r},${-r} Z`;
// big stitched lettering
const Big: React.FC<{ x: number; y: number; text: string; size: number; c?: string; a?: number; rot?: number }> = ({ x, y, text, size, c = C.gold, a = 1, rot = 0 }) => a <= 0 ? null :
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`} fontFamily={FONT} fontWeight={900} fontSize={size} textAnchor="middle">
    <text fill="none" stroke={C.dark} strokeWidth={size * 0.2} strokeLinejoin="round">{text}</text>
    <text fill={c}>{text}</text><text fill="url(#satin)">{text}</text>
  </g>;
// woven name-tag
const Tag: React.FC<{ x: number; y: number; text: string; size?: number; c?: string; ink?: string; a?: number; rot?: number; w?: number }> = ({ x, y, text, size = 50, c = C.white, ink = C.dark, a = 1, rot = 0, w }) => {
  if (a <= 0) return null; const ww = w ?? text.length * size * 0.68 + 70, h = size * 1.7;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}><Felt d={box(-ww / 2, -h / 2, ww, h, 16)} fill={c} st={ink} sw={4} />
    <text y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={ink} textAnchor="middle">{text}</text></g>;
};
const Day: React.FC<{ n: number; y?: number }> = ({ n, y = 300 }) => <Tag x={540} y={y} text={`DAY ${Math.round(n)}`} size={76} w={430} />;

// Earth as a felt disc; land pieces turn with rot
const Earth: React.FC<{ x: number; y: number; r: number; rot?: number }> = ({ x, y, r, rot = 0 }) => <g transform={`translate(${x},${y})`}>
  <circle r={r * 1.07} fill={C.air} opacity={0.35} />
  <Felt d={circ(0, 0, r)} fill={C.sea} sw={Math.max(4, r * 0.012)} />
  <g transform={`rotate(${rot}) scale(${r / 300})`}>
    <Felt d="M-190,-150 Q-120,-230 -40,-200 Q-10,-130 -70,-90 Q-60,-20 -130,-10 Q-210,-50 -190,-150 Z" fill={C.land} sw={5} sh={3} />
    <Felt d="M60,-190 Q160,-200 210,-110 Q200,-40 130,-60 Q70,-90 60,-190 Z" fill={C.land} sw={5} sh={3} />
    <Felt d="M20,60 Q110,20 170,80 Q170,180 80,220 Q10,170 20,60 Z" fill={C.land} sw={5} sh={3} />
    <Felt d="M-200,70 Q-120,50 -90,120 Q-110,200 -170,170 Q-215,130 -200,70 Z" fill={C.land} sw={5} sh={3} />
    <path d="M-230,20 q50,-26 100,0 t100,0 M20,-10 q45,-24 90,0 t90,0 M-90,240 q40,-20 80,0" stroke={C.white} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
</g>;
// space station: modules + four panels (own simple drawing, no logos)
const Station: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <Felt d={box(-300, -14, 600, 28, 8)} fill={C.grey} />
  {[-290, -190, 120, 220].map((px) => <g key={px}><Felt d={box(px, -190, 76, 160, 8)} fill={C.panel} st={C.gold} /><Felt d={box(px, 30, 76, 160, 8)} fill={C.panel} st={C.gold} /></g>)}
  <Felt d={box(-80, -58, 160, 116, 40)} fill={C.white} st={C.red} />
  <Felt d={box(-44, 50, 88, 110, 26)} fill={C.white} st={C.red} />
  <circle cx={0} cy={0} r={24} fill={C.sea} stroke={C.dark} strokeWidth={6} />
</g>;
// YOU: felt astronaut with a face. empty = old empty suit. arms: spread angle. mood ok/shock/sleep/grip
const You: React.FC<{ x: number; y: number; s?: number; rot?: number; t: number; mood?: 'ok' | 'shock' | 'sleep' | 'grip'; empty?: boolean; flail?: number }> =
  ({ x, y, s = 1, rot = 0, t, mood = 'ok', empty = false, flail = 1 }) => {
  const w = Math.sin(t * 9) * 16 * flail; const suit = empty ? '#d9cfb4' : C.white; const trim = empty ? '#8d7b52' : C.red;
  const up = mood === 'grip' ? 165 : 118;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <Felt d={box(-78, -60, 156, 150, 30)} fill={C.grey} />
    <g transform={`rotate(${14 + w * 0.5} -34 90)`}><Felt d={box(-66, 80, 56, 120, 24)} fill={suit} st={trim} /></g>
    <g transform={`rotate(${-14 + w * 0.5} 34 90)`}><Felt d={box(10, 80, 56, 120, 24)} fill={suit} st={trim} /></g>
    <g transform={`rotate(${up + w} -60 -40) translate(-88,-46)`}><Felt d={box(0, 0, 50, 132, 24)} fill={suit} st={trim} /><circle cx={25} cy={134} r={27} fill={trim} /></g>
    <g transform={`rotate(${-up + w} 60 -40) translate(38,-46)`}><Felt d={box(0, 0, 50, 132, 24)} fill={suit} st={trim} /><circle cx={25} cy={134} r={27} fill={trim} /></g>
    <Felt d={box(-68, -66, 136, 170, 34)} fill={suit} st={trim} />
    <rect x={-36} y={-6} width={72} height={48} rx={8} fill={trim} /><circle cx={-16} cy={18} r={8} fill={C.gold} /><circle cx={14} cy={18} r={8} fill={C.air} />
    <Felt d={circ(0, -132, 92)} fill={suit} st={trim} />
    <circle cx={0} cy={-130} r={68} fill={empty ? '#2a3355' : C.visor} stroke={C.dark} strokeWidth={6} />
    {empty ? <path d="M-34,-150 l68,40 M-34,-110 l68,-40" stroke="#56618c" strokeWidth={10} strokeLinecap="round" /> : <g>
      <circle cx={0} cy={-124} r={50} fill={C.skin} /><path d="M-48,-136 Q-30,-184 0,-172 Q34,-186 48,-136 Q20,-156 0,-150 Q-22,-156 -48,-136 Z" fill="#4a2c1d" />
      {mood === 'sleep' ? <path d="M-30,-122 q10,8 20,0 M10,-122 q10,8 20,0" stroke={C.dark} strokeWidth={5} fill="none" strokeLinecap="round" />
        : <g><circle cx={-19} cy={-126} r={mood === 'shock' ? 11 : 8} fill={mood === 'shock' ? '#fff' : C.dark} /><circle cx={19} cy={-126} r={mood === 'shock' ? 11 : 8} fill={mood === 'shock' ? '#fff' : C.dark} />
          {mood === 'shock' && <g><circle cx={-19} cy={-125} r={5} fill={C.dark} /><circle cx={19} cy={-125} r={5} fill={C.dark} /></g>}</g>}
      {mood === 'shock' ? <ellipse cx={0} cy={-98} rx={11} ry={14} fill={C.dark} /> : mood === 'grip' ? <path d="M-18,-100 h36" stroke={C.dark} strokeWidth={6} strokeLinecap="round" />
        : mood === 'sleep' ? <circle cx={0} cy={-98} r={6} fill={C.dark} /> : <path d="M-14,-102 q14,12 28,0" stroke={C.dark} strokeWidth={5} fill="none" strokeLinecap="round" />}
    </g>}
    <path d="M-46,-164 q12,-20 32,-26" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>;
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; k: number; c: string; w?: number }> = ({ x1, y1, x2, y2, k, c, w = 22 }) => {
  if (k <= 0.02) return null; const x = lerp(x1, x2, k), y = lerp(y1, y2, k), a = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
  return <g><line x1={x1} y1={y1} x2={x} y2={y} stroke={C.dark} strokeWidth={w + 12} strokeLinecap="round" /><line x1={x1} y1={y1} x2={x} y2={y} stroke={c} strokeWidth={w} strokeDasharray={`${w * 1.4} ${w * 0.7}`} />
    <g transform={`translate(${x},${y}) rotate(${a})`}><path d={`M${w * 2.4},0 L${-w * 0.5},${-w * 1.7} L${-w * 0.5},${w * 1.7} Z`} fill={c} stroke={C.dark} strokeWidth={7} strokeLinejoin="round" /></g></g>;
};
const Sun: React.FC<{ x: number; y: number; r: number; a?: number; t?: number }> = ({ x, y, r, a = 1, t = 0 }) => a <= 0 ? null : <g transform={`translate(${x},${y}) scale(${a}) rotate(${t * 20})`}>
  {[...Array(8)].map((_, i) => <line key={i} x1={0} y1={-r * 1.25} x2={0} y2={-r * 1.7} stroke={C.gold} strokeWidth={r * 0.22} strokeLinecap="round" transform={`rotate(${i * 45})`} />)}
  <Felt d={circ(0, 0, r)} fill={C.gold} st={C.orange} sw={Math.max(3, r * 0.08)} sh={3} /></g>;

// ---------- scenes ----------
const Hook: React.FC<SP> = ({ t, s }) => { const roll = prog(t, s(1), 1.1); const n = t < s(1) ? 216 : lerp(1, 216, ease(roll)); const x = pop(t, s(2) + 0.15, 0.3);
  const d = 1 - Math.pow(1 - clamp(t / (s(2) + 1.2)), 2.4);
  return <g><Canvas t={t} />
    <Earth x={540} y={2380} r={1000} rot={-t * 5} />
    <Station x={lerp(760, 930, d)} y={lerp(760, 700, d)} s={0.92} rot={-12 + t * 2} />
    <You x={lerp(400, 360, d)} y={lerp(960, 1040, d)} s={1.3} rot={-22 - d * 78} t={t} mood="shock" />
    <Big x={540} y={440} text={`${Math.round(n)} DAYS`} size={196} a={1 + 0.08 * Math.sin(clamp(t * 4) * Math.PI)} />
    {t > s(2) && <g><Arrow x1={730} y1={1090} x2={730} y2={1400} k={prog(t, s(2), 0.25)} c={C.gold} />
      <g transform={`translate(730,1270) scale(${x})`}><path d="M-80,-80 L80,80 M80,-80 L-80,80" stroke={C.dark} strokeWidth={54} strokeLinecap="round" /><path d="M-80,-80 L80,80 M80,-80 L-80,80" stroke={C.red} strokeWidth={34} strokeLinecap="round" /></g></g>}
  </g>; };
const Grav: React.FC<SP> = ({ t, s }) => { const no = pop(t, s(1), 0.25), k = ease(prog(t, s(2), 0.7));
  return <g><Canvas tint="#0f4a52" t={t} />
    <Earth x={540} y={2230} r={900} rot={t * 4} />
    <Day n={1} />
    <Tag x={540} y={480} text="GRAVITY: 0%?" size={74} c={C.air} a={k > 0 ? 0 : 1} />
    {no > 0 && k <= 0 && <path d="M230,480 H850" stroke={C.red} strokeWidth={26} strokeLinecap="round" strokeDasharray={620} strokeDashoffset={620 * (1 - clamp(no))} />}
    <Big x={540} y={600} text={`${Math.round(lerp(0, 90, k))}%`} size={230} a={k > 0 ? 1 : 0} />
    <You x={540} y={960 + Math.sin(t * 2) * 12} s={1.05} rot={Math.sin(t * 1.3) * 8} t={t} mood="ok" flail={0.4} />
    {[260, 820].map((ax) => <Arrow key={ax} x1={ax} y1={820} x2={ax} y2={1180} k={k} c={C.red} w={26} />)}
  </g>; };
const orb = (a: number, R: number, cx = 540, cy = 960) => ({ x: cx + Math.sin(a) * R, y: cy - Math.cos(a) * R });
const Speed: React.FC<SP> = ({ t, s }) => { const fall = prog(t, s(1), 0.4); const a = lerp(-0.5, 0.25, ease(t / Math.max(0.5, s(1)))) + (t > s(1) ? ease((t - s(1)) / 2.6) * 2.5 : 0); const p = orb(a, 420);
  const pts = [...Array(60)].map((_, i) => { const q = orb(lerp(-0.5, a, i / 59), 420); return `${q.x},${q.y}`; }).join(' ');
  return <g><Canvas t={t} />
    <Big x={540} y={330} text="28,000" size={190} a={pop(t, 0.05)} /><Tag x={540} y={420} text="KM/H SIDEWAYS" size={50} a={pop(t, 0.3)} />
    <Earth x={540} y={960} r={300} rot={t * 14} />
    <polyline points={pts} fill="none" stroke={C.dark} strokeWidth={22} strokeLinecap="round" /><polyline points={pts} fill="none" stroke={C.gold} strokeWidth={12} strokeDasharray="26 16" strokeLinecap="round" />
    <Arrow x1={p.x + Math.cos(a) * 60} y1={p.y + Math.sin(a) * 60} x2={p.x + Math.cos(a) * 210} y2={p.y + Math.sin(a) * 210} k={1 - fall * 0.45} c={C.gold} w={16} />
    <Arrow x1={p.x - Math.sin(a) * 40} y1={p.y + Math.cos(a) * 40} x2={p.x - Math.sin(a) * 120} y2={p.y + Math.cos(a) * 120} k={fall} c={C.red} w={16} />
    <You x={p.x} y={p.y} s={0.52} rot={a * 180 / Math.PI + 90} t={t} mood="shock" />
  </g>; };
const Laps: React.FC<SP> = ({ t, s }) => { const n = clamp(Math.floor((t - s(1)) / 0.075) + 1, 0, 16); const p = orb(t * 3.4 - 0.4, 300, 540, 960);
  return <g><Canvas tint="#3d1e5c" t={t} stars={14} />
    <Big x={540} y={390} text={t < s(1) ? 'MISSED!' : `${n} SUNRISES`} size={t < s(1) ? 190 : 140} a={t < s(1) ? pop(t, 0.1) : 1} c={C.gold} />
    {[...Array(16)].map((_, i) => { const q = orb(i / 16 * Math.PI * 2, 430, 540, 960); return <Sun key={i} x={q.x} y={q.y} r={36} t={t} a={i < n ? pop(t, s(1) + i * 0.075, 0.2) : 0} />; })}
    <Earth x={540} y={960} r={205} rot={t * 30} />
    <circle cx={540} cy={960} r={300} fill="none" stroke={C.gold} strokeWidth={8} strokeDasharray="22 16" />
    <You x={p.x} y={p.y} s={0.42} rot={(t * 3.4 - 0.4) * 180 / Math.PI + 90} t={t} mood="shock" />
  </g>; };
const Air: React.FC<SP> = ({ t, dur }) => { const k = clamp(t / (dur * 0.8)); const lap = Math.min(5, 1 + Math.floor(k * 4.99));
  return <g><Canvas tint="#0b0f22" t={t} stars={16} />
    <Earth x={540} y={2400} r={920} rot={t * 8} />
    <Big x={540} y={430} text={`LAP ${lap}`} size={200} a={1} c={lap === 5 ? C.red : C.gold} />
    <You x={430} y={1120} s={1.75} rot={Math.sin(t * 1.4) * 5} t={t} mood={k > 0.75 ? 'sleep' : 'shock'} flail={0.4 * (1 - k)} />
    <Felt d={box(800, 640, 130, 620, 60)} fill={C.white} st={C.dark} />
    <rect x={826} y={666 + 568 * k} width={78} height={Math.max(0, 568 * (1 - k))} rx={30} fill={k > 0.6 ? C.red : C.sea} />
    <Tag x={865} y={580} text="OXYGEN" size={44} c={C.air} />
  </g>; };
const Real: React.FC<SP> = ({ t, s }) => { const k = ease(prog(t, 0.5, 1.6)); const go = t > s(1); const g = t - s(1); const a = -0.7 + g * 2.4; const p = orb(a, 410, 540, 980);
  const n = lerp(1, 216, ease(prog(t, s(1) + 0.4, 2.2)));
  return <g><Canvas t={t} />
    {!go ? <g>
      <Earth x={540} y={2230} r={1000} rot={t * 5} />
      <Big x={540} y={430} text="2006" size={240} a={pop(t, 0.05)} />
      <Station x={250} y={860} s={0.95} rot={10} />
      <You x={lerp(430, 720, k)} y={lerp(980, 1060, k)} s={1.15} rot={lerp(0, 38, k) + t * 6} t={t} empty flail={0.2} />
      <Tag x={720} y={740} text="EMPTY" size={62} c={C.gold} a={pop(t, 1.5)} rot={6} />
    </g> : <g>
      <Day n={n} y={340} />
      <Earth x={540} y={980} r={280} rot={g * 30} />
      <circle cx={540} cy={980} r={410} fill="none" stroke={C.gold} strokeWidth={9} strokeDasharray="24 16" />
      <You x={p.x} y={p.y} s={0.6} rot={a * 180 / Math.PI + g * 60} t={t} empty flail={0.2} />
    </g>}
  </g>; };
const Burn: React.FC<SP> = ({ t }) => { const k = clamp(t / 2.1); const x = lerp(900, 330, k), y = lerp(560, 1130, k);
  return <g><Canvas tint="#5a1626" t={t} />
    <Earth x={540} y={2180} r={960} rot={t * 6} />
    {[0, 1, 2, 3, 4].map((i) => { const o = (i - 2) * 46, L = 420 + 200 * rnd(i + Math.floor(t * 12)); const c = [C.red, C.orange, C.gold, C.orange, C.red][i];
      return <line key={i} x1={x + o * 0.7} y1={y + o * 0.7} x2={x + L * 0.71 + o * 0.25} y2={y - L * 0.71 + o * 0.25} stroke={c} strokeWidth={44} strokeDasharray="60 14" strokeLinecap="round" />; })}
    <circle cx={x} cy={y} r={132 + Math.sin(t * 30) * 8} fill={C.orange} opacity={0.9} /><circle cx={x} cy={y} r={104} fill={C.gold} />
    <You x={x} y={y + 14} s={0.55} rot={-130 + t * 40} t={t} empty flail={0.4} />
    <Tag x={330} y={420} text="SEPT 7, 2006" size={58} a={pop(t, 0.2)} rot={-4} />
  </g>; };
const Cta: React.FC<SP> = ({ t }) => <g><Canvas t={t} />
  <Earth x={540} y={2230} r={1000} rot={t * 5} />
  <Station x={560} y={520} s={1.25} rot={-6} />
  <You x={545} y={955} s={1.0} rot={Math.sin(t * 5) * 7} t={t} mood="grip" flail={0.15} />
</g>;

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, grav: Grav, speed: Speed, laps: Laps, air: Air, real: Real, burn: Burn, cta: Cta };
// PATCH IRIS: the next scene opens as a growing round patch with a thick stitched rim
const SceneView: React.FC<{ comp: React.FC<SP>; id: string; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, id, s, dur, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps; const k = first ? 1 : ease(prog(t, 0, 0.4)); const r = 60 + k * 1180;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
    {k >= 1 ? <Comp t={t} s={s} dur={dur} /> : <g><clipPath id={`iris-${id}`}><circle cx={540} cy={900} r={r} /></clipPath>
      <g clipPath={`url(#iris-${id})`}><Comp t={t} s={s} dur={dur} /></g>
      <circle cx={540} cy={900} r={r} fill="none" stroke={C.red} strokeWidth={46} /><circle cx={540} cy={900} r={r} fill="none" stroke={C.gold} strokeWidth={46} strokeDasharray="10 14" /></g>}
  </svg></AbsoluteFill>;
};

export const SlipShort: React.FC<SlipShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline); const cta = timeline.find((x) => x.key === 'cta');
  return <AbsoluteFill style={{ background: C.navy }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur); const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + Math.round((last ? 1 : 0.42) * fps)} name={sc.title}>
        <SceneView comp={Comp} id={sc.key} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|HUNDRED|SIXTEEN|NINETY|TWENTY|THOUSAND|NEVER|GRAVITY|SIDEWAYS|CURVES|MISSING|SUNRISES|OXYGEN|FIVE|EMPTY|BURNED|STAR|TIGHT/i} accent={C.gold} bottom={300} size={84} />
    {cta && <CtaButton kind="subscribe" name="@explainerwithmr" at={cta.start + 0.05} top={1200} />}
  </AbsoluteFill>;
};

// cover art: you, huge, slipping from a tiny station (text added by thumb_hero.js)
export const SlipShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs />
  <Canvas t={0.3} /><Earth x={300} y={2180} r={900} rot={-10} />
  <Station x={760} y={300} s={0.85} rot={-14} />
  <You x={520} y={960} s={2.35} rot={-24} t={0.1} mood="shock" />
</svg></AbsoluteFill>;
