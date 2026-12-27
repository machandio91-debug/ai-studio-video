import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, NText, Neon, NeonProps, NeonScene, RED, W, circle, ramp, useT } from './NeonBase';

const rad = Math.PI / 180;
// Side view, waist up. Neck base at 0,0, facing right. deg = head tilt, lift 0..1 = phone from lap to eye level.
const Bust: React.FC<{ x: number; y: number; k: number; deg: number; lift?: number; neck?: string; phone?: string; arm?: boolean }> = ({
  x, y, k, deg, lift = 0, neck = W, phone = W, arm = true,
}) => {
  // Seven neck bones: the bend builds up along the neck.
  let px = 0, py = 0;
  const bones = Array.from({ length: 7 }, (_, i) => {
    const a = deg * rad * (0.45 + (0.8 * i) / 6), nx = px + Math.sin(a) * 25, ny = py - Math.cos(a) * 25;
    const b = { x: (px + nx) / 2, y: (py + ny) / 2, a: a / rad };
    px = nx; py = ny;
    return b;
  });
  const h = deg * rad, hx = px + Math.sin(h) * 92, hy = py - Math.cos(h) * 92;
  const face = (u: number, v: number) => [hx + u * Math.cos(h) - v * Math.sin(h), hy + u * Math.sin(h) + v * Math.cos(h)];
  const [ex, ey] = face(62, -8), [n1x, n1y] = face(97, -18), [n2x, n2y] = face(124, 14), [n3x, n3y] = face(94, 30);
  const wx = 285 + lift * 120, wy = 235 - lift * 437;
  const S = [0, 70], L = 262, dx = wx - S[0], dy = wy - S[1], d = Math.min(Math.hypot(dx, dy), 2 * L - 2), m = Math.sqrt(L * L - (d * d) / 4), q = Math.hypot(dx, dy);
  const elx = S[0] + dx / 2 - (dy / q) * m, ely = S[1] + dy / 2 + (dx / q) * m;
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <G d="M0,22 C-34,130 -30,250 -8,350" w={13} />
      {bones.map((b, i) => <g key={i} transform={`translate(${b.x},${b.y}) rotate(${b.a})`}><G d="M-20,0 H20" c={neck} w={13} /></g>)}
      <G d={circle(hx, hy, 96)} w={12} fill="#000" />
      <G d={`M${n1x},${n1y} L${n2x},${n2y} L${n3x},${n3y}`} w={11} />
      <G d={circle(ex, ey, 7)} w={6} fill={W} />
      {arm ? (
        <g>
          <G d={`M${ex + 26},${ey} L${wx - 6},${wy - 40}`} c={phone} w={4} dash="4 20" o={0.8} />
          <G d={`M${S[0]},${S[1]} L${elx},${ely} L${wx},${wy}`} w={12} />
          <g transform={`translate(${wx},${wy - 42}) rotate(${50 - lift * 46})`}><G d="M-13,-62 h26 v124 h-26 z" c={phone} w={9} fill="#000" /></g>
        </g>
      ) : null}
    </g>
  );
};

// Barbell plate resting on the neck.
const Plate: React.FC<{ x: number; y: number; k: number }> = ({ x, y, k }) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <G d={circle(0, 0, 150)} c={RED} w={14} fill="#000" />
    <G d={circle(0, 0, 118)} c={RED} w={5} o={0.6} />
    <NText x={0} y={22} size={118} c={RED}>60</NText><NText x={0} y={76} size={44} c={RED}>LB</NText>
  </g>
);

const Hook: NeonScene = () => {
  const t = useT(), drop = ramp(t, 0.12, 0.4), shake = Math.exp(-Math.max(0, t - 0.4) * 5) * Math.sin(t * 70) * (t > 0.4 ? 12 : 0);
  return (
    <g transform={`translate(540,850) scale(${1 + t * 0.035}) translate(-540,-850)`}>
      <Bust x={470} y={940 + shake} k={1.12} deg={34 + drop * 26} neck={RED} phone={RED} />
      <Plate x={385} y={690 - (1 - drop) * 160 + shake} k={1.12} />
    </g>
  );
};

