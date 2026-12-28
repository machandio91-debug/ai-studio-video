import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, NText, RED, W } from '../neon/NeonBase';
import { Scorpion } from './Meerkat';
import { Cut, Sky } from './Mercury';
import { Block, Photo, StoryEnd, Tag } from './SocialStills';

// Photo posts and stories for 28 Dec 2026 (Mercury's core, meerkat school, where fat goes).
const F: React.CSSProperties = { fontFamily: 'Montserrat', fontWeight: 900, color: '#fff', lineHeight: 1.1 };
const ORG = '#ffb870', GOLD = '#ffd766';

export const MercuryPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#06060f' }}><div style={{ position: 'absolute', top: 0, width: 1080, height: 1920 }}><Sky t={1}>
    <Cut x={370} y={690} r={290} core={0.55} open={1} kind="earth" /><Cut x={850} y={869} r={111} core={0.85} open={1} kind="mercury" /></Sky></div>
    <Tag page="Science Wonders" accent={ORG} top={50} /><Block top={130} size={70}>Small planet, giant metal heart</Block>
    <div style={{ position: 'absolute', left: 80, width: 580, top: 1020, textAlign: 'center', ...F, fontSize: 48 }}>Earth<div style={{ color: ORG, fontSize: 78 }}>55%</div></div>
    <div style={{ position: 'absolute', left: 660, width: 380, top: 1020, textAlign: 'center', ...F, fontSize: 48 }}>Mercury<div style={{ color: ORG, fontSize: 78 }}>85%</div></div>
    <Block bottom={64} size={36}>How far the metal core reaches from the center to the surface. Planet sizes to scale.</Block></AbsoluteFill>
);
export const MercuryStory: React.FC = () => (
  <AbsoluteFill><Sky t={1}><Cut x={540} y={960} r={300} core={0.85} open={1} kind="mercury" /></Sky>
    <Tag page="Science Wonders" accent={ORG} top={250} /><Block top={345} size={88}>Which planet is mostly metal inside?</Block>
    <Block bottom={530} size={50}>Hint: it is the smallest one</Block><StoryEnd accent={ORG} /></AbsoluteFill>
);
export const MeerkatPost: React.FC = () => {
  const rows: [0 | 1 | 2, string, string][] = [[0, 'Lesson 1', 'Dead scorpion'], [1, 'Lesson 2', 'Alive, often no sting'], [2, 'Lesson 3', 'Whole scorpion']];
  return <AbsoluteFill><div style={{ position: 'absolute', top: -760, width: 1080, height: 1920 }}><Photo src="fb_meerkat/clips/give.jpg" /></div>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(10,8,4,0.8) 0%, rgba(10,8,4,0) 30%)' }} />
    <Tag page="Nature & Wildlife World" accent={GOLD} top={50} /><Block top={130} size={76}>Meerkat school menu</Block>
    <div style={{ position: 'absolute', left: 40, right: 40, bottom: 40, display: 'flex', gap: 20 }}>{rows.map(([st, a, b]) => (
      <div key={a} style={{ flex: 1, height: 350, borderRadius: 30, background: 'rgba(20,14,6,0.9)', border: `5px solid ${GOLD}`, textAlign: 'center', padding: '18px 14px', ...F }}>
        <div style={{ color: GOLD, fontSize: 44 }}>{a}</div><svg width={270} height={165} viewBox="-165 -135 330 215"><Scorpion state={st} /></svg><div style={{ fontSize: 34 }}>{b}</div></div>))}</div></AbsoluteFill>;
};
export const MeerkatStory: React.FC = () => (
  <AbsoluteFill><Photo src="fb_meerkat/clips/scorp1.jpg" /><Tag page="Nature & Wildlife World" accent={GOLD} top={250} />
    <Block top={345} size={88}>Which animal teaches its babies to eat this?</Block><Block bottom={530} size={42}>A scorpion, glowing under UV light</Block><StoryEnd accent={GOLD} /></AbsoluteFill>
);
export const NeonFatPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350}>
    <NText x={540} y={140} size={72}>BURN 10 KG OF FAT,</NText><NText x={540} y={230} size={72} c={GREEN}>WHERE DOES IT GO?</NText>
    <G d="M270,420 H810 a40,40 0 0 1 40,40 V560 a40,40 0 0 1 -40,40 H270 a40,40 0 0 1 -40,-40 V460 a40,40 0 0 1 40,-40 z" c={RED} w={9} /><NText x={540} y={536} size={70} c={RED}>10 kg fat</NText>
    <G d="M430,625 L300,745 M300,745 l10,-46 M300,745 l46,-6" w={8} /><G d="M650,625 L800,745 M800,745 l-46,-6 M800,745 l-10,-46" w={8} />
    {[[180, 850, 44], [290, 815, 58], [395, 860, 42], [240, 925, 40], [340, 940, 48]].map(([x, y, r]) => <G key={x} d={`M${x - r},${y} a${r},${r} 0 1 0 ${2 * r},0 a${r},${r} 0 1 0 ${-2 * r},0`} c={GREEN} w={8} />)}
    <G d="M800,790 C770,850 740,880 740,920 a60,60 0 0 0 120,0 C860,880 830,850 800,790 z" w={9} />
    <NText x={290} y={1085} size={82} c={GREEN}>8.4 kg</NText><NText x={290} y={1145} size={40}>breathed out as CO₂</NText>
    <NText x={800} y={1085} size={82}>1.6 kg</NText><NText x={800} y={1145} size={40}>becomes water</NText>
    <NText x={540} y={1230} size={32} o={0.8}>Calculation in the BMJ, 2014 (fat fully burned)</NText><NText x={540} y={1300} size={34} o={0.6}>Neon Pulse 2D</NText></svg></AbsoluteFill>
);
export const NeonFatStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <NText x={540} y={370} size={84}>WHERE DOES</NText><NText x={540} y={475} size={84} c={RED}>BURNED FAT</NText><NText x={540} y={580} size={84}>MOSTLY GO?</NText>
    {['A  Sweat', 'B  Muscle', 'C  Your breath'].map((x, i) => <g key={x}><G d={`M190,${690 + i * 210} H890 a40,40 0 0 1 40,40 v80 a40,40 0 0 1 -40,40 H190 a40,40 0 0 1 -40,-40 v-80 a40,40 0 0 1 40,-40 z`} c={W} w={8} /><NText x={220} y={792 + i * 210} size={62} anchor="start">{x}</NText></g>)}
    <G d="M190,1370 H890 a40,40 0 0 1 40,40 V1490 a40,40 0 0 1 -40,40 H190 a40,40 0 0 1 -40,-40 V1410 a40,40 0 0 1 40,-40 z" c={GREEN} w={8} /><NText x={540} y={1466} size={43} c={GREEN}>New Reel today on our Page</NText></svg></AbsoluteFill>
);
