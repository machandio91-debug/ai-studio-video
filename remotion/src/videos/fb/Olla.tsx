import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Desert Crops World: buried clay pot (olla) irrigation. Cross-section: pot in soil, water seeping to roots. Original flat vector.
const SKY = '#ffe9bd';
const SOIL = '#c68a52';
const DEEP = '#a9713f';
const CLAY = '#b9563a';
const WATER = '#3fa9f5';
const GREEN = '#4fae55';
const GROUND = 980;

type St = { t: number; pot?: number; fill?: number; seep?: number; roots?: number; plants?: number; pour?: number; dry?: number; wet?: number };
const Scene: React.FC<St> = ({ t, pot = 0, fill = 0, seep = 0, roots = 0, plants = 0, pour = 0, dry = 0, wet = 0 }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <rect width={1080} height={1920} fill={SKY} />
    <circle cx={860} cy={560} r={84} fill="#fff3c9" />
    <rect x={0} y={GROUND} width={1080} height={940} fill={SOIL} />
    <rect x={0} y={1380} width={1080} height={540} fill={DEEP} />
    {/* wet patch */}
    <ellipse cx={540} cy={1180} rx={130 + 170 * (seep + wet * 0.3)} ry={120 + 140 * (seep + wet * 0.3)} fill="#7a4e2a" opacity={0.35 * Math.max(seep, wet)} />
    {/* surface puddle that dries */}
    {pour > 0 && <ellipse cx={540} cy={GROUND} rx={300} ry={18} fill={WATER} opacity={pour * (1 - dry)} />}
    {pour > 0 && Array.from({ length: 8 }).map((_, i) => (
      <path key={i} d={`M ${300 + i * 70} ${GROUND - 20 - ((t * 120 + i * 40) % 160)} q 10 -20 0 -40`} stroke="#fff" strokeWidth={6}
        fill="none" opacity={dry * 0.7} />
    ))}
    {/* roots */}
    {[340, 740].map((x, k) => (
      <g key={k} opacity={roots}>
        {Array.from({ length: 5 }).map((_, i) => (
          <path key={i} d={`M ${x} ${GROUND} q ${(k ? -1 : 1) * (30 + i * 20)} ${60 + i * 20} ${(k ? -1 : 1) * (60 + i * 40 * roots)} ${140 + i * 30}`}
            stroke="#f2e1bf" strokeWidth={7} fill="none" />
        ))}
      </g>
    ))}
    {/* plants */}
    {[340, 740].map((x, k) => (
      <g key={k} opacity={plants}>
        <path d={`M ${x} ${GROUND} L ${x} ${GROUND - 200 * plants}`} stroke={GREEN} strokeWidth={12} />
        <ellipse cx={x - 50} cy={GROUND - 120 * plants} rx={55} ry={24} fill={GREEN} transform={`rotate(-25 ${x - 50} ${GROUND - 120 * plants})`} />
        <ellipse cx={x + 50} cy={GROUND - 170 * plants} rx={55} ry={24} fill={GREEN} transform={`rotate(25 ${x + 50} ${GROUND - 170 * plants})`} />
        <circle cx={x} cy={GROUND - 215 * plants} r={26} fill="#e8463a" opacity={ramp(plants, 0.8, 1)} />
      </g>
    ))}
    {/* pot */}
    <g opacity={pot} transform={`translate(0 ${(1 - pot) * -300})`}>
      <path d="M 470 960 L 610 960 L 600 1000 Q 720 1100 660 1260 Q 540 1340 420 1260 Q 360 1100 480 1000 Z" fill={CLAY} />
      <g clipPath="url(#potclip)">
        <path d="M 488 1010 Q 395 1105 440 1240 Q 540 1310 640 1240 Q 685 1105 592 1010 Z" fill={WATER} opacity={0.75}
          transform={`translate(0 ${(1 - fill) * 280})`} />
      </g>
      <rect x={460} y={950} width={160} height={22} rx={8} fill="#9a4330" />
      {Array.from({ length: 30 }).map((_, i) => (
        <circle key={i} cx={430 + rand(i) * 220} cy={1030 + rand(i + 11) * 220} r={3} fill="#7d3524" />
      ))}
    </g>
    <defs><clipPath id="potclip"><path d="M 488 1010 Q 395 1105 440 1240 Q 540 1310 640 1240 Q 685 1105 592 1010 Z" /></clipPath></defs>
    {/* seeping drops */}
    {seep > 0 && Array.from({ length: 18 }).map((_, i) => {
      const a = (i / 18) * Math.PI * 2, d = 150 + ((t * 40 + i * 13) % 120);
      return <circle key={i} cx={540 + Math.cos(a) * d * 1.1} cy={1140 + Math.sin(a) * d * 0.9} r={7} fill={WATER} opacity={seep * 0.85} />;
    })}
  </svg>
);

