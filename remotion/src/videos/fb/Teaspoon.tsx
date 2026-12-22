import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Science Wonders: how heavy is one teaspoon of water, the Sun's core, a white dwarf and a neutron star. Original flat vector.
const BG = '#060a1f';
const ACC = '#ffd34d';

const Stars: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: 90 }).map((_, i) => (
      <circle key={i} cx={rand(i) * 1080} cy={rand(i + 300) * 1920} r={1 + rand(i + 50) * 2.4} fill="#fff"
        opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 1.5 + i))} />
    ))}
  </svg>
);

// The spoon, with glowing contents of a given color.
const Spoon: React.FC<{ fill: string; glow: number; shake: number; t: number }> = ({ fill, glow, shake, t }) => {
  const dx = Math.sin(t * 40) * shake * 6;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', transform: `translate(${dx}px, ${shake * 10}px)` }}>
      <defs>
        <radialGradient id="sg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={fill} stopOpacity={0.9} />
          <stop offset="100%" stopColor={fill} stopOpacity={0} />
        </radialGradient>
      </defs>
      <circle cx={470} cy={1060} r={260} fill="url(#sg)" opacity={glow} />
      <rect x={600} y={1040} width={380} height={36} rx={18} fill="#c9d3e6" transform="rotate(-16 600 1058)" />
      <ellipse cx={470} cy={1070} rx={190} ry={100} fill="#dfe6f3" />
      <ellipse cx={470} cy={1050} rx={160} ry={70} fill={fill} />
      <ellipse cx={430} cy={1030} rx={60} ry={16} fill="#fff" opacity={0.35} />
    </svg>
  );
};

const Weight: React.FC<{ t: number; at: number; text: string; sub: string; color?: string }> = ({ t, at, text, sub, color = ACC }) => {
  const o = ramp(t, at, at + 0.3);
  return (
    <div style={{ position: 'absolute', top: 1230, left: 0, right: 0, textAlign: 'center', opacity: o,
      transform: `scale(${0.7 + 0.3 * o})`, fontFamily: 'Montserrat', fontWeight: 900 }}>
      <div style={{ fontSize: 110, color, WebkitTextStroke: '8px rgba(0,0,0,0.5)', paintOrder: 'stroke fill' }}>{text}</div>
      <div style={{ fontSize: 40, color: '#cfd8ff', marginTop: 4 }}>{sub}</div>
    </div>
  );
};

// The source object glowing above the spoon.
const Source: React.FC<{ t: number; kind: 'drop' | 'sun' | 'dwarf' | 'neutron' }> = ({ t, kind }) => {
  const o = ramp(t, 0, 0.5);
  const cx = 540, cy = 640;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', opacity: o }}>
      {kind === 'drop' && <path d={`M ${cx} ${cy - 150} C ${cx + 110} ${cy - 10} ${cx + 110} ${cy + 110} ${cx} ${cy + 110} C ${cx - 110} ${cy + 110} ${cx - 110} ${cy - 10} ${cx} ${cy - 150} Z`} fill="#4fb6ff" />}
      {kind === 'sun' && (
        <g>
          <circle cx={cx} cy={cy} r={200 + Math.sin(t * 3) * 6} fill="#ff8a1f" />
          <circle cx={cx} cy={cy} r={150} fill="#ffb02e" />
          <circle cx={cx} cy={cy} r={70} fill="#fff1a8" />
          <text x={cx} y={cy + 12} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={34} fill="#8a3b00">CORE</text>
        </g>
      )}
      {kind === 'dwarf' && (
        <g>
          <circle cx={cx} cy={cy} r={150} fill="#9fd0ff" opacity={0.25} />
          <circle cx={cx} cy={cy} r={70} fill="#eaf5ff" />
        </g>
      )}
      {kind === 'neutron' && (
        <g transform={`rotate(${t * 120} ${cx} ${cy})`}>
          <path d={`M ${cx} ${cy} L ${cx - 60} ${cy - 330} L ${cx + 60} ${cy - 330} Z`} fill="#b48cff" opacity={0.5} />
          <path d={`M ${cx} ${cy} L ${cx - 60} ${cy + 330} L ${cx + 60} ${cy + 330} Z`} fill="#b48cff" opacity={0.5} />
          <circle cx={cx} cy={cy} r={46} fill="#f3ecff" />
        </g>
      )}
    </svg>
  );
};

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Stars t={t} />
      <Spoon fill="#ffffff" glow={0.4} shake={0} t={t} />
      <div style={{ position: 'absolute', top: 560, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
        fontSize: 200, color: ACC, opacity: ramp(t, 0.3, 0.7) }}>?</div>
      <Title t={t} text="ONE TEASPOON. HOW HEAVY?" color="#fff" size={84} />
    </AbsoluteFill>
  );
};

