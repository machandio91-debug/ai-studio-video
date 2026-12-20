import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Science Wonders: how hot lightning is, and why thunder tells you its distance. Original flat-vector storm.
const BG = 'linear-gradient(180deg, #121633 0%, #1d2550 55%, #2a2f5e 100%)';
const BOLT = '#ffe86b';

const Clouds: React.FC<{ t: number; dark?: boolean }> = ({ t, dark }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: 7 }).map((_, i) => (
      <ellipse key={i} cx={((rand(i) * 1300 + t * (12 + i * 3)) % 1400) - 160} cy={430 + rand(i + 3) * 140}
        rx={220 + rand(i + 6) * 120} ry={80 + rand(i + 9) * 40} fill={dark ? '#0c0f24' : '#3a4175'} opacity={0.9} />
    ))}
  </svg>
);

// Jagged bolt from (x, y0) down to y1; seed changes its shape.
const boltPath = (x: number, y0: number, y1: number, seed: number) => {
  let d = `M ${x} ${y0}`; let cx = x;
  const n = 9;
  for (let i = 1; i <= n; i++) {
    cx += (rand(seed + i) - 0.5) * 160;
    d += ` L ${cx} ${y0 + ((y1 - y0) * i) / n}`;
  }
  return d;
};

const Bolt: React.FC<{ x: number; y0: number; y1: number; seed: number; o: number; w?: number }> = ({ x, y0, y1, seed, o, w = 22 }) => (
  <g opacity={o}>
    <path d={boltPath(x, y0, y1, seed)} fill="none" stroke={BOLT} strokeWidth={w * 2.4} strokeLinejoin="round" opacity={0.25} />
    <path d={boltPath(x, y0, y1, seed)} fill="none" stroke="#fffbe0" strokeWidth={w} strokeLinejoin="round" />
  </g>
);

const flash = (t: number, at: number) => Math.max(0, 1 - Math.abs(t - at) * 4);

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  const fill = ramp(t, 0.6, 3.6);
  const f = flash(t, 0.4) + flash(t, 2.2) * 0.7;
  const temp = Math.round(fill * 30000);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: '#fff8d0', opacity: f * 0.35 }} />
      <Clouds t={t} dark />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Bolt x={330} y0={480} y1={1380} seed={Math.floor(t * 3)} o={0.8 + 0.2 * Math.min(1, f + 0.3)} />
        {/* thermometer */}
        <rect x={740} y={560} width={110} height={760} rx={55} fill="#e9ecff" />
        <rect x={765} y={600 + 680 * (1 - fill)} width={60} height={680 * fill} rx={30} fill="#ff5a3c" />
        <circle cx={795} cy={1330} r={85} fill="#ff5a3c" stroke="#e9ecff" strokeWidth={18} />
      </svg>
      <div style={{ position: 'absolute', top: 430, left: 560, width: 470, textAlign: 'center', fontFamily: 'Montserrat',
        fontWeight: 900, fontSize: 78, color: '#ffb199' }}>{temp.toLocaleString('en-US')}°C</div>
      <Title t={t} text="HOTTER THAN YOU THINK" color={BOLT} size={86} />
    </AbsoluteFill>
  );
};

const Sun: React.FC<SceneProps> = () => {
  const t = useT();
  const grow = ramp(t, 0.5, 1.8);
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#2b1338,#4a1d3f)' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {/* sun surface */}
        <circle cx={300} cy={900} r={190} fill="#ffb627" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2 + t * 0.4;
          return <line key={i} x1={300 + Math.cos(a) * 215} y1={900 + Math.sin(a) * 215} x2={300 + Math.cos(a) * 260}
            y2={900 + Math.sin(a) * 260} stroke="#ffb627" strokeWidth={14} strokeLinecap="round" />;
        })}
        <text x={300} y={1210} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} fill="#ffe2a8">Sun's surface</text>
        <text x={300} y={1265} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} fill="#ffe2a8">~5,500°C</text>
        {/* lightning bar */}
        <rect x={640} y={1180 - 560 * grow} width={170} height={560 * grow} rx={20} fill={BOLT} />
        <rect x={640} y={1068} width={170} height={112} rx={20} fill="#ffb627" opacity={0.9} />
        <text x={725} y={1265} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} fill="#fff3b0">Lightning</text>
      </svg>
      <div style={{ position: 'absolute', top: 470, left: 560, width: 330, textAlign: 'center', fontFamily: 'Montserrat',
        fontWeight: 900, fontSize: 140, color: BOLT, opacity: ramp(t, 1.4, 1.8) }}>×5</div>
      <Title t={t} text="5× THE SUN'S SURFACE" color="#ffd36b" size={84} />
    </AbsoluteFill>
  );
};

const Boom: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const f = flash(t, 0.3);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: '#fff8d0', opacity: f * 0.4 }} />
      <Clouds t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {Array.from({ length: 5 }).map((_, i) => {
          const k = ((t - s(0) - 0.2) * 0.9 - i * 0.22);
          if (k < 0) return null;
          const r = 40 + (k % 1.1) * 520;
          return <circle key={i} cx={540} cy={1000} r={r} fill="none" stroke="#b9c4ff" strokeWidth={14}
            opacity={Math.max(0, 1 - (k % 1.1))} />;
        })}
        <Bolt x={540} y0={480} y1={1380} seed={7} o={1} w={18} />
      </svg>
      <Title t={t} text={t > s(1) ? 'BOOM = THUNDER' : 'AIR BURSTS OUTWARD'} color="#c9d2ff" size={88} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const t0 = s(1);
  const count = Math.min(3, Math.max(0, Math.floor((t - t0) * 0.9)));
  const f = flash(t, t0 - 0.2);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <AbsoluteFill style={{ background: '#fff8d0', opacity: f * 0.4 }} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Bolt x={820} y0={430} y1={1000} seed={21} o={Math.max(0.25, f)} w={14} />
        {/* ground + person */}
        <rect x={0} y={1340} width={1080} height={200} fill="#1a3a2e" />
        <circle cx={220} cy={1160} r={42} fill="#ffd2a8" />
        <rect x={180} y={1205} width={80} height={135} rx={30} fill="#4b8bff" />
        {/* sound waves travelling */}
        {[0, 1, 2].map((i) => {
          const k = ramp(t, t0 + i * 0.6, t0 + i * 0.6 + 3);
          return <path key={i} d={`M ${820 - k * 560} 1050 q -30 70 0 140`} fill="none" stroke="#b9c4ff" strokeWidth={10}
            opacity={k > 0 && k < 1 ? 0.8 : 0} />;
        })}
      </svg>
      <div style={{ position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat',
        fontWeight: 900, fontSize: 200, color: '#fff', opacity: ramp(t, t0, t0 + 0.3) }}>{count}</div>
      <div style={{ position: 'absolute', top: 810, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat',
        fontWeight: 800, fontSize: 60, color: BOLT, opacity: ramp(t, t0 + 2.4, t0 + 2.8) }}>3 seconds ≈ 1 km</div>
      <Title t={t} text="COUNT TO THE THUNDER" color={BOLT} size={84} />
    </AbsoluteFill>
  );
};

export const Lightning: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, sun: Sun, boom: Boom, twist: Twist }} accent={BOLT} page="Science Wonders"
    hot={/\d|LIGHTNING|SUN|THUNDER|HOTTER/} bg="#121633" />
);
