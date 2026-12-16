// Long: What If You Dropped 8 Things From Space Onto a City? – PAPERCRAFT look (original).
// Every shape is cut paper: flat pastel sheets (peach/mint sky, cream, tomato, mustard, sage) with a soft offset drop
// shadow and a thin white cut edge, layered like a pop-up diorama. No filters (speed rule): shadows are offset copies.
// Transition = PAGE LIFT: a cream sheet with the chapter title and a torn edge lifts away upward.
// HUD = a paper ticket (DROP #, IMPACT SPEED, ENERGY) top-right + an altitude ruler (100 km → 0) on the left.
// Beats keyed to words with w('word'). Labels stay above y ≈ 900 (captions live at the bottom).
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type DropProps = { folder: string; timeline: Timeline };

const W = 1920, H = 1080, GY = 820;
const C = { cream: '#f4ead8', peach: '#f7cfae', mint: '#bfe3e0', sky: '#a9d6e5', ink: '#2b2b3a', red: '#e2553f', mustard: '#f5c242', sage: '#7fb77e', blue: '#5b8fd1', grey: '#a7a3a0', dark: '#55525e', sand: '#e7c48a', snow: '#ffffff', rock: '#8b7f78', orange: '#f08a3c', shadow: 'rgba(43,43,58,0.22)' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const eob = (x: number) => { x = clamp(x); const c1 = 1.7, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const fade = (t: number, a: number, d = 0.5) => ease(prog(t, a, d));
const pop = (t: number, a: number, d = 0.45) => eob(prog(t, a, d));
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; w: (word: string, n?: number) => number; dur: number };
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- paper primitives ----------
// a cut-paper path: shadow copy, sheet, thin white cut edge
const Cut: React.FC<{ d: string; fill: string; sh?: number; edge?: boolean; o?: number }> = ({ d, fill, sh = 8, edge = true, o = 1 }) => <g opacity={o}>
  {sh > 0 && <path d={d} fill={C.shadow} transform={`translate(${sh * 0.6},${sh})`} />}
  <path d={d} fill={fill} />{edge && <path d={d} fill="none" stroke="#ffffff" strokeOpacity={0.55} strokeWidth={2.5} />}</g>;
const circ = (cx: number, cy: number, r: number) => `M ${cx - r} ${cy} a ${r} ${r} 0 1 0 ${2 * r} 0 a ${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
const rect = (x: number, y: number, w: number, h: number) => `M ${x} ${y} h ${w} v ${h} h ${-w} Z`;
const T: React.FC<{ x: number; y: number; s: number; c?: string; a?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({ x, y, s, c = C.ink, a = 1, anchor = 'middle', children }) =>
  a <= 0 ? null : <text x={x} y={y} fontFamily={FONT} fontWeight={900} fontSize={s} fill={c} textAnchor={anchor} opacity={clamp(a)}>{children}</text>;
// paper label (sticker) that pops in
const Tag: React.FC<{ x: number; y: number; text: string; a: number; c?: string; tc?: string; s?: number; rot?: number }> = ({ x, y, text, a, c = C.red, tc = '#fff', s = 46, rot = -2 }) => {
  if (a <= 0) return null; const w = text.length * s * 0.64 + 50, h = s * 1.5;
  return <g opacity={clamp(a * 2)} transform={`translate(${x},${y}) rotate(${rot}) scale(${0.8 + 0.2 * eob(a)})`}>
    <Cut d={rect(-w / 2, -h / 2, w, h)} fill={c} sh={7} /><T x={0} y={s * 0.36} s={s} c={tc}>{text}</T></g>; };

// sky: layered paper bands, paper sun, clouds
const Sky: React.FC<{ t: number; dusk?: number }> = ({ t, dusk = 0 }) => (<g>
  <rect width={W} height={H} fill={dusk > 0 ? lerp(0, 1, dusk) > 0.5 ? '#3c3550' : C.sky : C.sky} />
  <path d={`M 0 ${H} V 520 Q 480 470 960 500 T ${W} 480 V ${H} Z`} fill={dusk > 0.5 ? '#5a4a6a' : C.mint} />
  <path d={`M 0 ${H} V 650 Q 600 600 1100 640 T ${W} 620 V ${H} Z`} fill={dusk > 0.5 ? '#7a5a6a' : C.peach} />
  {[[300, 220, 1], [1250, 160, 0.8], [1650, 300, 0.7]].map(([x, y, s], i) => { const dx = ((t * 8 + i * 300) % 2200) - 140;
    return <g key={i} transform={`translate(${(x + dx) % 2100 - 100},${y}) scale(${s})`}><Cut d="M -110 0 q 10 -50 60 -40 q 20 -50 80 -30 q 50 -20 70 30 q 40 0 30 40 h -240 q -20 -10 0 0 Z" fill="#ffffff" sh={6} edge={false} o={dusk > 0.5 ? 0.35 : 0.95} /></g>; })}
</g>);

// close-up street: houses + trees on paper ground
const Street: React.FC<{ crush?: number; hole?: number }> = ({ crush = 0, hole = 0 }) => (<g>
  <Cut d={`M 0 ${GY} Q 960 ${GY - 30} ${W} ${GY} V ${H} H 0 Z`} fill={C.sage} sh={0} />
  <Cut d={`M 0 ${GY + 60} Q 960 ${GY + 30} ${W} ${GY + 60} V ${H} H 0 Z`} fill="#6aa06a" sh={0} />
  {[[300, 0.9], [620, 1], [1300, 1], [1620, 0.9]].map(([x, s], i) => <g key={i} transform={`translate(${x},${GY - 10}) scale(${s})`}>
    <Cut d={rect(-100, -150, 200, 150)} fill={[C.cream, C.mustard, C.peach, C.cream][i]} /><Cut d="M -120 -150 L 0 -240 L 120 -150 Z" fill={[C.red, C.blue, C.red, C.dark][i]} />
    <Cut d={rect(-30, -80, 60, 80)} fill={C.dark} sh={3} /><Cut d={rect(50, -120, 34, 34)} fill={C.sky} sh={3} /></g>)}
  {[460, 1460, 1800, 130].map((x, i) => <g key={i} transform={`translate(${x},${GY - 10})`}><Cut d={rect(-8, -70, 16, 70)} fill={C.dark} sh={3} /><Cut d={circ(0, -100, 50)} fill={C.sage} /></g>)}
  {/* the target house in the middle */}
  <g transform={`translate(960,${GY - 10}) scale(1.1,${1.1 * (1 - crush * 0.72)})`}>
    <Cut d={rect(-110, -160, 220, 160)} fill={C.cream} /><Cut d="M -130 -160 L 0 -260 L 130 -160 Z" fill={C.blue} />
    <Cut d={rect(-30, -80, 60, 80)} fill={C.dark} sh={3} />{hole > 0 && <path d={circ(0, -200, 26 * hole)} fill={C.ink} />}</g>
</g>);

// wide city skyline
const City: React.FC<{ flat?: number; x0?: number; dust?: number }> = ({ flat = 0, x0 = 960 }) => (<g>
  {[...Array(26)].map((_, i) => { const x = 40 + i * 72 + (rnd(i) - 0.5) * 20; const h = 80 + rnd(i + 7) * 230; const near = Math.abs(x - x0) < 420 * flat;
    const hh = near ? h * (1 - flat * 0.85) : h;
    return <Cut key={i} d={rect(x - 30, GY - hh, 60, hh)} fill={[C.cream, C.peach, C.grey, C.mustard][i % 4]} sh={5} />; })}
  <Cut d={`M 0 ${GY} H ${W} V ${H} H 0 Z`} fill={C.dark} sh={0} />
  <Cut d={`M 0 ${GY + 70} Q 960 ${GY + 40} ${W} ${GY + 70} V ${H} H 0 Z`} fill="#46434f" sh={0} />
</g>);

// ---------- objects ----------
const Coin: React.FC<{ s: number; t: number }> = ({ s, t }) => <g transform={`scale(${s * Math.max(0.15, Math.abs(Math.cos(t * 9)))},${s})`}>
  <Cut d={circ(0, 0, 50)} fill={C.mustard} /><path d={circ(0, 0, 36)} fill="none" stroke="#c9952a" strokeWidth={5} /></g>;
const Ball: React.FC<{ s: number }> = ({ s }) => <g transform={`scale(${s})`}><Cut d={circ(0, 0, 50)} fill={C.blue} />
  {[[-12, -18], [8, -22], [-2, -2]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={6} fill={C.ink} />)}</g>;
const Car: React.FC<{ s: number }> = ({ s }) => <g transform={`scale(${s})`}>
  <Cut d="M -110 10 L -100 -20 L -50 -30 L -20 -60 L 50 -60 L 80 -30 L 110 -20 L 115 10 Z" fill={C.red} />
  <Cut d="M -14 -52 L 44 -52 L 66 -30 L -36 -30 Z" fill={C.sky} sh={2} /><Cut d={circ(-60, 14, 22)} fill={C.ink} sh={2} /><Cut d={circ(60, 14, 22)} fill={C.ink} sh={2} /></g>;
const Iron: React.FC<{ s: number }> = ({ s }) => <g transform={`scale(${s})`}><Cut d={circ(0, 0, 50)} fill={C.grey} /><path d={circ(-16, -16, 14)} fill="#ffffff" opacity={0.5} /></g>;
const Rod: React.FC<{ s: number }> = ({ s }) => <g transform={`scale(${s})`}><Cut d="M -16 -150 H 16 V 120 L 0 160 L -16 120 Z" fill="#8f96a3" /><rect x={-4} y={-140} width={6} height={250} fill="#ffffff" opacity={0.4} /></g>;
const Tower: React.FC<{ s: number }> = ({ s }) => <g transform={`scale(${s})`}>
  <Cut d="M -80 200 V 0 H -60 V -80 H -40 V -170 H -20 V -230 H -6 V -290 H 6 V -230 H 20 V -170 H 40 V -80 H 60 V 0 H 80 V 200 Z" fill={C.cream} />
  {[...Array(9)].map((_, i) => <rect key={i} x={-50} y={-60 + i * 28} width={100} height={8} fill={C.grey} />)}</g>;
const Pyramid: React.FC<{ s: number }> = ({ s }) => <g transform={`scale(${s})`}><Cut d="M -190 120 L 0 -120 L 190 120 Z" fill={C.sand} />
  <path d="M 0 -120 L 190 120 L 40 120 Z" fill="#c9a26a" />{[...Array(7)].map((_, i) => <line key={i} x1={-190 + i * 27} y1={120 - i * 34} x2={190 - i * 27} y2={120 - i * 34} stroke="#b98e55" strokeWidth={3} />)}</g>;
const Mountain: React.FC<{ s: number; glow?: number }> = ({ s, glow = 0 }) => <g transform={`scale(${s})`}>
  {glow > 0 && <path d="M -560 210 Q 0 330 560 210 Q 0 270 -560 210 Z" fill={C.orange} opacity={glow} />}
  {glow > 0 && <path d="M -600 205 Q 0 380 600 205 Q 0 300 -600 205 Z" fill={C.mustard} opacity={glow * 0.6} />}
  <Cut d="M -560 210 L -200 -120 L -80 -60 L 40 -250 L 220 -90 L 300 -140 L 560 210 Z" fill={C.rock} sh={14} />
  <path d="M -560 210 L -200 -120 L -80 -60 L 40 -250 L 40 210 Z" fill="#9a8e86" />
  <Cut d="M -18 -210 L 40 -250 L 110 -186 L 70 -170 L 40 -196 L 10 -168 Z" fill={C.snow} sh={3} />
  <Cut d="M -240 -84 L -200 -120 L -150 -92 L -186 -80 Z" fill={C.snow} sh={3} /></g>;

// our bubble-diver mascot as a paper cut-out (cameo)
const Diver: React.FC<{ x: number; y: number; s: number; t: number; wow?: number; tilt?: number }> = ({ x, y, s, t, wow = 0, tilt = 0 }) => (
  <g transform={`translate(${x},${y + Math.sin(t * 2.4) * 5}) rotate(${tilt + Math.sin(t * 1.3) * 3}) scale(${s})`}>
    <Cut d={circ(0, 0, 100)} fill={C.mint} o={0.85} />
    <Cut d={rect(-30, -10, 60, 75)} fill="#ffffff" sh={3} /><rect x={-30} y={20} width={60} height={12} fill={C.red} />
    <Cut d={circ(0, -30, 30)} fill="#ffffff" sh={3} /><rect x={-20} y={-42} width={40} height={22} rx={11} fill={C.ink} />
    <rect x={-48} y={-2} width={18} height={50} rx={9} fill="#ffffff" /><rect x={30} y={-2} width={18} height={50} rx={9} fill="#ffffff" />
    <rect x={-24} y={60} width={18} height={26} rx={8} fill={C.ink} /><rect x={6} y={60} width={18} height={26} rx={8} fill={C.ink} />
    <rect x={-6} y={-112} width={12} height={22} rx={6} fill="#ffffff" /><circle cy={-116} r={9} fill={Math.sin(t * 5) > 0 ? C.mustard : C.red} />
    {wow > 0 && <text x={120} y={-90} fontFamily={FONT} fontWeight={900} fontSize={110} fill={C.red} opacity={wow} stroke="#fff" strokeWidth={8} paintOrder="stroke">!</text>}</g>);

// impact: dust puffs, shock ring, optional fireball / mushroom
const Impact: React.FC<{ t: number; t0: number; x?: number; dust: number; ring?: number; fire?: number; mush?: number }> = ({ t, t0, x = 960, dust, ring = 0, fire = 0, mush = 0 }) => {
  const k = t - t0; if (k < 0) return null; const g = ease(clamp(k / 1.6));
  return <g>
    {ring > 0 && <ellipse cx={x} cy={GY} rx={ring * g * 1.6} ry={ring * g * 0.25} fill="none" stroke="#ffffff" strokeWidth={10 * (1 - g) + 2} opacity={1 - g} />}
    {fire > 0 && <g opacity={clamp(1.4 - k / 3)}><Cut d={circ(x, GY - fire * 0.4, fire * (0.6 + 0.5 * g))} fill={C.orange} sh={0} /><Cut d={circ(x, GY - fire * 0.4, fire * (0.4 + 0.35 * g))} fill={C.mustard} sh={0} /><path d={circ(x, GY - fire * 0.4, fire * 0.2 * (1 + g))} fill="#fff8e0" /></g>}
    {mush > 0 && <g opacity={clamp(k / 1.2) * 0.95}><Cut d={rect(x - mush * 0.12, GY - mush * 1.3 * g, mush * 0.24, mush * 1.3 * g)} fill="#b7a89c" sh={6} />
      <Cut d={`M ${x - mush * 0.6} ${GY - mush * 1.3 * g} q ${mush * 0.1} ${-mush * 0.5} ${mush * 0.6} ${-mush * 0.45} q ${mush * 0.5} ${-mush * 0.05} ${mush * 0.6} ${mush * 0.45} q ${-mush * 0.6} ${mush * 0.2} ${-mush * 1.2} 0 Z`} fill="#cbbdb0" sh={8} /></g>}
    {[...Array(9)].map((_, i) => { const a = (i / 8) * Math.PI; const r = dust * (0.4 + 0.6 * g) * (0.6 + rnd(i) * 0.6);
      return <Cut key={i} d={circ(x + Math.cos(a) * dust * 1.3 * g * (i % 2 ? 1 : 0.7) * (i < 4 ? -1 : 1), GY - Math.sin(a) * dust * 0.4 * g - r * 0.3, r)} fill={i % 2 ? '#d9cbbd' : '#c8b8a8'} sh={5} o={clamp(1.6 - k / 4)} />; })}
  </g>; };

// HUD: ticket (top-right) + altitude ruler (left)
const Hud: React.FC<{ n: number | string; speed: string; energy: string; a?: number; alt?: number }> = ({ n, speed, energy, a = 1, alt }) => (<g>
  <g transform="translate(1440,40)" opacity={a}>
    <Cut d="M 0 0 H 440 V 70 a 18 18 0 0 0 0 36 V 190 H 0 V 106 a 18 18 0 0 0 0 -36 Z" fill={C.cream} sh={8} />
    <line x1={20} y1={88} x2={420} y2={88} stroke={C.grey} strokeWidth={3} strokeDasharray="10 8" />
    <T x={24} y={56} s={40} c={C.red} anchor="start">{typeof n === 'number' ? `DROP #${n}` : n}</T>
    <T x={416} y={56} s={26} c={C.dark} anchor="end">FROM 100 KM</T>
    <T x={24} y={136} s={26} c={C.dark} anchor="start">HITS AT</T><T x={416} y={136} s={34} anchor="end">{speed}</T>
    <T x={24} y={176} s={26} c={C.dark} anchor="start">ENERGY</T><T x={416} y={176} s={34} c={C.red} anchor="end">{energy}</T></g>
  {alt !== undefined && <g transform="translate(70,110)">
    <Cut d={rect(-14, 0, 28, 640)} fill={C.cream} sh={5} />
    {[0, 25, 50, 75, 100].map((k) => <g key={k}><line x1={14} y1={640 - k * 6.4} x2={34} y2={640 - k * 6.4} stroke={C.ink} strokeWidth={4} /><T x={42} y={650 - k * 6.4} s={24} anchor="start">{`${k}`}</T></g>)}
    <T x={0} y={-20} s={24} c={C.dark}>KM</T>
    <g transform={`translate(0,${640 - alt * 6.4})`}><Cut d="M -30 -16 L 30 -16 L 30 16 L -30 16 Z" fill={C.red} sh={4} /></g></g>}
</g>);

