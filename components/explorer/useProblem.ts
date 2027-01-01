import { forgetDrawn } from '../draw/asked';
import { useEffect, useRef, useState } from 'react';
import { cleanNumber, computeNumber, type FracPart, type FractionParts, type MathOp, type NumberData, type NumberType } from '../math/shared';
import type { DivisionMethod, DivisionResult } from '../operations/basic/DivisionBoard';
import type { FracOp } from '../operations/fractions/model';
import { OPERATIONS } from '../operations/registry';
import { EMPTY, newFirstFraction, newFraction, type DigitCounts } from './problem';
import { useGrade } from '../roadmap/grades';

// The problem being explained: the operation, its numbers (and the fractions' parts), how many digits and decimals
// each has, integer / float, the division's options, and everything that changes them. Every change clears the
// explanation (`resetResult`); nothing changes while one runs (`isAnimating`)
// a random number of `count` digits that is not 0 (it. 488)
// (it. 632) Read graph's slopes (rise, run): under 45° as well as steep ones
// (it. 633, Julian) Bigger numbers off: from "x + 2" to "10x" (gentle ones too), b 1 … 30; on: 10x … 20x, b 20 … 40
// (it. 699, Julian) whole slopes only (easier to work out); the fractions — shown as 1/2, 1/4… — only with the Decimal
// switch on, a few examples of them
const READ_SLOPES: [number, number][] = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [8, 1], [10, 1]];
const READ_SLOPES_FRAC: [number, number][] = [[1, 4], [1, 3], [1, 2], [2, 3], [3, 4], [3, 2], [5, 2]];
const READ_SLOPES_BIG: [number, number][] = [[10, 1], [12, 1], [15, 1], [20, 1]];
const asNumber = (v: number): NumberData => ({ digits: String(v).split('').map(Number), decimalCount: 0, sign: 1 });
const noZero = (count: number, type: NumberType, decimals?: number): NumberData => {
  let x = computeNumber(count, type, { decimals });
  for (let i = 0; i < 50 && x.digits.every(d => d === 0); i++) x = computeNumber(count, type, { decimals });
  return x;
};
export type SignMode = 'natural' | 'integer';
// a number's size, its decimals counted (for comparing two numbers)
const magnitude = (n: NumberData): number => Number(n.digits.join('') || '0') / 10 ** (n.decimalCount || 0);

