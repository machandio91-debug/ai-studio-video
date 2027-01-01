import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { G, GREEN, NeonProps, NeonScene, NText, RED, TONE, W, circle, useT } from './NeonBase';
import { Timeline } from '../../timeline';

// 16:9 version of the Neon Pulse 2D look for the weekly long. Draw inside x 60..1640, y 150..870 (captions below, hourglass column on the right).
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// Shows its children from second a to second b, with a small pop so every cut is a new picture.
export const V: React.FC<{ a: number; b?: number; children: React.ReactNode }> = ({ a, b = 1e9, children }) => {
  const t = useT();
  if (t < a || t >= b) return null;
  const k = interpolate(t - a, [0, 0.3], [0.93, 1], { extrapolateRight: 'clamp' }) + Math.min(0.03, (t - a) * 0.004);
  const o = interpolate(t - a, [0, 0.18], [0.15, 1], { extrapolateRight: 'clamp' });
  return <g opacity={o} transform={`translate(860,520) scale(${k}) translate(-860,-520)`}>{children}</g>;
};

const GLASS = 'M-150,-270 H150 C150,-100 20,-45 20,0 C20,45 150,100 150,270 H-150 C-150,100 -20,45 -20,0 C-20,-45 -150,-100 -150,-270 Z';
// f = how full the lower half is. Red sand = sleep pressure.
export const Hourglass: React.FC<{ x: number; y: number; k?: number; f: number; rot?: number; c?: string; w?: number; flow?: boolean; sand?: string }> = ({
  x, y, k = 1, f, rot = 0, c = W, w = 9, flow = true, sand = RED,
}) => {
  const t = useT(), id = 'hg' + React.useId().replace(/[^a-zA-Z0-9]/g, '');
  const low = 268 - 246 * f, top = -22 - 236 * (1 - f);
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
      <clipPath id={id}><path d={GLASS} /></clipPath>
      <path d={GLASS} fill="#000" />
      <g clipPath={`url(#${id})`}>
        <rect x={-160} y={low} width={320} height={300} fill={sand} opacity={0.55} />
        <path d={`M-160,${low + 14} Q0,${low - 26} 160,${low + 14}`} fill={sand} opacity={0.55} />
        {f < 0.995 ? <rect x={-160} y={top} width={320} height={-top} fill={sand} opacity={0.4} /> : null}
        {Array.from({ length: 70 }, (_, i) => { const py = low + 8 + rnd(i) * (268 - low); return <circle key={i} cx={-145 + rnd(i + 90) * 290} cy={py} r={3.4} fill={sand} />; })}
        {flow && f < 0.995 ? Array.from({ length: 11 }, (_, i) => { const u = (t * 1.5 + i / 11) % 1; return <circle key={i} cx={(rnd(i + 7) - 0.5) * 12} cy={-10 + u * (low + 6)} r={4.5} fill={sand} />; }) : null}
      </g>
      <G d={GLASS} c={c} w={w} /><G d="M-185,-284 H185" c={c} w={w * 1.5} /><G d="M-185,284 H185" c={c} w={w * 1.5} />
    </g>
  );
};

const PROFILE = 'M-150,330 C-135,215 -235,160 -235,-20 C-235,-200 -95,-295 50,-295 C200,-295 272,-195 266,-85 C265,-50 300,8 322,48 C327,64 304,72 288,76 C296,98 292,114 282,124 C289,152 278,192 240,202 C190,212 142,196 132,236 L134,330';
const BRAIN = (() => { let d = ''; for (let i = 0; i <= 90; i++) { const a = (i / 90) * Math.PI * 2, r = 1 + 0.045 * Math.sin(a * 11); d += `${i ? 'L' : 'M'}${(15 + Math.cos(a) * 188 * r).toFixed(1)},${(-105 + Math.sin(a) * 138 * r).toFixed(1)} `; } return d + 'Z'; })();
const CELLS = Array.from({ length: 60 }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.6) / 60); return [15 + Math.cos(a) * r * 162, -105 + Math.sin(a) * r * 112]; });
// Head from the side with a brain made of cells; cell(i) gives the colour and light of each one.
export const Head: React.FC<{ x: number; y: number; k?: number; c?: string; cell?: (i: number, x: number, y: number) => { c?: string; o: number; r?: number }; eye?: number; children?: React.ReactNode }> = ({
  x, y, k = 1, c = W, cell, eye = 1, children,
}) => (
  <g transform={`translate(${x},${y}) scale(${k})`}>
    <path d={PROFILE} fill="#000" /><path d={PROFILE} fill={c} opacity={0.05} /><G d={PROFILE} c={c} w={9 / k} />
    <G d={BRAIN} c={c} w={5 / k} o={0.75} />
    {cell ? CELLS.map(([a, b], i) => { const q = cell(i, a, b), r = q.r ?? 9; return <g key={i} opacity={q.o}><circle cx={a} cy={b} r={r * 2} fill={q.c ?? W} opacity={0.2} /><circle cx={a} cy={b} r={r} fill={q.c ?? W} /></g>; }) : null}
    <G d={`M222,${8} q22,${-20 * eye} 46,0`} c={c} w={7 / k} />{eye > 0.3 ? <circle cx={246} cy={6} r={7} fill={c} /> : null}
    {children}
  </g>
);