// streak lines behind a falling object
const Streaks: React.FC<{ x: number; y: number; len: number; a: number }> = ({ x, y, len, a }) => a <= 0 ? null : <g opacity={a}>
  {[-40, -14, 14, 40].map((dx, i) => <line key={i} x1={x + dx} y1={y - 60 - len * (0.6 + 0.4 * rnd(i))} x2={x + dx} y2={y - 60} stroke="#ffffff" strokeWidth={6} strokeLinecap="round" opacity={0.8} />)}</g>;

// generic ladder chapter: object falls from tf to ti, lands, impact
type DropCfg = { n: number; obj: (t: number, s: number) => React.ReactNode; size: number; land: number; tf: string; ti: string; speed: string; energy: string;
  wide?: boolean; dust: number; ring?: number; fire?: number; mush?: number; spin?: number; tags?: [string, string, number, number, string?][]; crush?: boolean; hole?: boolean };
const DropScene: React.FC<SP & { cfg: DropCfg }> = ({ t, w, dur, cfg }) => {
  const tf = Math.min(w(cfg.tf), dur - 3), ti = Math.min(Math.max(w(cfg.ti), tf + 1.2), dur - 1);
  const p = prog(t, tf, ti - tf); const fallen = t >= ti; const y = fallen ? cfg.land : lerp(-260, cfg.land, p * p);
  const intro = 1 - fade(t, tf - 0.6, 0.6); const shake = fallen ? Math.sin(t * 60) * Math.max(0, 1 - (t - ti) * 2) * (cfg.wide ? 16 : 8) : 0;
  const ix = 960; const showObj = !(fallen && cfg.wide && cfg.mush);
  return <g transform={`translate(0,${shake})`}><Sky t={t} />
    {cfg.wide ? <City flat={fallen ? ease(prog(t, ti, 0.6)) : 0} /> : <Street crush={cfg.crush && fallen ? ease(prog(t, ti, 0.3)) : 0} hole={cfg.hole && fallen ? 1 : 0} />}
    {/* intro: the object shown big on a paper plinth before the drop */}
    {intro > 0 && <g opacity={intro} transform={`translate(${ix},440) scale(${0.9 + 0.1 * pop(t, 0.3)})`}><Cut d={circ(0, 0, 230)} fill={C.cream} sh={10} />{cfg.obj(t, 1.6)}</g>}
    {intro < 1 && showObj && <g><Streaks x={ix} y={y} len={160 * p} a={fallen ? 0 : clamp(p * 3)} />
      <g transform={`translate(${ix},${y}) rotate(${(cfg.spin ?? 0) * (fallen ? ti : t) * 60})`}>{cfg.obj(t, cfg.size)}</g></g>}
    <Impact t={t} t0={ti} dust={cfg.dust} ring={cfg.ring} fire={cfg.fire} mush={cfg.mush} />
    {(cfg.tags ?? []).map(([word, text, x, y, col], i) => <Tag key={i} x={x} y={y} text={text} a={pop(t, w(word) + 0.2)} c={col ?? C.red} />)}
    <Diver x={1760} y={700} s={0.45} t={t} wow={fade(t, ti + 0.2, 0.3)} tilt={-8} />
    <Hud n={cfg.n} speed={t > ti ? cfg.speed : '...'} energy={t > ti + 0.4 ? cfg.energy : '...'} alt={fallen ? 0 : 100 * (1 - p * p)} /></g>;
};

