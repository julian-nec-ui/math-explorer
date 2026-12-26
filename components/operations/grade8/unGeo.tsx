"use client";

// (it. 1029, Julian: "two intervals on the same line, and the part they share lights up") Union & intersection — grade 8,
// Algebra. Two glass tubes over one line of numbers, each on its own shelf, with its name; what they share falls down onto
// the line as a beam of light and becomes A ∩ B; both together melt into A ∪ B. A plumb line tries a number: is it in A, in
// B? All drawn from `p` (0 … 1), so the voice brings each part at its word; at rest every end is dragged, or tapped to put
// it in or take it out, and the plumb line is moved
import { remK } from '../../math/remK';
import { BIG } from '../../testing/picFit';
import { useEffect, useId, useRef, type KeyboardEvent, type PointerEvent, type ReactElement } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { has, ivText, num, type Iv } from './ivGeo';

export type Pt = { pt: number };
export type Cap = Iv | Pt | null;
const INF = Infinity;
const lo = (v: Iv) => v.a ?? -INF, hi = (v: Iv) => v.b ?? INF;
const mk = (a: number, b: number, li: boolean, ri: boolean): Iv => ({ a: a === -INF ? null : a, b: b === INF ? null : b, li: a === -INF ? false : li, ri: b === INF ? false : ri });
/** what both have: a piece, one single number, or nothing */
export const inter = (A: Iv, B: Iv): Cap => {
  const a = Math.max(lo(A), lo(B)), b = Math.min(hi(A), hi(B));
  const li = (lo(A) < a || A.li) && (lo(B) < a || B.li), ri = (hi(A) > b || A.ri) && (hi(B) > b || B.ri);
  return a < b ? mk(a, b, li, ri) : a === b && li && ri ? { pt: a } : null;
};
/** all that is in one or in the other: one piece, or two with a gap (or a hole) between them */
export const union = (A: Iv, B: Iv): Iv[] => {
  const [P, Q] = lo(A) < lo(B) || (lo(A) === lo(B) && (A.li || !B.li)) ? [A, B] : [B, A];
  if (hi(P) < lo(Q) || (hi(P) === lo(Q) && !P.ri && !Q.li)) return [P, Q];
  const a = Math.min(lo(P), lo(Q)), b = Math.max(hi(P), hi(Q));
  return [mk(a, b, (lo(P) === a && P.li) || (lo(Q) === a && Q.li), (hi(P) === b && P.ri) || (hi(Q) === b && Q.ri))];
};
export const isPt = (c: Cap): c is Pt => !!c && 'pt' in c;
export const capText = (c: Cap): string => (!c ? '∅' : isPt(c) ? `{${num(c.pt)}}` : ivText(c));
export const cupText = (u: Iv[]): string => (u.length === 1 && u[0].a === null && u[0].b === null ? 'ℝ' : u.map(ivText).join(' ∪ '));

