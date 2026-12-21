import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Reel, ReelProps, SceneProps, Title, rand, ramp, useT } from './ReelBase';

// Desert Crops World: how a qanat (karez) brings water to desert fields by gravity. Original flat-vector cross-section.
const SKY = '#ffe2a6';
const SOIL = '#c98d52';
const DEEP = '#a8703f';
const WATER = '#3fb4ff';
const GREEN = '#59c25e';

// Cross-section: hills on the left, aquifer, a tunnel sloping gently to fields on the right.
const tunnelY = (x: number) => 1180 + (x - 120) * 0.09; // gentle slope down to the right
// Ground surface falls from the hills to the fields, where the tunnel comes out (x = 880).
const surf = (x: number) => (x < 880 ? 640 + Math.pow(Math.max(0, x - 200) / 680, 1.6) * 600 : 1240);
const groundPath = 'M 0 1920 ' + Array.from({ length: 55 }).map((_, i) => `L ${i * 20} ${surf(i * 20)}`).join(' ') + ' L 1080 1240 L 1080 1920 Z';
const Section: React.FC<{ t: number; dig: number; flow: number; shafts: number; fields: number }> = ({ t, dig, flow, shafts, fields }) => {
  const endX = 120 + 760 * dig;
  return (
    <svg width={1080} height={1920} style={{ position: 'absolute' }}>
      <rect x={0} y={0} width={1080} height={1920} fill={SKY} />
      <circle cx={880} cy={520} r={80} fill="#fff4cf" />
      <path d={groundPath} fill={SOIL} />
      <path d="M 0 1100 Q 200 1060 420 1150 L 420 1420 Q 200 1380 0 1400 Z" fill={WATER} opacity={0.45} />
      <text x={60} y={1270} fontFamily="Montserrat" fontWeight={800} fontSize={36} fill="#0b4a73">water layer</text>
      <rect x={0} y={1420} width={1080} height={500} fill={DEEP} />
      {/* tunnel */}
      <line x1={120} y1={tunnelY(120)} x2={endX} y2={tunnelY(endX)} stroke="#5a3a1e" strokeWidth={40} strokeLinecap="round" />
      <line x1={120} y1={tunnelY(120)} x2={120 + (endX - 120) * flow} y2={tunnelY(120 + (endX - 120) * flow)} stroke={WATER} strokeWidth={20}
        strokeLinecap="round" strokeDasharray="30 12" strokeDashoffset={-t * 80} />
      {/* shafts */}
      {Array.from({ length: 7 }).map((_, i) => {
        const x = 230 + i * 110;
                const o = ramp(shafts * 7, i, i + 1);
        return (
          <g key={i} opacity={o}>
            <rect x={x - 12} y={surf(x)} width={24} height={tunnelY(x) - surf(x)} fill="#6e4a2a" />
            <ellipse cx={x} cy={surf(x)} rx={36} ry={12} fill="#8a5d34" />
          </g>
        );
      })}
      {/* fields at the outlet */}
      {[0, 1].map((i) => (
        <g key={i} opacity={fields}>
          <rect x={900 + (i % 2) * 90} y={1240 - 8} width={80} height={30} rx={8} fill={GREEN} />
        </g>
      ))}
      {Array.from({ length: 8 }).map((_, i) => (
        <path key={i} d={`M ${905 + i * 22} 1235 q -10 -40 0 -${50 + rand(i) * 30}`} stroke={GREEN} strokeWidth={10} fill="none"
          strokeLinecap="round" opacity={fields} />
      ))}
    </svg>
  );
};

const Hook: React.FC<SceneProps> = () => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Section t={t} dig={0} flow={0} shafts={0} fields={ramp(t, 3, 5)} />
      <div style={{ position: 'absolute', top: 400, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
        fontSize: 64, color: '#7a3a10', opacity: ramp(t, 0.4, 0.8) }}>no pumps · no engines</div>
      <Title t={t} text="WATER WITHOUT MACHINES" color="#fff" size={84} />
    </AbsoluteFill>
  );
};

const Tunnel: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  const dig = ramp(t, 0.3, dur - 1.5);
  return (
    <AbsoluteFill>
      <Section t={t} dig={dig} flow={ramp(t, 1, dur)} shafts={0} fields={0.3} />
      <Title t={t} text="A GENTLE SLOPE" color="#fff" size={96} />
    </AbsoluteFill>
  );
};

const Shafts: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Section t={t} dig={1} flow={1} shafts={ramp(t, s(1) - 0.3, s(1) + 2.5)} fields={ramp(t, 0.3, 1.5)} />
      <Title t={t} text={t > s(1) - 0.2 ? 'WELLS FOR AIR' : 'GRAVITY DOES IT'} color="#fff" size={96} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = ({ s }) => {
  const t = useT();
  const n = ramp(t, s(1), s(1) + 1.6);
  return (
    <AbsoluteFill style={{ background: '#d9a466' }}>
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>
        {/* aerial view: a line of shaft craters leading to green fields */}
        {Array.from({ length: 11 }).map((_, i) => {
          const x = 140 + i * 72 + Math.sin(i * 0.7) * 20, y = 520 + i * 70;
          return (
            <g key={i} opacity={ramp(t, i * 0.15, i * 0.15 + 0.3)}>
              <circle cx={x} cy={y} r={34} fill="#b98249" />
              <circle cx={x} cy={y} r={16} fill="#5a3a1e" />
            </g>
          );
        })}
        {Array.from({ length: 9 }).map((_, i) => (
          <rect key={i} x={560 + (i % 3) * 150} y={1120 + Math.floor(i / 3) * 110} width={130} height={90} rx={14} fill={GREEN}
            opacity={ramp(t, 1.5 + i * 0.1, 2 + i * 0.1)} />
        ))}
      </svg>
      <div style={{ position: 'absolute', top: 380, left: 0, right: 0, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900,
        fontSize: 72, color: '#5a2a0c', opacity: n }}>~2,500 years old</div>
      <Title t={t} text="QANAT · KAREZ" color="#fff" size={104} />
    </AbsoluteFill>
  );
};

export const Qanat: React.FC<ReelProps> = (p) => (
  <Reel {...p} scenes={{ hook: Hook, tunnel: Tunnel, shafts: Shafts, twist: Twist }} accent={GREEN} page="Desert Crops World"
    hot={/\d|QANATS|KAREZ|GRAVITY|TUNNEL|WATER/} bg={SKY} />
);
