// (it. 1209) Two-Step Equations' numbers, for the balance (at most 14 weights on a pan): the board's and the lessons'
import type { Rng } from '../../testing/model/probModel';
import type { EqEx } from '../grade8/eqBoth';

const base = { k: 0 as const, d: 0, par: false };
export const twoOf = (a: number, b: number, x: number): EqEx => ({ ...base, a, b, c: a * x + b, x });
export const lessOf = (a: number, b: number, x: number): EqEx => ({ ...base, a, b, c: a * x - b, x, less: true });
export const bagOf = (a: number, b: number, x: number): EqEx => ({ ...base, k: 1, a, b, c: a * (x + b), x, par: true });
export function makeTwo(g: Rng): EqEx { for (;;) { const a = g.int(2, 4), b = g.int(1, 5), x = g.int(2, 6); if (a * x + b <= 14 && (a < 3 || x < 5)) return twoOf(a, b, x); } }
export function makeLess(g: Rng): EqEx { for (;;) { const a = g.int(2, 4), b = g.int(1, 4), x = g.int(2, 6); if (a * x <= 14 && a * x - b > 1 && (a < 3 || x < 5)) return lessOf(a, b, x); } }
export function makeBag(g: Rng): EqEx { for (;;) { const a = g.int(2, 3), b = g.int(1, 4), x = g.int(1, 5); if (a * (x + b) <= 14 && x !== b) return bagOf(a, b, x); } }
