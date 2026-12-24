"use client";

// The page: header (title, control band, operation tabs), the controls column, the board area and the steps window.
// The parts live in ./explorer: the problem (useProblem), the explanation (useExplanation), the steps window
// (useStepsWindow, StepsWindow), the header (Title, OperationTabs, ActionButtons), the controls (ControlsColumn), the
// board's frame (BoardView) and the measurements that place them (useLayoutMeasures)

import { KeyIcon } from './ui/KeyIcon';
import { BandWide } from './explorer/BandWide';
import { MtSwitch } from './operations/moneytime/MtSwitches';
import { useMtMode } from './operations/moneytime/mtMode';
import { lazy, Suspense, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactElement } from 'react';
import { DigitDrums, DrumLayer, useGrownLock, FRAC_PARTS, cleanNumber, numberValue, useCellSize, type DigitDrumsValue, type FracPart, type FractionParts, type MathOp } from './math/shared';
import { createPortal } from 'react-dom';
import { OPERATIONS, preloadBoards } from './operations/registry';
import { RoadmapButton } from './explorer/RoadmapButton';
import { GradePath } from './explorer/GradePath';
import { BoardBack, StepBack } from './explorer/BoardBack';
import { timerColor } from './math/SevenSeg';
import { TimerBubble } from './testing/TimerBubble';
import { RoadmapBack } from './explorer/roadmapBack';
import { useSwipeOps } from './explorer/useSwipeOps';
import { TOPIC_OPS, useGrade, useTopic } from './roadmap/grades';
import { useRoadmapEntry } from './explorer/useRoadmapEntry';
import { setBoardHold, useBoardHold } from './explorer/boardHold';
import { VoiceLoadingNote, VoiceWaitNote } from './explorer/VoiceControls';
import { ActionButtons, GROUP_BOX } from './explorer/ActionButtons';
import { BoardView } from './explorer/BoardView';
import { FRACTION_LABELS, FRACTION_MAX_DIGITS } from './explorer/problem';
import { ControlsColumn, PauseNav } from './explorer/ControlsColumn';
import { ControlsRows, useExerciseTop } from './explorer/ControlsRows';
import { ResumeHold } from './explorer/ResumeHold';
import { PlayerBar } from './explorer/PlayerBar';
import { explainKeepDone } from './math/explain';
import { ExplainBalloon } from './explorer/ExplainBalloon';
import { OperationTabs } from './explorer/OperationTabs';
import { PageStyles } from './explorer/PageStyles';
import { SignButton } from './explorer/SignButton';
import { Title } from './explorer/Title';
import { FitScale, ModeToggle, SlideToggle, type Mode } from './explorer/ModeToggle';
import { BigSwitch } from './ui/BigSwitch';
import { FormulaChip } from './ui/FormulaChip';
import { HowToUseButton, TakeTourButton } from './explorer/HowToUseButton';
import { LogoutButton } from './explorer/LogoutButton';
import { setLogoutCtx, type LogoutCtx } from './explorer/logoutGuard';
import { UserBadge } from './explorer/UserBadge';
import { useHeaderLayout } from './explorer/useHeaderLayout';
import { WelcomeGlide } from './explorer/WelcomeGlide';
import { TestWindow } from './explorer/TestWindow';
import { TimesTable, timesApi } from './explorer/TimesTable';
import { LeaveLessonDialog, LeaveTestDialog, ProbResumeDialog, ResumeTestDialog, TestDialog } from './testing/testUi';
import { discardProbUnfinished, probResume } from '../lib/testStore';
import { LessonsResetButton } from './testing/LessonsReset';
import { useEnterAnimations, useFrameEnter, useLeaveGuards, useTests } from './explorer/usePageModes';
import { useLessons } from './testing/useLessons';
import { useExplanation } from './explorer/useExplanation';
import { useColBottom, useHeaderBand, usePageRoom, useScrollFollow, useTimerGap, useViewSize } from './explorer/useLayoutMeasures';
import { useProblem } from './explorer/useProblem';
import { useStepDelay } from './explorer/useStepDelay';
import { useStepsWindow } from './explorer/useStepsWindow';
import { useBandGlide, useBoardNudge, useFrameScroll } from './explorer/pageMotion';

