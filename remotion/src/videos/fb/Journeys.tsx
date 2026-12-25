import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Nature & Wildlife World: longest animal journeys, each drawn as its share of a lap around the Earth (40,075 km). Original flat vector.
const BG = '#123a5c';
const ACC = '#ffcf4d';
const LAP = 40075;
const CX = 540, CY = 930;

const Sky: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <defs><linearGradient id="jn-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f2f55" /><stop offset="0.55" stopColor="#23709c" /><stop offset="1" stopColor="#0f3350" /></linearGradient></defs>
    <rect width={1080} height={1920} fill="url(#jn-sky)" />
    {Array.from({ length: 9 }).map((_, i) => {
      const x = ((rand(i) * 1400 + t * (14 + rand(i + 3) * 24)) % 1400) - 160, y = 420 + rand(i + 20) * 1300;
      return <g key={i} transform={`translate(${x} ${y}) scale(${0.7 + rand(i + 5)})`} fill="#fff" opacity={0.1}><ellipse rx={90} ry={22} /><circle cx={-24} cy={-16} r={28} /><circle cx={22} cy={-20} r={34} /></g>;
    })}
  </svg>
);

const Globe: React.FC<{ t: number }> = ({ t }) => (
  <g transform={`translate(${CX} ${CY})`}>
    <defs><clipPath id="jn-g"><circle r={215} /></clipPath>
      <radialGradient id="jn-sh" cx="0.35" cy="0.3" r="0.85"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#001830" stopOpacity={0.55} /></radialGradient></defs>
    <circle r={240} fill="#8fd6ff" opacity={0.18} />
    <g clipPath="url(#jn-g)"><circle r={215} fill="#2f8fdc" />
      {[0, 1].map((n) => (
        <g key={n} transform={`translate(${((t * 30) % 640) - n * 640} 0) scale(0.7)`} fill="#58b766">
          <path d="M -300 -190 Q -190 -260 -110 -190 Q -60 -120 -150 -60 Q -190 0 -240 -60 Q -320 -100 -300 -190 Z" />
          <path d="M -150 20 Q -60 0 -50 90 Q -80 210 -130 230 Q -170 130 -150 20 Z" />
          <path d="M 90 -200 Q 260 -260 380 -170 Q 420 -60 300 -40 Q 250 60 200 160 Q 130 90 120 -10 Q 40 -90 90 -200 Z" />
        </g>
      ))}
      <ellipse cy={-212} rx={120} ry={26} fill="#f4fbff" /><ellipse cy={212} rx={140} ry={30} fill="#f4fbff" />
      <circle r={216} fill="url(#jn-sh)" />
    </g>
  </g>
);

