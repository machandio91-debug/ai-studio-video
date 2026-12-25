// Long #19: Standing on 9 Moons of the Solar System – MOON TRADING CARDS look (original, genre only).
// Every stop opens with a big collectible MOON CARD (foil border, number n/9, moon portrait, 3 stat rows) that flips in and
// flies to the corner; then you stand on that moon: flat gouache-style landscape (soft gradient sky, layered ground bands,
// round craters), the parent planet hanging in the sky at its true relative size (x times our full Moon).
// HUD: MOON n/9 chip + YOU WEIGH card (70 kg -> x kg, bar) + SKY card (planet = x full Moons). Our bubble-diver mascot.
// Transition = CARD FLIP. No SVG filters. Labels stay above y≈900 (captions below).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type MoonsProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080;
const C = { ink: '#191a2e', white: '#ffffff', cream: '#fff4dc', gold: '#ffcf3f', gold2: '#e0a419', red: '#ff5a4e', green: '#4fe08f', teal: '#3fd0c9',
  pink: '#ff86b8', blue: '#5aa9ff', night: '#05060d', grey: '#9a9cab', foil1: '#ffe79a', foil2: '#9ae8ff', foil3: '#ffb3e6', lav: '#b3a4ff' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.35) => back(prog(t, a, d));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, k: number) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(k))).toString(16).padStart(2, '0')).join(''); };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; w: (word: string, n?: number) => number; dur: number };

const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: number; anchor?: 'middle' | 'start' | 'end'; children: React.ReactNode; sw?: number }> = ({ x, y, s, c = C.white, a = 1, anchor = 'middle', children, sw }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={s} fill={c} textAnchor={anchor} opacity={clamp(a)} stroke={C.ink} strokeWidth={sw ?? s * 0.12} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
const Tag: React.FC<{ x: number; y: number; text: string; s?: number; bg?: string; col?: string; a: number; rot?: number }> = ({ x, y, text, s = 44, bg = C.gold, col = C.ink, a, rot = -2 }) => {
  if (a <= 0) return null; const w = text.length * s * 0.64 + 60, h = s * 1.5;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <rect x={-w / 2 + 10} y={-h / 2 + 10} width={w} height={h} rx={h / 2} fill={C.ink} opacity={0.4} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={bg} stroke={C.ink} strokeWidth={5} />
    <text x={0} y={s * 0.36} fontFamily={FONT} fontWeight={900} fontSize={s} fill={col} textAnchor="middle">{text}</text></g>;
};

// ---------- the moons ----------
type MoonDef = { key: string; name: string; n: number; g: number; kg: string; sky: string; skyN: number; temp: string; c1: string; c2: string; c3: string; skyTop: string; skyBot: string; planet: string };
const MOONS: Record<string, MoonDef> = {
  moon: { key: 'moon', name: 'THE MOON', n: 1, g: 0.166, kg: '12 kg', sky: 'EARTH', skyN: 3.7, temp: '−170 to 120 °C', c1: '#c9c9cf', c2: '#a3a4ad', c3: '#7d7e89', skyTop: '#000000', skyBot: '#0b0c16', planet: 'earth' },
  phobos: { key: 'phobos', name: 'PHOBOS', n: 2, g: 0.0006, kg: '40 g', sky: 'MARS', skyN: 80, temp: '−40 °C avg', c1: '#7b6a5e', c2: '#5e5048', c3: '#463b35', skyTop: '#02020a', skyBot: '#140c10', planet: 'mars' },
  io: { key: 'io', name: 'IO', n: 3, g: 0.183, kg: '13 kg', sky: 'JUPITER', skyN: 37, temp: '−130 °C (lava 1,600 °C)', c1: '#f2d65a', c2: '#e2a33b', c3: '#b8652a', skyTop: '#03030b', skyBot: '#1b1206', planet: 'jupiter' },
  europa: { key: 'europa', name: 'EUROPA', n: 4, g: 0.134, kg: '9 kg', sky: 'JUPITER', skyN: 23, temp: '−160 °C', c1: '#f4efe4', c2: '#d9cdb6', c3: '#a5785a', skyTop: '#02030b', skyBot: '#0c1422', planet: 'jupiter' },
  ganymede: { key: 'ganymede', name: 'GANYMEDE', n: 5, g: 0.146, kg: '10 kg', sky: 'JUPITER', skyN: 15, temp: '−160 °C', c1: '#b9ad9c', c2: '#8c806f', c3: '#615749', skyTop: '#02040c', skyBot: '#0a1a1a', planet: 'jupiter' },
  callisto: { key: 'callisto', name: 'CALLISTO', n: 6, g: 0.126, kg: '9 kg', sky: 'JUPITER', skyN: 8, temp: '−140 °C', c1: '#7c6b5b', c2: '#5c4e42', c3: '#3f352d', skyTop: '#03030a', skyBot: '#120e0c', planet: 'jupiter' },
  enceladus: { key: 'enceladus', name: 'ENCELADUS', n: 7, g: 0.0113, kg: '0.8 kg', sky: 'SATURN', skyN: 50, temp: '−200 °C', c1: '#ffffff', c2: '#e3f1ff', c3: '#9cc6ea', skyTop: '#02030a', skyBot: '#0e1424', planet: 'saturn' },
  triton: { key: 'triton', name: 'TRITON', n: 8, g: 0.079, kg: '5.5 kg', sky: 'NEPTUNE', skyN: 15, temp: '−235 °C', c1: '#f2cdb8', c2: '#d9a18e', c3: '#9f6c64', skyTop: '#02030a', skyBot: '#0a1230', planet: 'neptune' },
  titan: { key: 'titan', name: 'TITAN', n: 9, g: 0.138, kg: '10 kg', sky: 'HAZE', skyN: 0, temp: '−179 °C', c1: '#c98a3c', c2: '#9c6326', c3: '#6b4118', skyTop: '#d9962f', skyBot: '#f5c06a', planet: 'none' },
};
const ORDER = ['moon', 'phobos', 'io', 'europa', 'ganymede', 'callisto', 'enceladus', 'triton', 'titan'];

const Stars: React.FC<{ t: number; n?: number; a?: number }> = ({ t, n = 90, a = 1 }) => <g opacity={a}>
  {[...Array(n)].map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 200) * 640} r={0.8 + rnd(i + 400) * 2.2} fill="#fff" opacity={0.35 + 0.5 * Math.abs(Math.sin(t * 0.7 + i))} />)}</g>;

