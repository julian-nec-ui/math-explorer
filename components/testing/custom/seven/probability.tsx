// (it. 1256) Probability in the workshop: a jar with [3] balls of one color and [5] of another; and how often to expect it, with a coin (2) or a die (6), in [60] tries
import { makeProb } from '../../model/probModel';
import { EQ, Q, from, pick, subjectOf } from '../six/subject';

const event = (q: { answer: string }): string => q.answer.replace(/^(P \(.*?\)) = .*$/, '$1');
export const probabilityTest = subjectOf({
  op: 'probability', make: makeProb as never, own: ['jar', 'often'],
  told: ({ k, a, b }) => (k === 'often' ? { kind: 'predict', vals: [b === 6 ? 1 : 0, a] } : { kind: 'one', vals: [a, b, (xs: readonly unknown[]) => xs[0]], lv: 0 }),
  near: ({ a, b }, v) => [a / (b === 6 ? 2 : 6), v + 10, b, v * 2],
  typedSay: ({ k, a, b }) => (k === 'often' ? { pts: 2, say: b === 6 ? 'a 6, with a die' : 'heads, with a coin' } : { pts: 1, say: `${a} out of ${a + b}` }),
  shown: ({ k, a, b }) => (k === 'often' ? <><b>{a}</b><small>{b === 6 ? 'rolls of a die' : 'coin tosses'}</small><em>→</em>{Q}</> : <><b>{a}</b><small>and</small><b>{b}</b><small>balls: P</small>{EQ}{Q}</>),
  rule: {
    sides: ['A jar', 'How often'], signs: ['and', '÷'], after: ['→', '='], most: [3, 2], boxes: ['of one color', 'of another', 'how likely'], named: s => (s ? ['tries', '2 or 6'] : ['one color', 'another']), third: s => (s ? 'how many' : 'the first one'), key: '+', box: (to, s) => (to === 'b' && s ? 'one' : undefined) as never, spots: () => ['sum'], spotNo: 'Here it stays on the answer.',
    total: (a, b, _d, k) => (k === 'often' ? String(a / b) : <span className="cs-f"><b>{a}</b><i aria-hidden="true" /><b>{a + b}</b></span>), said: (a, b, _d, k) => (k === 'often' ? `about ${a / b}` : `${a} of ${a + b}`),
    no: (a, b, _f, _d, k) => (!a || !b ? 'A 0 makes no question here.' : k === 'often' ? (b !== 2 && b !== 6 ? '2 is a coin, 6 is a die.' : a % b ? `${b} should go into the tries.` : a < 10 ? 'From 10 tries up.' : '') : a === b ? 'Two different numbers, please.' : a + b > 20 ? 'Up to 20 balls in a jar.' : ''),
    tour: { kind: 0, drag: 'We drag a 3 into the first box: 3 balls of one color. Then a 5, of another color.', a: '3', b: '5', is: 'How likely it is, 3 out of 8, is worked out for us.', move: 'Here it stays on the answer.', ask: 'What is the probability of the first color?', asked: /probability of/, other: 'On How often we write 60 tries, and 6 for a die. How many 6s should we get? About 10.', oa: '60', ob: '6', items: [{ a: 3, b: 5, find: 'sum', k: 'jar', pts: 1 }, { a: 60, b: 6, find: 'sum', k: 'often', pts: 2 }, { a: 2, b: 7, find: 'sum', k: 'jar', pts: 1 }], still: true },
  },
  kinds: [
    { id: 'jars', say: 'One color', eg: '3 and 5 balls', side: 0, pts: 1, typed: () => { for (;;) { const a = from(1, 7), b = from(1, 7); if (a !== b && a + b > 2) return [a, b, 'sum', 'jar']; } } }, { id: 'bigs', say: 'More colors', eg: 'up to four', side: 0, pts: 2, of: ['one'], few: q => `more colors: ${event(q)}` }, { id: 'not', say: 'Not that one', eg: 'P (not blue)', side: 0, pts: 2, few: event },
    { id: 'or', say: 'One or the other', eg: 'blue or green', side: 0, pts: 2, few: event }, { id: 'die', say: 'A die', eg: 'an even number', side: 0, pts: 2, few: event }, { id: 'scale', say: 'How likely', eg: 'never, or sure', side: 0, pts: 1, few: q => `how likely: ${q.ans.t === 'choice' ? q.ans.v : ''}` },
    { id: 'oftens', say: 'How often', eg: '60 rolls', side: 1, pts: 2, typed: () => { const b = pick([2, 6]); return [b === 6 ? pick([30, 60, 90, 120, 180, 300]) : pick([20, 40, 60, 100, 200, 500]), b, 'sum', 'often']; } }, { id: 'exp', say: 'What we saw', eg: '12 of 20 tosses', side: 1, pts: 2, few: q => `we saw: ${q.answer.replace(/ [=→].*/, '')}` }, { id: 'coins', say: 'Two coins', eg: 'both heads', side: 1, pts: 2, of: ['and'], lv: 1, few: event },
    { id: 'pairs', say: 'Coins and dice', eg: 'heads and a 6', side: 1, pts: 3, of: ['and'], first: [1], few: event }, { id: 'tree', say: 'A tree', eg: 'a coin, a ball', side: 1, pts: 2, lv: 1, few: event }, { id: 'trees', say: 'A bigger tree', eg: 'eight ends', side: 1, pts: 3, of: ['tree'], few: event },
  ],
});
