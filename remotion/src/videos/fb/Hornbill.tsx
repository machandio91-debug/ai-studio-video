import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ramp, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

const ACC = '#ffc23d';

// One real clip, full screen, with a slow push-in so it never feels like a still.
const Clip: React.FC<{ src: string; from?: number; zoom?: [number, number]; origin?: string; dur: number; blur?: number; rate?: number }> = ({
  src, from = 0, zoom = [1, 1.08], origin = '50% 45%', dur, blur = 0, rate = 1,
}) => {
  const t = useT();
  const { fps } = useVideoConfig();
  const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0b120c' }}>
      <OffthreadVideo muted playbackRate={rate} src={staticFile(`fb_hornbill/clips/${src}.mp4`)} startFrom={Math.round(from * fps)}
        style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin,
          filter: blur ? `blur(${blur}px) brightness(0.45)` : undefined }} />
      {blur ? null : <AbsoluteFill style={{ background:
        'linear-gradient(180deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 26%, rgba(0,0,0,0) 66%, rgba(0,0,0,0.6) 100%)' }} />}
    </AbsoluteFill>
  );
};

const Cut: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps) + 1)}>{children}</Sequence>;
};

const Tag: React.FC<{ text: string; at: number; top?: number }> = ({ text, at, top = 1330 }) => {
  const o = ramp(useT(), at, at + 0.3);
  return (
    <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', opacity: o }}>
      <span style={{ fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: '#fff', background: 'rgba(8,14,10,0.62)',
        padding: '12px 28px', borderRadius: 14 }}>{text}</span>
    </div>
  );
};

// Great hornbill eyes: white in the female, red in the male.
const Head: React.FC<{ flip?: boolean; berry?: boolean }> = ({ flip, berry }) => (
  <g transform={flip ? 'scale(-1,1)' : undefined}>
    <path d="M-150 260 C-170 90 -120 10 -30 0 C40 -4 70 40 62 100 C56 170 40 220 60 300 L-150 300 Z" fill="#16181b" />
    <path d="M-92 210 C-80 120 -40 100 10 112 C40 150 40 190 52 250 C0 280 -60 270 -92 210 Z" fill="#e8c65a" />
    <path d="M20 18 C110 -6 210 30 262 128 C200 92 120 88 54 96 Z" fill="#f2a52b" />
    <path d="M50 96 C120 92 190 104 236 142 C180 128 110 130 56 124 Z" fill="#e6d9b4" />
    <path d="M-40 6 C0 -52 90 -54 134 -12 C90 -8 50 2 22 22 Z" fill="#e88a1c" />
    <circle cx="12" cy="52" r="15" fill={flip ? '#b3261e' : '#f4f1e8'} /><circle cx="14" cy="52" r="7" fill="#0b0b0b" />
    {berry ? <circle cx="262" cy="136" r="24" fill="#7d2550" /> : null}
  </g>
);

