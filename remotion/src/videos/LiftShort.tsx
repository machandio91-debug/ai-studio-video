// Short #31: Can One Jump Save You in a Falling Elevator? – ART DECO 1945 look (original, genre only).
// Black + gold line fans, teal shaft, cream figures. HUD: the half-round floor dial above an elevator door.
// Transition = ELEVATOR DOORS (two gold doors slide apart). Structure: myth fix. No SVG filters.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { CtaButton } from '../components/CtaButton';
import { Timeline, toWords } from '../timeline';

export type LiftShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { ink: '#0b0f14', night: '#101a22', teal: '#0f4a4f', teal2: '#17686b', gold: '#f2b632', pale: '#ffe39a', brass: '#a8741a', cream: '#fff3d6', red: '#e8412f',
  green: '#57c785', skin: '#f0b98d', hair: '#3a2118', shirt: '#2f9fb5', pants: '#28324a', shoe: '#e8412f', steel: '#8fa3a8' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const pop = (t: number, a: number, d = 0.3) => (t < a ? 0 : back(prog(t, a, d)));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const shake = (t: number, a: number, amp = 26, d = 0.5) => { const k = t < a ? 0 : 1 - prog(t, a, d); return { x: Math.sin(t * 95) * amp * k, y: Math.cos(t * 81) * amp * k }; };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };

// ---------- deco primitives ----------
const Fan: React.FC<{ x: number; y: number; r: number; n?: number; a0?: number; a1?: number; c?: string; w?: number; o?: number }> = ({ x, y, r, n = 18, a0 = 180, a1 = 360, c = C.gold, w = 5, o = 0.35 }) =>
  <g opacity={o}>{[...Array(n + 1)].map((_, i) => { const a = lerp(a0, a1, i / n) * Math.PI / 180; return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * r} y2={y + Math.sin(a) * r} stroke={c} strokeWidth={w} />; })}</g>;
