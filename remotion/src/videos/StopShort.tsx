// Short #32: Earth Stops for One Second. You Don't. – 1970s SPEED-STRIPE look (original, genre only).
// Cream paper + burnt orange / mustard / rust / teal bands. The stripes ARE the speed: they stream behind everything that still moves.
// No outlines. Transition = five stripes sweep across. HUD: "ONE SECOND" round timer. Structure: journey through one second. No SVG filters.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { CtaButton } from '../components/CtaButton';
import { Timeline, toWords } from '../timeline';

export type StopShortProps = { folder: string; timeline: Timeline };
const W = 1080, H = 1920, G = 1400;
const C = { cream: '#f7e8c9', sand: '#ecd3a0', orange: '#e2571e', must: '#f3a81c', rust: '#a92c1a', brown: '#3a1a12', brown2: '#57281a', teal: '#1c7f80', teal2: '#0f5559', sky: '#8fd0c4', skin: '#f2b489', hair: '#3a1a12', white: '#fffaf0' };
const BAND = [C.rust, C.orange, C.must, C.cream, C.teal];
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const pop = (t: number, a: number, d = 0.28) => (t < a ? 0 : back(prog(t, a, d)));
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 47.3) * 43758.5453; return x - Math.floor(x); };
const shake = (t: number, a: number, amp = 30, d = 0.5) => { const k = t < a ? 0 : 1 - prog(t, a, d); return { x: Math.sin(t * 95) * amp * k, y: Math.cos(t * 81) * amp * k }; };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };

const Big: React.FC<{ x: number; y: number; text: string; size: number; c?: string; a?: number; sh?: string }> = ({ x, y, text, size, c = C.rust, a = 1, sh = C.must }) => a <= 0 ? null :
  <g transform={`translate(${x},${y}) scale(${a}) skewX(-8)`} fontFamily={FONT} fontWeight={900} fontSize={size} textAnchor="middle">
    <text x={-size * 0.09} y={size * 0.07} fill={sh}>{text}</text><text fill={c} stroke={C.white} strokeWidth={size * 0.05} paintOrder="stroke" strokeLinejoin="round">{text}</text></g>;
