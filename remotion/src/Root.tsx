import React from 'react';
import { Composition, Still, staticFile } from 'remotion';
import { CyberDemo, CyberDemoProps } from './videos/CyberDemo';
import { BlackHole, BlackHoleProps, BlackHoleThumbArt } from './videos/BlackHole';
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
    <Composition id="BlackHole" component={BlackHole} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'blackhole', timeline: [] } as BlackHoleProps} calculateMetadata={fromTimeline} />
    <Still id="BlackHoleThumbArt" component={BlackHoleThumbArt} width={1920} height={1080} />
  </>
);
