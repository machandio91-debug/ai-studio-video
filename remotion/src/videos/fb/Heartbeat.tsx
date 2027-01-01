import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ramp, rand, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Nature & Wildlife World: hearts from fastest to slowest. The red line and the sound (beats.mp3) run at the real speed of each heart.
const RED = '#ff4b55', ACC = '#ffd24a';
const Clip: React.FC<{ src: string; from?: number; dur: number; zoom?: [number, number]; down?: number }> = ({ src, from = 0, dur, zoom = [1, 1.06], down = 0 }) => {
  const t = useT(); const { fps } = useVideoConfig(); const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  const m = down ? 'linear-gradient(180deg, transparent 0, #000 190px)' : undefined;
  return <AbsoluteFill style={{ overflow: 'hidden', background: '#0d1410' }}>
    <div style={{ position: 'absolute', left: 0, right: 0, top: down, height: 1920, WebkitMaskImage: m, maskImage: m }}><OffthreadVideo muted src={staticFile(`fb_heartbeat/clips/${src}.mp4`)} startFrom={Math.round(from * fps)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})` }} /></div>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0.35) 18%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 56%, rgba(0,0,0,0.62) 72%, rgba(0,0,0,0.7) 100%)' }} /></AbsoluteFill>;
};
const HEART = 'M0 34 C-60 -8 -46 -52 -20 -52 C-8 -52 0 -42 0 -34 C0 -42 8 -52 20 -52 C46 -52 60 -8 0 34 Z';
// Monitor strip: 3 seconds wide, spikes at the real beat times (beats per minute = bpm); only = explicit beat times.
export const Strip: React.FC<{ t: number; bpm: number; label: string; y?: number; only?: number[]; still?: boolean }> = ({ t, bpm, label, y = 1345, only, still }) => {
  const gap = 60 / bpm, W = 3, x0 = 60, w = 960, beats: number[] = only ?? [];
  if (!only) for (let k = Math.max(still ? -60 : 0, Math.floor((t - W) / gap)); k * gap <= t; k++) beats.push(k * gap);
  const h = bpm > 600 ? 44 : 62, n = Math.min(0.5, gap * 0.45) * 0.3;
  let d = `M${x0} 0`; beats.filter((b) => t - b <= W - 0.1 && b <= t).forEach((b) => { const x = x0 + w - ((t - b) / W) * w, u = (n / W) * w; d += ` L${x - u} 0 L${x - u * 0.45} ${-h} L${x + u * 0.25} ${h * 0.55} L${x + u} 0`; });
  const last = beats.filter((b) => b <= t).pop() ?? -9, pulse = Math.max(0, 1 - (t - last) / Math.min(0.28, gap * 0.9));
  return <g transform={`translate(0 ${y})`}><rect x={40} y={-170} width={1000} height={264} rx={40} fill="rgba(8,10,14,0.66)" /><path d={`${d} L${x0 + w} 0`} fill="none" stroke={RED} strokeWidth={bpm > 600 ? 5 : 8} strokeLinejoin="round" strokeLinecap="round" />
    <g transform={`translate(112 -102) scale(${0.72 + 0.22 * pulse})`}><path d={HEART} fill={RED} /></g><text x={180} y={-80} fontFamily="Montserrat" fontWeight={900} fontSize={62} fill="#fff">{label}</text></g>;
};
const Svg: React.FC<{ children: React.ReactNode }> = ({ children }) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>{children}</svg>;
const At: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => { const { fps } = useVideoConfig(); return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps) + 1)}>{children}</Sequence>; };

const Hook: React.FC<SceneProps> = ({ dur }) => { const t = useT(); return <AbsoluteFill><Clip src="bird1" dur={dur} zoom={[1.12, 1.3]} /><Svg><Strip t={t} bpm={1200} still label="1,200 a minute" /></Svg><Title text="How fast is this tiny heart?" t={1} size={96} /></AbsoluteFill>; };
const Sec: React.FC<SceneProps> = ({ dur }) => { const t = useT(), n = Math.min(20, 1 + Math.floor((t - 0.25) * 20)); return <AbsoluteFill><Clip src="bird2" from={1} dur={dur} zoom={[1.02, 1.12]} /><Svg><Strip t={t} bpm={1200} still label={`${Math.max(1, n)} in one second`} /></Svg><Title text="20 beats a SECOND" t={t} size={104} color={ACC} /></AbsoluteFill>; };
const Cat: React.FC<SceneProps> = ({ dur }) => { const t = useT(); return <AbsoluteFill><Clip src="cat" dur={dur} down={330} /><Svg><Strip t={t} bpm={130} still label="120 to 140 at rest" /></Svg><Title text="Cat: 2 a second" t={t} size={108} /></AbsoluteFill>; };
// "You": our own drawing, two fingers on the wrist.
const You: React.FC<SceneProps> = () => { const t = useT(), g = 60 / 65, pu = Math.max(0, 1 - (t % g) / 0.3), i = 7 * Math.sin(t * 2.2); return <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 42%, #3f6b62, #10201d)' }}><Svg>
  <g stroke="#1b1310" strokeWidth={12} strokeLinejoin="round" strokeLinecap="round"><path d="M-40 900 C150 850 330 830 520 810 C620 800 690 740 760 690 C800 664 838 704 812 742 L744 826 L1000 800 C1052 796 1056 850 1006 860 L846 884 L1010 896 C1060 902 1052 956 1000 954 L838 946 L960 980 C1006 996 986 1044 938 1032 L770 992 C660 1010 520 1000 420 990 C260 1000 110 1030 -40 1060 Z" fill="#d99a6c" />
    <path d={`M470 420 C520 380 610 390 630 440 L640 560 L628 ${800 + i} C624 852 556 852 556 ${802 + i} L548 640 L540 ${792 + i} C536 846 470 846 470 ${796 + i} L452 600 C400 560 400 470 470 420 Z`} fill="#8a5a3c" /><path d={`M556 ${802 + i} L550 640`} fill="none" /></g>
  <circle cx={548} cy={868} r={70 + 90 * (1 - pu)} fill="none" stroke={RED} strokeWidth={12} opacity={pu * 0.9} /><Strip t={t} bpm={65} still label="60 to 100 at rest" /></Svg><Title text="You: about 1" t={t} size={118} color={ACC} /></AbsoluteFill>; };
const Ele: React.FC<SceneProps> = ({ dur }) => { const t = useT(); return <AbsoluteFill><Clip src="ele" dur={dur} down={300} /><Svg><Strip t={t} bpm={30} still label="About 30 at rest" /></Svg><Title text="Elephant: 1 every 2 seconds" t={t} size={92} /></AbsoluteFill>; };
// Blue whale: own drawing. Long thin body, flat broad head, tiny fin far back, small flippers.
export const Whale: React.FC<{ x: number; y: number; k: number; t: number; beat: number; tag?: number; dive?: number }> = ({ x, y, k, t, beat, tag = 0, dive = 0 }) => { const sw = 10 * Math.sin(t * 0.9); return <g transform={`translate(${x} ${y + sw}) rotate(${-4 - 9 * dive + Math.sin(t * 0.6)}) scale(${k})`}>
  <defs><linearGradient id="wh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7fa6c4" /><stop offset="0.55" stopColor="#4f7c9f" /><stop offset="1" stopColor="#a9c3d3" /></linearGradient><radialGradient id="hg"><stop offset="0" stopColor={RED} stopOpacity={0.9} /><stop offset="1" stopColor={RED} stopOpacity={0} /></radialGradient></defs>
  <path d={`M-470 10 C-440 -40 -330 -72 -180 -78 C40 -88 230 -56 400 -14 C440 ${-4 + sw} 462 ${-20 + sw} 500 ${-62 + sw} C520 ${-72 + sw} 520 ${-40 + sw} 486 ${0 + sw} C524 ${34 + sw} 530 ${62 + sw} 506 ${58 + sw} C460 ${44 + sw} 440 ${20 + sw} 400 12 C260 44 120 84 -80 92 C-260 98 -430 74 -470 10 Z`} fill="url(#wh)" />
  <path d="M-462 20 C-420 92 -260 98 -80 92 C-20 90 40 84 90 74 C-20 66 -120 40 -200 26 C-300 10 -400 12 -462 20 Z" fill="#c9dbe5" /><g stroke="#7d9db3" strokeWidth={4} fill="none">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-430 + i * 8} ${32 + i * 11} C-300 ${36 + i * 13} -160 ${52 + i * 9} ${20 - i * 6} ${74 + i * 3}`} />)}</g>
  <path d="M-468 14 C-400 -6 -300 2 -214 22" fill="none" stroke="#33566f" strokeWidth={6} /><circle cx={-226} cy={4} r={7} fill="#14222e" /><path d="M-150 50 C-120 90 -60 130 -20 128 C-36 100 -60 66 -92 42 Z" fill="#456f90" /><path d="M262 -46 C282 -72 300 -70 304 -62 L312 -34 Z" fill="#456f90" />
  {[...Array(26)].map((_, i) => <circle key={i} cx={-160 + rand(i) * 480} cy={-50 + rand(i + 40) * 50} r={4 + rand(i + 9) * 7} fill="#a5c3d8" opacity={0.45} />)}
  {tag > 0 ? <g transform="translate(-150 -92)" opacity={tag}><rect x={-46} y={-26} width={92} height={42} rx={16} fill={ACC} stroke="#14222e" strokeWidth={7} /><path d="M30 -26 L46 -66" stroke="#14222e" strokeWidth={7} strokeLinecap="round" /></g> : null}
  <circle cx={-118} cy={22} r={56 + 120 * beat} fill="url(#hg)" opacity={0.35 + 0.65 * beat} /><path d={HEART} transform={`translate(-118 26) scale(${0.72 + 0.42 * beat})`} fill={RED} /></g>; };
