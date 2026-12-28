// (it. 1144) Flat Shapes, grade 6 (6.G.1): the shapes with whole sides and a whole height, and their figure — its outline, its letters, the way round it, the
// piece that moves and makes a rectangle of it, the little squares inside. The figure only follows the story's parts: g outline, s letters, t the way
// round, m the piece that moves, q the squares
import type { ReactElement } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { cl, ease } from '../../math/num';
import { remK } from '../../math/remK';

export const SH_TABS = ['Rectangle', 'Parallelogram', 'Triangle', 'Trapezoid', 'Circle'] as const;
export const SH_COL = ['#60a5fa', '#4ade80', '#facc15', '#f472b6', '#fb923c'];
export const L = { a: '#ffe066', b: '#46e08a', h: '#c3a8ff', c: '#ffa552', B: '#ffa552', r: '#46e08a' } as Record<string, string>;
/** `d`: how far the top left corner stands from the bottom left one */
export type ShEx = { k: number; v: Record<string, number>; d: number };
const LEAN = [[3, 4, 5], [6, 8, 10], [4, 3, 5], [5, 12, 13], [8, 6, 10]], TRI = [[6, 4, 3, 5, 5], [14, 12, 5, 13, 15], [21, 8, 6, 10, 17], [9, 12, 0, 15, 12], [4, 3, 0, 5, 3], [8, 6, 0, 10, 6], [12, 8, 6, 10, 10], [10, 12, 5, 13, 13], [16, 6, 8, 10, 10]];
/** one of them: a whole height, whole sides. `lv` 0: small ones, easy to count */
export const makeSh = (g: Rng, k: number, lv = 1): ShEx => {
  const lean = LEAN[lv ? g.int(0, 4) : g.pick([0, 2])];
  if (k === 0) { const a = g.int(4, lv ? 11 : 8); return { k, v: { a, b: g.int(0, 4) === 0 ? a : g.int(2, Math.min(lv ? 10 : 5, a - 1)) }, d: 0 }; }
  if (k === 1) { const [d, h, b] = lean; return { k, v: { a: d + g.int(2, 6), b, h }, d }; }
  if (k === 2) { const [c, h, d, a, b] = TRI[lv ? g.int(0, 8) : g.pick([0, 4, 5, 8])]; return { k, v: { a, b, c, h }, d }; }
  if (k === 3) { const [d, h, l] = lean, b = g.int(3, 8); return { k, v: { B: b + 2 * d, b, h, l }, d }; }
  return { k, v: { r: g.int(2, lv ? 9 : 5) }, d: 0 };
};
export const shExamples = (seed: number): ShEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 6101 + 5); return SH_TABS.map((_, k) => makeSh(g, k)); };
export const f2 = (x: number) => String(Math.round(x * 100) / 100);
export type ShText = { sides: string; round: string; inside: string; ans: string; rule: string };
export const shText = ({ k, v }: ShEx): ShText => (k === 0 ? { sides: `a = ${v.a}, b = ${v.b}`, round: `2 · (${v.a} + ${v.b}) = ${2 * (v.a + v.b)}`, inside: `${v.b} rows of ${v.a} squares`, ans: `${v.a} · ${v.b} = ${v.a * v.b}`, rule: 'a · b' }
  : k === 1 ? { sides: `a = ${v.a}, b = ${v.b}, h = ${v.h}`, round: `2 · (${v.a} + ${v.b}) = ${2 * (v.a + v.b)}`, inside: `a rectangle ${v.a} by ${v.h}`, ans: `${v.a} · ${v.h} = ${v.a * v.h}`, rule: 'a · h' }
  : k === 2 ? { sides: `a = ${v.a}, b = ${v.b}, c = ${v.c}, h = ${v.h}`, round: `${v.a} + ${v.b} + ${v.c} = ${v.a + v.b + v.c}`, inside: `half of ${v.c} · ${v.h} = ${v.c * v.h}`, ans: `${v.c} · ${v.h} ÷ 2 = ${(v.c * v.h) / 2}`, rule: 'c · h ÷ 2' }
  : k === 3 ? { sides: `B = ${v.B}, b = ${v.b}, h = ${v.h}`, round: `${v.B} + ${v.b} + 2 · ${v.l} = ${v.B + v.b + 2 * v.l}`, inside: `half of (${v.B} + ${v.b}) · ${v.h} = ${(v.B + v.b) * v.h}`, ans: `(${v.B} + ${v.b}) · ${v.h} ÷ 2 = ${((v.B + v.b) * v.h) / 2}`, rule: '(B + b) · h ÷ 2' }
  : { sides: `r = ${v.r}`, round: `2 · 3.14 · ${v.r} ≈ ${f2(6.28 * v.r)}`, inside: `half the way around, ${f2(3.14 * v.r)}, by r`, ans: `3.14 · ${v.r}² ≈ ${f2(3.14 * v.r * v.r)}`, rule: 'π · r²' });
