// Short #26: What 6 Months in Space Does to Your Body – PASTEL CLAY look (original, genre only).
// Soft pastel backdrop, chunky "clay" shapes: every shape = darker offset shadow + fill + soft highlight, no outlines.
// "You" = a round clay astronaut. Top HUD: mission-day pill + body card (height, bone). Transition = IRIS POP (a clay ring
// opens the new scene from the centre). No SVG filters. Loop: end → hook art.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type OrbitShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { bg1: '#ffd9c7', bg2: '#d9ccff', ink: '#3b2f5c', suit: '#fbf7f2', suitS: '#d6cfe0', visor: '#7fc8f8', visorS: '#4d9bd1',
  pink: '#ff8fab', pinkS: '#d9637f', mint: '#8fe3c1', mintS: '#5cb894', yellow: '#ffd166', yellowS: '#d9a83c', lav: '#b9a6ff',
  lavS: '#8c78d9', bone: '#fff3d6', boneS: '#d9c8a0', earth: '#6ec6ff', earthS: '#3f93cc', land: '#8fe3a0', red: '#ff6b6b', redS: '#cc4747' };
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

// ---------- clay primitives ----------
const CC: React.FC<{ cx: number; cy: number; r: number; f: string; sh: string; hi?: boolean }> = ({ cx, cy, r, f, sh, hi = true }) => <g>
  <circle cx={cx + r * 0.1} cy={cy + r * 0.14} r={r} fill={sh} />
  <circle cx={cx} cy={cy} r={r} fill={f} />
  {hi && <ellipse cx={cx - r * 0.35} cy={cy - r * 0.4} rx={r * 0.32} ry={r * 0.2} fill="#fff" opacity={0.45} transform={`rotate(-30 ${cx - r * 0.35} ${cy - r * 0.4})`} />}
</g>;
const CR: React.FC<{ x: number; y: number; w: number; h: number; r?: number; f: string; sh: string; d?: number }> = ({ x, y, w, h, r = 30, f, sh, d = 12 }) => <g>
  <rect x={x + d * 0.7} y={y + d} width={w} height={h} rx={r} fill={sh} />
  <rect x={x} y={y} width={w} height={h} rx={r} fill={f} />
  <rect x={x + w * 0.08} y={y + h * 0.1} width={w * 0.35} height={Math.min(16, h * 0.18)} rx={8} fill="#fff" opacity={0.4} />
</g>;
const CP: React.FC<{ d: string; f: string; sh: string; dx?: number; dy?: number }> = ({ d, f, sh, dx = 10, dy = 14 }) => <g>
  <path d={d} fill={sh} transform={`translate(${dx},${dy})`} /><path d={d} fill={f} /></g>;