const Sky: React.FC<{ m: MoonDef; t: number; id: string }> = ({ m, t, id }) => <g>
  <defs><linearGradient id={`sk${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={m.skyTop} /><stop offset="100%" stopColor={m.skyBot} /></linearGradient></defs>
  <rect width={W} height={H} fill={`url(#sk${id})`} />{m.key !== 'titan' && <Stars t={t} />}</g>;

// planets drawn flat with a printed crescent shadow
const Planet: React.FC<{ kind: string; cx: number; cy: number; r: number; t: number; id: string }> = ({ kind, cx, cy, r, t, id }) => {
  const clip = `pc${id}`;
  const body = kind === 'earth' ? <g><circle cx={cx} cy={cy} r={r} fill="#3b8cf0" />
      <path d={`M${cx - r * 0.6},${cy - r * 0.3} q${r * 0.3},${-r * 0.4} ${r * 0.6},${-r * 0.1} q${r * 0.1},${r * 0.4} ${-r * 0.2},${r * 0.5} q${-r * 0.4},${r * 0.1} ${-r * 0.4},${-r * 0.4}Z`} fill="#56c46e" />
      <path d={`M${cx + r * 0.1},${cy + r * 0.2} q${r * 0.4},${-r * 0.1} ${r * 0.5},${r * 0.3} q${-r * 0.2},${r * 0.4} ${-r * 0.5},${r * 0.2}Z`} fill="#56c46e" />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={cx + Math.sin(t * 0.2 + i * 2) * r * 0.5} cy={cy - r * 0.5 + i * r * 0.45} rx={r * 0.45} ry={r * 0.08} fill="#fff" opacity={0.7} />)}</g>
    : kind === 'mars' ? <g><circle cx={cx} cy={cy} r={r} fill="#d8693c" />
      {[...Array(9)].map((_, i) => <ellipse key={i} cx={cx + (rnd(i + 3) - 0.5) * r * 1.5} cy={cy + (rnd(i + 9) - 0.5) * r * 1.5} rx={r * (0.08 + rnd(i) * 0.14)} ry={r * 0.06} fill="#a8462a" opacity={0.8} />)}
      <ellipse cx={cx} cy={cy - r * 0.86} rx={r * 0.3} ry={r * 0.1} fill="#fff" opacity={0.85} />
      <path d={`M${cx - r * 0.7},${cy + r * 0.05} q${r * 0.7},${-r * 0.12} ${r * 1.4},0`} stroke="#8e3a22" strokeWidth={r * 0.05} fill="none" /></g>
    : kind === 'jupiter' ? <g><circle cx={cx} cy={cy} r={r} fill="#e8cfa8" />
      {[-0.7, -0.45, -0.2, 0.1, 0.35, 0.6].map((k, i) => <rect key={i} x={cx - r} y={cy + k * r} width={r * 2} height={r * (0.1 + (i % 2) * 0.06)} fill={i % 2 ? '#b97a4c' : '#d9a777'} />)}
      <ellipse cx={cx + r * 0.3} cy={cy + r * 0.42} rx={r * 0.2} ry={r * 0.11} fill="#c4573a" /></g>
    : kind === 'saturn' ? <g><circle cx={cx} cy={cy} r={r} fill="#ecd59c" />
      {[-0.5, -0.1, 0.3].map((k, i) => <rect key={i} x={cx - r} y={cy + k * r} width={r * 2} height={r * 0.14} fill="#d2b06a" />)}</g>
    : <g><circle cx={cx} cy={cy} r={r} fill="#4d78f0" /><ellipse cx={cx - r * 0.2} cy={cy + r * 0.2} rx={r * 0.25} ry={r * 0.12} fill="#2c4fb8" />
      {[-0.4, 0.5].map((k, i) => <rect key={i} x={cx - r} y={cy + k * r} width={r * 2} height={r * 0.06} fill="#7ea2ff" opacity={0.6} />)}</g>;
  return <g>
    {kind === 'saturn' && <ellipse cx={cx} cy={cy} rx={r * 2.2} ry={r * 0.42} fill="none" stroke="#d8c7a0" strokeWidth={r * 0.22} opacity={0.9} transform={`rotate(-12 ${cx} ${cy})`} />}
    <defs><clipPath id={clip}><circle cx={cx} cy={cy} r={r} /></clipPath></defs>
    <g clipPath={`url(#${clip})`}>{body}<circle cx={cx + r * 0.55} cy={cy + r * 0.25} r={r * 1.05} fill={C.night} opacity={0.45} /></g>
    {kind === 'saturn' && <path d={`M${cx - r * 2.15},${cy + r * 0.47} A${r * 2.2},${r * 0.42} -12 0 0 ${cx + r * 2.15},${cy - r * 0.47}`} fill="none" stroke="#d8c7a0" strokeWidth={r * 0.22} opacity={0.9} />}
  </g>;
};

// layered ground with round craters; bulge = Io tide (px)
const Ground: React.FC<{ m: MoonDef; y?: number; bulge?: number; curve?: number; seed?: number }> = ({ m, y = 760, bulge = 0, curve = 0, seed = 0 }) => {
  const top = (x: number) => y - bulge * Math.exp(-Math.pow((x - 960) / 700, 2)) + curve * Math.pow((x - 960) / 960, 2) + Math.sin(x / 140 + seed) * 10;
  const path = (dy: number) => `M0,${H} L0,${top(0) + dy} ` + [...Array(33)].map((_, i) => `L${i * 60},${top(i * 60) + dy}`).join(' ') + ` L${W},${H}Z`;
  return <g>
    <path d={path(0)} fill={m.c1} /><path d={path(90)} fill={m.c2} /><path d={path(210)} fill={m.c3} />
    {[...Array(10)].map((_, i) => { const cx = rnd(i + seed * 7) * W, cy = top(cx) + 40 + rnd(i + 50 + seed) * 220, r = 22 + rnd(i + 80) * 60;
      return <g key={i}><ellipse cx={cx} cy={cy} rx={r} ry={r * 0.32} fill={mix(m.c1, C.ink, 0.35)} opacity={0.55} /><ellipse cx={cx} cy={cy - r * 0.06} rx={r * 0.8} ry={r * 0.22} fill={mix(m.c1, C.white, 0.15)} opacity={0.4} /></g>; })}
  </g>;
};

