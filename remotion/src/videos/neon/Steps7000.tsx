import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, Man, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';

const HORIZON = 1290;
const Speed: React.FC<{ t: number }> = ({ t }) => (
  <>{[0, 1, 2, 3, 4, 5, 6].map((i) => {
    const x = 1200 - ((t * 1500 + i * 331) % 1500), y = 780 + ((i * 97) % 470);
    return <G key={i} d={`M${x},${y} h${90 + (i % 3) * 50}`} w={4} o={0.35} />;
  })}</>
);

// Runner chases a red "10,000" that keeps slipping away, then it is crossed out.
const Hook: NeonScene = () => {
  const t = useT(), x = ramp(t, 1.15, 1.5), sway = Math.sin(t * 5) * 14;
  return (
    <g transform={`translate(540,960) scale(${1 + t * 0.03}) translate(-540,-960)`}>
      <Speed t={t} />
      <G d={`M-60,${HORIZON} H1140`} w={7} />
      <Man x={330 + t * 26} y={HORIZON - 6} k={1.5} ph={t * 15 + 1} run={1} />
      <g transform={`translate(${570 + sway},560) rotate(${-5 + Math.sin(t * 7) * 2})`}>
        <NText x={0} y={0} size={250} c={RED}>10,000</NText>
        <NText x={0} y={105} size={78} c={RED}>STEPS</NText>
        <G d="M-450,60 L450,-190" c={W} w={20} p={x} />
      </g>
    </g>
  );
};

// Retro step counter: digits spin up to 10,000, then the year stamp and "a name, not a study".
const Box: NeonScene = () => {
  const t = useT(), draw = ramp(t, 0, 0.7), n = Math.round(ramp(t, 0.5, 2.3) * 10000);
  const stamp = ramp(t, 3.7, 4.0), name = ramp(t, 2.3, 2.7);
  return (
    <g transform={`translate(540,800) rotate(${Math.sin(t * 1.4) * 2}) scale(${0.94 + t * 0.018})`}>
      <G d="M-330,-250 h660 a50,50 0 0 1 50,50 v400 a50,50 0 0 1 -50,50 h-660 a50,50 0 0 1 -50,-50 v-400 a50,50 0 0 1 50,-50" p={draw} w={11} />
      <G d="M-130,-250 v-60 a30,30 0 0 1 30,-30 h200 a30,30 0 0 1 30,30 v60" p={draw} w={9} />
      <G d="M-310,-180 h620 v210 h-620 z" p={ramp(t, 0.2, 0.9)} w={6} />
      <NText x={0} y={-22} size={155} c={name > 0 ? RED : W} o={draw}>{n.toLocaleString('en-US')}</NText>
      <NText x={0} y={135} size={56} o={name}>JUST A NAME</NText>
      <NText x={0} y={200} size={44} c={RED} o={name}>not a study result</NText>
      <G d={circle(0, -295, 14)} w={5} p={draw} />
      <g transform={`translate(215,-430) rotate(9) scale(${1.7 - stamp * 0.7})`} opacity={stamp}>
        <G d="M-165,-75 h330 v150 h-330 z" c={RED} w={9} /><NText x={0} y={40} size={112} c={RED}>1965</NText>
      </g>
    </g>
  );
};

// Risk to scale from the axis (y=1235): 2,000 = 100%, 7,000 = 53% (Ding 2025). Figure walks down the curve.
const X0 = 190, X1 = 800;
const cy = (u: number) => 700 + 251 * (1 - Math.exp(-1.7 * u)) / (1 - Math.exp(-1.7));
const curve = (from: number, to: number) => Array.from({ length: 41 }, (_, i) => {
  const u = from + ((to - from) * i) / 40;
  return `${i ? 'L' : 'M'}${X0 + (X1 - X0) * u},${cy(u)}`;
}).join(' ');
const Curve: NeonScene = () => {
  const t = useT(), u = ramp(t, 0.5, 3.3), pct = Math.round(ramp(t, 3.3, 5.0) * 47), hit = ramp(t, 3.1, 3.5);
  const ref = ramp(t, 6.6, 7.0);
  return (
    <g>
      <NText x={540} y={330} size={50} o={ramp(t, 0, 0.3)}>RISK OF EARLY DEATH</NText>
      <NText x={540} y={530} size={205} c={GREEN} o={ramp(t, 3.3, 3.5)}>{`-${pct}%`}</NText>
      <G d={`M110,640 V1235 H1000`} w={7} p={ramp(t, 0, 0.6)} />
      <G d={curve(0, 1)} c={W} w={12} p={u} />
      <G d={curve(1, 1.28)} c={W} w={6} dash="6 22" o={hit * 0.6} />
      <G d={`M${X0},${cy(0)} V1235`} c={RED} w={5} dash="4 20" o={0.9 * ramp(t, 0.3, 0.6)} />
      <G d={circle(X0, cy(0), 15)} c={RED} w={7} fill={RED} />
      <G d={`M${X1},${cy(1)} V1235`} c={GREEN} w={6} dash="4 20" o={hit} />
      <G d={circle(X1, cy(1), 17 + Math.sin(t * 6) * 3)} c={GREEN} w={7} fill={GREEN} o={hit} />
      <g transform={`translate(${X0},0)`}><NText x={0} y={1310} size={56 + ref * 14} c={RED}>2,000</NText></g>
      <NText x={X1} y={1310} size={76} c={GREEN} o={hit}>7,000</NText>
      <Man x={X0 + (X1 - X0) * u} y={cy(u) - 22} k={0.72} ph={u * 26} stride={u >= 1 ? 0.15 : 1} w={13} />
    </g>
  );
};