const Big: React.FC<{ x: number; y: number; text: string; size: number; c?: string; a?: number; rot?: number }> = ({ x, y, text, size, c = C.gold, a = 1, rot = 0 }) => a <= 0 ? null :
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`} fontFamily={FONT} fontWeight={900} fontSize={size} textAnchor="middle">
    <text fill={c} stroke={C.ink} strokeWidth={size * 0.17} strokeLinejoin="round" paintOrder="stroke">{text}</text></g>;
const Tag: React.FC<{ x: number; y: number; text: string; size?: number; c?: string; ink?: string; a?: number; rot?: number }> = ({ x, y, text, size = 50, c = C.gold, ink = C.ink, a = 1, rot = 0 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.7 + 60, h = size * 1.7;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <path d={`M${-w / 2 - 22},0 L${-w / 2},${-h / 2} H${w / 2} L${w / 2 + 22},0 L${w / 2},${h / 2} H${-w / 2} Z`} fill={c} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    <text y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={ink} textAnchor="middle">{text}</text></g>;
};
// half-round floor dial
const Dial: React.FC<{ v: number; max?: number; y?: number; s?: number; x?: number }> = ({ v, max = 10, y = 330, s = 1, x = 540 }) => { const a = lerp(180, 360, clamp(v / max));
  return <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-190,0 A190,190 0 0,1 190,0 Z" fill={C.ink} stroke={C.gold} strokeWidth={12} />
    <Fan x={0} y={0} r={176} n={20} o={0.45} w={4} />
    {[0, 0.25, 0.5, 0.75, 1].map((k) => { const q = (180 + 180 * k) * Math.PI / 180; return <circle key={k} cx={Math.cos(q) * 150} cy={Math.sin(q) * 150} r={12} fill={C.pale} />; })}
    <g transform={`rotate(${a})`}><path d="M0,-13 L158,0 L0,13 Z" fill={C.red} stroke={C.ink} strokeWidth={4} /></g><circle r={24} fill={C.gold} stroke={C.ink} strokeWidth={6} /></g>;
};
// shaft walls rushing up
const Shaft: React.FC<{ scroll: number; streak?: number }> = ({ scroll, streak = 1 }) => { const step = 720; const o = ((scroll % step) + step) % step;
  return <g><rect width={W} height={H} fill={C.teal} />
    {[-1, 0, 1, 2, 3].map((i) => { const y = i * step - o; return <g key={i} transform={`translate(0,${y})`}>
      <rect x={0} y={0} width={W} height={70} fill={C.ink} /><rect x={0} y={10} width={W} height={10} fill={C.gold} /><rect x={0} y={50} width={W} height={6} fill={C.brass} />
      <Fan x={95} y={600} r={300} n={8} a0={235} a1={305} o={0.4} /><Fan x={985} y={600} r={300} n={8} a0={235} a1={305} o={0.4} /></g>; })}
    <rect x={186} width={26} height={H} fill={C.steel} stroke={C.ink} strokeWidth={6} /><rect x={868} width={26} height={H} fill={C.steel} stroke={C.ink} strokeWidth={6} />
    {streak > 0 && [...Array(16)].map((_, i) => { const x = [60, 130, 250, 830, 950, 1020][i % 6] + rnd(i) * 40, L = 260 + rnd(i + 9) * 320, y = H + 400 - ((scroll * 1.6 + rnd(i + 30) * 2700) % 2900); return <line key={i} x1={x} y1={y} x2={x} y2={y + L} stroke={C.pale} strokeWidth={9} strokeLinecap="round" opacity={0.5 * streak} />; })}
  </g>; };
// the car: cutaway, open front. origin = centre of floor
const CW = 600, CH = 780;
const Car: React.FC<{ children?: React.ReactNode; dent?: number; crack?: number; w?: number }> = ({ children, dent = 0, crack = 0, w = CW }) => { const a = w / 2; return <g>
  <path d={`M${-a - 30},${-CH - 30} L0,${-CH - 110 - dent * 40} L${a + 30},${-CH - 30} Z`} fill={C.gold} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
  <rect x={-a} y={-CH} width={w} height={CH} fill="#3a1d23" />
  <Fan x={0} y={0} r={CH * 0.96} n={16} o={0.28} c={C.gold} />
  {children}
  <path d={`M${-a - 24},${-CH - 34} H${a + 24} V${-CH} H${dent * 120} Q0,${-CH - dent * 60} ${-dent * 120},${-CH} H${-a - 24} Z`} fill={C.gold} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />
  <rect x={-a - 24} y={-CH} width={30} height={CH} fill={C.gold} stroke={C.ink} strokeWidth={8} /><rect x={a - 6} y={-CH} width={30} height={CH} fill={C.gold} stroke={C.ink} strokeWidth={8} />
  <rect x={-a - 34} y={0} width={w + 68} height={44} fill={C.gold} stroke={C.ink} strokeWidth={9} />
  {crack > 0 && <path d={`M${-a},22 l70,-14 l40,20 l80,-24 l60,26 l90,-20 l70,16 l80,-18`} fill="none" stroke={C.ink} strokeWidth={9 * crack} />}
</g>; };
const Cable: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => <g>
  {[-40, 0, 40].map((o, i) => <path key={o} d={`M${x + o * 0.5},${y} q${-60 + o + Math.sin(t * 14 + i) * 50},-90 ${o + Math.sin(t * 11 + i * 2) * 70},-170`} fill="none" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />)}
  {[-40, 0, 40].map((o, i) => <path key={'g' + o} d={`M${x + o * 0.5},${y} q${-60 + o + Math.sin(t * 14 + i) * 50},-90 ${o + Math.sin(t * 11 + i * 2) * 70},-170`} fill="none" stroke={C.pale} strokeWidth={11} strokeDasharray="16 7" strokeLinecap="round" />)}
</g>;

// ---------- figure. angles in degrees from straight down, + = to the right ----------
type Pose = [number, number, number, number, number, number, number, number]; // armL up/low, armR up/low, legL up/low, legR up/low
const P: Record<string, Pose> = {
  stand: [-14, -8, 14, 8, -5, -3, 5, 3], panic: [-128, -165, 128, 165, -30, 18, 34, -14], float: [-105, -140, 100, 150, -38, 40, 22, 78], crouch: [-50, 25, 50, -25, -62, 48, 62, -48],
  jump: [-165, -175, 165, 175, -8, 6, 8, -6], bonk: [-95, -20, 95, 20, -46, 30, 46, -30], splat: [-100, -70, 100, 70, -80, -60, 80, 60], flat: [-12, -4, 12, 4, -6, -3, 6, 3], walkA: [-30, 20, 34, 60, -34, 4, 46, -8], walkB: [34, 60, -30, 20, 46, -8, -34, 4] };
const mix = (a: Pose, b: Pose, k: number) => a.map((v, i) => lerp(v, b[i], k)) as Pose;
const seg = (x: number, y: number, a: number, L: number) => ({ x: x + Math.sin(a * Math.PI / 180) * L, y: y + Math.cos(a * Math.PI / 180) * L });
const Limb: React.FC<{ x: number; y: number; a: number; b: number; L: number; w: number; c: string; end: string; foot?: number }> = ({ x, y, a, b, L, w, c, end, foot }) => { const p = seg(x, y, a, L), q = seg(p.x, p.y, b, L); const d = `M${x},${y} L${p.x},${p.y} L${q.x},${q.y}`;
  return <g><path d={d} fill="none" stroke={C.ink} strokeWidth={w + 14} strokeLinecap="round" strokeLinejoin="round" />
    {foot !== undefined ? <g transform={`translate(${q.x},${q.y}) rotate(${-b})`}><path d={`M${foot * -20},-14 h${foot * 44} q${foot * 30},4 ${foot * 30},34 h${foot * -74} Z`} fill={end} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" /></g> : null}
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
    {foot === undefined && <circle cx={q.x + Math.sin(b * Math.PI / 180) * 16} cy={q.y + Math.cos(b * Math.PI / 180) * 16} r={w * 0.62} fill={end} stroke={C.ink} strokeWidth={7} />}</g>; };
type Mood = 'shock' | 'ok' | 'dizzy' | 'plan' | 'calm';
const Fig: React.FC<{ x: number; y: number; s?: number; rot?: number; pose: Pose; mood?: Mood; t?: number; her?: boolean; sq?: number }> = ({ x, y, s = 1, rot = 0, pose, mood = 'shock', t = 0, her = false, sq = 1 }) => {
  const top = her ? '#8c2f39' : C.shirt, leg = her ? '#8c2f39' : C.pants, sh = her ? C.gold : C.shoe; const eye = mood === 'shock';
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s},${s * sq})`}>
    <Limb x={-26} y={-6} a={pose[4]} b={pose[5]} L={104} w={46} c={her ? C.skin : leg} end={sh} foot={-1} /><Limb x={26} y={-6} a={pose[6]} b={pose[7]} L={104} w={46} c={her ? C.skin : leg} end={sh} foot={1} />
    {her && <path d="M-60,-40 L60,-40 L88,90 H-88 Z" fill={leg} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />}
    <Limb x={-54} y={-142} a={pose[0]} b={pose[1]} L={80} w={38} c={top} end={C.skin} /><Limb x={54} y={-142} a={pose[2]} b={pose[3]} L={80} w={38} c={top} end={C.skin} />
    <path d="M-72,-168 Q0,-186 72,-168 L58,6 H-58 Z" fill={top} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
    {her ? <g><path d="M0,-172 V0" stroke={C.gold} strokeWidth={6} /><circle cx={-20} cy={-110} r={8} fill={C.gold} /><circle cx={20} cy={-110} r={8} fill={C.gold} /><circle cx={-20} cy={-64} r={8} fill={C.gold} /><circle cx={20} cy={-64} r={8} fill={C.gold} /></g> : <path d="M-26,-172 L0,-136 L26,-172 Z" fill={C.cream} stroke={C.ink} strokeWidth={6} />}
    {her && <path d="M-76,-250 Q-92,-160 -56,-176 L-50,-250 Z M76,-250 Q92,-160 56,-176 L50,-250 Z" fill={C.hair} stroke={C.ink} strokeWidth={7} />}
    <circle cx={0} cy={-242} r={74} fill={C.skin} stroke={C.ink} strokeWidth={8} />
    <path d={`M-76,-250 Q-84,-336 ${eye ? -20 : 0},-${eye ? 346 : 330} Q84,-342 76,-250 Q50,-292 6,-288 Q-44,-290 -76,-250 Z`} fill={C.hair} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
    {her && <path d="M-62,-306 L-48,-352 H48 L62,-306 Z" fill={C.red} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />}
    {mood === 'dizzy' ? <path d="M-42,-252 l26,26 m0,-26 l-26,26 M16,-252 l26,26 m0,-26 l-26,26" stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
      : mood === 'calm' ? <path d="M-42,-236 q13,-14 26,0 M16,-236 q13,-14 26,0" stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />
      : [-28, 28].map((ex) => <g key={ex}><circle cx={ex} cy={-240} r={eye ? 23 : 17} fill="#fff" stroke={C.ink} strokeWidth={5} /><circle cx={ex + (eye ? Math.sin(t * 6) * 4 : 4)} cy={eye ? -238 : -242} r={eye ? 8 : 9} fill={C.ink} /></g>)}
    {mood === 'shock' ? <ellipse cx={0} cy={-196} rx={16} ry={20} fill={C.ink} /> : mood === 'dizzy' ? <path d="M-24,-196 q8,-12 16,0 t16,0 t16,0" stroke={C.ink} strokeWidth={7} fill="none" /> : <path d={mood === 'plan' ? 'M-18,-198 q22,10 36,-8' : 'M-20,-204 q20,22 40,0'} stroke={C.ink} strokeWidth={8} fill="none" strokeLinecap="round" />}
  </g>; };
