"use client";

// (refactor step E9, moved from MathExplorer.tsx as it was) How to use and Take a Tour, from the page's side: open, closed, and back to where one was
import { useCallback, useEffect, useRef, useState } from 'react';
import { type MathOp } from '../math/shared';
import { explainKeepDone } from '../math/explain';
import type { LessonsState } from '../testing/useLessons';
import type { Problem } from './useProblem';

export type UsePageTourIn = {
  ls: LessonsState;
  activeOp: MathOp;
  problem: Problem;
};

export function usePageTour({ ls, activeOp, problem }: UsePageTourIn) {
  // (Julian, it. 269) How to use: a guided tour of the page (addition first)
  const [tour, setTour] = useState(false);
  // (it. 987) the last balloon stays (with its Summary) — not during a tour
  useEffect(() => { explainKeepDone(!tour); }, [tour]);
  // (it. 453, Julian) a tour's stop showing the explanation's Pause / Prev / Next in Explain to me's place
  const [tourPlayer, setTourPlayer] = useState(false);
  useEffect(() => {
    const on = (e: Event) => setTourPlayer(!!(e as CustomEvent<{ on: boolean }>).detail?.on);
    window.addEventListener('mx-tour-player', on);
    return () => window.removeEventListener('mx-tour-player', on);
  }, []);
  useEffect(() => { if (!tour) setTourPlayer(false); }, [tour]);
  // (it. 323) a Lessons tour ends on the list
  const lsClose = ls.close;
  // (it. 400, Julian) Take a Tour: the app's common parts, on Addition's board (it has every control), no tab shown as
  // chosen; at its end the page goes back to the part it was on
  const [general, setGeneral] = useState(false);
  const tourFrom = useRef<MathOp | null>(null);
  const endTour = useCallback(() => {
    setTour(false); setGeneral(false); lsClose();
    const from = tourFrom.current;
    tourFrom.current = null;
    if (from && from !== problemRef.current.activeOp) problemRef.current.selectOp(from);
  }, [lsClose]);
  const takeTour = () => {
    tourFrom.current = activeOp;
    if (activeOp !== 'addition') problem.selectOp('addition');
    setGeneral(true);
    // (the board of Addition in place first)
    window.setTimeout(() => setTour(true), activeOp !== 'addition' ? 900 : 0);
  };
  // (the tour really presses things: it reaches the latest problem through this)
  const problemRef = useRef(problem);
  problemRef.current = problem;
  return { tour, tourPlayer, general, setTour, takeTour, problemRef, endTour };
}
