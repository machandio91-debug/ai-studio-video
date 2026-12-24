// Short #25: How High Can You Climb Without Oxygen? – TOPO MAP look (original, genre only).
// Cream map paper with brown contour lines, a trail elevation profile (side view of the mountain) with altitude marks,
// "you" = a small climber in a red jacket moving up the dashed red route. Top HUD: map-style altimeter + "air per breath" gauge
// (dots in a breath bubble). Transition = MAP FOLD: the new sheet unfolds from the right with a fold shadow. No SVG filters.
// Loop: end → hook art.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type ClimbShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { paper: '#efe6cf', paper2: '#e4d7b8', contour: '#b07a45', contour2: '#c99a68', ink: '#2b2118', red: '#d7263d', blue: '#3f8fd2',
  green: '#4c9a5b', snow: '#ffffff', rock: '#8a6a4a', rock2: '#6e523a', gray: '#8c8577', yellow: '#f2b705', skin: '#f1c9a0' };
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

// ---------- the map ----------
const Y0 = 1440, KM = 100; // y of sea level, px per km
const yk = (km: number) => Y0 - km * KM;
// route: [x, km]
const ROUTE: [number, number][] = [[110, 0], [230, 1.0], [300, 2.5], [430, 3.3], [520, 5.5], [640, 6.4], [720, 8.0], [800, 8.85]];
const posAt = (km: number) => { for (let i = 1; i < ROUTE.length; i++) { const [x0, k0] = ROUTE[i - 1], [x1, k1] = ROUTE[i];
  if (km <= k1) { const u = (km - k0) / (k1 - k0); return { x: lerp(x0, x1, u), y: yk(lerp(k0, k1, u)), slope: Math.atan2(-(yk(k1) - yk(k0)), x1 - x0) }; } }
  return { x: 800, y: yk(8.85), slope: 0 }; };

const Paper: React.FC<{ t: number }> = ({ t }) => <g>
  <rect width={W} height={H} fill={C.paper} />
  {[...Array(19)].map((_, i) => <line key={'g' + i} x1={i * 60} y1={0} x2={i * 60} y2={H} stroke={C.contour2} strokeWidth={1} opacity={0.18} />)}
  {[...Array(33)].map((_, i) => <line key={'h' + i} x1={0} y1={i * 60} x2={W} y2={i * 60} stroke={C.contour2} strokeWidth={1} opacity={0.18} />)}
  {/* contour rings of a far peak (top-down map) behind the profile */}
  {[...Array(9)].map((_, i) => { const r = 120 + i * 95; const pts = [...Array(36)].map((__, k) => { const a = (k / 36) * Math.PI * 2; const rr = r * (1 + 0.12 * Math.sin(a * 3 + i) + 0.06 * Math.sin(a * 5 + i * 2));
      return `${900 + Math.cos(a) * rr},${1700 + Math.sin(a) * rr * 0.8}`; });
    return <polygon key={'c' + i} points={pts.join(' ')} fill="none" stroke={C.contour} strokeWidth={i % 4 === 0 ? 4 : 2} opacity={0.32} />; })}
  {/* compass rose */}
  <g transform="translate(965,1560)" opacity={0.0} />
  {[...Array(30)].map((_, i) => <circle key={'s' + i} cx={rnd(i) * W} cy={rnd(i + 40) * H} r={1 + rnd(i + 80) * 2} fill={C.rock2} opacity={0.12} />)}
  <rect x={18} y={18} width={W - 36} height={H - 36} fill="none" stroke={C.ink} strokeWidth={6} opacity={0.75} />
  <rect x={32} y={32} width={W - 64} height={H - 64} fill="none" stroke={C.ink} strokeWidth={2} opacity={0.5} />
  <g opacity={0.15 + 0 * t} />
</g>;

