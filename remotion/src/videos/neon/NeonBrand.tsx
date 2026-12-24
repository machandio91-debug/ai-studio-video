import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, Man, NText, RED } from './NeonBase';

// Heartbeat: flat, spike, flat. The pulse becomes the ground the runner runs on.
const pulse = (x: number, y: number, k: number) =>
  `M${x},${y} l${40 * k},0 l${22 * k},${-38 * k} l${26 * k},${38 * k} l${18 * k},0 l${34 * k},${-150 * k} l${44 * k},${215 * k} l${32 * k},${-65 * k} l${40 * k},0`;

// 800x800, reads at 48 px, everything inside YouTube's circle.
export const NeonLogo: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 800 800" width={800} height={800}>
      <G d={`${pulse(125, 600, 1)} H675`} c={GREEN} w={20} />
      <Man x={450} y={582} k={1.32} ph={1.9} run={1} w={19} />
    </svg>
  </AbsoluteFill>
);

// 2560x1440; phone / desktop safe area = centre 1546x423 (x 507-2053, y 508-931).
export const NeonBanner: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 2560 1440" width={2560} height={1440}>
      <G d={`M-40,870 H1480 M1480,870 ${pulse(1480, 870, 0.62).replace(/^M\S+ /, '')} H2600`} c={GREEN} w={9} />
      <Man x={1870} y={862} k={0.98} ph={1.9} run={1} w={13} />
      <NText x={530} y={680} size={126} anchor="start">NEON PULSE</NText>
      <NText x={1438} y={680} size={126} c={GREEN} anchor="start">2D</NText>
      <text x={534} y={765} style={{ fontFamily: 'Montserrat', fontWeight: 800, fontSize: 50 }} fill="#fff">
        Fitness <tspan fill={RED}>myths</tspan> vs <tspan fill={GREEN}>facts</tspan>, made simple
      </text>
    </svg>
  </AbsoluteFill>
);

// 150x150 transparent PNG for YouTube's "video watermark": the logo as a round badge, readable on any footage.
export const NeonWatermark: React.FC = () => (
  <svg viewBox="0 0 800 800" width={150} height={150}>
    <circle cx={400} cy={400} r={378} fill="#000" stroke={GREEN} strokeWidth={36} />
    <g transform="translate(400,400) scale(0.86) translate(-405,-385)">
      <G d={`${pulse(125, 600, 1)} H675`} c={GREEN} w={30} />
      <Man x={450} y={582} k={1.32} ph={1.9} run={1} w={27} />
    </g>
  </svg>
);
