// (it. 1246) what each operation says in Custom's workshop: its sign, its answer, which two numbers go, how hard a question is, the kinds made for the grown-up, its words. The workshop
// itself (CustomShop.tsx) is one for all: a new operation is a new entry here (and its words on the shield, customShield.ts, and in the guide, explorer/customStops.ts)
import { hasBorrow, hasCarry, hasMulCarry, type Find } from '../model/additionModel';
import { rand } from '../model/choices';
import { savedTopic } from '../../roadmap/grades';
import { decRule } from './decRules';
import { negRule } from './negRules';
import type { ReactNode } from 'react';

export type COp = 'add' | 'sub' | 'mul' | 'div' | 'frac' | 'place' | 'money' | 'equal' | 'tenths' | Six | Seven;
/** (it. 1255) grade 6's subjects (six/) */
export type Six = 'powers' | 'gcflcm' | 'ratios' | 'percents' | 'numline' | 'plane' | 'data' | 'shapes' | 'boxes' | 'onestep';
/** (it. 1256) grade 7's (seven/) */
export type Seven = 'twostep' | 'twoineq' | 'simplify' | 'angles' | 'circles' | 'prisms' | 'pchange' | 'scaledraw' | 'samples' | 'proportions' | 'probability' | 'lines';
/** what How to use says and does in the workshop of such a subject (explorer/customStops.ts) */
export type Tour = { /** the kind pressed first */ kind: number; drag: string; a: string; b: string; is: string; move: string; ask: string; asked: RegExp; to?: 'a' | 'b' | 'd'; /** the third box */ d?: string; /** the other side, its two numbers */ other: string; oa: string; ob: string; /** (it. 1256) its third box, if the two sides have not as many ('' = two boxes there) */ od?: string; items: readonly { a: number; b: number; find: Spot; k: string; pts: 1 | 2 | 3; d?: number }[]; /** the ? can’t be moved here */ still?: boolean; /** numbers dragged into one box, not two */ list?: boolean };
/** (it. 1253) where the ? can stand: on a number, on the answer, on a bottom */
export type Spot = Find | 'd' | 'e';
/** the four numbers of two fractions: a over d, b over e */
export type Box4 = { a: number; b: number; d: number; e: number };
export type Points = 1 | 2 | 3;
/** `k` (it. 1250): a subject with more kinds of question than one says which this is */
export type Asked = { a: number; b: number; find: Spot; k?: string; /** (it. 1251) made from a seed: what it asks, in a few words */ say?: string; /** (it. 1252) the bottom number of both fractions */ d?: number; /** (it. 1253) the second fraction's own */ e?: number };
export type Look = 'line' | 'column' | 'bare';
type Hard = { pts: Points; say: string };
export type Rule = {
  /** '': nothing between the boxes */ sign: '+' | '−' | '×' | '÷' | ':' | '=' | ''; /** the keys that go on to the second number */ key: string; of: (a: number, b: number) => number;
  /** why these two can't go together; '' when they can */ no: (a: number, b: number, find: Spot, d?: number, k?: string, e?: number) => string;
  /** how hard a question is, and what it asks of the student: the first points it gets, which can be changed */ hard: (q: Asked) => Hard;
  kinds: readonly { id: string; say: string; eg: ReactNode; /** on which side it stands */ side?: number }[]; /** one question of a kind */ one: (kind: string) => [number, number, Spot, string?, string?, number?, number?];
  /** how it is written on the paper */ eg: string; /** the paper's first words, if others */ start?: string;
  /** the third setting: how a question is shown; `say`: the other way, in the words under the list */ look: { name: string; say: string; of: readonly (readonly [Look, string, string?])[] };
  // ——— (it. 1250) a subject that is not a sum: what differs ———
  /** the most digits in each box */ most?: readonly [number, number]; /** the words under the three boxes */ boxes?: readonly [string, string, string];
  /** what the boxes ask, if it was `k` before */ kindOf?: (a: number, b: number, find: Spot, k?: string, side?: number) => string; /** the boxes can hold this kind; the others change into another one like them */ boxed?: (k: string, i?: Asked) => boolean;
  // ——— (it. 1251) two sides under the same three tabs (Money, Clocks): the first made of coins, the second of the two boxes ———
  sides?: readonly string[]; coins?: { all: readonly string[]; most: number; code: (l: string[]) => number; open: (n: number) => string[]; pic: (c: string, big?: boolean) => ReactNode; name: (c: string) => string; sum: (l: string[], side: number) => string; kind: string; no: (l: string[], side: number) => string;
    /** (it. 1255) numbers in place of coins, on both sides: the kind of each; the word under the box, under the answer, what is said while it is empty */ kinds?: readonly [string, string]; word?: string; third?: (side: number) => string; hint?: string };
  /** what the third box says: 3:25 */ total?: (a: number, b: number, d?: number, k?: string, e?: number) => ReactNode; /** the same in words, where it is not a number: 3 fifths */ said?: (a: number, b: number, d?: number, k?: string, e?: number) => string; /** the first box has all it can hold: on to the second */ jump?: (v: string) => boolean; /** the most it can say: a digit too many begins the second */ top?: number; /** the second box is not done yet: 2 of 25 */ wait?: (v: string) => boolean;
  // ——— (it. 1252) two fractions: a third box, the bottom of both; its two sides are two signs, both made of the boxes ———
  /** its words */ under?: string; signs?: readonly string[]; /** on which side a kind stands */ sideOf?: (k: string) => number;
  // ——— (it. 1253) what each side asks for itself: two fractions with their own bottoms, two decimals ———
  /** the second fraction has a bottom of its own, `e` */ four?: boolean; /** the boxes as they are filled */ order?: (side: number, find: Spot) => readonly ('a' | 'b' | 'd' | 'e')[];
  /** what a box holds: one digit (then on to the next); a bottom, 2 to 12; two digits */ box?: (to: 'a' | 'b' | 'd' | 'e', side: number) => 'one' | 'low' | 'two' | /** (it. 1254) a bottom, 1 to 12: a 1 is a whole number */ 'whole';
  /** (it. 1255) the second box is an exponent: a little higher */ pow?: (side: number) => boolean; /** numbers below zero: the keypad has a minus */ neg?: boolean; /** a third number, `d`, in the place of the answer, which is said in the words below; (it. 1256) on one side only */ three?: boolean | ((side: number) => boolean); /** the sign before the third box, if it is another one; what stands after it */ signs3?: readonly string[]; tail?: readonly string[]; /** the most digits in it */ most3?: number; /** (it. 1256) one box only */ solo?: (side: number) => boolean; tour?: Tour;
  /** (it. 1254) decimals: the keypad and the paper have a point */ dec?: boolean; /** (it. 1255) digits after the point, if not two */ places?: number;
  /** the number that the student finds, worked out of the others; null: there is none */ solve?: (v: Box4, find: Spot, side: number) => Box4 | null;
  /** where the ? stands to begin with, where it can go, what is said when it can't */ ask?: (side: number) => Spot; spots?: (side: number) => readonly Spot[]; spotNo?: string;
  /** the words under the boxes, under the third one; the sign after the second box, if it is no = */ named?: (side: number) => readonly [string, string]; third?: (side: number) => string; after?: readonly [string, string];
  /** what stands in a box before its digits: 0. ; the digits as one number, and back */ pre?: (side: number) => string; pack?: (v: string, side: number) => number; open?: (n: number, side: number) => string;
  /** a question in the list */ shown?: (q: Asked) => ReactNode; /** what was written by hand → the two boxes, why not, or null: one digit, for the box that is lit */ hand?: (x: string, y: string | null) => readonly [string, string] | string | null;
};
const from = (lo: number, hi: number): number => lo + rand(hi - lo + 1);
const miss = (say: string, on: boolean): string => (on ? 'a number is missing' : say);