const Diver: React.FC<{ x: number; y: number; s?: number; t: number; shock?: boolean; wings?: number; arm?: number }> = ({ x, y, s = 1, t, shock, wings = 0, arm = 0 }) =>
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {wings > 0 && <g opacity={wings}>{[-1, 1].map((d) => { const f = Math.sin(t * 5) * 18; return <path key={d} d={`M${d * 40},60 Q${d * 200},${-10 - f} ${d * 330},${30 - f} Q${d * 220},${70 - f * 0.5} ${d * 40},100Z`} fill={C.cream} stroke={C.ink} strokeWidth={5} />; })}</g>}
    <rect x={-48} y={30} width={96} height={90} rx={34} fill={C.pink} stroke={C.ink} strokeWidth={5} />
    <rect x={-30} y={118} width={22} height={40} rx={10} fill={C.pink} stroke={C.ink} strokeWidth={5} /><rect x={8} y={118} width={22} height={40} rx={10} fill={C.pink} stroke={C.ink} strokeWidth={5} />
    <g transform={`rotate(${-arm * 55} 44 52)`}><rect x={40} y={44} width={64} height={22} rx={11} fill={C.pink} stroke={C.ink} strokeWidth={5} /></g>
    <circle cx={0} cy={0} r={70} fill="#bfe6ff" opacity={0.85} stroke={C.ink} strokeWidth={5} /><circle cx={0} cy={6} r={46} fill="#f1c9a0" />
    <circle cx={-16} cy={0} r={shock ? 11 : 7} fill="#fff" stroke={C.ink} strokeWidth={4} /><circle cx={16} cy={0} r={shock ? 11 : 7} fill="#fff" stroke={C.ink} strokeWidth={4} />
    <circle cx={-16} cy={1} r={4} fill={C.ink} /><circle cx={16} cy={1} r={4} fill={C.ink} />
    <ellipse cx={0} cy={26} rx={shock ? 10 : 9} ry={shock ? 12 : 4} fill={C.ink} />
    <path d="M-48,-30 Q-30,-58 0,-62" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} /></g>;

// HUD: MOON n/9 chip + YOU WEIGH card + SKY card
const Hud: React.FC<{ m: MoonDef; a: number; rad?: number }> = ({ m, a, rad }) => a <= 0 ? null : <g opacity={a}>
  <rect x={40} y={36} width={500} height={70} rx={35} fill={C.cream} stroke={C.ink} strokeWidth={5} />
  <text x={70} y={82} fontFamily={FONT} fontWeight={900} fontSize={28} fill={C.ink}>{`MOON ${m.n}/9 · ${m.name}`}</text>
  <rect x={1420} y={36} width={460} height={150} rx={26} fill={C.cream} stroke={C.ink} strokeWidth={5} />
  <text x={1450} y={80} fontFamily={FONT} fontWeight={800} fontSize={22} fill={C.ink} opacity={0.65}>YOU WEIGH (70 kg)</text>
  <text x={1850} y={80} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.ink} textAnchor="end">{m.kg}</text>
  <rect x={1450} y={96} width={400} height={20} rx={10} fill={C.grey} opacity={0.4} /><rect x={1450} y={96} width={Math.max(8, 400 * m.g / 0.2)} height={20} rx={10} fill={C.gold2} />
  <text x={1450} y={160} fontFamily={FONT} fontWeight={800} fontSize={24} fill={C.ink} opacity={0.65}>SKY</text>
  <text x={1850} y={160} fontFamily={FONT} fontWeight={900} fontSize={26} fill={C.ink} textAnchor="end">{m.skyN > 0 ? `${m.sky} = ${m.skyN}× MOON` : 'ORANGE HAZE'}</text>
  {rad !== undefined && <g><rect x={40} y={122} width={330} height={64} rx={20} fill={rad > 0.6 ? C.red : rad > 0.25 ? C.gold : C.green} stroke={C.ink} strokeWidth={5} />
    <text x={205} y={165} fontFamily={FONT} fontWeight={900} fontSize={28} fill={C.ink} textAnchor="middle">{rad > 0.6 ? 'RADIATION: DEADLY' : rad > 0.25 ? 'RADIATION: HIGH' : 'RADIATION: LOW'}</text></g>}
</g>;

