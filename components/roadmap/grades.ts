// (it. 663, Julian) The grades of the Grades Roadmap and the explorer's parts each one has (the topics marked OPEN on
// the roadmap — roadmapScript.ts). A topic chosen there keeps its grade for this visit (sessionStorage 'mx-grade');
// the explorer then shows only that grade's tabs. No grade (the explorer opened some other way): every tab
import { useSyncExternalStore } from 'react';
import type { MathOp } from '../math/shared';

export const GRADE_OPS: Record<number, MathOp[]> = {
  // (it. 822) grade 1: Place value too
  1: ['addition', 'subtraction', 'placevalue'], 2: ['addition', 'subtraction', 'moneytime'],
  // (it. 667) grade 3: First fractions — the Fractions tab, with easy fractions (useProblem)
  3: ['multiplication', 'division', 'fractions'], 4: ['multiplication', 'division', 'equalfrac', 'tenths'], // (it. 902) Equal Fractions, Tenths & Hundredths
  // (it. 666, Julian) Slope & Lines in grade 7, with the fractions; grade 8: nothing open yet
  // (it. 674) grades 5–6: Decimals — the four operations with decimals; grade 7: Negative numbers — the four with signs
  5: ['fractions', 'addition', 'subtraction', 'multiplication', 'division'],
  6: ['fractions', 'addition', 'subtraction', 'multiplication', 'division', 'powers', 'gcflcm', 'ratios', 'percents', 'numline', 'plane', 'data', 'shapes', 'boxes', 'onestep'], // (it. 910) Ratios; (it. 1210) One-Step Equations; (it. 1220) Boxes; (it. 1222) Percents; (it. 1224) Number Line; (it. 1225) Coordinate Plane; (it. 1230) Powers; (it. 1234) Data; (it. 1237) GCF & LCM
  7: ['fractions', 'probability', 'lines', 'addition', 'subtraction', 'multiplication', 'division', 'proportions', 'pchange', 'samples', 'scaledraw', 'simplify', 'twostep', 'twoineq', 'angles', 'circles', 'prisms'], // (it. 913) Proportions; (it. 1209) Two-Step Equations; (it. 1217) Two-Step Inequalities; (it. 1218) Simplify Expressions; (it. 1219) Circles; (it. 1221) Prisms; (it. 1223) Percent Change; (it. 1226) Angles; (it. 1228) Scale Drawings; (it. 1235) Samples
  8: ['equations', 'pythagoras', 'functions', 'systems', 'parallels', 'moves', 'scinot', 'scatter', 'volume', 'areas', 'lines', 'intervals', 'unions', 'inequal', 'radicals', 'quadratic', 'algfrac', 'factoring', 'formulas', 'liketerms'], // (it. 943, 945–946, 949; it. 1026: Slope & Lines, from Algebra › Functions); (it. 1227) Parallel Lines; (it. 1229) Transformations; (it. 1231) Scientific Notation; (it. 1236) Scatter Plots
  11: ['waves'], // (it. 1144) Sine & Cosine; grade 6: Flat Shapes
};

// (it. 1151, Julian) from middle school up a test can have 15 or 20 questions; before it always 10. No grade chosen: by the first grade
// that has the subject
export const firstGrade = (op: string): number => Math.min(...Object.keys(GRADE_OPS).map(Number).filter(g => (GRADE_OPS[g] as string[]).includes(op)));
export const manyQuestions = (op: string, grade: number | null): boolean => (grade ?? firstGrade(op)) >= 6;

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

// (it. 674, Julian) Topics made of several operations (their tabs, inside the topic): Decimals (grades 5–6), Negative
// numbers (grade 7). Each sets the app up for its grade (useProblem.presetTopic, ControlsColumn)
export type Topic = 'decimals' | 'negatives';
export const TOPIC_OPS: Record<Topic, MathOp[]> = {
  decimals: ['addition', 'subtraction', 'multiplication', 'division'],
  negatives: ['addition', 'subtraction', 'multiplication', 'division'],
};
export const TOPIC_LABEL: Record<Topic, string> = { decimals: 'Decimals', negatives: 'Negative numbers' };
const TKEY = 'mx-topic';
export const savedTopic = (): Topic | null => {
  try { const t = sessionStorage.getItem(TKEY); return t === 'decimals' || t === 'negatives' ? t : null; } catch { return null; }
};
export function setTopic(t: string | null): void {
  try { if (t === 'decimals' || t === 'negatives') sessionStorage.setItem(TKEY, t); else sessionStorage.removeItem(TKEY); } catch { /* (no storage) */ }
  subs.forEach(f => f());
}
/** The topic chosen on the roadmap when it is one of several operations, or null */
export function useTopic(): Topic | null {
  return useSyncExternalStore(f => { subs.add(f); return () => { subs.delete(f); }; }, savedTopic, () => null);
}
/** The operations the explorer may show: a topic's, else the grade's (null: all) */
export const allowedOps = (grade: number | null, topic: Topic | null): MathOp[] | null =>
  topic ? TOPIC_OPS[topic] : grade ? GRADE_OPS[grade] ?? null : null;
