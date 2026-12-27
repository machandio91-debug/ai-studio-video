import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Ice, Thermo } from './Coldest';
import { Garden } from './OasisFloors';
import { Block, Photo, StoryEnd, Tag } from './SocialStills';

// Photo posts and stories for 27 Dec 2026 (coldest places, sleep ranking, oasis garden).
const F: React.CSSProperties = { fontFamily: 'Montserrat', fontWeight: 900, color: '#fff', lineHeight: 1.1 };
const ICE = '#8fe3ff', GOLD = '#ffd766', LIME = '#b6f06a';

export const ColdPost: React.FC = () => {
  const rows: [string, string, string][] = [['−18°C', 'Your freezer', '#ffffff'], ['−89°C', 'Vostok, Antarctica (1983)', '#cdeefe'], ['−248°C', 'Hermite Crater, the Moon', '#8fd0ff'],
    ['−272°C', 'Boomerang Nebula', '#8fb0ff'], ['Record', 'A German lab: 38 trillionths of a degree above absolute zero', GOLD]];
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(180deg,#1f5c94 0%,#0b2450 55%,#040716 100%)' }}>
      <Tag page="Science Wonders" accent={ICE} top={50} />
      <Block top={135} size={74}>The coldest places we know</Block>
      <div style={{ position: 'absolute', left: 90, top: 400, width: 14, height: 800, borderRadius: 7, background: `linear-gradient(180deg,#fff,${ICE},#3a55d8)` }} />
      {rows.map(([a, b, c], i) => (
        <div key={a} style={{ position: 'absolute', left: 78, right: 60, top: 380 + i * 170, display: 'flex', alignItems: 'center', gap: 34 }}>
          <div style={{ width: 38, height: 38, borderRadius: 19, background: c, border: '6px solid #06122b', flexShrink: 0 }} />
          <div style={{ ...F, fontSize: 68, width: 300, color: c, flexShrink: 0 }}>{a}</div><div style={{ ...F, fontSize: 38, fontWeight: 800 }}>{b}</div>
        </div>))}
      <Block bottom={56} size={32}>Absolute zero, the limit: −273.15°C</Block>
    </AbsoluteFill>
  );
};
export const ColdStory: React.FC = () => (
  <AbsoluteFill><svg viewBox="0 0 1080 1920" style={{ position: 'absolute' }}><Ice t={1} /><Thermo level={1} label="" /></svg>
    <Tag page="Science Wonders" accent={ICE} top={250} /><Block top={345} size={92}>What is the coldest place we know?</Block>
    <Block bottom={540} size={52}>Hint: it is not in space</Block><StoryEnd accent={ICE} /></AbsoluteFill>
);
export const SleepPost: React.FC = () => {
  const rows: [string, number, string][] = [['Koala', 22, 'up to 22 h'], ['Lion', 20, 'up to 20 h'], ['Giraffe', 4.6, 'about 4.6 h (zoo study)'], ['African elephant', 2, 'about 2 h (wild)']];
  return (
    <AbsoluteFill><Photo src="fb_sleep/clips/ele2.jpg" pos="62% 50%" />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(4,8,6,0.5) 0%, rgba(4,8,6,0) 45%, rgba(4,8,6,0.85) 62%, rgba(4,8,6,0.95) 100%)' }} />
      <Tag page="Nature & Wildlife World" accent={GOLD} top={50} /><Block top={130} size={72}>Who sleeps the least?</Block>
      {rows.map(([n, h, l], i) => <div key={n} style={{ position: 'absolute', left: 70, right: 70, top: 815 + i * 122, ...F }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 40 }}><span>{n}</span><span style={{ color: GOLD }}>{l}</span></div>
        <div style={{ height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.18)', marginTop: 8, overflow: 'hidden' }}><div style={{ width: `${h / 24 * 100}%`, height: '100%', background: GOLD }} /></div></div>)}
    </AbsoluteFill>
  );
};
export const SleepStory: React.FC = () => (
  <AbsoluteFill><Photo src="fb_sleep/clips/lion.jpg" pos="43% 50%" /><Tag page="Nature & Wildlife World" accent={GOLD} top={250} />
    <Block top={345} size={88}>Lions can sleep 20 hours a day. Who sleeps only 2?</Block><StoryEnd accent={GOLD} /></AbsoluteFill>
);
export const OasisPost: React.FC = () => (
  <AbsoluteFill><div style={{ position: 'absolute', top: -60, width: 1080, height: 1920 }}><Garden t={1} top={1} mid={1} low={1} /></div>
    <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(30,18,6,0.75) 0%, rgba(30,18,6,0) 34%)' }} />
    <Tag page="Desert Crops World" accent={LIME} top={50} /><Block top={130} size={76}>One desert garden, three floors</Block></AbsoluteFill>
);
export const OasisStory: React.FC = () => (
  <AbsoluteFill><Photo src="fb_oasis/clips/camel.jpg" pos="30% 50%" /><Tag page="Desert Crops World" accent={LIME} top={250} />
    <Block top={345} size={88}>How do you get 3 harvests from 1 piece of desert?</Block><StoryEnd accent={LIME} /></AbsoluteFill>
);
