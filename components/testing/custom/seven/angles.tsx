// (it. 1256) Angles in the workshop: one part of a right angle or of a straight line, [35]° of [90]°; or two angles, [70]° and [60]°, and the third one on the line or around the point
import { makeAnQ } from '../../model/anModel';
import { EQ, Q, from, pick, subjectOf } from '../six/subject';

const all = (a: number, b: number): 180 | 360 => (a + b <= 150 ? 180 : 360);
export const anglesTest = subjectOf({
  op: 'angles', make: makeAnQ, own: ['part', 'third'],
  told: ({ k, a, b }) => (k === 'third' ? { kind: all(a, b) === 180 ? 'three' : 'round', vals: [a, b] } : { kind: b === 90 ? 'comp' : 'supp', vals: [a, 1] }),
  near: ({ k, a, b }, v) => (k === 'third' ? [a + b, all(a, b) - a, (all(a, b) === 180 ? 360 : 180) - a - b, v + 10] : [(b === 90 ? 180 : 90) - a, v + 10, v - 10, a]),
  typedSay: ({ k, a, b }) => (k === 'third' ? { pts: 2, say: all(a, b) === 180 ? 'three on a straight line' : 'all the way around' } : { pts: a % 5 ? 2 : 1, say: b === 90 ? 'up to a right angle' : 'up to a straight line' }),
  shown: ({ k, a, b }) => (k === 'third' ? <><b>{a}°</b><em>+</em><b>{b}°</b><em>+</em>{Q}{EQ}<b>{all(a, b)}°</b></> : <><b>{a}°</b><em>+</em>{Q}{EQ}<b>{b}°</b></>),
  rule: {
    sides: ['The other part', 'The third one'], signs: ['of', '+'], after: ['→', '→'], most: [3, 3], boxes: ['one part', 'all of it', 'the other'], named: s => (s ? ['one angle', 'another'] : ['one part', 'all of it']), third: s => (s ? 'the third' : 'the other'), key: '+', spots: () => ['sum'], spotNo: 'Here the last angle is asked.',
    total: (a, b, _d, k) => `${k === 'third' ? all(a, b) - a - b : b - a}°`,
    no: (a, b, _f, _d, k) => (!a || !b ? 'An angle of 0 is no angle.' : k === 'third' ? (Math.min(a, b) < 20 ? 'From 20 degrees up.' : a + b > 150 && a + b < 185 ? 'Too little room is left.' : a + b > 330 || Math.max(a, b) > 175 ? 'That is too much.' : '') : b !== 90 && b !== 180 ? 'All of it is 90 or 180.' : a < 10 || a > b - 10 ? 'Leave 10 degrees on each side.' : ''),
    tour: { kind: 0, drag: 'We drag a 3 and a 5 into the first box. Then a 9 and a 0 into the second: a right angle.', a: '35', b: '90', is: 'The other part, 55 degrees, is worked out for us.', move: 'Here it stays on the last angle.', ask: 'How many degrees is the other part?', asked: /the other part\?/, other: 'On the other side we write 70 and 60. Three angles lie on a straight line: the third one has 50.', oa: '70', ob: '60', items: [{ a: 35, b: 90, find: 'sum', k: 'part', pts: 1 }, { a: 70, b: 60, find: 'sum', k: 'third', pts: 2 }, { a: 112, b: 180, find: 'sum', k: 'part', pts: 2 }], still: true },
  },
  kinds: [
    { id: 'rights', say: 'To a right angle', eg: '35° + ? = 90°', side: 0, pts: 1, typed: () => [from(3, 15) * 5, 90, 'sum', 'part'] }, { id: 'lines', say: 'To a line', eg: '112° + ? = 180°', side: 0, pts: 1, typed: () => [from(20, 160), 180, 'sum', 'part'] }, { id: 'kind', say: 'What kind is it', eg: 'acute, obtuse', side: 0, pts: 1, few: q => `what kind: ${q.answer}` },
    { id: 'vert', say: 'Across from it', eg: 'two lines cross', side: 0, pts: 1, few: q => `across from it: ${q.answer}` }, { id: 'next', say: 'Next to it', eg: 'two lines cross', side: 0, pts: 2, few: q => `next to it: ${q.answer}` }, { id: 'name', say: 'Their names', eg: 'complementary', side: 0, pts: 2, few: (_q, a) => a.replace(/^Two angles are (\S+) and (\S+)\. What.*$/, 'names: $1, $2') },
    { id: 'threes', say: 'Three on a line', eg: '70°, 60° and ?', side: 1, pts: 2, typed: () => [from(6, 15) * 5, from(6, 15) * 5, 'sum', 'third'] }, { id: 'rounds', say: 'Around a point', eg: '120°, 95° and ?', side: 1, pts: 2, typed: () => [from(20, 28) * 5, pick([85, 90, 95, 105, 115, 125]), 'sum', 'third'] }, { id: 'xs', say: 'Find x', eg: '(3x + 10)°', side: 1, pts: 3, of: ['xsum', 'xvert', 'xtwo'], few: q => `find x: ${q.answer}` },
    { id: 'times', say: 'Times as big', eg: 'x and 4x', side: 1, pts: 3, few: q => `times as big: ${q.answer}` }, { id: 'sticks', say: 'Is it a triangle', eg: '3, 4, 9 inches', side: 1, pts: 2, of: ['close', 'third'], few: q => `three sides: ${q.answer}` }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
