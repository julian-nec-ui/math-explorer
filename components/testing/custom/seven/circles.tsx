// (it. 1256) Circles in the workshop: one number only. How far it is around a circle that is [10] across, and what is inside one with a radius of [5]. 3.14 for π
import { makeCiQ } from '../../model/ciModel';
import { Q, from, subjectOf } from '../six/subject';

const n2 = (v: number): string => String(Number(v.toFixed(2))), last = (w: string) => (q: { answer: string }): string => `${w}: ${q.answer.replace(/^.*= /, '')}`;
export const circlesTest = subjectOf({
  op: 'circles', make: makeCiQ, own: ['rim', 'disk'],
  told: ({ k, a }) => ({ kind: k === 'disk' ? 'area' : 'around', vals: [a] }),
  near: () => [],
  typedSay: ({ k, a }) => (k === 'disk' ? { pts: a > 10 ? 3 : 2, say: `3.14 · ${a} · ${a} = ${n2(3.14 * a * a)}` } : { pts: a > 10 ? 2 : 1, say: `3.14 · ${a} = ${n2(3.14 * a)}` }),
  shown: ({ k, a }) => (k === 'disk' ? <><b>r</b><em>=</em><b>{a}</b><em>,</em><b>A</b><em>=</em>{Q}</> : <><b>d</b><em>=</em><b>{a}</b><em>,</em><b>C</b><em>=</em>{Q}</>),
  rule: {
    sides: ['Around it', 'Inside it'], solo: () => true, most: [2, 2], after: ['→', '→'], signs: ['', ''], boxes: ['across', '', 'around'], named: s => [s ? 'the radius' : 'across', ''], third: s => (s ? 'inside' : 'around'), key: '', spots: () => ['sum'], spotNo: 'Here it stays on the answer.',
    total: (a, _b, _d, k) => n2(k === 'disk' ? 3.14 * a * a : 3.14 * a),
    no: (a, _b, _f, _d, k) => (!a ? 'A 0 makes no circle.' : k === 'disk' ? (a < 2 ? 'From 2 up, please.' : a > 30 ? 'Up to 30 here.' : '') : a < 2 ? 'From 2 up, please.' : ''),
    tour: { kind: 1, drag: 'We drag a 1 and a 0 into the box: the circle is 10 inches across. Then the rest is done for us.', a: '10', b: '', is: 'The way around, 31.4, is worked out for us.', move: 'Here it stays on the answer.', ask: 'How far is it around the circle?', asked: /around the circle/, other: 'On Inside it we write 5, the radius. How many square feet are inside? 78.5.', oa: '5', ob: '', items: [{ a: 10, b: 0, find: 'sum', k: 'rim', pts: 1 }, { a: 5, b: 0, find: 'sum', k: 'disk', pts: 2 }, { a: 24, b: 0, find: 'sum', k: 'rim', pts: 2 }], still: true },
  },
  kinds: [
    { id: 'dia', say: 'Radius, diameter', eg: 'r = 4, d = ?', side: 0, pts: 1, few: last('radius, diameter') }, { id: 'rims', say: 'Around it', eg: '10 across', side: 0, pts: 1, typed: () => [from(2, 20), 0, 'sum', 'rim'] }, { id: 'rads', say: 'From the radius', eg: 'r = 6', side: 0, pts: 2, of: ['around2'], few: last('around it') },
    { id: 'pinum', say: 'With π', eg: 'C = ?π', side: 0, pts: 2, few: q => q.answer }, { id: 'back', say: 'Back to it', eg: 'a string, a tree', side: 0, pts: 3, few: last('back to it') }, { id: 'wheel', say: 'Wheels', eg: '20 turns', side: 0, pts: 3, few: last('a wheel') },
    { id: 'disks', say: 'Inside it', eg: 'r = 5', side: 1, pts: 2, typed: () => [from(2, 12), 0, 'sum', 'disk'] }, { id: 'areapi', say: 'With π', eg: 'A = ?π', side: 1, pts: 2, few: q => q.answer }, { id: 'aread', say: 'A table, a rug', eg: 'the better fit', side: 1, pts: 2, of: ['aread', 'backa'], few: last('a table, a rug') },
    { id: 'half', say: 'Half, a quarter', eg: 'of a circle', side: 1, pts: 3, of: ['half', 'halfr'], few: last('a part of it') }, { id: 'ring', say: 'Rings, leftovers', eg: 'a path, a pond', side: 1, pts: 3, of: ['ring', 'left'], few: last('a ring') }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
