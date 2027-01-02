// (it. 1253) a Custom test of Equal fractions → the questions of its own test (../probTry.tsx ProbTest), each from the numbers chosen in the workshop (efOf, ../model/efModel.tsx)
import type { ProbCustom } from '../probTry';
import { efOf } from '../model/efModel';
import { rngOf, type Rng } from '../model/probModel';
import type { CustomItem } from './customModel';
import { equal } from './equalRules';

/** four to pick from: the right one and the usual mistakes: as much added to the top as to the bottom, the number it was multiplied by, the top that was there */
const near = ({ a, b, d = 2, e = 2, find }: CustomItem, v: number, r: Rng): string[] => {
  const top = find === 'b', k = e > d ? e / d : d / e, l = [Math.abs(top ? a + e - d : d + b - a), k, top ? a : d];
  return r.shuffle([v, ...[...new Set([...l, v + 1, v - 1, v + 2, v + 3])].filter(x => x > 0 && x !== v).slice(0, 3)].map(String));
};
/** the simplest form: not divided enough, only the top divided, a fraction beside it */
const simpler = ({ a, b, d = 2, e = 2 }: CustomItem, r: Rng): string[] => {
  const k = a / b, half = [2, 3].find(p => k % p === 0 && k > p), l: [number, number][] = [...(half ? [[a / half, d / half] as [number, number]] : []), [b, d], [b + 1, e + 1], [b, e + 1], [b + 1, e], [b, e + 2]], out = new Set<string>();
  for (const [x, y] of l) if (out.size < 3 && x < y && !(x === b && y === e)) out.add(`${x}/${y}`);
  return r.shuffle([`${b}/${e}`, ...out]);
};
export const equalTest: ProbCustom = {
  op: 'equal', rule: equal,
  make: (t, seed) => {
    const r = rngOf(seed), items = t.mix ? r.shuffle(t.items) : t.items;
    return { pts: items.map(i => i.pts), qs: items.map(i => {
      const q = efOf({ k: i.k ?? 'eq', a: i.a, b: i.b, d: i.d ?? 2, e: i.e ?? 2, find: i.find }, t.view === 'column');
      return t.answer !== 'choice' || q.ans.t === 'choice' ? q : q.ans.t === 'num' ? { ...q, ans: { t: 'choice', v: String(q.ans.v), opts: near(i, q.ans.v, r) } } : { ...q, ans: { t: 'choice', v: `${i.b}/${i.e}`, opts: simpler(i, r) } };
    }) };
  },
};
