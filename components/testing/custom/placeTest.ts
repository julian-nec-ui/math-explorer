// (it. 1250) a Custom test of Place Value → the questions of its own test (../probTry.tsx ProbTest): each made by the subject's maker from the numbers chosen in the workshop
import type { ProbCustom } from '../probTry';
import type { Find } from '../model/additionModel';
import { rngOf, type Rng } from '../model/probModel';
import { placeOf, type PlaceKind } from '../model/pvModel';
import type { CustomItem } from './customModel';
import { place } from './placeRules';

/** four to pick from: the right one and the usual mistakes (the digits the other way round, added up, 14 ones written as they are), never below zero */
const near = ({ k, a, b }: CustomItem, v: number, r: Rng): string[] => {
  const n = a * 10 + b, back = b < 10 ? b * 10 + a : a * 100 + b;
  const l = k === 'tens' || k === 'ones' ? [k === 'tens' ? b : a, n, v + 1, v - 1] : k === 'expanded' || k === 'digit' ? [v === b ? a : b, v === b ? b * 10 : a, v === b ? a * 10 : n, n]
    : k === 'tenMore' ? [2 * n - v, n + 1, n - 1, n] : [back, a + b, b > 9 ? n - 10 : n + 10, n + 1];
  const wrong = [...new Set([...l, v + 1, v + 2, v + 10, v + 3])].filter(x => x >= 0 && x !== v).slice(0, 3);
  return r.shuffle([v, ...wrong].map(String));
};
export const placeTest: ProbCustom = {
  op: 'place', rule: place,
  make: (t, seed) => {
    const r = rngOf(seed), items = t.mix ? r.shuffle(t.items) : t.items;
    return { pts: items.map(i => i.pts), qs: items.map(i => { const q = placeOf({ k: (i.k ?? 'build') as PlaceKind, a: i.a, b: i.b, find: i.find as Find }, t.view !== 'bare'); return t.answer === 'choice' && q.ans.t === 'num' ? { ...q, ans: { t: 'choice', v: String(q.ans.v), opts: near(i, q.ans.v, r) } } : q; }) };
  },
};
