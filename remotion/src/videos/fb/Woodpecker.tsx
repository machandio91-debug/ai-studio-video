import React from 'react';
import { AbsoluteFill, OffthreadVideo, Sequence, staticFile, useVideoConfig } from 'remotion';
import { ramp, Reel, ReelProps, SceneProps, Title, useT } from './ReelBase';

// Nature & Wildlife World: where a woodpecker keeps its tongue. Real clips (Pixabay) + our own drawn cut-away of the head.
const ACC = '#ff8f7a', TONGUE = '#ff5f7e';
const Clip: React.FC<{ src: string; from?: number; dur: number; zoom?: [number, number]; origin?: string; blur?: number }> = ({ src, from = 0, dur, zoom = [1, 1.08], origin = '50% 45%', blur = 0 }) => {
  const t = useT(); const { fps } = useVideoConfig(); const z = zoom[0] + (zoom[1] - zoom[0]) * Math.min(1, t / dur);
  return <AbsoluteFill style={{ overflow: 'hidden', background: '#0b120c' }}>
    <OffthreadVideo muted src={staticFile(`fb_woodpecker/clips/${src}.mp4`)} startFrom={Math.round(from * fps)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${z})`, transformOrigin: origin, filter: blur ? `blur(${blur}px) brightness(0.45)` : undefined }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.6) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.6) 100%)' }} /></AbsoluteFill>;
};
const At: React.FC<{ from: number; dur: number; children: React.ReactNode }> = ({ from, dur, children }) => {
  const { fps } = useVideoConfig();
  return <Sequence from={Math.round(from * fps)} durationInFrames={Math.max(1, Math.round(dur * fps) + 1)}>{children}</Sequence>;
};
// Cut-away head, beak to the right. grow 0..1 draws the tongue bones from the beak round to the nostril; out 0..1 slides the whole thing forward.
const ROUTE = 'M712 806 C672 700 572 622 452 622 C300 622 226 742 238 872 C250 1000 356 1070 470 1050 C570 1032 622 940 700 908 L1330 908';
const LEN = 1000, PAST = 0.176; // share of the route that lies past the beak tip (measured on the path)
export const Head: React.FC<{ grow?: number; out?: number; flicker?: boolean; t?: number }> = ({ grow = 1, out = 0, flicker = false }) => {
  const end = LEN * (1 - PAST) + LEN * PAST * 0.93 * out, start = Math.max(0, LEN * (1 - PAST) * (1 - grow)) + (end - LEN * (1 - PAST)) * (grow >= 1 ? 1 : 0);
  const cap = flicker ? '#8d949c' : '#d8332c', body = flicker ? '#c79a72' : '#f1ece2', dark = '#1d1b20';
  return <g>
    <path d="M120 1420 C130 1180 150 1080 196 960 C150 700 280 560 460 556 C600 556 690 640 716 770 L716 950 C640 1040 600 1100 610 1420 Z" fill={body} stroke={dark} strokeWidth={10} />
    <path d="M196 960 C150 700 280 560 460 556 C590 556 676 630 706 740 C560 690 420 700 330 800 C290 850 250 920 196 960 Z" fill={cap} />
    {flicker ? <path d="M196 960 C178 850 190 780 226 716 C262 760 282 800 286 850 C262 890 236 930 196 960 Z" fill="#d8332c" /> : null}
    <path d="M700 935 C640 960 560 1000 520 1080 C600 1070 660 1010 716 950 Z" fill={dark} />
    <ellipse cx={450} cy={840} rx={196} ry={172} fill="#fff8e8" stroke="#b9a988" strokeWidth={7} opacity={0.96} />
    <text x={410} y={905} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={54} fill="#8d7c5c">skull</text>
    <circle cx={566} cy={800} r={40} fill={dark} stroke="#c9b895" strokeWidth={8} /><circle cx={578} cy={788} r={11} fill="#fff" />
    <path d="M690 742 Q850 800 1000 896 L690 898 Z" fill="#4a4d57" stroke={dark} strokeWidth={7} strokeLinejoin="round" />
    <path d="M690 918 L968 918 Q830 966 690 972 Z" fill="#5c606c" stroke={dark} strokeWidth={7} strokeLinejoin="round" />
    <ellipse cx={734} cy={806} rx={20} ry={9} fill="#0d0d12" transform="rotate(24 734 806)" />
    <path d={ROUTE} pathLength={LEN} fill="none" stroke={dark} strokeWidth={34} strokeLinecap="round" strokeDasharray={`0 ${start} ${Math.max(0.01, end - start)} 3000`} />
    <path d={ROUTE} pathLength={LEN} fill="none" stroke={TONGUE} strokeWidth={22} strokeLinecap="round" strokeDasharray={`0 ${start} ${Math.max(0.01, end - start)} 3000`} />
  </g>;
};
const Stage: React.FC<{ children: React.ReactNode; k?: number; x?: number; y?: number }> = ({ children, k = 0.8, x = -40, y = 160 }) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><g transform={`translate(${x} ${y}) scale(${k})`}>{children}</g></svg>
);
const Paper: React.FC = () => <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #3c6a4a 0%, #1d3a2a 60%, #10231a 100%)' }} />;
const Lbl: React.FC<{ x: number; y: number; o: number; children: React.ReactNode; c?: string; s?: number }> = ({ x, y, o, children, c = '#fff', s = 46 }) => (
  <div style={{ position: 'absolute', left: x - 260, width: 520, top: y, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: s, color: c, opacity: o, textShadow: '0 4px 14px rgba(0,0,0,0.7)' }}>{children}</div>
);
const Hook: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1);
  return <AbsoluteFill><Clip src="peek" dur={b} zoom={[1.05, 1.2]} origin="45% 45%" /><At from={b} dur={dur - b}><Clip src="redhead" from={2} dur={dur - b} /></At>
    <Title text={t < b ? 'Too long for its mouth' : 'So where is the rest?'} t={1} size={94} top={t < b ? 210 : 1230} /></AbsoluteFill>;
};
const Wrap: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1), g = ramp(t, b + 0.5, dur - 0.9);
  return <AbsoluteFill><Paper /><Stage><Head grow={0.02 + 0.98 * g} /></Stage>
    <Title text="Around its SKULL" t={t} size={100} color={ACC} />
    <Lbl x={735} y={1010} o={ramp(g, 0.12, 0.25)}>under the jaw</Lbl><Lbl x={215} y={480} o={ramp(g, 0.45, 0.55)}>up the back</Lbl><Lbl x={700} y={560} o={ramp(g, 0.78, 0.9)}>over the top</Lbl></AbsoluteFill>;
};
const Shoot: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), c = dur * 0.4, e = ramp(t, c + 0.35, c + 0.75);
  return <AbsoluteFill><Clip src="hairy" from={0.4} dur={c} origin="55% 45%" /><At from={c} dur={dur - c}><Paper /></At>
    {t >= c ? <Stage><Head out={e} /></Stage> : null}<Title text={t < c ? 'Muscles squeeze...' : 'and OUT it goes'} t={t} at={t < c ? 0 : c} size={96} color={t < c ? '#fff' : ACC} /></AbsoluteFill>;
};
const Reach: React.FC<SceneProps> = ({ s, dur }) => {
  const t = useT(), b = s(1), c = s(2), o = ramp(t, 1.5, 2.0), r = ramp(t, 2.1, 2.5);
  return <AbsoluteFill>{t < b ? <><Paper /><Stage><Head flicker out={o} /></Stage>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }} opacity={r}><path d="M764 990 V1030 M764 1010 H1010 M1010 990 V1030" stroke="#fff" strokeWidth={9} strokeLinecap="round" /></svg>
      <Lbl x={820} y={1045} o={r} s={62} c={ACC}>2 inches</Lbl><Lbl x={820} y={1118} o={r} s={36}>about 5 cm</Lbl></> : null}
    <At from={b} dur={c - b}><Clip src="nest" from={1} dur={c - b} zoom={[1.1, 1.22]} origin="50% 40%" /></At>
    <At from={c} dur={dur - c}><Clip src="down" dur={dur - c} /></At>
    <Title text={t < b ? 'Northern flicker' : t < c ? 'Sticky tongue, too' : 'Bad news for ants'} t={t} at={t < b ? 0 : t < c ? b : c} size={94} color={ACC} /></AbsoluteFill>;
};
export const Woodpecker: React.FC<ReelProps> = (p) => (
  <Reel {...p} page="Nature & Wildlife World" accent={ACC} bg="#10231a" musicVolume={0.13} hot={/tongue|long|skull|shoots|two|inches|sticky|ants|nostrils/i}
    scenes={{ hook: Hook, wrap: Wrap, shoot: Shoot, reach: Reach }} />
);