// ---------- scenes ----------
const ThumbStage: React.FC<{ t: number; k: number; glow: number }> = ({ t, k, glow }) => <g>
  <Sky t={t} dusk={0.8} /><City />
  <rect width={W} height={H} fill={C.ink} opacity={0.25 * k} />
  <g transform={`translate(960,${lerp(270, 380, k)})`}><Mountain s={lerp(1.0, 1.3, k)} glow={glow} /></g>
</g>;

const Hook: React.FC<SP> = ({ t, w }) => {
  const k = ease(prog(t, 0, 24)); const promise = [w('ordinary'), w('nuclear bomb'), w('stranger')];
  return <g><ThumbStage t={t} k={k * 0.6} glow={0.4 + 0.4 * Math.sin(t * 3)} />
    <Diver x={260} y={700} s={0.6} t={t} wow={fade(t, 1.0, 0.3)} tilt={-10} />
    <Tag x={960} y={160} text="2.5 MIN TO IMPACT" a={pop(t, w('two and a half') + 0.3)} c={C.mustard} tc={C.ink} s={54} />
    {['WHICH CAN KILL YOU?', 'WHICH = A NUKE?', 'BOMB OR ... ?'].map((s, i) => <Tag key={i} x={430 + i * 530} y={300} text={s} a={pop(t, promise[i])} c={[C.blue, C.red, C.dark][i]} s={40} rot={i % 2 ? 2 : -2} />)}
    <Hud n="8 DROPS" speed="?" energy="?" a={fade(t, w('eight things'), 0.5)} /></g>;
};

