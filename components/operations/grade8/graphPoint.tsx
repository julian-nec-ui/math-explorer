// (it. 1147, Julian: "the point where the lines meet does not stand out … more evident when it pulses") a point on a graph: a white heart in a ring of its own
// colour, brighter than any line. `beat`: where two lines meet, it beats: its ring swells, with a small soft light around it (Julian: lime; no big ring opening)
import { useId, type ReactElement } from 'react';

export const MEET = '#b6ff3c';
const EASE = { calcMode: 'spline', keySplines: '.4 0 .6 1;.4 0 .6 1', keyTimes: '0;.5;1' } as const, DUR = '2.4s';

/** `r` its radius at rest, in the drawing's own units */
export function GraphPoint({ x, y, r, c, beat = false }: { x: number; y: number; r: number; c: string; beat?: boolean }): ReactElement {
  const id = `gp${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const loop = (attributeName: string, a: number, b: number) => <animate attributeName={attributeName} values={`${a};${b};${a}`} dur={DUR} repeatCount="indefinite" {...EASE} />;
  return (
    <g data-graph-point={beat ? 'beat' : ''}>
      {beat && <>
        <defs><radialGradient id={id}><stop offset=".45" stopColor={c} stopOpacity={0.75} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs>
        <circle cx={x} cy={y} r={r * 2.1} fill={`url(#${id})`} opacity={0.35}>{loop('opacity', 0.35, 1)}{loop('r', r * 1.8, r * 2.4)}</circle>
      </>}
      <circle cx={x} cy={y} r={r * 1.28} fill="#0b0f14" />
      <circle cx={x} cy={y} r={r * 1.23} fill={c}>{beat && loop('r', r * 1.23, r * 1.62)}</circle>
      {/* (Julian: the point's white stays as it is all the time; only the colour around it beats) */}
      <circle cx={x} cy={y} r={r * 0.82} fill="#fff" />
    </g>
  );
}
