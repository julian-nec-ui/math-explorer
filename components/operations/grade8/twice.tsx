// The same line twice (it. 1148, 1149): line 1 metal orange with small black dots, lying in the middle of line 2, metal blue and wide; a legend says which is which.
// On the board of Systems of Equations, on its drawing board (draw/systems.ts: the same colours, on a canvas), and on Slope & Lines for a file's lines
import type { ReactElement } from 'react';

/** (Julian: "infinitely many: one line on the other, they cannot be told apart") where both lines lie: metal blue outside, metal orange inside. The
 *  colours go across the line, from one side to the other (`w`, `in`: how wide, beside 4 of a line); black dots along the orange (`dot`).
 *  Line 1 is the orange one with the dots, line 2 the blue one: a legend in the graph's free corner says so (`plain`: the blue as a whole bar there) */
export const BOTH = {
  w: 28.1, in: 8.85, dot: { r: 2, gap: 14, c: '#0a0502' },
  edge: [[0, '#0a3fb8'], [0.07, '#1670ff'], [0.15, '#8cc4ff'], [0.23, '#1670ff'], [0.34, '#0836a0'], [0.66, '#0836a0'], [0.77, '#1670ff'], [0.85, '#6fb2ff'], [0.93, '#1263ea'], [1, '#08309a']],
  heart: [[0, '#c45200'], [0.2, '#ff8000'], [0.4, '#ffd394'], [0.56, '#ff8f14'], [0.82, '#f56f00'], [1, '#a84300']],
  plain: [[0, '#0a3fb8'], [0.25, '#1670ff'], [0.45, '#8cc4ff'], [0.65, '#1670ff'], [1, '#08309a']],
} as const;
/** the legend's place in the graph [l, t, r, b]: the first corner the line y = f(x) (on the screen) stays out of, clear of the axes if it can be */
export const corner = ([l, t, r, b]: [number, number, number, number], w: number, h: number, m: number, f: (x: number) => number, ax: number, ay: number, thick = 0): [number, number] =>
  ([[r - m - w, b - m - h], [r - m - w, t + m], [l + m, t + m], [l + m, b - m - h]] as [number, number][]).map(([x, y], i) => {
    const p = f(x - m), q = f(x + w + m), on = Math.max(p, q) > y - m - thick && Math.min(p, q) < y + h + m + thick;
    return { at: [x, y] as [number, number], bad: (on ? 10 : 0) + (ax > x - 2 && ax < x + w + 2 ? 1 : 0) + (ay > y - 2 && ay < y + h + 2 ? 1 : 0) + i * 0.1 };
  }).reduce((u, v) => (v.bad < u.bad ? v : u)).at;

/** the metals and the dots of the lines `id` (inside <defs>); `t`: how thick the graph draws */
export const TwiceDefs = ({ id, t }: { id: string; t: number }): ReactElement => (
  <>
    <pattern id={`${id}d`} patternUnits="userSpaceOnUse" x={0} y={(-BOTH.in * t) / 2} width={BOTH.dot.gap * t} height={BOTH.in * t}><circle cx={(BOTH.dot.gap * t) / 2} cy={(BOTH.in * t) / 2} r={BOTH.dot.r * t} fill={BOTH.dot.c} /></pattern>
    {([['e', BOTH.edge], ['h', BOTH.heart], ['p', BOTH.plain]] as const).map(([q, c]) => <linearGradient key={q} id={`${id}${q}`} x1="0" y1="0" x2="0" y2="1">{c.map(([o, k]) => <stop key={o} offset={o} stopColor={k} />)}</linearGradient>)}
  </>
);

/** both lines, as bars laid along them, a little past both ends (the graph cuts them at its sides). `go`: how far line 1 and line 2 are drawn, 0 … 1, by a
 *  story; without it they grow by themselves when `seen` */
export function TwiceBar({ id, from, to, t, go, seen = [true, true] }: { id: string; from: [number, number]; to: [number, number]; t: number; go?: [number, number]; seen?: [boolean, boolean] }): ReactElement {
  const dx = to[0] - from[0], dy = to[1] - from[1], over = BOTH.w * t;
  return (
    <g transform={`translate(${from[0]} ${from[1]}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})`} style={{ filter: 'drop-shadow(0 3px 3px rgba(0,0,0,.6))' }}>
      {([['e', BOTH.w, 1], ['h', BOTH.in, 0], ['d', BOTH.in, 0]] as const).map(([q, w, i]) => <rect key={q} x={-over} y={(-w * t) / 2} width={(Math.hypot(dx, dy) + 2 * over) * (go?.[i] ?? 1)} height={w * t} fill={`url(#${id}${q})`} style={go ? undefined : { transformOrigin: `${-over}px 0px`, transform: `scaleX(${seen[i] ? 1 : 0})`, transition: 'transform 1.3s ease' }} />)}
    </g>
  );
}

/** how big the legend is, in letters of `f` */
export const legendSize = (f: number): { w: number; h: number } => ({ w: f * 8, h: f * 3.8 });
/** a bit of each line and its name; `o`: how much of each is there */
export function TwiceLegend({ id, f, at, names = ['Line 1', 'Line 2'], o = [1, 1] }: { id: string; f: number; at: [number, number]; names?: [string, string]; o?: [number, number] }): ReactElement {
  const pad = f * 0.7, row = f * 1.62, sw = f * 2.9, sh = f * 0.72, { w, h } = legendSize(f);
  return (
    <g data-twice-legend transform={`translate(${at[0]} ${at[1]})`} opacity={o[0]}>
      <rect width={w} height={h} rx={f * 0.55} fill="#111b24" stroke="#3b4a56" strokeWidth={f * 0.075} />
      {(['h', 'p'] as const).map((q, i) => { const cy = pad * 0.4 + row * (i + 0.5); return <g key={q} opacity={o[i]}>
        <rect x={pad} y={cy - sh / 2} width={sw} height={sh} rx={sh * 0.18} fill={`url(#${id}${q})`} />{i === 0 && [1, 3, 5, 7].map(d => <circle key={d} cx={pad + (sw * d) / 8} cy={cy} r={sh * 0.2} fill={BOTH.dot.c} />)}
        <text x={pad + sw + f * 0.65} y={cy + f * 0.36} fontSize={f} fontWeight={800} fontFamily="Inter, system-ui, sans-serif" fill="#e2e8f0">{names[i]}</text></g>; })}
    </g>
  );
}

/** a bit of line 1 (`i` 0) or of line 2 beside its words, in a list */
export const TwiceBit = ({ i }: { i: 0 | 1 }): ReactElement => (
  <span aria-hidden="true" className="inline-block shrink-0 w-[1.9em] h-[0.62em] rounded-[0.12em]" style={{ background: `${i ? '' : `radial-gradient(circle, ${BOTH.dot.c} 0 0.12em, transparent 0.15em) 0 0 / 0.475em 100%, `}linear-gradient(180deg, ${(i ? BOTH.plain : BOTH.heart).map(([o, c]) => `${c} ${o * 100}%`).join(', ')})` }} />
);
