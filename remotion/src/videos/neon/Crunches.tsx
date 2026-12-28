import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, Man, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';

const FLOOR = 1270;
// Figure on its back doing crunches. up 0..1, hip at 0,0 on the mat, belly = colour of the belly spot.
const Cruncher: React.FC<{ x: number; y: number; k: number; up: number; belly?: string }> = ({ x, y, k, up, belly }) => {
  const a = 0.1 + up * 0.75, T = 150, sx = -Math.cos(a) * T, sy = -Math.sin(a) * T;
  const hx = sx - Math.cos(a + 0.25) * 52, hy = sy - Math.sin(a + 0.25) * 52;
  const ex = hx + 34, ey = hy - 62;
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <G d="M0,0 L88,-112 L150,0 l30,0" w={12} />
      <G d={`M0,0 Q${sx * 0.5 + 12 * up},${sy * 0.5 + 22 * up} ${sx},${sy}`} w={12} />
      {belly ? <G d={circle(sx * 0.4 + 6, sy * 0.4 - 20, 17 + up * 5)} c={belly} w={7} fill={belly} /> : null}
      <G d={circle(hx, hy, 34)} w={11} fill="#000" />
      <G d={`M${sx},${sy} L${ex + 26},${ey + 22} L${hx - 8},${hy - 8}`} w={10} />
    </g>
  );
};
const rep = (t: number, sp = 1.55) => (1 - Math.cos(t * sp * 2 * Math.PI + 2.2)) / 2;

// Side view, counter ticking to 100, belly glows red, then the belief is crossed out.
const Hook: NeonScene = () => {
  const t = useT(), x = ramp(t, 1.45, 1.75);
  return (
    <g transform={`translate(540,1000) scale(${1.02 + t * 0.03}) translate(-540,-1000)`}>
      <NText x={540} y={570} size={280} c={RED}>{Math.min(100, 97 + Math.floor(t * 4))}</NText>
      <NText x={540} y={690} size={92}>CRUNCHES</NText>
      <G d="M230,575 L860,400" w={20} p={x} />
      <G d={`M90,${FLOOR + 22} H990`} c={W} w={9} />
      <Cruncher x={600} y={FLOOR} k={1.85} up={rep(t)} belly={RED} />
    </g>
  );
};

// Close-up cross-section: muscle fibres squeeze under a fat layer that never changes.
const wave = (y: number, amp: number, ph: number) => Array.from({ length: 28 }, (_, i) => `${i ? 'L' : 'M'}${-40 + i * 43},${y + Math.sin(i * 0.62 + ph) * amp}`).join(' ');
const Layer: NeonScene = () => {
  const t = useT(), q = (1 - Math.cos(t * 9)) / 2, inn = ramp(t, 0, 0.45);
  return (
    <g transform={`translate(540,850) scale(${1.25 - inn * 0.22}) translate(-540,-850)`}>
      <G d={wave(560, 12, 0)} w={9} p={inn} />
      {Array.from({ length: 27 }, (_, i) => (
        <G key={i} d={circle(60 + (i % 9) * 120 + (Math.floor(i / 9) % 2) * 55, 640 + Math.floor(i / 9) * 82, 34)} c={RED} w={6} o={inn} />
      ))}
      <G d={wave(870, 12, 0.6)} w={8} p={inn} />
      {[0, 1, 2, 3, 4].map((i) => <G key={i} d={wave(940 + i * (62 - q * 14) + q * 28, 10 + q * 20, i * 0.35 + t * 2)} w={11 + q * 4} o={0.55 + q * 0.45} />)}
      <g><rect x={330} y={655} width={420} height={130} rx={65} fill="#000" /><NText x={540} y={755} size={104} c={RED}>FAT</NText></g>
      <g><rect x={290} y={1020} width={500} height={130} rx={65} fill="#000" /><NText x={540} y={1115} size={92}>MUSCLE</NText></g>
      <NText x={540} y={450} size={62} c={RED} o={ramp(t, 1.0, 1.3)}>NO CHANGE UP HERE</NText>
    </g>
  );
};

// 13 papers drop in, then trained vs untrained limb come out level.
const Study: NeonScene = ({ s }) => {
  const t = useT(), b = ramp(t, s(1) - 0.05, s(1) + 0.35), g = ramp(t, s(1) + 0.2, s(1) + 1.0), eq = ramp(t, s(1) + 1.1, s(1) + 1.4);
  return (
    <g>
      <g opacity={1 - b}>
        {Array.from({ length: 13 }, (_, i) => {
          const row = i < 4 ? 0 : i < 9 ? 1 : 2, n = [4, 5, 4][row], c = i - [0, 4, 9][row], o = ramp(t, i * 0.09, i * 0.09 + 0.2);
          const x = 540 + (c - (n - 1) / 2) * 180, y = 470 + row * 210 - (1 - o) * 60;
          return <G key={i} d={`M${x - 55},${y} h80 l30,30 v130 h-110 z M${x - 30},${y + 60} h60 M${x - 30},${y + 92} h60 M${x - 30},${y + 124} h36`} w={6} o={o} />;
        })}
        <NText x={540} y={1210} size={112} o={ramp(t, 1.4, 1.6)}>1,158 people</NText>
      </g>
      <g opacity={b}>
        <G d="M130,1090 H950" w={8} />
        <G d={`M210,1090 v${-520 * g} h200 v${520 * g}`} c={RED} w={11} />
        <G d={`M670,1090 v${-520 * g} h200 v${520 * g}`} w={11} />
        <NText x={310} y={1160} size={50} c={RED}>TRAINED</NText><NText x={770} y={1160} size={50}>UNTRAINED</NText>
        <NText x={540} y={1222} size={38} o={0.8}>change in fat, by limb</NText>
        <G d="M485,800 h110 M485,860 h110" w={16} p={eq} />
        <NText x={540} y={450} size={70} o={eq}>NO REAL DIFFERENCE</NText>
      </g>
    </g>
  );
};