const Tag: React.FC<{ x: number; y: number; text: string; size?: number; bg?: string; c?: string; a?: number }> = ({ x, y, text, size = 46, bg = C.brown, c = C.cream, a = 1 }) => { if (a <= 0) return null; const w = text.length * size * 0.7 + 56, h = size * 1.75;
  return <g transform={`translate(${x},${y}) scale(${a})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} /><text y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={c} textAnchor="middle">{text}</text></g>; };
// the ONE SECOND timer
const Timer: React.FC<{ v: number; x?: number; y?: number }> = ({ v, x = 930, y = 190 }) => { const a = clamp(v) * 359.9 * Math.PI / 180, r = 72; return <g transform={`translate(${x},${y})`}><circle r={90} fill={C.brown} /><circle r={r} fill={C.cream} />
  <path d={`M0,0 V${-r} A${r},${r} 0 ${a > Math.PI ? 1 : 0} 1 ${Math.sin(a) * r},${-Math.cos(a) * r} Z`} fill={C.orange} /><circle r={42} fill={C.brown} /><text y={14} fontFamily={FONT} fontWeight={900} fontSize={38} fill={C.white} textAnchor="middle">{`${v.toFixed(1)}s`}</text></g>; };
// streaming stripes: bands with a gentle wave, from x0 to x1, centred on y
const Stripes: React.FC<{ x0: number; x1: number; y: number; w: number; t: number; amp?: number; o?: number; bend?: number; cols?: string[] }> = ({ x0, x1, y, w, t, amp = 16, o = 1, bend = 0, cols = BAND }) => <g opacity={o}>{cols.map((c, i) => { const yy = y + (i - (cols.length - 1) / 2) * w; const n = 9;
  const d = [...Array(n + 1)].map((_, k) => { const q = k / n, x = lerp(x0, x1, q); const far = 1 - q; return `${k ? 'L' : 'M'}${x},${yy + Math.sin(q * 7 - t * 16 + i * 0.25) * amp * far + bend * far * far}`; }).join(' ');
  return <path key={i} d={d} fill="none" stroke={c} strokeWidth={w + 1.5} strokeLinecap="round" strokeLinejoin="round" />; })}</g>;
// short dashes rushing to the left (the world going past)
const Rush: React.FC<{ t: number; v?: number; n?: number; y0?: number; y1?: number; c?: string; o?: number }> = ({ t, v = 3600, n = 16, y0 = 260, y1 = 1300, c = C.white, o = 0.8 }) => <g opacity={o}>{[...Array(n)].map((_, i) => { const L = 160 + rnd(i) * 300, x = W + 200 - ((t * v * (0.7 + rnd(i + 7) * 0.6) + rnd(i + 3) * 2200) % 2200); return <rect key={i} x={x} y={lerp(y0, y1, rnd(i + 21))} width={L} height={12} rx={6} fill={c} />; })}</g>;
const Defs: React.FC = () => <defs><pattern id="pj" width={34} height={34} patternUnits="userSpaceOnUse" patternTransform="rotate(8)"><rect width={34} height={34} fill={C.white} /><rect width={17} height={34} fill={C.teal} /></pattern></defs>;
const Sun: React.FC<{ x: number; y: number; r: number }> = ({ x, y, r }) => <g>{[1.9, 1.6, 1.3, 1].map((k, i) => <circle key={k} cx={x} cy={y} r={r * k} fill={[C.sand, C.must, C.orange, C.rust][i]} />)}</g>;
const Ground: React.FC<{ y?: number; c?: string }> = ({ y = G, c = C.brown }) => <g><rect x={-200} y={y - 46} width={1500} height={26} fill={C.must} /><rect x={-200} y={y - 22} width={1500} height={24} fill={C.orange} /><rect x={-200} y={y} width={1500} height={H} fill={c} /></g>;

// ---------- the sleeper, side view, thrown to the right ----------
const Flyer: React.FC<{ x: number; y: number; s?: number; rot?: number; t: number; mood?: 'scream' | 'cheeks' | 'dizzy' }> = ({ x, y, s = 1, rot = 0, t, mood = 'scream' }) => { const w = (k: number, a = 24) => Math.sin(t * 22 + k) * a; const L = (d: string, wd: number, c = 'url(#pj)') => <path d={d} fill="none" stroke={c} strokeWidth={wd} strokeLinecap="round" strokeLinejoin="round" />;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    {L(`M-120,-20 Q-230,${-60 + w(0)} -330,${-50 + w(1, 34)}`, 62)}<ellipse cx={-352} cy={-54 + w(1, 34)} rx={26} ry={44} fill={C.skin} />
    {mood !== 'cheeks' && <g>{L(`M40,-40 Q120,${-150 + w(2)} 60,${-235 + w(3)}`, 50)}<circle cx={54} cy={-252 + w(3)} r={32} fill={C.skin} /></g>}
    <path d="M-150,-62 Q-40,-92 70,-74 Q110,0 70,74 Q-40,88 -150,58 Q-180,0 -150,-62 Z" fill="url(#pj)" />
    {L(`M-120,26 Q-220,${70 + w(4)} -300,${130 + w(5, 34)}`, 62)}<ellipse cx={-318} cy={146 + w(5, 34)} rx={42} ry={28} fill={C.rust} />
    {/* head */}
    <path d={`M120,-118 Q40,${-150 + w(6, 12)} -60,${-128 + w(7, 26)} Q-10,${-112 + w(7, 14)} 60,-66 Z`} fill={C.must} /><circle cx={-66} cy={-126 + w(7, 26)} r={26} fill={C.brown2} />
    <circle cx={156} cy={-20} r={98} fill={C.skin} /><path d="M66,-60 Q84,-132 168,-124 Q206,-118 224,-92 Q150,-92 112,-50 Z" fill={C.must} /><rect x={66} y={-96} width={170} height={30} rx={15} fill={C.brown2} transform="rotate(-12 150 -80)" />
    <path d={`M62,-20 q-34,${6 + w(8, 8)} -52,${-10 + w(9, 10)} q20,34 56,30 Z`} fill={C.hair} />
    {mood === 'dizzy' ? <path d="M150,-34 l30,30 m0,-30 l-30,30 M204,-34 l26,30 m0,-30 l-26,30" stroke={C.brown} strokeWidth={11} strokeLinecap="round" /> : <g><circle cx={164} cy={-22} r={26} fill={C.white} /><circle cx={216} cy={-20} r={24} fill={C.white} /><circle cx={172} cy={-20 + w(1, 2)} r={10} fill={C.brown} /><circle cx={223} cy={-18 + w(1, 2)} r={10} fill={C.brown} /></g>}
    {mood === 'cheeks' ? <g><path d={`M214,34 Q150,${10 + w(2, 5)} 92,${40 + w(3, 9)} Q130,${86 + w(4, 7)} 206,64 Z`} fill={C.brown} /><path d={`M206,40 Q160,${26 + w(2, 4)} 120,${42 + w(3, 6)} L128,${56 + w(3, 5)} Q160,46 206,54 Z`} fill={C.white} /></g> : <ellipse cx={196} cy={40} rx={24} ry={mood === 'dizzy' ? 10 : 30} fill={C.brown} />}
    {L(`M50,40 Q150,${130 + w(5)} 250,${120 + w(6)}`, 50)}<circle cx={270} cy={118 + w(6)} r={32} fill={C.skin} />
  </g>; };
// calm front view
const Stand: React.FC<{ x: number; y: number; s?: number; scarf?: boolean; t: number }> = ({ x, y, s = 1, scarf, t }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <path d="M-32,-160 V-24 M32,-160 V-24" stroke="url(#pj)" strokeWidth={54} strokeLinecap="round" /><ellipse cx={-40} cy={0} rx={48} ry={24} fill={C.rust} /><ellipse cx={40} cy={0} rx={48} ry={24} fill={C.rust} />
  <path d="M-66,-330 Q-150,-250 -96,-190 M66,-330 Q150,-250 96,-190" stroke="url(#pj)" strokeWidth={44} strokeLinecap="round" fill="none" /><circle cx={-92} cy={-182} r={26} fill={C.skin} /><circle cx={92} cy={-182} r={26} fill={C.skin} />
  <path d="M-80,-350 Q0,-380 80,-350 L70,-140 H-70 Z" fill="url(#pj)" /><circle cx={0} cy={-440} r={94} fill={C.skin} />
  <path d={`M-94,-468 Q-70,-560 20,-556 Q120,-540 ${150 + Math.sin(t * 2) * 6},-430 Q100,-500 94,-468 Z`} fill={C.must} /><circle cx={150 + Math.sin(t * 2) * 6} cy={-420} r={24} fill={C.brown2} /><rect x={-100} y={-490} width={200} height={32} rx={16} fill={C.brown2} />
  {scarf && <path d="M-80,-366 Q0,-326 80,-366 V-330 Q0,-290 -80,-330 Z M30,-326 h46 v110 h-46 Z" fill={C.orange} />}
  <circle cx={-32} cy={-436} r={11} fill={C.brown} /><circle cx={32} cy={-436} r={11} fill={C.brown} /><path d="M-24,-396 q24,22 48,0" stroke={C.brown} strokeWidth={9} fill="none" strokeLinecap="round" /></g>;
const Bed: React.FC<{ x: number; y: number; s?: number; children?: React.ReactNode }> = ({ x, y, s = 1, children }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <rect x={-250} y={-230} width={34} height={230} rx={12} fill={C.brown2} /><rect x={216} y={-150} width={30} height={150} rx={12} fill={C.brown2} /><rect x={-230} y={-104} width={460} height={64} fill={C.brown2} />
  <rect x={-222} y={-150} width={444} height={58} rx={22} fill={C.white} /><rect x={-212} y={-190} width={120} height={56} rx={26} fill={C.sand} />{children}</g>;
const Blanket: React.FC = () => <g>{[C.rust, C.orange, C.must, C.teal].map((c, i) => <path key={c} d={`M${-70 + i * 73},-196 q36,-26 74,0 V-86 h-74 Z`} fill={c} />)}</g>;
const Hole = 'M60,-250 q36,-6 40,34 l4,110 q70,-60 140,-20 q70,60 10,130 q30,40 60,90 q-10,40 -50,20 l-90,-60 q-110,50 -210,20 q-80,60 -160,110 q-50,10 -40,-30 l100,-110 q-110,-10 -190,-20 q-40,-30 0,-60 q110,0 200,-20 q80,-40 160,-30 q-20,-80 20,-164 Z';
const House: React.FC<{ hole?: boolean }> = ({ hole }) => <g><path d="M-330,-560 L0,-790 L330,-560 Z" fill={C.rust} /><rect x={-280} y={-560} width={560} height={560} fill={C.orange} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-280} y={-560 + i * 140} width={560} height={26} fill={C.must} />)}
  {hole ? <path d={Hole} transform="translate(20,-300) scale(0.72)" fill={C.brown} /> : <rect x={-80} y={-440} width={180} height={150} fill={C.cream} />}<rect x={-230} y={-210} width={120} height={210} fill={C.brown2} /></g>;
const Tree: React.FC<{ x: number; y: number; s?: number; bend: number; c?: string }> = ({ x, y, s = 1, bend, c = C.teal }) => <g transform={`translate(${x},${y}) scale(${s})`}><path d={`M0,0 Q${bend * 20},-150 ${bend * 120},-230`} stroke={C.brown2} strokeWidth={34} fill="none" strokeLinecap="round" />{[0, 1, 2].map((i) => <ellipse key={i} cx={bend * (130 + i * 60)} cy={-260 - 40 * (1 - bend) * i} rx={110 - i * 14 + bend * 50} ry={84 - i * 12 - bend * 16} fill={i % 2 ? C.teal2 : c} />)}</g>;

// ---------- scenes ----------
const Room: React.FC = () => <g><rect width={W} height={H} fill={C.cream} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={i * 180 - 30} y={0} width={60} height={G} fill={C.sand} />)}<rect x={90} y={560} width={230} height={250} fill={C.teal} /><circle cx={240} cy={650} r={42} fill={C.cream} /><rect x={78} y={548} width={254} height={274} fill="none" stroke={C.white} strokeWidth={22} /><Ground c={C.brown} /></g>;
const Hook: React.FC<SP> = ({ t, s }) => {
  if (t < s(1) - 0.04) { const sh = shake(t, 0, 34, 0.5); const k = clamp(t / 2.2); const fx = 560 + 150 * Math.pow(k, 0.7), fy = 860 - 60 * Math.sin(k * 3);
    return <g><Room /><g transform={`translate(${sh.x},${sh.y})`}><g transform={`rotate(${9 - 6 * k} 250 1390)`}><Bed x={250} y={1390} s={0.95} /></g>
      <Stripes x0={-60} x1={fx - 190} y={fy + 10} w={44} t={t} amp={26} bend={170} />
      {[0, 1, 2].map((i) => <g key={i} transform={`translate(${430 + i * 190 + t * 90},${1130 + (i % 2) * 90 - t * 60}) rotate(${t * 160 + i * 70})`}>{i === 1 ? <rect x={-46} y={-32} width={92} height={64} rx={8} fill={C.teal} /> : i ? <path d="M-30,-30 h60 l-10,66 h-40 Z" fill={C.must} /> : <rect x={-60} y={-34} width={120} height={68} rx={32} fill={C.sand} stroke={C.white} strokeWidth={8} />}</g>)}
      <Flyer x={fx} y={fy} s={1.3} rot={-10 + Math.sin(t * 6) * 4} t={t} /></g>
      <Big x={530} y={400} text="1,600 KM/H" size={158} a={1 + 0.07 * Math.sin(clamp(t * 5) * Math.PI)} /></g>; }
  if (t < s(2) - 0.04) { const g = t - s(1); const v = Math.round(lerp(0, 1600, ease(prog(g, 0, 1.5))) / 10) * 10; return <g><rect width={W} height={H} fill={C.orange} /><Stripes x0={-80} x1={1240} y={880} w={128} t={t * 0.6} amp={40} /><Rush t={t} n={20} /><rect y={G} width={W} height={H} fill={C.brown} />
      <Flyer x={430 + Math.sin(t * 40) * 6} y={930 + Math.cos(t * 33) * 6} s={2.25} rot={-4} t={t} mood="cheeks" /><Big x={540} y={390} text={v.toLocaleString('en-US')} size={250} a={1} sh={C.brown} /><Tag x={540} y={480} text="KM/H AT THE EQUATOR" size={48} /></g>; }
  const g = t - s(2) + 0.04; return <g><rect width={W} height={H} fill={C.sky} /><Sun x={840} y={620} r={110} /><Ground /><g transform={`translate(${lerp(560, 440, ease(prog(g, 0, 1.6)))},${G - 44}) scale(1.35)`}>
      <path d="M-330,-560 L0,-790 L330,-560 Z" fill={C.rust} /><rect x={-300} y={-560} width={600} height={560} fill={C.cream} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={-280 + i * 120} y={-560} width={44} height={560} fill={C.sand} />)}<rect x={-300} y={-560} width={26} height={560} fill={C.orange} /><rect x={262} y={-560} width={38} height={560} fill={C.orange} /><Bed x={-120} y={0} s={0.55} />
      <Stripes x0={-240} x1={lerp(-120, 0, prog(g, 0, 1.8))} y={-300} w={18} t={t} amp={10} bend={60} /><Flyer x={lerp(-60, 90, prog(g, 0, 1.8))} y={-300} s={0.5} rot={-6} t={t} /></g>
    <Tag x={300} y={330} text="HOUSE: 0" size={56} a={pop(g, 0.05)} /><Tag x={730} y={440} text="YOU: 1,600" size={56} bg={C.teal2} a={pop(g, 0.4)} /></g>; };
const Wall: React.FC<SP> = ({ t }) => { const h = 0.22; const on = t > h; const sh = shake(t, h, 46, 0.6); const x = on ? lerp(560, 760, prog(t, h, 1.1)) : lerp(-300, 560, prog(t, 0, h));
  return <g><rect width={W} height={H} fill={C.orange} />{[...Array(9)].map((_, r) => <g key={r}>{[...Array(6)].map((__, c) => <rect key={c} x={c * 220 - (r % 2) * 110} y={r * 158} width={208} height={146} rx={8} fill={(r + c) % 3 ? '#cf4a18' : C.rust} />)}</g>)}<Ground />
    <g transform={`translate(${sh.x},${sh.y})`}>{on && <path d={Hole} transform="translate(520,860) scale(1.5)" fill={C.sky} />}{on && [...Array(18)].map((_, i) => { const g = t - h, a = rnd(i) * 6.28, v = 500 + rnd(i + 4) * 900; return <rect key={i} x={540 + Math.cos(a) * v * g + g * 500} y={860 + Math.sin(a) * v * g + 900 * g * g} width={60 + rnd(i) * 60} height={50} rx={8} fill={i % 2 ? C.rust : C.must} transform={`rotate(${g * 400 + i * 30} ${560 + Math.cos(a) * v * g} ${880 + Math.sin(a) * v * g})`} />; })}
      <Stripes x0={-80} x1={x - 200} y={870} w={44} t={t} amp={20} bend={60} /><Flyer x={x} y={860} s={1.35} rot={on ? 8 : 0} t={t} mood={on ? 'dizzy' : 'scream'} /></g>
    <Big x={500} y={360} text="CRASH!" size={210} a={on ? pop(t, h, 0.2) : 0} c={C.white} sh={C.brown} /></g>; };
const Air: React.FC<SP> = ({ t, s }) => { const b = s(1) - 0.05; if (t < b) { const k = ease(prog(t, 0.1, 0.6)); return <g><rect width={W} height={H} fill={C.sky} /><Sun x={250} y={560} r={120} /><Stripes x0={-80} x1={1240} y={860} w={70} t={t} amp={46} o={k} /><Ground />{[180, 470, 760].map((x, i) => <Tree key={x} x={x} y={G - 40} s={1.15 - i * 0.12} bend={k * (0.85 + 0.12 * Math.sin(t * 30 + i))} />)}
      <g transform={`translate(${300 + t * 520},${720 + Math.sin(t * 9) * 40}) rotate(${t * 380})`}><path d="M-80,0 h160 v20 h-160 Z M-46,-74 h92 v74 h-92 Z" fill={C.brown} /></g><Flyer x={620} y={1010 + Math.sin(t * 7) * 20} s={0.85} rot={-8} t={t} /><Big x={450} y={360} text="THE AIR TOO" size={104} a={pop(t, 0.08)} /><Timer v={0.3 + 0.1 * t} /></g>; }
  const g = t - b; const wv = prog(g, 0.1, 1.3); return <g><rect width={W} height={H} fill={C.brown2} /><rect y={G} width={W} height={H} fill={C.brown} />
    <Big x={300} y={650} text="SOUND" size={92} c={C.must} sh={C.brown} />{[0, 1, 2, 3].map((i) => <path key={i} d={`M${120 + 560 * wv - i * 60},700 q60,75 0,150`} stroke={C.must} strokeWidth={20} fill="none" strokeLinecap="round" opacity={1 - i * 0.2} />)}
    <Big x={290} y={990} text="WIND" size={110} c={C.white} sh={C.rust} /><Stripes x0={-80} x1={120 + 820 * wv} y={1150} w={44} t={t} amp={14} /><path d={`M${120 + 820 * wv},1020 l130,130 l-130,130 Z`} fill={C.must} />
    <Big x={450} y={340} text="FASTER" size={170} c={C.cream} a={pop(g, 0.75)} sh={C.rust} /><Big x={450} y={460} text="THAN SOUND" size={104} c={C.must} a={pop(g, 1.0)} sh={C.rust} /><Timer v={0.55 + 0.1 * g} /></g>; };
const Wave: React.FC<{ x: number; t: number; s?: number }> = ({ x, t, s = 1 }) => <g transform={`translate(${x},${G}) scale(${s})`}>{[C.teal2, C.teal, C.sky, C.white].map((c, i) => <path key={i} d={`M-1600,0 V${-520 + i * 74 + Math.sin(t * 9 + i) * 14} Q-500,${-600 + i * 74} -230,${-660 + i * 84} Q40,${-700 + i * 88} ${100 - i * 34},${-470 + i * 40} Q${20 - i * 20},${-560 + i * 60} ${-110 - i * 14},${-480 + i * 66} Q${-190 - i * 6},${-300 + i * 40} ${40 - i * 60},0 Z`} fill={c} />)}
  {[...Array(10)].map((_, i) => <circle key={i} cx={60 - rnd(i) * 260} cy={-640 - rnd(i + 5) * 120 + Math.sin(t * 12 + i) * 24} r={12 + rnd(i + 2) * 20} fill={C.white} />)}</g>;
const Sea: React.FC<SP> = ({ t, s }) => { const b = s(1) - 0.05; const g = Math.max(0, t - b); const k = t < b ? 0.12 * prog(t, 0, b) : 0.12 + 0.88 * ease(prog(g, 0.1, 1.9)); const x = lerp(120, 830, k);
  return <g><rect width={W} height={H} fill={C.cream} /><Sun x={760} y={600} r={120} /><Ground c={C.brown} />
    {[430, 610, 800, 980].map((hx, i) => { const hit = clamp((x + 90 - hx) / 120); return <g key={hx} transform={`translate(${hx + hit * 160},${G - 44 - hit * 120}) rotate(${hit * 50}) scale(0.24)`}><House /></g>; })}
    <Wave x={x} t={t} s={1.05} /><rect y={G} width={W} height={H} fill={C.brown} />
    {t < b ? <Big x={450} y={350} text="THE OCEAN" size={114} a={pop(t, 0.05)} c={C.teal} /> : <g><Big x={425} y={400} text={`${Math.round(lerp(0, 400, ease(prog(g, 0.1, 1.9))) / 10) * 10} M`} size={205} c={C.teal2} a={1} /><Tag x={440} y={490} text="INLAND" size={56} bg={C.teal2} a={pop(g, 1.4)} /></g>}
    <Timer v={t < b ? 0.7 : lerp(0.7, 1, prog(g, 0, 2.2))} /></g>; };
const Globe: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) => <g transform={`translate(${x},${y})`}><clipPath id="gl"><circle r={r} /></clipPath><circle r={r + 26} fill={C.must} /><circle r={r} fill={C.teal} /><g clipPath="url(#gl)">{[0, 1, 2, 3, 4].map((i) => { const p = (((a + i * 0.42) % 2.1) + 2.1) % 2.1 - 1.05; const sx = Math.cos(p * 1.4); return <g key={i} transform={`translate(${Math.sin(p * 1.5) * r},${(i % 2 ? 0.28 : -0.25) * r}) scale(${Math.max(0.1, sx)},1)`}><path d={`M${-r * 0.34},${-r * 0.2} q${r * 0.3},${-r * 0.24} ${r * 0.56},0 q${r * 0.2},${r * 0.3} ${-r * 0.14},${r * 0.4} q${-r * 0.2},${r * 0.24} ${-r * 0.32},0 Z`} fill={i % 2 ? C.must : C.orange} /></g>; })}<rect x={-r} y={-r} width={r * 2} height={r * 0.3} fill={C.white} /><rect x={-r} y={r * 0.76} width={r * 2} height={r * 0.3} fill={C.white} /></g></g>;
const Back: React.FC<SP> = ({ t, s }) => { const b = s(1) - 0.05; if (t < b) { const v = ease(prog(t, 0.3, 0.9)); return <g><rect width={W} height={H} fill={C.brown} /><Stripes x0={-80} x1={1240} y={880} w={56} t={t} amp={20} o={v} /><Globe x={540} y={880} r={350} a={v * v * 3} /><Big x={450} y={370} text={t < 0.35 ? 'STOPPED' : 'SPINNING'} size={128} c={t < 0.35 ? C.rust : C.must} sh={C.brown2} a={pop(t, t < 0.35 ? 0 : 0.35)} /><Timer v={1} /></g>; }
  const g = t - b; const k = ease(prog(g, 0.15, 0.9)); return <g><rect width={W} height={H} fill={C.sky} /><Ground /><Bed x={190} y={G - 40} s={0.68}><Blanket /></Bed><Tree x={820} y={G - 40} s={1.5} bend={0.12} /><g transform={`rotate(${Math.sin(t * 5) * 4} 850 900)`}><Flyer x={840} y={1000} s={0.72} rot={64} t={t * 0.2} mood="dizzy" /></g>
    <path d={`M190,760 Q${lerp(190, 510, k)},${lerp(760, 540, k)} ${lerp(190, 830, k)},${760}`} stroke={C.rust} strokeWidth={18} strokeDasharray="40 24" fill="none" strokeLinecap="round" /><circle cx={190} cy={760} r={24} fill={C.rust} /><circle cx={lerp(190, 830, k)} cy={760} r={24} fill={C.rust} />
    <Big x={540} y={420} text={`${Math.round(lerp(0, 465, k))} M`} size={240} a={1} /></g>; };
const Pole: React.FC<SP> = ({ t, s }) => { const b = s(2) - 0.05; const p = s(1); if (t < b) { const k = ease(prog(t, p - 0.1, 0.35)); return <g><rect width={W} height={H} fill={C.teal2} /><Globe x={540} y={lerp(1000, 1280, k)} r={lerp(330, 560, k)} a={t * 0.3} />
      {[[0, 1600], [0.55, 1180]].map(([f, v], i) => <g key={v} opacity={1 - k}><Tag x={540} y={1000 - f * 430 + (i ? 10 : 0)} text={`${v.toLocaleString('en-US')} KM/H`} size={54} bg={i ? C.orange : C.rust} a={pop(t, 0.05 + i * 0.25)} /></g>)}<Stand x={540} y={lerp(690, 760, k)} s={0.55 * k} scarf t={t} /><rect y={G} width={W} height={H} fill={C.brown} />
      <Big x={540} y={330} text={k < 0.5 ? 'SAFE SPOT?' : ''} size={140} c={C.must} sh={C.brown} a={pop(t, 0.02)} /></g>; }
  const g = t - b; return <g><rect width={W} height={H} fill={C.sky} /><g transform={`translate(540,1270) scale(1,0.3) rotate(${g * 5})`}>{[720, 580, 440, 300].map((r, i) => <circle key={r} r={r} fill={[C.white, C.sand, C.white, C.cream][i]} />)}<path d="M0,0 L700,-40 L700,40 Z" fill={C.orange} opacity={0.7} /></g><rect y={G + 60} width={W} height={H} fill={C.brown} />
    <g transform="translate(790,1250)"><rect x={-20} y={-560} width={40} height={560} fill={C.white} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M-20,${-520 + i * 110} l40,-40 v50 l-40,40 Z`} fill={C.rust} />)}<circle cy={-590} r={46} fill={C.must} /></g>
    <Stand x={430} y={1260} s={1.28} scarf t={t} /><Big x={540} y={370} text="0 KM/H" size={210} a={pop(g, 0.02)} /></g>; };
