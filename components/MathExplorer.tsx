"use client";

// The page: header (title, control band, operation tabs), the controls column, the board area and the steps window.
// The parts live in ./explorer: the problem (useProblem), the explanation (useExplanation), the steps window
// (useStepsWindow, StepsWindow), the header (Title, OperationTabs, ActionButtons), the controls (ControlsColumn), the
// board's frame (BoardView) and the measurements that place them (useLayoutMeasures)

import { BandWide } from './explorer/BandWide';
import { MtSwitch } from './operations/moneytime/MtSwitches';
import { useMtMode } from './operations/moneytime/mtMode';
import { lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactElement } from 'react';
import { DigitDrums, DrumLayer, type MathOp } from './math/shared';
import { createPortal } from 'react-dom';
import { OPERATIONS, preloadBoards } from './operations/registry';
import { RoadmapButton } from './explorer/RoadmapButton';
import { GradePath } from './explorer/GradePath';
import { BoardBack, StepBack } from './explorer/BoardBack';
import { timerColor } from './math/SevenSeg';
import { TimerBubble } from './testing/TimerBubble';
import { RoadmapBack } from './explorer/roadmapBack';
import { VoiceLoadingNote, VoiceWaitNote } from './explorer/VoiceControls';
import { GROUP_BOX } from './explorer/ActionButtons';
import { BoardView } from './explorer/BoardView';
import { ControlsColumn } from './explorer/ControlsColumn';
import { ControlsRows, useExerciseTop } from './explorer/ControlsRows';
import { ResumeHold } from './explorer/ResumeHold';
import { PlayerBar } from './explorer/PlayerBar';
import { ExplainBalloon } from './explorer/ExplainBalloon';
import { OperationTabs } from './explorer/OperationTabs';
import { PageStyles } from './explorer/PageStyles';
import { Title } from './explorer/Title';
import { FitScale, ModeToggle, SlideToggle, type Mode } from './explorer/ModeToggle';
import { BigSwitch } from './ui/BigSwitch';
import { FormulaChip } from './ui/FormulaChip';
import { HowToUseButton, TakeTourButton } from './explorer/HowToUseButton';
import { LogoutButton } from './explorer/LogoutButton';
import { shopTour } from './testing/custom/shopTour';
import { UserBadge } from './explorer/UserBadge';
import { WelcomeGlide } from './explorer/WelcomeGlide';
import { TestWindow } from './explorer/TestWindow';
import { TimesSeat } from './explorer/TimesSeat';
import { TimesTable } from './explorer/TimesTable';
import { LeaveLessonDialog, LeaveTestDialog, ProbResumeDialog, ResumeTestDialog, TestDialog } from './testing/testUi';
import { STORES, keepTests } from '../lib/testStore';
import { GRADE_OPS, firstGrade, savedChoice, setGrade, setTopic, useGrade } from './roadmap/grades';
import { LessonsResetButton } from './testing/LessonsReset';
import { useEnterAnimations, useTests } from './explorer/usePageModes';
import { useLessons } from './testing/useLessons';
import { useExplanation } from './explorer/useExplanation';
import { usePageRoom } from './explorer/useLayoutMeasures';
import { useProblem } from './explorer/useProblem';
import { useStepDelay } from './explorer/useStepDelay';
import { useFrameScroll, useSideGlide } from './explorer/pageMotion';
import { DESK_QUERY, onMedia } from './math/media';
import { SLIDE_MS } from './explorer/pageSets';
import { usePagePlaces } from './explorer/usePagePlaces';
import { usePageTour } from './explorer/usePageTour';
import { usePageBoard } from './explorer/usePageBoard';
import { swapWindow } from './explorer/windowSwap';
import { useModeChange } from './explorer/useModeChange';
import { flyDigits } from './write/fly';
import { WRITES, type WriteOp } from './write/ctl';
import { DrawKey, WriteKey } from './draw/DrawKey';
import { DRAWN, useAsked, giveDrawn } from './draw/asked';

// (Julian, it. 333 — for slow phones) the tests, the lessons and the How to use tour are loaded only when they are
// first needed (the page starts with less to read); once the page is idle they are fetched anyway (`preload`), so
// opening Testing or Lessons doesn't wait for them
const loadTests = () => import('./testing/AdditionTest');
const loadLessons = () => import('./testing/Lessons');
const loadTour = () => import('./explorer/HowToUse');
const loadDraw = () => import('./draw/DrawBoard');
const loadWrite = () => import('./write/WriteBoard');
const AdditionTestView = lazy(() => loadTests().then(m => ({ default: m.AdditionTestView })));
const LessonsView = lazy(() => loadLessons().then(m => ({ default: m.LessonsView })));
const LessonsExportButton = lazy(() => loadLessons().then(m => ({ default: m.LessonsExportButton })));
const ProbTestFrame = lazy(() => loadLessons().then(m => ({ default: m.ProbTestFrame })));
const HowToUseTour = lazy(() => loadTour().then(m => ({ default: m.HowToUseTour })));
const DrawBoard = lazy(() => loadDraw().then(m => ({ default: m.DrawBoard })));
const WriteBoard = lazy(() => loadWrite().then(m => ({ default: m.WriteBoard })));
const preload = () => { void loadTests(); void loadLessons(); void loadTour(); void loadDraw(); void loadWrite(); preloadBoards(); };

// A phone held upright in testing mode (Julian): the panel is exactly the screen's height and the test frame fills what
// is left under the controls, so nothing scrolls and its closed "Ready to test..." strip stays on the screen
const PHONE_TEST_FIT = (testing: boolean, cls: string): string => (testing ? cls : '');

// (it. 1188) a short phone, a long answer (4 × 4 digits): the « × Table » key lay over its last digit; at the left there is room
const LONG_ANSWER = '[@media(max-height:44rem)_and_(orientation:portrait)]:right-auto [@media(max-height:44rem)_and_(orientation:portrait)]:left-3 [&>[data-times]]:portrait:items-start';

// (it. 480) the `desk` layout (globals.css): the times table sits under the band there; otherwise (phone, and tablets at
// Julian's big font) the small one in the screen's bottom-right corner, over the steps strip
const subscribeDesk = onMedia(DESK_QUERY);

// (the subjects held by their N1 / N2 tags, the digit-count drums hanging on their left)
const TAGGED = new Set<MathOp>(['addition', 'subtraction', 'multiplication', 'division', 'fractions']);

// Every operation's name (the test frame keeps clear of the widest title)
const OP_LABELS = OPERATIONS.map(o => o.label);

