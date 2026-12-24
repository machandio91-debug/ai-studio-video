import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Nature & Wildlife World: deepest air-breathing divers, one per group, with a depth ruler that keeps falling. Original flat vector.
const BG = '#04263f';
const ACC = '#5ff0d0';
const MAX = 3000;
const mix = (a: number[], b: number[], k: number) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * k)).join(',')})`;
const rulerY = (m: number) => 640 + (m / MAX) * 760;

// Sea: colour gets darker with depth; bubbles rise; particles stream up while diving; ruler on the left.
const Sea: React.FC<{ t: number; depth: number; from: number }> = ({ t, depth, from }) => {
  const k = Math.min(1, depth / 1600);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      <defs><linearGradient id="dv-sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={mix([44, 160, 214], [6, 22, 52], k)} /><stop offset="1" stopColor={mix([10, 84, 140], [2, 6, 20], k)} />
      </linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#dv-sea)" />
      {k < 0.6 && [0, 1, 2, 3].map((i) => (
        <path key={i} d={`M ${200 + i * 230 + Math.sin(t + i) * 20} 0 L ${100 + i * 230} 1200 L ${240 + i * 230} 1200 Z`} fill="#fff" opacity={0.08 * (1 - k / 0.6)} />
      ))}
      {Array.from({ length: 46 }).map((_, i) => {
        const y = 1920 - ((rand(i) * 1920 + t * (120 + rand(i + 9) * 260)) % 1960);
        return <circle key={i} cx={rand(i + 60) * 1080} cy={y} r={2 + rand(i + 4) * 7} fill={k > 0.8 && i % 4 === 0 ? ACC : '#fff'} opacity={0.12 + 0.2 * rand(i + 2)} />;
      })}
      <line x1={120} y1={640} x2={120} y2={1400} stroke="#fff" strokeWidth={6} opacity={0.5} />
      {[0, 1000, 2000, 3000].map((m) => (
        <g key={m} opacity={0.75}>
          <line x1={102} y1={rulerY(m)} x2={138} y2={rulerY(m)} stroke="#fff" strokeWidth={6} />
          <text x={150} y={rulerY(m) + 10} fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#fff">{m === 0 ? '0' : `${m / 1000} km`}</text>
        </g>
      ))}
      <line x1={120} y1={640} x2={120} y2={rulerY(depth)} stroke={ACC} strokeWidth={12} strokeLinecap="round" />
      <circle cx={120} cy={rulerY(depth)} r={20} fill={ACC} />
      {from > 0 && <circle cx={120} cy={rulerY(from)} r={10} fill="#fff" />}
    </svg>
  );
};

const Animal: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const o = ramp(t, 0, 0.5);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      <g opacity={o} transform={`translate(620 ${900 - (1 - o) * 260 + Math.sin(t * 2.2) * 16}) scale(1.25) rotate(${18 + Math.sin(t * 1.6) * 3})`}>{children}</g>
    </svg>
  );
};

const Penguin: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.sin(t * 7) * 16;
  return (
    <g>
      <ellipse rx={150} ry={66} fill="#1d2536" /><path d="M -120 20 Q 10 78 135 14 Q 20 40 -120 20 Z" fill="#fff" />
      <ellipse cx={10} cy={26} rx={118} ry={36} fill="#f7f7f2" />
      <circle cx={158} cy={-6} r={46} fill="#1d2536" /><ellipse cx={138} cy={18} rx={22} ry={14} fill="#ffb52e" />
      <path d="M 196 -8 L 244 6 L 196 12 Z" fill="#2b2b33" /><path d="M 200 6 L 236 8 L 200 12 Z" fill="#ff8a3c" />
      <circle cx={172} cy={-14} r={7} fill="#fff" /><circle cx={174} cy={-14} r={4} fill="#111" />
      <path d={`M 40 -8 Q -20 ${-70 + f} -90 ${-60 + f * 2} Q -40 0 20 14 Z`} fill="#2c3850" />
      <path d="M -145 -6 L -200 -30 L -186 0 L -204 26 L -140 16 Z" fill="#3a3f4d" />
    </g>
  );
};
const Turtle: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.sin(t * 4) * 22;
  return (
    <g>
      <path d={`M 80 10 Q 60 ${120 + f} -40 ${170 + f} Q -30 80 10 20 Z`} fill="#33485c" />
      <path d="M -140 0 L -210 40 L -170 -6 Z" fill="#33485c" />
      <path d="M -170 6 Q -60 -110 110 -50 Q 160 -10 120 34 Q -30 70 -170 6 Z" fill="#223446" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-150 + i * 8} ${-2 - i * 2} Q ${-40} ${-86 + i * 28} ${116} ${-36 + i * 18}`} stroke="#4e6a84" strokeWidth={6} fill="none" />)}
      {Array.from({ length: 14 }).map((_, i) => <circle key={i} cx={-110 + rand(i) * 200} cy={-40 + rand(i + 5) * 60} r={4} fill="#a9c2d6" opacity={0.7} />)}
      <ellipse cx={164} cy={-8} rx={48} ry={34} fill="#33485c" /><circle cx={182} cy={-16} r={8} fill="#fff" /><circle cx={184} cy={-16} r={5} fill="#111" />
      <path d={`M 90 -20 Q 60 ${-120 - f} -30 ${-150 - f} Q 0 -70 40 -30 Z`} fill="#3c556c" />
    </g>
  );
};
const Seal: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.sin(t * 5) * 18;
  return (
    <g>
      <path d={`M -190 0 L -268 ${-34 + f} L -236 ${4 + f / 2} L -262 ${44 + f} Z`} fill="#6d5a4d" />
      <path d="M -200 0 Q -80 -96 90 -70 Q 190 -60 206 -6 Q 190 50 90 62 Q -80 80 -200 0 Z" fill="#8a7466" />
      <path d="M -120 24 Q 20 76 160 34 Q 60 50 -120 24 Z" fill="#b39d8c" />
      <path d="M 180 -46 Q 246 -52 250 -8 Q 250 24 226 26 Q 200 24 188 12 Z" fill="#7a6557" />
      <circle cx={168} cy={-28} r={10} fill="#111" /><circle cx={171} cy={-31} r={3} fill="#fff" />
      <path d={`M 70 40 Q 60 ${100 + f} 0 ${126 + f} Q 6 70 30 44 Z`} fill="#6d5a4d" />
    </g>
  );
};
const Whale: React.FC<{ t: number }> = ({ t }) => {
  const f = Math.sin(t * 3) * 22;
  return (
    <g transform="translate(36 0) scale(0.98)">
      <path d={`M -220 0 L -300 ${-50 + f} L -268 ${2 + f} L -300 ${50 + f} Z`} fill="#5c6b80" />
      <path d="M -230 0 Q -90 -92 90 -76 Q 190 -66 214 -22 L 262 -4 Q 268 10 250 14 L 200 26 Q 80 78 -90 56 Z" fill="#7d8ea6" />
      <path d="M 90 -76 Q 190 -66 214 -22 L 262 -4 Q 268 10 250 14 L 170 16 Q 110 -20 90 -76 Z" fill="#dfe6ee" />
      <path d="M -96 -48 L -112 -104 L -30 -58 Z" fill="#5c6b80" />
      <path d="M 256 6 L 190 12" stroke="#3b4759" strokeWidth={5} /><circle cx={158} cy={-10} r={8} fill="#111" />
      <path d="M 60 40 Q 50 84 6 96 Q 16 62 30 42 Z" fill="#5c6b80" />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${-140 + i * 50} ${-24 + (i % 2) * 20} l 46 -18`} stroke="#c9d4e2" strokeWidth={4} opacity={0.7} />)}
    </g>
  );
};

const Badge: React.FC<{ t: number; text: string }> = ({ t, text }) => (
  <div style={{ position: 'absolute', top: 440, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: ramp(t, 0, 0.3) }}>
    <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 50, color: BG, background: ACC, padding: '12px 38px', borderRadius: 60 }}>{text}</div>
  </div>
);
const Num: React.FC<{ t: number; v: number; at: number; pre?: string }> = ({ t, v, at, pre = '' }) => (
  <div style={{ position: 'absolute', top: 1220, left: 250, right: 60, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 120,
    color: '#fff', opacity: ramp(t, at, at + 0.3), WebkitTextStroke: '10px rgba(0,0,0,0.45)', paintOrder: 'stroke fill' }}>
    {pre}{Math.round(v).toLocaleString('en-US')} m
  </div>
);

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Sea t={t * 2} depth={ramp(t, 0.2, 2.6) * 3000 * 0.5} from={0} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <g transform={`translate(${400 + t * 20} ${640 + t * 60}) scale(0.6) rotate(24)`}><Penguin t={t} /></g>
        <g transform={`translate(${780 + t * 14} ${800 + t * 60}) scale(0.62) rotate(24)`}><Turtle t={t} /></g>
        <g transform={`translate(${440 + t * 20} ${980 + t * 60}) scale(0.66) rotate(24)`}><Seal t={t} /></g>
        <g transform={`translate(${780 + t * 14} ${1230 + t * 50}) scale(0.6) rotate(24)`}><Whale t={t} /></g>
      </svg>
      <Title t={t + 0.3} text="DEEPEST DIVERS THAT BREATHE AIR" size={84} />
    </AbsoluteFill>
  );
};

const mk = (A: React.FC<{ t: number }>, name: string, badge: string, from: number, to: number, pre = '', size = 92): React.FC<SceneProps> =>
  function Dive() {
    const t = useT();
    const d = from + (to - from) * ramp(t, 0.4, 2.4);
    return (
      <AbsoluteFill>
        <Sea t={t} depth={d} from={from} /><Animal t={t}><A t={t} /></Animal>
        <Badge t={t} text={badge} /><Num t={t} v={d} at={0.4} pre={t > 2.4 ? pre : ''} />
        <Title t={t} text={name} color={ACC} size={size} />
      </AbsoluteFill>
    );
  };

const WhaleScene: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const d = 2000 + 992 * ramp(t, 0.4, 3);
  return (
    <AbsoluteFill>
      <Sea t={t} depth={d} from={2000} /><Animal t={t}><Whale t={t} /></Animal>
      <Badge t={t} text="THE CHAMPION" /><Num t={t} v={d} at={0.4} />
      <div style={{ position: 'absolute', top: 1370, left: 250, right: 60, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 48,
        color: '#ffd76a', opacity: ramp(t, s(1), s(1) + 0.4) }}>longest dive: 3 h 42 min</div>
      <Title t={t} text="CUVIER'S BEAKED WHALE" color={ACC} size={88} />
    </AbsoluteFill>
  );
};

export const Divers: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, penguin: mkPenguin, turtle: mkTurtle, seal: mkSeal, whale: WhaleScene }} accent={ACC}
    page="Nature & Wildlife World" hot={/\d|DEEPEST|CHAMPION|HUNDRED|THOUSAND|PENGUIN|TURTLE|SEAL|WHALE|HOURS/} bg={BG} />
);
const mkPenguin = mk(Penguin, 'EMPEROR PENGUIN', 'DEEPEST BIRD', 0, 564);
const mkTurtle = mk(Turtle, 'LEATHERBACK TURTLE', 'DEEPEST REPTILE', 564, 1344, '', 84);
const mkSeal = mk(Seal, 'ELEPHANT SEAL', 'DEEPEST SEAL', 1344, 2000, '~');