const Monarch: React.FC<{ t: number }> = ({ t }) => {
  const f = 0.35 + 0.65 * Math.abs(Math.sin(t * 8));
  return <g>
    {[-1, 1].map((d) => (
      <g key={d} transform={`scale(${d * f} 1)`}>
        <path d="M 4 -10 Q 60 -120 140 -96 Q 160 -30 60 8 Z" fill="#f58a1f" stroke="#1d1410" strokeWidth={10} strokeLinejoin="round" />
        <path d="M 4 4 Q 90 0 104 60 Q 70 110 14 40 Z" fill="#ffa53a" stroke="#1d1410" strokeWidth={10} strokeLinejoin="round" />
        <path d="M 10 -8 L 118 -76 M 14 0 L 110 -34 M 12 12 L 84 66" stroke="#1d1410" strokeWidth={6} />
        {[[136, -84], [140, -58], [120, -32], [98, 62], [80, 82]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#fff" />)}
      </g>
    ))}
    <rect x={-9} y={-40} width={18} height={90} rx={9} fill="#1d1410" /><circle cy={-46} r={13} fill="#1d1410" />
    <path d="M -4 -56 Q -18 -90 -34 -96 M 4 -56 Q 18 -90 34 -96" stroke="#1d1410" strokeWidth={4} fill="none" />
  </g>;
};
const Bird: React.FC<{ t: number; tern?: boolean }> = ({ t, tern = false }) => {
  const f = Math.sin(t * (tern ? 9 : 7)) * 46;
  const body = tern ? '#f3f6fa' : '#b9763f', wing = tern ? '#cdd8e4' : '#8a5a34', tip = tern ? '#6e7c8c' : '#5b3a20';
  return <g>
    <path d={`M 20 -10 Q 0 ${-90 + f} -70 ${-150 + f * 1.6} Q -60 ${-60 + f * 0.5} -50 -4 Z`} fill={tip} />
    {tern ? <path d="M -90 -4 L -190 -34 L -130 2 L -186 30 L -80 14 Z" fill="#dfe7f0" /> : <path d="M -90 -6 L -140 -14 L -136 14 L -80 14 Z" fill="#8a5a34" />}
    <path d="M -110 0 Q -30 -46 60 -30 Q 110 -20 104 4 Q 60 40 -20 34 Q -80 26 -110 0 Z" fill={body} />
    {tern && <path d="M 58 -31 Q 100 -34 112 -8 Q 86 -14 56 -14 Z" fill="#1c222b" />}
    <circle cx={86} cy={tern ? -6 : -8} r={5} fill={tern ? '#fff' : '#111'} />
    {tern ? <path d="M 104 -8 L 146 2 L 102 8 Z" fill="#e5392f" /> : <path d="M 100 -8 L 190 -16 L 102 4 Z" fill="#3d2a1c" />}
    <path d={`M 34 -14 Q 20 ${-100 + f} -40 ${-180 + f * 2} Q -50 ${-80 + f} -40 0 Z`} fill={wing} />
    {!tern && [0, 1, 2, 3].map((i) => <circle key={i} cx={-30 + i * 24} cy={6} r={4} fill="#8a5a34" />)}
  </g>;
};
const Whale: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.sin(t * 3.2) * 18;
  return <g>
    <path d={`M -170 4 L -240 ${-44 + f} L -212 ${4 + f} L -240 ${46 + f} Z`} fill="#56646f" />
    <path d="M -180 0 Q -60 -76 90 -56 Q 180 -44 196 6 Q 180 44 80 50 Q -70 56 -180 0 Z" fill="#74848f" />
    <path d="M 70 48 Q 150 50 194 8 Q 130 22 60 24 Z" fill="#a9b6bf" />
    <circle cx={128} cy={2} r={7} fill="#111" /><path d="M 40 36 Q 30 84 -14 96 Q 0 60 10 38 Z" fill="#56646f" />
    {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={-90 + rand(i) * 230} cy={-34 + rand(i + 9) * 44} r={4 + rand(i + 2) * 7} fill="#cdd6dc" opacity={0.7} />)}
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={-110 + i * 26} cy={-34 - i * 4} r={8} fill="#66757f" />)}
  </g>;
};

// Path that winds around the globe; every full lap sits a little further out.
const pt = (km: number, turn: number) => {
  const laps = km / LAP, a = -Math.PI / 2 - (turn ? 1.9 : 0) + laps * Math.PI * 2, r = 262 + laps * turn;
  return [CX + Math.cos(a) * r, CY + Math.sin(a) * r, (a * 180) / Math.PI + 90];
};
const Trail: React.FC<{ km: number; turn: number }> = ({ km, turn }) => {
  const n = Math.max(2, Math.ceil(km / 400));
  const d = Array.from({ length: n + 1 }).map((_, i) => { const [x, y] = pt((km * i) / n, turn); return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ');
  const [sx, sy] = pt(0, turn);
  return <g><circle cx={CX} cy={CY} r={262} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="6 18" opacity={0.45} />
    <path d={d} fill="none" stroke={ACC} strokeWidth={17} strokeLinecap="round" strokeLinejoin="round" /><circle cx={sx} cy={sy} r={17} fill="#fff" stroke="#123a5c" strokeWidth={6} /></g>;
};
const Rider: React.FC<{ km: number; turn: number; k: number; children: React.ReactNode }> = ({ km, turn, k, children }) => {
  const [x, y, a] = pt(km, turn);
  return <g transform={`translate(${x} ${y}) rotate(${a}) translate(0 -46) scale(${k})`}>{children}</g>;
};

const Badge: React.FC<{ t: number; text: string }> = ({ t, text }) => (
  <div style={{ position: 'absolute', top: 430, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: ramp(t, 0, 0.3) }}>
    <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: '#12304c', background: ACC, padding: '10px 34px', borderRadius: 60 }}>{text}</div>
  </div>
);
const Num: React.FC<{ t: number; v: number; pre?: string; sub: string; subAt?: number }> = ({ t, v, pre = '', sub, subAt = 1.6 }) => (
  <div style={{ position: 'absolute', top: 1310, left: 20, right: 20, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 112, color: '#fff', lineHeight: 1,
    opacity: ramp(t, 0.2, 0.5), WebkitTextStroke: '12px rgba(0,20,40,0.6)', paintOrder: 'stroke fill', fontVariantNumeric: 'tabular-nums' }}>
    {pre}{Math.round(v).toLocaleString('en-US')} km<div style={{ fontSize: 46, color: ACC, marginTop: 10, opacity: ramp(t, subAt, subAt + 0.4) }}>{sub}</div>
  </div>
);

