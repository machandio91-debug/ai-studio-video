import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';

// Water drop, tip up, about 2.6r tall, centred on its round part.
const drop = (x: number, y: number, r: number) => `M${x},${y - r * 1.75} C${x + r * 0.35},${y - r * 1.05} ${x + r},${y - r * 0.55} ${x + r},${y} a${r},${r} 0 0,1 ${-2 * r},0 C${x - r},${y - r * 0.55} ${x - r * 0.35},${y - r * 1.05} ${x},${y - r * 1.75} z`;

// Front view head with a sweatband. open 0..1 = mouth.
const Head: React.FC<{ x: number; y: number; k: number; open?: number }> = ({ x, y, k, open = 0 }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <G d={circle(0, 0, 150)} w={12} fill="#000" />
    <G d="M-141,-52 Q0,-92 141,-52 M-146,-14 Q0,-54 146,-14" w={8} />
    <G d="M-82,28 q22,-20 44,0 M38,28 q22,-20 44,0" w={9} />
    <G d={open > 0.05 ? `M-24,88 a24,${8 + open * 18} 0 1,0 48,0 a24,${8 + open * 18} 0 1,0 -48,0` : 'M-28,90 q28,14 56,0'} w={9} />
  </g>
);

const Sweat: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {Array.from({ length: 10 }, (_, i) => {
      const u = (t * 0.75 + i * 0.37) % 1, side = i % 2 ? 1 : -1, x = 540 + side * (170 + (i % 5) * 26 + u * 90), y = 450 + (i % 3) * 60 + u * u * 520;
      return <G key={i} d={drop(x, y, 15)} w={5} o={(1 - u) * 0.9} />;
    })}
  </g>
);

// One huge sweat drop, asked "FAT?", then crossed out.
const Hook: NeonScene = () => {
  const t = useT(), x = ramp(t, 1.0, 1.25), b = Math.sin(t * 7) * 8;
  return (
    <g transform={`translate(540,850) scale(${1 + t * 0.04}) translate(-540,-850)`}>
      <Head x={540} y={500} k={0.88} open={0.5} />
      <Sweat t={t + 0.6} />
      <G d={drop(540, 1050 + b, 205)} c={RED} w={13} fill="#000" />
      <NText x={540} y={1100 + b} size={140} c={RED}>FAT?</NText>
      <G d="M320,1250 L760,830" w={22} p={x} />
    </g>
  );
};

// Bathroom scale: the needle dips with sweat, then a glass of water brings it straight back.
const Scale: NeonScene = () => {
  const t = useT(), sip = ramp(t, 1.15, 2.2), n = 34 - 46 * ramp(t, 0.05, 0.7) + 46 * sip, inn = ramp(t, 0, 0.3);
  const lv = 640 - 230 * (1 - sip) ;
  return (
    <g opacity={inn}>
      <G d="M250,1240 L300,860 q8,-50 60,-50 H720 q52,0 60,50 L830,1240 q6,50 -46,50 H296 q-52,0 -46,-50 z" w={12} />
      <G d="M330,1090 a210,210 0 0,1 420,0 z" w={9} />
      {[-60, -40, -20, 0, 20, 40, 60].map((a) => <g key={a} transform={`rotate(${a} 540 1090)`}><G d="M540,900 v26" w={7} /></g>)}
      <g transform={`rotate(${n} 540 1090)`}><G d="M540,1080 V930" c={RED} w={13} /></g>
      <G d={circle(540, 1088, 14)} c={RED} w={8} fill={RED} />
      <G d="M430,380 L460,690 H620 L650,380" w={11} />
      <path d={`M${460 - (690 - (1050 - lv)) * 0.0968},${1050 - lv} H${620 + (690 - (1050 - lv)) * 0.0968} L614,680 H466 z`} fill={W} opacity={0.35} />
      <NText x={800} y={560} size={60} o={ramp(t, 0.1, 0.35)}>WATER</NText>
    </g>
  );
};