// (Julian, it. 333 — for slow phones) the tests, the lessons and the How to use tour are loaded only when they are
// first needed (the page starts with less to read); once the page is idle they are fetched anyway (`preload`), so
// opening Testing or Lessons doesn't wait for them
const loadTests = () => import('./testing/AdditionTest');
const loadLessons = () => import('./testing/Lessons');
const loadTour = () => import('./explorer/HowToUse');
const AdditionTestView = lazy(() => loadTests().then(m => ({ default: m.AdditionTestView })));
const LessonsView = lazy(() => loadLessons().then(m => ({ default: m.LessonsView })));
const LessonsExportButton = lazy(() => loadLessons().then(m => ({ default: m.LessonsExportButton })));
const ProbTestFrame = lazy(() => loadLessons().then(m => ({ default: m.ProbTestFrame })));
const HowToUseTour = lazy(() => loadTour().then(m => ({ default: m.HowToUseTour })));
const preload = () => { void loadTests(); void loadLessons(); void loadTour(); preloadBoards(); };

// (it. 255) the board's slide away from the controls: one slow, gentle move (ease-in-out), not a jump
const SLIDE_MS = 1600; // (it. 258: was 1000 — Julian: still too fast)

// A phone held upright in testing mode (Julian): the panel is exactly the screen's height and the test frame fills what
// is left under the controls, so nothing scrolls and its closed "Ready to test..." strip stays on the screen
const PHONE_TEST_FIT = (testing: boolean, cls: string): string => (testing ? cls : '');

// (it. 480) the `desk` layout (globals.css): the times table sits under the band there; otherwise (phone, and tablets at
// Julian's big font) the small one in the screen's bottom-right corner, over the steps strip
const DESK_MQ = '(min-width: 48rem) and (min-height: 37.5rem)';
const subscribeDesk = (f: () => void) => { const m = window.matchMedia(DESK_MQ); m.addEventListener('change', f); return () => m.removeEventListener('change', f); };

// (the subjects held by their N1 / N2 tags, the digit-count drums hanging on their left)
const TAGGED = new Set<MathOp>(['addition', 'subtraction', 'multiplication', 'division', 'fractions']);

// Every operation's name (the test frame keeps clear of the widest title)
const OP_LABELS = OPERATIONS.map(o => o.label);

// (it. 280) how long a new operation's board takes to come in (its last part, division's buttons: 0.66s + 0.55s)
const OP_ENTER_MS = 1800; // (it. 733) the board's entrance 1.6 s (was 0.8), the sign's ends at 1.5 s