export const Eye: React.FC<{ x: number; y: number; k?: number; open: number; look?: number; c?: string; iris?: string; children?: React.ReactNode }> = ({ x, y, k = 1, open, look = 0, c = W, iris = RED, children }) => {
  const id = 'ey' + React.useId().replace(/[^a-zA-Z0-9]/g, ''), h = 400 * open + 8;
  const d = `M-520,0 Q0,${-h * 1.35} 520,0 Q0,${h * 1.05 + 20} -520,0 Z`;
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <clipPath id={id}><path d={d} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${look},0)`}><circle r={205} fill={iris} opacity={0.16} /><G d={circle(0, 0, 205)} c={iris} w={10} />
          {Array.from({ length: 36 }, (_, i) => <path key={i} d={`M${Math.cos(i * 0.1745) * 110},${Math.sin(i * 0.1745) * 110} L${Math.cos(i * 0.1745) * (160 + 30 * rnd(i))},${Math.sin(i * 0.1745) * (160 + 30 * rnd(i))}`} stroke={iris} strokeWidth={5} opacity={0.75} />)}
          <circle r={92} fill="#000" /><G d={circle(0, 0, 92)} c={iris} w={7} />{children}<circle cx={40} cy={-44} r={22} fill={W} /></g>
      </g>
      <G d={d} c={c} w={12} />
      {[-0.7, -0.45, -0.2, 0.05, 0.3, 0.55].map((u) => { const bx = u * 520, by = -(1 - u * u) * h * 0.675; return <G key={u} d={`M${bx},${by} l${u * 70},${-62 * (0.35 + 0.65 * open)}`} c={c} w={9} />; })}
    </g>
  );
};

export const Person: React.FC<{ x: number; y: number; k?: number; c?: string }> = ({ x, y, k = 1, c = W }) => (
  <g transform={`translate(${x},${y}) scale(${k})`} stroke={c} fill="none" strokeWidth={9} strokeLinecap="round"><circle cx={0} cy={-58} r={17} /><path d="M0,-40 V8 M0,8 L-18,52 M0,8 L18,52 M-25,-14 H25" /></g>
);

export const Car: React.FC<{ x: number; y: number; k?: number; c?: string; w?: number; rot?: number }> = ({ x, y, k = 1, c = W, w = 9, rot = 0 }) => {
  const t = useT();
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${k})`}>
      <path d="M-200,0 L-195,-70 L-110,-85 L-50,-160 H75 L135,-85 L200,-68 V0 Z" fill="#000" />
      <G d="M-200,0 L-195,-70 L-110,-85 L-50,-160 H75 L135,-85 L200,-68 V0 Z" c={c} w={w} /><G d="M-82,-88 L-38,-140 H8 V-88 Z M30,-88 V-140 H68 L108,-88 Z" c={c} w={w * 0.6} o={0.8} />
      {[-115, 118].map((q) => <g key={q} transform={`translate(${q},4) rotate(${t * 500})`}><circle r={40} fill="#000" /><G d={circle(0, 0, 40)} c={c} w={w} /><G d="M-22,0 H22 M0,-22 V22" c={c} w={w * 0.5} /></g>)}
    </g>
  );
};

