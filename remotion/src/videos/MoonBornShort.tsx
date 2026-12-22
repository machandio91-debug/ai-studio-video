// Short #21: Born on the Moon: Your First 18 Years – BABY PHOTO ALBUM look (original, genre only).
// A black photo-album page with white photo corners and chalk-white pencil notes. Every age is a POLAROID
// (white frame, handwritten strip) that drops onto the page; inside the photos = soft flat-vector lunar scenes.
// HUD = chalk GROWTH RULER on the right (height mark + age tag) + chalk page header. Transition = POLAROID DROP
// with a camera-flash blink. No SVG filters. Loop: end → hook art.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type MoonBornShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { page: '#1c1b1f', page2: '#26252a', chalk: '#f3efe6', chalk2: '#b9b4aa', photo: '#fbfaf6', ink: '#24222a',
  sky: '#0d0f1c', moon: '#b8b6b0', moon2: '#9c9a95', moon3: '#cfcdc7', crater: '#8b8984', earth: '#3f86d1', land: '#5fb55a',
  cloud: '#ffffff', suit: '#ff8f3f', suit2: '#e2702a', skin: '#f1c9a0', hair: '#3a2a22', grass: '#6fbf5a', grass2: '#58a748',
  dayblue: '#9fd3f5', pink: '#ff6fa3', yellow: '#ffd23f', mint: '#7ee0c3', red: '#ef4a3a', lav: '#c7b8ff', dome: '#2b3150', glass: '#a9d8ff' };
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

// photo window inside the big polaroid
const PX = 90, PY = 215, PW = 790, PH = 930;
const HEIGHTS: Record<string, number> = { hook: 178, one: 75, two: 110, three: 140, four: 172, twist: 178, end: 178 };

