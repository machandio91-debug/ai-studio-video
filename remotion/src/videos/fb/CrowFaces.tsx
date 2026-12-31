import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Nature & Wildlife World: wild crows remember a mask (Seattle field study). Real clips (Pixabay) + our own drawn mask and crow map.
const ACC = '#ffcf4a', RED = '#ff5647', INK = '#17120f';
const Clip: React.FC<{ src: string; from?: number; dur: number; zoom?: [number, number]; down?: number }> = ({ src, from = 0, dur, zoom = [1, 1.07], down = 0 }) => {
  const t = useT(); const { fps } = useVideoConfig(); const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  const m = down ? 'linear-gradient(180deg, transparent 0, #000 190px)' : undefined;
  return <AbsoluteFill style={{ overflow: 'hidden', background: '#10170f' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: down, height: 1920, WebkitMaskImage: m, maskImage: m }}><OffthreadVideo muted src={staticFile(`fb_crow/clips/${src}.mp4`)} startFrom={Math.round(from * fps)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: '50% 45%' }} /></div>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.6) 20%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.6) 100%)' }} /></AbsoluteFill>;
};
const At: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps) + 1)}>{children}</Sequence>;
};
// Our own rubber mask: heavy brow, big nose. kind 1 = the calm "other" mask.
export const Mask: React.FC<{ x: number; y: number; k: number; rot?: number; kind?: 0 | 1 }> = ({ x, y, k, rot = 0, kind = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`} stroke={INK} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
    {kind ? <><path d="M-120 -40 C-120 -170 120 -170 120 -40 C124 90 60 170 0 170 C-60 170 -124 90 -120 -40 Z" fill="#8fc3e8" /><path d="M-126 -50 C-110 -190 110 -190 126 -50 C80 -110 -80 -110 -126 -50 Z" fill="#f2f2ee" /><circle cx={-46} cy={-20} r={17} fill={INK} /><circle cx={46} cy={-20} r={17} fill={INK} /><path d="M0 0 L-16 44 H16 M-46 92 Q0 122 46 92" fill="none" /></>
      : <><path d="M-150 -60 C-210 -210 -90 -250 -40 -224 C10 -262 120 -250 142 -190 C196 -160 176 -90 150 -60 C186 60 130 190 0 200 C-130 190 -186 60 -150 -60 Z" fill="#5a3522" /><path d="M-118 -60 C-118 -130 118 -130 118 -60 C132 60 88 150 0 154 C-88 150 -132 60 -118 -60 Z" fill="#e8925a" /><path d="M-124 -52 C-90 -104 -20 -84 0 -62 C20 -84 90 -104 124 -52 C84 -40 30 -36 0 -34 C-30 -36 -84 -40 -124 -52 Z" fill="#5a3522" />
        <circle cx={-50} cy={-10} r={19} fill="#fff" /><circle cx={50} cy={-10} r={19} fill="#fff" /><circle cx={-46} cy={-8} r={7} fill={INK} /><circle cx={46} cy={-8} r={7} fill={INK} /><path d="M-20 -26 C-60 40 -40 62 0 62 C40 62 60 40 20 -26 Z" fill="#d9773f" /><rect x={-58} y={86} width={116} height={36} rx={14} fill="#fff" /><path d="M-29 86 V122 M0 86 V122 M29 86 V122" strokeWidth={6} /></>}</g>
);
const Walker: React.FC<{ x: number; y: number; k: number; t: number; kind?: 0 | 1 }> = ({ x, y, k, t, kind = 0 }) => { const a = Math.sin(t * 7) * 24, b = Math.abs(Math.sin(t * 7)) * -12; return (
  <g transform={`translate(${x} ${y + b}) scale(${k})`} stroke={INK} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round">
    {[a, -a].map((r, i) => <g key={i} transform={`translate(0 330) rotate(${r})`}><path d="M-28 -10 H28 L24 200 H70 V232 H-26 Z" fill={i ? '#33415c' : '#27324a'} /></g>)}
    <path d="M-92 120 C-92 70 92 70 92 120 L78 350 H-78 Z" fill={kind ? '#5f8f6a' : '#c9b48a'} /><g transform={`translate(70 130) rotate(${a})`}><path d="M-20 0 H24 L18 170 H-14 Z" fill={kind ? '#4f7a59' : '#b39d72'} /></g><Mask x={0} y={0} k={0.72} kind={kind} /></g>); };
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{children}</svg>;
const Kraa: React.FC<{ x: number; y: number; at: number; t: number; k?: number; rot?: number }> = ({ x, y, at, t, k = 1, rot = 0 }) => { const p = ramp(t, at, at + 0.14); return p <= 0 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot + 3 * Math.sin(t * 20 + at)}) scale(${k * (0.5 + 0.5 * p)})`}><path d="M-170 0 L-200 -60 L-130 -58 L-110 -110 L-50 -76 L0 -122 L46 -76 L112 -108 L128 -56 L200 -58 L168 0 L204 54 L128 56 L108 108 L46 74 L0 118 L-48 74 L-112 106 L-128 54 L-202 58 Z" fill={RED} stroke={INK} strokeWidth={10} strokeLinejoin="round" /><text textAnchor="middle" y={27} fontFamily="Montserrat" fontWeight={900} fontSize={78} fill="#fff">KRAA!</text></g>); };
export const Bubble: React.FC<{ x: number; y: number; k: number; children: React.ReactNode }> = ({ x, y, k, children }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><circle cx={-150} cy={215} r={22} fill="#fff" stroke={INK} strokeWidth={8} /><circle cx={-105} cy={165} r={34} fill="#fff" stroke={INK} strokeWidth={8} /><path d="M-150 60 C-220 20 -200 -90 -110 -90 C-90 -170 60 -180 90 -110 C190 -120 220 0 150 50 C140 140 -110 150 -150 60 Z" fill="#fff" stroke={INK} strokeWidth={9} />{children}</g>
);
const You: React.FC = () => <g stroke={INK} strokeWidth={9} strokeLinecap="round"><circle cy={-24} r={66} fill="#f0b98d" /><path d="M-68 -34 C-60 -120 60 -120 68 -34 C30 -66 -30 -66 -68 -34 Z" fill="#33231c" /><circle cx={-24} cy={-14} r={5} fill={INK} /><circle cx={24} cy={-14} r={5} fill={INK} /><path d="M-20 14 Q0 30 20 14" fill="none" /></g>;

