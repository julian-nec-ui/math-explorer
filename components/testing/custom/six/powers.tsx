// (it. 1255) Powers in the workshop. Powers: [2] to the power of [5]; the ? on the answer, on the exponent, or (in a square) on the base. In a sum: [3]² + [4]²
import { makePoQ } from '../../model/poModel';
import { pw } from '../../../math/power';
import { EQ, Q, from, pick, subjectOf } from './subject';

const P = ({ b, n }: { b: React.ReactNode; n: React.ReactNode }) => <span className="cs-pw"><b>{b}</b><sup>{n}</sup></span>;
const SMALL = [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [3, 4], [3, 5], [4, 4], [5, 4], [6, 3], [7, 3], [1, 6]] as const;
export const powersTest = subjectOf({
  op: 'powers', make: makePoQ, own: ['pow', 'two'],
  told: ({ k, a, b, find }) => (k === 'two' ? { kind: 'long', vals: [0, a, b, 2] } : find === 'b' ? { kind: 'expo', vals: [[a, b]] } : find === 'a' ? { kind: 'side', vals: [a] } : b === 2 && a > 2 && a < 11 ? { kind: 'sq', vals: [a] } : b === 3 && a < 6 ? { kind: 'cube', vals: [a] } : { kind: 'value', vals: [[a, b]] }),
  near: ({ k, a, b, find }, v) => (k === 'two' ? [(a + b) ** 2, 2 * a + 2 * b, a + b] : find === 'b' ? [a ** b / a, v + 1, v - 1] : find === 'a' ? [a * a / 2, a * 2, v + 1] : [a * b, b ** a, a ** (b - 1), a + b]),
  typedSay: ({ k, a, b, find }) => (k === 'two' ? { pts: a > 5 || b > 5 ? 3 : 2, say: 'the powers come first' } : find === 'b' ? { pts: 2, say: 'the exponent is missing' } : find === 'a' ? { pts: 3, say: 'the side of a square' } : a === 10 ? { pts: 1, say: `${b} zeros` } : b === 2 ? { pts: a > 9 ? 2 : 1, say: 'squared' } : b === 3 ? { pts: 2, say: 'cubed' } : { pts: a ** b > 100 ? 3 : 2, say: `${b} times the same number` }),
  shown: ({ k, a, b, find }) => (k === 'two' ? <><P b={a} n={2} /><em>+</em><P b={b} n={2} />{EQ}{Q}</> : <><P b={find === 'a' ? Q : a} n={find === 'b' ? Q : b} />{EQ}{find === 'sum' ? Q : <b>{(a ** b).toLocaleString('en-US')}</b>}</>),
  rule: {
    sides: ['A power', 'In a sum'], signs: ['', '² +'], after: ['=', '² ='], boxes: ['base', 'exponent', 'the answer'], named: s => (s ? ['squared', 'squared'] : ['base', 'exponent']), third: () => 'the answer', key: '^+',
    spots: s => (s ? ['sum'] : ['sum', 'b', 'a']), spotNo: 'Here the student works it out.', ask: () => 'sum', box: (to, s) => (to === 'b' && !s ? 'one' : 'two'), pow: s => !s,
    total: (a, b, _d, k) => (k === 'two' ? a * a + b * b : a ** b).toLocaleString('en-US'),
    no: (a, b, find, _d, k) => (k === 'two' ? (a < 1 || b < 1 ? 'A 0 makes no question here.' : a > 20 || b > 20 ? 'Up to 20 squared.' : '') : a < 1 || (a === 1 && find !== 'sum') ? 'The base begins at 2.' : b < 2 ? 'The exponent begins at 2.' : b > 7 || a ** b > 1e6 ? 'Too big: take a smaller one.' : find === 'a' && (b !== 2 || a < 3 || a > 12) ? 'Only a square asks for the base.' : ''),
    tour: { kind: 2, drag: 'We drag a 2 to the base. Then a 5 to the exponent, the small number up there.', a: '2', b: '5', is: 'The answer, 32, is worked out for us.', move: 'We can drag it onto the exponent.', ask: '2 to which power is 32?', asked: /to which power/, other: 'On In a sum we write two squares: 3 squared plus 4 squared. The powers come first.', oa: '3', ob: '4', items: [{ a: 2, b: 5, find: 'sum', k: 'pow', pts: 2 }, { a: 3, b: 4, find: 'b', k: 'pow', pts: 2 }, { a: 7, b: 2, find: 'sum', k: 'pow', pts: 1 }] },
  },
  kinds: [
    { id: 'sq', say: 'Squares', eg: '7²', side: 0, pts: 1, typed: () => [from(3, 10), 2, 'sum', 'pow'] }, { id: 'cube', say: 'Cubes', eg: '4³', side: 0, pts: 2, typed: () => [pick([2, 3, 4, 5, 10]), 3, 'sum', 'pow'] },
    { id: 'val', say: 'Other powers', eg: '2⁵', side: 0, pts: 2, typed: () => { const [a, b] = pick(SMALL); return [a, b, 'sum', 'pow']; } }, { id: 'ten', say: 'Powers of 10', eg: '10⁴', side: 0, pts: 1, typed: () => [10, from(2, 6), 'sum', 'pow'] },
    { id: 'expo', say: 'Missing exponent', eg: <span>2<sup>?</sup> = 32</span>, side: 0, pts: 2, typed: () => { const [a, b] = pick([...SMALL.slice(0, -1), [6, 2], [9, 2], [10, 4], [10, 3]] as const); return [a, b, 'b', 'pow']; } },
    { id: 'cmp', say: 'Which is greater', eg: '2⁵ or 5²', side: 0, pts: 2, few: q => (q.ans.t === 'choice' ? `${q.ans.opts[0]} or ${q.ans.opts[1]}: greater?` : '') },
    { id: 'order', say: 'What comes first', eg: '2 + 3 · 4²', side: 1, pts: 2 }, { id: 'paren', say: 'Parentheses', eg: '(2 + 3)² − 4', side: 1, pts: 3 }, { id: 'expr', say: 'With x', eg: `${pw('x', 2)} + 5`, side: 1, pts: 2, few: (_q, a) => a.replace(/^What is /, '').replace(/, when x is (\d+)\?$/, ', x = $1') },
    { id: 'frac', say: 'A fraction', eg: '(2/3)²', side: 1, pts: 3 }, { id: 'story', say: 'Stories', eg: 'twice as many', side: 1, pts: 3 }, { id: 'slip', say: 'Find the mistake', eg: '5³ = 15', side: 1, pts: 3 },
  ],
});
