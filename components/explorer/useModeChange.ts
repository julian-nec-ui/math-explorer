"use client";

// (refactor step E9, moved from MathExplorer.tsx as it was) Learning, Lessons, Testing: going from one to another, another subject's tab pressed — asked first when something is under way
import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import { type MathOp } from '../math/shared';
import { OPERATIONS } from '../operations/registry';
import { useSwipeOps } from './useSwipeOps';
import { TOPIC_OPS, useGrade, useTopic } from '../roadmap/grades';
import { useRoadmapEntry } from './useRoadmapEntry';
import { type Mode } from './ModeToggle';
import { useFrameEnter, useLeaveGuards } from './usePageModes';
import type { useExplanation } from './useExplanation';
import type { AdditionTest } from '../testing/useAdditionTest';
import type { LessonsState } from '../testing/useLessons';
import type { Problem } from './useProblem';

export type UseModeChangeIn = {
  mode: Mode;
  testOp: boolean;
  test: AdditionTest;
  probLive: boolean;
  probShow: boolean;
  setLeaveAsk: Dispatch<SetStateAction<boolean>>;
  activeOp: MathOp;
  isAnimating: boolean;
  problem: Problem;
  tour: boolean;
  lessonsOn: boolean;
  framed: boolean;
  setLeaveTo: Dispatch<SetStateAction<MathOp | null>>;
  guardLeave: boolean;
  x: ReturnType<typeof useExplanation>;
  ls: LessonsState;
  setLeftFrom: Dispatch<SetStateAction<Mode>>;
  setTestLeaving: Dispatch<SetStateAction<boolean>>;
  setEntering: Dispatch<SetStateAction<boolean>>;
  setMode: Dispatch<SetStateAction<Mode>>;
};

export function useModeChange({ mode, testOp, test, probLive, probShow, setLeaveAsk, activeOp, isAnimating, problem, tour, lessonsOn, framed, setLeaveTo, guardLeave, x, ls, setLeftFrom, setTestLeaving, setEntering, setMode }: UseModeChangeIn) {
  // (it. 316) where a confirmed leave goes: Learning, or Lessons
  const [leaveMode, setLeaveMode] = useState<Mode>('learning');
  const [lessonAsk, setLessonAsk] = useState(false);
  const changeMode = (m: Mode) => {
    if (mode === 'testing' && m !== 'testing' && ((testOp && (test.phase === 'running' || test.demo)) || probLive || probShow)) { setLeaveMode(m); setLeaveAsk(true); return; }
    goMode(m);
  };
  // (Julian, it. 304) another tab while an explanation runs (or is paused): asked first — "Leave the Addition learning
  // session?" in the test's dialog; Yes stops the explanation, then (once it has really stopped) goes to that tab
  const [learnLeaveTo, setLearnLeaveTo] = useState<MathOp | null>(null);
  const [goAfterStop, setGoAfterStop] = useState<MathOp | null>(null);
  const fromLearning = (op: MathOp) => {
    if (op === activeOp) return;
    if (isAnimating) { setLearnLeaveTo(op); return; }
    problem.selectOp(op);
  };
  // (it. 662–663) opened from the Grades Roadmap: the topic set up for the grade; a part not of the grade → its first
  const grade = useGrade();
  const topic = useTopic();
  useRoadmapEntry(problem, activeOp, grade, topic, tour || isAnimating);
  // (it. 669, Julian) a touch screen: swipe left / right to the next / previous tab, round and round (the tabs shown)
  // (it. 671: from the roadmap there are no tabs — nothing to swipe to)
  // (it. 674) a topic of several operations (Decimals, Negative numbers): swipe between its tabs
  useSwipeOps(grade ? (topic ? TOPIC_OPS[topic] : []) : OPERATIONS.map(o => o.id), activeOp,
    op => (lessonsOn ? fromLessons : framed ? fromTest : fromLearning)(op), tour || isAnimating);
  useEffect(() => {
    if (goAfterStop && !isAnimating) { const op = goAfterStop; setGoAfterStop(null); problem.selectOp(op); }
  }, [goAfterStop, isAnimating, problem]);
  // (Julian, it. 329) another operation while Lessons or Testing is open: the frame slides in from the side of the tab
  // chosen (from the right when it is to the right of the old one), with the title and the board. Entering the mode
  // keeps its own opening (the frame's key changes with the mode, then)
  const frameEnter = useFrameEnter(activeOp, mode);
  // (it. 324) in Lessons another tab shows that operation's lessons (its own tab: back to Learning, as in Testing)
  const fromLessons = (op: MathOp) => {
    if (op === activeOp) { changeMode('learning'); return; }
    problem.selectOp(op);
  };
  // (Julian, it. 329) in Testing another tab opens that operation's test (asked first while a test or Show me how is
  // under way); its own tab goes back to Learning
  const fromTest = (op: MathOp) => {
    if (op === activeOp) { changeMode('learning'); return; }
    if ((testOp && (test.phase === 'running' || test.demo)) || probLive || probShow) { setLeaveTo(op); setLeaveAsk(true); return; }
    problem.selectOp(op);
  };
  // (Julian, it. 261) the phone's Back button during a test or Show me how: our own question (LeaveTestDialog), every
  // time — the browser's own "Leave site?" has a box that stops it for good, which no page can take away. An extra
  // history entry catches Back; it is taken away again when the test ends
  // (it. 707) Back now goes up the breadcrumb, to the Roadmap — asked first while something runs (RoadmapBack)
  useLeaveGuards(guardLeave, false, () => setLeaveAsk(true));
  const goMode = (m: Mode) => {
    x.resetResult();
    if (m !== 'lessons') ls.close();
    const back = mode !== 'learning' && m === 'learning';
    if (back) setLeftFrom(mode);
    setTestLeaving(back);
    setEntering(back);
    setMode(m);
  };
  return { changeMode, setLessonAsk, goMode, learnLeaveTo, setLearnLeaveTo, setGoAfterStop, setLeaveMode, leaveMode, lessonAsk, fromLessons, fromTest, fromLearning, frameEnter };
}
