"use client";

// (it. 1236) Scatter Plots, grade 8 (8.SP.1–4): two numbers about everyone, a cloud of points, a line through it, a table of two questions. The points are blue, one that lies far
// away warm, the line gold, how far a point misses it lilac, the answer green. The child moves both ends of the line
import type { ReactElement } from 'react';
import { useGlide } from '../grade7/tiGeo';
import { Knob, useGrab } from '../grade7/anGeo';
import { T } from '../grade6/bxGeo';
import { Ball, D_C, Frame, HI_C, LO_C, OK_C, Z_C, cl, fsOf, mixN, soft } from '../grade6/nlGeo';
import { GREY, r1 } from '../grade6/dtGeo';

export type Dot = readonly [x: number, y: number];
/** y = m · x + b */
export type Line = readonly [m: number, b: number];
/** `n`: the points come; `walk`: the way to the first one; `line`: the line, `l`, `r`: its two ends, moved; `off`: how far each point misses it; `px`, `go`: from a number below up to the line, and across; `out`: the one far away is marked; `ring`: the groups; `m`: another cloud; `rise`: one step to the right, and how much up */
export type PlotLook = { n?: number; walk?: number; line?: number; l?: number; r?: number; off?: number; px?: number; go?: number; out?: number; ring?: number; m?: number; rise?: number };
export type Plot = { pts: readonly Dot[]; /** other clouds, as many points as the first */ more?: readonly (readonly Dot[])[]; X: number; Y: number; sx: number; sy: number; names: readonly [string, string]; line?: Line; /** which point lies far away */ out?: number; rings?: readonly (readonly [cx: number, cy: number, rx: number, ry: number])[]; /** lines to choose from, with their letters */ abc?: readonly Line[] };
/** how far the points miss a line, on average */
export const missOf = (pts: readonly Dot[], [m, b]: Line): number => pts.reduce((k, [x, y]) => k + Math.abs(y - m * x - b), 0) / pts.length;
/** the plot's own place: the numbers on its left and under it */
const padOf = (e: Plot, w: number, h: number): { f: number; nf: number; L: number; B: number; T0: number; ux: number; uy: number } => { const f = fsOf(h), nf = cl(f * 0.82, 11.5, 16), L = `${e.Y}`.length * nf * 0.6 + 16, B = nf + 12 + f * 0.95, T0 = f * 1.25; return { f, nf, L, B, T0, ux: (w - L - 14) / e.X, uy: (h - B - T0) / e.Y }; };
export function PlotFig({ e, s, w: room, h, onLine }: { e: Plot; s: PlotLook; w: number; h: number; /** the child moves an end of the line: its height on the left, on the right */ onLine?: (l: number, r: number) => void }): ReactElement {
  const w = Math.min(room, h * 1.75), { f, nf, L, B, T0, ux, uy } = padOf(e, w, h), pts = s.m ? e.more?.[s.m - 1] ?? e.pts : e.pts, X = (v: number): number => L + v * ux, y0 = h - B, Y = (v: number): number => y0 - v * uy, ln: Line = e.line ?? [0, 0], lv = s.l ?? ln[1], rv = s.r ?? ln[0] * e.X + ln[1], moved = s.l !== undefined, N = pts.length;
  const G = useGlide({ n: s.n ?? 0, walk: s.walk ?? 0, line: s.line ?? 0, off: s.off ?? 0, go: s.go ?? 0, out: s.out ?? 0, ring: s.ring ?? 0, rise: s.rise ?? 0, l: lv / e.Y, r: rv / e.Y, px: (s.px ?? 0) / e.X, ...Object.fromEntries(pts.flatMap(([x, y], i) => [[`x${i}`, x / e.X], [`y${i}`, y / e.Y]])) }, moved && onLine ? 220 : 1400) as Record<string, number>, r = cl(h * 0.026, 5, 8.5), at = (x: number): number => mixN(G.l, G.r, x / e.X) * e.Y, g = useGrab(w, onLine && ((x, y) => { const v = cl((y0 - y) / uy, 0, e.Y), q = Math.round(v / (e.sy / 4)) * (e.sy / 4); if (x < L + (w - L) / 2) onLine(q, rv); else onLine(lv, q); })), cut = (x: number): number => cl(at(x), 0, e.Y), [fx, fy] = pts[0], px = G.px * e.X, py = at(px), 
    // (the step to the right and up: where no point lies over it)
    xr = Array.from({ length: Math.round(e.X / e.sx) - 2 }, (_, i) => (i + 1) * e.sx).reduce((u, v) => { const free = (q: number): number => Math.min(40, ...pts.map(([x, y]) => Math.hypot((x - q - e.sx) * ux, (y - ln[0] * (q + e.sx / 2) - ln[1]) * uy))); return free(v) > free(u) + 0.5 ? v : u; }, e.sx);
  // (a line that leaves the plot is cut at its edge)
  const ends = ([m, b]: Line): [number, number, number, number] => { const a = m ? cl(m > 0 ? -b / m : (e.Y - b) / m, 0, e.X) : 0, z = m ? cl(m > 0 ? (e.Y - b) / m : -b / m, 0, e.X) : e.X, xa = m * 0 + b < 0 || b > e.Y ? a : 0, xz = m * e.X + b > e.Y || m * e.X + b < 0 ? z : e.X; return [xa, m * xa + b, xz, m * xz + b]; };
  // (the letters of the lines to choose from: each where it is farthest from the other ones, and off the points)
  const tags = (e.abc ?? []).reduce<[number, number][]>((done, q) => { const [a, b, c, d] = ends(q), spots = [0.95, 0.05, 0.85, 0.15, 0.74, 0.26].map((k): [number, number] => [mixN(X(a), X(c), k), mixN(Y(b), Y(d), k)]), free = (p: [number, number]): number => Math.min(f * 3.4, ...done.map(z => Math.hypot(z[0] - p[0], z[1] - p[1]))) + Math.min(f * 1.1, ...pts.map(z => Math.hypot(X(z[0]) - p[0], Y(z[1]) - p[1]))); return [...done, spots.reduce((u, v) => (free(v) > free(u) + 0.5 ? v : u))]; }, []);
  const now: Line = [((G.r - G.l) * e.Y) / e.X, G.l * e.Y], [xa, ya, xz, yz] = ends(now), t = soft(G.line);
  return <Frame w={w} h={h} label={`a scatter plot, ${e.names[0]} and ${e.names[1]}: ${pts.map(([x, y]) => `(${x}, ${y})`).join(', ')}`} svg={g.svg}>
    <rect x={L} y={T0 - 3} width={w - L - 10} height={y0 - T0 + 3} rx={6} fill="#101821" />
    <g data-wand-skip>{Array.from({ length: Math.round(e.X / e.sx) + 1 }, (_, i) => i * e.sx).map(v => <g key={`x${v}`}>{v > 0 && <line x1={X(v)} x2={X(v)} y1={T0} y2={y0} stroke="#263443" strokeWidth={1.1} />}<T x={X(v)} y={y0 + 6 + nf} f={nf} c="#cbd7e3" t={`${v}`} /></g>)}{Array.from({ length: Math.round(e.Y / e.sy) + 1 }, (_, i) => i * e.sy).map(v => (v ? <g key={`y${v}`}><line x1={L} x2={w - 12} y1={Y(v)} y2={Y(v)} stroke="#263443" strokeWidth={1.1} /><T x={L - 8} y={Y(v) + nf * 0.36} f={nf} c="#cbd7e3" t={`${v}`} a="end" /></g> : null))}</g>
    <path d={`M${L} ${T0 - 3} V${y0} H${w - 10}`} fill="none" stroke={GREY} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /><T x={(L + w) / 2} y={h - f * 0.18} f={f * 0.86} c="#93a4b8" t={e.names[0]} /><T x={L + 1} y={f * 0.8} f={f * 0.86} c="#93a4b8" t={e.names[1]} a="start" />
    {G.ring > 0.01 && e.rings?.map(([cx, cy, rx, ry], i) => <ellipse key={i} cx={X(cx)} cy={Y(cy)} rx={rx * ux} ry={ry * uy} fill={OK_C} fillOpacity={0.1 * G.ring} stroke={OK_C} strokeWidth={2.4} strokeDasharray="6 5" opacity={G.ring} />)}
    {G.walk > 0.01 && <g opacity={cl(G.walk * 4)}><path d={`M${X(fx)} ${y0} V${mixN(y0, Y(fy), soft(cl(G.walk * 2)))}`} stroke={Z_C} strokeWidth={2.6} strokeDasharray="5 5" /><path d={`M${X(fx)} ${Y(fy)} H${mixN(X(fx), L, soft(cl(G.walk * 2 - 1)))}`} stroke={HI_C} strokeWidth={2.6} strokeDasharray="5 5" /></g>}
    {G.off > 0.01 && pts.map(([x, y], i) => { const a = Y(at(x)), b = Y(y); return Math.abs(a - b) < 1 ? null : <line key={i} x1={X(x)} x2={X(x)} y1={b} y2={mixN(b, a, soft(G.off))} stroke={D_C} strokeWidth={3.4} strokeLinecap="round" opacity={0.9} />; })}
    {G.line > 0.01 && <line x1={X(xa)} y1={Y(ya)} x2={mixN(X(xa), X(xz), t)} y2={mixN(Y(ya), Y(yz), t)} stroke={Z_C} strokeWidth={3.6} strokeLinecap="round" />}
    {e.abc?.map((q, i) => { const [a, b, c, d] = ends(q), col = [Z_C, HI_C, D_C][i]; return <g key={i}><line x1={X(a)} y1={Y(b)} x2={X(c)} y2={Y(d)} stroke={col} strokeWidth={3.2} strokeLinecap="round" /></g>; })}
    {G.rise > 0.01 && e.line && <g opacity={cl(G.rise * 3)}><path d={`M${X(xr)} ${Y(at(xr))} H${mixN(X(xr), X(xr + e.sx), soft(cl(G.rise * 2)))}`} stroke={LO_C} strokeWidth={4} strokeLinecap="round" /><path d={`M${X(xr + e.sx)} ${Y(at(xr))} V${mixN(Y(at(xr)), Y(at(xr + e.sx)), soft(cl(G.rise * 2 - 1)))}`} stroke={OK_C} strokeWidth={4} strokeLinecap="round" opacity={cl(G.rise * 2 - 1) > 0.01 ? 1 : 0} /></g>}
    {pts.map((_, i) => { const o = cl(G.n * N * 1.02 - i), far = i === e.out; return o < 0.01 ? null : <g key={i}><Ball x={X(G[`x${i}`] * e.X)} y={Y(G[`y${i}`] * e.Y) - (1 - soft(o)) * 18} r={r} c={far && G.out > 0.5 ? HI_C : LO_C} o={soft(o)} />{far && G.out > 0.01 && <circle cx={X(G[`x${i}`] * e.X)} cy={Y(G[`y${i}`] * e.Y)} r={r + 7} fill="none" stroke={HI_C} strokeWidth={2.6} opacity={G.out} />}</g>; })}
    {e.abc?.map((_, i) => { const [x, y] = tags[i]; return <g key={i}><circle cx={x} cy={y} r={f * 0.72} fill="#101821" stroke={[Z_C, HI_C, D_C][i]} strokeWidth={2.4} /><T x={x} y={y + f * 0.33} f={f * 0.92} c={[Z_C, HI_C, D_C][i]} t={'ABC'[i]} /></g>; })}
    {G.go > 0.01 && <g opacity={cl(G.go * 4)}><path d={`M${X(px)} ${y0} V${mixN(y0, Y(py), soft(cl(G.go * 2)))}`} stroke={OK_C} strokeWidth={3} strokeDasharray="6 5" strokeLinecap="round" /><path d={`M${X(px)} ${Y(py)} H${mixN(X(px), L, soft(cl(G.go * 2 - 1)))}`} stroke={OK_C} strokeWidth={3} strokeDasharray="6 5" strokeLinecap="round" opacity={G.go > 0.5 ? 1 : 0} /><Ball x={X(px)} y={Y(py)} r={r * 1.1} c={OK_C} o={cl(G.go * 4 - 1.4)} /><T x={cl(X(px) + (now[0] < 0 ? 12 : -12), 0, w)} y={Y(cut(px)) - 9} f={f * 1.05} c={OK_C} t={r1(s.l === undefined && e.line ? e.line[0] * (s.px ?? 0) + e.line[1] : py)} a={now[0] < 0 ? 'start' : 'end'} o={cl(G.go * 5 - 4)} /></g>}
    {G.off > 0.01 && <T x={w - 14} y={f * 0.82} f={f * 0.95} c={D_C} t={`on average ${r1(missOf(pts, now))} off`} a="end" o={cl(G.off * 3 - 2)} />}
    {onLine && moved && <><Knob x={X(0)} y={Y(G.l * e.Y)} g={g} /><Knob x={X(e.X)} y={Y(G.r * e.Y)} g={g} /></>}
  </Frame>;
}