const Cup: React.FC<{ x: number; y: number; rot: number; t: number }> = ({ x, y, rot, t }) => <g transform={`translate(${x},${y}) rotate(${rot})`}>
  <path d="M-34,-40 H34 L26,44 H-26 Z" fill={C.cream} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" /><rect x={-32} y={-14} width={64} height={28} fill={C.red} />
  {[0, 1, 2, 3].map((i) => <circle key={i} cx={-30 + i * 24 + Math.sin(t * 3 + i) * 8} cy={-78 - i * 22 - Math.cos(t * 2 + i) * 10} r={15 - i * 2} fill="#8a5428" stroke={C.ink} strokeWidth={5} />)}</g>;
const Burst: React.FC<{ x: number; y: number; r: number; a: number; c?: string; n?: number }> = ({ x, y, r, a, c = C.pale, n = 12 }) => a <= 0 ? null : <path transform={`translate(${x},${y}) scale(${a})`} fill={c} stroke={C.ink} strokeWidth={9} strokeLinejoin="round"
  d={[...Array(n * 2)].map((_, i) => { const q = i / (n * 2) * Math.PI * 2, R = i % 2 ? r * 0.58 : r * (0.88 + 0.2 * rnd(i)); return `${i ? 'L' : 'M'}${Math.cos(q) * R},${Math.sin(q) * R}`; }).join(' ') + ' Z'} />;
