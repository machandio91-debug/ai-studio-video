// Short #24: How Many G Can Your Body Survive? – CHALKBOARD look (original, genre only).
// A classroom blackboard in a wooden frame: everything is drawn in chalk (doubled, slightly offset strokes = chalk texture,
// dust specks, old erased smudges). "You" are a chalk figure on a chair; a big chalk G-dial at the top climbs 1 → 3 → 5 → 9 → 46.
// Transition = ERASER WIPE: a felt board eraser sweeps left→right and the next scene appears behind it. No SVG filters.
// Loop: end → hook art.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type GForceShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { board: '#1d2a23', board2: '#24352c', wood: '#7a4a26', wood2: '#5a3418', chalk: '#f2efe6', yellow: '#ffe066', pink: '#ff8fa3',
  blue: '#8ecae6', orange: '#ffb26b', green: '#9be89b', red: '#ff6b6b', gray: '#8f978f', ink: '#101814', felt: '#3b3b46', skin: '#f1c9a0' };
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

// chalk stroke: drawn twice, the second a little offset and faint (rough chalk edge)
const Ch: React.FC<{ d: string; col?: string; w?: number; fill?: string; draw?: number; len?: number; op?: number }> = ({ d, col = C.chalk, w = 8, fill = 'none', draw = 1, len = 3000, op = 1 }) =>
  <g opacity={op} strokeLinecap="round" strokeLinejoin="round">
    {fill !== 'none' && <path d={d} fill={fill} opacity={0.22} />}
    <path d={d} fill="none" stroke={col} strokeWidth={w} strokeDasharray={draw < 1 ? `${len * draw} ${len}` : undefined} opacity={0.92} />
    <path d={d} fill="none" stroke={col} strokeWidth={w * 0.45} transform="translate(2.5,-2)" strokeDasharray={draw < 1 ? `${len * draw} ${len}` : '22 7 9 5'} opacity={0.4} />
  </g>;

// chalk words (slight tilt, doubled for texture)
const Wd: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; a?: number; rot?: number; anchor?: 'middle' | 'start' | 'end' }> = ({ x, y, text, size = 70, col = C.chalk, a = 1, rot = -2, anchor = 'middle' }) => {
  if (a <= 0) return null;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <text x={2} y={-2} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} opacity={0.35} textAnchor={anchor} letterSpacing={size * 0.03}>{text}</text>
    <text x={0} y={0} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} opacity={0.93} textAnchor={anchor} letterSpacing={size * 0.03}>{text}</text></g>;
};

// a chalk circle drawn around something
const Ring: React.FC<{ x: number; y: number; rx: number; ry: number; col?: string; draw: number }> = ({ x, y, rx, ry, col = C.yellow, draw }) => draw <= 0 ? null :
  <Ch d={`M${x + rx},${y} A${rx},${ry} 0 1 1 ${x + rx - 1},${y - 8} M${x + rx - 10},${y - 14} q30,-30 50,-40`} col={col} w={7} draw={draw} len={2 * Math.PI * Math.max(rx, ry) + 90} />;

const Tick: React.FC<{ x: number; y: number; s?: number; draw: number; col?: string }> = ({ x, y, s = 1, draw, col = C.green }) => draw <= 0 ? null :
  <g transform={`translate(${x},${y}) scale(${s})`}><Ch d="M-50,0 L-12,40 L60,-60" col={col} w={16} draw={draw} len={180} /></g>;

