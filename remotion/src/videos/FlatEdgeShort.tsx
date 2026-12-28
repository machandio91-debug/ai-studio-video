// Short: 5 Steps to the Edge of a Flat Earth – 8-BIT PIXEL GAME look (original, genre only).
// Everything is built from square pixels on a 12 px grid (crispEdges): limited palette (night purple, mint, sand, teal,
// hot pink, gold), pixel sprites for "you" and our bubble-diver, chunky pixel text boxes, scan stars.
// Transition = PIXEL DISSOLVE: big dark blocks vanish in random order to reveal the next stage.
// HUD = "STAGE N/5" box + a game-style GRAVITY bar + O2 hearts. Teaser for Long #15 (Flat Earth). Loop: end → hook.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type FlatEdgeShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920, PX = 12;
const P = { night: '#1b1035', night2: '#2b1a55', grid: '#3a2670', star: '#fff3b0', mint: '#7de2c3', sand: '#f2c66d', sand2: '#d9a441', sea: '#3fa7d6', sea2: '#1f6fa8', deep: '#123f7a', rock: '#8a5a44', rock2: '#5e3b2e', ice: '#f4f7ff', pink: '#ff4f8b', gold: '#ffd23f', white: '#ffffff', ink: '#120a24', red: '#ff3b3b' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const step = (x: number, n = 6) => Math.floor(clamp(x) * n) / n; // stepped (8-bit) animation
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const snap = (v: number) => Math.round(v / PX) * PX;

// sprite from strings; '.' = empty
const Sprite: React.FC<{ rows: string[]; pal: Record<string, string>; x: number; y: number; px?: number; flip?: boolean; rot?: number }> = ({ rows, pal, x, y, px = PX, flip, rot = 0 }) => {
  const w = rows[0].length, h = rows.length;
  return <g transform={`translate(${snap(x)},${snap(y)}) rotate(${rot}) scale(${flip ? -1 : 1},1) translate(${-w * px / 2},${-h * px})`} shapeRendering="crispEdges">
    {rows.flatMap((r, j) => r.split('').map((c, i) => c === '.' ? null : <rect key={`${i}-${j}`} x={i * px} y={j * px} width={px} height={px} fill={pal[c]} />))}</g>;
};
const YOU = ['....kkkk....', '...kHHHHk...', '..kHVVVVHk..', '..kHVvVVHk..', '..kHVVVVHk..', '...kHHHHk...', '..kSSSSSSk..', '.kSSRRRRSSk.', '.kSkSSSSkSk.', '.kSkSSSSkSk.', '..kSSSSSSk..', '...kSSkSSk..', '...kSSkSSk..', '...kBBkBBk..', '...kkk.kkk..'];
const YOU_JUMP = ['....kkkk....', '...kHHHHk...', '..kHVVVVHk..', '..kHVvVVHk..', 'k.kHVVVVHk.k', 'kS.kHHHHk.Sk', '.kSSSSSSSSk.', '..kSRRRRSk..', '...kSSSSk...', '...kSSSSk...', '..kSSkkSSk..', '.kSSk..kSSk.', '.kBBk..kBBk.', '.kkk....kkk.'];
const YOU_PAL = { k: P.ink, H: P.gold, V: P.sea2, v: P.mint, S: P.ice, R: P.pink, B: P.rock2 };
const DIVER = ['...kkkkkk...', '..kmmmmmmk..', '.kmmkkkkmmk.', 'kmmkWWWWkmmk', 'kmmkWNNWkmmk', 'kmmkWWWWkmmk', 'kmmmkOOkmmmk', 'kmmkOOOOkmmk', '.kmkOOOOkmk.', '..kmkOkOkk..', '...kkkkkk...'];
const DIVER_PAL = { k: P.ink, m: '#9fd8ff', W: P.white, N: P.night2, O: P.sand };

const Txt: React.FC<{ x: number; y: number; size: number; col?: string; a?: number; children: React.ReactNode; anchor?: 'middle' | 'start' | 'end' }> = ({ x, y, size, col = P.white, a = 1, children, anchor = 'middle' }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor={anchor} opacity={clamp(a)} stroke={P.ink} strokeWidth={size * 0.18} paintOrder="stroke" letterSpacing={size * 0.04}>{children}</text>;

// chunky pixel box with a text line (game dialog)
const Box: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; bg?: string; a?: number }> = ({ x, y, text, size = 56, col = P.gold, bg = P.night, a = 1 }) => {
  if (a <= 0) return null; const k = step(a, 4); const w = snap(text.length * size * 0.7 + 72), h = snap(size * 1.7);
  return <g opacity={k > 0 ? 1 : 0} transform={`translate(${snap(x)},${snap(y)}) scale(${0.6 + 0.4 * k})`} shapeRendering="crispEdges">
    <rect x={-w / 2 - PX} y={-h / 2} width={w + 2 * PX} height={h} fill={P.ink} /><rect x={-w / 2} y={-h / 2 - PX} width={w} height={h + 2 * PX} fill={P.ink} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={bg} /><rect x={-w / 2} y={-h / 2} width={w} height={PX} fill={P.white} opacity={0.35} />
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} textAnchor="middle" letterSpacing={size * 0.04}>{text}</text></g>; };

