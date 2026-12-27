import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ramp, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Nature & Wildlife World: ranked list, one real clip per animal, with a 24-hour sleep clock.
const ACC = '#ffd766';
const Clip: React.FC<{ src: string; from?: number; zoom?: [number, number]; origin?: string; pos?: string; dur: number; rate?: number }> = ({
  src, from = 0, zoom = [1, 1.08], origin = '50% 50%', pos = '50% 50%', dur, rate = 1,
}) => {
  const t = useT(); const { fps } = useVideoConfig();
  const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0b120c' }}>
      <OffthreadVideo muted playbackRate={rate} src={staticFile(`fb_sleep/clips/${src}.mp4`)} startFrom={Math.round(from * fps)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${z})`, transformOrigin: origin }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 27%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.65) 100%)' }} />
    </AbsoluteFill>
  );
};
const Cut: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps) + 1)}>{children}</Sequence>;
};
// 24-hour bar: the filled part is sleep.
const Bar: React.FC<{ h: number; label: string; at: number }> = ({ h, label, at }) => {
  const t = useT(), k = ramp(t, at, at + 0.8);
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 1290, opacity: ramp(t, at - 0.2, at), fontFamily: 'Montserrat', fontWeight: 900, color: '#fff' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', textShadow: '0 3px 14px #000' }}><span style={{ fontSize: 64, color: ACC }}>{label}</span><span style={{ fontSize: 32 }}>asleep, out of 24 h</span></div>
      <div style={{ height: 40, borderRadius: 20, background: 'rgba(8,14,10,0.7)', border: '4px solid #fff', overflow: 'hidden', marginTop: 8 }}><div style={{ height: '100%', width: `${(h / 24) * 100 * k}%`, background: ACC }} /></div>
    </div>
  );
};
const Hook: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT();
  const cell = (src: string, x: number, y: number, pos: string, scale: number, origin: string, from = 0) => (
    <div style={{ position: 'absolute', left: x * 540, top: y * 960, width: 540, height: 960, overflow: 'hidden', border: '4px solid #0b120c' }}>
      <OffthreadVideo muted src={staticFile(`fb_sleep/clips/${src}.mp4`)} startFrom={Math.round(from * 30)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${scale + t * 0.015})`, transformOrigin: origin }} />
    </div>
  );
  return (
    <AbsoluteFill>
      {cell('koala2', 0, 0, '38% 50%', 1, '40% 60%')}{cell('lion', 1, 0, '53% 50%', 1, '50% 60%')}
      {cell('gir2', 0, 1, '44% 50%', 1.15, '50% 30%')}{cell('ele2', 1, 1, '66% 50%', 1, '50% 50%')}
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.05) 30%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.6) 100%)' }} />
      <Title text={t < s(1) ? 'Which one sleeps the LEAST?' : 'Not the one you would guess'} t={1} color={t < s(1) ? '#fff' : ACC} size={96} />
    </AbsoluteFill>
  );
};
const Koala: React.FC<SceneProps> = ({ s, dur }) => (
  <AbsoluteFill><Clip src="koala2" pos="38% 50%" dur={s(1)} /><Cut from={s(1)} dur={dur - s(1)}><Clip src="koala" from={2} pos="50% 50%" zoom={[1.15, 1.25]} origin="50% 42%" dur={dur - s(1)} /></Cut>
    <Title text="4. Koala" t={useT()} size={100} /><Bar h={22} label="up to 22 h" at={s(1) + 0.2} /></AbsoluteFill>
);
const Lion: React.FC<SceneProps> = ({ s, dur }) => (
  <AbsoluteFill><Clip src="lion" from={4} pos="43% 50%" dur={dur} zoom={[1, 1.14]} origin="50% 40%" /><Title text="3. Lion" t={useT()} size={100} /><Bar h={20} label="up to 20 h" at={s(1) + 0.1} /></AbsoluteFill>
);
const Giraffe: React.FC<SceneProps> = ({ s, dur }) => (
  <AbsoluteFill><Clip src="gir" from={1.5} pos="64% 50%" dur={s(1)} zoom={[1.05, 1.12]} /><Cut from={s(1)} dur={dur - s(1)}><Clip src="gir2" from={1} pos="38% 50%" dur={dur - s(1)} /></Cut>
    <Title text="2. Giraffe" t={useT()} size={100} /><Bar h={4.6} label="about 4.6 h" at={s(1) + 0.5} /></AbsoluteFill>
);
const Elephant: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), a = s(1), b = s(2);
  return (
    <AbsoluteFill><Clip src="ele2" from={1} pos="72% 50%" dur={a} /><Cut from={a} dur={b - a}><Clip src="ele" from={0.5} pos="88% 50%" zoom={[1.12, 1.2]} origin="60% 45%" dur={b - a} rate={0.9} /></Cut>
      <Cut from={b} dur={dur - b}><Clip src="ele3" from={0.5} pos="45% 50%" dur={dur - b} zoom={[1.05, 1.15]} /></Cut>
      <Title text={t < b ? '1. African elephant' : '46 hours. No sleep.'} t={t} at={t < b ? 0 : b} size={t < b ? 88 : 100} color={ACC} />
      {t < b ? <Bar h={2} label="about 2 h" at={a + 1.6} /> : null}</AbsoluteFill>
  );
};
export const SleepLeast: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Nature & Wildlife World" accent={ACC} bg="#0b120c" musicVolume={0.13} hot={/least|twenty|two|five|forty|six|hours|elephant|no$/i}
    scenes={{ hook: Hook, koala: Koala, lion: Lion, giraffe: Giraffe, elephant: Elephant }} />
);
