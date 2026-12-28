import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Desert Crops World: why date palms are pollinated by hand. Original flat-vector desert.
const SKY = 'linear-gradient(180deg, #ffb25b 0%, #ffd79a 45%, #f3c27a 100%)';
const SAND = '#e3a85c';
const GREEN = '#2f8f4e';
const ORANGE = '#c4571d';

const Desert: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <circle cx={820} cy={430} r={110} fill="#fff1c4" opacity={0.9} />
    <path d={`M0 1350 Q 270 ${1290 + Math.sin(t) * 4} 540 1340 T 1080 1320 V1920 H0z`} fill="#eeb66a" />
    <path d="M0 1450 Q 300 1390 620 1450 T 1080 1430 V1920 H0z" fill={SAND} />
  </svg>
);

const Palm: React.FC<{ x: number; y: number; s?: number; female?: boolean; t: number; lit?: number }> = ({ x, y, s = 1, female = false, t, lit = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.35 + 0.65 * lit}>
    <path d="M -18 0 Q -30 -260 -6 -520 L 14 -520 Q 0 -260 18 0 z" fill="#8a5a2b" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => {
      const a = -Math.PI / 2 + (i - 3) * 0.45 + Math.sin(t * 1.5 + i) * 0.04;
      const ex = Math.cos(a) * 230, ey = -520 + Math.sin(a) * 120 + 90;
      return <path key={i} d={`M 4 -520 Q ${ex * 0.5} ${-640 + Math.abs(i - 3) * 30} ${ex} ${ey}`} fill="none" stroke={GREEN} strokeWidth={30} strokeLinecap="round" />;
    })}
    {female && [-1, 1].map((k) => (
      <g key={k}>{Array.from({ length: 9 }).map((_, j) => (
        <circle key={j} cx={k * (30 + (j % 3) * 14)} cy={-480 + Math.floor(j / 3) * 22} r={11} fill={ORANGE} />
      ))}</g>
    ))}
  </g>
);

const Farmer: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-90} r={24} fill="#7a4a2a" />
    <path d="M -30 -100 q 30 -30 60 0 z" fill="#f5f0e4" />
    <rect x={-22} y={-66} width={44} height={70} rx={14} fill="#f5f0e4" />
    <rect x={-20} y={2} width={14} height={50} rx={7} fill="#4c3a2a" /><rect x={6} y={2} width={14} height={50} rx={7} fill="#4c3a2a" />
  </g>
);

const Hook: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const climb = ramp(t, 0.2, dur - 0.3);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <Desert t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Palm x={540} y={1420} s={1.6} female t={t} />
        <Farmer x={575} y={1380 - climb * 640} s={1.3} />
      </svg>
      <Title t={t} text="WHY CLIMB EVERY TREE?" color="#fff" size={88} />
    </AbsoluteFill>
  );
};

const Two: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const f = ramp(t, s(1), s(1) + 0.5);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <Desert t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Palm x={300} y={1430} s={1.2} t={t} />
        <Palm x={780} y={1430} s={1.2} female={f > 0.5} t={t} />
        <text x={300} y={1740} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={64} fill="#3b6fd8">MALE</text>
        <text x={780} y={1740} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={64} fill="#c2185b">FEMALE</text>
      </svg>
      <Title t={t} text="ONLY FEMALES GROW DATES" color="#fff" size={84} at={s(1)} />
    </AbsoluteFill>
  );
};

const Wind: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const many = ramp(t, s(0) + 1.4, s(0) + 2.6);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <Desert t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {Array.from({ length: 10 }).map((_, i) => (
          <Palm key={i} x={90 + i * 100} y={1440 + (i % 2) * 40} s={0.55} female={i % 2 === 1} t={t} lit={i % 2 === 1 ? 1 : many} />
        ))}
        {Array.from({ length: 40 }).map((_, i) => {
          const x = ((t * (180 + rand(i) * 120) + rand(i + 2) * 1080) % 1180) - 50;
          return <circle key={i} cx={x} cy={700 + rand(i + 9) * 500 + Math.sin(t * 3 + i) * 20} r={6} fill="#fff6c8" opacity={0.85} />;
        })}
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M ${((t * 260 + i * 360) % 1300) - 200} ${640 + i * 140} q 80 -30 160 0 t 160 0`} fill="none" stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
        ))}
      </svg>
      <Title t={t} text="WIND = HALF THE FARM IS MALE" color="#fff" size={78} />
    </AbsoluteFill>
  );
};

const Hand: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const grid = ramp(t, s(1), s(1) + 2.2);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <Desert t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <g opacity={1 - ramp(t, s(1) - 0.3, s(1) + 0.2)}>
          <Palm x={540} y={1430} s={1.5} female t={t} />
          <Farmer x={600} y={760} s={1.3} />
          <path d={`M 560 640 q 30 ${20 + Math.sin(t * 6) * 10} 70 0`} stroke="#fff3c0" strokeWidth={10} fill="none" />
        </g>
        <g opacity={ramp(t, s(1), s(1) + 0.4)}>
          <Palm x={540} y={880} s={0.5} t={t} />
          {Array.from({ length: 50 }).map((_, i) => {
            const c = i % 10, r = Math.floor(i / 10);
            return <Palm key={i} x={90 + c * 100} y={1020 + r * 110} s={0.17} female t={t} lit={grid * 50 > i ? 1 : 0} />;
          })}
        </g>
      </svg>
      <Title t={t} text="TIED IN BY HAND" color="#fff" size={90} />
      <div style={{ position: 'absolute', top: 360, left: 0, right: 0, textAlign: 'center', opacity: ramp(t, s(1), s(1) + 0.4),
        fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, color: '#6b2a07' }}>1 MALE → ~50 FEMALES</div>
    </AbsoluteFill>
  );
};

export const DatePalm: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, two: Two, wind: Wind, hand: Hand }} accent="#ffe08a" page="Desert Crops World"
    hot={/\d|MALE|FEMALE|DATES|HAND|WIND/} bg="#f3c27a" musicVolume={0.12} />
);
