// The operations the app offers, grouped in categories. Each operation is drawn by its own board component; the page
// (MathExplorer) only knows this list. To add an operation, write its board and add a line here; to move one to
// another category, change its `category`.

import { lazy, type ReactElement } from 'react';
import type { BoardProps, FracPart, FractionParts, MathOp, NumberData } from '../math/shared';
import { hasZeroDenominator, type FracOp } from './fractions/model';
// (the three first operations stay in the page itself: the page opens on them, and multiplication / division are
// measured by their frame as they mount — exactly as before)
import AddSubBoard from './basic/AddSubBoard';
import MultiplicationBoard from './basic/MultiplicationBoard';
import DivisionBoard, { type DivisionMethod, type DivisionResult } from './basic/DivisionBoard';
import { numberValue } from '../math/shared';

// (refactor, it. 954) each board is fetched only when its topic is opened (the page starts with less to read); once
// the page is idle they are all fetched anyway (preloadBoards), so switching topics doesn't wait
const B = {
  ProbabilityBoard: () => import('./probability/ProbabilityBoard'),
  LinesBoard: () => import('./lines/LinesBoard'),
  PlaceValueBoard: () => import('./placevalue/PlaceValueBoard'),
  MoneyTimeBoard: () => import('./moneytime/MoneyTimeBoard'),
  EqualFractionsBoard: () => import('./grade4/EqualFractionsBoard'),
  TenthsBoard: () => import('./grade4/TenthsBoard'),
  RatiosBoard: () => import('./grade6/RatiosBoard'),
  ProportionsBoard: () => import('./grade7/ProportionsBoard'),
  PythagorasBoard: () => import('./grade8/PythagorasBoard'),
  FunctionsBoard: () => import('./grade8/FunctionsBoard'),
  EquationsBoard: () => import('./grade8/EquationsBoard'),
  SystemsBoard: () => import('./grade8/SystemsBoard'),
  VolumeBoard: () => import('./grade8/VolumeBoard'),
  AreasBoard: () => import('./grade8/AreasBoard'),
  IntervalsBoard: () => import('./grade8/IntervalsBoard'),
  UnionBoard: () => import('./grade8/UnionBoard'),
  InequalBoard: () => import('./grade8/InequalBoard'),
  RadicalsBoard: () => import('./grade8/RadicalsBoard'),
  QuadraticBoard: () => import('./grade8/QuadraticBoard'),
  AlgFracBoard: () => import('./grade8/AlgFracBoard'),
  FactoringBoard: () => import('./grade8/FactoringBoard'),
  FormulasBoard: () => import('./grade8/FormulasBoard'),
  LikeTermsBoard: () => import('./grade8/LikeTermsBoard'),
  ShapesBoard: () => import('./grade6/ShapesBoard'),
  WavesBoard: () => import('./grade11/WavesBoard'),
  TwoStepBoard: () => import('./grade7/TwoStepBoard'),
  TwoIneqBoard: () => import('./grade7/TwoIneqBoard'),
  SimplifyBoard: () => import('./grade7/SimplifyBoard'),
  CirclesBoard: () => import('./grade7/CirclesBoard'),
  BoxesBoard: () => import('./grade6/BoxesBoard'),
  PrismsBoard: () => import('./grade7/PrismsBoard'),
  PercentsBoard: () => import('./grade6/PercentsBoard'),
  ChangeBoard: () => import('./grade7/ChangeBoard'),
  NumberLineBoard: () => import('./grade6/NumberLineBoard'),
  PlaneBoard: () => import('./grade6/PlaneBoard'),
  AnglesBoard: () => import('./grade7/AnglesBoard'),
  ParallelsBoard: () => import('./grade8/ParallelsBoard'),
  ScaleBoard: () => import('./grade7/ScaleBoard'),
  MovesBoard: () => import('./grade8/MovesBoard'),
  PowersBoard: () => import('./grade6/PowersBoard'),
  ScientificBoard: () => import('./grade8/ScientificBoard'),
  DataBoard: () => import('./grade6/DataBoard'),
  SamplesBoard: () => import('./grade7/SamplesBoard'),
  ScatterBoard: () => import('./grade8/ScatterBoard'),
  FactorsBoard: () => import('./grade6/FactorsBoard'),
  OneStepBoard: () => import('./grade6/OneStepBoard'),
  FractionBoard: () => import('./fractions/FractionBoard'),
};
const ProbabilityBoard = lazy(B.ProbabilityBoard);
const LinesBoard = lazy(B.LinesBoard);
const PlaceValueBoard = lazy(B.PlaceValueBoard);
const MoneyTimeBoard = lazy(B.MoneyTimeBoard);
const EqualFractionsBoard = lazy(B.EqualFractionsBoard);
const TenthsBoard = lazy(B.TenthsBoard);
const RatiosBoard = lazy(B.RatiosBoard);
const ProportionsBoard = lazy(B.ProportionsBoard);
const PythagorasBoard = lazy(B.PythagorasBoard);
const FunctionsBoard = lazy(B.FunctionsBoard);
const EquationsBoard = lazy(B.EquationsBoard);
const SystemsBoard = lazy(B.SystemsBoard);
const VolumeBoard = lazy(B.VolumeBoard);
const AreasBoard = lazy(B.AreasBoard);
const IntervalsBoard = lazy(B.IntervalsBoard);
const UnionBoard = lazy(B.UnionBoard);
const InequalBoard = lazy(B.InequalBoard);
const RadicalsBoard = lazy(B.RadicalsBoard);
const QuadraticBoard = lazy(B.QuadraticBoard);
const AlgFracBoard = lazy(B.AlgFracBoard);
const FactoringBoard = lazy(B.FactoringBoard);
const FormulasBoard = lazy(B.FormulasBoard);
const LikeTermsBoard = lazy(B.LikeTermsBoard);
const ShapesBoard = lazy(B.ShapesBoard);
const WavesBoard = lazy(B.WavesBoard);
const TwoStepBoard = lazy(B.TwoStepBoard);
const TwoIneqBoard = lazy(B.TwoIneqBoard);
const SimplifyBoard = lazy(B.SimplifyBoard);
const CirclesBoard = lazy(B.CirclesBoard);
const BoxesBoard = lazy(B.BoxesBoard);
const PrismsBoard = lazy(B.PrismsBoard);
const PercentsBoard = lazy(B.PercentsBoard);
const ChangeBoard = lazy(B.ChangeBoard);
const NumberLineBoard = lazy(B.NumberLineBoard);
const PlaneBoard = lazy(B.PlaneBoard);
const AnglesBoard = lazy(B.AnglesBoard);
const ParallelsBoard = lazy(B.ParallelsBoard);
const ScaleBoard = lazy(B.ScaleBoard);
const MovesBoard = lazy(B.MovesBoard);
const PowersBoard = lazy(B.PowersBoard);
const ScientificBoard = lazy(B.ScientificBoard);
const DataBoard = lazy(B.DataBoard);
const SamplesBoard = lazy(B.SamplesBoard);
const ScatterBoard = lazy(B.ScatterBoard);
const FactorsBoard = lazy(B.FactorsBoard);
const OneStepBoard = lazy(B.OneStepBoard);
const FractionBoard = lazy(B.FractionBoard);
export const preloadBoards = (): void => { Object.values(B).forEach(f => { void f(); }); };
// (the topic the page opens on: its board fetched at once, before the page draws — so it shows as soon as before)
const OP_BOARD: Record<string, keyof typeof B> = { fractions: 'FractionBoard', probability: 'ProbabilityBoard', lines: 'LinesBoard', placevalue: 'PlaceValueBoard', moneytime: 'MoneyTimeBoard', equalfrac: 'EqualFractionsBoard', tenths: 'TenthsBoard', ratios: 'RatiosBoard', proportions: 'ProportionsBoard', pythagoras: 'PythagorasBoard', functions: 'FunctionsBoard', equations: 'EquationsBoard', systems: 'SystemsBoard', volume: 'VolumeBoard', areas: 'AreasBoard', intervals: 'IntervalsBoard', unions: 'UnionBoard', inequal: 'InequalBoard', radicals: 'RadicalsBoard', quadratic: 'QuadraticBoard', algfrac: 'AlgFracBoard', factoring: 'FactoringBoard', formulas: 'FormulasBoard', liketerms: 'LikeTermsBoard', shapes: 'ShapesBoard', waves: 'WavesBoard', twostep: 'TwoStepBoard', twoineq: 'TwoIneqBoard', simplify: 'SimplifyBoard', circles: 'CirclesBoard', boxes: 'BoxesBoard', prisms: 'PrismsBoard', percents: 'PercentsBoard', pchange: 'ChangeBoard', numline: 'NumberLineBoard', plane: 'PlaneBoard', angles: 'AnglesBoard', parallels: 'ParallelsBoard', scaledraw: 'ScaleBoard', moves: 'MovesBoard', powers: 'PowersBoard', scinot: 'ScientificBoard', data: 'DataBoard', samples: 'SamplesBoard', scatter: 'ScatterBoard', gcflcm: 'FactorsBoard', onestep: 'OneStepBoard' };
export const preloadBoard = (op: string | null | undefined): void => { const k = op ? OP_BOARD[op] : undefined; if (k) void B[k](); };
if (typeof window !== 'undefined') {
  try { preloadBoard(new URLSearchParams(window.location.search).get('op') ?? window.sessionStorage.getItem('mx-grade-op')); } catch { /* storage unavailable */ }
}