const Water: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Stars t={t} /><Source t={t} kind="drop" />
      <Spoon fill="#4fb6ff" glow={0.5} shake={0} t={t} />
      <Weight t={t} at={0.6} text="~5 g" sub="water" color="#7fd0ff" />
      <Title t={t} text="WATER" color="#7fd0ff" size={110} />
    </AbsoluteFill>
  );
};

const Sun: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Stars t={t} /><Source t={t} kind="sun" />
      <Spoon fill="#ffb02e" glow={0.8} shake={0} t={t} />
      <Weight t={t} at={1.2} text="~1 kg" sub="the Sun's core" color="#ffb02e" />
      <Title t={t} text="SUN'S CORE" color="#ffb02e" size={110} />
    </AbsoluteFill>
  );
};

const Dwarf: React.FC<SceneProps> = () => {
  const t = useT();
  const truck = ramp(t, 1.4, 1.9);
  return (
    <AbsoluteFill>
      <Stars t={t} /><Source t={t} kind="dwarf" />
      <Spoon fill="#eaf5ff" glow={1} shake={0.3} t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: truck }}>
        <rect x={720} y={1150} width={220} height={90} rx={10} fill="#ff6b4a" />
        <rect x={880} y={1110} width={110} height={130} rx={12} fill="#ff8a6a" />
        <circle cx={770} cy={1250} r={26} fill="#222" /><circle cx={940} cy={1250} r={26} fill="#222" />
      </svg>
      <Weight t={t} at={0.8} text="TONS" sub="a white dwarf star" color="#bfe3ff" />
      <Title t={t} text="WHITE DWARF" color="#bfe3ff" size={110} />
    </AbsoluteFill>
  );
};

const Neutron: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const crowd = ramp(t, s(1), s(1) + 0.8);
  return (
    <AbsoluteFill>
      <Stars t={t} /><Source t={t} kind="neutron" />
      <Spoon fill="#d9c4ff" glow={1} shake={0.8} t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: crowd }}>
        {Array.from({ length: 24 }).map((_, i) => {
          const x = 80 + (i % 12) * 80, y = 860 + Math.floor(i / 12) * 70 + (i % 2) * 8;
          return (
            <g key={i}>
              <circle cx={x} cy={y - 26} r={14} fill="#ffcf9e" />
              <rect x={x - 16} y={y - 10} width={32} height={40} rx={12} fill={['#4fb6ff', '#ff6b8a', '#59c25e', '#ffd34d'][i % 4]} />
            </g>
          );
        })}
      </svg>
      <Weight t={t} at={0.9} text="~1 BILLION TONS" sub="a neutron star" color="#d9c4ff" />
      <Title t={t} text="NEUTRON STAR" color="#d9c4ff" size={110} />
    </AbsoluteFill>
  );
};

export const Teaspoon: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, water: Water, sun: Sun, dwarf: Dwarf, neutron: Neutron }} accent={ACC} page="Science Wonders"
    hot={/\d|BILLION|TONS|NEUTRON|DWARF|SUN|TEASPOON|KILOGRAM|GRAMS/} bg={BG} />
);