export const UN_TABS = ['Overlap', 'Inside', 'Touching', 'Apart', 'Infinite'] as const;
export const UN_COL = ['#38bdf8', '#a78bfa', '#fb923c', '#fb7185', '#4ade80'];
export const A_COL = '#38bdf8', B_COL = '#f472b6', CAP_COL = '#fbbf24', CUP_COL = '#4ade80';
/** how the two stand to each other: the tab */
export const relOf = (A: Iv, B: Iv): 0 | 1 | 2 | 3 | 4 => {
  if ([A.a, A.b, B.a, B.b].some(v => v === null)) return 4;
  const a = Math.max(lo(A), lo(B)), b = Math.min(hi(A), hi(B));
  if (a > b) return 3;
  if (a === b) return 2;
  return (lo(A) <= lo(B) && hi(A) >= hi(B)) || (lo(B) <= lo(A) && hi(B) >= hi(A)) ? 1 : 0;
};
export type UnEx = { A: Iv; B: Iv; lo: number; hi: number; x: number };
/** the numbers shown: both intervals and a little more (`w` of them at least) */
export const spanOf = (A: Iv, B: Iv, room = 1): [number, number] => { const E = [A.a, A.b, B.a, B.b].filter((v): v is number => v !== null), far = (n: boolean) => (n ? 3 : room); return [Math.min(...E) - far(A.a === null || B.a === null), Math.max(...E) + far(A.b === null || B.b === null)]; };
/** two intervals of the relation `t`; small numbers first (`lv`) */
export const pairOf = (g: Rng, t: number, lv = 1): [Iv, Iv] => {
  const on = () => g.int(0, 1) === 1, s = lv === 0 ? g.int(0, 4) : g.int(-9, 6);
  const iv = (a: number, b: number): Iv => ({ a, b, li: on(), ri: on() });
  const swap = (P: Iv, Q: Iv): [Iv, Iv] => (on() ? [P, Q] : [Q, P]);
  if (t === 0) { const p = g.int(1, 3), q = g.int(2, 4), r = g.int(1, 3); return swap(iv(s, s + p + q), iv(s + p, s + p + q + r)); }
  if (t === 1) { const p = g.int(1, 3), q = g.int(2, 3), r = g.int(1, 3); return swap(iv(s, s + p + q + r), iv(s + p, s + p + q)); }
  if (t === 2) { const p = g.int(2, 4), q = g.int(2, 4); return swap(iv(s, s + p), iv(s + p, s + p + q)); }
  if (t === 3) { const p = g.int(2, 3), q = g.int(1, 2), r = g.int(2, 3); return swap(iv(s, s + p), iv(s + p + q, s + p + q + r)); }
  const m = s, n = s + g.int(2, 5), k = g.int(0, 3), R = (a: number): Iv => ({ a, b: null, li: on(), ri: false }), L = (b: number): Iv => ({ a: null, b, li: false, ri: on() });
  return k === 0 ? swap(L(n), R(m)) : k === 1 ? swap(R(m), R(n)) : k === 2 ? swap(L(m), L(n)) : swap(R(m + 1), iv(m, n + 1));
};
/** a number to try: in both if there is one, not whole when it can be */
export const tryOf = (A: Iv, B: Iv): number => { const c = inter(A, B), v = isPt(c) ? c.pt : c ?? A; if (typeof v === 'number') return v; return v.a !== null && v.b !== null ? (v.a + v.b) / 2 - ((v.a + v.b) % 2 ? 0 : v.b - v.a > 2 ? 0.5 : 0) : v.a !== null ? v.a + 1.5 : v.b !== null ? v.b - 1.5 : 0; };
/** a number in one of them only, if there is one */
export const oneOf = (A: Iv, B: Iv): number => {
  const [l, h] = spanOf(A, B), runs: number[][] = [];
  let now: number[] | null = null;
  for (let x = l; x <= h; x += 0.5) { if (has(A, x) !== has(B, x) && [x - 0.25, x + 0.25].every(q => has(A, q) !== has(B, q))) { if (!now) runs.push(now = []); now.push(x); } else now = null; }
  // (in the middle of the longest stretch: clear of the ends)
  const best = runs.sort((a, b) => b.length - a.length)[0];
  return best ? best[Math.floor((best.length - 1) / 2)] : tryOf(A, B);
};
export const viewUn = (A: Iv, B: Iv): UnEx => { const [l, h] = spanOf(A, B); return { A, B, lo: l, hi: h, x: tryOf(A, B) }; };
export const unExamples = (seed: number): UnEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 7307 + 5); return [0, 1, 2, 3, 4].map(t => viewUn(...pairOf(g, t))); };