const Backdrop: React.FC<{ t: number; spin?: number; tint?: string }> = ({ t, spin = 0, tint }) => <g>
  <defs><linearGradient id="bgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={C.bg2} /><stop offset="100%" stopColor={tint || C.bg1} /></linearGradient></defs>
  <rect width={W} height={H} fill="url(#bgg)" />
  <g transform={`rotate(${spin} 540 960)`}>
    {[...Array(14)].map((_, i) => { const x = rnd(i) * W, y = rnd(i + 20) * H, r = 14 + rnd(i + 40) * 40; const dy = Math.sin(t * 0.8 + i) * 12;
      return <circle key={i} cx={x} cy={y + dy} r={r} fill="#fff" opacity={0.18} />; })}
    {[...Array(24)].map((_, i) => <circle key={'s' + i} cx={rnd(i + 60) * W} cy={rnd(i + 90) * H} r={3 + rnd(i + 120) * 4} fill="#fff" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}
  </g>
</g>;

// clay astronaut ("you"). face: puff 0..1 (bigger round head), legs: thin 0..1, wob: wobble angle, flex: arms up
const Naut: React.FC<{ x: number; y: number; s?: number; t: number; puff?: number; thin?: number; wob?: number; flex?: number; tall?: number; dizzy?: number; float?: boolean }> =
  ({ x, y, s = 1, t, puff = 0, thin = 0, wob = 0, flex = 0, tall = 0, dizzy = 0, float }) => {
  const fy = float ? Math.sin(t * 2) * 14 : 0; const rot = float ? Math.sin(t * 1.3) * 6 : wob * Math.sin(t * 6);
  const lw = lerp(46, 24, thin); const torso = 150 + tall * 30; const hr = 78 + puff * 22;
  const armA = lerp(30, -60, flex);
  return <g transform={`translate(${x},${y + fy}) scale(${s}) rotate(${rot})`}>
    {/* legs */}
    <CR x={-56} y={-20} w={lw} h={120} r={lw / 2} f={C.suit} sh={C.suitS} d={8} />
    <CR x={56 - lw} y={-20} w={lw} h={120} r={lw / 2} f={C.suit} sh={C.suitS} d={8} />
    <CR x={-64} y={88} w={lw + 18} h={34} r={17} f={C.lav} sh={C.lavS} d={6} />
    <CR x={46 - lw} y={88} w={lw + 18} h={34} r={17} f={C.lav} sh={C.lavS} d={6} />
    {/* arms */}
    <g transform={`rotate(${armA} -70 ${-torso + 30})`}><CR x={-110} y={-torso + 20} w={44} h={110} r={22} f={C.suit} sh={C.suitS} d={8} /><CC cx={-88} cy={-torso + 136} r={22} f={C.lav} sh={C.lavS} hi={false} /></g>
    <g transform={`rotate(${-armA} 70 ${-torso + 30})`}><CR x={66} y={-torso + 20} w={44} h={110} r={22} f={C.suit} sh={C.suitS} d={8} /><CC cx={88} cy={-torso + 136} r={22} f={C.lav} sh={C.lavS} hi={false} /></g>
    {/* body */}
    <CR x={-76} y={-torso} w={152} h={torso + 10} r={60} f={C.suit} sh={C.suitS} />
    <CR x={-36} y={-torso + 40} w={72} h={50} r={14} f={C.pink} sh={C.pinkS} d={6} />
    {/* head */}
    <CC cx={0} cy={-torso - hr + 16} r={hr} f={C.suit} sh={C.suitS} />
    <CR x={-hr * 0.72} y={-torso - hr * 1.45 + 16} w={hr * 1.44} h={hr * 0.95} r={hr * 0.45} f={C.visor} sh={C.visorS} d={6} />
    <circle cx={-hr * 0.22} cy={-torso - hr * 1.0 + 16} r={8} fill={C.ink} /><circle cx={hr * 0.22} cy={-torso - hr * 1.0 + 16} r={8} fill={C.ink} />
    {puff > 0.3 && <g opacity={puff}><circle cx={-hr * 0.45} cy={-torso - hr * 0.8 + 16} r={14} fill={C.pink} opacity={0.6} /><circle cx={hr * 0.45} cy={-torso - hr * 0.8 + 16} r={14} fill={C.pink} opacity={0.6} /></g>}
    <path d={`M${-18},${-torso - hr * 0.72 + 16} q18,${dizzy > 0 ? -10 : 12} 36,0`} stroke={C.ink} strokeWidth={6} fill="none" strokeLinecap="round" />
    {dizzy > 0 && [0, 1, 2].map((i) => { const a = t * 4 + i * 2.1; return <g key={i} opacity={dizzy}><CC cx={Math.cos(a) * 110} cy={-torso - hr * 2.1 + Math.sin(a) * 26} r={14} f={C.yellow} sh={C.yellowS} hi={false} /></g>; })}
  </g>;
};

const Tag: React.FC<{ x: number; y: number; text: string; size?: number; f?: string; sh?: string; a: number; rot?: number; dark?: boolean }> = ({ x, y, text, size = 60, f = C.yellow, sh = C.yellowS, a, rot = 0, dark = true }) => {
  if (a <= 0) return null; const w = text.length * size * 0.66 + 80, h = size * 1.55;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}><CR x={-w / 2} y={-h / 2} w={w} h={h} r={h / 2} f={f} sh={sh} d={10} />
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={dark ? C.ink : '#fff'} textAnchor="middle">{text}</text></g>;
};