// ---------- the board ----------
const Board: React.FC<{ t: number }> = ({ t }) => <g>
  <rect width={W} height={H} fill={C.board} />
  {/* old, half-erased writing + eraser smudges */}
  {[...Array(9)].map((_, i) => <ellipse key={i} cx={rnd(i) * W} cy={rnd(i + 9) * H} rx={180 + rnd(i + 3) * 260} ry={60 + rnd(i + 4) * 90} fill={C.board2} opacity={0.8} transform={`rotate(${-20 + rnd(i + 5) * 40} ${rnd(i) * W} ${rnd(i + 9) * H})`} />)}
  {[...Array(6)].map((_, i) => <text key={'o' + i} x={rnd(i + 20) * 900 + 60} y={rnd(i + 30) * 1700 + 150} fontFamily={FONT} fontWeight={800} fontSize={40 + rnd(i) * 30} fill={C.chalk} opacity={0.05} transform={`rotate(${-8 + rnd(i + 2) * 16})`}>{['F = m·a', 'g = 9.8 m/s²', 'v = a·t', '1 G', 'a = Δv / Δt', 'W = m·g'][i]}</text>)}
  {[...Array(140)].map((_, i) => <circle key={'d' + i} cx={rnd(i + 50) * W} cy={rnd(i + 190) * H} r={0.8 + rnd(i + 330) * 2.2} fill={C.chalk} opacity={0.08 + 0.14 * rnd(i + 470)} />)}
  {/* wooden frame + chalk ledge */}
  <rect x={0} y={0} width={W} height={H} fill="none" stroke={C.wood} strokeWidth={44} />
  <rect x={22} y={22} width={W - 44} height={H - 44} fill="none" stroke={C.wood2} strokeWidth={6} />
  <rect x={0} y={H - 70} width={W} height={70} fill={C.wood} /><rect x={0} y={H - 70} width={W} height={10} fill={C.wood2} />
  <rect x={160} y={H - 92} width={90} height={22} rx={10} fill={C.chalk} opacity={0.9} /><rect x={300} y={H - 90} width={60} height={20} rx={9} fill={C.yellow} opacity={0.9} />
  <g opacity={0.2 + 0.1 * Math.sin(t)} />
</g>;

// ---------- G dial (top) ----------
const Dial: React.FC<{ g: number; t: number; shake?: number }> = ({ g, t, shake = 0 }) => {
  const cx = 540, cy = 470, r = 300; const max = 50;
  const ang = (v: number) => Math.PI * (1 - clamp(v / max));
  const jit = shake * Math.sin(t * 60) * 0.03;
  const a = ang(g) + jit; const red = g >= 9;
  return <g>
    <Ch d={`M${cx - r},${cy} A${r},${r} 0 0 1 ${cx + r},${cy}`} w={10} />
    <Ch d={`M${cx + r * Math.cos(ang(9))},${cy - r * Math.sin(ang(9))} A${r},${r} 0 0 1 ${cx + r},${cy}`} col={C.red} w={14} op={0.85} />
    {[0, 10, 20, 30, 40, 50].map((v) => { const q = ang(v); return <g key={v}>
      <Ch d={`M${cx + (r - 34) * Math.cos(q)},${cy - (r - 34) * Math.sin(q)} L${cx + r * Math.cos(q)},${cy - r * Math.sin(q)}`} w={6} />
      <text x={cx + (r + 44) * Math.cos(q)} y={cy - (r + 44) * Math.sin(q) + 14} fontFamily={FONT} fontWeight={800} fontSize={34} fill={C.chalk} opacity={0.75} textAnchor="middle">{v}</text></g>; })}
    <Ch d={`M${cx},${cy} L${cx + (r - 50) * Math.cos(a)},${cy - (r - 50) * Math.sin(a)}`} col={red ? C.red : C.yellow} w={14} />
    <circle cx={cx} cy={cy} r={22} fill={C.chalk} opacity={0.9} />
    <text x={cx} y={cy - 70} fontFamily={FONT} fontWeight={900} fontSize={132} fill={red ? C.red : C.yellow} textAnchor="middle" opacity={0.95}>{`${Math.round(g)} G`}</text>
  </g>;
};