// side view of the mountain + altitude marks + red route
const Mountain: React.FC<{ t: number; zone?: number; marks?: number[]; route?: number }> = ({ t, zone = 0, marks = [2.5, 5.5, 8], route = 8.85 }) => {
  const body = `M40,${Y0 + 10} ${ROUTE.map(([x, k]) => `L${x},${yk(k)}`).join(' ')} L880,${yk(7.6)} L950,${yk(6.9)} L1040,${yk(5.2)} L1040,${Y0 + 10}Z`;
  const pts = ROUTE.filter(([, k]) => k <= route); const last = posAt(route);
  return <g>
    {zone > 0 && <g opacity={zone}><rect x={40} y={yk(8.85) - 70} width={1000} height={yk(8) - yk(8.85) + 70} fill={C.red} opacity={0.16} /></g>}
    <path d={body} fill={C.rock} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" />
    {/* strata lines inside the rock */}
    {[1, 2, 3, 4, 5, 6, 7].map((k) => <line key={k} x1={40} y1={yk(k)} x2={1040} y2={yk(k)} stroke={C.rock2} strokeWidth={3} opacity={0.5} strokeDasharray="30 18" />)}
    {/* snow cap */}
    <path d={`M${posAt(6.3).x},${yk(6.3)} L720,${yk(8)} L800,${yk(8.85)} L880,${yk(7.6)} L910,${yk(7.2)} L860,${yk(7.0)} L800,${yk(7.6)} L740,${yk(6.9)} L680,${yk(7.2)}Z`} fill={C.snow} stroke={C.ink} strokeWidth={4} strokeLinejoin="round" />
    {/* altitude marks */}
    {marks.map((k) => <g key={k}><line x1={60} y1={yk(k)} x2={1030} y2={yk(k)} stroke={C.ink} strokeWidth={3} strokeDasharray="10 12" opacity={0.55} />
      <rect x={52} y={yk(k) - 26} width={136} height={50} rx={10} fill={C.paper} stroke={C.ink} strokeWidth={3} />
      <text x={120} y={yk(k) + 12} fontFamily={FONT} fontWeight={900} fontSize={32} fill={C.ink} textAnchor="middle">{`${k} km`}</text></g>)}
    {/* the red dashed route walked so far */}
    {pts.length > 0 && <polyline points={[...pts.map(([x, k]) => `${x},${yk(k)}`), `${last.x},${last.y}`].join(' ')} fill="none" stroke={C.red} strokeWidth={9} strokeDasharray="18 12" strokeLinecap="round" />}
    {/* sea level / base */}
    <text x={70} y={Y0 + 70} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.ink} opacity={0.7}>SEA LEVEL 0 km</text>
    <g opacity={0 * t} />
  </g>;
};

// "you": small climber in a red jacket, facing up-slope
const Climber: React.FC<{ x: number; y: number; s?: number; t: number; walk?: number; tired?: number; blue?: number; flag?: boolean; pulse?: number }> = ({ x, y, s = 1, t, walk = 1, tired = 0, blue = 0, flag, pulse = 0 }) => {
  const ph = t * 7 * walk; const leg = Math.sin(ph) * 22 * walk; const sway = tired * Math.sin(t * 3) * 8;
  return <g transform={`translate(${x},${y}) scale(${s}) rotate(${sway})`}>
    {pulse > 0 && [0, 1].map((i) => { const k = (t * 1.6 + i * 0.5) % 1; return <circle key={i} cx={6} cy={-150} r={34 + k * 50} fill="none" stroke={C.red} strokeWidth={5} opacity={pulse * (1 - k)} />; })}
    <line x1={-6} y1={-60} x2={-6 + leg} y2={0} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
    <line x1={6} y1={-60} x2={6 - leg} y2={0} stroke={C.ink} strokeWidth={13} strokeLinecap="round" />
    <rect x={-28} y={-124} width={56} height={72} rx={18} fill={C.red} stroke={C.ink} strokeWidth={4} transform={`rotate(${10 + tired * 14} 0 -60)`} />
    <rect x={-46} y={-122} width={22} height={58} rx={8} fill={C.yellow} stroke={C.ink} strokeWidth={4} />
    <line x1={20} y1={-104} x2={46} y2={-40 - leg * 0.4} stroke={C.ink} strokeWidth={9} strokeLinecap="round" />
    <line x1={46} y1={-40 - leg * 0.4} x2={54} y2={8} stroke={C.gray} strokeWidth={5} />
    <circle cx={6 + tired * 6} cy={-150} r={28} fill={blue > 0.5 ? '#9fb8d8' : C.skin} stroke={C.ink} strokeWidth={4} />
    <path d={`M${-22 + tired * 6},-160 Q${6 + tired * 6},-196 ${34 + tired * 6},-160Z`} fill={C.blue} stroke={C.ink} strokeWidth={4} />
    <circle cx={18 + tired * 6} cy={-150} r={4} fill={C.ink} />
    {blue > 0 && <path d={`M${12 + tired * 6},-136 q8,4 16,0`} stroke="#3b5ba5" strokeWidth={5} fill="none" opacity={blue} />}
    {flag && <g><line x1={-40} y1={-40} x2={-40} y2={-230} stroke={C.ink} strokeWidth={6} /><path d="M-40,-230 L40,-210 L-40,-190Z" fill={C.yellow} stroke={C.ink} strokeWidth={4} /></g>}
  </g>;
};

