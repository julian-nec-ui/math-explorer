"use client";

// (it. 1028, Julian: "the same spirit: animation, diction, everything") Intervals — grade 8, Algebra: a piece of the number
// line. `Iv`: its two ends (null: no end, infinity) and whether each end is in. The figure: a steel rail with its numbers,
// the interval a glass tube on it, each end a full ball (in) or an empty ring (out) with its bracket standing over it, the
// notation on a plate above, and numbers tried on it as marbles. Everything is drawn from `p` (0 … 1), so the voice can
// bring each part at its word; at rest the ends and the marble are dragged with a finger
import { remK } from '../../math/remK';
import { useEffect, useId, useRef, type KeyboardEvent, type PointerEvent, type ReactElement } from 'react';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { cl } from '../../math/num';

export type Iv = { a: number | null; b: number | null; li: boolean; ri: boolean };
// what covers the line, and what its ends are drawn with: the two colours, on the figure and in the lines
export const IV_COL: [string, string][] = [['#38bdf8', '#fbbf24'], ['#f472b6', '#5eead4'], ['#a78bfa', '#facc15'], ['#4ade80', '#fb7185']];
export const IV_TABS = ['Closed', 'Open', 'Half-open', 'Infinite'] as const;
export const kindOf = (v: Iv): 0 | 1 | 2 | 3 => (v.a === null || v.b === null ? 3 : v.li && v.ri ? 0 : v.li || v.ri ? 2 : 1);
export const num = (x: number): string => String(Math.abs(x)).replace(/^/, x < 0 ? '−' : '');
// (a negative number after a minus: in brackets)
export const par = (x: number): string => (x < 0 ? `(${num(x)})` : num(x));
export const ivText = (v: Iv): string => `${v.a !== null && v.li ? '[' : '('}${v.a === null ? '−∞' : num(v.a)}, ${v.b === null ? '∞' : num(v.b)}${v.b !== null && v.ri ? ']' : ')'}`;
export const ruleText = (v: Iv, x = 'x'): string => (v.a === null && v.b === null ? `any ${x}` : v.a === null ? `${x} ${v.ri ? '≤' : '<'} ${num(v.b!)}` : v.b === null ? `${x} ${v.li ? '≥' : '>'} ${num(v.a)}` : `${num(v.a)} ${v.li ? '≤' : '<'} ${x} ${v.ri ? '≤' : '<'} ${num(v.b)}`);
export const has = (v: Iv, x: number): boolean => (v.a === null || x > v.a || (v.li && x === v.a)) && (v.b === null || x < v.b || (v.ri && x === v.b));
export const wholes = (v: Iv): number[] => { if (v.a === null || v.b === null) return []; const o: number[] = []; for (let i = Math.ceil(v.a); i <= v.b; i++) if (has(v, i)) o.push(i); return o; };

// the four examples of a seed, one a tab: numbers from −20 to 25; the seed says on which side of zero they are
export type IvEx = { iv: Iv; lo: number; hi: number; x: number };
const seeOf = (iv: Iv, g: Rng, room = 2): IvEx => {
  const a = iv.a ?? iv.b! - g.int(6, 7), b = iv.b ?? iv.a! + g.int(6, 7);
  const lo = iv.a === null ? a : a - room, hi = iv.b === null ? b : b + room;
  // (a number to try at first: not whole, well inside)
  const x = (iv.a === null ? iv.b! - 3 : iv.a + (iv.b === null ? 2 : Math.max(1, Math.floor((iv.b - iv.a) / 2)))) + (iv.a !== null && iv.b !== null && iv.b - iv.a < 2 ? -0.5 : 0.5);
  return { iv, lo, hi, x };
};
export const viewOf = (iv: Iv, seed = 5): IvEx => seeOf(iv, rngOf(seed));
export const ivExamples = (seed: number): IvEx[] => {
  const n = Math.max(1, Math.round(seed)), g = rngOf(n * 6151 + 3);
  const ends = (kind: number): [number, number] => { const len = g.int(3, 7), a = kind === 0 ? -g.int(1, len - 1) : kind === 1 ? g.int(0, 17) : kind === 2 ? -g.int(len + 1, 20) : g.int(-6, 6); return [a, a + len]; };
  const [c, o, h] = [n, n + 1, n + 2].map(k => ends(k % 4)), left = g.int(0, 1) === 1, dir = g.int(0, 1) === 1, m = g.int(-12, 15);
  return [seeOf({ a: c[0], b: c[1], li: true, ri: true }, g), seeOf({ a: o[0], b: o[1], li: false, ri: false }, g), seeOf({ a: h[0], b: h[1], li: left, ri: !left }, g),
    seeOf(dir ? { a: m, b: null, li: g.int(0, 1) === 1, ri: false } : { a: null, b: m, li: false, ri: g.int(0, 1) === 1 }, g)];
};