// the collectible card (also used for the transition)
const MoonCard: React.FC<{ m: MoonDef; x: number; y: number; s: number; flip: number; t: number; title?: string }> = ({ m, x, y, s, flip, t, title }) => {
  const sx = Math.cos(flip * Math.PI); const front = sx < 0; const cw = 460, ch = 640;
  const hue = (t * 0.3) % 1;
  return <g transform={`translate(${x},${y}) scale(${s * Math.max(0.02, Math.abs(sx))},${s})`}>
    <rect x={-cw / 2 + 16} y={-ch / 2 + 18} width={cw} height={ch} rx={30} fill={C.ink} opacity={0.45} />
    <defs><linearGradient id={`foil${m.key}`} x1="0" y1="0" x2="1" y2="1"><stop offset={`${hue * 50}%`} stopColor={C.foil1} /><stop offset={`${30 + hue * 40}%`} stopColor={C.foil2} /><stop offset="100%" stopColor={C.foil3} /></linearGradient></defs>
    <rect x={-cw / 2} y={-ch / 2} width={cw} height={ch} rx={30} fill={`url(#foil${m.key})`} stroke={C.ink} strokeWidth={7} />
    {!front ? <g>
      <rect x={-cw / 2 + 26} y={-ch / 2 + 26} width={cw - 52} height={ch - 52} rx={20} fill={C.ink} />
      {[...Array(14)].map((_, i) => <circle key={i} cx={(rnd(i + 3) - 0.5) * 360} cy={(rnd(i + 70) - 0.5) * 540} r={3} fill="#fff" opacity={0.6} />)}
      <circle cx={0} cy={-90} r={80} fill="none" stroke={C.gold} strokeWidth={8} /><text x={0} y={-68} fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.gold} textAnchor="middle">{m.n}</text>
      {(title || '').split(':').map((ln, i) => <text key={i} x={0} y={60 + i * 56} fontFamily={FONT} fontWeight={900} fontSize={i ? 34 : 50} fill="#fff" textAnchor="middle">{ln.trim().toUpperCase()}</text>)}
    </g> : <g>
      <rect x={-cw / 2 + 26} y={-ch / 2 + 26} width={cw - 52} height={260} rx={20} fill={m.skyBot} />
      <circle cx={0} cy={-ch / 2 + 156} r={95} fill={m.c1} /><circle cx={-30} cy={-ch / 2 + 150} r={22} fill={m.c2} /><circle cx={40} cy={-ch / 2 + 210} r={16} fill={m.c2} />
      <circle cx={40} cy={-ch / 2 + 172} r={95} fill={C.night} opacity={0.3} />
      <text x={0} y={50} fontFamily={FONT} fontWeight={900} fontSize={48} fill={C.ink} textAnchor="middle">{m.name}</text>
      {[['GRAVITY', `${m.g < 0.01 ? (m.g * 100).toFixed(2) : Math.round(m.g * 100)}% of Earth`], ['IN THE SKY', m.skyN ? `${m.sky} ${m.skyN}×` : 'orange haze'], ['GROUND', m.temp]].map(([k, v], i) =>
        <g key={k}><text x={-190} y={115 + i * 58} fontFamily={FONT} fontWeight={800} fontSize={24} fill={C.ink} opacity={0.65}>{k}</text>
          <text x={190} y={115 + i * 58} fontFamily={FONT} fontWeight={900} fontSize={i === 2 && m.temp.length > 12 ? 20 : 26} fill={C.ink} textAnchor="end">{v}</text></g>)}
    </g>}
  </g>;
};

// ---------- shared stop scene ----------
type StopP = { m: MoonDef; t: number; children?: React.ReactNode; px?: number; py?: number; pr?: number; bulge?: number; curve?: number; gy?: number; rad?: number; hud?: number };
const Stop: React.FC<StopP> = ({ m, t, children, px = 1300, py = 330, pr = 120, bulge = 0, curve = 0, gy = 760, rad, hud = 1 }) => <g>
  <Sky m={m} t={t} id={m.key} />
  {m.planet !== 'none' && <Planet kind={m.planet} cx={px} cy={py + Math.sin(t * 0.1) * 4} r={pr} t={t} id={m.key} />}
  <Ground m={m} y={gy} bulge={bulge} curve={curve} seed={m.n} />
  {children}
  <Hud m={m} a={hud} rad={rad} />
</g>;

// ---------- scenes ----------
const Hook: React.FC<SP> = ({ t, w }) => {
  const m = MOONS.phobos; const thr = 0.25; const st = Math.max(0, t - thr); const fly = fade(t, w('wings'), 0.6);
  return <g>
    {fly < 1 && <g opacity={1 - fly}><Stop m={m} t={t} px={1260} py={360} pr={360} curve={120} hud={0}>
      <Diver x={620} y={600} s={1.15} t={t} arm={clamp(t / 0.25)} shock={t > w('only')} />
      {/* stone + trail */}
      <g>{[...Array(8)].map((_, i) => { const k = Math.max(0, st - i * 0.08); return <circle key={i} cx={720 + k * 260} cy={590 - k * 150} r={14 - i * 1.4} fill="#cfc6bb" opacity={(1 - i / 8) * (i ? 0.5 : 1)} />; })}
        <circle cx={720 + st * 260} cy={590 - st * 150} r={16} fill="#d8cfc4" stroke={C.ink} strokeWidth={4} /></g>
      <Tag x={420} y={250} text="41 KM/H" s={70} a={pop(t, 0.0, 0.25)} rot={-4} />
      <Tag x={420} y={370} text="NEVER COMES BACK" s={38} a={pop(t, w('only') + 0.8)} bg={C.red} col={C.white} rot={-4} />
      <Tag x={1260} y={760} text="MARS = 80× OUR MOON" s={40} a={pop(t, w('Mars'))} bg={C.cream} rot={2} />
    </Stop></g>}
    {fly > 0 && <g opacity={fly}><Stop m={MOONS.titan} t={t} hud={0}>
      <path d={`M0,820 Q960,760 ${W},820 L${W},${H} L0,${H}Z`} fill="#3a2a1a" opacity={0.8} />
      <Diver x={960 + Math.sin(t) * 60} y={420 + Math.sin(t * 2) * 20} s={0.9} t={t} wings={1} />
      <Tag x={960} y={180} text="9 MOONS" s={80} a={pop(t, w('tour'))} rot={-2} />
      {[['LESS THAN AN EGG', 'egg'], ['COLDEST GROUND', 'coldest'], ['A HUMAN COULD FLY', 'fly', 1]].map(([s, k, n], i) =>
        <Tag key={i} x={420 + i * 540} y={720} text={s as string} s={34} a={pop(t, w(k as string, (n as number) || 0))} bg={[C.cream, C.foil2, C.gold][i]} rot={i % 2 ? 2 : -2} />)}
    </Stop></g>}
  </g>;
};

const Rules: React.FC<SP> = ({ t, w }) => <g>
  <rect width={W} height={H} fill={C.night} /><Stars t={t} />
  <Diver x={330} y={420} s={1.4} t={t} />
  <Tag x={330} y={180} text="GOOD SUIT" s={46} a={pop(t, w('spacesuit'))} bg={C.green} />
  <Tag x={330} y={720} text="10 MIN EACH" s={46} a={pop(t, w('ten minutes'))} />
  {/* route of 9 moons */}
  <line x1={640} y1={460} x2={1820} y2={460} stroke="#fff" strokeWidth={4} strokeDasharray="14 14" opacity={0.5} />
  {ORDER.map((k, i) => { const m = MOONS[k]; const x = 680 + i * 140; const a = pop(t, w('outward') + i * 0.18); const last = k === 'titan'; const glow = last ? fade(t, w('saved'), 0.4) : 0;
    return <g key={k} transform={`translate(${x},460) scale(${a})`}>
      {last && <circle r={70} fill={C.gold} opacity={0.35 * glow} />}
      <circle r={46} fill={m.c1} stroke={C.ink} strokeWidth={5} /><circle cx={16} cy={10} r={48} fill={C.night} opacity={0.3} />
      <text y={100} fontFamily={FONT} fontWeight={900} fontSize={22} fill="#fff" textAnchor="middle">{last ? '???' : m.name.replace('THE ', '')}</text></g>; })}
  <T x={1230} y={300} s={44} c={C.gold} a={fade(t, w('outward'), 0.4)}>SUN → EDGE</T>