// sticker label (rounded, slight tilt) that pops in
const Sticker: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; bg?: string; a: number; rot?: number }> = ({ x, y, text, size = 64, col = C.ink, bg = C.yellow, a, rot = -3 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.64 + 64, h = size * 1.5;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <rect x={-w / 2 + 6} y={-h / 2 + 8} width={w} height={h} rx={h / 2} fill="rgba(0,0,0,0.3)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={C.photo} strokeWidth={6} />
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor="middle">{text}</text></g>;
};

// chalk handwriting
const Chalk: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; a?: number; anchor?: 'middle' | 'start' | 'end'; rot?: number; col?: string }> = ({ x, y, size, children, a = 1, anchor = 'start', rot = 0, col = C.chalk }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontStyle="italic" fontWeight={700} fontSize={size} fill={col} textAnchor={anchor} opacity={clamp(a)} transform={`rotate(${rot} ${x} ${y})`}>{children}</text>;

// black album page: linen speckles + header + photo corners of older photos
const Page: React.FC = () => <g>
  <rect width={W} height={H} fill={C.page} />
  {[...Array(160)].map((_, i) => <rect key={i} x={rnd(i) * W} y={rnd(i + 160) * H} width={1.5 + rnd(i + 3) * 3} height={1.5} fill={rnd(i + 9) > 0.5 ? C.page2 : '#2f2e34'} />)}
  <Chalk x={70} y={135} size={50}>Moon Kid</Chalk>
  <path d="M70,155 Q180,170 300,150" stroke={C.chalk} strokeWidth={4} fill="none" opacity={0.7} />
  <Chalk x={1010} y={135} size={40} anchor="end" col={C.chalk2}>album · p. 1</Chalk>
  {/* tape strips + scribbles near the bottom, above the caption band */}
  <path d="M120,1420 q30,-24 60,0 t60,0 t60,0" stroke={C.chalk2} strokeWidth={4} fill="none" opacity={0.6} />
  <path d="M840,1430 l16,-30 l16,30 l-34,-19 h36 z" stroke={C.yellow} strokeWidth={4} fill="none" opacity={0.7} />
</g>;

// GROWTH RULER: chalk ruler on the right with height mark (cm) + age tag
const Ruler: React.FC<{ cm: number; age: string; t: number }> = ({ cm, age }) => {
  const x = 940, y0 = 1330, y1 = 230; const yy = (c: number) => lerp(y0, y1, c / 200);
  return <g>
    <rect x={x} y={y1 - 10} width={86} height={y0 - y1 + 20} rx={10} fill="none" stroke={C.chalk} strokeWidth={4} opacity={0.8} />
    {[...Array(21)].map((_, i) => <line key={i} x1={x} x2={x + (i % 5 === 0 ? 40 : 22)} y1={yy(i * 10)} y2={yy(i * 10)} stroke={C.chalk} strokeWidth={i % 5 === 0 ? 4 : 2} opacity={0.75} />)}
    {[0, 50, 100, 150, 200].map((c) => <text key={c} x={x + 80} y={yy(c) + 10} fontFamily={FONT} fontWeight={800} fontSize={24} fill={C.chalk2} textAnchor="end">{c}</text>)}
    <rect x={x + 4} y={yy(cm)} width={34} height={y0 - yy(cm)} fill={C.suit} opacity={0.75} />
    <line x1={x - 14} x2={x + 86} y1={yy(cm)} y2={yy(cm)} stroke={C.yellow} strokeWidth={7} />
    <g transform={`translate(${x + 43},${yy(cm) - 40})`}>
      <rect x={-50} y={-26} width={100} height={46} rx={10} fill={C.yellow} />
      <text x={0} y={8} fontFamily={FONT} fontWeight={900} fontSize={24} fill={C.ink} textAnchor="middle">{age}</text></g>
    <Chalk x={x + 43} y={1380} size={30} anchor="middle" col={C.chalk2}>{Math.round(cm)} cm</Chalk>
  </g>;
};

// the polaroid: white frame + photo window (clipped) + handwritten strip
const Polaroid: React.FC<{ id: string; rot?: number; caption: string; sub?: string; children: React.ReactNode }> = ({ id, rot = -1.5, caption, sub, children }) =>
  <g transform={`rotate(${rot} ${PX + PW / 2} ${PY + PH / 2})`}>
    <rect x={PX - 22 + 10} y={PY - 22 + 14} width={PW + 44} height={PH + 214} fill="rgba(0,0,0,0.45)" />
    <rect x={PX - 22} y={PY - 22} width={PW + 44} height={PH + 214} fill={C.photo} />
    <defs><clipPath id={`ph${id}`}><rect x={PX} y={PY} width={PW} height={PH} /></clipPath></defs>
    <g clipPath={`url(#ph${id})`}>{children}</g>
    <text x={PX + 24} y={PY + PH + 100} fontFamily={FONT} fontStyle="italic" fontWeight={800} fontSize={64} fill={C.ink}>{caption}</text>
    {sub && caption.length <= 14 && <text x={PX + PW - 20} y={PY + PH + 100} fontFamily={FONT} fontStyle="italic" fontWeight={600} fontSize={40} fill="#6b6670" textAnchor="end">{sub}</text>}
    {/* photo corners */}
    {[[PX - 22, PY - 22, 0], [PX + PW + 22, PY - 22, 90], [PX + PW + 22, PY + PH + 192, 180], [PX - 22, PY + PH + 192, 270]].map(([x, y, r], i) =>
      <path key={i} d="M-6,-6 L70,-6 L-6,70Z" fill={C.page2} stroke="#3a3940" strokeWidth={2} transform={`translate(${x},${y}) rotate(${r})`} />)}
  </g>;

// Moon surface scene background inside a photo
const MoonScape: React.FC<{ hz?: number; earth?: [number, number, number]; t: number }> = ({ hz = 820, earth, t }) => <g>
  <rect x={PX} y={PY} width={PW} height={PH} fill={C.sky} />
  {[...Array(50)].map((_, i) => <circle key={i} cx={PX + rnd(i + 3) * PW} cy={PY + rnd(i + 70) * (hz - PY)} r={1 + rnd(i) * 2.2} fill={C.photo} opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.5 + i))} />)}
  {earth && <EarthBall x={earth[0]} y={earth[1]} r={earth[2]} />}
  <path d={`M${PX},${hz} Q${PX + 200},${hz - 30} ${PX + 420},${hz - 6} T${PX + PW},${hz - 20} L${PX + PW},${PY + PH} L${PX},${PY + PH}Z`} fill={C.moon} />
  <path d={`M${PX},${hz + 90} Q${PX + 300},${hz + 60} ${PX + PW},${hz + 110} L${PX + PW},${PY + PH} L${PX},${PY + PH}Z`} fill={C.moon3} opacity={0.5} />
  {[...Array(7)].map((_, i) => { const cx = PX + 60 + rnd(i + 11) * (PW - 120); const cy = hz + 50 + rnd(i + 23) * (PY + PH - hz - 80); const rr = 26 + rnd(i + 5) * 50;
    return <g key={i}><ellipse cx={cx} cy={cy} rx={rr} ry={rr * 0.32} fill={C.crater} /><ellipse cx={cx + 4} cy={cy - 4} rx={rr * 0.8} ry={rr * 0.22} fill={C.moon2} /></g>; })}
</g>;

