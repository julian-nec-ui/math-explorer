// (it. 1172) How to use, and the board's own « ? », work the writing board through this: one demonstration, told in one place (demo.ts)
/** `sum`: a sum, clearly written; `ready`: the same, at once; `bent`: a sum whose signs are not drawn right (it. 1175); `odd`: its last number could be a 7; `answer`: the answer after it; `wrong`: a sum with a wrong answer; `less`: 1 − 3, that cannot be (it. 1183) */
export type Shown = /** (it. 1212) 3(x + 2) = 12 */ 'paren' | /** (it. 1213) one half x = 5 */ 'frac' | /** (it. 1214) 0.5x = 4 */ 'dec' | /** (it. 1216) x + y = 10, x − y = 4 */ 'pair' | /** (it. 1240) 7 ÷ 2 = ; a long division, 4 over 12 */ 'rest' | 'long' | 'sum' | 'ready' | 'bent' | 'odd' | 'answer' | 'wrong' | 'less';
/** what the subject does: Addition, Subtraction, (it. 1184) Multiplication, (it. 1240) Division */
export type WriteOp = '+' | '−' | '×' | '÷' | /** (it. 1211) an equation */ 'x';
export type WriteCtl = {
  /** the demonstration's own page, the child's put aside; `end`: the child's again */ begin: () => void; end: () => void;
  write: (what: Shown) => Promise<void>; star: () => void; undo: () => void; clear: () => void; light: (i: number | null) => void; done: () => boolean;
  /** the clean page for one sign: opened or closed, written on, its OK */ sheet: (open: boolean) => void; ink: () => Promise<void>; ok: () => void;
  /** the signs to choose from; the voices */ signs: (open: boolean) => void; voices: (open: boolean) => void;
  close: () => void;
};
export const writeCtl: { now: WriteCtl | null } = { now: null };
/** the grades that write by hand: Addition and Subtraction in the 1st and (it. 1239) the 2nd, (it. 1184) Multiplication and (it. 1240) Division where they are learnt */
export const WRITES: Record<WriteOp, readonly number[]> = { '+': [1, 2], '−': [1, 2], '×': [3, 4], '÷': [3, 4], x: [6, 7, 8] };
