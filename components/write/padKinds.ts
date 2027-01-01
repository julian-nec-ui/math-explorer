// (it. 1181, moved out of pad.ts) Write it's paper: what it tells the window (WriteBoard.tsx) and what it can be asked to do
import type { Shown, WriteOp } from './ctl';
import type { Line } from './reader';
import type { Way } from './neat';
import type { Part, Sum } from './sums';
import type { Answer, Step } from './eqSolve';

export type Chip = { /** (it. 1213) in which fraction, and where in it */ fr?: number; part?: Part; s: string; sure: boolean; key: string; /** the first of the row under */ under: boolean; /** (it. 1186) a comma after it */ comma: boolean; like: string[]; /** the child's own answer, looked at */ verdict: Verdict };
export type Verdict = 'ok' | 'no' | null;
/** what the star does now: nothing yet (something is missing), says how much it is, checks the child's answer, a new page */
export type Star = 'wait' | 'tell' | 'check' | 'next';
export type Ui = { chips: Chip[]; state: Sum['state']; /** its = (or the line of a column) is there */ eq: boolean; column: boolean; any: boolean; star: Star; /** the answer, once it is written */ ans: string | null; /** (it. 1211) 3 = 5: that is never so */ never?: boolean; /** the wrong one is gone, the right one in its place */ swapped: boolean; quiz: string[] | null; /** (it. 1216) x and y */ two?: boolean; /** (it. 1240) a long division: the number that is missing */ need?: 'inside' | 'front'; /** what this grade does not do: no answer, a word about it */ halt: Halt | null };
/** (it. 1183, Julian: "no negative numbers: 2 minus 1, never 1 minus 2") `b` is taken from a smaller `a`; `at`: which of the sum's numbers and signs `b` is */
export type Less = { why: 'less'; a: string; b: string; at: number };
/** (it. 1184, Julian: "at most 4 digits for each number") Multiplication: a number too long, or a third one; `at`: it */
export type Halt = Less | /** (it. 1211) an equation with x and y */ { why: 'two'; at: number } | { why: 'long' | 'many'; at: number; /** how many digits it may have */ most?: number } | /** (it. 1240) divided by 0 */ { why: 'zero'; at: number } | /** (it. 1185, Julian: "more than 2 signs you do not know: say, please write it again") */ { why: 'unread'; at: number };
/** a digit on its way to the big board: where its lines are on the page (px) */
export type Flying = { s: string; of: 0 | 1; lines: Line[]; thick: number };
/** a sum to be said: its numbers and signs in order; the child's answer, if there is one */
export type Told = { says: string[]; total: string; given: string | null; right: boolean; /** two numbers up to ten: counted with balls */ small: { a: number; b: number; plus: boolean } | null; /** (it. 1175) signs put right: how many of the child's own slide into their neat form, how many are written in another way */ seen: Record<Way, number>; /** (it. 1205) the sum, written here and there, goes in line */ laid: boolean; /** (it. 1211) */ eq?: ToldEq; /** (it. 1240) a division: 3 times 4 makes 12, and 1 is left over; `almost`: the child wrote 3, and not what is left */ share?: { q: string; b: string; made: string; left: string | null; almost: boolean } };
/** (it. 1211) an equation to be said: its rows (`from`: its first word's place among the numbers and signs), and the lines that the board writes */
export type ToldEq = { letter: string; rows: { words: string[]; at: number[][]; ok: boolean }[]; steps: Step[]; answer: Answer; /** the child found it all */ done: boolean; /** x stands alone from the beginning */ plain: boolean; /** what both sides make with it */ makes: string | null; /** (it. 1214) the answer as it is written: 1.5, or 3 over 2 */ is: string; /** the letters of the first row */ letters: number[]; /** the numbers that each step is about, in the last good row */ hits: number[][]; /** said once more: the wrong rows are gone */ again?: boolean; /** (it. 1216) x and y: what each is, and what both sides of each equation make */ pair?: { x: string; y: string; first: string; second: string } };
export type Pad = {
  undo: () => void; clear: () => void; star: () => void; pick: (s: string) => void; leave: () => void;
  /** the child says what a sign is; the sign asked about, drawn once more */
  name: (key: string, s: string) => void; again: (ink: Line[]) => void;
  /** while a sum is said: the n-th of its numbers and signs lights up (the = and the child's answer after them; null: none); the answer is written; the child's one is right or not */
  glow: (n: number | number[] | null) => void; /** (it. 1216) whole lines light up: the child's rows, then the board's */ light: (rows: number[]) => void; /** its signs are put right, one after the other */ neaten: (way: Way) => void; /** … and that is over */ settled: () => boolean; reveal: () => void; judge: (v: Verdict) => void; /** (it. 1211) an equation: a row of the child's is right or not; the board's next line (-1: the wrong rows go, or the ✓ comes); all of it at once */ mark: (row: number, ok: boolean) => void; step: (n: number) => void; finish: (/** as slowly as it is told */ slow: boolean) => void;
  /** the missing =, or line, dotted on the paper */
  hint: () => void;
  /** two numbers and a sign: what Explain to Me can start with */
  sum: () => { op: WriteOp; a: string; b: string } | null;
  /** the digits of its two numbers, as they stand on the page now */
  digits: () => Flying[];
  /** the paper is drawn up or down, to this many px from its top */
  scroll: (to: number) => void;
  begin: () => void; write: (what: Shown) => Promise<void>; ended: () => boolean; /** the answer stands there, all of it */ written: () => boolean; back: () => void;
  end: () => void;
};
/** how long the paper is, how much of it is seen, how far down that begins (px) */
export type Page = { long: number; seen: number; top: number };
export type Calls = { /** (it. 1216) two equations with x and y: grade 8 */ pairs: () => boolean; /** px per rem / 16 */ k: number; /** the subject's sign */ op: () => WriteOp; /** (it. 1185) the paper is longer than its window: the bar on its edge */ page: (p: Page) => void; ui: (u: Ui) => void; /** the voice */ ask: (near: string[]) => void; told: (t: Told) => void; quiet: () => void; /** (it. 1206) the explanation goes on: the paper takes nothing */ busy: () => boolean; /** a new line on a finished page: the old sum went, this one is the first of a new one */ fresh: () => void; /** the star was pressed too early */ missing: () => void; /** … or this grade does not do it */ halt: (h: Halt) => void; /** the circled sign itself was pressed */ redo: () => void };