const EarthBall: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <g>
  <circle cx={x} cy={y} r={r * 1.12} fill={C.earth} opacity={0.18} />
  <circle cx={x} cy={y} r={r} fill={C.earth} />
  <path d={`M${x - r * 0.6},${y - r * 0.3} q${r * 0.3},${-r * 0.4} ${r * 0.6},${-r * 0.1} q${r * 0.1},${r * 0.3} ${-r * 0.2},${r * 0.5} q${-r * 0.3},${r * 0.1} ${-r * 0.4},${-r * 0.4}z`} fill={C.land} />
  <path d={`M${x + r * 0.1},${y + r * 0.2} q${r * 0.4},${-r * 0.1} ${r * 0.5},${r * 0.3} q${-r * 0.2},${r * 0.4} ${-r * 0.5},${r * 0.2}z`} fill={C.land} />
  <path d={`M${x - r * 0.8},${y + r * 0.1} q${r * 0.5},${-r * 0.2} ${r * 0.9},${r * 0.05}`} stroke={C.cloud} strokeWidth={r * 0.09} fill="none" strokeLinecap="round" opacity={0.9} />
  <path d={`M${x - r * 0.1},${y - r * 0.65} q${r * 0.4},${-r * 0.1} ${r * 0.7},${r * 0.1}`} stroke={C.cloud} strokeWidth={r * 0.08} fill="none" strokeLinecap="round" opacity={0.9} />
  <path d={`M${x + r * 0.15},${y - r * 0.98} A${r} ${r} 0 0 1 ${x + r * 0.15},${y + r * 0.98} A${r * 0.85} ${r} 0 0 0 ${x + r * 0.15},${y - r * 0.98}Z`} fill="#000" opacity={0.25} />
</g>;

// the kid: h = height in px; age 0..1 maturity (head ratio); pose: stand | walk | jump | kneel | sit | fall
const Kid: React.FC<{ x: number; y: number; h: number; m?: number; pose?: string; helmet?: boolean; t: number; rot?: number; face?: string }> = ({ x, y, h, m = 1, pose = 'stand', helmet = false, t, rot = 0, face = 'smile' }) => {
  const hr = h * lerp(0.17, 0.105, m); const bodyH = h * 0.32, legH = pose === 'kneel' || pose === 'sit' ? h * 0.18 : h * lerp(0.3, 0.42, m); const bw = h * lerp(0.26, 0.2, m);
  const sw = Math.sin(t * 6) * (pose === 'walk' ? 22 : 0);
  const armA = pose === 'jump' ? [-155, 155] : pose === 'fall' ? [-120, 120] : pose === 'kneel' ? [-20, 20] : [-15 - sw * 0.5, 15 + sw * 0.5];
  const legA = pose === 'jump' ? [-20, 20] : pose === 'kneel' ? [-80, 80] : pose === 'sit' ? [-70, 70] : [-6 - sw, 6 + sw];
  const lw = h * 0.085; const hipY = -legH; const neckY = hipY - bodyH;
  const limb = (ang: number, ox: number, oy: number, L: number, col: string) => <rect x={-lw / 2} y={0} width={lw} height={L} rx={lw / 2} fill={col} transform={`translate(${ox},${oy}) rotate(${ang})`} />;
  const eyes = face === 'shock' ? <g><circle cx={-hr * 0.35} cy={neckY - hr * 1.05} r={hr * 0.16} fill="#fff" stroke={C.ink} strokeWidth={hr * 0.06} /><circle cx={hr * 0.35} cy={neckY - hr * 1.05} r={hr * 0.16} fill="#fff" stroke={C.ink} strokeWidth={hr * 0.06} />
      <circle cx={-hr * 0.35} cy={neckY - hr * 1.05} r={hr * 0.07} fill={C.ink} /><circle cx={hr * 0.35} cy={neckY - hr * 1.05} r={hr * 0.07} fill={C.ink} />
      <ellipse cx={0} cy={neckY - hr * 0.6} rx={hr * 0.16} ry={hr * 0.2} fill={C.ink} /></g>
    : <g><circle cx={-hr * 0.35} cy={neckY - hr * 1.05} r={hr * 0.1} fill={C.ink} /><circle cx={hr * 0.35} cy={neckY - hr * 1.05} r={hr * 0.1} fill={C.ink} />
      <path d={`M${-hr * 0.3},${neckY - hr * 0.7} Q0,${neckY - hr * 0.45} ${hr * 0.3},${neckY - hr * 0.7}`} stroke={C.ink} strokeWidth={hr * 0.08} fill="none" strokeLinecap="round" /></g>;
  return <g transform={`translate(${x},${y}) rotate(${rot})`}>
    {limb(legA[0], -bw * 0.25, hipY, legH, C.suit2)}{limb(legA[1], bw * 0.25, hipY, legH, C.suit2)}
    <rect x={-bw / 2 - lw * 0.2} y={neckY} width={bw + lw * 0.4} height={bodyH + lw * 0.3} rx={lw * 0.8} fill={C.suit} />
    {limb(armA[0], -bw * 0.62, neckY + lw * 0.6, bodyH * 0.95, C.suit2)}{limb(armA[1], bw * 0.62, neckY + lw * 0.6, bodyH * 0.95, C.suit2)}
    <rect x={-lw * 0.12} y={hipY - lw * 0.2} width={lw * 0.24} height={lw * 0.9} fill={C.ink} opacity={0.35} />
    <rect x={-bw / 2 - lw * 0.2} y={neckY + bodyH * 0.45} width={bw + lw * 0.4} height={lw * 0.6} fill={C.photo} />
    <circle cx={0} cy={neckY - hr} r={hr} fill={C.skin} />
    <path d={`M${-hr},${neckY - hr * 1.1} Q0,${neckY - hr * 2.4} ${hr},${neckY - hr * 1.1} Q${hr * 0.6},${neckY - hr * 1.5} 0,${neckY - hr * 1.55} Q${-hr * 0.6},${neckY - hr * 1.5} ${-hr},${neckY - hr * 1.1}Z`} fill={C.hair} />
    {eyes}
    {helmet && <g><circle cx={0} cy={neckY - hr * 0.95} r={hr * 1.55} fill={C.glass} opacity={0.22} stroke={C.photo} strokeWidth={hr * 0.12} />
      <path d={`M${-hr * 1.1},${neckY - hr * 1.6} Q${-hr * 0.7},${neckY - hr * 2.2} ${-hr * 0.1},${neckY - hr * 2.35}`} stroke={C.photo} strokeWidth={hr * 0.14} fill="none" strokeLinecap="round" opacity={0.8} /></g>}
  </g>;
};