</g>;

const Moon1: React.FC<SP> = ({ t, w }) => { const m = MOONS.moon; const hop = Math.abs(Math.sin(t * 1.4)) * 90 * fade(t, w('bounce'), 0.3);
  return <Stop m={m} t={t} px={1350} py={300} pr={80}>
    {/* footprints */}
    {[...Array(7)].map((_, i) => <ellipse key={i} cx={300 + i * 80} cy={860 + (i % 2) * 24} rx={20} ry={8} fill={m.c3} opacity={fade(t, w('footprints'), 0.4)} />)}
    <Diver x={760} y={630 - hop} s={1} t={t} />
    <Tag x={420} y={260} text="1/6 GRAVITY" s={46} a={pop(t, w('one sixth'))} />
    <Tag x={420} y={370} text="BLACK SKY AT NOON" s={36} a={pop(t, w('black'))} bg={C.cream} />
    <Tag x={1350} y={460} text="EARTH NEVER MOVES" s={36} a={pop(t, w('never moves'))} bg={C.foil2} rot={2} />
    <Tag x={420} y={480} text="1 DAY = 2 WEEKS" s={34} a={pop(t, w('two weeks'))} bg={C.cream} />
    <Tag x={1100} y={720} text="12 PEOPLE · 1969–72" s={36} a={pop(t, w('twelve'))} bg={C.gold} rot={-2} />
  </Stop>; };

const Phobos: React.FC<SP> = ({ t, w }) => { const m = MOONS.phobos; const jt = Math.max(0, t - w('normal jump')); const jump = jt > 0 ? Math.sin(clamp(jt / 6) * Math.PI) * 380 : 0;
  const st = Math.max(0, t - w('Throw')); const fall = fade(t, w('hundred years'), 1.5);
  return <Stop m={m} t={t} px={1280} py={300 + fall * 40} pr={330 + fall * 20} curve={130}>
    <Diver x={520} y={600 - jump} s={1} t={t} arm={st > 0 && st < 0.4 ? st / 0.4 : 0} shock={jump > 100} />
    {st > 0 && <circle cx={600 + st * 160} cy={590 - st * 110} r={14} fill="#d8cfc4" stroke={C.ink} strokeWidth={4} />}
    <Tag x={420} y={250} text="LIGHTER THAN AN EGG" s={40} a={pop(t, w('egg'))} />
    <Tag x={420} y={360} text="JUMP = 100s OF M" s={36} a={pop(t, w('normal jump'))} bg={C.cream} />
    <Tag x={1000} y={720} text="41 KM/H = ESCAPE" s={40} a={pop(t, w('Throw'))} bg={C.red} col={C.white} />
    <Tag x={1280} y={150} text="3 LAPS A DAY" s={34} a={pop(t, w('three times'))} bg={C.cream} rot={2} />
    <Tag x={420} y={470} text="−2 M EVERY 100 YEARS" s={34} a={pop(t, w('hundred years'))} bg={C.foil3} />
  </Stop>; };

const Io: React.FC<SP> = ({ t, w }) => { const m = MOONS.io; const b = 60 * (0.5 + 0.5 * Math.sin(t * 0.8)) * fade(t, w('rises'), 0.5);
  const plume = fade(t, w('plumes'), 1.2);
  return <Stop m={m} t={t} px={1250} py={320} pr={230} bulge={b} rad={t > w('radiation') ? 0.9 : 0.3}>
    {/* volcano + umbrella plume */}
    <path d="M200,770 L330,600 L400,600 L520,770Z" fill="#8a4a1f" /><ellipse cx={365} cy={600} rx={40} ry={10} fill="#ff6a2b" />
    {[...Array(14)].map((_, i) => { const a = -Math.PI / 2 + (i / 13 - 0.5) * 2.4; const R = 260 * plume; return <path key={i} d={`M365,600 Q${365 + Math.cos(a) * R * 0.5},${600 - R} ${365 + Math.cos(a) * R},${600 + Math.sin(a) * R * 0.2 - R * 0.4}`} stroke="#f7e48a" strokeWidth={6} fill="none" opacity={0.6 * plume} />; })}
    {/* lava lake */}
    <ellipse cx={1500} cy={880} rx={260} ry={50} fill="#2a120a" /><ellipse cx={1500} cy={880} rx={220 + Math.sin(t * 3) * 10} ry={36} fill="#ff5a1f" opacity={0.6 + 0.3 * Math.sin(t * 4)} />
    <Diver x={850} y={600 - b} s={1} t={t} shock={t > w('radiation')} />
    <Tag x={420} y={250} text="400+ VOLCANOES" s={44} a={pop(t, w('four hundred'))} />
    <Tag x={1500} y={760} text="1,600 °C LAVA" s={38} a={pop(t, w('sixteen'))} bg={C.red} col={C.white} />
    <Tag x={760} y={360} text="GROUND RISES 100 M" s={36} a={pop(t, w('rises'))} bg={C.cream} />
    <Tag x={1250} y={620} text="JUPITER = 37× MOON" s={34} a={pop(t, w('thirty-seven'))} bg={C.foil2} />
  </Stop>; };

