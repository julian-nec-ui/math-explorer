// (it. 1253, Julian: Custom for grade 4) Equal fractions in the workshop. Two sides: Equal, 2/3 = ?/12, where the grown-up types three numbers and the fourth, the one the student finds, is
// worked out; Compare, 2/3 or 3/4, where the student picks the sign. Two fractions, each with its own bottom (`a`/`d` and `b`/`e`). What the boxes don't hold (the simplest form, equal or
// not, one half) is made for the grown-up. Its test: equalTest.ts
import type { ReactElement, ReactNode } from 'react';
import { gcd } from '../../math/num';
import { rand } from '../model/choices';
import type { Asked, Box4, Rule, Spot } from './customRules';
import { Fr } from './fracRules';

const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1);
const Q = <i className="cs-q">?</i>, EQ = <em>=</em>;
const sign = (a: number, d: number, b: number, e: number): '<' | '=' | '>' => (a * e < b * d ? '<' : a * e > b * d ? '>' : '=');
const eg = (a: ReactNode, d: ReactNode, s: ReactNode, b: ReactNode, e: ReactNode): ReactElement => <span className="cs-feg"><Fr n={a} d={d} />{s}<Fr n={b} d={e} /></span>;
const shown = ({ a, b, d = 2, e = 2, k, find }: Asked): ReactElement => <span className="cs-shown is-fr"><Fr n={a} d={d} />{k === 'half' ? <><small>or</small><Fr n={1} d={2} /></> : k === 'cmp' ? <>{Q}<Fr n={b} d={e} /></> : k === 'isEq' ? <>{EQ}<Fr n={b} d={e} />{Q}</> : <>{EQ}<Fr n={k === 'simp' || find === 'b' ? Q : b} d={k === 'simp' || find === 'e' ? Q : e} /></>}</span>;
/** the missing number of the second fraction; 0 when there is none */
const miss = ({ a, b, d, e }: Box4, find: Spot): number => { const [x, y, z] = find === 'b' ? [a, d, e] : [d, a, b], n = (x * z) / y; return y && Number.isInteger(n) && (z % y === 0 || y % z === 0) ? n : 0; };
const simple = (lo: number, hi: number): [number, number] => { for (;;) { const d = from(lo, hi), a = from(1, d - 1); if (gcd(a, d) === 1) return [a, d]; } };

