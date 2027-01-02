// (it. 1255) Number Line in the workshop: two numbers, also below zero ([−3], [2]): how far apart they are, or which one is greater
import { makeNlQ } from '../../model/nlModel';
import { EQ, Q, from, pick, subjectOf } from './subject';

const t = (n: number): string => (n < 0 ? `−${-n}` : String(n)), way = (v: number): unknown[] => (v < 0 ? [1, -v] : [0, v]);
export const numberLineTest = subjectOf({
  op: 'numline', make: makeNlQ, own: ['apart', 'cmp'],
  told: ({ k, a, b }) => { if (k === 'cmp') return { kind: 'cmp', vals: [...way(a), ...way(b), 0] }; const lo = Math.min(a, b), hi = Math.max(a, b); return { kind: 'apart', vals: hi > 0 ? [1, -lo, hi] : [0, -lo, hi - lo] }; },
  near: ({ a, b }, v) => [Math.abs(Math.abs(a) - Math.abs(b)), Math.abs(a) + Math.abs(b), v + 1, v - 1],
  typedSay: ({ k, a, b }) => (k === 'cmp' ? { pts: a < 0 && b < 0 ? 2 : 1, say: a < 0 && b < 0 ? 'both below zero' : 'which one is greater' } : { pts: a * b < 0 ? 2 : 3, say: a * b < 0 ? 'on two sides of zero' : 'on the same side of zero' }),
  shown: ({ k, a, b }) => (k === 'cmp' ? <><b>{t(a)}</b><small>or</small><b>{t(b)}:</b><small>greater</small>{Q}</> : <><b>{t(a)}</b><small>to</small><b>{t(b)}</b>{EQ}{Q}</>),
  rule: {
    sides: ['On the line', 'Compare'], neg: true, signs: ['to', 'or'], after: ['=', ':'], boxes: ['from', 'to', 'how far'], named: s => (s ? ['first', 'second'] : ['from', 'to']), third: s => (s ? 'the greater' : 'how far'), key: '', spots: () => ['sum'], spotNo: 'Here both numbers are known.',
    total: (a, b, _d, k) => (k === 'cmp' ? t(Math.max(a, b)) : String(Math.abs(a - b))),
    no: (a, b, _f, _d, k) => (Math.abs(a) > 9 || Math.abs(b) > 9 ? 'The line goes from −9 to 9.' : a === b ? 'Two different numbers, please.' : k !== 'cmp' && a >= 0 && b >= 0 ? 'One below zero: press the −.' : k !== 'cmp' && a * b === 0 ? 'Not 0: that is too easy.' : k !== 'cmp' && Math.abs(a - b) < 2 ? 'A little farther apart.' : ''),
    tour: { kind: 5, drag: 'We drag the minus and a 3 into the first box. Then a 2 into the second.', a: '−3', b: '2', is: 'The distance, 5, is worked out for us.', move: 'Here it stays on the distance.', ask: 'How far is it from minus 3 to 2?', asked: /How far/, other: 'On Compare we write minus 4 and minus 7. Which one is greater? Minus 4.', oa: '−4', ob: '−7', items: [{ a: -3, b: 2, find: 'sum', k: 'apart', pts: 2 }, { a: -4, b: -7, find: 'sum', k: 'cmp', pts: 2 }, { a: -6, b: 4, find: 'sum', k: 'apart', pts: 2 }], still: true },
  },
  kinds: [
    { id: 'read', say: 'Read the line', eg: 'where is it', side: 0, pts: 1, few: q => `read the line: ${q.answer}` }, { id: 'write', say: 'Words to numbers', eg: '5 below zero', side: 0, pts: 1, few: q => `in words: ${q.answer}` }, { id: 'opp', say: 'Opposites', eg: 'of −5: 5', side: 0, pts: 1, of: ['opp', 'opp', 'twice'], few: (_q, a) => a.replace('What is the ', '').replace('?', ' = ?').replace('the opposite of ', '') },
    { id: 'abs', say: 'Absolute value', eg: '|−7| = 7', side: 0, pts: 2, few: (_q, a) => a }, { id: 'fracs', say: 'Parts of a step', eg: '−1 1/2', side: 0, pts: 3, of: ['frac'], few: q => `parts of a step: ${q.answer.replace(/ = .*/, '')}` }, { id: 'aparts', say: 'How far apart', eg: '−3 to 2', side: 0, pts: 2, typed: () => { const a = -from(1, 8); let b = pick([from(1, 8), -from(1, 9)]); if (Math.abs(b - a) < 2) b = -b; return [a, b, 'sum', 'apart']; } },
    { id: 'cmps', say: 'Which is greater', eg: '−4 or −7', side: 1, pts: 2, typed: () => { const a = -from(1, 9); let b = pick([-from(1, 9), from(0, 6)]); if (b === a) b = -a; return Math.random() < 0.5 ? [a, b, 'sum', 'cmp'] : [b, a, 'sum', 'cmp']; } }, { id: 'order', say: 'In order', eg: '−6, −2, 3', side: 1, pts: 2, few: q => `in order: ${q.answer}` }, { id: 'absc', say: 'Absolute values', eg: '|−6| ? |4|', side: 1, pts: 3, few: (_q, a) => a.replace(/\. Which.*/, '') },
    { id: 'debt', say: 'Money owed', eg: '−5 dollars', side: 1, pts: 3 }, { id: 'walk', say: 'Over zero', eg: '9° warmer', side: 1, pts: 3, few: (_q, a) => a.replace(/^.* was (\S+) degrees.* got (\d+) .*$/, '$1°, then $2° warmer') }, { id: 'slip', say: 'Find the mistake', eg: '−7 > −4', side: 1, pts: 3 },
  ],
});
