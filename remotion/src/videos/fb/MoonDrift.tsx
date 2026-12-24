import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Science Wonders: why the Moon drifts away (tides tug it into a wider orbit). Earth and Moon with simple faces. Original flat vector.
const BG = '#0a0920';
const ACC = '#8fd3ff';
const CX = 540, CY = 960;

const Stars: React.FC<{ t: number }> = ({ t }) => (
  <>
    {Array.from({ length: 90 }).map((_, i) => (
      <circle key={i} cx={rand(i) * 1080} cy={rand(i + 200) * 1920} r={1 + rand(i + 40) * 2.4} fill="#fff"
        opacity={0.25 + 0.4 * Math.abs(Math.sin(t + i))} />
    ))}
  </>
);

const Face: React.FC<{ x: number; y: number; k: number; mood: number }> = ({ x, y, k, mood }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <circle cx={-26} cy={-8} r={9} fill="#14213d" /><circle cx={26} cy={-8} r={9} fill="#14213d" />
    <circle cx={-23} cy={-11} r={3} fill="#fff" /><circle cx={29} cy={-11} r={3} fill="#fff" />
    <path d={`M -20 24 Q 0 ${24 + mood * 18} 20 24`} stroke="#14213d" strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

const Earth: React.FC<{ t: number; bulge?: number; lead?: number; spin?: number; mood?: number; moonA?: number; r?: number }> = ({
  bulge = 0, lead = 0, spin = 0, mood = -1, moonA = 0, r = 170,
}) => (
  <g>
    <g transform={`translate(${CX} ${CY}) rotate(${moonA + lead})`}>
      <ellipse rx={r * (1.08 + bulge * 0.3)} ry={r * 1.05} fill="#5cc3ff" opacity={0.75} />
    </g>
    <circle cx={CX} cy={CY} r={r} fill="#2f7fe0" />
    <clipPath id="moondrift-e"><circle cx={CX} cy={CY} r={r} /></clipPath>
    <g clipPath="url(#moondrift-e)">
      <g transform={`rotate(${spin} ${CX} ${CY})`}>
        <path d={`M ${CX - 140} ${CY - 90} q 60 -60 120 -20 q 10 60 -50 70 q -60 10 -70 -50 Z`} fill="#4fb56a" />
        <path d={`M ${CX + 40} ${CY - 130} q 70 10 90 70 q -30 40 -70 10 Z`} fill="#4fb56a" />
        <path d={`M ${CX + 20} ${CY + 70} q 80 -20 110 20 q -20 70 -90 60 Z`} fill="#4fb56a" />
        <path d={`M ${CX - 120} ${CY + 60} q 50 0 60 50 q -30 30 -60 -10 Z`} fill="#4fb56a" />
      </g>
    </g>
    <Face x={CX} y={CY} k={1.5} mood={mood} />
  </g>
);

const Moon: React.FC<{ x: number; y: number; r?: number; mood?: number }> = ({ x, y, r = 74, mood = -1 }) => (
  <g>
    <circle cx={x} cy={y} r={r + 16} fill="#fff6d8" opacity={0.12} />
    <circle cx={x} cy={y} r={r} fill="#e8e4d4" />
    <circle cx={x - r * 0.5} cy={y - r * 0.5} r={r * 0.16} fill="#c9c3ad" />
    <circle cx={x + r * 0.52} cy={y + r * 0.42} r={r * 0.2} fill="#c9c3ad" />
    <circle cx={x + r * 0.4} cy={y - r * 0.6} r={r * 0.1} fill="#c9c3ad" />
    <Face x={x} y={y} k={0.85} mood={mood} />
  </g>
);

const pos = (deg: number, d: number) => ({ x: CX + Math.cos((deg * Math.PI) / 180) * d, y: CY + Math.sin((deg * Math.PI) / 180) * d });
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>{children}</svg>
);
const Label: React.FC<{ t: number; at: number; text: string; top?: number; size?: number; color?: string }> = ({ t, at, text, top = 440, size = 62, color = ACC }) => (
  <div style={{ position: 'absolute', top, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
    fontSize: size, color, opacity: ramp(t, at, at + 0.35) }}>{text}</div>
);

const Hook: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const p = pos(-40, 300 + (t / dur) * 90);
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} />
        {[0, 1, 2].map((i) => { const q = pos(-40, 270 + i * 26); return <circle key={i} cx={q.x} cy={q.y} r={6} fill={ACC} opacity={0.5} />; })}
        <Earth t={t} spin={t * 25} /><Moon {...p} /></Svg>
      <Title t={t + 0.3} text="WHY IS THE MOON LEAVING US?" />
    </AbsoluteFill>
  );
};