// HUD: mission-day pill + body card
const Hud: React.FC<{ day: string; h: number; bone: number; t: number }> = ({ day, h, bone, t }) => <g>
  <CR x={60} y={80} w={430} h={120} r={60} f="#fff" sh={C.lavS} d={10} />
  <text x={110} y={130} fontFamily={FONT} fontWeight={800} fontSize={28} fill={C.ink} opacity={0.6} letterSpacing={3}>IN SPACE</text>
  <text x={110} y={182} fontFamily={FONT} fontWeight={900} fontSize={50} fill={C.ink}>{day}</text>
  <CR x={540} y={80} w={480} h={250} r={40} f="#fff" sh={C.lavS} d={10} />
  <text x={580} y={140} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.ink} opacity={0.6} letterSpacing={2}>HEIGHT</text>
  <text x={980} y={140} fontFamily={FONT} fontWeight={900} fontSize={44} fill={h > 0.05 ? C.mintS : C.ink} textAnchor="end">{h > 0.05 ? `+${h.toFixed(1)} cm` : '0 cm'}</text>
  <text x={580} y={220} fontFamily={FONT} fontWeight={800} fontSize={30} fill={C.ink} opacity={0.6} letterSpacing={2}>BONE</text>
  <text x={980} y={220} fontFamily={FONT} fontWeight={900} fontSize={44} fill={bone < 99.9 ? C.redS : C.ink} textAnchor="end">{`${bone.toFixed(0)}%`}</text>
  <rect x={580} y={250} width={400} height={44} rx={22} fill={C.boneS} opacity={0.5} />
  <rect x={580} y={250} width={400 * clamp((bone - 90) / 10)} height={44} rx={22} fill={bone < 99.9 ? C.red : C.mint} opacity={0.85 + 0 * t} />
</g>;

// space-station window with Earth
const Window: React.FC<{ t: number }> = ({ t }) => <g>
  <CC cx={830} cy={560} r={150} f={C.lav} sh={C.lavS} hi={false} />
  <circle cx={830} cy={560} r={118} fill="#2a2350" />
  <g><circle cx={830 + Math.sin(t * 0.3) * 6} cy={640} r={90} fill={C.earth} /><circle cx={800} cy={620} r={30} fill={C.land} /><circle cx={860} cy={660} r={22} fill={C.land} /></g>
  <ellipse cx={790} cy={505} rx={40} ry={18} fill="#fff" opacity={0.25} transform="rotate(-30 790 505)" />
</g>;

// ---------- scenes ----------
const HookArt: React.FC<{ t: number; tag?: number }> = ({ t, tag = 1 }) => <g>
  <Backdrop t={t} tint="#ffe3a8" />
  {/* ground */}
  <CR x={-40} y={1200} w={1160} h={400} r={80} f={C.mint} sh={C.mintS} d={14} />
  <Naut x={540} y={1180} s={1.5} t={t} thin={1} wob={9} dizzy={1} />
  <Tag x={330} y={460} text="6 MONTHS" size={64} a={tag} rot={-5} />
  <Hud day="DAY 180" h={0} bone={94} t={t} />
</g>;

const Hook: React.FC<SP> = ({ t, s }) => {
  const flip = prog(t, s(1), 0.25);
  return <g>
    {flip < 1 && <g opacity={1 - flip}><Backdrop t={t} /><Window t={t} />
      <Naut x={460} y={1050} s={1.4} t={t} float flex={0.35 * ease(prog(t, 0.2, 0.5))} />
      <Tag x={330} y={460} text="STRONGER?" size={60} a={pop(t, 0.1)} rot={-5} f={C.mint} sh={C.mintS} />
      <Hud day="DAY 1" h={0} bone={100} t={t} /></g>}
    {flip > 0 && <g opacity={flip}><HookArt t={t} tag={pop(t, s(1))} />
      <Tag x={330} y={590} text="CAN BARELY WALK" size={40} a={pop(t, s(2))} rot={-5} f={C.pink} sh={C.pinkS} /></g>}
  </g>;
};

