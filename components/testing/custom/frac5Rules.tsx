// (it. 1254, Julian: Custom for grade 5) Fractions in the 5th grade: two bottoms that differ, a fraction times a fraction, whole numbers among them. Three sides under the three tabs: Add, Take
// away, Multiply (`k`: add, sub, mul). Two fractions, each with its own bottom (`a`/`d`, `b`/`e`); a bottom of 1 is a whole number: 3 over 1 is shown as 3. The answer is shown in its simplest
// form, any fraction equal to it is right (../model/additionModel.ts)
import type { ReactElement, ReactNode } from 'react';
import { gcd } from '../../math/num';
import { fracCalc } from '../model/additionModel';
import { rand } from '../model/choices';
import type { Asked, Points, Rule } from './customRules';
import { Fr, parts } from './fracRules';

type K = 'add' | 'sub' | 'mul' | 'div';
const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1), pick = (...l: number[]): number => l[rand(l.length)];
const KS: readonly K[] = ['add', 'sub', 'mul', 'div'], SIGN: Record<K, '+' | '−' | '×' | '÷'> = { add: '+', sub: '−', mul: '×', div: '÷' };
const lcm = (d: number, e: number): number => (d * e) / gcd(d, e), is = (a: number, d: number, b: number, e: number, k: K): [number, number] => fracCalc([a, d, b, e], k);
/** the answer before it is made simpler: over the one bottom, or top times top */
const raw = (a: number, d: number, b: number, e: number, k: K): [number, number] => { const L = lcm(d, e); return k === 'mul' ? [a * b, d * e] : k === 'div' ? [a * e, d * b] : [(a * L) / d + (k === 'sub' ? -1 : 1) * ((b * L) / e), L]; };
const Q = <i className="cs-q">?</i>, one = (n: ReactNode, d: number): ReactNode => (d === 1 ? <b>{n}</b> : <Fr n={n} d={d} />);
const eg = (a: ReactNode, d: number, s: string, b: ReactNode, e: number, r?: [number, number]): ReactElement => <span className="cs-feg">{one(a, d)}{s}{one(b, e)}{r && <>={one(...r)}</>}</span>;
const shown = ({ a, b, d = 2, e = 2, find, k = 'add' }: Asked): ReactElement => <span className="cs-shown is-fr">{find === 'a' ? one(Q, d) : one(a, d)}<em>{SIGN[k as K]}</em>{find === 'b' ? one(Q, e) : one(b, e)}<em>=</em>{find === 'sum' ? Q : one(...is(a, d, b, e, k as K))}</span>;
const simple = (lo: number, hi: number): [number, number] => { for (;;) { const d = from(lo, hi), a = from(1, Math.min(9, d - 1)); if (gcd(a, d) === 1) return [a, d]; } };
const KIND: Record<string, string> = { f: 'One bottom fits', d: 'Different bottoms', h: 'Harder bottoms', m: 'Missing top', w: 'A whole number', s: 'Then simplify' };