const Real: React.FC<SP> = ({ t, s }) => { const b = s(1) - 0.05; if (t < b) { const a = t * 0.9 - 0.16 * t * t; return <g><rect width={W} height={H} fill={C.brown} />{[...Array(40)].map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 50) * G} r={3 + rnd(i + 9) * 5} fill={C.sand} />)}<Globe x={420} y={960} r={300} a={a} />
      <g transform={`translate(${860 - 10 * Math.sin(t * 3)},720)`}><circle r={96} fill={C.sand} /><circle cx={-26} cy={-20} r={20} fill="#cfae74" /><circle cx={30} cy={26} r={26} fill="#cfae74" /></g><path d="M640,860 Q730,850 780,790" stroke={C.must} strokeWidth={16} strokeDasharray={`26 20`} strokeDashoffset={-t * 120} fill="none" strokeLinecap="round" />
      <Big x={540} y={350} text="SLOWING" size={190} c={C.must} sh={C.rust} a={pop(t, 0.05)} /><Tag x={540} y={470} text="THE MOON IS THE BRAKE" size={46} bg={C.rust} a={pop(t, 0.75)} /></g>; }
  const g = t - b; const k = ease(prog(g, 0.9, 0.7)); const h = lerp(24, 18.7, k), a = h / 24 * 359.9 * Math.PI / 180, r = 300; return <g><rect width={W} height={H} fill={C.cream} /><rect y={G} width={W} height={H} fill={C.brown} />
    <g transform="translate(540,940)"><circle r={r + 60} fill={C.brown} /><circle r={r} fill={C.sand} /><path d={`M0,0 V${-r} A${r},${r} 0 ${a > Math.PI ? 1 : 0} 1 ${Math.sin(a) * r},${-Math.cos(a) * r} Z`} fill={C.orange} />{[...Array(24)].map((_, i) => <rect key={i} x={-5} y={-r - 44} width={10} height={i % 6 ? 20 : 34} fill={C.cream} transform={`rotate(${i * 15})`} />)}<circle r={170} fill={C.cream} /><text y={34} fontFamily={FONT} fontWeight={900} fontSize={104} fill={C.rust} textAnchor="middle">{`${h.toFixed(k > 0 ? 1 : 0)}h`}</text></g>
    <Big x={540} y={340} text="ONE DAY" size={170} a={pop(g, 0.05)} c={C.teal2} /><Tag x={540} y={455} text="1.4 BILLION YEARS AGO" size={48} a={pop(g, 0.35)} /></g>; };
