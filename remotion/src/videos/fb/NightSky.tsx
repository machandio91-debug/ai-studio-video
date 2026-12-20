import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Science Wonders: "Why is the night sky dark?" (Olbers' paradox). Original flat-vector look.
const BG = 'radial-gradient(ellipse at 50% 35%, #12204a 0%, #050816 70%)';
const GOLD = '#ffd66b';

const Stars: React.FC<{ n?: number; t: number; dim?: number }> = ({ n = 160, t, dim = 1 }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    {Array.from({ length: n }).map((_, i) => {
      const tw = 0.55 + 0.45 * Math.sin(t * (1 + rand(i + 7) * 3) + i);
      return <circle key={i} cx={rand(i) * 1080} cy={rand(i + 500) * 1920} r={1 + rand(i + 900) * 3.2}
        fill="#fff" opacity={tw * dim} />;
    })}
  </svg>
);

const Hook: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const q = ramp(t, s(1), s(1) + 0.4);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Stars t={t} n={260} />
      <Title t={t} text="BILLIONS OF TRILLIONS OF STARS" color={GOLD} size={78} />
      <div style={{ position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center', opacity: q,
        transform: `scale(${0.8 + 0.2 * q})`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 120, color: '#fff' }}>
        SO WHY<br />IS IT DARK?
      </div>
    </AbsoluteFill>
  );
};

const Time: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT();
  const p = t / dur;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Stars t={t} n={90} dim={0.5} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {/* Earth */}
        <circle cx={540} cy={1380} r={95} fill="#2f7de1" />
        <path d="M480 1330 q40 -20 70 10 q20 30 -20 50 q-40 10 -50 -60z M570 1400 q40 -10 50 30 q-20 30 -60 10z" fill="#46c37b" />
        {/* light pulses travelling from stars at different distances */}
        {Array.from({ length: 9 }).map((_, i) => {
          const ang = -Math.PI / 2 + (i - 4) * 0.28;
          const dist = 380 + i * 95;
          const sx = 540 + Math.cos(ang) * dist, sy = 1380 + Math.sin(ang) * dist;
          const speed = 0.9;
          const prog = Math.min(1, (p * speed * 1400) / dist);
          const arrived = prog >= 1;
          const lx = sx + (540 - sx) * prog, ly = sy + (1380 - sy) * prog;
          return (
            <g key={i}>
              <circle cx={sx} cy={sy} r={12} fill={GOLD} />
              <line x1={sx} y1={sy} x2={lx} y2={ly} stroke={GOLD} strokeWidth={5} strokeDasharray="14 12" opacity={0.85} />
              {!arrived && <circle cx={lx} cy={ly} r={9} fill="#fff" />}
            </g>
          );
        })}
      </svg>
      <Title t={t} text="13.8 BILLION YEARS" color={GOLD} at={s(1)} size={96} />
      <div style={{ position: 'absolute', top: 440, left: 0, right: 0, textAlign: 'center', opacity: ramp(t, s(1) + 1.2, s(1) + 1.6),
        fontFamily: 'Montserrat', fontWeight: 700, fontSize: 46, color: '#dfe7ff' }}>far light still on its way</div>
    </AbsoluteFill>
  );
};

const Stretch: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const p = ramp(t, 0.3, dur - 0.5);
  const wl = 60 + p * 260; // wavelength grows
  const hue = 220 - p * 220; // blue -> red
  const op = 1 - Math.max(0, p - 0.7) / 0.3 * 0.75;
  let d = 'M 40 960';
  for (let x = 40; x <= 1040; x += 6) d += ` L ${x} ${960 + Math.sin(((x - 40) / wl) * Math.PI * 2 - t * 4) * 90}`;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Stars t={t} n={70} dim={0.4} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <path d={d} fill="none" stroke={`hsl(${hue},90%,62%)`} strokeWidth={14} strokeLinecap="round" opacity={op} />
      </svg>
      <Title t={t} text="SPACE STRETCHES THE LIGHT" color="#ff8a6b" size={80} />
      <div style={{ position: 'absolute', top: 1200, left: 0, right: 0, textAlign: 'center', opacity: ramp(t, dur * 0.55, dur * 0.65),
        fontFamily: 'Montserrat', fontWeight: 800, fontSize: 52, color: '#ffb199' }}>until our eyes can't see it</div>
    </AbsoluteFill>
  );
};

const Poe: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const q = ramp(t, s(1), s(1) + 0.5);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <Stars t={t} n={200} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {/* open book + quill (no portrait) */}
        <g transform="translate(540 980)" opacity={0.95}>
          <path d="M-300 -40 q150 -60 300 0 v260 q-150 -60 -300 0z" fill="#f4ead2" />
          <path d="M300 -40 q-150 -60 -300 0 v260 q150 -60 300 0z" fill="#e9dcbc" />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-260} y1={10 + i * 38} x2={-50} y2={i * 38} stroke="#b9a984" strokeWidth={6} />)}
          <path d={`M 120 ${-260 - 20 * Math.sin(t * 3)} q 90 -40 130 -160 q -100 60 -150 140 z`} fill={GOLD} />
          <line x1={120} y1={-250} x2={70} y2={-120} stroke={GOLD} strokeWidth={6} />
        </g>
      </svg>
      <Title t={t} text="NOT A SCIENTIST..." color="#dfe7ff" size={80} />
      <div style={{ position: 'absolute', top: 1270, left: 0, right: 0, textAlign: 'center', opacity: q, fontFamily: 'Montserrat',
        fontWeight: 900, fontSize: 82, color: GOLD, lineHeight: 1.1 }}>EDGAR ALLAN POE<br /><span style={{ fontSize: 64, color: '#fff' }}>1848</span></div>
    </AbsoluteFill>
  );
};

export const NightSky: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, time: Time, stretch: Stretch, poe: Poe }} accent={GOLD} page="Science Wonders"
    hot={/\d|DARK|STARS|TIME|POE/} bg="#050816" />
);
