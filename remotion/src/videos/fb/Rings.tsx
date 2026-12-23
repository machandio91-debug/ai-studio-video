import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Science Wonders: how Saturn got its rings (Roche limit, tidal breakup of an icy moon). Original flat vector.
const BG = '#070b22';
const ACC = '#ffcf6b';
const CX = 540, CY = 960;

const Stars: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: 80 }).map((_, i) => (
      <circle key={i} cx={rand(i) * 1080} cy={rand(i + 200) * 1920} r={1 + rand(i + 40) * 2}
        fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(t + i))} />
    ))}
  </svg>
);

// Saturn seen from above-ish, rings as ellipses; `ring` 0..1 grows the ring; `zone` shows the Roche circle.
const Saturn: React.FC<{ t: number; ring: number; zone: number }> = ({ t, ring, zone }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {zone > 0 && (
      <ellipse cx={CX} cy={CY} rx={340} ry={110} fill="#ff5b5b" opacity={0.12 * zone} stroke="#ff7b7b"
        strokeWidth={5} strokeDasharray="22 14" strokeDashoffset={-t * 40} strokeOpacity={zone} />
    )}
    {ring > 0 && [0, 1, 2, 3].map((k) => (
      <ellipse key={k} cx={CX} cy={CY} rx={(200 + k * 34) * (0.6 + 0.4 * ring)} ry={(58 + k * 10) * (0.6 + 0.4 * ring)}
        fill="none" stroke={['#f3dfb0', '#d9c08a', '#f7ead0', '#c7a96d'][k]} strokeWidth={16} opacity={ring * 0.9}
        strokeDasharray={`${ring * 1600} 2000`} />
    ))}
    <circle cx={CX} cy={CY} r={150} fill="#e8b866" />
    <path d={`M ${CX - 145} ${CY - 40} Q ${CX} ${CY - 60} ${CX + 145} ${CY - 40}`} stroke="#c9924a" strokeWidth={18} fill="none" />
    <path d={`M ${CX - 148} ${CY + 20} Q ${CX} ${CY} ${CX + 148} ${CY + 20}`} stroke="#d6a457" strokeWidth={22} fill="none" />
    <path d={`M ${CX - 130} ${CY + 75} Q ${CX} ${CY + 60} ${CX + 130} ${CY + 75}`} stroke="#c9924a" strokeWidth={14} fill="none" />
  </svg>
);

const Moon: React.FC<{ x: number; y: number; r: number; stretch?: number; o?: number }> = ({ x, y, r, stretch = 0, o = 1 }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute', opacity: o }}>
    <ellipse cx={x} cy={y} rx={r * (1 + stretch * 0.8)} ry={r * (1 - stretch * 0.3)} fill="#cfe9ff" />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.22} fill="#a9cbe6" />
  </svg>
);

const Label: React.FC<{ t: number; at: number; text: string; color?: string }> = ({ t, at, text, color = '#cfd8ff' }) => (
  <div style={{ position: 'absolute', top: 1260, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
    fontSize: 60, color, opacity: ramp(t, at, at + 0.4) }}>{text}</div>
);

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Stars t={t} /><Saturn t={t} ring={1} zone={0} />
      <Title t={t} text="HOW DID SATURN GET ITS RINGS?" color="#fff" size={84} />
    </AbsoluteFill>
  );
};

const Zone: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Stars t={t} /><Saturn t={t} ring={0} zone={ramp(t, 0.6, 1.4)} />
      <Label t={t} at={1.2} text="danger zone" color="#ff8a8a" />
      <Title t={t} text="THE ROCHE LIMIT" color={ACC} size={100} />
    </AbsoluteFill>
  );
};

const Pull: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const k = ramp(t, 0.5, dur);
  const x = 900 - 220 * k;
  return (
    <AbsoluteFill>
      <Stars t={t} /><Saturn t={t} ring={0} zone={1} />
      <Moon x={x} y={CY - 260 + 120 * k} r={60} stretch={k * 0.6} />
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: ramp(t, 1, 1.5) }}>
        <path d={`M ${x - 70} ${CY - 260 + 120 * k} l -110 30`} stroke={ACC} strokeWidth={16} strokeLinecap="round" />
        <path d={`M ${x + 70} ${CY - 260 + 120 * k} l -40 10`} stroke={ACC} strokeWidth={10} strokeLinecap="round" />
      </svg>
      <Label t={t} at={1.4} text="near side pulled harder" color={ACC} />
      <Title t={t} text="UNEVEN PULL" color="#fff" size={104} />
    </AbsoluteFill>
  );
};

const Torn: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const b = ramp(t, 1, dur - 0.3);
  return (
    <AbsoluteFill>
      <Stars t={t} /><Saturn t={t} ring={0} zone={1} />
      <Moon x={680} y={CY - 140} r={60} stretch={0.6} o={1 - ramp(t, 0.9, 1.3)} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {Array.from({ length: 40 }).map((_, i) => {
          const a = -0.9 + b * (rand(i) * 2.4) + rand(i + 5) * 0.4;
          const rx = 240 + rand(i + 9) * 90, ry = 70 + rand(i + 9) * 26;
          return <circle key={i} cx={CX + Math.cos(a) * rx} cy={CY + Math.sin(a) * ry - 140 * (1 - b)} r={6 + rand(i + 3) * 10}
            fill="#e6f4ff" opacity={ramp(t, 0.9, 1.3)} />;
        })}
      </svg>
      <Title t={t} text="TORN TO PIECES" color="#cfe9ff" size={104} />
    </AbsoluteFill>
  );
};

const Ring: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Stars t={t} /><Saturn t={t} ring={ramp(t, 0.2, dur * 0.6)} zone={1 - ramp(t, dur * 0.6, dur)} />
      <Label t={t} at={1.5} text="too close to become a moon again" color={ACC} />
      <Title t={t} text="A RING OF ICE" color={ACC} size={110} />
    </AbsoluteFill>
  );
};

export const Rings: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, zone: Zone, pull: Pull, torn: Torn, ring: Ring }} accent={ACC} page="Science Wonders"
    hot={/SATURN|RINGS?|ROCHE|MOON|ICE|TORN/} bg={BG} />
);