// our bubble-diver mascot cameo (flat)
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; shock?: boolean }> = ({ x, y, s = 1, t, shock }) =>
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 6}) scale(${s})`}>
    <rect x={-48} y={30} width={96} height={90} rx={34} fill={C.pink} />
    <circle cx={0} cy={0} r={70} fill={C.glass} opacity={0.85} /><circle cx={0} cy={6} r={46} fill={C.skin} />
    <circle cx={-16} cy={0} r={shock ? 11 : 7} fill="#fff" stroke={C.ink} strokeWidth={4} /><circle cx={16} cy={0} r={shock ? 11 : 7} fill="#fff" stroke={C.ink} strokeWidth={4} />
    <circle cx={-16} cy={1} r={4} fill={C.ink} /><circle cx={16} cy={1} r={4} fill={C.ink} />
    <ellipse cx={0} cy={26} rx={shock ? 10 : 8} ry={shock ? 12 : 4} fill={C.ink} />
    <path d="M-48,-30 Q-30,-58 0,-62" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /></g>;

const DownArrows: React.FC<{ a: number; t: number; x: number; y: number }> = ({ a, t, x, y }) => a <= 0 ? null : <g opacity={a}>
  {[-1, 0, 1].map((i) => <path key={i} transform={`translate(${x + i * 150},${y + ((t * 160 + i * 50) % 120)})`} d="M-20,-80 L20,-80 L20,0 L46,0 L0,64 L-46,0 L-20,0Z" fill={C.red} stroke={C.photo} strokeWidth={5} />)}</g>;

const EarthGround: React.FC<{ t: number }> = ({ t }) => <g>
  <rect x={PX} y={PY} width={PW} height={PH} fill={C.dayblue} />
  <circle cx={PX + 640} cy={PY + 150} r={34} fill={C.moon3} />
  {[0, 1, 2].map((i) => <g key={i} transform={`translate(${PX + ((i * 300 + t * 20) % (PW + 200)) - 100},${PY + 120 + i * 70})`}><ellipse rx={90} ry={26} fill="#fff" /><ellipse cx={-40} cy={-14} rx={46} ry={26} fill="#fff" /></g>)}
  <path d={`M${PX},${PY + 700} Q${PX + 400},${PY + 660} ${PX + PW},${PY + 700} L${PX + PW},${PY + PH} L${PX},${PY + PH}Z`} fill={C.grass} />
  <path d={`M${PX},${PY + 800} Q${PX + 400},${PY + 770} ${PX + PW},${PY + 820} L${PX + PW},${PY + PH} L${PX},${PY + PH}Z`} fill={C.grass2} />
</g>;

// hook art: the 18-year-old on Earth grass (wobbly → knees), baby polaroid inset from the Moon
const HookArt: React.FC<{ t: number; fall?: number; streak?: number; inset?: number; sticker?: boolean; iy?: number }> = ({ t, fall = 0, streak = 0, inset = 1, sticker = true, iy = 330 }) => <g>
  <Page />
  <Polaroid id="hook" caption="Age 18 · Earth" sub="day 1">
    <EarthGround t={t} />
    {streak > 0 && <path d={`M${PX + 760},${PY + 20} Q${PX + 600},${PY + 260} ${PX + 470},${PY + 520}`} stroke="#fff" strokeWidth={22} strokeLinecap="round" fill="none" opacity={0.85 * (1 - clamp((streak - 0.6) / 0.4))} strokeDasharray={`${700 * streak} 900`} />}
    <Kid x={PX + 530} y={PY + 860 + fall * 10} h={lerp(560, 500, fall)} m={1} pose={fall > 0.5 ? 'kneel' : 'stand'} rot={Math.sin(t * 5) * 4 * (1 - fall)} face="shock" t={t} />
    <DownArrows a={fall} t={t} x={PX + 560} y={PY + 120} />
    {sticker && <Sticker x={PX + 190} y={PY + 600} text="6×" size={130} a={fall} bg={C.yellow} rot={-6} />}
  </Polaroid>
  {inset > 0 && <g transform={`translate(140,${iy}) rotate(-9) scale(${inset})`}>
    <rect x={-10} y={-10} width={300} height={360} fill={C.photo} /><rect x={6} y={8} width={300} height={360} fill="rgba(0,0,0,0.3)" />
    <rect x={-10} y={-10} width={300} height={360} fill={C.photo} />
    <rect x={8} y={8} width={264} height={260} fill={C.sky} />
    <EarthBall x={200} y={70} r={42} />
    <path d="M8,200 Q140,180 272,205 L272,268 L8,268Z" fill={C.moon} />
    <Kid x={110} y={238} h={110} m={0} pose="sit" helmet t={t} />
    <text x={140} y={318} fontFamily={FONT} fontStyle="italic" fontWeight={800} fontSize={36} fill={C.ink} textAnchor="middle">Day 1 · Moon</text></g>}
</g>;

const Hook: React.FC<SP> = ({ t, s }) => <g>
  <HookArt t={t} streak={prog(t, s(1), 1.0)} fall={fade(t, s(2) + 0.35, 0.5)} inset={1} />
  <Ruler cm={HEIGHTS.hook} age="AGE 18" t={t} />
</g>;

const One: React.FC<SP> = ({ t, s }) => {
  const step = prog(t, s(1), 1.6); const fallT = prog(t, s(3) - 0.1, 2.0);
  return <g><Page />
    <Polaroid id="one" caption="Age 1 · first steps" sub="dome 3">
      <rect x={PX} y={PY} width={PW} height={PH} fill={C.dome} />
      <path d={`M${PX + 60},${PY + 520} A330 330 0 0 1 ${PX + PW - 60},${PY + 520}Z`} fill={C.sky} />
      <EarthBall x={PX + 560} y={PY + 330} r={70} />
      {[...Array(14)].map((_, i) => <circle key={i} cx={PX + 120 + rnd(i + 31) * 560} cy={PY + 250 + rnd(i + 51) * 250} r={2} fill="#fff" opacity={0.7} />)}
      <path d={`M${PX + 60},${PY + 520} A330 330 0 0 1 ${PX + PW - 60},${PY + 520}`} stroke="#5c6aa6" strokeWidth={18} fill="none" />
      <path d={`M${PX + 60},${PY + 520} L${PX + PW - 60},${PY + 520}`} stroke="#5c6aa6" strokeWidth={14} />
      <rect x={PX} y={PY + 690} width={PW} height={PH - 690} fill="#ef9f7a" />
      <rect x={PX} y={PY + 690} width={PW} height={20} fill="#d9845e" />
      {/* parent's hands + toddler: steps, then a slow fall with a dashed trail */}
      <path d={`M${PX + 40},${PY + 560} q90,10 130,60`} stroke={C.skin} strokeWidth={46} strokeLinecap="round" fill="none" />
      {fallT > 0 && <path d={`M${PX + 360 + step * 120},${PY + 520} Q${PX + 440 + step * 120},${PY + 600} ${PX + 470 + step * 120},${PY + 760}`} stroke={C.yellow} strokeWidth={6} strokeDasharray="14 16" fill="none" opacity={0.8} />}
      <Kid x={PX + 300 + step * 120} y={PY + 840} h={290} m={0.1} pose={fallT > 0 ? 'fall' : 'walk'} rot={lerp(0, 75, ease(fallT))} t={t} />
      <Sticker x={PX + 220} y={PY + 160} text="1/6 g" size={90} a={pop(t, s(2))} bg={C.mint} rot={-5} />
      <Sticker x={PX + 600} y={PY + 640} text="SLOW-MO" size={52} a={pop(t, s(3))} bg={C.lav} rot={4} />
    </Polaroid>
    <Ruler cm={HEIGHTS.one} age="AGE 1" t={t} /></g>;
};

const Two: React.FC<SP> = ({ t, s }) => {
  const j = prog(t, s(1) + 0.1, 2.2); const hop = Math.sin(Math.PI * j); const cal = prog(t, s(2), 1.4);
  const g0 = PY + 860; const m3 = g0 - 3 * 120;
  return <g><Page />
    <Polaroid id="two" caption="Age 5 · jump!" sub="outside">
      <MoonScape hz={PY + 640} earth={[PX + 150, PY + 170, 60]} t={t} />
      {/* height pole: 0 → 3 m */}
      <rect x={PX + 610} y={m3 - 20} width={26} height={g0 - m3 + 20} fill={C.photo} />
      {[0, 1, 2, 3].map((i) => <g key={i}><rect x={PX + 600} y={g0 - i * 120 - 3} width={46} height={6} fill={C.red} />
        <text x={PX + 660} y={g0 - i * 120 + 12} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.photo}>{i} m</text></g>)}
      <Kid x={PX + 400} y={g0 - hop * 330} h={190} m={0.35} pose={hop > 0.1 ? 'jump' : 'stand'} helmet t={t} />
      <path d={`M${PX + 300},${g0} L${PX + 340},${g0 - 60}`} stroke={C.chalk2} strokeWidth={4} opacity={0} />
      <g opacity={0.55}><Kid x={PX + 190} y={g0 - Math.sin(Math.PI * prog(t, s(1) + 0.1, 0.6)) * 55} h={150} m={0.35} pose="stand" t={t} /></g>
      <text x={PX + 190} y={g0 + 60} fontFamily={FONT} fontWeight={800} fontSize={28} fill={C.ink} textAnchor="middle" opacity={0.8}>on Earth</text>
      <Sticker x={PX + 400} y={PY + 330} text="3 M UP" size={78} a={pop(t, s(1) + 0.8)} bg={C.yellow} rot={-4} />
      {cal > 0 && <g transform={`translate(${PX + 400},${PY + 560}) rotate(3) scale(${back(cal * 2.5)})`}>
        <rect x={-260} y={-70} width={520} height={140} rx={20} fill={C.photo} stroke={C.ink} strokeWidth={5} />
        {[...Array(15)].map((_, i) => <rect key={i} x={-235 + i * 31.5} y={-48} width={24} height={34} rx={4} fill={i < 7.5 ? C.yellow : C.dome} opacity={cal * 15 > i ? 1 : 0.2} />)}
        <text x={0} y={52} fontFamily={FONT} fontWeight={900} fontSize={40} fill={C.ink} textAnchor="middle">1 DAY = 29.5 DAYS</text></g>}
    </Polaroid>
    <Ruler cm={HEIGHTS.two} age="AGE 5" t={t} /></g>;
};

const Trefoil: React.FC<{ x: number; y: number; r: number; rot?: number }> = ({ x, y, r, rot = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot})`}>
  <circle r={r} fill={C.yellow} stroke={C.ink} strokeWidth={r * 0.06} />
  {[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d={`M${r * 0.2 * Math.cos(-1.05)},${r * 0.2 * Math.sin(-1.05)} L${r * 0.85 * Math.cos(-1.05)},${r * 0.85 * Math.sin(-1.05)} A${r * 0.85} ${r * 0.85} 0 0 1 ${r * 0.85 * Math.cos(-2.09)},${r * 0.85 * Math.sin(-2.09)} L${r * 0.2 * Math.cos(-2.09)},${r * 0.2 * Math.sin(-2.09)}Z`} fill={C.ink} />)}
  <circle r={r * 0.14} fill={C.ink} /></g>;

