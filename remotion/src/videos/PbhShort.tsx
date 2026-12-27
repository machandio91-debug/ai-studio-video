// Short #28: Can an Atom-Sized Black Hole Kill You? – LAB NOTEBOOK look (original, genre only).
// Graph-paper page (light blue grid, red margin, punched holes), blue ballpoint doodles drawn as doubled wobbly strokes,
// yellow highlighter swipes, sticky notes + tape for labels, our bubble diver as a ballpoint doodle. The black hole is a scribbled
// ink dot with a lensing ring. HUD: a sticky-note "MASS" card with a balance scale. Transition = PAGE TURN (a page edge with a
// curled shadow sweeps right → left). No SVG filters. Loop: end → hook art.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type PbhShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { paper: '#fbfaf4', grid: '#b9d3ee', margin: '#ef8a8a', pen: '#1f3c99', penL: '#5b7bd8', ink: '#15131f', hi: '#fff27a',
  hiP: '#ffb4d9', sticky: '#ffe066', stickyP: '#ffc2dd', stickyG: '#b8f0c2', tape: 'rgba(235,225,190,0.85)', red: '#e23b3b', skin: '#ffe0c7' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const pop = (t: number, a: number, d = 0.35) => back(prog(t, a, d));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };

// ---------- notebook primitives ----------
// ballpoint stroke: the path drawn twice, second copy slightly offset (pen pressure look); draw = 0..1 reveals it
const Pen: React.FC<{ d: string; w?: number; c?: string; draw?: number; len?: number; fill?: string }> = ({ d, w = 7, c = C.pen, draw = 1, len = 2400, fill = 'none' }) => <g>
  <path d={d} fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={draw < 1 ? len : undefined} strokeDashoffset={draw < 1 ? len * (1 - draw) : undefined} />
  <path d={d} fill="none" stroke={c} strokeWidth={w * 0.45} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} transform="translate(2.5,-2)" strokeDasharray={draw < 1 ? len : undefined} strokeDashoffset={draw < 1 ? len * (1 - draw) : undefined} />
</g>;
const circ = (cx: number, cy: number, r: number, wob = 0.04, seed = 1) => {
  const n = 28; let d = '';
  for (let i = 0; i <= n + 2; i++) { const a = (i / n) * Math.PI * 2; const rr = r * (1 + (rnd(seed * 31 + (i % n)) - 0.5) * wob * 2);
    d += `${i ? 'L' : 'M'}${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)} `; }
  return d;
};
const Hi: React.FC<{ x: number; y: number; w: number; h?: number; a?: number; c?: string }> = ({ x, y, w, h = 70, a = 1, c = C.hi }) =>
  a <= 0 ? null : <rect x={x} y={y} width={w * clamp(a)} height={h} rx={14} fill={c} opacity={0.75} transform={`skewX(-8)`} />;
