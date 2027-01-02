// (it. 1253) a Custom test of Tenths & hundredths → the questions of its own test (../probTry.tsx ProbTest), each from the numbers chosen in the workshop (thOf, ../model/thModel.tsx)
import type { ProbCustom } from '../probTry';
import { rngOf, type Rng } from '../model/probModel';
import { thOf } from '../model/thModel';
import type { CustomItem } from './customModel';
import { tenths, written } from './tenthsRules';

/** four to pick from: the right one and the usual mistakes: the other digit, the two added up (3/10 + 4/100 = 7/100), ten times too many */
const near = ({ k, a, b }: CustomItem, v: number, r: Rng): string[] => {
  const l = k === 'digits' ? [v === a ? b : a, a * 10 + b, a + b] : k === 'add' ? [a + b, b * 10 + a, a * 100 + b] : [v === a * 10 && a ? a : v + 10, v % 10 && a ? b * 10 + a : v * 10, v + 5];
  return r.shuffle([v, ...[...new Set([...l, v + 1, v + 2, v + 3, v + 10])].filter(x => x > 0 && x !== v).slice(0, 3)].map(String));
};
/** 0.47 as a fraction: over 10, its digits one over the other, turned round */
const fracs = ({ a, b }: CustomItem, r: Rng): string[] => r.shuffle(b ? [`${a * 10 + b}/100`, `${a * 10 + b}/10`, `${a}/${b === a ? b + 1 : b}`, a === b ? `${a + b}/100` : `${b * 10 + a}/100`] : [`${a}/10`, `${a}/100`, `1/${a === 1 ? 2 : a}`, `${10 + a}/10`]);
export const tenthsTest: ProbCustom = {
  op: 'tenths', rule: tenths,
  make: (t, seed) => {
    const r = rngOf(seed), items = t.mix ? r.shuffle(t.items) : t.items;
    return { pts: items.map(i => i.pts), qs: items.map(i => {
      const q = thOf({ k: i.k ?? 'read', a: i.a, b: i.b, find: i.find, ...(i.k === 'cmp' ? { two: [written(i.a), written(i.b)] as const } : {}) }, t.view === 'column', r);
      return t.answer !== 'choice' || q.ans.t === 'choice' ? q : q.ans.t === 'num' ? { ...q, ans: { t: 'choice', v: String(q.ans.v), opts: near(i, q.ans.v, r) } } : { ...q, ans: { t: 'choice', v: i.b ? `${i.a * 10 + i.b}/100` : `${i.a}/10`, opts: fracs(i, r) } };
    }) };
  },
};