const Label: React.FC<{ t: number; at: number; text: string; color?: string }> = ({ t, at, text, color = '#5a2a0c' }) => (
  <div style={{ position: 'absolute', top: 450, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
    fontSize: 60, color, opacity: ramp(t, at, at + 0.4) }}>{text}</div>
);

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Scene t={t} pot={1} fill={1} plants={ramp(t, 0.5, 2)} roots={1} seep={0.6} />
      <Title t={t} text="NOT A SINGLE DROP WASTED" color="#fff" size={88} />
    </AbsoluteFill>
  );
};

const Problem: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Scene t={t} pour={ramp(t, 0.2, 0.8)} dry={ramp(t, s(1) * 0.6, s(1) + 2)} plants={0.4} roots={0.4} />
      <Label t={t} at={1} text="evaporates · runs off" />
      <Title t={t} text="WATER ON THE SURFACE" color="#fff" size={90} />
    </AbsoluteFill>
  );
};

const Pot: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Scene t={t} pot={ramp(t, s(1), s(1) + 1.2)} fill={ramp(t, s(1) + 2, dur - 0.5)} plants={0.4} roots={0.4} />
      <Label t={t} at={0.4} text="China · 2,000+ years ago" />
      <Title t={t} text="BURY A CLAY POT" color="#fff" size={100} />
    </AbsoluteFill>
  );
};

const Seep: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Scene t={t} pot={1} fill={1 - ramp(t, 1, dur) * 0.2} seep={ramp(t, 0.6, 2)} plants={0.5} roots={0.5} />
      <Label t={t} at={0.6} text="tiny pores in the clay" />
      <Title t={t} text="IT SEEPS" color="#fff" size={120} />
    </AbsoluteFill>
  );
};

const Smart: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Scene t={t} pot={1} fill={0.8} seep={1 - ramp(t, s(1), s(1) + 1) * 0.8} wet={ramp(t, s(1), s(1) + 1)}
        roots={0.5 + ramp(t, s(2), s(2) + 1.5) * 0.5} plants={0.6} />
      <Label t={t} at={0.4} text="dry soil → more water" />
      <Title t={t} text="IT WATERS ITSELF" color="#fff" size={100} />
    </AbsoluteFill>
  );
};

const Proof: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Scene t={t} pot={1} fill={0.8} seep={0.6} roots={1} plants={0.7 + ramp(t, 0.3, 2) * 0.3} />
      <Label t={t} at={0.8} text="several times less water" color="#2f6b1f" />
      <Title t={t} text="FAR LESS WATER" color="#fff" size={104} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Scene t={t} pot={1} fill={0.8} seep={0.6} roots={1} plants={1} />
      <Label t={t} at={s(1)} text="“olla” = clay pot" color="#2f6b1f" />
      <Title t={t} text="STILL USED TODAY" color="#fff" size={100} />
    </AbsoluteFill>
  );
};

export const Olla: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, problem: Problem, pot: Pot, seep: Seep, smart: Smart, proof: Proof, twist: Twist }} accent={GREEN}
    page="Desert Crops World" hot={/\d|POT|CLAY|OLLAS|WATER|ROOTS|DROP/} bg={SKY} />
);