export const Deep: React.FC<{ t: number }> = ({ t }) => <><defs><linearGradient id="dp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0f5d86" /><stop offset="0.5" stopColor="#08324f" /><stop offset="1" stopColor="#031320" /></linearGradient></defs><rect width={1080} height={1920} fill="url(#dp)" />
  {[...Array(5)].map((_, i) => <path key={i} d={`M${120 + i * 210} -20 L${20 + i * 210 + 30 * Math.sin(t * 0.5 + i)} 1940 L${190 + i * 210 + 30 * Math.sin(t * 0.5 + i)} 1940 L${180 + i * 210} -20 Z`} fill="#bfe9ff" opacity={0.045} />)}
  {[...Array(40)].map((_, i) => <circle key={i} cx={(rand(i) * 1100 + t * 22 * (0.4 + rand(i + 3))) % 1100} cy={(rand(i + 50) * 1900 + 1900 - t * 30) % 1900} r={2 + rand(i + 20) * 4} fill="#cfefff" opacity={0.3} />)}</>;
const WhaleSc: React.FC<SceneProps> = ({ s, dur }) => { const t = useT(), b = s(1); return <AbsoluteFill><Svg><Deep t={t} /><rect width={1080} height={1920} fill="#020c16" opacity={0.45 * ramp(t, b, b + 2)} /><Whale x={535} y={730 + 150 * ramp(t, b, dur)} k={0.95} t={t} beat={0} tag={ramp(t, 1.1, 1.3)} dive={Math.sin(Math.PI * ramp(t, b, dur))} />
  <Strip t={t} bpm={2} only={[]} label={t < b ? 'Listening...' : 'As low as 2 a minute'} /></Svg><Title text={t < b ? 'Blue whale: ...' : '2 beats a MINUTE'} t={t} at={t < b ? 0 : b} size={106} color={t < b ? '#fff' : ACC} /></AbsoluteFill>; };
