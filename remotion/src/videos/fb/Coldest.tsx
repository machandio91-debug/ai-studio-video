import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Science Wonders: the coldest places we know, a ladder down to absolute zero. A thermometer on the right falls with every step.
const ACC = '#8fe3ff';
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>{children}</svg>
);
const Stars: React.FC<{ t: number; n?: number; h?: number }> = ({ t, n = 110, h = 1920 }) => (
  <>{Array.from({ length: n }).map((_, i) => (
    <circle key={i} cx={rand(i) * 1080} cy={rand(i + 300) * h} r={1.2 + rand(i + 60) * 2.6} fill="#fff" opacity={0.35 + 0.45 * Math.abs(Math.sin(t * 1.4 + i))} />
  ))}</>
);
// level: 0 = 0 C at the top, 1 = absolute zero at the bottom (linear in degrees).
export const Thermo: React.FC<{ level: number; label: string; color?: string }> = ({ level, label, color = ACC }) => {
  const y = 620 + 640 * level;
  return (
    <g>
      <rect x={930} y={590} width={56} height={710} rx={28} fill="rgba(4,10,24,0.72)" stroke="#dff4ff" strokeWidth={5} />
      <rect x={943} y={y} width={30} height={1287 - y} rx={15} fill={color} />
      {[0, 0.25, 0.5, 0.75, 1].map((k) => <line key={k} x1={908} x2={926} y1={620 + 640 * k} y2={620 + 640 * k} stroke="#dff4ff" strokeWidth={5} />)}
      <circle cx={958} cy={1312} r={46} fill={color} stroke="#dff4ff" strokeWidth={5} />
      <text x={900} y={632} textAnchor="end" fontFamily="Montserrat" fontWeight={800} fontSize={32} fill="#fff" stroke="#04101f" strokeWidth={7} paintOrder="stroke">0°C</text>
      {level < 0.85 ? <text x={900} y={1272} textAnchor="end" fontFamily="Montserrat" fontWeight={800} fontSize={32} fill="#fff" stroke="#04101f" strokeWidth={7} paintOrder="stroke">−273.15°C</text> : null}
      <text x={892} y={y + 14} textAnchor="end" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill={color} stroke="#04101f" strokeWidth={10} paintOrder="stroke">{label}</text>
    </g>
  );
};
const Snow: React.FC<{ t: number; n?: number; v?: number }> = ({ t, n = 90, v = 1 }) => (
  <>{Array.from({ length: n }).map((_, i) => {
    const x = (rand(i) * 1300 + t * (260 + 240 * rand(i + 7)) * v) % 1300 - 110, y = (rand(i + 90) * 1920 + t * (120 + 160 * rand(i + 3)) * v) % 1920;
    return <circle key={i} cx={x} cy={y} r={2 + rand(i + 40) * 5} fill="#fff" opacity={0.75} />;
  })}</>
);
export const Ice: React.FC<{ t: number }> = ({ t }) => (
  <>
    <defs>
      <linearGradient id="c-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#050b22" /><stop offset="0.45" stopColor="#12336b" /><stop offset="0.62" stopColor="#2f6aa6" /></linearGradient>
      <linearGradient id="c-ice" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#d9eefb" /><stop offset="1" stopColor="#4a7fb0" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#c-sky)" />
    <Stars t={t} h={900} n={70} />
    {/* polar night: a faint aurora over the flat ice plateau */}
    {[0, 1, 2].map((k) => <path key={k} d={`M-40 ${760 - k * 70} Q260 ${640 - k * 60 + 26 * Math.sin(t + k)} 560 ${740 - k * 70} T1120 ${680 - k * 60}`} stroke="#5ff0b4" strokeWidth={70 - k * 14} fill="none" opacity={0.13} />)}
    <path d="M0 1130 Q300 1060 620 1120 T1080 1090 V1920 H0 Z" fill="url(#c-ice)" />
    <path d="M0 1330 Q420 1250 760 1320 T1080 1300 V1920 H0 Z" fill="#5f97c2" opacity={0.45} />
    {/* research hut */}
    <g transform="translate(210 1010)"><rect x={20} y={110} width={14} height={60} fill="#33415a" /><rect x={250} y={110} width={14} height={60} fill="#33415a" /><rect width={290} height={120} rx={18} fill="#d9472f" /><rect x={0} y={0} width={290} height={26} rx={12} fill="#fff" />
      {[34, 112, 190].map((x) => <rect key={x} x={x} y={46} width={52} height={40} rx={8} fill="#ffe08a" />)}<rect x={262} y={-90} width={8} height={92} fill="#33415a" /><path d={`M270 -88 l60 ${14 + 6 * Math.sin(t * 9)} l-60 22 Z`} fill="#ffb03a" /></g>
  </>
);
const Moon: React.FC<{ t: number }> = ({ t }) => (
  <>
    <defs><radialGradient id="c-pit"><stop offset="0" stopColor="#010308" /><stop offset="0.75" stopColor="#050a16" /><stop offset="1" stopColor="#1a2233" /></radialGradient>
      <linearGradient id="c-moon" x1="0" x2="1"><stop offset="0" stopColor="#6d7480" /><stop offset="1" stopColor="#d9dde4" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="#03060f" /><Stars t={t} h={900} />
    <g transform="translate(180 560)"><circle r={74} fill="#2d7fd0" /><path d="M-50 -30 Q-10 -60 20 -34 Q10 0 -24 4 Q-54 0 -50 -30 Z M10 20 Q50 10 58 34 Q30 66 6 52 Z" fill="#4fb36b" /><path d="M-74 0 A74 74 0 0 0 0 74 A90 90 0 0 1 -74 0 Z" fill="#02060f" opacity={0.6} /></g>
    <path d="M0 900 Q540 760 1080 880 V1920 H0 Z" fill="url(#c-moon)" />
    <ellipse cx={410} cy={1130} rx={350} ry={170} fill="#f0f2f6" /><ellipse cx={410} cy={1146} rx={330} ry={152} fill="url(#c-pit)" />
    <path d="M84 1120 A330 152 0 0 1 736 1120 A350 130 0 0 0 84 1120 Z" fill="#3a4354" opacity={0.7} />
    {Array.from({ length: 11 }).map((_, i) => { const x = rand(i) * 1000 + 30, y = 1390 + rand(i + 30) * 460, r = 24 + rand(i + 9) * 50; return <g key={i}><ellipse cx={x} cy={y} rx={r} ry={r * 0.42} fill="#7b828f" /><ellipse cx={x} cy={y + 5} rx={r * 0.84} ry={r * 0.32} fill="#59606e" /></g>; })}
    {/* sunlight passes over the rim and never reaches the floor */}
    {[0, 1, 2].map((i) => <line key={i} x1={1080} y1={850 + i * 44} x2={860 - 90 * i} y2={880 + i * 44} stroke="#ffe08a" strokeWidth={9} strokeDasharray="34 22" strokeDashoffset={t * 120} opacity={0.85} />)}
    <text x={410} y={1165} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={38} fill="#9fb4d6">never sees the Sun</text>
  </>
);
const Nebula: React.FC<{ t: number }> = ({ t }) => (
  <>
    <defs>
      <radialGradient id="c-n1"><stop offset="0" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="0.25" stopColor="#a8e9ff" stopOpacity="0.8" /><stop offset="0.65" stopColor="#3b7dff" stopOpacity="0.4" /><stop offset="1" stopColor="#2a3ad0" stopOpacity="0" /></radialGradient>
      <filter id="c-b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
    </defs>
    <rect width={1080} height={1920} fill="#040716" /><Stars t={t} n={150} />
    <g transform={`translate(450 940) rotate(${-24 + t * 1.5}) scale(${1 + t * 0.015})`}>
      {[-1, 1].map((k) => <g key={k} transform={`scale(1 ${k})`} filter="url(#c-b)">
        <path d="M0 0 C-60 -90 -300 -230 -250 -370 C-170 -460 170 -460 250 -370 C300 -230 60 -90 0 0 Z" fill="url(#c-n1)" />
        <path d="M0 0 C-30 -110 -150 -210 -120 -330 C-60 -390 60 -390 120 -330 C150 -210 30 -110 0 0 Z" fill="#d6f6ff" opacity={0.4 + 0.08 * Math.sin(t * 2)} /></g>)}
      <ellipse rx={90} ry={20} fill="#0a1030" opacity={0.75} filter="url(#c-b)" /><circle r={20} fill="#fff" /><circle r={46} fill="#fff" opacity={0.35} filter="url(#c-b)" />
    </g>
  </>
);
// Drop tower with a falling capsule; atoms almost stop.
const Lab: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const q = ramp(t, a, a + 2.2), zoom = ramp(t, a - 0.1, a + 0.4), fall = ((t * 0.55) % 1) ** 2;
  return (
    <>
      <defs><linearGradient id="c-l" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#0a1d44" /><stop offset="1" stopColor="#1d4a86" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#c-l)" /><Stars t={t} h={900} n={60} />
      <g opacity={1 - zoom}>
        <path d="M0 1330 H1080 V1920 H0 Z" fill="#0c2446" />
        <path d="M330 1330 V560 L450 430 L570 560 V1330 Z" fill="#dfe8f2" /><path d="M450 430 L570 560 V1330 H450 Z" fill="#b5c6da" />
        <rect x={400} y={590} width={100} height={740} rx={14} fill="#0b1c38" />
        <rect x={414} y={600 + 600 * fall} width={72} height={104} rx={30} fill="#ffb03a" /><rect x={428} y={640 + 600 * fall} width={44} height={20} rx={8} fill="#7a4a00" />
      </g>
      <g opacity={zoom}>
        <circle cx={450} cy={930} r={335} fill="#050d22" stroke="#ffb03a" strokeWidth={14} />
        {Array.from({ length: 70 }).map((_, i) => {
          const sp = 1 - q * 0.995, r0 = Math.sqrt(rand(i)) * (250 - 90 * q), an = rand(i + 50) * 6.283;
          return <circle key={i} cx={450 + Math.cos(an) * r0 + Math.sin(t * (9 + rand(i) * 7) + i) * 34 * sp} cy={930 + Math.sin(an) * r0 + Math.cos(t * (8 + rand(i + 4) * 7) + i) * 34 * sp} r={11} fill={q > 0.6 ? '#bff2ff' : '#ff9d6b'} />;
        })}
        <text x={450} y={1335} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={36} fill="#fff" stroke="#04101f" strokeWidth={8} paintOrder="stroke">rubidium atoms</text>
      </g>
    </>
  );
};