// map label (stamp box)
const Tag: React.FC<{ x: number; y: number; text: string; size?: number; col?: string; a: number; rot?: number; fill?: boolean }> = ({ x, y, text, size = 60, col = C.ink, a, rot = 0, fill }) => {
  if (a <= 0) return null; const w = text.length * size * 0.64 + 70, h = size * 1.5;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={fill ? col : C.paper} stroke={col} strokeWidth={6} />
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={fill ? C.paper : col} textAnchor="middle" letterSpacing={size * 0.04}>{text}</text></g>;
};
const Nope: React.FC<{ x: number; y: number; r: number; a: number }> = ({ x, y, r, a }) => a <= 0 ? null : <g opacity={a} stroke={C.red} strokeWidth={16} strokeLinecap="round">
  <line x1={x - r * a} y1={y - r * a} x2={x + r * a} y2={y + r * a} /><line x1={x + r * a} y1={y - r * a} x2={x - r * a} y2={y + r * a} /></g>;

// ---------- HUD: altimeter + air per breath ----------
const Hud: React.FC<{ km: number; air: number; t: number }> = ({ km, air, t }) => {
  const n = 40; const on = Math.round(n * air); const low = air < 0.45;
  return <g>
    <rect x={60} y={80} width={480} height={250} rx={18} fill={C.paper} stroke={C.ink} strokeWidth={6} />
    <text x={90} y={135} fontFamily={FONT} fontWeight={800} fontSize={32} fill={C.ink} letterSpacing={4} opacity={0.75}>ALTITUDE</text>
    <text x={90} y={280} fontFamily={FONT} fontWeight={900} fontSize={128} fill={km >= 8 ? C.red : C.ink}>{km.toFixed(1)}</text>
    <text x={500} y={280} fontFamily={FONT} fontWeight={900} fontSize={52} fill={C.ink} textAnchor="end">km</text>
    <rect x={580} y={80} width={440} height={250} rx={18} fill={C.paper} stroke={C.ink} strokeWidth={6} />
    <text x={610} y={135} fontFamily={FONT} fontWeight={800} fontSize={32} fill={C.ink} letterSpacing={3} opacity={0.75}>AIR / BREATH</text>
    <g transform="translate(700,235)"><circle r={78} fill={C.snow} stroke={C.blue} strokeWidth={6} />
      {[...Array(n)].map((_, i) => { const a = i * 2.4; const r = 10 + Math.sqrt(i / n) * 58; return <circle key={i} cx={Math.cos(a + t * 0.6) * r} cy={Math.sin(a + t * 0.6) * r} r={7} fill={C.blue} opacity={i < on ? 0.9 : 0.08} />; })}</g>
    <text x={985} y={265} fontFamily={FONT} fontWeight={900} fontSize={76} fill={low ? C.red : C.blue} textAnchor="end" opacity={low ? 0.65 + 0.35 * Math.abs(Math.sin(t * 5)) : 1}>{`${Math.round(air * 100)}%`}</text>
  </g>;
};
const airAt = (km: number) => Math.exp(-km / 8.0); // ~half at 5.5 km, ~a third at 8.85 km

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; tags?: number }> = ({ t, tags = 1 }) => { const p = posAt(8.0); return <g>
  <Paper t={t} /><Mountain t={t} zone={1} />
  <Climber x={p.x} y={p.y} s={1.35} t={t} walk={0.35} tired={1} blue={1} />
  <Tag x={330} y={480} text="DYING" size={68} col={C.red} a={tags} rot={-6} fill />
  <Hud km={8.0} air={airAt(8)} t={t} />
</g>; };

const Hook: React.FC<SP> = ({ t, s }) => <g>
  <HookArt t={t} tags={pop(t, 0.1)} />
  <Tag x={330} y={600} text="STILL CLIMBING" size={42} a={pop(t, s(2))} rot={-6} />
</g>;

