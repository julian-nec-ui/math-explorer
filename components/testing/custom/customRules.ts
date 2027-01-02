// (it. 1246) what each operation says in Custom's workshop: its sign, its answer, which two numbers go, how hard a question is, the kinds made for the grown-up, its words. The workshop
// itself (CustomShop.tsx) is one for all: a new operation is a new entry here (and its words on the shield, customShield.ts, and in the guide, explorer/customStops.ts)
import { hasBorrow, hasCarry, type Find } from '../model/additionModel';
import { rand } from '../model/choices';
import type { ReactNode } from 'react';
import { place } from './placeRules';

export type COp = 'add' | 'sub' | 'place';
export type Points = 1 | 2 | 3;
/** `k` (it. 1250): a subject with more kinds of question than one says which this is */
export type Asked = { a: number; b: number; find: Find; k?: string };
export type Look = 'line' | 'column' | 'bare';
type Hard = { pts: Points; say: string };
export type Rule = {
  /** '': nothing between the boxes */ sign: '+' | '−' | ''; /** the key that goes on to the second number */ key: string; of: (a: number, b: number) => number;
  /** why these two can't go together; '' when they can */ no: (a: number, b: number, find: Find) => string;
  /** how hard a question is, and what it asks of the student: the first points it gets, which can be changed */ hard: (q: Asked) => Hard;
  kinds: readonly { id: string; say: string; eg: ReactNode }[]; /** one question of a kind */ one: (kind: string) => [number, number, Find, string?];
  /** how it is written on the paper */ eg: string; /** the paper's first words, if others */ start?: string;
  /** the third setting: how a question is shown; `say`: the other way, in the words under the list */ look: { name: string; say: string; of: readonly (readonly [Look, string, string?])[] };
  // ——— (it. 1250) a subject that is not a sum: what differs ———
  /** the most digits in each box */ most?: readonly [number, number]; /** the words under the three boxes */ boxes?: readonly [string, string, string];
  /** what the boxes ask, if it was `k` before */ kindOf?: (a: number, b: number, find: Find, k?: string) => string; /** the boxes can hold this kind; the others change into another one like them */ boxed?: (k: string) => boolean;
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
export const RULES: Record<COp, Rule> = { add, sub, place };
/** the operations with a Custom level, and the grades it is ready for */
export const hasCustom = (op: string, grade: number | null): op is COp => op in RULES && grade === 1;
