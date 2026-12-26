import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Science Wonders: how the northern lights form (tail, snap, rain, glow). Original glowing vector look.
const BG = '#050a1c';
const GRN = '#5dffb0';
const RED = '#ff5d7a';
const GOLD = '#ffd766';

export const Stars: React.FC<{ t: number; n?: number }> = ({ t, n = 110 }) => (
  <>{Array.from({ length: n }).map((_, i) => (
    <circle key={i} cx={rand(i) * 1080} cy={rand(i + 200) * 1920} r={1 + rand(i + 40) * 2.2} fill="#fff"
      opacity={0.2 + 0.4 * Math.abs(Math.sin(t * 0.9 + i))} />
  ))}</>
);
export const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <defs>
      <radialGradient id="au-e" cx="0.35" cy="0.35"><stop offset="0" stopColor="#6cc4ff" /><stop offset="0.6" stopColor="#1f6fd0" /><stop offset="1" stopColor="#0a2a66" /></radialGradient>
      <radialGradient id="au-s"><stop offset="0" stopColor="#fff6c8" /><stop offset="0.45" stopColor="#ffb52e" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></radialGradient>
      <linearGradient id="au-c" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={GRN} stopOpacity="0" /><stop offset="0.12" stopColor={GRN} stopOpacity="0.95" />
        <stop offset="0.55" stopColor="#2fd8a0" stopOpacity="0.4" /><stop offset="0.8" stopColor={RED} stopOpacity="0.28" /><stop offset="1" stopColor={RED} stopOpacity="0" /></linearGradient>
      <linearGradient id="au-r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={RED} stopOpacity="0" /><stop offset="0.4" stopColor={RED} stopOpacity="0.6" /><stop offset="1" stopColor={RED} stopOpacity="0" /></linearGradient>
      <filter id="au-g" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
    </defs>
    {children}
  </svg>
);
const Label: React.FC<{ t: number; at: number; text: string; top?: number; left?: number; w?: number; size?: number; color?: string }> = ({
  t, at, text, top = 1310, left = 40, w = 1000, size = 58, color = '#fff',
}) => (
  <div style={{ position: 'absolute', top, left, width: w, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
    fontSize: size, color, opacity: ramp(t, at, at + 0.3), WebkitTextStroke: '8px rgba(0,0,0,0.5)', paintOrder: 'stroke fill' }}>{text}</div>
);

// Hanging curtains: thin vertical rays whose feet follow a slow wave.
export const Curtain: React.FC<{ t: number; y: number; h: number; amp?: number; seed?: number; o?: number }> = ({ t, y, h, amp = 60, seed = 0, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: 74 }).map((_, i) => {
      const x = -20 + i * 15.2;
      const foot = y + Math.sin(i * 0.13 + t * 0.7 + seed) * amp + Math.sin(i * 0.31 - t * 0.5 + seed) * amp * 0.4;
      const hh = h * (0.65 + 0.35 * Math.sin(i * 0.5 + t * 1.6 + seed * 2));
      return <rect key={i} x={x} y={foot - hh} width={17} height={hh} fill="url(#au-c)" opacity={0.45 + 0.5 * Math.abs(Math.sin(i * 0.23 + t * 1.1 + seed))} />;
    })}
  </g>
);
export const Hills: React.FC = () => (
  <g>
    <path d="M0 1330 L150 1230 L300 1310 L470 1180 L640 1300 L820 1200 L960 1290 L1080 1230 V1920 H0 Z" fill="#0b1a33" />
    <path d="M0 1450 Q270 1380 540 1440 T1080 1420 V1920 H0 Z" fill="#060f20" />
    {Array.from({ length: 16 }).map((_, i) => {
      const x = 30 + i * 70, h = 70 + rand(i) * 70;
      return <path key={i} d={`M${x} ${1470 - h} l26 ${h} h-52 Z`} fill="#040a16" />;
    })}
  </g>
);