const Start: React.FC<SP> = ({ t, s }) => {
  const k = lerp(8, 0, ease(prog(t, 0, 0.9))); const p = posAt(k);
  return <g><Paper t={t} /><Mountain t={t} route={k} />
    {/* rewind arrows */}
    <g opacity={1 - fade(t, 0.9, 0.3)} transform="translate(540,760)">{[0, 1].map((i) => <path key={i} d={`M${-i * 90 + 40},-60 L${-i * 90 - 40},0 L${-i * 90 + 40},60Z`} fill={C.ink} opacity={0.8} />)}</g>
    {/* base camp tent */}
    <path d={`M150,${Y0} L210,${Y0 - 90} L270,${Y0}Z`} fill={C.yellow} stroke={C.ink} strokeWidth={5} />
    <Climber x={p.x + 20} y={p.y} s={1.2} t={t} walk={0.5} />
    {/* oxygen tank, crossed out */}
    <g transform="translate(330,860) scale(0.8)" opacity={fade(t, s(1) - 0.2, 0.3)}>
      <rect x={-48} y={-130} width={96} height={240} rx={44} fill={C.green} stroke={C.ink} strokeWidth={6} />
      <rect x={-22} y={-168} width={44} height={44} rx={8} fill={C.gray} stroke={C.ink} strokeWidth={5} />
      <text x={0} y={20} fontFamily={FONT} fontWeight={900} fontSize={44} fill={C.paper} textAnchor="middle">O₂</text>
      <Nope x={0} y={-10} r={130} a={prog(t, s(1) + 0.2, 0.3)} /></g>
    <Tag x={330} y={520} text="REWIND" size={60} a={pop(t, 0.05)} rot={-4} fill />
    <Hud km={k} air={airAt(k)} t={t} />
  </g>;
};

const Climb: React.FC<SP & { from: number; to: number; tag: string; tagCol?: string; zone?: number; pulse?: boolean; tired?: number }> = ({ t, s, from, to, tag, tagCol = C.ink, zone = 0, pulse, tired = 0 }) => {
  const k = lerp(from, to, ease(prog(t, 0, 1.2))); const p = posAt(k);
  return <g><Paper t={t} /><Mountain t={t} zone={zone} route={k} />
    <Climber x={p.x} y={p.y} s={1.3} t={t} walk={1 - tired * 0.5} tired={tired} pulse={pulse ? fade(t, s(1), 0.3) : 0} blue={tired > 0.8 ? 1 : 0} />
    <Tag x={330} y={500} text={tag} size={58} col={tagCol} a={pop(t, s(1))} rot={-5} fill />
    <Hud km={k} air={airAt(k)} t={t} />
  </g>;
};
const Two: React.FC<SP> = (p) => <Climb {...p} from={0} to={2.5} tag="HEADACHE" pulse />;
const Five: React.FC<SP> = (p) => <g><Climb {...p} from={2.5} to={5.5} tag="½ THE AIR" tagCol={C.blue} tired={0.3} />
  {/* half-empty breath bubble */}
  <g transform="translate(330,700)" opacity={fade(p.t, p.s(1) + 0.2, 0.4)}>
    <circle r={90} fill={C.snow} stroke={C.blue} strokeWidth={6} />
    {[...Array(24)].map((_, i) => { const a = i * 2.4; const r = 10 + Math.sqrt(i / 24) * 66; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={9} fill={C.blue} opacity={i % 2 ? 0.1 : 0.9} />; })}</g></g>;
const Eight: React.FC<SP> = (p) => <g><Climb {...p} from={5.5} to={8.0} tag="DEATH ZONE" tagCol={C.red} zone={fade(p.t, p.s(1), 0.4)} tired={0.9} />
  <g opacity={fade(p.t, p.s(2), 0.3)}><Tag x={330} y={630} text="USE > GET" size={50} a={1} rot={-5} col={C.red} /></g></g>;

