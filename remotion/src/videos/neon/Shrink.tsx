import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CtaButton } from '../../components/CtaButton';
import { G, GREEN, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';

// Head and shoulders, top of the head at y=0. look = -1 (up) .. 1 (down)
const Bust: React.FC<{ x: number; y: number; k?: number; c?: string; look?: number; smile?: number; blink?: boolean }> = ({ x, y, k = 1, c = W, look = -1, smile = 0, blink = false }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <G d="M-60,395 V440 Q-60,480 -130,492 Q-300,520 -320,690 V1500 M60,395 V440 Q60,480 130,492 Q300,520 320,690 V1500" w={15} c={c} />
    <G d="M-200,760 V1500 M200,760 V1500" w={11} c={c} o={0.55} />
    <G d="M0,8 Q185,8 185,205 Q185,400 0,408 Q-185,400 -185,205 Q-185,8 0,8 z" w={15} c={c} fill="#000" />
    {[-72, 72].map((e) => blink
      ? <G key={e} d={`M${e - 30},190 q30,22 60,0`} w={10} c={c} />
      : <g key={e}><G d={circle(e, 190, 36)} w={9} c={c} /><circle cx={e} cy={190 + look * 15} r={15} fill={c} /></g>)}
    <G d={`M-48,${306 - smile * 8} Q0,${300 + smile * 46} 48,${306 - smile * 8}`} w={10} c={c} />
  </g>
);

// Door frame with pencil marks, like the one families measure children on.
const Door: React.FC<{ o?: number }> = ({ o = 1 }) => (
  <g opacity={o}>
    <G d="M935,-60 V1980 M1010,-60 V1980" w={9} o={0.6} />
    {Array.from({ length: 26 }, (_, i) => <G key={i} d={`M935,${40 + i * 74} h${i % 4 ? 26 : 50}`} w={5} o={0.5} />)}
  </g>
);

// Hook: at the door frame, the head sinks away from this morning's mark while sun turns to moon.
const Hook: NeonScene = ({ dur }) => {
  const t = useT(), k = ramp(t, 0.05, dur - 0.5), top = 560 + 170 * k, a = -2.5 + 1.95 * k;
  return (
    <g transform={`translate(540,800) scale(${1.02 + t * 0.03}) translate(-540,-800)`}>
      <Door />
      <g transform={`translate(${470 + Math.cos(a) * 330},${610 + Math.sin(a) * 250 - 90 * k})`}>
        <G d={circle(0, 0, 52)} w={9} fill="#000" o={1 - k} />
        {Array.from({ length: 8 }, (_, i) => <g key={i} transform={`rotate(${i * 45 + t * 30})`}><G d="M0,-76 v-26" w={8} o={1 - k} /></g>)}
        <G d="M18,-56 A58,58 0 1,0 50,32 A48,48 0 0,1 18,-56 z" w={9} o={k} />
      </g>
      <Bust x={470} y={top} look={-1} smile={-0.3} />
      <G d="M190,556 H935" w={12} dash="4 34" />
      <G d={`M470,${570} V${Math.max(571, top - 16)}`} c={RED} w={10} o={k} />
      <G d={`M190,${top - 4} H935`} c={RED} w={16} />
      <NText x={905} y={530} size={62} anchor="end">MORNING</NText>
      <NText x={905} y={top + 66} size={62} anchor="end" c={RED} o={ramp(k, 0.35, 0.6)}>NOW</NText>
    </g>
  );
};

// The gap, close up: a penny rolls in and fits exactly.
const Penny: NeonScene = () => {
  const t = useT(), k = ramp(t, 0.05, 0.75), r = 238, x = -300 + 790 * k, bump = Math.sin(ramp(t, 0.72, 0.95) * Math.PI) * 8;
  return (
    <g transform={`translate(540,820) scale(${1 + t * 0.035}) rotate(${-3 + t}) translate(-540,-820)`}>
      <G d={`M-60,${560 - bump} H1140`} w={14} dash="4 38" />
      <NText x={80} y={515} size={62} anchor="start">MORNING</NText>
      <G d="M-60,1060 H1140" c={RED} w={18} />
      <NText x={1025} y={1028} size={50} anchor="end" c={RED}>NIGHT</NText>
      <G d="M40,1300 Q200,1085 540,1078 Q880,1085 1040,1300" w={14} o={0.8} />
      <g transform={`translate(${x},${810}) rotate(${(x - 490) / r * 57.3})`}>
        <G d={circle(0, 0, r)} w={15} fill="#000" />
        <G d={circle(0, 0, r - 34)} w={6} o={0.6} />
        <NText x={0} y={72} size={205}>1¢</NText>
      </g>
      <g opacity={ramp(t, 1.0, 1.25)}>
        <G d="M785,585 V1035 M757,620 l28,-36 l28,36 M757,1000 l28,36 l28,-36" w={9} />
      </g>
    </g>
  );
};

// Alarm clock: one lap of the minute hand eats over half of the penny.
const Hour: NeonScene = ({ dur }) => {
  const t = useT(), ring = Math.sin(t * 55) * 7 * (1 - ramp(t, 0.45, 0.7)), k = ramp(t, 0.55, dur - 0.5), a = k * 2 * Math.PI, R = 262;
  const eat = 0.54 * k, cy = 1240, r = 118;
  return (
    <g>
      <g transform={`translate(540,730) rotate(${ring})`}>
        <G d="M-250,-215 A130,130 0 0,1 -70,-335 M250,-215 A130,130 0 0,0 70,-335 M-195,265 L-245,335 M195,265 L245,335" w={15} />
        <G d={circle(0, 0, 320)} w={16} fill="#000" />
        {k > 0.01 && k < 0.995 ? <path d={`M0,0 L0,${-R} A${R},${R} 0 ${k > 0.5 ? 1 : 0} 1 ${Math.sin(a) * R},${-Math.cos(a) * R} z`} fill={RED} opacity={0.35} /> : null}
        {k >= 0.995 ? <circle r={R} fill={RED} opacity={0.35} /> : null}
        {Array.from({ length: 12 }, (_, i) => <g key={i} transform={`rotate(${i * 30})`}><G d={`M0,-285 v${i % 3 ? 16 : 34}`} w={8} /></g>)}
        <g transform={`rotate(${210 + 30 * k})`}><G d="M0,0 V-150" w={18} /></g>
        <g transform={`rotate(${360 * k})`}><G d="M0,0 V-228" w={13} c={RED} /></g>
      </g>
      <g transform={`translate(330,${cy})`}>
        <clipPath id="left"><rect x={-200} y={-r + 2 * r * eat} width={400} height={400} /></clipPath>
        <G d={circle(0, 0, r)} w={8} c={RED} dash="4 22" />
        <g clipPath="url(#left)"><circle r={r} fill="#000" /><G d={circle(0, 0, r)} w={12} /><NText x={0} y={38} size={105}>1¢</NText></g>
      </g>
      <NText x={490} y={cy + 45} size={135} c={RED} anchor="start">-{Math.round(eat * 100)}%</NText>
    </g>
  );
};

// Spine from the side, close: body weight presses, the soft discs flatten and drops leave.
const Bone: React.FC<{ y: number; x: number }> = ({ y, x }) => (
  <g transform={`translate(${x},${y})`}>
    <G d="M-190,-72 Q0,-50 190,-72 Q165,0 190,72 Q0,50 -190,72 Q-165,0 -190,-72 z" w={13} fill="#000" />
    <G d="M188,-34 Q290,-46 372,28 Q290,40 180,28" w={11} fill="#000" />
  </g>
);
const Disc: NeonScene = ({ dur }) => {
  const t = useT(), k = ramp(t, 0.9, dur - 0.7), h = 74 - 40 * k, step = 144 + h * 1.35, base = 1235;
  const bx = (i: number) => 470 + Math.sin(i * 0.9) * 34;
  return (
    <g transform={`translate(540,850) scale(${1.06 - t * 0.012}) translate(-540,-850)`}>
      {[0, 1, 2, 3].map((i) => {
        const y = base - i * step, dy = y - step / 2, w = 186 + 34 * k;
        return (
          <g key={i}>
            <Bone x={bx(i)} y={y} />
            {i < 3 ? <g>
              <rect x={bx(i + 0.5) - w} y={dy - h / 2} width={2 * w} height={h} rx={h / 2} fill={RED} opacity={0.22} />
              <G d={`M${bx(i + 0.5) - w + h / 2},${dy - h / 2} h${2 * w - h} a${h / 2},${h / 2} 0 0,1 0,${h} h${-(2 * w - h)} a${h / 2},${h / 2} 0 0,1 0,${-h} z`} c={RED} w={10} />
              {[0, 1].map((d) => {
                const u = ((t * 0.8 + i * 0.23 + d * 0.5) % 1), px = bx(i + 0.5) - w - 30 - u * 170;
                return <G key={d} d={`M${px},${dy - 16 + u * u * 110} q-17,29 0,38 q17,-9 0,-38 z`} w={6} o={k * (1 - u)} />;
              })}
            </g> : null}
          </g>
        );
      })}
      <G d={`M470,${base - 3 * step - 270 + 30 * k} v140 M415,${base - 3 * step - 180 + 30 * k} l55,56 l55,-56`} c={RED} w={17} o={ramp(t, 0.5, 0.8)} />
    </g>
  );
};

// Lying down: the same body, now horizontal, the spine glows green and grows.
const Bed: NeonScene = ({ dur }) => {
  const t = useT(), k = ramp(t, 0.3, dur - 0.3), hx = 292 - 46 * k;
  return (
    <g>
      <G d="M850,390 A105,105 0 1,0 930,540 A86,86 0 0,1 850,390 z" w={11} />
      {[[180, 470], [420, 400], [620, 560]].map(([x, y], i) => <G key={i} d={`M${x - 14},${y} h28 M${x},${y - 14} v28`} w={5} o={0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i))} />)}
      <G d="M60,760 V1290 M60,1120 H1020 M1020,980 V1290" w={15} />
      <G d="M95,1105 Q90,1000 190,1005 H330 Q420,1010 410,1105 z" w={11} o={0.8} />
      <G d={`M${hx + 95},935 Q560,900 700,955 L860,930 L985,985`} w={14} />
      <G d={`M${hx + 95},1040 H985`} w={14} o={0.7} />
      <G d={circle(hx, 925, 92)} w={14} fill="#000" />
      <G d={`M${hx - 6},896 q22,20 0,44 M${hx + 50},908 q-14,14 0,34`} w={8} />
      {Array.from({ length: 7 }, (_, i) => {
        const x = hx + 128 + i * (47 + 7 * k), h = 24 + 26 * k;
        return <g key={i}><rect x={x - 9} y={985 - h} width={18 + 6 * k} height={h * 2 - 8} rx={11} fill={GREEN} opacity={0.35 + 0.65 * k} /></g>;
      })}
      <G d={`M${hx - 92},770 H985 M${hx - 60},742 l-32,28 l32,28 M953,742 l32,28 l-32,28`} c={GREEN} w={10} p={ramp(t, 0.2, 0.7)} />
      {[0, 1, 2].map((i) => <NText key={i} x={hx + 70 + i * 62} y={720 - i * 66 - (t * 26) % 20} size={50 + i * 18} o={ramp(t, 0.2 + i * 0.3, 0.5 + i * 0.3)}>Z</NText>)}
    </g>
  );
};

