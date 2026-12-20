import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Desert Crops World: how a leaking pipe led to drip irrigation. Original flat-vector desert farm.
const SKY = 'linear-gradient(180deg, #ffd89a 0%, #ffc278 40%, #e8a25c 41%, #d48a48 100%)';
const GREEN = '#5fd16b';
const WATER = '#4fc3ff';

const Tree: React.FC<{ x: number; y: number; s: number; dry?: boolean }> = ({ x, y, s, dry }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-14} y={-150} width={28} height={150} rx={10} fill="#7a4a26" />
    <circle cx={0} cy={-200} r={90} fill={dry ? '#a7a256' : '#3fa34d'} />
    <circle cx={-60} cy={-160} r={60} fill={dry ? '#b1ab5e' : '#4cb85a'} />
    <circle cx={60} cy={-160} r={60} fill={dry ? '#9c974e' : '#379346'} />
  </g>
);

const Drop: React.FC<{ x: number; y: number; r?: number; o?: number }> = ({ x, y, r = 16, o = 1 }) => (
  <path d={`M ${x} ${y - r * 1.8} Q ${x + r} ${y - r * 0.3} ${x + r} ${y} A ${r} ${r} 0 0 1 ${x - r} ${y} Q ${x - r} ${y - r * 0.3} ${x} ${y - r * 1.8} Z`}
    fill={WATER} opacity={o} />
);

const Hook: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const g = ramp(t, s(0) + 1.5, s(0) + 4);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <circle cx={860} cy={500} r={90} fill="#fff1c1" />
        {[150, 330, 750, 930].map((x, i) => <Tree key={i} x={x} y={1260} s={0.9} dry />)}
        <Tree x={540} y={1260} s={0.9 + g * 0.7} />
      </svg>
      <div style={{ position: 'absolute', top: 420, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat',
        fontWeight: 800, fontSize: 64, color: '#6b3410', opacity: ramp(t, 0.3, 0.8) }}>1930s</div>
      <Title t={t} text="WHY IS ONE TREE BIGGER?" color="#fff" size={82} />
    </AbsoluteFill>
  );
};

const Leak: React.FC<SceneProps> = () => {
  const t = useT();
  const wet = ramp(t, 0.6, 3.5);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <ellipse cx={600} cy={1300} rx={60 + wet * 220} ry={18 + wet * 60} fill="#8a5a30" opacity={0.8} />
        <Tree x={760} y={1290} s={1.5} />
        {/* pipe with a joint */}
        <rect x={-20} y={1150} width={1120} height={46} rx={20} fill="#8d97a3" />
        <rect x={560} y={1138} width={80} height={70} rx={12} fill="#6d7681" />
        {[0, 1, 2].map((i) => {
          const k = (t * 0.9 + i / 3) % 1;
          return <Drop key={i} x={600} y={1215 + k * 80} r={14} o={1 - k * 0.6} />;
        })}
      </svg>
      <Title t={t} text="A SLOW LEAK" color="#fff" size={96} />
    </AbsoluteFill>
  );
};

const Idea: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const line = ramp(t, s(1), s(1) + 1.2);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#ffd89a 0%,#ffc278 30%,#c98a4e 31%,#b87a40 100%)' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {[0, 1, 2].map((r) => {
          const y = 820 + r * 260;
          return (
            <g key={r}>
              <line x1={60} y1={y} x2={60 + 960 * line} y2={y} stroke="#222" strokeWidth={12} strokeLinecap="round" />
              {Array.from({ length: 6 }).map((_, i) => {
                const x = 130 + i * 165;
                const on = line * 960 + 60 > x;
                const k = (t * 1.1 + i * 0.17 + r * 0.3) % 1;
                return (
                  <g key={i}>
                    <ellipse cx={x} cy={y + 50} rx={on ? 55 : 0} ry={on ? 16 : 0} fill="#7d4f28" />
                    <path d={`M ${x} ${y - 10} q -40 -60 -10 -110 M ${x} ${y - 10} q 40 -60 10 -120`} fill="none" stroke={GREEN}
                      strokeWidth={14} strokeLinecap="round" />
                    {on && <Drop x={x} y={y + 18 + k * 26} r={10} o={1 - k} />}
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
      <Title t={t} text="DRIP IRRIGATION" color="#fff" size={96} />
      <div style={{ position: 'absolute', top: 330, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat',
        fontWeight: 800, fontSize: 50, color: '#5a2b0c', opacity: ramp(t, s(1), s(1) + 0.4) }}>water right at the roots</div>
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const spread = ramp(t, s(1), s(1) + 3);
  return (
    <AbsoluteFill style={{ background: SKY }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {Array.from({ length: 30 }).map((_, i) => {
          const col = i % 5, row = Math.floor(i / 5);
          const show = rand(i) < 0.25 + spread * 0.75;
          return (
            <g key={i} opacity={show ? 1 : 0}>
              <rect x={70 + col * 190} y={560 + row * 150} width={170} height={120} rx={18} fill={i === 0 || show ? GREEN : '#c98a4e'} />
              {[0, 1, 2].map((k) => <line key={k} x1={82 + col * 190} y1={590 + row * 150 + k * 32} x2={228 + col * 190}
                y2={590 + row * 150 + k * 32} stroke="#2f7d3a" strokeWidth={6} />)}
            </g>
          );
        })}
      </svg>
      <Title t={t} text={t > s(1) ? 'NOW WORLDWIDE' : '1965, NEGEV DESERT'} color="#fff" size={88} />
    </AbsoluteFill>
  );
};

export const Drip: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, leak: Leak, idea: Idea, twist: Twist }} accent={GREEN} page="Desert Crops World"
    hot={/\d|DRIP|ROOTS|DESERT|TREE/} bg="#d48a48" />
);
