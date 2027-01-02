import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { CtaButton } from '../../components/CtaButton';
import { G, GREEN, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';
import { Head, rnd } from './NeonWide';

const Mask: React.FC = () => <g><rect x={-20} y={1325} width={1120} height={620} fill="#000" /><rect x={-20} y={-20} width={1120} height={275} fill="#000" /></g>;

// Face from the front, origin = middle of the mouth. m = how far the mouth is open (0..1), e = eyes open (0..1).
const Face: React.FC<{ x: number; y: number; k?: number; m: number; e?: number; c?: string; mc?: string; look?: number; puff?: number; rot?: number; w?: number }> = ({
  x, y, k = 1, m, e = 1, c = W, mc = c, look = 0, puff = 0, rot = 0, w = 9,
}) => {
  const id = 'yf' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), mw = 92 + 34 * m, mh = 8 + 158 * m, jaw = 150 + 125 * m, lw = w / k;
  const mouth = `M${-mw},0 C${-mw},${-mh * 1.15} ${mw},${-mh * 1.15} ${mw},0 C${mw},${mh * 1.45} ${-mw},${mh * 1.45} ${-mw},0 Z`;
  const head = `M0,-470 C190,-470 272,-345 262,-170 C${258 + 60 * puff},-40 ${235 + 70 * puff},${jaw * 0.45} 120,${jaw} Q0,${jaw + 62} -120,${jaw} C${-235 - 70 * puff},${jaw * 0.45} ${-258 - 60 * puff},-40 -262,-170 C-272,-345 -190,-470 0,-470 Z`;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
      <G d={head} c={c} w={lw} fill="#000" /><path d={head} fill={c} opacity={0.05} />
      <G d="M-262,-215 q-62,-10 -50,62 q10,62 58,58 M262,-215 q62,-10 50,62 q-10,62 -58,58" c={c} w={lw * 0.8} />
      {[-1, 1].map((q) => <g key={q}>
        {e > 0.15 ? <><G d={`M${q * 108 - 52},-235 Q${q * 108},${-235 - 62 * e} ${q * 108 + 52},-235 Q${q * 108},${-235 + 50 * e} ${q * 108 - 52},-235 Z`} c={c} w={lw * 0.8} /><circle cx={q * 108 + look} cy={-238} r={19 * Math.min(1, e + 0.2)} fill={c} /></>
          : <G d={`M${q * 108 - 54},-222 Q${q * 108},-256 ${q * 108 + 54},-222 M${q * 174},-232 l${q * 26},-14 M${q * 174},-214 l${q * 28},6`} c={c} w={lw} />}
        <G d={`M${q * 62},${-312 - 24 * m} Q${q * 110},${-345 - 30 * m} ${q * 166},${-306 - 10 * m}`} c={c} w={lw * 1.1} /></g>)}
      <G d={`M-24,${-112 - 24 * m} q24,20 48,0`} c={c} w={lw * 0.8} />
      <clipPath id={id}><path d={mouth} /></clipPath>
      <path d={mouth} fill="#000" /><path d={mouth} fill={mc} opacity={0.14} />
      {m > 0.12 ? <g clipPath={`url(#${id})`}>
        <path d={`M${-mw},${-mh * 0.95} h${2 * mw} v${mh * 0.3} q${-mw},${26 * m} ${-2 * mw},0 Z`} fill={W} opacity={0.92} />
        <G d={`M${-mw * 0.72},${mh * 1.25} Q${-mw * 0.66},${mh * 0.32} 0,${mh * 0.42} Q${mw * 0.66},${mh * 0.32} ${mw * 0.72},${mh * 1.25} Z`} c={RED} w={lw * 0.8} fill={`${RED}55`} />
        <G d={`M0,${-mh * 0.4} v${mh * 0.3}`} c={RED} w={lw * 1.5} /></g> : null}
      <G d={m < 0.03 ? `M${-70 + 20 * puff},0 Q0,${14 - 20 * puff} ${70 - 20 * puff},0` : mouth} c={mc} w={lw * 1.15} />
    </g>
  );
};
const yawn = (t: number, a: number, up = 0.9, hold = 1.1) => ramp(t, a, a + up) * (1 - ramp(t, a + up + hold, a + up + hold + 0.5));
const breath = (x: number, y: number, t: number, c: string) => Array.from({ length: 10 }, (_, i) => { const u = (t * 0.9 + i / 10) % 1, a = (rnd(i) - 0.5) * 2.4; return <circle key={i} cx={x + Math.sin(a) * (420 - 340 * u)} cy={y - Math.cos(a) * (420 - 340 * u)} r={7} fill={c} opacity={Math.sin(u * Math.PI) * 0.8} />; });