const Sticky: React.FC<{ x: number; y: number; w: number; h: number; text: string; sub?: string; c?: string; a: number; rot?: number; size?: number }> =
  ({ x, y, w, h, text, sub, c = C.sticky, a, rot = 0, size = 58 }) => a <= 0 ? null : <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <rect x={-w / 2 + 8} y={-h / 2 + 12} width={w} height={h} fill="#000" opacity={0.12} />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={c} />
    <rect x={-w / 2} y={-h / 2} width={w} height={22} fill="#000" opacity={0.05} />
    <rect x={-70} y={-h / 2 - 22} width={140} height={44} fill={C.tape} transform="rotate(-4)" />
    <text x={0} y={sub ? -4 : size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={C.ink} textAnchor="middle">{text}</text>
    {sub && <text x={0} y={size * 0.9} fontFamily={FONT} fontWeight={700} fontSize={size * 0.5} fill={C.ink} opacity={0.7} textAnchor="middle">{sub}</text>}
  </g>;
const Hand: React.FC<{ x: number; y: number; text: string; size?: number; c?: string; a?: number; rot?: number; anchor?: 'start' | 'middle' | 'end' }> =
  ({ x, y, text, size = 54, c = C.pen, a = 1, rot = 0, anchor = 'middle' }) => a <= 0 ? null :
    <text x={x} y={y} fontFamily={FONT} fontStyle="italic" fontWeight={800} fontSize={size} fill={c} textAnchor={anchor} opacity={clamp(a)} transform={`rotate(${rot} ${x} ${y})`}>{text}</text>;

const Page: React.FC<{ tint?: string }> = ({ tint }) => <g>
  <rect width={W} height={H} fill={tint || C.paper} />
  {[...Array(Math.ceil(W / 54))].map((_, i) => <line key={'v' + i} x1={i * 54} y1={0} x2={i * 54} y2={H} stroke={C.grid} strokeWidth={i % 5 ? 1.5 : 3} opacity={0.7} />)}
  {[...Array(Math.ceil(H / 54))].map((_, i) => <line key={'h' + i} x1={0} y1={i * 54} x2={W} y2={i * 54} stroke={C.grid} strokeWidth={i % 5 ? 1.5 : 3} opacity={0.7} />)}
  <line x1={120} y1={0} x2={120} y2={H} stroke={C.margin} strokeWidth={4} />
  {[340, 960, 1580].map((y) => <circle key={y} cx={55} cy={y} r={22} fill="#d9d4c4" />)}
  {[...Array(40)].map((_, i) => <circle key={'s' + i} cx={rnd(i) * W} cy={rnd(i + 70) * H} r={1 + rnd(i + 140) * 2} fill={C.ink} opacity={0.08} />)}
</g>;

// the black hole: ink-scribble core + lensing ring + motion streak
const BH: React.FC<{ x: number; y: number; r?: number; t: number; streak?: number; dir?: number }> = ({ x, y, r = 22, t, streak = 0, dir = 1 }) => <g>
  {streak > 0 && <path d={`M${x - dir * streak},${y} L${x},${y}`} stroke={C.pen} strokeWidth={5} strokeDasharray="14 12" opacity={0.6} />}
  <circle cx={x} cy={y} r={r * 2.3} fill="none" stroke={C.hi} strokeWidth={r * 0.9} opacity={0.8} />
  <path d={circ(x, y, r * 1.6, 0.08, 9)} fill="none" stroke={C.penL} strokeWidth={4} />
  {[...Array(7)].map((_, i) => <path key={i} d={circ(x + Math.sin(t * 20 + i) * 2, y, r * (0.4 + i * 0.1), 0.25, i + 3)} fill="none" stroke={C.ink} strokeWidth={5} />)}
  <circle cx={x} cy={y} r={r * 0.6} fill={C.ink} />
</g>;

// bubble diver as a ballpoint doodle. hurt: x-eyes, ok: smile, shock: o mouth; wob = shake
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; mood?: 'ok' | 'shock' | 'hurt' | 'think'; shake?: number; arms?: number }> =
  ({ x, y, s = 1, t, mood = 'ok', shake = 0, arms = 0 }) => {
  const jx = shake * Math.sin(t * 55) * 7;
  const aL = lerp(25, -120, arms), aR = lerp(-25, 120, arms);
  return <g transform={`translate(${x + jx},${y}) scale(${s})`}>
    <path d="M-70,-80 Q-80,60 -50,70 L50,70 Q80,60 70,-80 Z" fill={C.hi} opacity={0.55} />
    <Pen d="M-70,-80 Q-80,60 -50,70 L50,70 Q80,60 70,-80" w={8} />
    <Pen d="M-40,70 L-44,170 M40,70 L44,170 M-62,172 L-26,172 M26,172 L62,172" w={8} />
    <g transform={`rotate(${aL} -66 -60)`}><Pen d="M-66,-60 L-120,40" w={8} /></g>
    <g transform={`rotate(${aR} 66 -60)`}><Pen d="M66,-60 L120,40" w={8} /></g>
    <circle cx={0} cy={-170} r={66} fill={C.skin} />
    {mood === 'hurt' ? <Pen d="M-38,-192 l20,20 M-18,-192 l-20,20 M18,-192 l20,20 M38,-192 l-20,20" w={6} c={C.ink} />
      : <g><circle cx={-24} cy={-180} r={8} fill={C.ink} /><circle cx={24} cy={-180} r={8} fill={C.ink} /></g>}
    {mood === 'shock' || mood === 'hurt' ? <ellipse cx={0} cy={-140} rx={13} ry={17} fill={C.ink} />
      : mood === 'think' ? <Pen d="M-16,-140 h32" w={6} c={C.ink} /> : <Pen d="M-20,-146 q20,18 40,0" w={6} c={C.ink} />}
    <Pen d={circ(0, -172, 98, 0.03, 4)} w={8} />
    <Pen d="M-62,-222 q20,-28 48,-36" w={6} c={C.penL} />
  </g>;
};

