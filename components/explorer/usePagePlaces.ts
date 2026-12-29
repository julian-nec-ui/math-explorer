"use client";

// (refactor step E9, moved from MathExplorer.tsx as it was) Where the page's parts stand: the header and its band, the board's area and its size, the steps window, the column of controls
import { useEffect, useRef, type RefObject } from 'react';
import { useCellSize, type FractionParts, type MathOp, type NumberData } from '../math/shared';
import { OPERATIONS } from '../operations/registry';
import { useHeaderLayout } from './useHeaderLayout';
import { timesApi } from './TimesTable';
import { useColBottom, useHeaderBand, useScrollFollow, useTimerGap, useViewSize } from './useLayoutMeasures';
import { useStepsWindow } from './useStepsWindow';
import { useBandGlide, useBoardNudge } from './pageMotion';
import { SLIDE_MS, WIDE_CARDS } from './pageSets';
import { useLogoutCtx } from './useLogoutCtx';
import type { useExplanation } from './useExplanation';
import type { AdditionTest } from '../testing/useAdditionTest';
import type { LessonsState } from '../testing/useLessons';
import type { Problem } from './useProblem';

export type UsePagePlacesIn = {
  isAnimating: boolean;
  framed: boolean;
  x: ReturnType<typeof useExplanation>;
  activeOp: MathOp;
  tour: boolean;
  probLive: boolean;
  probRun: { on: boolean; answered: number; total?: number; show?: boolean | undefined; };
  testOp: boolean;
  test: AdditionTest;
  probShow: boolean;
  lessonsOn: boolean;
  ls: LessonsState;
  num1: NumberData;
  num2: NumberData;
  fracParts: FractionParts;
  problem: Problem;
  panelRef: RefObject<HTMLDivElement | null>;
};

export function usePagePlaces({ isAnimating, framed, x, activeOp, tour, probLive, probRun, testOp, test, probShow, lessonsOn, ls, num1, num2, fracParts, problem, panelRef }: UsePagePlacesIn) {
  // Header: from lg up the control band stays on the title's row while it fits (see useHeaderBand)
  const headerRef = useRef<HTMLDivElement>(null);
  const titleSlotRef = useRef<HTMLDivElement>(null);
  const bandRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLElement>(null);
  const bandInline = useHeaderBand(headerRef, titleSlotRef, bandRef, tabsRef);
  // (it. 488, Julian) the explanation over: the phone's table, if open, closes with the balloon
  useEffect(() => { if (!isAnimating) timesApi.current?.open(false); }, [isAnimating]);
  useBandGlide(isAnimating, framed, bandInline);

  const viewRef = useRef<HTMLDivElement>(null);
  const nudge = useBoardNudge(viewRef, x.boardRun, framed, SLIDE_MS);
  const { viewWidth, viewHeight } = useViewSize(viewRef);
  const sw = useStepsWindow(tabsRef, viewWidth, framed);
  // (it. 803, Julian) Learning's explanation window: closed when the page opens — All steps opens it (AllStepsButton)
  const swShutOnce = useRef(false);
  useEffect(() => {
    if (swShutOnce.current) return;
    swShutOnce.current = true;
    if (sw.stepsUi.open) sw.saveSteps({ ...sw.stepsUi, open: false });
  // (once)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const { stepsUi, stepsExtra, frozenViewW, onNaturalWidth, closedCentred, smoothFit } = sw;
  // The width the boards lay themselves out for
  const boardViewW = frozenViewW ?? viewWidth;
  useScrollFollow(viewRef, isAnimating);

  const activeConfig = OPERATIONS.find(o => o.id === activeOp) ?? OPERATIONS[0];
  useLogoutCtx({ tour, probLive, probRun, testOp, test, probShow, lessonsOn, ls, activeConfig, isAnimating });
  // An operation is ready once it has a board
  const ready = !!activeConfig.board;
  // Numbers that can't be explained (a fraction with the denominator 0): Explain to Me stays disabled, with
  // the reason as their tooltip, until the numbers change
  const blocked = activeConfig.blocked?.({ num1, num2, fraction: fracParts, fracOp: problem.fracOp }) ?? null;

  // Digit cell size (px), for placing the controls column next to the first operand
  const cell = useCellSize();
  // From md up the controls column floats over the board area (absolute), so the area is kept at least as tall as the column
  const colRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const timerGap = useTimerGap(titleRef, colRef, activeOp, cell);
  // (it. 557) the header's layout (Log out, avatar, Take a Tour, the band's height): explorer/useHeaderLayout.ts
  const tourKeyRef = useRef<HTMLSpanElement>(null);
  useHeaderLayout({ tourKey: tourKeyRef, title: titleRef, header: headerRef, band: bandRef, tabs: tabsRef, panel: panelRef }, bandInline);
  // (it. 1030, Julian: "make the window bigger on desktops and tablets") the subjects on a card had a whole column beside them for
  // Step delay alone (and the buttons, on a tablet): they go on one row above, the card takes all the width
  const wideCard = !framed && WIDE_CARDS.has(activeOp);
  // (it. 1074, 1077) a phone on its side: the balloon's room beside the card — while it explains, and while its last balloon stays
  const cardAside = wideCard && (isAnimating || (!tour && x.canPrev));
  const colBottom = useColBottom(colRef, cell);
  return { viewRef, colRef, viewWidth, ready, blocked, wideCard, activeConfig, boardViewW, smoothFit, viewHeight, stepsExtra, stepsUi, closedCentred, onNaturalWidth, headerRef, bandInline, titleSlotRef, titleRef, bandRef, tourKeyRef, tabsRef, colBottom, cell, timerGap, nudge, cardAside };
}