const Three: React.FC<SP> = ({ t, s }) => {
  const rad = fade(t, s(2) - 0.2, 0.5);
  return <g><Page />
    <Polaroid id="three" caption="Age 10 · window seat" sub="underground">
      <rect x={PX} y={PY} width={PW} height={PH} fill="#3b3f5c" />
      {/* window to the surface */}
      <rect x={PX + 120} y={PY + 110} width={560} height={420} rx={40} fill={C.sky} />
      <g transform={`translate(0,0)`}>
        <path d={`M${PX + 120},${PY + 420} Q${PX + 400},${PY + 380} ${PX + 680},${PY + 430} L${PX + 680},${PY + 530} L${PX + 120},${PY + 530}Z`} fill={C.moon} />
        {[...Array(26)].map((_, i) => { const x0 = PX + 130 + rnd(i + 3) * 540; const yy = ((rnd(i + 9) * 420 + t * 520 + i * 40) % 420); const on = rad * (rnd(i) > 0.15 ? 1 : 0);
          return <line key={i} x1={x0} y1={PY + 110 + yy} x2={x0 - 26} y2={PY + 110 + yy - 60} stroke={i % 3 ? C.yellow : C.mint} strokeWidth={5} strokeLinecap="round" opacity={on * 0.9} />; })}
      </g>
      <rect x={PX + 120} y={PY + 110} width={560} height={420} rx={40} fill="none" stroke="#8a90b8" strokeWidth={22} />
      <line x1={PX + 400} y1={PY + 110} x2={PX + 400} y2={PY + 530} stroke="#8a90b8" strokeWidth={14} />
      {/* suit on a hook */}
      <g transform={`translate(${PX + 690},${PY + 640})`} opacity={fade(t, s(1), 0.4)}>
        <circle cx={0} cy={-90} r={52} fill={C.glass} opacity={0.4} stroke={C.photo} strokeWidth={6} />
        <rect x={-50} y={-40} width={100} height={150} rx={26} fill={C.suit} /><rect x={-50} y={10} width={100} height={18} fill={C.photo} /></g>
      <rect x={PX} y={PY + 780} width={PW} height={PH - 780} fill="#2b2e45" />
      <Kid x={PX + 330} y={PY + 880} h={330} m={0.6} pose="stand" face={rad > 0.5 ? 'shock' : 'smile'} t={t} />
      {rad > 0 && <Trefoil x={PX + 560} y={PY + 260} r={110 * back(prog(t, s(2) - 0.2, 0.4))} rot={t * 30} />}
      <Sticker x={PX + 400} y={PY + 640} text="~200× EARTH" size={66} a={pop(t, s(2) + 0.6)} bg={C.yellow} rot={-3} />
      <Diver x={PX + 120} y={PY + 690} s={0.75} t={t} shock={rad > 0.5} />
    </Polaroid>
    <Ruler cm={HEIGHTS.three} age="AGE 10" t={t} /></g>;
};