const LUNG = 'M0,0 C-20,-70 -95,-120 -135,-40 C-185,60 -205,190 -180,262 C-120,250 -40,236 -22,176 C-10,120 -8,60 0,0 z';
const Lungs: React.FC<{ x: number; y: number; k: number; c?: string; p?: number }> = ({ x, y, k, c = W, p = 1 }) => (
  <g>
    <G d={`M${x},${y - 190} V${y - 40} M${x},${y - 40} L${x - 92},${y + 40} M${x},${y - 40} L${x + 92},${y + 40}`} c={c} w={11} p={p} />
    <g transform={`translate(${x - 74},${y + 20}) scale(${k})`}><G d={LUNG} c={c} w={11} p={p} /></g>
    <g transform={`translate(${x + 74},${y + 20}) scale(${-k},${k})`}><G d={LUNG} c={c} w={11} p={p} /></g>
  </g>
);

// Breath leaves through the mouth as a stream of bubbles.
const Breath: React.FC<{ t: number; on: number; c: string }> = ({ t, on, c }) => (
  <g opacity={on}>
    {Array.from({ length: 18 }, (_, i) => {
      const u = (t * 0.85 + i / 18) % 1, side = i % 2 ? 1 : -1, a = 0.25 + ((i * 7) % 9) / 14;
      return <G key={i} d={circle(540 + side * Math.sin(a + 0.35) * u * 520, 622 + Math.cos(a) * u * 330 - u * u * 210, 9 + u * 17)} c={c} w={5} o={Math.sin(u * Math.PI)} />;
    })}
  </g>
);
const LungScene: NeonScene = ({ s }) => {
  const t = useT(), out = ramp(t, s(1) - 0.1, s(1) + 0.25), q = (1 + Math.sin(t * 4)) / 2;
  return (
    <g transform={`translate(540,800) scale(${1.1 - ramp(t, 0, 0.5) * 0.1}) translate(-540,-800)`}>
      <Lungs x={540} y={890} k={1.12 + q * 0.09} p={ramp(t, 0, 0.7)} />
      <Head x={540} y={520} k={1} open={out} />
      <NText x={850} y={590} size={240} c={W} o={ramp(t, 0.3, 0.5) * (1 - out)}>?</NText>
      <Breath t={t} on={out} c={GREEN} />
    </g>
  );
};

// 100 dots of burned fat: 84 float off as gas, 16 turn into water drops.
const Dots: NeonScene = ({ s }) => {
  const t = useT(), n = Math.round(84 * ramp(t, 1.1, 2.3)), w = ramp(t, s(1) - 0.1, s(1) + 0.4);
  return (
    <g>
      {Array.from({ length: 100 }, (_, i) => {
        const r = Math.floor(i / 10), c = i % 10, x = 540 + (c - 4.5) * 74, y = 610 + r * 68, gas = i < 84;
        const inn = ramp(t, 0.02 * r, 0.02 * r + 0.25), e = gas ? ramp(t, 1.0 + i * 0.013, 1.45 + i * 0.013) : 0;
        const bob = e * Math.sin(t * 3 + i * 1.7) * 9;
        return gas
          ? <G key={i} d={circle(x + bob, y - e * 16 + bob * 0.6, 20 + e * 4)} c={e > 0.5 ? GREEN : W} w={6} o={inn} />
          : <g key={i}><G d={circle(x, y, 20)} w={6} o={inn * (1 - w)} fill={W} /><G d={drop(x, y + 5, 19)} w={6} o={w} fill={W} /></g>;
      })}
      <NText x={540} y={470} size={190} c={GREEN} o={ramp(t, 1.0, 1.2)}>{n}%</NText>
      <NText x={540} y={540} size={44} o={ramp(t, 1.0, 1.2)}>breathed out as CO₂</NText>
      <NText x={540} y={1330} size={46} o={w}>16% becomes water</NText>
    </g>
  );
};

const Pant: NeonScene = () => {
  const t = useT(), q = (1 + Math.sin(t * 22)) / 2, x = ramp(t, 0.5, 0.75);
  return (
    <g>
      <Lungs x={540} y={820} k={1.25 + q * 0.16} c={RED} />
      <G d="M270,560 L810,1230 M810,560 L270,1230" w={20} p={x} />
    </g>
  );
};

