import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Science Wonders: a day on Venus is longer than its year, and it spins backwards. Original flat-vector planet.
const BG = 'radial-gradient(circle at 50% 45%, #2a1b4d 0%, #120b26 60%, #07040f 100%)';
const GOLD = '#ffcf6e';

const Stars: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: 70 }).map((_, i) => (
      <circle key={i} cx={rand(i) * 1080} cy={rand(i + 50) * 1920} r={1.5 + rand(i + 9) * 2.5} fill="#fff"
        opacity={0.35 + 0.4 * Math.abs(Math.sin(t * 1.3 + i))} />
    ))}
  </svg>
);

const Venus: React.FC<{ cx: number; cy: number; r: number; rot: number }> = ({ cx, cy, r, rot }) => (
  <g>
    <circle cx={cx} cy={cy} r={r * 1.18} fill={GOLD} opacity={0.12} />
    <circle cx={cx} cy={cy} r={r} fill="#e8b65a" />
    <clipPath id={`vc${cx}${cy}`}><circle cx={cx} cy={cy} r={r} /></clipPath>
    <g clipPath={`url(#vc${cx}${cy})`}>
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={cx - r * 2 + ((rot * r * 2 + i * r * 0.9) % (r * 4))} y={cy - r + i * r * 0.42} width={r * 1.3}
          height={r * 0.16} rx={r * 0.08} fill="#f7d58f" opacity={0.7} />
      ))}
      <circle cx={cx - r * 0.35} cy={cy + r * 0.3} r={r} fill="#000" opacity={0.18} transform={`translate(${r * 0.75} ${r * 0.2})`} />
    </g>
  </g>
);

const Big: React.FC<{ text: string; top: number; color?: string; size?: number; o?: number }> = ({ text, top, color = '#fff', size = 64, o = 1 }) => (
  <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
    fontSize: size, color, opacity: o }}>{text}</div>
);

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Stars t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}><Venus cx={540} cy={960} r={300 + ramp(t, 0, 3) * 40} rot={t * 0.05} /></svg>
      <Title t={t} text="1 DAY > 1 YEAR" color={GOLD} size={110} />
    </AbsoluteFill>
  );
};

const Spin: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const k = ramp(t, 0.5, dur - 0.8);
  const a = k * Math.PI * 2 - Math.PI / 2;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Stars t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Venus cx={540} cy={980} r={310} rot={k} />
        <circle cx={540} cy={980} r={370} fill="none" stroke="#5b4b8a" strokeWidth={10} />
        <path d={`M 540 ${980 - 370} A 370 370 0 ${k > 0.5 ? 1 : 0} 1 ${540 + Math.cos(a) * 370} ${980 + Math.sin(a) * 370}`} fill="none"
          stroke={GOLD} strokeWidth={14} strokeLinecap="round" opacity={k > 0.001 ? 1 : 0} />
      </svg>
      <Big text={`${Math.round(k * 243)} Earth days`} top={400} color="#ffe7b0" size={70} />
      <Title t={t} text="ONE SLOW SPIN" color={GOLD} size={100} />
    </AbsoluteFill>
  );
};

const Orbit: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const d = ramp(t, 0.3, s(1)) * 225;
  const a = (d / 225) * Math.PI * 2 - Math.PI / 2;
  const bar = (v: number) => Math.min(1, v);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Stars t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <circle cx={540} cy={860} r={90} fill="#ffb627" />
        <circle cx={540} cy={860} r={340} fill="none" stroke="#5b4b8a" strokeWidth={6} strokeDasharray="14 16" />
        <Venus cx={540 + Math.cos(a) * 340} cy={860 + Math.sin(a) * 340} r={58} rot={d / 243} />
        {/* progress bars */}
        <text x={120} y={1300} fontFamily="Montserrat" fontWeight={800} fontSize={40} fill="#fff">YEAR</text>
        <rect x={290} y={1268} width={660} height={40} rx={20} fill="#2d2350" />
        <rect x={290} y={1268} width={660 * bar(d / 225)} height={40} rx={20} fill="#7ad7ff" />
        <text x={120} y={1380} fontFamily="Montserrat" fontWeight={800} fontSize={40} fill="#fff">DAY</text>
        <rect x={290} y={1348} width={660} height={40} rx={20} fill="#2d2350" />
        <rect x={290} y={1348} width={660 * bar(d / 243)} height={40} rx={20} fill={GOLD} />
      </svg>
      <Big text={`day ${Math.round(d)}`} top={390} color="#cfe9ff" size={60} />
      <Title t={t} text={t > s(1) - 0.3 ? 'YEAR ENDS FIRST' : '225-DAY YEAR'} color="#7ad7ff" size={96} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const rise = ramp(t, s(1), s(1) + 2.2);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #3b1f2b ${0}%, #c8743a ${60 + rise * 10}%, #e9a45a 100%)` }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <circle cx={230} cy={1250 - rise * 330} r={95} fill="#fff0c0" opacity={0.95} />
        <path d="M 0 1250 L 160 1170 L 300 1230 L 470 1130 L 640 1215 L 820 1150 L 1080 1230 L 1080 1920 L 0 1920 Z" fill="#5a2a1c" />
        <path d="M 0 1320 L 1080 1300 L 1080 1920 L 0 1920 Z" fill="#3d1a12" />
        {/* backwards spin arrow */}
        <g opacity={1 - rise}>
          <circle cx={540} cy={760} r={150} fill="#e8b65a" />
          <path d="M 700 760 A 160 160 0 0 0 540 600" fill="none" stroke="#fff" strokeWidth={14} />
          <path d="M 540 600 l 34 -22 l -4 44 Z" fill="#fff" transform="rotate(-90 540 600)" />
        </g>
      </svg>
      <div style={{ position: 'absolute', top: 1060, left: 130, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, color: '#fff' }}>W</div>
      <div style={{ position: 'absolute', top: 1060, right: 130, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 70, color: '#fff' }}>E</div>
      <Title t={t} text={t > s(1) ? 'SUNRISE IN THE WEST' : 'IT SPINS BACKWARDS'} color="#fff3c8" size={90} />
    </AbsoluteFill>
  );
};

export const VenusDay: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, spin: Spin, orbit: Orbit, twist: Twist }} accent={GOLD} page="Science Wonders"
    hot={/\d|VENUS|DAY|YEAR|WEST|BACKWARDS/} bg="#120b26" />
);