// Weightless: an astronaut drifts over Earth and the body gets longer.
const Space: NeonScene = ({ dur }) => {
  const t = useT(), k = ramp(t, 0.6, dur - 0.7), L = 235 + 85 * k, sw = Math.sin(t * 1.6) * 16;
  return (
    <g>
      {Array.from({ length: 26 }, (_, i) => <circle key={i} cx={(i * 397) % 1060 + 10} cy={(i * 211 + t * 14) % 1000 + 260} r={2.5 + (i % 3)} fill={W} opacity={0.5} />)}
      <G d="M-160,1500 Q540,1090 1240,1500" w={14} c={GREEN} />
      <G d="M250,1350 q60,-46 150,-30 q40,50 130,28 M700,1330 q70,20 150,70" w={7} c={GREEN} o={0.6} />
      <g transform={`translate(${430 + t * 14},740) rotate(${-24 + t * 5})`}>
        <G d={`M-70,${-L / 2} Q-250,${-L / 2 + 10 + sw} -285,${-L / 2 - 115 + sw} M70,${-L / 2} Q240,${-L / 2 + 50 - sw} 300,${-L / 2 - 50 - sw}`} w={30} />
        <G d={`M-50,${L / 2} Q-85,${L / 2 + 130} -125,${L / 2 + 225 + sw} M50,${L / 2} Q105,${L / 2 + 110} 80,${L / 2 + 235 - sw}`} w={32} />
        <G d={`M-92,${-L / 2 - 10} Q0,${-L / 2 - 45} 92,${-L / 2 - 10} L74,${L / 2 + 20} Q0,${L / 2 + 45} -74,${L / 2 + 20} z`} w={13} fill="#000" />
        {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-24} y={-L / 2 + 18 + i * (L - 30) / 6} width={48} height={20} rx={10} fill={GREEN} />)}
        <G d={circle(0, -L / 2 - 135, 112)} w={14} fill="#000" />
        <G d={`M-70,${-L / 2 - 165} Q0,${-L / 2 - 205} 70,${-L / 2 - 165} Q84,${-L / 2 - 115} 58,${-L / 2 - 85} Q0,${-L / 2 - 62} -58,${-L / 2 - 85} Q-84,${-L / 2 - 115} -70,${-L / 2 - 165} z`} w={9} />
      </g>
      <NText x={1025} y={1090} size={112} anchor="end" c={GREEN} o={ramp(t, dur - 1.15, dur - 0.95)}>+2 IN</NText>
    </g>
  );
};