// Earth with a compressed day side (Sun on the left) and a tail to the right. pull: 0 round, 1 stretched. snap: 0..1 after the break.
const EX = 330, EY = 900, R = 92;
const Field: React.FC<{ t: number; pull: number; snap?: number; x?: number; y?: number }> = ({ t, pull, snap = 0, x = EX, y = EY }) => {
  const lines = [0, 1, 2, 3];
  return (
    <g transform={`translate(${x} ${y})`}>
      {lines.map((i) => {
        const h = 130 + i * 62;
        const day = 125 + i * 26;
        const len0 = 170 + i * 50;
        const len1 = 430 + i * 105;
        const inner = i < 2;
        const L = (len0 + (len1 - len0) * pull) * (inner ? 1 - 0.45 * snap : 1);
        const flat = 1 - 0.55 * pull * (1 - (inner ? snap : 0));
        const wob = Math.sin(t * 3 + i) * 4;
        return (
          <g key={i} stroke="#79b8ff" strokeWidth={5} fill="none" opacity={0.85 - i * 0.12}>
            <path d={`M0 ${-R * 0.95} C${-day * 0.7} ${-h - wob} ${-day * 1.25} ${-h * 0.5} ${-day} 0 C${-day * 1.25} ${h * 0.5} ${-day * 0.7} ${h + wob} 0 ${R * 0.95}`} />
            <path d={`M0 ${-R * 0.95} C${60 + i * 20} ${-h * 1.25} ${L * 0.6} ${-h * flat} ${L} ${-14 * i} Q${L + 22} 0 ${L} ${14 * i} C${L * 0.6} ${h * flat} ${60 + i * 20} ${h * 1.25} 0 ${R * 0.95}`} />
          </g>
        );
      })}
      <circle r={R + 12} fill="#6cc4ff" opacity={0.2} />
      <circle r={R} fill="url(#au-e)" />
      <path d={`M-40 -50 q30 -30 60 -10 q6 34 -26 40 q-32 4 -34 -30 Z M10 20 q40 -12 56 12 q-12 40 -48 34 Z`} fill="#4fb56a" />
      <path d={`M0 ${-R} A${R} ${R} 0 0 1 0 ${R} Z`} fill="#020616" opacity={0.55} />
    </g>
  );
};
const Wind: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => (
  <g opacity={o}>{Array.from({ length: 46 }).map((_, i) => {
    const x = ((rand(i) * 1200 + t * 520) % 1200) - 60;
    const y0 = 500 + rand(i + 60) * 800;
    const d = x - 150, push = d > -140 ? Math.min(1, (d + 140) / 260) : 0;
    const side = y0 < EY ? -1 : 1, gap = Math.abs(y0 - EY);
    const y = y0 + side * push * Math.max(0, 330 - gap);
    return <rect key={i} x={x} y={y} width={34} height={5} rx={2.5} fill={GOLD} opacity={0.75} />;
  })}</g>
);

