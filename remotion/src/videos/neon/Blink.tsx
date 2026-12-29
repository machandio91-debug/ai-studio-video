import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CtaButton } from '../../components/CtaButton';
import { G, GREEN, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';

// 1 = open, 0 = shut. Each blink lasts about 0.3 s.
const lids = (t: number, at: number[]) => at.reduce((o, b) => Math.min(o, 1 - ramp(t, b, b + 0.1) * (1 - ramp(t, b + 0.15, b + 0.32))), 1);

// One eye. a = half width, h = lid height, o = how open, dx/dy = where it looks.
const Eye: React.FC<{ id: string; x: number; y: number; a: number; h: number; o: number; c?: string; w?: number; dx?: number; dy?: number; lash?: boolean; children?: React.ReactNode }> = ({
  id, x, y, a, h, o, c = W, w = 11, dx = 0, dy = 0, lash = true, children,
}) => {
  const low = h * 0.8, up = -h * o + low * (1 - o), r = a * 0.4;
  const d = `M${-a},0 Q0,${2 * up} ${a},0 Q0,${2 * low} ${-a},0 z`;
  const lid = `M${-a},0 Q0,${2 * up} ${a},0`;
  return (
    <g transform={`translate(${x},${y})`}>
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {children}
        <g opacity={ramp(o, 0.12, 0.3)}>
          <G d={circle(dx, dy, r)} c={c} w={w} fill="#000" />
          <circle cx={dx} cy={dy} r={r * 0.46} fill={c} opacity={0.95} />
          <circle cx={dx + r * 0.34} cy={dy - r * 0.38} r={r * 0.15} fill="#000" />
        </g>
      </g>
      <G d={lid} c={c} w={w * 1.2} />
      <G d={`M${-a},0 Q0,${2 * low} ${a},0`} c={c} w={w} />
      {lash ? [0.2, 0.35, 0.5, 0.65, 0.8].map((u) => {
        const px = -a + 2 * a * u, py = 2 * u * (1 - u) * 2 * up, out = (u - 0.5) * a * 0.5, len = a * 0.2 * (o > 0.45 ? -1 : 1);
        return <G key={u} d={`M${px},${py} l${out * 0.6},${len}`} c={c} w={w * 0.8} />;
      }) : null}
    </g>
  );
};

// Hook: one giant eye looks at the viewer, its iris is a running stopwatch.
const Hook: NeonScene = () => {
  const t = useT();
  return (
    <g transform={`translate(540,870) scale(${1 + t * 0.03})`}>
      <Eye id="hk" x={0} y={0} a={490} h={370} o={lids(t, [0.5, 1.45])} w={15}>
        {Array.from({ length: 24 }, (_, i) => <g key={i} transform={`rotate(${i * 15})`}><G d={`M0,-240 v${i % 2 ? 14 : 28}`} c={RED} w={7} /></g>)}
        <g transform={`rotate(${t * 100})`}><G d="M0,-196 V-268" c={RED} w={15} /></g>
      </Eye>
    </g>
  );
};

// Two people chat: many blinks, the counter climbs to 21.
const Face: React.FC<{ x: number; o: number; talk: number; look: number; id: string }> = ({ x, o, talk, look, id }) => (
  <g transform={`translate(${x},930)`}>
    <G d={circle(0, 0, 215)} w={13} fill="#000" />
    <Eye id={`${id}l`} x={-82 + look * 30} y={-40} a={62} h={48} o={o} w={8} dx={look * 16} lash={false} />
    <Eye id={`${id}r`} x={82 + look * 30} y={-40} a={62} h={48} o={o} w={8} dx={look * 16} lash={false} />
    <G d={`M${-46 + look * 40},95 Q${look * 40},${95 + 70 * talk} ${46 + look * 40},95 Q${look * 40},${95 - 14 * talk} ${-46 + look * 40},95 z`} w={9} />
  </g>
);
const Talk: NeonScene = ({ dur }) => {
  const t = useT(), n = Math.round(21 * ramp(t, 0.5, dur - 1.1)), m = Math.abs(Math.sin(t * 9)), left = Math.floor(t / 1.1) % 2 === 0;
  return (
    <g>
      <Face id="fa" x={285} look={1} o={lids(t, [0.3, 1.1, 1.9, 2.7, 3.5])} talk={left ? 0.3 + m : 0.15} />
      <Face id="fb" x={795} look={-1} o={lids(t, [0.7, 1.5, 2.3, 3.1])} talk={left ? 0.15 : 0.3 + m} />
      <NText x={505} y={600} size={250}>{n}</NText>
      <NText x={680} y={595} size={56} anchor="start">A MIN</NText>
    </g>
  );
};

// A phone fills the frame, two wide eyes stare over it. On "Nine" the number takes over the screen.
const Game: NeonScene = ({ dur }) => {
  const t = useT(), nine = ramp(t, dur - 0.78, dur - 0.6), v = t * 330, hop = Math.abs(Math.sin(t * 5)) * 130;
  return (
    <g transform={`translate(540,850) scale(${1 + t * 0.03}) translate(-540,-850)`}>
      <Eye id="g1" x={330} y={560} a={165} h={125} o={1} w={11} dy={45} dx={18} />
      <Eye id="g2" x={750} y={560} a={165} h={125} o={1} w={11} dy={45} dx={-18} />
      <rect x={250} y={735} width={580} height={600} rx={56} fill="#000" />
      <G d="M250,1330 V790 Q250,735 305,735 H775 Q830,735 830,790 V1330" w={14} c={RED} />
      <clipPath id="scr"><rect x={262} y={750} width={556} height={600} /></clipPath>
      <g clipPath="url(#scr)" opacity={1 - nine}>
        <G d="M250,1220 H830" w={8} />
        {[0, 1, 2, 3].map((i) => <G key={i} d={`M${(((i * 260 - v) % 1040) + 1040) % 1040 + 60},1215 l38,-80 l38,80 z`} c={RED} w={8} />)}
        <G d={circle(400, 1170 - hop, 36)} w={10} />
        <NText x={775} y={850} size={56} anchor="end">{Math.floor(t * 40) * 10}</NText>
      </g>
      <g opacity={nine}>
        <NText x={500} y={1160} size={360 * (0.8 + nine * 0.2)} c={RED}>9</NText>
        <NText x={620} y={1155} size={54} c={RED} anchor="start">A MIN</NText>
      </g>
    </g>
  );
};

// Close on one tired eye: the shine drains away, little red lines grow, the lid sinks.
const Dry: NeonScene = ({ dur }) => {
  const t = useT(), k = ramp(t, 0.2, dur - 0.7), vein = (a: number, p: number) => {
    const c = Math.cos(a), s = Math.sin(a) * 0.62, q = (r: number, o: number) => `${(c * r - s * o).toFixed(0)},${(s * r + c * o).toFixed(0)}`;
    return <G key={a} d={`M${q(560, 0)} L${q(480, 22)} L${q(410, -14)} L${q(330, 16)} M${q(430, -4)} L${q(360, -52)}`} c={RED} w={6} p={p} />;
  };
  return (
    <g transform={`translate(${560 - t * 12},820) rotate(-7) scale(1.12)`}>
      <Eye id="dr" x={0} y={0} a={500} h={330} o={1 - 0.42 * k} w={15} dy={40}>
        {[0.15, 0.5, 2.65, 3.0, 3.35, 5.95].map((a) => vein(a, k))}
      </Eye>
      {[-250, 0, 250].map((x, i) => <G key={x} d={`M${x},${300 + i % 2 * 30 + k * 40} q-26,44 0,58 q26,-14 0,-58 z`} w={8} o={1 - k} />)}
    </g>
  );
};

// Look out: phone drops, the eye's line runs over hills to a far tree, 20 seconds count round the moon.
const Fix: NeonScene = ({ dur }) => {
  const t = useT(), far = ramp(t, 1.5, 2.0), fall = ramp(t, 0.9, 1.6), sec = Math.round(20 * ramp(t, 1.7, dur - 0.3));
  return (
    <g>
      <NText x={540} y={440} size={84} c={GREEN} o={1 - ramp(t, 1.5, 1.7)}>EVERY 20 MIN</NText>
      <G d="M-40,1010 L210,790 L360,920 L560,700 L760,930 L880,840 L1120,1010" w={9} o={0.35 + far * 0.65} p={ramp(t, 0, 0.7)} />
      <G d="M-40,1090 Q300,1010 560,1060 T1120,1040" w={7} o={0.5} />
      <g opacity={far}>
        <G d={circle(800, 560, 120)} w={7} o={0.35} />
        <circle cx={800} cy={560} r={120} fill="none" stroke={GREEN} strokeWidth={17} pathLength={1} strokeDasharray={`${sec / 20} 1`} strokeLinecap="round" transform="rotate(-90 800 560)" />
        <NText x={800} y={592} size={92} c={GREEN}>{sec}</NText>
        <NText x={800} y={755} size={46} c={GREEN}>SECONDS</NText>
        <G d="M930,1040 V955 M930,960 l-34,0 l34,-62 l34,62 z" c={GREEN} w={9} />
      </g>
      <G d="M405,1140 L900,985" c={GREEN} w={7} dash="8 30" o={far} />
      <Eye id="fx" x={235} y={1185} a={165} h={115} o={lids(t, [1.2, 2.7])} w={12} dx={-10 + far * 70} dy={60 - far * 90} />
      <g transform={`translate(${520 + fall * 60},${1130 + fall * 420}) rotate(${-14 + fall * 40})`}><G d="M-75,-140 H75 Q95,-140 95,-120 V120 Q95,140 75,140 H-75 Q-95,140 -95,120 V-120 Q-95,-140 -75,-140 z" c={RED} w={11} fill="#000" o={1 - fall} /></g>
    </g>
  );
};

const Mini: React.FC<{ id: string; x: number; y: number; c: string; at: number; t: number }> = ({ id, x, y, c, at, t }) => {
  const p = ramp(t, at, at + 0.15);
  return p > 0 ? <g opacity={p}><Eye id={id} x={x} y={y} a={78} h={58} o={lids(t, [at + 0.15])} w={9} c={c} lash={false} /></g> : null;
};
const Stop: NeonScene = () => {
  const t = useT(), big = 1 - ramp(t, 0.55, 0.75), k = 1 + 0.12 * (1 - ramp(t, 0, 0.18));
  return (
    <g>
      <g opacity={big} transform={`translate(540,850) scale(${k})`}>
        <G d="M-165,-400 H165 L400,-165 V165 L165,400 H-165 L-400,165 V-165 z" c={RED} w={18} />
        <NText x={0} y={85} size={240}>STOP</NText>
      </g>
      <g opacity={1 - big}>
        <NText x={110} y={525} size={62} anchor="start">TALKING</NText>
        <NText x={970} y={545} size={150} anchor="end">5</NText>
        {[0, 1, 2, 3, 4].map((i) => <Mini key={i} id={`m${i}`} x={180 + i * 180} y={690} c={W} at={0.7 + i * 0.1} t={t} />)}
        <G d="M110,820 H970" w={5} o={0.35} />
        <g opacity={ramp(t, 1.75, 1.95)}>
          <NText x={110} y={960} size={62} anchor="start" c={RED}>PHONE</NText>
          <NText x={970} y={980} size={150} anchor="end" c={RED}>2</NText>
        </g>
        {[0, 1].map((i) => <Mini key={i} id={`n${i}`} x={180 + i * 180} y={1125} c={RED} at={1.85 + i * 0.15} t={t} />)}
        <NText x={540} y={1290} size={36} o={0.75}>IN 15 SECONDS. FOR FUN, NOT AN EYE TEST.</NText>
      </g>
    </g>
  );
};

const Cta: NeonScene = () => {
  const t = useT(), o = lids(t, [0.9, 1.6]);
  return (
    <g transform={`translate(540,720) rotate(${Math.sin(t * 2) * 2})`}>
      <Eye id="c1" x={-225} y={0} a={190} h={150} o={o} w={13} c={GREEN} />
      <Eye id="c2" x={225} y={0} a={190} h={150} o={o} w={13} c={GREEN} />
      <G d="M-150,260 Q0,380 150,260" c={GREEN} w={14} />
    </g>
  );
};

// Runs over every scene until "Stop": the viewer sees that the count is still on.
const Timer: React.FC<{ end: number }> = ({ end }) => {
  const t = useT();
  if (t >= end) return null;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute' }}>
      <G d="M200,300 H880" w={6} o={0.35} />
      <path d={`M200,300 H${200 + (680 * t) / end}`} stroke={W} strokeWidth={14} strokeLinecap="round" />
    </svg>
  );
};