const Sky: React.FC<{ t: number }> = ({ t }) => <g shapeRendering="crispEdges">
  <rect width={W} height={H} fill={P.night} />
  {[...Array(10)].map((_, i) => <rect key={i} x={0} y={i * 96} width={W} height={PX} fill={P.night2} opacity={0.5} />)}
  {[...Array(55)].map((_, i) => { const on = Math.sin(t * 3 + i * 1.7) > -0.3; return on ? <rect key={i} x={snap(rnd(i) * W)} y={snap(rnd(i + 55) * 1350)} width={PX * (rnd(i + 3) > 0.85 ? 2 : 1)} height={PX * (rnd(i + 3) > 0.85 ? 2 : 1)} fill={P.star} /> : null; })}</g>;

// pixel flat-Earth disc (oblique). water = central sea 0..1
const Disc: React.FC<{ cx: number; cy: number; R: number; k?: number; th?: number; water?: number; t: number }> = ({ cx, cy, R, k = 0.42, th = 84, water = 0, t }) => {
  const rows: React.ReactNode[] = []; const ry = R * k;
  for (let y = -ry; y <= ry + th; y += PX) {
    const top = y <= ry; const yy = Math.min(y, ry); const hw = R * Math.sqrt(Math.max(0, 1 - (yy / ry) ** 2));
    for (let x = -hw; x < hw; x += PX) {
      let c: string;
      if (!top || (y > 0 && R * k * Math.sqrt(Math.max(0, 1 - (x / R) ** 2)) < y - 0 && y > ry - PX)) c = P.rock;
      else {
        const nx = x / R, ny = y / ry; const r = Math.hypot(nx, ny);
        if (r > 0.9) c = P.ice;
        else if (r < 0.3 * water) c = r < 0.18 * water ? P.deep : P.sea2;
        else { const n = Math.sin(nx * 7.1 + 1.3) * Math.cos(ny * 6.3 - 0.7) + Math.sin(nx * 13 + ny * 9) * 0.35; c = n > 0.35 ? (n > 0.7 ? P.sand2 : P.sand) : P.sea; }
        if (Math.abs(r - 0.5) < 0.012 || Math.abs(r - 0.25) < 0.012) c = P.mint;
      }
      rows.push(<rect key={`${x}_${y}`} x={snap(cx + x)} y={snap(cy + y)} width={PX} height={PX} fill={c} />);
    }
  }
  // side wall under the front edge
  for (let x = -R; x < R; x += PX) { const yb = ry * Math.sqrt(Math.max(0, 1 - (x / R) ** 2)); for (let d = PX; d < th; d += PX) rows.push(<rect key={`w${x}_${d}`} x={snap(cx + x)} y={snap(cy + yb + d)} width={PX} height={PX} fill={(Math.floor(d / PX) + Math.floor(x / PX)) % 5 === 0 ? P.rock2 : P.rock} />); }
  return <g shapeRendering="crispEdges">{rows}<rect x={snap(cx) - PX / 2} y={snap(cy) - PX / 2} width={PX} height={PX} fill={P.pink} opacity={Math.sin(t * 6) > 0 ? 1 : 0.3} /></g>;
};