// Back at the door frame, the head rises to the morning mark again.
const Cta: NeonScene = () => {
  const t = useT(), k = ramp(t, 0.05, 1.1);
  return (
    <g>
      <Door />
      <G d="M190,496 H935" c={GREEN} w={14} />
      <Bust x={470} y={680 - 180 * k} c={GREEN} smile={1} blink={t > 1.2 && t < 1.38} look={-0.6} />
      <NText x={905} y={468} size={62} anchor="end" c={GREEN}>MORNING</NText>
    </g>
  );
};

export const Shrink: React.FC<NeonProps> = (p) => {
  const at = p.timeline.find((s) => s.key === 'cta')?.start ?? 0;
  return (
    <AbsoluteFill>
      <Neon {...p} musicVolume={0.14} scenes={{ hook: Hook, penny: Penny, hour: Hour, disc: Disc, bed: Bed, space: Space, cta: Cta }}
        hot={/^(shrink|penny|half|first|hour|squeezed|water|fill|up|2|inches|grow)/i} />
      {p.timeline.length ? <CtaButton kind="subscribe" at={at} top={1185} /> : null}
    </AbsoluteFill>
  );
};

export const ShrinkCover: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Bust x={330} y={980} k={1.45} look={-1} smile={-0.4} />
      <G d="M-40,640 H1120" c={GREEN} w={18} />
      <G d="M-40,966 H1120" c={RED} w={18} />
      <G d="M330,672 V925 M282,868 l48,62 l48,-62" c={RED} w={20} />
      <NText x={1010} y={600} size={190} anchor="end" c={GREEN}>7 AM</NText>
      <NText x={1010} y={920} size={190} anchor="end" c={RED}>11 PM</NText>
    </svg>
  </AbsoluteFill>
);