export const frac5: Rule = {
  sign: '+', signs: ['+', '−', '×'], key: '+-x*×', eg: '', of: a => a, boxes: ['first', 'second', 'the answer'], under: 'the bottom', four: true, sides: ['Add', 'Take away', 'Multiply'], sideOf: k => (k[0] === 's' ? 1 : k[0] === 'm' ? 2 : k[0] === 'd' ? 3 : 0),
  kindOf: (_a, _b, _f, _k, side = 0) => KS[side], order: () => ['a', 'd', 'b', 'e'], box: to => (to === 'a' || to === 'b' ? 'one' : 'whole'), boxed: () => true,
  spotNo: 'The ? goes on a top, or on the answer.',
  total: (a, b, d = 2, k, e = 2) => one(...is(a, d, b, e, k as K)), said: (a, b, d = 2, k, e = 2) => { const [n, m] = is(a, d, b, e, k as K); return m === 1 ? String(n) : m < 13 ? parts(n, m) : ''; },
  no: (a, b, _find, d = 2, k, e = 2) => {
    if (d < 1 || d > 12 || e < 1 || e > 12) return 'A bottom goes from 1 to 12 here.';
    if (a < 1 || b < 1) return 'A 0 on top is nothing at all.';
    if (d === 1 && e === 1) return 'Give one of them a bottom.';
    return k === 'sub' && a * e === b * d ? 'That leaves nothing.' : k === 'sub' && a * e < b * d ? 'The bigger fraction goes first.' : '';
  },
  hard: ({ a, b, d = 2, e = 2, find, k = 'add' }) => {
    const m = find !== 'sum', [n, r] = raw(a, d, b, e, k as K), less = gcd(n, r) > 1, up = (pts: number, say: string) => ({ pts: Math.min(3, pts + (m ? 1 : 0)) as Points, say: m ? 'a top is missing' : say });
    if (k === 'div') return n % r === 0 ? up(2, `it goes in ${n / r} times`) : d === 1 || e === 1 ? up(2, e === 1 ? 'shared, a smaller piece' : 'turn the second one over') : up(3, less ? 'turn it over, then simplify' : 'turn the second one over');
    if (k === 'mul') return d === 1 || e === 1 ? up(less ? 2 : 1, 'by a whole number') : up(less ? 3 : a === 1 || b === 1 ? 1 : 2, less ? 'multiply, then simplify' : 'top × top, bottom × bottom');
    if (d === e) return up(1, 'the same bottom');
    if (d === 1 || e === 1) return up(2, k === 'sub' ? 'from a whole number' : 'with a whole number');
    if (less) return up(3, 'one bottom, then simplify');
    return d % e === 0 || e % d === 0 ? up(2, 'one bottom fits the other') : gcd(d, e) > 1 ? up(3, `smallest shared bottom: ${lcm(d, e)}`) : up(d * e > 20 ? 3 : 2, `one bottom for both: ${d * e}`);
  },
  kinds: [{ id: 'af', say: KIND.f, eg: eg(1, 2, '+', 3, 8), side: 0 }, { id: 'ad', say: KIND.d, eg: eg(1, 2, '+', 1, 3), side: 0 }, { id: 'ah', say: KIND.h, eg: eg(5, 6, '+', 3, 8), side: 0 },
    { id: 'am', say: KIND.m, eg: eg(1, 2, '+', '?', 3, [5, 6]), side: 0 }, { id: 'aw', say: KIND.w, eg: eg(2, 1, '+', 3, 4), side: 0 }, { id: 'as', say: KIND.s, eg: eg(1, 6, '+', 1, 3), side: 0 },
    { id: 'sf', say: KIND.f, eg: eg(7, 8, '−', 1, 2), side: 1 }, { id: 'sd', say: KIND.d, eg: eg(3, 4, '−', 2, 3), side: 1 }, { id: 'sh', say: KIND.h, eg: eg(5, 6, '−', 3, 8), side: 1 },
    { id: 'sm', say: KIND.m, eg: eg(2, 3, '−', '?', 2, [1, 6]), side: 1 }, { id: 'sw', say: 'From a whole', eg: eg(2, 1, '−', 3, 4), side: 1 }, { id: 'ss', say: KIND.s, eg: eg(5, 6, '−', 1, 2), side: 1 },
    { id: 'mu', say: 'A part of a part', eg: eg(1, 2, '×', 1, 3), side: 2 }, { id: 'mt', say: 'Two fractions', eg: eg(2, 3, '×', 4, 5), side: 2 }, { id: 'mo', say: 'Over a whole', eg: eg(5, 3, '×', 7, 4), side: 2 },
    { id: 'mm', say: KIND.m, eg: eg(2, 3, '×', '?', 5, [8, 15]), side: 2 }, { id: 'mw', say: KIND.w, eg: eg(3, 1, '×', 2, 7), side: 2 }, { id: 'ms', say: KIND.s, eg: eg(3, 4, '×', 2, 9), side: 2 }],
  one: w => {
    const k: K = w[0] === 's' ? 'sub' : w[0] === 'm' ? 'mul' : w[0] === 'd' ? 'div' : 'add', how = w.slice(1);
    const out = (a: number, d: number, b: number, e: number, find: 'sum' | 'a' | 'b' = 'sum'): ReturnType<Rule['one']> => (k === 'sub' && a * e < b * d ? [b, a, find, k, undefined, e, d] : [a, b, find, k, undefined, d, e]);
    for (;;) {
      let [a, d] = simple(2, 9), [b, e] = simple(2, 9);
      // (÷: one half into 3, a piece shared, one that goes in a whole number of times, or any two)
      if (k === 'div') {
        if (how === 'u') return [from(2, 9), 1, 'sum', k, undefined, 1, from(2, 6)];
        if (how === 'w') { e = 1; b = from(2, 6); if (gcd(a, b) > 1) continue; return [a, b, 'sum', k, undefined, d, 1]; }
        if (how === 'n') { const t = from(2, 4); e = from(2, 4) * t; if (e > 12) continue; d = e / t; a = from(1, d - 1); b = pick(1, 1, a); if (gcd(a, d) > 1 || a === b * d || e === d) continue; return [a, b, 'sum', k, undefined, d, e]; }
        const [n, r] = raw(a, d, b, e, k), less = gcd(n, r) > 1; if (a * e === b * d || n % r === 0 || (how === 's' ? !less : less)) continue;
        return [a, b, how === 'm' ? (rand(3) ? 'b' : 'a') : 'sum', k, undefined, d, e];
      }
      if (k === 'mul') {
        if (how === 'u') { a = 1; d = from(2, 6); [b, e] = rand(2) ? [1, from(2, 9)] : simple(3, 8); }
        else if (how === 'o') { d = from(2, 5); a = d + from(1, d + 1); e = from(2, 5); b = e + from(1, e + 1); if (a > 9 || b > 9 || gcd(a, d) > 1 || gcd(b, e) > 1) continue; }
        else if (how === 'w') { d = 1; a = from(2, 9); return rand(3) ? [a, b, 'sum', k, undefined, 1, e] : [b, a, 'sum', k, undefined, e, 1]; }
        const less = gcd(a * b, d * e) > 1; if (how === 's' ? !less : less) continue;
        return [a, b, how === 'm' ? (rand(3) ? 'b' : 'a') : 'sum', k, undefined, d, e];
      }
      if (how === 'w') { a = k === 'sub' ? from(1, 5) : from(1, 9); return k === 'sub' || rand(2) ? [a, b, 'sum', k, undefined, 1, e] : [b, a, 'sum', k, undefined, e, 1]; }
      if (how === 'f' || how === 's') { const t = how === 's' ? pick(2, 2, 3, 4) : from(2, 4); d = from(2, 6); e = d * t; if (e > 12) continue; a = from(1, d - 1); b = from(1, Math.min(9, e - 1)); if (gcd(a, d) > 1 || gcd(b, e) > 1) continue; if (rand(2)) [a, d, b, e] = [b, e, a, d]; }
      if (how === 'h') { d = pick(4, 6, 8, 9, 10, 12); e = pick(4, 6, 8, 9, 10, 12); a = from(1, Math.min(9, d - 1)); b = from(1, Math.min(9, e - 1)); if (d % e === 0 || e % d === 0 || gcd(d, e) === 1 || gcd(a, d) > 1 || gcd(b, e) > 1 || lcm(d, e) > 40) continue; }
      if ((how === 'd' || how === 'm') && (gcd(d, e) > 1 || d * e > 45 || (how === 'm' && d * e > 21))) continue;
      if (a * e === b * d) continue; const [n, L] = raw(a, d, b, e, k), less = gcd(Math.abs(n), L) > 1; if (how === 's' ? !less : less) continue;
      return out(a, d, b, e, how === 'm' ? (rand(3) ? 'b' : 'a') : 'sum');
    }
  },
  shown, look: { name: 'Picture', say: 'with a picture', of: [['line', 'Hidden', 'Only the numbers'], ['column', 'Shown', 'Two bars, each cut into its own parts. Two fractions multiplied: a square cut both ways']] },
};
/** (it. 1255) the 6th grade: dividing, too */
export const frac6: Rule = {
  ...frac5, signs: ['+', '−', '×', '÷'], key: '+-x*×/÷', sides: ['Plus', 'Minus', 'Times', 'Divide'],
  kinds: [...frac5.kinds, { id: 'du', say: 'How many pieces', eg: eg(3, 1, '÷', 1, 2), side: 3 }, { id: 'dw', say: 'By a whole one', eg: eg(3, 4, '÷', 2, 1), side: 3 }, { id: 'dn', say: 'A whole answer', eg: eg(3, 4, '÷', 1, 8), side: 3 },
    { id: 'dm', say: KIND.m, eg: eg(1, 2, '÷', '?', 3, [3, 4]), side: 3 }, { id: 'dt', say: 'Two fractions', eg: eg(3, 4, '÷', 2, 5), side: 3 }, { id: 'ds', say: KIND.s, eg: eg(5, 6, '÷', 2, 3), side: 3 }],
};
