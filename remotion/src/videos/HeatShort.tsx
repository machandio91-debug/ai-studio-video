// Short #29: How Hot Can Air Get Before It Kills You? – RETRO KITCHEN RECIPE CARD look (original, genre only).
// Red gingham tablecloth, a cream index card with blue rule lines and a red header line, rubber-stamp labels (red outline, tilted),
// our bubble diver in flat kitchen colours. HUD: an enamel OVEN DIAL (0–500 °C) top right whose pointer turns to the air temperature,
// plus a WET / DRY humidity tag. Transition = CARD FLIP (the next index card slides up from the bottom and settles). No SVG filters.
// Loop: end → hook art. Subscribe button on the CTA line (docs/CTA.md).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { CtaButton } from '../components/CtaButton';
import { Timeline, toWords } from '../timeline';

export type HeatShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { cloth: '#d8433b', clothL: '#f3c7c0', card: '#fbf3e2', rule: '#9cc3e6', head: '#e0574f', ink: '#2b2320', stamp: '#c8322b',
  blue: '#2f6fd1', water: '#7cc4ff', sun: '#ffb627', sand: '#e9b872', venus: '#f08a24', hot: '#ff5a1f', suit: '#ffd23f', skin: '#ffd9bd',
  enamel: '#f4efe6', steel: '#9aa3ad', egg: '#fff7e8', yolk: '#ffb100', wood: '#8a5a35' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const pop = (t: number, a: number, d = 0.35) => back(prog(t, a, d));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };

// ---------- kitchen primitives ----------
const Cloth: React.FC = () => <g>
  <rect width={W} height={H} fill="#fff6f2" />
  {[...Array(14)].map((_, i) => <rect key={'v' + i} x={i * 80} y={0} width={40} height={H} fill={C.cloth} opacity={0.55} />)}
  {[...Array(25)].map((_, i) => <rect key={'h' + i} x={0} y={i * 80} width={W} height={40} fill={C.cloth} opacity={0.55} />)}
</g>;
// index card: rule lines + red header; tint for hot scenes; char = burnt edge 0..1
const Card: React.FC<{ tint?: string; char?: number; rot?: number }> = ({ tint = C.card, char = 0, rot = -1.5 }) => <g transform={`rotate(${rot} 540 980)`}>
  <rect x={70} y={250} width={940} height={1500} rx={18} fill="#000" opacity={0.18} transform="translate(14,18)" />
  <rect x={70} y={250} width={940} height={1500} rx={18} fill={tint} />
  <line x1={70} y1={400} x2={1010} y2={400} stroke={C.head} strokeWidth={5} />
  {[...Array(17)].map((_, i) => <line key={i} x1={70} y1={480 + i * 76} x2={1010} y2={480 + i * 76} stroke={C.rule} strokeWidth={3} opacity={0.8} />)}
  {char > 0 && [...Array(26)].map((_, i) => { const x = 70 + (i / 25) * 940, r = (40 + rnd(i) * 70) * char;
    return <g key={i}><circle cx={x} cy={1750} r={r} fill="#3a1d0e" opacity={0.85} /></g>; })}
</g>;
const Head: React.FC<{ text: string; a?: number }> = ({ text, a = 1 }) => a <= 0 ? null :
  <text x={110} y={370} fontFamily={FONT} fontStyle="italic" fontWeight={800} fontSize={60} fill={C.ink} opacity={clamp(a)}>{text}</text>;