// Front view: sparks leave arms, legs, belly, face and run to the heart.
const PTS = [[540, 430], [330, 760], [750, 760], [455, 1190], [625, 1190], [540, 900], [430, 640], [650, 640], [485, 1030], [595, 1030]];
const Body: NeonScene = () => {
  const t = useT(), d = ramp(t, 0, 0.45);
  return (
    <g transform={`translate(540,820) scale(${1 + t * 0.03}) translate(-540,-820)`}>
      <G d={circle(540, 440, 82)} w={12} p={d} />
      <G d="M540,524 V930 M540,580 L420,640 L310,800 M540,580 L660,640 L770,800 M540,930 L480,1050 L440,1240 h-40 M540,930 L600,1050 L640,1240 h40" w={13} p={d} />
      {PTS.map(([x, y], i) => [0, 1, 2].map((j) => {
        const u = (t * 0.9 + j / 3 + i * 0.13) % 1, e = u * u;
        return <G key={`${i}${j}`} d={circle(x + (540 - x) * e, y + (660 - y) * e, 9)} c={GREEN} w={4} fill={GREEN} o={d * (1 - u * 0.5)} />;
      }))}
      <G d="M540,705 c-70,-50 -62,-104 -28,-104 q20,0 28,22 q8,-22 28,-22 c34,0 42,54 -28,104" c={GREEN} w={9} fill="#000" o={d * (0.75 + 0.25 * Math.sin(t * 9))} />
    </g>
  );
};

// Night street, five of seven days light up, then a tape measure pulls in.
const Fix: NeonScene = ({ s }) => {
  const t = useT(), go = t * 230, tp = ramp(t, s(1), s(1) + 0.3), pull = ramp(t, s(1) + 0.4, s(1) + 1.7), r = 250 - pull * 55;
  return (
    <g>
      <g opacity={1 - tp}>
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((c, i) => {
          const on = i < 5 ? ramp(t, 1.0 + i * 0.4, 1.2 + i * 0.4) : 0, x = 150 + i * 130;
          return <g key={i}><G d={circle(x, 420, 50)} c={on > 0.5 ? GREEN : W} w={8} o={on > 0.5 ? 1 : 0.35} /><NText x={x} y={440} size={54} c={on > 0.5 ? GREEN : W} o={on > 0.5 ? 1 : 0.4}>{c}</NText></g>;
        })}
        <NText x={540} y={640} size={150} c={GREEN} o={ramp(t, 0.9, 1.1)}>30 MIN</NText>
      </g>
      <g opacity={tp}>
        <G d={`M${540 - r},500 a${r},${r * 0.36} 0 1,1 ${2 * r},0 a${r},${r * 0.36} 0 1,1 ${-2 * r},0`} c={GREEN} w={40} />
        {Array.from({ length: 24 }, (_, i) => {
          const a = (i / 24) * 2 * Math.PI, x = 540 + r * Math.cos(a), y = 500 + r * 0.36 * Math.sin(a);
          return <path key={i} d={`M${x},${y - 17} v${i % 3 ? 14 : 24}`} stroke="#000" strokeWidth={5} />;
        })}
        <NText x={540} y={516} size={62} o={pull}>WAIST</NText>
        <NText x={540} y={700} size={42} o={0.85 * tp}>116 trials, adults with overweight</NText>
      </g>
      {[200, 760, 1320, 1880, 2440].map((x) => <G key={x} d={`M${x - go},${FLOOR} V850 q0,-50 50,-50 h40 m-22,0 v26`} w={7} o={0.4} />)}
      <G d={`M-60,${FLOOR} H1140`} w={8} />
      <Man x={520} y={FLOOR - 7} k={1.4} ph={t * 7} stride={1.1} />
    </g>
  );
};

// Same mat, now green for strength: flows back into the hook.
const Loop: NeonScene = ({ dur }) => {
  const t = useT(), o = 1 - ramp(t, dur - 0.5, dur - 0.1);
  return (
    <g>
      <G d="M330,520 H750 M330,430 v180 M290,460 v120 M750,430 v180 M790,460 v120" c={GREEN} w={18} o={o} />
      <NText x={540} y={760} size={104} c={GREEN} o={o}>STRENGTH</NText>
      <G d={`M90,${FLOOR + 22} H990`} w={9} />
      <Cruncher x={600} y={FLOOR} k={1.85} up={rep(t - dur)} belly={o > 0.5 ? GREEN : RED} />
    </g>
  );
};

export const Crunches: React.FC<NeonProps> = (p) => (
  <Neon {...p} musicVolume={0.13} scenes={{ hook: Hook, layer: Layer, study: Study, body: Body, fix: Fix, loop: Loop }}
    hot={/^(\d|won't|muscle|didn't|everywhere|brisk|walking|trimmed|strength)/i} />
);

export const CrunchesCover: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <NText x={540} y={620} size={400} c={RED}>100</NText>
      <NText x={540} y={800} size={138}>CRUNCHES?</NText>
      <G d="M130,620 L950,360" w={26} />
      <G d="M60,1470 H1020" w={12} />
      <Cruncher x={590} y={1445} k={2.1} up={0.85} belly={RED} />
    </svg>
  </AbsoluteFill>
);