const Twist: React.FC<SP> = ({ t, s }) => {
  const k = lerp(8, 8.85, ease(prog(t, 0, 1.0))); const p = posAt(k); const down = ease(prog(t, s(2) + 0.2, 1.6));
  const kk = lerp(8.85, 7.6, down); const pd = posAt(kk);
  return <g><Paper t={t} /><Mountain t={t} zone={1} route={k} />
    {down <= 0 ? <g><Climber x={p.x - 30} y={p.y} s={1.15} t={t} walk={0.3} tired={0.6} flag={prog(t, 0.9, 0.1) >= 1} />
        <Climber x={p.x + 40} y={p.y} s={1.15} t={t + 0.4} walk={0.3} tired={0.6} /></g>
      : <g><Climber x={pd.x - 30} y={pd.y} s={1.15} t={t} walk={1} /><Climber x={pd.x + 40} y={pd.y + 20} s={1.15} t={t + 0.4} walk={1} />
        <path d={`M840,${yk(8.6)} Q960,${yk(8.0)} 900,${yk(7.1)}`} fill="none" stroke={C.green} strokeWidth={10} strokeDasharray="20 12" />
        <path d={`M900,${yk(7.1)} l-34,-8 l24,-28Z`} fill={C.green} /></g>}
    <Tag x={330} y={500} text="⅓ AIR" size={64} col={C.blue} a={pop(t, 0.3)} rot={-5} fill />
    <Tag x={330} y={630} text="1978" size={64} col={C.ink} a={pop(t, s(1))} rot={-5} />
    <Tag x={330} y={750} text="NO O₂ TANK" size={44} col={C.red} a={pop(t, s(1) + 0.8)} rot={-5} />
    <Tag x={330} y={870} text="BACK DOWN" size={46} col={C.green} a={pop(t, s(2))} rot={-5} fill />
    <Hud km={down > 0 ? kk : k} air={airAt(down > 0 ? kk : k)} t={t} />
  </g>;
};

const End: React.FC<SP> = ({ t, s }) => {
  const loop = prog(t, s(1) + 1.0, 0.5);
  return <g><Paper t={t} /><Mountain t={t} route={0} />
    {[2.5, 5.5, 8, 8.85].map((k, i) => { const a = pop(t, 0.3 + i * 0.2); const q = posAt(k);
      return a > 0 ? <g key={k} transform={`translate(${q.x},${q.y}) scale(${a})`}><circle r={30} fill={C.paper} stroke={C.red} strokeWidth={7} />
        <text y={12} fontFamily={FONT} fontWeight={900} fontSize={34} fill={C.red} textAnchor="middle">?</text></g> : null; })}
    <Climber x={posAt(0).x + 20} y={posAt(0).y} s={1.2} t={t} walk={0.6} />
    <Tag x={540} y={560} text="YOUR LIMIT?" size={72} a={pop(t, 0.1)} rot={-3} fill col={C.red} />
    <Hud km={0} air={1} t={t} />
    {loop > 0 && <g opacity={loop}><HookArt t={0} /></g>}
  </g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, start: Start, two: Two, five: Five, eight: Eight, twist: Twist, end: End };

// MAP FOLD: the new sheet unfolds from the right edge, with a dark fold shadow at its edge
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; idx: number }> = ({ comp: Comp, s, dur, first, idx }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.42)); const xe = W - k * W;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><clipPath id={`mf${idx}`}><rect x={xe} y={0} width={W - xe} height={H} /></clipPath>
      <linearGradient id={`fs${idx}`} x1="0" x2="1"><stop offset="0%" stopColor="#000" stopOpacity={0.35} /><stop offset="100%" stopColor="#000" stopOpacity={0} /></linearGradient></defs>
    <g clipPath={k < 1 ? `url(#mf${idx})` : undefined}><Comp t={t} s={s} dur={dur} /></g>
    {k < 1 && <g><rect x={xe} y={0} width={70} height={H} fill={`url(#fs${idx})`} /><line x1={xe} y1={0} x2={xe} y2={H} stroke={C.ink} strokeWidth={4} opacity={0.6} /></g>}
  </svg></AbsoluteFill>;
};

export const ClimbShort: React.FC<ClimbShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.paper }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.42 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} idx={i} /></Sequence>; })}
    <Captions words={words} hot={/\d|EIGHT|FIVE|TWO|HALF|KILOMETERS|DYING|OXYGEN|LUNGS|HEAD|POUND|BREATH|AIR|DEATH|ZONE|EVEREST|THIRD|1978|BACK|DOWN|NUMBER/i} accent={C.yellow} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art: hook moment, bigger hero (BIG HERO frame added by thumb_hero.js)
export const ClimbShortCover: React.FC = () => { const p = posAt(8.0); return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Paper t={0.5} /><g transform="translate(0,420)"><Mountain t={0} zone={1} marks={[8]} /></g>
  <Climber x={p.x} y={p.y + 420} s={1.6} t={0.4} walk={0.3} tired={1} blue={1} />
</svg></AbsoluteFill>; };
