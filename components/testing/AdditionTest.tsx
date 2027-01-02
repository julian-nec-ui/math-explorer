"use client";

// The tests (Julian) inside the test frame — set up (level, timer, start) → the questions one by one → the result; Show
// me how. (it. 330) split into small files: testUi (buttons, colours, the column, dialogs), TestSetup, TestRunning,
// TestDone, demoSteps (what each step of Show me how says and shows), TestDemo (Show me how itself). This file is the
// entry: the view, and what the rest of the app takes from the tests

import { useState, type ReactElement } from 'react';
import { swapToTest, swapWindow } from '../explorer/windowSwap';
import { type AdditionTest } from './useAdditionTest';
import { Demo } from './TestDemo';
import { Done } from './TestDone';
import { Running } from './TestRunning';
import { Setup } from './TestSetup';
import { CustomShop } from './custom/CustomShop';
import { sumRule } from './custom/customRules';
import { frac as fracRule } from './custom/fracRules';
import { frac5, frac6 } from './custom/frac5Rules';
import { frac7 } from './custom/frac7Rules';
import { useGrade } from '../roadmap/grades';
export { LeaveTestDialog, ResumeTestDialog, TestDialog, NEXT, START_TEST, SHOW_ME } from './testUi';
export { Demo, markSaid, nodeText, saidMarker, type DemoLesson } from './TestDemo';
export { widestOperand, widestResult } from './testUi';

export function AdditionTestView({ t: test }: { t: AdditionTest }): ReactElement {
  // (it. 1154, Julian) from one window to the other: the old one goes, then the new one comes in (windowSwap.ts)
  const t: AdditionTest = { ...test, start: () => swapToTest(test.start), retake: () => swapToTest(test.retake), newTest: () => swapWindow(test.newTest), cancel: () => swapWindow(test.cancel), finishNow: () => swapWindow(test.finishNow),
    showMe: () => swapWindow(test.showMe, 0), endDemo: () => swapWindow(test.endDemo), setMaking: m => swapWindow(() => test.setMaking(m)), startCustom: c => swapToTest(() => test.startCustom(c)), practise: m => swapToTest(() => test.practise(m)) };
  // (the set-up animated only when coming back to it — not when Testing opens: the frame has its own entrance then)
  const grade = useGrade();
  const view = t.phase === 'setup' ? (t.demo ? 'demo' : t.making ? 'make' : 'setup') : t.phase;
  const [seen, setSeen] = useState(view);
  const [back, setBack] = useState(false);
  if (seen !== view) { setSeen(view); setBack(view === 'setup'); }
  return view === 'make' ? <CustomShop t={{ ...t, rule: t.op === 'frac' ? (grade === 7 ? frac7 : grade === 6 ? frac6 : grade === 5 ? frac5 : fracRule) : sumRule(t.op, grade) }} /> : view === 'demo' ? <Demo t={t} /> : view === 'setup' ? <Setup t={t} back={back} /> : view === 'running' ? <Running t={t} /> : <Done t={t} />;
}
