// (it. 1088, Julian) Learn · Explain · Explore as three pieces of brushed nickel, each in its own colour: opaque (what is pressed is never see-
// through), bevelled, a lip under it, pierced like the page's scroll bar (smaller, round holes). The brushing is a small picture
// (brushed.webp: white and black lines, only their strength differs), not an SVG filter, which a phone would work out again and again
import { type ReactElement } from 'react';
import brushed from './brushed.webp';

// in the chips' box (352 × 40, GradeChips): the first two end in an arc, the next one starts with it; the last one is round
const SHAPES = [
  'M4,1 H111 A26.6,26.6 0 0 1 111,37.5 H4 A26.6,26.6 0 0 0 4,1 Z',
  'M113.2,1 H221 A26.6,26.6 0 0 1 221,37.5 H113.2 A26.6,26.6 0 0 0 113.2,1 Z',
  'M223.2,1 H312.5 A18.25,18.25 0 0 1 312.5,37.5 H223.2 A26.6,26.6 0 0 0 223.2,1 Z',
];
const ENDS = [[4, 122], [113, 232], [223, 331]];
const HOLES = [[1, 1.2], [5, 1.2], [3, 4.2], [7, 4.2]];
const blend = (a: string, b: string, t: number) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * t + parseInt(b.slice(i, i + 2), 16) * (1 - t)).toString(16).padStart(2, '0')).join('');

export const TabMetalDefs = ({ metals }: { metals: string[] }): ReactElement => (
  <defs>
    {metals.map((m, i) => (
      <linearGradient key={`f${i}`} id={`tab-face-${i}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={blend(m, '#ffffff', 0.86)} /><stop offset=".3" stopColor={m} /><stop offset="1" stopColor={blend(m, '#0a121c', 0.72)} />
      </linearGradient>
    ))}
    {/* a soft light across each piece (Julian: 5–7% darker: its middle 0.15, was 0.24) */}
    {ENDS.map(([a, b], i) => (
      <linearGradient key={`s${i}`} id={`tab-sheen-${i}`} gradientUnits="userSpaceOnUse" x1={a} y1="0" x2={b} y2="0">
        <stop offset="0" stopColor="#000" stopOpacity=".16" /><stop offset=".14" stopColor="#000" stopOpacity="0" /><stop offset=".2" stopColor="#fff" stopOpacity=".03" /><stop offset=".36" stopColor="#fff" stopOpacity=".15" /><stop offset=".56" stopColor="#fff" stopOpacity=".02" />
        <stop offset=".62" stopColor="#000" stopOpacity="0" /><stop offset=".8" stopColor="#000" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".12" />
      </linearGradient>
    ))}
    <linearGradient id="tab-edge" gradientUnits="userSpaceOnUse" x1="0" y1="1" x2="0" y2="37.5">
      <stop offset="0" stopColor="#fff" stopOpacity=".6" /><stop offset=".42" stopColor="#fff" stopOpacity="0" /><stop offset=".43" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".48" />
    </linearGradient>
    {/* the shade its bed throws on a piece pressed in */}
    <linearGradient id="tab-sunk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity=".72" /><stop offset=".16" stopColor="#000" stopOpacity=".34" /><stop offset=".45" stopColor="#000" stopOpacity=".1" /><stop offset="1" stopColor="#000" stopOpacity=".06" /></linearGradient>
    <pattern id="tab-holes" width="8" height="6" patternUnits="userSpaceOnUse" patternTransform="translate(0 1.6)">
      {HOLES.map(([x, y]) => <g key={`${x}${y}`}><circle cx={x} cy={y + 0.45} r=".78" fill="#fff" fillOpacity=".32" /><circle cx={x} cy={y} r=".78" fill="#06080c" /></g>)}
    </pattern>
    {SHAPES.map((d, i) => <clipPath key={`c${i}`} id={`tab-cut-${i}`}><path d={d} /></clipPath>)}
  </defs>
);

// (Julian: "the one I pressed stays pressed; over the others only a little, very elegant, but so that it shows") how far a piece stands from
// its place: the chosen one (`held`: its window is open) stays down, the mouse on it changes nothing; under the mouse another comes up a
// hair — less while one is held. Its lip and its shadow stay on the page; its word goes with it (GradeChips)
export const tabRise = (over: boolean, down: boolean, held: boolean, any: boolean): number => (down || held ? 1.7 : over ? (any ? -0.5 : -0.8) : 0);

// `held`: chosen, pressed in; `any`: one of the three is; `over` / `down`: the mouse on it, pressed (darker: 13%, as every key)
export const TabMetal = ({ i, metal, held, any, over, down, className }: { i: number; metal: string; held: boolean; any: boolean; over: boolean; down: boolean; className: string }): ReactElement => {
  const d = SHAPES[i], y = tabRise(over, down, held, any), lip = blend(metal, '#04060a', 0.36);
  return (
    <g className={className}>
      <path className="site-tab-move" d={d} style={{ transform: `translateY(${3.2 - y * 0.8}px)` }} fill="#05080c" opacity=".5" />
      <path d={d} transform="translate(0 2)" fill={lip} />
      <g className="site-tab-move" style={{ transform: `translateY(${y}px)` }}>
      {y < 0 && <path d={d} transform="translate(0 2)" fill={lip} />}
      <g clipPath={`url(#tab-cut-${i})`}>
        <path d={d} fill={`url(#tab-face-${i})`} />
        <image href={brushed.src} x="0" y="0" width="336" height="40" preserveAspectRatio="none" />
        <path d={d} fill={`url(#tab-sheen-${i})`} />
        <path className="site-grade-f" d={d} fill="#fff" fillOpacity={held ? 0.04 : 0} />
        <rect x={ENDS[i][0] - 1} y="4" width="122" height="31" fill="url(#tab-holes)" />
        <path d={d} fill="none" stroke="url(#tab-edge)" strokeWidth="3" />
        <path className="site-grade-f" d={d} fill="url(#tab-sunk)" fillOpacity={held || down ? 1 : 0} />
        <path className="site-grade-f" d={d} fill="#000" fillOpacity={down ? 0.2 : over ? (held ? 0.06 : 0.13) : 0} />
      </g>
      <path d={d} fill="none" stroke="#070b10" strokeWidth=".7" />
      </g>
    </g>
  );
};
