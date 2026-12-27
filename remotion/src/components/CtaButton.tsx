import React from 'react';
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

// Subscribe (YouTube) / Follow (Facebook) button for the END of a video (owner, 27 Dec 2026). Own drawing, no platform logo.
// It pops in, gets one tap, turns into "Subscribed" / "Following" and stays until the video ends.
//   <CtaButton kind="subscribe" name="@explainerwithmr" at={28.4} top={1180} />   at = second it appears (start of the spoken line)
export type CtaKind = 'subscribe' | 'follow';
const LOOK = { subscribe: { on: '#e62117', a: 'Subscribe', b: 'Subscribed' }, follow: { on: '#1769e0', a: 'Follow', b: 'Following' } };
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

export const CtaButton: React.FC<{ kind: CtaKind; name?: string; at: number; dur?: number; top?: number; left?: number; scale?: number; tap?: number }> = ({
  kind, name, at, dur, top, left, scale = 1, tap = 1.3,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps - at;
  if (t < 0 || (dur !== undefined && t > dur)) return null;
  const L = LOOK[kind];
  const pop = interpolate(t, [0, 0.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.7)) });
  const out = dur === undefined ? 1 : interpolate(t, [dur - 0.25, dur], [1, 0], clamp);
  const press = interpolate(t, [tap - 0.12, tap, tap + 0.18], [1, 0.9, 1], clamp);
  const ring = interpolate(t, [tap, tap + 0.55], [0, 1], clamp);
  const done = t >= tap;
  return (
    <div style={{ position: 'absolute', top: top ?? (height > width ? 1180 : 720), left: left ?? 0, width: left === undefined ? '100%' : undefined,
      display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, t / 0.12) * out, transform: `scale(${pop * scale})`, fontFamily: 'Montserrat' }}>
      <div style={{ position: 'relative', transform: `scale(${press})` }}>
        <div style={{ position: 'absolute', inset: -34 * ring, borderRadius: 100, border: '8px solid #fff', opacity: ring > 0 && ring < 1 ? 0.8 * (1 - ring) : 0 }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 22, height: 124, padding: '0 54px', borderRadius: 62, background: done ? '#2b313d' : L.on,
          border: '6px solid #fff', boxShadow: '0 12px 34px rgba(0,0,0,0.5)', color: '#fff', fontWeight: 900, fontSize: 60 }}>
          <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
            {done ? <path d="M4 12.5 L10 18.5 L20.5 6" /> : <path d="M12 4 V20 M4 12 H20" />}
          </svg>
          {done ? L.b : L.a}
        </div>
      </div>
      {name ? <div style={{ marginTop: 14, padding: '6px 24px', borderRadius: 24, background: 'rgba(5,10,25,0.7)', color: '#fff', fontWeight: 800, fontSize: 34 }}>{name}</div> : null}
    </div>
  );
};

// Transparent clip of the button, source of assets/cta/*.webm (used by studio_agent/cta.py on finished mp4 files).
export const CtaOverlay: React.FC<{ kind: CtaKind }> = ({ kind }) => <AbsoluteFill><CtaButton kind={kind} at={0} top={60} /></AbsoluteFill>;
