import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from '../components/Captions';
import { Shieldy } from '../components/Shieldy';
import { Timeline, toWords } from '../timeline';

export type CyberDemoProps = { folder: string; timeline: Timeline };

const BG = 'linear-gradient(135deg, #0a1230, #071a2e)';

const Phone: React.FC<{ ring: boolean }> = ({ ring }) => {
  const frame = useCurrentFrame();
  const shake = ring ? Math.sin(frame * 1.6) * 6 : 0;
  return (
    <div style={{ width: 300, height: 560, borderRadius: 46, background: '#1b2547', border: '10px solid #c9d3ea', transform: `rotate(${shake}deg)`,
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
      <div style={{ fontFamily: 'Montserrat', fontWeight: 800, fontSize: 34, color: '#f4f7ff' }}>Incoming call</div>
      <div style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: 44, color: '#19d3c5' }}>"Son"</div>
      <div style={{ width: 90, height: 90, borderRadius: 45, background: '#44e08a' }} />
    </div>
  );
};

const Hook: React.FC<{ s: (i: number) => number }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const twist = t >= s(2);
  const pop = spring({ frame: frame - Math.round(s(2) * fps), fps, config: { damping: 12 } });
  return (
    <AbsoluteFill style={{ background: BG, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 120 }}>
        <Phone ring={!twist} />
        {twist && (
          <div style={{ transform: `scale(${pop})`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: 96, color: '#ff4d5a', width: 760, lineHeight: 1.05 }}>
            THAT WASN'T YOUR SON
          </div>
        )}
      </div>
    </AbsoluteFill>
  );
};

const Flags: React.FC<{ s: (i: number) => number }> = ({ s }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const items = ['Real family can wait 1 minute', 'Hang up', 'Call back on a number you know'];
  return (
    <AbsoluteFill style={{ background: BG, alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 80 }}>
        <Shieldy size={380} mood="calm" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 30 }}>
          {items.map((it, i) => {
            const at = i === 0 ? s(0) : s(1) + (i - 1) * 1.2;
            const o = interpolate(t, [at, at + 0.4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return (
              <div key={it} style={{ opacity: o, transform: `translateX(${(1 - o) * 40}px)`, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 54, color: '#f4f7ff' }}>
                <span style={{ color: '#44e08a' }}>✓ </span>{it}
              </div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const SCENES: Record<string, React.FC<{ s: (i: number) => number }>> = { hook: Hook, flags: Flags };

export const CyberDemo: React.FC<CyberDemoProps> = ({ folder, timeline }) => {
  const { fps } = useVideoConfig();
  const words = toWords(timeline);
  return (
    <AbsoluteFill style={{ background: '#0a1230' }}>
      {timeline.map((sc) => {
        const Comp = SCENES[sc.key];
        const s = (i: number) => (sc.sents[i] ? sc.sents[i].start : sc.dur);
        return (
          <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps)} name={sc.title}>
            {Comp ? <Comp s={s} /> : null}
          </Sequence>
        );
      })}
      <Audio src={staticFile(`${folder}/narration.mp3`)} />
      <Captions words={words} hot={/\d|SON|SCAM|HANG|CALL/} accent="#19d3c5" />
    </AbsoluteFill>
  );
};
