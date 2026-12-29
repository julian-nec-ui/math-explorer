"use client";

// (refactor step E9, moved from MathExplorer.tsx as it was) What is under way, for Log out to ask about (logoutGuard)
import { useEffect, useRef } from 'react';
import { setLogoutCtx, type LogoutCtx } from './logoutGuard';
import type { AdditionTest } from '../testing/useAdditionTest';
import type { LessonsState } from '../testing/useLessons';
import type { OperationConfig } from '../operations/registry';

export type UseLogoutCtxIn = {
  tour: boolean;
  probLive: boolean;
  probRun: { on: boolean; answered: number; total?: number; show?: boolean | undefined; };
  testOp: boolean;
  test: AdditionTest;
  probShow: boolean;
  lessonsOn: boolean;
  ls: LessonsState;
  activeConfig: OperationConfig;
  isAnimating: boolean;
};

export function useLogoutCtx({ tour, probLive, probRun, testOp, test, probShow, lessonsOn, ls, activeConfig, isAnimating }: UseLogoutCtxIn) {
  // (it. 593, Julian) what runs, for Log out's question (explorer/logoutGuard.ts) — read when Log out is pressed
  const runRef = useRef<LogoutCtx | null>(null);
  runRef.current = tour ? { kind: 'tour' }
    : probLive ? { kind: 'test', op: activeConfig.id, answered: probRun.answered, total: probRun.total ?? 10 }
    : testOp && test.phase === 'running' ? { kind: 'test', op: activeConfig.id, answered: test.answered, total: test.questions.length }
    : test.demo || probShow ? { kind: 'demo' }
    : lessonsOn && ls.open !== null ? { kind: 'lesson', n: ls.open + 1, label: activeConfig.label }
    : isAnimating ? { kind: 'explain', label: activeConfig.label }
    : null;
  useEffect(() => setLogoutCtx(() => runRef.current), []);
}