// HUD: sticky note with a balance scale and the mass
const MassCard: React.FC<{ label: string; tilt: number; a?: number; c?: string }> = ({ label, tilt, a = 1, c = C.stickyG }) => <g transform={`translate(800,250) rotate(3) scale(${a})`}>
  <rect x={-205} y={-145} width={420} height={300} fill="#000" opacity={0.12} />
  <rect x={-215} y={-155} width={420} height={300} fill={c} />
  <rect x={-60} y={-178} width={130} height={44} fill={C.tape} transform="rotate(5)" />
  <text x={-195} y={-105} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.ink} opacity={0.6} letterSpacing={4}>MASS</text>
  <g transform="translate(0,20)">
    <Pen d="M0,40 L0,-40 M-60,80 L60,80 M0,80 L0,40" w={6} c={C.ink} />
    <g transform={`rotate(${tilt} 0 -40)`}>
      <Pen d="M-140,-40 L140,-40" w={6} c={C.ink} />
      <Pen d="M-140,-40 L-170,10 L-110,10 Z M140,-40 L110,10 L170,10 Z" w={5} c={C.ink} />
      <circle cx={-140} cy={0} r={12} fill={C.ink} />
      <path d={circ(140, -8, 26, 0.3, 5)} fill="#9a8f7a" stroke={C.ink} strokeWidth={4} />
    </g>
  </g>
  <text x={0} y={128} fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.ink} textAnchor="middle">{label}</text>
</g>;

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; slam?: number; lift?: number; dot?: number; zoom?: number; label?: number }> = ({ t, slam = 1, lift = 0, dot = 0, zoom = 0, label = 1 }) => {
  const wy = lerp(300, 560, ease(slam)) - ease(lift) * 1100;
  const dx = lerp(540, 1250, ease(dot));
  return <g>
    <Page />
    <Hi x={150} y={1290} w={800} h={60} a={1} c={C.hiP} />
    <Diver x={540} y={1180} s={1.25} t={t} mood={dot > 0.5 ? 'shock' : 'ok'} arms={0} />
    {/* the weight tag that "hits" you: a big kettlebell doodle with the number */}
    <g transform={`translate(540,${wy})`}>
      <path d="M-230,-60 L230,-60 L270,150 L-270,150 Z" fill={C.ink} opacity={0.92} />
      <Pen d="M-110,-60 Q-110,-170 0,-170 Q110,-170 110,-60" w={22} c={C.ink} />
      <text x={0} y={40} fontFamily={FONT} fontWeight={900} fontSize={70} fill="#fff" textAnchor="middle">100 TRILLION</text>
      <text x={0} y={120} fontFamily={FONT} fontWeight={900} fontSize={70} fill={C.hi} textAnchor="middle">KG</text>
    </g>
    {dot < 1 && <BH x={dx} y={1150} r={24} t={t} streak={dot > 0 ? Math.min(600, dx - 300) : 0} />}
    {zoom > 0 && <g opacity={zoom}>
      <circle cx={850} cy={1350} r={150 * zoom} fill="#fff" stroke={C.pen} strokeWidth={8} />
      <Pen d={circ(850, 1350, 110 * zoom, 0.02, 2)} w={3} c={C.penL} />
      <circle cx={850} cy={1350} r={16 * zoom} fill={C.red} opacity={0.85} />
      <BH x={850 + 60 * zoom} y={1290} r={6} t={t} />
      <Hand x={850} y={1150} text="atom" size={44} a={zoom} />
    </g>}
    <Sticky x={250} y={260} w={330} h={170} text="HIT?" sub="no bruise" c={C.stickyP} a={label} rot={-5} size={64} />
  </g>;
};
const Hook: React.FC<SP> = ({ t, s }) => {
  const slam = ease(prog(t, 0, 0.35)); const lift = prog(t, s(1), 0.4);
  return <HookArt t={t} slam={slam} lift={lift} dot={prog(t, s(1) + 0.1, 0.7)} zoom={ease(prog(t, s(2) + 0.3, 0.5))} label={pop(t, s(1) + 0.2)} />;
};
const Light: React.FC<SP> = ({ t, s }) => { const p = prog(t, 0.2, 1.1);
  return <g>
    <Page />
    <Diver x={540} y={1180} s={1.2} t={t} mood="ok" />
    <BH x={lerp(-100, 1180, p)} y={1050} r={16} t={t} streak={300} />
    <MassCard label="LIGHTER" tilt={-12} a={pop(t, 0.05)} />
    <Pen d="M700,760 l40,50 l90,-110" w={14} c="#2a9d4b" draw={prog(t, s(2), 0.4)} len={300} />
    <Hand x={330} y={760} text="nothing!" size={70} a={prog(t, s(2), 0.3)} rot={-6} />
  </g>; };
