import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Nature & Wildlife World: fastest animals ranked 5 to 1, with a speed gauge. Original flat-vector animals.
const BG = '#1d2a14';
const ACC = '#ffd23f';

const Lines: React.FC<{ t: number; speed: number }> = ({ t, speed }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: 14 }).map((_, i) => {
      const x = 1080 - ((t * (300 + speed * 6) + rand(i) * 1400) % 1400);
      return <rect key={i} x={x} y={560 + rand(i + 7) * 640} width={120 + rand(i) * 160} height={8} rx={4} fill="#fff" opacity={0.12} />;
    })}
  </svg>
);

const Rank: React.FC<{ t: number; n: number }> = ({ t, n }) => {
  const o = ramp(t, 0, 0.3);
  return (
    <div style={{ position: 'absolute', top: 440, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: o }}>
      <div style={{ width: 140, height: 140, borderRadius: 70, background: ACC, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 90, color: BG, transform: `scale(${0.6 + 0.4 * o})` }}>{n}</div>
    </div>
  );
};

const Speed: React.FC<{ t: number; at: number; kmh: number; text: string; sub: string }> = ({ t, at, kmh, text, sub }) => {
  const k = ramp(t, at, at + 1);
  const ang = -200 + Math.min(1, kmh / 400) * 220 * k;
  return (
    <>
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: ramp(t, at - 0.2, at) }}>
        <path d="M 400 1330 A 140 140 0 1 1 680 1330" stroke="rgba(255,255,255,0.18)" strokeWidth={22} fill="none" strokeLinecap="round" />
        <line x1={540} y1={1330} x2={540 + Math.cos((ang * Math.PI) / 180) * 120} y2={1330 + Math.sin((ang * Math.PI) / 180) * 120}
          stroke={ACC} strokeWidth={12} strokeLinecap="round" />
        <circle cx={540} cy={1330} r={16} fill={ACC} />
      </svg>
      <div style={{ position: 'absolute', top: 1060, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
        fontSize: 96, color: '#fff', opacity: ramp(t, at, at + 0.4), WebkitTextStroke: '8px rgba(0,0,0,0.45)', paintOrder: 'stroke fill' }}>{text}</div>
      <div style={{ position: 'absolute', top: 1360, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800,
        fontSize: 40, color: '#e9f2d8', opacity: ramp(t, at, at + 0.4) }}>{sub}</div>
    </>
  );
};

const Body: React.FC<{ t: number; children: React.ReactNode }> = ({ t, children }) => {
  const o = ramp(t, 0.1, 0.5);
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute', opacity: o, transform: `translateX(${(1 - o) * -300}px) translateY(${Math.sin(t * 12) * 4}px)` }}>
      {children}
    </svg>
  );
};

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Lines t={t} speed={60} />
      <div style={{ position: 'absolute', top: 700, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
        fontSize: 250, color: ACC, opacity: ramp(t, 0.2, 0.6) }}>5 → 1</div>
      <Title t={t} text="FASTEST ANIMALS, RANKED" color="#fff" size={84} />
    </AbsoluteFill>
  );
};

const Pronghorn: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Lines t={t} speed={88} /><Rank t={t} n={5} />
      <Body t={t}>
        <ellipse cx={540} cy={820} rx={190} ry={80} fill="#c98a4b" />
        <ellipse cx={540} cy={860} rx={150} ry={40} fill="#f4e6d0" />
        {[400, 460, 620, 680].map((x, i) => <rect key={i} x={x} y={860} width={20} height={130} rx={10} fill="#a86e38" transform={`rotate(${Math.sin(t * 14 + i) * 25} ${x + 10} 870)`} />)}
        <ellipse cx={760} cy={740} rx={60} ry={42} fill="#c98a4b" />
        <path d="M 770 700 l -6 -70 l 20 30 M 790 700 l 10 -66 l 10 34" stroke="#2b1a0e" strokeWidth={10} fill="none" />
        <circle cx={785} cy={735} r={7} fill="#1b1b1b" />
      </Body>
      <Speed t={t} at={0.8} kmh={88} text="~90 KM/H" sub="pronghorn" />
      <Title t={t} text="PRONGHORN" color={ACC} size={100} />
    </AbsoluteFill>
  );
};

const Cheetah: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Lines t={t} speed={105} /><Rank t={t} n={4} />
      <Body t={t}>
        <path d="M 330 820 Q 540 720 740 800 L 760 860 Q 540 900 340 870 Z" fill="#f0b443" />
        {Array.from({ length: 16 }).map((_, i) => <circle key={i} cx={370 + (i % 8) * 50} cy={800 + Math.floor(i / 8) * 40} r={9} fill="#3a2a14" />)}
        <circle cx={790} cy={790} r={52} fill="#f0b443" /><circle cx={808} cy={780} r={7} fill="#1b1b1b" />
        <path d="M 330 830 Q 220 800 170 860" stroke="#f0b443" strokeWidth={18} fill="none" strokeLinecap="round" />
        {[380, 440, 640, 700].map((x, i) => <rect key={i} x={x} y={850} width={20} height={130} rx={10} fill="#d99a2f" transform={`rotate(${Math.sin(t * 16 + i) * 35} ${x + 10} 860)`} />)}
      </Body>
      <Speed t={t} at={0.8} kmh={105} text="100+ KM/H" sub="short sprint" />
      <Title t={t} text="CHEETAH" color={ACC} size={110} />
    </AbsoluteFill>
  );
};