// pixel arrow
const Arr: React.FC<{ x: number; y: number; ang: number; len?: number; col?: string; a?: number }> = ({ x, y, ang, len = 150, col = P.pink, a = 1 }) => a <= 0 ? null : <g opacity={clamp(a)} transform={`translate(${x},${y}) rotate(${ang})`} shapeRendering="crispEdges">
  <rect x={0} y={-PX} width={len - 3 * PX} height={PX * 2} fill={col} stroke={P.ink} strokeWidth={4} />
  {[0, 1, 2].map((i) => <rect key={i} x={len - 3 * PX + i * PX} y={-PX * (3 - i)} width={PX} height={PX * 2 * (3 - i)} fill={col} />)}</g>;

// HUD: stage box (top-left), gravity bar + O2 hearts (top-right)
const Hud: React.FC<{ stage: number; g: number; o2?: number; t: number }> = ({ stage, g, o2 = 3 }) => (<g shapeRendering="crispEdges">
  <rect x={60} y={120} width={300} height={108} fill={P.ink} /><rect x={72} y={132} width={276} height={84} fill={P.night2} />
  <text x={210} y={190} fontFamily={FONT} fontWeight={900} fontSize={44} fill={P.gold} textAnchor="middle" letterSpacing={2}>{stage > 0 ? `STAGE ${stage}/5` : 'START'}</text>
  <g transform="translate(560,120)">
    <text x={0} y={34} fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.mint} letterSpacing={2}>GRAVITY {g.toFixed(1)} g</text>
    <rect x={0} y={52} width={456} height={44} fill={P.ink} />
    {[...Array(10)].map((_, i) => <rect key={i} x={8 + i * 45} y={60} width={38} height={28} fill={i < Math.round(g * 10) ? (g < 0.5 ? P.pink : P.mint) : P.night2} />)}
    <text x={0} y={140} fontFamily={FONT} fontWeight={900} fontSize={30} fill={P.mint} letterSpacing={2}>O2</text>
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${70 + i * 60},108)`}>{['.kk.kk.', 'kRRkRRk', 'kRRRRRk', '.kRRRk.', '..kRk..', '...k...'].map((r, j) => r.split('').map((c, q) => c === '.' ? null : <rect key={`${q}${j}`} x={q * 7} y={j * 7} width={7} height={7} fill={c === 'k' ? P.ink : (i < o2 ? P.red : P.night2)} />))}</g>)}</g>
</g>);

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; still?: boolean }> = ({ t, still }) => (<g><Sky t={t} />
  <Disc cx={540} cy={1020} R={480} t={t} />
  <Sprite rows={Math.sin(t * 4) > 0 ? YOU : YOU_JUMP} pal={YOU_PAL} x={930} y={1000} px={14} />
  <Sprite rows={DIVER} pal={DIVER_PAL} x={150} y={800} px={10} />
  {!still && <Arr x={760} y={860} ang={10} len={130} col={P.gold} a={Math.sin(t * 5) > 0 ? 1 : 0.4} />}
</g>);
const Hook: React.FC<SP> = ({ t, s }) => <g><HookArt t={t} />
  <Box x={540} y={420} text="FLAT EARTH" size={86} col={P.gold} a={prog(t, 0.1, 0.4)} />
  <Box x={540} y={560} text="WALK TO THE EDGE!" size={50} col={P.pink} a={prog(t, s(1), 0.4)} />
  <Hud stage={0} g={1} t={t} /></g>;

const Ground: React.FC<{ y?: number }> = ({ y = 1260 }) => <g shapeRendering="crispEdges">
  <rect x={0} y={y} width={W} height={H - y} fill={P.rock} /><rect x={0} y={y} width={W} height={72} fill={P.ice} />
  {[...Array(30)].map((_, i) => <rect key={`r${i}`} x={snap(rnd(i + 90) * W)} y={snap(y + 110 + rnd(i + 120) * 500)} width={PX * 2} height={PX} fill={P.rock2} />)}{[...Array(18)].map((_, i) => <rect key={i} x={i * 60} y={y} width={36} height={PX} fill={P.mint} />)}
  <rect x={0} y={y + PX} width={W} height={PX} fill="#c9d4f5" /></g>;

const One: React.FC<SP> = ({ t, s }) => {
  const g = lerp(1, 0.2, step(prog(t, s(1) + 0.6, 1.2), 8)); const kg = Math.round(lerp(70, 14, step(prog(t, s(2), 1.2), 8)));
  const jumpT = ((t - s(2) - 1.4) % 2.6 + 2.6) % 2.6; const jumping = t > s(2) + 1.4; const hgt = jumping ? Math.sin(clamp(jumpT / 2.2) * Math.PI) * 520 : 0;
  return <g><Sky t={t} /><Ground />
    <g shapeRendering="crispEdges"><rect x={snap(530)} y={1020} width={PX} height={240} fill={P.ice} /><rect x={snap(542)} y={1020} width={72} height={48} fill={P.pink} /></g>
    {jumping && [1, 2, 3].map((k) => <g key={k} opacity={0.25}><Sprite rows={YOU_JUMP} pal={YOU_PAL} x={360} y={1260 - Math.max(0, hgt - k * 90)} px={14} /></g>)}
    <Sprite rows={hgt > 10 ? YOU_JUMP : YOU} pal={YOU_PAL} x={360} y={1260 - hgt} px={14} />
    <Box x={790} y={760} text={`${kg} KG`} size={92} col={kg < 50 ? P.pink : P.white} a={prog(t, s(2) - 0.2, 0.3)} />
    <Box x={540} y={460} text="1/5 GRAVITY" size={62} col={P.mint} a={prog(t, s(1) + 0.8, 0.3)} />
    <Hud stage={1} g={g} t={t} /></g>;
};

const Two: React.FC<SP> = ({ t, s }) => {
  const p = Math.round(lerp(100, 8, step(prog(t, s(2), 1.4), 10))); const o2 = t > s(3) ? 1 : t > s(2) + 0.8 ? 2 : 3;
  return <g><Sky t={t} /><Ground />
    <g transform="translate(140,560)" shapeRendering="crispEdges">
      <text x={0} y={-24} fontFamily={FONT} fontWeight={900} fontSize={40} fill={P.mint} letterSpacing={2}>AIR PRESSURE</text>
      <rect x={0} y={0} width={800} height={96} fill={P.ink} />
      {[...Array(20)].map((_, i) => <rect key={i} x={12 + i * 39} y={12} width={32} height={72} fill={i < Math.ceil(p / 5) ? (p < 30 ? P.red : P.sea) : P.night2} />)}
      <text x={400} y={180} fontFamily={FONT} fontWeight={900} fontSize={96} fill={p < 30 ? P.red : P.white} textAnchor="middle" stroke={P.ink} strokeWidth={14} paintOrder="stroke">{p}%</text></g>
    {[...Array(6)].map((_, i) => { const yy = snap(1200 - ((t * 140 + i * 70) % 300)); return <rect key={i} x={snap(300 + rnd(i) * 120)} y={yy} width={PX * 2} height={PX * 2} fill={P.mint} opacity={0.7} shapeRendering="crispEdges" />; })}
    <Sprite rows={YOU} pal={YOU_PAL} x={360} y={1260} px={14} />
    <Box x={760} y={1120} text="SUIT ON!" size={54} col={P.gold} a={prog(t, s(3), 0.3)} />
    <Hud stage={2} g={0.2} o2={o2} t={t} /></g>;
};

const Three: React.FC<SP> = ({ t, s }) => {
  const walk = clamp((t - s(1)) / 6.5); const tiltD = walk < 0.55 ? lerp(0, 16, walk / 0.55) : lerp(16, 42, (walk - 0.55) / 0.45);
  const x = lerp(220, 860, walk); const ballP = prog(t, s(2), 3);
  return <g><Sky t={t} />
    {/* side view: long flat slab, arrows show gravity tilting toward the centre (left) */}
    <g shapeRendering="crispEdges"><rect x={0} y={1200} width={W} height={84} fill={P.sand} /><rect x={0} y={1284} width={W} height={180} fill={P.rock} />
      {[...Array(18)].map((_, i) => <rect key={i} x={i * 60 + 12} y={1300 + (i % 3) * 48} width={24} height={PX} fill={P.rock2} />)}</g>
    <Txt x={60} y={1170} size={30} col={P.mint} anchor="start">← NORTH POLE</Txt><Txt x={1020} y={1170} size={30} col={P.mint} anchor="end">RIM →</Txt>
    {[0.15, 0.35, 0.55, 0.75, 0.92].map((f, i) => { const d = f < 0.55 ? f / 0.55 * 16 : lerp(16, 42, (f - 0.55) / 0.45); return <Arr key={i} x={snap(80 + f * 900)} y={760} ang={90 + d} len={170} col={P.pink} a={fade(t, s(1) + i * 0.25, 0.3)} />; })}
    <g transform={`rotate(${-tiltD * 0.6} ${x} 1200)`}><Sprite rows={Math.sin(t * 8) > 0 ? YOU : YOU_JUMP} pal={YOU_PAL} x={x} y={1200} px={12} /></g>
    {ballP > 0 && <rect x={snap(lerp(820, 120, ease(ballP)))} y={1176} width={PX * 2} height={PX * 2} fill={P.gold} shapeRendering="crispEdges" />}
    <Box x={540} y={520} text={`TILT ${Math.round(tiltD)}°`} size={80} col={P.pink} a={prog(t, s(2) - 0.4, 0.3)} />
    <Box x={540} y={400} text="FLAT? FEELS LIKE A HILL" size={40} col={P.white} a={prog(t, s(1) + 0.6, 0.3)} />
    <Hud stage={3} g={0.2} o2={1} t={t} /></g>;
};

const Four: React.FC<SP> = ({ t, s }) => {
  const w = step(prog(t, s(1) + 0.4, 4), 10);
  return <g><Sky t={t} />
    <Disc cx={540} cy={980} R={470} k={0.62} th={72} water={w * 1.4} t={t} />
    {[...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2 + 0.3; const p = ((t * 0.5 + rnd(i)) % 1); const r = lerp(420, 140, p);
      return <Arr key={i} x={540 + Math.cos(a) * r} y={980 + Math.sin(a) * r * 0.62} ang={a * 180 / Math.PI + 180} len={84} col={P.sea} a={fade(t, s(1), 0.4) * (1 - p) * 1.5} />; })}
    <Box x={540} y={470} text="~100 KM DEEP" size={72} col={P.sea} a={prog(t, s(1) + 3.0, 0.3)} />
    <Box x={540} y={350} text="OCEANS → MIDDLE" size={46} col={P.white} a={prog(t, s(1) + 0.4, 0.3)} />
    <Hud stage={4} g={0.2} o2={1} t={t} /></g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const over = clamp((t - s(3) + 0.2) / 2.6); const top = 900, edge = 760;
  let x = 0, y = 0, rot = 0;
  if (over < 0.5) { x = lerp(300, edge - 40, over / 0.5); y = top; rot = 0; } else if (over < 0.62) { rot = (over - 0.5) / 0.12 * 90; x = edge - 40 + 40 * Math.sin(rot * Math.PI / 180); y = top + 40 * (1 - Math.cos(rot * Math.PI / 180)); }
  else { rot = 90; x = edge; y = lerp(top + 40, 1360, (over - 0.62) / 0.38); }
  return <g><Sky t={t} />
    <g shapeRendering="crispEdges"><rect x={0} y={top} width={edge} height={H - top} fill={P.rock} /><rect x={0} y={top} width={edge} height={48} fill={P.ice} />
      {[...Array(40)].map((_, i) => <rect key={i} x={snap(rnd(i) * (edge - 40))} y={snap(top + 80 + rnd(i + 40) * 900)} width={PX * 2} height={PX} fill={P.rock2} />)}</g>
    <g transform={`rotate(${rot} ${x} ${y})`}><Sprite rows={Math.sin(t * 8) > 0 || over === 0 || over === 1 ? YOU : YOU_JUMP} pal={YOU_PAL} x={x} y={y} px={14} /></g>
    <Arr x={1040} y={1080} ang={180} len={220} col={P.gold} a={fade(t, s(1) + 0.6, 0.3)} />
    <Txt x={930} y={1020} size={40} col={P.gold} a={fade(t, s(1) + 0.6, 0.3)}>GRAVITY</Txt>
    <Box x={540} y={500} text="NO FALLING OFF!" size={66} col={P.pink} a={prog(t, s(2), 0.3)} />
    <Sprite rows={DIVER} pal={DIVER_PAL} x={930} y={700} px={9} />
    <Hud stage={5} g={0.3} o2={1} t={t} /></g>;
};

const End: React.FC<SP> = ({ t, dur }) => {
  const loop = prog(t, dur - 0.5, 0.45);
  return <g><Sky t={t} />
    {[0, 1].map((i) => { const x = i ? 780 : 300; const a = prog(t, 0.2 + i * 0.3, 0.3);
      return <g key={i} opacity={a > 0 ? 1 : 0} transform={`translate(${x},960)`} shapeRendering="crispEdges">
        <rect x={-228} y={-348} width={456} height={696} fill={P.ink} /><rect x={-216} y={-336} width={432} height={672} fill={i ? P.rock : P.sea2} />
        {!i && <rect x={-180} y={60} width={360} height={120} fill={P.deep} />}
        {i ? <g transform="rotate(90)"><Sprite rows={YOU} pal={YOU_PAL} x={-20} y={-60} px={11} /></g> : <Sprite rows={YOU_JUMP} pal={YOU_PAL} x={-60} y={60 - Math.abs(Math.sin(t * 2)) * 90} px={11} />}
        <text x={0} y={-240} fontFamily={FONT} fontWeight={900} fontSize={120} fill={i ? P.gold : P.pink} textAnchor="middle" stroke={P.ink} strokeWidth={14} paintOrder="stroke">{i ? 'B' : 'A'}</text>
        <text x={0} y={290} fontFamily={FONT} fontWeight={900} fontSize={40} fill={P.white} textAnchor="middle">{i ? 'OVER THE EDGE' : 'POLE SEA'}</text></g>; })}
    <Box x={540} y={460} text="YOUR PICK?" size={84} col={P.gold} a={prog(t, 0.1, 0.3)} />
    {loop > 0 && <g opacity={step(loop, 4)}><HookArt t={0} /></g>}</g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, one: One, two: Two, three: Three, four: Four, twist: Twist, end: End };

// pixel dissolve: 9x16 dark blocks vanish in random order
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, s, dur, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : prog(t, 0.02, 0.45); const B = 120;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <Comp t={t} s={s} dur={dur} />
    {k < 1 && <g shapeRendering="crispEdges">{[...Array(9 * 16)].map((_, i) => rnd(i + 7) >= k ? <rect key={i} x={(i % 9) * B} y={Math.floor(i / 9) * B} width={B} height={B} fill={rnd(i + 3) > 0.85 ? P.night2 : P.ink} /> : null)}</g>}
  </svg></AbsoluteFill>;
};

export const FlatEdgeShort: React.FC<FlatEdgeShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: P.night }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}><SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|FLAT|EDGE|GRAVITY|FIFTH|SEVENTY|FOURTEEN|EIGHT|PERCENT|HILL|SIXTEEN|FORTY|OCEAN|HUNDRED|SIDEWAYS|FALL|WALL|^A$|^B$|ONE|TWO|THREE|FOUR|FIVE/} accent={P.gold} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art: big pixel flat Earth, you standing on the rim waving, diver shocked (BIG HERO frame added by thumb_hero.js)
export const FlatEdgeShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Sky t={0.3} /><Disc cx={540} cy={1180} R={520} k={0.48} th={108} t={0} />
  <Sprite rows={YOU_JUMP} pal={YOU_PAL} x={900} y={1150} px={20} />
  <Sprite rows={DIVER} pal={DIVER_PAL} x={190} y={1620} px={14} /></svg></AbsoluteFill>;