const Arrow: React.FC<{ x: number; y1: number; y2: number; k: number; c: string; w?: number }> = ({ x, y1, y2, k, c, w = 60 }) => { if (k <= 0.03) return null; const y = lerp(y1, y2, k), d = Math.sign(y2 - y1);
  return <path d={`M${x - w / 2},${y1} V${y - d * w * 0.9} H${x - w} L${x},${y + d * w * 0.2} L${x + w},${y - d * w * 0.9} H${x + w / 2} V${y1} Z`} fill={c} stroke={C.ink} strokeWidth={9} strokeLinejoin="round" />; };

// ---------- scenes ----------
const FLOOR = 1430;
const Hook: React.FC<SP> = ({ t, s }) => { const f = ease(prog(t, s(2) - 0.35, 0.7)); const secs = t < s(1) ? 2.5 : lerp(2.5, 0.9, prog(t, s(1), s(2) - s(1)));
  const lift = 40 + 50 * clamp(t / 1.5) + f * 60; const j = Math.sin(t * 40) * 5;
  return <g><Shaft scroll={t * 2600 + 300} />
    <g transform={`translate(${540 + j},${FLOOR}) rotate(${-5 + Math.sin(t * 3) * 2.5})`}>
      <Cable x={0} y={-CH - 90} t={t} />
      <Car><Cup x={190} y={-430 - lift * 1.6} rot={24 + t * 40} t={t} />
        <Fig x={-30} y={-245 - lift} s={1.14} rot={-8 + Math.sin(t * 2.2) * 5 - f * 14} pose={mix(mix(P.panic, P.float, f), P.panic, 0.25 + 0.25 * Math.sin(t * 13))} t={t} mood="shock" /></Car>
    </g>
    {[...Array(9)].map((_, i) => { const k = (t * 1.7 + rnd(i)) % 1; return <circle key={i} cx={540 + (rnd(i + 3) - 0.5) * 420} cy={560 - k * 340} r={10 * (1 - k)} fill={C.gold} />; })}
    {f < 0.5 ? <Big x={540} y={405} text={`${secs.toFixed(1)} s`} size={250} c={C.pale} a={1 + 0.06 * Math.sin(clamp(t * 5) * Math.PI)} /> : <Big x={540} y={405} text="0 KG" size={270} c={C.red} a={pop(t, s(2) - 0.05)} />}
  </g>; };