const Bat: React.FC<SceneProps> = () => {
  const t = useT();
  const f = Math.sin(t * 18) * 30;
  return (
    <AbsoluteFill>
      <Lines t={t} speed={160} /><Rank t={t} n={3} />
      <Body t={t}>
        <path d={`M 540 800 Q 420 ${700 + f} 250 ${760 + f} Q 330 800 300 ${850 + f / 2} Q 420 830 540 860 Z`} fill="#4a3a5c" />
        <path d={`M 540 800 Q 660 ${700 + f} 830 ${760 + f} Q 750 800 780 ${850 + f / 2} Q 660 830 540 860 Z`} fill="#4a3a5c" />
        <ellipse cx={540} cy={830} rx={44} ry={60} fill="#6a5580" />
        <path d="M 515 785 l -10 -40 l 25 25 M 565 785 l 10 -40 l -25 25" fill="#6a5580" />
        <circle cx={525} cy={805} r={6} fill="#fff" /><circle cx={555} cy={805} r={6} fill="#fff" />
      </Body>
      <Speed t={t} at={0.9} kmh={160} text="160+ KM/H" sub="free-tailed bat, in flight" />
      <Title t={t} text="FREE-TAILED BAT" color={ACC} size={92} />
    </AbsoluteFill>
  );
};

const Falcon: React.FC<SceneProps> = () => {
  const t = useT();
  const y = 600 + ((t * 300) % 400);
  return (
    <AbsoluteFill>
      <Lines t={t} speed={390} /><Rank t={t} n={2} />
      <svg width={1080} height={1920} style={{ position: 'absolute', opacity: ramp(t, 0.1, 0.4) }}>
        <g transform={`translate(540 ${y}) rotate(60)`}>
          <path d="M -120 0 Q 0 -50 140 0 Q 0 40 -120 0 Z" fill="#5d6f86" />
          <path d="M -20 -10 L -160 -70 L -40 10 Z" fill="#475870" />
          <circle cx={120} cy={-4} r={26} fill="#2f3a48" /><circle cx={128} cy={-8} r={6} fill="#ffd23f" />
          <path d="M 140 0 l 26 6 l -26 6 Z" fill="#ffd23f" />
        </g>
      </svg>
      <Speed t={t} at={0.9} kmh={389} text="~390 KM/H" sub="peregrine falcon, diving" />
      <Title t={t} text="PEREGRINE FALCON" color={ACC} size={92} />
    </AbsoluteFill>
  );
};

const Mite: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const zoom = ramp(t, 0.2, 1.2);
  return (
    <AbsoluteFill>
      <Lines t={t} speed={400} /><Rank t={t} n={1} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <circle cx={540} cy={820} r={260 * zoom} fill="none" stroke="#fff" strokeWidth={10} opacity={0.6 * zoom} />
        <g transform={`translate(540 820) scale(${0.2 + 0.8 * zoom}) translate(-540 -820)`}>
          <ellipse cx={540} cy={820} rx={110} ry={80} fill="#e8463a" />
          {[-1, 1].map((d) => [0, 1, 2, 3].map((i) => (
            <path key={`${d}${i}`} d={`M ${540 + d * 80} ${780 + i * 26} q ${d * 70} ${-20 + Math.sin(t * 30 + i) * 20} ${d * 120} 20`}
              stroke="#b8261d" strokeWidth={10} fill="none" strokeLinecap="round" />
          )))}
          <circle cx={600} cy={790} r={8} fill="#1b1b1b" /><circle cx={620} cy={800} r={8} fill="#1b1b1b" />
        </g>
      </svg>
      <div style={{ position: 'absolute', top: 1110, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
        fontSize: 74, color: '#fff', opacity: ramp(t, 1, 1.4), WebkitTextStroke: '8px rgba(0,0,0,0.45)', paintOrder: 'stroke fill' }}>322 BODY LENGTHS / SEC</div>
      <div style={{ position: 'absolute', top: 1250, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800,
        fontSize: 46, color: ACC, opacity: ramp(t, s(1), s(1) + 0.4) }}>like a human at ~2,000 km/h</div>
      <Title t={t} text="A TINY MITE" color="#ff7a6b" size={110} />
    </AbsoluteFill>
  );
};

export const Fastest: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, pronghorn: Pronghorn, cheetah: Cheetah, bat: Bat, falcon: Falcon, mite: Mite }} accent={ACC}
    page="Nature & Wildlife World" hot={/\d|FASTEST|NUMBER|MITE|FALCON|CHEETAH|ONE|TWO|THREE|FOUR|FIVE|HUNDRED|THOUSAND/} bg={BG} />
);
