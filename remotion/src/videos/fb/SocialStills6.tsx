import React from 'react';
import { AbsoluteFill } from 'remotion';
import { G, GREEN, NText, RED, circle } from '../neon/NeonBase';
import { Block, Photo, StoryEnd, Tag } from './SocialStills';
import { Atlas, Earth, RideArt, Sun } from './YearTrip';
import { Bubble, Mask } from './CrowFaces';

// Photo posts and stories for 31 Dec 2026 (one lap around the Sun, crows and faces, height over a day).
const GOLD = '#f2c867', PALE = '#fbeecb', YL = '#ffcf4a';
export const OrbitPost: React.FC = () => (
  <AbsoluteFill><svg viewBox="0 0 1080 1350" width={1080} height={1350} style={{ position: 'absolute', inset: 0 }}><Atlas t={1} h={1350} /><ellipse cx={540} cy={760} rx={400} ry={300} fill="none" stroke={GOLD} strokeWidth={5} strokeDasharray="16 13" /><path d="M165 760 H465 M615 760 H925" stroke={PALE} strokeWidth={6} strokeDasharray="3 16" strokeLinecap="round" /><Sun x={500} y={760} r={82} t={1} /><Earth x={140} y={760} r={66} t={1} id="a" /><Earth x={940} y={760} r={66} t={4} id="b" />
    <g fontFamily="Montserrat" fontWeight={900} textAnchor="middle" fill="#fff" stroke="#15274f" strokeWidth={16} strokeLinejoin="round" paintOrder="stroke"><text x={215} y={905} fontSize={38} fill={GOLD}>January 3, 2027</text><text x={215} y={955} fontSize={36}>91.4 million mi</text><text x={865} y={905} fontSize={38} fill={GOLD}>July 5, 2027</text><text x={865} y={955} fontSize={36}>94.5 million mi</text><text x={540} y={1160} fontSize={40}>Seasons come from Earth's tilt,</text><text x={540} y={1212} fontSize={40}>not from this distance.</text><text x={540} y={1282} fontSize={27} fill={PALE} fontWeight={700}>Drawing not to scale. The real orbit is almost a circle.</text></g></svg>
    <Tag page="Science Wonders" accent={GOLD} top={60} /><Block top={145} size={64}>Closest to the Sun in northern winter?</Block></AbsoluteFill>
);
export const OrbitStory: React.FC = () => (
  <AbsoluteFill><RideArt t={0.4} /><Tag page="Science Wonders" accent={GOLD} top={250} /><Block top={345} size={86}>How far did YOU travel this year?</Block><StoryEnd accent={GOLD} /></AbsoluteFill>
);
export const CrowPost: React.FC = () => (
  <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 45%, #3d4a37, #131a12)' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350} style={{ position: 'absolute', inset: 0 }}><Mask x={290} y={640} k={1.05} rot={-5} /><Mask x={790} y={640} k={1.05} rot={5} kind={1} />
    <g fontFamily="Montserrat" fontWeight={900} textAnchor="middle"><text x={290} y={950} fontSize={50} fill="#ff5647">SCOLDED</text><text x={290} y={1005} fontSize={34} fill="#fff">worn while trapping</text><text x={790} y={950} fontSize={50} fill="#bfe3ff">MOSTLY IGNORED</text><text x={790} y={1005} fontSize={34} fill="#fff">never harmed a crow</text><text x={540} y={1150} fontSize={42} fill="#fff">Wild crows could tell them apart.</text></g></svg>
    <Tag page="Nature & Wildlife World" accent={YL} top={50} /><Block top={140} size={78}>One of these faces is in trouble</Block><Block bottom={50} size={32}>Our own drawings, not the masks from the study.</Block></AbsoluteFill>
);
export const CrowStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#10170f' }}><div style={{ position: 'absolute', inset: 0, transform: 'translateY(400px)' }}><Photo src="fb_crow/clips/alert.jpg" /></div><AbsoluteFill style={{ background: 'linear-gradient(180deg, #10170f 0%, #10170f 21%, rgba(16,23,15,0) 34%, rgba(0,0,0,0.45) 100%)' }} />
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}><Bubble x={770} y={840} k={0.95}><text textAnchor="middle" y={20} fontFamily="Montserrat" fontWeight={900} fontSize={96} fill="#17120f">YOU?</text></Bubble></svg>
    <Tag page="Nature & Wildlife World" accent={YL} top={250} /><Block top={345} size={88}>Does this bird know your face?</Block><StoryEnd accent={YL} /></AbsoluteFill>
);
const Disc: React.FC<{ x: number; y: number; h: number; c: string }> = ({ x, y, h, c }) => <G d={`M${x - 110},${y} H${x + 110} a${h / 2},${h / 2} 0 0 1 0,${h} H${x - 110} a${h / 2},${h / 2} 0 0 1 0,${-h} z`} c={c} w={8} />;
const Bone: React.FC<{ x: number; y: number }> = ({ x, y }) => <G d={`M${x - 105},${y} H${x + 105} Q${x + 80},${y + 55} ${x + 105},${y + 110} H${x - 105} Q${x - 80},${y + 55} ${x - 105},${y} z`} w={8} />;
export const NeonShrinkPost: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1350" width={1080} height={1350}>
    <NText x={540} y={130} size={74}>YOUR SPINE</NText><NText x={540} y={215} size={74} c={GREEN}>REFILLS AT NIGHT</NText>
    {[0, 1, 2].map((i) => <React.Fragment key={i}><Bone x={290} y={350 + i * 180} />{i < 2 ? <Disc x={290} y={470 + i * 180} h={48} c={GREEN} /> : null}<Bone x={790} y={350 + i * 154} />{i < 2 ? <Disc x={790} y={468 + i * 154} h={26} c={RED} /> : null}</React.Fragment>)}
    <NText x={290} y={910} size={54} c={GREEN}>MORNING</NText><NText x={290} y={965} size={34}>discs hold more water</NText><NText x={790} y={910} size={54} c={RED}>EVENING</NText><NText x={790} y={965} size={34}>discs squeezed thinner</NText>
    <G d="M90,1025 H990" w={5} /><NText x={540} y={1110} size={48}>About 19 mm of height a day</NText><NText x={540} y={1170} size={34} o={0.85}>in one small study of 8 young adults, 1985</NText><NText x={540} y={1225} size={30} o={0.75}>Drawing exaggerated. Other studies found less.</NText><NText x={540} y={1300} size={36} o={0.6}>Neon Pulse 2D</NText></svg></AbsoluteFill>
);
export const NeonShrinkStory: React.FC = () => (
  <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
    <NText x={540} y={370} size={82}>ARE YOU SHORTER</NText><NText x={540} y={475} size={74} c={RED}>THAN THIS MORNING?</NText>
    <G d="M250,620 V1240 M250,620 H320 M250,700 H296 M250,780 H320 M250,860 H296 M250,940 H320 M250,1020 H296 M250,1100 H320 M250,1180 H296 M250,1240 H320" c={GREEN} w={8} /><G d="M330,650 H850" c={GREEN} w={8} /><G d="M330,740 H850" c={RED} w={8} /><G d={circle(600, 850, 100)} w={12} /><G d="M600,950 V1130 M600,1000 L500,1080 M600,1000 L700,1080 M600,1130 L530,1240 M600,1130 L670,1240" w={12} /><G d="M790,662 V716 M770,698 L790,720 L810,698" c={RED} w={8} />
    <G d="M190,1370 H890 a40,40 0 0 1 40,40 V1490 a40,40 0 0 1 -40,40 H190 a40,40 0 0 1 -40,-40 V1410 a40,40 0 0 1 40,-40 z" c={GREEN} w={8} /><NText x={540} y={1466} size={43} c={GREEN}>New Reel today on our Page</NText></svg></AbsoluteFill>
);
