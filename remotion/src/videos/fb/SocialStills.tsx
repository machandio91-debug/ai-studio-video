import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Curtain, Hills, Stars, Svg } from './Aurora';

// Facebook photo posts (1080x1350) and photo stories (1080x1920) that go with a Reel. Render with `npx remotion still`.
const F: React.CSSProperties = { fontFamily: 'Montserrat', fontWeight: 900, color: '#fff', lineHeight: 1.08, textWrap: 'balance' };
export const Tag: React.FC<{ page: string; accent: string; top: number }> = ({ page, accent, top }) => (
  <div style={{ position: 'absolute', top, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ ...F, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: accent, background: 'rgba(5,10,25,0.6)', padding: '10px 26px', borderRadius: 40 }}>{page.toUpperCase()}</div>
  </div>
);
export const Photo: React.FC<{ src: string; pos?: string; scale?: number; origin?: string }> = ({ src, pos = '50% 50%', scale = 1, origin = '50% 50%' }) => (
  <>
    <Img src={staticFile(src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, transform: `scale(${scale})`, transformOrigin: origin }} />
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(4,8,18,0.72) 0%, rgba(4,8,18,0.1) 38%, rgba(4,8,18,0.1) 58%, rgba(4,8,18,0.88) 100%)' }} />
  </>
);
export const Block: React.FC<{ top?: number; bottom?: number; size: number; color?: string; children: React.ReactNode }> = ({ top, bottom, size, color, children }) => (
  <div style={{ position: 'absolute', top, bottom, left: 70, right: 70, textAlign: 'center', ...F, fontSize: size, color: color ?? '#fff', textShadow: '0 4px 24px rgba(0,0,0,0.75)' }}>{children}</div>
);
export const StoryEnd: React.FC<{ accent: string }> = ({ accent }) => (
  <div style={{ position: 'absolute', bottom: 370, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
    <div style={{ ...F, fontSize: 46, color: '#07101f', background: accent, padding: '22px 46px', borderRadius: 60 }}>New Reel today on our Page</div>
  </div>
);

export const AuroraPost: React.FC = () => {
  const y = (km: number) => 1230 - km * 2.15;
  const rows: [number, string, string, string][] = [[400, 'Space Station', 'about 400 km', '#ffffff'], [255, 'Red light', 'above about 200 km', '#ff8ba0'],
    [140, 'Green light', 'about 100 to 200 km', '#5dffb0'], [11, 'Airliner', 'about 11 km', '#ffd766']];
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#03060f 0%,#081530 80%,#12305c 100%)' }}>
      <svg width={1080} height={1350} style={{ position: 'absolute' }}>
        <defs>
          <linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ff5d7a" stopOpacity="0" /><stop offset="1" stopColor="#ff5d7a" stopOpacity="0.75" /></linearGradient>
          <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5dffb0" stopOpacity="0.35" /><stop offset="0.9" stopColor="#5dffb0" stopOpacity="0.95" /><stop offset="1" stopColor="#5dffb0" stopOpacity="0" /></linearGradient>
        </defs>
        {Array.from({ length: 26 }).map((_, i) => {
          const w = Math.sin(i * 0.7) * 14;
          return <g key={i}><rect x={70 + i * 15} y={y(330) + w * 2} width={15} height={y(200) - y(330) - w * 2} fill="url(#r)" opacity={0.6 + 0.4 * Math.sin(i * 1.3)} />
            <rect x={70 + i * 15} y={y(200)} width={15} height={y(100) - y(200) + w} fill="url(#g)" opacity={0.75 + 0.25 * Math.sin(i * 1.1)} /></g>;
        })}
        {[0, 100, 200, 300, 400].map((k) => <g key={k}><line x1={60} x2={480} y1={y(k)} y2={y(k)} stroke="#fff" strokeOpacity={0.28} strokeWidth={3} strokeDasharray="8 12" /></g>)}
        <rect x={0} y={y(0)} width={1080} height={200} fill="#0c2a1f" />
        <g transform={`translate(265 ${y(400)})`} fill="#dfe8f5"><rect x={-70} y={-5} width={140} height={10} /><rect x={-88} y={-34} width={34} height={68} fill="#6fa8ff" /><rect x={54} y={-34} width={34} height={68} fill="#6fa8ff" /><rect x={-20} y={-16} width={40} height={32} rx={8} /></g>
        <g transform={`translate(265 ${y(11) - 4})`} fill="#ffd766"><rect x={-34} y={-6} width={68} height={12} rx={6} /><path d="M-6 0 L-22 20 H-8 L12 0 Z M-34 -4 L-42 -20 H-32 L-20 -4 Z" /></g>
      </svg>
      <Tag page="Science Wonders" accent="#5dffb0" top={50} />
      <Block top={135} size={74}>How high are the northern lights?</Block>
      {rows.map(([km, a, b, c]) => (
        <div key={a} style={{ position: 'absolute', left: 530, right: 30, top: y(km) - 48, ...F, fontSize: 50, color: c }}>{a}<div style={{ fontSize: 34, fontWeight: 700, color: '#dbe6f7' }}>{b}</div></div>
      ))}
    </AbsoluteFill>
  );
};
export const AuroraStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#050a1c' }}>
    <Svg><Stars t={1} /><Curtain t={1} y={1130} h={640} /><Curtain t={2.4} y={1030} h={560} seed={2} o={0.5} /><Hills /></Svg>
    <Tag page="Science Wonders" accent="#5dffb0" top={250} />
    <Block top={350} size={98}>What makes the sky glow green?</Block>
    <Block bottom={540} size={54} color="#5dffb0">Hint: it is not straight from the Sun</Block>
    <StoryEnd accent="#5dffb0" />
  </AbsoluteFill>
);
export const HornbillPost: React.FC = () => (
  <AbsoluteFill><Photo src="fb_hornbill/clips/a.jpg" scale={2.1} origin="49% 40%" />
    <Tag page="Nature & Wildlife World" accent="#ffd766" top={50} />
    <Block top={135} size={68}>Most female hornbills nest sealed inside a tree</Block>
    <Block bottom={80} size={50}>In some species, the male feeds her through a narrow slit for up to <span style={{ color: '#ffd766' }}>4 months</span></Block>
  </AbsoluteFill>
);
export const HornbillStory: React.FC = () => (
  <AbsoluteFill><Photo src="fb_hornbill/clips/a.jpg" scale={1.8} origin="48% 38%" />
    <Tag page="Nature & Wildlife World" accent="#ffd766" top={250} />
    <Block top={350} size={92}>Why do hornbills nest sealed in a tree?</Block>
    <StoryEnd accent="#ffd766" />
  </AbsoluteFill>
);
export const FogPost: React.FC = () => (
  <AbsoluteFill><Photo src="fb_fognets/clips/web.jpg" />
    <Tag page="Desert Crops World" accent="#7fe0ff" top={50} />
    <Block top={135} size={78}>A spider web shows how to water a desert</Block>
    <Block bottom={80} size={48}>Fog leaves drops on thin threads. In a year-long test in Chile, <span style={{ color: '#7fe0ff' }}>1 m² of net</span> caught about <span style={{ color: '#7fe0ff' }}>2.5 liters a day</span></Block>
  </AbsoluteFill>
);
export const FogStory: React.FC = () => (
  <AbsoluteFill><Photo src="fb_fognets/clips/lett.jpg" />
    <Tag page="Desert Crops World" accent="#7fe0ff" top={250} />
    <Block top={350} size={92}>How do you grow lettuce where it almost never rains?</Block>
    <StoryEnd accent="#7fe0ff" />
  </AbsoluteFill>
);
