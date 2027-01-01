import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CtaButton } from '../../components/CtaButton';
import { G, GREEN, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';

// Keeps drawings out of the caption band and off the handle.
const Frame: React.FC = () => <g><rect x={-20} y={1325} width={1120} height={620} fill="#000" /><rect x={-20} y={-20} width={1120} height={275} fill="#000" /></g>;

// A big open hand. All parts are drawn as thick glowing outlines first and then filled black, so only the outer contour stays.
// Origin = middle of the knuckle row, about 600 units tall, thumb on the left. Fingers: index, middle, ring, pinky, thumb.
type Finger = { x: number; y: number; a: number; l: number; w: number };
const FINGERS: Finger[] = [
  { x: -108, y: 0, a: -10, l: 245, w: 70 }, { x: -36, y: -20, a: -3, l: 280, w: 72 }, { x: 38, y: -12, a: 5, l: 255, w: 70 },
  { x: 108, y: 18, a: 14, l: 195, w: 62 }, { x: -100, y: 175, a: -52, l: 190, w: 76 },
];
const cap = (w: number, top: number, bot: number) => `M${-w / 2},${bot} V${top + w / 2} a${w / 2},${w / 2} 0 0,1 ${w},0 V${bot} a${w / 2},${w / 2} 0 0,1 ${-w},0 z`;
const PALM = 'M-142,10 Q-150,-25 -108,-30 H108 Q146,-22 142,20 L128,230 Q118,300 96,330 V620 H-96 V330 Q-128,290 -134,220 z';
const bone = (r: number, a: number, b: number) => `M${-r},${a} Q${-r * 0.35},${(a + b) / 2} ${-r},${b} Q0,${b + r * 0.9} ${r},${b} Q${r * 0.35},${(a + b) / 2} ${r},${a} Q0,${a - r * 0.9} ${-r},${a} z`;
type HandProps = { x: number; y: number; k?: number; rot?: number; flip?: boolean; c?: string; w?: number; tint?: number; ext?: number[]; fat?: number[]; bend?: number[]; bones?: number; children?: React.ReactNode };
const Hand: React.FC<HandProps> = ({ x, y, k = 1, rot = 0, flip, c = W, w = 9, tint = 0.07, ext = [], fat = [], bend = [], bones = 0, children }) => {
  const parts = FINGERS.map((f, i) => ({ d: cap(f.w * (1 + (fat[i] ?? 0)), -f.l - (ext[i] ?? 0), i === 4 ? 30 : 60), t: `translate(${f.x},${f.y}) rotate(${f.a + (bend[i] ?? 0)})` }));
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${flip ? -k : k},${k})`}>
      <G d={PALM} c={c} w={w * 2} />
      {parts.map((p, i) => <g key={i} transform={p.t}><G d={p.d} c={c} w={w * 2} /></g>)}
      <path d={PALM} fill="#000" /><path d={PALM} fill={c} opacity={tint} />
      {parts.map((p, i) => <g key={i} transform={p.t}><path d={p.d} fill="#000" /><path d={p.d} fill={c} opacity={tint} /></g>)}
      {FINGERS.map((f, i) => {
        const l = f.l + (ext[i] ?? 0), q = f.w * 0.26;
        return (
          <g key={i} transform={parts[i].t}>
            {bones < 1 ? <g opacity={1 - bones}><G d={`M${-q},${-l * 0.36} q${q},-10 ${2 * q},0 M${-q},${-l * 0.67} q${q},-10 ${2 * q},0`} c={c} w={w * 0.55} o={0.75} />
              {i < 4 ? <G d={`M${-q},8 q${q},-18 ${2 * q},0`} c={c} w={w * 0.7} /> : null}</g> : null}
            {bones > 0 ? <g opacity={bones}>{[[-l + 32, -l * 0.72], [-l * 0.62, -l * 0.4], [-l * 0.3, -14], [26, i === 4 ? 70 : 205]].map(([a, b], j) => <G key={j} d={bone(j === 3 ? 17 : 15, a, b)} c={W} w={6} fill="#ffffff30" />)}</g> : null}
          </g>
        );
      })}
      {children}
    </g>
  );
};
const Burst: React.FC<{ x: number; y: number; age: number; c?: string; r?: number; w?: number }> = ({ x, y, age, c = RED, r = 1, w = 11 }) => {
  if (age < 0 || age > 0.42) return null;
  const a = (40 + 60 * Math.sqrt(age / 0.42)) * r, b = a + 62 * r * (1 - age / 0.6);
  let d = '';
  for (let i = 0; i < 10; i++) { const q = (i / 10) * 2 * Math.PI + 0.3; d += `M${x + Math.cos(q) * a},${y + Math.sin(q) * a} L${x + Math.cos(q) * b},${y + Math.sin(q) * b} `; }
  return <g><circle cx={x} cy={y} r={34 * r} fill={c} opacity={0.9 * (1 - age / 0.42)} /><G d={d} c={c} w={w} o={1 - (age / 0.42) ** 3} /></g>;
};
// Finger stretches before its pop and snaps back after it.
const pull = (t: number, at: number, amp = 46) => amp * ramp(t, at - 0.3, at) * (1 - ramp(t, at, at + 0.1));
const KN = FINGERS.map((f) => [f.x, f.y - 2]);

const HOOK = [0.3, 0.75, 1.2, 1.65];
const Hook: NeonScene = () => {
  const t = useT(), last = HOOK.reduce((m, a) => (t >= a ? t - a : m), 9), shake = Math.exp(-14 * last) * 14 * Math.sin(t * 90);
  return (
    <g><Hand x={555 + shake} y={800} k={1.72 - 0.16 * ramp(t, 0, 1.9)} rot={-7 + 11 * ramp(t, 0, 2)} ext={HOOK.map((a) => pull(t, a))} bend={HOOK.map((a, i) => pull(t, a) * (i - 1.5) * 0.12)}>
      {HOOK.map((a, i) => <g key={i}>{t >= a + 0.3 ? <circle cx={KN[i][0]} cy={KN[i][1]} r={17} fill={RED} opacity={0.9} /> : null}<Burst x={KN[i][0]} y={KN[i][1]} age={t - a} r={0.9} /></g>)}
    </Hand><Frame /></g>
  );
};

// Inside the joint: the bones part and a bubble opens between them.
const Bubble: NeonScene = ({ dur }) => {
  const t = useT(), p = 0.9, gap = 14 * ramp(t, 0, p) + 58 * ramp(t, p, p + 0.12), b = ramp(t, p, p + 0.3), wob = Math.sin(t * 9) * 5;
  const B = (s: 1 | -1) => `M-95,${s * 620} L-85,${s * 260} Q-175,${s * 150} -160,${s * 60} Q-${s > 0 ? 120 : 130},${s > 0 ? 8 : -20} 0,${s > 0 ? 22 : -4} Q${s > 0 ? 120 : 130},${s > 0 ? 8 : -20} 160,${s * 60} Q175,${s * 150} 85,${s * 260} L95,${s * 620}`;
  return (
    <g><g transform={`translate(540,800) scale(${1.1 + 0.1 * ramp(t, 0, dur)})`}>
      <G d={`M-178,-190 C-${260 + b * 30},-60 -${260 + b * 30},60 -178,190 M178,-190 C${260 + b * 30},-60 ${260 + b * 30},60 178,190`} w={9} o={0.75} />
      <g transform={`translate(0,${-gap})`}><G d={B(-1)} w={14} fill="#111" /></g>
      <g transform={`translate(0,${gap})`}><G d={B(1)} w={14} fill="#111" /></g>
      {b > 0 ? <g transform={`scale(${b})`}>
        <ellipse rx={108 + wob} ry={50 - wob * 0.5} fill={RED} opacity={0.45} /><G d={`M${-108 - wob},0 a${108 + wob},${50 - wob * 0.5} 0 1,1 ${216 + 2 * wob},0 a${108 + wob},${50 - wob * 0.5} 0 1,1 ${-216 - 2 * wob},0`} c={RED} w={11} />
        <G d="M-62,-16 q18,-18 44,-18" w={8} /></g> : null}
      <Burst x={0} y={0} age={t - p} r={2.3} w={14} />
      <NText x={345} y={-250} size={92} c={RED} o={ramp(t, p, p + 0.1)}>POP</NText>
    </g><Frame /></g>
  );
};

// A raised, wagging finger.
const Mom: NeonScene = () => {
  const t = useT(), sw = Math.sin(t * 8.5) * 13;
  return (
    <g><g transform={`translate(540,1330) rotate(${sw}) translate(-540,-1330)`}>
      <G d="M330,500 Q270,600 330,700 M750,500 Q810,600 750,700 M250,480 Q170,600 250,720 M830,480 Q910,600 830,720" c={RED} w={10} o={0.55 + 0.45 * Math.abs(Math.cos(t * 8.5))} />
      <g transform="translate(500,0)"><G d={cap(120, 340, 1010)} c={RED} w={26} /><path d={cap(120, 340, 1010)} fill="#000" /></g>
      {[628, 730, 822].map((x, i) => <g key={x} transform={`translate(${x},0)`}><G d={cap(108, 790 + i * 26, 1040)} c={RED} w={26} /></g>)}
      <G d="M440,880 H876 V1080 Q870,1230 760,1290 V1600 H530 V1290 Q430,1220 440,1080 z" c={RED} w={26} />
      {[628, 730, 822].map((x, i) => <g key={x} transform={`translate(${x},0)`}><path d={cap(108, 790 + i * 26, 1040)} fill="#000" /></g>)}
      <path d="M440,880 H876 V1080 Q870,1230 760,1290 V1600 H530 V1290 Q430,1220 440,1080 z" fill="#000" />
      <g transform="translate(500,0)"><path d={cap(120, 340, 1010)} fill="#000" /></g>
      <G d="M470,520 q30,-14 60,0 M470,690 q30,-14 60,0 M682,870 V1000 M780,885 V1000" c={RED} w={8} />
      <G d="M445,1000 Q560,960 700,1040 Q760,1090 700,1120 Q590,1110 520,1130" c={RED} w={13} fill="#000" />
    </g><Frame /></g>
  );
};

const Fifty: NeonScene = ({ s }) => {
  const t = useT(), e = s(1), same = ramp(t, e - 0.05, e + 0.3), yr = Math.max(1, Math.round(50 * ramp(t, 0.25, e - 0.35)));
  const n = Math.floor((t - 0.4) / 0.3), at = 0.4 + Math.max(0, n) * 0.3, f = [1, 2, 0, 3][((n % 4) + 4) % 4], on = t > 0.4 && t < e - 0.1;
  const ext = [0, 1, 2, 3].map((i) => (on && i === [1, 2, 0, 3][(n + 1) % 4] ? 40 * ramp(t, at + 0.1, at + 0.3) : 0)), cl = same > 0.5 ? GREEN : RED, cr = same > 0.5 ? GREEN : W;
  return (
    <g>
      <NText x={540} y={440} size={same > 0.5 ? 104 : 150} c={same > 0.5 ? GREEN : W}>{same > 0.5 ? 'NO ARTHRITIS' : `YEAR ${yr}`}</NText>
      <Hand x={270 + (on ? Math.sin(t * 70) * 3 : 0)} y={870} k={0.92} rot={-4} flip c={cl} w={12} ext={ext}>
        {on ? <Burst x={KN[f][0]} y={KN[f][1]} age={t - at} r={0.95} w={12} /> : null}
      </Hand>
      <Hand x={815} y={870} k={0.92} rot={4} c={cr} w={12} tint={0.05} />
      <rect x={-20} y={1165} width={1120} height={800} fill="#000" />
      <NText x={270} y={1245} size={64} c={cl}>LEFT</NText><NText x={815} y={1245} size={64} c={cr}>RIGHT</NText>
      <NText x={270} y={1318} size={42} o={same}>36,500 CRACKS</NText><NText x={815} y={1318} size={42} o={same}>ALMOST NONE</NText>
    </g>
  );
};

const Xray: NeonScene = ({ s }) => {
  const t = useT(), e = s(1), y = 300 + 1000 * ramp(t, 0.05, 1.5), pain = ramp(t, e - 0.05, e + 0.35), pu = 0.5 + 0.5 * Math.sin(t * 11);
  const H = { x: 560, y: 780, k: 1.5, rot: 5 };
  return (
    <g>
      <clipPath id="ka"><rect x={-50} y={200} width={1200} height={Math.max(0, y - 200)} /></clipPath><clipPath id="kb"><rect x={-50} y={y} width={1200} height={1330 - y} /></clipPath>
      <g clipPath="url(#kb)"><Hand {...H} /></g>
      <g clipPath="url(#ka)"><Hand {...H} w={4} bones={1} tint={0.12 + 0.05 * pain} fat={[0, 0.34 * pain, 0, 0, 0]}>
        {pain > 0 ? <g opacity={pain}><circle cx={KN[1][0]} cy={KN[1][1] - 100} r={70 + 16 * pu} fill={RED} opacity={0.35} /><G d={circle(KN[1][0], KN[1][1] - 100, 70 + 16 * pu)} c={RED} w={10} /><G d={circle(KN[1][0], KN[1][1] - 100, 105 + 34 * pu)} c={RED} w={6} o={1 - pu * 0.8} /></g> : null}
      </Hand></g>
      {t < 1.55 ? <G d={`M60,${y} H1020`} c={GREEN} w={12} /> : null}
      <rect x={40} y={1130} width={350} height={170} rx={24} fill="#000" opacity={1 - pain} />
      <NText x={215} y={1215} size={110} o={1 - pain}>{Math.round(215 * ramp(t, 0.1, 1.5))}</NText><NText x={215} y={1275} size={48} o={1 - pain}>PEOPLE</NText>
    </g>
  );
};

const Cta: NeonScene = ({ dur }) => {
  const t = useT(), u = ramp(t, 0.3, dur - 0.3), m = Math.ceil(20 * (1 - u));
  return (
    <g>
      <Hand x={420} y={790} k={1.38} rot={-5 + 3 * Math.sin(t * 1.6)} c={GREEN} ext={[0, 30 * u, 0, 0]}>
        <circle cx={KN[1][0]} cy={KN[1][1]} r={14 + 20 * u} fill={GREEN} opacity={0.5 + 0.3 * Math.sin(t * 8)} />
      </Hand>
      <rect x={-20} y={1165} width={1120} height={800} fill="#000" />
      <g transform="translate(868,470)"><circle r={128} fill="#000" /><G d={circle(0, 0, 128)} w={7} o={0.4} />
        <circle r={128} fill="none" stroke={GREEN} strokeWidth={18} pathLength={1} strokeDasharray={`${1 - u} 1`} strokeLinecap="round" transform="rotate(-90)" />
        <NText x={0} y={32} size={104}>{m}</NText><NText x={0} y={190} size={50}>MINUTES</NText></g>
    </g>
  );
};

export const Knuckles: React.FC<NeonProps> = (p) => {
  const c = p.timeline.find((s) => s.key === 'cta')?.start ?? 0;
  return (
    <AbsoluteFill>
      <Neon {...p} musicVolume={0.14} scenes={{ hook: Hook, bubble: Bubble, mom: Mom, fifty: Fifty, xray: Xray, cta: Cta }}
        hot={/^(cracking|knuckles|bad|gas|bubble|mother|arthritis|left|50|fifty|same|link|20|twenty|minutes)/i} />
      {p.timeline.length ? <CtaButton kind="subscribe" at={c} top={1185} /> : null}
    </AbsoluteFill>
  );
};

// Cover: one huge hand reaches in from the left edge, every knuckle popping.
export const KnucklesCover: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Hand x={400} y={1230} k={1.85} rot={66} w={9} tint={0.1}>{[0, 2, 3].map((i) => <circle key={i} cx={KN[i][0]} cy={KN[i][1]} r={18} fill={RED} />)}<Burst x={KN[1][0]} y={KN[1][1]} age={0.08} r={1.15} w={11} /></Hand>
      <NText x={1010} y={470} size={270} c={RED} anchor="end">50</NText><NText x={1010} y={610} size={130} anchor="end">YEARS</NText>
    </svg>
  </AbsoluteFill>
);
