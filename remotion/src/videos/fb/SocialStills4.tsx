import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, NText, RED, W, circle } from '../neon/NeonBase';
import { Block, Photo, StoryEnd, Tag } from './SocialStills';
import { FourSkies, WorldSky } from './Sunsets';
import { Head } from './Woodpecker';

// Photo posts and stories for 29 Dec 2026 (sunsets on other worlds, woodpecker tongue, calf pump).
const SUN = '#ffc46b', RD = '#ff8f7a';
export const SunsetsPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#06060f' }}><div style={{ position: 'absolute', left: 0, top: 290, width: 1080, height: 920 }}><FourSkies t={1} h={920} /></div>
    <Tag page="Science Wonders" accent={SUN} top={44} /><Block top={130} size={76}>One Sun, four sunsets</Block>
    <Block bottom={36} size={32}>Mars seen by a NASA rover. Titan and Uranus from a computer model.</Block></AbsoluteFill>
);
export const SunsetsStory: React.FC = () => (
  <AbsoluteFill><WorldSky w="mars" p={0.9} t={2} close={1.3} /><Tag page="Science Wonders" accent={SUN} top={250} />
    <Block top={345} size={92}>Which planet has a BLUE sunset?</Block><StoryEnd accent={SUN} /></AbsoluteFill>
);
export const WoodpeckerPost: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, #3c6a4a 0%, #1d3a2a 60%, #10231a 100%)' }}>
    <svg viewBox="0 0 1080 1350" width={1080} height={1350} style={{ position: 'absolute', inset: 0 }}><g transform="translate(-60 -110) scale(0.88)"><Head out={0.75} /></g>
      <g fontFamily="Montserrat" fontWeight={900} fontSize={46} fill="#fff"><text x={620} y={420}>over the top</text><text x={640} y={960}>under the jaw</text><text x={800} y={800} fill="#ff9db0">and out</text></g></svg>
    <Tag page="Nature & Wildlife World" accent={RD} top={44} /><Block top={130} size={72}>A tongue that wraps around the skull</Block><Block bottom={40} size={36}>Drawing, simplified. The bendy tongue bones slide forward.</Block></AbsoluteFill>
);
export const WoodpeckerStory: React.FC = () => (
  <AbsoluteFill><Photo src="fb_woodpecker/clips/peek.jpg" /><AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)' }} />
    <Tag page="Nature & Wildlife World" accent={RD} top={250} /><Block top={345} size={84}>Where does it hide its extra-long tongue?</Block><StoryEnd accent={RD} /></AbsoluteFill>
);
const heart = (x: number, y: number, r: number) => `M${x},${y + r} C${x - r * 1.5},${y + r * 0.05} ${x - r * 1.05},${y - r * 1.05} ${x},${y - r * 0.35} C${x + r * 1.05},${y - r * 1.05} ${x + r * 1.5},${y + r * 0.05} ${x},${y + r} z`;
const Tube: React.FC<{ y: number; h: number; n: number; c: string }> = ({ y, h, n, c }) => <g><G d={`M110,${y - 80} H970 M110,${y + 80} H970`} w={8} /><rect x={114} y={y - h / 2} width={852} height={h} fill={c} opacity={0.28} />{[...Array(n)].map((_, i) => <G key={i} d={circle(150 + (i * 790) / (n - 1), y + ((i % 3) - 1) * h * 0.28, 11)} c={c} w={5} />)}</g>;
export const NeonCalfPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350}>
    <NText x={540} y={140} size={76}>3 HOURS OF SITTING</NText><NText x={540} y={230} size={64} c={RED}>BLOOD FLOW, STILL LEG</NText>
    <Tube y={430} h={140} n={18} c={W} /><NText x={540} y={600} size={60}>Start: about 72 ml/min</NText>
    <Tube y={780} h={54} n={8} c={RED} /><NText x={540} y={950} size={60} c={RED}>After 3 h: about 27 ml/min</NText>
    <G d="M90,1015 H990" w={5} /><NText x={540} y={1105} size={62} c={GREEN}>Moving wakes the calf pump</NText>
    <NText x={540} y={1195} size={33} o={0.85}>One small lab study, 11 healthy adults, 2016</NText><NText x={540} y={1285} size={36} o={0.6}>Neon Pulse 2D</NText></svg></AbsoluteFill>
);
export const NeonCalfStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <NText x={540} y={370} size={84}>YOUR “SECOND</NText><NText x={540} y={475} size={84} c={RED}>HEART”</NText><NText x={540} y={580} size={74}>IS NOT IN YOUR CHEST</NText>
    <G d={heart(540, 900, 190)} c={RED} w={14} /><NText x={540} y={965} size={210} c={RED}>?</NText><NText x={540} y={1240} size={52}>Hint: it works when you walk</NText>
    <G d="M190,1370 H890 a40,40 0 0 1 40,40 V1490 a40,40 0 0 1 -40,40 H190 a40,40 0 0 1 -40,-40 V1410 a40,40 0 0 1 40,-40 z" c={GREEN} w={8} /><NText x={540} y={1466} size={43} c={GREEN}>New Reel today on our Page</NText></svg></AbsoluteFill>
);
