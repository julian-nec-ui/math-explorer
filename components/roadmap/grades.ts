// (it. 663, Julian) The grades of the Grades Roadmap and the explorer's parts each one has (the topics marked OPEN on
// the roadmap — roadmapScript.ts). A topic chosen there keeps its grade for this visit (sessionStorage 'mx-grade');
// the explorer then shows only that grade's tabs. No grade (the explorer opened some other way): every tab
import { useSyncExternalStore } from 'react';
import type { MathOp } from '../math/shared';

export const GRADE_OPS: Record<number, MathOp[]> = {
  1: ['addition', 'subtraction'], 2: ['addition', 'subtraction'],
  // (it. 667) grade 3: First fractions — the Fractions tab, with easy fractions (useProblem)
  3: ['multiplication', 'division', 'fractions'], 4: ['multiplication', 'division'],
  5: ['fractions'], 6: ['fractions'],
  // (it. 666, Julian) Slope & Lines in grade 7, with the fractions; grade 8: nothing open yet
  7: ['fractions', 'probability', 'lines'],
};

// (it. 671) each grade's school colour (the roadmap's: Elementary orange, Middle ruby, High sky)
export const gradeColor = (g: number): string => (g <= 5 ? '#fb923c' : g <= 8 ? '#f43f5e' : '#38bdf8');

// (it. 673) 1st, 2nd, 3rd, 4th … 11th, 12th
export const gradeSuffix = (g: number): string => { const t = g % 100; return t >= 11 && t <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[g % 10] ?? 'th'; };

const KEY = 'mx-grade';
const subs = new Set<() => void>();
const read = (): number | null => {
  try { const g = Number(sessionStorage.getItem(KEY)); return GRADE_OPS[g] ? g : null; } catch { return null; }
};
// (it. 664) the topic opened with it too ('mx-grade-op'), so the roadmap marks it when we come back
export function setGrade(g: number | null, op: string | null = null): void {
  try {
    if (g === null) { sessionStorage.removeItem(KEY); sessionStorage.removeItem(KEY + '-op'); }
    else { sessionStorage.setItem(KEY, String(g)); if (op) sessionStorage.setItem(KEY + '-op', op); }
  } catch { /* (no storage) */ }
  subs.forEach(f => f());
}
/** The grade chosen on the roadmap, or null */
export function useGrade(): number | null {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, read, () => null);
}
/** The grade and topic chosen before (read once, outside React) */
export function savedChoice(): { grade: number | null; op: string | null } {
  try { return { grade: read(), op: sessionStorage.getItem(KEY + '-op') }; } catch { return { grade: null, op: null }; }
}
