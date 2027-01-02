import React from 'react';
import { AbsoluteFill, OffthreadVideo, staticFile, useVideoConfig } from 'remotion';
import { ramp, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Nature & Wildlife World: why an owl can turn its head 270 degrees. Real clips (Pixabay) + our own drawn dial, eye, neck bone and blood pools.
const ACC = '#ffd43b', RED = '#ff5a4d', INK = '#1a1410', BONE = '#fff3d9';
const ease = (p: number) => p * p * (3 - 2 * p);
const Clip: React.FC<{ src: string; from?: number; dur: number; zoom?: [number, number]; down?: number }> = ({ src, from = 0, dur, zoom = [1, 1.07], down = 190 }) => {
  const t = useT(); const { fps } = useVideoConfig(); const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  const m = `linear-gradient(180deg, transparent 0, #000 ${down}px)`;
  return <AbsoluteFill style={{ overflow: 'hidden', background: '#10170f' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: down, height: 1920, WebkitMaskImage: m, maskImage: m }}><OffthreadVideo muted src={staticFile(`fb_owl/clips/${src}.mp4`)} startFrom={Math.round(from * fps)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: '50% 30%' }} /></div>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.55) 19%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 64%, rgba(0,0,0,0.6) 100%)' }} /></AbsoluteFill>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{children}</svg>;
const T: React.FC<{ x: number; y: number; size?: number; c?: string; o?: number; children: React.ReactNode }> = ({ x, y, size = 46, c = '#fff', o = 1, children }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={size} fill={c} opacity={o} stroke={INK} strokeWidth={10} strokeLinejoin="round" paintOrder="stroke">{children}</text>);
const arc = (r: number, deg: number) => { const a = (deg * Math.PI) / 180; return `M0 0 L0 ${-r} A${r} ${r} 0 ${deg > 180 ? 1 : 0} 1 ${r * Math.sin(a)} ${-r * Math.cos(a)} Z`; };
// Seen from above. who 0 = a person, 1 = an owl. deg = how far the head has turned.
export const Dial: React.FC<{ x: number; y: number; k?: number; deg: number; who: 0 | 1; c: string }> = ({ x, y, k = 1, deg, who, c }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} stroke={INK} strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
    <circle r={300} fill="rgba(15,22,16,0.72)" stroke="#fff" strokeWidth={6} /><path d={arc(296, Math.max(1, deg))} fill={c} opacity={0.8} stroke="none" />
    {[0, 90, 180, 270].map((a) => <path key={a} d="M0 -300 V-268" transform={`rotate(${a})`} stroke="#fff" strokeWidth={8} />)}
    {who ? <path d="M-170 20 C-170 -60 170 -60 170 20 C150 150 60 205 0 250 C-60 205 -150 150 -170 20 Z" fill="#8a6645" /> : <path d="M-215 0 C-215 -75 215 -75 215 0 C215 75 -215 75 -215 0 Z" fill="#4f86c6" />}
    <g transform={`rotate(${deg})`}>{who ? <><circle r={104} fill="#b58a5c" /><path d="M-70 -96 L-92 -140 L-34 -104 Z M70 -96 L92 -140 L34 -104 Z" fill="#8a6645" /><circle cx={-40} cy={-72} r={25} fill={ACC} /><circle cx={40} cy={-72} r={25} fill={ACC} /><circle cx={-40} cy={-80} r={10} fill={INK} stroke="none" /><circle cx={40} cy={-80} r={10} fill={INK} stroke="none" /><path d="M-16 -98 L0 -140 L16 -98 Z" fill="#3c2f26" /></>
      : <><circle r={98} fill="#3b2a20" /><path d="M-17 -92 Q0 -140 17 -92 Z" fill="#f0b98d" /><circle cx={-98} r={17} fill="#f0b98d" /><circle cx={98} r={17} fill="#f0b98d" /></>}</g></g>);
const Hook: React.FC<SceneProps> = ({ dur }) => { const t = useT(); return <AbsoluteFill><Clip src="face" dur={dur} zoom={[1, 1.1]} /><Title text="How far can it turn?" t={1} size={104} color={ACC} /></AbsoluteFill>; };
const You: React.FC<SceneProps> = ({ dur }) => { const t = useT(), d = 80 * ease(ramp(t, 0.1, 0.9)) + (t > 0.9 ? 2.5 * Math.sin(t * 26) * (1 - ramp(t, 0.9, 1.7)) : 0); return <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #31503a, #121d15)' }}>
  <Svg><Dial x={540} y={890} k={1.35} deg={d} who={0} c={RED} /><T x={540} y={1385} size={44} o={ramp(t, 0.5, 0.8)}>You, seen from above</T></Svg><Title text="You: about 80°" t={t} size={100} color={RED} /></AbsoluteFill>; };
