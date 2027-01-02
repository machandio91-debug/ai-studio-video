import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GREEN, NText, RED } from '../neon/NeonBase';
import { Arrow, Comet, Lab, Stars, Sun, Svg } from './CometTail';
import { Block, Photo, StoryEnd, Tag } from './SocialStills';

// Photo posts and stories for 2 Jan 2027 (two comet tails, neck bones, knuckles).
const ACC = '#ffc857', YL = '#ffd43b', ICE = '#a8e3f5';
export const CometPost: React.FC = () => (
  <AbsoluteFill><Svg h={1350}><Stars h={1350} /><Sun x={60} y={1230} r={150} t={1} /><path d="M215 1085 L330 985" stroke={ACC} strokeWidth={7} strokeDasharray="10 16" strokeLinecap="round" /><Comet x={400} y={920} a={-42} L={820} r={74} t={2} bend={0.42} />
    <Lab x={330} y={520} size={50} c={ICE}>GAS TAIL</Lab><Lab x={330} y={570} size={34}>straight, pushed by</Lab><Lab x={330} y={612} size={34}>the solar wind</Lab>
    <Lab x={820} y={960} size={50} c="#ffb27a">DUST TAIL</Lab><Lab x={820} y={1010} size={34}>wider and curved,</Lab><Lab x={820} y={1052} size={34}>pushed by sunlight</Lab><Lab x={640} y={1290} size={30}>Drawing, not to scale.</Lab></Svg>
    <Tag page="Science Wonders" accent={ACC} top={50} /><Block top={140} size={84}>One comet has two tails</Block></AbsoluteFill>
);
export const CometStory: React.FC = () => (
  <AbsoluteFill><Svg><Stars /><Comet x={340} y={1180} a={-52} L={1000} r={125} t={2} /><Arrow x={165} y={1355} a={128} k={0.7} c="#ff6f4e" /><Arrow x={800} y={1010} a={-52} k={0.95} c="#ff6f4e" /></Svg>
    <Tag page="Science Wonders" accent={ACC} top={250} /><Block top={345} size={94}>Which way is this comet flying?</Block><StoryEnd accent={ACC} /></AbsoluteFill>
);
const Bones: React.FC<{ x: number; n: number; h: number; c: string; name: string }> = ({ x, n, h, c, name }) => { const k = h / n; return <g>{[...Array(n)].map((_, i) => <g key={i} transform={`translate(${x + 14 * Math.sin((i / n) * 5)} ${1130 - (i + 0.5) * k})`} stroke="#1a1410" strokeWidth={6} strokeLinejoin="round"><path d={`M-62 ${-k * 0.2} L-34 ${-k * 0.4} H34 L62 ${-k * 0.2} V${k * 0.2} L34 ${k * 0.4} H-34 L-62 ${k * 0.2} Z`} fill={c} /></g>)}
  <text x={x} y={1215} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill="#fff">{name}</text><text x={x} y={1130 - h - 30} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={96} fill={c}>{n}</text></g>; };
export const OwlPost: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #31503a, #121d15)' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350} style={{ position: 'absolute', inset: 0 }}>
    <Bones x={200} n={7} h={330} c="#fff3d9" name="You" /><Bones x={540} n={7} h={640} c="#f0bd7c" name="Giraffe" /><Bones x={880} n={14} h={460} c={YL} name="Owl" /><text x={540} y={1295} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#cfe0d2">Neck bones. Drawing, not to scale.</text></svg>
    <Tag page="Nature & Wildlife World" accent={YL} top={46} /><Block top={130} size={78}>Who has the most neck bones?</Block></AbsoluteFill>
);
export const OwlStory: React.FC = () => (
  <AbsoluteFill><Photo src="fb_owl/clips/back.jpg" pos="50% 0%" scale={1.02} origin="50% 100%" /><Tag page="Nature & Wildlife World" accent={YL} top={1130} /><Block top={1220} size={84}>You are looking at its BACK. How?</Block><StoryEnd accent={YL} /></AbsoluteFill>
);
const Grid: React.FC<{ x: number; on: number; c: string }> = ({ x, on, c }) => <g>{[...Array(100)].map((_, i) => <circle key={i} cx={x + (i % 10) * 42} cy={500 + Math.floor(i / 10) * 42} r={14} fill={i < on ? c : 'none'} stroke={i < on ? c : '#fff'} strokeWidth={3} opacity={i < on ? 1 : 0.45} />)}</g>;
export const NeonKnucklesPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350}><NText x={540} y={125} size={72}>HAND ARTHRITIS</NText><NText x={540} y={215} size={72} c={RED}>PER 100 PEOPLE</NText>
    <NText x={270} y={330} size={44}>CRACK THEIR</NText><NText x={270} y={385} size={44}>KNUCKLES</NText><NText x={810} y={330} size={44}>DO NOT</NText><NText x={810} y={385} size={44}>CRACK</NText><Grid x={81} on={18} c={RED} /><Grid x={621} on={22} c={RED} />
    <NText x={270} y={1040} size={110} c={GREEN}>18</NText><NText x={810} y={1040} size={110} c={GREEN}>22</NText><NText x={540} y={1150} size={46}>About the same.</NText><NText x={540} y={1225} size={30} o={0.8}>215 people with hand X-rays, 2011. 18.1% and 21.5%, rounded.</NText><NText x={540} y={1300} size={36} o={0.6}>Neon Pulse 2D</NText></svg></AbsoluteFill>
);
export const NeonKnucklesStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><div style={{ position: 'absolute', top: 300, left: 0, width: 1080, height: 1020, overflow: 'hidden' }}><Img src={staticFile('fb_neon_knuckles/clips/hand.jpg')} style={{ position: 'absolute', top: -300, left: 0, width: 1080 }} /></div>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><rect width={1080} height={555} fill="url(#top)" /><defs><linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0.85" stopColor="#000" /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient></defs><NText x={540} y={350} size={76}>IS CRACKING YOUR</NText><NText x={540} y={450} size={76} c={RED}>KNUCKLES BAD?</NText>
      <rect x={150} y={1390} width={780} height={130} rx={40} fill="#000" stroke={GREEN} strokeWidth={8} /><NText x={540} y={1471} size={43} c={GREEN}>New Reel today on our Page</NText></svg></AbsoluteFill>
);