const Rules: React.FC<SP> = ({ t, w }) => {
  const y = (km: number) => 880 - 37 * Math.sqrt(km); const look = fade(t, w('gray smudge'), 0.8);
  return <g><rect width={W} height={H} fill="#2f3b5c" />
    {[[0, 12, C.peach], [12, 50, C.mint], [50, 100, C.sky], [100, 400, '#3f4f78']].map(([a, b, c], i) => <Cut key={i} d={rect(0, y(b as number), W, y(a as number) - y(b as number))} fill={c as string} sh={0} edge={false} o={0.95} />)}
    <Cut d={`M 0 ${H} V 880 Q 960 850 ${W} 880 V ${H} Z`} fill={C.sage} sh={0} />
    <line x1={0} y1={y(100)} x2={W} y2={y(100)} stroke={C.red} strokeWidth={6} strokeDasharray="20 12" />
    <T x={1880} y={y(100) - 16} s={40} c="#ffffff" anchor="end">100 KM – KARMAN LINE</T>
    <g transform={`translate(1500,${y(400) + 40})`} opacity={fade(t, w('space station'), 0.5)}><Cut d={rect(-80, -8, 160, 16)} fill={C.grey} sh={3} /><Cut d={rect(-130, -40, 50, 80)} fill={C.blue} sh={3} /><Cut d={rect(80, -40, 50, 80)} fill={C.blue} sh={3} /><T x={0} y={80} s={30} c="#fff">SPACE STATION ~400 KM</T></g>
    <g transform={`translate(500,${y(10) - 8})`} opacity={fade(t, w('passenger jet'), 0.5)}><Cut d="M -60 0 L 60 -6 L 70 0 L 60 6 Z" fill="#ffffff" sh={3} /><T x={150} y={10} s={28} anchor="start">JET ~10 KM</T></g>
    <g transform={`translate(960,${y(100) - lerp(0, -340, ease(prog(t, w('let go'), 6)))})`}><Iron s={0.6} /></g>
    <Tag x={500} y={y(80)} text="THIN AIR" a={pop(t, w('so thin'))} c={C.blue} s={44} />
    <Tag x={500} y={y(30)} text="THICK AIR = BRAKES" a={pop(t, w('thick'))} c={C.red} s={44} />
    <Tag x={1400} y={y(30)} text="BIG + HEAVY = NO BRAKES" a={pop(t, w('big heavy'))} c={C.dark} s={44} />
    <Tag x={960} y={y(60)} text="CITY IS EMPTY" a={pop(t, w('empty'))} c={C.sage} s={40} />
    <Diver x={1760} y={760} s={0.42} t={t} wow={look} /></g>;
};

