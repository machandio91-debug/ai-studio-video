import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, ramp, useT } from './ReelBase';

// Nature & Wildlife World: the longest-living animals, ranked 5 to 1. Original flat-vector animals.
const BG = '#0d3b4c';
const ACC = '#7ff0c8';

const Rank: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const o = ramp(t, 0, 0.3);
  return (
    <div style={{ position: 'absolute', top: 440, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ width: 150, height: 150, borderRadius: 75, background: ACC, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 96, color: BG,
        transform: `scale(${0.6 + 0.4 * o})` }}>{n}</div>
    </div>
  );
};

const Age: React.FC<{ t: number; at: number; text: string; years: number }> = ({ t, at, text, years }) => {
  const o = ramp(t, at, at + 0.4);
  const w = Math.min(1, years / 520) * 860 * ramp(t, at, at + 1.2);
  return (
    <>
      <div style={{ position: 'absolute', top: 1200, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat',
        fontWeight: 900, fontSize: 104, color: '#fff', opacity: o, WebkitTextStroke: '8px rgba(0,0,0,0.45)', paintOrder: 'stroke fill' }}>{text}</div>
      <div style={{ position: 'absolute', top: 1345, left: 110, width: 860, height: 26, borderRadius: 13, background: 'rgba(255,255,255,0.15)' }} />
      <div style={{ position: 'absolute', top: 1345, left: 110, width: w, height: 26, borderRadius: 13, background: ACC }} />
    </>
  );
};

const Water: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: 6 }).map((_, i) => (
      <path key={i} d={`M 0 ${560 + i * 140} Q 270 ${540 + i * 140 + Math.sin(t + i) * 12} 540 ${560 + i * 140} T 1080 ${560 + i * 140}`}
        stroke="#ffffff" strokeOpacity={0.05} strokeWidth={30} fill="none" />
    ))}
  </svg>
);

const Animal: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const o = ramp(t, 0.1, 0.6);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', opacity: o, transform: `translateY(${(1 - o) * 60 + Math.sin(t * 2) * 8}px)` }}>
      {children}
    </svg>
  );
};

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Water t={t} />
      <div style={{ position: 'absolute', top: 640, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
        fontSize: 260, color: ACC, opacity: ramp(t, 0.2, 0.6) }}>5 → 1</div>
      <div style={{ position: 'absolute', top: 980, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800,
        fontSize: 56, color: '#cfeee6', opacity: ramp(t, 0.6, 1) }}>who lives the longest?</div>
      <Title t={t} text="LONGEST-LIVING ANIMALS" color="#fff" size={84} />
    </AbsoluteFill>
  );
};

const Tortoise: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Water t={t} /><Rank t={t} n={5} />
      <Animal t={t}>
        <ellipse cx={540} cy={1000} rx={260} ry={60} fill="#000" opacity={0.2} />
        <rect x={360} y={900} width={60} height={110} rx={24} fill="#8a9a5b" /><rect x={660} y={900} width={60} height={110} rx={24} fill="#8a9a5b" />
        <path d="M 290 940 Q 540 600 790 940 Z" fill="#6b7d3a" />
        <path d="M 400 900 L 470 790 L 610 790 L 680 900 Z" fill="#83974a" />
        <ellipse cx={850} cy={900} rx={70} ry={48} fill="#8a9a5b" /><circle cx={875} cy={890} r={8} fill="#1b1b1b" />
      </Animal>
      <Age t={t} at={0.8} text="~190+ YEARS" years={192} />
      <Title t={t} text="GIANT TORTOISE" color={ACC} size={96} />
    </AbsoluteFill>
  );
};