const Shot: React.FC<SP> = ({ t, s }) => { const hit = prog(t, s(2), 0.25); const rings = prog(t, s(1), 1.2);
  return <g>
    <Page />
    <MassCard label="= ASTEROID" tilt={0} a={pop(t, 0.05)} c={C.sticky} />
    {/* asteroid doodle sitting in a speech balloon next to the dot */}
    <g transform={`translate(300,560) scale(${pop(t, 0.2)})`}>
      <path d={circ(0, 0, 120, 0.18, 12)} fill="#c9bfa9" />
      <Pen d={circ(0, 0, 120, 0.18, 12)} w={7} c={C.ink} />
      <Pen d={circ(-40, -20, 24, 0.2, 3) + circ(45, 30, 18, 0.2, 6)} w={4} c={C.ink} />
      <Hand x={0} y={200} text="squeezed into" size={40} a={1} />
    </g>
    <Diver x={600} y={1240} s={1.15} t={t} mood={hit > 0 ? 'hurt' : 'shock'} shake={hit} />
    {rings > 0 && [0, 1, 2].map((i) => { const k = clamp(rings * 1.4 - i * 0.25); return k > 0 ? <path key={i} d={circ(600, 1150, 40 + k * 260, 0.06, i + 20)} fill="none" stroke={i % 2 ? C.red : C.pen} strokeWidth={10 * (1 - k) + 2} opacity={1 - k * 0.8} /> : null; })}
    <BH x={600} y={1200} r={16} t={t} />
    <g transform={`translate(300,${1460 - 0}) scale(${pop(t, s(2))})`} opacity={hit > 0 ? 1 : 0}>
      <rect x={-200} y={-50} width={140} height={60} rx={12} fill="#c8a24a" />
      <path d="M-60,-50 L20,-50 Q70,-20 20,10 L-60,10 Z" fill="#b07a2e" />
      <Pen d="M-200,-50 h140 M-200,10 h140" w={5} c={C.ink} />
    </g>
    <Sticky x={820} y={1430} w={330} h={140} text=".22 RIFLE" c={C.stickyP} a={pop(t, s(2) + 0.15)} rot={4} size={52} />
  </g>; };
const Brain: React.FC<SP> = ({ t, s }) => { const pull = ease(prog(t, s(0) + 0.6, 1.2));
  const cells = [...Array(12)].map((_, i) => ({ x: 300 + (i % 4) * 160, y: 900 + Math.floor(i / 4) * 150 }));
  return <g>
    <Page />
    <MassCard label="50x HEAVIER" tilt={14} a={pop(t, 0.05)} c={C.stickyP} />
    {/* brain outline */}
    <Pen d="M250,1160 C160,1000 220,780 420,760 C480,660 680,660 740,760 C900,760 960,960 880,1080 C900,1220 760,1300 640,1260 C560,1330 380,1320 340,1240 C260,1250 230,1200 250,1160 Z" w={10} c={C.hiP} fill="rgba(255,180,217,0.35)" />
    <Pen d="M560,760 C520,860 600,920 560,1020 C520,1120 600,1180 560,1270" w={6} c={C.penL} />
    {cells.map((c, i) => { const dx = (c.x - 560) * pull * 0.35, dy = (c.y - 1050) * pull * 0.25; const st = 1 + pull * 0.6;
      return <g key={i} transform={`translate(${c.x + dx},${c.y + dy})`}>
        <ellipse cx={0} cy={0} rx={44 * st} ry={44 / st} fill="#fff" stroke={C.pen} strokeWidth={5} />
        <circle cx={0} cy={0} r={12} fill={C.pen} />
        {pull > 0.7 && <Pen d="M-20,-30 l8,20 l-10,14 l10,22" w={4} c={C.red} />}
      </g>; })}
    <BH x={560} y={1050} r={16} t={t} />
    <Hand x={250} y={720} text="pulled apart" size={56} a={prog(t, s(0) + 1, 0.4)} rot={-5} c={C.red} />
  </g>; };
