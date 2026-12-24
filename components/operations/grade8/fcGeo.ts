// (it. 1062, Julian: "grade 8, Algebra › Working with Letters, go on") Factoring — a sum written as a product, the short formulas read
// backwards: the same pieces put together into one rectangle (or square), whose sides are the factors. Five cases; the numbers from a seed
import { rngOf, type Rng } from '../../testing/model/probModel';

export const FC_TABS = ['Common number', 'Common x', 'Two squares', 'Perfect square', 'Two numbers'] as const;
export const FC_COL = ['#4ade80', '#a78bfa', '#facc15', '#60a5fa', '#f472b6'];
/** a case 0 … 4: 0 a·x + a·b, 1 x² + b·x, 2 x² − b², 3 x² + 2bx + b², 4 x² + (p + q)x + pq (b = p) */
export type FcEx = { k: number; a: number; b: number; q: number };
export const makeFc = (g: Rng, k: number): FcEx => {
  if (k === 0) return { k, a: g.int(2, 5), b: g.int(1, 4), q: 0 };
  if (k === 4) { const p = g.int(1, 5); let q = g.int(2, 6); if (q <= p) q = p + 1; return { k, a: 0, b: p, q }; }
  return { k, a: 0, b: g.int(k === 2 ? 2 : 1, k === 1 ? 6 : 5), q: 0 };
};
export const fcExamples = (seed: number): FcEx[] => { const g = rngOf(Math.max(1, Math.round(seed)) * 8017 + 5); return FC_TABS.map((_, k) => makeFc(g, k)); };
const cx = (n: number) => (n === 1 ? 'x' : `${n}x`);
export function fcText(e: FcEx): { q: string; mid: string; ans: string; rule: string; say: { q: string; ans: string } } {
  const { a, b, q } = e;
  if (e.k === 0) return { q: `${cx(a)} + ${a * b}`, mid: `${a} · x + ${a} · ${b}`, ans: `${a}(x + ${b})`, rule: 'a·x + a·b = a(x + b)', say: { q: `${a} x plus ${a * b}`, ans: `${a} times, x plus ${b}` } };
  if (e.k === 1) return { q: `x² + ${cx(b)}`, mid: `x · x + ${b} · x`, ans: `x(x + ${b})`, rule: 'x² + bx = x(x + b)', say: { q: `x squared plus ${b} x`, ans: `x times, x plus ${b}` } };
  if (e.k === 2) return { q: `x² − ${b * b}`, mid: `x² − ${b}²`, ans: `(x − ${b})(x + ${b})`, rule: 'a² − b² = (a − b)(a + b)', say: { q: `x squared minus ${b * b}`, ans: `x minus ${b}, times x plus ${b}` } };
  if (e.k === 3) return { q: `x² + ${cx(2 * b)} + ${b * b}`, mid: `x² + 2 · ${b} · x + ${b}²`, ans: `(x + ${b})²`, rule: 'a² + 2ab + b² = (a + b)²', say: { q: `x squared plus ${2 * b} x plus ${b * b}`, ans: `x plus ${b}, squared` } };
  return { q: `x² + ${cx(b + q)} + ${b * q}`, mid: `${b} + ${q} = ${b + q},  ${b} · ${q} = ${b * q}`, ans: `(x + ${b})(x + ${q})`, rule: 'x² + (p + q)x + pq = (x + p)(x + q)', say: { q: `x squared plus ${b + q} x plus ${b * q}`, ans: `x plus ${b}, times x plus ${q}` } };
}
export function fcAt(e: FcEx, x: number): { q: string; qv: number; ans: string; av: number } {
  const { a, b, q } = e;
  if (e.k === 0) return { q: `${a}·${x} + ${a * b}`, qv: a * x + a * b, ans: `${a}·(${x} + ${b})`, av: a * (x + b) };
  if (e.k === 1) return { q: `${x}² + ${b}·${x}`, qv: x * x + b * x, ans: `${x}·(${x} + ${b})`, av: x * (x + b) };
  if (e.k === 2) return { q: `${x}² − ${b * b}`, qv: x * x - b * b, ans: `(${x} − ${b})(${x} + ${b})`, av: (x - b) * (x + b) };
  if (e.k === 3) return { q: `${x}² + ${2 * b}·${x} + ${b * b}`, qv: x * x + 2 * b * x + b * b, ans: `(${x} + ${b})²`, av: (x + b) ** 2 };
  return { q: `${x}² + ${b + q}·${x} + ${b * q}`, qv: x * x + (b + q) * x + b * q, ans: `(${x} + ${b})(${x} + ${q})`, av: (x + b) * (x + q) };
}
/** the pairs of whole numbers whose product is n (smaller first) */
export const pairsOf = (n: number): [number, number][] => { const o: [number, number][] = []; for (let i = 1; i * i <= n; i++) if (n % i === 0) o.push([i, n / i]); return o; };
export const FC_REST: string[][] = [['g', 'r'], ['g', 'a'], ['g', 'c', 'o', 'm'], ['g', 'a', 'b'], ['g', 's', 'a', 'b']];