export const Sun: React.FC<{ x: number; y: number; r: number; c?: string }> = ({ x, y, r, c = GREEN }) => {
  const t = useT();
  return <g transform={`translate(${x},${y})`}><circle r={r} fill="#000" /><circle r={r} fill={c} opacity={0.14} /><G d={circle(0, 0, r)} c={c} w={12} />
    <g transform={`rotate(${t * 9})`}>{Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2, q = r + 75 + 16 * Math.sin(t * 3 + i * 2); return <G key={i} d={`M${Math.cos(a) * (r + 30)},${Math.sin(a) * (r + 30)} L${Math.cos(a) * q},${Math.sin(a) * q}`} c={c} w={10} />; })}</g></g>;
};
export const Moon: React.FC<{ x: number; y: number; k?: number; c?: string }> = ({ x, y, k = 1, c = W }) => <g transform={`translate(${x},${y}) scale(${k}) rotate(-18)`}><path d="M30,-90 A95,95 0 1,0 30,90 A72,72 0 1,1 30,-90 Z" fill={c} opacity={0.12} /><G d="M30,-90 A95,95 0 1,0 30,90 A72,72 0 1,1 30,-90 Z" c={c} w={9} /></g>;

// Bed from the side; asleep = someone in it, breathing.
export const Bed: React.FC<{ x: number; y: number; k?: number; c?: string; asleep?: boolean }> = ({ x, y, k = 1, c = W, asleep = true }) => {
  const t = useT(), b = 10 * Math.sin(t * 1.7);
  return (
    <g transform={`translate(${x},${y}) scale(${k})`}>
      <G d="M-430,-210 V130 M430,-60 V130 M-430,40 H430 M-430,80 H430" c={c} w={12} /><G d="M-400,35 Q-410,-40 -330,-40 H-250 Q-205,-40 -215,35" c={c} w={9} />
      {asleep ? <><circle cx={-285} cy={-72} r={50} fill="#000" /><G d={circle(-285, -72, 50)} c={c} w={11} /><G d="M-272,-72 q12,10 24,0" c={c} w={6} />
        <path d={`M-225,35 C-190,${-90 - b} 60,${-110 - b} 190,-60 C270,-30 380,-70 420,35 Z`} fill="#000" /><G d={`M-225,35 C-190,${-90 - b} 60,${-110 - b} 190,-60 C270,-30 380,-70 420,35`} c={c} w={11} />
        {[0, 1, 2].map((i) => { const u = (t * 0.35 + i / 3) % 1; return <NText key={i} x={-215 + u * 120} y={-140 - u * 170} size={44 + u * 46} c={c} o={Math.sin(u * Math.PI)}>Z</NText>; })}</> : <G d="M-215,35 C-150,0 250,0 420,35" c={c} w={9} />}
    </g>
  );
};