const Rare: React.FC<SP> = ({ t, s }) => <g>
  <Page />
  <Hand x={180} y={560} text="M = 1.4 × 10¹⁴ kg" size={64} anchor="start" a={prog(t, 0.1, 0.4)} />
  <Hand x={180} y={680} text="r ≈ 2 × 10⁻¹³ m" size={64} anchor="start" a={prog(t, 0.5, 0.4)} />
  <Hand x={180} y={800} text="how many near you?" size={58} anchor="start" a={prog(t, s(1), 0.4)} />
  <Hi x={170} y={850} w={520} h={110} a={prog(t, s(1) + 0.5, 0.4)} />
  <Hand x={200} y={930} text="≈ 0" size={96} anchor="start" a={prog(t, s(1) + 0.5, 0.3)} c={C.red} />
  <Pen d="M140,860 h560" w={8} c={C.ink} draw={prog(t, s(1) + 0.3, 0.3)} len={600} />
  <Diver x={800} y={1290} s={1} t={t} mood="ok" arms={0.3} />
  <Sticky x={780} y={440} w={340} h={180} text="RELAX" sub="never happens" c={C.stickyG} a={pop(t, 0.2)} rot={6} size={64} />
</g>;
const End: React.FC<SP> = ({ t, s }) => { const loop = prog(t, s(1) + 0.8, 0.4);
  return <g>
    {loop < 1 && <g opacity={1 - loop}>
      <Page />
      <Sticky x={310} y={760} w={380} h={260} text="A" sub="the bullet" c={C.sticky} a={pop(t, 0.15)} rot={-5} size={110} />
      <Sticky x={780} y={760} w={380} h={260} text="B" sub="the brain" c={C.stickyP} a={pop(t, 0.45)} rot={5} size={110} />
      <Diver x={540} y={1320} s={1} t={t} mood="think" />
      <Hand x={540} y={1000} text="which one?" size={60} a={prog(t, s(1), 0.3)} /></g>}
    {loop > 0 && <g opacity={loop}><HookArt t={t} slam={0} dot={0} zoom={0} label={0} /></g>}
  </g>; };

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, light: Light, shot: Shot, brain: Brain, rare: Rare, end: End };
// PAGE TURN: the new page slides in from the right under a curled page edge with a soft shadow
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; idx: number }> = ({ comp: Comp, s, dur, first, idx }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.45)); const ex = lerp(W + 200, -200, k);
  const clip = `M${ex},0 L${W + 10},0 L${W + 10},${H} L${ex - 160},${H} Z`;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><clipPath id={`pt${idx}`}><path d={clip} /></clipPath>
      <linearGradient id={`curl${idx}`} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity="0.25" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient></defs>
    <g clipPath={k < 1 ? `url(#pt${idx})` : undefined}><Comp t={t} s={s} dur={dur} /></g>
    {k < 1 && <g>
      <path d={`M${ex},0 L${ex + 120},0 L${ex - 40},${H} L${ex - 160},${H} Z`} fill={`url(#curl${idx})`} />
      <path d={`M${ex},0 L${ex - 160},${H} L${ex - 230},${H} Q${ex - 110},${H * 0.5} ${ex - 40},0 Z`} fill="#efeadb" stroke={C.grid} strokeWidth={3} />
    </g>}
  </svg></AbsoluteFill>;
};

export const PbhShort: React.FC<PbhShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.paper }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.45 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} idx={i} /></Sequence>; })}
    <Captions words={words} hot={/\d|HUNDRED|TRILLION|KILOS|BLACK|HOLE|ATOM|ASTEROID|RIFLE|BULLET|FIFTY|BRAIN|CELLS|RARE|NEVER|NOTHING|LIGHTER|HEAVIER/i} accent={C.hi} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art: the hook moment, bigger hero (BIG HERO frame added by thumb_hero.js)
export const PbhShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Page />
  <Hi x={120} y={1460} w={860} h={70} a={1} c={C.hiP} />
  <Diver x={540} y={1330} s={1.55} t={0.3} mood="shock" />
  <BH x={540} y={1300} r={30} t={0.2} streak={480} />
  <g transform="translate(540,760) scale(1.15)">
    <path d="M-230,-60 L230,-60 L270,150 L-270,150 Z" fill={C.ink} opacity={0.92} />
    <Pen d="M-110,-60 Q-110,-170 0,-170 Q110,-170 110,-60" w={22} c={C.ink} />
  </g>
</svg></AbsoluteFill>;