const mk = (cfg: DropCfg): React.FC<SP> => (p) => <DropScene {...p} cfg={cfg} />;
const Penny: React.FC<SP> = ({ t, w, dur }) => {
  // two phases: bullet-fast in thin air (streak), then a slow leaf-like flutter to the ground
  const a = w('thin air'), b = w('thick air'), c = Math.min(w('little sting'), dur - 2);
  const y = t < a ? -200 : t < b ? lerp(-200, 260, prog(t, a, b - a)) : t < c ? lerp(260, GY - 60, prog(t, b, c - b)) : GY - 60;
  const x = t < b ? 960 : 960 + Math.sin(t * 2.2) * 120 * (t < c ? 1 : 0);
  const intro = 1 - fade(t, a - 0.5, 0.5);
  return <g><Sky t={t} /><Street />
    {intro > 0 && <g opacity={intro} transform="translate(960,440)"><Cut d={circ(0, 0, 230)} fill={C.cream} sh={10} /><Coin s={2.4} t={t * 0.2} /></g>}
    {intro < 1 && <g><Streaks x={x} y={y} len={t < b ? 260 : 0} a={t < b ? 1 : 0} /><g transform={`translate(${x},${y}) rotate(${t < b ? 0 : Math.sin(t * 3) * 50})`}><Coin s={0.9} t={t} /></g></g>}
    <Tag x={560} y={330} text="~600 M/S – BULLET FAST" a={pop(t, w('six hundred') + 0.3) * (1 - fade(t, b + 2, 0.5))} c={C.blue} s={44} />
    <Tag x={560} y={330} text="SLOWS TO 40–80 KM/H" a={pop(t, w('slows down') + 0.2)} c={C.sage} s={44} />
    <Tag x={1350} y={440} text="MYTH: BUSTED" a={pop(t, w('myth') + 0.1)} c={C.red} s={56} rot={-6} />
    <Diver x={1760} y={700} s={0.45} t={t} wow={fade(t, c, 0.3)} />
    <Hud n={1} speed={t > c ? '40–80 KM/H' : '...'} energy={t > c ? '≈ 0.5 J' : '...'} alt={t < a ? 100 : t < b ? lerp(100, 60, prog(t, a, b - a)) : t < c ? lerp(60, 0, prog(t, b, c - b)) : 0} /></g>;
};
const Bowling = mk({ n: 2, obj: (_t, s) => <Ball s={s} />, size: 0.9, land: GY - 230, tf: 'air still', ti: 'hits', speed: '~290 KM/H', energy: '22,000 J', dust: 50, hole: true,
  tags: [['hundred kilometers', '~290 KM/H', 560, 330, C.blue], ['roof', 'THROUGH THE ROOF', 1350, 420]] });