export type UnP = Record<string, number>;
/** everything of the two intervals there; `cap` / `cup`: what is under them is added by the board */
export const UN_ALL: UnP = { A: 1, B: 1 };
const cl = (x: number) => Math.max(0, Math.min(1, x));
const back = (x: number) => { const t = cl(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
export type UnKey = 'Aa' | 'Ab' | 'Ba' | 'Bb' | 'x';

export function UnLine({ ex, p = UN_ALL, w, h, still = true, onSet, onFlip, hide }: { ex: UnEx; p?: UnP; w: number; h: number; still?: boolean; onSet?: (k: UnKey, v: number) => void; onFlip?: (k: UnKey) => void; hide?: boolean }): ReactElement {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), svg = useRef<SVGSVGElement>(null);
  const { A, B } = ex, at = (k: string) => cl(p[k] ?? 0);
  const pad = Math.max(24, w * 0.055), u = (w - 2 * pad) / (ex.hi - ex.lo), X = (v: number) => pad + (v - ex.lo) * u;
  const L = (v: number | null) => (v === null ? 6 : X(v)), Rr = (v: number | null) => (v === null ? w - 6 : X(v));
  const tr = Math.max(6.5, Math.min(19, h * 0.036, u * 0.42)), br = tr * 1.4;
  const wide = Math.max(num(ex.lo).length, num(ex.hi).length), fs = Math.max(11, Math.min(24 * remK(), h * 0.056, (u - 3) / (wide * 0.6))), nf = Math.max(12, Math.min(26 * remK(), h * 0.06));
  const chipF = Math.max(15, Math.min(46 * remK(), h * 0.095, w * 0.066)), chipH = chipF * 1.62, chipY = Math.max(4, h * 0.02);
  const yR = h - fs * 1.9 - br - Math.max(4, h * 0.02), tagY = chipY + chipH + nf * 1.05, top = tagY + nf * 1.2, laneH = (yR - br * 1.6 - top) / 2, yA = top + nf * 0.35 + br * 0.9, yB = yA + laneH;
  const mono = { fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 800 } as const, halo = { paintOrder: 'stroke', stroke: '#0b0f14', strokeLinejoin: 'round' } as const;
  const cap = inter(A, B), cup = union(A, B), cx0 = isPt(cap) ? X(cap.pt) : cap ? L(cap.a) : 0, cx1 = isPt(cap) ? X(cap.pt) : cap ? Rr(cap.b) : 0;
  const lit = at('cap'), melt = at('cup'), onU = p.op === 1;

  // (a finger on an end or on the plumb line moves it, not the page: touch-action is not heeded inside an svg)
  useEffect(() => {
    const el = svg.current; if (!el || still) return;
    const own = (e: TouchEvent) => { if (e.cancelable && (e.target as Element).closest('[data-iv-grab]')) e.preventDefault(); };
    el.addEventListener('touchstart', own, { passive: false }); el.addEventListener('touchmove', own, { passive: false });
    return () => { el.removeEventListener('touchstart', own); el.removeEventListener('touchmove', own); };
  }, [still]);
  const press = useRef<{ x: number; moved: boolean } | null>(null);
  const valueOf: Record<UnKey, number | null> = { Aa: A.a, Ab: A.b, Ba: B.a, Bb: B.b, x: ex.x };
  const grab = (k: UnKey) => (still || !onSet ? {} : {
    onPointerDown: (e: PointerEvent<SVGElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); press.current = { x: e.clientX, moved: false }; },
    onPointerMove: (e: PointerEvent<SVGElement>) => {
      const d = press.current;
      if (!d || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
      if (!d.moved && Math.abs(e.clientX - d.x) < 6) return;
      d.moved = true;
      const r = svg.current!.getBoundingClientRect(), v = ex.lo + (((e.clientX - r.left) / r.width) * w - pad) / u;
      onSet(k, k === 'x' ? Math.round(v * 2) / 2 : Math.round(v));
    },
    // (only touched, not moved: in ↔ out)
    onPointerUp: () => { const d = press.current; press.current = null; if (d && !d.moved && k !== 'x') onFlip?.(k); },
    onPointerCancel: () => { press.current = null; },
    onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { if (k !== 'x') { e.preventDefault(); onFlip?.(k); } return; } const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); onSet(k, (valueOf[k] ?? 0) + (k === 'x' ? d / 2 : d)); },
    'data-iv-grab': k, tabIndex: 0, role: 'slider', 'aria-valuenow': valueOf[k] ?? undefined, 'aria-label': k === 'x' ? 'the number tried' : `${k[1] === 'a' ? 'left' : 'right'} end of ${k[0]}`, className: 'cursor-grab active:cursor-grabbing outline-none',
  });
  const ball = (x: number, y: number, isIn: boolean, c: string, s: number, key: string, r = br) => (s <= 0.001 ? null : (
    <g key={key} transform={`translate(${x} ${y}) scale(${Math.max(0.01, back(s))})`}>
      {isIn ? <><circle r={r} fill={`url(#${id}${c === A_COL ? 'a' : c === B_COL ? 'b' : c === CAP_COL ? 'c' : 'u'}b)`} stroke={`color-mix(in srgb, ${c} 45%, black)`} strokeWidth={1.4} /><ellipse cx={-r * 0.3} cy={-r * 0.42} rx={r * 0.36} ry={r * 0.2} fill="#fff" opacity={0.75} transform={`rotate(-24 ${-r * 0.3} ${-r * 0.42})`} /></>
        : <><circle r={r * 0.8} fill="#0b0f14" /><circle r={r * 0.8} fill="none" stroke={`color-mix(in srgb, ${c} 42%, black)`} strokeWidth={r * 0.46} /><circle r={r * 0.8} fill="none" stroke={`color-mix(in srgb, ${c} 80%, white)`} strokeWidth={r * 0.32} /></>}
    </g>
  ));
  const tube = (x0: number, x1: number, y: number, g: string, c: string, k: string, o = 1, r = tr) => (x1 - x0 <= 0.5 || o <= 0.01 ? null : (
    <g key={k} opacity={o}>
      <rect x={x0} y={y - r * 1.5} width={x1 - x0} height={r * 3} rx={r * 1.3} fill={c} opacity={0.15} />
      <rect x={x0} y={y - r} width={x1 - x0} height={r * 2} rx={Math.min(r, (x1 - x0) / 2)} fill={`url(#${id}${g}t)`} stroke={`color-mix(in srgb, ${c} 60%, white)`} strokeOpacity={0.6} strokeWidth={1} />
      <rect x={x0 + r * 0.7} y={y - r * 0.68} width={Math.max(0, x1 - x0 - r * 1.4)} height={r * 0.42} rx={r * 0.21} fill="#fff" opacity={0.5} />
    </g>
  ));
  // (no end on a side: chevrons running that way)
  const run = (y: number, d: 1 | -1, k: string) => [0, 1, 2].map(i => { const x = (d > 0 ? w - 12 : 12) - d * i * tr * 1.4; return <path key={`${k}${i}`} className="iv-run" style={{ animationDelay: `${(2 - i) * 0.18}s` }} d={`M${x - d * tr * 0.4} ${y - tr * 0.5} L${x + d * tr * 0.2} ${y} L${x - d * tr * 0.4} ${y + tr * 0.5}`} fill="none" stroke="#fff" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />; });
  const lane = (v: Iv, y: number, n: 'A' | 'B', c: string) => {
    const f = at(n), x0 = L(v.a), x1 = Rr(v.b), g = n === 'A' ? 'a' : 'b', t0 = v.a === null ? x1 - (x1 - x0) * cl(f * 1.25 - 0.12) : x0, t1 = v.a === null ? x1 : x0 + (x1 - x0) * cl(f * 1.25 - 0.12);
    if (f <= 0) return null;
    return <g data-un-lane={n} opacity={hide && !f ? 0 : 1}>
      {tube(t0, t1, y, g, c, n)}
      {v.a === null && f > 0.98 && run(y, -1, `${n}l`)}{v.b === null && f > 0.98 && run(y, 1, `${n}r`)}
      {v.a !== null && ball(x0, y, v.li, c, cl(f * 4), `${n}a`)}{v.b !== null && ball(x1, y, v.ri, c, cl(f * 4 - 2.8), `${n}b`)}
    </g>;
  };
  // (its name over it — written over the plumb line, so it can be read)
  const nameOf = (v: Iv, y: number, n: 'A' | 'B', c: string) => {
    const x0 = L(v.a), x1 = Rr(v.b), name = `${n} = ${ivText(v)}`, tw = name.length * nf * 0.56, clamp = (q: number) => Math.max(tw / 2 + 4, Math.min(w - tw / 2 - 4, q));
    // (it. 1034: "A = (2, 7]" ran into "x = 5.5" and the plumb line: a number tried moves the name to the side of it)
    let cx = clamp((Math.max(0, x0) + Math.min(w, x1)) / 2);
    if (plumb > 0 && BIG() && Math.abs(cx - xx) < tw / 2 + 8) { // (the phone stays as it was)
      const ok = (q: number) => q >= tw / 2 + 4 && q <= w - tw / 2 - 4, r = xx + tw / 2 + 12, l = xx - tw / 2 - 12;
      cx = [r, l].filter(ok).sort((p, q) => Math.abs(p - cx) - Math.abs(q - cx))[0] ?? cx;
    }
    return at(n) <= 0 ? null : <text x={cx} y={y - br - nf * 0.42} textAnchor="middle" fontSize={nf} fill={`color-mix(in srgb, ${c} 65%, white)`} opacity={cl(at(n) * 3 - 1.6)} style={{ ...mono, ...halo, strokeWidth: 6 }}>{name}</text>;
  };
  // (a thin line from an end down to its number)
  const fall = (v: number | null, y: number, c: string, k: string) => (v === null ? null : <line key={k} x1={X(v)} x2={X(v)} y1={y + br} y2={yR - 5} stroke={c} strokeOpacity={0.4} strokeWidth={1.4} strokeDasharray="3 5" opacity={at(k[0])} />);
  const inU = (v: number) => cup.some(q => has(q, v)), inC = (v: number) => (isPt(cap) ? cap.pt === v : !!cap && has(cap, v));
  const result = !onU ? `A ∩ B = ${capText(cap)}` : `A ∪ B = ${cupText(cup)}`, chip = at('chip'), rc = onU ? CUP_COL : CAP_COL, cf = Math.min(chipF, (w - 24) / (result.length * 0.6 + 1.1)), chipW = result.length * cf * 0.6 + cf * 1.1;
  const E = [A.a, A.b, B.a, B.b].filter((v): v is number => v !== null), lw = (v: number) => num(v).length * fs * 0.6, shown = new Set<number>(E);
  [...Array(ex.hi - ex.lo + 1)].map((_, i) => ex.lo + i).sort((m, n) => Math.abs(m % 2) - Math.abs(n % 2) || m - n).forEach(v => { if ([...shown].every(s => s === v || Math.abs(X(s) - X(v)) > (lw(s) + lw(v)) / 2 + 2.5)) shown.add(v); });
  const inA = has(A, ex.x), inB = has(B, ex.x), okX = onU ? inA || inB : inA && inB, plumb = at('x'), vx = at('vx'), xx = X(ex.x);
  const tag = (y: number, ok: boolean, v: number, k: string) => (v <= 0.01 ? null : <g key={k} transform={`translate(${xx} ${y}) scale(${back(v)})`}><circle r={tr * 1.15} fill={ok ? '#4ade80' : '#f87171'} stroke="#0b0f14" strokeWidth={2} /><path d={ok ? `M${-tr * 0.48} 0 L${-tr * 0.12} ${tr * 0.4} L${tr * 0.52} ${-tr * 0.42}` : `M${-tr * 0.4} ${-tr * 0.4} L${tr * 0.4} ${tr * 0.4} M${tr * 0.4} ${-tr * 0.4} L${-tr * 0.4} ${tr * 0.4}`} fill="none" stroke="#07131c" strokeWidth={tr * 0.32} strokeLinecap="round" strokeLinejoin="round" /></g>);
  const xt = `x = ${num(ex.x)}`, xw = xt.length * nf * 0.56;
  const ghost = (x: number, y: number, s: string, on = true) => (on ? <text x={x} y={y} textAnchor="middle" fontSize={fs} fill="transparent" aria-hidden="true" style={mono}>{s}</text> : null);
  const defs = ([['a', A_COL], ['b', B_COL], ['c', CAP_COL], ['u', CUP_COL]] as const).flatMap(([k, c]) => [
    <linearGradient key={`${k}t`} id={`${id}${k}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`color-mix(in srgb, ${c} 55%, white)`} /><stop offset=".34" stopColor={c} /><stop offset="1" stopColor={`color-mix(in srgb, ${c} 48%, black)`} /></linearGradient>,
    <radialGradient key={`${k}b`} id={`${id}${k}b`} cx=".36" cy=".3" r=".8"><stop offset="0" stopColor={`color-mix(in srgb, ${c} 45%, white)`} /><stop offset=".45" stopColor={c} /><stop offset="1" stopColor={`color-mix(in srgb, ${c} 42%, black)`} /></radialGradient>]);
  const beam = lit * (1 - melt), by = yR - (yR - yA) * 1;
  return (
    <svg ref={svg} data-un-line viewBox={`0 0 ${w} ${h}`} className="block w-full h-full select-none overflow-visible" role="img" aria-label={`A = ${ivText(A)}, B = ${ivText(B)}${chip > 0 && !hide ? `, ${result}` : ''}`}>
      <defs>{defs}
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9" /><stop offset=".45" stopColor="#94a3b8" /><stop offset="1" stopColor="#334155" /></linearGradient>
        <linearGradient id={`${id}m`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={CAP_COL} stopOpacity=".1" /><stop offset=".5" stopColor="#fde68a" stopOpacity=".4" /><stop offset="1" stopColor={CAP_COL} stopOpacity=".62" /></linearGradient>
      </defs>
      {/* the line of numbers */}
      <rect x={10} y={yR + 6} width={w - 20} height={5} rx={2.5} fill="#000" opacity={0.45} />
      <rect x={10} y={yR - 3.5} width={w - 20} height={7} rx={3.5} fill={`url(#${id}r)`} />
      {([1, -1] as const).map(d => { const x = d > 0 ? w - 3 : 3; return <polygon key={d} points={`${x},${yR} ${x - d * 15},${yR - 9} ${x - d * 11},${yR} ${x - d * 15},${yR + 9}`} fill="#cbd5e1" stroke="#475569" strokeWidth={0.8} />; })}
      {[fall(A.a, yA, A_COL, 'Aa'), fall(A.b, yA, A_COL, 'Ab'), fall(B.a, yB, B_COL, 'Ba'), fall(B.b, yB, B_COL, 'Bb')]}
      {/* what they share: a beam of light down to the line */}
      {beam > 0.001 && cap && <rect x={isPt(cap) ? cx0 - 5 : cx0} y={by} width={isPt(cap) ? 10 : cx1 - cx0} height={(yR - by) * cl(beam * 1.6)} fill={`url(#${id}m)`} opacity={0.35 + 0.65 * beam} />}
      {beam > 0.001 && cap && [isPt(cap) ? cx0 - 5 : cx0, isPt(cap) ? cx0 + 5 : cx1].map((x, i) => <line key={i} x1={x} x2={x} y1={by} y2={by + (yR - by) * cl(beam * 1.6)} stroke="#fde68a" strokeOpacity={0.75} strokeWidth={2} />)}
      {/* nothing shared: the gap between them */}
      {!cap && lit > 0 && melt < 1 && (() => { const [P, Q] = lo(A) <= lo(B) && hi(A) <= hi(B) ? [A, B] : [B, A], g0 = Rr(P.b), g1 = L(Q.a), m = (g0 + g1) / 2, half = Math.max(7, (g1 - g0) / 2) * lit; return <g opacity={1 - melt}><rect x={m - half} y={by} width={half * 2} height={yR - by} fill="#94a3b8" opacity={0.13} /><path d={`M${m - half} ${by} V${yR} M${m + half} ${by} V${yR}`} stroke="#94a3b8" strokeWidth={1.6} strokeDasharray="4 5" opacity={0.7} /></g>; })()}
      {/* the two of them */}
      {lane(A, yA, 'A', A_COL)}{lane(B, yB, 'B', B_COL)}
      {/* the result on the line itself */}
      {cap && !isPt(cap) && tube(cx0, cx1, yR, 'c', CAP_COL, 'cap', cl(lit * 2 - 0.9) * (1 - melt))}
      {cup.map((q, i) => { const a = L(q.a), b = Rr(q.b), m = (a + b) / 2, half = ((b - a) / 2) * melt; return tube(m - half, m + half, yR, 'u', CUP_COL, `cup${i}`, cl(melt * 3)); })}
      {/* the numbers */}
      {[...Array(ex.hi - ex.lo + 1)].map((_, i) => {
        const v = ex.lo + i, on = melt > 0.5 ? inU(v) : lit > 0.6 && inC(v), c = melt > 0.5 ? CUP_COL : CAP_COL, e = E.includes(v);
        return <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={yR + (on ? tr + 1 : 4)} y2={yR + br + 4} stroke={on ? `color-mix(in srgb, ${c} 60%, white)` : '#94a3b8'} strokeWidth={v === 0 ? 2.6 : 1.7} />
          {shown.has(v) && <text data-iv-num={v} x={X(v)} y={yR + br + 5 + fs * 0.95} textAnchor="middle" fontSize={fs} fill={on ? `color-mix(in srgb, ${c} 55%, white)` : e ? '#f1f5f9' : '#94a3b8'} style={{ ...mono, ...halo, strokeWidth: 3 }}>{num(v)}</text>}
        </g>;
      })}
      {/* its ends, dropped on the line */}
      {cap && (isPt(cap) ? ball(cx0, yR, true, CAP_COL, cl(lit * 3 - 2) * (1 - melt), 'cp') : [cap.a !== null && ball(cx0, yR, cap.li, CAP_COL, at('kL') * (1 - melt), 'ca'), cap.b !== null && ball(cx1, yR, cap.ri, CAP_COL, at('kR') * (1 - melt), 'cb')])}
      {cup.flatMap((q, i) => [q.a !== null && ball(L(q.a), yR, q.li, CUP_COL, cl(melt * 4 - 3), `ua${i}`), q.b !== null && ball(Rr(q.b), yR, q.ri, CUP_COL, cl(melt * 4 - 3), `ub${i}`)])}
      {/* a number tried: a plumb line through both */}
      {plumb > 0 && <g data-un-x>
        <line x1={xx} x2={xx} y1={tagY + nf * 0.3} y2={tagY + nf * 0.3 + (yR - tagY - nf * 0.3) * plumb} stroke="#fff" strokeOpacity={0.85} strokeWidth={2} strokeDasharray="5 4" />
        {tag(yA, inA, at('vA'), 'tA')}{tag(yB, inB, at('vB'), 'tB')}
        <g transform={`translate(${xx} ${yR - (1 - plumb) * (yR - top)})`}><path d={`M0 ${tr * 1.1} L${-tr * 0.95} ${-tr * 0.75} Q0 ${-tr * 1.5} ${tr * 0.95} ${-tr * 0.75} Z`} fill={vx > 0.5 ? (okX ? '#4ade80' : '#f87171') : '#e2e8f0'} stroke="#0b0f14" strokeWidth={1.8} /><ellipse cx={-tr * 0.28} cy={-tr * 0.55} rx={tr * 0.26} ry={tr * 0.16} fill="#fff" opacity={0.85} /></g>
      </g>}
      {nameOf(A, yA, 'A', A_COL)}{nameOf(B, yB, 'B', B_COL)}
      {/* (the ends on their shelves, to be dragged) */}
      {!still && ([['Aa', A.a, yA], ['Ab', A.b, yA], ['Ba', B.a, yB], ['Bb', B.b, yB]] as [UnKey, number | null, number][]).map(([k, v, y]) => v !== null && <circle key={k} cx={X(v)} cy={y} r={Math.max(20, br * 1.5)} fill="transparent" {...grab(k)} />)}
      {!still && plumb > 0 && <circle cx={xx} cy={yR} r={Math.max(22, br * 1.6)} fill="transparent" {...grab('x')} />}
      {plumb > 0.3 && <text x={Math.max(xw / 2 + 3, Math.min(w - xw / 2 - 3, xx))} y={tagY} textAnchor="middle" fontSize={nf} fill={vx > 0.5 ? (okX ? '#86efac' : '#fca5a5') : '#f1f5f9'} opacity={cl(plumb * 3 - 1)} style={{ ...mono, ...halo, strokeWidth: 5 }}>{xt}</text>}
      {/* its name */}
      {chip > 0 && !hide && <g data-iv-chip transform={`translate(${w / 2} ${chipY + chipH / 2}) scale(${0.6 + 0.4 * back(chip)})`} opacity={cl(chip * 2)}>
        <rect x={-chipW / 2} y={-chipH / 2 + 4} width={chipW} height={chipH} rx={chipH * 0.3} fill={`color-mix(in srgb, ${rc} 26%, black)`} />
        <rect x={-chipW / 2} y={-chipH / 2} width={chipW} height={chipH} rx={chipH * 0.3} fill={`color-mix(in srgb, ${rc} 24%, #1b2532)`} stroke={`color-mix(in srgb, ${rc} 65%, white)`} strokeWidth={1.4} />
        <rect x={-chipW / 2 + chipH * 0.24} y={-chipH / 2 + 2.6} width={chipW - chipH * 0.48} height={1.6} rx={0.8} fill="#fff" opacity={0.4} />
        <text y={cf * 0.35} textAnchor="middle" fontSize={cf} fill="#fff" style={mono}><tspan fill={A_COL}>A</tspan> <tspan fill={rc}>{onU ? '∪' : '∩'}</tspan> <tspan fill={B_COL}>B</tspan>{result.slice(5)}</text>
      </g>}
      {/* (names of parts, not seen: where the wand goes) */}
      {cap ? ghost((cx0 + cx1) / 2, yR + fs * 0.3, 'share') : ghost(X((Math.min(hi(A), hi(B)) + Math.max(lo(A), lo(B))) / 2), yR + fs * 0.3, 'gap')}
      {ghost(cup.length ? (L(cup[0].a) + Rr(cup.at(-1)!.b)) / 2 : w / 2, yR + fs * 0.3, 'whole', melt > 0)}
      {ghost(xx, yA + fs * 0.3, 'inA', at('vA') > 0)}{ghost(xx, yB + fs * 0.3, 'inB', at('vB') > 0)}
    </svg>
  );
}
