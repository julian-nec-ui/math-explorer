// (it. 1216) Write it, two equations with x and y: x + y = 10, x − y = 4. Where a letter stands alone, what it is goes in its place in the other equation; else the two are
// added, or one is taken from the other, so that one letter is gone (one of them, or both, times a number first). Then the other letter, from one of the two
import { add, answerOf, inDecimals, isDone, lcm, minus, mul, of, open, q, qText, rawText, said, sayQ, solve, tens, term, type Answer, type Eq, type Q, type Side, type Step, type Term } from './eqSolve';

export type Both = { x: Q; y: Q };
type V = 'x' | 'y';
type Three = Record<V | 'c', Q>;
const ZERO: Q = { n: 0, d: 1 }, NTH = ['first', 'second'], other = (v: V): V => (v === 'x' ? 'y' : 'x');
/** how many x, how many y, and the number */
const three = (s: Side): Three => open(s).reduce((o, t) => { const k = (t.x ? t.v ?? 'x' : 'c') as V | 'c'; return { ...o, [k]: add(o[k], of(t)) }; }, { x: ZERO, y: ZERO, c: ZERO } as Three);
/** ax + by = c */
const flat = (e: Eq): Three => { const l = three(e.l), r = three(e.r); return { x: add(l.x, minus(r.x)), y: add(l.y, minus(r.y)), c: add(r.c, minus(l.c)) }; };
const zero = (a: Q): boolean => a.n === 0, eqQ = (a: Q, b: Q): boolean => a.n === b.n && a.d === b.d;
/** what x and y are; no point, or every point of the line */
export const bothOf = ([a, b]: [Eq, Eq]): Both | 'none' | 'all' => {
  const p = flat(a), r = flat(b), D = add(mul(p.x, r.y), minus(mul(r.x, p.y))), over = (u: Q): Q => mul(u, q(D.d, D.n));
  if (!zero(D)) return { x: over(add(mul(p.c, r.y), minus(mul(r.c, p.y)))), y: over(add(mul(p.x, r.c), minus(mul(r.x, p.c)))) };
  const empty = [p, r].some(t => zero(t.x) && zero(t.y) && !zero(t.c)), same = zero(add(mul(p.x, r.c), minus(mul(r.x, p.c)))) && zero(add(mul(p.y, r.c), minus(mul(r.y, p.c)))); return !empty && same ? 'all' : 'none';
};
/** does a line hold with them? */
export const holds = (e: Eq, a: Both): boolean => { const t = flat(e); return !(zero(t.x) && zero(t.y)) && eqQ(add(mul(t.x, a.x), mul(t.y, a.y)), t.c); };
/** what a side makes with them */
export const makesBoth = (s: Side, a: Both): Q => { const t = three(s); return add(add(mul(t.x, a.x), mul(t.y, a.y)), t.c); };
/** only one letter is in it */
const lone = (e: Eq): V | null => { const t = flat(e); return zero(t.x) === zero(t.y) ? null : zero(t.y) ? 'x' : 'y'; };
const bare = (t: Term): boolean => t.x && t.n === 1 && !t.d && !t.in;
/** y = 2x + 1: the letter that stands alone, and what it is */
const alone = (e: Eq): { v: V; is: Side } | null => { for (const [a, b] of [[e.l, e.r], [e.r, e.l]]) if (a.length === 1 && bare(a[0])) { const v = (a[0].v ?? 'x') as V; if (zero(three(b)[v])) return { v, is: b }; } return null; };

