"use client";

// (it. 1209) ax + b = c as a road: x, times a, plus b, and the end; then the same road walked back, every step undone, the last one first. For the numbers below zero,
// which no balance can weigh. Used by Two-Step Equations' board and its lessons
import type { CSSProperties, ReactElement } from 'react';
import { num } from '../grade8/ivGeo';
import { EQ_N, EQ_X } from '../grade8/eqGeo';
import type { Rng } from '../../testing/model/probModel';

export type RoadEx = { a: number; b: number; c: number; x: number };
/** a number after a sign: (−2) */
export const par = (n: number): string => (n < 0 ? `(${num(n)})` : num(n));
export const coef = (a: number): string => (a === 1 ? '' : a === -1 ? '−' : num(a));
/** as it is read (`at`: 0 as it was, 3 the last step undone, 4 x alone) */
export const roadWords = ({ a, b, c, x }: RoadEx, at = 0): string => (at === 0 ? `${coef(a)}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${num(c)}` : at === 3 ? `${coef(a)}x = ${num(c - b)}` : `x = ${num(x)}`);
export function makeRoad(g: Rng, big = false): RoadEx {
  // (at least one of the two is below zero; and never a 0 on the way)
  for (;;) { const a = g.pick(big ? [-6, -5, -4, -3, -2, 3, 4, 5] : [-4, -3, -2, 2, 3, 4]), x = g.pick(big ? [-9, -7, -6, -5, -4, -3, 3, 4, 6, 7] : [-6, -5, -4, -3, -2, 2, 3, 4, 5]), b = g.int(2, big ? 15 : 9) * g.pick([1, 1, -1]), c = a * x + b; if ((a < 0 || x < 0) && c && Math.abs(c) <= (big ? 60 : 25)) return { a, b, c, x }; }
}

/** `go1`, `go2` there, `end` where it ends; `un1`, `un2` back, `v1`, `v2` what is found there */
export type RoadState = { go1?: number; go2?: number; end?: number; un1?: number; un2?: number; v1?: number; v2?: number };
export const THERE: RoadState = { go1: 1, go2: 1, end: 1 };
const T = 'opacity .5s, stroke-dashoffset .9s cubic-bezier(.4,0,.2,1)';
export function RoadFig({ e, s, scale = 1, near = false }: { e: RoadEx; s: RoadState; scale?: number; near?: boolean }): ReactElement {
  const { a, b, c, x } = e, W = near ? 460 : 640, H = 296, X = near ? [62, 230, 398] : [92, 320, 548], bw = near ? 104 : 124, bh = 74, y = 148, on = (v?: number): CSSProperties => ({ opacity: v ? 1 : 0, transition: T });
  const box = (i: number, top: string, val: string | null, col: string, lit: boolean) => (
    <g key={i}><rect x={X[i] - bw / 2} y={y - bh / 2} width={bw} height={bh} rx={16} fill={`color-mix(in srgb, ${col} 16%, #141b25)`} stroke={lit ? '#fde68a' : `color-mix(in srgb, ${col} 70%, #3b4a5c)`} strokeWidth={lit ? 3 : 2} style={{ transition: 'stroke .4s' }} />
      <text x={X[i]} y={val === null ? y + 11 : y - 6} textAnchor="middle" fontSize={val === null ? 32 : 21} fontWeight={800} fontStyle="italic" fontFamily="Georgia, serif" fill={col} style={{ transition: 'all .4s' }}>{top}</text>
      <text x={X[i]} y={y + 25} textAnchor="middle" fontSize={27} fontWeight={800} fontFamily="Georgia, serif" fill="#fde68a" style={on(val === null ? 0 : 1)}>{val ?? ''}</text></g>
  );
  // (a road bends over the boxes, and back under them)
  const way = (i: number, back: boolean, v: number | undefined, word: string) => {
    const [p, q] = back ? [X[i + 1], X[i]] : [X[i], X[i + 1]], d = back ? 1 : -1, y0 = y + (d * bh) / 2 + d * 5, y1 = y0 + d * 58, col = back ? '#4ade80' : '#7dd3fc', s0 = Math.sign(q - p), cw = Math.max(64, word.length * 12.5 + 22);
    return (
      <g key={`${i}${back}`}>
        <path d={`M${p + s0 * 16} ${y0} C${p + s0 * 34} ${y1}, ${q - s0 * 34} ${y1}, ${q - s0 * 16} ${y0 + d * 4}`} fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} style={{ strokeDashoffset: v ? 0 : 1, opacity: v ? 1 : 0, transition: T }} />
        <path d={`M${q - s0 * 16 - 9} ${y0 + d * 13} L${q - s0 * 16 + s0 * 1} ${y0} L${q - s0 * 16 + 9} ${y0 + d * 13}`} fill="none" stroke={col} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: v ? 1 : 0, transition: `opacity .3s ${v ? '.75s' : '0s'}` }} />
        <g style={on(v)}><rect x={(p + q) / 2 - cw / 2} y={y0 + d * 43 - 17} width={cw} height={34} rx={17} fill="#0f1722" stroke={col} strokeWidth={2} /><text x={(p + q) / 2} y={y0 + d * 43 + 8} textAnchor="middle" fontSize={22} fontWeight={800} fontFamily="Inter, system-ui, sans-serif" fill={col}>{word}</text></g>
      </g>
    );
  };
  const op = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W * scale} height={H * scale} role="img" aria-label={`x, times ${num(a)}, ${b < 0 ? 'minus' : 'plus'} ${Math.abs(b)}, makes ${num(c)}; and back`} className="mx-auto block max-w-full">
      {way(0, false, s.go1, `× ${par(a)}`)}{way(1, false, s.go2, op(b))}{way(1, true, s.un1, op(-b))}{way(0, true, s.un2, `÷ ${par(a)}`)}
      {box(0, 'x', s.v2 ? num(x) : null, EQ_X, !!s.v2)}
      <g style={on(s.go1)}>{box(1, `${coef(a)}x`, s.v1 ? num(c - b) : null, EQ_X, !!s.v1 && !s.v2)}</g>
      <g style={on(s.end)}>{box(2, num(c), null, EQ_N, !!s.end && !s.v1)}</g>
    </svg>
  );
}