export type IvP = Record<string, number>;
// everything there (a lesson's picture, the board at rest)
export const IV_ALL: IvP = { eL: 1, eR: 1, fill: 1, kL: 1, kR: 1, bL: 1, bR: 1, chip: 1 };
// a number tried: d how far it has fallen (0 … 1), v its verdict shown (0 … 1)
export type Marble = { x: number; d: number; v: number };
const back = (x: number) => { const t = cl(x), c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const drop = (x: number) => { const t = cl(x); return t < 0.62 ? (t / 0.62) ** 2 : 1 - 0.13 * Math.sin(((t - 0.62) / 0.38) * Math.PI); };

export function IvLine({ ex, c, cc, p = IV_ALL, w, h, marbles = [], ints = 0, onSet, still = true, hide, flat = false, dots = false }: { /** (it. 1217) the whole numbers as big dots of their own: nothing between them */ dots?: boolean; ex: IvEx; c: string; cc: string; p?: IvP; w: number; h: number; marbles?: Marble[]; ints?: number; onSet?: (k: 'a' | 'b' | 'x', v: number) => void; still?: boolean; hide?: boolean;
  /** (it. 1031) under another picture, in a low room: bigger numbers, no place kept for its length */
  flat?: boolean }): ReactElement {
  const id = useId().replace(/[^a-zA-Z0-9]/g, ''), svg = useRef<SVGSVGElement>(null);
  const { iv, lo, hi } = ex, at = (k: string) => cl(p[k] ?? 0);
  const pad = Math.max(24, w * 0.055), u = (w - 2 * pad) / (hi - lo), X = (v: number) => pad + (v - lo) * u;
  const tr = Math.max(6.5, Math.min(16 * remK(), h * 0.042, u * 0.34)), br = tr * 1.42;
  const wide = Math.max(...[lo, hi, iv.a ?? 0, iv.b ?? 0].map(v => num(v).length)), fs = Math.max(11, Math.min(26 * remK(), h * (flat ? 0.086 : 0.06), (u - 3) / (wide * 0.6)));
  const chipF = Math.max(16, Math.min(34 * remK(), h * 0.09, w * 0.065)), chipH = chipF * 1.62, chipY = Math.max(5, h * 0.025);
  // (the numbers clear of the dots at the ends)
  const gapN = Math.max(tr + 9, br + 4), yR = Math.min(h * (flat ? 0.72 : 0.655), h - fs * (flat ? 1.5 : 3.5) - gapN), tagF = Math.max(11, Math.min(26 * remK(), h * (flat ? 0.085 : 0.062))), tagY = chipY + chipH + tagF * 1.05;
  const bT = tagY + tagF * 0.75, bB = yR - br - 5, bH = Math.max(12, Math.min(h * 0.24, bB - bT)), sw = Math.max(2.6, Math.min(4.9, bH * 0.09));
  const x0 = iv.a === null ? 6 : X(iv.a), x1 = iv.b === null ? w - 6 : X(iv.b), f = at('fill');
  // (the tube grows from its end that is there; with both, from the left one)
  const t0 = iv.a === null ? x1 - (x1 - x0) * f : x0, t1 = iv.a === null ? x1 : x0 + (x1 - x0) * f;
  const all = wholes(iv), nLit = Math.round(cl(ints) * all.length);
  // (two numbers never touch: the ends' first, then the others, from zero, each if there is room)
  const lw = (v: number) => num(v).length * fs * 0.6 * (v === iv.a || v === iv.b ? 1.22 : 1), shown = new Set<number>([iv.a, iv.b].filter((v): v is number => v !== null && Number.isInteger(v)));
  [...Array(hi - lo + 1)].map((_, i) => lo + i).sort((m, n) => Math.abs(m % 2) - Math.abs(n % 2) || m - n).forEach(v => { if ([...shown].every(s => s === v || Math.abs(X(s) - X(v)) > (lw(s) + lw(v)) / 2 + 2.5)) shown.add(v); });
  const inside = (v: number) => has(iv, v) && X(v) >= t0 - 0.5 && X(v) <= t1 + 0.5 && f > 0;
  const mono = { fontFamily: 'Inter, system-ui, sans-serif', fontWeight: 800 } as const, halo = { paintOrder: 'stroke', stroke: '#0b0f14', strokeLinejoin: 'round' } as const;

  // (a finger on a dot or on the marble moves it, not the page: touch-action is not heeded inside an svg)
  useEffect(() => {
    const el = svg.current; if (!el || still) return;
    const own = (e: TouchEvent) => { if (e.cancelable && (e.target as Element).closest('[data-iv-grab]')) e.preventDefault(); };
    el.addEventListener('touchstart', own, { passive: false }); el.addEventListener('touchmove', own, { passive: false });
    return () => { el.removeEventListener('touchstart', own); el.removeEventListener('touchmove', own); };
  }, [still]);
  const val = (e: PointerEvent) => { const r = svg.current!.getBoundingClientRect(); return lo + (((e.clientX - r.left) / r.width) * w - pad) / u; };
  const grab = (k: 'a' | 'b' | 'x') => (still || !onSet ? {} : {
    onPointerDown: (e: PointerEvent<SVGElement>) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e: PointerEvent<SVGElement>) => { if (!e.currentTarget.hasPointerCapture(e.pointerId)) return; const v = val(e); onSet(k, k === 'x' ? Math.round(v * 2) / 2 : Math.round(v)); },
    onKeyDown: (e: KeyboardEvent) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; e.preventDefault(); onSet(k, k === 'x' ? (marbles[0]?.x ?? 0) + d / 2 : (k === 'a' ? iv.a! : iv.b!) + d); },
    'data-iv-grab': k, tabIndex: 0, role: 'slider', 'aria-valuenow': k === 'x' ? marbles[0]?.x : (k === 'a' ? iv.a : iv.b) ?? undefined, 'aria-label': k === 'a' ? 'left end' : k === 'b' ? 'right end' : 'the number tried', className: 'cursor-grab active:cursor-grabbing outline-none',
  });
  const bracket = (x: number, left: boolean, sq: boolean, s: number) => {
    if (s <= 0.001) return null;
    const d = left ? 1 : -1, a = bB - bH, q = bH * 0.24, path = sq ? `M${d * q} ${a} H0 V${bB} H${d * q}` : `M${d * q * 0.95} ${a} C${-d * q * 0.62} ${a + bH * 0.28} ${-d * q * 0.62} ${bB - bH * 0.28} ${d * q * 0.95} ${bB}`;
    // (it falls onto its end and settles)
    return <g data-iv-br={left ? 'l' : 'r'} transform={`translate(${x} ${-(1 - back(s)) * bH * 0.9})`} opacity={cl(s * 2.5)} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} transform={`translate(0 ${sw * 0.75})`} stroke={`color-mix(in srgb, ${cc} 38%, black)`} strokeWidth={sw * 1.25} />
      <path d={path} stroke={cc} strokeWidth={sw * 1.2} />
      <path d={path} transform={`translate(${-sw * 0.16} ${-sw * 0.2})`} stroke="#fff" strokeOpacity={0.5} strokeWidth={sw * 0.32} />
    </g>;
  };
  const end = (x: number, isIn: boolean, pop: number, kind: number, k: 'a' | 'b') => {
    if (pop <= 0.001) return null;
    const s = back(pop), kk = cl(kind);
    return <g key={k} data-iv-end={k} transform={`translate(${x} ${yR}) scale(${Math.max(0.01, s)})`}>
      <ellipse cx={0} cy={br * 1.02} rx={br * 0.9} ry={br * 0.22} fill="#000" opacity={0.45} />
      {/* (not said yet whether it is in: a pale dot) */}
      <circle r={br * 0.62} fill="#e2e8f0" opacity={1 - kk} />
      {isIn ? <g opacity={kk}><circle r={br} fill={`url(#${id}b)`} stroke={`color-mix(in srgb, ${cc} 45%, black)`} strokeWidth={1.4} /><ellipse cx={-br * 0.3} cy={-br * 0.42} rx={br * 0.36} ry={br * 0.2} fill="#fff" opacity={0.75} transform={`rotate(-24 ${-br * 0.3} ${-br * 0.42})`} /></g>
        : <g opacity={kk}><circle r={br * 0.8} fill="#0b0f14" /><circle r={br * 0.8} fill="none" stroke={`color-mix(in srgb, ${cc} 42%, black)`} strokeWidth={br * 0.46} /><circle r={br * 0.8} fill="none" stroke={cc} strokeWidth={br * 0.34} /><path d={`M${-br * 0.62} ${-br * 0.56} A${br * 0.84} ${br * 0.84} 0 0 1 ${br * 0.1} ${-br * 0.84}`} fill="none" stroke="#fff" strokeOpacity={0.8} strokeWidth={br * 0.1} strokeLinecap="round" /></g>}
      {!still && <circle r={Math.max(24, br * 1.5)} fill="transparent" {...grab(k)} />}
    </g>;
  };
  // (what a part is called, not seen: where the wand goes)
  const ghost = (x: number, y: number, s: string, on = true) => (on ? <text x={x} y={y} textAnchor="middle" fontSize={fs} fill="transparent" aria-hidden="true" style={mono}>{s}</text> : null);
  const chip = at('chip'), chipW = ivText(iv).length * chipF * 0.6 + chipF * 1.1, chipT = ivText(iv);
  const arrow = (d: 1 | -1) => { const x = d > 0 ? w - 3 : 3; return <polygon points={`${x},${yR} ${x - d * 15},${yR - 9} ${x - d * 11},${yR} ${x - d * 15},${yR + 9}`} fill="#cbd5e1" stroke="#475569" strokeWidth={0.8} />; };
  const sweep = p.sweep ?? 0;
  return (
    <svg ref={svg} data-iv-line viewBox={`0 0 ${w} ${h}`} className="block w-full h-full select-none overflow-visible" role="img" aria-label={hide ? 'a piece of the number line' : `the interval ${chipT}`}>
      <defs>
        <linearGradient id={`${id}t`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={`color-mix(in srgb, ${c} 55%, white)`} /><stop offset=".34" stopColor={c} /><stop offset="1" stopColor={`color-mix(in srgb, ${c} 48%, black)`} /></linearGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f1f5f9" /><stop offset=".45" stopColor="#94a3b8" /><stop offset="1" stopColor="#334155" /></linearGradient>
        <radialGradient id={`${id}b`} cx=".36" cy=".3" r=".8"><stop offset="0" stopColor={`color-mix(in srgb, ${cc} 45%, white)`} /><stop offset=".45" stopColor={cc} /><stop offset="1" stopColor={`color-mix(in srgb, ${cc} 42%, black)`} /></radialGradient>
        <linearGradient id={`${id}i`} x1={iv.a === null ? 1 : 0} x2={iv.a === null ? 0 : 1}><stop offset=".72" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity={iv.a === null || iv.b === null ? 0.25 : 1} /></linearGradient>
        <mask id={`${id}m`}><rect x={0} y={0} width={w} height={h} fill={`url(#${id}i)`} /></mask>
      </defs>
      {/* the rail */}
      <rect x={10} y={yR + 6} width={w - 20} height={5} rx={2.5} fill="#000" opacity={0.45} />
      <rect x={10} y={yR - 3.5} width={w - 20} height={7} rx={3.5} fill={`url(#${id}r)`} />
      {arrow(1)}{arrow(-1)}
      {sweep > 0 && sweep < 1 && <ellipse cx={10 + (w - 20) * sweep} cy={yR} rx={Math.max(26, w * 0.08)} ry={8} fill="#fff" opacity={0.75 * Math.sin(Math.PI * sweep)} />}
      {/* the tube: its glow, its body, its shine */}
      {f > 0.001 && <g mask={`url(#${id}m)`}>
        <rect x={t0} y={yR - tr * 1.75} width={Math.max(0, t1 - t0)} height={tr * 3.5} rx={tr * 1.4} fill={c} opacity={0.13} />
        <rect x={t0} y={yR - tr * 1.35} width={Math.max(0, t1 - t0)} height={tr * 2.7} rx={tr * 1.2} fill={c} opacity={0.16} />
        <rect data-iv-tube x={t0} y={yR - tr} width={Math.max(0, t1 - t0)} height={tr * 2} rx={Math.min(tr, (t1 - t0) / 2)} fill={`url(#${id}t)`} stroke={`color-mix(in srgb, ${c} 60%, white)`} strokeOpacity={0.6} strokeWidth={1} />
        <rect x={t0 + tr * 0.7} y={yR - tr * 0.68} width={Math.max(0, t1 - t0 - tr * 1.4)} height={tr * 0.42} rx={tr * 0.21} fill="#fff" opacity={0.5} />
        {(iv.a === null || iv.b === null) && f > 0.98 && [0, 1, 2].map(i => { const d = iv.b === null ? 1 : -1, x = (iv.b === null ? w - 44 : 44) - d * i * tr * 1.5; return <path key={i} className="iv-run" style={{ animationDelay: `${(2 - i) * 0.18}s` }} d={`M${x - d * tr * 0.4} ${yR - tr * 0.5} L${x + d * tr * 0.2} ${yR} L${x - d * tr * 0.4} ${yR + tr * 0.5}`} fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />; })}
      </g>}
      {/* the numbers */}
      {[...Array(hi - lo + 1)].map((_, i) => {
        const v = lo + i, on = inside(v), isEnd = v === iv.a || v === iv.b, k = all.indexOf(v), lit = k >= 0 && k < nLit;
        const pop = isEnd ? at(v === iv.a ? 'eL' : 'eR') : 0;
        return <g key={v}>
          <line x1={X(v)} x2={X(v)} y1={yR + (on ? tr + 1 : 4)} y2={yR + gapN - 2} stroke={on ? `color-mix(in srgb, ${c} 60%, white)` : '#94a3b8'} strokeWidth={v === 0 ? 2.6 : 1.7} />
          {lit && <circle cx={X(v)} cy={yR} r={tr * (dots ? 1.05 : 0.42)} fill={dots ? cc : '#fff'} stroke={`color-mix(in srgb, ${c} 45%, black)`} strokeWidth={1.4} />}
          {shown.has(v) && <text data-iv-num={v} x={X(v)} y={yR + gapN + fs * 0.95} textAnchor="middle" fontSize={fs * (isEnd ? 1 + 0.22 * cl(pop) : lit ? 1.12 : 1)} fill={isEnd && pop > 0 ? cc : lit ? '#fff' : on ? `color-mix(in srgb, ${c} 45%, white)` : v === 0 ? '#e2e8f0' : '#94a3b8'} style={{ ...mono, ...halo, strokeWidth: 3 }}>{num(v)}</text>}
        </g>;
      })}
      {/* (it. 1217) an end between two whole numbers, 3.5: its number over it */}
      {[[iv.a, x0, at('eL')], [iv.b, x1, at('eR')]].map(([v, x, o], i) => (v !== null && x !== null && o && !marbles.length && !Number.isInteger(v) ? <text key={i} x={x} y={yR - br - 7} textAnchor="middle" fontSize={fs * 1.15} fill={cc} opacity={o} style={{ ...mono, ...halo, strokeWidth: 3 }}>{num(v)}</text> : null))}
      {/* no end on this side */}
      {(iv.a === null || iv.b === null) && at('inf') + (p.chip ?? 0) > 0 && <text x={iv.b === null ? w - 5 : 5} y={yR - tr * 1.15 - 6} textAnchor={iv.b === null ? 'end' : 'start'} fontSize={fs * 1.9} fill={cc} opacity={Math.max(at('inf'), at('chip'))} style={{ ...mono, ...halo, strokeWidth: 4 }}>{iv.b === null ? '∞' : '−∞'}</text>}
      {iv.a !== null && end(x0, iv.li, at('eL'), at('kL'), 'a')}
      {iv.b !== null && end(x1, iv.ri, at('eR'), at('kR'), 'b')}
      {iv.a !== null && bracket(x0, true, iv.li, at('bL'))}
      {iv.b !== null && bracket(x1, false, iv.ri, at('bR'))}
      {/* how long it is */}
      {at('len') > 0 && iv.a !== null && iv.b !== null && (() => { const y = yR + gapN + fs * 1.95, m = (x0 + x1) / 2, half = ((x1 - x0) / 2) * at('len'); return <g><path d={`M${m - half} ${y} H${m + half} M${m - half} ${y - 5} V${y + 5} M${m + half} ${y - 5} V${y + 5}`} stroke="#fde68a" strokeWidth={2.4} strokeLinecap="round" fill="none" /><text x={m} y={y + fs * 1.12} textAnchor="middle" fontSize={fs * 1.1} fill="#fde68a" opacity={cl(at('len') * 2 - 1)} style={{ ...mono, ...halo, strokeWidth: 4 }}>{num(iv.b - iv.a)}</text></g>; })()}
      {/* the numbers tried */}
      {marbles.map((m, i) => {
        if (m.d <= 0) return null;
        const ok = has(iv, m.x), rm = tr * 0.95, on = ok && m.x !== iv.a && m.x !== iv.b, onEnd = m.x === iv.a || m.x === iv.b, rest = yR - (onEnd ? br : on ? 4 + (tr - 4) * f : 4) - rm, y = tagY + tagF * 0.6 + (rest - tagY - tagF * 0.6) * drop(m.d), last = i === marbles.length - 1;
        const v = cl(m.v), col = v > 0 ? (ok ? '#4ade80' : '#f87171') : '#e2e8f0', t = `x = ${num(m.x)}`, tw = (t.length + (v > 0 ? 1.6 : 0)) * tagF * 0.58, tx = Math.max(tw / 2 + 3, Math.min(w - tw / 2 - 3, X(m.x)));
        return <g key={`${i}-${still}`} data-iv-x opacity={last ? 1 : 0.35}>
          {last && <line x1={X(m.x)} x2={X(m.x)} y1={tagY + tagF * 0.35} y2={y - rm} stroke={col} strokeOpacity={0.55} strokeWidth={1.6} strokeDasharray="3 4" />}
          <circle cx={X(m.x)} cy={y} r={rm} fill={col} stroke="#0b0f14" strokeWidth={1.6} />
          <circle cx={X(m.x) - rm * 0.3} cy={y - rm * 0.34} r={rm * 0.28} fill="#fff" opacity={0.85} />
          {last && <text x={tx} y={tagY} textAnchor="middle" fontSize={tagF} fill={col} style={{ ...mono, ...halo, strokeWidth: 4 }}>{t}{v > 0 && <tspan dx={tagF * 0.35}>{ok ? '✓' : '✗'}</tspan>}</text>}
          {last && !still && <circle cx={X(m.x)} cy={y} r={Math.max(22, rm * 1.5)} fill="transparent" {...grab('x')} />}
        </g>;
      })}
      {/* its name */}
      {chip > 0 && !hide && <g data-iv-chip transform={`translate(${w / 2} ${chipY + chipH / 2}) scale(${0.6 + 0.4 * back(chip)})`} opacity={cl(chip * 2)}>
        <rect x={-chipW / 2} y={-chipH / 2 + 4} width={chipW} height={chipH} rx={chipH * 0.3} fill={`color-mix(in srgb, ${c} 26%, black)`} />
        <rect x={-chipW / 2} y={-chipH / 2} width={chipW} height={chipH} rx={chipH * 0.3} fill={`color-mix(in srgb, ${c} 26%, #1b2532)`} stroke={`color-mix(in srgb, ${c} 65%, white)`} strokeWidth={1.4} />
        <rect x={-chipW / 2 + chipH * 0.24} y={-chipH / 2 + 2.6} width={chipW - chipH * 0.48} height={1.6} rx={0.8} fill="#fff" opacity={0.4} />
        <text y={chipF * 0.35} textAnchor="middle" fontSize={chipF} fill="#fff" style={mono}><tspan fill={cc}>{chipT[0]}</tspan>{chipT.slice(1, -1)}<tspan fill={cc}>{chipT.at(-1)}</tspan></text>
      </g>}
      {ghost((t0 + t1) / 2, yR + fs * 0.3, 'between', f > 0)}
      {/* (`side`: which end the voice is at) */}
      {ghost(p.side === 2 ? x1 : x0, yR + fs * 0.3, 'dot', !!p.side)}{ghost(p.side === 2 ? x1 : x0, bB - bH / 2, 'bracket', !!p.side)}
    </svg>
  );
}