const Four: React.FC<SP> = ({ t, s }) => {
  const grow = ease(prog(t, s(1), 1.4)); const fam = fade(t, s(2), 0.5);
  const g0 = PY + 880; const hpx = lerp(560, 600, grow);
  return <g><Page />
    <Polaroid id="four" caption="Age 15 · growth spurt" sub="kitchen door">
      <rect x={PX} y={PY} width={PW} height={PH} fill="#f4e6cf" />
      {/* door frame with pencil marks */}
      <rect x={PX + 470} y={PY + 70} width={220} height={PH - 70} fill="#d8b98f" />
      <rect x={PX + 490} y={PY + 90} width={180} height={PH - 90} fill="#ecd6b3" />
      {[0, 1, 2, 3, 4, 5].map((i) => { const yy = g0 - (90 + i * 85); return <g key={i}><line x1={PX + 470} x2={PX + 540} y1={yy} y2={yy} stroke={C.ink} strokeWidth={4} />
        <text x={PX + 548} y={yy + 9} fontFamily={FONT} fontStyle="italic" fontWeight={700} fontSize={24} fill={C.ink}>{['1', '3', '5', '8', '10', '13'][i]}</text></g>; })}
      <line x1={PX + 440} x2={PX + 560} y1={g0 - hpx} y2={g0 - hpx} stroke={C.red} strokeWidth={8} />
      <rect x={PX} y={g0} width={PW} height={PY + PH - g0} fill="#c99a6c" />
      <Kid x={PX + 380} y={g0} h={hpx} m={0.9} pose="stand" t={t} />
      {/* family, shorter */}
      <g opacity={fam}><Kid x={PX + 150} y={g0} h={500} m={1} pose="stand" t={t} /><Kid x={PX + 640} y={g0} h={470} m={1} pose="stand" t={t + 1} /></g>
      <Sticker x={PX + 230} y={PY + 150} text="+3%" size={96} a={pop(t, s(1) + 0.4)} bg={C.mint} rot={-6} />
      <Sticker x={PX + 560} y={PY + 260} text="TALLEST?" size={60} a={pop(t, s(2) + 0.3)} bg={C.yellow} rot={4} />
    </Polaroid>
    <Ruler cm={lerp(165, HEIGHTS.four + 3, grow)} age="AGE 15" t={t} /></g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const land = ease(prog(t, s(1) - 0.6, 1.0)); const heavy = fade(t, s(2), 0.5); const bars = prog(t, s(3), 0.8); const yrs = prog(t, s(4), 1.0);
  return <g><Page />
    <Polaroid id="twist" caption="Age 18 · Earth" sub="landing day">
      <EarthGround t={t} />
      {/* capsule landing on a parachute */}
      <g transform={`translate(${PX + 660},${lerp(PY - 200, PY + 700, land)})`}>
        {land < 1 && <path d="M-110,-240 Q0,-360 110,-240 Z" fill={C.red} stroke="#fff" strokeWidth={5} />}
        {land < 1 && <path d="M-100,-240 L-40,-50 M100,-240 L40,-50" stroke="#fff" strokeWidth={3} />}
        <path d="M-60,-50 L60,-50 L80,60 L-80,60Z" fill={C.photo} stroke={C.ink} strokeWidth={5} /><circle cx={0} cy={5} r={20} fill={C.glass} /></g>
      <Kid x={PX + 300} y={PY + 870} h={lerp(560, 500, heavy)} m={1} pose={heavy > 0.5 ? 'kneel' : 'stand'} face="shock" rot={Math.sin(t * 6) * 5 * (1 - heavy)} t={t} />
      <DownArrows a={heavy} t={t} x={PX + 300} y={PY + 290} />
      <Sticker x={PX + 420} y={PY + 160} text="6× HEAVIER" size={72} a={pop(t, s(2) + 0.3) * (1 - fade(t, s(3) - 0.25, 0.25))} bg={C.yellow} rot={4} />
      {bars > 0 && <g transform={`translate(${PX + 60},${PY + 50})`} opacity={clamp(bars * 3)}>
        <rect x={-10} y={-20} width={PW - 100} height={220} rx={20} fill={C.photo} stroke={C.ink} strokeWidth={5} />
        <text x={10} y={40} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.ink}>ASTRONAUT</text>
        <rect x={250} y={10} width={lerp(0, 40, ease(bars))} height={40} rx={8} fill={C.mint} />
        <text x={300} y={42} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.ink}>6 MONTHS</text>
        <text x={10} y={130} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.red}>YOU</text>
        <rect x={250} y={100} width={lerp(0, 430, ease(yrs))} height={40} rx={8} fill={C.red} />
        <text x={250 + lerp(0, 430, ease(yrs)) - 10} y={172} fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.red} textAnchor="end" opacity={yrs}>18 YEARS</text></g>}
    </Polaroid>
    <Ruler cm={HEIGHTS.twist} age="AGE 18" t={t} /></g>;
};