const Day: React.FC<SP> = ({ t, s }) => {
  const puff = ease(prog(t, s(2), 0.6)), thin = ease(prog(t, s(3), 0.6));
  return <g><Backdrop t={t} /><Window t={t} />
    <Naut x={560} y={1330} s={1.25} t={t} float puff={puff} thin={thin} />
    {/* fluid drops rising */}
    {[...Array(8)].map((_, i) => { const k = (t * 0.7 + i / 8) % 1; const a = fade(t, s(1), 0.3);
      return <g key={i} opacity={a * (1 - k)}><CC cx={250 + (i % 2) * 380} cy={1150 - k * 600} r={16} f={C.visor} sh={C.visorS} hi={false} /></g>; })}
    <Tag x={330} y={460} text="FLUID ↑" size={58} a={pop(t, s(1))} rot={-5} f={C.visor} sh={C.visorS} />
    <Tag x={330} y={580} text="PUFFY FACE" size={46} a={pop(t, s(2))} rot={-5} f={C.pink} sh={C.pinkS} />
    <Tag x={330} y={690} text="BIRD LEGS" size={46} a={pop(t, s(3))} rot={-5} />
    <Hud day="DAY 1" h={0} bone={100} t={t} />
  </g>;
};

const Week: React.FC<SP> = ({ t, s }) => {
  const g = ease(prog(t, 0.3, 1.6)); const h = 5 * ease(prog(t, s(1), 1.2));
  return <g><Backdrop t={t} />
    {/* spine of clay discs spreading apart */}
    <g transform="translate(330,0)">{[...Array(9)].map((_, i) => { const y = 1180 - i * (62 + g * 12);
      return <g key={i}><CR x={-70} y={y} w={140} h={44} r={22} f={C.bone} sh={C.boneS} d={8} />{i < 8 && <rect x={-40} y={y - 14 - g * 12} width={80} height={14 + g * 12} rx={7} fill={C.pink} opacity={0.7} />}</g>; })}</g>
    {/* ruler */}
    <CR x={640} y={500} w={120} h={760} r={20} f={C.yellow} sh={C.yellowS} />
    {[...Array(16)].map((_, i) => <rect key={i} x={640} y={540 + i * 44} width={i % 4 === 0 ? 60 : 34} height={6} rx={3} fill={C.ink} opacity={0.6} />)}
    <g transform={`translate(0,${-h * 22})`}><rect x={600} y={800} width={210} height={10} rx={5} fill={C.redS} /></g>
    <Naut x={900} y={1250} s={0.9} t={t} tall={g} float />
    <Tag x={330} y={460} text="SPINE STRETCH" size={50} a={pop(t, 0.1)} rot={-5} f={C.bone} sh={C.boneS} />
    <Tag x={915} y={830} text={`+${h.toFixed(0)} CM`} size={56} a={pop(t, s(1))} rot={4} f={C.mint} sh={C.mintS} />
    <Hud day="DAY 14" h={h} bone={100} t={t} />
  </g>;
};

const Bone: React.FC<{ x: number; y: number; s: number; holes: number }> = ({ x, y, s, holes }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <CP d="M-60,-300 a50,50 0 1,1 60,-30 a50,50 0 1,1 60,30 L40,300 a50,50 0 1,1 -60,30 a50,50 0 1,1 -60,-30Z" f={C.bone} sh={C.boneS} />
  {[...Array(18)].map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 60} cy={-260 + rnd(i + 30) * 520} r={6 + rnd(i + 60) * 9} fill={C.boneS} opacity={clamp(holes * 6 - i * 0.3)} />)}
