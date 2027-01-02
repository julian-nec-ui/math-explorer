// (it. 1252, Julian: Custom for First fractions, grade 3) two fractions with one bottom number, as in the 3rd grade: 1/5 + 2/5. Three boxes in the workshop: the two tops and the bottom, which
// stands under both. `k` says add or take away, `d` is the bottom. The answer stays over the same bottom (1/8 + 3/8 = 4/8; 1/2 is right, too: ../model/additionModel.ts, `same`)
import type { ReactElement, ReactNode } from 'react';
import { rand } from '../model/choices';
import type { Asked, Rule } from './customRules';

const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1), pick = (...l: number[]): number => l[rand(l.length)];
const PARTS = ['', '', 'half', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'];
export const parts = (n: number, d: number): string => `${n} ${d === 2 && n !== 1 ? 'halves' : `${PARTS[d]}${n === 1 ? '' : 's'}`}`;
const top = (a: number, b: number, k?: string): number => (k === 'sub' ? a - b : a + b);
/** one over the other, a lying line between them */
export const Fr = ({ n, d }: { n: ReactNode; d: ReactNode }): ReactElement => <span className="cs-f"><b>{n}</b><i aria-hidden="true" /><b>{d}</b></span>;
const Q = <i className="cs-q">?</i>, eg = (a: ReactNode, s: string, b: ReactNode, d: number, is?: number): ReactElement => <span className="cs-feg"><Fr n={a} d={d} />{s}<Fr n={b} d={d} />{is !== undefined && <>=<Fr n={is} d={d} /></>}</span>;
const shown = ({ a, b, d = 2, find, k }: Asked): ReactElement => <span className="cs-shown is-fr"><Fr n={find === 'a' ? Q : a} d={d} /><em>{k === 'sub' ? '−' : '+'}</em><Fr n={find === 'b' ? Q : b} d={d} /><em>=</em>{find === 'sum' ? Q : <Fr n={top(a, b, k)} d={d} />}</span>;

export const frac: Rule = {
  sign: '+', signs: ['+', '−'], key: '+-', eg: '', of: (a, b) => a + b, most: [1, 1], boxes: ['first', 'second', 'the answer'],
  under: 'the bottom', sides: ['Add', 'Take away'], sideOf: k => (k === 'sub' || k.startsWith('s') ? 1 : 0), kindOf: (_a, _b, _f, _k, side) => (side ? 'sub' : 'add'),
  total: (a, b, d = 2, k) => <Fr n={top(a, b, k)} d={d} />, said: (a, b, d = 2, k) => parts(top(a, b, k), d),
  no: (a, b, _find, d = 2, k) => (d < 2 || d > 12 ? 'The bottom goes from 2 to 12.' : a > d || b > d ? 'Up to one whole each: no top over its bottom.' : a < 1 || b < 1 ? 'A 0 on top is nothing at all.' : k === 'sub' && a < b ? 'The bigger fraction goes first.' : ''),
  hard: ({ a, b, d = 2, find, k }) => {
    const m = find !== 'sum', t = top(a, b, k), base = k !== 'sub' && t > d ? 3 : t === d || (k === 'sub' && a === d) || d > 6 ? 2 : 1;
    const say = k !== 'sub' && t > d ? 'over a whole' : k !== 'sub' && t === d ? 'makes a whole' : k === 'sub' && a === d ? 'from a whole' : `${d === 2 ? 'halves' : `${PARTS[d]}s`}`;
    return { pts: (m ? Math.min(3, base + 1) : base) as 1 | 2 | 3, say: m ? 'a top is missing' : say };
  },
  // (the two sides have the same six, or nearly: nothing looks moved from one to the other)
  kinds: [{ id: 'a5', say: 'Up to fifths', eg: eg(1, '+', 2, 5), side: 0 }, { id: 'a8', say: 'Sixths, eighths', eg: eg(3, '+', 4, 8), side: 0 }, { id: 'a12', say: 'Up to twelfths', eg: eg(4, '+', 5, 10), side: 0 },
    { id: 'am', say: 'Missing top', eg: eg(1, '+', '?', 5, 3), side: 0 }, { id: 'aw', say: 'Makes a whole', eg: eg(1, '+', 3, 4), side: 0 }, { id: 'ao', say: 'Over a whole', eg: eg(3, '+', 2, 4), side: 0 },
    { id: 's5', say: 'Up to fifths', eg: eg(4, '−', 1, 5), side: 1 }, { id: 's8', say: 'Sixths, eighths', eg: eg(7, '−', 4, 8), side: 1 }, { id: 's12', say: 'Up to twelfths', eg: eg(9, '−', 2, 10), side: 1 },
    { id: 'sm', say: 'Missing top', eg: eg(4, '−', '?', 5, 1), side: 1 }, { id: 'sw', say: 'From a whole', eg: eg(4, '−', 3, 4), side: 1 }, { id: 'sh', say: 'Leaves a half', eg: eg(5, '−', 2, 6), side: 1 }],
  one: w => {
    const minus = w[0] === 's', k = minus ? 'sub' : 'add', how = w.slice(1), d = how === '5' ? from(3, 5) : how === '8' ? pick(6, 8) : how === '12' ? from(9, 12) : how === 'm' ? from(4, 9) : how === 'h' ? pick(4, 6, 8, 10) : how === 'w' ? pick(3, 4, 5, 6, 8, 9) : pick(3, 4, 5, 6, 8);
    if (how === 'w') { const a = from(1, d - 1); return minus ? [d, a, 'sum', k, undefined, d] : [a, d - a, 'sum', k, undefined, d]; }
    if (how === 'o') { const a = from(2, d - 1); return [a, from(d - a + 1, d - 1), 'sum', k, undefined, d]; }
    if (how === 'h') { const b = from(1, d / 2 - 1); return [d / 2 + b, b, 'sum', k, undefined, d]; }
    const a = minus ? from(2, Math.min(9, d - 1)) : from(1, Math.min(9, d - 2)), b = minus ? from(1, a - 1) : from(1, Math.min(9, d - 1 - a));
    return [a, b, how === 'm' ? (rand(3) ? 'b' : 'a') : 'sum', k, undefined, d];
  },
  boxed: () => true, shown,
  look: { name: 'Bars', say: 'with bars', of: [['line', 'Hidden', 'Only the numbers'], ['column', 'Shown', 'A bar for each fraction, cut into its equal parts']] },
};