const End: React.FC<SP> = ({ t, s }) => {
  const loop = prog(t, s(2) - 0.1, 0.5);
  return <g><Page />
    {[0, 1].map((i) => { const x = i ? 790 : 290; const a = pop(t, 0.2 + i * 0.3);
      return <g key={i} transform={`translate(${x},860) rotate(${i ? 4 : -4}) scale(${a})`} opacity={a > 0 ? 1 : 0}>
        <rect x={-232} y={-352} width={464} height={760} fill="rgba(0,0,0,0.45)" transform="translate(10,14)" />
        <rect x={-232} y={-352} width={464} height={760} fill={C.photo} />
        <defs><clipPath id={`ab${i}`}><rect x={-210} y={-330} width={420} height={560} /></clipPath></defs>
        <g clipPath={`url(#ab${i})`}>
          {i ? <g><rect x={-210} y={-330} width={420} height={560} fill={C.dayblue} /><rect x={-210} y={80} width={420} height={150} fill={C.grass} />
            <Kid x={-20} y={180} h={320} m={1} pose="walk" t={t} />
            <path d="M50,180 L50,30 L130,30 L130,180 M50,100 L130,100" stroke="#9aa0a8" strokeWidth={10} fill="none" /></g>
            : <g><rect x={-210} y={-330} width={420} height={560} fill={C.sky} /><EarthBall x={90} y={-200} r={70} />
              <path d="M-210,60 Q0,30 210,70 L210,230 L-210,230Z" fill={C.moon} />
              <Kid x={-30} y={170 - Math.abs(Math.sin(t * 2.5)) * 90} h={300} m={1} pose="jump" helmet t={t} /></g>}
        </g>
        <text x={0} y={310} fontFamily={FONT} fontWeight={900} fontSize={100} fill={i ? C.red : C.earth} textAnchor="middle">{i ? 'B' : 'A'}</text>
        <text x={0} y={378} fontFamily={FONT} fontStyle="italic" fontWeight={800} fontSize={34} fill={C.ink} textAnchor="middle">{i ? 'learn to walk on Earth' : 'stay on the Moon'}</text></g>; })}
    <Sticker x={540} y={330} text="YOUR PICK?" size={84} a={pop(t, 0.1)} bg={C.yellow} />
    {loop > 0 && <g opacity={loop}><HookArt t={0} /><Ruler cm={178} age="AGE 18" t={0} /></g>}</g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, one: One, two: Two, three: Three, four: Four, twist: Twist, end: End };

