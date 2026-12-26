// Short #27: The Sound That Can Burst Your Eardrums – RISOGRAPH ZINE look (original, genre only).
// Cream paper + fixed speckles, two "inks" (riso blue + fluorescent pink) printed slightly out of register (every shape = pink copy
// offset + blue/ink copy), yellow third ink, fixed halftone dot pattern (SVG pattern, no filters). "You" = our bubble diver.
// Top HUD: a decibel dial whose needle climbs 60 → 194. Transition = SOUND-WAVE WIPE (a wavy edge sweeps the new page in).
// Loop: end → hook art.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Timeline, toWords } from '../timeline';

export type LoudShortProps = { folder: string; timeline: Timeline };

const W = 1080, H = 1920;
const C = { paper: '#f4ecdc', paper2: '#eadfc8', blue: '#2563c9', blueL: '#8fb3ee', pink: '#ff4f9a', pinkL: '#ffb3d1', yellow: '#ffd23f',
  ink: '#1d1a2e', red: '#e8323c', skin: '#ffd7b8', sea: '#3d7be0' };
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (x: number) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const back = (x: number) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const prog = (t: number, a: number, d = 0.5) => clamp((t - a) / d);
const pop = (t: number, a: number, d = 0.35) => back(prog(t, a, d));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const FONT = 'Montserrat, sans-serif';
type SP = { t: number; s: (i: number) => number; dur: number };
const MIS = { x: 7, y: 5 }; // misregistration offset of the pink plate

// ---------- riso primitives: pink plate under, main ink on top ----------
const RP: React.FC<{ d: string; f: string; p?: string; sw?: number; stroke?: string }> = ({ d, f, p = C.pink, sw, stroke }) => <g>
  <path d={d} fill={stroke ? 'none' : p} stroke={stroke ? p : undefined} strokeWidth={sw} transform={`translate(${MIS.x},${MIS.y})`} opacity={0.85} strokeLinecap="round" />
  <path d={d} fill={stroke ? 'none' : f} stroke={stroke} strokeWidth={sw} strokeLinecap="round" />
</g>;
const RC: React.FC<{ cx: number; cy: number; r: number; f: string; p?: string; sw?: number; stroke?: string; op?: number }> = ({ cx, cy, r, f, p = C.pink, sw, stroke, op = 1 }) => <g opacity={op}>
  <circle cx={cx + MIS.x} cy={cy + MIS.y} r={r} fill={stroke ? 'none' : p} stroke={stroke ? p : undefined} strokeWidth={sw} opacity={0.85} />
  <circle cx={cx} cy={cy} r={r} fill={stroke ? 'none' : f} stroke={stroke} strokeWidth={sw} />
</g>;
const RR: React.FC<{ x: number; y: number; w: number; h: number; r?: number; f: string; p?: string }> = ({ x, y, w, h, r = 0, f, p = C.pink }) => <g>
  <rect x={x + MIS.x} y={y + MIS.y} width={w} height={h} rx={r} fill={p} opacity={0.85} />
  <rect x={x} y={y} width={w} height={h} rx={r} fill={f} />
</g>;
const RT: React.FC<{ x: number; y: number; text: string; size: number; f?: string; p?: string; anchor?: 'start' | 'middle' | 'end'; weight?: number; ls?: number }> =
  ({ x, y, text, size, f = C.ink, p = C.pink, anchor = 'middle', weight = 900, ls = 0 }) => <g>
  <text x={x + MIS.x * 0.7} y={y + MIS.y * 0.7} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={p} textAnchor={anchor} letterSpacing={ls} opacity={0.9}>{text}</text>
  <text x={x} y={y} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={f} textAnchor={anchor} letterSpacing={ls}>{text}</text>
</g>;

const Paper: React.FC<{ tint?: string }> = ({ tint }) => <g>
  <defs>
    <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="11" cy="11" r="4.5" fill={C.blue} /></pattern>
    <pattern id="dotsP" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="4" fill={C.pink} /></pattern>
  </defs>
  <rect width={W} height={H} fill={tint || C.paper} />
  {[...Array(90)].map((_, i) => <circle key={i} cx={rnd(i) * W} cy={rnd(i + 300) * H} r={1 + rnd(i + 600) * 2.4} fill={C.ink} opacity={0.12} />)}
  {[...Array(30)].map((_, i) => <rect key={'f' + i} x={rnd(i + 900) * W} y={rnd(i + 950) * H} width={20 + rnd(i + 990) * 40} height={1.5} fill={C.ink} opacity={0.07} transform={`rotate(${rnd(i + 1000) * 180} ${rnd(i + 900) * W} ${rnd(i + 950) * H})`} />)}
