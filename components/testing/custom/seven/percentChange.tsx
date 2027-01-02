// (it. 1256) Percent Change in the workshop: $[80] with [25]% off, or [25]% more; the ? stands on the new price, on the old one or on the percent. Two discounts, interest, guesses are made for the grown-up
import { makeChQ } from '../../model/chModel';
import { EQ, Q, pick, subjectOf, type Spot } from '../six/subject';

const now = (k: string | undefined, a: number, b: number): number => (a * (k === 'up' ? 100 + b : 100 - b)) / 100, last = (w: string) => (q: { answer: string }): string => `${w}: ${q.answer.replace(/^.*[=→] /, '')}`;
const OLD = [20, 40, 50, 60, 80, 100, 120, 150, 200, 240, 300], some = (ps: readonly number[], find: Spot, k: 'off' | 'up'): [number, number, Spot, string] => { for (;;) { const a = pick(OLD), b = pick(ps); if (Number.isInteger(now(k, a, b)) && now(k, a, b) !== b) return [a, b, find, k]; } };
export const percentChangeTest = subjectOf({
  op: 'pchange', make: makeChQ, own: ['off', 'up'],
  told: ({ k, a, b, find }) => (find === 'a' ? { kind: 'was', vals: [k === 'up' ? 0 : 1, a, b] } : find === 'b' ? { kind: 'more', vals: [a, b, k === 'up' ? 1 : 0] } : { kind: k === 'up' ? 'up' : 'sale', vals: [a, b] }),
  near: ({ k, a, b, find }, v) => (find === 'a' ? [now(k, now(k, a, b), b), now(k, a, b) + b, v + 10] : find === 'b' ? [Math.abs(now(k, a, b) - a), 100 - b, Math.round((Math.abs(now(k, a, b) - a) * 100) / now(k, a, b)), v + 5] : [(a * b) / 100, k === 'up' ? a + b : a - b, now(k === 'up' ? 'off' : 'up', a, b), v + 10]),
  typedSay: ({ k, a, b, find }) => (find === 'a' ? { pts: 3, say: 'back to the old price' } : find === 'b' ? { pts: 2, say: `how many percent ${k === 'up' ? 'more' : 'less'}` } : { pts: b % 10 ? 2 : 1, say: `${(a * b) / 100} ${k === 'up' ? 'more' : 'less'}` }),
  shown: ({ k, a, b, find }) => <>{find === 'a' ? Q : <b>${a}</b>}<em>{k === 'up' ? '+' : '−'}</em>{find === 'b' ? Q : <b>{b}</b>}<b>%</b>{EQ}{find === 'sum' ? Q : <b>${now(k, a, b)}</b>}</>,
  rule: {
    sides: ['Less', 'More'], signs: ['−', '+'], after: ['%=', '%='], most: [3, 3], boxes: ['before', 'percent', 'now'], named: () => ['before', 'percent'], third: () => 'now', key: '+-%', spots: () => ['sum', 'b', 'a'],
    total: (a, b, _d, k) => `$${now(k, a, b)}`, said: (a, b, _d, k) => `$${now(k, a, b)}`,
    no: (a, b, _f, _d, k) => (!a || !b ? 'A 0 changes nothing.' : a > 500 ? 'Up to $500, please.' : b % 5 ? 'Percents by fives: 5, 10, 15 …' : k === 'up' ? (b > 100 ? 'Up to 100% more.' : !Number.isInteger(now(k, a, b)) ? 'It should be whole dollars.' : '') : b > 90 ? 'Up to 90% off.' : !Number.isInteger(now(k, a, b)) ? 'It should be whole dollars.' : ''),
    tour: { kind: 0, drag: 'We drag an 8 and a 0 into the first box: 80 dollars. Then a 2 and a 5 for the percent.', a: '80', b: '25', is: 'The new price, 60 dollars, is worked out for us.', move: 'We can drag it onto the percent.', ask: 'From 80 to 60: how many percent less?', asked: /how many percent/, other: 'On More we write 40 and 30. A ticket cost 40 dollars, and now it is 30 percent more: 52.', oa: '40', ob: '30', items: [{ a: 80, b: 25, find: 'sum', k: 'off', pts: 2 }, { a: 80, b: 25, find: 'b', k: 'off', pts: 2 }, { a: 40, b: 30, find: 'sum', k: 'up', pts: 1 }] },
  },
  kinds: [
    { id: 'offs', say: 'On sale', eg: '$80, 25% off', side: 0, pts: 1, typed: () => some([10, 20, 25, 30, 40, 50], 'sum', 'off') }, { id: 'pcts', say: 'How many percent', eg: '$80 to $60', side: 0, pts: 2, typed: () => some([10, 20, 25, 30, 40, 50, 60], 'b', pick(['off', 'up'])) }, { id: 'wases', say: 'Before the sale', eg: '25% off: $60', side: 0, pts: 3, typed: () => some([10, 20, 25, 30, 40, 50], 'a', 'off') },
    { id: 'two', say: 'Two discounts', eg: '20%, then 10%', side: 0, pts: 3, few: last('two discounts') }, { id: 'best', say: 'Two coupons', eg: '25% or $15 off', side: 0, pts: 2, few: q => (q.ans.t === 'choice' ? q.ans.opts.slice(0, 2).join(', or ') : '') }, { id: 'error', say: 'A guess', eg: 'how far off', side: 0, pts: 3, few: last('a guess') },
    { id: 'ups', say: 'It costs more', eg: '$40, 30% more', side: 1, pts: 1, typed: () => some([10, 20, 25, 30, 50, 75], 'sum', 'up') }, { id: 'tips', say: 'Tip and tax', eg: '$60, tip 15%', side: 1, pts: 2, of: ['tip', 'bill'], few: last('tip and tax') }, { id: 'bank', say: 'In a bank', eg: '4% every year', side: 1, pts: 2, of: ['year', 'rate'], few: last('in a bank') },
    { id: 'factor', say: 'At once', eg: 'times 1.2', side: 1, pts: 2, few: q => q.answer.replace(/%? = .*/, '%: at once') }, { id: 'updown', say: 'Up, then down', eg: '+20%, −20%', side: 1, pts: 3, few: last('up, then down') }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
