// (it. 1256) Prisms in the workshop: the base times the height, [12] × [5]; or a triangle as its base, [6] × [4] ÷ 2 × [5]
import { makePrQ } from '../../model/prModel';
import { EQ, Q, from, subjectOf } from '../six/subject';

const last = (w: string) => (q: { answer: string }): string => `${w}: ${q.answer.replace(/^.*= /, '')}`, tri = (hi: number): [number, number, number] => { for (;;) { const a = from(3, hi), k = from(3, hi - 1); if ((a * k) % 2 === 0 && a !== k) return [a, k, from(3, hi)]; } };
export const prismsTest = subjectOf({
  op: 'prisms', make: makePrQ, own: ['bh', 'tri'],
  told: ({ k, a, b, d = 2 }) => (k === 'tri' ? { kind: 'tri', vals: [a, b, d] } : { kind: 'bh', vals: [5, 4, b, a] }),
  near: ({ k, a, b, d = 2 }, v) => (k === 'tri' ? [a * b * d, (a * b) / 2 + d, (a + b) * d, v * 2] : [a + b, v + a, v - b, v * 2]),
  typedSay: ({ k, a, b, d = 2 }) => (k === 'tri' ? { pts: a * b * d > 200 ? 3 : 2, say: `the volume is ${(a * b * d) / 2}` } : { pts: a * b > 100 ? 2 : 1, say: `${b} layers of ${a}` }),
  shown: ({ k, a, b, d = 2 }) => (k === 'tri' ? <><small>V</small><b>{a} · {b} ÷ 2 · {d}</b>{EQ}{Q}</> : <><small>V</small><b>{a} · {b}</b>{EQ}{Q}</>),
  rule: {
    sides: ['Base and height', 'A triangle'], three: side => side === 1, most: [2, 2], most3: 2, signs: ['×', '×'], signs3: ['', '÷ 2 ×'], after: ['=', '='], boxes: ['the base', 'high', 'volume'], named: s => (s ? (['one side', 'the other', 'high'] as unknown as [string, string]) : ['the base', 'how high']), third: () => 'volume', key: 'x*×', spots: () => ['sum'], spotNo: 'Here the volume is asked.',
    total: (a, b, d = 2, k) => String(k === 'tri' ? (a * b * d) / 2 : a * b),
    no: (a, b, _f, d = 2, k) => (!a || !b || (k === 'tri' && !d) ? 'A 0 makes no prism.' : k === 'tri' ? (Math.max(a, b, d) > 15 ? 'Up to 15 inches here.' : Math.min(a, b, d) < 2 ? 'From 2 inches up.' : a === b ? 'Two different sides, please.' : (a * b) % 2 ? 'One of the two sides is even.' : '') : b > 15 ? 'Up to 15 inches high.' : b < 2 || a < 2 ? 'A little bigger, please.' : ''),
    tour: { kind: 1, drag: 'We drag a 1 and a 2 into the first box, the area of the base. Then a 5 for how high it is.', a: '12', b: '5', is: 'The volume, 60, is worked out for us.', move: 'Here it stays on the volume.', ask: 'How much fits into the prism?', asked: /fits into the prism/, other: 'On A triangle we write 6, 4 and 5. Half of 6 times 4, and then times 5: that is 60, too.', oa: '6', ob: '4', od: '5', items: [{ a: 12, b: 5, find: 'sum', k: 'bh', pts: 1 }, { a: 6, b: 4, d: 5, find: 'sum', k: 'tri', pts: 2 }, { a: 18, b: 7, find: 'sum', k: 'bh', pts: 2 }], still: true },
  },
  kinds: [
    { id: 'base', say: 'Find the base', eg: 'what shape', side: 0, pts: 1, few: q => `its base: ${q.answer}` }, { id: 'bhs', say: 'Base × height', eg: '12 · 5', side: 0, pts: 1, typed: () => [from(4, 24), from(3, 9), 'sum', 'bh'] }, { id: 'cut', say: 'A cut', eg: 'flat or upright', side: 0, pts: 2, few: q => `a cut: ${q.answer}` },
    { id: 'backs', say: 'Back to it', eg: '60 ÷ 12 = ?', side: 0, pts: 2, of: ['back', 'backb'], few: q => `${q.answer.replace(/ = .*/, '')} = ?` }, { id: 'twice', say: 'Twice as long', eg: 'how much more', side: 0, pts: 3, few: last('every side longer') }, { id: 'pools', say: 'Pools, steps', eg: 'water in it', side: 0, pts: 3, of: ['pool', 'stair'], few: last('a pool, steps') },
    { id: 'tris', say: 'A triangle', eg: '6 · 4 ÷ 2 · 5', side: 1, pts: 2, typed: () => { const [a, b, h] = tri(10); return [a, b, 'sum', 'tri', undefined, h]; } }, { id: 'trap', say: 'A trapezoid', eg: '(6 + 4) · 3 ÷ 2', side: 1, pts: 3, few: last('a trapezoid') }, { id: 'peri', say: 'All the sides', eg: 'unrolled', side: 1, pts: 2, few: last('all the sides') },
    { id: 'surf', say: 'Surface area', eg: 'and two bases', side: 1, pts: 3, of: ['surf', 'cloth'], few: last('surface area') }, { id: 'parts', say: 'A house', eg: 'walls and a roof', side: 1, pts: 3, few: last('a house') }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
