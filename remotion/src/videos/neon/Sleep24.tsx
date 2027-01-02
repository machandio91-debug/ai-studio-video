import React from 'react';
import { AbsoluteFill } from 'remotion';
import { CtaButton } from '../../components/CtaButton';
import { G, GREEN, Man, NeonProps, NeonScene, NText, RED, W, circle, ramp, useT } from './NeonBase';
import { Bed, Car, Clock, Eye, Head, Hourglass, Moon, NeonWide, Person, Sun, V, rnd } from './NeonWide';

// 24 hours without sleep, hour by hour (first weekly long, 3 Jan 2027).
const blink = (t: number) => 0.78 + 0.1 * Math.sin(t * 2.3) - 0.72 * Math.max(0, 1 - Math.abs(((t + 1.1) % 2.6) - 1.3) / 0.16);
const tired = (t: number, share: number) => (i: number) => { const off = rnd(i) < share && Math.sin(t * (2 + 3 * rnd(i + 5)) + i) > -0.35; return { c: off ? RED : W, o: off ? 0.28 : 0.65 + 0.35 * Math.sin(t * 7 + i * 1.7) }; };
const X: React.FC<{ x: number; y: number; r: number; w?: number; p?: number }> = ({ x, y, r, w = 22, p = 1 }) => <><G d={`M${x - r},${y - r} L${x + r},${y + r}`} c={RED} w={w} p={Math.min(1, p * 2)} /><G d={`M${x + r},${y - r} L${x - r},${y + r}`} c={RED} w={w} p={Math.max(0, p * 2 - 1)} /></>;

const Hook: NeonScene = ({ s }) => {
  const t = useT();
  return <g>
    <V a={0} b={s(1)}><Eye x={960} y={500} k={1.45 - 0.05 * t} open={t < 0.1 ? 0.95 : Math.max(0.12, 0.95 - 0.24 * t + 0.1 * Math.sin(t * 8))} look={60 * Math.sin(t * 2.2)} /></V>
    <V a={s(1)} b={s(2)}><Head x={900} y={560} k={1.35} cell={tired(t, 0.2 + 0.1 * (t - s(1)))} /><NText x={1510} y={470} size={90} c={RED}>LAG</NText></V>
    <V a={s(2)} b={s(3)}><Sun x={960} y={430} r={150} c={GREEN} /><G d="M100,850 H1820" w={10} /><Man x={960} y={845} k={1.25} ph={t * 7} stride={0.7} c={W} /></V>
    <V a={s(3)} b={s(4)}><Sun x={960} y={430} r={150} c={RED} /><G d="M100,850 H1820" c={RED} w={10} /><Man x={960} y={845} k={1.25} ph={t * 3} stride={0.25} c={RED} /></V>
    <V a={s(4)}><Head x={560} y={560} k={1.2} cell={tired(t, 0.25)} />
      {[0, 1, 2, 3].map((i) => { let d = `M960,${250 + i * 170}`; for (let q = 0; q < 90; q++) { const u = q / 90; d += ` L${960 + q * 9},${250 + i * 170 + Math.sin(u * 40 + t * 9 + i) * 26 * (0.5 + 0.5 * Math.sin(u * 9 + i * 2 + t * 2)) + (rnd(q + i * 90) - 0.5) * 26}`; } return <g key={i}><G d={`M${[500, 560, 620, 680][i]},${[285, 265, 285, 320][i]} C${760},${120 + i * 60} ${820},${250 + i * 170} 960,${250 + i * 170}`} w={4} o={0.5} /><G d={d} c={i % 2 ? W : GREEN} w={6} /></g>; })}</V>
  </g>;
};

const Wake: NeonScene = ({ s, dur }) => {
  const t = useT();
  return <g>
    <V a={0} b={s(1)}><Clock x={620 + Math.sin(t * 60) * 9 * (t < 2 ? 1 : 0)} y={500} r={270} h={7} c={W} w={14} /><G d="M430,290 a95,95 0 0,1 130,-95 M810,290 a95,95 0 0,0 -130,-95" w={14} /><Man x={1300} y={800} k={1.9} ph={t * 6} stride={0.8} /></V>
    <V a={s(1)} b={s(2)}><Head x={820} y={570} k={1.45} cell={(i) => ({ c: rnd(i) < ramp(t, s(1), s(2)) * 0.6 ? RED : W, o: rnd(i) < ramp(t, s(1), s(2)) * 0.6 ? 1 : 0.35 })} /><NText x={1590} y={390} size={80} c={RED}>ADENOSINE</NText>
      {Array.from({ length: 16 }, (_, i) => { const u = (t * 0.5 + rnd(i)) % 1; return <circle key={i} cx={1680 - u * 640 + 40 * Math.sin(i)} cy={470 + rnd(i + 30) * 190 - u * 130} r={11} fill={RED} opacity={Math.sin(u * Math.PI)} />; })}</V>
    <V a={s(2)} b={s(3)}><Hourglass x={860} y={510} k={1.15} f={0.06 + 0.3 * ramp(t, s(2), s(3))} /><Clock x={1400} y={480} r={170} h={7 + (t - s(2)) * 1.3} w={10} /></V>
    <V a={s(3)}><Hourglass x={1230} y={510} k={1.1} f={0.4 + 0.5 * ramp(t, s(3), dur - 2)} /><NText x={560} y={470} size={120} c={RED}>SLEEP</NText><NText x={560} y={600} size={120} c={RED}>PRESSURE</NText></V>
  </g>;
};