export const equal: Rule = {
  sign: '=', signs: ['=', 'or'], after: ['', ''], key: '=<>', eg: '', of: a => a, boxes: ['first', 'second', 'top and bottom'], third: s => (s ? 'the sign' : 'top and bottom'),
  under: 'the bottom', four: true, sides: ['Equal', 'Compare'], sideOf: k => (k === 'cmp' || k === 'half' ? 1 : 0), ask: s => (s ? 'sum' : 'b'), spots: s => (s ? ['sum'] : ['b', 'e']), spotNo: 'The ? goes on the second fraction.',
  order: (s, find) => (s ? ['a', 'd', 'b', 'e'] : find === 'e' ? ['a', 'd', 'b'] : ['a', 'd', 'e']),
  box: (to, s) => (to === 'a' || (to === 'b' && s === 1) ? 'one' : to === 'd' || s === 1 ? 'low' : 'two'),
  solve: (v, find, s) => { if (s) return v; const n = miss(v, find); return n ? { ...v, [find]: n } : null; },
  kindOf: (_a, _b, _f, _k, s) => (s ? 'cmp' : 'eq'), boxed: (k, i) => k === 'cmp' || (k === 'eq' && (!i || (i.a < 10 && (i.d ?? 2) < 13))),
  total: (a, b, d = 2, k, e = 2) => (k === 'cmp' ? sign(a, d, b, e) : e > d ? `× ${e / d}` : `÷ ${d / e}`), said: (a, b, d = 2, _k, e = 2) => sign(a, d, b, e),
  no: (a, b, find, d = 2, k, e = 2) => {
    if (d < 2 || d > 12 || (k === 'cmp' && (e < 2 || e > 12))) return 'A bottom goes from 2 to 12 here.';
    if (a < 1 || (k === 'cmp' && b < 1)) return 'A 0 on top is nothing at all.';
    if (a >= d || (k === 'cmp' && b >= e)) return 'The top is smaller than the bottom here.';
    if (k === 'cmp') return a === b && d === e ? 'These two are the same one.' : '';
    const z = find === 'b' ? e : b, y = find === 'b' ? d : a, what = find === 'b' ? 'bottom' : 'top';
    if (z === y) return `The ${what}s are the same: change one.`;
    if (z < 1 || !miss({ a, b, d, e }, find)) return y > 1 && (z < 1 || (z % y && y % z)) ? `For ${y}, the second ${what} is ${2 * y}, ${3 * y}, ${4 * y} …` : 'No whole number fits there.';
    return z > 12 * y ? 'Up to 12 times as many, please.' : '';
  },
  hard: ({ a, b, d = 2, e = 2, k }) => {
    const t = e > d ? e / d : d / e;
    if (k === 'simp') return { pts: a / b > 3 ? 3 : 2, say: 'the simplest form' };
    if (k === 'isEq') return { pts: 2, say: 'equal or not' };
    if (k === 'half') return { pts: 2, say: 'more than a half' };
    if (k === 'cmp') return d === e ? { pts: 1, say: 'the same bottom' } : a === b ? { pts: 2, say: 'the same top' } : d % e === 0 || e % d === 0 ? { pts: 2, say: 'one bottom fits the other' } : { pts: 3, say: 'two different bottoms' };
    return e > d ? { pts: t > 5 ? 3 : t > 3 ? 2 : 1, say: `times ${t}` } : { pts: 2, say: `divided by ${t}` };
  },
  kinds: [{ id: 'top', say: 'Missing top', eg: eg(2, 3, '=', '?', 12), side: 0 }, { id: 'bot', say: 'Missing bottom', eg: eg(2, 3, '=', 8, '?'), side: 0 }, { id: 'down', say: 'Make it simpler', eg: eg(6, 8, '=', '?', 4), side: 0 },
    { id: 'simp', say: 'Simplest form', eg: eg(6, 8, '=', '?', '?'), side: 0 }, { id: 'isEq', say: 'Equal or not', eg: eg(2, 3, '=', 5, 6), side: 0 }, { id: 'big', say: 'Bigger numbers', eg: eg(3, 4, '=', '?', 32), side: 0 },
    { id: 'same', say: 'The same bottom', eg: eg(3, 8, 'or', 5, 8), side: 1 }, { id: 'tops', say: 'The same top', eg: eg(3, 5, 'or', 3, 8), side: 1 }, { id: 'fits', say: 'One bottom fits', eg: eg(1, 2, 'or', 3, 8), side: 1 },
    { id: 'any', say: 'Any two', eg: eg(2, 3, 'or', 3, 4), side: 1 }, { id: 'half', say: 'One half', eg: eg(5, 8, 'or', 1, 2), side: 1 }, { id: 'near', say: 'Near a whole', eg: eg(5, 6, 'or', 7, 8), side: 1 }],
  one: w => {
    const made = (a: number, d: number, b: number, e: number, k: string, find: Spot = 'sum'): ReturnType<Rule['one']> => [a, b, find, k, undefined, d, e];
    if (w === 'top' || w === 'bot' || w === 'big') { const [a, d] = simple(2, w === 'big' ? 6 : 5), k = w === 'big' ? from(6, 10) : from(2, 5); return made(a, d, a * k, d * k, 'eq', w === 'bot' || (w === 'big' && !rand(3)) ? 'e' : 'b'); }
    if (w === 'down' || w === 'eq') { const [b, e] = simple(2, 5), k = from(2, 4); return made(b * k, e * k, b, e, 'eq', rand(3) ? 'b' : 'e'); }
    if (w === 'simp') { const [b, e] = simple(2, 6), k = from(2, 5); return made(b * k, e * k, b, e, 'simp'); }
    if (w === 'isEq') { const [a, d] = simple(2, 6), k = from(2, 4), e = d * k, off = a * k + 1 < e ? a * k + 1 : a * k - 1; return made(a, d, rand(2) ? a * k : off, e, 'isEq'); }
    if (w === 'same') { const d = from(4, 12), a = from(1, Math.min(9, d - 1)); let b = a; while (b === a) b = from(1, Math.min(9, d - 1)); return made(a, d, b, d, 'cmp'); }
    if (w === 'tops') { const a = from(1, 5), d = from(a + 1, 12); let e = d; while (e === d) e = from(a + 1, 12); return made(a, d, a, e, 'cmp'); }
    if (w === 'fits') { const d = from(2, 5), e = d * from(2, Math.floor(12 / d)), a = from(1, d - 1), x = (a * e) / d, b = Math.min(9, e - 1, Math.max(1, x + from(-1, 2))); return rand(2) ? made(a, d, b, e, 'cmp') : made(b, e, a, d, 'cmp'); }
    if (w === 'any') for (;;) { const [a, d] = simple(2, 9), [b, e] = simple(2, 9); if (d % e && e % d && a !== b && d * e <= 63) return made(a, d, b, e, 'cmp'); }
    if (w === 'half') { const d = from(3, 12); return made(from(1, Math.min(9, d - 1)), d, 1, 2, 'half'); }
    const d = from(3, 10); let e = d; while (e === d) e = from(3, 10); return made(d - 1, d, e - 1, e, 'cmp');
  },
  shown, look: { name: 'Bars', say: 'with bars', of: [['line', 'Hidden', 'Only the numbers'], ['column', 'Shown', 'A bar for each fraction, cut into its equal parts']] },
};