/** the lines under the child's `base` good ones. `found`: a line of its own that has only one letter: from there on */
export function solveBoth(eqs: [Eq, Eq], base: number, found: { e: Eq; row: number } | null, dec = inDecimals(eqs)): Step[] {
  const out: Step[] = [], text = (e: Eq): string => `${rawText(e.l, 'x')} = ${rawText(e.r, 'x')}`, t1 = (v: Q, k?: V): Term => ({ ...term(v, !!k, false, dec), ...(k ? { v: k } : {}) });
  const put = (e: Eq, say: string, rows: number[]): number => { out.push({ line: text(e), say, hit: null, rows }); return base + out.length - 1; };
  const std = (t: Three): Eq => ({ l: [...(zero(t.x) ? [] : [t1(t.x, 'x')]), ...(zero(t.y) ? [] : [t1(t.y, 'y')]), ...(zero(t.x) && zero(t.y) ? [t1(ZERO)] : [])], r: [t1(t.c)] });
  // one letter left: as an equation of its own
  const one = (e: Eq, v: V, row: number): number => { for (const s of solve(e, v, dec)) { out.push({ ...s, rows: [row] }); row = base + out.length - 1; } return row; };
  // a value in the letter's place
  const into = (s: Side, v: V, is: Q): Side => { const all = open(s, dec).flatMap(t => (t.x && t.v === v ? (zero(is) ? [] : [t1(mul(of(t), is))]) : [t])); return all.length ? all : [t1(ZERO)]; };
  const now: { e: Eq; row: number }[] = eqs.map((e, row) => ({ e, row }));
  const back = (v: V, row: number, is: Q, only?: number): void => {
    // (the equation where the other letter is easiest)
    const w = other(v), size = (i: number): number => { const t = flat(now[i].e), k = Math.abs(t[w].n / t[w].d); return zero(t[w]) ? 1e9 : (k === 1 ? 0 : 10) + (alone(now[i].e)?.v === w ? -5 : 0) + k; }, i = only ?? (size(0) <= size(1) ? 0 : 1), { e } = now[i], k = three([...e.l, ...e.r].filter(t => !t.in))[v];
    const next: Eq = { l: into(e.l, v, is), r: into(e.r, v, is) }, times = k.d === 1 && Math.abs(k.n) > 1 && !zero(is) ? ` ${Math.abs(k.n)} times ${sayQ(is, dec)} is ${sayQ(mul({ n: Math.abs(k.n), d: 1 }, is), dec)}.` : '';
    const row1 = put(next, `${out.length ? 'Now put' : 'Put'} ${sayQ(is, dec)} in place of ${v}, in the ${NTH[i]} equation.${times}`, [now[i].row, row]); out[out.length - 1].next = true; one(next, w, row1);
  };
  const value = (e: Eq, v: V): Q => { const t = flat(e); return mul(t.c, q(t[v].d, t[v].n)); };
  if (found) { const v = lone(found.e); if (v) { const is = value(found.e, v); back(v, one(found.e, v, found.row), is); return out; } }
  // (parentheses, and a fraction before a letter, go first)
  const near = (): boolean => { const [a, b] = now.map(z => flat(z.e)); return (['x', 'y'] as V[]).some(v => !zero(a[v]) && Math.abs(a[v].n) === Math.abs(b[v].n) && a[v].d === b[v].d); }; // (one letter would be gone already: no need of whole numbers)
  now.forEach((z, i) => {
    const has = (s: Side): boolean => s.some(t => t.in && !t.d);
    if (has(z.e.l) || has(z.e.r)) { const e = { l: open(z.e.l, dec), r: open(z.e.r, dec) }; z.row = put(e, `Open the parentheses in the ${NTH[i]} equation.`, [z.row]); z.e = e; }
    const all = [...z.e.l, ...z.e.r], m = all.reduce((k, t) => lcm(k, t.d && (!t.dec || t.x) ? t.d : 1), 1); if (m > 1 && !near()) { const k = dec && all.every(t => !t.d || t.dec) ? tens(m) : m, up = (s: Side): Side => open(s).map(t => t1(mul(of(t), q(k, 1)), t.x ? (t.v as V) : undefined)), e = { l: up(z.e.l), r: up(z.e.r) }; z.row = put(e, `Multiply the ${NTH[i]} equation by ${k}.`, [z.row]); z.e = e; }
  });
  // a letter that stands alone: what it is goes in its place
  const free = now.map(z => alone(z.e)), pickOne = free.findIndex((f, i) => f && f.is.length === 1 && !f.is[0].x && !zero(flat(now[1 - i].e)[f.v])), i = pickOne >= 0 ? pickOne : free.findIndex((f, i) => f && !zero(flat(now[1 - i].e)[f.v]));
  if (i >= 0) {
    const { v, is } = free[i]!, o = now[1 - i], w = other(v), twin = free[1 - i], known = is.length === 1 && !is[0].x ? of(is[0]) : null;
    if (known) { back(v, now[i].row, known, 1 - i); return out; }
    const inside = (s: Side): Side => s.flatMap(t => (!t.x || t.v !== v ? [t] : is.length === 1 ? [t1(mul(of(t), of(is[0])), w)] : t.n === 1 && !t.d ? is : [{ n: t.n, x: false, ...(t.d ? { d: t.d, dec: t.dec } : {}), in: is }]));
    const e: Eq = { l: inside(o.e.l), r: inside(o.e.r) }, row = put(e, twin?.v === v ? `Both of them equal ${v}, so these two are equal.` : `${v} stands alone in the ${NTH[i]} equation. Let’s put ${said(rawText(is, w)).replace(/,$/, '')} in its place, in the ${NTH[1 - i]}.`, [now[i].row, o.row]), a = answerOf(e);
    const last = one(e, w, row); if (typeof a !== 'string') back(w, last, a, i); return out;
  }
  // letters on the left, the number on the right
  now.forEach((z, k) => { const e = std(flat(z.e)), ok = z.e.r.length === 1 && !z.e.r[0].x && z.e.l.every(t => t.x) && new Set(z.e.l.map(t => t.v)).size === z.e.l.length; if (!ok) { z.row = put(e, `In the ${NTH[k]} equation, letters on the left, numbers on the right.`, [z.row]); z.e = e; } });
  // one that has only one letter
  const k = now.findIndex(z => lone(z.e)); if (k >= 0) { const v = lone(now[k].e)!, is = value(now[k].e, v); back(v, one(now[k].e, v, now[k].row), is, 1 - k); return out; }
  const [A, B] = now.map(z => flat(z.e)), first = now.map(z => ({ ...z })), cost = (v: V): number => { const a = Math.abs(A[v].n), b = Math.abs(B[v].n); if (A[v].d > 1 || B[v].d > 1) return a === b && A[v].d === B[v].d ? (Math.sign(A[v].n) !== Math.sign(B[v].n) ? 0 : 1) : 1e9; return a === b ? (Math.sign(A[v].n) !== Math.sign(B[v].n) ? 0 : 1) : a % b === 0 || b % a === 0 ? 4 + Math.max(a, b) / Math.min(a, b) : 40 + lcm(a, b); }, v: V = cost('x') < cost('y') ? 'x' : 'y', w = other(v), T = [A, B], L = lcm(T[0][v].n, T[1][v].n);
  now.forEach((z, j) => { const m = Math.abs(L / T[j][v].n); if (m === 1) return; const up = (a: Q): Q => mul(a, q(m, 1)); T[j] = { x: up(T[j].x), y: up(T[j].y), c: up(T[j].c) }; z.e = std(T[j]); z.row = put(z.e, `Multiply the ${NTH[j]} equation by ${m}.`, [z.row]); });
  const plus = T[0][v].n === -T[1][v].n, at = (t: Three): number => (eqQ(T[0][w], T[1][w]) ? t.c.n / t.c.d : t[w].n / t[w].d), turn = !plus && at(T[0]) < at(T[1]), [p, r] = turn ? [T[1], T[0]] : [T[0], T[1]], join = (k: V | 'c'): Q => add(p[k], plus ? r[k] : minus(r[k])), sum: Three = { x: join('x'), y: join('y'), c: join('c') }, gone = zero(sum[w]) ? 'both letters are gone' : `${v} is gone`;
  const row = put(std(sum), plus ? `Add the two equations, and ${gone}.` : `Take the ${NTH[turn ? 0 : 1]} equation from the ${NTH[turn ? 1 : 0]}, and ${gone}.`, [now[0].row, now[1].row]); if (zero(sum[w])) return out;
  const is = mul(sum.c, q(sum[w].d, sum[w].n)), last = one(std(sum), w, row); now.splice(0, 2, ...first); back(w, last, is); return out;
}
/** x = 7, y = 3 */
export const bothText = (a: Both, dec: boolean): string => `x = ${qText(a.x, dec)}, y = ${qText(a.y, dec)}`;
/** the letters that the child has found: x = 7 */
export const foundIn = (e: Eq): V | null => (isDone(e) ? lone(e) : null);
export const loneOf = lone;
export type { Answer };