</g>;
const Month: React.FC<SP> = ({ t, dur }) => {
  const m = Math.min(6, Math.floor(1 + ease(prog(t, 0.2, dur - 0.8)) * 6)); const bone = 100 - m * 1;
  return <g><Backdrop t={t} />
    <Bone x={380} y={900} s={1.05} holes={(m - 1) / 5} />
    {/* month calendar pips */}
    {[...Array(6)].map((_, i) => <g key={i}><CC cx={710 + (i % 2) * 150} cy={620 + Math.floor(i / 2) * 170} r={56} f={i < m ? C.red : '#fff'} sh={i < m ? C.redS : C.lavS} />
      <text x={710 + (i % 2) * 150} y={636 + Math.floor(i / 2) * 170} fontFamily={FONT} fontWeight={900} fontSize={44} fill={i < m ? '#fff' : C.ink} textAnchor="middle">{`M${i + 1}`}</text></g>)}
    <Tag x={330} y={460} text="−1% / MONTH" size={52} a={pop(t, 0.1)} rot={-5} f={C.red} sh={C.redS} dark={false} />
    <Tag x={780} y={1180} text="HIPS + LEGS" size={40} a={pop(t, 0.8)} rot={3} f={C.bone} sh={C.boneS} />
    <Hud day={`MONTH ${m}`} h={5} bone={bone} t={t} />
  </g>;
};

const Land: React.FC<SP> = ({ t, s }) => {
  const down = ease(prog(t, 0, 1.0)); const spin = prog(t, s(2), 0.3) > 0 ? Math.sin(t * 2.5) * 10 * fade(t, s(2), 0.4) : 0;
  return <g><Backdrop t={t} spin={spin} tint="#ffe3a8" />
    <g transform={`rotate(${spin} 540 1300)`}><CR x={-40} y={1200} w={1160} h={400} r={80} f={C.mint} sh={C.mintS} d={14} /></g>
    {/* capsule + parachute */}
    <g transform={`translate(760,${lerp(300, 1110, down)})`} opacity={1 - fade(t, s(1) + 0.4, 0.3)}>
      <CP d="M-150,-330 Q0,-470 150,-330 L40,-130 L-40,-130Z" f={C.pink} sh={C.pinkS} />
      <line x1={-110} y1={-330} x2={-40} y2={-90} stroke={C.ink} strokeWidth={4} /><line x1={110} y1={-330} x2={40} y2={-90} stroke={C.ink} strokeWidth={4} />
      <CP d="M-80,0 L-50,-100 L50,-100 L80,0Z" f="#fff" sh={C.suitS} />
    </g>
    {prog(t, s(1), 0.1) > 0 && <Naut x={480} y={1180} s={1.4} t={t} thin={1} wob={10 * fade(t, s(2), 0.3)} dizzy={fade(t, s(2), 0.3)} />}
    <Tag x={330} y={460} text="LANDING" size={58} a={pop(t, s(1))} rot={-5} />
    <Tag x={330} y={590} text="1 G IS BACK" size={46} a={pop(t, s(2))} rot={-5} f={C.lav} sh={C.lavS} dark={false} />
    <Tag x={330} y={710} text="ROOM SPINS" size={46} a={pop(t, s(2) + 0.6)} rot={-5} f={C.pink} sh={C.pinkS} />
    <Hud day="DAY 180" h={5} bone={94} t={t} />
  </g>;
};

