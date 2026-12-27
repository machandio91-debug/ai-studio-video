import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CtaButton } from '../../components/CtaButton';
import { Timeline } from '../../timeline';
import { NeonProps } from '../neon/NeonBase';

// Facebook version of a Neon Pulse 2D Short (Page 4): the Short as it is, its last picture runs on under the spoken
// Follow line (last scene 'cta' of pipelines/neon_short/<topic>_fb/script.py) and the Follow button pops in, in the empty space above the drawing (the @handle is right above it).
export const withFollow = (Short: React.FC<NeonProps>, top = 275): React.FC<NeonProps> => ({ folder, timeline }) => {
  const n = timeline.length, cta = n > 1 && timeline[n - 1].key === 'cta' ? timeline[n - 1] : null;
  if (!cta) return <Short folder={folder} timeline={timeline} />;
  const last = timeline[n - 2], shift = cta.start - last.start;
  const joined: Timeline = [...timeline.slice(0, -2), { ...last, dur: last.dur + cta.dur,
    sents: [...last.sents, ...cta.sents.map((s) => ({ ...s, start: s.start + shift, end: s.end + shift }))] }];
  return (
    <AbsoluteFill>
      <Short folder={folder} timeline={joined} />
      <CtaButton kind="follow" at={cta.start + 0.1} top={top} tap={1.1} />
    </AbsoluteFill>
  );
};