</g>;

// expanding sound rings from (cx,cy)
const Rings: React.FC<{ cx: number; cy: number; t: number; max?: number; n?: number; speed?: number; col?: string; sw?: number }> = ({ cx, cy, t, max = 900, n = 4, speed = 0.9, col = C.blue, sw = 10 }) => <g>
  {[...Array(n)].map((_, i) => { const k = ((t * speed + i / n) % 1); const r = 40 + k * max;
    return <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={i % 2 ? C.pink : col} strokeWidth={sw * (1 - k * 0.6)} opacity={1 - k} />; })}
</g>;

// bubble diver ("you"). ears: hands on ears 0..1, hurt: x-eyes 0..1, shake: jitter
const Diver: React.FC<{ x: number; y: number; s?: number; t: number; ears?: number; hurt?: number; shake?: number; mouth?: 'o' | 'smile' | 'flat'; talk?: number }> =
  ({ x, y, s = 1, t, ears = 0, hurt = 0, shake = 0, mouth = 'smile', talk = 0 }) => {
  const jx = shake * Math.sin(t * 60) * 6, jy = shake * Math.cos(t * 53) * 5;
  const armL = lerp(20, -130, ears), armR = lerp(-20, 130, ears);
  const mo = talk > 0 ? 6 + Math.abs(Math.sin(t * 14)) * 14 * talk : 0;
  return <g transform={`translate(${x + jx},${y + jy}) scale(${s})`}>
    {/* legs */}
    <RR x={-46} y={40} w={34} h={90} r={17} f={C.yellow} /><RR x={12} y={40} w={34} h={90} r={17} f={C.yellow} />
    {/* body */}
    <RR x={-70} y={-90} w={140} h={150} r={60} f={C.yellow} />
    {/* arms */}
    <g transform={`rotate(${armL} -60 -70)`}><RR x={-84} y={-80} w={34} h={120} r={17} f={C.yellow} /></g>
    <g transform={`rotate(${armR} 60 -70)`}><RR x={50} y={-80} w={34} h={120} r={17} f={C.yellow} /></g>
    {/* head + bubble helmet */}
    <circle cx={0} cy={-170} r={70} fill={C.skin} />
    {hurt > 0.5 ? <g stroke={C.ink} strokeWidth={8} strokeLinecap="round">
      <path d="M-36,-192 l22,22 M-14,-192 l-22,22" /><path d="M14,-192 l22,22 M36,-192 l-22,22" /></g>
      : <g><circle cx={-25} cy={-180} r={9} fill={C.ink} /><circle cx={25} cy={-180} r={9} fill={C.ink} /></g>}
    {mouth === 'o' || mo > 0 ? <ellipse cx={0} cy={-138} rx={14} ry={Math.max(10, mo)} fill={C.ink} />
      : mouth === 'flat' ? <path d="M-18,-138 h36" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
      : <path d="M-20,-142 q20,16 40,0" stroke={C.ink} strokeWidth={7} fill="none" strokeLinecap="round" />}
    <RC cx={0} cy={-172} r={98} f="none" stroke={C.blue} sw={9} />
    <path d="M-60,-220 q20,-30 50,-38" stroke="#fff" strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>;
};

const Tag: React.FC<{ x: number; y: number; text: string; size?: number; f?: string; tc?: string; a: number; rot?: number }> = ({ x, y, text, size = 62, f = C.yellow, tc = C.ink, a, rot = 0 }) => {
  if (a <= 0) return null; const w = text.length * size * 0.68 + 70, h = size * 1.5;
  return <g transform={`translate(${x},${y}) rotate(${rot}) scale(${a})`}><RR x={-w / 2} y={-h / 2} w={w} h={h} r={10} f={f} />
    <text x={0} y={size * 0.36} fontFamily={FONT} fontWeight={900} fontSize={size} fill={tc} textAnchor="middle">{text}</text></g>;
};