const CarS = mk({ n: 3, obj: (_t, s) => <Car s={s} />, size: 0.9, land: GY - 60, tf: 'not shaped', ti: 'lands on a house', speed: '~230 KM/H', energy: '≈ 3 MJ', dust: 90, spin: 2, crush: true,
  tags: [['settles', 'TUMBLES: ~230 KM/H', 560, 330, C.blue], ['basement', 'HOUSE: GONE', 1350, 420]] });
const IronS = mk({ n: 4, obj: (_t, s) => <Iron s={s} />, size: 1.0, land: GY - 20, tf: 'weighs', ti: 'sonic boom', speed: '~1,500 KM/H', energy: '≈ 90 KG TNT', dust: 160, ring: 300, crush: true,
  tags: [['faster than sound', 'FASTER THAN SOUND', 560, 330, C.blue], ['ninety', '≈ 90 KG OF EXPLOSIVE', 1350, 420]] });
const RodS = mk({ n: 5, obj: (_t, s) => <Rod s={s} />, size: 0.8, land: GY - 40, tf: 'point first', ti: 'The hit', speed: '~1.3 KM/S', energy: '≈ 1.5 T TNT', dust: 120, ring: 420, crush: true,
  tags: [['rods from God', '"RODS FROM GOD"', 560, 330, C.dark], ['dinner plate', 'DRILLS METERS DOWN', 1350, 420]] });
const TowerS = mk({ n: 6, obj: (_t, s) => <Tower s={s} />, size: 0.9, land: GY - 150, tf: 'tumbles', ti: 'Now the numbers', speed: '~1,600 KM/H', energy: '≈ 8 KILOTONS', dust: 330, ring: 700, wide: true, spin: 0.6,
  tags: [['Hiroshima', '½ HIROSHIMA', 560, 330, C.red], ['dust rolls', 'DAY TURNS TO NIGHT', 1350, 420, C.dark]] });
const PyramidS = mk({ n: 7, obj: (_t, s) => <Pyramid s={s} />, size: 0.8, land: GY - 100, tf: 'compact', ti: 'The energy', speed: '4,000+ KM/H', energy: '≈ 1 MEGATON', dust: 420, ring: 900, fire: 260, mush: 420, wide: true,
  tags: [['seventy', '≈ 70 HIROSHIMAS', 560, 330, C.red], ['whole minute', 'ROAR: 1 MIN LATER', 1350, 300, C.dark]] });

