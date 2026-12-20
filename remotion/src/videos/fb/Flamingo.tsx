import React from 'react';
import { AbsoluteFill, interpolateColors } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Nature & Wildlife World: why flamingos are pink. Original flat-vector flamingo and chick.
const BG = 'linear-gradient(180deg, #ffe9d6 0%, #ffd2c2 45%, #8fd3d6 46%, #5bb7c0 100%)';
const PINK = '#ff5f8f';

const Water: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: 9 }).map((_, i) => (
      <path key={i} d={`M ${((rand(i) * 1200 + t * 30) % 1300) - 200} ${960 + i * 95} q 40 -18 80 0 t 80 0`} fill="none"
        stroke="#e6fbff" strokeWidth={6} strokeLinecap="round" opacity={0.6} />
    ))}
  </svg>
);

// Adult flamingo standing on one leg; colour passed in.
const Bird: React.FC<{ x: number; y: number; s: number; c: string; t: number; bob?: number }> = ({ x, y, s, c, t, bob = 1 }) => {
  const b = Math.sin(t * 2) * 6 * bob;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <line x1={0} y1={60} x2={0} y2={420} stroke={c} strokeWidth={14} />
      <path d="M 0 230 L 60 200 L 0 170" fill="none" stroke={c} strokeWidth={14} strokeLinejoin="round" />
      <ellipse cx={0} cy={0 + b} rx={150} ry={95} fill={c} />
      <path d={`M 110 ${-20 + b} C 170 -120 60 -230 130 -330`} fill="none" stroke={c} strokeWidth={34} strokeLinecap="round" />
      <circle cx={140} cy={-345} r={42} fill={c} />
      <path d="M 170 -355 L 230 -330 Q 225 -290 185 -300 Z" fill="#222" />
      <path d="M 170 -355 L 205 -343 L 185 -318 Z" fill="#fff" opacity={0.85} />
      <circle cx={145} cy={-355} r={8} fill="#222" />
    </g>
  );
};

const Chick: React.FC<{ x: number; y: number; s: number; t: number }> = ({ x, y, s, t }) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 3) * 3})`}>
    {Array.from({ length: 14 }).map((_, i) => (
      <circle key={i} cx={(rand(i) - 0.5) * 170} cy={(rand(i + 7) - 0.5) * 120} r={50} fill="#c9c6c4" />
    ))}
    <circle cx={70} cy={-110} r={62} fill="#d6d3d1" />
    <circle cx={90} cy={-122} r={9} fill="#222" />
    <path d="M 125 -110 L 175 -100 L 125 -88 Z" fill="#555" />
    <line x1={-30} y1={60} x2={-30} y2={150} stroke="#8a8682" strokeWidth={12} />
    <line x1={30} y1={60} x2={30} y2={150} stroke="#8a8682" strokeWidth={12} />
  </g>
);

const Hook: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Water t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <g opacity={0.35}><Bird x={250} y={800} s={0.9} c={PINK} t={t} /></g>
        <Chick x={600} y={1080} s={1.5 * (0.6 + 0.4 * ramp(t, 0, 0.6))} t={t} />
      </svg>
      <Title t={t} text={t > s(1) ? 'CHICKS HATCH GREY' : 'NOT BORN PINK'} color="#c2185b" size={92} />
    </AbsoluteFill>
  );
};

const Food: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#bfe9e4,#7cc8c4)' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {/* algae cells */}
        {Array.from({ length: 28 }).map((_, i) => (
          <circle key={i} cx={rand(i) * 1080} cy={560 + rand(i + 2) * 900 + Math.sin(t + i) * 15} r={14 + rand(i + 4) * 16}
            fill="#5fae3d" stroke="#ff7a3c" strokeWidth={6} opacity={ramp(t, 0.2, 0.8)} />
        ))}
        {/* brine shrimp */}
        {Array.from({ length: 6 }).map((_, i) => {
          const x = ((t * 90 + i * 210) % 1250) - 120, y = 700 + i * 120;
          return (
            <g key={i} transform={`translate(${x} ${y})`} opacity={ramp(t, s(1), s(1) + 0.5)}>
              <path d="M 0 0 q 50 -40 100 0 q -50 30 -100 0" fill="#ff6a4d" />
              {[0, 1, 2, 3].map((k) => <line key={k} x1={20 + k * 18} y1={6} x2={14 + k * 18} y2={28} stroke="#ff6a4d" strokeWidth={4} />)}
              <circle cx={92} cy={-4} r={5} fill="#222" />
            </g>
          );
        })}
      </svg>
      <div style={{ position: 'absolute', top: 360, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat',
        fontWeight: 800, fontSize: 52, color: '#0d4d4a', opacity: ramp(t, s(1), s(1) + 0.4) }}>algae + tiny shrimp</div>
      <Title t={t} text="CAROTENOIDS" color="#e8452c" size={100} />
    </AbsoluteFill>
  );
};

const Feathers: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const k = ramp(t, 0.8, dur - 1.2);
  const c = interpolateColors(k, [0, 1], ['#cfcac7', PINK]);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Water t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Bird x={470} y={900} s={1.25} c={c} t={t} />
      </svg>
      <div style={{ position: 'absolute', top: 340, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat',
        fontWeight: 900, fontSize: 70, color: '#7a1640' }}>YEAR {Math.min(3, Math.floor(k * 3.99))}</div>
      <Title t={t} text="GREY → PINK" color="#c2185b" size={100} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Water t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Bird x={340} y={900} s={1.05} c={PINK} t={t} bob={0.3} />
        <Chick x={760} y={1150} s={1.1} t={t} />
        {Array.from({ length: 5 }).map((_, i) => {
          const k = ((t * 0.8 + i * 0.2) % 1);
          return <circle key={i} cx={560 + k * 200} cy={560 + k * 420} r={14} fill="#d81b3a" opacity={t > 0.5 ? 0.9 : 0} />;
        })}
      </svg>
      <Title t={t} text="RED CROP MILK" color="#c2185b" size={100} />
    </AbsoluteFill>
  );
};

export const Flamingo: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, food: Food, feathers: Feathers, twist: Twist }} accent={PINK} page="Nature & Wildlife World"
    hot={/\d|PINK|GREY|CAROTENOIDS|RED/} bg="#ffd2c2" />
);