// Side view cyclist: feet stay on the pedals (two-link legs).
const Bike: React.FC<{ t: number }> = ({ t }) => {
  const a = t * 7, hip = [430, 760], bb = [510, 1060], R = 62, L = 178;
  const leg = (ph: number) => {
    const px = bb[0] + Math.cos(ph) * R, py = bb[1] + Math.sin(ph) * R, dx = px - hip[0], dy = py - hip[1], d = Math.min(Math.hypot(dx, dy), 2 * L - 2);
    const m = Math.sqrt(L * L - (d * d) / 4), q = Math.hypot(dx, dy);
    return `M${hip[0]},${hip[1]} L${hip[0] + dx / 2 + (dy / q) * m},${hip[1] + dy / 2 - (dx / q) * m} L${px},${py} h26`;
  };
  const wheel = (x: number) => (
    <g key={x}><G d={circle(x, 1100, 160)} w={11} />
      <g transform={`rotate(${(t * 230) % 360} ${x} 1100)`}>{[0, 45, 90, 135].map((r) => <g key={r} transform={`rotate(${r} ${x} 1100)`}><path d={`M${x - 150},1100 h300`} stroke={W} strokeWidth={3} opacity={0.5} /></g>)}</g></g>
  );
  return (
    <g>
      <G d={leg(a + Math.PI)} w={12} o={0.5} />
      {wheel(290)}{wheel(800)}
      <G d="M290,1100 L510,1060 L430,800 L290,1100 M430,820 L735,830 L510,1060 M720,770 L800,1100 M715,770 h50 M395,785 h72" c={GREEN} w={11} />
      <G d={`M${bb[0] - Math.cos(a) * R},${bb[1] - Math.sin(a) * R} L${bb[0] + Math.cos(a) * R},${bb[1] + Math.sin(a) * R}`} c={GREEN} w={8} />
      <G d={leg(a)} w={13} />
      <G d="M430,760 Q470,620 580,560 M572,566 L630,680 L745,762" w={13} />
      <G d={circle(632, 500, 58)} w={12} fill="#000" />
    </g>
  );
};
const Fix: NeonScene = () => {
  const t = useT(), go = t * 420;
  return (
    <g>
      <g transform="translate(0,-10)">
        <Bike t={t} />
        <G d="M-40,1272 H1120" w={8} />
        {[0, 1, 2, 3, 4].map((i) => <G key={i} d={`M${((i * 280 - go) % 1400 + 1400) % 1400 - 160},1300 h90`} w={6} o={0.5} />)}
        {Array.from({ length: 9 }, (_, i) => {
          const u = (t * 0.8 + i / 9) % 1;
          return <G key={i} d={circle(690 - u * 560, 500 - u * 130 + Math.sin(i * 2.3) * 34 * u, 8 + u * 20)} c={GREEN} w={5} o={Math.sin(u * Math.PI) * 0.9} />;
        })}
      </g>
      <NText x={540} y={345} size={96} c={GREEN} o={ramp(t, 0.05, 0.3)}>MOVE MORE</NText>
    </g>
  );
};

// Back to the hook's picture: the drop swells again.
const Loop: NeonScene = ({ dur }) => {
  const t = useT(), g = ramp(t, 0, dur - 0.15);
  return (
    <g>
      <Head x={540} y={500} k={0.88} open={0.5} />
      <Sweat t={t} />
      <G d={drop(540, 1050, 40 + g * 165)} c={RED} w={13} fill="#000" />
    </g>
  );
};

export const FatBreath: React.FC<NeonProps> = (p) => (
  <Neon {...p} musicVolume={0.2} scenes={{ hook: Hook, scale: Scale, lungs: LungScene, dots: Dots, pant: Pant, fix: Fix, loop: Loop }}
    hot={/^(\d|sweat|water|breathe|out|carbon|dioxide|harder|moving|cycle|dance|stairs)/i} />
);

export const FatBreathCover: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <NText x={540} y={470} size={210} c={RED}>FAT</NText>
      <NText x={540} y={620} size={118}>GOES WHERE?</NText>
      <g transform="translate(0,340)"><Lungs x={540} y={890} k={1.2} c={GREEN} /><Head x={540} y={520} k={1} open={1} /><Breath t={0.4} on={1} c={GREEN} /></g>
    </svg>
  </AbsoluteFill>
);
