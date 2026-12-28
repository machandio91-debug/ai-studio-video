import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Science Wonders: where did Mercury's rock go? Cut-away planets, a crash, and a probe with a contradicting clue.
const ACC = '#ffb870';
const T: React.CSSProperties = { fontFamily: 'Montserrat', fontWeight: 900 };
export const Sky: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <radialGradient id="m-bg" cx="0.8" cy="0.1" r="1.2"><stop offset="0" stopColor="#5a2c14" /><stop offset="0.35" stopColor="#1d1022" /><stop offset="1" stopColor="#06060f" /></radialGradient>
      <radialGradient id="m-rock" cx="0.32" cy="0.28" r="0.85"><stop offset="0" stopColor="#d8cbbb" /><stop offset="0.55" stopColor="#8d8177" /><stop offset="1" stopColor="#38323a" /></radialGradient>
      <radialGradient id="m-earth" cx="0.32" cy="0.28" r="0.85"><stop offset="0" stopColor="#7fd0ff" /><stop offset="0.55" stopColor="#1f74cf" /><stop offset="1" stopColor="#0a2358" /></radialGradient>
      <radialGradient id="m-metal"><stop offset="0" stopColor="#fff6d8" /><stop offset="0.45" stopColor="#ffbf5a" /><stop offset="1" stopColor="#d9662a" /></radialGradient>
      <radialGradient id="m-red" cx="0.32" cy="0.28" r="0.85"><stop offset="0" stopColor="#ffb39a" /><stop offset="0.55" stopColor="#b5523d" /><stop offset="1" stopColor="#4a1a20" /></radialGradient>
      <radialGradient id="m-fl"><stop offset="0" stopColor="#fff" /><stop offset="0.3" stopColor="#ffe9a8" stopOpacity="0.95" /><stop offset="1" stopColor="#ff7a2a" stopOpacity="0" /></radialGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#m-bg)" />
    {Array.from({ length: 110 }).map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={rand(i + 300) * 1920} r={1.2 + rand(i + 60) * 2.4} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(t * 1.3 + i))} />)}
    {children}
  </svg>
);
const sector = (r: number, a0: number, a1: number) => {
  const p = (a: number) => `${r * Math.cos(a)} ${r * Math.sin(a)}`;
  return `M0 0 L${p(a0)} A${r} ${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)} Z`;
};
const Craters: React.FC<{ r: number }> = ({ r }) => (
  <>{Array.from({ length: 20 }).map((_, i) => {
    const a = rand(i + 5) * 6.283, d = Math.sqrt(rand(i + 77)) * 0.84 * r, q = (0.035 + rand(i + 31) * 0.075) * r;
    return <g key={i} transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d})`}><circle r={q} fill="#4b444b" opacity={0.5} /><path d={`M${-q} 0 A${q} ${q} 0 0 0 ${q} 0`} stroke="#efe3d2" strokeWidth={q * 0.14} fill="none" opacity={0.55} /></g>;
  })}</>
);
// Planet with a wedge cut out: open 0..1, core = share of the radius.
export const Cut: React.FC<{ x: number; y: number; r: number; core: number; open: number; kind: 'earth' | 'mercury'; grow?: number }> = ({ x, y, r, core, open, kind, grow = 1 }) => {
  const h = open * 1.15 + 0.0001, mid = 0.35;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 1.05} fill={kind === 'earth' ? '#6cc4ff' : '#ffcf9a'} opacity={0.16} />
      <circle r={r} fill={`url(#${kind === 'earth' ? 'm-earth' : 'm-rock'})`} />
      {kind === 'earth' ? <path d={`M${-r * 0.75} ${-r * 0.3} Q${-r * 0.5} ${-r * 0.8} ${-r * 0.1} ${-r * 0.75} Q${r * 0.1} ${-r * 0.5} ${-r * 0.2} ${-r * 0.3} Q${-r * 0.35} ${r * 0.05} ${-r * 0.6} 0 Z M${-r * 0.5} ${r * 0.3} Q${-r * 0.1} ${r * 0.15} ${-r * 0.15} ${r * 0.55} Q${-r * 0.3} ${r * 0.85} ${-r * 0.45} ${r * 0.65} Z`} fill="#58b368" /> : <Craters r={r} />}
      {open > 0.02 ? <>
        <path d={sector(r, mid - h, mid + h)} fill={kind === 'earth' ? '#a8482c' : '#6b5a50'} stroke="#1a0f14" strokeWidth={6} strokeLinejoin="round" />
        <g transform={`scale(${grow})`}><path d={sector(r * core, mid - h, mid + h)} fill="#ffb04a" /><path d={sector(r * core, mid - h, mid + h)} fill="#fff1c4" opacity={0.35} transform="scale(0.62)" /></g>
      </> : null}
    </g>
  );
};
const Lab: React.FC<{ x: number; y: number; s?: number; c?: string; a?: 'start' | 'middle' | 'end'; o?: number; children: React.ReactNode }> = ({ x, y, s = 46, c = '#fff', a = 'middle', o = 1, children }) => (
  <text x={x} y={y} textAnchor={a} {...{ style: { ...T, fontSize: s } }} fill={c} opacity={o} stroke="#0a0710" strokeWidth={s * 0.2} paintOrder="stroke" strokeLinejoin="round">{children}</text>
);

const Hook: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1);
  return <AbsoluteFill><Sky t={t}><g transform={`translate(540 940) scale(${1 + t * 0.025}) translate(-540 -940)`}>
    <Cut x={540} y={940} r={400} core={0.85} open={0.35 + 0.65 * ramp(t, 0, 0.8)} kind="mercury" />
    {/* the missing rock: a dashed ghost shell */}
    <circle cx={540} cy={940} r={400 + 62 * ramp(t, b, b + 0.5)} fill="none" stroke={ACC} strokeWidth={8} strokeDasharray="34 26" strokeDashoffset={-t * 60} opacity={ramp(t, b, b + 0.4)} />
  </g></Sky><Title text={t < b ? 'Mercury is mostly METAL' : 'Where did its ROCK go?'} t={1} size={98} color={t < b ? '#fff' : ACC} /></AbsoluteFill>;
};
const CutS: React.FC<SceneProps> = ({ s }) => {
  const t = useT(), b = s(1), e = ramp(t, 0.1, 0.8), m = ramp(t, b, b + 0.7), g1 = ramp(t, 0.6, 1.8), g2 = ramp(t, b + 0.5, b + 1.9);
  return <AbsoluteFill><Sky t={t}>
    <Cut x={390} y={640} r={225} core={0.55} open={e} kind="earth" grow={0.2 + 0.8 * g1} />
    <g opacity={0.35 + 0.65 * m}><Cut x={390} y={1180} r={225} core={0.85} open={m} kind="mercury" grow={0.2 + 0.8 * g2} /></g>
    <Lab x={655} y={610} a="start" s={56}>Earth</Lab><Lab x={655} y={690} a="start" s={72} c="#ffcf7a" o={g1}>55%</Lab>
    <Lab x={655} y={1150} a="start" s={56} o={0.35 + 0.65 * m}>Mercury</Lab><Lab x={655} y={1250} a="start" s={100} c="#ffcf7a" o={g2}>85%</Lab>
    <Lab x={655} y={745} a="start" s={30} o={g1}>metal core, share</Lab><Lab x={655} y={783} a="start" s={30} o={g1}>of the radius</Lab>
    <Lab x={390} y={1455} s={28} o={0.8}>Drawn the same size to compare</Lab>
  </Sky><Title text="Cut them open" t={t} at={0.05} size={96} /></AbsoluteFill>;
};
const Crash: React.FC<SceneProps> = ({ dur }) => {
  const t = useT(), hit = dur * 0.63, k = ramp(t, dur * 0.2, hit), a = t - hit, bang = a > 0;
  const sh = bang && a < 0.7 ? Math.sin(t * 70) * 16 * (0.7 - a) : 0;
  const R = 330, r2 = bang ? R - 80 * Math.min(1, a / 0.7) : R;
  return <AbsoluteFill><Sky t={t}><g transform={`translate(${sh} ${sh * 0.6})`}>
    {bang ? Array.from({ length: 90 }).map((_, i) => {
      const an = -0.7 + (rand(i) - 0.5) * 4.2, v = 260 + rand(i + 9) * 720, d = 200 + v * Math.min(a, 3) * (1 - 0.12 * Math.min(a, 3)), q = 8 + rand(i + 21) * 26;
      return <g key={i} transform={`translate(${470 + Math.cos(an) * d} ${960 + Math.sin(an) * d}) rotate(${t * 160 * (rand(i) - 0.5) + i * 30})`}><path d={`M${-q} ${q * 0.3} L${-q * 0.3} ${-q} L${q} ${-q * 0.4} L${q * 0.6} ${q * 0.8} Z`} fill={i % 3 ? '#8d8177' : '#ff9a4a'} /></g>;
    }) : null}
    <g transform={`translate(470 960)`}><circle r={r2 * 1.05} fill="#ffcf9a" opacity={0.15} /><circle r={r2} fill="url(#m-rock)" /><Craters r={r2} />
      {bang ? <circle r={r2} fill="#ff7a2a" opacity={0.55 * (1 - ramp(a, 0, 1.6))} /> : null}</g>
    {!bang ? <g transform={`translate(${1230 - 535 * k} ${330 + 400 * k})`}><path d="M40 -60 L420 -330 L110 40 Z" fill="#ff9a4a" opacity={0.25} /><circle r={150} fill="url(#m-red)" /><circle cx={-40} cy={30} r={26} fill="#6b2a28" opacity={0.7} /><circle cx={50} cy={-40} r={18} fill="#6b2a28" opacity={0.7} /></g> : null}
    {bang ? <circle cx={650} cy={760} r={180 + 900 * Math.min(1, a / 0.5)} fill="url(#m-fl)" opacity={Math.max(0, 1 - a / 0.9)} /> : null}
    {!bang ? <Lab x={470} y={1375} s={44} o={ramp(t, 0.3, 0.7)}>Young Mercury</Lab> : <Lab x={470} y={1375} s={44} o={ramp(a, 0.7, 1.1)}>What was left</Lab>}
  </g></Sky><Title text={bang ? 'Rock blasted into space' : 'Once TWICE as heavy?'} t={bang ? a : t} at={0.05} size={92} color={bang ? ACC : '#fff'} />
    <div style={{ position: 'absolute', top: 440, left: 0, right: 0, textAlign: 'center', ...T, fontSize: 32, color: '#e8dccb' }}>One leading idea, not proven</div></AbsoluteFill>;
};
export const Probe: React.FC<{ x: number; y: number; rot?: number; k?: number }> = ({ x, y, rot = 0, k = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <rect x={-250} y={-30} width={150} height={60} rx={6} fill="#2c5fb8" stroke="#cfe0ff" strokeWidth={5} /><rect x={100} y={-30} width={150} height={60} rx={6} fill="#2c5fb8" stroke="#cfe0ff" strokeWidth={5} />
    <line x1={-200} x2={-200} y1={-30} y2={30} stroke="#cfe0ff" strokeWidth={4} /><line x1={-150} x2={-150} y1={-30} y2={30} stroke="#cfe0ff" strokeWidth={4} /><line x1={150} x2={150} y1={-30} y2={30} stroke="#cfe0ff" strokeWidth={4} /><line x1={200} x2={200} y1={-30} y2={30} stroke="#cfe0ff" strokeWidth={4} />
    <rect x={-100} y={-8} width={200} height={16} fill="#8a8f9c" /><rect x={-62} y={-60} width={124} height={120} rx={14} fill="#d9b25a" /><path d="M-95 -78 Q0 -120 95 -78 L80 -62 H-80 Z" fill="#f3f4f7" /><circle cy={10} r={24} fill="#1d1022" stroke="#fff" strokeWidth={5} />
  </g>
);
const Doubt: React.FC<SceneProps> = ({ s }) => {
  const t = useT(), b = s(1), c = s(2), q = ramp(t, c, c + 0.35);
  const El: React.FC<{ x: number; at: number; sym: string; name: string; col: string }> = ({ x, at, sym, name, col }) => {
    const o = ramp(t, at, at + 0.35), y = 980 - 20 * Math.sin(t * 2 + x);
    return <g opacity={o * (1 - q)}><circle cx={x} cy={y} r={96} fill="#120b18" stroke={col} strokeWidth={10} /><Lab x={x} y={y + 34} s={96} c={col}>{sym}</Lab><Lab x={x} y={y + 152} s={42}>{name}</Lab></g>;
  };
  return <AbsoluteFill><Sky t={t}>
    <g transform={`translate(540 ${2010})`}><circle r={790} fill="url(#m-rock)" /><Craters r={760} /></g>
    <g opacity={1 - q}><path d={`M${520 + 30 * t} 690 L300 1240 H780 Z`} fill="#8fe3ff" opacity={0.13 + 0.05 * Math.sin(t * 6)} /></g>
    <Probe x={440 + 30 * t} y={620} rot={-6 + 2 * Math.sin(t)} />
    <El x={350} at={b * 0.45} sym="S" name="sulfur" col="#ffe066" /><El x={730} at={b * 0.7} sym="K" name="potassium" col="#c9a2ff" />
    <Lab x={540} y={1080} s={330} c={ACC} o={q}>?</Lab>
  </Sky><Title text={t < b ? 'But a probe found THIS' : t < c ? 'A hot crash should boil them off' : 'Case still OPEN'} t={t} at={t < b ? 0.05 : t < c ? b : c} size={t < b || t >= c ? 96 : 84} color={t >= c ? ACC : '#fff'} />
    <div style={{ position: 'absolute', top: 440, left: 0, right: 0, textAlign: 'center', ...T, fontSize: 32, color: '#e8dccb', opacity: t < b ? 1 : 0 }}>NASA's MESSENGER</div></AbsoluteFill>;
};
export const Mercury: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Science Wonders" accent={ACC} bg="#06060f" hot={/metal|rock|eighty|five|percent|twice|heavy|blasted|sulfur|potassium|boiled|open/i}
    scenes={{ hook: Hook, cut: CutS, crash: Crash, doubt: Doubt }} />
);
