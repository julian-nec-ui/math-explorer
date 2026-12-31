"use client";

// (it. 1210) One-Step Equations, grade 6 (6.EE.5–8): the numbers of a seed, for the balance (at most 14 weights on a pan, 12 when a box is made whole) and for the line
// from 0 to 10; and x > 4 on that line. Used by the board, the lessons and the test
import type { ReactElement } from 'react';
import type { Rng } from '../../testing/model/probModel';
import type { EqEx } from '../grade8/eqBoth';
import { mk, type PartEx } from '../grade8/eqPart';
import { IvLine, type IvP } from '../grade8/ivGeo';
import { BIG } from '../../testing/picFit';

const base = { a: 1, k: 0 as const, d: 0, par: false };
export const plusOf = (b: number, x: number): EqEx => ({ ...base, b, c: x + b, x });
export const minusOf = (b: number, x: number): EqEx => ({ ...base, b, c: x - b, x, less: true });
export const timesOf = (a: number, x: number): EqEx => ({ ...base, a, b: 0, c: a * x, x });
/** x ÷ q = w */
export const divOf = (q: number, w: number): PartEx => ({ ...mk(1, q, w, 0, false), div: true });
/** p/q of x is p · w */
export const fracOf = (p: number, q: number, w: number): PartEx => mk(p, q, w, 0, false);
/** a balance where three numbers are tried: one too small, one too big, the right one */
export type TryEx = { e: EqEx; low: number; high: number };
// (the numbers tried are not the ones in the equation, so that nothing is mixed up)
export function makeTry(g: Rng): TryEx { for (;;) { const x = g.int(5, 8), b = g.int(2, 5), low = x - g.int(2, 3), high = x + (x > 7 ? 1 : g.int(1, 2)), c = x + b; if (![low, high, x].some(v => v === b || v === c)) return { e: plusOf(b, x), low, high }; } }
export function makePlus(g: Rng): EqEx { const x = g.int(3, 9), b = g.int(2, Math.min(6, 14 - x)); return plusOf(b, x === b ? x + 1 : x); }
export function makeMinus(g: Rng): EqEx { const x = g.int(5, 11); return minusOf(g.int(2, 4), x); }
export function makeTimes(g: Rng): EqEx { for (;;) { const a = g.int(2, 4), x = g.int(2, 6); if (a * x <= 14 && a !== x) return timesOf(a, x); } }
export function makeDiv(g: Rng): PartEx { for (;;) { const q = g.int(2, 4), w = g.int(2, 5); if (q * w <= 12 && q !== w) return divOf(q, w); } }
export function makeFrac(g: Rng): PartEx { const [p, q] = g.pick([[2, 3], [3, 4]] as const); return fracOf(p, q, q === 3 ? g.int(2, 4) : g.int(2, 3)); }

// ——— x > 4 on the line ———
export type LineEx = { n: number; gt: boolean };
export const makeLine = (g: Rng): LineEx => { const gt = g.int(0, 1) === 1; return { n: gt ? g.int(3, 6) : g.int(4, 7), gt }; };
export const works = ({ n, gt }: LineEx, v: number): boolean => (gt ? v > n : v < n);
export const lineWords = ({ n, gt }: LineEx): string => `x ${gt ? '>' : '<'} ${n}`;
export const than = (gt: boolean): string => (gt ? 'greater than' : 'less than');
export const LINE_C = '#f472b6', LINE_CC = '#5eead4';
/** `ring`: the empty ring stands at n; `fill`: everything that works; `m1`…`m3`: how far each number tried has fallen, `v1`…`v3` its verdict; `xv`: one the child tries */
export type LineState = { ring?: number; fill?: number; xv?: number; m1?: number; m2?: number; m3?: number; v1?: number; v2?: number; v3?: number };
/** its room in a lesson or a question: narrower on a phone, so that its numbers stay big there */
export const lineRoom = (): { w: number; h: number } => (BIG() ? { w: 440, h: 260 } : { w: 350, h: 216 });
/** drawn at the size it is seen (nothing is stretched, so it stays sharp); 0 to 10, and no brackets: they come in grade 8 */
export function LineFig({ e, s, tries = [], w, h, hide = false }: { e: LineEx; s: LineState; tries?: number[]; w: number; h: number; hide?: boolean }): ReactElement {
  const { n, gt } = e, iv = { a: gt ? n : null, b: gt ? null : n, li: false, ri: false }, end = s.ring ?? 0, side = gt ? 'L' : 'R', p: IvP = { [`e${side}`]: end, [`k${side}`]: end, fill: s.fill ?? 0 };
  const fell = [[s.m1, s.v1], [s.m2, s.v2], [s.m3, s.v3]], marbles = s.xv !== undefined ? [{ x: s.xv, d: 1, v: 1 }] : tries.map((x, i) => ({ x, d: fell[i]?.[0] ?? 0, v: fell[i]?.[1] ?? 0 })).filter(m => m.d > 0);
  return <div className="mx-auto" style={{ width: w, height: h }} role="img" aria-label={hide ? 'the numbers from 0 to 10, and a part of them' : `${lineWords(e)} on the number line`}><IvLine flat hide ex={{ iv, lo: 0, hi: 10, x: 5 }} c={LINE_C} cc={LINE_CC} p={p} w={w} h={h} marbles={marbles} /></div>;
}