const Ceil: React.FC<SP> = ({ t, s }) => { const go = s(1) - 0.05; const k = prog(t, go, 0.42); const hitT = go + 0.42; const y = lerp(-140, -CH + 330, k); const sh = shake(t, hitT); const on = t >= hitT;
  return <g><Shaft scroll={t * 2900 + 900} />
    <g transform={`translate(${540 + sh.x},${FLOOR + sh.y}) rotate(${3})`}><Cable x={0} y={-CH - 90} t={t} />
      <Car dent={on ? 1 : 0}>
        {on && <Burst x={0} y={-CH + 60} r={250} a={pop(t, hitT, 0.18)} c={C.pale} />}
        <Fig x={0} y={y} s={1.0} sq={on ? 0.86 + 0.14 * prog(t, hitT, 0.25) : 1} rot={on ? Math.sin(t * 5) * 6 : 0} pose={t < go ? P.crouch : mix(mix(P.crouch, P.jump, clamp(k * 3)), P.bonk, prog(t, hitT, 0.15))} t={t} mood={on ? 'dizzy' : 'plan'} />
      </Car></g>
    {!on ? <Big x={540} y={405} text="JUMP?" size={220} a={pop(t, 0.05)} /> : <Big x={540} y={405} text="BONK!" size={260} c={C.red} a={pop(t, hitT, 0.2)} rot={-6} />}
  </g>; };
// building in section: 10 storeys, small car falls
const Speed: React.FC<SP> = ({ t, s }) => { const b = s(1), c = s(2);
  if (t < b - 0.05) { const k = ease(prog(t, 0.05, b - 0.3)); const mx = lerp(170, 850, k); return <g><Shaft scroll={t * 2900 + 200} streak={0.5} />
    <Fig x={540} y={980} s={1.25} pose={mix(P.crouch, P.stand, 0.3 + 0.2 * Math.sin(t * 20))} mood="plan" t={t} />
    <rect x={130} y={330} width={820} height={130} rx={20} fill={C.ink} stroke={C.gold} strokeWidth={12} /><rect x={760} y={346} width={174} height={98} rx={10} fill={C.green} />
    <text x={847} y={412} fontFamily={FONT} fontWeight={900} fontSize={50} fill={C.ink} textAnchor="middle">NOW</text><path d={`M${mx - 40},300 h80 l-40,60 Z M${mx - 8},350 h16 v110 h-16 Z`} fill={C.red} stroke={C.ink} strokeWidth={6} /></g>; }
  if (t < c - 0.05) { const g = t - b, k = clamp(g / (c - b - 0.35)); const fall = k * k; const v = Math.round(87 * k); const fh = 108, y0 = 510;
    return <g><rect width={W} height={H} fill={C.night} /><Fan x={540} y={1700} r={1700} n={26} o={0.16} />
      {[...Array(10)].map((_, i) => <g key={i}><rect x={90} y={y0 + i * fh - 70} width={430} height={fh} fill={i % 2 ? C.teal : C.teal2} stroke={C.ink} strokeWidth={6} />
        {[0, 1].map((q) => <rect key={q} x={118 + q * 70} y={y0 + i * fh - 50} width={46} height={64} fill={rnd(i * 3 + q) > 0.35 ? C.pale : C.ink} />)}
        <text x={478} y={y0 + i * fh + 4} fontFamily={FONT} fontWeight={900} fontSize={46} fill={C.cream} textAnchor="end">{10 - i}</text></g>)}
      <rect x={270} y={y0 - 70} width={120} height={fh * 10} fill={C.ink} /><path d={`M60,${y0 - 70} L305,${y0 - 150} L550,${y0 - 70} Z`} fill={C.gold} stroke={C.ink} strokeWidth={8} />
      {[0, 1, 2].map((i) => <line key={i} x1={300 + i * 30} x2={300 + i * 30} y1={Math.max(y0 - 60, y0 - 60 + fall * 972 - 90 - k * 260)} y2={y0 - 66 + fall * 972} stroke={C.pale} strokeWidth={7} opacity={0.6} />)}
      <g transform={`translate(330,${y0 - 58 + fall * 972})`}><rect x={-48} y={0} width={96} height={88} fill={C.gold} stroke={C.red} strokeWidth={8} /><circle cx={0} cy={34} r={16} fill={C.skin} /><rect x={-15} y={50} width={30} height={32} fill={C.shirt} /></g>
      <Big x={790} y={780} text={`${v}`} size={300} c={k > 0.95 ? C.red : C.gold} a={k > 0.95 ? 1 + 0.12 * Math.sin(prog(g, c - b - 0.4, 0.3) * Math.PI) : 1} /><Tag x={790} y={870} text="KM/H" size={72} />
      <Dial v={10 * (1 - fall)} x={790} y={1220} s={1.0} /></g>; }
  const g = t - c; return <g><Shaft scroll={t * 2900} />
    <Arrow x={270} y1={560} y2={1400} k={prog(g, 0, 0.25)} c={C.red} w={130} /><Arrow x={800} y1={1330} y2={1190} k={prog(g, 0.5, 0.2)} c={C.green} w={74} />
    <Big x={270} y={500} text="87" size={270} c={C.red} a={pop(g, 0)} /><Big x={800} y={500} text="− 9" size={230} c={C.green} a={pop(g, 0.65)} />
    <Fig x={800} y={900 - 60 * Math.sin(clamp(g / 1.3) * Math.PI)} s={1.0} pose={mix(P.crouch, P.jump, prog(g, 0.1, 0.25))} mood="shock" t={t} /></g>; };
