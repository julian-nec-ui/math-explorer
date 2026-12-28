// (it. 1147, Julian: "the point where the lines meet does not stand out … more evident when it pulses") a point on a graph: a white heart in a ring of its own
// colour, brighter than any line. `beat`: only where the two lines of a system meet (Julian: everywhere else the point is still; there the beat small and slow): its ring swells, with a small soft light around it (Julian: lime; no big ring opening)
import { useId, type ReactElement } from 'react';

export const MEET = '#b6ff3c';
const EASE = { calcMode: 'spline', keySplines: '.4 0 .6 1;.4 0 .6 1', keyTimes: '0;.5;1' } as const, DUR = '4.8s';

/** (it. 1150, Julian: "a black, metallic wave from the centre: a dot, then a ring that opens to the edge, the centre white again behind it") the wave of a beat:
 *  when (0 … 1 of the beat), how far from the centre, how thick (both times the point's `r`), how much of it is there */
export const WAVE = { at: [0, 0.08, 0.5, 0.6, 1], far: [0, 0.17, 1.12, 1.27, 1.27], wide: [0, 0.34, 0.3, 0.14, 0.14], o: [0, 1, 1, 0, 0], metal: ['#020304', '#5a6572', '#06080b', '#343c46', '#020304'] } as const;

/** `r` its radius at rest, in the drawing's own units */
export function GraphPoint({ x, y, r, c, beat = false }: { x: number; y: number; r: number; c: string; beat?: boolean }): ReactElement {
  const id = `gp${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const loop = (attributeName: string, a: number, b: number) => <animate attributeName={attributeName} values={`${a};${b};${a}`} dur={DUR} repeatCount="indefinite" {...EASE} />;
  return (
    <g data-graph-point={beat ? 'beat' : ''}>
      {beat && <>
        <defs><radialGradient id={id}><stop offset=".45" stopColor={c} stopOpacity={0.75} /><stop offset="1" stopColor={c} stopOpacity={0} /></radialGradient></defs>
        <circle cx={x} cy={y} r={r * 2.1} fill={`url(#${id})`} opacity={0.3}>{loop('opacity', 0.3, 0.6)}{loop('r', r * 1.75, r * 2)}</circle>
      </>}
      <circle cx={x} cy={y} r={r * 1.28} fill="#0b0f14" />
      <circle cx={x} cy={y} r={r * 1.23} fill={c}>{beat && loop('r', r * 1.23, r * 1.34)}</circle>
      {/* (Julian: the point's white stays as it is all the time; only the colour around it beats) */}
      <circle cx={x} cy={y} r={r * 0.82} fill="#fff" />
      {beat && <>
        <defs><linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1={x - r} y1={y - r} x2={x + r} y2={y + r}>{WAVE.metal.map((k, i) => <stop key={i} offset={i / 4} stopColor={k} />)}</linearGradient></defs>
        <circle cx={x} cy={y} r={0} fill="none" stroke={`url(#${id}w)`} strokeWidth={0} opacity={0}>{([['r', WAVE.far, r], ['stroke-width', WAVE.wide, r], ['opacity', WAVE.o, 1]] as const).map(([a, v, k]) => <animate key={a} attributeName={a} values={v.map(q => q * k).join(';')} keyTimes={WAVE.at.join(';')} dur={DUR} repeatCount="indefinite" />)}</circle>
      </>}
    </g>
  );
}
