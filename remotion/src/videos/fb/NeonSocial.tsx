import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, NText, RED, W, circle } from '../neon/NeonBase';

// Daily photo post (1080x1350) and story (1080x1920) for Page 4, Neon Pulse 2D.
const Bar: React.FC<{ y: number; w: number; c: string; deg: string; lb: string }> = ({ y, w, c, deg, lb }) => (
  <g>
    <NText x={90} y={y - 28} size={48} anchor="start">{deg}</NText>
    <rect x={90} y={y} width={w} height={84} rx={14} fill="none" stroke={c} strokeWidth={8} />
    <rect x={104} y={y + 14} width={w - 28} height={56} rx={8} fill={c} opacity={0.35} />
    <NText x={90 + w + 30} y={y + 62} size={62} c={c} anchor="start">{lb}</NText>
  </g>
);

export const NeonNeckPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1350" width={1080} height={1350}>
      <NText x={540} y={150} size={82}>LOOKING DOWN</NText>
      <NText x={540} y={240} size={82} c={RED}>ADDS UP</NText>
      <Bar y={390} w={130} c={W} deg="Head level" lb="10-12 lb" />
      <Bar y={590} w={440} c={RED} deg="Tilted 30°" lb="40 lb" />
      <Bar y={790} w={660} c={RED} deg="Tilted 60°" lb="60 lb" />
      <NText x={540} y={965} size={34} o={0.8}>Load on the neck in a 2014 computer model</NText>
      <G d="M90,1020 H990" w={5} />
      <NText x={540} y={1110} size={58} c={GREEN}>Raise the phone to eye level</NText>
      <NText x={540} y={1180} size={38} o={0.85}>Studies on phones and neck pain are mixed.</NText>
      <NText x={540} y={1280} size={36} o={0.6}>Neon Pulse 2D</NText>
    </svg>
  </AbsoluteFill>
);

export const NeonNeckStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <NText x={540} y={390} size={92}>HOW HEAVY IS</NText>
      <NText x={540} y={500} size={92} c={RED}>YOUR HEAD</NText>
      <NText x={540} y={610} size={92}>WHEN YOU TEXT?</NText>
      <G d={circle(540, 960, 230)} w={12} />
      <NText x={540} y={1050} size={270} c={RED}>?</NText>
      <NText x={540} y={1290} size={50} o={0.85}>pounds</NText>
      <G d="M190,1370 H890 a40,40 0 0 1 40,40 V1490 a40,40 0 0 1 -40,40 H190 a40,40 0 0 1 -40,-40 V1410 a40,40 0 0 1 40,-40 z" c={GREEN} w={8} />
      <NText x={540} y={1466} size={43} c={GREEN}>New Reel today on our Page</NText>
    </svg>
  </AbsoluteFill>
);
