"use client";

// (it. 671–674, Julian) what a grade's numbers may be (moved out of ControlsColumn, it. 1073: the rows over the exercise use it too):
// grades 1–4 (from the Grades Roadmap) whole numbers only — decimals come in grade 5 — so no Whole | Decimal there, and a decimal
// choice from before goes back to whole; negative numbers from grade 7 on: below it no Natural | + / −
import { useEffect } from 'react';
import { useGrade } from '../roadmap/grades';
import type { Problem } from './useProblem';

export function useGradeNumbers(problem: Problem, isAnimating: boolean): { wholeOnly: boolean; naturalOnly: boolean; bothOff: boolean } {
  const { activeOp, numberTypes, chooseType } = problem;
  const grade = useGrade();
  const wholeOnly = !!grade && grade <= 4, naturalOnly = !!grade && grade < 7;
  useEffect(() => {
    if (naturalOnly && !isAnimating && problem.signMode === 'integer') problem.chooseSignMode('natural');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [naturalOnly, activeOp, isAnimating]);
  useEffect(() => {
    if (wholeOnly && !isAnimating && numberTypes[activeOp] === 'float') chooseType('integer');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wholeOnly, activeOp, isAnimating]);
  // (both switches gone — grades 1–4, + − × ÷ —: no empty row left for them)
  return { wholeOnly, naturalOnly, bothOff: wholeOnly && naturalOnly && activeOp !== 'fractions' && activeOp !== 'probability' };
}