export type CategoryId = 'basic' | 'fractions' | 'probability' | 'algebra';

// What the page gives every board: the common board props, plus the key that clears it (a new key remounts it) and
// the page's options that some boards use
export interface BoardContext extends BoardProps {
  boardKey: number;
  divisionMethod: DivisionMethod;
  divisionResult: DivisionResult;
  // Fractions: the two numerators and denominators, and turning one of their digits
  fraction: FractionParts;
  fracOp: FracOp;
  // (it. 626) Slope & Lines: draw the line, or read it off a graph — and changing that
  lineMode: 'draw' | 'read';
  onLineMode: (m: 'draw' | 'read') => void;
  // (it. 632) Read graph's slope as rise / run
  readSlope: [number, number];
  // (it. 633) Read graph's Bigger numbers switch
  bigNumbers: boolean;
  onBigNumbers: (on: boolean) => void;
  // (it. 699) Read graph's Decimal switch (fraction slopes)
  fracSlopes: boolean;
  onFracSlopes: (on: boolean) => void;
  // (it. 629) the step delay — Slope & Lines draws its own drum on a phone / tablet
  stepDelay: number;
  setStepDelay: (v: number) => void;
  onCycleFractionDigit: (part: FracPart, index: number, direction: 1 | -1) => void;
}

