// (it. 1255) Boxes in the workshop: three numbers, [5] × [3] × [4], how long, how wide, how high; its volume, or its surface area. The ? may stand on the height, too: how high is the water
import { makeBxQ } from '../../model/bxModel';
import { EQ, Q, from, subjectOf } from './subject';

const skin = (l: number, w: number, h: number): number => 2 * (l * w + l * h + w * h), three = (hi: number): [number, number, number] => { for (;;) { const l = from(3, hi), w = from(2, l - 1), h = from(2, hi - 1); if (h !== l && h !== w) return [l, w, h]; } };
const made = (hi: number, find: 'sum' | 'd', k: string): [number, number, 'sum' | 'd', string, undefined, number] => { const [l, w, h] = three(hi); return [l, w, find, k, undefined, h]; };
export const boxesTest = subjectOf({
  op: 'boxes', make: makeBxQ, own: ['vol', 'surf'],
  told: ({ k, a, b, d = 2, find }) => { const [l, w] = a >= b ? [a, b] : [b, a], own = l > w && d !== l && d !== w; return k === 'surf' ? (own ? { kind: 'surf', vals: [l, w, d] } : { kind: 'cube', vals: [a, 0] }) : find === 'd' ? { kind: 'high', vals: [l, w, d] } : own ? { kind: 'vol', vals: [l, w, d] } : { kind: 'layer', vals: [l, w, d] }; },
  near: ({ k, a, b, d = 2, find }, v) => (k === 'surf' ? [v / 2, a * b * d, a * b + a * d + b * d] : find === 'd' ? [v + 1, v - 1, a, b] : [a * b + d, a + b + d, skin(a, b, d), a * b]),
  typedSay: ({ k, a, b, d = 2, find }) => (find === 'd' ? { pts: 3, say: `${a * b * d}: how high is it` } : k === 'surf' ? { pts: 3, say: `the surface is ${skin(a, b, d)}` } : { pts: a * b * d > 100 ? 2 : 1, say: `the volume is ${a * b * d}` }),
  shown: ({ k, a, b, d = 2, find }) => <><small>{k === 'surf' ? 'SA' : 'V'}</small><b>{a} · {b} ·</b>{find === 'd' ? Q : <b>{d}</b>}{EQ}{find === 'd' ? <b>{a * b * d}</b> : Q}</>,
  rule: {
    sides: ['What fits in', 'The outside'], three: true, signs: ['×', '×'], boxes: ['long', 'wide', 'high'], named: () => ['long', 'wide', 'high'] as unknown as [string, string], key: 'x*×', order: () => ['a', 'b', 'd'], box: () => 'one', spots: s => (s ? ['sum'] : ['sum', 'd']), spotNo: 'The ? goes on the height, or back to the answer.',
    total: (a, b, d = 1, k) => String(k === 'surf' ? skin(a, b, d) : a * b * d),
    no: (a, b, _f, d = 2, k) => (a < 1 || b < 1 || d < 1 ? 'A side of 0 makes no box.' : Math.max(a, b) < 2 ? 'A little bigger, please.' : k === 'surf' && (a === b || a === d || b === d) && !(a === b && b === d && a > 1) ? 'Three different sides, or a cube.' : ''),
    tour: { kind: 1, drag: 'We tap 5 for how long it is, 3 for how wide, and 4 for how high.', a: '5', b: '3', d: '4', is: 'The volume, 60, is worked out for us.', move: 'We can drag it onto the height.', ask: 'A tank has 60 cubic feet of water: how high is it?', asked: /how high is it/, to: 'd', other: 'On The outside we write the same three numbers. How much paper covers the box? 94.', oa: '5', ob: '3', items: [{ a: 5, b: 3, d: 4, find: 'sum', k: 'vol', pts: 1 }, { a: 5, b: 3, d: 4, find: 'd', k: 'vol', pts: 3 }, { a: 5, b: 3, d: 4, find: 'sum', k: 'surf', pts: 3 }] },
  },
  kinds: [
    { id: 'count', say: 'Count the cubes', eg: 'layer by layer', side: 0, pts: 1, few: q => `cubes: ${q.answer.replace(/ = .*/, '')} = ?` }, { id: 'vols', say: 'The volume', eg: '5 · 3 · 4', side: 0, pts: 1, typed: () => made(9, 'sum', 'vol') }, { id: 'highs', say: 'How high', eg: '5 · 3 · ? = 60', side: 0, pts: 3, typed: () => made(8, 'd', 'vol') },
    { id: 'half', say: 'With halves', eg: '2 1/2 · 2 · 1', side: 0, pts: 3, few: q => `${q.answer.replace(/^V = | = [^=]*$/g, '')} = ?` }, { id: 'pack', say: 'Boxes in a box', eg: 'how many fit', side: 0, pts: 3, few: q => `boxes in a box: ${q.answer.replace(/^.*= /, '')}` }, { id: 'tank', say: 'A pool', eg: 'water in it', side: 0, pts: 2, few: q => `a pool: ${q.answer.replace(/^.*= /, '')}` },
    { id: 'face', say: 'One face', eg: 'top, front, side', side: 1, pts: 1, few: q => `one face: ${q.answer.replace(/ = .*/, '')} = ?` }, { id: 'net', say: 'A net', eg: 'opened flat', side: 1, pts: 2, few: q => `a net: ${q.answer.replace(/^.*= /, '')}` }, { id: 'surfs', say: 'The surface', eg: 'six faces', side: 1, pts: 3, typed: () => made(8, 'sum', 'surf') },
    { id: 'tents', say: 'Tents, pyramids', eg: 'triangles, too', side: 1, pts: 3, of: ['tent', 'pyr'], few: q => `a tent, a pyramid: ${q.answer.replace(/^.*= /, '')}` }, { id: 'lid', say: 'Without a lid', eg: 'five faces', side: 1, pts: 3, few: q => `without a lid: ${q.answer.replace(/^.*= /, '')}` }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
