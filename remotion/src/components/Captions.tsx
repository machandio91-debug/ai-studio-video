import React from 'react';
import { interpolate, useCurrentFrame, useVideoConfig } from 'remotion';
import { Word } from '../timeline';

// Word-by-word captions near the bottom; words matching `hot` turn into the accent colour.
export const Captions: React.FC<{ words: Word[]; hot?: RegExp; accent?: string; bottom?: number; size?: number }> = ({
  words, hot = /\d/, accent = '#ffd23f', bottom = 70, size = 70,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const w = words.find((x) => t >= x.start && t < x.end + 0.1);
  if (!w) return null;
  const s = w.text.replace(/[.,!?:;"]+$/, '').replace(/^"/, '').toUpperCase();
  const k = interpolate(t - w.start, [0, 0.1], [0.85, 1], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, bottom, textAlign: 'center', transform: `scale(${k})` }}>
      <span
        style={{
          fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, color: hot.test(s) ? accent : '#fff',
          WebkitTextStroke: '14px #0b1024', paintOrder: 'stroke fill',
        }}
      >
        {s}
      </span>
    </div>
  );
};