const Owl: React.FC<SceneProps> = ({ s, dur }) => { const t = useT(), b = s(1), d = 270 * ease(ramp(t, 0.25, 2.3)); return <AbsoluteFill><Clip src="turn" dur={dur} zoom={[1, 1.06]} />
  <Svg><Dial x={540} y={1180} k={0.84} deg={d} who={1} c={ACC} /></Svg><Title text={t < b ? `Owl: ${Math.round(d)}°` : '3/4 of a full circle'} t={1} size={t < b ? 128 : 100} color={ACC} /></AbsoluteFill>; };
const Eyes: React.FC<SceneProps> = ({ dur }) => { const t = useT(), h = ramp(t, 1.1, 1.4), roll = 32 * Math.sin(t * 3.4), b = dur * 0.55; return <AbsoluteFill><Clip src="eyes" dur={dur} zoom={[1, 1.1]} />
  <Svg><g transform="translate(0 30)"><g opacity={h} stroke={INK} strokeWidth={9} strokeLinejoin="round"><rect x={70} y={1030} width={940} height={400} rx={44} fill="rgba(15,22,16,0.86)" stroke="#fff" strokeWidth={5} />
    <g transform="translate(290 1195)"><path d="M-130 -70 C-100 -118 -40 -126 0 -126 C90 -126 126 -60 126 0 C126 60 90 126 0 126 C-40 126 -100 118 -130 70" fill="none" stroke={BONE} strokeWidth={20} /><g transform={`rotate(${roll})`}><circle r={98} fill="#fff" /><path d="M-62 -76 A98 98 0 0 0 -62 76 Q-34 0 -62 -76 Z" fill="#6fb3e0" /><path d="M-92 -32 A98 98 0 0 0 -92 32 Q-72 0 -92 -32 Z" fill={INK} /></g></g>
    <g transform="translate(790 1195)"><path d="M-88 -104 L-60 -66 L84 -128 C150 -70 150 70 84 128 L-60 66 L-88 104 C-150 50 -150 -50 -88 -104 Z" fill="#fff" /><path d="M-88 -104 C-150 -50 -150 50 -88 104 Q-50 0 -88 -104 Z" fill={ACC} /><path d="M-124 -42 A130 130 0 0 0 -124 42 Q-96 0 -124 -42 Z" fill={INK} /><path d="M-66 -96 L-34 -52 L66 -98 L46 -146 Z M-66 96 L-34 52 L66 98 L46 146 Z" fill={BONE} /></g></g>
    <T x={290} y={1398} size={40} o={h}>Your eye rolls</T><T x={790} y={1398} size={40} c={ACC} o={h}>Owl: held by bone</T></g></Svg>
  <Title text={t < b ? 'Eyes LOCKED in place' : 'So the head must turn'} t={t} at={t < b ? 0 : b} size={98} color={t < b ? '#fff' : ACC} /></AbsoluteFill>; };
const Risk: React.FC<SceneProps> = ({ dur }) => { const t = useT(), p = ease(ramp(t, 0.5, dur * 0.7)), w = 46 - 26 * p; const strand = (o: number) => [...Array(41)].map((_, i) => { const u = i / 40; return `${i ? 'L' : 'M'}${540 + Math.sin(u * Math.PI * 2 * p * 1.5 + o) * (78 - 34 * p * Math.sin(u * Math.PI))} ${1040 + u * 380}`; }).join(' ');
  return <AbsoluteFill><Clip src="twist" dur={dur} zoom={[1, 1.06]} /><Svg><rect x={350} y={1010} width={380} height={440} rx={44} fill="rgba(15,22,16,0.84)" stroke="#fff" strokeWidth={5} />{[0, Math.PI].map((o) => <g key={o} fill="none" strokeLinecap="round"><path d={strand(o)} stroke={INK} strokeWidth={w + 14} /><path d={strand(o)} stroke={RED} strokeWidth={w} /><path d={strand(o)} stroke="#ffc4bd" strokeWidth={6} strokeDasharray="14 40" strokeDashoffset={-t * 90 * (1 - 0.85 * p)} /></g>)}</Svg>
  <Title text="That should cut off its blood" t={t} size={96} color={RED} /></AbsoluteFill>; };
