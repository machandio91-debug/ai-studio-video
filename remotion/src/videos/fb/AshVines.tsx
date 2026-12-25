import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Desert Crops World: Lanzarote's vines in volcanic ash. Cross-section of a funnel pit dug through ash to the old soil. Original flat vector.
const BG = '#8a3f2e';
const WATER = '#4db4ff';
const ASH = '#2b2a33';
const SOIL = '#a5643a';
const GY = 1060; // ground line
const SOILY = 1270; // buried old soil under the ash

const Vine: React.FC<{ x: number; y: number; k: number; t: number }> = ({ x, y, k, t }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M 0 6 Q -10 -40 14 -66 Q 34 -92 0 -120" stroke="#6b4426" strokeWidth={18} fill="none" strokeLinecap="round" />
    <path d="M 8 -80 Q -60 -90 -110 -60 M 6 -92 Q 70 -100 118 -62" stroke="#6b4426" strokeWidth={9} fill="none" strokeLinecap="round" />
    {[[-112, -66], [-74, -96], [-32, -124], [16, -138], [58, -118], [98, -90], [126, -56], [-60, -56], [66, -62], [0, -92]].map(([a, b], i) => (
      <g key={i} transform={`translate(${a} ${b}) rotate(${Math.sin(t * 1.6 + i) * 6 + i * 31})`}>
        <path d="M 0 -34 L 12 -14 L 34 -16 L 22 6 L 28 28 L 0 18 L -28 28 L -22 6 L -34 -16 L -12 -14 Z" fill={i % 2 ? '#4fae4c' : '#6cc75a'} stroke="#2f7a38" strokeWidth={3} strokeLinejoin="round" />
      </g>
    ))}
    {[[-46, -44], [40, -38]].map(([a, b], j) => (
      <g key={j} transform={`translate(${a} ${b}) scale(1.05)`}>{[[-14, 0], [0, 0], [14, 0], [-7, 13], [7, 13], [0, 26]].map(([c, d], i) => <circle key={i} cx={c} cy={d} r={9.5} fill={i % 2 ? '#8e4fd0' : '#a76be0'} />)}</g>
    ))}
  </g>
);
const Wall: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g>{Array.from({ length: 12 }).map((_, i) => {
    const row = Math.floor(i / 3), o = ramp(k * 12, i, i + 1);
    return <ellipse key={i} cx={x + (i % 3) * 36 + (row % 2) * 14} cy={y - row * 28 - (1 - o) * 40} rx={23} ry={17} fill={i % 2 ? '#6e6a78' : '#57535f'} stroke="#17161c" strokeWidth={4} opacity={o} />;
  })}</g>
);
const Volcano: React.FC<{ x: number; y: number; k: number; hot: number; t: number }> = ({ x, y, k, hot, t }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {hot > 0 && Array.from({ length: 26 }).map((_, i) => {
      const p = (rand(i) + t * (0.35 + rand(i + 4) * 0.3)) % 1, dx = (rand(i + 9) - 0.5) * 420;
      return <circle key={i} cx={dx * p} cy={-330 - 620 * p * (1 - p) * (0.7 + rand(i + 2) * 0.8)} r={7 + rand(i + 6) * 12} fill={i % 3 ? '#ff8b2e' : '#ffd45a'} opacity={hot * (1 - p * 0.6)} />;
    })}
    <path d="M -340 0 Q -150 -90 -74 -320 L 74 -320 Q 150 -90 340 0 Z" fill="#4a2d35" />
    <path d="M -74 -320 Q 0 -286 74 -320 L 60 -290 Q 0 -262 -60 -290 Z" fill={hot > 0 ? '#ff7a2a' : '#331f27'} />
    {hot > 0 && <path d={`M -30 -300 Q -70 -180 -130 ${-90 + 60 * hot} Q -90 -60 -70 -100 Q -40 -190 0 -290 Q 40 -170 86 ${-60 + 50 * hot} Q 120 -60 90 -120 Q 50 -210 34 -300 Z`} fill="#ff6a22" opacity={hot} />}
  </g>
);

