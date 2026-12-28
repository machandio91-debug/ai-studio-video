import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ramp, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Nature & Wildlife World: meerkat school. Real clips (Pixabay) + a small drawn scorpion that shows what each lesson serves.
const ACC = '#ffd766';
const Clip: React.FC<{ src: string; from?: number; dur: number; rate?: number; zoom?: [number, number]; origin?: string }> = ({ src, from = 0, dur, rate = 1, zoom = [1, 1.07], origin = '50% 60%' }) => {
  const t = useT(); const { fps } = useVideoConfig(); const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  return <AbsoluteFill style={{ overflow: 'hidden', background: '#0b120c' }}>
    <OffthreadVideo muted playbackRate={rate} src={staticFile(`fb_meerkat/clips/${src}.mp4`)} startFrom={Math.round(from * fps)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 60%, rgba(0,0,0,0.65) 100%)' }} /></AbsoluteFill>;
};
const At: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps) + 1)}>{children}</Sequence>;
};
// state: 0 dead (upside down), 1 alive without the sting, 2 whole
export const Scorpion: React.FC<{ state: 0 | 1 | 2; t?: number; color?: string }> = ({ state, t = 0, color = '#f0a03c' }) => {
  const c = state === 0 ? '#9a9a94' : color, w = state === 0 ? 0 : Math.sin(t * 9) * 5;
  return <g transform={state === 0 ? 'translate(0 -48) rotate(180)' : undefined} stroke={c} fill="none" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round">
    {[-34, -10, 14, 38].map((x, i) => <g key={x}><path d={`M${x} 14 l${-10 + (i % 2 ? w : -w)} 26 l-8 20`} /></g>)}
    <ellipse cx={0} cy={0} rx={62} ry={24} fill={c} stroke="none" /><circle cx={66} cy={-2} r={17} fill={c} stroke="none" />
    <path d="M74 6 Q100 24 122 8" /><path d="M118 10 q22 -26 32 -4 M118 10 q28 8 32 -4" />
    <path d={`M-58 -4 Q-112 -14 ${-108 + w * 0.6} -66 Q-100 -104 -62 -100`} strokeWidth={15} />
    {state === 1 ? <g stroke="#ff5d5d" strokeWidth={9}><path d="M-60 -122 l34 36 M-26 -122 l-34 36" /></g> : <path d="M-66 -110 Q-34 -112 -26 -80 Q-46 -92 -66 -90 Z" fill={state === 0 ? c : '#ff5d5d'} stroke="none" />}
    <circle cx={71} cy={-6} r={4} fill="#16110a" stroke="none" />
  </g>;
};
const Card: React.FC<{ state: 0 | 1 | 2; text: string; at: number; until?: number }> = ({ state, text, at, until = 999 }) => {
  const t = useT(), o = ramp(t, at, at + 0.25) * (1 - ramp(t, until, until + 0.2)), p = 0.85 + 0.15 * ramp(t, at, at + 0.25);
  return <div style={{ position: 'absolute', left: 90, right: 90, top: 1225, height: 230, opacity: o, transform: `scale(${p})`, borderRadius: 36, background: 'rgba(20,14,6,0.82)', border: `6px solid ${ACC}`, display: 'flex', alignItems: 'center' }}>
    <svg width={360} height={220} viewBox="-165 -135 330 220"><Scorpion state={state} t={t} /></svg>
    <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 58, color: '#fff', lineHeight: 1.05, flex: 1, paddingRight: 24 }}>{text}</div></div>;
};
const Hook: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1);
  return <AbsoluteFill>
    <div style={{ position: 'absolute', top: 0, left: 0, width: 1080, height: 1920 }}><Clip src="pup" dur={b} zoom={[1.02, 1.14]} /></div>
    <div style={{ position: 'absolute', right: 50, top: 460, width: 400, height: 400, borderRadius: 200, overflow: 'hidden', border: `10px solid ${ACC}`, transform: `scale(${0.75 + 0.25 * ramp(t, 0, 0.25)})` }}>
      <OffthreadVideo muted src={staticFile('fb_meerkat/clips/scorp1.mp4')} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>
    <At from={b} dur={dur - b}><Clip src="stand" dur={dur - b} origin="50% 30%" /></At>
    <Title text={t < b ? 'Teach a baby to eat THIS?' : 'Meerkat school: 3 lessons'} t={1} size={94} top={t < b ? 210 : 1230} color={t < b ? '#fff' : ACC} /></AbsoluteFill>;
};
const One: React.FC<SceneProps> = ({ s, dur }) => <AbsoluteFill><Clip src="give" dur={dur} /><Title text="Lesson 1" t={useT()} size={110} color={ACC} /><Card state={0} text="Already dead" at={s(1) + 0.9} /></AbsoluteFill>;
const Two: React.FC<SceneProps> = ({ s, dur }) => {
  const m = s(1) + (dur - s(1)) * 0.38;
  return <AbsoluteFill><Clip src="scorp1" from={0.5} dur={m} /><At from={m} dur={dur - m}><Clip src="lean" dur={dur - m} /></At>
    <Title text="Lesson 2" t={useT()} size={110} color={ACC} /><Card state={1} text="Alive, often no sting" at={m + 0.1} /></AbsoluteFill>;
};
const Three: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(2), e = Math.max(b + 2, dur - 3.4);
  return <AbsoluteFill><Clip src="scorp2" dur={b} /><At from={b} dur={e - b}><Clip src="watch" dur={e - b} /></At><At from={e} dur={dur - e}><Clip src="group" dur={dur - e} /></At>
    <Title text={t < b ? 'Lesson 3' : t < e ? 'It ran? Try again.' : 'Class dismissed'} t={t} at={t < b ? 0 : t < e ? b : e} size={t < b ? 110 : 96} top={t >= b && t < e ? 1250 : 210} color={ACC} />
    <Card state={2} text="Whole, sting and all" at={s(1) + 0.4} until={b - 0.2} /></AbsoluteFill>;
};
export const Meerkat: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Nature & Wildlife World" accent={ACC} bg="#0b120c" musicVolume={0.13} hot={/scorpion|three|dead|live|bitten|sting|whole|nudges|back/i}
    scenes={{ hook: Hook, one: One, two: Two, three: Three }} />
);
