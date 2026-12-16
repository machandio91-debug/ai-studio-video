import React from 'react';
import { AbsoluteFill } from 'remotion';

// ScaleScope "Money at Scale" brand stills (original design).
// Logo 800x800 (YouTube profile picture) and banner 2560x1440 (safe area 1546x423 in the centre).

const C = {
  bg1: '#071a14',
  bg2: '#020806',
  green: '#2ee59d',
  greenDark: '#0f7a52',
  gold: '#ffc83d',
  goldDark: '#c98a00',
  white: '#f4fff9',
};

// A stack of banknotes drawn as layered rounded rects.
const CashStack: React.FC<{ x: number; y: number; w: number; layers: number; layerH?: number }> = ({
  x, y, w, layers, layerH = 14,
}) => (
  <g>
    {Array.from({ length: layers }).map((_, i) => {
      const yy = y - (i + 1) * layerH;
      return (
        <g key={i}>
          <rect x={x} y={yy} width={w} height={layerH - 2} rx={4} fill={i % 2 ? C.green : '#25c987'} />
          <rect x={x + w * 0.42} y={yy} width={w * 0.16} height={layerH - 2} fill={C.greenDark} opacity={0.55} />
        </g>
      );
    })}
  </g>
);

// Magnifier lens = the "Scope".
const Lens: React.FC<{ cx: number; cy: number; r: number; stroke: number }> = ({ cx, cy, r, stroke }) => (
  <g>
    <line x1={cx + r * 0.7} y1={cy + r * 0.7} x2={cx + r * 1.35} y2={cy + r * 1.35}
      stroke={C.goldDark} strokeWidth={stroke * 1.9} strokeLinecap="round" />
    <line x1={cx + r * 0.7} y1={cy + r * 0.7} x2={cx + r * 1.35} y2={cy + r * 1.35}
      stroke={C.gold} strokeWidth={stroke * 1.3} strokeLinecap="round" />
    <circle cx={cx} cy={cy} r={r} fill="rgba(46,229,157,0.08)" stroke={C.gold} strokeWidth={stroke} />
  </g>
);

export const ScaleScopeLogo: React.FC = () => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 40%, ${C.bg1}, ${C.bg2})` }}>
    <svg width={800} height={800} viewBox="0 0 800 800">
      <defs>
        <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="18" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <clipPath id="lensClip"><circle cx={360} cy={360} r={215} /></clipPath>
      </defs>
      <circle cx={360} cy={360} r={230} fill={C.green} opacity={0.12} filter="url(#glow)" />
      <g clipPath="url(#lensClip)">
        <CashStack x={200} y={500} w={80} layers={4} layerH={22} />
        <CashStack x={310} y={500} w={80} layers={9} layerH={22} />
        <CashStack x={420} y={500} w={80} layers={12} layerH={22} />
        <rect x={150} y={500} width={420} height={8} fill={C.gold} opacity={0.8} />
      </g>
      <g filter="url(#glow)"><Lens cx={360} cy={360} r={215} stroke={34} /></g>
      <text x={245} y={300} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={110}
        fill={C.gold} filter="url(#glow)">$</text>
    </svg>
  </AbsoluteFill>
);

export const ScaleScopeBanner: React.FC = () => {
  // Safe area: x 507..2053, y 508..931
  const groundY = 905;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, ${C.bg1} 0%, ${C.bg2} 70%)` }}>
      <svg width={2560} height={1440} viewBox="0 0 2560 1440">
        <defs>
          <filter id="g2" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="14" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M80 0H0V80" fill="none" stroke={C.green} strokeOpacity={0.07} strokeWidth={2} />
          </pattern>
        </defs>
        <rect width={2560} height={1440} fill="url(#grid)" />

        {/* Left: growing stacks with labels (no real heights claimed: just "bigger") */}
        <rect x={540} y={groundY} width={560} height={6} fill={C.gold} opacity={0.7} />
        {[
          { x: 560, layers: 2, label: '$1K' },
          { x: 720, layers: 7, label: '$1M' },
          { x: 900, layers: 15, label: '$1B' },
        ].map((s) => (
          <g key={s.label} filter="url(#g2)">
            <CashStack x={s.x} y={groundY} w={150} layers={s.layers} layerH={22} />
            <text x={s.x + 75} y={groundY - s.layers * 22 - 18} textAnchor="middle" fontFamily="Montserrat"
              fontWeight={800} fontSize={44} fill={C.gold}>{s.label}</text>
          </g>
        ))}
        {/* tiny person for scale */}
        <g fill={C.white} opacity={0.9}>
          <circle cx={1080} cy={groundY - 74} r={12} />
          <rect x={1070} y={groundY - 60} width={20} height={42} rx={8} />
          <rect x={1071} y={groundY - 22} width={7} height={22} rx={3} />
          <rect x={1082} y={groundY - 22} width={7} height={22} rx={3} />
        </g>

        {/* Right: title */}
        <text x={1210} y={615} fontFamily="Montserrat" fontWeight={900} fontSize={58} fill={C.green}
          letterSpacing={6}>SCALESCOPE</text>
        <text x={1205} y={740} fontFamily="Montserrat" fontWeight={900} fontSize={124} fill={C.white}
          filter="url(#g2)">MONEY</text>
        <text x={1205} y={855} fontFamily="Montserrat" fontWeight={900} fontSize={112} fill={C.gold}
          filter="url(#g2)">AT SCALE</text>
        <text x={1210} y={920} fontFamily="Montserrat" fontWeight={600} fontSize={40} fill={C.white} opacity={0.85}>
          Big money numbers, shown by size.
        </text>
      </svg>
    </AbsoluteFill>
  );
};