export const Blink: React.FC<NeonProps> = (p) => {
  const at = (k: string) => p.timeline.find((s) => s.key === k)?.start ?? 0;
  return (
    <AbsoluteFill>
      <Neon {...p} musicVolume={0.13} scenes={{ hook: Hook, talk: Talk, game: Game, dry: Dry, fix: Fix, stop: Stop, cta: Cta }}
        hot={/^(count|blinks|stop|nine|phone|dry|far|away|seconds|blink)/i} />
      <Timer end={at('stop')} />
      {p.timeline.length ? <CtaButton kind="subscribe" at={at('cta')} top={1185} /> : null}
    </AbsoluteFill>
  );
};

export const BlinkCover: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <g transform="translate(600,700) rotate(-6)">
        <Eye id="cv" x={0} y={0} a={640} h={440} o={1} w={19}>
          {Array.from({ length: 24 }, (_, i) => <g key={i} transform={`rotate(${i * 15})`}><G d={`M0,-310 v${i % 2 ? 16 : 34}`} c={RED} w={9} /></g>)}
        </Eye>
      </g>
      <NText x={70} y={1340} size={150} anchor="start">COUNT</NText>
      <NText x={70} y={1475} size={126} anchor="start" c={RED}>YOUR BLINKS</NText>
    </svg>
  </AbsoluteFill>
);
