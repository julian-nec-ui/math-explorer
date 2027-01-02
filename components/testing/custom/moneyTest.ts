// (it. 1251) a Custom test of Money & Time → the questions of its own test (../probTry.tsx ProbTest): each made by the subject's maker, from the coins and clocks chosen in the
// workshop, or from the seed it was made with
import type { ProbCustom } from '../probTry';
import { rngOf, type Rng } from '../model/probModel';
import { mtOf, type MtKind } from '../model/mtModel';
import type { CustomItem } from './customModel';
import { coinsOf, money } from './moneyRules';

/** four to pick from: the right one and the usual mistakes (the coins counted, not their money; the number on the clock for its minutes; 4 PM as 400) */
const near = ({ k, a }: CustomItem, v: number, r: Rng): string[] => {
  const l = k === 'coins' ? [coinsOf(a).length, v + 5, v - 5, v + 10] : k === 'coinValue' ? [25, 10, 5, 1] : k === 'change' ? [v + 10, v - 5, 100 - v, v + 5] : k === 'minutes' ? [v / 5, v + 5, v - 5, v + 10] : k === 'hourHand' ? [12, v % 12 + 1, v > 1 ? v - 1 : 11, 6]
    : k === 'digitalHands' ? [v * 5, v % 12 + 1, v - 1, 12] : k === 'mil12to24' ? [v >= 1300 ? v - 1200 : v + 1200, v >= 1300 ? v - 200 : v + 100, v + 1000 > 2359 ? v - 100 : v + 1000, v - 100] : [];
  const wrong = [...new Set([...l, v + 1, v + 2, v + 3])].filter(x => x > 0 && x !== v).slice(0, 3);
  return r.shuffle([v, ...wrong].map(String));
};
export const moneyTest: ProbCustom = {
  op: 'money', rule: money,
  make: (t, seed) => {
    const r = rngOf(seed), items = t.mix ? r.shuffle(t.items) : t.items;
    return { pts: items.map(i => i.pts), qs: items.map(i => { const q = mtOf({ k: (i.k ?? 'readClock') as MtKind | 'coins', a: i.a, b: i.b }, { coins: i.k === 'coins' ? coinsOf(i.a) : [], mixed: t.view === 'bare', r }); return t.answer === 'choice' && q.ans.t === 'num' ? { ...q, ans: { t: 'choice', v: String(q.ans.v), opts: near(i, q.ans.v, r) } } : q; }) };
  },
};