const Hook: NeonScene = () => { const t = useT(), m = 0.32 + 0.68 * ramp(t, -0.15, 0.75), z = 1.35 + 1.25 * ramp(t, 0, 1.9); return <g><Face x={540 + 8 * Math.sin(t * 9)} y={820 - 70 * ramp(t, 0, 1.9)} k={z} m={m} e={0} mc={RED} rot={-5 + 7 * Math.sin(t * 2)} w={13} />{breath(540, 800, t, W)}<Mask /></g>; };

const Fish: NeonScene = () => {
  const t = useT(), m = 0.15 + 0.85 * yawn(t, 0.35, 0.6, 1.6), tail = Math.sin(t * 9) * 26, j = 105 * m;
  return <g>
    <g transform={`translate(${560 - 20 * t},690) scale(1.4)`}>
      <path d={`M-235,${-18 - j * 0.35} C-130,-175 90,-170 205,-20 L320,${-105 + tail} L305,${5 + tail * 0.3} L320,${105 + tail} L205,22 C90,165 -120,175 -225,${35 + j * 0.9} L-130,8 Z`} fill="#000" />
      <G d={`M-130,8 L-235,${-18 - j * 0.35} C-130,-175 90,-170 205,-20 L320,${-105 + tail} L305,${5 + tail * 0.3} L320,${105 + tail} L205,22 C90,165 -120,175 -225,${35 + j * 0.9} L-130,8`} w={11} c={GREEN} />
      <circle cx={-110} cy={-62} r={19} fill={GREEN} /><G d={circle(-110, -62, 34)} c={GREEN} w={6} /><G d="M-30,-70 Q10,0 -30,75" c={GREEN} w={7} /><G d={`M20,-5 q60,${30 + tail} 95,${10 + tail}`} c={GREEN} w={7} />
      {[[60, -70], [100, -45], [110, 50], [60, 75]].map(([a, b], i) => <G key={i} d={`M${a},${b} q16,12 0,26`} c={GREEN} w={5} o={0.6} />)}</g>
    {Array.from({ length: 12 }, (_, i) => { const u = (t * 0.5 + rnd(i)) % 1; return <G key={i} d={circle(150 + rnd(i + 4) * 160 + 14 * Math.sin(t * 4 + i), 620 - u * 330, 8 + 16 * rnd(i + 9))} w={5} o={Math.sin(u * Math.PI)} />; })}
    {t > 1.05 ? <Face x={800} y={1165} k={0.15 + 0.4 * ramp(t, 1.05, 1.3)} m={ramp(t, 1.4, 2.1)} e={t > 1.7 ? 0 : 1} mc={RED} w={10} /> : null}
    <Mask /></g>;
};

const Hold: NeonScene = () => {
  const t = useT(), u = ramp(t, 0.3, 3.1), sh = (4 + 15 * u) * Math.sin(t * 52);
  return <g><Face x={430 + sh} y={960 + 5 * Math.cos(t * 41)} k={1.12 + 0.06 * u} m={0.02 + 0.05 * Math.max(0, Math.sin(t * 15)) * u} e={1 - 0.45 * u} look={10 * Math.sin(t * 4)} puff={0.25 + 0.75 * u} c={u > 0.45 ? RED : W} mc={RED} w={11} />
    {[0, 1, 2].map((i) => <G key={i} d={`M${[140, 90, 760][i]},${[560, 690, 540][i]} q-26,-32 0,-64 t0,-64`} c={RED} w={8} o={u * Math.abs(Math.sin(t * 8 + i))} />)}
    <rect x={880} y={560} width={90} height={640} rx={45} fill="#000" stroke={W} strokeWidth={9} /><rect x={893} y={1187 - 610 * (0.15 + 0.85 * u)} width={64} height={610 * (0.15 + 0.85 * u)} rx={30} fill={RED} /><NText x={925} y={1275} size={56} c={RED}>URGE</NText><Mask /></g>;
};

