// (it. 1255) GCF & LCM in the workshop: two numbers; the ? on their greatest common factor (least common multiple), or on the second number (GCF × LCM = the two multiplied)
import { makeGlQ } from '../../model/glModel';
import { gcd } from '../../../math/num';
import { EQ, Q, pick, subjectOf } from './subject';

const lcm = (a: number, b: number): number => (a * b) / gcd(a, b), G = [[12, 18], [18, 24], [16, 24], [20, 30], [24, 36], [12, 20], [18, 30], [32, 48], [36, 54], [28, 42]] as const, L = [[4, 6], [3, 5], [6, 8], [3, 4], [6, 9], [4, 10], [8, 12], [2, 5], [9, 12], [10, 15]] as const;
export const factorsTest = subjectOf({
  op: 'gcflcm', make: makeGlQ, own: ['gcf', 'lcm'],
  told: ({ k, a, b, find }) => (find === 'b' ? { kind: 'rel', vals: [[a, b], 1, 0] } : { kind: k ?? 'gcf', vals: [[a, b], 1] }),
  near: ({ k, a, b, find }, v) => (find === 'b' ? [lcm(a, b) / gcd(a, b), a + gcd(a, b), lcm(a, b) - a] : k === 'gcf' ? [lcm(a, b), v / 2, Math.abs(a - b), v * 2] : [a * b, gcd(a, b), a + b, v * 2]),
  typedSay: ({ k, a, b, find }) => { const g = gcd(a, b); return find === 'b' ? { pts: 3, say: 'the other number' } : k === 'gcf' ? { pts: g === 1 || g === Math.min(a, b) ? 2 : g > 6 ? 3 : 2, say: g === 1 ? 'only 1 goes into both' : g === Math.min(a, b) ? 'one goes into the other' : 'the greatest in both' } : { pts: g === 1 ? 1 : lcm(a, b) > 30 ? 3 : 2, say: lcm(a, b) === Math.max(a, b) ? 'one is a multiple already' : g === 1 ? 'nothing in common' : 'the first number in both' }; },
  shown: ({ k, a, b, find }) => <><small>{k === 'gcf' ? 'GCF' : 'LCM'}</small><b>{a},</b>{find === 'b' ? Q : <b>{b}</b>}{EQ}{find === 'b' ? <b>{k === 'gcf' ? gcd(a, b) : lcm(a, b)}</b> : Q}</>,
  rule: {
    sides: ['GCF', 'LCM'], signs: ['and', 'and'], boxes: ['first number', 'second number', 'the GCF'], third: s => (s ? 'the LCM' : 'the GCF'), key: '&,', spots: () => ['sum', 'b'], spotNo: 'The ? goes on the answer, or on the second number.',
    total: (a, b, _d, k) => String(k === 'lcm' ? lcm(a, b) : gcd(a, b)),
    no: (a, b, find, _d, k) => (a < 2 || b < 2 ? 'Both begin at 2.' : a === b ? 'Two different numbers, please.' : k === 'lcm' && (lcm(a, b) > 180 || lcm(a, b) / Math.min(a, b) > 12) ? 'Their LCM is too far away.' : find === 'b' && gcd(a, b) === 1 ? 'They need a common factor.' : find === 'b' && lcm(a, b) > 180 ? 'Take smaller numbers here.' : ''),
    tour: { kind: 3, drag: 'We drag a 1 and a 2 into the first box: 12. Then a 1 and an 8 into the second: 18.', a: '12', b: '18', is: 'The greatest common factor, 6, is worked out for us.', move: 'We can drag it onto the second number.', ask: 'The GCF and 12 are known, and the other number is asked.', asked: /other number/, other: 'On LCM we write 4 and 6. Which multiple comes first in both? 12.', oa: '4', ob: '6', items: [{ a: 12, b: 18, find: 'sum', k: 'gcf', pts: 2 }, { a: 12, b: 18, find: 'b', k: 'gcf', pts: 3 }, { a: 4, b: 6, find: 'sum', k: 'lcm', pts: 2 }] },
  },
  kinds: [
    { id: 'fac', say: 'Factors', eg: 'into 24 goes …', side: 0, pts: 1, few: q => `a factor: ${q.answer}` }, { id: 'allf', say: 'How many factors', eg: '12 has 6', side: 0, pts: 2, few: (_q, a) => a.replace('How many factors does ', 'factors of ').replace(' have?', ': how many?') }, { id: 'prime', say: 'Prime or not', eg: '7, 9, 15 …', side: 0, pts: 2, few: q => `which is prime: ${q.answer}` },
    { id: 'gcfs', say: 'The GCF', eg: 'of 12 and 18', side: 0, pts: 2, typed: () => { const [a, b] = pick(G); return [a, b, 'sum', 'gcf']; } }, { id: 'bags', say: 'Equal bags', eg: 'none left over', side: 0, pts: 3 }, { id: 'outg', say: 'Pull it out', eg: '6 · (2 + 3)', side: 0, pts: 3, few: (_q, a) => a.replace(/^.* out of /, '').replace(/\.$/, ': pull out') },
    { id: 'mult', say: 'Multiples', eg: '6, 12, 18 …', side: 1, pts: 1, few: q => `a multiple: ${q.answer}` }, { id: 'lcms', say: 'The LCM', eg: 'of 4 and 6', side: 1, pts: 2, typed: () => { const [a, b] = pick(L); return [a, b, 'sum', 'lcm']; } }, { id: 'bus', say: 'Together again', eg: 'buses, lights', side: 1, pts: 3 },
    { id: 'pf', say: 'Prime factors', eg: '60 = 2² · 3 · 5', side: 1, pts: 2, few: q => `in primes: ${q.answer}` }, { id: 'which', say: 'GCF or LCM?', eg: 'which one', side: 1, pts: 3, few: q => `GCF or LCM: ${q.answer}` }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
