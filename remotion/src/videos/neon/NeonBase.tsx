import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Timeline } from '../../timeline';

// Neon Pulse 2D look: black, glowing white line art, red = mistake, green = fix. Glow = stacked strokes (no SVG filters).
export const W = '#FFFFFF', RED = '#FF2A3C', GREEN = '#00FF88';
export const TONE: Record<string, string> = { red: RED, white: W, green: GREEN };
export type NeonProps = { folder: string; timeline: Timeline };
export type NeonScene = React.FC<{ s: (i: number) => number; dur: number }>;

export const useT = () => useCurrentFrame() / useVideoConfig().fps;
export const ramp = (t: number, a: number, b: number) => {
  const k = interpolate(t, [a, b], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return k * k * (3 - 2 * k);
};

// Glowing path. p = 0..1 draws the line on.
export const G: React.FC<{ d: string; c?: string; w?: number; p?: number; fill?: string; dash?: string; o?: number }> = ({
  d, c = W, w = 9, p = 1, fill = 'none', dash, o = 1,
}) => {
  if (p <= 0) return null;
  const draw = p < 1 ? { pathLength: 1, strokeDasharray: 1, strokeDashoffset: 1 - p } : dash ? { strokeDasharray: dash } : {};
  return (
    <g fill="none" stroke={c} strokeLinecap="round" strokeLinejoin="round" opacity={o}>
      <path d={d} strokeWidth={w * 4.6} opacity={0.07} {...draw} />
      <path d={d} strokeWidth={w * 2.9} opacity={0.12} {...draw} />
      <path d={d} strokeWidth={w * 1.8} opacity={0.22} {...draw} />
      <path d={d} strokeWidth={w} fill={fill} {...draw} />
    </g>
  );
};
export const circle = (x: number, y: number, r: number) => `M${x - r},${y} a${r},${r} 0 1,1 ${2 * r},0 a${r},${r} 0 1,1 ${-2 * r},0`;

export const NText: React.FC<{ x: number; y: number; size: number; c?: string; o?: number; anchor?: 'start' | 'middle' | 'end'; children: React.ReactNode }> = ({
  x, y, size, c = W, o = 1, anchor = 'middle', children,
}) => (
  <text x={x} y={y} textAnchor={anchor} opacity={o} fill={c}
    style={{ fontFamily: 'Montserrat', fontWeight: 900, fontSize: size, textShadow: `0 0 ${size * 0.14}px ${c}aa, 0 0 ${size * 0.4}px ${c}66` }}>
    {children}
  </text>
);

// Stick figure, feet on y=0 (about 300 units tall). ph = step phase in radians, stride 0..1, run = bent knees + lean.
export const Man: React.FC<{ x: number; y: number; k?: number; ph?: number; stride?: number; run?: number; c?: string; w?: number; face?: 1 | -1 }> = ({
  x, y, k = 1, ph = 0, stride = 1, run = 0, c = W, w = 11, face = 1,
}) => {
  const lean = 0.06 + run * 0.24;
  const U = 78, L = 78, A = 56, F = 52, T = 112;
  const leg = (a: number) => {
    const th = Math.sin(a) * (0.42 + run * 0.38) * stride;
    const kn = (0.08 + Math.max(0, Math.cos(a)) * (0.7 + run * 0.95)) * stride;
    const kx = Math.sin(th) * U, ky = Math.cos(th) * U;
    return { kx, ky, fx: kx + Math.sin(th - kn) * L, fy: ky + Math.cos(th - kn) * L, sh: th - kn };
  };
  const l = leg(ph), r = leg(ph + Math.PI);
  const hipY = -Math.max(l.fy, r.fy) - run * 14 * Math.abs(Math.sin(ph)) * stride;
  const sx = Math.sin(lean) * T, sy = hipY - Math.cos(lean) * T;
  const arm = (a: number) => {
    const sw = Math.sin(a) * (0.45 + run * 0.45) * stride, el = 0.35 + run * 1.15;
    const ex = sx + Math.sin(sw) * A, ey = sy + 10 + Math.cos(sw) * A;
    return `M${sx},${sy + 10} L${ex},${ey} L${ex + Math.sin(sw + el) * F},${ey + Math.cos(sw + el) * F}`;
  };
  const legD = (q: typeof l) => `M0,${hipY} L${q.kx},${hipY + q.ky} L${q.fx},${hipY + q.fy} l${Math.cos(q.sh) * 20},${-Math.sin(q.sh) * 20}`;
  const hx = sx + Math.sin(lean) * 44, hy = sy - Math.cos(lean) * 44;
  return (
    <g transform={`translate(${x},${y}) scale(${k * face},${k})`}>
      <G d={arm(ph)} c={c} w={w * 0.9} o={0.6} />
      <G d={legD(r)} c={c} w={w} o={0.6} />
      <G d={`M0,${hipY} L${sx},${sy}`} c={c} w={w} />
      <G d={legD(l)} c={c} w={w} />
      <G d={arm(ph + Math.PI)} c={c} w={w * 0.9} />
      <G d={circle(hx, hy, 33)} c={c} w={w} fill="#000" />
    </g>
  );
};

// Spoken number words -> digits on screen.
const digits = (x: string) => ([[/fifteen seconds/gi, '15 seconds'], [/eighty-five percent/gi, '85%'], [/ten thousand/gi, '10,000'], [/nineteen sixty-five/gi, '1965'], [/seven thousand/gi, '7,000'],
  [/two thousand/gi, '2,000'], [/a thousand/gi, '1,000'], [/forty-seven percent/gi, '47%'], [/ten minute/gi, '10 minute'],
  [/a hundred/gi, '100'], [/eleven hundred/gi, '1,100'], [/thirteen/gi, '13'], [/thirty minutes/gi, '30 minutes'], [/five days/gi, '5 days'],
  [/two inches/gi, '2 inches'], [/five quarts/gi, '5 quarts'], [/twenty-one/gi, '21'], [/twenty minutes/gi, '20 minutes'], [/twenty seconds/gi, '20 seconds'], [/sixty/gi, '60'], [/thirty degrees/gi, '30 degrees'], [/ten to twelve/gi, '10 to 12'], [/says forty/gi, 'says 40'], [/fifteen minutes/gi, '15 minutes'],
  [/eighty-four percent/gi, '84%'], [/three hours/gi, '3 hours']] as [RegExp, string][])
  .reduce((r, [a, b]) => r.replace(a, b), x);

// Two-to-three word captions, key words in the beat's colour.
const Caps: React.FC<{ timeline: Timeline; hot: RegExp }> = ({ timeline, hot }) => {
  const t = useT();
  for (const sc of timeline) for (const se of sc.sents) {
    const a = sc.start + se.start, b = sc.start + se.end;
    if (t < a || t >= b + 0.12) continue;
    const ws = digits(se.text).split(/\s+/), groups: string[][] = [];
    for (const w of ws) {
      const g = groups[groups.length - 1];
      if (g && g.length < 3 && (g.join(' ') + w).length < 15 && !/[.,?!]$/.test(g[g.length - 1])) g.push(w); else groups.push([w]);
    }
    const len = (g: string[]) => g.reduce((n, w) => n + w.length + 2, 0);
    const tot = groups.reduce((n, g) => n + len(g), 0);
    let u = a;
    for (let i = 0; i < groups.length; i++) {
      const d = ((b - a) * len(groups[i])) / tot;
      if (t < u + d || i === groups.length - 1) {
        const pop = interpolate(t - u, [0, 0.09], [0.88, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div style={{ position: 'absolute', left: 60, right: 60, bottom: 455, textAlign: 'center', transform: `scale(${pop})`,
            fontFamily: 'Montserrat', fontWeight: 900, fontSize: 80, lineHeight: 1.05, WebkitTextStroke: '16px #000', paintOrder: 'stroke fill' }}>
            {groups[i].map((w, j) => (
              <span key={j} style={{ color: hot.test(w) ? (sc.title === 'white' ? GREEN : TONE[sc.title]) : W }}>
                {w.replace(/[.,?!;:]+$/, '').toUpperCase()}{j < groups[i].length - 1 ? ' ' : ''}
              </span>
            ))}
          </div>
        );
      }
      u += d;
    }
  }
  return null;
};

export const Neon: React.FC<NeonProps & { scenes: Record<string, NeonScene>; hot: RegExp; musicVolume?: number }> = ({
  folder, timeline, scenes, hot, musicVolume = 0.16,
}) => {
  const { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {timeline.map((sc) => {
        const C = scenes[sc.key];
        const from = Math.round(sc.start * fps);
        return (
          <Sequence key={sc.key} from={from} durationInFrames={Math.round((sc.start + sc.dur) * fps) - from} name={sc.key}>
            <svg viewBox="0 0 1080 1920" width={1080} height={1920}><C s={(i) => sc.sents[i]?.start ?? sc.dur} dur={sc.dur} /></svg>
          </Sequence>
        );
      })}
      {/* Our handle, burned in: YouTube's own watermark does not show on Shorts. */}
      <div style={{ position: 'absolute', top: 205, left: 0, right: 0, textAlign: 'center', opacity: 0.5,
        fontFamily: 'Montserrat', fontWeight: 800, fontSize: 36, color: W }}>@NeonPulse2D</div>
      <Caps timeline={timeline} hot={hot} />
      <Audio src={staticFile(`${folder}/narration.mp3`)} />
      <Audio src={staticFile(`${folder}/sfx.mp3`)} volume={0.5} />
      <Audio src={staticFile(`${folder}/music.mp3`)} volume={musicVolume} />
    </AbsoluteFill>
  );
};
