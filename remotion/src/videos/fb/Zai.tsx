import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Desert Crops World: zai pits (Burkina Faso). Cross-section of a crusted field: rain runs off, pits + compost,
// termite tunnels let water soak in, sorghum grows, bare land becomes a forest. Original flat vector.
const SKY = '#ffe6b0';
const CRUST = '#b5773f';
const SOIL = '#c98d52';
const DEEP = '#a8703f';
const WATER = '#3fb4ff';
const GREEN = '#4fb35a';
const COMPOST = '#4a2e1a';
const GROUND = 1020; // surface y
const PITS = [140, 320, 500, 680, 860]; // pit centres

type St = { t: number; pits?: number; compost?: number; termites?: number; soak?: number; rain?: number; runoff?: number; sprout?: number; forest?: number };
const Field: React.FC<St> = ({ t, pits = 0, compost = 0, termites = 0, soak = 0, rain = 0, runoff = 0, sprout = 0, forest = 0 }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <rect x={0} y={0} width={1080} height={1920} fill={SKY} />
    <circle cx={880} cy={560} r={80} fill="#fff4cf" />
    <rect x={0} y={GROUND} width={1080} height={900} fill={SOIL} />
    <rect x={0} y={1300} width={1080} height={620} fill={DEEP} />
    {/* hard crust with cracks */}
    <rect x={0} y={GROUND} width={1080} height={26} fill={CRUST} />
    {Array.from({ length: 12 }).map((_, i) => (
      <path key={i} d={`M ${40 + i * 90} ${GROUND} l 14 18 l -10 8`} stroke="#7d4b22" strokeWidth={4} fill="none" />
    ))}
    {/* pits */}
    {PITS.map((x, i) => {
      const o = ramp(pits * PITS.length, i, i + 1);
      return (
        <g key={i} opacity={o}>
          <path d={`M ${x - 70} ${GROUND} Q ${x} ${GROUND + 110} ${x + 70} ${GROUND} Z`} fill="#8a5a30" />
          <path d={`M ${x - 62} ${GROUND + 6} Q ${x} ${GROUND + 96} ${x + 62} ${GROUND + 6} Z`} fill={COMPOST} opacity={ramp(compost * PITS.length, i, i + 1)} />
          {/* termite tunnels */}
          {Array.from({ length: 4 }).map((_, k) => (
            <path key={k} d={`M ${x - 30 + k * 20} ${GROUND + 60} q ${(rand(i * 9 + k) - 0.5) * 60} 80 ${(rand(i * 9 + k + 3) - 0.5) * 40} ${120 + rand(k + i) * 120}`}
              stroke="#5c3a1c" strokeWidth={6} fill="none" strokeDasharray="300" strokeDashoffset={300 * (1 - termites)} />
          ))}
          {/* soaked water */}
          <ellipse cx={x} cy={GROUND + 120 + 90 * soak} rx={50 + 40 * soak} ry={40 + 120 * soak} fill={WATER} opacity={0.4 * soak} />
          {/* sorghum */}
          <g opacity={sprout}>
            <path d={`M ${x} ${GROUND + 30} L ${x} ${GROUND - 220 * sprout}`} stroke={GREEN} strokeWidth={10} />
            <path d={`M ${x} ${GROUND - 80 * sprout} q -50 -20 -70 -70 M ${x} ${GROUND - 130 * sprout} q 50 -20 70 -70`} stroke={GREEN} strokeWidth={9} fill="none" />
            <ellipse cx={x} cy={GROUND - 230 * sprout} rx={22} ry={40} fill="#c0622b" opacity={ramp(sprout, 0.8, 1)} />
          </g>
        </g>
      );
    })}
    {/* termites */}
    {termites > 0 && PITS.map((x, i) => (
      <circle key={i} cx={x - 20 + Math.sin(t * 3 + i) * 30} cy={GROUND + 140 + Math.cos(t * 2 + i) * 50} r={7} fill="#f2e2c4" opacity={termites} />
    ))}
    {/* rain */}
    {rain > 0 && Array.from({ length: 40 }).map((_, i) => {
      const y = ((t * 900 + rand(i) * 900) % 600) + 380;
      return <line key={i} x1={rand(i + 9) * 1080} y1={y} x2={rand(i + 9) * 1080 - 8} y2={y + 34} stroke={WATER} strokeWidth={5} opacity={rain} />;
    })}
    {/* runoff arrows */}
    {runoff > 0 && Array.from({ length: 4 }).map((_, i) => {
      const x = ((t * 260 + i * 270) % 1180) - 100;
      return <path key={i} d={`M ${x} ${GROUND - 8} l 70 0 l -18 -14 M ${x + 70} ${GROUND - 8} l -18 14`} stroke={WATER} strokeWidth={8} fill="none" opacity={runoff} />;
    })}
    {/* forest */}
    {forest > 0 && Array.from({ length: 9 }).map((_, i) => {
      const x = 70 + i * 118, h = (160 + rand(i) * 140) * ramp(forest * 9, i * 0.6, i * 0.6 + 2);
      return (
        <g key={i}>
          <rect x={x - 10} y={GROUND - h * 0.5} width={20} height={h * 0.5} fill="#6b4423" />
          <circle cx={x} cy={GROUND - h * 0.6} r={h * 0.32} fill={i % 2 ? GREEN : '#3e9a48'} />
        </g>
      );
    })}
  </svg>
);

