// (it. 1255) Data in the workshop: a list of numbers, 0 to 10, dragged or tapped into a box (as the coins of the 2nd grade): its median on one side, its mean on the other. Dot plots, box
// plots, histograms are made for the grown-up
import { makeDtQ } from '../../model/dtModel';
import { rand } from '../../model/choices';
import { EQ, Q, from, pick, subjectOf } from './subject';

// (the list as one number: each of them one more, in base 12, so no 0 is lost)
const code = (l: readonly number[]): number => l.reduce((n, v) => n * 12 + v + 1, 0), list = (n: number): number[] => { const l: number[] = []; for (; n > 0; n = Math.floor(n / 12)) l.unshift((n % 12) - 1); return l; };
const sorted = (l: readonly number[]): number[] => [...l].sort((a, b) => a - b), total = (l: readonly number[]): number => l.reduce((a, b) => a + b, 0), med = (l: readonly number[]): number => { const s = sorted(l), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; };
const some = (n: number): number[] => { const l = new Set<number>(); while (l.size < n) l.add(rand(11)); return [...l].sort(() => Math.random() - 0.5); };
const inOrder = (l: readonly number[]): boolean => l.every((v, i) => !i || l[i - 1] <= v);
const mixed = (n: number): number => { for (;;) { const l = some(n); if (!inOrder(l)) return code(l); } }, fair = (n: number): number => { for (;;) { const l = Array.from({ length: n }, () => from(1, 10)); if (total(l) % n === 0 && new Set(l).size > 2) return code(l); } };
const T = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));
export const dataTest = subjectOf({
  op: 'data', make: makeDtQ, own: ['mid', 'avg'],
  told: ({ k, a }) => { const given = list(a); return k === 'avg' ? { kind: 'mean', vals: [[0, 0], ...[]], lv: Math.max(...given) > 12 ? 2 : 1, given } : { kind: given.length % 2 ? 'median' : 'even', vals: [], lv: 1, given }; },
  near: ({ k, a }, v) => { const l = list(a); return k === 'avg' ? [med(l), total(l), l.length, v + 1] : [l[l.length >> 1], Math.round(total(l) / l.length), sorted(l)[(l.length >> 1) + 1] ?? v + 1]; },
  typedSay: ({ k, a }) => { const l = list(a); return k === 'avg' ? { pts: l.length > 4 ? 3 : 2, say: `${total(l)}, shared between ${l.length}` } : l.length % 2 ? { pts: inOrder(l) ? 1 : 2, say: inOrder(l) ? 'already in order' : 'first put them in order' } : { pts: 3, say: 'two are in the middle' }; },
  shown: ({ k, a }) => <><small>{k === 'avg' ? 'mean' : 'median'}</small><b className="cs-nums">{list(a).join(', ')}</b>{EQ}{Q}</>,
  rule: {
    sides: ['The middle', 'The mean'], boxes: ['numbers', '', 'the median'],
    coins: { all: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'], most: 9, kind: 'mid', kinds: ['mid', 'avg'], code: l => code(l.map(Number)), open: n => list(n).map(String), pic: c => <b>{c}</b>, name: c => c, word: 'the numbers', hint: 'Drag or tap the numbers.', third: s => (s ? 'the mean' : 'the median'),
      sum: (l, s) => (s ? T(total(l.map(Number)) / l.length) : T(med(l.map(Number)))), no: (l, s) => (l.length && l.length < 3 ? 'Three numbers or more.' : s && total(l.map(Number)) % Math.max(1, l.length) ? `The mean is ${T(Math.round((total(l.map(Number)) / l.length) * 10) / 10)}: make it whole.` : l.length && new Set(l).size < 2 ? 'They are all the same.' : '') },
    no: () => '',
    tour: { kind: 0, drag: 'We drag a 7 into the box, in no order. Then a 2, a 9, a 4 and a 5.', a: '7', b: '2945', is: 'The median, 5, is worked out for us.', move: 'Here it stays on the answer.', ask: 'The student puts them in order first.', asked: /in order first/, other: 'On The mean we tap 3, 4 and 8. Together that is 15, shared between 3. The mean is 5.', oa: '348', ob: '', items: [{ a: code([7, 2, 9, 4, 5]), b: 0, find: 'sum', k: 'mid', pts: 2 }, { a: code([3, 4, 8]), b: 0, find: 'sum', k: 'avg', pts: 2 }, { a: code([6, 1, 3]), b: 0, find: 'sum', k: 'mid', pts: 2 }], still: true, list: true },
  },
  kinds: [
    { id: 'meds', say: 'The median', eg: '7, 2, 9, 4, 5', side: 0, pts: 2, typed: () => [mixed(pick([5, 7])), 0, 'sum', 'mid'] }, { id: 'evens', say: 'Two in the middle', eg: '3, 5, 8, 9', side: 0, pts: 3, typed: () => [mixed(pick([4, 6])), 0, 'sum', 'mid'] }, { id: 'range', say: 'The range', eg: '12 − 3', side: 0, pts: 1, lv: 1, few: q => `the range: ${q.answer}` },
    { id: 'q', say: 'Quartiles', eg: 'the lower half', side: 0, pts: 3, few: q => `a quartile: ${q.answer}` }, { id: 'boxes', say: 'A box plot', eg: 'five numbers', side: 0, pts: 2, of: ['boxr', 'iqr', 'quarter'], few: q => `a box plot: ${q.answer}` }, { id: 'which', say: 'Mean or median', eg: 'one far away', side: 0, pts: 3, few: q => `mean or median: ${q.answer}` },
    { id: 'means', say: 'The mean', eg: '3, 4, 8', side: 1, pts: 2, typed: () => [fair(pick([3, 4, 5])), 0, 'sum', 'avg'] }, { id: 'miss', say: 'One is missing', eg: 'the mean is 6', side: 1, pts: 3, few: q => `one is missing: ${q.answer}` }, { id: 'mad', say: 'How far from it', eg: 'on average', side: 1, pts: 3, few: q => `how far on average: ${q.answer}` },
    { id: 'dots', say: 'A dot plot', eg: 'count the dots', side: 1, pts: 1, lv: 1, of: ['read', 'most', 'atleast'], few: q => `a dot plot: ${q.answer}` }, { id: 'hists', say: 'A histogram', eg: '0–9, 10–19', side: 1, pts: 2, lv: 1, of: ['hist', 'histsum'], few: q => `a histogram: ${q.answer}` }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