export function useProblem({ isAnimating, resetResult }: { isAnimating: boolean; resetResult: (keepBoard?: boolean) => void }) {
  const [digitCounts, setDigitCounts] = useState<Record<MathOp, DigitCounts>>({
    // Every number starts with 1 digit (Julian); the drums go up to 12
    addition: { n1: 1, n2: 1 }, subtraction: { n1: 1, n2: 1 }, multiplication: { n1: 1, n2: 1 }, division: { n1: 1, n2: 1 }, fractions: { n1: 1, n2: 1 }, probability: { n1: 1, n2: 1 }, placevalue: { n1: 2, n2: 1 }, equalfrac: { n1: 3, n2: 1 }, tenths: { n1: 2, n2: 1 }, ratios: { n1: 2, n2: 1 }, proportions: { n1: 2, n2: 1 }, pythagoras: { n1: 1, n2: 1 }, functions: { n1: 1, n2: 1 }, equations: { n1: 1, n2: 1 }, systems: { n1: 3, n2: 1 }, volume: { n1: 3, n2: 1 }, areas: { n1: 3, n2: 1 }, intervals: { n1: 3, n2: 1 }, unions: { n1: 3, n2: 1 }, inequal: { n1: 3, n2: 1 }, radicals: { n1: 3, n2: 1 }, quadratic: { n1: 3, n2: 1 }, algfrac: { n1: 3, n2: 1 }, factoring: { n1: 3, n2: 1 }, formulas: { n1: 3, n2: 1 }, liketerms: { n1: 3, n2: 1 }, shapes: { n1: 3, n2: 1 }, waves: { n1: 3, n2: 1 }, twostep: { n1: 3, n2: 1 }, onestep: { n1: 3, n2: 1 }, twoineq: { n1: 3, n2: 1 }, simplify: { n1: 3, n2: 1 }, circles: { n1: 3, n2: 1 }, boxes: { n1: 3, n2: 1 }, prisms: { n1: 3, n2: 1 }, percents: { n1: 3, n2: 1 }, pchange: { n1: 3, n2: 1 }, numline: { n1: 3, n2: 1 }, plane: { n1: 3, n2: 1 }, angles: { n1: 3, n2: 1 }, parallels: { n1: 3, n2: 1 }, scaledraw: { n1: 3, n2: 1 }, moves: { n1: 3, n2: 1 }, powers: { n1: 3, n2: 1 }, scinot: { n1: 3, n2: 1 }, data: { n1: 3, n2: 1 }, samples: { n1: 3, n2: 1 }, scatter: { n1: 3, n2: 1 }, gcflcm: { n1: 3, n2: 1 }, moneytime: { n1: 4, n2: 1 }, lines: { n1: 1, n2: 1 },
  });
  // Decimal places chosen for each number when it's a float (0 to 4)
  const [decimalCounts, setDecimalCounts] = useState<Record<MathOp, DigitCounts>>({
    addition: { n1: 2, n2: 2 }, subtraction: { n1: 2, n2: 2 }, multiplication: { n1: 2, n2: 2 }, division: { n1: 2, n2: 2 }, fractions: { n1: 2, n2: 2 }, probability: { n1: 2, n2: 2 }, placevalue: { n1: 2, n2: 1 }, equalfrac: { n1: 3, n2: 1 }, tenths: { n1: 2, n2: 1 }, ratios: { n1: 2, n2: 1 }, proportions: { n1: 2, n2: 1 }, pythagoras: { n1: 1, n2: 1 }, functions: { n1: 1, n2: 1 }, equations: { n1: 1, n2: 1 }, systems: { n1: 3, n2: 1 }, volume: { n1: 3, n2: 1 }, areas: { n1: 3, n2: 1 }, intervals: { n1: 3, n2: 1 }, unions: { n1: 3, n2: 1 }, inequal: { n1: 3, n2: 1 }, radicals: { n1: 3, n2: 1 }, quadratic: { n1: 3, n2: 1 }, algfrac: { n1: 3, n2: 1 }, factoring: { n1: 3, n2: 1 }, formulas: { n1: 3, n2: 1 }, liketerms: { n1: 3, n2: 1 }, shapes: { n1: 3, n2: 1 }, waves: { n1: 3, n2: 1 }, twostep: { n1: 3, n2: 1 }, onestep: { n1: 3, n2: 1 }, twoineq: { n1: 3, n2: 1 }, simplify: { n1: 3, n2: 1 }, circles: { n1: 3, n2: 1 }, boxes: { n1: 3, n2: 1 }, prisms: { n1: 3, n2: 1 }, percents: { n1: 3, n2: 1 }, pchange: { n1: 3, n2: 1 }, numline: { n1: 3, n2: 1 }, plane: { n1: 3, n2: 1 }, angles: { n1: 3, n2: 1 }, parallels: { n1: 3, n2: 1 }, scaledraw: { n1: 3, n2: 1 }, moves: { n1: 3, n2: 1 }, powers: { n1: 3, n2: 1 }, scinot: { n1: 3, n2: 1 }, data: { n1: 3, n2: 1 }, samples: { n1: 3, n2: 1 }, scatter: { n1: 3, n2: 1 }, gcflcm: { n1: 3, n2: 1 }, moneytime: { n1: 4, n2: 1 }, lines: { n1: 2, n2: 2 },
  });
  const [numberTypes, setNumberTypes] = useState<Record<MathOp, NumberType>>({
    addition: 'integer', subtraction: 'integer', multiplication: 'integer', division: 'integer', fractions: 'integer', probability: 'integer', lines: 'integer', placevalue: 'integer', equalfrac: 'integer', tenths: 'integer', ratios: 'integer', proportions: 'integer', pythagoras: 'integer', functions: 'integer', equations: 'integer', systems: 'integer', volume: 'integer', areas: 'integer', intervals: 'integer', unions: 'integer', inequal: 'integer', radicals: 'integer', quadratic: 'integer', algfrac: 'integer', factoring: 'integer', formulas: 'integer', liketerms: 'integer', shapes: 'integer', waves: 'integer', twostep: 'integer', onestep: 'integer', twoineq: 'integer', simplify: 'integer', circles: 'integer', boxes: 'integer', prisms: 'integer', percents: 'integer', pchange: 'integer', numline: 'integer', plane: 'integer', angles: 'integer', parallels: 'integer', scaledraw: 'integer', moves: 'integer', powers: 'integer', scinot: 'integer', data: 'integer', samples: 'integer', scatter: 'integer', gcflcm: 'integer', moneytime: 'integer',
  });
  const [activeOp, setActiveOp] = useState<MathOp>('addition');
  // (it. 667, Julian) grade 3 on the Grades Roadmap: its Fractions are First fractions (newFirstFraction)
  const firstFractions = useGrade() === 3;
  // (Julian, it. 229) NATURAL | + / − — natural numbers (0, 1, 2…: both numbers always positive, and a subtraction's
  // first number at least as big as the second, so its result is never negative) or integers (signs can be changed with
  // the ± buttons, as before). Natural when the page opens
  const [signMode, setSignMode] = useState<SignMode>('natural');
  // (it. 674, Julian) the Grades Roadmap's Negative numbers (and grade 7's Fractions): new numbers get random signs —
  // at least one of them negative — so each example shows negative numbers (presetTopic)
  const randomSigns = useRef(false);
  const [num1, setNum1] = useState<NumberData>({ digits: [], decimalCount: 0, sign: 1 });
  const [num2, setNum2] = useState<NumberData>({ digits: [], decimalCount: 0, sign: 1 });
  // Fractions: the numerators and denominators (their signs are N1's and N2's)
  const [fracCounts, setFracCounts] = useState<Record<FracPart, number>>({ n1: 1, d1: 1, n2: 1, d2: 1 });
  const [fracParts, setFracParts] = useState<FractionParts>({ n1: EMPTY, d1: EMPTY, n2: EMPTY, d2: EMPTY });
  const [divisionMethod, setDivisionMethod] = useState<DivisionMethod>('classic');
  // Division: a result with a remainder or with decimals (at most 3); numbers with decimals always get decimals
  const [divisionResult, setDivisionResult] = useState<DivisionResult>('remainder');
  // (it. 472) Fractions: + / − (the signs), × or ÷
  const [fracOp, setFracOp] = useState<FracOp>('add');
  // (it. 626, Julian) Slope & Lines: draw the line from m and b, or read m and b off a graph
  const [lineMode, setLineMode] = useState<'draw' | 'read'>('draw');
  // (it. 632, Julian) Read graph: the slope as rise / run — gentle ones under 45° too (1/4 … 3/4), so a fraction
  const [readSlope, setReadSlope] = useState<[number, number]>([2, 1]);
  const lastSlope = useRef('');
  // (it. 633) Read graph's "Bigger numbers" switch
  const [bigNumbers, setBigNumbers] = useState(false);
  // (it. 699, Julian) Read graph's Decimal switch: fraction slopes (m = 1/2, 1/4 …)
  const [fracSlopes, setFracSlopes] = useState(false);
  const effectiveDivisionResult: DivisionResult = numberTypes.division === 'float' ? 'decimals' : divisionResult;

  useEffect(() => {
    const id = window.setTimeout(() => {
      // (it. 488, Julian) a number of one digit is never 0 (× 0 teaches nothing)
      setNum1(noZero(1, 'integer'));
      setNum2(noZero(1, 'integer'));
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  // (`keep`: the board stays mounted if it hasn't run, so it can animate the change — WHOLE | DECIMAL, decimal places)
  const regenerate = (n1: number, n2: number, type: NumberType, op: MathOp = activeOp, decs: DigitCounts = decimalCounts[op], keep = false, mode: 'draw' | 'read' = lineMode, big: boolean = bigNumbers, fr: boolean = fracSlopes) => {
    forgetDrawn(); // (the hand's own case, on the page's board, goes with the old numbers)
    // Floats get the decimal places chosen for each number. New numbers are never ones the operation can't explain
    // (its `blocked` in the registry, e.g. a fraction with the denominator 0): they are drawn again until they can be
    const blockedFor = OPERATIONS.find(o => o.id === op)?.blocked;
    let a: NumberData;
    let b: NumberData;
    let fraction: FractionParts;
    let tries = 0;
    do {
      a = computeNumber(n1, type, { decimals: decs.n1 });
      b = computeNumber(n2, type, { decimals: decs.n2 });
      // In division, the divisor can't be 0
      while (op === 'division' && b.digits.every(d => d === 0)) b = computeNumber(n2, type, { decimals: decs.n2 });
      // (it. 488, Julian) multiplication: a number of one digit, on top or below, is never 0
      if (op === 'multiplication') { if (n1 === 1) a = noZero(1, type, decs.n1); if (n2 === 1) b = noZero(1, type, decs.n2); }
      // (it. 495) division: a number of one digit to divide is never 0 either (0 ÷ 4 teaches nothing)
      if (op === 'division' && n1 === 1) a = noZero(1, type, decs.n1);
      // Fractions: new numerators and denominators too (N1 and N2 only give them their signs)
      fraction = op === 'fractions' ? (firstFractions ? newFirstFraction() : newFraction(fracCounts)) : fracParts;
    } while (blockedFor?.({ num1: a, num2: b, fraction }) && ++tries < 100);
    // (natural numbers: a subtraction's bigger number first — the drums follow if their digit counts swap)
    if (signMode === 'natural' && op === 'subtraction' && magnitude(a) < magnitude(b)) {
      [a, b] = [b, a];
      if (a.digits.length !== b.digits.length) setDigitCounts(prev => ({ ...prev, [op]: { n1: a.digits.length, n2: b.digits.length } }));
    }
    // (it. 620) Slope & Lines: a small slope and a start that leaves room for its steps (it. 726: see below)
    if (op === 'lines') {
      if (mode === 'read') {
        // (it. 632) a slope from the whole palette, never the same twice in a row; b leaves room for it
        // (a slope and a b from the list of the switch's setting, never the same line twice in a row)
        const list = fr ? READ_SLOPES_FRAC : big ? READ_SLOPES_BIG : READ_SLOPES;
        let pp = 1, qq = 1, bb = 1;
        for (let t = 0; t < 20; t++) {
          [pp, qq] = list[Math.floor(Math.random() * list.length)];
          bb = big ? 20 + Math.floor(Math.random() * 21) : 1 + Math.floor(Math.random() * 30);
          if (`${pp}/${qq}/${bb}` !== lastSlope.current) break;
        }
        lastSlope.current = `${pp}/${qq}/${bb}`;
        setReadSlope([pp, qq]);
        a = asNumber(pp); b = asNumber(bb);
      } else {
        // (it. 726, Julian) Draw line's own numbers are never extreme: slope 1 … 4 and b + 8·slope ≤ 40 (b at most 15, it. 730), so the
        // 4 steps and a point well past them (x = 6 … 8) fit on every screen — a desktop / tablet's axes stay at most
        // 0 … 40, a phone's 40 × 40 keeps its check point. Bigger ones only when chosen on the drums. Never the same twice
        let mm = 1, bb = 0;
        for (let t = 0; t < 20; t++) {
          mm = 1 + Math.floor(Math.random() * 4);
          bb = Math.floor(Math.random() * (Math.min(15, 40 - 8 * mm) + 1)); // (it. 730, Julian: b up to 15)
          if (`d${mm}/${bb}` !== lastSlope.current) break;
        }
        lastSlope.current = `d${mm}/${bb}`;
        a = asNumber(mm); b = asNumber(bb);
      }
    }
    // (it. 822, Julian) Place value, grade 1: a number from 10 to 99, never the same twice in a row (N2 unused)
    if (op === 'placevalue') {
      let v = 10;
      for (let t = 0; t < 20; t++) { v = 10 + Math.floor(Math.random() * 90); if (`pv${v}` !== lastSlope.current) break; }
      lastSlope.current = `pv${v}`;
      a = asNumber(v); b = asNumber(0);
    }
    // (it. 830, Julian) Money & Time, grade 2: N1 picks the amount (11¢ to $1.99) and the time (5 minutes, AM / PM) —
    // the board turns it into each; never the same twice in a row (N2 unused)
    if (op === 'moneytime') {
      let v = 1;
      for (let t = 0; t < 20; t++) { v = 1 + Math.floor(Math.random() * 9998); if (`mt${v}` !== lastSlope.current) break; }
      lastSlope.current = `mt${v}`;
      a = asNumber(v); b = asNumber(0);
    }
    // (it. 902, Julian) grade 4: Equal Fractions — N1 = a·100 + b·10 + k (a/b with b 2…6, k 2…5); Tenths & Hundredths —
    // N1 = the hundredths of a decimal 0.01…0.99. Never the same twice in a row (N2 unused)
    if (op === 'equalfrac' || op === 'tenths') {
      let v = 1;
      for (let t = 0; t < 20; t++) {
        if (op === 'tenths') v = 1 + Math.floor(Math.random() * 99);
        else { const bb = 2 + Math.floor(Math.random() * 5), kk = 2 + Math.floor(Math.random() * 4);
        // (it. 903: a fraction in its simplest form — 3/6 = ? starts from a fraction that is itself 1/2)
        let aa = 1 + Math.floor(Math.random() * (bb - 1));
        while ([2, 3].some(p => aa % p === 0 && bb % p === 0)) aa = 1 + Math.floor(Math.random() * (bb - 1)); v = aa * 100 + bb * 10 + kk; }
        if (`${op}${v}` !== lastSlope.current) break;
      }
      lastSlope.current = `${op}${v}`;
      a = asNumber(v); b = asNumber(0);
    }
    // (it. 910) Ratios, grade 6: N1 = a·10 + b (each 1 to 9, never a = b), never the same twice in a row
    if (op === 'ratios') {
      let v = 32;
      for (let t = 0; t < 20; t++) { const x = 1 + Math.floor(Math.random() * 9), y = 1 + Math.floor(Math.random() * 9); if (x === y) continue; v = x * 10 + y; if (`ra${v}` !== lastSlope.current) break; }
      lastSlope.current = `ra${v}`;
      a = asNumber(v); b = asNumber(0);
    }
    // (it. 913) Proportions, grade 7: N1 = k·10 + story (k 2 … 9; dollars a pound, miles an hour, pages a day)
    if (op === 'proportions') {
      let v = 30;
      for (let t = 0; t < 20; t++) { v = (2 + Math.floor(Math.random() * 8)) * 10 + Math.floor(Math.random() * 3); if (`pp${v}` !== lastSlope.current) break; }
      lastSlope.current = `pp${v}`;
      a = asNumber(v); b = asNumber(0);
    }
    // (it. 943) Pythagoras, grade 8: N1 = which right triangle (0 … 3), never the same twice in a row
    // (it. 945–946) Functions too: N1 = which rule (0 … 3)
    if (op === 'pythagoras' || op === 'functions') {
      let v = 0;
      for (let t = 0; t < 20; t++) { v = Math.floor(Math.random() * 4); if (`${op}${v}` !== lastSlope.current) break; }
      lastSlope.current = `${op}${v}`;
      a = asNumber(v); b = asNumber(0);
    }
    // (it. 949) Systems: N1 = a seed (1 … 999) — new random systems every time
    if (op === 'systems') {
      let v = 1;
      for (let t = 0; t < 20; t++) { v = 1 + Math.floor(Math.random() * 999); if (`sy${v}` !== lastSlope.current) break; }
      lastSlope.current = `sy${v}`;
      a = asNumber(v); b = asNumber(0);
    }
    // (it. 950) Volume: N1 = a seed (1 … 999) — new random shapes every time
    if (op === 'volume' || op === 'equations' || op === 'areas' || op === 'intervals' || op === 'unions' || op === 'inequal' || op === 'radicals' || op === 'quadratic' || op === 'algfrac' || op === 'factoring' || op === 'formulas' || op === 'liketerms' || op === 'shapes' || op === 'twostep' || op === 'onestep' || op === 'twoineq' || op === 'simplify' || op === 'circles' || op === 'boxes' || op === 'prisms' || op === 'percents' || op === 'pchange' || op === 'numline' || op === 'plane' || op === 'angles' || op === 'parallels' || op === 'scaledraw' || op === 'moves' || op === 'powers' || op === 'scinot' || op === 'data' || op === 'samples' || op === 'scatter' || op === 'gcflcm' || op === 'waves') {
      let v = 1;
      // (it. 1025: never the same kind — flat, tall, … — twice in a row: examplesOf)
      for (let t = 0; t < 40; t++) { v = 1 + Math.floor(Math.random() * 999); if (`vo${v % 4}` !== lastSlope.current) break; }
      lastSlope.current = `vo${v % 4}`;
      a = asNumber(v); b = asNumber(0);
    }
    if (randomSigns.current && op !== 'lines' && op !== 'probability' && op !== 'placevalue' && op !== 'moneytime' && op !== 'equalfrac' && op !== 'tenths' && op !== 'ratios' && op !== 'proportions' && op !== 'pythagoras' && op !== 'functions' && op !== 'equations' && op !== 'systems' && op !== 'volume' && op !== 'areas' && op !== 'intervals' && op !== 'unions' && op !== 'inequal' && op !== 'radicals' && op !== 'quadratic' && op !== 'algfrac' && op !== 'factoring' && op !== 'formulas' && op !== 'liketerms' && op !== 'shapes' && op !== 'twostep' && op !== 'onestep' && op !== 'twoineq' && op !== 'simplify' && op !== 'circles' && op !== 'boxes' && op !== 'prisms' && op !== 'percents' && op !== 'pchange' && op !== 'numline' && op !== 'plane' && op !== 'angles' && op !== 'parallels' && op !== 'scaledraw' && op !== 'moves' && op !== 'powers' && op !== 'scinot' && op !== 'data' && op !== 'samples' && op !== 'scatter' && op !== 'gcflcm' && op !== 'waves') {
      let s1: 1 | -1 = Math.random() < 0.5 ? -1 : 1, s2: 1 | -1 = Math.random() < 0.5 ? -1 : 1;
      if (s1 === 1 && s2 === 1) { if (Math.random() < 0.5) s1 = -1; else s2 = -1; }
      a = { ...a, sign: s1 }; b = { ...b, sign: s2 };
    }
    setNum1(a);
    setNum2(b);
    if (op === 'fractions') setFracParts(fraction);
    resetResult(keep);
  };
  
  // (it. 620–621, Julian) Slope & Lines: m and b are set on their drums (m 1 … 40, b 0 … 40, it. 625)
  const LINE_RANGE: Record<'n1' | 'n2', [number, number]> = { n1: [1, 40], n2: [0, 40] };
  const setLineValue = (which: 'n1' | 'n2', v: number) => {
    if (isAnimating) return;
    const [lo, hi] = LINE_RANGE[which];
    (which === 'n1' ? setNum1 : setNum2)(asNumber(Math.max(lo, Math.min(hi, v))));
    resetResult();
  };

  const selectOp = (op: MathOp) => {
    if (isAnimating) return;
    setActiveOp(op);
    regenerate(digitCounts[op].n1, digitCounts[op].n2, numberTypes[op], op);
  };
  
  const handleDigitCountChange = (target: 'n1' | 'n2', val: number) => {
    if (isAnimating) return;
    const next = { ...digitCounts[activeOp], [target]: val };
    setDigitCounts(prev => ({ ...prev, [activeOp]: next }));
    // Fewer digits than decimals + 1: the decimals come down too (a float keeps one digit before the point)
    const decs = { ...decimalCounts[activeOp] };
    if (decs[target] > val - 1) {
      decs[target] = Math.max(0, val - 1);
      setDecimalCounts(prev => ({ ...prev, [activeOp]: decs }));
    }
    regenerate(next.n1, next.n2, numberTypes[activeOp], activeOp, decs);
  };
  
  // Fractions: a slider changed how many digits a numerator or denominator has (1 to 6); new ones are drawn for all four
  const handleFracCountChange = (part: FracPart, val: number) => {
    if (isAnimating) return;
    const next = { ...fracCounts, [part]: val };
    setFracCounts(next);
    setFracParts(newFraction(next));
    resetResult();
  };
  
  // The decimal places a float number gets: as chosen, but never more than its digits allow
  const effectiveDecimals = (which: 'n1' | 'n2') => Math.min(decimalCounts[activeOp][which], digitCounts[activeOp][which] - 1);
  // − / + next to "N1 decimals" and "N2 decimals" (0 to 4); more decimals than the digits allow adds digits
  const changeDecimals = (which: 'n1' | 'n2', delta: 1 | -1) => {
    if (isAnimating) return;
    const d = Math.max(0, Math.min(4, effectiveDecimals(which) + delta));
    const decs = { ...decimalCounts[activeOp], [which]: d };
    const digs = { ...digitCounts[activeOp] };
    if (digs[which] < d + 1) digs[which] = d + 1;
    setDecimalCounts(prev => ({ ...prev, [activeOp]: decs }));
    setDigitCounts(prev => ({ ...prev, [activeOp]: digs }));
    regenerate(digs.n1, digs.n2, numberTypes[activeOp], activeOp, decs, true);
  };
  
  // Removes leading zeros left by turning the digit drums, and syncs the sliders with the new lengths
  // (natural numbers: a subtraction turned by the drums into a smaller first number gets them swapped, bigger first)
  const cleanOperands = (): [NumberData, NumberData] => {
    let a = cleanNumber(num1);
    let b = cleanNumber(num2);
    if (signMode === 'natural' && activeOp === 'subtraction' && magnitude(a) < magnitude(b)) [a, b] = [b, a];
    setNum1(a);
    setNum2(b);
    setDigitCounts(prev => ({ ...prev, [activeOp]: { n1: a.digits.length, n2: b.digits.length } }));
    return [a, b];
  };
  
  const cycleDigit = (which: 'n1' | 'n2', index: number, direction: 1 | -1) => {
    // Digits are changed by hovering a digit and turning its steel drum, but not during a computation
    if (isAnimating || index < 0) return;
    const setter = which === 'n1' ? setNum1 : setNum2;
    setter(prev => {
      const digits = [...prev.digits];
      digits[index] = (digits[index] + direction + 10) % 10;
      return { ...prev, digits };
    });
    resetResult(true);
  };
  
  // Fractions: a digit of a numerator / denominator turned with its steel drum
  const cycleFractionDigit = (part: FracPart, index: number, direction: 1 | -1) => {
    if (isAnimating || index < 0) return;
    setFracParts(prev => {
      const digits = [...prev[part].digits];
      digits[index] = (digits[index] + direction + 10) % 10;
      return { ...prev, [part]: { ...prev[part], digits } };
    });
    resetResult(true);
  };
  
  const toggleSign = (which: 'n1' | 'n2') => {
    if (isAnimating) return;
    const setter = which === 'n1' ? setNum1 : setNum2;
    setter(prev => ({ ...prev, sign: prev.sign === 1 ? -1 : 1 }));
    resetResult(true); // the board stays mounted
  };

  // NATURAL | + / − (see signMode): natural turns both signs back to +, and draws new numbers so a subtraction's first
  // is the bigger one
  const chooseSignMode = (m: SignMode) => {
    if (isAnimating || m === signMode) return;
    setSignMode(m);
    if (m === 'natural') {
      setNum1(prev => ({ ...prev, sign: 1 }));
      setNum2(prev => ({ ...prev, sign: 1 }));
      if (activeOp === 'subtraction' && magnitude(num1) < magnitude(num2)) { const a = num1, b = num2; setNum1({ ...b, sign: 1 }); setNum2({ ...a, sign: 1 }); setDigitCounts(prev => ({ ...prev, subtraction: { n1: b.digits.length, n2: a.digits.length } })); }
    }
    resetResult(true);
  };
  // WHOLE / DECIMAL (was INTEGER / FLOAT)
  const chooseType = (t: NumberType) => {
    setNumberTypes(prev => ({ ...prev, [activeOp]: t }));
    // A float needs at least 2 digits (one before the point), so in division FLOAT raises 1-digit numbers to 2
    const c = digitCounts[activeOp];
    const next = t === 'float' && activeOp === 'division' ? { n1: Math.max(2, c.n1), n2: Math.max(2, c.n2) } : c;
    if (next !== c) setDigitCounts(prev => ({ ...prev, [activeOp]: next }));
    regenerate(next.n1, next.n2, t, activeOp, decimalCounts[activeOp], true);
  };
  // Division: the decimal method (CLASSIC / EQUAL DECIMALS) and the result (REMAINDER / DECIMALS)
  const chooseDivisionMethod = (m: DivisionMethod) => {
    if (m === divisionMethod) return;
    setDivisionMethod(m);
    resetResult();
  };
  const chooseDivisionResult = (r: DivisionResult) => {
    if (r === divisionResult) return;
    setDivisionResult(r);
    resetResult();
  };
  const chooseLineMode = (o: 'draw' | 'read') => {
    if (o === lineMode || isAnimating) return;
    setLineMode(o);
    // (it. 632) a new line for the mode: Read picks its slope from the whole palette (fractions too); Draw, whole numbers
    regenerate(digitCounts.lines.n1, digitCounts.lines.n2, numberTypes.lines, 'lines', decimalCounts.lines, false, o);
  };
  const chooseBigNumbers = (on: boolean) => {
    if (on === bigNumbers || isAnimating) return;
    setBigNumbers(on);
    regenerate(digitCounts.lines.n1, digitCounts.lines.n2, numberTypes.lines, 'lines', decimalCounts.lines, false, 'read', on);
  };
  const chooseFracSlopes = (on: boolean) => {
    if (on === fracSlopes || isAnimating) return;
    setFracSlopes(on);
    regenerate(digitCounts.lines.n1, digitCounts.lines.n2, numberTypes.lines, 'lines', decimalCounts.lines, false, 'read', bigNumbers, on);
  };
  const chooseFracOp = (o: FracOp) => {
    if (o === fracOp) return;
    setFracOp(o);
    resetResult();
  };

  // (How to use, it. 274) the tour really presses things: what was there before it, put back after it
  // (it. 293: the fractions and division's choices too — every operation has its tour)
  const snapshot = () => ({ digitCounts, decimalCounts, numberTypes, activeOp, signMode, num1, num2, fracCounts, fracParts, divisionMethod, divisionResult, fracOp, lineMode, bigNumbers, fracSlopes, readSlope });
  const restore = (st: ReturnType<typeof snapshot>) => {
    setDigitCounts(st.digitCounts); setDecimalCounts(st.decimalCounts); setNumberTypes(st.numberTypes);
    setActiveOp(st.activeOp); setSignMode(st.signMode); setNum1(st.num1); setNum2(st.num2);
    setFracCounts(st.fracCounts); setFracParts(st.fracParts); setDivisionMethod(st.divisionMethod); setDivisionResult(st.divisionResult); setFracOp(st.fracOp);
    setLineMode(st.lineMode); setBigNumbers(st.bigNumbers); setFracSlopes(st.fracSlopes ?? false); setReadSlope(st.readSlope);
    resetResult(true);
  };
  // (How to use, it. 293) a chosen example, so the explanation shows what is special in each operation (52 − 17 borrows,
  // 23 × 14 has two rows, 47 ÷ 3 leaves a remainder, 1/2 + 1/3 needs a common denominator): whole, natural numbers
  const setExample = (op: MathOp, a: number[], b: number[], frac?: FractionParts) => {
    const n = (d: number[]): NumberData => ({ digits: d, decimalCount: 0, sign: 1 });
    setActiveOp(op);
    setNumberTypes(prev => ({ ...prev, [op]: 'integer' }));
    setDecimalCounts(prev => ({ ...prev, [op]: { n1: 0, n2: 0 } }));
    setDigitCounts(prev => ({ ...prev, [op]: { n1: a.length, n2: b.length } }));
    setSignMode('natural');
    setNum1(n(a));
    setNum2(n(b));
    if (frac) { setFracParts(frac); setFracCounts({ n1: frac.n1.digits.length, d1: frac.d1.digits.length, n2: frac.n2.digits.length, d2: frac.d2.digits.length }); }
    if (op === 'division') { setDivisionMethod('classic'); setDivisionResult('remainder'); }
    // (it. 636) Slope & Lines' example is drawn (How to use)
    if (op === 'lines') setLineMode('draw');
    resetResult(true);
  };

  // (it. 674, Julian) a topic of the Grades Roadmap opens the app set up for its grade, as if the switches had been
  // pressed: whole numbers or decimals (with their digits and decimal places) for its operations, natural numbers or
  // signs (+ / −, with random signs in the examples), then the operation shown with a new example
  const presetTopic = (p: { ops: MathOp[]; op: MathOp; float?: boolean; digits?: DigitCounts; decimals?: DigitCounts; signs: boolean; randomSigns?: boolean }) => {
    randomSigns.current = !!p.randomSigns;
    const types = { ...numberTypes }, dc = { ...digitCounts }, dd = { ...decimalCounts };
    for (const o of p.ops) {
      if (p.float !== undefined) types[o] = p.float ? 'float' : 'integer';
      if (p.digits) dc[o] = p.digits;
      if (p.decimals) dd[o] = p.decimals;
    }
    setNumberTypes(types); setDigitCounts(dc); setDecimalCounts(dd);
    setSignMode(p.signs ? 'integer' : 'natural');
    setActiveOp(p.op);
    regenerate(dc[p.op].n1, dc[p.op].n2, types[p.op], p.op, dd[p.op]);
  };

  return {
    signMode, chooseSignMode, snapshot, restore, setExample, presetTopic,
    digitCounts, decimalCounts, numberTypes, activeOp, num1, num2, fracCounts, fracParts, setFracParts, setFracCounts,
    divisionMethod, divisionResult, effectiveDivisionResult, fracOp, chooseFracOp, lineMode, chooseLineMode, readSlope, bigNumbers, chooseBigNumbers, fracSlopes, chooseFracSlopes,
    regenerate, selectOp, handleDigitCountChange, setLineValue, LINE_RANGE, handleFracCountChange, effectiveDecimals, changeDecimals, cleanOperands,
    cycleDigit, cycleFractionDigit, toggleSign, chooseType, chooseDivisionMethod, chooseDivisionResult,
  };
}
export type Problem = ReturnType<typeof useProblem>;