const Coffee: NeonScene = ({ s }) => {
  const t = useT(), dock = (i: number) => 330 + i * 230;
  return <g transform="translate(100,0)">
    <V a={0} b={s(1)}><g transform={`translate(820,620) rotate(${-4 + 5 * Math.sin(t * 2)})`}><path d="M-210,-220 H210 L170,200 H-170 Z" fill="#000" /><G d="M-210,-220 H210 L170,200 H-170 Z" w={14} /><G d="M200,-140 C360,-150 340,90 182,60" w={14} /><G d="M-198,-110 H198" c={GREEN} w={10} />
      {[-90, 0, 90].map((q, i) => <G key={q} d={`M${q},-250 q${40 * Math.sin(t * 3 + i)},-45 0,-90 t0,-90`} w={9} o={0.6} />)}</g></V>
    <V a={s(1)} b={s(2)}>{[0, 1, 2, 3, 4].map((i) => { const u = (t * 0.55 + i * 0.37) % 1, by = 220 + (u < 0.6 ? u / 0.6 : 1 - (u - 0.6) * 1.9) * 255, land = ramp(t, s(1) + i * 0.22, s(1) + 0.55 + i * 0.22);
      return <g key={i}><G d={`M${dock(i) - 95},760 V620 H${dock(i) - 52} V690 H${dock(i) + 52} V620 H${dock(i) + 95} V760`} w={11} /><circle cx={dock(i) + 30 * Math.sin(u * 6 + i)} cy={by} r={38} fill={RED} opacity={0.9} />
        <g transform={`translate(${dock(i)},${250 + 385 * land}) rotate(${30 * land})`}><path d="M0,-58 L50,-29 V29 L0,58 L-50,29 V-29 Z" fill="#000" /><G d="M0,-58 L50,-29 V29 L0,58 L-50,29 V-29 Z" w={11} c={GREEN} /></g></g>; })}
      <G d="M150,765 H1450" w={11} /><NText x={330} y={205} size={56} c={RED} anchor="start">ADENOSINE: NO PLACE TO LAND</NText><NText x={800} y={850} size={56} c={GREEN}>CAFFEINE IN THE SPOTS</NText></V>
    <V a={s(2)}><Hourglass x={980} y={510} k={1.15} f={0.22 + 0.06 * (t - s(2))} /><Head x={430} y={560} k={0.95} eye={0.05} /></V>
  </g>;
};

const Push: React.FC<{ x: number; go?: number; away?: number }> = ({ x, go = 1, away = 0 }) => { const t = useT(); return <g>
  <G d="M60,800 H1640" w={10} /><g transform={`translate(${x + 255},590)`}><circle r={205} fill="#000" /><circle r={205} fill={RED} opacity={0.22} /><G d={circle(0, 0, 205)} c={RED} w={13} /><g transform={`rotate(${x * 0.28})`}>{Array.from({ length: 55 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 55) * 180; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={6} fill={RED} />; })}</g></g>
  <Man x={x - 90 - away * 420} y={795} k={1.35} ph={t * 6 * go} stride={0.85} run={away ? 0 : 0.9} face={away ? -1 : 1} c={GREEN} w={12} /></g>; };
const Evening: NeonScene = ({ s }) => {
  const t = useT(), e = s(3), roll = ramp(t, e, e + 3.5);
  return <g>
    <V a={0} b={s(1)}><Clock x={480} y={500} r={250} h={21} w={13} /><Eye x={1180} y={500} k={0.72} open={blink(t)} look={50 * Math.sin(t * 2)} c={W} /></V>
    <V a={s(1)} b={s(2)}><Push x={430 + 130 * ramp(t, s(1), s(2)) + 14 * Math.sin(t * 5)} /><NText x={400} y={260} size={74} c={GREEN}>BODY CLOCK</NText><NText x={1220} y={260} size={74} c={RED}>SLEEP PRESSURE</NText></V>
    <V a={s(2)} b={e}><Push x={560 + 400 * ramp(t, s(2), e)} go={1.6} /><NText x={800} y={260} size={90} c={GREEN}>HARDEST: EVENING</NText></V>
    <V a={e}><Moon x={1380} y={320} k={1.3} />{Array.from({ length: 24 }, (_, i) => { const u = (t * 0.22 + rnd(i)) % 1; return <circle key={i} cx={1380 - rnd(i + 8) * 1150} cy={260 + u * 520} r={8} fill={W} opacity={0.8 * Math.sin(u * Math.PI)} />; })}<Push x={960 - 560 * roll} away={roll + 0.001} /><NText x={620} y={250} size={84}>MELATONIN</NText></V>
  </g>;
};