const Holes: React.FC<SceneProps> = ({ dur }) => { const t = useT(), a = 24 * Math.sin(t * 1.9), m = ramp(t, dur * 0.42, dur * 0.42 + 0.4), ax = 52 * Math.sin(t * 2.3), ay = 34 * Math.cos(t * 1.7); return <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #31503a, #121d15)' }}>
  <Svg><g transform={`translate(540 860) rotate(${a})`} stroke={INK} strokeWidth={12} strokeLinejoin="round"><path d="M-120 -250 C-60 -330 60 -330 120 -250 C250 -290 450 -230 460 -60 C470 120 330 210 210 190 C160 300 -160 300 -210 190 C-330 210 -470 120 -460 -60 C-450 -230 -250 -290 -120 -250 Z" fill={BONE} /><path d="M-70 -215 C-40 -250 40 -250 70 -215 C90 -160 60 -120 0 -120 C-60 -120 -90 -160 -70 -215 Z" fill="#26382b" />
    <path d="M-100 20 C-60 90 60 90 100 20" fill="none" stroke="#d9c39a" />{[-1, 1].map((d) => <g key={d} transform={`translate(${d * 285} -40)`}><circle r={130} fill="#26382b" /></g>)}</g>
    {[-1, 1].map((d) => { const r = (a * Math.PI) / 180, x = 540 + d * 285 * Math.cos(r) + 40 * Math.sin(r), y = 860 + d * 285 * Math.sin(r) - 40 * Math.cos(r); return <g key={d}><circle cx={x + ax} cy={y + ay} r={13 + 1.5 * Math.sin(t * 9)} fill={RED} stroke="#fff" strokeWidth={4} /></g>; })}
    <T x={540} y={1265} size={50} c={RED} o={ramp(t, 0.7, 1)}>red dot = the artery</T><T x={540} y={1345} size={44} o={ramp(t, 0.9, 1.2)}>one owl neck bone</T></Svg>
  <Title text={m < 0.1 ? 'Look at these holes' : '10x wider than the artery'} t={t} size={100} color={m < 0.1 ? '#fff' : ACC} /></AbsoluteFill>; };
const Pool: React.FC<SceneProps> = () => { const t = useT(), f = 0.75 + 0.25 * ease(ramp(t, 0.1, 1)), b = 1 + 0.05 * Math.sin(t * 7); return <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 40%, #31503a, #121d15)' }}>
  <Svg><g stroke={INK} strokeWidth={12} strokeLinejoin="round"><path d="M300 640 C280 500 420 440 540 480 C660 440 800 500 780 640 C760 740 640 760 540 730 C440 760 320 740 300 640 Z" fill="#f3b6b0" /><path d="M540 486 C520 560 560 640 540 724 M380 560 C430 590 430 640 390 670 M700 560 C650 590 650 640 690 670" fill="none" stroke="#c9817a" strokeWidth={10} strokeLinecap="round" />
    {[-1, 1].map((d) => <g key={d} transform={`translate(${540 + d * 130} 0)`}><path d={`M-26 735 C-26 800 -26 815 ${-95 * f * b} 880 C${-120 * f * b} 950 ${-95 * f * b} 1010 -26 1060 V1400 H26 V1060 C${95 * f * b} 1010 ${120 * f * b} 950 ${95 * f * b} 880 C26 815 26 800 26 735 Z`} fill={RED} />
      {[...Array(9)].map((_, i) => { const u = (i / 9 + t * 0.35) % 1; return <circle key={i} cx={10 * Math.sin(i * 2 + t * 2) * (u > 0.45 && u < 0.75 ? 4 : 0.6)} cy={1390 - u * 640} r={9} fill="#ffc4bd" stroke="none" />; })}</g>)}</g>
    <T x={890} y={620} size={50}>brain</T><T x={900} y={940} size={50} c="#ffc4bd">spare</T><T x={900} y={998} size={50} c="#ffc4bd">blood</T></Svg><Title text="Small pools feed the brain" t={t} size={96} color={ACC} /></AbsoluteFill>; };
const Back: React.FC<SceneProps> = ({ dur }) => { const t = useT(), o = ramp(t, 1.5, 1.8) * (1 - ramp(t, dur - 3.6, dur - 3.4)); return <AbsoluteFill><Clip src="back" dur={dur} zoom={[1, 1.07]} />
  <Svg><g opacity={o}><T x={540} y={1375} size={64} c={ACC}>this is its BACK</T><path d="M540 1305 V1240 M500 1275 L540 1232 L580 1275" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" /><path d="M540 1305 V1240 M500 1275 L540 1232 L580 1275" fill="none" stroke={ACC} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" /></g></Svg>
  <Title text="Staring at you... backwards" t={t} size={96} /></AbsoluteFill>; };
export const OwlNeck: React.FC<ReelProps> = (p) => <Reel {...p} scenes={{ hook: Hook, you: You, owl: Owl, eyes: Eyes, risk: Risk, holes: Holes, pool: Pool, back: Back }} accent={ACC} page="Nature & Wildlife World" bg="#121d15" ctaTop={1300}
  hot={/owl|turn|seventy|hundred|locked|brain|blood|ten|wider|back|stare/i} />;