type St = { t: number; ash?: number; pit?: number; vine?: number; wall?: number; hot?: number; rain?: number; wet?: number; sun?: number; wind?: number; crops?: number; roots?: number };
const Land: React.FC<St> = ({ t, ash = 1, pit = 0, vine = 0, wall = 0, hot = 0, rain = 0, wet = 0, sun = 0, wind = 0, crops = 0, roots = 0 }) => {
  const top = SOILY - (SOILY - GY) * ash, d = (SOILY - top) * pit, w = 300 * pit; // funnel
  const ground = `M -20 ${top} L ${540 - w - 40} ${top} Q ${540 - w * 0.7} ${top} ${540 - 70} ${top + d} L ${540 + 70} ${top + d} Q ${540 + w * 0.7} ${top} ${540 + w + 40} ${top} L 1100 ${top} L 1100 ${SOILY + 4} L -20 ${SOILY + 4} Z`;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      <defs><linearGradient id="av-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2350" /><stop offset="0.6" stopColor="#b5533c" /><stop offset="1" stopColor="#f0a050" /></linearGradient>
        <clipPath id="av-ash"><path d={ground} /></clipPath></defs>
      <rect width={1080} height={1200} fill="url(#av-sky)" /><rect width={1080} height={1280} fill="#1c1a2c" opacity={0.55 * Math.max(hot, rain)} />
      <circle cx={860} cy={610} r={70 + 6 * Math.sin(t * 3) * sun} fill="#ffe08a" opacity={1 - 0.85 * Math.max(hot, rain)} />
      <Volcano x={250} y={1075} k={1} hot={hot} t={t} /><path d="M 560 1080 Q 720 920 820 930 Q 960 950 1100 1080 Z" fill="#6a3638" />
      <rect y={1070} width={1080} height={SOILY - 1070 + 4} fill="#5b2f33" />
      <rect y={SOILY} width={1080} height={700} fill={SOIL} /><rect y={1480} width={1080} height={500} fill="#7d4527" />
      {ash < 1 && <rect y={top} width={1080} height={SOILY - top + 2} fill={ASH} />}
      <path d={ground} fill={ASH} />
      <g clipPath="url(#av-ash)">{Array.from({ length: 150 }).map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={GY + rand(i + 300) * 215} r={4 + rand(i + 8) * 8} fill={i % 3 ? '#47454f' : '#15141a'} />)}</g>
      {Array.from({ length: 24 }).map((_, i) => <ellipse key={i} cx={rand(i + 50) * 1080} cy={SOILY + 30 + rand(i + 70) * 330} rx={10 + rand(i) * 12} ry={7} fill="#8b4f2c" />)}
      {wet > 0 && <ellipse cx={540} cy={SOILY + 66} rx={400 * wet} ry={76 * wet} fill="#4a2a17" opacity={0.75} />}
      {wet > 0 && Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={540 + (rand(i + 5) - 0.5) * 620} cy={SOILY + 34 + rand(i + 15) * 70} r={7} fill={WATER} opacity={wet * 0.9} />)}
      {roots > 0 && [-2, -1, 0, 1, 2].map((a) => <path key={a} d={`M 540 ${top + d} q ${a * 16} ${50 * roots} ${a * 62 * roots} ${(130 - Math.abs(a) * 18) * roots}`} stroke="#f0d6a8" strokeWidth={8} fill="none" strokeLinecap="round" />)}
      {crops > 0 && Array.from({ length: 9 }).map((_, i) => <g key={i} transform={`translate(${80 + i * 116} ${SOILY}) scale(1 ${crops})`}><path d="M 0 0 L 0 -70 M 0 -20 Q -30 -40 -34 -66 M 0 -30 Q 30 -46 34 -74" stroke="#7fbf4e" strokeWidth={10} fill="none" strokeLinecap="round" /></g>)}
      {vine > 0 && <Vine x={540} y={top + d + 4} k={1.35 * vine} t={t} />}
      {wall > 0 && <Wall x={800} y={top - 12} k={wall} />}
      {hot > 0 && Array.from({ length: 70 }).map((_, i) => <circle key={i} cx={rand(i + 11) * 1080} cy={560 + ((rand(i) * 720 + t * 260) % Math.max(60, top - 560))} r={4 + rand(i + 3) * 6} fill="#17161d" opacity={hot} />)}
      {rain > 0 && Array.from({ length: 50 }).map((_, i) => { const y = 520 + ((rand(i) * 560 + t * 900) % 560), x = rand(i + 90) * 1080; return <line key={i} x1={x} y1={y} x2={x - 5} y2={y + 34} stroke={WATER} strokeWidth={6} opacity={rain * 0.8} />; })}
      {rain > 0 && Array.from({ length: 22 }).map((_, i) => <circle key={i} cx={rand(i + 33) * 1080} cy={top + 14 + ((rand(i) * 210 + t * 170) % (SOILY - top + 20))} r={8} fill={WATER} opacity={rain} />)}
      {sun > 0 && [150, 330, 730, 960].map((x, i) => { const p = (t * 0.7 + i * 0.25) % 1; return <g key={i} opacity={sun}>
        <path d={`M ${x} ${SOILY + 20} L ${x} ${SOILY + 10 - 60 * Math.min(1, p * 1.6)}`} stroke={WATER} strokeWidth={13} strokeLinecap="round" />
        <path d={`M ${x - 26} ${SOILY - 74} L ${x + 26} ${SOILY - 22} M ${x + 26} ${SOILY - 74} L ${x - 26} ${SOILY - 22}`} stroke="#ff5b4a" strokeWidth={13} strokeLinecap="round" /></g>; })}
      {wind > 0 && [0, 1, 2].map((i) => { const x = 1080 - ((t * 300 + i * 120) % 300); return <path key={i} d={`M ${x + 90} ${900 + i * 46} q -50 -22 -100 0 t -70 -4 q -40 -60 -20 -90`} stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" opacity={wind * 0.75 * ramp(x, 780, 850)} />; })}
    </svg>
  );
};

const Label: React.FC<{ t: number; at: number; text: string; color?: string; size?: number }> = ({ t, at, text, color = '#ffe08a', size = 58 }) => (
  <div style={{ position: 'absolute', top: 430, left: 40, right: 40, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color,
    opacity: ramp(t, at, at + 0.4), WebkitTextStroke: '8px rgba(0,0,0,0.5)', paintOrder: 'stroke fill' }}>{text}</div>
);
const Tag: React.FC<{ t: number; at: number; x: number; y: number; text: string }> = ({ t, at, x, y, text }) => (
  <div style={{ position: 'absolute', left: x, top: y, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 38, color: '#fff', background: 'rgba(0,0,0,0.6)', padding: '6px 20px', borderRadius: 14, opacity: ramp(t, at, at + 0.3) }}>{text}</div>
);

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return <AbsoluteFill><Land t={t} pit={1} wall={1} vine={0.75 + 0.25 * ramp(t, 0, 1.2)} /><Title t={t + 0.3} text="GRAPES IN VOLCANIC ASH?" size={104} /></AbsoluteFill>;
};
const Problem: React.FC<SceneProps> = ({ s }) => {
  const t = useT(), k = ramp(t, s(1), s(1) + 2);
  return (
    <AbsoluteFill><Land t={t} ash={0} crops={0.9} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }} opacity={ramp(t, s(1) - 0.3, s(1))}>
        <rect x={480} y={700} width={120} height={330} rx={22} fill="#fff" opacity={0.92} stroke="#3a1c14" strokeWidth={8} />
        <rect x={490} y={1020 - 62 * k} width={100} height={62 * k} rx={10} fill={WATER} />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={480} x2={512} y1={750 + i * 56} y2={750 + i * 56} stroke="#3a1c14" strokeWidth={6} />)}
      </svg>
      <Label t={t} at={s(1) + 0.6} text="under 15 cm of rain a year" /><Title t={t} text="LANZAROTE" size={124} /></AbsoluteFill>
  );
};
const Eruption: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), a = ramp(t, s(1), dur - 0.6);
  return <AbsoluteFill><Land t={t} hot={ramp(t, 0.2, 1)} ash={a} crops={0.9 * (1 - ramp(a, 0.1, 0.45))} /><Label t={t} at={s(1)} text="~6 years of eruptions" /><Title t={t} text="1730" size={170} /></AbsoluteFill>;
};
const Pit: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), p = ramp(t, s(1) + 0.2, s(1) + 3);
  return (
    <AbsoluteFill><Land t={t} pit={p} vine={ramp(t, dur - 2.6, dur - 1)} roots={ramp(t, dur - 1.8, dur - 0.4)} />
      <Tag t={t} at={0.4} x={50} y={1120} text="ASH" /><Tag t={t} at={s(1) + 2.4} x={50} y={1310} text="OLD SOIL" /><Title t={t} text="DIG DOWN TO THE OLD SOIL" size={92} /></AbsoluteFill>
  );
};
const Ash: React.FC<SceneProps> = ({ s }) => {
  const t = useT(), mid = s(1) + (s(2) - s(1)) * 0.42;
  const rain = ramp(t, s(1) - 0.2, s(1) + 0.2) * (1 - ramp(t, mid, mid + 0.4));
  return (
    <AbsoluteFill><Land t={t} pit={1} vine={1} roots={1} rain={rain} wet={ramp(t, s(1) + 0.8, mid + 0.4)} sun={ramp(t, mid + 0.4, mid + 0.8) * (1 - ramp(t, s(2) - 0.3, s(2)))} wall={ramp(t, s(2) - 0.2, s(2) + 1)} wind={ramp(t, s(2) + 0.8, s(2) + 1.2)} />
      <Title t={t} text="THE ASH IS A LID" size={104} /></AbsoluteFill>
  );
};
const Proof: React.FC<SceneProps> = () => {
  const t = useT(), g = ramp(t, 0.8, 3.2);
  const pot = (x: number, ash: boolean) => {
    const n = ash ? 1 : 8, lvl = ash ? 0.08 : 1;
    return (
      <g transform={`translate(${x} 1240)`}>
        {Array.from({ length: n }).map((_, i) => { const p = (t * 0.5 + rand(i + 21)) % 1; return <path key={i} d={`M ${ash ? 0 : -130 + i * 37} ${-300 - p * 260} q 18 -24 0 -48 q -18 -24 0 -48`} stroke="#cfeaff" strokeWidth={11} fill="none" strokeLinecap="round" opacity={(1 - p) * (ash ? 0.5 : 0.9)} />; })}
        <path d="M -180 -260 L 180 -260 L 150 0 L -150 0 Z" fill={SOIL} />
        <path d={`M ${-150 - 30 * 0.45} -${150 * (1 - g * lvl * 0.85)} L ${150 + 30 * 0.45} -${150 * (1 - g * lvl * 0.85)} L 150 0 L -150 0 Z`} fill="#4a2a17" />
        {ash && <path d="M -180 -260 L 180 -260 L 171 -190 L -171 -190 Z" fill={ASH} />}
        <path d="M -190 -280 L -150 0 L 150 0 L 190 -280" fill="none" stroke="#fff" strokeWidth={12} strokeLinejoin="round" opacity={0.85} />
        <text y={70} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={46} fill="#fff">{ash ? '10 cm ash' : 'bare soil'}</text>
      </g>
    );
  };
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#3b2350,#8a3f2e)' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>{pot(290, false)}{pot(790, true)}</svg>
      <Label t={t} at={1.6} text="about 90% less evaporation" size={62} /><Title t={t} text="LAB TEST" size={130} />
    </AbsoluteFill>
  );
};
const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <defs><linearGradient id="av-s2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b2350" /><stop offset="1" stopColor="#f0a050" /></linearGradient></defs>
        <rect width={1080} height={860} fill="url(#av-s2)" /><Volcano x={300} y={850} k={0.75} hot={0} t={t} /><path d="M 480 850 Q 760 660 1100 850 Z" fill="#6a3638" />
        <rect y={840} width={1080} height={1080} fill={ASH} />
        {Array.from({ length: 90 }).map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={850 + rand(i + 60) * 1050} r={3 + rand(i + 2) * 5} fill="#47454f" />)}
        {[0, 1, 2, 3, 4].map((r) => { const k = 0.42 + r * 0.17, y = 910 + r * r * 32 + r * 78, n = 6 - r; return Array.from({ length: n }).map((_, i) => {
          const x = 540 + (i - (n - 1) / 2) * (400 * k + 60) + (r % 2 ? 60 : 0), g = ramp(t, 0.1 + r * 0.15, 0.7 + r * 0.15);
          return <g key={`${r}${i}`} transform={`translate(${x} ${y}) scale(${k})`}>
            <ellipse rx={190} ry={66} fill="#17161c" /><ellipse cy={10} rx={130} ry={40} fill="#3a2a26" />
            {Array.from({ length: 11 }).map((_, j) => { const a = Math.PI + (j / 10) * Math.PI; return <ellipse key={j} cx={Math.cos(a) * 196} cy={Math.sin(a) * 74 - 8} rx={26} ry={19} fill={j % 2 ? '#7a7684' : '#5f5b69'} stroke="#17161c" strokeWidth={4} />; })}
            <Vine x={0} y={20} k={0.95 * g} t={t + i} />
          </g>; }); })}
      </svg>
      <Label t={t} at={s(1)} text="UN FAO heritage site, 2025" size={60} /><Title t={t} text="STILL MAKING WINE" size={80} />
    </AbsoluteFill>
  );
};

export const AshVines: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, problem: Problem, eruption: Eruption, pit: Pit, ash: Ash, proof: Proof, twist: Twist }} accent="#ffb74d"
    page="Desert Crops World" hot={/\d|GRAPES|VOLCANIC|ASH|RAIN|PITS|VINE|LID|WALL|NINETY|EVAPORATION|WINE|HERITAGE/} bg={BG} />
);