const Hit: React.FC<SP> = ({ t }) => { const d = 0.16, on = t > d; const sh = shake(t, d, 44, 0.8); const y = lerp(300, 1400, prog(t, 0, d));
  return <g><Shaft scroll={0} streak={0} /><g transform={`translate(${sh.x},${sh.y})`}>
    {on && <Burst x={540} y={1400} r={620} a={pop(t, d, 0.2)} c={C.red} n={16} />}
    <rect x={0} y={1440} width={W} height={500} fill={C.ink} /><rect x={0} y={1440} width={W} height={12} fill={C.gold} />
    <g transform={`translate(540,${y}) scale(1,${on ? 0.9 : 1})`}><Car crack={on ? 1 : 0}><Fig x={0} y={on ? -70 : -250} s={1.0} sq={on ? 0.72 : 1} pose={on ? P.splat : P.jump} mood={on ? 'dizzy' : 'shock'} t={t} />
      {on && [0, 1, 2, 3, 4].map((i) => { const a = t * 4 + i * 1.257; return <Burst key={i} x={Math.cos(a) * 150} y={-360 + Math.sin(a) * 34} r={30} a={1} n={5} c={C.gold} />; })}</Car></g>
    {on && [...Array(14)].map((_, i) => { const g = t - d, vx = (rnd(i) - 0.5) * 1500, vy = -900 - rnd(i + 5) * 700; return <rect key={i} x={540 + vx * g} y={1380 + vy * g + 1700 * g * g} width={26} height={26} fill={i % 2 ? C.gold : C.steel} stroke={C.ink} strokeWidth={5} transform={`rotate(${g * 500 + i * 40} ${553 + vx * g} ${1393 + vy * g + 1700 * g * g})`} />; })}
    <Big x={540} y={430} text="78 KM/H" size={195} c={C.pale} a={on ? pop(t, d, 0.2) : 0} /></g></g>; };
const Flat: React.FC<SP> = ({ t, s }) => { const k = ease(prog(t, s(1) - 0.2, 0.4)); const u = t - s(1);
  return <g><Shaft scroll={t * 2600} streak={0.6} /><g transform={`translate(540,1330)`}><Car w={760}>
    <Fig x={lerp(0, 55, k)} y={lerp(-225, -88, k)} s={0.98} rot={lerp(0, -90, k)} pose={mix(P.stand, P.flat, k)} mood={k > 0.5 ? 'calm' : 'shock'} t={t} /></Car>
    {k < 0.3 ? <Arrow x={0} y1={240} y2={70} k={pop(t, 0.25, 0.3)} c={C.red} w={100} /> : [-300, -200, -100, 0, 100, 200, 300].map((x, i) => <Arrow key={x} x={x} y1={150} y2={62} k={prog(u, 0.1 + i * 0.05, 0.2)} c={C.green} w={42} />)}</g>
    <Big x={540} y={385} text={k > 0.5 ? 'LIE FLAT' : 'BEST BET?'} size={k > 0.5 ? 200 : 160} c={k > 0.5 ? C.green : C.gold} a={k > 0.5 ? pop(t, s(1)) : pop(t, 0.05)} />
    <Tag x={540} y={810} text="REAL ELEVATORS HAVE BRAKES" size={38} a={pop(t, s(1) + 0.75)} />
  </g>; };
// stepped deco tower (own simple drawing)
const Tower: React.FC<{ x: number; base: number; lights?: boolean }> = ({ x, base }) => <g transform={`translate(${x},${base})`}>
  <path d="M-8,-1180 h16 v110 h-16 Z M-46,-1080 h92 l14,80 h-120 Z M-120,-1000 h240 v1000 h-240 Z M-190,-560 h380 v560 h-380 Z M-260,-250 h520 v250 h-520 Z" fill={C.brass} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
  {[-96, -48, 0, 48, 96].map((q) => <line key={q} x1={q} x2={q} y1={-980} y2={-20} stroke={C.gold} strokeWidth={14} />)}{[-160, 160].map((q) => <line key={q} x1={q} x2={q} y1={-540} y2={-20} stroke={C.gold} strokeWidth={14} />)}{[-230, 230].map((q) => <line key={q} x1={q} x2={q} y1={-230} y2={-20} stroke={C.gold} strokeWidth={14} />)}
