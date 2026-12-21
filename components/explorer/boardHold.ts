// (it. 960, Julian) a board that keeps its explanation on the screen after "Done!" until Stop (Volume): while it is
// held, Stop stays on, and Stop gives the board back (made again, at rest)
import { useSyncExternalStore } from 'react';

let held = false;
const subs = new Set<() => void>();
export function setBoardHold(v: boolean): void {
  if (held === v) return;
  held = v;
  subs.forEach(f => f());
}
export function useBoardHold(): boolean {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, () => held, () => false);
}