// Lunch table slides away, figure strolls under a 10-minute dial that fills green.
const Tree: React.FC<{ x: number; h: number }> = ({ x, h }) => (
  <G d={`M${x},${HORIZON} v${-h} m0,20 l-46,-50 m46,20 l46,-56 ${circle(x, HORIZON - h - 85, 92).replace('M', 'M')}`} w={6} o={0.45} />
);
const Stroll: NeonScene = ({ s }) => {
  const t = useT(), go = Math.max(0, t - 0.7), sc = go * 250, f = ramp(t, 0.8, s(1) + 0.2), a = f * 2 * Math.PI * 0.9999;
  const done = ramp(t, s(1), s(1) + 0.3);
  const arc = `M540,345 A185,185 0 ${a > Math.PI ? 1 : 0} 1 ${540 + 185 * Math.sin(a)},${530 - 185 * Math.cos(a)}`;
  return (
    <g>
      {[620, 1080, 1560, 2010].map((x, i) => <Tree key={x} x={x - sc} h={150 + (i % 2) * 60} />)}
      <g transform={`translate(${-sc},0)`}>
        <G d={`M80,1120 h250 M110,1120 V${HORIZON} M300,1120 V${HORIZON} M130,1096 a75,30 0 0 0 150,0 z M160,1070 q12,-22 0,-44 M205,1070 q12,-22 0,-44`} w={8} />
      </g>
      <G d={`M-60,${HORIZON} H1140`} w={7} />
      <Man x={480} y={HORIZON - 6} k={1.35} ph={go * 6.2} stride={ramp(t, 0.5, 0.9)} />
      <G d={circle(540, 530, 185)} w={6} o={0.35} />
      {f > 0.002 ? <G d={arc} c={GREEN} w={17} /> : null}
      <NText x={540} y={done > 0 ? 550 : 560} size={done > 0 ? 100 : 150} c={GREEN}>{done > 0 ? '1,000' : '10'}</NText>
      <NText x={540} y={630} size={48}>{done > 0 ? 'STEPS' : 'MINUTES'}</NText>
      <NText x={540} y={455} size={40} o={done}>ABOUT</NText>
    </g>
  );
};

// Small green step tallies stack up, figure starts to jog: flows back into the hook.
const Loop: NeonScene = ({ dur }) => {
  const t = useT(), run = ramp(t, dur - 0.9, dur - 0.2);
  return (
    <g>
      {[0, 1, 2, 3].map((i) => {
        const o = ramp(t, i * 0.22, i * 0.22 + 0.2), h = 90 + i * 85;
        return (
          <g key={i} opacity={o}>
            <G d={`M${175 + i * 195},760 v${-h} h140 v${h} z`} c={GREEN} w={9} />
            <NText x={245 + i * 195} y={725 - h + 0} size={44} c={GREEN}>+1,000</NText>
          </g>
        );
      })}
      <G d={`M-60,${HORIZON} H1140`} w={7} />
      <Man x={480 - run * 150} y={HORIZON - 6} k={1.35 + run * 0.15} ph={t * (6.2 + run * 5)} run={run} />
    </g>
  );
};

export const Steps7000: React.FC<NeonProps> = (p) => (
  <Neon {...p} scenes={{ hook: Hook, box: Box, curve: Curve, walk: Stroll, loop: Loop }}
    hot={/^(stop|\d|name|lower|minute|walk|add|up)/i} />
);

export const Steps7000Cover: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <G d={`M-60,1500 H1140`} w={9} />
      <Man x={470} y={1492} k={2.1} ph={1.9} run={1} w={13} />
      <NText x={540} y={560} size={275} c={RED}>10,000</NText>
      <NText x={540} y={760} size={160}>STEPS?</NText>
      <G d="M60,640 L1020,330" c={W} w={24} />
    </svg>
  </AbsoluteFill>
);
