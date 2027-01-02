// (it. 1256) Simplify Expressions in the workshop: parentheses to open, [3]([2]x + [5]), and a sum to factor, [6]x + [15]. Like terms, minuses, percents are made for the grown-up
import { gcd } from '../../../math/num';
import { makeSxQ } from '../../model/sxModel';
import { from, subjectOf } from '../six/subject';

const X = <i className="cs-x">x</i>, one = (n: number): string => (n === 1 ? '' : String(n)), it = (_q: unknown, ask: string): string => ask.replace(/\. (Which one|How many|Do they|What is).*/, '');
export const simplifyTest = subjectOf({
  op: 'simplify', make: makeSxQ, own: ['open', 'fact'],
  told: ({ k, a, b, d = 1 }) => { const g = gcd(a, b); return k === 'fact' ? { kind: 'factor', vals: [g, a / g, b / g, 0] } : { kind: 'open', vals: [a, b, d, 1] }; },
  near: () => [],
  typedSay: ({ k, a, b, d = 1 }) => (k === 'fact' ? { pts: a > 30 || b > 30 ? 3 : 2, say: `${gcd(a, b)} goes into both` } : { pts: a * b > 20 || a * d > 30 ? 2 : 1, say: `it is ${a * b}x + ${a * d}` }),
  shown: ({ k, a, b, d = 1 }) => (k === 'fact' ? <><b>{a}{X}</b><em>+</em><b>{b}</b><em>=</em><i className="cs-q">?</i></> : <><b>{a}({one(b)}{X}</b><em>+</em><b>{d})</b><em>=</em><i className="cs-q">?</i></>),
  rule: {
    sides: ['Open it', 'Factor it'], three: side => side === 0, most: [2, 2], most3: 2, signs: ['(', 'x +'], signs3: ['x +'], tail: [')'], after: ['=', '='], boxes: ['times', 'how many x', 'plus'], named: s => (s ? ['how many x', 'plus'] : (['times', 'how many x', 'plus'] as unknown as [string, string])), third: () => 'a product', key: '(+', spots: () => ['sum'], spotNo: 'Here it stays on the answer.',
    total: (a, b, d = 1, k) => { const g = gcd(a, b); return k === 'fact' ? `${g}(${one(a / g)}x + ${b / g})` : `${a * b}x + ${a * d}`; },
    no: (a, b, _f, d = 1, k) => (!a || !b || (k !== 'fact' && !d) ? 'A 0 makes no question here.' : k === 'fact' ? (gcd(a, b) < 2 ? 'No number goes into both.' : a === b ? 'Two different numbers, please.' : gcd(a, b) > 12 ? 'Smaller numbers, please.' : '') : a < 2 ? '1 times it changes nothing.' : a > 12 || b > 12 || d > 20 ? 'Smaller numbers, please.' : ''),
    tour: { kind: 1, drag: 'We tap 3 before the parentheses. Then 2 for how many x are inside, and 5 for what is added.', a: '3', b: '2', d: '5', is: 'The answer is worked out for us: 6x plus 15.', move: 'Here it stays on the answer.', ask: 'The student picks the one that is the same.', asked: /is the same/, other: 'On Factor it we write 6 and 15. The student finds the number that goes into both: it is 3.', oa: '6', ob: '15', od: '', items: [{ a: 3, b: 2, d: 5, find: 'sum', k: 'open', pts: 1 }, { a: 6, b: 15, find: 'sum', k: 'fact', pts: 2 }, { a: 7, b: 4, d: 6, find: 'sum', k: 'open', pts: 2 }], still: true },
  },
  kinds: [
    { id: 'opens', say: 'Open it', eg: '3(2x + 5)', side: 0, pts: 1, typed: () => [from(2, 9), from(1, 6), 'sum', 'open', undefined, from(1, 9)] }, { id: 'like', say: 'Like terms', eg: '3x + 4 + 5x', side: 0, pts: 1, of: ['like', 'count'], few: it }, { id: 'minus', say: 'With a minus', eg: '7x + 2 − 3x − 9', side: 0, pts: 2, few: it },
    { id: 'neg', say: 'A minus before it', eg: '−2(3x − 4)', side: 0, pts: 2, few: it }, { id: 'mixed', say: 'Open, then add', eg: '3(x + 2) + 4x', side: 0, pts: 3, of: ['mixed', 'two'], few: it }, { id: 'out', say: 'Take it away', eg: '9x − 2(3x + 1)', side: 0, pts: 3, few: it },
    { id: 'facts', say: 'Factor it', eg: '6x + 15', side: 1, pts: 2, typed: () => { for (;;) { const g = from(2, 9), p = from(1, 7), q = from(1, 9); if (gcd(p, q) === 1 && p !== q) return [g * p, g * q, 'sum', 'fact']; } } }, { id: 'same', say: 'The same, or not', eg: '3(x + 2), 3x + 2', side: 1, pts: 2, few: (_q, a) => a.replace(/\. Do they.*/, ''), }, { id: 'parts', say: 'Parts, decimals', eg: '1/2 x + 1/4 x', side: 1, pts: 3, of: ['frac', 'dec'], few: it },
    { id: 'price', say: 'Prices', eg: 'p + 20%', side: 1, pts: 2, of: ['price', 'twice'], few: q => `a price: ${q.answer}` }, { id: 'around', say: 'Around a shape', eg: 'its sides with x', side: 1, pts: 3, few: q => `around it: ${q.answer}` }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