const Hook: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1);
  return <AbsoluteFill><Clip src="alert" from={0} dur={dur} zoom={[1, 1.1]} down={330} />
    <Svg><Bubble x={800} y={690 + 8 * Math.sin(t * 3)} k={0.86 + 0.24 * ramp(t, b, b + 0.25)}><You /></Bubble></Svg>
    <Title text={t < b ? 'Be nice to crows' : 'They remember YOUR face'} t={1} size={98} color={t < b ? '#fff' : ACC} /></AbsoluteFill>;
};
const Trap: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1), net = ramp(t, b * 0.55, b * 0.55 + 0.3) * (1 - ramp(t, b, b + 0.35));
  return <AbsoluteFill><Clip src="walk" from={0} dur={dur} down={330} />
    <Svg><g opacity={net}>{[...Array(11)].map((_, i) => <g key={i} stroke="#fff" strokeWidth={6} opacity={0.75}><path d={`M${-60 + i * 120} 560 L${-60 + i * 120 + 240} 1420`} /><path d={`M${1140 - i * 120} 560 L${1140 - i * 120 - 240} 1420`} /></g>)}</g>
      <Mask x={225} y={715 + 10 * Math.sin(t * 3)} k={1.0 * ramp(t, 0, 0.2)} rot={6 * Math.sin(t * 2.4)} /></Svg>
    <Title text={t < b ? 'They wore THIS mask' : 'Then: set free'} t={t} at={t < b ? 0 : b} size={100} color={t < b ? ACC : '#fff'} /></AbsoluteFill>;
};
const Back: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1), c = s(2);
  return <AbsoluteFill><Clip src="look" from={3.6} dur={b} down={330} />{t >= b ? <At from={b} dur={c - b}><Clip src="call" from={0} dur={c - b} zoom={[1.05, 1.16]} /></At> : null}{t >= c ? <At from={c} dur={dur - c}><Clip src="call" from={4.6} dur={dur - c} /></At> : null}
    <Svg>{t < b ? <Walker x={1200 - 330 * ramp(t, 0, b)} y={870} k={1.1} t={t} /> : t < c ? <><Mask x={200} y={580} k={0.72} rot={7 * Math.sin(t * 22)} /><Kraa x={720} y={600} at={b + 0.1} t={t} /><Kraa x={330} y={1310} at={b + 0.7} t={t} k={0.85} rot={-8} /><Kraa x={780} y={1330} at={b + 1.2} t={t} k={0.75} rot={9} /></> : <Mask x={850} y={610} k={0.9 * ramp(t, c, c + 0.2)} kind={1} />}</Svg>
    <Title text={t < b ? 'The mask came back' : t < c ? 'They SCREAMED at it' : 'Another mask? Meh.'} t={t} at={t < b ? 0 : t < c ? b : c} size={96} color={t < b ? '#fff' : t < c ? RED : '#bfe3ff'} /></AbsoluteFill>;
};
const Spread: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), a = s(1), b = s(2);
  return <AbsoluteFill><Clip src="flock" from={0} dur={b} zoom={[1, 1.06]} />{t >= b ? <At from={b} dur={dur - b}><Clip src="pair" from={0} dur={dur - b} zoom={[1.05, 1.25]} /></At> : null}
    <Svg>{t < b ? [[250, 480], [800, 600], [330, 1010], [830, 1090]].map((p, i) => <Kraa key={i} x={p[0]} y={p[1] + 60} at={a + 0.25 + i * 0.35} t={t} k={0.72} rot={i % 2 ? 7 : -7} />) : <Bubble x={855} y={590} k={0.86 * ramp(t, b + 0.2, b + 0.45)}><Mask x={0} y={-16} k={0.5} /></Bubble>}</Svg>
    <Title text={t < a ? 'Now the strange part' : t < b ? 'NEVER trapped. Angry too.' : 'Parents taught them'} t={t} at={t < a ? 0 : t < b ? a : b} size={t < a || t >= b ? 96 : 88} color={t < a ? '#fff' : t < b ? RED : ACC} /></AbsoluteFill>;
};
const Bird: React.FC<{ x: number; y: number; c: string; f: number }> = ({ x, y, c, f }) => <path transform={`translate(${x} ${y}) scale(${f} 1)`} d="M-52 6 L-28 -4 C-22 -30 14 -32 24 -8 L74 26 L30 24 C18 40 -10 38 -22 14 Z" fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
export const Crowd: React.FC<{ p: number; t: number }> = ({ p, t }) => <>{[...Array(24)].map((_, i) => { const on = i % 2 === 0 || p > (i + 1) / 25, x = 165 + (i % 6) * 150, y = 560 + Math.floor(i / 6) * 200; return <g key={i} opacity={on ? 1 : 0.28}><Bird x={x} y={y + (on ? 7 * Math.sin(t * 16 + i * 2) : 0)} c={on ? RED : '#6d6a66'} f={i % 4 > 1 ? -1 : 1} />{on ? <path d={`M${x + (i % 4 > 1 ? 1 : -1) * 60} ${y - 16} l${(i % 4 > 1 ? 1 : -1) * 24} -14 M${x + (i % 4 > 1 ? 1 : -1) * 62} ${y + 6} l${(i % 4 > 1 ? 1 : -1) * 30} 0`} stroke="#fff" strokeWidth={7} strokeLinecap="round" /> : null}</g>; })}</>;
const Double: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1), a = b * 0.5;
  return <AbsoluteFill>{t < b ? <><AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #3d4a37, #131a12)' }} /><Svg><Crowd p={ramp(t, a, a + 1.2)} t={t} /></Svg></> : <At from={b} dur={dur - b}><Clip src="alert" from={5} dur={dur - b} zoom={[1, 1.16]} down={330} /></At>}
    <Title text={t < a ? 'Five years later...' : t < b ? 'It had DOUBLED' : 'What do they say about YOU?'} t={t} at={t < a ? 0 : t < b ? a : b} size={t < a ? 98 : t < b ? 112 : 88} color={t < a ? '#fff' : t < b ? RED : ACC} />
    {t < b ? <div style={{ position: 'absolute', left: 0, right: 0, top: 1330, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 36, color: '#fff' }}>how often crows scolded the mask, one site</div> : null}</AbsoluteFill>;
};
export const CrowFaces: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Nature & Wildlife World" accent={ACC} bg="#10170f" musicVolume={0.13} ctaTop={1230} hot={/crows?|face|mask|trapped|screaming|crazy|never|parents|doubled|five/i}
    scenes={{ hook: Hook, trap: Trap, back: Back, spread: Spread, double: Double }} />
);