const Hook: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} /><Curtain t={t} y={980} h={560} seed={2} o={0.55} /><Curtain t={t} y={1120} h={620} /><Hills /></Svg>
      <Title t={1} text="HOW DO THE NORTHERN LIGHTS FORM?" size={88} />
      <Label t={t} at={s(1)} text="Not straight from the Sun" color={GOLD} />
    </AbsoluteFill>
  );
};
const Tail: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} /><circle cx={-60} cy={EY} r={230} fill="url(#au-s)" /><Wind t={t} /><Field t={t} pull={ramp(t, 0.4, dur * 0.7)} /></Svg>
      <Title t={t} text="A LONG MAGNETIC TAIL" color="#9fd0ff" />
      <Label t={t} at={0.3} text="Sun side" left={20} w={330} top={1310} size={46} color={GOLD} />
      <Label t={t} at={dur * 0.5} text="night side" left={560} w={480} top={1310} size={46} color="#9fd0ff" />
    </AbsoluteFill>
  );
};
const Snap: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const k = 1.6;
  const sn = ramp(t, k, k + 0.35);
  const fl = t > k ? Math.max(0, 1 - (t - k) / 0.8) : 0;
  const m = ramp(t, s(1), s(1) + 0.5);
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} />
        <Field t={t} pull={1 + ramp(t, 0, k) * 0.1 * (1 - sn)} snap={sn} />
        <circle cx={790} cy={EY} r={40 + (1 - fl) * 160} fill="#fff" opacity={fl * 0.7} filter="url(#au-g)" />
        <circle cx={790} cy={EY} r={16} fill={GOLD} opacity={sn} />
        {Array.from({ length: 12 }).map((_, i) => { const a = (i / 12) * Math.PI * 2, r0 = 40 + (1 - fl) * 150;
          return <line key={i} x1={790 + Math.cos(a) * r0} y1={EY + Math.sin(a) * r0} x2={790 + Math.cos(a) * (r0 + 60)} y2={EY + Math.sin(a) * (r0 + 60)} stroke={GOLD} strokeWidth={7} opacity={fl} />; })}
        <g opacity={m}>
          <line x1={120} y1={1250} x2={120 + 840 * m} y2={1250} stroke="#5b7bb0" strokeWidth={5} strokeDasharray="14 12" />
          <circle cx={120} cy={1250} r={30} fill="url(#au-e)" />
          <circle cx={960} cy={1250} r={16} fill="#e8e4d4" />
          <line x1={120} y1={1250} x2={120 + 280 * m} y2={1250} stroke={GOLD} strokeWidth={9} />
          <circle cx={400} cy={1250} r={15} fill={GOLD} />
        </g></Svg>
      <Title t={t} at={k - 0.1} text="IT SNAPS" size={120} color={GOLD} />
      <Label t={t} at={s(1) + 0.4} text="1/3 of the way to the Moon" top={1310} size={52} color={GOLD} />
    </AbsoluteFill>
  );
};
const Rain: React.FC<SceneProps> = () => {
  const t = useT();
  const cx = 380, cy = 960;
  const g = ramp(t, 1.6, 2.6);
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} />
        <g transform={`translate(${cx} ${cy})`}>
          <circle r={222} fill="#6cc4ff" opacity={0.15} /><circle r={200} fill="url(#au-e)" />
          <path d="M-90 -90 q70 -60 130 -20 q10 70 -56 84 q-70 8 -74 -64 Z M20 40 q86 -26 120 24 q-24 84 -104 72 Z" fill="#4fb56a" />
          <ellipse cx={0} cy={-172} rx={104} ry={24} fill="none" stroke={GRN} strokeWidth={18} opacity={g} filter="url(#au-g)" />
          <ellipse cx={0} cy={-172} rx={104} ry={24} fill="none" stroke={GRN} strokeWidth={7} opacity={g} />
          <ellipse cx={0} cy={172} rx={104} ry={24} fill="none" stroke={GRN} strokeWidth={18} opacity={g} filter="url(#au-g)" />
          <ellipse cx={0} cy={172} rx={104} ry={24} fill="none" stroke={GRN} strokeWidth={7} opacity={g} />
        </g>
        {[-1, 1].map((d) => (
          <g key={d}>
            <path d={`M1120 ${cy + d * 20} C860 ${cy + d * 40} 640 ${cy + d * 420} ${cx + 60} ${cy + d * 186}`} stroke="#79b8ff" strokeWidth={5} fill="none" opacity={0.6} />
            {Array.from({ length: 22 }).map((_, i) => {
              const u = ((i / 22) + t * 0.5) % 1; if (u > t * 0.62) return null;
              const p = (a: number, b: number, c: number, e: number) => (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * b + 3 * (1 - u) * u * u * c + u ** 3 * e;
              return <circle key={i} cx={p(1120, 860, 640, cx + 60)} cy={p(cy + d * 20, cy + d * 40, cy + d * 420, cy + d * 186) + (rand(i) - 0.5) * 26} r={8} fill={GOLD} />;
            })}
          </g>
        ))}</Svg>
      <Title t={t} text="STEERED TO THE POLES" color={GOLD} />
    </AbsoluteFill>
  );
};
const Glow: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const a = ramp(t, 0.6, 1.6), b = ramp(t, s(1), s(1) + 0.8);
  return (
    <AbsoluteFill>
      <Svg><Stars t={t} />
        <rect x={0} y={330} width={1080} height={760} fill="url(#au-r)" opacity={0.7 * b} />
        <Curtain t={t} y={1120} h={300 + 380 * b} o={a} /><Curtain t={t} y={1020} h={300 + 300 * b} seed={3} o={a * 0.6} />
        {Array.from({ length: 26 }).map((_, i) => { const u = (rand(i) + t * 0.9) % 1;
          return <rect key={i} x={rand(i + 9) * 1080} y={400 + u * 640} width={4} height={34} rx={2} fill={GOLD} opacity={0.7 * (1 - u)} />; })}
        <Hills />
        <line x1={70} y1={1040} x2={1010} y2={1040} stroke="#fff" strokeWidth={3} strokeDasharray="12 14" opacity={0.6 * a} /></Svg>
      <Title t={t} text={b > 0.05 ? 'HIGHER UP: RED' : 'OXYGEN GLOWS GREEN'} color={b > 0.05 ? '#ff8fa3' : GRN} />
      <Label t={t} at={0.4} text="about 100 km up" top={1060} left={560} w={480} size={46} />
    </AbsoluteFill>
  );
};

export const Aurora: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Science Wonders" accent={GRN} bg={BG}
    hot={/^(northern|lights|sun|tail|snaps|third|moon|poles|oxygen|green|red)[.,?]?$/i}
    scenes={{ hook: Hook, tail: Tail, snap: Snap, rain: Rain, glow: Glow }} />
);