export interface OperationConfig {
  id: MathOp;
  label: string;
  // (it. 627, Julian) the tab's name on a phone / tablet (below lg), where seven full names don't fit
  short?: string;
  icon: string;
  color: string; // the tab's colour (also the title's)
  // (Julian, it. 270) the active tab's edge, when not its colour
  tabEdge?: string;
  category: CategoryId;
  // Draws the operation's board; an operation without one isn't ready yet (its tab shows "Soon")
  board?: (ctx: BoardContext) => ReactElement;
  // Drawn inside the page's padded frame (multiplication, division); addition/subtraction lay themselves out
  framed?: boolean;
  // When the numbers can't be explained (e.g. a fraction with the denominator 0): the reason, and the page disables
  // Explain to Me and Redo until the numbers change. Everything that can fix it (digits, signs, New Numbers) stays on
  blocked?: (c: { num1: NumberData; num2: NumberData; fraction: FractionParts; fracOp?: FracOp }) => string | null;
}

const props = (c: BoardContext): BoardProps => ({
  num1: c.num1,
  num2: c.num2,
  run: c.run,
  onStatus: c.onStatus,
  onDone: c.onDone,
  renderSign: c.renderSign,
  signs: c.signs,
  onCycleDigit: c.onCycleDigit,
  hoverEdit: c.hoverEdit,
  availableWidth: c.availableWidth,
  stepsExtra: c.stepsExtra,
  leftRoom: c.leftRoom,
  stepsClosed: c.stepsClosed,
  pageMidX: c.pageMidX,
  availableHeight: c.availableHeight,
  smoothFit: c.smoothFit,
  onNaturalWidth: c.onNaturalWidth,
});