const Europa: React.FC<SP> = ({ t, w }) => { const m = MOONS.europa; const cut = fade(t, w('ocean'), 1.0) * (1 - fade(t, w('jump'), 0.6));
  const jt = Math.max(0, t - w('jump')); const jump = jt > 0 && jt < 3 ? Math.sin(jt / 3 * Math.PI) * 220 : 0; const rad = clamp((t - w('glance')) / 3) * 0.9;
  return <Stop m={m} t={t} px={1300} py={300} pr={160} rad={t > w('glance') ? Math.max(0.3, rad) : undefined}>
    {[...Array(8)].map((_, i) => <path key={i} d={`M${rnd(i) * W},${780 + rnd(i + 9) * 60} q${200},${30 - rnd(i + 3) * 60} ${420},${rnd(i + 5) * 50}`} stroke={m.c3} strokeWidth={8} fill="none" opacity={0.8} />)}
    {cut > 0 && <g opacity={cut}><rect x={0} y={810} width={W} height={270} fill="#1d4f9a" />
      {[...Array(10)].map((_, i) => <path key={i} d={`M${i * 200 + (t * 30) % 200},860 q50,-15 100,0 t100,0`} stroke="#8fc6ff" strokeWidth={4} fill="none" />)}
      <T x={960} y={900} s={40} c="#bfe0ff">HIDDEN OCEAN</T></g>}
    <Diver x={760} y={620 - jump} s={1} t={t} shock={t > w('Oh no')} />
    <Tag x={420} y={250} text="ICE 15–25 KM" s={40} a={pop(t, w('fifteen'))} bg={C.cream} />
    <Tag x={420} y={360} text="2× EARTH'S OCEANS" s={40} a={pop(t, w('twice'))} bg={C.foil2} />
    <Tag x={760} y={300} text="JUMP 4 M" s={40} a={pop(t, w('jump'))} />
    <Tag x={960} y={540} text="OH NO" s={90} a={pop(t, w('Oh no'))} bg={C.red} col={C.white} rot={-4} />
    <Tag x={1300} y={720} text="EUROPA CLIPPER → 2030" s={34} a={pop(t, w('Clipper'))} bg={C.cream} rot={2} />
  </Stop>; };

const Ganymede: React.FC<SP> = ({ t, w }) => { const m = MOONS.ganymede; const aur = fade(t, w('auroras'), 1.0);
  return <Stop m={m} t={t} px={1450} py={260} pr={105} rad={0.3}>
    {aur > 0 && [...Array(5)].map((_, i) => <path key={i} d={`M${-100 + i * 60},${220 + i * 30} Q${500 + Math.sin(t * 0.6 + i) * 120},${80 + i * 40} ${1200 + i * 80},${260 + i * 20}`} stroke={i % 2 ? '#69ffb0' : '#5cf0ff'} strokeWidth={26 - i * 3} fill="none" opacity={0.35 * aur} strokeLinecap="round" />)}
    {[...Array(6)].map((_, i) => <path key={i} d={`M0,${800 + i * 30} L${W},${790 + i * 32}`} stroke={m.c3} strokeWidth={5} opacity={0.5} />)}
    <Diver x={760} y={620} s={1} t={t} />
    {/* size compare */}
    <g opacity={fade(t, w('Mercury'), 0.4) * (1 - fade(t, w('auroras'), 0.4))}><circle cx={1150} cy={560} r={120} fill={m.c1} stroke={C.ink} strokeWidth={5} /><circle cx={1440} cy={575} r={105} fill="#9a8f86" stroke={C.ink} strokeWidth={5} />
      <T x={1150} y={720} s={30}>GANYMEDE</T><T x={1440} y={720} s={30}>MERCURY</T></g>
    <Tag x={420} y={250} text="BIGGEST MOON" s={44} a={pop(t, w('biggest'))} />
    <Tag x={420} y={360} text="OWN MAGNETIC FIELD" s={36} a={pop(t, w('magnetic'))} bg={C.foil2} />
    <Tag x={1100} y={420} text="HUBBLE 2015: OCEAN" s={36} a={pop(t, w('twenty fifteen'))} bg={C.cream} />
    <Tag x={1100} y={720} text="JUICE · 2034" s={40} a={pop(t, w('Juice'))} bg={C.gold} rot={2} />
  </Stop>; };

const Callisto: React.FC<SP> = ({ t, w }) => { const m = MOONS.callisto; const ring = fade(t, w('rings'), 1.2);
  return <Stop m={m} t={t} px={1500} py={230} pr={60} rad={t > w('gift') ? 0.1 : 0.3}>
    {[...Array(40)].map((_, i) => { const cx = rnd(i + 7) * W, cy = 780 + rnd(i + 99) * 280, r = 10 + rnd(i + 3) * 40; return <ellipse key={i} cx={cx} cy={cy} rx={r} ry={r * 0.3} fill={m.c3} opacity={0.7} />; })}
    {ring > 0 && [...Array(5)].map((_, i) => <ellipse key={i} cx={960} cy={900} rx={(200 + i * 160) * ring} ry={(40 + i * 30) * ring} fill="none" stroke={mix(m.c1, C.white, 0.3)} strokeWidth={5} opacity={0.6} />)}
    <Diver x={760} y={620} s={1} t={t} />
    <Tag x={420} y={250} text="4 BILLION YEARS OLD" s={40} a={pop(t, w('four billion'))} />
    <Tag x={960} y={720} text="RINGS 3,800 KM WIDE" s={36} a={pop(t, w('rings'))} bg={C.cream} />
    <Tag x={420} y={360} text="RADIATION: LOW" s={40} a={pop(t, w('gift'))} bg={C.green} />
    <Tag x={1300} y={430} text="NASA 2003: LAND HERE" s={36} a={pop(t, w('two thousand three'))} bg={C.foil2} rot={2} />
  </Stop>; };

