import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Nature & Wildlife World: chameleons change color mostly to signal. Real clips (Pixabay) + a drawn look at the crystals in the skin.
const ACC = '#ffd34d';
const Clip: React.FC<{ src: string; from?: number; dur: number; zoom?: [number, number]; origin?: string }> = ({ src, from = 0, dur, zoom = [1, 1.08], origin = '50% 45%' }) => {
  const t = useT(); const { fps } = useVideoConfig(); const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  return <AbsoluteFill style={{ overflow: 'hidden', background: '#0b120c' }}>
    <OffthreadVideo muted src={staticFile(`fb_chameleon/clips/${src}.mp4`)} startFrom={Math.round(from * fps)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)' }} /></AbsoluteFill>;
};
const At: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps) + 1)}>{children}</Sequence>;
};
export const Board: React.FC<{ up: number }> = ({ up }) => (
  <div style={{ position: 'absolute', left: -400, right: -400, bottom: -40, height: 700, perspective: 900, transform: `translateY(${(1 - up) * 720}px)` }}>
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%', transform: 'rotateX(58deg) scale(1.15, 1.55)', backgroundImage: 'conic-gradient(#f4efe2 25%, #17151a 0 50%, #f4efe2 0 75%, #17151a 0)', backgroundSize: '320px 320px', boxShadow: '0 0 60px rgba(0,0,0,0.8)' }} /></div>
);
const Hook: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return <AbsoluteFill><Clip src="veiled" from={3} dur={dur} zoom={[1.02, 1.12]} origin="45% 40%" /><Board up={0.5 + 0.27 * ramp(t, 0, 0.6)} />
    <Title text={t < dur * 0.5 ? 'Chameleon + chessboard?' : 'It will NOT match'} t={1} size={94} color={t < dur * 0.5 ? '#fff' : ACC} /></AbsoluteFill>;
};
const Myth: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1);
  return <AbsoluteFill><Clip src="eye" from={11} dur={b} zoom={[1, 1.1]} /><At from={b} dur={dur - b}><Clip src="spots" from={2} dur={dur - b} /></At>
    <Title text={t < b ? 'Not mainly for hiding' : 'It is TALKING'} t={t} at={t < b ? 0 : b} size={t < b ? 92 : 112} color={t < b ? '#fff' : ACC} /></AbsoluteFill>;
};
const Rival: React.FC<SceneProps> = ({ dur }) => {
  const t = useT(), c = dur * 0.56;
  return <AbsoluteFill><Clip src="green" from={3} dur={c} zoom={[1, 1.1]} /><At from={c} dur={dur - c}><Clip src="red" from={1} dur={dur - c} zoom={[1.02, 1.12]} /></At>
    <Title text={t < c ? 'From green...' : '...to hot colors'} t={t} at={t < c ? 0 : c} size={96} color={t < c ? '#a8f06a' : '#ff9c4a'} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 345, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 36, color: '#fff', textShadow: '0 3px 12px rgba(0,0,0,0.8)' }}>panther chameleons (two different animals)</div></AbsoluteFill>;
};
// Crystal lattice: gap 0 = packed (blue) .. 1 = spread (yellow, then red).
type C3 = [number, number, number];
const STOPS: C3[] = [[70, 150, 255], [120, 220, 120], [255, 214, 60], [255, 92, 56]];
export const tint = (p: number) => { const x = Math.min(0.999, Math.max(0, p)) * 3, i = Math.floor(x), f = x - i; return `rgb(${STOPS[i].map((v, k) => Math.round(v + (STOPS[i + 1][k] - v) * f)).join(',')})`; };
export const Lattice: React.FC<{ gap: number; t: number; cy?: number; h?: number }> = ({ gap, t, cy = 1010, h = 1920 }) => {
  const d = 104 + 46 * gap, c = tint(gap), cells: React.ReactNode[] = [];
  for (let r = -4; r <= 4; r++) for (let q = -5; q <= 5; q++) {
    const x = 540 + (q + (r % 2 ? 0.5 : 0)) * d, y = cy + r * d * 0.866, k = Math.hypot(x - 540, y - cy); if (k > 400) continue;
    const w = 3 * Math.sin(t * 3 + rand(r * 11 + q + 60) * 6);
    cells.push(<g key={`${r}_${q}`} transform={`translate(${x + w} ${y - w}) rotate(${rand(r * 7 + q + 80) * 40 - 20})`}><path d="M-38 -22 L0 -44 L38 -22 V22 L0 44 L-38 22 Z" fill="#fdfcf5" stroke={c} strokeWidth={9} strokeLinejoin="round" /><path d="M-38 -22 L0 0 L38 -22 M0 0 V44" stroke={c} strokeWidth={5} opacity={0.7} fill="none" /></g>);
  }
  return <svg viewBox={`0 0 1080 ${h}`} width={1080} height={h} style={{ position: 'absolute', inset: 0 }}><defs><radialGradient id="lg"><stop offset="0" stopColor={c} stopOpacity={0.75} /><stop offset="1" stopColor={c} stopOpacity={0.12} /></radialGradient></defs>
    <rect width={1080} height={h} fill="#0f1a1c" /><circle cx={540} cy={cy} r={900} fill="url(#lg)" />
    <circle cx={540} cy={cy} r={452} fill="#12292b" stroke={c} strokeWidth={16} />{cells}
    {[-150, 0, 150].map((x, i) => { const q = (t * 0.8 + i * 0.3) % 1; return <path key={i} d={`M${540 + x} ${cy - 440 - q * 70} v-74 m-24 26 l24 -26 l24 26`} fill="none" stroke={c} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" opacity={1 - q * 0.7} />; })}</svg>;
};
const Crystal: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), a = s(1), b = s(2), g = ramp(t, b + 1.0, dur - 0.7);
  return <AbsoluteFill><Lattice gap={g} t={t} /><Title text={t < a ? 'Tiny crystals in the skin' : t < b ? 'Packed close: BLUE' : g < 0.55 ? 'They spread apart...' : g < 0.8 ? 'YELLOW' : 'RED'} t={1} size={92} color={t < a ? '#fff' : tint(g)} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1690, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 800, fontSize: 32, color: '#fff', opacity: 0.8 }}>Drawing, simplified</div></AbsoluteFill>;
};
const Mood: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1);
  return <AbsoluteFill><Clip src="blue" from={2} dur={b} /><At from={b} dur={dur - b}><Clip src="red2" from={0} dur={dur - b} zoom={[1.05, 1.18]} /></At>
    <Title text={t < b ? 'A MOOD you can see' : 'Imagine YOUR skin...'} t={t} at={t < b ? 0 : b} size={98} color={t < b ? '#fff' : ACC} /></AbsoluteFill>;
};
export const Chameleon: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Nature & Wildlife World" accent={ACC} bg="#0f1a1c" musicVolume={0.13} ctaTop={440} hot={/chessboard|checkered|hiding|talking|rival|yellow|orange|blue|red|crystals|mood|green/i}
    scenes={{ hook: Hook, myth: Myth, rival: Rival, crystal: Crystal, mood: Mood }} />
);
