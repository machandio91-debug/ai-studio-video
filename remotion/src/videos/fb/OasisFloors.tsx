import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Desert Crops World: the three-floor oasis garden. Real footage, plus a drawn cross-section that shows all three floors at once.
const ACC = '#b6f06a';
const Clip: React.FC<{ src: string; from?: number; zoom?: [number, number]; origin?: string; pos?: string; dur: number; dark?: number; rate?: number }> = ({
  src, from = 0, zoom = [1, 1.1], origin = '50% 50%', pos = '50% 50%', dur, dark = 0, rate = 1,
}) => {
  const t = useT(); const { fps } = useVideoConfig();
  const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#17130e' }}>
      <OffthreadVideo muted playbackRate={rate} src={staticFile(`fb_oasis/clips/${src}.mp4`)} startFrom={Math.round(from * fps)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`, transformOrigin: origin }} />
      <AbsoluteFill style={{ background: dark ? `rgba(16,20,10,${dark})` : 'linear-gradient(180deg, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.6) 100%)' }} />
    </AbsoluteFill>
  );
};
const Cut: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps) + 1)}>{children}</Sequence>;
};
const Tag: React.FC<{ text: string; at: number; top?: number }> = ({ text, at, top = 1330 }) => (
  <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', opacity: ramp(useT(), at, at + 0.3) }}>
    <span style={{ fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: '#fff', background: 'rgba(8,14,10,0.66)', padding: '12px 28px', borderRadius: 14 }}>{text}</span>
  </div>
);
const Palm: React.FC<{ x: number; h: number; t: number; i: number }> = ({ x, h, t, i }) => (
  <g transform={`translate(${x} 1240)`}>
    <path d={`M-15 0 Q-4 ${-h / 2} -9 ${-h} H9 Q12 ${-h / 2} 17 0 Z`} fill="#8a5f3a" />
    {Array.from({ length: 12 }).map((_, k) => <line key={k} x1={-12} x2={12} y1={-h * (k + 0.6) / 12.5} y2={-h * (k + 0.9) / 12.5} stroke="#5d3d22" strokeWidth={5} />)}
    <g transform={`translate(0 ${-h}) rotate(${Math.sin(t * 1.3 + i) * 2})`}>
      {[-168, -145, -118, -90, -62, -35, -12, 14, 166].map((a, k) => <path key={a} transform={`rotate(${a})`} d="M0 0 Q90 -46 205 26 Q92 6 0 14 Z" fill={k % 2 ? '#3f8f3c' : '#56a848'} />)}
      {[-34, 0, 32].map((dx) => <g key={dx} transform={`translate(${dx} 22)`}>{Array.from({ length: 8 }).map((_, k) => <circle key={k} cx={(k % 3 - 1) * 9} cy={Math.floor(k / 3) * 13 + 4} r={7} fill="#d9632b" />)}</g>)}
    </g>
  </g>
);
// The garden: top / mid / low are 0..1 (how much of each floor is there); water 0..1 soaks the soil.
export const Garden: React.FC<{ t: number; top: number; mid: number; low: number; water?: number; labels?: boolean }> = ({ t, top, mid, low, water = 0, labels = true }) => {
  const L = (y: number, txt: string, o: number) => <g opacity={o}><rect x={38} y={y - 40} width={txt.length * 19 + 40} height={56} rx={14} fill="rgba(8,14,10,0.78)" /><text x={58} y={y} fontFamily="Montserrat" fontWeight={800} fontSize={36} fill="#fff">{txt}</text></g>;
  const grow = (k: number) => `scale(${0.4 + 0.6 * k})`;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs><linearGradient id="o-s" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f6b45a" /><stop offset="0.6" stopColor="#fbe0a4" /><stop offset="1" stopColor="#f3d29a" /></linearGradient>
        <linearGradient id="o-w" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1f7fd0" stopOpacity="0.75" /><stop offset="1" stopColor="#1f7fd0" stopOpacity="0" /></linearGradient>
        <linearGradient id="o-t" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a1c04" stopOpacity="0.75" /><stop offset="1" stopColor="#3a1c04" stopOpacity="0" /></linearGradient>
        <linearGradient id="o-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#9b6a3c" /><stop offset="1" stopColor="#4d3019" /></linearGradient></defs>
      <rect width={1080} height={1920} fill="url(#o-s)" /><circle cx={880} cy={520} r={74} fill="#fff3c4" /><circle cx={880} cy={520} r={112} fill="#fff3c4" opacity={0.35} />
      <path d="M0 1110 Q260 1000 520 1090 T1080 1040 V1300 H0 Z" fill="#e0a660" />
      <rect y={1240} width={1080} height={680} fill="url(#o-g)" />
      <rect x={0} y={1235} width={1080} height={150} fill="url(#o-w)" opacity={water} />
      <rect x={0} y={1236} width={1080 * water} height={14} fill="#4fc3f7" />
      <rect x={0} y={760} width={1080} height={480} fill="#274d1c" opacity={0.28 * top} />
      <g opacity={top}>{[150, 430, 720, 970].map((x, i) => <Palm key={x} x={x} h={(540 + 40 * (i % 2)) * (0.5 + 0.5 * top)} t={t} i={i} />)}</g>
      <g opacity={mid}>{[285, 575, 850].map((x, i) => (
        <g key={x} transform={`translate(${x} 1240) ${grow(mid)}`}><path d="M-12 0 Q-4 -60 -34 -118 L-16 -122 Q0 -76 4 -76 Q8 -92 34 -130 L46 -120 Q12 -60 14 0 Z" fill="#6b4527" />
          <circle cx={-46} cy={-166} r={66} fill="#3d7f3a" /><circle cx={44} cy={-172} r={70} fill="#4a9444" /><circle cx={0} cy={-216} r={64} fill="#5aa94f" />
          {Array.from({ length: 9 }).map((_, k) => <circle key={k} cx={-80 + rand(k + i * 20) * 170} cy={-250 + rand(k + 40 + i * 20) * 130} r={12} fill={i === 1 ? '#ffb23e' : i === 0 ? '#d6342c' : '#49552a'} />)}</g>))}</g>
      <g opacity={low}>{Array.from({ length: 18 }).map((_, i) => (
        <g key={i} transform={`translate(${30 + i * 60} 1240) ${grow(low)}`}>
          {i % 3 === 2 ? [-14, -5, 5, 14].map((d) => <path key={d} d={`M${d / 2} 0 Q${d} -50 ${d * 1.5 + Math.sin(t * 2 + i) * 3} -86`} stroke="#d2a93a" strokeWidth={7} fill="none" />)
            : <><ellipse cx={-14} cy={-16} rx={22} ry={16} fill="#6fc24f" /><ellipse cx={14} cy={-16} rx={22} ry={16} fill="#7fd45c" /><ellipse cx={0} cy={-28} rx={20} ry={16} fill="#97e56f" /></>}
        </g>))}</g>
      <rect width={1080} height={430} fill="url(#o-t)" />
      {labels ? <>{L(620, '3  Date palms', top)}{L(990, '2  Fruit trees', mid)}{L(1330, '1  Vegetables, grain, feed', low)}</> : null}
    </svg>
  );
};
const Hook: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), c = s(1);
  return <AbsoluteFill><Clip src="camel" pos="30% 50%" dur={c} zoom={[1, 1.08]} />
    {t >= c ? <Garden t={t} low={ramp(t, c, c + 0.5)} mid={ramp(t, c + 0.6, c + 1.1)} top={ramp(t, c + 1.2, c + 1.8)} /> : null}
    <Title text={t < c ? '3 harvests from 1 piece of desert?' : 'They stack them'} t={1} color={t < c ? '#fff' : ACC} size={t < c ? 90 : 104} /></AbsoluteFill>;
};
const Problem: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), h = s(0) + (s(1) - s(0)) * 0.42, c = s(1);
  return <AbsoluteFill><Clip src="dune" from={2} dur={h} /><Cut from={h} dur={c - h}><Clip src="wind" from={16.6} pos="64% 50%" dur={c - h} zoom={[1, 1.04]} /></Cut><Cut from={c} dur={dur - c}><Clip src="wind" from={8} pos="75% 50%" dur={dur - c} zoom={[1.1, 1.18]} /></Cut>
    <Title text={t < h ? 'Burning sun' : t < c ? 'Hot, dry wind' : 'Too harsh for most vegetables'} t={t} at={t < h ? 0.1 : t < c ? h : c} color="#ffd27a" size={92} /></AbsoluteFill>;
};
const Top: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), c = s(1), m = c + (dur - c) * 0.5;
  return <AbsoluteFill><Garden t={t} top={ramp(t, 0.2, 1.1)} mid={0} low={0} /><Cut from={c} dur={m - c}><Clip src="palmup" from={1} dur={m - c} /></Cut><Cut from={m} dur={dur - m}><Clip src="dates" from={3} pos="78% 50%" dur={dur - m} /></Cut>
    <Title text={t < c ? 'First, the top floor' : 'Date palms, about 10 m tall'} t={t} at={t < c ? 0.1 : c} /></AbsoluteFill>;
};
const Middle: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), h = s(1) * 0.42, c = s(1);
  return <AbsoluteFill><Garden t={t} top={1} mid={ramp(t, 0.2, 1)} low={0} /><Cut from={h} dur={c - h}><Clip src="pom" from={2} dur={c - h} /></Cut><Cut from={c} dur={dur - c}><Clip src="canopy" from={1} dur={dur - c} /></Cut>
    <Title text={t < c ? 'Then the fruit trees' : 'Broken shade, softer light'} t={t} at={t < c ? 0.1 : c} color={t < c ? '#fff' : ACC} />{t >= h && t < c ? <Tag text="Pomegranate" at={h} /> : null}</AbsoluteFill>;
};
const Ground: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), h = s(1) * 0.45, c = s(1);
  return <AbsoluteFill><Garden t={t} top={1} mid={1} low={t < h ? ramp(t, 0.3, 1.2) : 1} water={ramp(t, c, c + 1.4)} labels={t < h} /><Cut from={h} dur={c - h}><Clip src="plots" from={18} dur={c - h} rate={1.4} /></Cut>
    <Title text={t < c ? 'Coolest at the bottom' : 'One watering, three floors'} t={t} at={t < c ? 0.1 : c} color={t < c ? '#fff' : ACC} />{t >= h && t < c ? <Tag text="Garden plots seen from above" at={h} /> : null}</AbsoluteFill>;
};
const Proof: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), a = s(1), b = s(2);
  const Station: React.FC<{ x: number }> = ({ x }) => <g transform={`translate(${x} 1240)`}><rect x={-6} y={-240} width={12} height={240} fill="#eceff1" /><rect x={-34} y={-190} width={68} height={62} rx={8} fill="#fff" stroke="#90a4ae" strokeWidth={5} />
    <g transform={`translate(0 -244) scale(${Math.cos(t * 5)} 1)`}><rect x={-50} y={-4} width={100} height={8} fill="#37474f" /><circle cx={-50} r={14} fill="#e53935" /><circle cx={50} r={14} fill="#e53935" /></g></g>;
  const half = (x: number, full: boolean) => <div style={{ position: 'absolute', left: x, top: 0, width: 540, height: 1920, overflow: 'hidden', borderRight: full ? undefined : '8px solid #fff' }}><div style={{ position: 'absolute', left: -270, width: 1080, height: 1920 }}><Garden t={t} top={1} mid={full ? 1 : 0} low={full ? 1 : 0} labels={false} /><svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}><Station x={480} /></svg></div></div>;
  const res = ['Cooler', 'More humid', 'Less windy'];
  return <AbsoluteFill><Clip src="dates" from={8} pos="78% 50%" dur={a} />{t >= a ? <>{half(0, false)}{half(540, true)}
      <div style={{ position: 'absolute', top: 1400, left: 0, width: 540, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, color: '#fff' }}>Palms only</div>
      <div style={{ position: 'absolute', top: 1400, left: 540, width: 540, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, color: ACC }}>Three floors</div></> : null}
    {t >= b ? res.map((r, i) => { const at = b + 1.9 + i * 0.95; return <div key={r} style={{ position: 'absolute', left: 580, top: 470 + i * 92, opacity: ramp(t, at, at + 0.25), fontFamily: 'Montserrat', fontWeight: 900, fontSize: 52, color: '#0d1a08', background: ACC, padding: '8px 26px', borderRadius: 18 }}>{r}</div>; }) : null}
    <Title text={t < a ? 'Does it work?' : t < b ? 'Two weather stations, Tunisia' : 'Three years of data'} t={t} at={t < a ? 0.1 : t < b ? a : b} color={t < b ? '#fff' : ACC} /></AbsoluteFill>;
};
const Twist: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), c = s(1), k = 1 - ramp(t, c + 1, c + 2.4);
  return <AbsoluteFill><Clip src="palmup" from={3} dur={c} />{t >= c ? <Garden t={t} top={1} mid={k} low={k} /> : null}
    <Title text={t < c ? 'Newer farms: only palms' : 'A roof with no rooms'} t={t} at={t < c ? 0.1 : c} color={'#fff'} size={92} /></AbsoluteFill>;
};
export const OasisFloors: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Desert Crops World" accent={ACC} bg="#17130e" musicVolume={0.12} hot={/three|roof|palms?|shade|ten|cooler|humid|windy|stack|rooms/i}
    scenes={{ hook: Hook, problem: Problem, top: Top, middle: Middle, ground: Ground, proof: Proof, twist: Twist }} />
);
