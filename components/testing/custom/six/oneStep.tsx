// (it. 1255) One-Step Equations in the workshop: [5] + x = [12], and [3]x = [12]; the student finds x. The other two signs, stories, bars, inequalities are made for the grown-up
import { makeOneQ } from '../../model/oneModel';
import { from, subjectOf } from './subject';

const X = <i className="cs-x">x</i>;
export const oneStepTest = subjectOf({
  op: 'onestep', make: makeOneQ, own: ['add', 'mult'],
  told: ({ k, a, b }) => (k === 'mult' ? (a === b / a ? { kind: 'tape', vals: [3, 0, 1, a, b / a] } : { kind: 'times', vals: [3, 0, a, b / a] }) : { kind: 'plus', vals: [b - a, 2, a] }),
  near: ({ k, a, b }, v) => (k === 'mult' ? [b - a, b * a, v + 1, v - 1] : [b + a, v + 1, v - 1, v + 10]),
  typedSay: ({ k, a, b }) => (k === 'mult' ? { pts: a > 9 || b > 81 ? 3 : 2, say: `divide both sides by ${a}` } : { pts: b > 50 ? 3 : b > 20 ? 2 : 1, say: `take ${a} from both sides` }),
  shown: ({ k, a, b }) => (k === 'mult' ? <><b>{a}{X}</b><em>=</em><b>{b}</b></> : <><b>{a}</b><em>+</em>{X}<em>=</em><b>{b}</b></>),
  rule: {
    sides: ['Plus, minus', 'Times, divide'], signs: ['+ x =', 'x ='], after: ['→', '→'], most: [3, 3], boxes: ['a number', 'makes', 'x'], third: () => 'x', key: '=', spots: () => ['sum'], spotNo: 'In an equation we look for x.',
    total: (a, b, _d, k) => String(k === 'mult' ? b / a : b - a),
    no: (a, b, _f, _d, k) => (a < 1 || b < 1 ? 'A 0 makes no question here.' : k === 'mult' ? (a < 2 ? '1 times x is x: take a bigger one.' : a > 20 ? 'Up to 20 times x.' : b % a ? 'x should be a whole number.' : b / a < 2 ? 'Then x is only 1.' : '') : b <= a ? 'Together it must be more.' : ''),
    tour: { kind: 0, drag: 'We drag a 5 into the first box. Then a 1 and a 2 into the second.', a: '5', b: '12', is: 'x, 7, is worked out for us.', move: 'In an equation it stays on x.', ask: 'The student finds x.', asked: /finds x/, other: 'On the other side we write 3 x makes 12. We divide both sides by 3, and x is 4.', oa: '3', ob: '12', items: [{ a: 5, b: 12, find: 'sum', k: 'add', pts: 1 }, { a: 3, b: 12, find: 'sum', k: 'mult', pts: 2 }, { a: 9, b: 30, find: 'sum', k: 'add', pts: 2 }], still: true },
  },
  kinds: [
    { id: 'adds', say: 'Plus', eg: '5 + x = 12', side: 0, pts: 1, typed: () => { const a = from(2, 15), x = from(3, 20); return [a, a + x, 'sum', 'add']; } }, { id: 'minus', say: 'Minus', eg: 'x − 4 = 9', side: 0, pts: 2, few: (_q, a) => a.replace(/\. What is x\?.*/, '') }, { id: 'tape', say: 'In bars', eg: 'x and 5: 12', side: 0, pts: 2, few: q => q.answer.replace(/, x = .*/, '') },
    { id: 'write', say: 'Which equation', eg: 'words to x', side: 0, pts: 2, few: q => `words: ${q.answer}` }, { id: 'dec', say: 'With decimals', eg: 'x + 2.5 = 6.5', side: 0, pts: 3, few: (q, a) => (/^x|^\d/.test(a) ? a.replace(/\. What is x\?.*/, '') : q.answer.replace(/, x = .*/, '')) }, { id: 'trap', say: 'Tricky stories', eg: '5 fewer', side: 0, pts: 3, few: q => `story: ${q.answer.replace(/, x = .*/, '')}` },
    { id: 'mults', say: 'Times', eg: '3x = 12', side: 1, pts: 2, typed: () => { const a = from(2, 9); return [a, a * from(2, 12), 'sum', 'mult']; } }, { id: 'div', say: 'Divided', eg: 'x ÷ 4 = 6', side: 1, pts: 2, few: (_q, a) => a.replace(/\. What is x\?.*/, '') }, { id: 'frac', say: 'A fraction of x', eg: '3/4 x = 6', side: 1, pts: 3, few: (_q, a) => a.replace(/\. What is x\?.*/, '') },
    { id: 'geo', say: 'Shapes, ribbons', eg: 'area 24, side 4', side: 1, pts: 2, few: q => `shape: ${q.answer.replace(/, x = .*/, '')}` }, { id: 'more', say: 'More or less', eg: 'x > 4', side: 1, pts: 2, of: ['line', 'limit'], few: q => `more or less: ${q.answer}` }, { id: 'who', say: 'Who is right?', eg: 'x = 4 or x = 5', side: 1, pts: 3, few: (_q, a) => `${a.replace(/\. .*/, '')}: who is right?` },
  ],
});
