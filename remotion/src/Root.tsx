import React from 'react';
import { Composition, Still, staticFile } from 'remotion';
import { ScaleScopeBanner, ScaleScopeLogo } from './videos/ScaleScopeBrand';
import { CyberDemo, CyberDemoProps } from './videos/CyberDemo';
import { Timeline, totalSeconds } from './timeline';
import './fonts.css';

const FPS = 30;

// Duration comes from the Kokoro timeline in public/<folder>/timeline.json.
const fromTimeline = async ({ props }: { props: CyberDemoProps }) => {
  const tl: Timeline = await fetch(staticFile(`${props.folder}/timeline.json`)).then((r) => r.json());
  return { durationInFrames: Math.ceil(totalSeconds(tl) * FPS), props: { ...props, timeline: tl } };
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="CyberDemo" component={CyberDemo} width={1920} height={1080} fps={FPS} durationInFrames={300}
      defaultProps={{ folder: 'demo', timeline: [] } as CyberDemoProps} calculateMetadata={fromTimeline} />
    <Still id="ScaleScopeLogo" component={ScaleScopeLogo} width={800} height={800} />
    <Still id="ScaleScopeBanner" component={ScaleScopeBanner} width={2560} height={1440} />
  </>
);