const column = (eg: string, its: string): Rule['look'] => ({ name: 'Shown', say: 'in a column', of: [['line', 'Line', `The numbers on a line: ${eg} =`], ['column', 'Column', `One number under the other, with ${its}. Only where the answer is asked`]] });

const add: Rule = {
  sign: '+', key: '+', of: (a, b) => a + b, no: (a, b) => (a + b > 0 ? '' : 'Two zeros make no question.'), eg: '7 + 5', look: column('7 + 5', 'the carries'),
  hard: ({ a, b, find }) => {
    const s = a + b, m = find !== 'sum';
    if (s <= 10) return { pts: m ? 2 : 1, say: miss('up to 10', m) };
    if (a < 10 && b < 10) return { pts: m ? 3 : 2, say: miss('over 10', m) };
    if (hasCarry(a, b)) return { pts: 3, say: miss('with a carry', m) };
    return { pts: m ? 3 : a >= 100 || b >= 100 ? 2 : s <= 20 ? 1 : 2, say: m ? 'a number is missing' : a >= 100 || b >= 100 ? 'hundreds' : s <= 20 ? 'up to 20' : 'tens and ones' };
  },
  kinds: [{ id: 'ten', say: 'Up to 10', eg: '4 + 3' }, { id: 'over', say: 'Over 10', eg: '8 + 5' }, { id: 'miss', say: 'Missing number', eg: '7 + ? = 12' },
    { id: 'teen', say: 'Up to 20', eg: '13 + 4' }, { id: 'tens', say: 'Tens and ones', eg: '34 + 25' }, { id: 'carry', say: 'With a carry', eg: '47 + 8' }],
  one: k => {
    if (k === 'ten') { const s = from(3, 10), a = from(1, s - 1); return [a, s - a, 'sum']; }
    if (k === 'over') { const a = from(2, 9); return [a, from(Math.max(2, 11 - a), 9), 'sum']; }
    if (k === 'miss') { const s = from(5, 18), a = from(Math.max(1, s - 9), Math.min(9, s - 1)); return [a, s - a, rand(3) ? 'b' : 'a']; }
    if (k === 'teen') { const a = from(10, 18), b = from(1, 19 - a); return rand(2) ? [a, b, 'sum'] : [b, a, 'sum']; }
    if (k === 'tens') { const u = from(0, 8), t = from(1, 7); return [t * 10 + u, from(1, 9 - t) * 10 + from(0, 9 - u), 'sum']; }
    const u = from(2, 9), t = from(1, 7), v = from(10 - u, 9); return [t * 10 + u, rand(2) ? v : from(0, 8 - t) * 10 + v, 'sum'];
  },
};
/** subtraction in the 1st grade: never below zero, so the bigger number goes first; 13 − 5 goes past the ten, 42 − 17 borrows from the tens */
const sub: Rule = {
  sign: '−', key: '-', of: (a, b) => a - b, no: (a, b) => (a < b ? 'The bigger number goes first.' : a === 0 ? 'Two zeros make no question.' : ''), eg: '7 − 5', look: column('7 − 5', 'what is borrowed'),
  hard: ({ a, b, find }) => {
    const m = find !== 'sum', lends = hasBorrow(a, b);
    if (a <= 10) return { pts: m ? 2 : 1, say: miss('up to 10', m) };
    if (a < 20 && lends) return { pts: m ? 3 : 2, say: miss('past 10', m) };
    if (a <= 20) return { pts: m ? 3 : lends ? 2 : 1, say: miss('up to 20', m) };
    if (lends) return { pts: 3, say: miss('with borrowing', m) };
    return { pts: m ? 3 : 2, say: m ? 'a number is missing' : a >= 100 ? 'hundreds' : 'tens and ones' };
  },
  kinds: [{ id: 'ten', say: 'Up to 10', eg: '7 − 3' }, { id: 'over', say: 'Past 10', eg: '13 − 5' }, { id: 'miss', say: 'Missing number', eg: '12 − ? = 5' },
    { id: 'teen', say: 'Up to 20', eg: '17 − 4' }, { id: 'tens', say: 'Tens and ones', eg: '58 − 25' }, { id: 'carry', say: 'With borrowing', eg: '42 − 17' }],
  one: k => {
    if (k === 'ten') { const a = from(3, 10); return [a, from(1, a - 1), 'sum']; }
    if (k === 'over') { const a = from(11, 17); return [a, from((a % 10) + 1, 9), 'sum']; }
    if (k === 'miss') { const a = from(5, 18), b = from(Math.max(1, a - 9), Math.min(9, a - 1)); return [a, b, rand(3) ? 'b' : 'a']; }
    if (k === 'teen') { const a = from(12, 19); return [a, from(1, a % 10), 'sum']; }
    if (k === 'tens') { const t = from(3, 9), u = from(1, 9); return [t * 10 + u, from(1, t - 1) * 10 + from(0, u), 'sum']; }
    const t = from(3, 9), u = from(0, 8), v = from(u + 1, 9); return [t * 10 + u, rand(2) ? v : from(1, t - 1) * 10 + v, 'sum'];
  },
};
// ——— (it. 1251) the 2nd grade: two and three digits ———
const many = (say: string, m: boolean, pts: 1 | 2 | 3): Hard => ({ pts: m ? (Math.min(3, pts + 1) as Points) : pts, say: miss(say, m) });
const add2: Rule = {
  ...add, eg: '48 + 37',
  hard: ({ a, b, find }) => { const m = find !== 'sum', c = hasCarry(a, b); return a + b <= 20 ? many('up to 20', m, 1) : a >= 100 || b >= 100 ? many(c ? 'three digits, with a carry' : 'three digits', m, c ? 3 : 2) : a + b > 99 ? many('past 100', m, 2) : many(c ? 'with a carry' : 'tens and ones', m, c ? 2 : 1); },
  kinds: [{ id: 'tens', say: 'Tens and ones', eg: '34 + 25' }, { id: 'carry', say: 'With a carry', eg: '48 + 37' }, { id: 'past', say: 'Past 100', eg: '68 + 57' },
    { id: 'miss', say: 'Missing number', eg: '48 + ? = 85' }, { id: 'hund', say: 'Three digits', eg: '234 + 152' }, { id: 'hundc', say: 'Three, with a carry', eg: '267 + 158' }],
  one: k => {
    if (k === 'tens') { const u = from(0, 8), t = from(1, 7); return [t * 10 + u, from(1, 8 - t) * 10 + from(1, 9 - u), 'sum']; }
    if (k === 'carry') { const u = from(2, 9), t = from(1, 7); return [t * 10 + u, from(1, 8 - t) * 10 + from(10 - u, 9), 'sum']; }
    if (k === 'past') { const a = from(35, 98); return [a, from(Math.max(12, 101 - a), 98), 'sum']; }
    if (k === 'miss') { const s = from(40, 99), a = from(12, s - 11); return [a, s - a, rand(3) ? 'b' : 'a']; }
    const d = (c: boolean): [number, number] => { for (;;) { const a = from(112, 687), b = from(104, 999 - a); if (b % 10 && a % 10 && hasCarry(a, b) === c) return [a, b]; } };
    return [...d(k === 'hundc'), 'sum'];
  },
};
const sub2: Rule = {
  ...sub, eg: '72 − 38',
  hard: ({ a, b, find }) => { const m = find !== 'sum', c = hasBorrow(a, b); return a <= 20 ? many('up to 20', m, 1) : a >= 100 && b < 100 ? many('from past 100', m, c ? 3 : 2) : a >= 100 ? many(c ? 'three digits, with borrowing' : 'three digits', m, c ? 3 : 2) : many(c ? 'with borrowing' : 'tens and ones', m, c ? 2 : 1); },
  kinds: [{ id: 'tens', say: 'Tens and ones', eg: '78 − 35' }, { id: 'carry', say: 'With borrowing', eg: '72 − 38' }, { id: 'past', say: 'From past 100', eg: '125 − 57' },
    { id: 'miss', say: 'Missing number', eg: '72 − ? = 34' }, { id: 'hund', say: 'Three digits', eg: '568 − 234' }, { id: 'hundc', say: 'Three, with borrowing', eg: '432 − 158' }],
  one: k => {
    if (k === 'tens') { const t = from(3, 9), u = from(1, 9); return [t * 10 + u, from(1, t - 1) * 10 + from(0, u), 'sum']; }
    if (k === 'carry') { const t = from(3, 9), u = from(0, 8); return [t * 10 + u, from(1, t - 2 || 1) * 10 + from(u + 1, 9), 'sum']; }
    if (k === 'past') { const a = from(101, 189); return [a, from(Math.max(12, a - 99), 98), 'sum']; }
    if (k === 'miss') { const a = from(40, 99), b = from(12, a - 11); return [a, b, rand(3) ? 'b' : 'a']; }
    const d = (c: boolean): [number, number] => { for (;;) { const a = from(230, 989), b = from(104, a - 12); if (b % 10 && hasBorrow(a, b) === c) return [a, b]; } };
    return [...d(k === 'hundc'), 'sum'];
  },
};
// ——— (it. 1252) the 3rd grade: the times table and its way back ———
const near10 = (n: number): number => (n === 2 || n === 5 || n === 10 ? 1 : n < 6 ? 1 : 2), level = (a: number, b: number): Points => (Math.min(near10(a), near10(b)) === 2 ? 2 : 1);
const two = (...l: number[]): number => l[rand(l.length)];
const mul: Rule = {
  sign: '×', key: 'x*×', of: (a, b) => a * b, most: [3, 2], eg: '3 × 5', look: column('23 × 4', 'the carries'),
  no: (a, b, find) => (find !== 'sum' && a * b === 0 ? 'Times 0 is always 0: ask for the answer.' : a * b > 9999 ? 'The answer can go up to 9,999.' : ''),
  hard: ({ a, b, find }) => {
    const m = find !== 'sum', big = Math.max(a, b), low = Math.min(a, b);
    if (big <= 10) return many(level(a, b) === 2 ? 'the 6 to 9 times tables' : 'an easier times table', m, level(a, b));
    if (low < 10 && big % 10 === 0) return many('times tens', m, 2);
    if (low > 10) return many('two rows', m, 3);
    return many(hasMulCarry(big, low) ? 'with a carry' : big >= 100 ? 'three digits' : 'two digits', m, hasMulCarry(big, low) ? 3 : 2);
  },
  kinds: [{ id: 'easy', say: 'Times 2, 5, 10', eg: '7 × 5' }, { id: 'mid', say: 'Times 3 and 4', eg: '6 × 4' }, { id: 'big', say: 'Times 6 to 9', eg: '7 × 8' },
    { id: 'miss', say: 'Missing number', eg: '6 × ? = 42' }, { id: 'tens', say: 'Times tens', eg: '6 × 40' }, { id: 'two', say: 'Two digits', eg: '23 × 4' }],
  one: k => {
    const turn = (a: number, b: number): [number, number, Find] => (rand(3) ? [a, b, 'sum'] : [b, a, 'sum']);
    if (k === 'easy') return turn(from(2, 9), two(2, 5, 10));
    if (k === 'mid') return turn(from(3, 9), from(3, 4));
    if (k === 'big') return [from(6, 9), from(6, 9), 'sum'];
    if (k === 'miss') return [from(2, 9), from(2, 9), rand(3) ? 'b' : 'a'];
    if (k === 'tens') return turn(from(2, 9), from(2, 9) * 10);
    return [from(1, 9) * 10 + from(1, 9), from(2, 9), 'sum'];
  },
  hand: (x, y) => (y !== null && y.length > 2 ? (x.length < 3 ? [y, x] : 'Up to two digits in the second number.') : null),
};
const div: Rule = {
  sign: '÷', key: '/÷:', of: (a, b) => a / b, most: [3, 2], eg: '15 ÷ 3',
  look: { name: 'Shown', say: 'the long way', of: [['line', 'Line', 'The numbers on a line: 84 ÷ 4 ='], ['column', 'Long way', 'The number under its line, the answer over it. Only where the answer is asked']] },
  total: (a, b) => (b && a % b ? `${Math.floor(a / b)} r ${a % b}` : String(a / b)),
  no: (a, b, find) => (b === 0 ? 'We can’t divide by 0.' : a && a < b ? 'The bigger number goes first.' : find !== 'sum' && a % b ? `${a % b} ${a % b > 1 ? 'are' : 'is'} left over: ask for the answer.` : find === 'b' && !a ? 'Any number fits there.' : a % b > 9 ? 'Too much is left over here.' : ''),
  hard: ({ a, b, find }) => {
    const m = find !== 'sum', r = a % b, q = Math.floor(a / b);
    if (q <= 10 && b <= 10) return r ? many('something is left over', m, 2) : many(level(q, b) === 2 ? 'the 6 to 9 times tables' : 'an easier times table', m, level(q, b));
    return many(`${a >= 100 ? 'three' : 'two'} digits${r ? ', some left over' : ''}`, m, r || a >= 100 ? 3 : 2);
  },
  kinds: [{ id: 'easy', say: 'By 2, 5, 10', eg: '35 ÷ 5' }, { id: 'mid', say: 'By 3 and 4', eg: '24 ÷ 4' }, { id: 'big', say: 'By 6 to 9', eg: '56 ÷ 7' },
    { id: 'miss', say: 'Missing number', eg: '42 ÷ ? = 6' }, { id: 'left', say: 'Some left over', eg: '59 ÷ 7' }, { id: 'two', say: 'Two digits', eg: '84 ÷ 4' }],
  one: k => {
    if (k === 'easy') { const b = two(2, 5, 10); return [b * from(2, 9), b, 'sum']; }
    if (k === 'mid') { const b = from(3, 4); return [b * from(3, 9), b, 'sum']; }
    if (k === 'big') { const b = from(6, 9); return [b * from(4, 9), b, 'sum']; }
    if (k === 'miss') { const b = from(2, 9); return [b * from(2, 9), b, rand(3) ? 'b' : 'a']; }
    if (k === 'left') { const b = from(3, 9); return [b * from(2, 9) + from(1, b - 1), b, 'sum']; }
    const b = from(2, 8); return [b * from(11, Math.floor(99 / b)), b, 'sum'];
  },
  hand: (_x, y) => (y !== null && y.length > 2 ? 'Up to two digits in the second number.' : null),
};
// ——— (it. 1253) the 4th grade: longer numbers, two rows, the long way. Shown in a column, or the long way, to begin with ———
const other = (l: Rule['look'], say: string): Rule['look'] => ({ ...l, say, of: [l.of[1], l.of[0], ...l.of.slice(2)] });
const digitsSay = ['', 'one digit', 'two digits', 'three digits', 'four digits'];
const mul4: Rule = {
  ...mul, most: [4, 2], look: other(column('47 × 36', 'the carries, or two rows'), 'on a line'),
  no: (a, b, find) => (find !== 'sum' && a * b === 0 ? 'Times 0 is always 0: ask for the answer.' : a > 999 && b > 9 ? 'Four digits go with one digit.' : ''),
  hard: ({ a, b, find }) => {
    const m = find !== 'sum', big = Math.max(a, b), low = Math.min(a, b), n = Math.min(4, String(big).length);
    if (low > 9) return low % 10 && big % 10 ? many('two rows', m, 3) : many('times tens', m, 2);
    return big <= 10 ? many('the times table', m, 1) : many(`${digitsSay[n]}${hasMulCarry(big, low) ? ', with a carry' : ''}`, m, n > 2 ? 2 : 1);
  },
  kinds: [{ id: 'one2', say: 'Two by one', eg: '47 × 6' }, { id: 'one3', say: 'Three by one', eg: '236 × 4' }, { id: 'one4', say: 'Four by one', eg: '1352 × 3' },
    { id: 'tens', say: 'Times tens', eg: '47 × 30' }, { id: 'rows', say: 'Two by two', eg: '34 × 26' }, { id: 'miss', say: 'Missing number', eg: '7 × ? = 84' }],
  one: k => {
    const digit = () => from(2, 9);
    if (k === 'one2') return [from(1, 9) * 10 + digit(), from(3, 9), 'sum'];
    if (k === 'one3') return [from(1, 9) * 100 + from(0, 9) * 10 + digit(), from(2, 9), 'sum'];
    if (k === 'one4') return [from(1, 9) * 1000 + from(0, 9) * 100 + from(0, 9) * 10 + digit(), from(2, 9), 'sum'];
    if (k === 'tens') return [from(1, 9) * 10 + digit(), from(2, 9) * 10, 'sum'];
    if (k === 'rows') return [from(1, 9) * 10 + digit(), from(1, 9) * 10 + digit(), 'sum'];
    return rand(3) ? [from(3, 9), from(11, 29), 'b'] : [from(11, 29), from(3, 9), 'a'];
  },
};
const div4: Rule = {
  ...div, most: [4, 2], look: other(div.look, 'on a line'),
  hard: ({ a, b, find }) => {
    const m = find !== 'sum', r = a % b, q = String(Math.floor(a / b)), n = Math.min(4, String(a).length);
    if (Number(q) <= 10 && b <= 10) return many(r ? 'the times table, some left over' : 'the times table, backwards', m, r ? 2 : 1);
    return many(q.includes('0') && q.length > 2 ? 'a 0 in the answer' : `${digitsSay[n]}${r ? ', some left over' : ''}`, m, n > 3 || r || (q.includes('0') && q.length > 2) ? 3 : n > 2 ? 2 : 1);
  },
  kinds: [{ id: 'two', say: 'Two digits', eg: '85 ÷ 5' }, { id: 'three', say: 'Three digits', eg: '738 ÷ 6' }, { id: 'four', say: 'Four digits', eg: '7384 ÷ 4' },
    { id: 'left', say: 'Some left over', eg: '157 ÷ 6' }, { id: 'zero', say: 'A 0 in the answer', eg: '618 ÷ 6' }, { id: 'miss', say: 'Missing number', eg: '96 ÷ ? = 8' }],
  one: k => {
    const b = from(2, 9);
    if (k === 'two') { const d = from(2, 8); return [d * from(11, Math.floor(99 / d)), d, 'sum']; }
    if (k === 'three') return [b * from(Math.ceil(100 / b), Math.floor(999 / b)), b, 'sum'];
    if (k === 'four') return [b * from(Math.ceil(1000 / b), Math.floor(9999 / b)), b, 'sum'];
    if (k === 'left') { const q = from(Math.ceil(100 / b), Math.floor(999 / b) - 1); return [b * q + from(1, b - 1), b, 'sum']; }
    if (k === 'zero') { const d = from(2, 8), q = from(1, Math.floor(9 / d)) * 100 + from(1, 9); return [d * q, d, 'sum']; }
    const q = from(11, 19), d = from(3, 9); return [d * q, d, rand(3) ? 'b' : 'a'];
  },
};
/** the rules of a sum, in its grade. The other subjects bring theirs (fracRules.tsx, placeTest.ts, moneyTest.ts, equalTest.ts, tenthsTest.ts), so this file stays light */
export const sumRule = (op: string, grade: number | null): Rule => (grade === 7 ? negRule(op) : grade === 5 || grade === 6 ? decRule(op, grade) : op === 'mul' ? (grade === 4 ? mul4 : mul) : op === 'div' ? (grade === 4 ? div4 : div) : op === 'sub' ? (grade === 2 ? sub2 : sub) : grade === 2 ? add2 : add);
/** the subjects with a Custom level, and the grades it is ready for */
const READY: Record<COp, readonly number[]> = { add: [1, 2, 5, 6, 7], sub: [1, 2, 5, 6, 7], mul: [3, 4, 5, 6, 7], div: [3, 4, 5, 6, 7], frac: [3, 5, 6, 7], place: [1], money: [2], equal: [4], tenths: [4], powers: [6], gcflcm: [6], ratios: [6], percents: [6], numline: [6], plane: [6], data: [6], shapes: [6], boxes: [6], onestep: [6],
  twostep: [7], twoineq: [7], simplify: [7], angles: [7], circles: [7], prisms: [7], pchange: [7], scaledraw: [7], samples: [7], proportions: [7], probability: [7], lines: [7] };
export const hasCustom = (op: string, grade: number | null): op is COp => op in READY && grade !== null && READY[op as COp].includes(grade) && (grade < 5 || !['add', 'sub', 'mul', 'div'].includes(op) || savedTopic() === (grade === 7 ? 'negatives' : 'decimals')); // (the sums of the 5th and the 6th grade are those of Decimals, of the 7th those of Negative Numbers)