// rubber stamp: red outline box, tilted, pops in
const Stamp: React.FC<{ x: number; y: number; text: string; a: number; rot?: number; size?: number; c?: string }> = ({ x, y, text, a, rot = -8, size = 120, c = C.stamp }) => a <= 0 ? null : (() => {
  const w = text.length * size * 0.66 + 70, h = size * 1.35;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${lerp(1.6, 1, clamp(a))})`} opacity={clamp(a * 1.5)}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={16} fill="none" stroke={c} strokeWidth={12} />
    <rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} rx={8} fill="none" stroke={c} strokeWidth={4} />
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={c} textAnchor="middle">{text}</text>
  </g>; })();
const Note: React.FC<{ x: number; y: number; text: string; size?: number; c?: string; a?: number; anchor?: 'start' | 'middle' | 'end' }> =
  ({ x, y, text, size = 52, c = C.blue, a = 1, anchor = 'middle' }) => a <= 0 ? null :
    <text x={x} y={y} fontFamily={FONT} fontStyle="italic" fontWeight={800} fontSize={size} fill={c} textAnchor={anchor} opacity={clamp(a)}>{text}</text>;

// HUD: enamel oven dial (0..500 °C over 270°), pointer at temp; tag WET/DRY
const Dial: React.FC<{ temp: number; tag?: string; tagC?: string; hot?: number }> = ({ temp, tag, tagC = C.blue, hot = 0 }) => {
  const ang = -135 + clamp(temp / 500) * 270;
  return <g transform="translate(850,560)">
    <circle cx={8} cy={12} r={150} fill="#000" opacity={0.2} />
    <circle r={150} fill={C.enamel} stroke={C.steel} strokeWidth={10} />
    {[0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500].map((v) => { const a = (-135 + (v / 500) * 270 - 90) * Math.PI / 180;
      return <line key={v} x1={Math.cos(a) * 118} y1={Math.sin(a) * 118} x2={Math.cos(a) * (v % 100 ? 104 : 94)} y2={Math.sin(a) * (v % 100 ? 104 : 94)} stroke={C.ink} strokeWidth={v % 100 ? 3 : 6} />; })}
    <circle r={92} fill={hot > 0 ? C.hot : '#e9e2d6'} opacity={hot > 0 ? 0.25 + 0.5 * hot : 1} />
    <g transform={`rotate(${ang})`}><rect x={-16} y={-96} width={32} height={150} rx={14} fill={C.ink} /><rect x={-5} y={-92} width={10} height={40} rx={5} fill={C.stamp} /></g>
    <circle r={20} fill={C.steel} />
    <rect x={-120} y={168} width={240} height={78} rx={39} fill={C.ink} />
    <text x={0} y={224} fontFamily={FONT} fontWeight={900} fontSize={52} fill="#fff" textAnchor="middle">{Math.round(temp)}°C</text>
    {tag && <g transform="translate(0,-196)"><rect x={-90} y={-36} width={180} height={64} rx={14} fill={tagC} /><text x={0} y={12} fontFamily={FONT} fontWeight={900} fontSize={40} fill="#fff" textAnchor="middle">{tag}</text></g>}
  </g>;
};

// bubble diver (our mascot), flat colours. mood ok/hot/sweat/shock/think; sweat 0..1 adds drops; walk moves legs
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; mood?: 'ok' | 'sweat' | 'shock' | 'think' | 'hot'; sweat?: number; walk?: number; hat?: boolean }> =
  ({ x, y, s = 1, t, mood = 'ok', sweat = 0, walk = 0, hat = false }) => {
  const leg = walk * Math.sin(t * 14) * 22; const bob = walk * Math.abs(Math.sin(t * 14)) * 8;
  const face = mood === 'hot' ? '#ffb08a' : C.skin;
  return <g transform={`translate(${x},${y - bob}) scale(${s})`}>
    <ellipse cx={0} cy={178} rx={90} ry={16} fill="#000" opacity={0.15} />
    <rect x={-52} y={70} width={30} height={100} rx={12} fill={C.ink} transform={`rotate(${leg} -37 70)`} />
    <rect x={22} y={70} width={30} height={100} rx={12} fill={C.ink} transform={`rotate(${-leg} 37 70)`} />
    <path d="M-72,-80 Q-82,60 -52,78 L52,78 Q82,60 72,-80 Z" fill={C.suit} stroke={C.ink} strokeWidth={8} />
    <rect x={-108} y={-70} width={30} height={110} rx={14} fill={C.suit} stroke={C.ink} strokeWidth={7} transform={`rotate(${18 + walk * Math.sin(t * 14) * 15} -93 -70)`} />
    <rect x={78} y={-70} width={30} height={110} rx={14} fill={C.suit} stroke={C.ink} strokeWidth={7} transform={`rotate(${-18 - walk * Math.sin(t * 14) * 15} 93 -70)`} />
    <circle cx={0} cy={-170} r={96} fill="#dff3ff" opacity={0.55} stroke={C.ink} strokeWidth={8} />
    <circle cx={0} cy={-168} r={64} fill={face} />
    <circle cx={-22} cy={-178} r={8} fill={C.ink} /><circle cx={22} cy={-178} r={8} fill={C.ink} />
    {mood === 'shock' ? <ellipse cx={0} cy={-140} rx={12} ry={16} fill={C.ink} />
      : mood === 'think' ? <path d="M-16,-140 h32" stroke={C.ink} strokeWidth={6} strokeLinecap="round" />
      : mood === 'sweat' || mood === 'hot' ? <path d="M-20,-136 q20,-14 40,0" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
      : <path d="M-20,-148 q20,18 40,0" stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />}
    <path d="M-60,-222 q20,-28 48,-36" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
    {hat && <g><rect x={-80} y={-290} width={160} height={26} rx={8} fill={C.ink} /><path d="M-56,-290 Q0,-370 56,-290 Z" fill={C.ink} /></g>}
    {sweat > 0 && [0, 1, 2, 3].map((i) => { const k = ((t * 0.9 + i * 0.27) % 1); const sx = [-48, 46, -30, 34][i];
      return <path key={i} d={`M${sx},${-196 + k * 90 * sweat} q-10,18 0,26 q10,-8 0,-26 Z`} fill={C.water} stroke={C.blue} strokeWidth={3} opacity={sweat * (1 - k * 0.4)} />; })}
  </g>;
};
// rising steam / heat wavy lines
const Steam: React.FC<{ x: number; y: number; t: number; n?: number; c?: string; a?: number; h?: number }> = ({ x, y, t, n = 3, c = '#fff', a = 1, h = 160 }) => a <= 0 ? null : <g opacity={a}>
  {[...Array(n)].map((_, i) => { const k = (t * 0.8 + i / n) % 1; const xx = x + (i - (n - 1) / 2) * 40;
    return <path key={i} d={`M${xx},${y - k * h} q14,-22 0,-44 q-14,-22 0,-44`} stroke={c} strokeWidth={8} fill="none" strokeLinecap="round" opacity={1 - k} />; })}
</g>;
const Drops: React.FC<{ t: number; a: number; n?: number }> = ({ t, a, n = 22 }) => a <= 0 ? null : <g opacity={a}>
  {[...Array(n)].map((_, i) => { const k = (t * (0.35 + rnd(i) * 0.3) + rnd(i + 9)) % 1; const x = 120 + rnd(i + 3) * 840, y = 430 + k * 1150;
    return <path key={i} d={`M${x},${y} q-12,22 0,32 q12,-10 0,-32 Z`} fill={C.water} opacity={0.75} />; })}
</g>;
const Egg: React.FC<{ x: number; y: number; cooked: number; s?: number }> = ({ x, y, cooked, s = 1 }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  {cooked < 0.5 ? <ellipse cx={0} cy={0} rx={46} ry={60} fill={C.egg} stroke={C.ink} strokeWidth={5} />
    : <g><path d="M-80,-10 Q-70,-60 -10,-55 Q50,-75 75,-20 Q95,30 40,50 Q-20,75 -60,40 Q-95,20 -80,-10 Z" fill="#fff" stroke={C.ink} strokeWidth={5} />
      <circle cx={0} cy={-2} r={26} fill={C.yolk} /></g>}
</g>;

// ---------- scenes ----------
// hook art: 120 °C dial, smiling diver (the cover moment). humid = 0..1 turns it into the humid 35 °C danger
const HookArt: React.FC<{ t: number; walk?: number; humid?: number; kill?: number; s?: (i: number) => number }> = ({ t, walk = 0, humid = 0, kill = 0 }) => {
  const temp = lerp(120, 35, ease(humid)); const dx = walk * 160 * (1 - humid);
  return <g>
    <Cloth /><Card tint={humid > 0.5 ? '#eef6fb' : C.card} />
    <Head text={humid > 0.5 ? 'Recipe: humid air' : 'Recipe: hot air'} />
    <Dial temp={temp} tag={humid > 0.5 ? 'WET' : 'DRY'} tagC={humid > 0.5 ? C.blue : C.sun} hot={1 - humid} />
    <Drops t={t} a={humid} />
    <Steam x={420 + dx} y={980} t={t} a={1 - humid} c={C.hot} n={4} />
    <Diver x={420 + dx} y={1240} s={1.25} t={t} mood={humid > 0.5 ? (kill > 0 ? 'shock' : 'sweat') : 'ok'} sweat={humid} walk={walk > 0 && walk < 1 ? 1 : 0} />
    <Stamp x={330} y={640} text={humid > 0.5 ? '35°C' : '120°C'} a={1} rot={-8} size={130} c={humid > 0.5 ? C.blue : C.stamp} />
    <Stamp x={700} y={860} text="DANGER" a={kill} rot={10} size={84} />
  </g>;
};
const Hook: React.FC<SP> = ({ t, s }) => <HookArt t={t} walk={prog(t, s(1), 1.2)} humid={prog(t, s(2), 0.6)} kill={pop(t, s(3), 0.3)} />;
const Humid: React.FC<SP> = ({ t, s }) => { const body = ease(prog(t, s(1), 1.4));
  return <g>
    <Cloth /><Card tint="#eef6fb" />
    <Head text="Step 1: wet air, 35°C" />
    <Dial temp={35} tag="WET" tagC={C.blue} />
    <Drops t={t} a={1} n={28} />
    <Diver x={430} y={1250} s={1.2} t={t} mood="sweat" sweat={1} />
    {/* sweat stays on the skin: drops with a crossed-out up arrow */}
    <g transform="translate(700,1000)" opacity={prog(t, s(0) + 0.6, 0.3)}>
      <path d="M0,60 V-60 M-34,-26 L0,-60 L34,-26" stroke={C.blue} strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M-60,-60 L60,60" stroke={C.stamp} strokeWidth={16} strokeLinecap="round" />
      <Note x={0} y={130} text="can't dry" size={48} c={C.stamp} />
    </g>
    {/* body temperature bar 37 → 40 */}
    <g transform="translate(160,520)" opacity={prog(t, s(1) - 0.2, 0.3)}>
      <rect x={0} y={0} width={56} height={340} rx={28} fill="#fff" stroke={C.ink} strokeWidth={6} />
      <rect x={10} y={330 - lerp(140, 310, body)} width={36} height={lerp(140, 310, body)} rx={18} fill={C.hot} />
      <circle cx={28} cy={360} r={44} fill={C.hot} stroke={C.ink} strokeWidth={6} />
      <Note x={90} y={70} text={`${lerp(37, 40, body).toFixed(0)}°C`} size={56} c={C.ink} anchor="start" />
      <Note x={90} y={130} text="your body" size={36} c={C.ink} anchor="start" />
    </g>
  </g>; };
const Dry: React.FC<SP> = ({ t, s }) => <g>
  <Cloth /><Card tint="#fff1db" />
  <Head text="Step 2: dry air, 54°C" />
  <Dial temp={lerp(35, 54, ease(prog(t, 0.05, 0.6)))} tag="DRY" tagC={C.sun} hot={0.5} />
  <circle cx={300} cy={620} r={110} fill={C.sun} />
  {[...Array(10)].map((_, i) => { const a = i / 10 * Math.PI * 2 + t * 0.4; return <line key={i} x1={300 + Math.cos(a) * 135} y1={620 + Math.sin(a) * 135} x2={300 + Math.cos(a) * 175} y2={620 + Math.sin(a) * 175} stroke={C.sun} strokeWidth={12} strokeLinecap="round" />; })}
  <path d="M70,1330 Q300,1210 560,1320 T1010,1300 L1010,1500 L70,1500 Z" fill={C.sand} />
  <path d="M70,1420 Q380,1330 700,1430 T1010,1410 L1010,1500 L70,1500 Z" fill="#d79c52" />
  <Note x={760} y={1000} text="Death Valley" size={50} c={C.wood} a={prog(t, 0.6, 0.3)} />
  <Diver x={440} y={1180} s={1.15} t={t} mood="ok" sweat={0.4} />
  {/* sweat evaporates: steam up = cooling */}
  <Steam x={440} y={980} t={t} a={prog(t, s(1), 0.3)} c={C.blue} n={4} h={200} />
  <Stamp x={760} y={880} text="COOLS YOU" a={pop(t, s(1) + 0.4, 0.3)} rot={6} size={64} c={C.blue} />
</g>;
const Oven: React.FC<SP> = ({ t, s }) => { const cook = prog(t, s(1), 0.4);
  return <g>
    <Cloth /><Card tint="#fbecd7" />
    <Head text="Step 3: a hot room" />
    <Dial temp={lerp(54, 120, ease(prog(t, 0.05, 0.8)))} tag="DRY" tagC={C.sun} hot={0.9} />
    <Stamp x={320} y={610} text="1775" a={pop(t, 0.15)} rot={-7} size={110} />
    {/* room: wooden door frame + stool */}
    <rect x={150} y={760} width={360} height={700} fill="none" stroke={C.wood} strokeWidth={18} />
    <rect x={150} y={760} width={360} height={700} fill={C.hot} opacity={0.12} />
    <Steam x={330} y={960} t={t} c={C.hot} n={5} a={0.9} h={150} />
    <Diver x={330} y={1260} s={0.95} t={t} mood="ok" hat walk={prog(t, s(2), 0.2) > 0 ? 1 : 0} />
    {/* eggs on a plate turn into fried eggs */}
    <ellipse cx={760} cy={1290} rx={190} ry={46} fill="#fff" stroke={C.ink} strokeWidth={6} />
    <Egg x={700} y={1240} cooked={cook} s={0.9} /><Egg x={830} y={1250} cooked={prog(t, s(1) + 0.2, 0.4)} s={0.8} />
    <Note x={760} y={1120} text={cook > 0.5 ? 'cooked!' : 'eggs'} size={52} c={C.stamp} a={prog(t, s(1) - 0.6, 0.3)} />
    <Note x={770} y={930} text="hotter than" size={44} c={C.ink} a={prog(t, 1.2, 0.4)} /><Note x={770} y={985} text="boiling water" size={44} c={C.ink} a={prog(t, 1.2, 0.4)} />
    <Stamp x={330} y={760} text="FINE" a={pop(t, s(2) + 0.3, 0.3)} rot={8} size={80} c={C.blue} />
  </g>; };
const Venus: React.FC<SP> = ({ t, s }) => <g>
  <rect width={W} height={H} fill="#3a1205" />
  <Card tint="#ffd2a1" char={ease(prog(t, 0.2, 1.4))} rot={1.5} />
  <Head text="Step 4: Venus" />
  <Dial temp={lerp(120, 465, ease(prog(t, 0.05, 1)))} tag="HELL" tagC={C.stamp} hot={1} />
  <circle cx={420} cy={960} r={280} fill={C.venus} />
  {[0, 1, 2, 3].map((i) => <path key={i} d={`M${140 + i * 20},${820 + i * 90} Q420,${780 + i * 90 + Math.sin(t * 2 + i) * 20} ${700 - i * 20},${840 + i * 90}`} stroke="#ffd08a" strokeWidth={22} fill="none" opacity={0.6} strokeLinecap="round" />)}
  <Steam x={420} y={760} t={t} c={C.hot} n={6} h={220} />
  <Stamp x={600} y={1360} text="465°C" a={pop(t, 0.25)} rot={-6} size={120} />
  <Stamp x={420} y={960} text="NO" a={pop(t, s(1), 0.3)} rot={12} size={150} />
</g>;
const EndArt: React.FC<{ t: number; a: number; b: number; q: number }> = ({ t, a, b, q }) => <g>
  <Cloth /><Card />
  <Head text="Pick your room" />
  <g transform={`translate(310,800) rotate(-4) scale(${a})`}>
    <rect x={-190} y={-170} width={380} height={340} rx={20} fill="#e3f1fb" stroke={C.blue} strokeWidth={10} />
    <text x={0} y={-40} fontFamily={FONT} fontWeight={900} fontSize={120} fill={C.blue} textAnchor="middle">A</text>
    <text x={0} y={60} fontFamily={FONT} fontWeight={900} fontSize={56} fill={C.ink} textAnchor="middle">WET 35°C</text>
    <Drops t={t} a={0} />
  </g>
  <g transform={`translate(780,800) rotate(4) scale(${b})`}>
    <rect x={-190} y={-170} width={380} height={340} rx={20} fill="#ffe9d1" stroke={C.stamp} strokeWidth={10} />
    <text x={0} y={-40} fontFamily={FONT} fontWeight={900} fontSize={120} fill={C.stamp} textAnchor="middle">B</text>
    <text x={0} y={60} fontFamily={FONT} fontWeight={900} fontSize={56} fill={C.ink} textAnchor="middle">DRY 120°C</text>
  </g>
  <Diver x={540} y={1310} s={0.95} t={t} mood="think" />
  <Note x={540} y={1060} text="which one?" size={58} a={q} />
</g>;
const End: React.FC<SP> = ({ t, s }) => <EndArt t={t} a={pop(t, 0.1)} b={pop(t, 0.5)} q={prog(t, s(1), 0.3)} />;
// CTA: A/B cards stay, diver waves (moved up, clear of the button and captions), Subscribe button below
const Cta: React.FC<SP> = ({ t }) => <g>
  <Cloth /><Card />
  <Head text="Next recipe: your limits" />
  <g transform="translate(310,640) rotate(-4) scale(0.7)"><rect x={-190} y={-170} width={380} height={340} rx={20} fill="#e3f1fb" stroke={C.blue} strokeWidth={10} />
    <text x={0} y={30} fontFamily={FONT} fontWeight={900} fontSize={120} fill={C.blue} textAnchor="middle">A</text></g>
  <g transform="translate(780,640) rotate(4) scale(0.7)"><rect x={-190} y={-170} width={380} height={340} rx={20} fill="#ffe9d1" stroke={C.stamp} strokeWidth={10} />
    <text x={0} y={30} fontFamily={FONT} fontWeight={900} fontSize={120} fill={C.stamp} textAnchor="middle">B</text></g>
  <Diver x={540} y={950} s={0.7} t={t} mood="ok" />
</g>;

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, humid: Humid, dry: Dry, oven: Oven, venus: Venus, end: End, cta: Cta };
// CARD FLIP: the next index card slides up from below with a small turn and settles on the cloth
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean }> = ({ comp: Comp, s, dur, first }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.42));
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <g transform={`translate(0,${(1 - k) * H * 0.9}) rotate(${(1 - k) * -10} 540 1900)`}><Comp t={t} s={s} dur={dur} /></g>
  </svg></AbsoluteFill>;
};

export const HeatShort: React.FC<HeatShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  const cta = timeline.find((x) => x.key === 'cta');
  return <AbsoluteFill style={{ background: '#fff6f2' }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? Math.round(1 * fps) : Math.round(0.42 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} /></Sequence>; })}
    <Captions words={words} hot={/\d|HUNDRED|TWENTY|THIRTY|FIFTY|SIXTY|HUMID|WET|DRY|KILL|SWEAT|COOL|BOILING|EGGS|COOKED|FINE|VENUS|NOTHING|DEATH|ROOM/i} accent={C.suit} bottom={300} size={84} />
    {cta && <CtaButton kind="subscribe" name="@explainerwithmr" at={cta.start + 0.05} top={1180} />}
  </AbsoluteFill>;
};

// cover art: the hook moment, bigger hero (BIG HERO frame added by thumb_hero.js)
export const HeatShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Cloth /><Card />
  <Dial temp={120} tag="DRY" tagC={C.sun} hot={1} />
  <Steam x={480} y={900} t={0.4} c={C.hot} n={5} h={220} />
  <Diver x={480} y={1250} s={1.55} t={0.3} mood="ok" />
  <Egg x={830} y={1380} cooked={1} s={1.1} />
</svg></AbsoluteFill>;