const Everest: React.FC<SP> = ({ t, w, dur }) => {
  const ti = Math.min(w('touches'), dur - 4); const k = ease(prog(t, 0, ti)); const hit = t >= ti;
  const flow = ease(prog(t, ti + 0.3, 6)); const shake = hit ? Math.sin(t * 50) * Math.max(0, 1 - (t - w('shakes')) * 0.3) * 18 * (t > w('shakes') ? 1 : 0.4) : 0;
  return <g transform={`translate(0,${shake})`}><Sky t={t} dusk={hit ? 0.8 : k * 0.9} /><City flat={hit ? flow : 0} />
    {!hit && <rect width={W} height={H} fill={C.ink} opacity={0.35 * k} />}
    {!hit && <g transform={`translate(960,${lerp(-200, 560, k * (0.4 + 0.6 * k))})`}><Mountain s={lerp(1.0, 1.9, k)} glow={fade(t, w('glow'), 1.0)} /></g>}
    {hit && <g>{/* landslide: a river of broken rock spreading across the city */}
      <Cut d={`M ${960 - 300 - 700 * flow} ${GY + 40} Q 960 ${GY - 360 + 160 * flow} ${960 + 300 + 700 * flow} ${GY + 40} Z`} fill={C.rock} sh={12} />
      {[...Array(30)].map((_, i) => { const a = rnd(i) * 2 - 1; const x = 960 + a * (300 + 700 * flow) * rnd(i + 4); const yy = GY - 30 - rnd(i + 9) * 160 * (1 - Math.abs(a) * 0.6);
        return <Cut key={i} d={`M ${x} ${yy} l ${14 + rnd(i) * 30} ${-10 - rnd(i + 2) * 20} l ${20} ${20} l ${-24} ${16} Z`} fill={i % 3 ? '#9a8e86' : '#6f645e'} sh={3} />; })}
      <Impact t={t} t0={ti} dust={260} ring={1100} /></g>}
    <Tag x={500} y={330} text="~160 BILLION TONNES" a={pop(t, w('rough estimate'))} c={C.dark} s={44} />
    <Tag x={1380} y={330} text="WIDER THAN MANHATTAN" a={pop(t, w('Manhattan')) * (1 - fade(t, ti, 0.4))} c={C.blue} s={44} />
    <Tag x={500} y={430} text="≈ 36,000 MEGATONS" a={pop(t, w('thirty six'))} c={C.red} s={50} />
    <Tag x={1380} y={430} text="700× TSAR BOMBA" a={pop(t, w('Tsar'))} c={C.red} s={50} rot={3} />
    <Tag x={960} y={560} text="QUAKE: M 7+" a={pop(t, w('shakes'))} c={C.mustard} tc={C.ink} s={46} />
    <Diver x={1760} y={720} s={0.45} t={t} wow={fade(t, 2, 0.3)} tilt={-12} />
    <Hud n={8} speed={hit ? '~5,000 KM/H' : '...'} energy={t > w('thirty six') ? '≈ 36,000 MT' : '...'} alt={hit ? 0 : 100 * (1 - k * k)} /></g>;
};

const Versions: React.FC<SP> = ({ t, w }) => {
  const v2 = w('Version two'); const sp = fade(t, w('twenty kilometers per second'), 0.8); const our = fade(t, w('only one point four'), 0.8); const win = pop(t, w('best answer'));
  const bars: [string, number, string, number][] = [['METEORITE', 20, C.red, sp], ['SOUND IN ROCK', 5.5, C.dark, sp], ['OUR MOUNTAIN', 1.4, C.blue, our]];
  return <g><rect width={W} height={H} fill={C.peach} />
    {[0, 1].map((i) => { const a = pop(t, i ? v2 : 0.3); const x = i ? 1430 : 490;
      return <g key={i} opacity={clamp(a)} transform={`translate(${x},530) scale(${0.85 + 0.15 * eob(a)}) rotate(${i ? 1.5 : -1.5})`}>
        <Cut d={rect(-380, -330, 760, 660)} fill={C.cream} sh={12} />
        <T x={0} y={-250} s={56} c={i ? C.blue : C.red}>{i ? 'V2: LANDSLIDE' : 'V1: GIANT BOMB'}</T>
        {i ? <g><Cut d="M -330 160 Q -100 40 0 60 Q 160 80 330 160 Z" fill={C.rock} sh={6} />
            {[...Array(12)].map((_, j) => <Cut key={j} d={`M ${-300 + j * 52} ${130 - (j % 3) * 18} l 24 -16 l 16 18 l -22 12 Z`} fill="#6f645e" sh={2} />)}
            <T x={0} y={250} s={32} c={C.dark}>SAIDMARREH ~10,000 YRS AGO</T></g>
          : <g><Cut d={circ(0, 30, 150)} fill={C.orange} sh={6} /><Cut d={circ(0, 30, 90)} fill={C.mustard} sh={0} /><Cut d="M -300 200 Q 0 120 300 200 Z" fill={C.dark} sh={0} />
            <T x={0} y={250} s={32} c={C.dark}>FIREBALL + CRATER</T></g>}</g>; })}
    {/* speed bars across the top band */}
    <g opacity={sp}>{bars.map(([lab, v, c, a], i) => <g key={i} opacity={a}>
      <Cut d={rect(560, 40 + i * 46, 1100 * v / 20, 34)} fill={c} sh={4} />
      <T x={540} y={68 + i * 46} s={30} anchor="end">{lab}</T><T x={580 + 1100 * v / 20} y={68 + i * 46} s={30} anchor="start" c={c}>{`${v} KM/S`}</T></g>)}</g>
    <Tag x={490} y={880} text="MELOSH, 1989" a={pop(t, w('Melosh'))} c={C.dark} s={38} />
    <Tag x={1430} y={880} text="NO CRATER" a={pop(t, w('No crater'))} c={C.blue} s={38} />
    {win > 0 && <g transform={`translate(1830,430) rotate(-12) scale(${win})`}><Cut d={circ(0, 0, 110)} fill={C.red} sh={8} /><T x={0} y={-6} s={40} c="#fff">BEST</T><T x={0} y={40} s={40} c="#fff">ANSWER</T></g>}
    <Diver x={960} y={760} s={0.4} t={t} wow={fade(t, w('best answer'), 0.3)} /></g>;
};