const Cta: React.FC<SP> = ({ t }) => <g><rect width={W} height={H} fill={C.teal2} />{[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={i * 180 - 30} y={0} width={60} height={G} fill={C.teal} />)}<Ground /><Bed x={540} y={G - 260} s={1.55}><circle cx={-150} cy={-210} r={52} fill={C.skin} /><path d="M-206,-222 Q-190,-300 -110,-270 L-100,-216 Z" fill={C.must} /><circle cx={-222} cy={-218} r={16} fill={C.orange} />
    <path d="M-150,-204 q10,10 20,0 M-172,-216 q8,8 16,0" stroke={C.brown} strokeWidth={6} fill="none" /><g transform={`translate(0,${Math.sin(t * 4) * 4})`}><Blanket /></g><rect x={-90} y={-156} width={310} height={30} fill={C.brown} /><g transform={`scale(${1 + 0.12 * Math.sin(clamp(t * 3) * Math.PI)})`}><rect x={30} y={-172} width={76} height={60} rx={10} fill={C.sand} /><rect x={48} y={-154} width={40} height={24} rx={6} fill={C.rust} /></g></Bed>
  <Big x={540} y={350} text="BUCKLE UP" size={160} c={C.must} sh={C.brown} a={pop(t, 0.05)} />{[0, 1, 2].map((i) => <text key={i} x={360 + i * 60 + Math.sin(t * 3 + i) * 10} y={640 - i * 60 - (t * 40) % 30} fontFamily={FONT} fontWeight={900} fontSize={60 + i * 20} fill={C.cream}>Z</text>)}</g>;

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, wall: Wall, air: Air, sea: Sea, back: Back, pole: Pole, real: Real, cta: Cta };
const Sweep: React.FC<{ k: number }> = ({ k }) => <g>{BAND.map((c, i) => { const q = clamp(k * 1.5 - i * 0.1); return <rect key={i} x={lerp(-60, W + 60, ease(q))} y={i * 384} width={W + 200} height={386} fill={c} />; })}</g>;
const SceneView: React.FC<{ comp: React.FC<SP>; id: string; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, id, s, dur, first }) => { const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps; const cut = first || id === 'wall';
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><Comp t={t} s={s} dur={dur} /><Stripes x0={-80} x1={1240} y={1800} w={26} t={id === 'pole' || id === 'cta' ? 0.4 : t * 0.7} amp={12} />{!cut && t < 0.32 && <Sweep k={t / 0.32} />}</svg></AbsoluteFill>; };

