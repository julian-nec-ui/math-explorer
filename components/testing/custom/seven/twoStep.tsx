// (it. 1256) Two-Step Equations in the workshop: three numbers, [3]x + [4] = [19], or [3](x + [4]) = [27]; the student finds x. Minuses, stories, fractions are made for the grown-up
import { makeTwoQ } from '../../model/twoModel';
import { from, subjectOf } from '../six/subject';

const X = <i className="cs-x">x</i>, root = (k: string | undefined, a: number, b: number, c: number): number => (k === 'par' ? c / a - b : (c - b) / a), eq = (_q: unknown, ask: string): string => ask.replace(/\. What is x\?.*/, '');
export const twoStepTest = subjectOf({
  op: 'twostep', make: makeTwoQ, own: ['lin', 'par'],
  told: ({ k, a, b, d = 0 }) => ({ kind: k === 'par' ? 'paren' : 'two', vals: [root(k, a, b, d), a, b, 1] }),
  near: ({ k, a, b, d = 0 }, v) => (k === 'par' ? [d / a + b, (d - b) / a, d / a, v + 1] : [(d + b) / a, d - b, v + b, v + 1]),
  typedSay: ({ k, a, b, d = 0 }) => { const x = root(k, a, b, d); return { pts: k === 'par' ? (d > 60 ? 3 : 2) : d > 60 || b > 14 ? 3 : 2, say: `x is ${x}` }; },
  shown: ({ k, a, b, d = 0 }) => (k === 'par' ? <><b>{a}({X}</b><em>+</em><b>{b})</b><em>=</em><b>{d}</b></> : <><b>{a}{X}</b><em>+</em><b>{b}</b><em>=</em><b>{d}</b></>),
  rule: {
    sides: ['Two steps', 'Parentheses'], three: true, most: [2, 2], most3: 3, signs: ['x +', '( x +'], signs3: ['=', ') ='], boxes: ['times', 'plus', 'makes'], named: () => ['times', 'plus', 'makes'] as unknown as [string, string], key: '+=', spots: () => ['sum'], spotNo: 'In an equation we look for x.',
    total: (a, b, d = 0, k) => String(root(k, a, b, d)),
    no: (a, b, _f, d = 0, k) => (!a || !b || !d ? 'A 0 makes no question here.' : a < 2 ? '1 times x is x: a bigger one.' : a > 20 ? 'Up to 20 times x.' : k === 'par' ? (d % a ? `${d} should be ${a} times something.` : d / a <= b ? 'Together it must be more.' : '') : d <= b ? 'Together it must be more.' : (d - b) % a ? 'x should be a whole number.' : ''),
    tour: { kind: 0, drag: 'We tap 3 for how many x there are, 4 for what is added, and 19 for what it makes.', a: '3', b: '4', d: '19', is: 'x is worked out for us: it is 5.', move: 'In an equation it stays on x.', ask: 'The student finds x.', asked: /finds x/, other: 'On Parentheses we write 3, 4 and 27: 3 times all of x plus 4 makes 27. So x is 5, again.', oa: '3', ob: '4', od: '27', items: [{ a: 3, b: 4, d: 19, find: 'sum', k: 'lin', pts: 2 }, { a: 3, b: 4, d: 27, find: 'sum', k: 'par', pts: 2 }, { a: 6, b: 9, d: 51, find: 'sum', k: 'lin', pts: 2 }], still: true },
  },
  kinds: [
    { id: 'lins', say: 'Times and plus', eg: '3x + 4 = 19', side: 0, pts: 2, typed: () => { const a = from(2, 9), b = from(2, 20); return [a, b, 'sum', 'lin', undefined, a * from(2, 12) + b]; } }, { id: 'minus', say: 'Times, minus', eg: '5x − 8 = 27', side: 0, pts: 2, few: eq }, { id: 'neg', say: 'Below zero', eg: '−3x + 4 = −11', side: 0, pts: 3, few: eq },
    { id: 'like', say: 'Put x together', eg: '2x + 3x − 1 = 9', side: 0, pts: 3, few: eq }, { id: 'decs', say: 'Parts, decimals', eg: '1/2 x + 3 = 7', side: 0, pts: 3, of: ['frac', 'dec'], few: eq }, { id: 'check', say: 'Does it work?', eg: 'x = 4?', side: 0, pts: 1, few: (_q, a) => a.replace(/\. Does (.*) work\?.*/, ': $1?') },
    { id: 'pars', say: 'Parentheses', eg: '3(x + 4) = 27', side: 1, pts: 2, typed: () => { const a = from(2, 7), b = from(1, 9); return [a, b, 'sum', 'par', undefined, a * (from(2, 12) + b)]; } }, { id: 'write', say: 'Which equation', eg: 'words to x', side: 1, pts: 2, few: q => `words: ${q.answer}` }, { id: 'story', say: 'Stories', eg: '4 tickets, a fee', side: 1, pts: 2, of: ['story', 'taxi'], few: q => `story: ${q.answer.replace(/, x = .*/, '')}` },
    { id: 'peri', say: 'A rectangle', eg: 'all around it', side: 1, pts: 3, few: q => `around it: ${q.answer.replace(/, x = .*/, '')}` }, { id: 'consec', say: 'In a row', eg: '14, 15, 16: 45', side: 1, pts: 3, few: q => `in a row: ${q.answer.replace(/, x = .*/, '')}` }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
