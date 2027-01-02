// (it. 1255) Coordinate Plane in the workshop: a point from its two numbers, ([−3], [2]); the ? on the point, on its x or on its y. On the other side, its image in the y-axis
import { makePlQ } from '../../model/plModel';
import { EQ, Q, from, pick, subjectOf } from './subject';

const t = (n: number): string => (n < 0 ? `−${-n}` : String(n)), pt = (a: number, b: number): string => `(${t(a)}, ${t(b)})`, sg = (): number => (Math.random() < 0.5 ? -1 : 1);
const Dot = <svg viewBox="0 0 24 24" className="cs-dot" role="img" aria-label="the point in the plane"><path d="M2 12h20M12 2v20" /><circle cx="17" cy="7" r="3.400" /></svg>;
const point = (): [number, number] => { for (;;) { const a = from(1, 6) * sg(), b = from(1, 4) * sg(); if (Math.abs(a) !== Math.abs(b)) return [a, b]; } };
export const planeTest = subjectOf({
  op: 'plane', make: makePlQ, own: ['pt', 'mir'],
  told: ({ k, a, b, find }) => (k === 'mir' ? { kind: 'mirror', vals: [a, b, 0] } : !a || !b ? { kind: 'axis', vals: a ? [Math.abs(a), a > 0 ? 1 : 0, 1] : [Math.abs(b), b > 0 ? 1 : 0, 0] } : find === 'sum' ? { kind: 'which', vals: [a, b] } : { kind: 'one', vals: [a, b, find === 'a' ? 1 : 0] }),
  near: ({ a, b, find }, v) => [find === 'a' ? b : a, -v, v + 1, v - 1],
  typedSay: ({ k, a, b, find }) => (k === 'mir' ? { pts: 2, say: 'over the y-axis' } : !a || !b ? { pts: 2, say: 'on an axis' } : find !== 'sum' ? { pts: 1, say: 'one of its two numbers' } : { pts: a < 0 && b < 0 ? 2 : 1, say: `quadrant ${a > 0 ? (b > 0 ? 'I' : 'IV') : b > 0 ? 'II' : 'III'}` }),
  shown: ({ k, a, b, find }) => (k === 'mir' ? <><b>{pt(a, b)}</b><em>→</em>{Q}</> : find === 'sum' ? <>{Dot}{EQ}{Q}<small>{pt(a, b)}</small></> : <>{Dot}<b>(</b>{find === 'a' ? Q : <b>{t(a)},</b>}{find === 'b' ? Q : <b>{t(b)}</b>}<b>)</b></>),
  rule: {
    sides: ['A point', 'In the plane'], neg: true, most: [1, 1], signs: [',', ','], after: ['', '→'], boxes: ['x', 'y', 'the point'], named: () => ['x', 'y'], third: s => (s ? 'its image' : 'the point'), key: ',', spots: s => (s ? ['sum'] : ['sum', 'a', 'b']), spotNo: 'Here the image is asked.',
    total: (a, b, _d, k) => (k === 'mir' ? pt(-a, b) : Dot), said: (a, b, _d, k) => (k === 'mir' ? pt(-a, b) : pt(a, b)),
    no: (a, b, find, _d, k) => (Math.abs(a) > 6 ? 'x goes from −6 to 6.' : Math.abs(b) > 4 ? 'y goes from −4 to 4.' : !a && !b ? 'That is the origin.' : (!a || !b) && (k === 'mir' || find !== 'sum') ? 'Not 0 here, please.' : (!a && Math.abs(b) > 4) || (!b && Math.abs(a) > 4) ? 'On an axis, up to 4.' : Math.abs(a) === Math.abs(b) ? 'Two different numbers, please.' : ''),
    tour: { kind: 0, drag: 'We drag the minus and a 3 to x. Then a 2 to y.', a: '−3', b: '2', is: 'The point is drawn for the student.', move: 'We can drag it onto y.', ask: 'The point is in the picture: what is its y?', asked: /what is its y/, other: 'On the other side we write 4 and 1. The y-axis is a mirror: where is the image?', oa: '4', ob: '1', items: [{ a: -3, b: 2, find: 'sum', k: 'pt', pts: 1 }, { a: -3, b: 2, find: 'b', k: 'pt', pts: 1 }, { a: 4, b: 1, find: 'sum', k: 'mir', pts: 2 }] },
  },
  kinds: [
    { id: 'pts', say: 'Which point', eg: '(−3, 2)', side: 0, pts: 1, typed: () => [...point(), 'sum', 'pt'] }, { id: 'ones', say: 'Its x, its y', eg: '(?, 2)', side: 0, pts: 1, typed: () => [...point(), pick(['a', 'b'] as const), 'pt'] }, { id: 'way', say: 'The way to it', eg: '3 left, 2 up', side: 0, pts: 1, few: (_q, a) => a.replace('How do we get from the middle to ', 'the way to ').replace('?', '') },
    { id: 'quad', say: 'Quadrants', eg: 'I, II, III, IV', side: 0, pts: 2, few: (_q, a) => a.replace('In which quadrant is ', '').replace('?', ': which quadrant') }, { id: 'axes', say: 'On an axis', eg: '(0, 3)', side: 0, pts: 2, typed: () => (Math.random() < 0.5 ? [from(1, 4) * sg(), 0, 'sum', 'pt'] : [0, from(1, 4) * sg(), 'sum', 'pt']) }, { id: 'town', say: 'On a map', eg: 'school, library', side: 0, pts: 3, few: q => `a map: ${q.answer.replace(/^.*= /, '')} yards` },
    { id: 'mirs', say: 'A mirror', eg: '(4, 1) → (−4, 1)', side: 1, pts: 2, typed: () => [...point(), 'sum', 'mir'] }, { id: 'fars', say: 'How far', eg: '(−3, 2) to (4, 2)', side: 1, pts: 2, of: ['far', 'farn'], few: (_q, a) => a.replace('How far is it from ', '').replace('?', '') }, { id: 'corner', say: 'The last corner', eg: 'a rectangle', side: 1, pts: 2, few: q => `the last corner: ${q.answer}` },
    { id: 'sides', say: 'Around, inside', eg: 'of a garden', side: 1, pts: 3, of: ['around', 'inside'], few: q => `a garden: ${q.answer}` }, { id: 'walk', say: 'A walk', eg: '5 right, 2 down', side: 1, pts: 3, few: q => `a walk, to ${q.answer}` }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