// POLAROID DROP: the new page drops in from above with a small turn, plus a camera-flash blink
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; idx: number }> = ({ comp: Comp, s, dur, first, idx }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : back(prog(t, 0, 0.42)); const dy = (1 - k) * -1500; const rot = (1 - k) * (idx % 2 ? 9 : -9);
  const flash = first ? 0 : Math.max(0, 1 - t / 0.22) * 0.55;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <g transform={`translate(0,${dy}) rotate(${rot} 540 960)`}><Comp t={t} s={s} dur={dur} /></g>
    {flash > 0 && <rect width={W} height={H} fill="#fff" opacity={flash} />}
  </svg></AbsoluteFill>;
};

export const MoonBornShort: React.FC<MoonBornShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.page }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.45 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} idx={i} /></Sequence>; })}
    <Captions words={words} hot={/\d|MOON|EARTH|EIGHTEEN|SIX|SIXTH|THREE|FIVE|TEN|FIFTEEN|ONE|HUNDRED|MONTH|RADIATION|TALLER|TALLEST|STAND|HEAVIER|YEARS|^A$|^B$/} accent={C.yellow} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art = hook moment after the collapse (BIG HERO frame added by thumb_hero.js)
export const MoonBornShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <HookArt t={0.3} fall={1} streak={0} inset={1} sticker={false} iy={880} /></svg></AbsoluteFill>;
