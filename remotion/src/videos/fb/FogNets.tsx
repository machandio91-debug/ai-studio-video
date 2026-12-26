import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Desert Crops World: fog nets. Real desert / fog / crop footage, plus a drawn net for the part we have no real film of.
const ACC = '#7fe0ff';
const Clip: React.FC<{ src: string; from?: number; zoom?: [number, number]; origin?: string; dur: number; dark?: number; rate?: number }> = ({
  src, from = 0, zoom = [1, 1.1], origin = '50% 50%', dur, dark = 0, rate = 1,
}) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#17130e' }}>
      <OffthreadVideo muted playbackRate={rate} src={staticFile(`fb_fognets/clips/${src}.mp4`)} startFrom={Math.round(from * fps)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin }} />
      <AbsoluteFill style={{ background: dark ? `rgba(10,20,30,${dark})` : 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};
const Cut: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps) + 1)}>{children}</Sequence>;
};
const Tag: React.FC<{ text: string; at: number; top?: number; size?: number }> = ({ text, at, top = 1330, size = 40 }) => (
  <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', opacity: ramp(useT(), at, at + 0.3) }}>
    <span style={{ fontFamily: 'Montserrat', fontWeight: 800, fontSize: size, color: '#fff', background: 'rgba(8,14,20,0.66)', padding: '12px 28px', borderRadius: 14 }}>{text}</span>
  </div>
);

// Drawn net on a hill. fog: fog streaming, wet: drops on the mesh, flow: water in gutter, pipe and tank (0..1).
const X0 = 230, X1 = 850, Y0 = 560, Y1 = 900;
const Net: React.FC<{ t: number; fog?: number; wet?: number; flow?: number }> = ({ t, fog = 1, wet = 0, flow = 0 }) => (
  <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
    <defs>
      <linearGradient id="fn-h" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a9764a" /><stop offset="1" stopColor="#5d3c25" /></linearGradient>
      <filter id="fn-b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="30" /></filter>
    </defs>
    <path d="M0 1060 Q300 990 620 1010 Q860 1030 1080 1290 V1920 H0 Z" fill="url(#fn-h)" />
    <path d="M0 1240 Q360 1170 640 1230 T1080 1460 V1920 H0 Z" fill="#4a2f1d" opacity={0.6} />
    {[X0, X1].map((x) => <rect key={x} x={x - 9} y={510} width={18} height={x === X0 ? 530 : 545} rx={6} fill="#6b4a2e" />)}
    <line x1={X0} y1={530} x2={90} y2={1050} stroke="#d8c7a8" strokeWidth={4} /><line x1={X1} y1={530} x2={985} y2={1130} stroke="#d8c7a8" strokeWidth={4} />
    <rect x={X0} y={Y0} width={X1 - X0} height={Y1 - Y0} fill="#1b2b2d" opacity={0.35} />
    {Array.from({ length: 32 }).map((_, i) => <line key={i} x1={X0 + i * 20} y1={Y0} x2={X0 + i * 20} y2={Y1} stroke="#e7f0ee" strokeWidth={2.4} opacity={0.7} />)}
    {Array.from({ length: 18 }).map((_, i) => <line key={i} x1={X0} y1={Y0 + i * 20} x2={X1} y2={Y0 + i * 20} stroke="#e7f0ee" strokeWidth={2.4} opacity={0.7} />)}
    {Array.from({ length: 90 }).map((_, i) => {
      const x = X0 + 20 * Math.floor(rand(i) * 31), slide = flow > 0 ? ((rand(i + 5) + t * 0.45) % 1) : rand(i + 5);
      return <circle key={i} cx={x} cy={Y0 + 8 + slide * (Y1 - Y0 - 12)} r={5 + rand(i + 9) * 4} fill="#8fe6ff" opacity={rand(i + 3) < wet ? 0.95 : 0} />;
    })}
    <rect x={X0 - 14} y={Y1 + 4} width={X1 - X0 + 34} height={26} rx={8} fill="#cfd8dc" />
    <rect x={X0 - 8} y={Y1 + 9} width={(X1 - X0 + 20) * Math.min(1, flow * 3)} height={14} rx={6} fill="#39b8ee" />
    <path d="M862 918 C930 960 930 1080 900 1150" stroke="#cfd8dc" strokeWidth={24} fill="none" />
    <path d="M862 918 C930 960 930 1080 900 1150" stroke="#39b8ee" strokeWidth={12} fill="none" pathLength={1} strokeDasharray="1" strokeDashoffset={1 - ramp(flow, 0.3, 0.55)} />
    <rect x={770} y={1140} width={240} height={170} rx={18} fill="#e9eef0" /><rect x={782} y={1298 - 140 * ramp(flow, 0.5, 1)} width={216} height={140 * ramp(flow, 0.5, 1)} rx={10} fill="#39b8ee" />
    {Array.from({ length: 12 }).map((_, i) => {
      const x = ((rand(i) * 1500 + t * 170) % 1500) - 210;
      return <ellipse key={i} cx={x} cy={500 + rand(i + 20) * 420} rx={190} ry={52} fill="#fff" opacity={0.34 * fog} filter="url(#fn-b)" />;
    })}
  </svg>
);

