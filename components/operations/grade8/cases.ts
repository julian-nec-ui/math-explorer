"use client";

// (refactor step D3) What the boards of the common shell (boardShell.tsx) do in the same way: which case is picked, and the figure that builds
// itself once at rest. Each board gives its own times and its own parts
import { useEffect, useRef, useState } from 'react';
import type { ShellMem } from './boardShell';

/** the picked case (kept while the page is open); `enter` grows at every pick: the figure comes in again. `pick(i, also)`: `also` in the same go */
export function useCases(mem: ShellMem, run: unknown) {
  const [tab, setTab] = useState(mem.tab), [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0));
  const pick = (i: number, also?: () => void) => { if (i === tab) return; mem.tab = i; setTab(i); also?.(); setEnter(n => n + 1); };
  return { tab, setTab, enter, setEnter, pick };
}

/** `roll(ms, set)`: `set` gets 0 → 1 in `ms`, a frame at a time (a page that was busy never jumps: 50 ms a frame at most); a new roll stops the one before */
export function useRoll(): { roll: (ms: number, set: (v: number) => void) => void; stop: () => void } {
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const roll = (ms: number, set: (v: number) => void) => { cancelAnimationFrame(raf.current); let q = 0, l = performance.now(); const go = (n: number) => { q += Math.min(50, n - l); l = n; const v = Math.min(1, q / ms); set(v); if (v < 1) raf.current = requestAnimationFrame(go); }; set(0); raf.current = requestAnimationFrame(go); };
  return { roll, stop: () => cancelAnimationFrame(raf.current) };
}

/** at rest the figure builds itself once, in `dur` ms: how far it is (`t`, 0 → 1), `again` (Show it again), and `whole`: built at once */
export function useRest(run: unknown, enter: number, dur: number, before?: () => void): { t: number; again: () => void; whole: () => void } {
  const [t, setT] = useState(run ? 0 : 1), { roll, stop } = useRoll();
  const again = () => { before?.(); roll(dur, setT); };
  useEffect(() => { if (!run && enter) again(); }, [enter, run]); // eslint-disable-line react-hooks/exhaustive-deps
  return { t, again, whole: () => { stop(); setT(1); } };
}

/** the story's parts one after the other over the rest's time: the first starts at `from`, all of them take `room` of it */
export const restOf = (keys: readonly string[], t: number, from: number, room: number): Record<string, number> => {
  const rest: Record<string, number> = {};
  keys.forEach((key, i) => { const a0 = from + (i / keys.length) * room, b0 = from + ((i + 1) / keys.length) * room; rest[key] = Math.max(0, Math.min(1, (t - a0) / (b0 - a0))); });
  return rest;
};