// Cut-away of the nest hollow: the part no camera shows. seal/slit/feed are 0..1.
const Nest: React.FC<{ seal: number; feed: number; t: number }> = ({ seal, feed, t }) => {
  const peck = Math.sin(t * 5) * 6;
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="bark" x1="0" x2="1"><stop offset="0" stopColor="#3c2a1c" /><stop offset="0.5" stopColor="#6d4f36" /><stop offset="1" stopColor="#4a3423" /></linearGradient>
        <radialGradient id="hole"><stop offset="0" stopColor="#3a2413" /><stop offset="1" stopColor="#120a05" /></radialGradient>
        <clipPath id="cav"><path d="M150 760 C150 560 330 500 470 560 C590 610 640 700 640 860 C640 1100 560 1220 380 1220 C210 1220 150 1040 150 760 Z" /></clipPath>
      </defs>
      <path d="M40 0 C70 500 20 1100 60 1920 L760 1920 C700 1300 690 700 740 0 Z" fill="url(#bark)" />
      {Array.from({ length: 13 }).map((_, i) => (
        <path key={i} d={`M${80 + i * 52} 0 C${104 + i * 50} 480 ${58 + i * 52} 1200 ${92 + i * 51} 1920`} stroke="#2b1c11" strokeWidth={5 + (i % 3) * 3} fill="none" opacity={0.45} />
      ))}
      <path d="M150 760 C150 560 330 500 470 560 C590 610 640 700 640 860 C640 1100 560 1220 380 1220 C210 1220 150 1040 150 760 Z" fill="url(#hole)" stroke="#a87b4f" strokeWidth="14" />
      <path d="M560 740 L760 730 L760 990 L560 1000 Z" fill="#1a0f08" />
      <g clipPath="url(#cav)">
        <ellipse cx="380" cy="1190" rx="230" ry="60" fill="#5b4028" />
        <ellipse cx="300" cy="1130" rx="38" ry="48" fill="#f0e6d2" /><ellipse cx="380" cy="1140" rx="38" ry="48" fill="#e6dac2" />
        <path d="M180 1180 C170 960 250 840 370 850 C450 880 470 1010 440 1180 Z" fill="#16181b" />
      </g>
      <g transform={`translate(370 ${740 + peck * 0.4}) scale(0.82)`}><Head /></g>
      {/* the wall, growing from both ends until only a slit is left */}
      <rect x="628" y="726" width="104" height={112 * seal} rx="14" fill="#8a6237" />
      <rect x="628" y={1000 - 112 * seal} width="104" height={112 * seal} rx="14" fill="#7c5730" />
      {feed > 0 ? (
        <g transform={`translate(${1160 - 150 * feed + peck} 760) scale(0.86)`}><Head flip berry /></g>
      ) : null}
    </svg>
  );
};

const Hook: React.FC<SceneProps> = ({ dur }) => (
  <AbsoluteFill>
    <Clip src="a" zoom={[1.75, 2.1]} origin="52% 36%" dur={dur} />
    <Title text="She locks herself inside a tree" t={1} color={ACC} size={92} />
    <Tag text="Great hornbill" at={0.3} />
  </AbsoluteFill>
);

const Seal: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT();
  const c = s(1);
  return (
    <AbsoluteFill>
      <Clip src="a" from={2} zoom={[1.2, 1.35]} origin="52% 40%" dur={c} />
      <Cut from={c} dur={dur - c}><Clip src="a" zoom={[1.4, 1.5]} dur={dur - c} blur={14} /></Cut>
      {t >= c ? <Nest seal={ramp(t, c + 0.2, dur - 0.3)} feed={0} t={t} /> : null}
      {t >= c ? <Title text="The door is sealed" t={t} at={c} /> : null}
    </AbsoluteFill>
  );
};

const Slit: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Clip src="a" zoom={[1.5, 1.6]} dur={dur} blur={14} />
      <Nest seal={1} feed={ramp(t, s(1) - 0.1, s(1) + 0.7)} t={t} />
      <Title text="Only a slit stays open" t={t} at={0} />
    </AbsoluteFill>
  );
};

const Time: React.FC<SceneProps> = ({ dur }) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <Clip src="b" from={0.5} dur={dur} zoom={[1.1, 1.25]} origin="50% 40%" />
      <Title text="Up to 4 months" t={t} at={0.2} color={ACC} size={104} />
      <Tag text="and he keeps feeding her" at={0.5} />
    </AbsoluteFill>
  );
};

const Twist: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT();
  const c = s(1);
  return (
    <AbsoluteFill>
      <Clip src="d" zoom={[1.25, 1.4]} origin="50% 42%" dur={c} />
      <Cut from={c} dur={dur - c}><Clip src="c" from={0} rate={0.45} zoom={[1, 1.08]} dur={dur - c} /></Cut>
      {t < c ? <Title text="No flight feathers" t={t} at={0.2} /> : <Title text="Her life depends on him" t={t} at={c} top={1130} color={ACC} />}
    </AbsoluteFill>
  );
};

export const Hornbill: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Nature & Wildlife World" accent={ACC} bg="#0b120c" musicVolume={0.12}
    hot={/^(locks|inside|sealed|slit|food|fruit|four|months|flight|feathers|life|him)[.,]?$/i}
    scenes={{ hook: Hook, seal: Seal, slit: Slit, time: Time, twist: Twist }} />
);
