// (refactor it. 957) taken out of MathExplorer.tsx as it was: the page opened from the Grades Roadmap
import { useEffect } from 'react';
import { OPERATIONS } from '../operations/registry';
import { TOPIC_OPS, allowedOps, setTopic, type Topic } from '../roadmap/grades';
import type { MathOp } from '../math/shared';
import type { useProblem } from './useProblem';

export function useRoadmapEntry(problem: ReturnType<typeof useProblem>, activeOp: MathOp, grade: number | null, topic: Topic | null, busy: boolean): void {
  // (it. 662, Julian) opened from the Grades Roadmap on a topic (/explorer?op=…&grade=…&topic=…): that operation, at
  // once — (it. 674) set up for the grade as if its switches had been pressed: Decimals (grades 5–6) with decimals,
  // longer in grade 6; Negative numbers and Fractions in grade 7 with signs (+ / −, random signs in the examples);
  // everything else in natural numbers
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const op = q.get('op'), g = Number(q.get('grade')) || null, tq = q.get('topic');
    if (tq) setTopic(tq);
    if (!op || !OPERATIONS.some(o => o.id === op)) return;
    // (after useProblem's own first numbers — a timeout of 0 too — or they would overwrite these)
    const id = window.setTimeout(() => {
    if (!g) { if (op !== activeOp) problem.selectOp(op as MathOp); return; }
    const o = op as MathOp, t = (tq === 'decimals' || tq === 'negatives' ? tq : null) as Topic | null;
    if (t === 'decimals') problem.presetTopic({ ops: TOPIC_OPS.decimals, op: o, float: true, signs: false, ...(g >= 6 ? { digits: { n1: 4, n2: 3 }, decimals: { n1: 3, n2: 2 } } : { digits: { n1: 3, n2: 2 }, decimals: { n1: 2, n2: 1 } }) });
    else if (t === 'negatives') problem.presetTopic({ ops: TOPIC_OPS.negatives, op: o, float: false, signs: true, randomSigns: true, digits: { n1: 2, n2: 2 } });
    else if (o === 'fractions' && g >= 7) problem.presetTopic({ ops: ['fractions'], op: o, signs: true, randomSigns: true });
    else problem.presetTopic({ ops: [o], op: o, signs: false });
    }, 0);
    return () => window.clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // (it. 663) a grade chosen there and a part not of it (the page opened again without ?op, or Take a Tour ended on
  // Addition): the part in the address if it is the grade's, else the grade's first
  // (it. 663) a grade chosen there and a part not of it (the page opened again without ?op, or Take a Tour ended on
  // Addition): the part in the address if it is the grade's, else the grade's first
  useEffect(() => {
    if (!grade || busy) return;
    const ok = allowedOps(grade, topic);
    if (!ok) return;
    const urlOp = new URLSearchParams(window.location.search).get('op');
    if (!ok.includes(activeOp)) problem.selectOp(urlOp && ok.includes(urlOp as MathOp) ? urlOp as MathOp : ok[0]);
  }, [grade, topic, activeOp, busy, problem]);
}
