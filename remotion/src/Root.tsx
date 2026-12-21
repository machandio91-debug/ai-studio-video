import React from 'react';
import { Composition, Still, staticFile } from 'remotion';
import { ScaleScopeBanner, ScaleScopeLogo } from './videos/ScaleScopeBrand';
import { CyberDemo, CyberDemoProps } from './videos/CyberDemo';
import { NightSky } from './videos/fb/NightSky';
import { Octopus } from './videos/fb/Octopus';
import { DatePalm } from './videos/fb/DatePalm';
import { Lightning } from './videos/fb/Lightning';
import { Flamingo } from './videos/fb/Flamingo';
import { Drip } from './videos/fb/Drip';
import { VenusDay } from './videos/fb/VenusDay';
import { Sloth } from './videos/fb/Sloth';
import { Qanat } from './videos/fb/Qanat';
import { SpeedShort, SpeedShortProps, SpeedShortCover } from './videos/SpeedShort';
import { Timeline, totalSeconds } from './timeline';
import './fonts.css';

const FPS = 30;

// Duration comes from the Kokoro timeline in public/<folder>/timeline.json.
const fromTimeline = async <P extends { folder: string }>({ props }: { props: P }) => {
  const tl: Timeline = await fetch(staticFile(`${props.folder}/timeline.json`)).then((r) => r.json());
  return { durationInFrames: Math.ceil(totalSeconds(tl) * FPS), props: { ...props, timeline: tl } };
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="CyberDemo" component={CyberDemo} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'demo', timeline: [] } as CyberDemoProps} calculateMetadata={fromTimeline} />
    <Composition id="FbNightSky" component={NightSky} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_night_sky', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbOctopus" component={Octopus} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_octopus', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbDatePalm" component={DatePalm} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_date_palm', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbLightning" component={Lightning} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_lightning', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbFlamingo" component={Flamingo} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_flamingo', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbDrip" component={Drip} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_drip', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbVenusDay" component={VenusDay} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_venus_day', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbSloth" component={Sloth} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_sloth', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="FbQanat" component={Qanat} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'fb_qanat', timeline: [] }} calculateMetadata={fromTimeline} />
    <Composition id="SpeedShort" component={SpeedShort} width={1080} height={1920} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'speed2x_short', timeline: [] } as SpeedShortProps} calculateMetadata={fromTimeline} />
    <Still id="SpeedShortCover" component={SpeedShortCover} width={1080} height={1920} />
    <Still id="ScaleScopeLogo" component={ScaleScopeLogo} width={800} height={800} />
    <Still id="ScaleScopeBanner" component={ScaleScopeBanner} width={2560} height={1440} />
  </>
);
