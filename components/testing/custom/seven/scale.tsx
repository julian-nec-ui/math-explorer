// (it. 1256) Scale Drawings in the workshop: [5] inches, and 1 inch is [4] feet; the ? on the real size, on the drawing or on the scale. On the other side a map
import { makeSdQ } from '../../model/sdModel';
import { ANY, EQ, Q, from, pick, subjectOf } from '../six/subject';

const last = (w: string) => (q: { answer: string }): string => `${w}: ${q.answer.replace(/^.*= /, '')}`;
export const scaleTest = subjectOf({
  op: 'scaledraw', make: makeSdQ, own: ['plan', 'map'],
  told: ({ k, a, b, find }) => { if (k === 'map') return { kind: find === 'a' ? 'mapback' : 'map', vals: [ANY, ANY, a, b] }; const w = Math.max(1, Math.floor(a / 2)); return find === 'b' ? { kind: 'scale', vals: [ANY, a, b, w] } : { kind: find === 'a' ? 'paper' : 'real', vals: [ANY, a, w, b, 1] }; },
  near: ({ a, b, find }, v) => (find === 'sum' ? [a + b, v + b, v - b, v * 2] : [a * b, v + 1, v - 1, v + 2]),
  typedSay: ({ k, b, find }) => (find === 'a' ? { pts: 2, say: 'back to the paper' } : find === 'b' ? { pts: 2, say: 'find the scale' } : { pts: b > 12 || b % 10 === 5 ? 2 : 1, say: `1 in is ${b} ${k === 'map' ? 'miles' : 'ft'}` }),
  shown: ({ k, a, b, find }) => <>{find === 'a' ? Q : <b>{a}</b>}<small>in</small><em>×</em>{find === 'b' ? Q : <b>{b}</b>}{EQ}{find === 'sum' ? Q : <b>{a * b}</b>}<small>{k === 'map' ? 'miles' : 'feet'}</small></>,
  rule: {
    sides: ['A drawing', 'A map'], signs: ['×', '×'], after: ['=', '='], most: [1, 2], boxes: ['inches', 'feet each', 'feet'], named: s => ['inches', s ? 'miles each' : 'feet each'], third: s => (s ? 'miles' : 'feet'), key: 'x*×', spots: s => (s ? ['sum', 'a'] : ['sum', 'a', 'b']), spotNo: 'On a map, the miles or the inches.',
    total: (a, b) => String(a * b), no: (a, b, _f, _d, k) => (!a || !b ? 'A 0 makes no question here.' : a < 2 ? 'From 2 inches up.' : k === 'map' && a > 6 ? 'A map goes up to 6 inches.' : b < 2 ? '1 inch is 2 or more.' : ''),
    tour: { kind: 0, drag: 'We drag a 5 into the first box: 5 inches in the drawing. Then a 4, for 4 feet in every inch.', a: '5', b: '4', is: 'The real size, 20 feet, is worked out for us.', move: 'We can drag it onto the inches.', ask: 'Really it is 20 feet. How many inches is it in the drawing?', asked: /How many inches/, to: 'a', other: 'On A map we write 3 and 25: 3 inches, and every inch is 25 miles. So it is 75 miles.', oa: '3', ob: '25', items: [{ a: 5, b: 4, find: 'sum', k: 'plan', pts: 1 }, { a: 5, b: 4, find: 'a', k: 'plan', pts: 2 }, { a: 3, b: 25, find: 'sum', k: 'map', pts: 2 }] },
  },
  kinds: [
    { id: 'plans', say: 'The real size', eg: '5 in, 1 in = 4 ft', side: 0, pts: 1, typed: () => [from(2, 9), from(2, 12), 'sum', 'plan'] }, { id: 'papers', say: 'On the paper', eg: '20 ft, 1 in = 4 ft', side: 0, pts: 2, typed: () => [from(2, 9), from(2, 12), 'a', 'plan'] }, { id: 'scales', say: 'Find the scale', eg: '5 in are 20 ft', side: 0, pts: 2, typed: () => [from(2, 8), from(2, 12), 'b', 'plan'] },
    { id: 'room', say: 'A whole room', eg: 'its area', side: 0, pts: 3, few: last('a whole room') }, { id: 'around', say: 'A fence', eg: 'all around', side: 0, pts: 3, few: last('a fence') }, { id: 'again', say: 'Draw it again', eg: 'another scale', side: 0, pts: 3, few: last('drawn again') },
    { id: 'maps', say: 'On a map', eg: '3 in, 1 in = 25 mi', side: 1, pts: 1, typed: () => [from(2, 6), pick([5, 10, 15, 20, 25, 50]), 'sum', 'map'] }, { id: 'half', say: 'And half an inch', eg: '2.5 in', side: 1, pts: 2, few: q => `half an inch: ${q.answer.replace(/^.*= /, '')}` }, { id: 'copy', say: 'A bigger copy', eg: 'the same shape', side: 1, pts: 2, of: ['miss', 'factor', 'way'], few: last('a copy') },
    { id: 'area', say: 'And its area?', eg: '3 times as long', side: 1, pts: 3, of: ['area', 'root'], few: last('and its area') }, { id: 'model', say: 'A model', eg: 'a car, 1 : 20', side: 1, pts: 3, few: last('a model') }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