// One head tilts against a protractor; the bar is to scale (8 px per pound).
const Tilt: NeonScene = ({ s }) => {
  const t = useT(), a = ramp(t, s(1), s(1) + 0.9), b = ramp(t, s(2) - 0.1, s(2) + 0.7), f = ramp(t, s(1) + 1.7, s(1) + 2.5), inn = ramp(t, 0, 0.5);
  const deg = a * 30 + b * 30, lb = 11 + f * 29 + b * 20, hot = b > 0.6 ? RED : W, bx = 385, by = 930, R = 400;
  const at = (d: number, r: number) => `${bx + Math.sin(d * rad) * r},${by - Math.cos(d * rad) * r}`;
  return (
    <g>
      <G d={`M${at(0, R)} A${R},${R} 0 0,1 ${at(75, R)}`} w={5} o={0.55} p={inn} />
      {[0, 30, 60].map((d) => (
        <g key={d} opacity={inn}><G d={`M${at(d, R - 18)} L${at(d, R + 18)}`} w={6} />
          <NText x={bx + Math.sin(d * rad) * (R + 62)} y={by - Math.cos(d * rad) * (R + 62) + 16} size={48} o={Math.abs(deg - d) < 4 ? 1 : 0.45}>{d}°</NText></g>
      ))}
      <G d={`M${bx},${by} L${at(deg, R - 26)}`} c={hot} w={5} dash="3 18" o={0.8} />
      <Bust x={bx} y={by} k={1} deg={deg} neck={hot} arm={false} />
      <G d="M845,1240 H995" w={8} />
      <G d={`M868,1240 V${1240 - lb * 8} H972 V1240`} c={hot} w={10} />
      <NText x={920} y={1240 - lb * 8 - 34} size={78} c={hot}>{lb < 12 ? '10-12' : Math.round(lb)}</NText>
      <NText x={920} y={1212} size={40}>LB</NText>
      <NText x={540} y={330} size={38} o={0.8 * f}>estimated load on the neck, computer model</NText>
    </g>
  );
};

// A balance: what the model shows against what it does not show.
const Truth: NeonScene = ({ s }) => {
  const t = useT(), i = ramp(t, 0, 0.4), tip = Math.sin(t * 2.2) * 2, d = ramp(t, 0.9, 1.2), fix = ramp(t, s(1), s(1) + 0.35);
  return (
    <g>
      <G d="M540,560 V1180 M400,1190 H680" w={12} p={i} />
      <g transform={`rotate(${tip} 540 560)`}>
        <G d="M230,560 H850 M230,560 L120,820 M230,560 L340,820 M850,560 L740,820 M850,560 L960,820" w={8} p={i} />
        <G d="M100,822 a130,60 0 0,0 260,0 z M720,822 a130,60 0 0,0 260,0 z" w={9} o={i} />
        <g opacity={i}><G d={circle(230, 762, 50)} c={RED} w={8} /><NText x={230} y={780} size={52} c={RED}>60</NText></g>
        <NText x={850} y={780} size={150} c={RED} o={d}>?</NText>
      </g>
      <NText x={230} y={985} size={46} o={i}>LOAD</NText>
      <NText x={230} y={1040} size={36} o={i * 0.8}>computer model</NText>
      <NText x={850} y={985} size={46} o={d}>DAMAGE</NText>
      <NText x={850} y={1040} size={36} o={d * 0.8}>studies are mixed</NText>
      <G d={circle(540, 400, 64)} c={GREEN} w={11} p={fix} /><G d="M510,402 l22,24 l42,-48" c={GREEN} w={12} p={fix} />
    </g>
  );
};

const Fix: NeonScene = ({ s }) => {
  const t = useT(), up = ramp(t, 0.25, 1.15), k = ramp(t, s(1), s(1) + 0.4), sw = ramp(t, s(1) + 0.4, s(1) + 2.0), a = sw * 90 * rad;
  return (
    <g>
      <Bust x={360} y={920} k={1.12} deg={60 - up * 56} lift={up} neck={up > 0.7 ? GREEN : W} phone={GREEN} />
      <NText x={540} y={400} size={88} c={GREEN} o={up * (1 - ramp(t, s(1) - 0.3, s(1)))}>EYE LEVEL</NText>
      <g opacity={k}>
        <G d={circle(540, 370, 96)} w={9} />
        {sw > 0.01 ? <path d={`M540,370 L540,288 A82,82 0 0,1 ${540 + Math.sin(a) * 82},${370 - Math.cos(a) * 82} z`} fill={GREEN} opacity={0.75} /> : null}
        <G d={`M540,370 L${540 + Math.sin(a) * 78},${370 - Math.cos(a) * 78}`} c={GREEN} w={9} />
        <NText x={835} y={360} size={72} c={GREEN}>15 MIN</NText><NText x={835} y={415} size={42}>then look up</NText>
      </g>
    </g>
  );
};

// Phone sinks, head follows: ends on the hook's pose.
const Loop: NeonScene = ({ dur }) => {
  const t = useT(), d = ramp(t, 0.2, dur - 0.3);
  return <Bust x={470} y={940} k={1.12} deg={4 + d * 30} lift={1 - d} neck={d > 0.6 ? RED : W} phone={d > 0.6 ? RED : W} />;
};

export const TextNeck: React.FC<NeonProps> = (p) => (
  <Neon {...p} musicVolume={0.18} scenes={{ hook: Hook, tilt: Tilt, truth: Truth, fix: Fix, loop: Loop }}
    hot={/^(\d|pounds|easy|eye|level|break|low)/i} />
);

export const TextNeckCover: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <NText x={540} y={500} size={300} c={RED}>60 LB</NText>
      <NText x={540} y={640} size={104}>ON YOUR NECK?</NText>
      <Bust x={440} y={1130} k={1.3} deg={60} neck={RED} phone={RED} />
    </svg>
  </AbsoluteFill>
);