export const ONCE = 1.0; // the single beat: this many seconds before the end of the "once" sentence scene
const Once: React.FC<SceneProps> = ({ s }) => { const t = useT(), at = s(0) + 3.75, p = t < at ? 0 : Math.exp(-(t - at) * 3.2) * Math.min(1, (t - at) / 0.07); return <AbsoluteFill><Svg><Deep t={t + 9} /><rect width={1080} height={1920} fill="#020c16" opacity={0.45} /><Whale x={530} y={800} k={0.98 + 0.02 * p} t={t + 9} beat={p} tag={1} />
  {t > at ? <circle cx={415} cy={812} r={60 + 520 * ramp(t, at, at + 1)} fill="none" stroke={RED} strokeWidth={14} opacity={0.7 * (1 - ramp(t, at, at + 1))} /> : null}<Strip t={t} bpm={2} only={[at]} label={t < at ? 'Wait for it...' : 'That was it.'} /></Svg><Title text="This whole Reel: 1 beat" t={t} size={100} color={ACC} /></AbsoluteFill>; };

export const Heartbeat: React.FC<ReelProps> = (p) => <AbsoluteFill><Reel {...p} scenes={{ hook: Hook, sec: Sec, cat: Cat, you: You, elephant: Ele, whale: WhaleSc, once: Once }} accent={ACC} page="Nature & Wildlife World" bg="#0d1410" musicVolume={0.09} ctaTop={990}
  hot={/twelve|hundred|twenty|heart|beats?|two|one|once|whale/i} /><Audio src={staticFile('fb_heartbeat/beats.mp3')} /></AbsoluteFill>;
