// (it. 1256) Proportions in the workshop: y = [4] · [7], the ? on y, on x or on k; and how many for one, [28] miles in [4] hours. Graphs, equal ratios, better buys are made for the grown-up
import { makePp, type PpKind } from '../../model/ppModel';
import type { ProbQ, Rng } from '../../model/probModel';
import { makeRa, type RaKind } from '../../model/raModel';
import { EQ, Q, from, subjectOf } from '../six/subject';

/** three kinds are those of Ratios */
const RATES: readonly string[] = ['speed', 'many', 'better'], make = (kind: string, r: Rng, lv: number): ProbQ => (RATES.includes(kind) ? makeRa(kind as RaKind, r, lv) : makePp(kind as PpKind, r, lv)), last = (w: string) => (q: { answer: string }): string => `${w}: ${q.answer.replace(/^.*= /, '')}`;
export const proportionsTest = subjectOf({
  op: 'proportions', make, own: ['kx', 'one'],
  told: ({ k, a, b, find }) => (k === 'one' ? { kind: 'unitRate', vals: [a / b, b] } : find === 'a' ? { kind: 'findK', vals: [a] } : { kind: find === 'b' ? 'missX' : 'missY', vals: [a, b] }),
  near: ({ k, a, b, find }, v) => (k === 'one' ? [a - b, a + b, v + 1, v - 1] : find === 'sum' ? [a + b, v + a, v - a, v + 1] : [a * b - a, v + 1, v - 1, v + 2]),
  typedSay: ({ k, a, b, find }) => (k === 'one' ? { pts: a > 60 ? 3 : 2, say: `${a} ÷ ${b} for one` } : find === 'a' ? { pts: 1, say: 'find k' } : find === 'b' ? { pts: 2, say: 'back to x' } : { pts: a * b > 60 ? 2 : 1, say: `k is ${a} in every column` }),
  shown: ({ k, a, b, find }) => (k === 'one' ? <><b>{a}</b><small>in</small><b>{b}</b><em>→</em>{Q}<small>in 1</small></> : <><b>y</b>{EQ}{find === 'a' ? Q : <b>{a}</b>}<em>·</em>{find === 'b' ? Q : <b>{b}</b>}{EQ}{find === 'sum' ? Q : <b>{a * b}</b>}</>),
  rule: {
    sides: ['y = k · x', 'For one'], signs: ['·', 'in'], after: ['=', '→'], most: [3, 2], boxes: ['k', 'x', 'y'], named: s => (s ? ['miles', 'hours'] : ['k', 'x']), third: s => (s ? 'in one hour' : 'y'), key: 'x*×/', spots: s => (s ? ['sum'] : ['sum', 'b', 'a']), spotNo: 'Here it stays on the answer.',
    total: (a, b, _d, k) => String(k === 'one' ? a / b : a * b),
    no: (a, b, _f, _d, k) => (!a || !b ? 'A 0 makes no question here.' : k === 'one' ? (b < 2 ? 'From 2 hours up.' : b > 12 ? 'Up to 12 hours, please.' : a % b ? 'It should come out whole.' : a <= b ? 'More miles than hours.' : '') : a < 2 ? 'k goes from 2 up.' : a > 20 ? 'k goes up to 20.' : b < 4 ? 'x from 4 up: 1, 2, 3 are there.' : b > 20 ? 'x goes up to 20.' : ''),
    tour: { kind: 0, drag: 'We drag a 4 into the first box: that is k. Then a 7 into the second, for x.', a: '4', b: '7', is: 'y, 28, is worked out for us.', move: 'We can drag it onto x.', ask: 'k is 4, and y is 28. What is x?', asked: /What is x/, other: 'On For one we write 28 and 4: 28 miles in 4 hours. How many miles is that in one hour? 7.', oa: '28', ob: '4', items: [{ a: 4, b: 7, find: 'sum', k: 'kx', pts: 1 }, { a: 4, b: 7, find: 'b', k: 'kx', pts: 2 }, { a: 28, b: 4, find: 'sum', k: 'one', pts: 2 }] },
  },
  kinds: [
    { id: 'ys', say: 'The missing y', eg: 'k = 4, x = 7', side: 0, pts: 1, typed: () => [from(2, 9), from(4, 12), 'sum', 'kx'] }, { id: 'xs', say: 'The missing x', eg: 'k = 4, y = 28', side: 0, pts: 2, typed: () => [from(2, 9), from(4, 12), 'b', 'kx'] }, { id: 'ks', say: 'Find k', eg: 'from a table', side: 0, pts: 1, typed: () => [from(2, 12), from(4, 9), 'a', 'kx'] },
    { id: 'isProp', say: 'Is it, or not', eg: 'a table', side: 0, pts: 2, few: q => `proportional: ${q.ans.t === 'choice' ? q.ans.v.replace(/, .*/, '').toLowerCase() : ''}` }, { id: 'graphK', say: 'On a graph', eg: 'a line through 0', side: 0, pts: 2, few: last('on a graph, k') }, { id: 'equation', say: 'The equation', eg: 'y = 4x', side: 0, pts: 2, few: q => `the equation: ${q.ans.t === 'choice' ? q.ans.v : ''}` },
    { id: 'ones', say: 'For one', eg: '28 in 4 hours', side: 1, pts: 1, typed: () => { const b = from(2, 9); return [b * from(2, 12), b, 'sum', 'one']; } }, { id: 'solve', say: 'Two equal ones', eg: '3/4 = 9/?', side: 1, pts: 2, few: q => q.answer.replace(/^(\d+) × \d+ = (\d+), so (\d+) .*$/, '$1/$3 = $2/?') }, { id: 'speed', say: 'How fast', eg: '90 miles, 3 hours', side: 1, pts: 2, few: q => `how fast: ${q.answer.replace(/^.*= /, '').replace(/ in 1 .*/, '')}` },
    { id: 'many', say: 'And for more', eg: '3 for $6, 7 for', side: 1, pts: 3, few: last('and for more') }, { id: 'better', say: 'The better buy', eg: 'two stores', side: 1, pts: 3, few: q => `better: ${q.ans.t === 'choice' ? q.ans.v : ''}` }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
