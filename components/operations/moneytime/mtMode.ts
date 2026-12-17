// (it. 830, Julian) Money & Time, grade 2: which part the board shows — Money, or Time read from the clock with hands
// (Read clock) or from a digital display (Read digital). Kept for the page's session, shared by the board, its
// switch and (later) the lessons and the tour
import { useSyncExternalStore } from 'react';

export type MtMode = 'money' | 'clock' | 'digital';
const KEY = 'mx-mt-mode';
let mode: MtMode = 'money';
let loaded = false;
const subs = new Set<() => void>();

const load = () => {
  if (loaded || typeof window === 'undefined') return;
  loaded = true;
  try { const v = sessionStorage.getItem(KEY); if (v === 'money' || v === 'clock' || v === 'digital') mode = v; } catch { /* storage off */ }
};

export const getMtMode = (): MtMode => { load(); return mode; };
export const setMtMode = (m: MtMode): void => {
  load();
  if (m === mode) return;
  mode = m;
  try { sessionStorage.setItem(KEY, m); } catch { /* storage off */ }
  subs.forEach(f => f());
};
const subscribe = (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; };
export const useMtMode = (): MtMode => useSyncExternalStore(subscribe, getMtMode, () => 'money');
