import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, NText, GREEN, RED } from '../neon/NeonBase';
import { Block, Photo, StoryEnd, Tag } from './SocialStills';
import { Saturn, SaturnSky } from './SaturnMoon';
import { Strip } from './Heartbeat';

// Photo posts and stories for 1 Jan 2027 (Saturn in the Moon's place, heart speeds, a heart and a pool).
const ACC = '#ffd27a', YL = '#ffd24a', CREAM = '#ffe9c4';
export const SaturnPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#160e38' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350} style={{ position: 'absolute', inset: 0 }}>{[...Array(50)].map((_, i) => <circle key={i} cx={(i * 397) % 1080} cy={(i * 631) % 1350} r={1.5 + (i % 3)} fill={CREAM} opacity={0.5} />)}
    {[[520, 47, '#2f7fd6', 120], [890, 0, '', 120]].map(([y, r, c], i) => <g key={i}><path d={`M170 ${y} H900`} stroke={CREAM} strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" />{i ? <Saturn x={190} y={y as number} k={0.34} id="sp" /> : <><circle cx={190} cy={y as number} r={r as number} fill={c as string} stroke="#dff2ff" strokeWidth={5} /><path d={`M158 ${(y as number) - 20} c20 -18 44 -12 38 6 c-6 16 -28 18 -38 -6 z M196 ${(y as number) + 8} c16 -12 32 -2 26 14 c-10 14 -24 6 -26 -14 z`} fill="#8ed081" /></>}<circle cx={920} cy={y as number} r={i ? 22 : 34} fill={i ? '#e8eef5' : '#fffaf0'} /></g>)}
    <g fontFamily="Montserrat" fontWeight={900} textAnchor="middle" fill="#fff"><text x={190} y={635} fontSize={38}>Earth</text><text x={920} y={605} fontSize={38}>Moon</text><text x={545} y={480} fontSize={34} fill={CREAM}>384,400 km</text><text x={545} y={600} fontSize={60} fill={ACC}>1 lap: 27.3 days</text>
      <text x={190} y={1025} fontSize={38}>Saturn</text><text x={920} y={965} fontSize={38}>Dione</text><text x={565} y={850} fontSize={34} fill={CREAM}>377,400 km</text><text x={565} y={970} fontSize={60} fill={ACC}>1 lap: 2.7 days</text><text x={540} y={1160} fontSize={44}>Saturn pulls 95 times harder,</text><text x={540} y={1216} fontSize={44}>so its moon must race.</text><text x={540} y={1295} fontSize={27} fill={CREAM}>Sizes not to scale.</text></g></svg>
    <Tag page="Science Wonders" accent={ACC} top={50} /><Block top={140} size={74}>Same distance. Ten times faster.</Block></AbsoluteFill>
);
export const SaturnStory: React.FC = () => (
  <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><SaturnSky t={1.2} rise={130} /></svg><Tag page="Science Wonders" accent={ACC} top={250} /><Block top={345} size={88}>What if this hung in the Moon's place?</Block><StoryEnd accent={ACC} /></AbsoluteFill>
);
const ROWS: [string, string, number][] = [['Hummingbird, flying', 'over 1,200', 1200], ['Hummingbird, resting', 'about 225', 225], ['Cat, resting', '120 to 140', 130], ['You, resting', '60 to 100', 70], ['Elephant, resting', '25 to 35', 30], ['Blue whale, deep dive', 'as low as 2', 2]];
export const HeartPost: React.FC = () => (
  <AbsoluteFill style={{ background: 'linear-gradient(180deg, #16352c, #0a1512)' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350} style={{ position: 'absolute', inset: 0 }}>
    <g fontFamily="Montserrat" fontWeight={900} fill="#fff">{ROWS.map(([n, v, b], i) => { const y = 400 + i * 142, k = Math.max(0, Math.round(b / 20)); return <g key={i}><text x={70} y={y} fontSize={42}>{n}</text><text x={1010} y={y} fontSize={42} textAnchor="end" fill={YL}>{v}</text><path d={`M70 ${y + 50} H1010`} stroke="#ff4b55" strokeWidth={5} />
      {[...Array(k)].map((_, j) => { const x = 70 + (940 * (j + 0.5)) / k; return <path key={j} d={`M${x - 5} ${y + 50} L${x - 2} ${y + 22} L${x + 3} ${y + 70} L${x + 6} ${y + 50}`} fill="none" stroke="#ff4b55" strokeWidth={4} />; })}</g>; })}
      <text x={540} y={1275} textAnchor="middle" fontSize={34}>Each line shows 3 seconds of heartbeats.</text><text x={540} y={1318} textAnchor="middle" fontSize={27} fill="#bcd6cc">Beats per minute. The whale line stays flat: one beat in 30 seconds.</text></g></svg>
    <Tag page="Nature & Wildlife World" accent={YL} top={46} /><Block top={130} size={78}>3 seconds inside six hearts</Block></AbsoluteFill>
);
export const HeartStory: React.FC = () => (
  <AbsoluteFill><Photo src="fb_heartbeat/clips/bird.jpg" /><Tag page="Nature & Wildlife World" accent={YL} top={250} /><Block top={345} size={88}>How fast does this tiny heart beat?</Block><svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><Strip t={2} bpm={1200} still label="??? a minute" y={1290} /></svg><StoryEnd accent={YL} /></AbsoluteFill>
);
const NH = 'M0,120 C-190,0 -150,-150 -60,-150 C-20,-150 0,-115 0,-95 C0,-115 20,-150 60,-150 C150,-150 190,0 0,120 z';
const mv = (x: number, y: number, k: number, c: string, w: number, fill?: string) => <g transform={`translate(${x} ${y}) scale(${k})`}><G d={NH} c={c} w={w} fill={fill} /></g>;
export const NeonPoolPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350}><NText x={540} y={120} size={70}>YOUR HEART AT REST</NText><NText x={540} y={205} size={70} c={RED}>MOVES ABOUT...</NText>
    {([['1 minute', '5 liters', 0.28], ['1 hour', '300 liters', 0.42], ['1 day', '7,200 liters', 0.6], ['1 year', '2.6 million liters', 0.85]] as const).map(([a, b, k], i) => <React.Fragment key={i}>{mv(170, 340 + i * 225, k, RED, 9 / k, 'rgba(255,42,60,0.18)')}<NText x={650} y={325 + i * 225} size={38} o={0.8}>{a}</NText><NText x={650} y={395 + i * 225} size={64} c={i === 3 ? GREEN : undefined}>{b}</NText></React.Fragment>)}
    <NText x={540} y={1215} size={30} o={0.8}>Averages for adults. Our own sum from 5 liters a minute.</NText><NText x={540} y={1300} size={36} o={0.6}>Neon Pulse 2D</NText></svg></AbsoluteFill>
);
export const NeonPoolStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}><NText x={540} y={370} size={80}>CAN ONE HEART</NText><NText x={540} y={475} size={80} c={RED}>FILL THIS POOL?</NText>
    {mv(540, 740, 1.05, RED, 11, 'rgba(255,42,60,0.2)')}<G d="M520,880 V1090 M560,880 V1090" c={RED} w={8} /><G d="M90,960 H200 V1270 H880 V960 H990" w={12} /><G d="M212,1110 Q290,1085 370,1110 T540,1110 T710,1110 T868,1110" c={RED} w={9} /><path d="M212 1112 H868 V1258 H212 Z" fill="rgba(255,42,60,0.3)" /><NText x={540} y={1215} size={52}>50 METERS</NText>
    <G d="M190,1370 H890 a40,40 0 0 1 40,40 V1490 a40,40 0 0 1 -40,40 H190 a40,40 0 0 1 -40,-40 V1410 a40,40 0 0 1 40,-40 z" c={GREEN} w={8} /><NText x={540} y={1466} size={43} c={GREEN}>New Reel today on our Page</NText></svg></AbsoluteFill>
);