export const OPERATIONS: OperationConfig[] = [
  { id: 'addition', label: 'Addition', short: 'Add.', icon: '+', color: '#00cccc', category: 'basic',
    board: c => <AddSubBoard key={`addition-${c.boardKey}`} op="addition" {...props(c)} /> },
  { id: 'subtraction', label: 'Subtraction', short: 'Subtr.', icon: '-', color: '#ff0066', category: 'basic',
    board: c => <AddSubBoard key={`subtraction-${c.boardKey}`} op="subtraction" {...props(c)} /> },
  { id: 'multiplication', label: 'Multiplication', short: 'Mult.', icon: '×', color: '#009900', category: 'basic', framed: true,
    board: c => <MultiplicationBoard key={`multiplication-${c.boardKey}`} {...props(c)} /> },
  // The division board is also remounted when the decimal method changes
  { id: 'division', label: 'Division', short: 'Div.', icon: '÷', color: '#5feded', category: 'basic', framed: true,
    board: c => <DivisionBoard key={`division-${c.divisionMethod}-${c.divisionResult}-${c.boardKey}`} {...props(c)} method={c.divisionMethod} result={c.divisionResult} /> },
  { id: 'fractions', label: 'Fractions', short: 'Fract.', icon: '/', color: '#ff3300', category: 'fractions', framed: true,
    board: c => <FractionBoard key={`fractions-${c.fracOp}-${c.boardKey}`} {...props(c)} fraction={c.fraction} fracOp={c.fracOp} onCycleFractionDigit={c.onCycleFractionDigit} />,
    // (it. 472: ÷ by a fraction whose numerator is 0 — dividing by zero too)
    blocked: c => (hasZeroDenominator(c.fraction) ? 'We can’t divide by zero: change the denominator 0 first.' : c.fracOp === 'div' && c.fraction.n2.digits.length > 0 && numberValue(c.fraction.n2) === 0 ? 'We can’t divide by zero: the second fraction is 0. Change its numerator first.' : null) },
  // (it. 367–369, Julian: "un tab temporar" — grade 7 probability, US curriculum) its board: a problem worked out step
  // by step (its numbers from the page's N1 / N2)
  { id: 'probability', label: 'Probabilities', short: 'Prob.', icon: 'P', color: '#efef8f', category: 'probability', framed: true,
    board: c => <ProbabilityBoard key={`probability-${c.boardKey}`} {...props(c)} /> },
  // (it. 619, Julian) grade 7: y = mx + b — N1 is the slope m, N2 the start b (whole numbers, at most 2 digits)
  { id: 'lines', label: 'Slope & Lines', short: 'Lines', icon: 'y', color: '#a78bfa', category: 'algebra', framed: true,
    board: c => <LinesBoard key={`lines-${c.lineMode}-${c.boardKey}`} {...props(c)} mode={c.lineMode} onMode={c.onLineMode} readSlope={c.readSlope} big={c.bigNumbers} onBig={c.onBigNumbers} dec={c.fracSlopes} onDec={c.onFracSlopes} stepDelay={c.stepDelay} setStepDelay={c.setStepDelay} />,
    blocked: c => (numberValue(c.num1) === 0 ? 'A slope of 0 is a flat line: choose an m of 1 or more.' : null) },
  // (it. 822 — last, so the order of the others and the first tab stay as they were)
  // (it. 822, Julian) grade 1: Place value — tens and ones, a number from 10 to 99 (N1) built with cubes and bars of ten
  { id: 'placevalue', label: 'Place Value', short: 'Place', icon: '#', color: '#56b8e8', category: 'basic', framed: true,
    board: c => <PlaceValueBoard key={`placevalue-${c.boardKey}`} {...props(c)} /> },
  // (it. 830, Julian) grade 2: Money & Time — coins and a dollar, a clock with hands, a digital clock (its own switch)
  { id: 'moneytime', label: 'Money & Time', short: 'Money', icon: '$', color: '#e7c35a', category: 'basic', framed: true,
    board: c => <MoneyTimeBoard key={`moneytime-${c.boardKey}`} {...props(c)} /> },
  // (it. 902, Julian — mock-up, softer colours) grade 4: Equal Fractions (a/b = (a×k)/(b×k), bars cut into pieces) and
  // Tenths & Hundredths (a 10 × 10 square, a place chart, the number line)
  { id: 'equalfrac', label: 'Equal Fractions', short: 'Equal', icon: '=', color: '#ec683c', category: 'fractions', framed: true,
    board: c => <EqualFractionsBoard key={`equalfrac-${c.boardKey}`} {...props(c)} /> },
  { id: 'tenths', label: 'Tenths & Hundredths', short: 'Tenths', icon: '.', color: '#5fb3a6', category: 'basic', framed: true,
    board: c => <TenthsBoard key={`tenths-${c.boardKey}`} {...props(c)} /> },
  // (it. 910, Julian — mock-up "Ratios board") grade 6: Ratios — groups, a ratio table, a double number line
  { id: 'ratios', label: 'Ratios', short: 'Ratios', icon: ':', color: '#5c9dff', category: 'basic', framed: true,
    board: c => <RatiosBoard key={`ratios-${c.boardKey}`} {...props(c)} /> },
  // (it. 913, Julian — mock-up "Proportions board") grade 7: Proportions — a table, y ÷ x = k, a graph through 0, y = kx
  { id: 'proportions', label: 'Proportions', short: 'Prop.', icon: '∝', color: '#3cc4b4', category: 'algebra', framed: true,
    board: c => <ProportionsBoard key={`proportions-${c.boardKey}`} {...props(c)} /> },
  // (it. 943, Julian — mock-up "Pythagoras board") grade 8: Pythagoras — squares on the sides of a right triangle, a² + b² = c²
  { id: 'pythagoras', label: 'Pythagoras', short: 'Pyth.', icon: '△', color: '#ef7d6d', category: 'algebra', framed: true,
    board: c => <PythagorasBoard key={`pythagoras-${c.boardKey}`} {...props(c)} /> },
  // (it. 945–946, Julian — mock-ups "Functions board", "Equations board") grade 8: the function machine and its graph;
  // an equation as a balance
  { id: 'functions', label: 'Functions', short: 'Func.', icon: 'f', color: '#3cc4b4', category: 'algebra', framed: true,
    board: c => <FunctionsBoard key={`functions-${c.boardKey}`} {...props(c)} /> },
  { id: 'equations', label: 'Equations', short: 'Equ.', icon: 'x', color: '#a78bfa', category: 'algebra', framed: true,
    board: c => <EquationsBoard key={`equations-${c.boardKey}`} {...props(c)} /> },
  // (it. 949, Julian — mock-up "Systems of Equations board") grade 8: two lines, their crossing point; three ways to solve
  { id: 'systems', label: 'Systems of Equations', short: 'Syst.', icon: '∩', color: '#f472b6', category: 'algebra', framed: true,
    board: c => <SystemsBoard key={`systems-${c.boardKey}`} {...props(c)} /> },
  // (it. 950, Julian — mock-up "Volume board") grade 8: the volume of a cylinder, a cone (a third) and a sphere
  { id: 'volume', label: 'Volume', short: 'Vol.', icon: '⬡', color: '#38bdf8', category: 'algebra', framed: true,
    board: c => <VolumeBoard key={`volume-${c.boardKey}`} {...props(c)} /> },
  // (it. 1027) grade 8: the areas of the same solids, each opened flat
  { id: 'areas', label: 'Areas of Solids', short: 'Areas', icon: '▦', color: '#fbbf24', category: 'algebra', framed: true,
    board: c => <AreasBoard key={`areas-${c.boardKey}`} {...props(c)} /> },
  // (it. 1028) grade 8, Algebra: a piece of the number line, its ends in or out
  { id: 'intervals', label: 'Intervals', short: 'Int.', icon: '[ )', color: '#a78bfa', category: 'algebra', framed: true,
    board: c => <IntervalsBoard key={`intervals-${c.boardKey}`} {...props(c)} /> },
  // (it. 1029) two intervals on one line: what they share, and both together
  { id: 'unions', label: 'Union & Intersection', short: '∪ ∩', icon: '∪', color: '#4ade80', category: 'algebra', framed: true,
    board: c => <UnionBoard key={`unions-${c.boardKey}`} {...props(c)} /> },
  // (it. 1031) ax + b ≥ c on the balance, its answer on the line
  { id: 'inequal', label: 'Inequalities', short: 'Ineq.', icon: '≥', color: '#38bdf8', category: 'algebra', framed: true,
    board: c => <InequalBoard key={`inequal-${c.boardKey}`} {...props(c)} /> },
  // (it. 1068) square roots on squares of tiles
  { id: 'radicals', label: 'Square Roots', short: '√', icon: '√', color: '#7fb0b0', category: 'algebra', framed: true,
    board: c => <RadicalsBoard key={`radicals-${c.boardKey}`} {...props(c)} /> },
  // (it. 1064) quadratic equations on the curve
  { id: 'quadratic', label: 'Quadratic Equations', short: 'x²', icon: 'x²', color: '#facc15', category: 'algebra', framed: true,
    board: c => <QuadraticBoard key={`quadratic-${c.boardKey}`} {...props(c)} /> },
  // (it. 1063) algebraic fractions as chips that cancel
  { id: 'algfrac', label: 'Algebraic Fractions', short: 'a/b', icon: '/', color: '#f472b6', category: 'algebra', framed: true,
    board: c => <AlgFracBoard key={`algfrac-${c.boardKey}`} {...props(c)} /> },
  // (it. 1062) factoring: the pieces put together into one rectangle
  { id: 'factoring', label: 'Factoring', short: '( )', icon: '( )', color: '#4ade80', category: 'algebra', framed: true,
    board: c => <FactoringBoard key={`factoring-${c.boardKey}`} {...props(c)} /> },
  // (it. 1061) the short formulas as areas
  { id: 'formulas', label: 'Short Formulas', short: 'a²', icon: 'a²', color: '#60a5fa', category: 'algebra', framed: true,
    board: c => <FormulasBoard key={`formulas-${c.boardKey}`} {...props(c)} /> },
  // (it. 1060) like terms on algebra tiles
  { id: 'liketerms', label: 'Like Terms', short: '3x', icon: '3x', color: '#a78bfa', category: 'algebra', framed: true,
    board: c => <LikeTermsBoard key={`liketerms-${c.boardKey}`} {...props(c)} /> },
  // (it. 1144) grade 6: flat shapes, how far round and how much inside; grade 11: sine and cosine as waves
  { id: 'shapes', label: 'Flat Shapes', short: 'Shapes', icon: '▱', color: '#5fd0a5', category: 'algebra', framed: true,
    board: c => <ShapesBoard key={`shapes-${c.boardKey}`} {...props(c)} /> },
  { id: 'waves', label: 'Sine & Cosine', short: 'Waves', icon: '∿', color: '#c3a8ff', category: 'algebra', framed: true,
    board: c => <WavesBoard key={`waves-${c.boardKey}`} {...props(c)} /> },
  // (it. 1209) grade 7: ax + b = c, a(x + b) = c, below zero, fractions of x
  { id: 'twostep', label: 'Two-Step Equations', short: '2 steps', icon: 'x', color: '#a78bfa', category: 'algebra', framed: true,
    board: c => <TwoStepBoard key={`twostep-${c.boardKey}`} {...props(c)} /> },
  // (it. 1217) grade 7: ax + b > c, the balance that leans, the line, the sign that turns
  { id: 'twoineq', label: 'Two-Step Inequalities', short: '2 steps ≥', icon: '≥', color: '#fb7185', category: 'algebra', framed: true,
    board: c => <TwoIneqBoard key={`twoineq-${c.boardKey}`} {...props(c)} /> },
  // (it. 1218) grade 7: like terms, parentheses, back to parentheses, percents
  { id: 'simplify', label: 'Simplify Expressions', short: 'simplify', icon: '3x', color: '#60a5fa', category: 'algebra', framed: true,
    board: c => <SimplifyBoard key={`simplify-${c.boardKey}`} {...props(c)} /> },
  // (it. 1219) grade 7: radius and diameter, what π is, around it, inside it, back to r, half a circle
  { id: 'circles', label: 'Circles', short: 'circles', icon: '◯', color: '#e9a97c', category: 'algebra', framed: true,
    board: c => <CirclesBoard key={`circles-${c.boardKey}`} {...props(c)} /> },
  // (it. 1220) grade 6: boxes filled with cubes, halves too, opened into their nets, tents and pyramids; grade 7: every prism, two parts, unrolled, cut
  { id: 'boxes', label: 'Boxes', short: 'boxes', icon: '▣', color: '#9db4ee', category: 'algebra', framed: true,
    board: c => <BoxesBoard key={`boxes-${c.boardKey}`} {...props(c)} /> },
  { id: 'prisms', label: 'Prisms', short: 'prisms', icon: '◭', color: '#c5a5e4', category: 'algebra', framed: true,
    board: c => <PrismsBoard key={`prisms-${c.boardKey}`} {...props(c)} /> },
  // (it. 1222, 1223) grade 6: out of a hundred, a part, the percent, the whole, over 100%; grade 7: sales, tips and tax, how much more, interest, percent error
  { id: 'percents', label: 'Percents', short: 'percents', icon: '%', color: '#8fcfd0', category: 'algebra', framed: true,
    board: c => <PercentsBoard key={`percents-${c.boardKey}`} {...props(c)} /> },
  { id: 'pchange', label: 'Percent Change', short: 'percent change', icon: '%', color: '#a9cf98', category: 'algebra', framed: true,
    board: c => <ChangeBoard key={`pchange-${c.boardKey}`} {...props(c)} /> },
  // (it. 1224, 1225) grade 6: below zero, opposites, absolute value, in between; points, quadrants, mirrors, how far, rectangles
  { id: 'numline', label: 'Number Line', short: 'number line', icon: '↔', color: '#dba9b8', category: 'algebra', framed: true,
    board: c => <NumberLineBoard key={`numline-${c.boardKey}`} {...props(c)} /> },
  { id: 'plane', label: 'Coordinate Plane', short: 'coordinate plane', icon: '✛', color: '#b3a7e6', category: 'algebra', framed: true,
    board: c => <PlaneBoard key={`plane-${c.boardKey}`} {...props(c)} /> },
  // (it. 1226, 1227) grade 7: a turn, 90° and 180° together, across, an x, three sides; grade 8: two parallels and a line across, a triangle's angles, the same shape
  { id: 'angles', label: 'Angles', short: 'angles', icon: '∠', color: '#9fcfb4', category: 'algebra', framed: true,
    board: c => <AnglesBoard key={`angles-${c.boardKey}`} {...props(c)} /> },
  { id: 'parallels', label: 'Parallel Lines', short: 'parallel lines', icon: '∥', color: '#9db9e6', category: 'algebra', framed: true,
    board: c => <ParallelsBoard key={`parallels-${c.boardKey}`} {...props(c)} /> },
  // (it. 1228) grade 7: plans, maps, the scale factor, what an area does
  { id: 'scaledraw', label: 'Scale Drawings', short: 'scale drawings', icon: '⤢', color: '#d6c38f', category: 'algebra', framed: true,
    board: c => <ScaleBoard key={`scaledraw-${c.boardKey}`} {...props(c)} /> },
  // (it. 1229) grade 8: slide, mirror, turn, grow, on the plane
  { id: 'moves', label: 'Transformations', short: 'transformations', icon: '⟲', color: '#c7a9dd', category: 'algebra', framed: true,
    board: c => <MovesBoard key={`moves-${c.boardKey}`} {...props(c)} /> },
  // (it. 1230) grade 6: the same number again and again, squared, cubed, tens, what comes first
  { id: 'powers', label: 'Powers', short: 'powers', icon: 'x²', color: '#d9b48c', category: 'algebra', framed: true,
    board: c => <PowersBoard key={`powers-${c.boardKey}`} {...props(c)} /> },
  // (it. 1231) grade 8: exponents added, subtracted, below zero; very big and very small numbers
  { id: 'scinot', label: 'Scientific Notation', short: 'scientific notation', icon: '10ⁿ', color: '#93c6d0', category: 'algebra', framed: true,
    board: c => <ScientificBoard key={`scinot-${c.boardKey}`} {...props(c)} /> },
  // (it. 1234) grade 6: a dot for every answer, the middle, the mean, how far apart, box plot, histogram
  { id: 'data', label: 'Data', short: 'data', icon: '∴', color: '#9db8e8', category: 'algebra', framed: true,
    board: c => <DataBoard key={`data-${c.boardKey}`} {...props(c)} /> },
  // (it. 1235) grade 7: a sample, is it fair, an estimate for everyone, many samples, two groups
  { id: 'samples', label: 'Samples', short: 'samples', icon: '◔', color: '#8ecbb4', category: 'algebra', framed: true,
    board: c => <SamplesBoard key={`samples-${c.boardKey}`} {...props(c)} /> },
  // (it. 1236) grade 8: two numbers, one point; up or down, outliers, a line, a prediction, a two-way table
  { id: 'scatter', label: 'Scatter Plots', short: 'scatter plots', icon: '⋰', color: '#c3aee6', category: 'algebra', framed: true,
    board: c => <ScatterBoard key={`scatter-${c.boardKey}`} {...props(c)} /> },
  // (it. 1237) grade 6: factors, the greatest common one, the least common multiple, prime factors, a factor out of a sum
  { id: 'gcflcm', label: 'GCF & LCM', short: 'GCF and LCM', icon: '⋂', color: '#b9c58d', category: 'algebra', framed: true,
    board: c => <FactorsBoard key={`gcflcm-${c.boardKey}`} {...props(c)} /> },
  // (it. 1210) grade 6: x + b = c, ax = c, x ÷ q = c, and x > 4 on the line
  { id: 'onestep', label: 'One-Step Equations', short: '1 step', icon: 'x', color: '#7dd3fc', category: 'algebra', framed: true,
    board: c => <OneStepBoard key={`onestep-${c.boardKey}`} {...props(c)} /> },
];
