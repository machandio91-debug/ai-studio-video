import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Desert Crops World: ancient runoff farming in the Negev. Hills shed rain, stone channels lead it to a walled field. Original flat vector.
const BG = '#ffe2b0';
const WATER = '#2f9bea';
const GREEN = '#3f9a4a';
const STONE = '#8d8173';

const Tree: React.FC<{ x: number; y: number; k: number; t: number; i: number }> = ({ x, y, k, t, i }) => (
  <g transform={`translate(${x} ${y}) scale(${k}) rotate(${Math.sin(t * 1.4 + i) * 1.5})`}>
    <rect x={-9} y={-80} width={18} height={84} rx={8} fill="#7a4b2a" />
    <circle cx={0} cy={-120} r={56} fill={GREEN} /><circle cx={-40} cy={-96} r={38} fill="#4fb05a" /><circle cx={40} cy={-98} r={38} fill="#348540" />
    {[[-24, -120], [18, -140], [30, -100], [-44, -92], [2, -98]].map(([a, b], j) => <circle key={j} cx={a} cy={b} r={8} fill="#ff8a4c" />)}
  </g>
);

type St = { t: number; rain?: number; sheet?: number; chan?: number; flow?: number; wall?: number; pool?: number; soak?: number; trees?: number; dead?: number; area?: number };
// Two hills slope to a valley field at the bottom centre. Below y=1240 the ground is cut open to show the soil.
const Land: React.FC<St> = ({ t, rain = 0, sheet = 0, chan = 0, flow = 0, wall = 0, pool = 0, soak = 0, trees = 0, dead = 0, area = 0 }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <rect width={1080} height={1920} fill={rain > 0 ? '#d9cfc4' : BG} />
    {rain < 0.5 && <circle cx={860} cy={560} r={80} fill="#fff4cf" />}
    {rain > 0 && [180, 520, 860].map((x, i) => (
      <g key={i} opacity={rain} transform={`translate(${x + Math.sin(t + i) * 12} ${560 + (i % 2) * 40})`}>
        <ellipse rx={130} ry={44} fill="#7f8796" /><circle cx={-40} cy={-30} r={48} fill="#7f8796" /><circle cx={36} cy={-36} r={56} fill="#8b93a3" />
      </g>
    ))}
    <path d="M 0 760 Q 260 700 400 1130 L 400 1260 L 0 1260 Z" fill="#d89f60" />
    <path d="M 1080 720 Q 800 690 680 1130 L 680 1260 L 1080 1260 Z" fill="#cf9354" />
    {area > 0 && <>
      <path d="M 0 760 Q 260 700 400 1130 L 400 1240 L 0 1240 Z" fill={WATER} opacity={0.3 * area} />
      <path d="M 1080 720 Q 800 690 680 1130 L 680 1240 L 1080 1240 Z" fill={WATER} opacity={0.3 * area} />
    </>}
    {Array.from({ length: 26 }).map((_, i) => {
      const L = i % 2 === 0, x = L ? rand(i) * 250 : 830 + rand(i) * 250;
      return <ellipse key={i} cx={x} cy={900 + rand(i + 30) * 300} rx={10 + rand(i + 3) * 14} ry={8} fill="#a8743c" opacity={0.6} />;
    })}
    <rect x={0} y={1235} width={1080} height={685} fill="#b87b45" />
    <rect x={0} y={1420} width={1080} height={500} fill="#94602f" />
    <path d="M 390 1120 L 690 1120 L 690 1240 L 390 1240 Z" fill="#b87b45" />
    {/* wet soil under the field */}
    <path d={`M 400 1130 L 680 1130 L ${680 + 40 * soak} ${1130 + 260 * soak} Q 540 ${1150 + 330 * soak} ${400 - 40 * soak} ${1130 + 260 * soak} Z`} fill="#5f3a1c" opacity={0.75 * Math.min(1, soak * 2)} />
    {/* water sheets running down both hills */}
    {sheet > 0 && Array.from({ length: 22 }).map((_, i) => {
      const L = i % 2 === 0, k = (rand(i) + t * 0.45) % 1;
      const x = L ? 40 + k * 340 : 1040 - k * 340, y = 790 + k * k * 330 + rand(i + 8) * 90;
      return <path key={i} d={`M ${x} ${y} q ${L ? 24 : -24} 14 ${L ? 40 : -40} 44`} stroke={WATER} strokeWidth={9} fill="none" strokeLinecap="round" opacity={sheet * 0.85} />;
    })}
    {/* stone channels */}
    {[["M 60 900 Q 240 920 396 1120", 0], ["M 1020 870 Q 850 900 684 1120", 1]].map(([d, i]) => (
      <g key={i as number}>
        <path d={d as string} stroke={STONE} strokeWidth={44} fill="none" strokeLinecap="round" strokeDasharray="22 6" pathLength={600} opacity={chan > 0 ? 1 : 0}
          style={{ clipPath: (i as number) === 0 ? `inset(0 ${1080 - 60 - 380 * chan}px 0 0)` : `inset(0 0 0 ${1020 - 380 * chan}px)` }} />
        {flow > 0 && <path d={d as string} stroke={WATER} strokeWidth={20} fill="none" strokeLinecap="round" strokeDasharray="60 14" strokeDashoffset={-t * 220} opacity={flow} />}
      </g>
    ))}
    {/* field pool + walls */}
    {pool > 0 && <rect x={404} y={1132 - 44 * pool} width={272} height={44 * pool} fill={WATER} opacity={0.75} />}
    {wall > 0 && [388, 672].map((x, k) => (
      <g key={k}>{Array.from({ length: 5 }).map((_, i) => (
        <rect key={i} x={x - 12 + (i % 2) * 4} y={1112 - i * 20} width={42} height={18} rx={5} fill={i % 2 ? '#a39686' : STONE} opacity={ramp(wall, i * 0.18, i * 0.18 + 0.2)} />
      ))}</g>
    ))}
    {trees > 0 && [450, 540, 630].map((x, i) => <Tree key={i} x={x} y={1132} k={0.95 * trees * (i === 1 ? 1.15 : 0.9)} t={t} i={i} />)}
    {trees > 0 && soak > 0 && [450, 540, 630].map((x, i) => [-1, 0, 1].map((d) => (
      <path key={`${i}${d}`} d={`M ${x} 1134 q ${d * 16} 60 ${d * 34} ${150 * trees}`} stroke="#ecd3a6" strokeWidth={6} fill="none" opacity={trees} />
    )))}
    {dead > 0 && [470, 610].map((x, i) => (
      <path key={i} d={`M ${x} 1132 L ${x} 1030 M ${x} 1070 l -34 -30 M ${x} 1056 l 32 -34 M ${x} 1030 l -14 -26`} stroke="#7a5a3a" strokeWidth={10} fill="none" strokeLinecap="round" opacity={dead} />
    ))}
    {rain > 0 && Array.from({ length: 60 }).map((_, i) => {
      const y = 620 + ((rand(i) * 560 + t * 900) % 560);
      return <line key={i} x1={rand(i + 90) * 1080} y1={y} x2={rand(i + 90) * 1080 - 6} y2={y + 34} stroke={WATER} strokeWidth={5} opacity={rain * 0.6} />;
    })}
  </svg>
);