const Hook: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(); const c = s(1);
  return (
    <AbsoluteFill>
      <Clip src="crack" dur={c} zoom={[1.05, 1.15]} />
      <Cut from={c} dur={dur - c}><Clip src="fog2" dur={dur - c} /></Cut>
      <Title text={t < c ? 'LETTUCE WITH ALMOST NO RAIN?' : 'CATCH THE CLOUDS'} t={1} color={t < c ? '#fff' : ACC} size={t < c ? 92 : 108} />
    </AbsoluteFill>
  );
};
const Problem: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(); const c = s(1);
  return (
    <AbsoluteFill>
      <Clip src="dry" dur={c} zoom={[1, 1.08]} />
      <Cut from={c} dur={dur - c}><Clip src="seaR" dur={dur - c} zoom={[1.05, 1.2]} /></Cut>
      {t < c ? <><Title text="Under 5 mm of rain a year" t={t} at={0.3} color="#ffd27a" /><Tag text="Similar desert, filmed in Namibia" at={0.4} /></>
        : <Title text="But the fog keeps coming" t={t} at={c} color={ACC} />}
    </AbsoluteFill>
  );
};
const NetS: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(); const c = s(1), w = c + (dur - c) * 0.62;
  return (
    <AbsoluteFill>
      <Clip src="seaL" dur={w} dark={0.2} />
      <Net t={t} wet={ramp(t, c + 0.3, w)} />
      <Cut from={w} dur={dur - w}><Clip src="web" dur={dur - w} zoom={[1.1, 1.25]} /></Cut>
      <Title text={t < c ? 'A net for fog' : t < w ? 'Drops stick to the mesh' : 'Like dew on a web'} t={t} at={t < c ? 0.1 : t < w ? c : w} color={t >= w ? ACC : '#fff'} />
    </AbsoluteFill>
  );
};
const Flow: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(); const c = s(2);
  return (
    <AbsoluteFill>
      <Clip src="seaL" from={2} dur={dur} dark={0.2} />
      <Net t={t} fog={0.7} wet={1} flow={ramp(t, 0.4, c)} />
      <Title text={t < c ? 'Net, gutter, pipe, tank' : 'No pump. No electricity.'} t={t} at={t < c ? 0.1 : c} color={t < c ? '#fff' : ACC} />
    </AbsoluteFill>
  );
};
const Proof: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(); const c = s(1), h = c + (dur - c) * 0.55;
  return (
    <AbsoluteFill>
      <Clip src="dry" from={5} dur={c} zoom={[1.15, 1.25]} dark={0.3} />
      {t < c ? (
        <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
          <g transform="translate(190 620)" opacity={ramp(t, 1.2, 1.6)}>
            {Array.from({ length: 15 }).map((_, i) => <React.Fragment key={i}><line x1={i * 20} y1={0} x2={i * 20} y2={280} stroke="#fff" strokeWidth={3} /><line x1={0} y1={i * 20} x2={280} y2={i * 20} stroke="#fff" strokeWidth={3} /></React.Fragment>)}
          </g>
          {[0, 1, 2].map((i) => {
            const f = ramp(t, 2.6 + i * 0.5, 3.1 + i * 0.5) * (i === 2 ? 0.5 : 1);
            return <g key={i} transform={`translate(${580 + i * 135} 640)`}>
              <path d="M34 0 h40 v44 q34 20 34 60 v126 q0 26 -26 26 h-56 q-26 0 -26 -26 v-126 q0 -40 34 -60 Z" fill="rgba(255,255,255,0.22)" stroke="#fff" strokeWidth={5} />
              <rect x={8} y={248 - 170 * f} width={92} height={170 * f} rx={14} fill="#39b8ee" /></g>;
          })}
        </svg>) : null}
      <Cut from={c} dur={h - c}><Clip src="lett" dur={h - c} zoom={[1.05, 1.18]} /></Cut>
      <Cut from={h} dur={dur - h}><Clip src="tom" dur={dur - h} zoom={[1.05, 1.18]} /></Cut>
      <Title text={t < c ? '1 m² = about 2.5 liters a day' : 'Lettuce, tomatoes, lemons'} t={t} at={t < c ? 1.2 : c} color={ACC} />
    </AbsoluteFill>
  );
};
const Twist: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(); const a = s(1), b = s(2);
  const grid = (alive: number, k: number) => (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: 94 }).map((_, i) => {
        const x = 120 + (i % 12) * 72, y = 520 + Math.floor(i / 12) * 88, on = (i * 37) % 94 < alive;
        return <g key={i} transform={`translate(${x} ${y})`} opacity={(on ? 1 : 0.22) * ramp(k, i * 0.008, i * 0.008 + 0.2)}>
          <rect width={52} height={34} fill={on ? ACC : '#8a7a68'} /><rect x={-4} y={-6} width={5} height={66} fill="#e9d9bb" /><rect x={51} y={-6} width={5} height={66} fill="#e9d9bb" /></g>;
      })}
    </svg>
  );
  return (
    <AbsoluteFill>
      <Clip src="fog2" from={3} dur={b} dark={0.45} />
      <Cut from={b} dur={dur - b}><Clip src="seaR" from={5} dur={dur - b} /></Cut>
      {t < b ? grid(t < a ? 94 : Math.round(94 - 85 * ramp(t, a + 0.2, a + 1.6)), t) : null}
      <Title text={t < a ? '15,000 liters a day' : t < b ? 'Only 9 of 94 left' : 'The fog never stopped'} t={t} at={t < a ? 0.6 : t < b ? a + 0.8 : b} color={t < a ? ACC : t < b ? '#ffb27a' : '#fff'} />
      {t < b ? <Tag text={t < a ? 'Chungungo, Chile, 1990s' : 'by 2002'} at={0.3} /> : null}
    </AbsoluteFill>
  );
};

export const FogNets: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Desert Crops World" accent={ACC} bg="#17130e" musicVolume={0.12}
    hot={/^(lettuce|rains|clouds|five|fog|mesh|drops|web|gutter|pump|electricity|liters|tomatoes|lemons|nine|stopped|repairs)[.,?]?$/i}
    scenes={{ hook: Hook, problem: Problem, net: NetS, flow: Flow, proof: Proof, twist: Twist }} />
);