// ---------- "you": chalk figure on a chair ----------
type FigP = { x: number; y: number; s?: number; t: number; g?: number; gray?: number; eyes?: number; strain?: number; helmet?: boolean; chair?: boolean; arrows?: number; tilt?: number };
const Fig: React.FC<FigP> = ({ x, y, s = 1, t, g = 1, gray = 0, eyes = 1, strain = 0, helmet = false, chair = true, arrows = 0, tilt = 0 }) => {
  const sq = 1 - clamp((g - 1) / 60) * 0.35; // squashed by G
  const col = gray > 0.5 ? C.gray : C.chalk; const cheek = clamp((g - 1) / 10);
  const sh = g > 5 ? Math.sin(t * 50) * Math.min(6, g / 6) : 0;
  return <g transform={`translate(${x + sh},${y}) rotate(${tilt}) scale(${s})`}>
    {chair && <g><Ch d="M-120,40 L120,40 M-110,40 L-120,240 M110,40 L120,240 M100,40 L120,-200" col={C.orange} w={9} /></g>}
    <g transform={`scale(1,${sq})`}>
      {/* legs + body + arms */}
      <Ch d="M-40,40 L-60,160 L-50,240 M40,40 L60,160 L50,240" col={col} w={14} />
      <Ch d="M-70,-150 Q-80,-40 -50,40 L50,40 Q80,-40 70,-150 Q0,-185 -70,-150Z" col={col} w={12} fill={col} />
      <Ch d={`M-70,-130 Q-130,${-40 + cheek * 60} -100,${30 + cheek * 40} M70,-130 Q130,${-40 + cheek * 60} 100,${30 + cheek * 40}`} col={col} w={12} />
      {/* head */}
      <Ch d={`M0,-320 m-90,0 a90,${90 * (1 - cheek * 0.08)} 0 1,0 180,0 a90,${90 * (1 - cheek * 0.08)} 0 1,0 -180,0`} col={col} w={12} fill={col} />
      {helmet && <Ch d="M-100,-320 Q-100,-430 0,-432 Q100,-430 100,-320 M-100,-330 L100,-330" col={C.blue} w={12} />}
      {/* face: eyes, cheeks pulled down, mouth */}
      {eyes > 0.5 ? <g><circle cx={-32} cy={-330} r={13} fill={col} /><circle cx={32} cy={-330} r={13} fill={col} /></g>
        : <Ch d="M-48,-330 L-16,-330 M16,-330 L48,-330" col={col} w={8} />}
      <Ch d={`M-62,${-300 + cheek * 10} q8,${18 + cheek * 26} 22,${24 + cheek * 20} M62,${-300 + cheek * 10} q-8,${18 + cheek * 26} -22,${24 + cheek * 20}`} col={col} w={6} op={0.4 + cheek * 0.6} />
      {strain > 0 ? <Ch d="M-36,-268 L36,-268 M-28,-276 L-28,-260 M-10,-276 L-10,-260 M10,-276 L10,-260 M28,-276 L28,-260" col={col} w={6} />
        : <Ch d={`M-30,-270 Q0,${-270 + 22 - cheek * 30} 30,-270`} col={col} w={8} />}
    </g>
    {/* weight arrows pushing down */}
    {[...Array(Math.min(arrows, 9))].map((_, i) => { const n = Math.min(arrows, 9); const ax = (i - (n - 1) / 2) * 68; const bob = Math.sin(t * 8 + i) * 6;
      return <Ch key={i} d={`M${ax},${-560 + bob} L${ax},${-470 + bob} M${ax - 22},${-495 + bob} L${ax},${-468 + bob} L${ax + 22},${-495 + bob}`} col={C.yellow} w={9} />; })}
  </g>;
};

// our bubble-diver mascot, in chalk, as the teacher with a pointer
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; shock?: boolean; point?: number }> = ({ x, y, s = 1, t, shock, point = -30 }) =>
  <g transform={`translate(${x},${y + Math.sin(t * 2) * 6}) scale(${s})`}>
    <Ch d={`M40,60 L${40 + 170 * Math.cos(point * Math.PI / 180)},${60 + 170 * Math.sin(point * Math.PI / 180)}`} col={C.orange} w={8} />
    <Ch d="M-48,40 Q-50,130 0,130 Q50,130 48,40Z" col={C.chalk} w={9} fill={C.chalk} />
    <Ch d="M0,0 m-70,0 a70,70 0 1,0 140,0 a70,70 0 1,0 -140,0" col={C.blue} w={10} fill={C.blue} />
    <circle cx={0} cy={6} r={46} fill={C.skin} opacity={0.85} />
    <circle cx={-16} cy={0} r={shock ? 10 : 7} fill={C.ink} /><circle cx={16} cy={0} r={shock ? 10 : 7} fill={C.ink} />
    <ellipse cx={0} cy={26} rx={shock ? 10 : 9} ry={shock ? 12 : 4} fill={C.ink} />
  </g>;