const Oxygen: NeonScene = () => {
  const t = useT(), m = ramp(t, 1.9, 2.7), g = 10 * Math.sin(t * 3);
  return <g><Face x={610} y={930} k={1.1} m={0.06 + 0.94 * m} e={m > 0.3 ? 0 : 1} mc={m > 0.3 ? RED : W} w={11} />
    <path d="M65,1290 V760 Q65,660 150,660 Q235,660 235,760 V1290 Z" fill="#000" /><G d="M65,1290 V760 Q65,660 150,660 Q235,660 235,760 V1290 Z" c={GREEN} w={11} /><G d="M118,655 V610 H182 V655" c={GREEN} w={10} /><NText x={150} y={960} size={88} c={GREEN}>O2</NText><NText x={150} y={1040} size={40} c={GREEN}>100%</NText>
    <G d={`M182,625 C${330 + g},${560} 300,${820 + g} ${480},${920}`} c={GREEN} w={9} />
    {Array.from({ length: 16 }, (_, i) => { const u = (t * 0.85 + i / 16) % 1, v = 1 - u; return <circle key={i} cx={480 * u + 182 * v + 120 * u * v * 2 - 40 + rnd(i) * 80} cy={625 * v + 920 * u - 200 * u * v + (rnd(i + 5) - 0.5) * 90} r={11} fill={GREEN} opacity={Math.sin(u * Math.PI)} />; })}<Mask /></g>;
};

// 33 people in each group: 48.5% = 16, 84.8% = 28.
const Crowd: React.FC<{ y: number; n: number; c: string; a: number }> = ({ y, n, c, a }) => { const t = useT(); return <g>{Array.from({ length: 33 }, (_, i) => { const on = i < n ? ramp(t, a + 0.15 + i * 0.022, a + 0.4 + i * 0.022) : 0; return <g key={i} transform={`translate(${90 + (i % 11) * 90},${y + Math.floor(i / 11) * 92})`}><circle r={35} fill="#000" stroke={on > 0 ? c : W} strokeWidth={6} opacity={on > 0 ? 1 : 0.5} /><circle cx={-12} cy={-10} r={4} fill={on ? c : W} /><circle cx={12} cy={-10} r={4} fill={on ? c : W} /><ellipse cx={0} cy={12} rx={5 + 6 * on} ry={2 + (11 + 2 * Math.sin(t * 7 + i)) * on} fill={on ? c : W} /></g>; })}</g>; };
const Cold: NeonScene = ({ s }) => {
  const t = useT(), b = 1.55, e = s(1);
  if (t < b) { const x = 330 - 200 * (1 - ramp(t, 0, 0.45)); return <g><Head x={610} y={690} k={1.3} c={W} eye={0.9} cell={(i) => ({ c: i % 3 ? W : GREEN, o: 0.3 + 0.4 * Math.abs(Math.sin(t * 3 + i)) })} />
    <g transform={`translate(${x + 190},1090) rotate(${4 * Math.sin(t * 3)})`}><rect x={-120} y={-120} width={240} height={240} rx={46} fill="#000" /><rect x={-120} y={-120} width={240} height={240} rx={46} fill={GREEN} opacity={0.2} /><G d="M-74,-120 H74 Q120,-120 120,-74 V74 Q120,120 74,120 H-74 Q-120,120 -120,74 V-74 Q-120,-120 -74,-120 Z" c={GREEN} w={11} />
      <g transform={`rotate(${t * 40})`}>{[0, 60, 120].map((r) => <g key={r} transform={`rotate(${r})`}><G d="M0,-78 V78 M-20,-62 L0,-44 L20,-62 M-20,62 L0,44 L20,62" c={GREEN} w={8} /></g>)}</g></g>
    {Array.from({ length: 12 }, (_, i) => { const u = (t * 0.7 + rnd(i)) % 1; return <circle key={i} cx={520 + (rnd(i + 3) - 0.5) * 420} cy={1080 - u * 330} r={6} fill={GREEN} opacity={Math.sin(u * Math.PI) * 0.8} />; })}<Mask /></g>; }
  return <g><NText x={60} y={480} size={74} c={GREEN} anchor="start">COLD NECK</NText><NText x={1020} y={480} size={92} c={GREEN} anchor="end">48.5%</NText><Crowd y={560} n={16} c={GREEN} a={b} />
    <g opacity={t > e - 0.1 ? 1 : 0}><NText x={60} y={940} size={74} c={RED} anchor="start">WARM NECK</NText><NText x={1020} y={940} size={92} c={RED} anchor="end">84.8%</NText><Crowd y={1020} n={28} c={RED} a={e} /></g><Mask /></g>;
};

