import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Science Wonders: fastest winds ladder, Earth -> Saturn -> Neptune -> WASP-127b. Streak speed grows with the real wind. Original flat vector.
const BG = '#0a0b22';
const ACC = '#ffd45e';
const CX = 540, CY = 900;

const Space: React.FC<{ t: number }> = ({ t }) => (
  <svg width={1080} height={1920} style={{ position: 'absolute' }}>
    <defs><radialGradient id="wd-bg"><stop offset="0" stopColor="#27306b" /><stop offset="1" stopColor={BG} /></radialGradient></defs>
    <rect width={1080} height={1920} fill={BG} /><circle cx={CX} cy={CY} r={900} fill="url(#wd-bg)" />
    {Array.from({ length: 90 }).map((_, i) => (
      <circle key={i} cx={rand(i) * 1080} cy={rand(i + 200) * 1920} r={1.5 + rand(i + 7) * 3} fill="#fff" opacity={0.35 + 0.4 * Math.sin(t * 2 + i) ** 2} />
    ))}
  </svg>
);

type PK = 'earth' | 'saturn' | 'neptune' | 'wasp';
const P: Record<PK, { base: string; bands: string[]; streak: string }> = {
  earth: { base: '#2b7fd4', bands: [], streak: '#ffffff' },
  saturn: { base: '#e6c27c', bands: ['#d3a95f', '#f1d79c', '#c9995280', '#efd08d', '#d8b06a'], streak: '#fff6dc' },
  neptune: { base: '#3565dc', bands: ['#2c55c4', '#4b7df0', '#2a4fb8', '#5a8cf6', '#2c55c4'], streak: '#dbe9ff' },
  wasp: { base: '#e8743c', bands: ['#c94f2a', '#f59a4d', '#ffc56b', '#f08a43', '#b8432a'], streak: '#fff3c4' },
};

// Planet with wind streaks racing across the disc. v = streak speed in px/s.
const Planet: React.FC<{ k: PK; t: number; v: number; r?: number; x?: number; y?: number }> = ({ k, t, v, r = 330, x = CX, y = CY }) => {
  const p = P[k], id = `wd-${k}-${Math.round(x)}-${Math.round(y)}`, u = r / 330;
  return (
    <g transform={`translate(${x} ${y}) scale(${u})`}>
      <defs>
        <clipPath id={id}><circle r={330} /></clipPath>
        <radialGradient id={`${id}s`} cx="0.35" cy="0.32" r="0.8"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient>
      </defs>
      <circle r={372} fill={p.base} opacity={0.16} /><circle r={350} fill={p.base} opacity={0.2} />
      {k === 'saturn' && <g transform="rotate(-14)"><path d="M -560 0 A 560 120 0 0 1 560 0" fill="none" stroke="#c9a871" strokeWidth={54} /><path d="M -470 0 A 470 92 0 0 1 470 0" fill="none" stroke="#ecd6a5" strokeWidth={26} /></g>}
      <g clipPath={`url(#${id})`}>
        <circle r={330} fill={p.base} />
        {p.bands.map((c, i) => <rect key={i} x={-340} y={-260 + i * 112} width={680} height={70} fill={c} />)}
        {k === 'earth' && [0, 1].map((n) => {
          const ox = ((t * 26) % 900) - n * 900;
          return <g key={n} transform={`translate(${ox} 0)`} fill="#4fb364">
            <path d="M -300 -190 Q -190 -260 -110 -190 Q -60 -120 -150 -60 Q -190 0 -240 -60 Q -320 -100 -300 -190 Z" />
            <path d="M -150 20 Q -60 0 -50 90 Q -80 210 -130 230 Q -170 130 -150 20 Z" />
            <path d="M 90 -200 Q 260 -260 380 -170 Q 420 -60 300 -40 Q 250 60 200 160 Q 130 90 120 -10 Q 40 -90 90 -200 Z" />
          </g>;
        })}
        {k === 'neptune' && <ellipse cx={90} cy={60} rx={92} ry={46} fill="#1d3a94" />}
        {Array.from({ length: 30 }).map((_, i) => {
          const yy = -300 + (i / 29) * 600, mid = 1 - Math.abs(yy) / 420;
          const w = (k === 'earth' ? 60 : 110) + rand(i) * 150 + v / 14;
          const px = ((rand(i + 40) * 1100 + t * v * (0.55 + 0.6 * mid)) % 1100) - 550;
          return <rect key={i} x={px - w / 2} y={yy} width={w} height={5 + rand(i + 5) * 7} rx={6} fill={p.streak} opacity={0.3 + 0.45 * rand(i + 9)} />;
        })}
        {k === 'earth' && <g transform={`translate(-70 90) rotate(${-t * 220})`}>
          <circle r={92} fill="#fff" opacity={0.28} />
          {[0, 1, 2, 3, 4, 5].map((a) => <path key={a} transform={`rotate(${a * 60})`} d="M 20 -26 Q 70 -34 104 6 Q 116 26 112 48 Q 92 8 44 10 Q 20 8 20 -26 Z" fill="#fff" opacity={0.9} />)}
          <circle r={50} fill="#fff" /><circle r={13} fill="#1d5fa8" />
        </g>}
        <circle r={332} fill={`url(#${id}s)`} />
      </g>
      {k === 'saturn' && <g transform="rotate(-14)"><path d="M -560 0 A 560 120 0 0 0 560 0" fill="none" stroke="#c9a871" strokeWidth={54} /><path d="M -470 0 A 470 92 0 0 0 470 0" fill="none" stroke="#ecd6a5" strokeWidth={26} /></g>}
    </g>
  );
};

