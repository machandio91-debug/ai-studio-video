import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CtaButton } from '../../components/CtaButton';
import { G, GREEN, Man, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';

const Heart: React.FC<{ x: number; y: number; r: number; c?: string; w?: number; fill?: string }> = ({ x, y, r, c = RED, w = 9, fill = 'none' }) => (
  <G d={`M${x},${y + r} C${x - r * 1.5},${y + r * 0.05} ${x - r * 1.05},${y - r * 1.05} ${x},${y - r * 0.35} C${x + r * 1.05},${y - r * 1.05} ${x + r * 1.5},${y + r * 0.05} ${x},${y + r} z`} c={c} w={w} fill={fill} />
);

// Side view: someone on a chair with a phone, like the viewer right now.
const Sitter: React.FC = () => (
  <g>
    <G d="M330,560 L350,920 H660 M365,920 V1240 M640,920 V1240" w={9} o={0.55} />
    <G d="M450,875 Q415,740 470,600 M470,625 L560,770 L690,715" w={14} />
    <G d="M450,875 H730 V1215 H815" w={14} />
    <G d={circle(500, 505, 78)} w={13} fill="#000" />
    <G d="M690,735 L735,640" w={16} />
  </g>
);

const Hook: NeonScene = () => {
  const t = useT(), b = 1 + 0.06 * Math.sin(t * 3);
  return (
    <g transform={`translate(560,820) scale(${1.04 + t * 0.03}) translate(-560,-820)`}>
      <Sitter />
      <Heart x={730} y={1060} r={78 * b} w={12} fill="#000" />
      <NText x={730} y={1080} size={62} c={RED}>2nd</NText>
      <NText x={860} y={1000} size={56} c={RED} anchor="start" o={ramp(t, 1.25, 1.45)}>OFF?</NText>
    </g>
  );
};

type P = [number, number];
const TOE: P = [800, 1185];
const rot = ([x, y]: P, a: number): P => {
  const dx = x - TOE[0], dy = y - TOE[1];
  return [TOE[0] + dx * Math.cos(a) - dy * Math.sin(a), TOE[1] + dx * Math.sin(a) + dy * Math.cos(a)];
};
const at = (p: P) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const mix = (a: P, b: P, u: number): P => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

// Big lower leg, side view. r 0..1 = heel up and calf squeezed. Everything follows the ankle, so nothing comes apart.
const legPoints = (r: number) => {
  const a = r * 0.36, front = rot([640, 1035], a), heel = rot([478, 1075], a), sole = rot([500, 1185], a);
  const dx = heel[0] - 478, dy = heel[1] - 1075;
  const kf: P = [680 + dx, 400 + dy], kb: P = [470 + dx, 400 + dy], calf: P = [345 + dx - r * 45, 620 + dy];
  return { front, heel, sole, kf, kb, calf, dx, dy };
};
const Leg: React.FC<{ r: number; calfC?: string; calfO?: number; c?: string }> = ({ r, calfC = GREEN, calfO = 0, c = W }) => {
  const q = legPoints(r), { front, heel, sole, kf, kb, calf, dx, dy } = q;
  const top = rot([720, 1110], r * 0.36);
  return (
    <g>
      <path d={`M${kb[0] + 8},${440 + dy} C${calf[0] + 22},${520 + dy} ${calf[0] + 45},${720 + dy} ${500 + dx},${880 + dy} C${560 + dx},${760 + dy} ${565 + dx - r * 30},${560 + dy} ${kb[0] + 8},${440 + dy} z`}
        fill={calfC} opacity={calfO * 0.45} />
      <G d={`M${at(kf)} C${700 + dx},${600 + dy} ${660 + dx},${860 + dy} ${at(front)} Q${at(top)} ${TOE[0] + 20},${TOE[1] - 42} q38,38 -8,44 L${at(sole)} Q${heel[0] - 28},${heel[1] + 70} ${at(heel)} C${480 + dx},${930 + dy} ${calf[0] + 25},${860 + dy} ${at(calf)} C${calf[0] - 5},${520 + dy} ${kb[0] - 25},${470 + dy} ${at(kb)}`} c={c} w={13} />
    </g>
  );
};

const Where: NeonScene = () => {
  const t = useT(), g = ramp(t, 0.1, 0.5), b = 1 + 0.05 * Math.sin(t * 5);
  return (
    <g transform={`translate(560,800) scale(${1.12 - ramp(t, 0, 0.5) * 0.12}) translate(-560,-800)`}>
      <Leg r={0} />
      <Heart x={478} y={650} r={105 * g * b} w={13} fill="#000" />
      <G d="M830,640 H640 M680,600 L640,640 L680,680" c={RED} w={12} p={ramp(t, 0.4, 0.7)} />
      <NText x={905} y={600} size={78} c={RED} o={ramp(t, 0.5, 0.7)}>CALF</NText>
    </g>
  );
};

// Heel up: the calf squeezes the vein, valves open, blood climbs. Heel down: valves shut, nothing falls back.
const Pump: NeonScene = () => {
  const t = useT(), f = t * 1.0, ph = f % 1, up = ramp(ph, 0.05, 0.42), r = up * (1 - ramp(ph, 0.6, 0.98)), lift = Math.floor(f) + up;
  const { dx, dy } = legPoints(r), a: P = [575 + dx, 1050 + dy], b: P = [600 + dx, 400 + dy];
  const open = r > 0.05 && ph < 0.5 ? r : 0;
  return (
    <g>
      <Leg r={r} calfO={0.25 + r * 0.75} />
      <G d={`M${a[0] - 30},${a[1]} L${b[0] - 30},${b[1]} M${a[0] + 30},${a[1]} L${b[0] + 30},${b[1]}`} w={7} />
      {Array.from({ length: 9 }, (_, i) => {
        const u = (i / 9 + lift / 3) % 1, p = mix(a, b, u);
        return <G key={i} d={circle(p[0] + (i % 2 ? 9 : -9), p[1], 11)} c={GREEN} w={5} fill={GREEN} o={Math.min(1, u * 10, (1 - u) * 10)} />;
      })}
      {[0.2, 0.5, 0.8].map((u) => {
        const p = mix(a, b, u), k = 4 + open * 20;
        return <G key={u} d={`M${p[0] - 30},${p[1] + 16} L${p[0] - k},${p[1] - 20} M${p[0] + 30},${p[1] + 16} L${p[0] + k},${p[1] - 20}`} w={8} />;
      })}
      <G d={`M880,${700 - r * 60} V${500 - r * 60} M835,${550 - r * 60} L880,${500 - r * 60} L925,${550 - r * 60}`} c={GREEN} w={15} o={0.35 + r * 0.65} />
      <NText x={880} y={790} size={54} c={GREEN}>UP</NText>
      <G d="M180,1225 H930" w={7} o={0.6} />
    </g>
  );
};

// Clock runs three hours while the stream in the still leg thins out (about 72 to 27 ml/min in the study).
const Sit: NeonScene = ({ dur }) => {
  const t = useT(), h = ramp(t, 0.9, dur - 1.6), lv = 1 - 0.62 * h, half = ramp(t, dur - 1.5, dur - 1.2);
  const hw = 26 + 84 * lv;
  return (
    <g>
      <G d={circle(540, 470, 165)} w={12} />
      {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30} 540 470)`}><G d={`M540,325 v${i % 3 ? 12 : 26}`} w={7} /></g>)}
      <g transform={`rotate(${h * 90} 540 470)`}><G d="M540,470 V385" w={15} /></g>
      <g transform={`rotate(${h * 1080} 540 470)`}><G d="M540,470 V350" c={RED} w={8} /></g>
      <NText x={810} y={495} size={78} anchor="start" o={ramp(t, 0.9, 1.1)}>{Math.round(h * 3)} h</NText>
      <G d="M150,800 H930 M150,1060 H930" w={11} />
      <rect x={150} y={930 - hw} width={780} height={hw * 2} fill={half > 0.5 ? RED : W} opacity={0.22} />
      {Array.from({ length: 26 }, (_, i) => {
        const x = 150 + ((i * 137 + (t - 0.35 * t * h) * 330) % 780), y = 930 + (((i * 7) % 13) / 6 - 1) * (hw - 16);
        return <G key={i} d={circle(x, y, 12)} c={half > 0.5 ? RED : W} w={5} o={(i / 26 < lv ? 1 : 0) * Math.min(1, (x - 150) / 60, (930 - x) / 60)} />;
      })}
      <NText x={540} y={750} size={50}>BLOOD FLOW, STILL LEG</NText>
      <NText x={540} y={1210} size={104} c={RED} o={half}>LESS THAN HALF</NText>
    </g>
  );
};

const Ground: React.FC<{ y: number; v: number }> = ({ y, v }) => (
  <g>
    <G d={`M-40,${y} H1120`} w={8} />
    {[0, 1, 2, 3, 4].map((i) => <G key={i} d={`M${(((i * 280 - v) % 1400) + 1400) % 1400 - 160},${y + 30} h90`} w={6} o={0.5} />)}
  </g>
);
const Walker: React.FC<{ t: number; y: number; k: number }> = ({ t, y, k }) => {
  const b = 1 + 0.16 * Math.abs(Math.sin(t * 7));
  return (
    <g>
      <Man x={540} y={y} k={k} ph={t * 7} c={W} w={8} />
      <Heart x={540 + 95 * k} y={y - 62 * k} r={25 * k * b} c={GREEN} w={12} />
      <Ground y={y + 8} v={t * 420} />
    </g>
  );
};

const Fix: NeonScene = ({ dur }) => {
  const t = useT(), sw = dur * 0.54;
  if (t < sw) return <g><Walker t={t} y={1210} k={2.0} /><NText x={540} y={370} size={100} c={GREEN} o={ramp(t, 0.1, 0.3)}>WALK</NText></g>;
  const r = (1 - Math.cos((t - sw) * 7)) / 2;
  return (
    <g>
      <g transform="translate(75,170) scale(0.88)"><Leg r={r} calfO={r} /><G d="M180,1225 H930" w={7} o={0.6} />
        <G d={`M250,${1190 - r * 40} V${1060 - r * 40} M210,${1105 - r * 40} L250,${1060 - r * 40} L290,${1105 - r * 40}`} c={GREEN} w={14} /></g>
      <NText x={540} y={370} size={92} c={GREEN}>HEELS UP</NText>
    </g>
  );
};

const Cta: NeonScene = () => <Walker t={useT()} y={1090} k={1.85} />;

export const SecondHeart: React.FC<NeonProps> = (p) => (
  <AbsoluteFill>
    <Neon {...p} musicVolume={0.13} scenes={{ hook: Hook, where: Where, pump: Pump, sit: Sit, fix: Fix, cta: Cta }}
      hot={/^(\d|second|heart|calves|squeezes|veins|valves|up|walk|heels|stand)/i} />
    {p.timeline.filter((s) => s.key === 'cta').map((s) => <CtaButton key="b" kind="subscribe" at={s.start} top={1185} />)}
  </AbsoluteFill>
);

export const SecondHeartCover: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <NText x={540} y={440} size={170} c={RED}>SECOND</NText>
      <NText x={540} y={610} size={190}>HEART?</NText>
      <g transform="translate(-20,310)"><Leg r={0} /><Heart x={478} y={650} r={118} w={14} fill="#000" /></g>
    </svg>
  </AbsoluteFill>
);