const End: NeonScene = () => { const t = useT(); return <g><Face x={540} y={990} k={1.2 + 0.05 * t} m={0.03 + 0.12 * ramp(t, 1.1, 1.7) * (0.6 + 0.4 * Math.sin(t * 20))} e={1.15} look={t < 0.7 ? 0 : 16 * Math.sin((t - 0.7) * 9)} w={12} /><Mask /></g>; };
const Cta: NeonScene = () => { const t = useT(), m = 0.15 + 0.85 * ramp(t, 0, 0.8); return <g><Face x={540} y={800} k={1.1} m={m} e={m > 0.5 ? 0 : 1} mc={GREEN} c={GREEN} rot={4 * Math.sin(t * 2.4)} w={12} />{breath(540, 790, t, GREEN)}<rect x={-20} y={1165} width={1120} height={800} fill="#000" /><rect x={-20} y={-20} width={1120} height={275} fill="#000" /></g>; };

// A true 15 second count: it runs out exactly when the narrator says "Time's up".
const Timer: React.FC<{ from: number; zero: number }> = ({ from, zero }) => {
  const t = useT() + from, left = Math.max(0, Math.min(15, zero - t)), n = Math.ceil(left - 1e-6), c = left <= 5 ? RED : W, pop = 1 + 0.13 * Math.max(0, 1 - ((15 - left) % 1) * 5), a = -Math.PI / 2 + (left / 15) * Math.PI * 2 * 0.9999;
  return <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute' }}><g transform={`translate(540,345) scale(${pop})`}><circle r={82} fill="#000" /><circle r={74} fill="none" stroke={W} strokeWidth={6} opacity={0.25} />
    {left > 0.02 ? <G d={`M0,-74 A74,74 0 ${left > 7.5 ? 1 : 0},1 ${Math.cos(a) * 74},${Math.sin(a) * 74}`} c={c} w={11} /> : <G d={circle(0, 0, 74)} c={RED} w={11} />}<NText x={0} y={27} size={76} c={c}>{n}</NText></g></svg>;
};

export const Yawn: React.FC<NeonProps> = (p) => {
  const at = (k: string) => p.timeline.find((s) => s.key === k)?.start ?? 0, a = at('fish'), c = at('cta');
  return <AbsoluteFill>
    <Neon {...p} musicVolume={0.13} scenes={{ hook: Hook, fish: Fish, hold: Hold, oxygen: Oxygen, cold: Cold, end: End, cta: Cta }}
      hot={/^(yawn|yawning|fish|hold|stronger|oxygen|cold|half|fewer|85%|time's|up|make|yawned|subscribe)\b/i} />
    {p.timeline.length ? <><Sequence from={Math.round(a * 30)} durationInFrames={Math.round((c - a) * 30)}><Timer from={a} zero={at('end')} /></Sequence><CtaButton kind="subscribe" at={c} top={1185} /></> : null}
  </AbsoluteFill>;
};

export const YawnCover: React.FC = () => <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
  <Face x={540} y={1010} k={2.05} m={1} e={0} mc={RED} rot={-9} w={15} /><rect x={0} y={1560} width={1080} height={360} fill="#000" opacity={0.75} /><NText x={540} y={1720} size={165}>GOT YOU?</NText></svg></AbsoluteFill>;