const Tide: React.FC<SceneProps> = () => {
  const t = useT();
  const p = pos(-30, 390);
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} />
        {[0, 1, 2, 3].map((i) => { const q = pos(-30, 210 + ((i * 28 + t * 60) % 112)); return <circle key={i} cx={q.x} cy={q.y} r={9} fill="#ffe08a" />; })}
        <Earth t={t} bulge={ramp(t, 0.3, 1.4)} moonA={-30} spin={t * 25} mood={0} /><Moon {...p} mood={0.4} /></Svg>
      <Title t={t} text="TIDES" size={120} color={ACC} />
    </AbsoluteFill>
  );
};

const Push: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const a = -35 + t * 9, k = ramp(t, dur * 0.5, dur);
  const d = 350 + k * 50, p = pos(a, d), lead = 24 * ramp(t, 0.6, 2.4), b = pos(a + lead, 215);
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} />
        <circle cx={CX} cy={CY} r={350} fill="none" stroke="#fff" strokeOpacity={0.25} strokeWidth={4} strokeDasharray="14 14" />
        <circle cx={CX} cy={CY} r={400} fill="none" stroke={ACC} strokeOpacity={0.9 * k} strokeWidth={5} />
        <line x1={b.x} y1={b.y} x2={p.x} y2={p.y} stroke="#ffe08a" strokeWidth={8} strokeDasharray="16 12" strokeDashoffset={t * 60} opacity={ramp(t, 2.4, 3)} />
        <Earth t={t} bulge={1} lead={lead} moonA={a} spin={t * 70} mood={0} /><Moon {...p} mood={0.2} /></Svg>
      <Label t={t} at={dur * 0.55} text="wider orbit" />
      <Title t={t} text="THE TIDES TUG IT" size={96} />
    </AbsoluteFill>
  );
};

const Drift: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const k = ramp(t, 0.3, dur - 0.4), x = 640 + k * 210;
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} />
        <g transform="translate(-330 0)"><Earth t={t} bulge={0.6} spin={t * 25} /></g>
        <circle cx={640} cy={CY} r={74} fill="none" stroke="#fff" strokeOpacity={0.45} strokeWidth={4} strokeDasharray="10 10" />
        <Moon x={x} y={CY} />
        <path d={`M 640 1090 L ${x} 1090`} stroke="#ffe08a" strokeWidth={10} strokeLinecap="round" />
        <path d={`M ${x - 22} 1072 L ${x} 1090 L ${x - 22} 1108`} stroke="#ffe08a" strokeWidth={10} fill="none" strokeLinecap="round" /></Svg>
      <Label t={t} at={0.6} text="3.8 cm every year" top={1190} size={84} color="#ffe08a" />
      <Title t={t} text="IT DRIFTS AWAY" size={104} />
    </AbsoluteFill>
  );
};

const Clock: React.FC<{ x: number; t: number; at: number; big: string; sub: string; c: string }> = ({ x, t, at, big, sub, c }) => {
  const o = ramp(t, at, at + 0.4);
  return (
    <div style={{ position: 'absolute', top: 1190, left: x, width: 460, textAlign: 'center', opacity: o, fontFamily: 'Montserrat', color: c }}>
      <div style={{ fontWeight: 900, fontSize: 92 }}>{big}</div>
      <div style={{ fontWeight: 800, fontSize: 36, color: '#dfe6ff' }}>{sub}</div>
    </div>
  );
};

const Day: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const spin = 120 * (1 - Math.exp(-t * 0.6)) + t * 8, p = pos(-38, 400);
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} />
        <path d={`M ${CX - 230} ${CY + 60} A 238 238 0 0 0 ${CX + 150} ${CY + 185}`} stroke={ACC} strokeWidth={9} fill="none" strokeDasharray="26 20" strokeDashoffset={-spin * 3} />
        <Earth t={t} bulge={0.6} moonA={-38} spin={spin} /><Moon {...p} /></Svg>
      <Clock x={60} t={t} at={s(1)} big="23.5 h" sub="70 million years ago" c="#ffe08a" />
      <Clock x={560} t={t} at={s(1) + 0.8} big="24 h" sub="today" c="#fff" />
      <Title t={t} text="OUR DAYS GET LONGER" size={92} />
    </AbsoluteFill>
  );
};

export const MoonDrift: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, tide: Tide, push: Push, drift: Drift, day: Day }} accent={ACC}
    page="Science Wonders" hot={/\d|MOON|TIDES|LEAVING|FOUR|CENTIMETERS|SLOWER|HOUR|WIDER/} bg={BG} />
);
