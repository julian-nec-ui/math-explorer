"use client";

// (refactor step E9, moved from MathExplorer.tsx as it was) The board on the page: its keys (Explain to Me, New Numbers, Stop), the board itself with all it is given, the digit-count drums
import { KeyIcon } from '../ui/KeyIcon';
import { useGrownLock, FRAC_PARTS, cleanNumber, numberValue, type DigitDrumsValue, type FracPart, type FractionParts, type MathOp } from '../math/shared';
import { setBoardHold, useBoardHold } from './boardHold';
import { ActionButtons } from './ActionButtons';
import { FRACTION_LABELS, FRACTION_MAX_DIGITS } from './problem';
import { PauseNav } from './ControlsColumn';
import { SignButton } from './SignButton';
import { type Mode } from './ModeToggle';
import type { useExplanation } from './useExplanation';
import type { Problem } from './useProblem';
import type { OperationConfig } from '../operations/registry';
import type { NumberData } from '../math/types';

export type PageBoardIn = {
  isAnimating: boolean;
  ready: boolean;
  blocked: string | null;
  num1: NumberData;
  num2: NumberData;
  problem: Problem;
  activeOp: MathOp;
  fracParts: FractionParts;
  x: ReturnType<typeof useExplanation>;
  wideCard: boolean;
  framed: boolean;
  tourPlayer: boolean;
  activeConfig: OperationConfig;
  boardViewW: number;
  smoothFit: boolean;
  viewHeight: number;
  stepsExtra: number;
  leftRoom: number;
  stepsUi: { open: boolean; w: number | null; h: number | null; };
  closedCentred: boolean;
  onNaturalWidth: (w: number) => void;
  pageMidX: number | undefined;
  stepDelay: number;
  setStepDelay: (v: number) => void;
  changeMode: (m: Mode) => void;
};

export function usePageBoard({ isAnimating, ready, blocked, num1, num2, problem, activeOp, fracParts, x, wideCard, framed, tourPlayer, activeConfig, boardViewW, smoothFit, viewHeight, stepsExtra, leftRoom, stepsUi, closedCentred, onNaturalWidth, pageMidX, stepDelay, setStepDelay, changeMode }: PageBoardIn) {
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
  return { actions, startAnimation, drums, board };
}
