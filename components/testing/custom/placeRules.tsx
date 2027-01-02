// (it. 1250, Julian: Custom for Place Value, grade 1) the workshop's words for a subject that is not an operation: the two boxes are the tens and the ones, the third is the
// number. The ? on the number: « 4 tens 7 ones, what number? »; on the tens, on the ones: « 47, how many? ». The other kinds are made for the grown-up; an item says which it is
// (`k`, the kinds of ../model/pvModel.tsx). The test's questions themselves: placeTest.ts
import type { ReactElement, ReactNode } from 'react';
import { rand } from '../model/choices';
import type { Find } from '../model/additionModel';
import type { Asked, Rule, Spot } from './customRules';

const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1);
/** the kinds that two boxes can hold, and where their ? stands: on the number, or on one of its parts */
const ON_SUM = ['count', 'build', 'order', 'regroup'], ON_PART = ['tens', 'ones', 'expanded', 'digit'];
const fits = (k: string, a: number, b: number, find: Spot): boolean =>
  (find === 'sum' ? ON_SUM : ON_PART).includes(k) && (k === 'regroup' ? b > 9 : b < 10) && (k === 'order' || k === 'expanded' || k === 'digit' ? b > 0 : true) && (k === 'digit' ? a !== b : true) && (k === 'tens' ? find === 'a' : k === 'ones' ? find === 'b' : true);
/** what the boxes ask: the kind it was, as long as its numbers still make one */
const kindOf = (a: number, b: number, find: Spot, k?: string): string => (k && fits(k, a, b, find) ? k : find === 'sum' ? (b > 9 ? 'regroup' : 'build') : find === 'a' ? 'tens' : 'ones');

const SAY: Record<string, string> = { count: 'count the blocks', build: 'build it', order: 'ones first', regroup: 'more than 9 ones', tens: 'how many tens', ones: 'how many ones', expanded: 'take it apart', digit: 'what is it worth', compare: 'which is bigger', tenMore: '10 more, 10 less' };
const HARD: Record<string, 1 | 2 | 3> = { count: 1, build: 1, tens: 1, ones: 1, expanded: 2, digit: 2, tenMore: 2, order: 3, regroup: 3 };

// ——— a question as it stands in the list: the tens blue, the ones orange, as on the board ———
const T = ({ children }: { children: ReactNode }): ReactElement => <b className="pv-t">{children}</b>;
const O = ({ children }: { children: ReactNode }): ReactElement => <b className="pv-o">{children}</b>;
const Num = ({ n }: { n: number }): ReactElement => <span>{n > 9 && <T>{Math.floor(n / 10)}</T>}<O>{n % 10}</O></span>;
const Q = <i className="cs-q">?</i>, EQ = <em>=</em>;
const shown = ({ k = 'build', a, b, find }: Asked): ReactElement => {
  const n = a * 10 + b, tens = <><T>{a}</T><small>{a === 1 ? 'ten' : 'tens'}</small></>, ones = <><O>{b}</O><small>{b === 1 ? 'one' : 'ones'}</small></>;
  return <span className="cs-shown">{k === 'tens' || k === 'ones' ? <><Num n={n} />{EQ}{Q}<small>{k}</small></>
    : k === 'expanded' ? <>{find === 'a' ? Q : <b>{a * 10}</b>}<em>+</em>{find === 'b' ? Q : <b>{b}</b>}{EQ}<b>{n}</b></>
    : k === 'digit' ? <><small>the</small>{find === 'a' ? <T>{a}</T> : <O>{b}</O>}<small>in</small><Num n={n} /></>
    : k === 'compare' ? <><Num n={a} /><small>or</small><Num n={b} /></>
    : k === 'tenMore' ? <><small>10 {find === 'b' ? 'more' : 'less'} than</small><Num n={n} /></>
    : k === 'order' ? <>{ones}{tens}{EQ}{Q}</>
    : k === 'count' ? <><i className="pv-blocks" aria-hidden="true">{Array.from({ length: a }, (_, i) => <i key={i} />)}<u>{Array.from({ length: b }, (_, i) => <i key={i} />)}</u></i>{EQ}{Q}</>
    : <>{tens}{ones}{EQ}{Q}</>}</span>;
};

export const place: Rule = {
  sign: '', key: '+', eg: '47', of: (a, b) => a * 10 + b, most: [1, 2], boxes: ['tens', 'ones', 'the number'], start: 'Write a number here, like 47.',
  no: (a, b, find) => (a < 1 ? 'Begin with at least 1 ten.' : b > 19 ? 'Up to 19 ones.' : b > 9 && find !== 'sum' ? 'With more than 9 ones, ask only for the number.' : ''),
  hard: ({ a, b, find, k }) => { const w = k ?? kindOf(a, b, find), near = Math.floor(a / 10) === Math.floor(b / 10) || (a % 10 === Math.floor(b / 10) && b % 10 === Math.floor(a / 10)); return { pts: w === 'compare' ? (near ? 3 : 2) : HARD[w] ?? 1, say: SAY[w] ?? w }; },
  kinds: [{ id: 'count', say: 'Count the blocks', eg: <i className="pv-blocks" aria-hidden="true"><i /><i /><i /><u><i /><i /><i /><i /></u></i> }, { id: 'parts', say: 'Tens or ones', eg: '47 = ? tens' }, { id: 'build', say: 'Build it', eg: '4 tens 7 ones' },
    { id: 'order', say: 'Ones first', eg: '7 ones 4 tens' }, { id: 'expanded', say: 'Take it apart', eg: '40 + ? = 47' }, { id: 'digit', say: 'What is it worth', eg: 'the 4 in 47' },
    { id: 'compare', say: 'Which is bigger', eg: '68 or 86' }, { id: 'tenMore', say: '10 more, 10 less', eg: '47 + 10' }, { id: 'regroup', say: 'More than 9 ones', eg: '3 tens 14 ones' }],
  one: w => {
    const a = from(1, 9), b = from(1, 9), part: Find = rand(2) ? 'a' : 'b';
    if (w === 'parts') return [a, from(0, 9), part, part === 'a' ? 'tens' : 'ones'];
    if (w === 'expanded') return [a, b, rand(3) ? 'b' : 'a', w];
    if (w === 'digit') return [a, a === b ? (b % 9) + 1 : b, part, w];
    if (w === 'tenMore') { const more = rand(2) === 1; return [more ? from(1, 8) : from(2, 9), from(0, 9), more ? 'b' : 'a', w]; }
    if (w === 'regroup') return [from(1, 7), from(11, 19), 'sum', w];
    // (close ones, too: the same tens, or the digits the other way round)
    if (w === 'compare') { const u = a === b ? (b % 9) + 1 : b, how = rand(3); return how === 1 ? [a * 10 + b, a * 10 + (b + from(1, 9)) % 10, 'sum', w] : how === 2 ? [a * 10 + u, u * 10 + a, 'sum', w] : [a * 10 + from(0, 9), (a % 9 + 1) * 10 + from(0, 9), 'sum', w]; }
    return [a, b, 'sum', w];
  },
  kindOf, boxed: k => k !== 'compare' && k !== 'tenMore', shown,
  hand: (x, y) => (y !== null ? (x.length === 1 && y.length < 3 ? [x, y] : 'One digit for the tens, then the ones.') : x.length === 2 ? [x[0], x[1]] : x.length > 2 ? 'Numbers up to 99, please.' : null),
  look: { name: 'Blocks', say: 'no blocks', of: [['line', 'Shown', 'The bars of ten and the cubes stand beside the question'], ['bare', 'Hidden', 'Only the words and the numbers. Where the blocks are counted they always show']] },
};