const Twist: React.FC<SP> = ({ t, s }) => {
  const shrink = ease(prog(t, 0.2, 1.2)); const grid = fade(t, s(2), 0.4); const hl = prog(t, s(2) + 0.8, 1.6);
  return <g><Backdrop t={t} />
    {grid < 1 && <g opacity={1 - grid}>
      <CR x={640} y={500} w={120} h={760} r={20} f={C.yellow} sh={C.yellowS} />
      {[...Array(16)].map((_, i) => <rect key={i} x={640} y={540 + i * 44} width={i % 4 === 0 ? 60 : 34} height={6} rx={3} fill={C.ink} opacity={0.6} />)}
      <g transform={`translate(0,${-(5 - 5 * shrink) * 22})`}><rect x={600} y={800} width={210} height={10} rx={5} fill={C.redS} /></g>
      <Naut x={380} y={1250} s={1.1} t={t} tall={1 - shrink} />
      <Tag x={330} y={460} text="HEIGHT: WEEKS" size={50} a={pop(t, 0.1)} rot={-5} f={C.mint} sh={C.mintS} />
    </g>}
    {grid > 0 && <g opacity={grid}>
      {[...Array(17)].map((_, i) => { const col = i % 5, row = Math.floor(i / 5); const weak = i < 9 && hl * 9 > i;
        return <g key={i} transform={`translate(${170 + col * 185},${760 + row * 190}) scale(0.42)`}>{weak && <circle cx={0} cy={-80} r={230} fill={C.red} opacity={0.45} />}<Naut x={0} y={160} t={t + i} thin={weak ? 1 : 0} /></g>; })}
      <Tag x={330} y={460} text="9 OF 17" size={62} a={pop(t, s(2) + 0.6)} rot={-5} f={C.red} sh={C.redS} dark={false} />
      <Tag x={700} y={1520 - 220} text="1 YEAR LATER" size={44} a={pop(t, s(2) + 2.2)} rot={3} />
    </g>}
    <Hud day="HOME" h={5 - 5 * shrink} bone={94} t={t} />
  </g>;
};

const End: React.FC<SP> = ({ t, s }) => {
  const loop = prog(t, s(2) + 0.9, 0.4);
  return <g><Backdrop t={t} /><Window t={t} />
    <Naut x={540} y={1080} s={1.3} t={t} float />
    <g transform={`translate(270,700) scale(${pop(t, s(1))})`}><CC cx={0} cy={0} r={110} f={C.mint} sh={C.mintS} /><text y={22} fontFamily={FONT} fontWeight={900} fontSize={62} fill={C.ink} textAnchor="middle">YES</text></g>
    <g transform={`translate(810,700) scale(${pop(t, s(1) + 0.2)})`}><CC cx={0} cy={0} r={110} f={C.red} sh={C.redS} /><text y={22} fontFamily={FONT} fontWeight={900} fontSize={62} fill="#fff" textAnchor="middle">NO</text></g>
    <Tag x={540} y={460} text="WOULD YOU GO?" size={60} a={pop(t, 0.1)} rot={-3} />
    {loop > 0 && <g opacity={loop}><HookArt t={0} /></g>}
  </g>;
};

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, day: Day, week: Week, month: Month, land: Land, twist: Twist, end: End };

// IRIS POP: a clay ring opens the new scene from the centre
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; idx: number }> = ({ comp: Comp, s, dur, first, idx }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.42)); const r = k * 1200;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><clipPath id={`ir${idx}`}><circle cx={540} cy={900} r={r} /></clipPath></defs>
    <g clipPath={k < 1 ? `url(#ir${idx})` : undefined}><Comp t={t} s={s} dur={dur} /></g>
    {k < 1 && <g><circle cx={540 + 8} cy={900 + 12} r={r} fill="none" stroke={C.lavS} strokeWidth={40} /><circle cx={540} cy={900} r={r} fill="none" stroke={C.lav} strokeWidth={40} /></g>}
  </svg></AbsoluteFill>;
};

export const OrbitShort: React.FC<OrbitShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.bg1 }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.42 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} idx={i} /></Sequence>; })}
    <Captions words={words} hot={/\d|SIX|MONTHS?|WEEK|TWO|ONE|DAY|FACE|LEGS|SPINE|TALLER|BONES?|PERCENT|LAND|GRAVITY|SPINS|HEIGHT|NINE|SEVENTEEN|YEAR|WALK|STRONGER|YES|NO\b/i} accent={C.yellow} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art: the hook moment, bigger hero (BIG HERO frame added by thumb_hero.js)
export const OrbitShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Backdrop t={0.5} tint="#ffe3a8" />
  <CR x={-40} y={1380} w={1160} h={600} r={80} f={C.mint} sh={C.mintS} d={14} />
  <Naut x={560} y={1360} s={1.9} t={0.3} thin={1} wob={9} dizzy={1} />
</svg></AbsoluteFill>;
