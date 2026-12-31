import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CtaButton } from '../../components/CtaButton';
import { G, GREEN, Man, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';

// Two quick thumps every 0.8 s.
const beat = (t: number) => { const u = (t % 0.8) / 0.8; return Math.exp(-14 * u) + 0.6 * Math.exp(-14 * Math.abs(u - 0.3)); };
const HEART = 'M0,150 C-60,95 -175,20 -165,-75 C-155,-160 -45,-165 0,-85 C45,-165 155,-160 165,-75 C175,20 60,95 0,150 z';
const Heart: React.FC<{ x: number; y: number; k?: number; c?: string; w?: number; t: number; fill?: number; goggles?: boolean }> = ({ x, y, k = 1, c = RED, w = 14, t, fill = 0.2, goggles }) => (
  <g transform={`translate(${x},${y}) scale(${k * (1 + 0.09 * beat(t))})`}>
    <path d={HEART} fill="#000" /><path d={HEART} fill={c} opacity={fill} />
    <G d={HEART} c={c} w={w} />
    {goggles ? <g><G d="M-158,-52 H158" w={9} /><G d={circle(-52, -48, 42)} w={10} fill="#000" /><G d={circle(52, -48, 42)} w={10} fill="#000" /></g> : null}
  </g>
);

const wave = (y: number, t: number, a: number, x0: number, x1: number) => {
  let d = `M${x0},${y + a * Math.sin(x0 / 70 + t * 4)}`;
  for (let x = x0 + 30; x <= x1; x += 30) d += ` L${x},${(y + a * Math.sin(x / 70 + t * 4)).toFixed(1)}`;
  return d;
};
// A pool cut open: basin, starting blocks, ladder, lane floats on the surface. level 0..1
const X0 = 170, X1 = 900, TOP = 890, BOT = 1310;
const Pool: React.FC<{ level: number; t: number; c?: string; len?: boolean }> = ({ level, t, c = RED, len = true }) => {
  const y = BOT - 10 - (BOT - TOP - 70) * level;
  return (
    <g>
      {level > 0.01 ? <g>
        <path d={`${wave(y, t, 9, X0 + 8, X1 - 8)} L${X1 - 8},${BOT - 8} L${X0 + 8},${BOT - 8} z`} fill={c} opacity={0.3} />
        <G d={wave(y, t, 9, X0 + 8, X1 - 8)} c={c} w={11} />
        <G d={wave(y + 60, t * 0.8 + 2, 7, X0 + 60, X1 - 200)} c={c} w={5} o={level > 0.3 ? 0.5 : 0} />
      </g> : null}
      <G d={`M-40,${TOP} H${X0} V${BOT} H${X1} V${TOP} H1120`} w={14} />
      <G d={`M${X0 - 62},${TOP} V${TOP - 62} H${X0 + 28} L${X0 + 14},${TOP - 40}`} w={10} />
      <G d={`M${X1 - 70},${TOP + 190} V${TOP - 40} q0,-34 34,-34 h20 v72 M${X1 - 70},${TOP + 60} h50 M${X1 - 70},${TOP + 115} h50 M${X1 - 70},${TOP + 170} h50`} w={7} o={0.7} />
      {len ? <NText x={540} y={BOT - 30} size={58} o={0.9}>50 METERS</NText> : null}
    </g>
  );
};

const Hook: NeonScene = ({ dur }) => {
  const t = useT(), lv = 0.3 + 0.7 * ramp(t, 0, dur - 0.4), y = BOT - 10 - (BOT - TOP - 70) * lv, b = beat(t);
  return (
    <g transform={`translate(540,900) scale(${1.06 - 0.06 * ramp(t, 0, 1.2)}) translate(-540,-900)`}>
      <path d={`M${512 - b * 14},640 L${505 - b * 10},${y} H${575 + b * 10} L${568 + b * 14},640 z`} fill={RED} opacity={0.35} />
      <G d={`M${512 - b * 14},640 L${505 - b * 10},${y} M${568 + b * 14},640 L${575 + b * 10},${y}`} c={RED} w={9} />
      <G d={`M430,${y - 8} q30,-50 56,-8 M594,${y - 8} q26,-50 56,-8`} c={RED} w={7} />
      <Pool level={lv} t={t} />
      <Man x={985} y={TOP - 14} k={0.62} stride={0} w={14} face={-1} />
      <Heart x={540} y={500} k={1.15} t={t} />
    </g>
  );
};

// Same line, two sizes: the jug fills, then the camera pulls back to a truck.
const Grow: NeonScene = ({ s, dur }) => {
  const t = useT(), a = s(1), z = ramp(t, a - 0.12, a + 0.35), j = ramp(t, 0.1, a - 0.35), f = ramp(t, a + 0.25, dur - 0.35);
  const jk = 1.25 - 1.05 * z, roll = (1 - ramp(t, a - 0.1, a + 0.45)) * 900, wh = t * 200;
  const JUG = 'M-150,-190 H110 L150,-235 M-150,-190 L-130,230 H130 L142,-190 M-150,-110 Q-270,-100 -262,30 Q-255,140 -138,130';
  return (
    <g>
      <g transform={`translate(${560 - 440 * z},${800 + 345 * z}) scale(${jk})`}>
        <clipPath id="jug"><path d="M-150,-190 L-130,230 H130 L142,-190 z" /></clipPath>
        <g clipPath="url(#jug)">
          <path d={`${wave(225 - 370 * j, t, 8, -170, 170)} L170,240 L-170,240 z`} fill={RED} opacity={0.4} />
          <G d={wave(225 - 370 * j, t, 8, -170, 170)} c={RED} w={12} />
        </g>
        <G d={JUG} w={13 + 14 * z} />
        <G d="M60,130 h60 M80,50 h45 M60,-30 h65 M80,-110 h50" w={7} o={0.6 * (1 - z)} />
      </g>
      <NText x={540} y={450} size={96} o={1 - z}>1 MINUTE</NText>
      <g opacity={z} transform={`translate(${roll},0)`}>
        <clipPath id="tank"><rect x={215} y={735} width={520} height={310} rx={120} /></clipPath>
        <g clipPath="url(#tank)">
          <path d={`${wave(1050 - 300 * f, t, 9, 200, 760)} L760,1060 L200,1060 z`} fill={RED} opacity={0.4} />
          <G d={wave(1050 - 300 * f, t, 9, 200, 760)} c={RED} w={11} />
        </g>
        <G d="M335,735 H615 Q735,735 735,890 Q735,1045 615,1045 H335 Q215,1045 215,890 Q215,735 335,735 z M430,735 v-34 h90 v34" w={14} />
        <G d="M770,1090 V800 H880 L960,930 V1090 M800,840 H862 L908,925 H800 z M205,1090 H970" w={13} />
        {[330, 480, 860].map((x) => <g key={x} transform={`translate(${x},1125) rotate(${-wh + roll * -0.6})`}><G d={circle(0, 0, 62)} w={13} fill="#000" /><G d="M-30,0 H30 M0,-30 V30" w={8} /></g>)}
      </g>
      <G d="M-40,1195 H1120" w={8} o={0.5 * z} />
      <NText x={540} y={560} size={130} o={ramp(t, a + 0.25, a + 0.45)}>1 DAY</NText>
    </g>
  );
};

// The pool is empty again, and five bottles stand lonely on its floor.
const Quarts: NeonScene = ({ dur }) => {
  const t = useT(), gone = ramp(t, 0, 0.75);
  return (
    <g transform={`translate(540,1100) scale(${1 + 0.2 * ramp(t, 0.4, dur)}) translate(-540,-1100)`}>
      <Pool level={1 - gone} t={t} len={false} />
      {[0, 1, 2, 3, 4].map((i) => {
        const p = ramp(t, 0.95 + i * 0.15, 1.1 + i * 0.15);
        return p > 0 ? (
          <g key={i} transform={`translate(${360 + i * 90},${BOT - 12 - (1 - p) * 120})`} opacity={p}>
            <path d="M-27,-6 V-78 Q-27,-96 -13,-106 V-128 H13 V-106 Q27,-96 27,-78 V-6 z" fill={RED} opacity={0.45} />
            <G d="M-27,-6 V-78 Q-27,-96 -13,-106 V-134 H13 V-106 Q27,-96 27,-78 V-6 z" c={RED} w={8} />
          </g>
        ) : null;
      })}
      <NText x={540} y={770} size={132} c={RED} o={ramp(t, 1.5, 1.7)}>5 QUARTS</NText>
    </g>
  );
};

// One lap: a heart-shaped swimmer drop runs a lane from the heart to the head, down to the feet and back.
const pts: [number, number][] = [[560, 760], [600, 640], [570, 470], [480, 400], [400, 470], [430, 640], [380, 800], [390, 980], [400, 1180], [450, 1285], [520, 1200], [545, 1060], [610, 1190], [680, 1285], [720, 1180], [660, 960], [640, 850], [560, 760]];
const smooth = (p: [number, number][]) => {
  let d = `M${p[0]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
    d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c[0]},${c[1]}`;
  }
  return d;
};
const LAP = smooth(pts);
const at = (u: number) => {
  const n = pts.length - 1, f = Math.min(u, 0.9999) * n, i = Math.floor(f), v = f - i;
  const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(n, i + 2)];
  const q = (k: 0 | 1) => 0.5 * (2 * b[k] + (c[k] - a[k]) * v + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * v * v + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * v * v * v);
  return [q(0), q(1)];
};
const Laps: NeonScene = ({ dur }) => {
  const t = useT(), u = ramp(t, 0.1, dur - 0.5) * 0.6 + 0.4 * Math.min(1, t / (dur - 0.5)), sec = Math.round(60 * u);
  return (
    <g transform={`translate(540,850) scale(${1 + t * 0.012}) translate(-540,-850)`}>
      <G d="M430,545 Q330,470 370,370 Q410,275 510,285 Q650,300 655,430 Q655,520 590,560 Q590,610 700,630 Q800,655 820,800 L850,1010 M430,545 Q440,610 340,635 Q265,655 250,800 L225,1010 M330,800 Q300,1000 330,1200 L345,1345 M745,800 Q790,1000 760,1200 L750,1345" w={12} />
      <G d={LAP} w={7} dash="3 26" o={0.7} />
      <G d={LAP} c={RED} w={12} p={u} />
      <Heart x={565} y={780} k={0.42} w={22} t={t} fill={0.6} />
      {[0, 1, 2, 3].map((i) => { const [x, y] = at(Math.max(0, u - i * 0.016)); return <circle key={i} cx={x} cy={y} r={34 - i * 7} fill={RED} opacity={0.95 - i * 0.22} />; })}
      <g transform="translate(925,430)">
        <G d={circle(0, 0, 112)} w={7} o={0.4} />
        <circle r={112} fill="none" stroke={W} strokeWidth={16} pathLength={1} strokeDasharray={`${u} 1`} strokeLinecap="round" transform="rotate(-90)" />
        <NText x={0} y={34} size={98}>{sec}</NText>
      </g>
      <NText x={925} y={598} size={42}>SECONDS</NText>
    </g>
  );
};

