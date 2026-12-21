import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Nature & Wildlife World: the garden that grows on a sloth. Original flat-vector sloth.
const BG = 'linear-gradient(180deg, #cfeec0 0%, #8fcf7a 55%, #4d9a4a 100%)';
const MOSS = '#3f8f3a';
const FUR = '#9a7b5c';

const Leaves: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: 22 }).map((_, i) => (
      <ellipse key={i} cx={rand(i) * 1080} cy={rand(i + 30) * 1920} rx={50} ry={22} fill={i % 2 ? '#5fae52' : '#74c264'}
        opacity={0.55} transform={`rotate(${rand(i + 5) * 180 + Math.sin(t + i) * 6} ${rand(i) * 1080} ${rand(i + 30) * 1920})`} />
    ))}
  </svg>
);

// Sloth hanging under a branch at y; algae 0..1 tints the fur green.
const SlothBody: React.FC<{ x: number; y: number; s: number; t: number; algae: number; moths?: number }> = ({ x, y, s, t, algae, moths = 0 }) => {
  const sway = Math.sin(t * 0.8) * 4;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sway})`}>
      {/* arms up to the branch */}
      <path d="M -110 40 Q -140 -60 -120 -150" stroke={FUR} strokeWidth={46} strokeLinecap="round" fill="none" />
      <path d="M 110 40 Q 140 -60 120 -150" stroke={FUR} strokeWidth={46} strokeLinecap="round" fill="none" />
      {[-1, 1].map((d) => [0, 1, 2].map((k) => (
        <path key={`${d}${k}`} d={`M ${d * 120 + (k - 1) * 12} -150 q ${d * 10} -30 ${d * -14} -44`} stroke="#3b2a1c" strokeWidth={8} fill="none" strokeLinecap="round" />
      )))}
      <ellipse cx={0} cy={140} rx={170} ry={190} fill={FUR} />
      {Array.from({ length: 16 }).map((_, i) => (
        <circle key={i} cx={(rand(i) - 0.5) * 260} cy={40 + rand(i + 3) * 220} r={18 + rand(i + 7) * 22} fill={MOSS}
          opacity={algae * (0.5 + rand(i + 2) * 0.5)} />
      ))}
      {/* face */}
      <ellipse cx={0} cy={20} rx={105} ry={90} fill="#e7d3b5" />
      <ellipse cx={-42} cy={10} rx={34} ry={22} fill="#4a3424" transform="rotate(-15 -42 10)" />
      <ellipse cx={42} cy={10} rx={34} ry={22} fill="#4a3424" transform="rotate(15 42 10)" />
      <circle cx={-40} cy={10} r={9} fill="#111" /><circle cx={40} cy={10} r={9} fill="#111" />
      <ellipse cx={0} cy={45} rx={16} ry={11} fill="#3b2a1c" />
      <path d="M -26 70 Q 0 88 26 70" stroke="#3b2a1c" strokeWidth={6} fill="none" strokeLinecap="round" />
      {Array.from({ length: moths }).map((_, i) => {
        const mx = (rand(i + 40) - 0.5) * 300 + Math.sin(t * 3 + i) * 18, my = 120 + rand(i + 44) * 180 + Math.cos(t * 4 + i) * 10;
        return <g key={i} transform={`translate(${mx} ${my})`}><ellipse cx={-10} cy={0} rx={12} ry={7} fill="#e9e1c8" />
          <ellipse cx={10} cy={0} rx={12} ry={7} fill="#e9e1c8" /><rect x={-3} y={-6} width={6} height={14} rx={3} fill="#5a4a3a" /></g>;
      })}
    </g>
  );
};

const Branch: React.FC<{ y: number }> = ({ y }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <rect x={-40} y={y} width={1160} height={44} rx={22} fill="#6b4a2b" />
  </svg>
);

const Hook: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Leaves t={t} />
      <Branch y={560} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}><SlothBody x={540} y={760} s={1.6} t={t} algae={ramp(t, 0.5, dur)} /></svg>
      <Title t={t} text="SO SLOW, IT TURNS GREEN" color="#1f5a1c" size={84} />
    </AbsoluteFill>
  );
};

const Fur: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: '#a88563' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const x = 90 + i * 115;
          return (
            <g key={i}>
              <path d={`M ${x} 480 Q ${x + 30} 900 ${x - 10} 1450`} stroke="#7e5f42" strokeWidth={70} fill="none" strokeLinecap="round" />
              <path d={`M ${x} 480 Q ${x + 30} 900 ${x - 10} 1450`} stroke="#5f472f" strokeWidth={14} fill="none" strokeDasharray="40 30" />
              {[0, 1, 2].map((k) => (
                <circle key={k} cx={x + 8} cy={600 + k * 300 + (i % 3) * 60} r={20 + 8 * Math.sin(t * 2 + i + k)}
                  fill={MOSS} opacity={ramp(t, 0.3 + i * 0.1, 1 + i * 0.1)} />
              ))}
              <circle cx={x + 4} cy={780 + (i % 4) * 140 + ((t * 40) % 80)} r={9} fill="#7fd3ff" opacity={0.8} />
            </g>
          );
        })}
        {Array.from({ length: 4 }).map((_, i) => {
          const mx = 200 + i * 220 + Math.sin(t * 2 + i) * 40, my = 700 + i * 160 + Math.cos(t * 3 + i) * 30;
          return <g key={i} transform={`translate(${mx} ${my}) scale(2)`} opacity={ramp(t, 2, 2.6)}>
            <ellipse cx={-10} cy={0} rx={12} ry={7} fill="#efe7cf" /><ellipse cx={10} cy={0} rx={12} ry={7} fill="#efe7cf" />
            <rect x={-3} y={-6} width={6} height={14} rx={3} fill="#4a3a2a" /></g>;
        })}
      </svg>
      <Title t={t} text="FUR = TINY GARDEN" color="#eaffd8" size={96} />
    </AbsoluteFill>
  );
};

const Trip: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const k = ramp(t, 0.4, dur - 0.6);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Leaves t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <rect x={470} y={430} width={140} height={1100} fill="#6b4a2b" />
        <rect x={0} y={1440} width={1080} height={160} fill="#5a3f26" />
        <SlothBody x={540} y={560 + k * 700} s={0.75} t={t} algae={0.8} />
      </svg>
      <div style={{ position: 'absolute', top: 400, right: 70, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 64, color: '#1f5a1c',
        textAlign: 'right' }}>~1× A<br />WEEK</div>
      <Title t={t} text="ALL THE WAY DOWN" color="#1f5a1c" size={92} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const nodes = [
    { x: 540, y: 620, label: 'SLOTH' }, { x: 860, y: 980, label: 'POOP' },
    { x: 540, y: 1340, label: 'MOTHS' }, { x: 220, y: 980, label: 'ALGAE' },
  ];
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Leaves t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {nodes.map((n, i) => {
          const m = nodes[(i + 1) % 4];
          const o = ramp(t, 0.3 + i * 0.6, 0.8 + i * 0.6);
          return <line key={i} x1={n.x} y1={n.y} x2={n.x + (m.x - n.x) * o} y2={n.y + (m.y - n.y) * o} stroke="#1f5a1c" strokeWidth={10}
            strokeDasharray="22 14" strokeDashoffset={-t * 60} />;
        })}
        {nodes.map((n, i) => (
          <g key={n.label} opacity={ramp(t, i * 0.6, i * 0.6 + 0.4)}>
            <circle cx={n.x} cy={n.y} r={120} fill={i === 3 ? MOSS : i === 0 ? FUR : i === 1 ? '#6b4a2b' : '#efe7cf'} stroke="#fff" strokeWidth={10} />
            <text x={n.x} y={n.y + 16} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={42} fill={i === 2 ? '#3b2a1c' : '#fff'}>{n.label}</text>
          </g>
        ))}
      </svg>
      <Title t={t} text={t > s(1) ? 'A GARDEN ON ITS BACK' : 'A LITTLE CYCLE'} color="#1f5a1c" size={88} />
    </AbsoluteFill>
  );
};

export const Sloth: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, fur: Fur, trip: Trip, twist: Twist }} accent="#8be36f" page="Nature & Wildlife World"
    hot={/\d|SLOTH|ALGAE|MOTHS|GREEN|WEEK/} bg="#4d9a4a" />
);