</g>;
const Plane: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => <g transform={`translate(${x},${y}) scale(${s})`} stroke={C.ink} strokeWidth={8} strokeLinejoin="round">
  <path d="M-170,-70 L-120,-70 L-90,-10 H-160 Z" fill={C.teal2} /><path d="M-180,-14 Q0,-52 150,-22 Q186,0 150,18 Q0,40 -180,8 Z" fill={C.steel} /><path d="M70,-28 q40,-30 74,4 Z" fill={C.pale} />
  <path d="M-60,4 L60,4 L20,70 H-40 Z" fill={C.teal2} /><ellipse cx={66} cy={34} rx={42} ry={20} fill={C.brass} /><path d={`M110,${34 - 54 * Math.abs(Math.sin(t * 60))} V${34 + 54 * Math.abs(Math.sin(t * 60))}`} strokeWidth={12} stroke={C.cream} /></g>;
const Real: React.FC<SP> = ({ t, s }) => { const b = s(1) - 0.05;
  if (t < b) { const h = 1.35, on = t > h; const k = prog(t, 0.1, h - 0.1); const sh = shake(t, h, 30, 0.7);
    return <g><rect width={W} height={H} fill={C.night} /><Fan x={600} y={1500} r={1900} n={30} o={0.25} /><circle cx={860} cy={650} r={110} fill={C.pale} opacity={0.9} />
      <g transform={`translate(${sh.x},${sh.y})`}><Tower x={620} base={1520} />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={i * 230 - 30} y={1330 - rnd(i) * 130} width={190} height={600} fill={C.ink} stroke={C.brass} strokeWidth={6} />)}
        {!on ? <Plane x={lerp(-160, 390, k)} y={lerp(560, 660, k)} s={1.15} t={t} /> : <g><Burst x={510} y={665} r={250} a={pop(t, h, 0.2) * (1 + 0.05 * Math.sin(t * 22))} c={C.red} n={14} /><Burst x={510} y={665} r={150} a={pop(t, h + 0.05, 0.2) * (1 + 0.09 * Math.sin(t * 27))} c={C.gold} n={12} /></g>}</g>
      <Big x={540} y={390} text="1945" size={260} a={pop(t, 0.03)} /></g>; }
  const g = t - b; const n = Math.round(lerp(75, 0, ease(prog(g, 0.75, 1.6)))); return <g><Shaft scroll={g * 3300} />
    <g transform={`translate(540,${FLOOR}) rotate(${3 + Math.sin(t * 4) * 2})`}><Cable x={0} y={-CH - 90} t={t} /><Car><Fig x={0} y={-270 - Math.sin(t * 3) * 16} s={1.0} rot={8} her pose={mix(P.panic, P.float, 0.4 + 0.3 * Math.sin(t * 9))} t={t} mood="shock" /></Car></g>
    <Big x={540} y={400} text={g < 0.7 ? '75 FLOORS' : `FLOOR ${n}`} size={g < 0.7 ? 158 : 165} c={C.pale} /></g>; };
const Coil: React.FC<{ y: number; n: number; sq: number }> = ({ y, n, sq }) => <g>{[...Array(n)].map((_, i) => { const yy = y - i * 34 * sq, rx = 250 - (i % 2) * 24; return <g key={i}><ellipse cx={540 + (i % 3 - 1) * 12} cy={yy} rx={rx} ry={34} fill="none" stroke={C.ink} strokeWidth={30} /><ellipse cx={540 + (i % 3 - 1) * 12} cy={yy} rx={rx} ry={34} fill="none" stroke={C.pale} strokeWidth={17} strokeDasharray="22 8" /></g>; })}</g>;
const Lived: React.FC<SP> = ({ t, s }) => { const w = t - s(1); const b2 = w - 1.45; const bounce = Math.exp(-t * 1.1) * Math.sin(t * 11) + (b2 > 0 ? Math.exp(-b2 * 1.6) * Math.sin(b2 * 12) : 0); const sq = 1 + bounce * 0.22; const n = 7; const top = 1420 - (n - 1) * 34 * sq - 40;
  return <g><Shaft scroll={0} streak={0} /><rect x={0} y={1450} width={W} height={480} fill={C.ink} /><rect x={0} y={1450} width={W} height={12} fill={C.gold} />
    <Coil y={1420} n={n} sq={sq} />
    <g transform={`translate(540,${top}) rotate(${-3 + bounce * 3}) scale(0.86)`}><Car crack={1}><Fig x={0} y={-218} s={1.0} her pose={mix(P.stand, P.crouch, 0.25)} mood="plan" t={t} /></Car></g>
    <Tag x={530} y={600} text="HURT, BUT ALIVE" size={44} a={pop(t, 0.95)} rot={-3} />
    {w > 0 && [0, 1].map((i) => <Arrow key={i} x={i ? 960 : 120} y1={1400} y2={1130} k={prog(w, 0.5, 0.35)} c={C.green} w={70} />)}
    <Big x={540} y={330} text="SHE LIVED" size={165} c={C.green} a={pop(t, 0.02)} /></g>; };