// ════════ 2. a table of two questions ════════
/** `n`: the four numbers; `tot`: each row, each column and everyone; `row`: 1, 2: one row shines; `pc`: what share of its row each one is */
export type GridLook = { n?: number; tot?: number; row?: number; pc?: number };
export type Grid = { rows: readonly [string, string]; cols: readonly [string, string]; n: readonly [number, number, number, number]; /** a number that is not known: 0 … 8, along the rows with their sums */ hide?: number };
export function GridFig({ e, s, w, h }: { e: Grid; s: GridLook; w: number; h: number }): ReactElement {
  const G = useGlide({ n: s.n ?? 0, tot: s.tot ?? 0, pc: s.pc ?? 0, r1: s.row === 1 || s.row === 3 ? 1 : 0, r2: s.row === 2 || s.row === 3 ? 1 : 0 }, 1300), f = fsOf(h), fn = f * 0.9, [a, b, c, d] = e.n, V = [[a, b, a + b], [c, d, c + d], [a + c, b + d, a + b + c + d]], left = Math.min(w * 0.32, Math.max(8, ...[...e.rows, 'together'].map(t => t.length)) * fn * 0.56 + 18), cw = Math.min((w - left - 6) / 3, 150), W = left + cw * 3, x0 = (w - W) / 2, rh = Math.min((h - 8) / 4, 58), y0 = (h - rh * 4) / 2;
  return <Frame w={w} h={h} label={`${e.rows[0]}: ${a} ${e.cols[0]}, ${b} ${e.cols[1]}; ${e.rows[1]}: ${c} ${e.cols[0]}, ${d} ${e.cols[1]}`}>
    <rect x={x0} y={y0} width={W} height={rh * 4} rx={10} fill="#101821" stroke="#33455a" strokeWidth={1.6} /><rect x={x0 + 1} y={y0 + 1} width={W - 2} height={rh - 1} rx={9} fill={LO_C} opacity={0.1} />
    {[0, 1].map(i => <rect key={i} x={x0 + 2} y={y0 + rh * (i + 1) + 2} width={W - 4} height={rh - 4} rx={6} fill={Z_C} opacity={0.16 * (i ? G.r2 : G.r1)} />)}
    {[1, 2, 3].map(i => <line key={i} x1={x0 + 1} x2={x0 + W - 1} y1={y0 + rh * i} y2={y0 + rh * i} stroke="#33455a" strokeWidth={i === 3 ? 2.6 : 1.3} />)}{[0, 1, 2].map(i => <line key={i} x1={x0 + left + cw * i} x2={x0 + left + cw * i} y1={y0 + 1} y2={y0 + rh * 4 - 1} stroke="#33455a" strokeWidth={i === 2 ? 2.6 : 1.3} />)}
    {[...e.cols, 'together'].map((t, j) => <T key={t} x={x0 + left + cw * (j + 0.5)} y={y0 + rh / 2 + fn * 0.35} f={Math.min(fn, (cw - 8) / (t.length * 0.58))} c={j < 2 ? LO_C : '#93a4b8'} t={t} />)}{[...e.rows, 'together'].map((t, i) => <T key={t} x={x0 + 10} y={y0 + rh * (i + 1.5) + fn * 0.35} f={Math.min(fn, (left - 16) / (t.length * 0.56))} c={i < 2 ? HI_C : '#93a4b8'} t={t} a="start" />)}
    {V.map((row, i) => row.map((v, j) => { const k = i * 3 + j, sum = i === 2 || j === 2, o = sum ? G.tot : cl(G.n * 4.1 - (i * 2 + j)), un = e.hide === k, lit = i < 2 ? (i ? G.r2 : G.r1) : 0, pc = i < 2 && j < 2 ? G.pc * Math.max(lit, s.row === undefined ? 1 : 0) : 0, y = y0 + rh * (i + 1.5), x = x0 + left + cw * (j + 0.5); return <g key={k}><T x={x} y={y + f * 0.38 - (pc > 0 ? rh * 0.2 * soft(pc) : 0)} f={f * mixN(1.15, 0.95, pc)} c={un ? Z_C : sum ? '#dbe4ee' : '#ffffff'} t={un ? '?' : `${v}`} o={o} />{pc > 0.01 && <T x={x} y={y + f * 0.38 + rh * 0.26} f={f} c={OK_C} t={`${Math.round((v / row[2]) * 100)}%`} o={pc} />}</g>; }))}
  </Frame>;
}