const Hook: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT();
  return <AbsoluteFill><Svg><g transform={`translate(540 960) scale(${1.05 + t * 0.02}) translate(-540 -960)`}><Ice t={t} /></g><Snow t={t} v={1.4} />
    <Thermo level={0.05 + 0.95 * ramp(t, 0.1, dur * 0.85)} label={t > dur * 0.8 ? '???' : ''} /></Svg>
    <Title text={t < s(1) ? 'What is the COLDEST place we know?' : 'Not where you think'} t={1} color={t < s(1) ? '#fff' : ACC} size={t < s(1) ? 88 : 96} /></AbsoluteFill>;
};
const Step: React.FC<{ from: number; to: number; label: string; name: string; children: React.ReactNode }> = ({ from, to, label, name, children }) => {
  const t = useT(), k = ramp(t, 0.15, 1.1);
  return <AbsoluteFill><Svg>{children}<Thermo level={from + (to - from) * k} label={k > 0.9 ? label : ''} /></Svg><Title text={name} t={t} at={0.05} /></AbsoluteFill>;
};
const Earth: React.FC<SceneProps> = () => { const t = useT(); return <Step from={0} to={0.327} label="−89°C" name="Vostok, Antarctica, 1983"><Ice t={t} /><Snow t={t} /></Step>; };
const MoonS: React.FC<SceneProps> = () => { const t = useT(); return <Step from={0.327} to={0.908} label="−248°C" name="Hermite Crater, the Moon"><Moon t={t} /></Step>; };
const Neb: React.FC<SceneProps> = () => { const t = useT(); return <Step from={0.908} to={0.985} label="−272°C" name="The Boomerang Nebula"><Nebula t={t} /></Step>; };
const LabS: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1), m = b + (dur - b) * 0.5;
  return <AbsoluteFill><Svg><Lab t={t} a={b + 0.9} /><Thermo level={t < b ? 0.985 : 1} label="" color={t < b ? ACC : '#fff'} /></Svg>
    <Title text={t < b ? 'The record is on Earth' : t < m ? 'Bremen, Germany, 2021' : '0.000000000038° above absolute zero'} t={t} at={t < b ? 0.05 : t < m ? b : m} color={t < m ? '#fff' : ACC} size={t < m ? 84 : 64} />
    {t >= m ? <div style={{ position: 'absolute', top: 440, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 36, color: '#dbe6f7' }}>Absolute zero is −273.15°C</div> : null}</AbsoluteFill>;
};
export const Coldest: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Science Wonders" accent={ACC} bg="#040716" hot={/coldest|eighty|nine|two|hundred|forty|eight|one|degree|trillionths|zero|record/i}
    scenes={{ hook: Hook, earth: Earth, moon: MoonS, nebula: Neb, lab: LabS }} />
);
