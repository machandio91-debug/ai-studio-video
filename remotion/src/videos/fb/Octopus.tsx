import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Nature & Wildlife World: how an octopus changes colour. Original flat-vector octopus.
const BG = 'linear-gradient(180deg, #0d5c7a 0%, #06324a 60%, #03192a 100%)';
const TEAL = '#5ff2d3';

const Bubbles: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: 26 }).map((_, i) => {
      const y = 1920 - ((t * (40 + rand(i) * 60) + rand(i + 3) * 1920) % 2000);
      return <circle key={i} cx={rand(i + 11) * 1080 + Math.sin(t + i) * 12} cy={y} r={4 + rand(i + 5) * 10} fill="none"
        stroke="#bdf6ff" strokeWidth={3} opacity={0.35} />;
    })}
  </svg>
);

const OctopusBody: React.FC<{ x: number; y: number; scale: number; color: string; t: number; pattern?: 'spots' | 'stripes' | 'none'; gray?: boolean }> = ({
  x, y, scale, color, t, pattern = 'none', gray = false,
}) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`} style={{ filter: gray ? 'grayscale(1)' : undefined }}>
    {Array.from({ length: 8 }).map((_, i) => {
      const a = (i - 3.5) * 0.32;
      const w = Math.sin(t * 2.4 + i) * 22;
      const ex = Math.sin(a) * 260 + w, ey = 330 + Math.cos(a) * 40;
      return <path key={i} d={`M ${Math.sin(a) * 70} 60 Q ${Math.sin(a) * 200 - w} 200 ${ex} ${ey} q ${-Math.sign(a || 1) * 40} 30 ${-Math.sign(a || 1) * 70} -10`}
        fill="none" stroke={color} strokeWidth={46 - Math.abs(i - 3.5) * 2} strokeLinecap="round" />;
    })}
    <ellipse cx={0} cy={-70} rx={150} ry={175} fill={color} />
    {pattern === 'spots' && Array.from({ length: 12 }).map((_, i) => (
      <circle key={i} cx={(rand(i) - 0.5) * 220} cy={-150 + rand(i + 4) * 200} r={12 + rand(i + 8) * 14} fill="rgba(255,255,255,0.45)" />
    ))}
    {pattern === 'stripes' && [0, 1, 2, 3].map((i) => (
      <rect key={i} x={-150} y={-200 + i * 70} width={300} height={26} rx={13} fill="rgba(20,20,40,0.35)" />
    ))}
    <circle cx={-55} cy={-40} r={30} fill="#fff" /><circle cx={55} cy={-40} r={30} fill="#fff" />
    <rect x={-70} y={-48} width={30} height={14} rx={7} fill="#111" /><rect x={40} y={-48} width={30} height={14} rx={7} fill="#111" />
  </g>
);

const hueColor = (h: number) => `hsl(${h % 360},70%,55%)`;

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  const h = 10 + Math.floor(t * 5) * 70; // snaps between colours
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Bubbles t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}><OctopusBody x={540} y={900} scale={1.25} color={hueColor(h)} t={t} /></svg>
      <Title t={t} text="NEW COLOR IN 0.2 SECONDS" color={TEAL} size={82} />
    </AbsoluteFill>
  );
};

const Sacs: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const open = ramp(t, s(1) + 0.3, s(1) + 1.2);
  const cols = ['#e0482f', '#f2a93b', '#7a3b1e', '#d9602c'];
  return (
    <AbsoluteFill style={{ background: '#f1d6b8' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {Array.from({ length: 7 }).map((_, r) => Array.from({ length: 5 }).map((__, c) => {
          const i = r * 5 + c;
          const cx = 140 + c * 200 + (r % 2) * 100, cy = 560 + r * 150;
          const pulse = 0.25 + 0.75 * open * (0.75 + 0.25 * Math.sin(t * 5 + i));
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={72 * pulse} fill={cols[i % 4]} />
              {[0, 1, 2, 3, 4, 5].map((k) => {
                const a = (k / 6) * Math.PI * 2;
                return <line key={k} x1={cx + Math.cos(a) * 72 * pulse} y1={cy + Math.sin(a) * 72 * pulse}
                  x2={cx + Math.cos(a) * 92} y2={cy + Math.sin(a) * 92} stroke="#9b6a4a" strokeWidth={5} />;
              })}
            </g>
          );
        }))}
      </svg>
      <Title t={t} text="CHROMATOPHORES" color="#7a2d12" size={92} />
      <div style={{ position: 'absolute', top: 320, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800,
        fontSize: 46, color: '#5a3320', opacity: ramp(t, s(1), s(1) + 0.4) }}>muscles pull each colour sac open</div>
    </AbsoluteFill>
  );
};

const Nerves: React.FC<SceneProps> = () => {
  const t = useT();
  const pats = ['spots', 'stripes', 'none'] as const;
  const pat = pats[Math.floor(t * 1.4) % 3];
  const h = 120 + Math.floor(t * 1.4) * 95;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Bubbles t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <OctopusBody x={540} y={980} scale={1.1} color={hueColor(h)} t={t} pattern={pat} />
        {/* brain + nerve pulses */}
        <ellipse cx={540} cy={800} rx={60} ry={40} fill="#ffb4d0" opacity={0.9} />
        {Array.from({ length: 7 }).map((_, i) => {
          const tx = 340 + i * 65, ty = 1160 + Math.abs(i - 3) * 20;
          const k = (t * 1.8 + i * 0.13) % 1;
          return (
            <g key={i}>
              <line x1={540} y1={815} x2={tx} y2={ty} stroke="#fff3a8" strokeWidth={4} opacity={0.6} />
              <circle cx={540 + (tx - 540) * k} cy={815 + (ty - 815) * k} r={9} fill="#fff3a8" />
            </g>
          );
        })}
      </svg>
      <Title t={t} text="BRAIN → SKIN, INSTANTLY" color={TEAL} size={80} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const g = ramp(t, s(1), s(1) + 0.8);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Bubbles t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <g style={{ filter: `grayscale(${g})` }}><OctopusBody x={540} y={980} scale={1.15} color={hueColor(330)} t={t} /></g>
        <g opacity={1 - g * 0.6}>
          <circle cx={860} cy={560} r={110} fill="#fff" stroke={TEAL} strokeWidth={10} />
          <circle cx={860} cy={560} r={46} fill="#4bb8ff" />
          <text x={860} y={720} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} fill="#fff">1 sensor type</text>
        </g>
      </svg>
      <Title t={t} text="BUT IT'S COLORBLIND?" color="#ffffff" size={90} />
    </AbsoluteFill>
  );
};

export const Octopus: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, sacs: Sacs, nerves: Nerves, twist: Twist }} accent={TEAL} page="Nature & Wildlife World"
    hot={/\d|COLOR|CHROMATOPHORES|BRAIN|INSTANTLY/} bg="#06324a" />
);