const Badge: React.FC<{ t: number; text: string }> = ({ t, text }) => (
  <div style={{ position: 'absolute', top: 430, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: ramp(t, 0, 0.3) }}>
    <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 42, color: BG, background: ACC, padding: '10px 34px', borderRadius: 60 }}>{text}</div>
  </div>
);
const Num: React.FC<{ t: number; v: number; pre?: string; post?: string }> = ({ t, v, pre = '', post = '' }) => (
  <div style={{ position: 'absolute', top: 1290, left: 30, right: 30, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 120, color: '#fff',
    opacity: ramp(t, 0.3, 0.6), WebkitTextStroke: '12px rgba(0,0,0,0.55)', paintOrder: 'stroke fill', fontVariantNumeric: 'tabular-nums' }}>
    {pre}{Math.round(v).toLocaleString('en-US')}{post}<span style={{ fontSize: 60 }}> km/h</span>
  </div>
);

const mk = (k: PK, name: string, badge: string, from: number, to: number, speed: number, pre = '', post = ''): React.FC<SceneProps> =>
  function Wind() {
    const t = useT();
    const d = from + (to - from) * ramp(t, 0.4, 1.8), pop = ramp(t, 0, 0.45);
    return (
      <AbsoluteFill><Space t={t} />
        <svg width={1080} height={1920} style={{ position: 'absolute' }}><g opacity={pop}><Planet k={k} t={t} v={speed} r={(k === 'saturn' ? 255 : 320) * (0.75 + 0.25 * pop)} /></g></svg>
        <Badge t={t} text={badge} /><Num t={t} v={d} pre={t > 1.8 ? pre : ''} post={t > 1.8 ? post : ''} /><Title t={t} text={name} color={ACC} size={128} />
      </AbsoluteFill>
    );
  };

const Hook: React.FC<SceneProps> = () => {
  const t = useT() + 0.3;
  return (
    <AbsoluteFill><Space t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <Planet k="earth" t={t} v={260} r={150} x={270} y={650} /><Planet k="saturn" t={t} v={600} r={130} x={770} y={770} />
        <Planet k="neptune" t={t} v={800} r={170} x={270} y={1090} /><Planet k="wasp" t={t} v={2000} r={200} x={760} y={1190} />
      </svg>
      <Title t={t} text="WHO HAS THE FASTEST WINDS?" size={96} />
    </AbsoluteFill>
  );
};

const Wasp: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const d = 2000 + 31000 * ramp(t, 0.6, 4), z = 1 + 0.06 * Math.sin(t * 1.3), e = ramp(t, s(1), s(1) + 0.4);
  return (
    <AbsoluteFill><Space t={t} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        <g transform={`translate(${Math.sin(t * 34) * 2.5} 0)`}><Planet k="wasp" t={t} v={2600} r={345 * z * (0.7 + 0.3 * ramp(t, 0, 0.6))} y={905} /></g>
        {Array.from({ length: 16 }).map((_, i) => {
          const x = ((rand(i) * 1500 + t * 2400) % 1700) - 300;
          return <rect key={i} x={x} y={780 + i * 17} width={220 + rand(i + 3) * 160} height={7} rx={4} fill="#fff3c4" opacity={0.5} />;
        })}
      </svg>
      <Badge t={t} text="~520 LIGHT-YEARS AWAY" /><Num t={t} v={d} pre={t > 4 ? '~' : ''} />
      <div style={{ position: 'absolute', top: 1425, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 56, color: ACC, opacity: e }}>9 km every second</div>
      <Title t={t} text="WASP-127b" color={ACC} size={128} />
    </AbsoluteFill>
  );
};

const Earth = mk('earth', 'EARTH', 'STRONGEST GUST (NOT A TORNADO)', 0, 408, 330);
const Saturn = mk('saturn', 'SATURN', 'NEAR THE EQUATOR', 408, 1800, 760, '~');
const Neptune = mk('neptune', 'NEPTUNE', 'WINDIEST IN OUR SOLAR SYSTEM', 1800, 2000, 1050, '', '+');
export const Winds: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, earth: Earth, saturn: Saturn, neptune: Neptune, wasp: Wasp }} accent={ACC}
    page="Science Wonders" hot={/\d|FASTEST|WINDS|HUNDRED|THOUSAND|EARTH|SATURN|NEPTUNE|JET|NINE|SECOND/} bg={BG} />
);