const Cta: NeonScene = () => {
  const t = useT(), drip = (i: number) => { const u = (t * 1.25 + i / 3) % 1; return <G key={i} d={`M540,${650 + u * u * 440} q-20,34 0,46 q20,-12 0,-46 z`} c={GREEN} w={8} o={1 - u * u * 0.6} />; };
  return (
    <g>
      <Pool level={0.03 + 0.1 * ramp(t, 0.3, 3)} t={t} c={GREEN} len={false} />
      {[0, 1, 2].map(drip)}
      <Heart x={540} y={500} k={0.95} c={GREEN} t={t} />
      <NText x={490} y={1080} size={80} c={GREEN}>NEW YEAR</NText>
    </g>
  );
};

export const HeartPool: React.FC<NeonProps> = (p) => {
  const c = p.timeline.find((s) => s.key === 'cta')?.start ?? 0;
  return (
    <AbsoluteFill>
      <Neon {...p} musicVolume={0.13} scenes={{ hook: Hook, grow: Grow, quarts: Quarts, laps: Laps, cta: Cta }}
        hot={/^(olympic|pool|jug|tanker|truck|5|quarts|laps|once|minute|new|year|empty)/i} />
      {p.timeline.length ? <CtaButton kind="subscribe" at={c} top={1185} /> : null}
    </AbsoluteFill>
  );
};

// Cover: the pool from above, a heart in goggles swims down the middle lanes.
export const HeartPoolCover: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <g transform="translate(540,900) rotate(-12) scale(1.12) translate(-540,-900)">
        <rect x={60} y={-200} width={960} height={2300} fill={RED} opacity={0.16} />
        <G d="M60,-200 V2100 M1020,-200 V2100" w={18} />
        {[252, 444, 636, 828].map((x) => <G key={x} d={`M${x},-200 V2100`} w={9} dash="26 40" o={0.75} />)}
        <G d="M390,1130 Q440,1330 330,1560 M690,1130 Q640,1330 750,1560 M540,1160 Q500,1360 560,1600" c={RED} w={12} />
        <Heart x={540} y={860} k={2.0} t={0.6} w={11} fill={0.55} goggles />
      </g>
      <g transform="translate(0,20)">
        <rect x={60} y={1290} width={670} height={190} rx={26} fill="#000" />
        <NText x={95} y={1440} size={150} anchor="start">1 YEAR</NText>
      </g>
    </svg>
  </AbsoluteFill>
);