const End: React.FC<SP> = ({ t, w }) => {
  const ab = w('your turn'); const icons: [React.ReactNode, string][] = [[<Coin s={0.7} t={0} />, '0.5 J'], [<Ball s={0.7} />, '22 kJ'], [<Car s={0.5} />, '3 MJ'], [<Iron s={0.7} />, '90 kg'], [<Rod s={0.35} />, '1.5 t'], [<Tower s={0.3} />, '8 kt'], [<Pyramid s={0.3} />, '1 Mt'], [<Mountain s={0.12} />, '36,000 Mt']];
  const recap = 1 - fade(t, ab - 0.3, 0.5);
  return <g><Sky t={t} />
    {recap > 0 && <g opacity={recap}>{icons.map(([ic, lab], i) => { const x = 180 + i * 222; const a = pop(t, 0.4 + i * 0.45);
      return <g key={i} opacity={clamp(a)} transform={`translate(${x},420) scale(${0.8 + 0.2 * eob(a)})`}><Cut d={circ(0, 0, 95)} fill={C.cream} sh={8} /><g transform="translate(0,-5)">{ic}</g><T x={0} y={160} s={36} c={i > 5 ? C.red : C.ink}>{lab}</T></g>; })}</g>}
    {[0, 1].map((i) => { const a = pop(t, ab + 0.3 + i * 0.3); const x = i ? 1300 : 620;
      return <g key={i} opacity={clamp(a)} transform={`translate(${x},540) scale(${0.85 + 0.15 * eob(a)}) rotate(${i ? 2 : -2})`}>
        <Cut d={rect(-300, -330, 600, 640)} fill={C.cream} sh={12} /><T x={0} y={-220} s={120} c={i ? C.blue : C.red}>{i ? 'B' : 'A'}</T>
        <g transform="translate(0,60)">{i ? <Mountain s={0.42} /> : <Pyramid s={1.1} />}</g>
        <T x={0} y={280} s={44}>{i ? 'MOUNT EVEREST' : 'GREAT PYRAMID'}</T></g>; })}
    <Tag x={960} y={95} text="WHICH WOULD YOU WATCH?" a={pop(t, ab + 0.1)} c={C.red} s={52} />
    <Diver x={1760} y={740} s={0.42} t={t} wow={fade(t, ab + 1, 0.3)} /></g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, rules: Rules, penny: Penny, bowling: Bowling, car: CarS, iron: IronS, rod: RodS, tower: TowerS, pyramid: PyramidS, everest: Everest, versions: Versions, end: End };

// page lift: a cream sheet with the chapter title and a torn edge lifts away
const torn = (y: number) => { let d = `M 0 0 H ${W} V ${y}`; for (let i = 24; i >= 0; i--) d += ` L ${i * W / 24} ${y + (rnd(i + 3) - 0.5) * 50}`; return d + ' Z'; };
const SceneView: React.FC<{ comp: React.FC<SP>; w: SP['w']; dur: number; first: boolean; title: string }> = ({ comp: Comp, w, dur, first, title }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0.45, 0.55)); const yy = H - k * (H + 120);
  const cam = 1 + 0.025 * Math.sin(t * 0.15);
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <g transform={`translate(${W / 2},${H / 2}) scale(${cam}) translate(${-W / 2},${-H / 2})`}><Comp t={t} w={w} dur={dur} /></g>
    {k < 1 && <g><path d={torn(yy + 60)} fill={C.shadow} transform="translate(0,14)" /><path d={torn(yy)} fill={C.cream} />
      <T x={W / 2} y={yy - H / 2 + 30} s={130} c={C.red}>{title}</T></g>}</svg></AbsoluteFill>;
};

export const Drop: React.FC<DropProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.sky }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key];
      const w = (word: string, n = 0) => { const hits = sc.sents.filter((s) => s.text.toLowerCase().includes(word.toLowerCase())); return hits[n] ? hits[n].start : 9999; };
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (i === timeline.length - 1 ? 0 : 1)} name={sc.title}>
        <SceneView comp={Comp} w={w} dur={sc.dur} first={i === 0} title={sc.title} /></Sequence>; })}
    <Captions words={words} hot={/\d|EVEREST|MOUNTAIN|BOMB|HIROSHIMA|MEGATON|KILOTON|PYRAMID|MYTH|LANDSLIDE|TSAR|ROD|^A$|^B$/} accent={C.mustard} bottom={70} size={62} />
  </AbsoluteFill>;
};

// thumbnail art: a giant glowing mountain falling onto a city, diver in shock (bottom-right left empty for the frame text)
export const DropThumbArt: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Sky t={0} /><g transform="translate(0,170)"><City /></g>
  <ellipse cx={1180} cy={760} rx={900} ry={170} fill={C.orange} opacity={0.55} /><ellipse cx={1180} cy={740} rx={700} ry={110} fill={C.mustard} opacity={0.7} />
  <g transform="translate(1180,420)"><Mountain s={1.7} glow={1} /></g>
  {[-560, -280, 0, 280, 560].map((dx, i) => <line key={i} x1={1180 + dx} y1={-40} x2={1180 + dx} y2={90} stroke="#ffffff" strokeWidth={12} strokeLinecap="round" opacity={0.85} />)}
  <Diver x={300} y={820} s={0.9} t={0} wow={1} tilt={-12} /></svg></AbsoluteFill>;
