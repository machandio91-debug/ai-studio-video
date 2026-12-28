import React from 'react';

// Shieldy: the original mascot of the cyber safety channel (same design as pipelines/cyber_brand/shieldy.js).
export const Shieldy: React.FC<{ size?: number; mood?: 'calm' | 'alarm' }> = ({ size = 300, mood = 'calm' }) => {
  const alarm = mood === 'alarm';
  return (
    <svg width={size} height={size} viewBox="-150 -170 300 320">
      <defs>
        <linearGradient id="sg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#19d3c5" />
          <stop offset="1" stopColor="#0e9c94" />
        </linearGradient>
      </defs>
      <line x1="0" y1="-110" x2="0" y2="-145" stroke="#8d9abb" strokeWidth="8" strokeLinecap="round" />
      <circle cx="0" cy="-152" r="12" fill={alarm ? '#ff4d5a' : '#44e08a'} />
      <path d={`M-95 0 Q-140 10 -135 ${alarm ? -55 : 45}`} stroke="#c9d3ea" strokeWidth="16" fill="none" strokeLinecap="round" />
      <path d="M95 0 Q140 -20 130 -70" stroke="#c9d3ea" strokeWidth="16" fill="none" strokeLinecap="round" />
      <path
        d="M0 -110 C55 -85 90 -95 100 -100 C105 -10 75 80 0 120 C-75 80 -105 -10 -100 -100 C-90 -95 -55 -85 0 -110 Z"
        fill="url(#sg)" stroke="#f4f7ff" strokeWidth="9"
      />
      <rect x="-62" y="-62" width="124" height="82" rx="25" fill="#0b1024" />
      {alarm ? (
        <>
          <circle cx="-27" cy="-24" r="13" fill="#19d3c5" />
          <circle cx="27" cy="-24" r="13" fill="#19d3c5" />
          <ellipse cx="0" cy="2" rx="9" ry="7" fill="#ff4d5a" />
        </>
      ) : (
        <g stroke="#19d3c5" strokeWidth="8" fill="none" strokeLinecap="round">
          <path d="M-37 -21 A11 11 0 0 1 -17 -21" />
          <path d="M17 -21 A11 11 0 0 1 37 -21" />
          <path d="M-14 -2 A17 17 0 0 0 14 -2" />
        </g>
      )}
      <path d="M-22 45 L-5 62 L25 30" stroke="#f4f7ff" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