// burst star (eardrum pop / blast)
const Burst: React.FC<{ x: number; y: number; r: number; a: number; f?: string }> = ({ x, y, r, a, f = C.red }) => {
  if (a <= 0) return null; const pts = [...Array(16)].map((_, i) => { const ang = (i / 16) * Math.PI * 2; const rr = i % 2 ? r * 0.5 : r; return `${x + Math.cos(ang) * rr * a},${y + Math.sin(ang) * rr * a}`; }).join(' ');
  return <RP d={`M${pts.replace(/ /g, ' L')} Z`} f={f} p={C.yellow} />;
};

// HUD: decibel dial (top). db = needle value
const Dial: React.FC<{ db: number; t: number; label?: string }> = ({ db, t, label }) => {
  const cx = 540, cy = 360, R = 250; const ang = (v: number) => Math.PI + (clamp(v, 0, 200) / 200) * Math.PI;
  const pt = (v: number, r: number) => [cx + Math.cos(ang(v)) * r, cy + Math.sin(ang(v)) * r];
  const arc = (a: number, b: number, r: number) => { const [x1, y1] = pt(a, r), [x2, y2] = pt(b, r); return `M${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2}`; };
  const jitter = db > 140 ? Math.sin(t * 40) * (db - 140) * 0.04 : 0;
  const [nx, ny] = pt(db + jitter, R - 40);
  return <g>
    <RR x={cx - R - 50} y={cy - R - 50} w={2 * R + 100} h={R + 200} r={30} f={C.paper2} p={C.blue} />
    <path d={arc(0, 120, R - 10)} stroke={C.blue} strokeWidth={34} fill="none" />
    <path d={arc(120, 150, R - 10)} stroke={C.yellow} strokeWidth={34} fill="none" />
    <path d={arc(150, 200, R - 10)} stroke={C.red} strokeWidth={34} fill="none" />
    {[0, 60, 120, 150, 194].map((v) => { const [x1, y1] = pt(v, R - 34), [x2, y2] = pt(v, R + 12), [tx, ty] = pt(v, R - 72);
      return <g key={v}><line x1={x1} y1={y1} x2={x2} y2={y2} stroke={C.ink} strokeWidth={6} />
        <text x={tx} y={ty + 10} fontFamily={FONT} fontWeight={800} fontSize={26} fill={C.ink} textAnchor="middle">{v}</text></g>; })}
    <line x1={cx + MIS.x} y1={cy + MIS.y} x2={nx + MIS.x} y2={ny + MIS.y} stroke={C.pink} strokeWidth={14} strokeLinecap="round" />
    <line x1={cx} y1={cy} x2={nx} y2={ny} stroke={C.ink} strokeWidth={14} strokeLinecap="round" />
    <RC cx={cx} cy={cy} r={26} f={C.ink} />
    <text x={cx} y={cy + 4} fontFamily={FONT} fontWeight={900} fontSize={0} fill={C.ink}>.</text>
    <RT x={cx} y={cy + 118} text={label ?? `${Math.round(db)} dB`} size={60} f={db >= 150 ? C.red : C.ink} p={db >= 150 ? C.yellow : C.pink} />
    <text x={cx} y={cy - R - 14} fontFamily={FONT} fontWeight={800} fontSize={26} fill={C.ink} opacity={0.65} textAnchor="middle" letterSpacing={6}>DECIBELS</text>
  </g>;
};

