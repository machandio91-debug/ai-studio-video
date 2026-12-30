import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, NText, RED, W, circle } from '../neon/NeonBase';
import { Block, Photo, StoryEnd, Tag } from './SocialStills';
import { HookArt, Jupiter, Probe } from './JupiterFall';
import { Lattice } from './Chameleon';

// Photo posts and stories for 30 Dec 2026 (Galileo probe, chameleon crystals, blinking).
const OR = '#ffb35c', YL = '#ffd34d';
const LOG: [string, string, string][] = [['0 min', '106,000 mph', 'hits the air'], ['a few minutes', 'parachute opens', 'the heat shield drops off'], ['58 min', '23× Earth’s air pressure', 'about 305 °F (152 °C)'], ['after that', 'silence', 'heat likely destroyed it later']];
export const JupiterPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#0c0713' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350} style={{ position: 'absolute', inset: 0 }}><Jupiter cx={-60} cy={800} r={440} t={1} id="p" /><path d="M470 420 V1130" stroke={OR} strokeWidth={8} strokeDasharray="4 24" strokeLinecap="round" />
    {LOG.map((l, i) => <g key={i} transform={`translate(470 ${430 + i * 230})`}><circle r={24} fill={OR} stroke="#1a0f14" strokeWidth={7} /><g fontFamily="Montserrat" fontWeight={900}><text x={56} y={-24} fontSize={34} fill={OR}>{l[0]}</text><text x={56} y={26} fontSize={i === 2 ? 37 : 46} fill="#fff">{l[1]}</text><text x={56} y={72} fontSize={31} fontWeight={700} fill="#d9cfe4">{l[2]}</text></g></g>)}<Probe x={225} y={455} k={0.36} rot={12} hot={0.9} t={1} /></svg>
    <Tag page="Science Wonders" accent={OR} top={44} /><Block top={130} size={70}>Log of a one-way trip</Block></AbsoluteFill>
);
export const JupiterStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#0c0713' }}><div style={{ position: 'absolute', inset: 0, transform: 'translateY(300px)' }}><HookArt t={0.6} e={0.35} /></div><Tag page="Science Wonders" accent={OR} top={250} /><Block top={345} size={88}>How long can a machine survive inside Jupiter?</Block><StoryEnd accent={OR} /></AbsoluteFill>
);
export const ChameleonPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#0f1a1c' }}>
    {[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: i * 545, top: 330, width: 535, height: 780, overflow: 'hidden' }}><div style={{ position: 'absolute', left: -272, top: -80 }}><Lattice gap={i ? 0.78 : 0} t={1} cy={470} h={960} /></div>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: '16px 0', background: 'rgba(8,14,16,0.88)', textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 46, color: '#fff', textShadow: '0 4px 14px #000' }}>{i ? 'Spread: yellow' : 'Packed: blue'}</div></div>)}
    <Tag page="Nature & Wildlife World" accent={YL} top={44} /><Block top={130} size={68}>Same skin, different spacing</Block><Block bottom={50} size={36}>Crystals in chameleon skin. Drawing, simplified.</Block></AbsoluteFill>
);
export const ChameleonStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#0b0a10' }}><div style={{ position: 'absolute', inset: 0, transform: 'translateY(330px)' }}><Photo src="fb_chameleon/clips/red.jpg" /></div><AbsoluteFill style={{ background: 'linear-gradient(180deg, #0b0a10 0%, #0b0a10 17%, rgba(11,10,16,0) 40%, rgba(0,0,0,0.45) 100%)' }} />
    <Tag page="Nature & Wildlife World" accent={YL} top={250} /><Block top={345} size={84}>Why does it really change color?</Block><StoryEnd accent={YL} /></AbsoluteFill>
);
const eye = (x: number, y: number, w: number, h: number) => `M${x - w},${y} Q${x},${y - h} ${x + w},${y} Q${x},${y + h} ${x - w},${y} z`;
const Dots: React.FC<{ y: number; n: number; c: string }> = ({ y, n, c }) => <>{[...Array(n)].map((_, i) => <G key={i} d={eye(150 + (i % 11) * 78, y + Math.floor(i / 11) * 74, 28, 24)} c={c} w={6} />)}</>;
export const NeonBlinkPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350}>
    <NText x={540} y={140} size={82}>BLINKS IN 1 MINUTE</NText>
    <NText x={540} y={300} size={58} c={GREEN}>Talking: about 21</NText><Dots y={380} n={21} c={GREEN} />
    <NText x={540} y={650} size={58} c={RED}>Phone game: about 9</NText><Dots y={730} n={9} c={RED} />
    <G d="M90,870 H990" w={5} /><NText x={540} y={975} size={54}>Screen break idea:</NText><NText x={540} y={1055} size={50} c={GREEN}>look far away now and then</NText>
    <NText x={540} y={1180} size={33} o={0.85}>One study, 36 children aged 6 to 15, 2023</NText><NText x={540} y={1280} size={36} o={0.6}>Neon Pulse 2D</NText></svg></AbsoluteFill>
);
export const NeonBlinkStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <NText x={540} y={380} size={92}>HOW OFTEN DO</NText><NText x={540} y={490} size={92} c={RED}>YOU BLINK?</NText>
    <G d={eye(540, 860, 360, 380)} c={W} w={14} /><G d={circle(540, 860, 130)} c={GREEN} w={12} /><G d={circle(540, 860, 52)} c={RED} w={12} /><NText x={540} y={1240} size={54}>Count for 15 seconds</NText>
    <G d="M190,1370 H890 a40,40 0 0 1 40,40 V1490 a40,40 0 0 1 -40,40 H190 a40,40 0 0 1 -40,-40 V1410 a40,40 0 0 1 40,-40 z" c={GREEN} w={8} /><NText x={540} y={1466} size={43} c={GREEN}>New Reel today on our Page</NText></svg></AbsoluteFill>
);
