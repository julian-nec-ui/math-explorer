// (it. 1144) What stands on the page's board now (the picked case, its numbers): the board says it, the drawing board asks for it
import { useEffect, useSyncExternalStore } from 'react';
import type { MathOp } from '../math/types';

/** the subjects that have the drawing board (subjects.ts) */
export const DRAWN = new Set<MathOp>(['lines', 'functions', 'quadratic', 'systems', 'pythagoras', 'volume', 'areas', 'shapes', 'waves']);
export type Asked = { op: MathOp; key: string; v: unknown };
let now: Asked | null = null;
const subs = new Set<() => void>();
export const useAsked = (): Asked | null => useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => now, () => null);
/** (a board) this is asked now; `v` is read again whenever `key` changes */
export const useAsks = (op: MathOp, v: unknown): void => {
  const key = JSON.stringify(v);
  useEffect(() => { now = { op, key, v: JSON.parse(key) as unknown }; subs.forEach(f => f()); }, [op, key]);
};

// (it. 1145) the other way round, "Explain it": what the hand drew last is given to the page's board, which shows and explains it as one more case,
// "Yours", until New Numbers
/** the case's name and colour */
export const YOURS = ['Yours', '#45d0ff'] as const;
let hand: { op: MathOp; v: unknown } | null = null;
let yours: { op: MathOp; v: unknown; fresh: boolean } | null = null;
/** (the drawing board) this was drawn */
export const handDrew = (op: MathOp, v: unknown): void => { hand = { op, v }; };
/** the page's board gets it */
export const giveDrawn = (op: MathOp): void => { if (hand?.op === op) { yours = { op, v: hand.v, fresh: true }; subs.forEach(f => f()); } };
export const forgetDrawn = (): void => { if (yours) { yours = null; subs.forEach(f => f()); } };
// (just given: its case, the one after the board's own `n`, is the picked one; forgotten: the first again)
const land = (mem: { tab: number }, n: number) => { if (yours?.fresh) { yours.fresh = false; mem.tab = n; } };
/** (a board, before it takes its case from `mem`) the hand's own example, null: there is none. The board has `n` cases of its own */
export const useYours = <T,>(op: MathOp, mem: { tab: number }, n: number): T | null => {
  const y = useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => yours, () => null), mine = y?.op === op;
  if (mine) land(mem, n); else if (mem.tab >= n) mem.tab = 0;
  return mine ? (y.v as T) : null;
};