const Label: React.FC<{ t: number; at: number; text: string; color?: string; size?: number }> = ({ t, at, text, color = '#5a2a0c', size = 60 }) => (
  <div style={{ position: 'absolute', top: 440, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
    fontSize: size, color, opacity: ramp(t, at, at + 0.4) }}>{text}</div>
);

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return <AbsoluteFill><Land t={t} wall={1} chan={1} trees={0.6 + 0.4 * ramp(t, 0, 1.2)} /><Title t={t + 0.3} text="AN ORCHARD WITH ALMOST NO RAIN?" /></AbsoluteFill>;
};
const Problem: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill><Land t={t} dead={ramp(t, s(1), s(1) + 0.8)} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <rect x={490} y={660} width={100} height={300} rx={20} fill="#fff" opacity={0.85} stroke="#5a2a0c" strokeWidth={7} />
        <rect x={498} y={952 - 40 * ramp(t, 0.8, 2.4)} width={84} height={40 * ramp(t, 0.8, 2.4)} rx={8} fill={WATER} />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={490} x2={518} y1={700 + i * 50} y2={700 + i * 50} stroke="#5a2a0c" strokeWidth={5} />)}
      </svg>
      <Label t={t} at={1} text="~8 cm of rain a year" /><Title t={t} text="THE NEGEV DESERT" size={96} /></AbsoluteFill>
  );
};
const Clue: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return <AbsoluteFill><Land t={t} rain={ramp(t, s(1) * 0.6, s(1))} sheet={ramp(t, s(1) + 1, s(1) + 2)} /><Title t={t} text="RAIN RUNS OFF THE HILLS" size={88} /></AbsoluteFill>;
};
const Channel: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill><Land t={t} chan={ramp(t, 1.2, s(1) - 0.4)} rain={ramp(t, s(1) - 0.3, s(1) + 0.3)} flow={ramp(t, s(1) + 0.3, s(1) + 1)} pool={ramp(t, s(1) + 2, s(1) + 4)} wall={0.4} />
      <Label t={t} at={0.5} text="~1,500 years ago" /><Title t={t} text="STONE CHANNELS" size={104} /></AbsoluteFill>
  );
};
const Wall: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const k = ramp(t, 1.5, dur - 0.5);
  return <AbsoluteFill><Land t={t} chan={1} wall={0.4 + 0.6 * ramp(t, 0, 1)} pool={1 - k * 0.95} soak={k} trees={0.5 + 0.2 * k} /><Title t={t} text="WALLS HOLD THE WATER" size={92} /></AbsoluteFill>;
};
const Proof: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill><Land t={t} chan={1} wall={1} flow={0.9} soak={1} trees={0.85} area={ramp(t, 0.6, 1.8)} />
      <Label t={t} at={1.4} text="hills up to 30× the field" color="#0d5aa0" size={62} /><Title t={t} text="BORROWED RAIN" size={108} /></AbsoluteFill>
  );
};
const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill><Land t={t} chan={1} wall={1} soak={1} flow={ramp(t, s(1) + 1.5, s(1) + 2.2)} trees={0.3 + 0.7 * ramp(t, s(1), s(1) + 2)} />
      <Label t={t} at={0.6} text="Shivta & Avdat, late 1950s" color="#2f6b1f" /><Title t={t} text="REBUILT, AND PLANTED AGAIN" size={88} /></AbsoluteFill>
  );
};

export const Runoff: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, problem: Problem, clue: Clue, channel: Channel, wall: Wall, proof: Proof, twist: Twist }} accent={GREEN}
    page="Desert Crops World" hot={/\d|ORCHARD|RAIN|WATER|STONE|CHANNELS|WALLS|THIRTY|REBUILT|ROOTS/} bg={BG} />
);