const Enceladus: React.FC<SP> = ({ t, w }) => { const m = MOONS.enceladus; const gy = fade(t, w('geysers'), 0.8);
  const jt = Math.max(0, t - w('Jump')); const jump = jt > 0 && jt < 4 ? Math.sin(jt / 4 * Math.PI) * 300 : 0;
  return <Stop m={m} t={t} px={1350} py={300} pr={150}>
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${200 + i * 420},${830 + i * 20} q150,-20 300,10`} stroke="#4aa6e8" strokeWidth={14} fill="none" opacity={fade(t, w('tiger'), 0.5)} strokeLinecap="round" />)}
    {gy > 0 && [...Array(7)].map((_, i) => { const x = 260 + i * 230; const hgt = (500 + rnd(i) * 200) * gy; const f = Math.sin(t * 6 + i) * 10;
      return <g key={i} opacity={0.75}><path d={`M${x - 14},830 Q${x + f},${830 - hgt * 0.6} ${x - 70},${830 - hgt} L${x + 70},${830 - hgt} Q${x - f},${830 - hgt * 0.6} ${x + 14},830Z`} fill="#eaf6ff" opacity={0.6} /></g>; })}
    <Diver x={800} y={610 - jump} s={1} t={t} />
    <Tag x={420} y={250} text="WHITEST THING" s={42} a={pop(t, w('brighter'))} bg={C.cream} />
    <Tag x={420} y={360} text="YOU: UNDER 1 KG" s={40} a={pop(t, w('one kilo'))} />
    <Tag x={800} y={300} text="JUMP 40 M" s={40} a={pop(t, w('Jump'))} bg={C.foil2} />
    <Tag x={1350} y={560} text="101 GEYSERS" s={44} a={pop(t, w('hundred and one'))} bg={C.gold} rot={2} />
    <Tag x={1350} y={680} text="PHOSPHATES · 2023" s={36} a={pop(t, w('phosphates'))} bg={C.green} rot={2} />
  </Stop>; };

const Triton: React.FC<SP> = ({ t, w }) => { const m = MOONS.triton; const pl = fade(t, w('erupting'), 1.0); const back = fade(t, w('backwards'), 0.5);
  return <Stop m={m} t={t} px={1400} py={270} pr={90}>
    {pl > 0 && [0, 1].map((i) => { const x = 380 + i * 900; return <g key={i} opacity={pl}><rect x={x - 8} y={830 - 420} width={16} height={420} fill="#3a2a2a" />
      <path d={`M${x},${410} q120,-30 300,-10 q120,10 260,0`} stroke="#3a2a2a" strokeWidth={30} fill="none" opacity={0.6} strokeLinecap="round" /></g>; })}
    {back > 0 && <g opacity={back}><circle cx={1400} cy={270} r={180} fill="none" stroke={C.gold} strokeWidth={5} strokeDasharray="16 12" />
      <path d="M1580,270 l-18,30 l36,0Z" fill={C.gold} transform={`rotate(${-t * 40} 1400 270)`} /></g>}
    <Diver x={800} y={620} s={1} t={t} shock={t > w('erupting')} />
    <Tag x={420} y={250} text="−235 °C" s={70} a={pop(t, w('minus'))} bg={C.foil2} />
    <Tag x={420} y={380} text="COLDEST GROUND" s={40} a={pop(t, w('coldest'))} />
    <Tag x={830} y={330} text="PLUMES 8 KM" s={38} a={pop(t, w('eight kilometers'))} bg={C.cream} />
    <Tag x={1400} y={520} text="ORBITS BACKWARDS" s={36} a={pop(t, w('backwards'))} bg={C.gold} rot={2} />
    <Tag x={1400} y={720} text="VOYAGER 2 · 1989" s={36} a={pop(t, w('Voyager'))} bg={C.cream} rot={2} />
  </Stop>; };

const Titan: React.FC<SP> = ({ t, w }) => { const m = MOONS.titan; const fly = fade(t, w('Strap'), 0.8);
  return <Stop m={m} t={t}>
    {/* methane sea */}
    <path d={`M700,860 Q1300,800 ${W},840 L${W},${H} L700,${H}Z`} fill="#3a2a1a" opacity={0.85} />
    {[...Array(6)].map((_, i) => <path key={i} d={`M${800 + i * 180},${900 + (i % 2) * 40} q30,-8 60,0`} stroke="#c9a070" strokeWidth={3} fill="none" opacity={0.6} />)}
    {/* slow rain */}
    {fade(t, w('rains'), 0.5) > 0 && [...Array(40)].map((_, i) => { const x = rnd(i) * W; const y = ((t * 60 + rnd(i + 40) * 900) % 900); return <line key={i} x1={x} y1={y} x2={x} y2={y + 26} stroke="#7a4f1e" strokeWidth={3} opacity={0.5 * fade(t, w('rains'), 0.5)} />; })}
    <Diver x={lerp(600, 1100, fly) + Math.sin(t) * 40 * fly} y={lerp(620, 380, fly) + Math.sin(t * 2) * 16 * fly} s={1} t={t} wings={fly} />
    <Tag x={420} y={250} text="AIR 1.5× EARTH" s={42} a={pop(t, w('one and a half'))} bg={C.cream} />
    <Tag x={420} y={360} text="METHANE RAIN" s={40} a={pop(t, w('rains'))} />
    <Tag x={420} y={470} text="NO PRESSURE SUIT" s={36} a={pop(t, w("don't need a pressure"))} bg={C.green} />
    <Tag x={1400} y={250} text="4× DENSER · 1/7 GRAVITY" s={34} a={pop(t, w('four times'))} bg={C.foil2} rot={2} />
    <Tag x={1400} y={360} text="YOU CAN FLY" s={56} a={pop(t, w('Strap'))} bg={C.gold} rot={2} />
    <Tag x={1400} y={470} text="HUYGENS 2005 · DRAGONFLY 2034" s={28} a={pop(t, w('Huygens'))} bg={C.cream} rot={2} />
  </Stop>; };

const Versions: React.FC<SP> = ({ t, w }) => <g>
  <rect width={W} height={H} fill={C.night} /><Stars t={t} />
  <T x={960} y={140} s={60} c={C.gold} a={fade(t, 0.2, 0.4)}>WHERE WOULD PEOPLE LIVE?</T>
  {[{ k: 'callisto', x: 520, at: 'Version one', l1: 'VERSION 1 · NASA 2003', l2: 'CALLISTO', l3: 'low radiation, solid ground' },
    { k: 'titan', x: 1400, at: 'Version two', l1: 'VERSION 2 · HENDRIX & WOHLFORTH 2016', l2: 'TITAN', l3: 'air blocks radiation, fuel in lakes' }].map((v) => { const a = pop(t, w(v.at)); const m = MOONS[v.k];
    return a > 0 && <g key={v.k} transform={`translate(${v.x},520) scale(${a})`}>
      <rect x={-380} y={-260} width={760} height={520} rx={30} fill={C.cream} stroke={C.ink} strokeWidth={7} />
      <circle cx={0} cy={-90} r={110} fill={m.c1} stroke={C.ink} strokeWidth={5} /><circle cx={30} cy={-70} r={112} fill={C.night} opacity={0.25} />
      <text y={70} fontFamily={FONT} fontWeight={900} fontSize={v.l1.length > 24 ? 26 : 32} fill={C.ink} textAnchor="middle" opacity={0.7}>{v.l1}</text>
      <text y={140} fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.ink} textAnchor="middle">{v.l2}</text>
      <text y={200} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.ink} textAnchor="middle" opacity={0.75}>{v.l3}</text></g>; })}
  <Tag x={960} y={880} text="NO LAUNCH DATE YET" s={40} a={pop(t, w('Neither'))} bg={C.red} col={C.white} />
</g>;

const End: React.FC<SP> = ({ t, w }) => { const ab = fade(t, w('Your turn'), 0.5);
  return <g><rect width={W} height={H} fill={C.night} /><Stars t={t} />
    <g opacity={1 - ab}>{ORDER.map((k, i) => { const m = MOONS[k]; const x = 330 + (i % 5) * 315, y = 300 + Math.floor(i / 5) * 330; const a = pop(t, 0.2 + i * 0.9);
      return <g key={k} transform={`translate(${x},${y}) scale(${a})`}><circle r={100} fill={m.c1} stroke={C.ink} strokeWidth={6} /><circle cx={30} cy={20} r={102} fill={C.night} opacity={0.3} />
        <T x={0} y={150} s={34}>{m.name.replace('THE ', '')}</T></g>; })}</g>
    {ab > 0 && <g opacity={ab}>
      {[{ x: 520, l: 'A', m: MOONS.phobos, s: 'PHOBOS: THROW STONES TO SPACE', k: 'pick A' }, { x: 1400, l: 'B', m: MOONS.titan, s: 'TITAN: FLY OVER A METHANE SEA', k: 'Or B' }].map((c) =>
        <g key={c.l} transform={`translate(${c.x},480) scale(${pop(t, w(c.k))})`}><rect x={-380} y={-280} width={760} height={560} rx={30} fill={C.cream} stroke={C.ink} strokeWidth={7} />
          <text y={-120} fontFamily={FONT} fontWeight={900} fontSize={150} fill={C.ink} textAnchor="middle">{c.l}</text>
          <circle cx={0} cy={60} r={90} fill={c.m.c1} stroke={C.ink} strokeWidth={5} />
          <text y={220} fontFamily={FONT} fontWeight={900} fontSize={30} fill={C.ink} textAnchor="middle">{c.s}</text></g>)}
      <Tag x={960} y={870} text="COMMENT A OR B" s={44} a={pop(t, w('comments'))} /></g>}
  </g>; };

const mk = (Comp: React.FC<SP>) => Comp;
const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, moon: mk(Moon1), phobos: Phobos, io: Io, europa: Europa, ganymede: Ganymede, callisto: Callisto, enceladus: Enceladus, triton: Triton, titan: Titan, versions: Versions, end: End };

// CARD FLIP: the moon card spins in showing the chapter title, flips to its stat side, then shrinks into the corner
const SceneView: React.FC<{ comp: React.FC<SP>; w: SP['w']; dur: number; first: boolean; title: string; k: string }> = ({ comp: Comp, w, dur, first, title, k }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const cam = 1 + 0.03 * Math.sin(t * 0.1);
  const m = MOONS[k]; const card = !first && !!m; const flip = ease(prog(t, 0.9, 0.5)); const out = ease(prog(t, 2.4, 0.5));
  const bgA = card ? 1 - ease(prog(t, 2.2, 0.5)) : (!first ? 1 - ease(prog(t, 0, 0.5)) : 0);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <g transform={`translate(${W / 2},${H / 2}) scale(${cam}) translate(${-W / 2},${-H / 2})`}><Comp t={t} w={w} dur={dur} /></g>
    {bgA > 0 && <rect width={W} height={H} fill={C.night} opacity={bgA * 0.92} />}
    {card && out < 1 && <MoonCard m={m} x={lerp(960, 1700, out)} y={lerp(480, 300, out)} s={lerp(pop(t, 0, 0.5), 0.15, out)} flip={0.0 + flip * 1.0} t={t} title={title} />}
    {!first && !m && bgA > 0 && <T x={960} y={560} s={90} c={C.gold} a={bgA}>{title.toUpperCase()}</T>}
  </svg></AbsoluteFill>;
};

export const Moons: React.FC<MoonsProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.night }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key];
      const w = (word: string, n = 0) => { const hits = sc.sents.filter((s) => s.text.toLowerCase().includes(word.toLowerCase())); return hits[n] ? hits[n].start : 9999; };
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}>
        <SceneView comp={Comp} w={w} dur={sc.dur} first={i === 0} title={sc.title} k={sc.key} /></Sequence>; })}
    <Captions words={words} hot={/\d|MOONS?|PHOBOS|MARS|IO\b|JUPITER|EUROPA|GANYMEDE|CALLISTO|ENCELADUS|SATURN|TRITON|NEPTUNE|TITAN|FLY|EGG|COLDEST|NINE|EIGHT|SEVEN|SIX|FIVE|FOUR|THREE|TWO|HUNDRED|THOUSAND|MINUS|OCEAN|GEYSERS?|VOLCANO|RADIATION|^A$|^B$/} accent={C.gold} bottom={70} size={62} />
  </AbsoluteFill>;
};

// thumbnail art: Phobos ground, giant Mars, you throwing a stone that streaks off to space. Left side free for hero text.
export const MoonsThumbArt: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Sky m={MOONS.phobos} t={0.3} id="th" />
  <Planet kind="mars" cx={1450} cy={380} r={420} t={0} id="th" />
  <Ground m={MOONS.phobos} y={800} curve={120} seed={2} />
  {[...Array(8)].map((_, i) => <circle key={i} cx={1240 - i * 40} cy={420 + i * 26} r={18 - i * 1.8} fill="#e6ddd2" opacity={1 - i / 8} />)}
  <Diver x={1040} y={640} s={1.5} t={0} arm={1} shock /></svg></AbsoluteFill>;