// (it. 1030) the subjects whose board is one card, with nothing beside it (Money & Time has its switches there)
const WIDE_CARDS = new Set<MathOp>(['placevalue', 'equalfrac', 'tenths', 'ratios', 'proportions', 'pythagoras', 'functions', 'equations', 'systems', 'volume', 'areas', 'intervals', 'unions', 'inequal', 'radicals', 'quadratic', 'algfrac', 'factoring', 'formulas', 'liketerms']);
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
  const desk = useSyncExternalStore(subscribeDesk, () => window.matchMedia(DESK_MQ).matches, () => true);
  // (switching clears what the last explanation left: its steps, the counter, the board)
  // Back to learning (Julian): the test frame doesn't vanish at once, it closes towards the right and fades (TestWindow
  // `leaving`), over the board that is already back; then it is gone
  // The addition test (Julian; the other operations: later). A fresh test (setup) each time testing mode is entered or
  // the operation changes
  // (it. 303, Julian) and the subtraction test: the same test, its own state
  // (it. 303–311, 328) a test for every operation (see usePageModes)
  const { test, all: tests } = useTests(problem);
  // (it. 367, 369) Probability has its own test (ProbTestFrame), not the shared one
  // (it. 704) Slope & Lines too (the same test as Probabilities', with its own questions)
  const testOp = activeOp !== 'probability' && activeOp !== 'lines' && activeOp !== 'placevalue' && activeOp !== 'moneytime' && activeOp !== 'equalfrac' && activeOp !== 'tenths' && activeOp !== 'ratios' && activeOp !== 'proportions' && activeOp !== 'pythagoras' && activeOp !== 'functions' && activeOp !== 'equations' && activeOp !== 'systems' && activeOp !== 'volume' && activeOp !== 'areas' && activeOp !== 'intervals' && activeOp !== 'unions' && activeOp !== 'inequal' && activeOp !== 'radicals' && activeOp !== 'quadratic' && activeOp !== 'algfrac' && activeOp !== 'factoring' && activeOp !== 'formulas' && activeOp !== 'liketerms';
  const resetTest = test.reset;
  useEffect(() => { if (testing) resetTest(); }, [testing, activeOp, resetTest]);
  // (Julian, it. 227) the browser's "Leave site?" also while Show me how is open, and while an explanation runs in
  // Learning (the test itself: in useAdditionTest). Its words are the browser's; Chrome shows it only after a real
  // click or key in the page
  // (it. 493, Julian) Probabilities' own test under way: asked before leaving it too (ProbTest tells it)
  const [probRun, setProbRun] = useState<{ on: boolean; answered: number; show?: boolean }>({ on: false, answered: 0 });
  const probLive = testing && !testOp && probRun.on;
  // (it. 706) Probability's / Slope & Lines' Show me how playing: asked first, like the other tests' Show me how
  const probShow = testing && !testOp && !!probRun.show;
  const guardLeave = !!test.demo || isAnimating || probLive || probShow;
  // (Julian, it. 226) an unfinished test offered back on opening: Continue goes to Addition / Testing, then (after the
  // reset just above has run) picks the test up again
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
  const lessonsContent = <Suspense fallback={null}><LessonsView ls={ls} op={activeOp} opLabel={OPERATIONS.find(o => o.id === activeOp)?.label ?? ''} onAddition={activeOp === 'addition' || activeOp === 'subtraction' || activeOp === 'multiplication' || activeOp === 'division' || activeOp === 'fractions' || activeOp === 'probability' || activeOp === 'lines' || activeOp === 'placevalue' || activeOp === 'moneytime' || activeOp === 'equalfrac' || activeOp === 'tenths' || activeOp === 'ratios' || activeOp === 'proportions' || activeOp === 'pythagoras' || activeOp === 'functions' || activeOp === 'equations' || activeOp === 'systems' || activeOp === 'volume' || activeOp === 'areas' || activeOp === 'intervals' || activeOp === 'unions' || activeOp === 'inequal' || activeOp === 'radicals' || activeOp === 'quadratic' || activeOp === 'algfrac' || activeOp === 'factoring' || activeOp === 'formulas' || activeOp === 'liketerms' ? undefined : () => problem.selectOp('addition')} /></Suspense>;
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
  // (which frame closes on the way back to Learning)
  const [leftFrom, setLeftFrom] = useState<Mode>('testing');
  // A test under way (Julian, phone): the frame covers the panel, which is then exactly the visible height whichever way
  // the screen is — with the keyboard open a phone held upright is wider than tall ("landscape" for media queries)
  const testCover = testOp && test.phase === 'running';
  const [testLeaving, setTestLeaving] = useState(false);
  // …and learning comes in (Julian): nothing of it shows at first; when the frame is half closed, the numbers fade in
  // exactly where they will stay ("f": they don't move — the board places its digits from measured positions, a moving
  // area would put them off and they would jump back at the end), what is on the left (step delay, Pause, …) slides in
  // slowly from the left and what is on the right (the tabs, the steps
  // window) from the right, fading in, while the frame fades away. `entering`: the panel's data-entering, and each
  // [data-enter] element gets its side (data-enter-dir: "l" given, or by where its centre is in the panel); the slide
  // itself is CSS (PageStyles: enterFromLeft / enterFromRight)
  // (it. 1048, Julian: "the page comes all at once — let the groups come in from their sides") opened in Learning, the page comes
  // in the same way as back from a test, only sooner (data-entering="first": PageStyles)
  const [entering, setEntering] = useState(true);
  const [enterFirst, setEnterFirst] = useState(true);
  const panelRef = useRef<HTMLDivElement>(null);
  // (Julian) back to Learning with a test or a Show me how under way: asked first (LeaveTestDialog)
  const [leaveAsk, setLeaveAsk] = useState(false);
  // (Julian, it. 277) in Testing the tabs stay (dimmed): another operation → Learning there (asked first when a test or
  // Show me how would stop: `leaveTo`); this operation's own tab → back to Learning, as ← Back to Learning
  const [leaveTo, setLeaveTo] = useState<MathOp | null>(null);
  // (Julian, it. 314) in a test, its result or Show me how the frame's way back is ← Back to Testing: to the set-up
  // (asked first while a test or Show me how is under way); from the set-up it is ← Back to Learning, as before
  const [leaveToTesting, setLeaveToTesting] = useState(false);
  const inTest = testOp && (test.phase !== 'setup' || !!test.demo);
  const backFromFrame = () => {
    // (Lessons: from a lesson back to the list — asked first while its examples play; from the list back to Learning)
    if (lessonsOn) { if (ls.open === null) changeMode('learning'); else if (ls.part !== 'learn') setLessonAsk(true); else ls.close(); return; }
    if (probLive || probShow) { setLeaveAsk(true); return; }
    if (!inTest) { changeMode('learning'); return; }
    if (test.phase === 'running' || test.demo) { setLeaveToTesting(true); setLeaveAsk(true); return; }
    test.newTest();
  };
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
  // (back to Learning: the page slides in; another operation's board comes in — see usePageModes)
  const doneEntering = useCallback(() => { setEntering(false); setEnterFirst(false); }, []);
  useEnterAnimations(panelRef, entering, doneEntering, activeOp, framed, OP_ENTER_MS);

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
  // (it. 593, Julian) what runs, for Log out's question (explorer/logoutGuard.ts) — read when Log out is pressed
  const runRef = useRef<LogoutCtx | null>(null);
  runRef.current = tour ? { kind: 'tour' }
    : probLive ? { kind: 'test', answered: probRun.answered, total: 10 }
    : testOp && test.phase === 'running' ? { kind: 'test', answered: test.answered, total: test.questions.length }
    : test.demo || probShow ? { kind: 'demo' }
    : lessonsOn && ls.open !== null ? { kind: 'lesson', n: ls.open + 1, label: activeConfig.label }
    : isAnimating ? { kind: 'explain', label: activeConfig.label }
    : null;
  useEffect(() => setLogoutCtx(() => runRef.current), []);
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
  // (Slope & Lines on a touch screen has its controls on its own board: the column there, for now)
  // (it. 1073–1074, Julian) Learning: the controls as rows over the exercise, on every screen (ControlsColumn: Testing's clock)
  const rows = !framed;
  const { leftRoom, pageMidX } = usePageRoom(viewRef, colRef, rows);
  const exTop = useExerciseTop(viewRef, colRef, rows, `${activeOp} ${desk} ${viewWidth > 900}`, activeOp === 'probability');

  const startAnimation = () => {
    if (isAnimating || !ready || blocked || num1.digits.length === 0 || num2.digits.length === 0) return;
    
    const [, b] = problem.cleanOperands();
    // Fractions: leading zeros left by the drums go too (007 → 7), and the sliders follow the new lengths
    if (activeOp === 'fractions') {
      const cleaned = Object.fromEntries(FRAC_PARTS.map(k => [k, cleanNumber(fracParts[k])])) as FractionParts;
      problem.setFracParts(cleaned);
      problem.setFracCounts({ n1: cleaned.n1.digits.length, d1: cleaned.d1.digits.length, n2: cleaned.n2.digits.length, d2: cleaned.d2.digits.length });
    }
    if (activeOp === 'division' && numberValue(b) === 0) {
      x.setStatus('We can’t divide by zero. Change N2 first.');
      return;
    }
    // (it. 641, Julian) Slope & Lines, Read graph: every Explain to Me reads a new line, drawn at random from the list of
    // the Bigger numbers setting (small or big; never the same line twice in a row). Draw line keeps the m and b set on
    // the drums
    if (activeOp === 'lines' && problem.lineMode === 'read') problem.regenerate(problem.digitCounts.lines.n1, problem.digitCounts.lines.n2, problem.numberTypes.lines);
    // The active board runs its own explanation (see operations/registry)
    x.begin();
  };

  // (Julian) phone: a digit or a drum grown to be turned: the three buttons are off meanwhile (see setGrown)
  const grownLock = useGrownLock();
  const boardHold = useBoardHold();
  const explainLabel = isAnimating ? 'Processing...' : ready ? 'Explain to Me' : 'Coming soon';
  const actions = (wide: boolean, row = false) => (
    <ActionButtons
      wide={wide}
      col={wide && !wideCard && !row}
      label={explainLabel}
      busy={isAnimating}
      explainDisabled={isAnimating || !ready || !!blocked}
      title={blocked ?? undefined}
      onExplain={startAnimation}
      onNew={() => problem.regenerate(problem.digitCounts[activeOp].n1, problem.digitCounts[activeOp].n2, problem.numberTypes[activeOp])}
      // (it. 960) a board held after "Done!" (Volume): Stop is on and gives the board back at rest
      stopOn={boardHold}
      onStop={() => { if (!isAnimating && boardHold) { setBoardHold(false); x.resetResult(); } else x.stopComputation(); }}
      locked={grownLock}
      newLabel={activeOp === 'probability' ? 'New Question' : 'New Numbers'}
      player={isAnimating && !framed ? <PauseNav header compact col={wide && !wideCard && !row} isAnimating={isAnimating} seeking={x.seeking} paused={x.paused} onTogglePause={x.togglePause} canPrev={x.canPrev} canNext={x.canNext} onPrev={x.prevStep} onNext={x.nextStep} />
        // (it. 453) the tour shows them here, as they are while it runs (they do nothing then)
        : tourPlayer && !framed ? <PauseNav header compact col={wide && !wideCard && !row} isAnimating seeking={false} paused={false} onTogglePause={() => {}} canPrev canNext onPrev={() => {}} onNext={() => {}} /> : undefined}
    />
  );

  const board = activeConfig.board?.({
    num1,
    num2,
    run: x.boardRun,
    onStatus: x.announce,
    onDone: x.finish,
    signs: problem.signMode !== 'natural',
    renderSign: (which, sign) => <SignButton which={which} sign={sign} disabled={isAnimating} onToggle={problem.toggleSign} hidden={problem.signMode === 'natural'} />,
    onCycleDigit: problem.cycleDigit,
    hoverEdit: !isAnimating,
    availableWidth: Math.max(0, boardViewW - 16),
    smoothFit,
    availableHeight: viewHeight,
    stepsExtra,
    leftRoom,
    // centred on the page when closed only if the open window pushed the digits (see toggleSteps)
    stepsClosed: !stepsUi.open && closedCentred,
    onNaturalWidth,
    pageMidX,
    boardKey: x.boardKey,
    divisionMethod: problem.divisionMethod,
    divisionResult: problem.effectiveDivisionResult,
    fraction: fracParts,
    fracOp: problem.fracOp,
    lineMode: problem.lineMode,
    onLineMode: problem.chooseLineMode,
    readSlope: problem.readSlope,
    bigNumbers: problem.bigNumbers,
    onBigNumbers: problem.chooseBigNumbers,
    fracSlopes: problem.fracSlopes,
    onFracSlopes: problem.chooseFracSlopes,
    stepDelay,
    setStepDelay,
    onCycleFractionDigit: problem.cycleFractionDigit,
  }) ?? (
    // (it. 367) an operation without its board yet (Probability): what it has instead — its Lessons
    <div className="flex flex-col items-center gap-3 py-16 px-4 text-center">
      <p className="text-[1.05rem] text-zinc-300">Explain to Me for <b style={{ color: activeConfig.color }}>{activeConfig.label}</b> is coming soon.</p>
      <button type="button" className="mxk mxk-push mxk-lp" onClick={() => changeMode('lessons')}><KeyIcon n="book" />Open the Lessons</button>
    </div>
  );

  // The digit-count drums, drawn on the board next to each number (see OperandDrum)
  const drums: DigitDrumsValue = activeOp === 'fractions'
    ? { value: k => problem.fracCounts[k], max: FRACTION_MAX_DIGITS, set: problem.handleFracCountChange, disabled: isAnimating, label: k => FRACTION_LABELS[k], parts: ['n1', 'd1', 'n2', 'd2'] }
    : { value: k => (activeOp === 'lines' ? numberValue(k === 'n1' ? problem.num1 : problem.num2) : problem.digitCounts[activeOp][k === 'n1' || k === 'd1' ? 'n1' : 'n2']), max: 12, ...(activeOp === 'lines' ? { range: (k: FracPart) => problem.LINE_RANGE[k === 'n1' ? 'n1' : 'n2'], extraW: 5, swipe: true, grow: 1.17 } : {}), set: (k, v) => (activeOp === 'lines' ? problem.setLineValue(k === 'n1' ? 'n1' : 'n2', v) : problem.handleDigitCountChange(k === 'n1' || k === 'd1' ? 'n1' : 'n2', v)), disabled: isAnimating, label: k => (activeOp === 'lines' ? (k === 'n1' ? 'm' : 'b') : `${k.toUpperCase()} Digits`), parts: activeOp === 'lines' && problem.lineMode === 'read' ? [] : ['n1', 'n2'] };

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
          <div ref={panelRef} data-panel data-op-now={activeOp} data-framed={framed || undefined} data-entering={entering ? (enterFirst ? 'first' : '') : undefined} className={`${PHONE_TEST_FIT(framed, 'max-md:portrait:h-dvh max-md:portrait:overflow-hidden')} ${testCover ? 'max-md:h-dvh max-md:overflow-hidden' : ''} relative min-h-dvh desk:min-h-0 desk:h-[calc(100dvh-1.25rem)] flex flex-col gap-3 2xl:gap-0 explorer-panel-bg border-zinc-800 border rounded-2xl phone:overflow-clip p-3 sm:p-5 md:p-6 lg:p-8 md:pr-2.5 lg:pr-2.5 desk:pt-[0.625rem]! land:pt-3! phone:pb-0! backdrop-blur-xl shadow-2xl`}>
            {/* 3D title (same for every operation): metallic light-to-shade gradient on the letters, an extruded
                edge built from stacked 1px shadows that get darker downwards, and a soft cast shadow. Raised 5px */}
            {/* Header. The operation tabs always keep the same look (one row, full names) at the top right.
                From lg up: title, control band and tabs on one row while they fit (`bandInline`, measured above).
                Otherwise (narrower desktop, tablet, phone): title and tabs here, and the control band in the controls column.
                (Julian, it. 278) tablet / desktop: their tops in line, 0.625rem under the panel's top edge */}
            {/* (it. 953, Julian) the header above what scrolls under it: the board slid OVER the Explain to Me band (its tabs and
                boxes are layers of their own); now it goes under the band */}
            <div ref={headerRef} data-head-row className={`relative z-20 shrink-0 flex flex-wrap ${bandInline ? 'lg:flex-nowrap' : ''} items-center desk:items-start justify-between gap-x-4 gap-y-3`}>
            <Title slotRef={titleSlotRef} titleRef={titleRef} label={activeConfig.label} color={activeConfig.color} beside={general && tour ? undefined : <GradePath label={activeConfig.label} color={activeConfig.color} />} index={OPERATIONS.indexOf(activeConfig)} under={<div data-mode-row data-enter="l" className="flex flex-wrap items-center gap-(--k-gap) w-max max-md:max-w-[calc(100vw-0.75rem)]"><ModeToggle mode={mode} onChange={changeMode} disabled={isAnimating || tour} />{/* (it. 1075: the keys' one distance, --k-gap; it was 13px, 23 on Slope & Lines) */}{!framed && <span className="flex"><HowToUseButton onClick={() => setTour(true)} disabled={isAnimating || tour || general} /></span>}</div>} />
            {tests.some(([h]) => h.pending) && (() => {
              // (the unfinished test's own operation: Continue goes there)
              const [pt, pop] = tests.find(([h]) => h.pending)!;
              return <ResumeTestDialog key={pop} t={pt} onContinue={() => { if (activeOp !== pop) problem.selectOp(pop); if (mode !== 'testing') goMode('testing'); setResumeNow(true); }} />;
            })()}
            {/* (it. 492) Probabilities' own test, when no other one is offered */}
            {!tests.some(([h]) => h.pending) && <ProbResumeDialog onContinue={() => { probResume.want = true; setProbKey(k => k + 1); if (activeOp !== 'probability') problem.selectOp('probability'); if (mode !== 'testing') goMode('testing'); }} />}
            {learnLeaveTo && isAnimating && (
              <TestDialog id="leave-learning" title={`Leave the ${activeConfig.label} learning session?`} oneLine onClose={() => setLearnLeaveTo(null)}
                ok={() => { const to = learnLeaveTo; setLearnLeaveTo(null); setGoAfterStop(to); x.stopComputation(); }} okLabel="Yes" closeLabel="No">
                <p className="mt-3 text-center text-[0.95rem] leading-relaxed text-zinc-300">The <b className="text-[#66ffff]">{activeConfig.label}</b> explanation will stop and you go to <b className="text-white">{OPERATIONS.find(o => o.id === learnLeaveTo)?.label}</b>. You can explain it again anytime.</p>
              </TestDialog>
            )}
            {leaveAsk && <LeaveTestDialog t={test} demo={probShow} count={probLive ? { answered: probRun.answered, total: 10 } : undefined} toLabel={leaveTo ? OPERATIONS.find(o => o.id === leaveTo)?.label : undefined} fromLabel={activeConfig.label}
              onStay={() => { setLeaveAsk(false); setLeaveTo(null); setLeaveToTesting(false); setLeaveMode('learning'); }}
              toTesting={leaveToTesting}
              onLeave={() => { const to = leaveTo, back = leaveToTesting, where = leaveMode; setLeaveAsk(false); setLeaveTo(null); setLeaveToTesting(false); setLeaveMode('learning'); if (probLive) discardProbUnfinished(); else if (probShow) { /* Show me how goes with the frame */ } else if (test.demo) test.endDemo(); else test.cancel(); if (back) return; if (to) { problem.selectOp(to); return; } goMode(where); }} />}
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
            <span ref={tourKeyRef} className={`absolute right-0 top-0.5 ${general && tour ? 'z-[36]' : 'z-10'} flex items-center gap-3 phone:gap-2`}><span className="contents desk:hidden"><RoadmapButton here={activeConfig.label} color={activeConfig.color} hidden={general && tour} /></span><UserBadge /><LogoutButton />{!framed && <TakeTourButton compact touring={general && tour} onClick={takeTour} disabled={isAnimating || tour || general} />}</span>
            <OperationTabs navRef={tabsRef} none={general && tour} all={general && tour} lead={<span className="flex items-center gap-4"><span className="contents desk:hidden"><RoadmapButton here={activeConfig.label} color={activeConfig.color} hidden={general && tour} /></span><UserBadge /><LogoutButton />{!framed && <TakeTourButton touring={general && tour} onClick={takeTour} disabled={isAnimating || tour || general} />}</span>} activeOp={activeOp} color={activeConfig.color} isAnimating={isAnimating} bandInline={bandInline} onSelect={lessonsOn ? fromLessons : framed ? fromTest : fromLearning} dim={framed} askWhileBusy={!framed && !tour} />
            </div>
            {/* Middle area. Desk (tall enough) and lg up: the board on the left keeps its full height and the steps window
                sits on the right. Otherwise: the board on top and the steps window under it, full width */}
            {/* (desk: room for the learning / testing switch hanging under the title, 20px under it, and as much again under
                the switch: everything below moves down by that much, Julian) (it. 434, Julian: no unused space above the board)
                only when the band isn't on the title's row: with it there the header is already as tall as the switch */}
            <div className={`flex flex-col gap-3 flex-1 desk:min-h-0 ${bandInline || rows ? '' : 'desk:lg:mt-[2.875rem]'} ${wideCard && !bandInline ? 'desk:lg:mt-0!' : ''} desk:lg:flex-row desk:lg:gap-0.5 ${PHONE_TEST_FIT(framed, 'max-md:portrait:min-h-0')}`}>
            <div className={`relative flex flex-col ${rows ? '' : wideCard ? 'desk:flex-col! desk:gap-2 md:flex-row' : 'md:flex-row'} flex-1 min-w-0 min-h-0`} style={wideCard || rows ? undefined : colBottom && !framed ? { minHeight: colBottom } : undefined}>
              {rows ? (
                <ControlsRows boxRef={colRef} problem={problem} isAnimating={isAnimating} stepDelay={stepDelay} setStepDelay={setStepDelay}
                  actions={actions(!desk, true)} back={!isAnimating && !tour && !general} fold={isAnimating && !tour && !desk && activeOp !== 'lines'}
                  aside={activeOp === 'multiplication' && desk ? <TimesTable disabled={isAnimating || tour} panelRef={panelRef} /> : null}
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
                under={!framed && activeOp === 'multiplication' && desk ? <TimesTable disabled={isAnimating || tour} panelRef={panelRef} /> : null}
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
            <div ref={viewRef} data-enter="f" style={{ ...(rows ? { marginTop: exTop } : {}), translate: nudge ? `${nudge}px 0` : undefined, transition: `translate ${SLIDE_MS}ms cubic-bezier(0.45, 0, 0.25, 1)` }} className={`steps-scroll relative flex-1 min-w-0 min-h-0 overflow-auto flex ${rows ? `md:-ml-[0.875rem] lg:-ml-[1.375rem] ${TAGGED.has(activeOp) ? 'md:pl-[4.125rem]!' : ''} ${activeOp === 'multiplication' ? 'desk:pr-[14.625rem]' : ''} ${wideCard ? 'desk:pb-4' : ''} phone:-mr-[0.1875rem] phone:-ml-[0.3125rem] phone:pl-[0.3125rem] phone:pb-[3.5rem] land:-ml-[0.875rem]! side:max-md:-ml-[0.625rem]! ${cardAside ? '' : 'side:max-md:pl-[0.625rem]!'} ${TAGGED.has(activeOp) ? '' : cardAside ? 'side:pl-[20rem]! side:max-md:pl-[18.5rem]! side:max-md:has-[[data-say-wand]]:pl-[20.75rem]!' /* (it. 1074) the balloon's room, beside the card */ : 'land:pl-0!'} max-md:landscape:min-h-fit max-md:landscape:overflow-visible` : `${wideCard ? `desk:pb-[4.6rem]! desk:pl-[5.75rem]! ${bandInline ? '' : 'desk:mt-0!'}` : ''} md:pl-60 ${activeOp === 'probability' ? 'md:-mt-[0.5625rem]' : activeOp === 'fractions' ? 'md:-mt-[0.8125rem]' : 'md:-mt-[1.4375rem]'} land:pl-[23.5rem]! max-md:-ml-[0.125rem] max-md:pl-[0.125rem] phone:portrait:-ml-[0.3125rem]! phone:portrait:pl-[0.3125rem]! sm:max-md:-ml-[0.625rem] sm:max-md:pl-[0.625rem] max-md:landscape:min-h-fit max-md:landscape:pb-5 max-md:landscape:overflow-visible ${framed ? 'max-md:landscape:pb-0! overflow-hidden! max-md:-mr-3 sm:max-md:-mr-5' : 'phone:pb-[3.5rem]!'}`}`}>
              {/* (Julian) the explanation balloon: what each step does, in a few easy words, under the digits */}
              {(!framed || (tour && lessonsOn)) && <ExplainBalloon viewRef={viewRef} steps={tour ? undefined : x.steps} />}
              {tour && (!framed || lessonsOn) && <Suspense fallback={null}><HowToUseTour key={lessonsOn ? 'tour-lessons' : general ? 'tour-general' : 'tour-learning'} lessons={lessonsOn} general={general && !lessonsOn} panelRef={panelRef} problemRef={problemRef} stepDelay={stepDelay} setStepDelay={setStepDelay} explain={{ start: startAnimation, stop: () => x.resetResult() }} onEnd={endTour} /></Suspense>}
              {/* The active operation's board (see operations/registry). Multiplication and division sit in a padded frame and
                  start near the top of the panel, just below the title, at the same height for every operation */}
              {framed ? (
                // (Julian) no explanation window while testing — not on the right, not at the bottom: what is right or wrong
                // is explained going through the answers at the end
                lessonsOn ? <TestWindow key={`frame-lessons-${activeOp}`} enter={frameEnter} label={activeConfig.label} color={activeConfig.color} labels={OP_LABELS} content={lessonsContent} onBack={backFromFrame} backLabel={ls.open !== null ? 'Back to Lessons' : 'Back to Learning'} kind="Lessons"
                  extra={<div className="flex items-center gap-(--k-gap)">{/* (it. 839) the list: Export PDF · All N lessons */}{ls.open === null && <Suspense fallback={null}><LessonsExportButton op={activeOp} opLabel={OPERATIONS.find(o => o.id === activeOp)?.label ?? ''} /></Suspense>}{(activeOp === 'addition' || activeOp === 'subtraction' || activeOp === 'multiplication' || activeOp === 'division' || activeOp === 'fractions' || activeOp === 'probability') && <><LessonsResetButton ls={ls} op={activeOp} opLabel={OPERATIONS.find(o => o.id === activeOp)?.label ?? ''} /><HowToUseButton onClick={() => { ls.close(); setTour(true); }} disabled={tour} /></>}</div>} />
                : <TestWindow key={`frame-test-${activeOp}`} landFull enter={frameEnter} label={activeConfig.label} color={activeConfig.color} labels={OP_LABELS} content={testContent} cover={testCover} onBack={backFromFrame} backLabel={inTest ? 'Back to Testing' : 'Back to Learning'} />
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
              {!framed && testLeaving && (
                <TestWindow label={activeConfig.label} color={activeConfig.color} labels={OP_LABELS} content={leftFrom === 'lessons' ? lessonsContent : testContent} kind={leftFrom === 'lessons' ? 'Lessons' : 'Test'} leaving onLeft={() => setTestLeaving(false)} />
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
              createPortal(<div className={`fixed right-3 ${tour ? 'bottom-[4.5rem]' : !isAnimating && (x.canPrev || x.canNext) ? 'bottom-[4rem]' : 'bottom-[3.25rem]'} z-[42] transition-[bottom] duration-500`}><TimesTable compact disabled={isAnimating || tour} panelRef={panelRef} /></div>, document.body)
            )}
            {!framed && <PlayerBar left={cardAside} top={activeOp === 'lines'} show={!tour && !isAnimating && (x.canPrev || x.canNext)} lift={tour} isAnimating={isAnimating} seeking={x.seeking} paused={x.paused} onTogglePause={x.togglePause} canPrev={x.canPrev} canNext={x.canNext} onPrev={x.prevStep} onNext={x.nextStep} />}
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