// chalk rocket / jet / sled
const Rocket: React.FC<{ x: number; y: number; s?: number; t: number; fire?: number }> = ({ x, y, s = 1, t, fire = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <Ch d="M0,-260 Q70,-170 60,60 L-60,60 Q-70,-170 0,-260Z" col={C.chalk} w={10} fill={C.chalk} />
  <Ch d="M-60,0 L-110,90 L-60,60 M60,0 L110,90 L60,60" col={C.chalk} w={10} />
  <circle cx={0} cy={-120} r={26} fill="none" stroke={C.blue} strokeWidth={9} />
  {fire > 0 && [0, 1, 2].map((i) => { const k = 0.7 + 0.3 * Math.sin(t * 30 + i * 2); return <Ch key={i} d={`M${-40 + i * 40},70 Q${-30 + i * 40},${120 + 90 * k} ${-20 + i * 30},${150 + 120 * k * fire}`} col={i === 1 ? C.yellow : C.orange} w={12} />; })}
</g>;

const Jet: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
  <Ch d="M-220,0 Q-160,-30 160,-14 L240,0 L160,14 Q-160,30 -220,0Z" col={C.chalk} w={9} fill={C.chalk} />
  <Ch d="M-20,-10 L-90,-120 L10,-14 M-20,10 L-90,120 L10,14 M-190,-4 L-230,-70 L-170,-8" col={C.chalk} w={9} />
  <Ch d="M60,-16 Q110,-40 150,-14" col={C.blue} w={9} />
</g>;

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; tags?: number; alive?: number }> = ({ t, tags = 1, alive = 1 }) => <g>
  <Board t={t} />
  <Dial g={46} t={t} shake={1} />
  <Fig x={540} y={1180} s={1.1} t={t} g={46} eyes={0} strain={1} arrows={9} />
  <g opacity={tags}><Wd x={250} y={880} text="×46" size={110} col={C.red} rot={-8} /><Wd x={250} y={950} text="YOUR WEIGHT" size={34} rot={-8} /></g>
  <g opacity={tags}><Wd x={850} y={890} text="1 SEC" size={78} col={C.yellow} rot={6} /></g>
  <Ring x={850} y={865} rx={150} ry={70} draw={tags} />
  <Tick x={880} y={1300} s={1.2} draw={alive} />
  <Diver x={170} y={1320} s={0.75} t={t} shock point={-60} />
</g>;

const Hook: React.FC<SP> = ({ t, s }) => <g>
  <HookArt t={t} tags={fade(t, s(1) - 0.2, 0.4)} alive={prog(t, s(2), 0.5)} />
  {prog(t, s(2), 0.3) > 0 && <Wd x={880} y={1440} text="ALIVE" size={70} col={C.green} a={pop(t, s(2) + 0.1)} rot={4} />}
</g>;

const One: React.FC<SP> = ({ t, s }) => <g><Board t={t} />
  <Dial g={lerp(46, 1, ease(prog(t, 0, 0.7)))} t={t} />
  <Fig x={540} y={1180} s={1.1} t={t} g={1} arrows={1} />
  <Wd x={230} y={1010} text="YOU, NOW" size={56} a={pop(t, s(1))} col={C.chalk} rot={-6} />
  <Ring x={230} y={990} rx={180} ry={62} draw={prog(t, s(1) + 0.3, 0.6)} col={C.blue} />
  <Diver x={900} y={1330} s={0.7} t={t} point={-150} />
</g>;

const Three: React.FC<SP> = ({ t, s }) => {
  const up = ease(prog(t, s(1), 2.2));
  return <g><Board t={t} />
    <Dial g={lerp(1, 3, ease(prog(t, 0, 0.6)))} t={t} />
    <Rocket x={870} y={lerp(1350, 950, up)} s={0.7} t={t} fire={fade(t, s(1) - 0.2, 0.3)} />
    <Fig x={430} y={1200} s={1.05} t={t} g={3} arrows={3} />
    <Wd x={830} y={810} text="LAUNCH" size={58} col={C.orange} a={pop(t, s(1))} rot={4} />
    <g opacity={fade(t, s(2) - 0.1, 0.3)}><Ring x={430} y={1080} rx={130} ry={120} draw={prog(t, s(2), 0.6)} col={C.pink} />
      <Wd x={430} y={1100} text="×3" size={80} col={C.pink} /></g>
  </g>;
};

// grayout: a darkening ring closes in on the view (evenodd hole, no filter)
const Tunnel: React.FC<{ k: number }> = ({ k }) => { if (k <= 0) return null; const r = lerp(1300, 380, k);
  return <path d={`M0,0 H${W} V${H} H0Z M540,${1050 - r} a${r * 0.85},${r} 0 1,0 1,0Z`} fillRule="evenodd" fill="#0a0f0c" opacity={0.85 * k} />; };

const Five: React.FC<SP> = ({ t, s }) => {
  const drain = ease(prog(t, s(1), 1.2)); const g = fade(t, s(2), 1.0);
  return <g><Board t={t} />
    <Dial g={lerp(3, 5, ease(prog(t, 0, 0.6)))} t={t} />
    <Fig x={540} y={1180} s={1.1} t={t} g={5} arrows={5} gray={g} />
    {/* blood drops falling out of the head */}
    {drain > 0 && [0, 1, 2, 3].map((i) => { const k = (t * 0.9 + i * 0.25) % 1; return <Ch key={i} d={`M${440 + i * 0}, ${760 + k * 300} q-14,22 0,34 q14,-12 0,-34`} col={C.red} w={8} op={drain * (1 - k)} />; })}
    <Wd x={240} y={770} text="BLOOD ↓" size={56} col={C.red} a={pop(t, s(1))} rot={-6} />
    <Wd x={820} y={1000} text="GRAYOUT" size={60} col={C.gray} a={pop(t, s(2))} rot={4} />
    <Tunnel k={g * 0.8} />
  </g>;
};

const Nine: React.FC<SP> = ({ t, s }) => {
  const k = ease(prog(t, 0, 0.8)); const sq = fade(t, s(1), 0.4);
  return <g><Board t={t} />
    <Dial g={lerp(5, 9, k)} t={t} shake={k} />
    <Jet x={lerp(-300, 840, k)} y={lerp(1250, 1020, k)} s={0.55} rot={-18} />
    <Fig x={540} y={1250} s={1.0} t={t} g={9} arrows={9} helmet strain={sq} chair={false} />
    <Wd x={230} y={1010} text="SQUEEZE!" size={64} col={C.yellow} a={pop(t, s(1) + 0.2)} rot={-6} />
    <Ring x={540} y={1180} rx={200} ry={240} draw={prog(t, s(1) + 0.6, 0.8)} col={C.yellow} />
  </g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const run = ease(prog(t, s(1), 1.8)); const stop = prog(t, s(1) + 1.8, 0.4);
  const sx = lerp(-200, 560, run) + (stop > 0 && stop < 1 ? Math.sin(stop * 40) * 14 * (1 - stop) : 0);
  const g = lerp(9, 46, ease(prog(t, 0, 0.7)));
  return <g><Board t={t} />
    <Dial g={g} t={t} shake={1} />
    {/* rails */}
    <Ch d="M40,1330 L1040,1330 M40,1360 L1040,1360" col={C.chalk} w={8} />
    {[...Array(14)].map((_, i) => <Ch key={i} d={`M${60 + i * 72},1325 L${80 + i * 72},1368`} col={C.chalk} w={5} op={0.6} />)}
    {/* speed lines */}
    {run > 0 && run < 1 && [...Array(6)].map((_, i) => <Ch key={'s' + i} d={`M${sx - 260 - i * 30},${1110 + i * 34} L${sx - 140},${1110 + i * 34}`} col={C.chalk} w={6} op={0.6} />)}
    <g transform={`translate(${sx},1300)`}>
      <Ch d="M-170,0 L170,0 L210,-60 L-150,-60Z" col={C.orange} w={9} fill={C.orange} />
      <Fig x={0} y={-150} s={0.45} t={t} g={stop > 0 ? 46 : 9} eyes={stop > 0.5 ? 0 : 1} strain={1} chair={false} />
      <Ch d="M-170,-30 L-260,-30 M-170,-10 L-300,-10" col={C.yellow} w={10} op={1 - stop} />
    </g>
    <Wd x={260} y={850} text="1954" size={84} col={C.yellow} a={pop(t, s(1))} rot={-6} />
    <Wd x={800} y={860} text="632 MPH → 0" size={54} col={C.chalk} a={pop(t, s(1) + 0.5)} rot={3} />
    <Wd x={800} y={940} text="~1 SEC" size={54} col={C.red} a={pop(t, s(1) + 1.8)} rot={3} />
    {prog(t, s(3), 0.2) < 1 && <Wd x={540} y={1470} text="BLIND FOR A WHILE" size={50} col={C.gray} a={pop(t, s(2))} rot={-2} />}
    {prog(t, s(3), 0.3) > 0 && <g><Wd x={500} y={1490} text="LIVED" size={96} col={C.green} a={pop(t, s(3))} rot={-4} /><Tick x={740} y={1440} s={0.8} draw={prog(t, s(3), 0.5)} /></g>}
  </g>;
};

const End: React.FC<SP> = ({ t, s }) => {
  const loop = prog(t, s(3) - 0.1, 0.5);
  return <g><Board t={t} />
    <Wd x={540} y={420} text="YOUR LIMIT?" size={110} col={C.yellow} a={pop(t, 0.1)} />
    {[0, 1].map((i) => { const x = i ? 790 : 290; const a = pop(t, s(1 + i)); const col = i ? C.red : C.blue;
      return <g key={i} opacity={a > 0 ? 1 : 0}>
        <Ring x={x} y={900} rx={210} ry={200} draw={prog(t, s(1 + i), 0.6)} col={col} />
        <Wd x={x} y={950} text={i ? '9 G' : '5 G'} size={150} col={col} a={a} rot={i ? 4 : -4} />
        <Wd x={x} y={1160} text={i ? 'PILOT' : 'GRAYOUT'} size={50} a={a} rot={i ? 4 : -4} /></g>; })}
    <Fig x={540} y={1380} s={0.55} t={t} g={1} />
    <Diver x={880} y={1420} s={0.6} t={t} point={-120} />
    {loop > 0 && <g opacity={loop}><HookArt t={0} /></g>}
  </g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, one: One, three: Three, five: Five, nine: Nine, twist: Twist, end: End };

// ERASER WIPE: a felt board eraser sweeps left→right, the next scene appears behind it
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; idx: number }> = ({ comp: Comp, s, dur, first, idx }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.45)); const xb = k * (W + 260);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><clipPath id={`er${idx}`}><rect x={0} y={0} width={xb} height={H} /></clipPath></defs>
    <g clipPath={k < 1 ? `url(#er${idx})` : undefined}><Comp t={t} s={s} dur={dur} /></g>
    {k < 1 && <g transform={`translate(${xb - 60},${H / 2}) rotate(${-8 + Math.sin(t * 20) * 3})`}>
      {[...Array(18)].map((_, i) => <circle key={i} cx={-60 - rnd(i) * 160} cy={-500 + rnd(i + 18) * 1000} r={3 + rnd(i + 36) * 6} fill={C.chalk} opacity={0.35} />)}
      <rect x={-70} y={-620} width={140} height={1240} rx={24} fill={C.felt} />
      <rect x={-50} y={-600} width={100} height={1200} rx={18} fill={C.wood} />
      <rect x={-70} y={-620} width={26} height={1240} fill={C.chalk} opacity={0.4} /></g>}
  </svg></AbsoluteFill>;
};

export const GForceShort: React.FC<GForceShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.board }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.45 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} idx={i} /></Sequence>; })}
    <Captions words={words} hot={/\d|^G[.?,]?$|FORTY|SIX|ONE|THREE|FIVE|NINE|SECOND|LIVE|BLOOD|GRAY|ROCKET|STAPP|BLIND|PILOTS|AWAKE/i} accent={C.yellow} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art: hook moment, bigger hero (BIG HERO frame added by thumb_hero.js)
export const GForceShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Board t={0.5} />
  <Fig x={540} y={1380} s={1.35} t={0} g={46} eyes={0} strain={1} arrows={0} />
  {[...Array(7)].map((_, i) => <Ch key={i} d={`M${240 + i * 100},880 L${240 + i * 100},960 M${218 + i * 100},938 L${240 + i * 100},962 L${262 + i * 100},938`} col={C.yellow} w={10} />)}
  <Wd x={200} y={1150} text="×46" size={110} col={C.red} rot={-8} />
  <Diver x={890} y={1560} s={0.8} t={0} shock point={-120} />
</svg></AbsoluteFill>;