// (it. 280) how long a new operation's board takes to come in (its last part, division's buttons: 0.66s + 0.55s)
const OP_ENTER_MS = 1800; // (it. 733) the board's entrance 1.6 s (was 0.8), the sign's ends at 1.5 s
export default function MathExplorer(): ReactElement {
  const x = useExplanation();
  const { isAnimating } = x;
  const mtTime = useMtMode() !== 'money';
  const problem = useProblem({ isAnimating, resetResult: x.resetResult });
  const { activeOp, num1, num2, fracParts } = problem;
  const { stepDelay, setStepDelay } = useStepDelay();
  // Learning mode / testing mode (Julian). Testing: no operation tabs, no Explain to Me / New Numbers / Stop, no numbers
  // on the board (a test window instead); the title, the steps window and the controls column stay (Prev / Next off
  // until a test is over)
  const [mode, setMode] = useState<Mode>('learning');
  // (it. 316) Lessons sit in the same frame as the test: `framed` is the page's look for both (no board, the frame);
  // `testing` only the test itself
  const lessonsOn = mode === 'lessons';
  const framed = mode !== 'learning';
  const testing = mode === 'testing';
  const ls = useLessons();
  const desk = useSyncExternalStore(subscribeDesk, () => window.matchMedia(DESK_QUERY).matches, () => true);
  // (switching clears what the last explanation left: its steps, the counter, the board)
  // (it. 1139) going from one mode to another: the window open now fades out, then the other comes in (useModeChange, modeWay.ts)
  // The addition test (Julian; the other operations: later). A fresh test (setup) each time testing mode is entered or
  // the operation changes
  // (it. 303, Julian) and the subtraction test: the same test, its own state
  // (it. 303–311, 328) a test for every operation (see usePageModes)
  const { test, all: tests } = useTests(problem);
  // (it. 367, 369) Probability has its own test (ProbTestFrame), not the shared one
  // (it. 704) Slope & Lines too (the same test as Probabilities', with its own questions)
  const testOp = activeOp !== 'probability' && activeOp !== 'lines' && activeOp !== 'placevalue' && activeOp !== 'moneytime' && activeOp !== 'equalfrac' && activeOp !== 'tenths' && activeOp !== 'ratios' && activeOp !== 'proportions' && activeOp !== 'pythagoras' && activeOp !== 'functions' && activeOp !== 'equations' && activeOp !== 'systems' && activeOp !== 'volume' && activeOp !== 'areas' && activeOp !== 'intervals' && activeOp !== 'unions' && activeOp !== 'inequal' && activeOp !== 'radicals' && activeOp !== 'quadratic' && activeOp !== 'algfrac' && activeOp !== 'factoring' && activeOp !== 'formulas' && activeOp !== 'liketerms' && activeOp !== 'shapes' && activeOp !== 'twostep' && activeOp !== 'onestep' && activeOp !== 'twoineq' && activeOp !== 'simplify' && activeOp !== 'circles' && activeOp !== 'boxes' && activeOp !== 'prisms' && activeOp !== 'percents' && activeOp !== 'pchange' && activeOp !== 'numline' && activeOp !== 'plane' && activeOp !== 'angles' && activeOp !== 'parallels' && activeOp !== 'scaledraw' && activeOp !== 'moves' && activeOp !== 'powers' && activeOp !== 'scinot' && activeOp !== 'data' && activeOp !== 'samples' && activeOp !== 'scatter' && activeOp !== 'gcflcm' && activeOp !== 'waves';
  const resetTest = test.reset;
  useEffect(() => { if (testing) resetTest(); }, [testing, activeOp, resetTest]);
  // (Julian, it. 227) the browser's "Leave site?" also while Show me how is open, and while an explanation runs in
  // Learning (the test itself: in useAdditionTest). Its words are the browser's; Chrome shows it only after a real
  // click or key in the page
  // (it. 493, Julian) Probabilities' own test under way: asked before leaving it too (ProbTest tells it)
  const [probRun, setProbRun] = useState<{ on: boolean; answered: number; total?: number; show?: boolean; done?: boolean; /** (it. 1250) Custom's workshop is open */ make?: boolean; setup?: () => void }>({ on: false, answered: 0 });
  const probLive = testing && !testOp && probRun.on;
  // (it. 706) Probability's / Slope & Lines' Show me how playing: asked first, like the other tests' Show me how
  const probShow = testing && !testOp && !!probRun.show;
  const guardLeave = !!test.demo || isAnimating || probLive || probShow;
  // (Julian, it. 226) an unfinished test offered back on opening: Continue goes to Addition / Testing, then (after the
  // reset just above has run) picks the test up again
  useEffect(() => keepTests(), []);
  const [resumeNow, setResumeNow] = useState(false);
  // (it. 492) Probabilities' test picked up again: made anew, so it reads what was kept
  const [probKey, setProbKey] = useState(0);
  useEffect(() => { if (resumeNow && testing && testOp) { setResumeNow(false); test.resume(); } }, [resumeNow, testing, testOp, test]);
  // (it. 333) fetched while the page is idle, after it has started
  useEffect(() => {
    const w = window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) { const id = w.requestIdleCallback(preload, { timeout: 4000 }); return () => w.cancelIdleCallback?.(id); }
    const id = window.setTimeout(preload, 2000);
    return () => window.clearTimeout(id);
  }, []);
  // (it. 822) Place value's tests come later: for now a word that they are coming
  // (it. 827) Place value's test too: ProbTestFrame with its own questions
  // (it. 832) Money & Time's test too
  // (it. 904) Equal Fractions and Tenths & Hundredths: their own tests (ProbTestFrame)
  const testContent = testOp ? <Suspense fallback={null}><AdditionTestView key={activeOp} t={test} /></Suspense>
    : <Suspense fallback={null}><ProbTestFrame key={`${activeOp}-${probKey}`} op={activeOp} opLabel={OPERATIONS.find(o => o.id === activeOp)?.label} onRun={setProbRun} /></Suspense>;
  // (it. 316) the lessons: addition's for now
  const lessonsContent = <Suspense fallback={null}><LessonsView ls={ls} op={activeOp} opLabel={OPERATIONS.find(o => o.id === activeOp)?.label ?? ''} onAddition={activeOp === 'addition' || activeOp === 'subtraction' || activeOp === 'multiplication' || activeOp === 'division' || activeOp === 'fractions' || activeOp === 'probability' || activeOp === 'lines' || activeOp === 'placevalue' || activeOp === 'moneytime' || activeOp === 'equalfrac' || activeOp === 'tenths' || activeOp === 'ratios' || activeOp === 'proportions' || activeOp === 'pythagoras' || activeOp === 'functions' || activeOp === 'equations' || activeOp === 'systems' || activeOp === 'volume' || activeOp === 'areas' || activeOp === 'intervals' || activeOp === 'unions' || activeOp === 'inequal' || activeOp === 'radicals' || activeOp === 'quadratic' || activeOp === 'algfrac' || activeOp === 'factoring' || activeOp === 'formulas' || activeOp === 'liketerms' || activeOp === 'shapes' || activeOp === 'twostep' || activeOp === 'onestep' || activeOp === 'twoineq' || activeOp === 'simplify' || activeOp === 'circles' || activeOp === 'boxes' || activeOp === 'prisms' || activeOp === 'percents' || activeOp === 'pchange' || activeOp === 'numline' || activeOp === 'plane' || activeOp === 'angles' || activeOp === 'parallels' || activeOp === 'scaledraw' || activeOp === 'moves' || activeOp === 'powers' || activeOp === 'scinot' || activeOp === 'data' || activeOp === 'samples' || activeOp === 'scatter' || activeOp === 'gcflcm' || activeOp === 'waves' ? undefined : () => problem.selectOp('addition')} /></Suspense>;
  // (it. 324) another operation: its own lessons — the one open is closed
  // (it. 428, Julian) only when one is open: close() also hushes the voice, and How to use changes tab mid-sentence
  // ("Now we are in Addition…") — its words were cut off there and the hand ran ahead of them
  const lsCloseOp = ls.close;
  const frameRun = (testOp && (test.phase === 'running' || !!test.demo)) || probRun.on;
  // (it. 494, refactor) the page's own motions: ./explorer/pageMotion.ts
  useFrameScroll(lessonsOn, ls.open, ls.part, testing, frameRun);
  const lsOpenRef = useRef(ls.open);
  lsOpenRef.current = ls.open;
  useEffect(() => { if (lsOpenRef.current !== null) lsCloseOp(); }, [activeOp, lsCloseOp]);
  // A test under way (Julian, phone): the frame covers the panel, which is then exactly the visible height whichever way
  // the screen is — with the keyboard open a phone held upright is wider than tall ("landscape" for media queries)
  const testCover = testOp && test.phase === 'running';
  // Learning comes in (`entering`): the panel's data-entering says which way (modeWay.ts; "first": the page just opened, it. 1048,
  // Julian: "let the groups come in from their sides"), and each [data-enter] element gets its side (data-enter-dir: "l" given, or
  // by where its centre is in the panel); the slide itself is CSS (coming-in.css). The board's area only fades in ("f": the board
  // places its digits from measured positions, a moving area would put them off); from above, below or the right the board in it
  // moves, as when another subject is chosen
  const [entering, setEntering] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);
  // (Julian) back to Learning with a test or a Show me how under way: asked first (LeaveTestDialog)
  const [leaveAsk, setLeaveAsk] = useState(false);
  // (Julian, it. 277) in Testing the tabs stay (dimmed): another operation → Learning there (asked first when a test or
  // Show me how would stop: `leaveTo`); this operation's own tab → back to Learning, as ← Back to Learning
  const [leaveTo, setLeaveTo] = useState<MathOp | null>(null);
  // (Julian, it. 314) in a test, its result or Show me how the frame's way back is ← Back to Testing: to the set-up
  // (asked first while a test or Show me how is under way); from the set-up it is ← Back to Learning, as before
  const [leaveToTesting, setLeaveToTesting] = useState(false);
  // (it. 1168, Julian) on every subject, not only the five operations
  // (it. 1243) Custom's workshop is open: it has a How to use of its own
  const shopOn = framed && !lessonsOn && (testOp ? !!test.making : !!probRun.make);
  const inTest = testOp ? test.phase !== 'setup' || !!test.demo || !!test.making : probRun.on || !!probRun.show || !!probRun.done || !!probRun.make;
  const backFromFrame = () => {
    // (Lessons: from a lesson back to the list — asked first while its examples play; from the list back to Learning)
    if (lessonsOn) { if (ls.open === null) changeMode('learning'); else if (ls.part !== 'learn') setLessonAsk(true); else ls.close(); return; }
    if (probLive || probShow) { setLeaveToTesting(true); setLeaveAsk(true); return; }
    if (!inTest) { changeMode('learning'); return; }
    if (shopOn && shopTour.leave) { shopTour.leave(); return; }
    if (test.phase === 'running' || test.demo) { setLeaveToTesting(true); setLeaveAsk(true); return; }
    swapWindow(testOp ? test.newTest : () => probRun.setup?.());
  };
  const { tour, tourPlayer, general, setTour, takeTour, problemRef, endTour } = usePageTour({ ls, activeOp, problem });
  useEffect(() => { shopTour.start = () => setTour(true); return () => { shopTour.start = undefined; }; }, [setTour]);
  const { changeMode, setLessonAsk, goMode, shown, way, learnLeaveTo, setLearnLeaveTo, setGoAfterStop, setLeaveMode, leaveMode, lessonAsk, fromLessons, fromTest, fromLearning, frameEnter } = useModeChange({ mode, testOp, test, probLive, probShow, setLeaveAsk, activeOp, isAnimating, problem, tour, lessonsOn, framed, setLeaveTo, guardLeave, x, ls, setEntering, setMode });
  // (back to Learning: the page slides in; another operation's board comes in — see usePageModes)
  const doneEntering = useCallback(() => { setEntering(false); }, []);
  useEnterAnimations(panelRef, entering, way, doneEntering, activeOp, framed, OP_ENTER_MS);
  const { viewRef, colRef, viewWidth, ready, blocked, wideCard, activeConfig, boardViewW, smoothFit, viewHeight, stepsExtra, stepsUi, closedCentred, onNaturalWidth, headerRef, bandInline, titleSlotRef, titleRef, bandRef, tourKeyRef, tabsRef, colBottom, cell, timerGap, nudge, cardAside } = usePagePlaces({ isAnimating, framed, x, activeOp, tour, probLive, probRun, testOp, test, probShow, lessonsOn, ls, num1, num2, fracParts, problem, panelRef });
  // (Slope & Lines on a touch screen has its controls on its own board: the column there, for now)
  // (it. 1073–1074, Julian) Learning: the controls as rows over the exercise, on every screen (ControlsColumn: Testing's clock)
  const rows = !framed;
  const { leftRoom, pageMidX } = usePageRoom(viewRef, colRef, rows);
  useSideGlide(viewRef, cardAside);
  const exTop = useExerciseTop(viewRef, colRef, rows, `${activeOp} ${desk} ${viewWidth > 900}`, activeOp === 'probability');
  const { actions, startAnimation, drums, board } = usePageBoard({ isAnimating, ready, blocked, num1, num2, problem, activeOp, fracParts, x, wideCard, framed, tourPlayer, activeConfig, boardViewW, smoothFit, viewHeight, stepsExtra, leftRoom, stepsUi, closedCentred, onNaturalWidth, pageMidX, stepDelay, setStepDelay, changeMode });

  // (it. 1144) Draw it: the drawing board (draw/). Away as soon as something else begins: an explanation, another subject, Lessons …
  const [drawing, setDrawing] = useState(false);
  const readsGraph = activeOp === 'lines' && problem.lineMode === 'read';
  useEffect(() => setDrawing(false), [activeOp, framed, isAnimating, readsGraph]);
  const askedNow = useAsked();
  const closeDrawing = useCallback(() => setDrawing(false), []);
  const drawn = drawing && !framed && !isAnimating && DRAWN.has(activeOp) && (activeOp === 'lines' || askedNow?.op === activeOp);
  // (it. 1172) Write it (write/): Addition and Subtraction in the 1st grade, (it. 1239) and in the 2nd. « Explain it »: its numbers go to the page, and once they are there Explain to Me starts
  // (it. 1184) Multiplication too, in the 3rd and the 4th grade: its digits fly to the board, and its explanation starts
  const grade = useGrade(), sign: WriteOp | null = activeOp === 'addition' ? '+' : activeOp === 'subtraction' ? '−' : activeOp === 'multiplication' ? '×' : /* (it. 1240) */ activeOp === 'division' ? '÷' : /* (it. 1211) an equation, solved a line at a time */ activeOp === 'onestep' || activeOp === 'twostep' || activeOp === 'equations' || /* (it. 1216) two equations with x and y; its lines can be drawn too */ activeOp === 'systems' ? 'x' : null;
  const writes = sign !== null && grade !== null && WRITES[sign].includes(grade), [wrote, setWrote] = useState<string | null>(null), twoKeys = writes && activeOp === 'systems', [hand, setHand] = useState<'draw' | 'write'>('draw');
  const start = useRef(startAnimation);
  start.current = startAnimation;
  useEffect(() => { if (wrote && !drawing && wrote === `${activeOp} ${num1.digits.join('')} ${num2.digits.join('')}`) { setWrote(null); start.current(); } }, [wrote, drawing, activeOp, num1, num2]);

  return (
    <div className="min-h-dvh bg-zinc-950 text-zinc-100 flex flex-col md:flex-row font-sans">
      {/* (it. 963) "Loading the voice…" while the chosen natural voice is still on its way */}
      <VoiceLoadingNote />
      <VoiceWaitNote />
      {/* min-h-dvh, not min-h-screen (Julian's phone): on a real phone 100vh is the height with the browser's address bar
          hidden, taller than what is shown; the panel (min-h-dvh) was centred in it, leaving a dark gap above it. And on a
          phone / tablet the panel starts at the top (justify-start) */}
      <PageStyles />

      {/* (it. 503) from md up nothing scrolls sideways: the board area's slide out of the controls column's way (useBoardNudge,
          a translate) pushed its empty right part past the page with 2-digit × 2-digit products — cut there (clip, not
          hidden: no scroll box, sticky still works) */}
      <main className="md:overflow-x-clip flex-1 min-w-0 desk:py-[0.625rem] flex flex-col items-center justify-start desk:justify-center">
        {/* (it. 544, Julian) right after signing in: "Welcome, …!" glides into the avatar */}
        <WelcomeGlide />
        <div className="w-full desk:w-[99vw]">
          {/* Panel, background #15161e with a discreet gradient of close shades.
              Phone (also held sideways): fills the screen edge to edge and the page scrolls (header, board, then the steps);
              no padding at the bottom, so the steps window sits on the screen's bottom edge, open or closed (Julian).
              The panel's rounded border shows on a phone too, its top at the screen's top and its bottom at the screen's
              bottom (min-h-dvh, border included): the page only scrolls when the content is taller (Julian).
              Tablet and desktop (`desk`: at least 48rem wide and 37.5rem tall, see globals.css): 99% of the screen width
              and the full height less 0.625rem above and below (Julian, it. 278: was 97%; its content 0.625rem under its top edge); the board scrolls inside the middle area */}
          <div ref={panelRef} data-panel data-op-now={activeOp} data-framed={framed || undefined} data-entering={entering ? way ?? 'first' : undefined} className={`${PHONE_TEST_FIT(framed, 'max-md:portrait:h-dvh max-md:portrait:overflow-hidden')} ${testCover ? 'max-md:h-dvh max-md:overflow-hidden' : ''} relative min-h-dvh desk:min-h-0 desk:h-[calc(100dvh-1.25rem)] flex flex-col gap-3 2xl:gap-0 explorer-panel-bg border-zinc-800 border rounded-2xl phone:overflow-clip p-3 sm:p-5 md:p-6 lg:p-8 md:pr-2.5 lg:pr-2.5 desk:pt-[0.625rem]! land:pt-3! phone:pb-0! backdrop-blur-xl shadow-2xl`}>
            {/* 3D title (same for every operation): metallic light-to-shade gradient on the letters, an extruded
                edge built from stacked 1px shadows that get darker downwards, and a soft cast shadow. Raised 5px */}
            {/* Header. The operation tabs always keep the same look (one row, full names) at the top right.
                From lg up: title, control band and tabs on one row while they fit (`bandInline`, measured above).
                Otherwise (narrower desktop, tablet, phone): title and tabs here, and the control band in the controls column.
                (Julian, it. 278) tablet / desktop: their tops in line, 0.625rem under the panel's top edge */}
            {/* (it. 953, Julian) the header above what scrolls under it: the board slid OVER the Explain to Me band (its tabs and
                boxes are layers of their own); now it goes under the band */}
            <div ref={headerRef} data-head-row className={`relative z-20 shrink-0 flex flex-wrap ${bandInline ? 'lg:flex-nowrap' : ''} items-center desk:items-start justify-between gap-x-4 gap-y-3`}>
            <Title slotRef={titleSlotRef} titleRef={titleRef} label={activeConfig.label} color={activeConfig.color} beside={general && tour ? undefined : <GradePath label={activeConfig.label} color={activeConfig.color} />} index={OPERATIONS.indexOf(activeConfig)} under={<div data-mode-row data-enter="l" className="flex flex-wrap items-center gap-(--k-gap) w-max max-md:max-w-[calc(100vw-0.75rem)]"><ModeToggle mode={shown} onChange={changeMode} disabled={isAnimating || tour} />{/* (it. 1075: the keys' one distance, --k-gap; it was 13px, 23 on Slope & Lines) */}{!framed && <span data-enter-mode className="flex"><HowToUseButton onClick={() => setTour(true)} disabled={isAnimating || tour || general} /></span>}{/* (it. 1158) here, while a test is under way: Stop test (testing/StopTest.tsx) */}{testing && <span data-stop-slot className="flex" />}</div>} />
            {tests.some(([h]) => h.pending) && (() => {
              // (the unfinished test's own operation: Continue goes there)
              const [pt, pop] = tests.find(([h]) => h.pending)!;
              return <ResumeTestDialog key={pop} t={pt} onContinue={() => { if (activeOp !== pop) problem.selectOp(pop); if (mode !== 'testing') goMode('testing'); setResumeNow(true); }} />;
            })()}
            {/* (it. 492) Probabilities' own test, when no other one is offered; (it. 1162) every other subject's too, in the grade it was left in */}
            {!tests.some(([h]) => h.pending) && <ProbResumeDialog labelOf={op => OPERATIONS.find(o => o.id === op)?.label ?? ''} onContinue={(op, g) => {
              const id = op as MathOp, now = savedChoice().grade;
              if (now === null ? g !== null : !GRADE_OPS[now].includes(id)) { setGrade(g ?? firstGrade(id), id); setTopic(null); }
              STORES[op].resume.want = true; setProbKey(k => k + 1); if (activeOp !== id) problem.selectOp(id); if (mode !== 'testing') goMode('testing');
            }} />}
            {learnLeaveTo && isAnimating && (
              <TestDialog id="leave-learning" title={`Leave the ${activeConfig.label} learning session?`} oneLine onClose={() => setLearnLeaveTo(null)}
                ok={() => { const to = learnLeaveTo; setLearnLeaveTo(null); setGoAfterStop(to); x.stopComputation(); }} okLabel="Yes" closeLabel="No">
                <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">The <b className="text-[#66ffff]">{activeConfig.label}</b> explanation will stop and you go to <b className="text-white">{OPERATIONS.find(o => o.id === learnLeaveTo)?.label}</b>. You can explain it again anytime.</p>
              </TestDialog>
            )}
            {leaveAsk && <LeaveTestDialog t={test} demo={probShow} count={probLive ? { answered: probRun.answered, total: probRun.total ?? 10 } : undefined} toLabel={leaveTo ? OPERATIONS.find(o => o.id === leaveTo)?.label : undefined} fromLabel={activeConfig.label}
              onStay={() => { setLeaveAsk(false); setLeaveTo(null); setLeaveToTesting(false); setLeaveMode('learning'); }}
              toTesting={leaveToTesting}
              onLeave={() => {
                const to = leaveTo, back = leaveToTesting, where = leaveMode;
                setLeaveAsk(false); setLeaveTo(null); setLeaveToTesting(false); setLeaveMode('learning');
                const stop = () => { if (back && (probLive || probShow)) probRun.setup?.(); else if (probLive) STORES[activeOp]?.discard(); else if (probShow) { /* Show me how goes with the frame */ } else if (test.demo) test.endDemo(); else test.cancel(); };
                if (!back && !to) { goMode(where, stop); return; }
                if (back) { swapWindow(stop); return; }
                stop();
                if (to) problem.selectOp(to);
              }} />}
            {drawn && !(twoKeys && hand === 'write') && <Suspense fallback={null}><DrawBoard key={activeOp} panelRef={panelRef} viewRef={viewRef} op={activeOp} problem={problem} asked={askedNow} silent={!!tour} onClose={closeDrawing} onExplain={() => { giveDrawn(activeOp); setDrawing(false); startAnimation(); }}
              onNew={() => problem.regenerate(problem.digitCounts[activeOp].n1, problem.digitCounts[activeOp].n2, problem.numberTypes[activeOp])} /></Suspense>}
            {drawing && writes && !(twoKeys && hand === 'draw') && !framed && !isAnimating && <Suspense fallback={null}><WriteBoard panelRef={panelRef} viewRef={viewRef} color={activeConfig.color} op={sign!} pairs={grade === 8 ? (activeOp === 'systems' ? 'must' : 'may') : false} silent={!!tour} onClose={closeDrawing} onExplain={(s, a, b, from) => {
              const op = s === '+' ? 'addition' : s === '−' ? 'subtraction' : s === '÷' ? 'division' : 'multiplication', d = (n: string) => [...n.replace(/^0+(?=\d)/, '')].map(Number), x1 = d(a), x2 = d(b);
              const there = () => { setDrawing(false); setWrote(`${op} ${x1.join('')} ${x2.join('')}`); }; problem.setExample(op, x1, x2);
              // (a 0 written before a number stays behind)
              void flyDigits([...from.filter(f => !f.of).slice(-x1.length), ...from.filter(f => f.of).slice(-x2.length)], () => [...(viewRef.current?.querySelectorAll<HTMLElement>('[data-operand]') ?? [])]).then(there);
            }} /></Suspense>}
            <RoadmapBack />
            {lessonAsk && <LeaveLessonDialog onStay={() => setLessonAsk(false)} onLeave={() => { setLessonAsk(false); ls.close(); }} />}
          {/* Control band: Explain to Me, New Numbers and Stop on their own background, with the same padding on both sides.
              On the title's row while it fits there (from lg up, `bandInline`). Otherwise it moves into the controls column,
              under INTEGER / FLOAT (see below); this copy then stays invisible and out of the way,
              only so its width can still be measured */}
            <div ref={bandRef} data-enter data-band-head aria-hidden={!bandInline || framed || rows || undefined} inert={!bandInline || framed || rows} className={`${bandInline ? `lg:order-2 ${framed || rows ? 'invisible' : ''}` : 'invisible opacity-0 absolute top-0 left-0 pointer-events-none'} shrink-0 flex items-center ${GROUP_BOX} px-3 py-2 rounded-2xl`}>
              <div className="flex items-center gap-2.5">
                {actions(false)}
              </div>
            </div>
            {/* (it. 412, Julian) Take a Tour is the whole app's, not one part's: on the tabs' row, just before them (desktop,
                and held sideways, where the tabs share the title's row); on a phone or a tablet, where the tabs fill their own
                row, a round key at the top right, by the title */}
            {/* (it. 536, Julian) Log out on every operation, before Take a Tour (in a test or a lesson: alone) */}
            <span ref={tourKeyRef} className={`absolute right-0 top-0.5 ${general && tour ? 'z-[36]' : 'z-10'} flex items-center gap-3 phone:gap-2`}><span className="contents desk:hidden"><RoadmapButton here={activeConfig.label} color={activeConfig.color} hidden={general && tour} /></span><UserBadge /><LogoutButton />{!framed && <span data-enter-mode className="flex"><TakeTourButton compact touring={general && tour} onClick={takeTour} disabled={isAnimating || tour || general} /></span>}</span>
            <OperationTabs navRef={tabsRef} none={general && tour} all={general && tour} lead={<span className="flex items-center gap-4"><span className="contents desk:hidden"><RoadmapButton here={activeConfig.label} color={activeConfig.color} hidden={general && tour} /></span><UserBadge /><LogoutButton />{!framed && <span data-enter-mode className="flex"><TakeTourButton touring={general && tour} onClick={takeTour} disabled={isAnimating || tour || general} /></span>}</span>} activeOp={activeOp} color={activeConfig.color} isAnimating={isAnimating} bandInline={bandInline} onSelect={lessonsOn ? fromLessons : framed ? fromTest : fromLearning} dim={framed} askWhileBusy={!framed && !tour} />
            </div>
            {/* Middle area. Desk (tall enough) and lg up: the board on the left keeps its full height and the steps window
                sits on the right. Otherwise: the board on top and the steps window under it, full width */}
            {/* (desk: room for the learning / testing switch hanging under the title, 20px under it, and as much again under
                the switch: everything below moves down by that much, Julian) (it. 434, Julian: no unused space above the board)
                only when the band isn't on the title's row: with it there the header is already as tall as the switch */}
            <div className={`flex flex-col gap-3 flex-1 desk:min-h-0 ${bandInline || rows ? '' : 'desk:lg:mt-[2.875rem]'} ${wideCard && !bandInline ? 'desk:lg:mt-0!' : ''} desk:lg:flex-row desk:lg:gap-0.5 ${PHONE_TEST_FIT(framed, 'max-md:portrait:min-h-0')}`}>
            <div className={`relative flex flex-col ${rows ? '' : wideCard ? 'desk:flex-col! desk:gap-2 md:flex-row' : 'md:flex-row'} flex-1 min-w-0 min-h-0`} style={wideCard || rows ? undefined : colBottom && !framed ? { minHeight: colBottom } : undefined}>
              {rows ? (
                <ControlsRows draw={twoKeys ? <span data-two-keys><DrawKey on={drawing && hand === 'draw'} off={isAnimating} hint="Draw it by hand: your line becomes the exact one" onClick={() => { setDrawing(o => !(o && hand === 'draw')); setHand('draw'); }} /><WriteKey on={drawing && hand === 'write'} off={isAnimating} onClick={() => { setDrawing(o => !(o && hand === 'write')); setHand('write'); }} /></span> : writes ? <WriteKey on={drawing} off={isAnimating} onClick={() => setDrawing(o => !o)} /> : DRAWN.has(activeOp) ? <DrawKey on={drawing} off={isAnimating || readsGraph} hint={readsGraph ? 'Draw it: with Draw line' : 'Draw it by hand: your line becomes the exact one'} onClick={() => setDrawing(o => !o)} /> : undefined} boxRef={colRef} problem={problem} isAnimating={isAnimating} stepDelay={stepDelay} setStepDelay={setStepDelay}
                  actions={actions(!desk, true)} back={!isAnimating && !tour && !general} fold={isAnimating && !tour && !desk && activeOp !== 'lines'}
                  aside={activeOp === 'multiplication' && desk ? <TimesSeat away={isAnimating || x.steps.length > 0} disabled={isAnimating || tour} panelRef={panelRef} viewRef={viewRef} /> : null}
                  more={activeOp === 'moneytime' ? <>
                    <MtSwitch which="kind" row disabled={isAnimating} />
                    <MtSwitch which="clock" row disabled={isAnimating} />
                  </> : activeOp === 'lines' ? <>
                    <SlideToggle<'draw' | 'read'> value={problem.lineMode} options={['draw', 'read']} labels={[<FitScale key="d">Draw line</FitScale>, <FitScale key="r">Read graph</FitScale>]}
                      onChange={problem.chooseLineMode} disabled={isAnimating} ariaLabel="Draw the line from m and b, or read m and b off a graph" className="w-[12.5rem] up:w-[calc((100%-var(--k-gap))/2)]" labelClass="text-[11px] tracking-wider" />
                    {problem.lineMode === 'draw' ? <div className="w-[12.5rem] up:w-[calc((100%-var(--k-gap))/2)]"><FormulaChip /></div> : <>
                      <div className="w-[12.5rem] up:w-[calc((100%-var(--k-gap))/2)]"><BigSwitch on={problem.bigNumbers} onChange={problem.chooseBigNumbers} disabled={isAnimating} className={desk ? '' : 'mx-big-compact'} /></div>
                      <div className="w-[12.5rem] up:w-[calc((100%-var(--k-gap))/2)]"><BigSwitch on={problem.fracSlopes} onChange={problem.chooseFracSlopes} disabled={isAnimating} className={desk ? '' : 'mx-big-compact'} label="Decimal" title={problem.fracSlopes ? 'Decimal: on — slopes like a half, a quarter, one and a half' : 'Decimal: off — whole slopes only'} /></div>
                    </>}
                  </> : undefined} />
              ) : (
              <ControlsColumn
                colRef={colRef}
                cell={cell}
                timerGap={timerGap}
                // (Julian) a test with a timer shows only the time left; without one the time from 0
                // (it. 895) the time left counted in whole seconds up (5:00 at the start, 0:00 only at the end)
                elapsed={testing ? (testOp ? (test.remaining !== null ? Math.ceil(test.remaining / 1000) * 1000 : test.elapsed) : 0) : framed ? 0 : x.elapsed}
                timeLabel={testing && testOp && test.remaining !== null ? 'Time left' : 'Time elapsed'}
                // (it. 895, Julian) a timed test: the clock green → yellow → red, and its bubbles (2:00, 1:00, 0:00)
                clockColor={testing && testOp && test.remaining !== null && test.limit ? timerColor(test.remaining, test.limit) : undefined}
                clockBubble={testing && testOp && test.phase === 'running' ? <TimerBubble sec={test.bubble} onClose={test.closeBubble} align="start" below /> : undefined}
                problem={problem}
                isAnimating={isAnimating}
                paused={x.paused}
                stepDelay={stepDelay}
                setStepDelay={setStepDelay}
                onTogglePause={x.togglePause}
                canPrev={testing ? testOp && test.canPrev : framed ? false : x.canPrev}
                canNext={testing ? testOp && test.canNext : framed ? false : x.canNext}
                onPrev={testing ? test.prev : x.prevStep}
                onNext={testing ? test.next : x.nextStep}
                seeking={x.seeking}
                testing={framed}
                lessons={lessonsOn}
                row={wideCard ? (bandInline ? 'corner' : 'row') : undefined}
                landFull={testing}
                // (it. 728) Slope & Lines' own controls stay in the column when Explain to Me's band is up on the title's row
                // (it. 882: Money & Time's switches too)
                band={framed || (bandInline && activeOp !== 'lines' && activeOp !== 'moneytime') ? null : (
                  <>
                  {!bandInline && <div data-enter data-band-col className={`col-span-2 ${activeOp === 'lines' ? 'desk:mt-[7px]' : 'desk:mt-3'} ${wideCard ? 'desk:mt-0! desk:w-max! desk:min-w-0!' : ''} w-0 md:w-max min-w-full md:min-w-[calc(100%+6px)] phone:landscape:min-w-0 phone:landscape:w-[calc(min(var(--col-w),60vw)+0.3125rem)] phone:portrait:min-w-[calc(100%+0.375rem)] ${GROUP_BOX} px-3 desk:px-2.5 py-2.5 desk:py-2 rounded-2xl phone:px-2 phone:py-1.5 phone:rounded-xl`}>
                    {/* (it. 430, Julian: now in a frame on a phone too, like Pause / Prev / Next above) (Julian) on a phone no box: three separate buttons, 7.5px under Pause / Prev / Next (half the 15px it was), Explain to
                        Me under Pause's left edge, Stop ending under the Fractions tab, equal gaps between them; the board under it follows */}
                    <div className={`grid grid-cols-3 desk:grid-cols-[1fr_auto] gap-2 phone:flex phone:justify-between ${wideCard ? 'desk:flex! desk:gap-2.5' : 'desk:min-w-[12.1rem] desk:gap-1.5'}`}>
                      {actions(true)}
                    </div>
                  </div>}
                  {/* (it. 882, Julian) Money & Time: Money | Time, then Read clock | Read digital, one under the other under the
                      Explain to Me box, each as wide as it (a phone held upright keeps them on the board) */}
                  {activeOp === 'moneytime' && (
                    <BandWide className="hidden md:block col-span-2 mt-[7px] w-[11.45rem]">
                      <MtSwitch which="kind" fill disabled={isAnimating} />
                    </BandWide>
                  )}
                  {activeOp === 'moneytime' && mtTime && (
                    <BandWide className="hidden md:block col-span-2 mt-[4px] w-[11.45rem]">
                      <MtSwitch which="clock" fill disabled={isAnimating} />
                    </BandWide>
                  )}
                  {/* (it. 627, Julian) Slope & Lines: Draw line | Read graph in the column, 15px under the buttons, its left
                      edge on Step delay's (a phone keeps it on the board, under the equation) */}
                  {activeOp === 'lines' && (
                    <BandWide className="hidden md:block mx-lines-desk-only col-span-2 mt-[7px] w-[11.45rem]">
                      <SlideToggle<'draw' | 'read'> value={problem.lineMode} options={['draw', 'read']} labels={[<FitScale key="d">Draw line</FitScale>, <FitScale key="r">Read graph</FitScale>]}
                        onChange={problem.chooseLineMode} disabled={isAnimating} ariaLabel="Draw the line from m and b, or read m and b off a graph" className="w-full" labelClass="text-[10px] tracking-wider" />
                    </BandWide>
                  )}
                  {/* (it. 651, Julian) Draw line: the general formula y = mx + b under Draw line | Read graph, as wide */}
                  {activeOp === 'lines' && problem.lineMode === 'draw' && (
                    <BandWide className="hidden md:block mx-lines-desk-only col-span-2 mt-[4px] w-[11.45rem]">
                      <FormulaChip />
                    </BandWide>
                  )}
                  {/* (it. 633, Julian) Read graph: the Bigger numbers switch, 12px under Draw line | Read graph, as wide */}
                  {activeOp === 'lines' && problem.lineMode === 'read' && (
                    <BandWide className="hidden md:block mx-lines-desk-only col-span-2 mt-[4px] w-[11.45rem]">
                      <BigSwitch on={problem.bigNumbers} onChange={problem.chooseBigNumbers} disabled={isAnimating} />
                      {/* (it. 699, Julian) Decimal: a few lines with a fraction slope (m = 1/2, 1/4 …) */}
                      <BigSwitch on={problem.fracSlopes} onChange={problem.chooseFracSlopes} disabled={isAnimating} label="Decimal" title={problem.fracSlopes ? 'Decimal: on — slopes like a half, a quarter, one and a half' : 'Decimal: off — whole slopes only'} className="mt-[4px]" />
                    </BandWide>
                  )}
                  </>
                )}
              />
              )}
            {/* From md up, left padding = the width of the Integer / Float buttons (and, in division, the decimal
                method under them), so wide numbers never run into them.
                Numbers wider than the screen scroll sideways */}
            {/* steps-scroll: the same 8px #456175 scrollbars as the steps window */}
            {/* A phone (narrower than md): the area reaches as far left as the controls column (EDGE_5), so the digit-count
                drums, in line with INTEGER / Pause / Explain to Me, aren't cut by its edge (Julian). Held sideways: it is as
                tall as its board (bigger there, see usePhoneSide; pb-5: room for what the scaled board draws below its box, none
                in testing: the test frame keeps 3px to the bottom, Julian; and in testing under md it reaches over the panel's
                right padding (p-3 / sm:p-5), so the frame ends 3px from the panel's edge, like on desktop) and
                doesn't scroll itself (the rows kept for later in multiplication / division would make it): the page scrolls */}
            {/* (it. 1032) Back, under the board's card (a tablet, a laptop, a desktop) */}
            <BoardBack view={viewRef} on={!rows && wideCard && !isAnimating && !tour && !general} />
            {/* (it. 1044) Back, under Step delay, on every subject without a board card (a phone held upright too) */}
            <StepBack view={viewRef} on={!rows && !framed && !isAnimating && !tour && !general} />
            <div ref={viewRef} data-enter="f" style={{ ...(rows ? { marginTop: exTop } : {}), translate: nudge ? `${nudge}px 0` : undefined, transition: `translate ${SLIDE_MS}ms cubic-bezier(0.45, 0, 0.25, 1)` }} className={`steps-scroll relative flex-1 min-w-0 min-h-0 overflow-auto flex ${rows ? `md:-ml-[0.875rem] lg:-ml-[1.375rem] ${TAGGED.has(activeOp) ? 'md:pl-[4.125rem]!' : ''} ${activeOp === 'multiplication' ? 'desk:pr-[var(--tt-room,14.625rem)]' : ''} ${wideCard ? 'desk:pb-4' : ''} phone:-mr-[0.1875rem] phone:-ml-[0.3125rem] phone:pl-[0.3125rem] phone:pb-[3.5rem] land:-ml-[0.875rem]! side:max-md:-ml-[0.625rem]! ${cardAside ? '' : 'side:max-md:pl-[0.625rem]!'} ${TAGGED.has(activeOp) ? '' : cardAside ? 'side:pl-[20rem]! side:max-md:pl-[18.5rem]! side:has-[[data-say-wand]]:pl-0! side:has-[[data-say-wand]]:pr-[20rem]! side:max-md:has-[[data-say-wand]]:pl-[0.625rem]! side:max-md:has-[[data-say-wand]]:pr-[20.75rem]!' /* (it. 1074) the balloon's room, beside the card; (it. 1142) the voice's box: on the right, the window at the left */ : 'land:pl-0!'} max-md:landscape:min-h-fit max-md:landscape:overflow-visible` : `${wideCard ? `desk:pb-[4.6rem]! desk:pl-[5.75rem]! ${bandInline ? '' : 'desk:mt-0!'}` : ''} md:pl-60 ${activeOp === 'probability' ? 'md:-mt-[0.5625rem]' : activeOp === 'fractions' ? 'md:-mt-[0.8125rem]' : 'md:-mt-[1.4375rem]'} land:pl-[23.5rem]! max-md:-ml-[0.125rem] max-md:pl-[0.125rem] phone:portrait:-ml-[0.3125rem]! phone:portrait:pl-[0.3125rem]! sm:max-md:-ml-[0.625rem] sm:max-md:pl-[0.625rem] max-md:landscape:min-h-fit max-md:landscape:pb-5 max-md:landscape:overflow-visible ${framed ? 'up:-mt-[0.9375rem] max-md:landscape:pb-0! overflow-hidden! max-md:-mr-3 sm:max-md:-mr-5' : 'phone:pb-[3.5rem]!'}`}`}>
              {/* (Julian) the explanation balloon: what each step does, in a few easy words, under the digits */}
              {(!framed || (tour && (lessonsOn || shopOn))) && <ExplainBalloon viewRef={viewRef} steps={tour ? undefined : x.steps} heard={writes && grade === 1 && !tour && !framed} />}
              {tour && (!framed || lessonsOn || shopOn) && <Suspense fallback={null}><HowToUseTour custom={shopOn} key={shopOn ? 'tour-custom' : lessonsOn ? 'tour-lessons' : general ? 'tour-general' : 'tour-learning'} lessons={lessonsOn} general={general && !lessonsOn} panelRef={panelRef} problemRef={problemRef} stepDelay={stepDelay} setStepDelay={setStepDelay} explain={{ start: startAnimation, stop: () => x.resetResult() }} onEnd={endTour} /></Suspense>}
              {/* The active operation's board (see operations/registry). Multiplication and division sit in a padded frame and
                  start near the top of the panel, just below the title, at the same height for every operation */}
              {framed ? (
                // (Julian) no explanation window while testing — not on the right, not at the bottom: what is right or wrong
                // is explained going through the answers at the end
                lessonsOn ? <TestWindow key={`frame-lessons-${activeOp}`} enter={frameEnter} way={way} label={activeConfig.label} color={activeConfig.color} labels={OP_LABELS} content={lessonsContent} onBack={backFromFrame} backLabel={ls.open !== null ? 'Back to Lessons' : 'Back to Learning'} kind="Lessons"
                  extra={<div className="flex items-center gap-(--k-gap)">{/* (it. 839) the list: Export PDF · All N lessons */}{ls.open === null && <Suspense fallback={null}><LessonsExportButton op={activeOp} opLabel={OPERATIONS.find(o => o.id === activeOp)?.label ?? ''} /></Suspense>}{(activeOp === 'addition' || activeOp === 'subtraction' || activeOp === 'multiplication' || activeOp === 'division' || activeOp === 'fractions' || activeOp === 'probability') && <><LessonsResetButton ls={ls} op={activeOp} opLabel={OPERATIONS.find(o => o.id === activeOp)?.label ?? ''} /><HowToUseButton onClick={() => { ls.close(); setTour(true); }} disabled={tour} /></>}</div>} />
                : <TestWindow key={`frame-test-${activeOp}`} landFull enter={frameEnter} way={way} label={activeConfig.label} color={activeConfig.color} labels={OP_LABELS} content={testContent} cover={testCover} onBack={backFromFrame} backLabel={inTest ? 'Back to Testing' : 'Back to Learning'} />
              ) : (
              <DigitDrums.Provider value={drums}>
              {/* (it. 1021, Julian) a scroll by hand holds the explanation, on every subject */}
              {isAnimating && !tour && <ResumeHold />}
              <BoardView
                activeOp={activeOp}
                framed={!!activeConfig.framed}
                board={board && <Suspense fallback={null}>{board}</Suspense>}
                boardViewW={boardViewW}
                viewHeight={viewHeight}
                smoothFit={smoothFit}
                onNaturalWidth={onNaturalWidth}
                leftRoom={wideCard ? 0 : leftRoom}
                stepsClosed={!stepsUi.open && closedCentred}
                pageMidX={pageMidX}
                longest={Math.max(num1.digits.length, num2.digits.length)}
              />
              {/* The digit-count drums, made once and drawn over their places on the board (see OperandDrum) */}
              <DrumLayer host={viewRef} />
              </DigitDrums.Provider>
              )}
            </div>

            </div>
            {/* (it. 433, Julian) Pause / Back / Next: a player bar at the bottom, like How to use's. (it. 445) While the explanation
                runs they sit in Explain to Me's band instead (the balloon fell under this bar); this bar only once it
                has finished (to go back through it) and in a tour while nothing runs (its stop shows the three) */}
            {/* (it. 480, Julian) phone: no free corner while an explanation runs, so the small times table pops up
                (bottom right, over the steps strip, above the balloon) only for the explanation's first product, or when
                its "× Table" key opens it; fixed, so a phone held sideways — the page scrolls there — still shows it; in a tour
                over the tour's bar (it. 483); over Pause / Back / Next on an upright phone, which it covered (it. 1077) */}
            {!framed && activeOp === 'multiplication' && !desk && (
              // (in <body>: the panel's backdrop blur would make `fixed` mean "in the panel", which runs past a low screen)
              createPortal(<div data-mode-out className={`fixed right-3 ${tour ? 'bottom-[4.5rem]' : !isAnimating && (x.canPrev || x.canNext) ? `bottom-[4rem] ${num1.digits.length + num2.digits.length > 5 ? LONG_ANSWER : ''}` : 'bottom-[3.25rem]'} z-[42] transition-[bottom] duration-500`}><TimesTable compact disabled={isAnimating || tour} /></div>, document.body)
            )}
            {!framed && <PlayerBar left={cardAside && !viewRef.current?.querySelector('[data-say-wand]')} top={activeOp === 'lines'} show={!tour && !isAnimating && (x.canPrev || x.canNext)} lift={tour} isAnimating={isAnimating} seeking={x.seeking} paused={x.paused} onTogglePause={x.togglePause} canPrev={x.canPrev} canNext={x.canNext} onPrev={x.prevStep} onNext={x.nextStep} />}
            {/* (it. 986, Julian) Learning's explanation window ("Ready to explain…", opened by All steps) is gone: the balloon,
                its voice and « » say and replay every step. Testing keeps its own window (TestWindow). The layout stays the
                one it had with the window closed (useStepsWindow: never opened) */}
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}