// ---------- scenes ----------
const Sea: React.FC<{ t: number; y?: number }> = ({ t, y = 1180 }) => <g>
  <rect x={0} y={y} width={W} height={H - y} fill={C.sea} />
  <rect x={0} y={y} width={W} height={H - y} fill="url(#dots)" opacity={0.35} />
  {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-200 + ((t * 60 + i * 90) % 200)},${y + 40 + i * 70} ${[...Array(9)].map((_, k) => `q50,-22 100,0 t100,0`).join(' ')}`} stroke={i % 2 ? C.pinkL : '#fff'} strokeWidth={6} fill="none" opacity={0.7} />)}
</g>;
const Volcano: React.FC<{ x: number; y: number; s: number; t: number; boom: number }> = ({ x, y, s, t, boom }) => <g transform={`translate(${x},${y}) scale(${s})`}>
  <RP d="M-160,0 L-40,-150 L40,-150 L160,0 Z" f={C.ink} p={C.blue} />
  <path d="M-40,-150 L40,-150 L20,-120 L-20,-120 Z" fill={C.red} />
  {[...Array(6)].map((_, i) => { const k = (t * 0.6 + i / 6) % 1; return <circle key={i} cx={Math.sin(i * 2) * 50 * k} cy={-170 - k * 260 * boom} r={(30 + k * 60) * boom} fill={i % 2 ? C.paper2 : '#cfc4b0'} opacity={(1 - k) * boom} />; })}
</g>;
const Ship: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => { const bob = Math.sin(t * 2) * 6;
  return <g transform={`translate(${x},${y + bob}) rotate(${Math.sin(t * 1.6) * 2})`}>
    <RR x={-12} y={-420} w={22} h={420} f={C.ink} p={C.blue} />
    <RP d="M10,-400 L200,-150 L10,-150 Z" f="#fff" p={C.pinkL} />
    <RP d="M-300,0 L300,0 L230,110 L-230,110 Z" f={C.red} p={C.yellow} />
    <rect x={-240} y={40} width={480} height={14} fill={C.ink} />
  </g>; };

const HookArt: React.FC<{ t: number; db?: number; tag?: number; burst?: number }> = ({ t, db = 172, tag = 1, burst = 1 }) => <g>
  <Paper />
  <rect x={0} y={640} width={W} height={540} fill={C.pinkL} opacity={0.55} />
  <Volcano x={900} y={1180} s={0.8} t={t} boom={1} />
  <Rings cx={900} cy={1040} t={t} max={1100} n={5} speed={1.1} />
  <Sea t={t} />
  <Ship x={430} y={1190} t={t} />
  <Diver x={290} y={1050} s={1.05} t={t} ears={1} hurt={burst} shake={burst} mouth="o" />
  <Burst x={190} y={830} r={75} a={burst} /><Burst x={390} y={830} r={75} a={burst} />
  <Tag x={800} y={760} text="64 KM" size={68} a={tag} rot={6} />
  <Dial db={db} t={t} />
</g>;
const Hook: React.FC<SP> = ({ t, s }) => {
  const b = pop(t, s(1), 0.3); const q = prog(t, s(2), 0.3);
  return <g>
    <HookArt t={t} db={q > 0 ? lerp(172, 0, ease(q)) : lerp(150, 172, ease(prog(t, 0, 0.8)))} tag={pop(t, 0.05)} burst={b} />
    {q > 0 && <Tag x={540} y={560} text="TOO LOUD?" size={58} f={C.blue} tc="#fff" a={pop(t, s(2) + 0.1)} rot={-3} />}
  </g>;
};
const Talk: React.FC<SP> = ({ t, s }) => <g>
  <Paper />
  <rect x={0} y={1180} width={W} height={740} fill="url(#dots)" opacity={0.25} />
  <Diver x={330} y={1180} s={1} t={t} talk={1} />
  <Diver x={760} y={1180} s={1} t={t + 0.4} talk={Math.sin(t * 3) > 0 ? 1 : 0} mouth="smile" />
  <g transform={`translate(330,760) scale(${pop(t, 0.2)})`}><RP d="M-130,-70 h260 a30,30 0 0 1 30,30 v80 a30,30 0 0 1 -30,30 h-170 l-40,40 v-40 h-50 a30,30 0 0 1 -30,-30 v-80 a30,30 0 0 1 30,-30 Z" f="#fff" p={C.blue} />
    <text x={0} y={18} fontFamily={FONT} fontWeight={900} fontSize={54} fill={C.ink} textAnchor="middle">hi!</text></g>
  <g transform={`translate(760,720) scale(${pop(t, 0.6)})`}><RP d="M-130,-70 h260 a30,30 0 0 1 30,30 v80 a30,30 0 0 1 -30,30 h-50 v40 l-40,-40 h-170 a30,30 0 0 1 -30,-30 v-80 a30,30 0 0 1 30,-30 Z" f="#fff" p={C.blue} />
    <text x={0} y={18} fontFamily={FONT} fontWeight={900} fontSize={54} fill={C.ink} textAnchor="middle">hey :)</text></g>
  <Dial db={lerp(0, 60, ease(prog(t, 0, 0.6)))} t={t} />
</g>;
const Rock: React.FC<SP> = ({ t, s }) => { const hurt = prog(t, s(2), 0.2); const beat = Math.abs(Math.sin(t * 8));
  return <g>
    <Paper tint="#f1e3e8" />
    {[...Array(7)].map((_, i) => <path key={i} d={`M540,520 L${80 + i * 150},1400`} stroke={i % 2 ? C.pink : C.yellow} strokeWidth={60} opacity={0.25} />)}
    {[0, 1].map((i) => { const x = i ? 850 : 230; return <g key={i} transform={`translate(${x},950) scale(${1 + beat * 0.04})`}>
      <RR x={-120} y={-240} w={240} h={420} r={16} f={C.ink} p={C.blue} />
      <circle cx={0} cy={-120} r={70} fill="#3a3550" /><circle cx={0} cy={-120} r={30 + beat * 6} fill={C.pink} />
      <circle cx={0} cy={60} r={90} fill="#3a3550" /><circle cx={0} cy={60} r={40 + beat * 8} fill={C.blue} /></g>; })}
    <Rings cx={230} cy={890} t={t} max={500} n={3} speed={1.6} /><Rings cx={850} cy={890} t={t + 0.3} max={500} n={3} speed={1.6} />
    <Diver x={540} y={1330} s={0.95} t={t} ears={hurt} shake={hurt * 0.6} mouth={hurt ? 'o' : 'smile'} />
    <Tag x={540} y={720} text="PAIN" size={70} f={C.red} tc="#fff" a={pop(t, s(2))} rot={-4} />
    <Dial db={lerp(60, 120, ease(prog(t, 0, 0.6)))} t={t} />
  </g>; };
const Ear: React.FC<{ t: number; tear: number; db: number }> = ({ t, tear, db }) => { const vib = Math.sin(t * 50) * (1 - tear) * 16;
  return <g>
    <Paper />
    {/* big ear outline */}
    <RP d="M300,1500 C120,1300 140,820 420,720 C680,630 860,820 820,1050 C800,1180 700,1200 680,1320 C660,1440 560,1520 470,1500" f="none" stroke={C.ink} sw={34} />
    <RP d="M420,1300 C330,1150 380,960 500,930 C600,905 660,990 640,1060" f="none" stroke={C.ink} sw={22} />
    {/* canal + eardrum */}
    <rect x={560} y={1060} width={260} height={90} fill={C.pinkL} />
    <Rings cx={200} cy={1105} t={t} max={420} n={4} speed={2} sw={8} />
    <g transform={`translate(${830 + vib * 0.3},1105)`}>
      <ellipse cx={0} cy={0} rx={30 + Math.abs(vib)} ry={110} fill={C.pink} stroke={C.ink} strokeWidth={6} />
      {tear > 0 && <path d={`M-10,-80 L12,-30 L-8,10 L14,60 L-4,96`} stroke={C.ink} strokeWidth={8} fill="none" strokeDasharray={300} strokeDashoffset={300 * (1 - tear)} />}
    </g>
    <Tag x={830} y={880} text="EARDRUM" size={46} f="#fff" a={1} rot={4} />
    <Burst x={830} y={1105} r={150} a={tear * 0.9} f={C.yellow} />
    <Dial db={db} t={t} />
  </g>; };
const EarS: React.FC<SP> = ({ t, s }) => <Ear t={t} tear={prog(t, s(1) + 0.3, 0.4)} db={lerp(120, 150, ease(prog(t, 0, 0.6)))} />;
const Chest: React.FC<SP> = ({ t, s }) => { const hit = (t * 1.4) % 1; const recoil = Math.max(0, 1 - Math.abs(hit - 0.7) * 6);
  return <g>
    <Paper tint="#e9eef8" />
    {[0, 1, 2].map((i) => { const x = lerp(-200, 520, ((t * 1.4 + i / 3) % 1)); return <g key={i} opacity={0.9}>
      <RP d={`M${x},760 q60,300 0,640`} f="none" stroke={C.blue} sw={36} /></g>; })}
    <Diver x={720 + recoil * 30} y={1360} s={1.35} t={t} mouth="o" shake={recoil} />
    <Burst x={660} y={1170} r={90} a={recoil * 0.9} />
    <Tag x={330} y={720} text="AIR = A PUNCH" size={50} f={C.yellow} a={pop(t, 0.3)} rot={-3} />
    <Dial db={lerp(150, 170, ease(prog(t, 0, 0.6)))} t={t} />
  </g>; };
const Limit: React.FC<SP> = ({ t, s }) => { const shock = prog(t, s(2), 0.5);
  const wave = [...Array(60)].map((_, i) => { const x = i * 20; const ph = (x / 120 + t * 3) * Math.PI * 2;
    const smooth = Math.sin(ph) * 150; const saw = (((x / 120 + t * 3) % 1) * 2 - 1) * 170; return `${x},${1100 + lerp(smooth, saw, shock)}`; }).join(' L');
  return <g>
    <Paper />
    <rect x={0} y={880} width={W} height={440} fill="url(#dotsP)" opacity={0.25} />
    <path d={`M${wave}`} stroke={C.pink} strokeWidth={22} fill="none" transform={`translate(${MIS.x},${MIS.y})`} strokeLinejoin="round" />
    <path d={`M${wave}`} stroke={C.blue} strokeWidth={22} fill="none" strokeLinejoin="round" />
    <Tag x={540} y={760} text="MAX FOR AIR" size={56} f={C.red} tc="#fff" a={pop(t, s(1))} rot={-3} />
    <Tag x={540} y={1400} text="SHOCK WAVE" size={64} f={C.yellow} a={pop(t, s(2) + 0.2)} rot={3} />
    <Dial db={lerp(170, 194, ease(prog(t, 0, 0.7)))} t={t} />
  </g>; };
const Twist: React.FC<SP> = ({ t, s }) => { const r1 = ease(prog(t, s(1), 0.8)), r2 = ease(prog(t, s(2), 1.4));
  const kx = 330, ky = 1050;
  return <g>
    <Paper tint="#eaf1fb" />
    <rect x={0} y={560} width={W} height={1000} fill="url(#dots)" opacity={0.16} />
    {/* abstract islands */}
    <RP d="M60,900 q80,-60 170,-10 q60,40 140,20 l-10,60 q-120,40 -300,-10 Z" f={C.yellow} p={C.pink} />
    <RP d="M560,1180 q90,-40 200,0 q50,30 150,10 l-20,50 q-150,30 -320,-10 Z" f={C.yellow} p={C.pink} />
    <RP d="M760,760 q60,-30 120,0 l-10,40 q-60,10 -110,-10 Z" f={C.yellow} p={C.pink} />
    <Volcano x={kx} y={ky + 30} s={0.35} t={t} boom={1} />
    <circle cx={kx} cy={ky} r={170 * r1} fill="none" stroke={C.red} strokeWidth={14} strokeDasharray="30 18" />
    <circle cx={kx} cy={ky} r={1400 * r2} fill="none" stroke={C.blue} strokeWidth={18} opacity={0.9} />
    <Tag x={540} y={680} text="1883" size={74} f={C.ink} tc={C.yellow} a={pop(t, 0.1)} rot={-4} />
    <Tag x={kx + 120} y={ky - 230} text="172 dB @ 160 KM" size={42} f={C.red} tc="#fff" a={pop(t, s(1) + 0.3)} rot={3} />
    <Tag x={700} y={1360} text="HEARD 4,800 KM" size={48} f={C.blue} tc="#fff" a={pop(t, s(2) + 0.5)} rot={-3} />
    <Dial db={172} t={t} />
  </g>; };
const End: React.FC<SP> = ({ t, s }) => { const loop = prog(t, s(1) + 0.9, 0.4);
  return <g>
    {loop < 1 && <g opacity={1 - loop}>
      <Paper />
      <Diver x={540} y={1360} s={1} t={t} mouth="o" ears={0.5} />
      <g transform={`translate(290,830) scale(${pop(t, 0.2)})`}><RR x={-200} y={-120} w={400} h={240} r={30} f={C.blue} p={C.yellow} />
        <text x={0} y={-20} fontFamily={FONT} fontWeight={900} fontSize={60} fill="#fff" textAnchor="middle">A</text>
        <text x={0} y={70} fontFamily={FONT} fontWeight={900} fontSize={66} fill="#fff" textAnchor="middle">120 dB</text></g>
      <g transform={`translate(790,830) scale(${pop(t, 0.5)})`}><RR x={-200} y={-120} w={400} h={240} r={30} f={C.red} p={C.yellow} />
        <text x={0} y={-20} fontFamily={FONT} fontWeight={900} fontSize={60} fill="#fff" textAnchor="middle">B</text>
        <text x={0} y={70} fontFamily={FONT} fontWeight={900} fontSize={66} fill="#fff" textAnchor="middle">150 dB</text></g>
      <Dial db={lerp(0, 135, ease(prog(t, 0, 0.6))) + Math.sin(t * 3) * 15} t={t} label="YOU?" /></g>}
    {loop > 0 && <g opacity={loop}><HookArt t={t} db={150} tag={0} burst={0} /></g>}
  </g>; };

const SCENES: Record<string, React.FC<SP>> = { hook: Hook, talk: Talk, rock: Rock, ear: EarS, chest: Chest, limit: Limit, twist: Twist, end: End };
// SOUND-WAVE WIPE: a wavy vertical edge sweeps left → right, pink + blue edge lines
const SceneView: React.FC<{ comp: React.FC<SP>; s: (i: number) => number; dur: number; first: boolean; idx: number }> = ({ comp: Comp, s, dur, first, idx }) => {
  const frame = useCurrentFrame(); const { fps } = useVideoConfig(); const t = frame / fps;
  const k = first ? 1 : ease(prog(t, 0, 0.42)); const ex = lerp(-160, W + 160, k);
  const edge = [...Array(25)].map((_, i) => `${ex + Math.sin(i * 0.9 + t * 20) * 70},${i * 80}`).join(' L');
  const clip = `M-10,0 L${edge} L-10,${H} Z`;
  return <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
    <defs><clipPath id={`sw${idx}`}><path d={clip} /></clipPath></defs>
    <g clipPath={k < 1 ? `url(#sw${idx})` : undefined}><Comp t={t} s={s} dur={dur} /></g>
    {k < 1 && <g><path d={`M${edge}`} stroke={C.pink} strokeWidth={26} fill="none" transform={`translate(${MIS.x},${MIS.y})`} /><path d={`M${edge}`} stroke={C.blue} strokeWidth={26} fill="none" /></g>}
  </svg></AbsoluteFill>;
};