const Whale: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Water t={t} /><Rank t={t} n={4} />
      <Animal t={t}>
        <path d="M 150 880 Q 200 700 520 720 Q 820 740 880 860 L 990 780 L 970 900 L 1000 1000 L 870 930 Q 700 1040 420 1020 Q 170 1000 150 880 Z" fill="#26344d" />
        <path d="M 170 900 Q 300 990 520 990 Q 700 990 820 930" stroke="#e8eef5" strokeWidth={22} fill="none" opacity={0.8} />
        <circle cx={260} cy={840} r={10} fill="#e8eef5" />
      </Animal>
      <Age t={t} at={1.2} text="~211 YEARS" years={211} />
      <Title t={t} text="BOWHEAD WHALE" color={ACC} size={96} />
    </AbsoluteFill>
  );
};

const Shark: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Water t={t} /><Rank t={t} n={3} />
      <Animal t={t}>
        <path d="M 130 880 Q 300 760 620 790 Q 820 810 900 860 L 1000 760 L 980 880 L 1010 990 L 900 900 Q 760 980 520 970 Q 250 960 130 880 Z" fill="#6f7c86" />
        <path d="M 520 795 L 590 700 L 640 800 Z" fill="#5e6a73" />
        <path d="M 420 950 L 470 1040 L 520 960 Z" fill="#5e6a73" />
        <circle cx={220} cy={860} r={9} fill="#cfe7ff" />
      </Animal>
      <Age t={t} at={0.9} text="~400 YEARS" years={400} />
      <Title t={t} text="GREENLAND SHARK" color={ACC} size={90} />
    </AbsoluteFill>
  );
};

const Clam: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Water t={t} /><Rank t={t} n={2} />
      <Animal t={t}>
        <path d="M 340 1000 Q 340 700 540 680 Q 740 700 740 1000 Z" fill="#5b3d2b" />
        {Array.from({ length: 7 }).map((_, i) => (
          <path key={i} d={`M ${370 + i * 8} 1000 Q ${370 + i * 8} ${720 + i * 30} 540 ${700 + i * 30} Q ${710 - i * 8} ${720 + i * 30} ${710 - i * 8} 1000`}
            stroke="#c99a6b" strokeWidth={6} fill="none" opacity={0.7} />
        ))}
      </Animal>
      <Age t={t} at={0.9} text="507 YEARS" years={507} />
      <Title t={t} text="CLAM NAMED MING" color={ACC} size={96} />
    </AbsoluteFill>
  );
};

const Jelly: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const young = ramp(t, 1.6, 3.2);
  const sc = 1 - young * 0.55;
  return (
    <AbsoluteFill>
      <Water t={t} /><Rank t={t} n={1} />
      <Animal t={t}>
        <g transform={`translate(540 860) scale(${sc}) translate(-540 -860)`}>
          {Array.from({ length: 8 }).map((_, i) => (
            <path key={i} d={`M ${420 + i * 34} 880 q ${Math.sin(t * 3 + i) * 30} 120 0 ${240 + (i % 3) * 30}`} stroke="#ff9ad6" strokeWidth={8} fill="none" opacity={0.8} />
          ))}
          <path d="M 380 890 Q 380 660 540 650 Q 700 660 700 890 Z" fill="#ff7fc8" opacity={0.85} />
          <circle cx={540} cy={790} r={40} fill="#ffd1ec" />
        </g>
      </Animal>
      <div style={{ position: 'absolute', top: 1200, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
        fontSize: 120, color: '#ff9ad6', opacity: ramp(t, 0.8, 1.2), WebkitTextStroke: '8px rgba(0,0,0,0.45)', paintOrder: 'stroke fill' }}>∞ ?</div>
      <div style={{ position: 'absolute', top: 1350, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800,
        fontSize: 48, color: '#ffd1ec', opacity: young }}>turns young again</div>
      <Title t={t} text="IMMORTAL JELLYFISH" color="#ff9ad6" size={90} />
    </AbsoluteFill>
  );
};

export const Oldest: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, tortoise: Tortoise, whale: Whale, shark: Shark, clam: Clam, jelly: Jelly }} accent={ACC}
    page="Nature & Wildlife World" hot={/\d|YEARS|IMMORTAL|NUMBER|MING|ONE|TWO|THREE|FOUR|FIVE/} bg={BG} />
);