export const StopShort: React.FC<StopShortProps> = ({ timeline }) => { const { fps } = useVideoConfig(); const words = toWords(timeline); const cta = timeline.find((x) => x.key === 'cta');
  return <AbsoluteFill style={{ background: C.brown }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur); const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? fps : 1)} name={sc.title}><SceneView comp={Comp} id={sc.key} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/STOPPED|DIDN|SIXTEEN|HUNDRED|HOUSE|WALL|AIR|WIND|SOUND|OCEAN|FOUR|STARTS|KILOMETER|SAFEST|POLE|SLOWING|NINETEEN|STOPS/i} accent={C.must} bottom={300} size={88} />
    {cta && <CtaButton kind="subscribe" name="@explainerwithmr" at={cta.start + 0.05} top={1230} />}
  </AbsoluteFill>; };

export const StopShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Defs /><rect width={W} height={H} fill={C.cream} /><Sun x={700} y={1090} r={290} />
  <Stripes x0={-80} x1={330} y={1090} w={104} t={0.3} amp={30} bend={300} /><Ground y={1720} /><g transform="translate(150,1690) rotate(-8) scale(0.5)"><House hole /></g><Flyer x={520} y={1130} s={1.55} rot={-10} t={0.1} /></svg></AbsoluteFill>;