export const LoudShort: React.FC<LoudShortProps> = ({ timeline }) => {
  const { fps } = useVideoConfig(); const words = toWords(timeline);
  return <AbsoluteFill style={{ background: C.paper }}>
    {timeline.map((sc, i) => { const Comp = SCENES[sc.key]; const s = (k: number) => (sc.sents[k] ? sc.sents[k].start : sc.dur);
      const last = i === timeline.length - 1;
      return <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps) + (last ? 0 : Math.round(0.42 * fps))} name={sc.title}>
        <SceneView comp={Comp} s={s} dur={sc.dur} first={i === 0} idx={i} /></Sequence>; })}
    <Captions words={words} hot={/\d|SIXTY|TWENTY|FIFTY|SEVENTY|NINETY|FOUR|DECIBELS?|EARDRUMS?|BURST|HURTS|TEAR|CHEST|SHOCK|KRAKATOA|THOUSAND|HUNDRED|LOUD/i} accent={C.yellow} bottom={300} size={84} />
  </AbsoluteFill>;
};

// cover art: the hook moment, bigger hero (BIG HERO frame added by thumb_hero.js)
export const LoudShortCover: React.FC = () => <AbsoluteFill><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
  <Paper />
  <rect x={0} y={760} width={W} height={560} fill={C.pinkL} opacity={0.55} />
  <Volcano x={900} y={1320} s={0.7} t={0.6} boom={1} />
  <Rings cx={900} cy={1200} t={0.35} max={1100} n={5} speed={1.1} />
  <Sea t={0.3} y={1320} />
  <Ship x={470} y={1330} t={0.3} />
  <Diver x={300} y={1170} s={1.3} t={0.3} ears={1} hurt={1} mouth="o" />
  <Burst x={175} y={900} r={90} a={1} /><Burst x={425} y={900} r={90} a={1} />
</svg></AbsoluteFill>;