export const SH_REST = ['g', 's', 't', 'm', 'q'];

type Q = [number, number];
const pt = (p: Q[]) => p.map(q => q.map(x => x.toFixed(2)).join(',')).join(' ');
/** `room`: keep the place for what moves (a twin, a circle's slices); without it the shape is as big as it can be */
export function ShapeFig({ e, p, w, h, id = 'shf', room = true }: { e: ShEx; p: Record<string, number>; w: number; h: number; id?: string; room?: boolean }): ReactElement {
  const { k, v, d } = e, P = (n: string) => cl(p[n] ?? 0), m = ease(P('m')), q = P('q'), g = P('g'), s = P('s'), t = P('t'), H = v.h ?? v.b, r = v.r ?? 0, fs = Math.max(12.5, Math.min(19 * remK(), h * 0.062));
  // what it is made of, in units, y up: its corners, the piece that moves, the rectangle it makes
  const C: Q[] = k === 0 ? [[0, 0], [v.a, 0], [v.a, v.b], [0, v.b]] : k === 1 ? [[0, 0], [v.a, 0], [v.a + d, H], [d, H]] : k === 2 ? [[0, 0], [v.c, 0], [d, H]] : k === 3 ? [[0, 0], [v.B, 0], [v.B - d, H], [d, H]] : [];
  const wide = k === 0 ? v.a : k === 1 ? v.a + d : k === 2 ? v.c + (room ? d : 0) : k === 3 ? v.B + (room ? v.b + d : 0) : 2 * r + (room ? Math.PI * r + 1.2 * r : 0), tall = k === 4 ? 2 * r : H, pad = fs * 2.7;
  // (a triangle's left side is steep: its letter needs room before the height's measuring line — `ex` further left)
  const half = (n: string) => (String(v[n]).length + 4) * 0.3 * fs, off = (n: string, nx: number, ny: number) => half(n) * Math.abs(nx) + fs * (0.42 * Math.abs(ny) + 0.6), size = (more: number) => Math.min((w - 2 * fs * (k === 4 ? 2 : 4.1) - more) / wide, (h - 2 * pad) / tall);
  const len = Math.hypot(d, H), need = k === 2 ? off('b', H / len, d / len) * (H / len) + half('b') - fs * 0.6 : 0, ex = k === 2 ? Math.max(0, need - (d * size(need)) / 2) : 0, u = size(ex);
  const x0 = (w - wide * u + ex) / 2, y0 = (h + tall * u) / 2, S = ([x, y]: Q): Q => [x0 + x * u, y0 - y * u], line = { fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }, lw = Math.max(2.6, fs * 0.2), col = SH_COL[k];
  // (while a twin turns over the shape, no words in its way)
  const hush = k > 1 && k < 4 ? cl(1 - 5 * Math.min(m, 1 - m)) : 1;
  // (a side's letter stands off it along its own normal, by half the word's box: never on the line, however it leans)
  const letter = (n: string, a: Q, b: Q, out: Q, val = v[n], on = s) => { const A = S(a), B = S(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx0 = (B[1] - A[1]) / l, ny0 = (A[0] - B[0]) / l, sg = nx0 * out[0] - ny0 * out[1] < 0 ? -1 : 1, nx = nx0 * sg, ny = ny0 * sg, far = off(n, nx, ny); return <g key={n} opacity={on}><line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={L[n]} strokeWidth={lw * 1.15} strokeLinecap="round" /><text x={(A[0] + B[0]) / 2 + nx * far} y={(A[1] + B[1]) / 2 + ny * far + fs * 0.36} textAnchor="middle" fontSize={fs} fontWeight={800} fill={L[n]} opacity={hush}>{n} = {val}</text></g>; };
  const cells = (x: number, y: number, cw: number, ch: number, on: number) => { const all = cw * ch, n = Math.round(all * on), out: ReactElement[] = []; if (!n) return null; for (let i = 0; i < n; i++) { const [X, Y] = S([x + (i % cw), y + Math.floor(i / cw) + 1]); out.push(<rect key={i} x={X + 0.6} y={Y + 0.6} width={Math.max(0.5, u - 1.2)} height={Math.max(0.5, u - 1.2)} rx={Math.min(3, u * 0.12)} fill={col} opacity={0.34} />); } return <g>{out}</g>; };
  // (the way round: a gold line that runs along the edge and fades at its end)
  const round = (d0: string) => t > 0 && t < 1 && <path d={d0} {...line} stroke="#fff3c9" strokeWidth={lw * 1.9} pathLength={1} strokeDasharray={`${t} 1`} opacity={t > 0.92 ? (1 - t) / 0.08 : 1} />;
  const path = `M${pt(C.map(S)).replace(/ /g, 'L')}Z`, fill = `color-mix(in srgb, ${col} 20%, transparent)`;
  if (k === 4) {
    // cut in 16 slices like a pizza; every other one turned over, they stand in a row: nearly a rectangle, half the way round long and r high
    const N = 16, th = (2 * Math.PI) / N, O = S([r, r]), at = S([2 * r + 1.2 * r, r]), R = r * u, step = (Math.PI * r * u) / (N / 2) / 2;
    return (
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" role="img" aria-label={`a circle, r = ${r}`} style={{ display: 'block', fontFamily: 'Inter, system-ui, sans-serif' }}>
        <g opacity={g}>
          {m < 1 && <circle cx={O[0]} cy={O[1]} r={R} fill={fill} stroke={col} strokeWidth={lw} opacity={1} />}
          {m >= 1 && <circle cx={O[0]} cy={O[1]} r={R} fill="none" stroke={col} strokeWidth={lw} strokeDasharray="6 7" opacity={0.7} />}
          {m > 0 && Array.from({ length: N }, (_, i) => { const e0 = cl(m * 1.6 - (i / N) * 0.6), a = i * th + th / 2, up = i % 2 === 0, cx = O[0] + (at[0] + step * (i + 0.5) - O[0]) * e0, cy = O[1] + ((up ? O[1] + R / 2 : O[1] - R / 2) - O[1]) * e0, turn = -a * (1 - e0) + (up ? -Math.PI / 2 : Math.PI / 2) * e0; return <path key={i} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${((turn * 180) / Math.PI).toFixed(1)})`} d={`M0 0L${(R * Math.cos(-th / 2)).toFixed(1)} ${(R * Math.sin(-th / 2)).toFixed(1)}A${R} ${R} 0 0 1 ${(R * Math.cos(th / 2)).toFixed(1)} ${(R * Math.sin(th / 2)).toFixed(1)}Z`} fill={up ? `color-mix(in srgb, ${col} 55%, #10161e)` : `color-mix(in srgb, ${col} 32%, #10161e)`} stroke={col} strokeWidth={1.2} strokeLinejoin="round" />; })}
          {round(`M${O[0] + R} ${O[1]}A${R} ${R} 0 1 0 ${O[0] - R} ${O[1]}A${R} ${R} 0 1 0 ${O[0] + R} ${O[1]}`)}
        </g>
        {/* (r under the circle's own middle line: outside it, clear of its edge) */}
        <g opacity={s}><line x1={O[0]} y1={O[1]} x2={O[0] + R} y2={O[1]} stroke={L.r} strokeWidth={lw * 1.15} strokeLinecap="round" /><circle cx={O[0]} cy={O[1]} r={lw * 1.3} fill={L.r} /><text x={O[0]} y={O[1] + R + fs * 1.5} textAnchor="middle" fontSize={fs} fontWeight={800} fill={L.r}>r = {r}</text></g>
        {m > 0.84 && <g opacity={cl(m * 6 - 5)}><text x={at[0] + step * N * 0.5} y={O[1] + R / 2 + fs * 1.5} textAnchor="middle" fontSize={fs} fontWeight={800} fill="#fff3c9">{f2(3.14 * r)}</text><text x={at[0] + step * (N + 0.6) + fs * 0.6} y={O[1] + fs * 0.35} fontSize={fs} fontWeight={800} fill={L.r}>r</text></g>}
      </svg>
    );
  }
  // the piece that moves: a parallelogram's left corner goes over to the right; a triangle and a trapezoid get a twin, turned half a turn about a side's middle
  const twin = (about: Q): ReactElement | null => { if (m <= 0) return null; const [X, Y] = S(about); return <g transform={`rotate(${(180 * m).toFixed(1)} ${X.toFixed(1)} ${Y.toFixed(1)})`} opacity={cl(m * 4)}><path d={path} fill={`color-mix(in srgb, ${col} 12%, transparent)`} stroke={col} strokeWidth={lw * 0.8} strokeDasharray="7 7" strokeLinejoin="round" /></g>; };
  const mid = (a: Q, b: Q): Q => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" role="img" aria-label={`a ${SH_TABS[k].toLowerCase()}, ${shText(e).sides}`} style={{ display: 'block', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <defs><clipPath id={`${id}c`}><path d={path} /></clipPath></defs>
      <g opacity={g}>
        {k === 1 && m > 0 ? <>
          <path d={`M${pt([[d, 0], [v.a, 0], [v.a + d, H], [d, H]].map(c => S(c as Q))).replace(/ /g, 'L')}Z`} fill={fill} />
          <path d={`M${pt([[0, 0], [d, 0], [d, H]].map(c => S([c[0] + v.a * m, c[1]]))).replace(/ /g, 'L')}Z`} fill={`color-mix(in srgb, ${col} 42%, #10161e)`} stroke={col} strokeWidth={lw} strokeLinejoin="round" />
          <path d={path} {...line} stroke={col} strokeWidth={lw} strokeDasharray={m >= 1 ? '7 7' : undefined} opacity={m >= 1 ? 0.6 : 1} />
          {m >= 1 && <path d={`M${pt([[d, 0], [v.a + d, 0], [v.a + d, H], [d, H]].map(c => S(c as Q))).replace(/ /g, 'L')}Z`} {...line} stroke={col} strokeWidth={lw} />}
        </> : <path d={path} fill={fill} stroke={col} strokeWidth={lw} strokeLinejoin="round" />}
        {k === 2 && twin(mid(C[1], C[2]))}{k === 3 && twin(mid(C[1], C[2]))}
        {k === 0 && cells(0, 0, v.a, v.b, q)}{k === 1 && cells(d, 0, v.a, H, q)}
        {k > 1 && q > 0 && <g clipPath={`url(#${id}c)`}>{cells(0, 0, k === 2 ? v.c : v.B, H, q)}</g>}
        {round(path)}
      </g>
      {k === 0 && <>{letter('a', C[0], C[1], [0, -1])}{letter('b', C[1], C[2], [1, 0])}</>}
      {k === 1 && <>{letter('a', C[0], C[1], [0, -1])}{m <= 0 && letter('b', C[1], C[2], [1, 0], v.b)}{letter('h', [d, 0], [d, H], [0, 0], undefined, 0)}</>}
      {k === 2 && <>{letter('c', C[0], C[1], [0, -1])}{m <= 0 && <>{letter('a', C[1], C[2], [1, 0.2])}{letter('b', C[0], C[2], [-1, 0.2])}</>}</>}
      {k === 3 && <>{letter('B', C[0], C[1], [0, -1])}{letter('b', C[2], C[3], [0, 1])}</>}
      {/* (the height: dashed inside, its own measuring line at the left) */}
      {k > 0 && (() => { const top = k === 2 ? d : d, A = S([top, 0]), B = S([top, H]), X = S([0, 0])[0] - fs * 1.1 - ex; return <g opacity={s}><line x1={A[0]} y1={A[1]} x2={B[0]} y2={B[1]} stroke={L.h} strokeWidth={lw} strokeDasharray="7 7" /><path d={`M${X - 4} ${A[1]}h8M${X - 4} ${B[1]}h8M${X} ${A[1]}V${B[1]}`} stroke={L.h} strokeWidth={lw * 0.6} fill="none" /><text x={X} y={B[1] - fs * 0.6} textAnchor="middle" fontSize={fs} fontWeight={800} fill={L.h} opacity={hush}>h = {H}</text></g>; })()}
    </svg>
  );
}
