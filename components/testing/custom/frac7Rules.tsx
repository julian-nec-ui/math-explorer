// (it. 1256, Julian: Custom for grade 7) Fractions with a minus: the 6th grade's four sides (frac5Rules.tsx), and each top may be below zero (`a`, `b` negative; the keypad has a minus). The answer
// has its sign too. A missing top is asked only where both are above zero
import type { CSSProperties, ReactElement, ReactNode } from 'react';
import { gcd } from '../../math/num';
import { fracCalc } from '../model/additionModel';
import { rand } from '../model/choices';
import type { Asked, Points, Rule } from './customRules';
import { frac6 } from './frac5Rules';
import { Fr, parts } from './fracRules';

type K = 'add' | 'sub' | 'mul' | 'div';
const SIGN: Record<K, string> = { add: '+', sub: '−', mul: '×', div: '÷' }, Q = <i className="cs-q">?</i>, s1 = (n: number): 1 | -1 => (n < 0 ? -1 : 1), abs = Math.abs;
const is = (a: number, d: number, b: number, e: number, k: K): [number, number] => fracCalc([abs(a), d, abs(b), e], k, [s1(a), s1(b)]);
/** before it is made simpler, without its sign */
const raw = (a: number, d: number, b: number, e: number, k: K): [number, number] => { const L = (d * e) / gcd(d, e); return k === 'mul' ? [abs(a * b), d * e] : k === 'div' ? [abs(a * e), d * abs(b)] : [abs((a * L) / d + (k === 'sub' ? -1 : 1) * ((b * L) / e)), L]; };
const bare = (n: ReactNode, d: number): ReactNode => (d === 1 ? <b>{n}</b> : <Fr n={n} d={d} />);
const one = (n: number, d: number): ReactNode => (n < 0 ? <><b>−</b>{bare(-n, d)}</> : bare(n, d)), two = (n: number, d: number): ReactNode => (n < 0 ? <><b>(−</b>{bare(-n, d)}<b>)</b></> : bare(n, d));
const eg = (a: number, d: number, s: string, b: number | '?', e: number, r?: [number, number]): ReactElement => <span className="cs-feg">{one(a, d)}{s}{b === '?' ? bare('?', e) : two(b, e)}{r && <>={one(...r)}</>}</span>;
const shown = ({ a, b, d = 2, e = 2, find, k = 'add' }: Asked): ReactElement => <span className="cs-shown is-fr is-sg" style={{ '--n': 7.4 + (a < 0 ? 0.7 : 0) + (b < 0 ? 1.3 : 0) } as CSSProperties}>{find === 'a' ? bare(Q, d) : one(a, d)}<em>{SIGN[k as K]}</em>{find === 'b' ? bare(Q, e) : two(b, e)}<em>=</em>{find === 'sum' ? Q : one(...is(a, d, b, e, k as K))}</span>;
// (each kind is one of the 6th grade's, and then its signs: `b` both, `x` one of them, `r` any, `n` none)
const KINDS: readonly (readonly [id: string, say: string, eg: ReactElement, of: string, sg: 'b' | 'x' | 'r' | 'n'])[] = [
  ['ab', 'Both below zero', eg(-1, 4, '+', -1, 2), 'af', 'b'], ['ax', 'Two signs', eg(-1, 2, '+', 1, 3), 'ad', 'x'], ['aw', 'A whole number', eg(-2, 1, '+', 3, 4), 'aw', 'x'], ['ah', 'Harder bottoms', eg(-5, 6, '+', 3, 8), 'ah', 'r'], ['as', 'Then simplify', eg(-1, 6, '+', -1, 3), 'as', 'r'], ['am', 'Missing top', eg(1, 2, '+', '?', 3, [5, 6]), 'am', 'n'],
  ['sb', 'Minus a minus', eg(1, 2, '−', -1, 3), 'sd', 'b'], ['sx', 'Further below', eg(-1, 4, '−', 1, 2), 'sf', 'x'], ['sw', 'From a whole', eg(-2, 1, '−', 3, 4), 'sw', 'x'], ['sh', 'Harder bottoms', eg(-5, 6, '−', -3, 8), 'sh', 'r'], ['ss', 'Then simplify', eg(-5, 6, '−', 1, 2), 'ss', 'r'], ['sm', 'Missing top', eg(2, 3, '−', '?', 2, [1, 6]), 'sm', 'n'],
  ['mb', 'Both below zero', eg(-2, 3, '×', -4, 5), 'mt', 'b'], ['mx', 'One minus', eg(-1, 2, '×', 3, 5), 'mt', 'x'], ['mw', 'A whole number', eg(-3, 1, '×', 2, 7), 'mw', 'x'], ['mo', 'Over a whole', eg(-5, 3, '×', 7, 4), 'mo', 'r'], ['ms', 'Then simplify', eg(-3, 4, '×', 2, 9), 'ms', 'r'], ['mm', 'Missing top', eg(2, 3, '×', '?', 5, [8, 15]), 'mm', 'n'],
  ['db', 'Both below zero', eg(-3, 4, '÷', -2, 5), 'dt', 'b'], ['dx', 'One minus', eg(-3, 4, '÷', 2, 5), 'dt', 'x'], ['dw', 'By a whole one', eg(-3, 4, '÷', 2, 1), 'dw', 'x'], ['dn', 'A whole answer', eg(-3, 4, '÷', 1, 8), 'dn', 'r'], ['ds', 'Then simplify', eg(-5, 6, '÷', 2, 3), 'ds', 'r'], ['dm', 'Missing top', eg(1, 2, '÷', '?', 3, [3, 4]), 'dm', 'n'],
];
const words = (a: number, b: number, k: K): string => (a < 0 && b < 0 ? (k === 'add' ? 'both below zero' : k === 'sub' ? 'minus a minus is a plus' : 'two minuses make a plus') : k === 'sub' && b < 0 ? 'minus a minus is a plus' : k === 'mul' || k === 'div' ? 'one minus: below zero' : 'two signs, one bottom');
export const frac7: Rule = {
  ...frac6, neg: true, kinds: KINDS.map(([id, say, e]) => ({ id, say, eg: e, side: { a: 0, s: 1, m: 2, d: 3 }[id[0]] })), shown,
  total: (a, b, d = 2, k, e = 2) => one(...is(a, d, b, e, k as K)), said: (a, b, d = 2, k, e = 2) => { const [n, m] = is(a, d, b, e, k as K), w = m === 1 ? String(abs(n)) : m < 13 ? parts(abs(n), m) : ''; return w && n < 0 ? `−${w}` : w; },
  no: (a, b, find, d = 2, k, e = 2) => {
    if (a > 0 && b > 0) return frac6.no(a, b, find, d, k, e);
    if (!a || !b) return 'A 0 on top is nothing at all.';
    if (d < 1 || d > 12 || e < 1 || e > 12) return 'A bottom goes from 1 to 12 here.';
    if (d === 1 && e === 1) return 'Give one of them a bottom.';
    if (find !== 'sum') return 'With a minus, ask for the answer.';
    return is(a, d, b, e, k as K)[0] === 0 ? 'That makes 0.' : '';
  },
  hard: i => { const { a, b, d = 2, e = 2, k = 'add' } = i, p = frac6.hard({ ...i, a: abs(a), b: abs(b) }); if (a > 0 && b > 0) return p; const [n, L] = raw(a, d, b, e, k as K); return { pts: Math.min(3, Math.max(2, p.pts + (gcd(n, L) > 1 && n % L ? 1 : 0))) as Points, say: words(a, b, k as K) }; },
  one: w => {
    const [, , , of, sg] = KINDS.find(z => z[0] === w)!;
    for (;;) {
      const [x, y, find, k, , d = 2, e = 2] = frac6.one(of); if (sg === 'n') return [x, y, find, k, undefined, d, e];
      // (their signs: in « Minus a minus » the second one is below zero, in « Further below » and « From a whole » the first one)
      const first = sg === 'b' ? w !== 'sb' || rand(2) > 0 : sg === 'x' ? w[0] === 's' || rand(2) > 0 : rand(3) > 0, second = sg === 'b' ? true : sg === 'x' ? !first : !first || rand(2) > 0, a = first ? -x : x, b = second ? -y : y, [n, L] = raw(a, d, b, e, k as K);
      if (!n || (w[1] === 's' && (gcd(n, L) === 1 || n % L === 0))) continue;
      return [a, b, 'sum', k, undefined, d, e];
    }
  },
  look: { name: 'Signs', say: 'every sign written', of: [['line', 'Only minus', 'A plus is not written'], ['column', 'Every sign', 'Each fraction in parentheses, with its plus or its minus']] },
};
