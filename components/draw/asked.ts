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
