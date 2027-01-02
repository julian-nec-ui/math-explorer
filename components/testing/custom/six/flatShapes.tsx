// (it. 1255) Flat Shapes in the workshop: a rectangle from its two sides, its area (or one side missing), and the way around it. The other shapes are made for the grown-up
import { makeShQ } from '../../model/geoModel';
import { EQ, Q, from, subjectOf } from './subject';

/** makeSh asks for a slant (not used here), the long side, whether it is a square, the other side */
const sides = (a: number, b: number): unknown[] => (a === b ? [0, a, 0] : [0, a, 1, b]);
export const shapesTest = subjectOf({
  op: 'shapes', make: makeShQ, own: ['area', 'round'],
  told: ({ k, a, b, find }) => (k === 'round' ? { kind: 'around', vals: [0, ...sides(a, b)] } : find === 'sum' ? { kind: 'rect', vals: sides(a, b) } : { kind: 'side', vals: find === 'b' ? sides(a, b) : sides(b, a) }),
  near: ({ k, a, b, find }, v) => (k === 'round' ? [a + b, a * b, 2 * a + b, v + 2] : find === 'sum' ? [2 * (a + b), a + b, v + a, v - b] : [a * b - (find === 'b' ? a : b), v + 1, v - 1, v + 2]),
  typedSay: ({ k, a, b, find }) => ({ pts: find !== 'sum' ? 3 : a > 12 || b > 12 ? 2 : 1, say: find !== 'sum' ? 'a side is missing' : a === b ? 'a square' : k === 'round' ? 'each side comes twice' : `${b} rows of ${a}` }),
  shown: ({ k, a, b, find }) => <><small>{k === 'round' ? 'around' : 'area'}</small>{find === 'a' ? Q : <b>{a}</b>}<em>{k === 'round' ? 'by' : '·'}</em>{find === 'b' ? Q : <b>{b}</b>}{EQ}{find === 'sum' ? Q : <b>{a * b}</b>}</>,
  rule: {
    sides: ['Area', 'Around'], signs: ['·', 'by'], boxes: ['long', 'wide', 'the area'], third: s => (s ? 'around' : 'the area'), key: 'x*', spots: s => (s ? ['sum'] : ['sum', 'b', 'a']), spotNo: 'Here the way around is asked.',
    total: (a, b, _d, k) => String(k === 'round' ? 2 * (a + b) : a * b),
    no: (a, b) => (a < 2 || b < 2 ? 'A side begins at 2.' : a > 30 || b > 30 ? 'Up to 30 on a side.' : Math.max(a, b) > 6 * Math.min(a, b) ? 'Too thin to draw: closer, please.' : ''),
    tour: { kind: 1, drag: 'We drag an 8 to how long it is. Then a 5 to how wide.', a: '8', b: '5', is: 'The area, 40, is worked out for us.', move: 'We can drag it onto a side.', ask: 'The area is 40, and one side is 8: how long is the other?', asked: /The area is/, other: 'On Around we write 7 and 4. All the way around it is 22.', oa: '7', ob: '4', items: [{ a: 8, b: 5, find: 'sum', k: 'area', pts: 1 }, { a: 8, b: 5, find: 'b', k: 'area', pts: 3 }, { a: 7, b: 4, find: 'sum', k: 'round', pts: 1 }] },
  },
  kinds: [
    { id: 'rects', say: 'A rectangle', eg: '8 by 5', side: 0, pts: 1, typed: () => { const a = from(4, 11); return [a, from(2, Math.max(2, a - 1)), 'sum', 'area']; } }, { id: 'para', say: 'Parallelogram', eg: 'the height!', side: 0, pts: 2 }, { id: 'tri', say: 'A triangle', eg: 'half of it', side: 0, pts: 2 },
    { id: 'trap', say: 'A trapezoid', eg: 'two bases', side: 0, pts: 3 }, { id: 'miss', say: 'Missing side', eg: '8 · ? = 40', side: 0, pts: 2, typed: () => [from(4, 12), from(3, 11), Math.random() < 0.6 ? 'b' : 'a', 'area'] }, { id: 'twin', say: 'The formula', eg: 'which one is it', side: 0, pts: 3, few: q => `formula: ${q.answer}` },
    { id: 'rounds', say: 'Around a rectangle', eg: '2 · (7 + 4)', side: 1, pts: 1, typed: () => { const a = from(4, 14); return [a, from(3, Math.max(3, a - 1)), 'sum', 'round']; } }, { id: 'around', say: 'Around others', eg: 'all its sides', side: 1, pts: 2, few: q => `all the way around: ${q.answer}` }, { id: 'circ', say: 'Around a circle', eg: 'an extra', side: 1, pts: 3, few: q => `around a circle: ${q.answer}` },
    { id: 'disc', say: 'Inside a circle', eg: 'an extra', side: 1, pts: 3, few: q => `inside a circle: ${q.answer}` }, { id: 'mixed', say: 'Any area', eg: 'all four shapes', side: 1, pts: 2, of: ['rect', 'para', 'tri', 'trap'], few: q => `any shape: ${q.answer}` }, { id: 'small', say: 'Small ones', eg: 'easy to count', side: 1, pts: 1, of: ['rect', 'para', 'tri'], lv: 0, few: q => `a small one: ${q.answer}` },
  ],
});
