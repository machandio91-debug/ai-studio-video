import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { CtaButton } from '../../components/CtaButton';
import { Captions } from '../../components/Captions';
import { Timeline, toWords } from '../../timeline';

export type ReelProps = { folder: string; timeline: Timeline };
export type SceneProps = { s: (i: number) => number; dur: number };

// Seconds since the scene started, plus a clamped 0..1 ramp helper.
export const useT = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return frame / fps;
};
export const ramp = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

// Deterministic pseudo-random numbers (same frame every render).
export const rand = (i: number) => {
  const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

export const Title: React.FC<{ text: string; t: number; at?: number; color?: string; top?: number; size?: number }> = ({
  text, t, at = 0, color = '#fff', top = 210, size = 84,
}) => {
  const o = ramp(t, at, at + 0.35);
  return (
    <div style={{ position: 'absolute', top, left: 60, right: 60, textAlign: 'center', opacity: o,
      transform: `translateY(${(1 - o) * 30}px)`, fontFamily: 'Montserrat', fontWeight: 900, fontSize: size,
      lineHeight: 1.05, textWrap: 'balance', color, WebkitTextStroke: '10px rgba(0,0,0,0.55)', paintOrder: 'stroke fill' }}>
      {text}
    </div>
  );
};

export const Reel: React.FC<ReelProps & {
  scenes: Record<string, React.FC<SceneProps>>; accent: string; hot: RegExp; page: string; bg: string; musicVolume?: number; ctaTop?: number;
}> = ({ folder, timeline, scenes, accent, hot, page, bg, musicVolume = 0.14, ctaTop = 1150 }) => {
  const { fps } = useVideoConfig();
  const words = toWords(timeline);
  // Last scene ('cta', 'Follow', "Follow for ...") in script.py = the spoken Follow line: the picture of the scene before it
  // keeps running under it and the Follow button pops in (docs/CTA.md).
  const cta = timeline.length > 1 && timeline[timeline.length - 1].key === 'cta' ? timeline[timeline.length - 1] : null;
  const shown = cta ? timeline.slice(0, -1).map((sc, i, a) => (i === a.length - 1 ? { ...sc, dur: sc.dur + cta.dur } : sc)) : timeline;
  return (
    <AbsoluteFill style={{ background: bg }}>
      {shown.map((sc) => {
        const Comp = scenes[sc.key];
        const s = (i: number) => (sc.sents[i] ? sc.sents[i].start : sc.dur);
        return (
          <Sequence key={sc.key} from={Math.round(sc.start * fps)} durationInFrames={Math.round(sc.dur * fps)} name={sc.title}>
            {Comp ? <Comp s={s} dur={sc.dur} /> : null}
          </Sequence>
        );
      })}
      <div style={{ position: 'absolute', top: 84, left: 0, right: 0, display: 'flex', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'Montserrat', fontWeight: 800, fontSize: 32, letterSpacing: 4, color: accent,
          background: 'rgba(5,10,25,0.55)', padding: '10px 26px', borderRadius: 40 }}>{page.toUpperCase()}</div>
      </div>
      <Audio src={staticFile(`${folder}/narration.mp3`)} />
      <Audio src={staticFile(`${folder}/music.mp3`)} volume={musicVolume} />
      <Captions words={words} hot={hot} accent={accent} bottom={330} size={76} />
      {cta ? <CtaButton kind="follow" at={cta.start + 0.15} top={ctaTop} /> : null}
    </AbsoluteFill>
  );
};
