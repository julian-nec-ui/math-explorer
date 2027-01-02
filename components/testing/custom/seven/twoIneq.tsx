// (it. 1256) Two-Step Inequalities in the workshop: [3]x + [4] > [19], and [3]x + [4] ≤ [19]. The first number may be below zero: then the sign turns around
import { makeTiQ } from '../../model/tiModel';
import { from, pick, subjectOf } from '../six/subject';

const t = (n: number): string => (n < 0 ? `−${-n}` : String(n)), X = <i className="cs-x">x</i>, sg = (k?: string): '>' | '≤' => (k === 'le' ? '≤' : '>'), turned = { '>': '<', '≤': '≥' } as const, root = (a: number, b: number, c: number): number => { const v = (c - b) / a; return v === 0 ? 0 : v; };
const it = (_q: unknown, ask: string): string => ask.replace(/\. (Which numbers work|What is the).*/, ''), made = (k: 'gt' | 'le', neg: boolean): [number, number, 'sum', string, undefined, number] => { const a = neg ? -from(2, 8) : from(2, 9), b = from(1, 15), s = neg ? pick([-1, 1]) * from(1, 9) : from(1, 9); return [a, b, 'sum', k, undefined, a * s + b]; };
export const twoIneqTest = subjectOf({
  op: 'twoineq', make: makeTiQ, own: ['gt', 'le'],
  told: ({ k, a, b, d = 0 }) => { const s = root(a, b, d); return a < 0 ? { kind: 'minus', vals: [sg(k), -a, b, s < 0 ? -1 : 1, Math.abs(s)] } : { kind: 'two', vals: [sg(k), a, 1, b, s] }; },
  near: () => [],
  typedSay: ({ k, a, b, d = 0 }) => { const s = t(root(a, b, d)); return a < 0 ? { pts: 3, say: `x ${turned[sg(k)]} ${s}: the sign turns` } : { pts: 2, say: `x ${sg(k)} ${s}` }; },
  shown: ({ k, a, b, d = 0 }) => <><b>{t(a)}{X}</b><em>+</em><b>{b}</b><em>{sg(k)}</em><b>{t(d)}</b></>,
  rule: {
    sides: ['Greater than', 'At most'], three: true, neg: true, most: [2, 2], most3: 3, signs: ['x +', 'x +'], signs3: ['>', '≤'], boxes: ['times', 'plus', 'the limit'], named: () => ['times', 'plus', 'the limit'] as unknown as [string, string], key: '+', spots: () => ['sum'], spotNo: 'Here we look for x.',
    total: (a, b, d = 0, k) => `x ${a < 0 ? turned[sg(k)] : sg(k)} ${t(root(a, b, d))}`,
    no: (a, b, _f, d = 0) => (!a || !b ? 'A 0 makes no question here.' : Math.abs(a) < 2 ? 'Take a bigger one than 1.' : Math.abs(a) > 12 ? 'Up to 12 times x.' : b < 0 ? 'The second one is above zero.' : (d - b) % a ? 'x should come out whole.' : Math.abs(root(a, b, d)) > 20 ? 'Keep x between −20 and 20.' : ''),
    tour: { kind: 2, drag: 'We tap 3 for how many x there are, 4 for what is added, and 19 for the limit.', a: '3', b: '4', d: '19', is: 'The answer is worked out for us: x is greater than 5.', move: 'Here it stays on x.', ask: 'The student picks which numbers work.', asked: /numbers work/, other: 'On At most we write minus 2, 7 and 1. We divide by a minus, so the sign turns around: x is at least 3.', oa: '−2', ob: '7', od: '1', items: [{ a: 3, b: 4, d: 19, find: 'sum', k: 'gt', pts: 2 }, { a: -2, b: 7, d: 1, find: 'sum', k: 'le', pts: 3 }, { a: 5, b: 2, d: 42, find: 'sum', k: 'gt', pts: 2 }], still: true },
  },
  kinds: [
    { id: 'gts', say: 'Two steps', eg: '3x + 4 > 19', side: 0, pts: 2, typed: () => made('gt', false) }, { id: 'one', say: 'One step', eg: 'x + 5 < 9', side: 0, pts: 1, few: it }, { id: 'turn', say: 'The sign turns', eg: '−2x + 7 > 1', side: 0, pts: 3, typed: () => made('gt', true) },
    { id: 'paren', say: 'Parentheses', eg: '3(x + 2) ≥ 12', side: 0, pts: 3, few: it }, { id: 'fracs', say: 'Parts, decimals', eg: '1/2 x + 3 < 7', side: 0, pts: 3, of: ['frac', 'dec'], few: it }, { id: 'small', say: 'First to fit', eg: 'smallest one', side: 0, pts: 3, few: it },
    { id: 'les', say: 'With at most', eg: '3x + 4 ≤ 19', side: 1, pts: 2, typed: () => made('le', Math.random() < 0.4) }, { id: 'graph', say: 'On the line', eg: 'a ring, an arrow', side: 1, pts: 1, lv: 1, few: q => `on the line: ${q.answer}` }, { id: 'write', say: 'Words to a sign', eg: 'at least 12', side: 1, pts: 1, few: q => `words: ${q.answer}` },
    { id: 'story', say: 'How many, at most', eg: 'rides at a fair', side: 1, pts: 2, of: ['story', 'spend'], few: q => `at most: ${q.answer.replace(/, so .*/, '')}` }, { id: 'least', say: 'How many, at least', eg: 'boxes of eggs', side: 1, pts: 3, of: ['least', 'score'], few: q => `at least: ${q.answer.replace(/, so .*/, '')}` }, { id: 'slip', say: 'Find the mistake', eg: 'line by line', side: 1, pts: 3 },
  ],
});