// Half-round meter for blood alcohol, 0 to 0.12 %.
const Meter: React.FC<{ v: number; mark?: number; label?: string }> = ({ v, mark, label }) => {
  const p = (q: number, r: number) => { const a = Math.PI - (q / 0.12) * Math.PI; return `${860 + Math.cos(a) * r},${740 - Math.sin(a) * r}`; }, t = useT(), vv = v + 0.0012 * Math.sin(t * 9);
  return <g><G d={`M${p(0, 430)} A430,430 0 0,1 ${p(0.12, 430)}`} w={13} /><path d={`M${p(0, 385)} A385,385 0 0,1 ${p(Math.max(0.0005, vv), 385)}`} fill="none" stroke={RED} strokeWidth={46} opacity={0.75} />
    {Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${p(i / 100, 440)} L${p(i / 100, i % 5 ? 462 : 485)}`} stroke={W} strokeWidth={8} strokeLinecap="round" />)}
    {mark ? <><G d={`M${p(mark, 320)} L${p(mark, 510)}`} c={GREEN} w={11} /><NText x={1275} y={300} size={40} c={GREEN} anchor="start">{label}</NText></> : null}
    <G d={`M860,740 L${p(vv, 345)}`} w={15} /><circle cx={860} cy={740} r={26} fill={W} /><rect x={655} y={515} width={410} height={108} rx={22} fill="#000" /><NText x={860} y={608} size={110} c={RED}>{v.toFixed(2)}%</NText></g>;
};
const Late: NeonScene = ({ s }) => {
  const t = useT(), r = (t - s(3)) % 2.1;
  return <g>
    <V a={0} b={s(1)}><Bed x={820} y={690} k={1.35} asleep={false} /><Moon x={1420} y={290} /><Man x={300 + 130 * Math.min(6, t) } y={840} k={1.1} ph={t * 6} c={RED} /></V>
    <V a={s(1)} b={s(2)}>{Array.from({ length: 39 }, (_, i) => <g key={i} opacity={ramp(t, s(1) + i * 0.035, s(1) + 0.2 + i * 0.035)}><Person x={190 + (i % 13) * 110} y={300 + Math.floor(i / 13) * 190 + 6 * Math.sin(t * 4 + i)} k={1.15} c={Math.sin(t * 1.4 + i * 2.1) > 0.75 ? RED : W} /></g>)}<NText x={850} y={845} size={74}>39 PEOPLE</NText></V>
    <V a={s(2)} b={s(3)}><Meter v={0.05 * ramp(t, s(2) + 0.6, s(2) + 4)} /><NText x={860} y={850} size={64}>17 TO 19 HOURS AWAKE</NText></V>
    <V a={s(3)} b={s(4)}>{[['RESTED', W, 0.8], ['AWAKE', RED, 1.2]].map(([n, c, d], i) => { const y = 370 + i * 270, u = Math.min(1, r / (d as number)); return <g key={i}><NText x={80} y={y + 22} size={60} c={c as string} anchor="start">{n}</NText><G d={`M470,${y} H1480`} w={6} o={0.35} /><G d={`M470,${y} H${470 + 1010 * u}`} c={c as string} w={18} /><circle cx={470 + 1010 * u} cy={y} r={u >= 1 ? 48 : 30} fill={c as string} /></g>; })}<NText x={960} y={820} size={72} c={RED}>UP TO 50% SLOWER</NText></V>
    <V a={s(4)} b={s(5)}><Car x={820} y={700 + 4 * Math.sin(t * 14)} k={1.7} rot={2 * Math.sin(t * 2.5)} /><path d={`M60,800 H1640`} stroke={W} strokeWidth={10} strokeDasharray="90 60" strokeDashoffset={-((t * 900) % 150) * -1} /><NText x={820} y={300} size={130} c={RED}>0.05%</NText></V>
    <V a={s(5)}><Clock x={840} y={510} r={290} h={1} c={RED} w={15} /></V>
  </g>;
};

const Bottom: NeonScene = ({ s, dur }) => {
  const t = useT(), temp = (h: number) => 520 + 200 * Math.cos(((h - 22) / 24) * Math.PI * 2), X0 = (h: number) => 180 + h * 56, curve = (to: number) => { let d = ''; for (let h = 0; h <= to; h += 0.25) d += `${h ? 'L' : 'M'}${X0(h)},${temp(h)} `; return d; };
  const now = 22 * ramp(t, s(1) - 0.2, s(1) + 2.6);
  return <g>
    <V a={0} b={s(1)}><Clock x={840} y={500} r={300} h={5} c={RED} w={15} />{Array.from({ length: 26 }, (_, i) => <circle key={i} cx={90 + rnd(i) * 1500} cy={160 + rnd(i + 50) * 680} r={4 + 3 * rnd(i + 9)} fill={W} opacity={0.3 + 0.6 * Math.abs(Math.sin(t * 2 + i))} />)}</V>
    <V a={s(1)} b={s(2)}><G d={curve(24)} w={6} o={0.3} dash="4 26" /><G d={curve(now)} c={RED} w={15} /><circle cx={X0(now)} cy={temp(now)} r={34} fill={RED} /><NText x={180} y={205} size={60} anchor="start">BODY TEMPERATURE</NText><NText x={X0(22) - 20} y={830} size={60} c={RED}>LOWEST</NText><NText x={180} y={840} size={46} anchor="start" o={0.7}>7 AM</NText></V>
    <V a={s(2)}><G d="M60,800 H1640" w={10} /><g transform={`translate(${1150 - 620 * ramp(t, s(2), dur)},590)`}><circle r={205} fill="#000" /><circle r={205} fill={RED} opacity={0.25} /><G d={circle(0, 0, 205)} c={RED} w={13} /><g transform={`rotate(${-90 * (t - s(2))})`}>{Array.from({ length: 55 }, (_, i) => { const a = i * 2.4, r = Math.sqrt(i / 55) * 180; return <circle key={i} cx={Math.cos(a) * r} cy={Math.sin(a) * r} r={6} fill={RED} />; })}</g><Man x={300} y={205} k={1.3} ph={t * 7} run={0.9} face={-1} c={RED} /></g><NText x={820} y={260} size={74} c={RED}>BOTH PUSH THE SAME WAY</NText></V>
  </g>;
};

const Micro: NeonScene = ({ s }) => {
  const t = useT(), a = s(3), u = Math.min(1, (t - a) / 3.0), nap = (t % 2.6) > 1.3, sec = Math.min(3, Math.max(0, t - a));
  return <g>
    <V a={0} b={s(1)}><Eye x={840} y={470} k={1.05} open={nap ? 0.02 : 0.72} c={nap ? RED : W} /><NText x={840} y={850} size={72} c={RED}>1 TO 15 SECONDS</NText></V>
    <V a={s(1)} b={s(2)}><G d="M330,500 a260,260 0 0,1 260,-260 H1090 a260,260 0 0,1 0,520 H590 a260,260 0 0,1 -260,-260 Z" w={110} o={0.16} /><G d="M330,500 a260,260 0 0,1 260,-260 H1090 a260,260 0 0,1 0,520 H590 a260,260 0 0,1 -260,-260 Z" w={6} dash="40 34" />
      {(() => { const q = (t * 0.28) % 1, L = 1000 + Math.PI * 520, z = q * L; let x = 0, y = 0; if (z < 500) { x = 590 + z; y = 240; } else if (z < 500 + Math.PI * 260) { const g = (z - 500) / 260; x = 1090 + Math.sin(g) * 260; y = 500 - Math.cos(g) * 260; } else if (z < 1000 + Math.PI * 260) { x = 1090 - (z - 500 - Math.PI * 260); y = 760; } else { const g = (z - 1000 - Math.PI * 260) / 260; x = 590 - Math.sin(g) * 260; y = 500 + Math.cos(g) * 260; } return <g><circle cx={x} cy={y} r={34} fill={RED} /><circle cx={x} cy={y} r={60} fill={RED} opacity={0.25} /></g>; })()}
      <NText x={840} y={490} size={150}>27</NText><NText x={840} y={570} size={54}>HOURS AWAKE</NText></V>
    <V a={s(2)} b={a}>{Array.from({ length: 144 }, (_, i) => { const on = i < 108 * ramp(t, s(2) + 0.1, s(2) + 2.4); return <g key={i} transform={`translate(${200 + Math.floor(i / 8) * 75},${230 + (i % 8) * 72})`}><circle r={22} fill={on ? RED : 'none'} stroke={on ? RED : W} strokeWidth={6} opacity={on ? 0.95 : 0.6} /></g>; })}<NText x={840} y={870} size={64} c={RED}>ABOUT 3 OUT OF 4</NText></V>
    <V a={a}><rect x={140} y={330} width={1400} height={300} fill="none" stroke={W} strokeWidth={9} />{Array.from({ length: 9 }, (_, i) => <g key={i}><path d={`M${280 + i * 140},330 V630`} stroke={W} strokeWidth={4} opacity={0.5} /><NText x={280 + i * 140} y={690} size={38} o={0.7}>{i < 5 ? (i + 1) * 10 : (9 - i) * 10}</NText></g>)}
      <G d={`M140,480 H${140 + 1232 * u}`} c={RED} w={16} /><Car x={140 + 1232 * u} y={520} k={0.55} c={RED} w={14} /><NText x={840} y={270} size={100} c={RED}>{sec.toFixed(1)} SECONDS</NText><NText x={840} y={820} size={64} o={ramp(t, a + 2.8, a + 3.2)}>264 FEET</NText></V>
  </g>;
};

const Flicker: NeonScene = ({ s }) => {
  const t = useT(), spike = (x0: number, c: string, lag: number, amp: number, y: number, on: number) => { let d = `M${x0},${y}`; for (let i = 0; i < 180; i++) { const x = i * 5.4, u = (x - lag) / 62; d += ` L${x0 + x},${y - amp * Math.exp(-u * u) * (1 + 0.5 * Math.sin(x * 0.35)) + (rnd(i) - 0.5) * 12}`; } return <G d={d} c={c} w={9} p={on} />; };
  return <g>
    <V a={0} b={s(1)}><Head x={820} y={570} k={1.5 + 0.12 * t} cell={tired(t, 0.45)} /></V>
    <V a={s(1)} b={s(2)}><g transform={`translate(${820 + 60 * Math.sin(t * 0.9)},690)`}><path d="M-330,110 C-360,-60 -170,-170 30,-130 C150,-170 260,-90 330,30 C350,62 320,84 280,90 L200,110 Z" fill="#000" /><G d="M-330,110 C-360,-60 -170,-170 30,-130 C150,-170 260,-90 330,30 C350,62 320,84 280,90 L200,110 H-330" w={13} /><G d={circle(120, -140, 46)} w={11} /><circle cx={232} cy={-28} r={12} fill={W} /><G d={`M-335,90 C-480,120 -500,${10 + 50 * Math.sin(t * 4)} -620,${30 + 60 * Math.sin(t * 3)}`} w={10} /><G d="M318,50 l80,-18 M318,58 l80,14" w={5} />
      {[-210, -130, 110, 190].map((q, i) => <G key={q} d={`M${q},110 l${26 * Math.sin(t * 11 + i * 1.7)},50 l24,0`} w={11} />)}</g>
      {Array.from({ length: 84 }, (_, i) => { const g = Math.floor((i % 21) / 7) + 3 * Math.floor(i / 42), off = Math.floor(t * 1.1) % 6 === (g * 5) % 6; return <circle key={i} cx={270 + (i % 21) * 56} cy={215 + Math.floor(i / 21) * 62} r={18} fill={off ? 'none' : W} stroke={off ? RED : W} strokeWidth={6} opacity={off ? 1 : 0.55 + 0.4 * Math.abs(Math.sin(t * 8 + i * 1.3))} />; })}</V>
    <V a={s(2)} b={s(3)}><Head x={480} y={580} k={1.15} cell={(i) => ({ c: i === 21 ? GREEN : W, o: i === 21 ? 1 : 0.3, r: i === 21 ? 22 : 9 })} /><G d="M500,430 C700,200 760,300 850,330" c={GREEN} w={7} /><g transform="translate(1200,470)"><circle r={250 + 8 * Math.sin(t * 8)} fill="none" stroke={GREEN} strokeWidth={8} opacity={0.5} />
      <G d={`M0,-90 ${Array.from({ length: 7 }, (_, i) => { const a = i * 0.897; return `M${Math.cos(a) * 88},${Math.sin(a) * 88} Q${Math.cos(a + 0.3) * 150},${Math.sin(a + 0.3) * 150} ${Math.cos(a) * 205},${Math.sin(a) * 205}`; }).join(' ')}`} c={GREEN} w={12} /><circle r={92} fill="#000" /><circle r={92} fill={GREEN} opacity={0.15 + 0.5 * Math.max(0, Math.sin(t * 9))} /><G d={circle(0, 0, 92)} c={GREEN} w={12} /><circle r={30} fill={GREEN} /></g></V>
    <V a={s(3)} b={s(4)}><NText x={120} y={250} size={60} anchor="start">QUICK REACTION</NText>{spike(500, W, 250, 170, 440, ramp(t, s(3), s(3) + 1.3))}<NText x={120} y={600} size={60} c={RED} anchor="start">SLOW REACTION</NText>{spike(500, RED, 560, 75, 800, ramp(t, s(3) + 0.9, s(3) + 2.6))}<G d="M750,290 V820" w={5} dash="4 22" o={0.5} /></V>
    <V a={s(4)}><Head x={820} y={560} k={1.45} c={Math.sin(t * 23) > 0.75 ? RED : W} cell={(i, x, y) => { const g = Math.floor((x + 200) / 90) + 5 * Math.floor((y + 260) / 90), off = rnd(g + Math.floor(t * 3.2) * 31) < 0.35; return { c: off ? RED : W, o: off ? 0.15 : 1 }; }} /></V>
  </g>;
};

const Hunger: NeonScene = ({ s }) => {
  const t = useT(), b = ramp(t, s(1) + 1, s(1) + 3.5), g = ramp(t, s(2), s(2) + 1.4), w = 14 * Math.sin(t * 13);
  const bar = (x: number, h: number, c: string, n: string, v: string) => <g><rect x={x - 110} y={780 - h} width={220} height={h} fill={c} opacity={0.3} /><G d={`M${x - 110},780 V${780 - h} H${x + 110} V780`} c={c} w={11} /><NText x={x} y={840} size={48} c={c}>{n}</NText><NText x={x} y={750 - h} size={76} c={c}>{v}</NText></g>;
  return <g>
    <V a={0} b={s(1)}><g transform={`translate(830,500) rotate(${w * 0.3}) scale(1.35)`}><G d="M-60,-270 C-50,-180 -20,-170 30,-190 C190,-230 260,-60 190,80 C130,200 -40,230 -130,160 C-190,110 -230,150 -250,230" c={RED} w={14} /><G d="M-120,-270 C-110,-160 -90,-120 -70,-60 C-60,20 -150,40 -210,70 C-280,110 -310,170 -310,230" c={RED} w={14} />{[0, 1, 2].map((i) => <G key={i} d={`M${260 + i * 55},${-110 - i * 20} q${40 + w},${100 + i * 20} 0,${200 + i * 40}`} c={RED} w={10} o={0.4 + 0.5 * Math.abs(Math.sin(t * 9 + i))} />)}</g></V>
    <V a={s(1)} b={s(2)}><NText x={820} y={240} size={74}>HUNGER HORMONE</NText>{bar(570, 400 * 0.82 * ramp(t, s(1), s(1) + 0.9), W, '7 H SLEEP', '')}{bar(1070, 400 * (0.82 + 0.18 * b) * ramp(t, s(1), s(1) + 0.9), RED, 'NO SLEEP', b > 0.02 ? `+${Math.round(22 * b)}%` : '')}</V>
    <V a={s(2)}><NText x={820} y={215} size={74}>HOW HUNGRY DO YOU FEEL?</NText>{bar(570, 110 * 1.7 * g, W, 'SLEPT', (1.7 * g).toFixed(1))}{bar(1070, 110 * 3.9 * g, RED, 'NO SLEEP', (3.9 * g).toFixed(1))}</V>
  </g>;
};

const Dawn: NeonScene = ({ s }) => {
  const t = useT(), e = s(2);
  return <g>
    <V a={0} b={s(1)}><clipPath id="dwn"><rect x={-200} y={-100} width={2200} height={905} /></clipPath><g clipPath="url(#dwn)"><Sun x={960} y={980 - 560 * ramp(t, 0.1, 4)} r={170} /></g><G d="M60,805 H1860" c={GREEN} w={12} /><Man x={300 + 130 * t} y={798} k={1.15} ph={t * 8} stride={0.95} c={W} /></V>
    <V a={s(1)} b={e}>{(() => { let d = ''; const u = ramp(t, s(1), e - 1); for (let i = 0; i <= 60 * (0.2 + 0.8 * u); i++) { const x = i / 60; d += `${i ? 'L' : 'M'}${200 + x * 1350},${610 + 200 * Math.sin(x * Math.PI * 1.5 + 0.1)} `; } const q = 0.2 + 0.8 * u; return <><G d={d} c={GREEN} w={15} /><Man x={200 + q * 1350} y={610 + 200 * Math.sin(q * Math.PI * 1.5 + 0.1) - 12} k={0.8} ph={t * 9} c={W} /></>; })()}<NText x={420} y={290} size={80} c={GREEN}>SECOND WIND</NText></V>
    <V a={e}><Hourglass x={960} y={510} k={1.25 + 0.05 * (t - e)} f={0.99} c={RED} w={11} /></V>
  </g>;
};

const Drive: NeonScene = ({ s }) => {
  const t = useT(), cars = (bad: number, a: number) => <g>{Array.from({ length: 16 }, (_, i) => { const red = [1, 4, 6, 11, 12, 15].includes(i) && bad && t > a + 2.4 + i * 0.12; return <g key={i} opacity={ramp(t, a + i * 0.05, a + 0.3 + i * 0.05)}><Car x={260 + (i % 4) * 390} y={270 + Math.floor(i / 4) * 155} k={0.56} c={red ? RED : bad ? W : GREEN} w={14} rot={red ? 9 * Math.sin(t * 9 + i) : 0} /></g>; })}</g>;
  return <g>
    <V a={0} b={s(1)}><Meter v={0.1 * ramp(t, 0.5, 4)} /><NText x={860} y={850} size={64}>24 HOURS AWAKE</NText></V>
    <V a={s(1)} b={s(2)}><Meter v={0.1} mark={0.08} label="LIMIT IN" /><NText x={1275} y={350} size={40} c={GREEN} anchor="start">MOST STATES</NText><NText x={1275} y={420} size={62} c={GREEN} anchor="start">0.08%</NText></V>
    <V a={s(2)} b={s(3)}>{cars(1, s(2))}<NText x={845} y={870} size={64} c={RED} o={ramp(t, s(2) + 4, s(2) + 4.4)}>6 OF 16: NEAR-CRASH</NText></V>
    <V a={s(3)} b={s(4)}>{cars(0, s(3) - 1)}<NText x={845} y={870} size={64} c={GREEN}>AFTER SLEEP: 0 OF 16</NText></V>
    <V a={s(4)}><Man x={420} y={800} k={1.7} ph={t * 3} stride={0.4} c={GREEN} /><Car x={1080} y={700} k={1.55} /><X x={1080} y={600} r={210} p={ramp(t, s(4) + 1.1, s(4) + 1.9)} /></V>
  </g>;
};

const Memory: NeonScene = ({ s }) => {
  const t = useT(), e = s(1), h = ramp(t, e + 1, e + 3.4), k = ramp(t, e + 3.6, e + 5.4);
  return <g>
    <V a={0} b={e}><Head x={1060} y={570} k={1.4} cell={(i) => ({ o: 0.25 + 0.25 * Math.sin(t * 3 + i) })} />{Array.from({ length: 7 }, (_, i) => { const u = (t * 0.32 + i / 7) % 1, inn = i % 3 === 0, x = u < 0.55 ? 120 + (u / 0.55) * 640 : inn ? 760 + (u - 0.55) * 600 : 760 - (u - 0.55) * 700, y = 250 + i * 62 + (u < 0.55 || inn ? 0 : (u - 0.55) ** 2 * 2600), c = u < 0.55 ? W : inn ? GREEN : RED; return <g key={i} transform={`translate(${x},${y}) rotate(${u < 0.55 || inn ? 0 : (u - 0.5) * 300})`} opacity={Math.min(1, (1 - u) * 5)}><rect x={-62} y={-42} width={124} height={84} rx={10} fill="#000" /><G d="M-62,-42 H62 V42 H-62 Z M-36,-14 H36 M-36,12 H14" c={c} w={8} /></g>; })}</V>
    <V a={e}>{[['HOURS STUDIED', W, 0.45 + 0.5 * h, 360], ['WHAT STAYS', RED, 0.6 - 0.3 * k, 620]].map(([n, c, v, y]) => <g key={n as string}><NText x={200} y={(y as number) - 75} size={64} c={c as string} anchor="start">{n}</NText><rect x={200} y={(y as number) - 45} width={1250} height={110} rx={20} fill="none" stroke={W} strokeWidth={6} opacity={0.3} /><rect x={200} y={(y as number) - 45} width={1250 * (v as number)} height={110} rx={20} fill={c as string} opacity={0.85} /></g>)}<NText x={825} y={830} size={44} o={0.6}>PICTURE OF THE IDEA, NOT MEASURED VALUES</NText></V>
  </g>;
};

const wave = (x0: number, x1: number, y: number, amp: number, f: number, ph: number) => { let d = ''; for (let i = 0; i <= 140; i++) { const u = i / 140; d += `${i ? 'L' : 'M'}${x0 + u * (x1 - x0)},${y + amp * Math.sin(u * f + ph)} `; } return d; };
const Rest: NeonScene = ({ s }) => {
  const t = useT(), n = s(3), q = ramp(t, n + 2.2, n + 7);
  const line = (bad: boolean) => { let d = ''; for (let i = 0; i <= 50 * q; i++) { const u = i / 50; d += `${i ? 'L' : 'M'}${260 + u * 1180},${400 + (bad ? 300 * u : 0) + 6 * Math.sin(i * 2)} `; } return d || 'M260,400 h1'; };
  return <g transform="translate(100,0)">
    <V a={0} b={s(1)}><Bed x={900} y={650} k={1.55} c={GREEN} /></V>
    <V a={s(1)} b={s(2)}><Hourglass x={1420} y={510} k={1.05} f={0.97 - 0.5 * ramp(t, s(1) + 1.5, s(2))} c={GREEN} flow={false} /><G d={wave(90, 1160, 330, 120, 16, -t * 2)} c={GREEN} w={12} /><NText x={620} y={560} size={80} c={GREEN}>DEEP SLEEP</NText><Bed x={620} y={790} k={0.6} c={W} /></V>
    <V a={s(2)} b={n}>{Array.from({ length: 8 }, (_, i) => { const ok = i < 2, p = ramp(t, s(2) + 0.7 + i * 0.3, s(2) + 1 + i * 0.3); return <g key={i} transform={`translate(${330 + (i % 4) * 340},${360 + Math.floor(i / 4) * 260})`}><Clock x={0} y={0} r={95} h={3 + t} c={ok && p > 0 ? GREEN : W} w={9} />{p > 0 && ok ? <G d="M-60,0 L-14,48 L72,-52" c={GREEN} w={20} p={p} /> : null}</g>; })}<NText x={840} y={830} size={56} c={GREEN}>A LONGER NIGHT, NOT EVERY HOUR</NText></V>
    <V a={n} b={s(4)}>{t < n + 2.2 ? <><Bed x={840} y={660} k={1.4} c={GREEN} /><NText x={1090} y={330} size={130} c={GREEN}>90 MIN</NText></> : <><G d="M240,220 V800 H1500" w={9} /><G d={line(false)} c={GREEN} w={16} /><G d={line(true)} c={RED} w={16} /><NText x={1120} y={350} size={66} c={GREEN}>NAP</NText><NText x={700} y={690} size={66} c={RED}>STAYED AWAKE</NText><NText x={280} y={270} size={52} anchor="start">MEMORY</NText></>}</V>
    <V a={s(4)} b={s(5)}><g><Car x={330} y={560} k={0.95} /><X x={330} y={500} r={125} w={16} p={ramp(t, s(4) + 1, s(4) + 1.5)} /></g><g opacity={Math.max(0.3, ramp(t, s(4) + 1.9, s(4) + 2.2))}><Bed x={870} y={590} k={0.5} c={GREEN} /><NText x={870} y={350} size={70} c={GREEN}>NAP</NText></g><g opacity={Math.max(0.3, ramp(t, s(4) + 2.9, s(4) + 3.2))}><Clock x={1400} y={490} r={165} h={23} c={GREEN} w={12} /></g></V>
    <V a={s(5)}>{Array.from({ length: 14 }, (_, i) => { const on = t > s(5) + i * 0.09; return <g key={i} transform={`translate(${260 + (i % 7) * 195},${390 + Math.floor(i / 7) * 220})`}><rect x={-78} y={-88} width={156} height={176} rx={18} fill="none" stroke={W} strokeWidth={7} opacity={0.5} />{on ? <Moon x={0} y={0} k={0.55} c={[1, 3, 4, 6, 8, 9, 11, 13].includes(i) ? RED : GREEN} /> : null}</g>; })}<NText x={845} y={840} size={72} c={GREEN}>TALK TO A DOCTOR</NText></V>
  </g>;
};

const End: NeonScene = ({ s }) => {
  const t = useT(), a = s(1), b = s(2);
  return <g>
    <V a={0} b={a}><NText x={560} y={520} size={300} c={GREEN}>7+</NText><NText x={560} y={640} size={74}>ADULTS</NText><g opacity={ramp(t, 1.9, 2.2)}><NText x={1330} y={520} size={300} c={GREEN}>8-10</NText><NText x={1330} y={640} size={74}>TEENAGERS</NText></g><G d={wave(160, 1760, 790, 34, 22, -t * 3)} c={GREEN} w={9} /></V>
    <V a={a} b={b}><Hourglass x={960} y={510} k={1.25} f={t < a + 1.9 ? 0.02 : 0.02 + 0.06 * (t - a - 1.9)} rot={180 * ramp(t, a + 0.7, a + 1.9) - 180} flow={t > a + 1.9} /><Clock x={380} y={500} r={170} h={7} w={11} /></V>
    <V a={b}><Hourglass x={960} y={510} k={1.25} f={0.55 * (1 - ramp(t, b, b + 1.9))} c={GREEN} flow={false} /><Moon x={430} y={380} k={1.2} /></V>
  </g>;
};
// The eye of second 0 closes, for real this time. Left and right stay free for YouTube's end screen.
const Cta: NeonScene = ({ dur }) => { const t = useT(), y = Math.sin(t * 1.2) * 8; return <g><Eye x={960} y={330 + y} k={0.62} open={Math.max(0.02, 0.75 * (1 - ramp(t, 0.3, 2.2)))} c={GREEN} iris={GREEN} />
  {t > 2.2 ? [0, 1, 2].map((i) => { const u = (t * 0.35 + i / 3) % 1; return <NText key={i} x={1230 + u * 110} y={330 - u * 180} size={44 + u * 46} c={GREEN} o={Math.sin(u * Math.PI)}>Z</NText>; }) : null}
  {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={60 + rnd(i) * 1800} cy={120 + rnd(i + 40) * 820} r={3 + 4 * rnd(i + 3)} fill={W} opacity={(0.2 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))) * ramp(t, 0, Math.min(1, dur))} />)}</g>; };

export const Sleep24: React.FC<NeonProps> = (p) => {
  const c = p.timeline.find((s) => s.key === 'cta')?.start ?? 0;
  return <AbsoluteFill>
    <NeonWide {...p} scenes={{ hook: Hook, wake: Wake, coffee: Coffee, evening: Evening, late: Late, bottom: Bottom, micro: Micro, flicker: Flicker, hunger: Hunger, dawn: Dawn, drive: Drive, memory: Memory, rest: Rest, end: End, cta: Cta }}
      hours={{ wake: [0, 1], coffee: [4, 5], evening: [14, 15], late: [16, 18.3], bottom: [22, 22], micro: [22, 22], flicker: [22, 22], hunger: [23, 23], dawn: [24, 24], drive: [24, 24], memory: [24, 24] }}
      glass={['evening', 'late', 'bottom', 'micro', 'flicker', 'hunger', 'drive', 'memory']}
      hot={/^(24|sleep|lag|better|least|adenosine|sand|pressure|empties|coffee|caffeine|clock|hardest|melatonin|0\.05%|0\.1%|50%|slower|lowest|bottom|microsleeps|3|three|nobody|flickers|weakly|late|starving|22%|twice|wind|limit|nearly|zero|fine|worse|less|deep|nap|doctor|seven|7|8|10|empty|subscribe)\b/i} />
    {p.timeline.length ? <CtaButton kind="subscribe" at={c} top={640} /> : null}
  </AbsoluteFill>;
};

export const Sleep24Thumb: React.FC = () => <AbsoluteFill style={{ background: '#000' }}><svg viewBox="0 0 1920 1080" width={1920} height={1080}>
  <Eye x={1490} y={540} k={1.2} open={0.8} c={W} /><NText x={80} y={440} size={500} c={RED} anchor="start">24</NText><NText x={100} y={660} size={190} anchor="start">HOURS</NText><NText x={95} y={890} size={200} anchor="start" c={RED}>AWAKE</NText>
</svg></AbsoluteFill>;