export const Clock: React.FC<{ x: number; y: number; r: number; h: number; c?: string; w?: number }> = ({ x, y, r, h, c = W, w = 10 }) => {
  const a = ((h % 12) / 12) * Math.PI * 2, m = (h % 1) * Math.PI * 2, p = (q: number, l: number) => `${Math.sin(q) * l},${-Math.cos(q) * l}`;
  return <g transform={`translate(${x},${y})`}><circle r={r} fill="#000" /><G d={circle(0, 0, r)} c={c} w={w} />
    {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${p(i * 0.5236, r * 0.82)} L${p(i * 0.5236, r * 0.91)}`} stroke={c} strokeWidth={w * 0.6} strokeLinecap="round" />)}
    <G d={`M0,0 L${p(a, r * 0.5)}`} c={c} w={w * 1.2} /><G d={`M0,0 L${p(m, r * 0.72)}`} c={c} w={w * 0.8} /><circle r={w} fill={c} /></g>;
};

const SAY: [RegExp, string][] = [[/twenty-four/gi, '24'], [/twenty-seven/gi, '27'], [/twenty-two percent/gi, '22%'], [/twenty-two/gi, '22'], [/twenty-three/gi, '23'], [/thirty-nine/gi, '39'],
  [/seventeen to nineteen/gi, '17 to 19'], [/zero point zero five percent/gi, '0.05%'], [/zero point one percent/gi, '0.1%'], [/fifty percent/gi, '50%'], [/a hundred and forty-four/gi, '144'],
  [/one to fifteen/gi, '1 to 15'], [/hour four\b/gi, 'hour 4'], [/fourteen/gi, '14'], [/sixteen/gi, '16'], [/sixty/gi, '60'], [/ninety/gi, '90'], [/eight to ten/gi, '8 to 10'], [/seven hours/gi, '7 hours']];

// One line of up to six words, key words coloured.
const Caps: React.FC<{ timeline: Timeline; hot: RegExp }> = ({ timeline, hot }) => {
  const t = useT();
  for (const sc of timeline) for (const se of sc.sents) {
    const a = sc.start + se.start, b = sc.start + se.end;
    if (t < a || t >= b + 0.2) continue;
    const ws = SAY.reduce((r, [x, y]) => r.replace(x, y), se.text).split(/\s+/), groups: string[][] = [];
    for (const w of ws) { const g = groups[groups.length - 1]; if (g && (g.join(' ') + w).length < 30 && !/[.?!:]$/.test(g[g.length - 1])) g.push(w); else groups.push([w]); }
    const len = (g: string[]) => g.reduce((n, w) => n + w.length + 2, 0), tot = groups.reduce((n, g) => n + len(g), 0);
    let u = a;
    for (let i = 0; i < groups.length; i++) {
      const d = ((b - a) * len(groups[i])) / tot;
      if (t < u + d || i === groups.length - 1) return (
        <div style={{ position: 'absolute', left: 60, right: 60, bottom: 68, textAlign: 'center', fontFamily: 'Montserrat', fontWeight: 900, fontSize: 62, WebkitTextStroke: '14px #000', paintOrder: 'stroke fill' }}>
          {groups[i].map((w, j) => <span key={j} style={{ color: hot.test(w) ? (sc.title === 'white' ? GREEN : TONE[sc.title]) : W }}>{w.replace(/[.,?!;:]+$/, '').toUpperCase()}{j < groups[i].length - 1 ? ' ' : ''}</span>)}
        </div>);
      u += d;
    }
  }
  return null;
};

// hours = [start, end] hour awake per scene key: fills the 24-hour bar. glass = scenes that show the small hourglass on the right.
export const NeonWide: React.FC<NeonProps & { scenes: Record<string, NeonScene>; hot: RegExp; hours: Record<string, [number, number]>; glass: string[]; musicVolume?: number }> = ({
  folder, timeline, scenes, hot, hours, glass, musicVolume = 0.12,
}) => {
  const { fps } = useVideoConfig(), t = useCurrentFrame() / fps;
  const now = timeline.find((s) => t >= s.start && t < s.start + s.dur), hr = now && hours[now.key];
  let h = 0;
  if (now && hr) {
    const prev = timeline[timeline.indexOf(now) - 1], from = (prev && hours[prev.key]?.[1]) ?? hr[0];
    const jump = interpolate(t - now.start, [0, 0.9], [from, hr[0]], { extrapolateRight: 'clamp' });
    h = t - now.start < 0.9 ? jump : interpolate(t - now.start, [0.9, Math.max(1, now.dur)], hr, { extrapolateRight: 'clamp' });
  }
  const H = Math.floor(h + 1e-6), clock = (7 + H) % 24, ampm = `${clock % 12 || 12} ${clock < 12 ? 'AM' : 'PM'}`;
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {timeline.map((sc) => {
        const C = scenes[sc.key], from = Math.round(sc.start * fps);
        return <Sequence key={sc.key} from={from} durationInFrames={Math.round((sc.start + sc.dur) * fps) - from} name={sc.key}>
          <svg viewBox="0 0 1920 1080" width={1920} height={1080}><C s={(i) => sc.sents[i]?.start ?? sc.dur} dur={sc.dur} /></svg></Sequence>;
      })}
      <svg viewBox="0 0 1920 1080" width={1920} height={1080} style={{ position: 'absolute' }}>
        <rect x={0} y={912} width={1920} height={168} fill="#000" />
        {hr ? <g>
          <NText x={70} y={90} size={52} anchor="start" c={h > 16 ? RED : W}>HOUR {H}</NText>
          <NText x={362} y={89} size={38} anchor="start" o={0.75}>{ampm}</NText>
          {Array.from({ length: 24 }, (_, i) => <rect key={i} x={545 + i * 40} y={60} width={30} height={26} rx={6} fill={i < h ? (i < 16 ? W : RED) : '#2a2a2a'} opacity={i < h ? 0.95 : 1} />)}
        </g> : null}
        {now && glass.includes(now.key) ? <Hourglass x={1770} y={510} k={0.6} f={Math.min(0.97, h / 24)} w={11} /> : null}
      </svg>
      <div style={{ position: 'absolute', top: 54, right: 50, opacity: 0.45, fontFamily: 'Montserrat', fontWeight: 800, fontSize: 30, color: W }}>@NeonPulse2D</div>
      <Caps timeline={timeline} hot={hot} />
      <Audio src={staticFile(`${folder}/narration.mp3`)} />
      <Audio src={staticFile(`${folder}/sfx.mp3`)} volume={0.4} />
      <Audio src={staticFile(`${folder}/music.mp3`)} volume={musicVolume} />
    </AbsoluteFill>
  );
};