const Hook: React.FC<SceneProps> = () => {
  const t = useT() + 0.3;
  const go = (o: number) => ((t * 5200 + o * LAP) % LAP);
  return (
    <AbsoluteFill><Sky t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}><Globe t={t * 2} />
        <circle cx={CX} cy={CY} r={262} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="6 18" opacity={0.6} strokeDashoffset={-t * 60} />
        <Rider km={go(0.02)} turn={0} k={0.95}><Monarch t={t} /></Rider><Rider km={go(0.27)} turn={0} k={0.95}><Bird t={t} /></Rider>
        <Rider km={go(0.52)} turn={0} k={0.8}><Whale t={t} /></Rider><Rider km={go(0.77)} turn={0} k={0.95}><Bird t={t + 0.4} tern /></Rider>
      </svg>
      <Title t={t} text="LONGEST ANIMAL JOURNEYS" size={92} />
    </AbsoluteFill>
  );
};
const mk = (A: React.FC<{ t: number }>, name: string, badge: string, km: number, k: number, sub: string, pre = '', size = 92): React.FC<SceneProps> =>
  function Trip({ dur }) {
    const t = useT();
    const d = km * ramp(t, 0.4, Math.min(3.4, dur - 1.5));
    return (
      <AbsoluteFill><Sky t={t} /><svg width={1080} height={1920} style={{ position: 'absolute' }}><Globe t={t} /><Trail km={d} turn={0} /><Rider km={d} turn={0} k={k}><A t={t} /></Rider></svg>
        <Badge t={t} text={badge} /><Num t={t} v={d} pre={pre} sub={sub} /><Title t={t} text={name} color="#fff" size={size} /></AbsoluteFill>
    );
  };
const Tern: React.FC<React.PropsWithChildren<{ t: number }>> = ({ t }) => <Bird t={t} tern />;
const TernScene: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const d = 96000 * ramp(t, 0.8, s(2) + 0.8);
  return (
    <AbsoluteFill><Sky t={t} /><svg width={1080} height={1920} style={{ position: 'absolute' }}><Globe t={t} /><Trail km={d} turn={34} /><Rider km={d} turn={34} k={1}><Tern t={t} /></Rider></svg>
      <Badge t={t} text="THE CHAMPION" /><Num t={t} v={d} sub="2× around the Earth, and more" subAt={s(2)} /><Title t={t} text="ARCTIC TERN" color="#fff" size={118} /></AbsoluteFill>
  );
};
const MonarchS = mk(Monarch, 'MONARCH BUTTERFLY', 'ONE WAY', 4800, 1.05, 'to Mexico', 'up to ', 88);
const GodwitS = mk((p) => <Bird {...p} />, 'BAR-TAILED GODWIT', 'NONSTOP RECORD', 13560, 1.05, '11 days, Alaska to Tasmania', '', 92);
const WhaleS = mk(Whale, 'GRAY WHALE', 'THERE AND BACK', 22500, 0.95, 'one tagged whale', '~', 118);
export const Journeys: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, monarch: MonarchS, godwit: GodwitS, whale: WhaleS, tern: TernScene }} accent={ACC}
    page="Nature & Wildlife World" hot={/\d|LONGEST|CHAMPION|HUNDRED|THOUSAND|MONARCH|GODWIT|WHALE|TERN|TWICE|WITHOUT/} bg={BG} />
);