const Cta: React.FC<SP> = ({ t }) => { const k = t * 0.55; const st = 130, sh = 96; const step = (t * 4) % 2 < 1; const px = 190 + k * 420, py = 1010 - k * 420 * sh / st;
  return <g><rect width={W} height={H} fill={C.teal} /><Fan x={540} y={1500} r={1800} n={30} o={0.22} />
    <g><rect x={640} y={330} width={330} height={0} /></g>
    {[...Array(10)].map((_, i) => <g key={i}><rect x={-40 + i * st} y={1290 - i * sh} width={W} height={1000} fill={i % 2 ? '#3a1d23' : '#4a262d'} /><rect x={-40 + i * st} y={1290 - i * sh} width={st + 14} height={20} fill={C.gold} stroke={C.ink} strokeWidth={5} /></g>)}
    <Fig x={px} y={py - 40 - Math.abs(Math.sin(t * 12)) * 16} s={0.95} rot={6} pose={mix(P.walkA, P.walkB, 0.5 + 0.5 * Math.sin(t * 12))} mood="ok" t={t} />
    <Big x={540} y={330} text="STAIRS" size={190} a={pop(t, 0.6)} /></g>; };

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, ceil: Ceil, speed: Speed, hit: Hit, flat: Flat, real: Real, lived: Lived, cta: Cta };
const CUT = new Set(['hit']); // straight cut: the crash must land on the word
const Door: React.FC<{ side: 1 | -1; k: number }> = ({ side, k }) => <g transform={`translate(${side > 0 ? 540 + k * 560 : -k * 560},0)`}>
  <rect width={540} height={H} fill={C.gold} stroke={C.ink} strokeWidth={12} /><rect x={50} y={90} width={440} height={H - 180} fill="none" stroke={C.brass} strokeWidth={14} />
  <Fan x={side > 0 ? 0 : 540} y={960} r={900} n={14} a0={side > 0 ? -90 : 90} a1={side > 0 ? 90 : 270} c={C.ink} o={0.5} w={7} /></g>;
const SceneView: React.FC<{ comp: React.FC<SP>; id: string; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, id, s, dur, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps; const k = first || CUT.has(id) ? 1 : ease(prog(t, 0, 0.3));
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}><Comp t={t} s={s} dur={dur} />{k < 1 && <g><Door side={-1} k={k} /><Door side={1} k={k} /></g>}</svg></AbsoluteFill>;
};

export const LiftShort: React.FC<LiftShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline); const cta = timeline.find((x) => x.key === 'cta');
  return <AbsoluteFill style={{ background: C.ink }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur); const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? fps : 1)} name={sc.title}>
        <SceneView comp={Comp} id={sc.key} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|FALLING|HALF|SECONDS|NOTHING|JUMP|CEILING|TEN|EIGHTY|NINE|SEVENTY|HIT|FLAT|BOMBER|FIVE|LIVED|CABLES|SPRING|STAIRS/i} accent={C.gold} bottom={300} size={88} />
    {cta && <CtaButton kind="subscribe" name="@explainerwithmr" at={cta.start + 0.05} top={1200} />}
  </AbsoluteFill>;
};

// cover art: you, huge, floating in the falling car (text added by thumb_hero.js)
export const LiftShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Shaft scroll={420} /><g transform="translate(540,1790) rotate(-7) scale(1.42)"><Cable x={0} y={-CH - 90} t={0.4} /><Car><Cup x={200} y={-560} rot={34} t={0.3} /><Fig x={-20} y={-330} s={1.28} rot={-10} pose={P.panic} t={0.1} mood="shock" /></Car></g>
</svg></AbsoluteFill>;
