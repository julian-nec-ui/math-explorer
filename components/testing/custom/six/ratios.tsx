// (it. 1255) Ratios in the workshop. Equal ratios: [6] : [9] in its simplest form, or one of the two missing (2 : 3 = 6 : ?). Rates: [4] things for $[12], so how much is one
import { makeRa } from '../../model/raModel';
import { gcd } from '../../../math/num';
import { EQ, Q, from, pick, subjectOf } from './subject';

const LOW = [[1, 2], [2, 3], [3, 4], [1, 3], [2, 5], [3, 5], [4, 5], [3, 2], [5, 2], [4, 3], [5, 3], [1, 4], [5, 6]] as const;
const ratio = (find: 'sum' | 'a' | 'b', hi: number): [number, number, 'sum' | 'a' | 'b', string] => { const [a, b] = pick(LOW), k = from(2, hi); return [a * k, b * k, find, 'simp']; };
const equalFew = (q: { answer: string }): string => { const m = q.answer.match(/^(\d+ : \d+) .*= (\d+ : \d+)(?:, not (\d+ : \d+))?/); return m ? `${m[1]} and ${m[3] ?? m[2]}: equal?` : q.answer; };
export const ratiosTest = subjectOf({
  op: 'ratios', make: makeRa, own: ['simp', 'rate'],
  told: ({ k, a, b, find }) => { const g = gcd(a, b); return k === 'rate' ? { kind: 'unitRate', vals: [b / a, a] } : find === 'sum' ? { kind: 'simplify', vals: [a / g, b / g, g] } : { kind: 'scaleMiss', vals: [a / g, b / g, g, find === 'a' ? 1 : 0] }; },
  near: ({ k, a, b, find }, v) => (k === 'rate' ? [b - a, b, a, v + 1] : find === 'a' ? [b - (b - a) / gcd(a, b), b, v + 1] : [a + (b - a) / gcd(a, b), a, v + 1]),
  typedSay: ({ k, a, b, find }) => { const g = gcd(a, b); return k === 'rate' ? { pts: b > 40 ? 2 : 1, say: 'the price of one' } : find !== 'sum' ? { pts: 2, say: `${a / g} : ${b / g}, times ${g}` } : { pts: g > 5 ? 3 : 2, say: `divide both by ${g}` }; },
  shown: ({ k, a, b, find }) => (k === 'rate' ? <><b>{a}</b><small>for</small><b>${b},</b><b>1</b><small>for</small>{Q}</> : find === 'sum' ? <><b>{a} : {b}</b>{EQ}{Q}</> : <><b>{a / gcd(a, b)} : {b / gcd(a, b)}</b>{EQ}{find === 'a' ? Q : <b>{a}</b>}<b>:</b>{find === 'b' ? Q : <b>{b}</b>}</>),
  rule: {
    sides: ['Equal ratios', 'Rates'], signs: [':', 'for $'], boxes: ['blue', 'green', 'simplest'], named: s => (s ? ['things', 'dollars'] : ['blue', 'green']), third: s => (s ? 'for one' : 'simplest'), key: ':', spots: s => (s ? ['sum'] : ['sum', 'b', 'a']), spotNo: 'Here the price of one is asked.',
    total: (a, b, _d, k) => (k === 'rate' ? `$${b / a}` : `${a / gcd(a, b)} : ${b / gcd(a, b)}`),
    no: (a, b, _f, _d, k) => (a < 1 || b < 1 ? 'A 0 makes no ratio.' : k === 'rate' ? (a < 2 ? 'Two things or more.' : a > 12 ? 'Up to 12 things.' : b % a ? 'One should cost whole dollars.' : '') : a === b ? 'Two different numbers, please.' : gcd(a, b) < 2 ? 'This is its simplest form.' : ''),
    tour: { kind: 3, drag: 'We drag a 6 to the blue. Then a 9 to the green.', a: '6', b: '9', is: 'The simplest form, 2 to 3, is worked out for us.', move: 'We can drag it onto the green.', ask: '2 to 3 is the same as 6 to what?', asked: /6 to what/, other: 'On Rates we write 4 things for 12 dollars. How much is one? 3 dollars.', oa: '4', ob: '12', items: [{ a: 6, b: 9, find: 'sum', k: 'simp', pts: 2 }, { a: 6, b: 9, find: 'b', k: 'simp', pts: 2 }, { a: 4, b: 12, find: 'sum', k: 'rate', pts: 1 }] },
  },
  kinds: [
    { id: 'read', say: 'Read a ratio', eg: 'blue to green', side: 0, pts: 1, lv: 1, few: q => q.answer.replace(/ \(.*/, '') }, { id: 'table', say: 'A ratio table', eg: '×1, ×2, ×3', side: 0, pts: 1, lv: 1, few: q => `table: ${q.answer.replace(/ = .*/, '')} = ?` }, { id: 'missing', say: 'Missing number', eg: '2 : 3 = 6 : ?', side: 0, pts: 2, typed: () => ratio(pick(['a', 'b'] as const), 6) },
    { id: 'simple', say: 'Simplest form', eg: '12 : 18', side: 0, pts: 2, typed: () => ratio('sum', 7) }, { id: 'equalQ', say: 'Equal or not', eg: '2 : 3 and 8 : 12', side: 0, pts: 2, few: equalFew }, { id: 'part', say: 'Part of the whole', eg: 'blue of all', side: 0, pts: 2, few: q => `blue is ${q.answer.replace(/^.*: /, '')}` },
    { id: 'rates', say: 'The price of one', eg: '4 for $12', side: 1, pts: 1, typed: () => { const a = from(2, 8); return [a, a * from(2, 9), 'sum', 'rate']; } }, { id: 'speed', say: 'In one hour', eg: '60 miles in 4', side: 1, pts: 2, lv: 3, few: q => q.answer.replace(/ = .*/, ' = ?') }, { id: 'many', say: 'The price of many', eg: '3 for $6, 5 = ?', side: 1, pts: 3, few: (_q, a) => a.replace(' cost ', ' for ').replace('. How much do ', ', ').replace(' cost?', ' for ?') },
    { id: 'better', say: 'The better buy', eg: '4 for $12 or …', side: 1, pts: 3, few: q => (q.ans.t === 'choice' ? `${q.ans.opts[0]} or ${q.ans.opts[1]}` : '') }, { id: 'total', say: 'Share a total', eg: '20 in 2 : 3', side: 1, pts: 3, few: q => `${q.answer.replace(/ ÷.*/, '')} shared: ${q.answer.replace(/^.*= /, '')}` }, { id: 'slipR', say: 'Equal? Harder', eg: '21 : 28', side: 1, pts: 3, of: ['equalQ'], lv: 3, few: equalFew },
  ],
});