const Label: React.FC<{ t: number; at: number; text: string; color?: string }> = ({ t, at, text, color = '#5a2a0c' }) => (
  <div style={{ position: 'absolute', top: 450, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
    fontSize: 62, color, opacity: ramp(t, at, at + 0.4) }}>{text}</div>
);

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Field t={t} rain={ramp(t, 0.2, 0.6)} runoff={ramp(t, 1, 1.6)} />
      <Title t={t} text="RAIN THAT RUNS AWAY" color="#fff" size={92} />
    </AbsoluteFill>
  );
};

const Problem: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Field t={t} rain={ramp(t, s(1), s(1) + 0.4)} runoff={ramp(t, s(1) + 1, s(1) + 1.6)} />
      <Label t={t} at={0.4} text="Burkina Faso · 1980s drought" />
      <Title t={t} text="HARD, CRUSTED SOIL" color="#fff" size={92} />
    </AbsoluteFill>
  );
};

const Pits: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Field t={t} pits={ramp(t, s(1), s(2))} compost={ramp(t, s(2), dur - 0.5)} />
      <Label t={t} at={0.4} text="Yacouba Sawadogo" />
      <Title t={t} text="ZAI PITS" color="#fff" size={120} />
    </AbsoluteFill>
  );
};

const Termites: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Field t={t} pits={1} compost={1} termites={ramp(t, 0.3, s(1))} rain={ramp(t, s(1), s(1) + 0.4)} soak={ramp(t, s(1) + 0.5, dur)} />
      <Label t={t} at={0.4} text="termite tunnels" />
      <Title t={t} text="WATER SINKS IN" color="#fff" size={92} />
    </AbsoluteFill>
  );
};

const Proof: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Field t={t} pits={1} compost={1} termites={1} soak={1} sprout={ramp(t, 0.3, s(1) + 1)} />
      <Label t={t} at={s(1)} text="sorghum harvest: several times bigger" color="#2f6b1f" />
      <Title t={t} text="FOOD FROM DEAD LAND" color="#fff" size={92} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Field t={t} pits={1} compost={1} soak={1} sprout={1} forest={ramp(t, 0.3, s(1))} />
      <Label t={t} at={0.8} text="~40 hectares of forest" color="#2f6b1f" />
      <Title t={t} text="HE STOPPED THE DESERT" color="#fff" size={92} />
    </AbsoluteFill>
  );
};

export const Zai: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, problem: Problem, pits: Pits, termites: Termites, proof: Proof, twist: Twist }} accent={GREEN}
    page="Desert Crops World" hot={/\d|ZAI|TERMITES|SAWADOGO|DESERT|FOREST|RAIN/} bg={SKY} />
);
