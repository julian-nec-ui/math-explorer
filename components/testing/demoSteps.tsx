"use client";

import { type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { Multiples, PrimeRows, primeFactors, primesNeeded } from './lessonPics';
import { carriesOf, carryBoxes, columnsOf, withoutCarry, decOf, answerText, fopOf, fracCalc, groupLabel, isMul2, mul2Widths, mulNoCarry, partialsOf, resultOf, smallFromBig, showNum, showOperand, type Question } from './additionModel';
import { AnswerRow, BORROW, CARRY, Frac, FracLine, Mul2Column, NO_CARRY, RIGHT, Signed, WRONG, gapsOf } from './testUi';
// ——— Show me how (Julian) ———
// An animated demo of the level picked: two additions (without carry, with carry) solved step by step on their own —
// the column being added lit, each digit written into its box, the carries into theirs, with decimals the 0s and the
// point — each step explained in a balloon under the operation, pointing at what it speaks of. It plays by itself;
// Pause / Play, Next (one step on), Close. At the end: Start test, Watch again, Close
export type DemoStep = { text: ReactNode; dur: number; target: 'band' | 'zero' | 'point' | 'check' | 'column' | 'pane'; pane?: Pane; focus?: string; band?: number; zeros: number; cells: string[]; carry: string[]; pop?: string[]; press?: boolean; wrong?: boolean; drop?: boolean; carryUp?: number; marks: string[]; err?: boolean; signedDone?: boolean;
  // (it. 484, Julian) multiplication: the times table beside the column shows c (top) × r (left) from this step on; `look`:
  // the step that says so ("Let's look in the multiplication table") — the answer is awaited there
  tt?: { c: number; r: number; look?: boolean } };
export const PLACES = ['units', 'tens', 'hundreds', 'thousands', 'ten thousands', 'hundred thousands', 'millions', 'ten millions', 'hundred millions', 'billions', 'ten billions', 'hundred billions', 'trillions'];
export const DECIMALS = ['tenths', 'hundredths', 'thousandths', 'ten-thousandths'];
export const placeName = (q: Question, k: number): string => { const p = k - decOf(q); return p >= 0 ? (PLACES[p] ?? 'next column') : (DECIMALS[-p - 1] ?? 'next column'); };
// the digit of a number of the question in column k (on the question's footing: a missing decimal is a 0 there), or
// null past its first digit
export const digitAt = (n: number, k: number): number | null => { const s = String(n); return k < s.length ? Number(s[s.length - 1 - k]) : null; };
// what the demo says the first time only, and where it shows a mistake (Julian): the first example with carry of the
// whole numbers and the first of the decimals — written without the carry, checked, wrong, why, then done right
export type DemoCtx = { first: boolean; firstCarry: boolean; firstFloat: boolean; firstGaps: boolean; mistake: boolean };
// (subtraction, it. 307) each column: its top digit t, bottom digit u (none: 0), the 1 it lent to the column on its
// right (`lent`), whether it borrows itself (`need`) and the digit it gives; `lead`: a 0 in front, not written
export type SubCol = { t: number; u: number | null; lent: number; need: boolean; d: number; lead: boolean };
export const subCols = (q: Question): SubCol[] => {
  const cols = columnsOf(q), b = carriesOf(q), len = Math.max(String(resultOf(q)).length, decOf(q) + 1);
  return Array.from({ length: cols }, (_, k) => {
    const t = digitAt(q.a, k) ?? 0, u = digitAt(q.b, k), lent = k > 0 ? b[k - 1] : 0, need = b[k] === 1;
    return { t, u, lent, need, d: (need ? t + 10 : t) - lent - (u ?? 0), lead: k >= len };
  });
};
// "12 − 7", "5 − 1 − 3" (the − 1: what it lent), "10 − 1 − 4"
export const subExpr = (c: SubCol): string => [c.need ? c.t + 10 : c.t, ...(c.lent ? [1] : []), ...(c.u !== null ? [c.u] : [])].join(' − ');
// Show me how for a subtraction (it. 307, Julian): as the addition's, with the borrows — when the top digit is too small,
// 1 is borrowed from the column on the left (a 1 in the red box over it) and the top digit gets 10 more; that column then
// has 1 less. The mistake shown: in a column with borrow, the smaller digit taken from the bigger one
export function demoStepsSub(q: Question, ctx: DemoCtx): DemoStep[] {
  const cols = columnsOf(q), gaps = gapsOf(q), boxes = carryBoxes(q), dec = decOf(q);
  const steps: DemoStep[] = [];
  let zeros = 0;
  let cells: string[] = Array.from({ length: cols }, () => '');
  let marks: string[] = Array.from({ length: cols }, () => '');
  const carry: string[] = Array.from({ length: boxes }, () => '');
  let err = false;
  const push = (x: Omit<DemoStep, 'zeros' | 'cells' | 'carry' | 'marks'>) => steps.push({ ...x, dur: Math.round(x.dur * 1.6) + 300, zeros, cells: [...cells], carry: [...carry], marks: [...marks], ...(err ? { err: true } : {}) });
  const A = showOperand(q, 'a'), B = showOperand(q, 'b'), R = showNum(q, resultOf(q));
  const cs = subCols(q);
  const over = (k: number) => (dec > 0 && k === dec - 1 ? <> — over the point</> : null);
  if (ctx.firstFloat) push({ target: 'column', dur: 3400, text: <>Now the same with <b>decimal numbers</b>: they are subtracted the same way, column by column — the points stay one under the other.</> });
  push({ target: 'column', dur: ctx.first || ctx.firstCarry ? 4200 : 2600, text: ctx.first
    ? <>Let&apos;s subtract <b>{A} − {B}</b>, column by column, starting from the right. This one has <b style={{ color: NO_CARRY }}>no borrow</b>: every top digit is big enough.</>
    : ctx.firstCarry
      ? <>Let&apos;s subtract <b>{A} − {B}</b>. This one <b>has borrow</b>: when the top digit is <b>smaller</b> than the one under it, borrow <b style={{ color: BORROW }}>1</b> from the column on the left — write it in the red box over that column — and the top digit gets <b>10 more</b>.</>
      : <>{groupLabel(q)}: let&apos;s subtract <b>{A} − {B}</b>.</> });
  if (gaps > 0) {
    const shorter = (q.da ?? 0) < (q.db ?? 0) ? A : B;
    push({ target: 'zero', dur: ctx.firstGaps ? 4600 : 2400, text: ctx.firstGaps
      ? <><b>{shorter}</b> has fewer decimals. Write <b>0</b> in the empty {gaps > 1 ? 'places' : 'place'}: it doesn&apos;t change the number, and both numbers get the same decimals, so the points line up.</>
      : <><b>{shorter}</b> has fewer decimals: <b>0</b> in the empty {gaps > 1 ? 'places' : 'place'}.</> });
    for (let k = gaps - 1; k >= 0; k--) { zeros++; push({ target: 'zero', dur: 1200, pop: [`z${k}`], text: <>Write <b>0</b>.</> }); }
  }
  if (ctx.firstFloat) push({ target: 'point', dur: 3800, text: <>The point of the answer is <b>already there</b>, right under the points of the numbers. You only write the digits.</> });
  if (ctx.mistake) {
    err = true;
    // (the mistake: in every column the smaller digit from the bigger one — no borrow; Check — wrong; then column by
    // column: where a borrow was needed (it goes into its box now, the digit mended, green), where a column that lent
    // was taken whole; at the end the answer is right)
    const wrong = String(smallFromBig(q.a, q.b));
    push({ target: 'column', dur: 3600, text: <>First, a <b>mistake</b> many make: when the top digit is smaller, taking the <b>smaller digit from the bigger one</b> instead of borrowing.</> });
    cells = cells.map((_, k) => (k < wrong.length && !(cs[k].lead && wrong[wrong.length - 1 - k] === '0') ? wrong[wrong.length - 1 - k] : ''));
    push({ target: 'column', dur: 2800, pop: cells.map((_, k) => `c${k}`), text: <>Like this: <b>{showNum(q, Number(wrong))}</b>.</> });
    push({ target: 'check', dur: 1800, press: true, text: <>Check…</> });
    marks = cells.map(v => (v ? 'wrong' : ''));
    push({ target: 'column', dur: 3600, wrong: true, text: <><b style={{ color: WRONG }}>✗ Wrong!</b> Let&apos;s find out <b>where</b> it went wrong, column by column, from the right.</> });
    cs.forEach((c, k) => {
      const name = placeName(q, k), was = cells[k], d = c.lead ? '' : String(c.d);
      if (c.need && k < boxes) {
        push({ target: 'band', band: k, dur: 4600, text: <>The <b>{name}</b>: {c.lent ? <>{c.t} − 1 (lent) </> : <>{c.t} </>}is <b>smaller</b> than {c.u ?? 0}! Taking {c.u ?? 0} − {c.t - c.lent < 0 ? 0 : c.t - c.lent} is <b style={{ color: WRONG }}>the mistake</b>. Borrow <b style={{ color: BORROW }}>1</b> from the {placeName(q, k + 1)}{over(k)}.</> });
        carry[k] = '1';
        push({ target: 'band', band: k, dur: 3600, carryUp: k, text: <>The <b>{name}</b> get 10 more: <b style={{ color: BORROW }}>{subExpr(c)} = {c.d}</b>.</> });
        cells[k] = d; marks[k] = d ? 'ok' : '';
        push({ target: 'band', band: k, dur: 3000, pop: [`c${k}`], text: <>So the {name} get <b style={{ color: RIGHT }}>{c.d}</b>{was && was !== d ? <>, not <b style={{ color: WRONG }}>{was}</b></> : null}.</> });
      } else if (c.lent) {
        cells[k] = d; marks[k] = d ? 'ok' : '';
        push({ target: 'band', band: k, dur: 4600, pop: [`c${k}`], text: <>The <b>{name}</b> <b style={{ color: BORROW }}>lent 1</b>, so they have 1 less: <b>{subExpr(c)} = {c.d}</b>{c.lead ? <> — a 0 in front is not written</> : was && was !== d ? <>, not <b style={{ color: WRONG }}>{was}</b></> : null}.</> });
      } else {
        marks[k] = d ? 'ok' : '';
        push({ target: 'band', band: k, dur: 3400, text: <>The <b>{name}</b>: {subExpr(c)} = {c.d}. The <b style={{ color: RIGHT }}>{c.d}</b> is right.</> });
      }
    });
    push({ target: 'column', dur: 4600, text: <>Now it&apos;s right: <b style={{ color: RIGHT }}>{R}</b>, not <b style={{ color: WRONG }}>{showNum(q, Number(wrong))}</b>. When the top digit is smaller, <b>borrow</b> — never turn the digits round.</> });
    marks = marks.map(() => '');
    push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> again.</> });
    push({ target: 'column', dur: 2600, text: <><b style={{ color: RIGHT }}>{A} − {B} = {R}</b> <b style={{ color: RIGHT }}>✓</b> Remember: <b>when the top digit is too small, borrow!</b></> });
    return steps;
  }
  cs.forEach((c, k) => {
    const name = placeName(q, k);
    const told = k < 3;
    const borrow = c.need && k < boxes;
    if (borrow) {
      push({ target: 'band', band: k, dur: told ? 3600 : 2600, text: <>The <b>{name}</b>: {c.lent ? <>{c.t} − 1 (lent to the {placeName(q, k - 1)}) </> : <>{c.t} </>}is <b>smaller</b> than {c.u ?? 0}. Borrow <b style={{ color: BORROW }}>1</b> from the {placeName(q, k + 1)}{over(k)}.</> });
      carry[k] = '1';
      push({ target: 'band', band: k, dur: told ? 3400 : 2400, carryUp: k, text: <>Now the {name} have 10 more: <b>{subExpr(c)} = {c.d}</b>.</> });
    } else if (c.lead) {
      // (a 0 in front: said in one step, not written)
      push({ target: 'band', band: k, dur: 3200, text: <>The <b>{name}</b>: <b>{subExpr(c)} = 0</b>{c.lent ? <> (it lent 1 to the {placeName(q, k - 1)})</> : null}. A <b>0</b> in front is <b>not written</b>.</> });
      return;
    } else if (told) {
      push({ target: 'band', band: k, dur: 3000, text: <>The <b>{name}</b>: <b>{subExpr(c)} = {c.d}</b>{c.lent ? <> (the − <b style={{ color: BORROW }}>1</b>: it lent 1 to the {placeName(q, k - 1)})</> : null}.</> });
    }
    if (c.lead) {
      push({ target: 'band', band: k, dur: 2600, text: <>A <b>0</b> in front is <b>not written</b>: the answer is <b>{R}</b>.</> });
      return;
    }
    cells[k] = String(c.d);
    push({ target: 'band', band: k, dur: told ? 2800 : 1700, pop: [`c${k}`], text: told || borrow
      ? <>Write <b>{c.d}</b> under the {name}{borrow || c.lent ? null : <>, <b style={{ color: NO_CARRY }}>no borrow</b></>}.</>
      : <>{c.lent ? <>The {name}, with the <b style={{ color: BORROW }}>1</b> they lent: </> : null}<b>{subExpr(c)} = {c.d}</b>: write <b>{c.d}</b>.</> });
  });
  push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ target: 'column', dur: 3000, text: <><b>{A} − {B} = {R}</b> <b style={{ color: RIGHT }}>✓</b> Well done! The result is <b style={{ color: RIGHT }}>correct</b>{q.carry ? <>, and every <b style={{ color: BORROW }}>borrow</b> was marked.</> : <> and there is <b style={{ color: NO_CARRY }}>no borrow</b>.</>}</> });
  return steps;
}
// ——— (it. 312, Julian) Show me how for multiplication, division and fractions ———
// Multiplication by one digit plays on the column, as addition (the band, the carries going up, the last one coming
// down). Multiplication by two digits, division and fractions play on their own board (`pane`): what is written so far,
// and the balloon's pointer under what a step speaks of (`focus`, a selector in the board)
export type Pane = { p1?: string[]; p2?: string[]; sum?: string[]; qd?: string[]; rem?: string; dd?: string[]; dz?: number; rows?: DivRow[]; work?: number; an?: string; ad?: string; asg?: string; wr?: ReactNode[] };
export type DivRow = { t: string; col: number; line?: number; minus?: boolean };
// (× 1 digit) the multiplication of column k: its digit × the second number, + the carry from the column before
export const mulCol = (q: Question, k: number): { x: number; p: number; c: number } => {
  let c = 0, p = 0, x = 0;
  for (let j = 0; j <= k; j++) { x = digitAt(q.a, j) ?? 0; p = x * q.b + c; if (j < k) c = Math.floor(p / 10); }
  return { x, p, c: k > 0 ? c : 0 };
};
export function demoStepsMul1(q: Question, ctx: DemoCtx): DemoStep[] {
  const cols = columnsOf(q), boxes = carryBoxes(q), y = q.b;
  const nCells = cols + (q.carry ? 1 : 0);
  const steps: DemoStep[] = [];
  let cells: string[] = Array.from({ length: nCells }, () => '');
  let marks: string[] = Array.from({ length: nCells }, () => '');
  const carry: string[] = Array.from({ length: boxes }, () => '');
  let err = false;
  const push = (x: Omit<DemoStep, 'zeros' | 'cells' | 'carry' | 'marks'>) => steps.push({ ...x, dur: Math.round(x.dur * 1.6) + 300, zeros: 0, cells: [...cells], carry: [...carry], marks: [...marks], ...(err ? { err: true } : {}) });
  const A = String(q.a), R = String(resultOf(q));
  push({ target: 'column', dur: ctx.first || ctx.firstCarry ? 4400 : 2600, text: ctx.first && !q.carry
    ? <>Let&apos;s multiply <b>{A} × {y}</b>: each digit of {A}, starting from the right, times <b>{y}</b>. This one has <b style={{ color: NO_CARRY }}>no carry</b>.</>
    : ctx.firstCarry
      ? <>Let&apos;s multiply <b>{A} × {y}</b>. This one <b>has carry</b>: when a column makes, say, <b>21</b>, write <b>1</b> and carry <b style={{ color: CARRY }}>2</b> into the green box over the next column — it is added <b>after</b> that column&apos;s multiplication.</>
      : <>{groupLabel(q)}: let&apos;s multiply <b>{A} × {y}</b>.</> });
  if (ctx.mistake) {
    err = true;
    const wrong = String(mulNoCarry(q.a, y));
    push({ target: 'column', dur: 3600, text: <>First, a <b>mistake</b> many make: multiplying each column, but <b>forgetting the carry</b>.</> });
    cells = cells.map((_, k) => wrong[wrong.length - 1 - k] ?? '');
    push({ target: 'column', dur: 2800, pop: cells.map((_, k) => `c${k}`), text: <>Like this: <b>{wrong}</b>.</> });
    push({ target: 'check', dur: 1800, press: true, text: <>Check…</> });
    marks = cells.map(v => (v ? 'wrong' : ''));
    push({ target: 'column', dur: 3600, wrong: true, text: <><b style={{ color: WRONG }}>✗ Wrong!</b> Let&apos;s find out <b>where</b> it went wrong, column by column, from the right.</> });
    for (let k = 0; k < cols; k++) {
      const { x, p, c } = mulCol(q, k), name = placeName(q, k), d = String(p % 10), was = cells[k], out = Math.floor(p / 10);
      if (c) {
        push({ target: 'band', band: k, dur: 4600, text: <>The <b>{name}</b>: here the carried <b>{c}</b> was <b style={{ color: WRONG }}>forgotten</b>! It isn&apos;t {x} × {y} = {x * y}, but <b style={{ color: CARRY }}>{x} × {y} + {c} = {p}</b>.</> });
        cells[k] = d; marks[k] = 'ok';
        push({ target: 'band', band: k, dur: 3000, pop: [`c${k}`], text: <>So the {name} get <b style={{ color: CARRY }}>{d}</b>{was !== d ? <>, not <b style={{ color: WRONG }}>{was}</b></> : null}.</> });
      } else {
        marks[k] = 'ok';
        push({ target: 'band', band: k, dur: 3400, text: <>The <b>{name}</b>: {x} × {y} = {p}. The <b style={{ color: CARRY }}>{d}</b> is right.</> });
      }
      if (out && k < boxes) {
        carry[k] = String(out);
        push({ target: 'band', band: k, dur: 4200, carryUp: k, text: k < cols - 1
          ? <><b>{p}</b>: write <b>{d}</b>, and carry <b style={{ color: CARRY }}>{out}</b> up to the {placeName(q, k + 1)}. <b>That</b> is what was forgotten.</>
          : <><b>{p}</b>: write <b>{d}</b>, and carry <b style={{ color: CARRY }}>{out}</b> — with nothing more to multiply, it comes down in front.</> });
      }
    }
    const last = mulCol(q, cols - 1), lc = Math.floor(last.p / 10);
    if (lc && q.carry) {
      cells[cols] = ''; marks[cols] = '';
      push({ target: 'band', band: cols, dur: 2800, drop: true, text: <>Nothing more to multiply: the last carry <b style={{ color: CARRY }}>comes down</b> into the answer, in front…</> });
      cells[cols] = String(lc); marks[cols] = 'ok';
      push({ target: 'band', band: cols, dur: 2200, text: <>…<b style={{ color: CARRY }}>{lc}</b>.</> });
    }
    push({ target: 'column', dur: 4600, text: <>Now it&apos;s right: <b style={{ color: CARRY }}>{R}</b>, not <b style={{ color: WRONG }}>{wrong}</b>. Every column after a carry came out <b>too small</b>.</> });
    marks = marks.map(() => '');
    push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> again.</> });
    push({ target: 'column', dur: 2600, text: <><b style={{ color: CARRY }}>{A} × {y} = {R}</b> <b style={{ color: CARRY }}>✓</b> Remember: <b>add the carry after you multiply!</b></> });
    return steps;
  }
  let looked = false;
  for (let k = 0; k < cols; k++) {
    const { x, p, c } = mulCol(q, k), name = placeName(q, k), d = p % 10, out = Math.floor(p / 10);
    const expr = `${x} × ${y}${c ? ` + ${c}` : ''}`;
    const up = out > 0 && k < boxes;
    // (it. 484) the product in the times table too: the first time a step of its own, then along with the words (a 0: none)
    const tt = x && y ? { c: y, r: x } : undefined;
    if (tt && !looked) {
      looked = true;
      push({ target: 'band', band: k, dur: 3400, tt: { ...tt, look: true }, text: <>Let&apos;s look in the <b>multiplication table</b>: {x} × {y}. The {y} on top, the {x} on the left — where the lines meet: <b>{x * y}</b>.</> });
    }
    if (k < 3) push({ target: 'band', band: k, dur: 3200, ...(tt ? { tt } : {}), text: <>The <b>{name}</b>: <b>{expr} = {p}</b>{c ? <> (first {x} × {y} = {x * y}, then + the carry <b style={{ color: CARRY }}>{c}</b>)</> : null}.</> });
    cells[k] = String(d);
    if (up) carry[k] = String(out);
    push({ target: 'band', band: k, dur: k < 3 ? 3200 : 1800, pop: [`c${k}`], ...(up ? { carryUp: k } : {}), ...(k >= 3 && tt ? { tt } : {}), text: k < 3
      ? (up ? <>Write <b>{d}</b> under the {name}, and carry <b style={{ color: CARRY }}>{out}</b> up to {k < cols - 1 ? <>the {placeName(q, k + 1)}</> : <>the box in front</>}.</> : <>Write <b>{d}</b> under the {name}, and there is <b style={{ color: NO_CARRY }}>no carry</b>.</>)
      : <><b>{expr} = {p}</b>: write <b>{d}</b>{up ? <>, carry <b style={{ color: CARRY }}>{out}</b></> : <>, <b style={{ color: NO_CARRY }}>no carry</b></>}.</> });
  }
  const last = mulCol(q, cols - 1), lc = Math.floor(last.p / 10);
  if (lc && q.carry) {
    push({ target: 'band', band: cols, dur: 2600, drop: true, text: <>Nothing more to multiply over here: the last carry <b>comes down</b> into the answer, in front…</> });
    cells[cols] = String(lc);
    push({ target: 'band', band: cols, dur: 2200, text: <>…and it is the first digit of the answer: <b>{lc}</b>.</> });
  }
  push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ target: 'column', dur: 3000, text: <><b>{A} × {y} = {R}</b> <b style={{ color: RIGHT }}>✓</b> Well done! The result is <b style={{ color: RIGHT }}>correct</b>{q.carry ? <>, and every <b style={{ color: CARRY }}>carry</b> was added.</> : <> and there is <b style={{ color: NO_CARRY }}>no carry</b>.</>}</> });
  return steps;
}
// the steps of a board (pane) — the step's own copy of the board
export const paneStep = (x: { text: ReactNode; dur: number; focus?: string; pop?: string[]; press?: boolean; tt?: DemoStep['tt'] }, pane: Pane): DemoStep => ({
  target: x.press ? 'check' : 'pane', text: x.text, dur: Math.round(x.dur * 1.6) + 300, focus: x.focus, pop: x.pop, press: x.press, ...(x.tt ? { tt: x.tt } : {}),
  zeros: 0, cells: [], carry: [], marks: [],
  pane: { ...pane, wr: pane.wr && [...pane.wr], p1: pane.p1 && [...pane.p1], p2: pane.p2 && [...pane.p2], sum: pane.sum && [...pane.sum], qd: pane.qd && [...pane.qd], dd: pane.dd && [...pane.dd], rows: pane.rows && pane.rows.map(r => ({ ...r })) },
});
// × 2 digits: the first row (× the units), the second (× the tens, its 0 first), then the two rows added
export function demoStepsMul2(q: Question, ctx: DemoCtx): DemoStep[] {
  const w = mul2Widths(q), u = q.b % 10, z = Math.floor(q.b / 10), A = String(q.a), B = String(q.b), la = A.length;
  const [P1, P2] = partialsOf(q), R = resultOf(q);
  const pane: Pane = { p1: Array(w.p1).fill(''), p2: Array(w.p2).fill(''), sum: Array(w.sum).fill('') };
  const steps: DemoStep[] = [];
  const push = (x: Parameters<typeof paneStep>[0]) => steps.push(paneStep(x, pane));
  const cell = (row: string, k: number) => `[data-demo-row="${row}"] [data-demo-cell="${k}"]`;
  push({ dur: ctx.first ? 4600 : 2800, focus: '[data-demo-row="p1"]', text: ctx.first
    ? <>Let&apos;s multiply <b>{A} × {B}</b>. With a 2-digit number we write <b>two rows</b>: first {A} × <b>{u}</b> (the units of {B}), then {A} × <b>{z}</b> tens — and then we <b>add</b> the two rows.</>
    : <>{groupLabel(q)}: let&apos;s multiply <b>{A} × {B}</b> — two rows, then add them.</> });
  let looked = false;
  const row = (key: 'p1' | 'p2', m: number, shift: number) => {
    let c = 0;
    for (let k = 0; k < la; k++) {
      const x = digitAt(q.a, k) ?? 0, p = x * m + c, d = p % 10;
      const expr = `${x} × ${m}${c ? ` + ${c}` : ''}`;
      c = Math.floor(p / 10);
      // (it. 484) the times table: the first product a step of its own, the others along with their words (a 0: none)
      const tt = x && m ? { c: m, r: x } : undefined;
      if (tt && !looked) {
        looked = true;
        push({ dur: 3400, focus: cell(key, k + shift), tt: { ...tt, look: true }, text: <>Let&apos;s look in the <b>multiplication table</b>: {x} × {m}. The {m} on top, the {x} on the left — where the lines meet: <b>{x * m}</b>.</> });
      }
      pane[key]![k + shift] = String(d);
      push({ dur: k < 2 ? 3400 : 2000, focus: cell(key, k + shift), pop: [`${key}-${k + shift}`], ...(tt ? { tt } : {}), text: <><b>{expr} = {p}</b>: write <b>{d}</b>{c ? <>, and keep <b style={{ color: CARRY }}>{c}</b> in mind for the next digit</> : null}.</> });
    }
    if (c) { pane[key]![la + shift] = String(c); push({ dur: 2600, focus: cell(key, la + shift), pop: [`${key}-${la + shift}`], text: <>Nothing more to multiply: the <b style={{ color: CARRY }}>{c}</b> kept in mind goes in front.</> }); }
  };
  push({ dur: 2600, focus: cell('p1', 0), text: <>First row: <b>{A} × {u}</b>, from the right.</> });
  row('p1', u, 0);
  push({ dur: 2400, focus: '[data-demo-row="p1"]', text: <>The first row is <b>{P1}</b>.</> });
  pane.p2![0] = '0';
  push({ dur: 4200, focus: cell('p2', 0), pop: ['p2-0'], text: <>Second row: <b>{A} × {z}</b>. The {z} is <b>{z} tens</b>, so first we write a <b>0</b> under the units — the row moves one place to the left.</> });
  row('p2', z, 1);
  push({ dur: 2600, focus: '[data-demo-row="p2"]', text: <>The second row is <b>{P2}</b> ({A} × {z * 10}).</> });
  push({ dur: 3000, focus: cell('sum', 0), text: <>Now <b>add the two rows</b>, column by column: <b>{P1} + {P2}</b>.</> });
  let c = 0;
  const len = String(R).length;
  for (let k = 0; k < len; k++) {
    const x = digitAt(P1, k) ?? 0, y = digitAt(P2, k) ?? 0, s = x + y + c, d = s % 10;
    const expr = `${x} + ${y}${c ? ' + 1' : ''}`;
    c = s >= 10 ? 1 : 0;
    pane.sum![k] = String(d);
    push({ dur: k < 2 ? 2800 : 1800, focus: cell('sum', k), pop: [`sum-${k}`], text: <><b>{expr} = {s}</b>: write <b>{d}</b>{c && k < len - 1 ? <>, carry <b style={{ color: CARRY }}>1</b></> : null}.</> });
  }
  push({ dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ dur: 3400, focus: '[data-demo-row="sum"]', text: <><b>{A} × {B} = {R}</b> <b style={{ color: RIGHT }}>✓</b> Well done! {P1} + {P2} = {R}.</> });
  return steps;
}
// Division: as at school — how many times the divisor fits, the multiplication written under, the subtraction, the next
// digit brought down; with DECIMALS the point and 0s brought down, up to 3 decimals; the check at the end
export function demoStepsDiv(q: Question, ctx: DemoCtx): DemoStep[] {
  const a = q.a, b = q.b, D = String(a).split('').map(Number), L = D.length;
  const qt = Math.floor(a / b), qLen = String(qt).length;
  const col = (i: number) => (i < L ? i : i + 1); // (the point takes a column)
  const pane: Pane = { qd: Array(qLen).fill(''), rem: '', dd: ['', '', ''], dz: 0, rows: [] };
  const steps: DemoStep[] = [];
  const push = (x: Parameters<typeof paneStep>[0]) => steps.push(paneStep(x, pane));
  const work = () => `[data-demo-work="${pane.rows!.length - 1}"]`;
  push({ dur: ctx.first ? 4600 : 2800, focus: '[data-demo-dividend]', text: ctx.first
    ? <>Let&apos;s divide <b>{a} : {b}</b>. We go <b>from the left</b>, digit by digit: how many times does <b>{b}</b> fit?</>
    : <>{groupLabel(q)}: let&apos;s divide <b>{a} : {b}</b>.</> });
  let i = 0, cur = D[0], qi = 0, started = false;
  while (cur < b && i < L - 1) {
    push({ dur: 3600, focus: '[data-demo-dividend]', text: <><b>{cur}</b> is smaller than {b}: it fits <b>0</b> times. Take the next digit too: <b>{cur * 10 + D[i + 1]}</b>.</> });
    i++; cur = cur * 10 + D[i];
  }
  let dec = 0; // decimals written
  for (;;) {
    const qd = Math.floor(cur / b), prod = qd * b, rem = cur - prod;
    const inDec = i >= L;
    if (qd === 0 && started) {
      if (inDec) pane.dd![dec++] = '0'; else pane.qd![qi++] = '0';
      push({ dur: 3400, focus: inDec ? `[data-demo-dd="${dec - 1}"]` : `[data-demo-qd="${qi - 1}"]`, pop: [inDec ? `dd-${dec - 1}` : `qd-${qi - 1}`], text: <><b>{cur}</b> is smaller than {b}: it fits <b>0</b> times — write <b>0</b> in the answer.</> });
    } else {
      started = true;
      if (inDec) pane.dd![dec++] = String(qd); else pane.qd![qi++] = String(qd);
      push({ dur: 4200, focus: inDec ? `[data-demo-dd="${dec - 1}"]` : `[data-demo-qd="${qi - 1}"]`, pop: [inDec ? `dd-${dec - 1}` : `qd-${qi - 1}`], text: <>How many times does <b>{b}</b> fit in <b>{cur}</b>? {b} × {qd} = {prod}{qd < 9 ? <>, and {b} × {qd + 1} = {(qd + 1) * b} is too much</> : null}. So <b>{qd}</b>.</> });
      pane.rows!.push({ t: String(prod), col: col(i), minus: true }, { t: '', col: col(i), line: Math.max(String(cur).length, String(prod).length) }, { t: String(rem), col: col(i) });
      push({ dur: 4200, focus: work(), text: <><b>{qd} × {b} = {prod}</b>: write it under {cur} and subtract: <b>{cur} − {prod} = {rem}</b>.</> });
    }
    const more = i + 1 < L;
    if (more) {
      i++; cur = rem * 10 + D[i];
      const last = pane.rows!.length ? pane.rows![pane.rows!.length - 1] : null;
      if (last && !last.line) { last.t = String(cur); last.col = col(i); } else pane.rows!.push({ t: String(cur), col: col(i) });
      push({ dur: 3400, focus: work(), text: <>Bring down the next digit, <b>{D[i]}</b>: now we have <b>{cur}</b>.</> });
      continue;
    }
    if (!q.dm) {
      pane.rem = rem ? String(rem) : '';
      push({ dur: 4200, focus: '[data-demo-rem]', pop: ['rem'], text: rem
        ? <>No more digits to bring down. <b>{rem}</b> is left over — smaller than {b} — so it is the <b style={{ color: '#ffb84d' }}>remainder</b>: write it after the <b style={{ color: '#ffb84d' }}>r</b>.</>
        : <>No more digits, and nothing is left over: the remainder is <b>0</b> — {a} : {b} = {qt} <b>exactly</b>, the r box stays empty.</> });
      break;
    }
    if (rem === 0 || dec >= 3) {
      push({ dur: 3400, focus: '[data-demo-answer]', text: rem === 0 ? <>Nothing is left over: the result is <b>exact</b>.</> : <>We stop after <b>3 decimals</b>.</> });
      break;
    }
    // (the point, then a 0 brought down)
    i++; cur = rem * 10; pane.dz = i - L + 1;
    const last = pane.rows!.length ? pane.rows![pane.rows!.length - 1] : null;
    if (last && !last.line) { last.t = String(cur); last.col = col(i); } else pane.rows!.push({ t: String(cur), col: col(i) });
    push({ dur: dec === 0 ? 5000 : 3200, focus: work(), text: dec === 0
      ? <>No more digits, but <b>{rem}</b> is left over. We go on <b>after the point</b>: the point goes in the answer, and we bring down a <b>0</b>: <b>{cur}</b>.</>
      : <>Bring down another <b>0</b>: <b>{cur}</b>.</> });
  }
  const ans = answerText(q, resultOf(q));
  push({ dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ dur: 4600, focus: '[data-demo-answer]', text: q.dm
    ? <><b>{a} : {b} = {ans}</b> <b style={{ color: RIGHT }}>✓</b> Well done!{dec >= 3 && (a * 1000) % b ? <> (It goes on forever — we keep 3 decimals.)</> : null}</>
    : <><b>{a} : {b} = {ans}</b> <b style={{ color: RIGHT }}>✓</b> Check it: <b>{qt} × {b}{a % b ? <> + {a % b}</> : null} = {a}</b>.</> });
  return steps;
}
// Fractions: the same denominator — only the numerators; else the common denominator (multiples), each fraction amplified,
// the numerators added / subtracted, then simplified when it can be
export function demoStepsFrac(q: Question, ctx: DemoCtx): DemoStep[] {
  const [n1, d1, n2, d2] = q.fr ?? [1, 2, 1, 4], fop = fopOf(q), fs = q.fs ?? [1, 1], sg = !!q.fs;
  const sym = { add: '+', sub: '−', mul: '×', div: ':' }[fop];
  const word = { add: 'add', sub: 'subtract', mul: 'multiply', div: 'divide' }[fop];
  const g0 = (x: number, y: number): number => (y ? g0(y, Math.abs(x) % y) : Math.abs(x));
  const [rn, rd] = fracCalc([n1, d1, n2, d2], fop, q.fs);
  const pane: Pane = { wr: [], an: '', ad: '', asg: '' };
  const steps: DemoStep[] = [];
  const push = (x: Parameters<typeof paneStep>[0]) => steps.push(paneStep(x, pane));
  const wk = () => `[data-demo-work="${pane.wr!.length - 1}"]`;
  const add = (r: ReactNode) => { pane.wr = [...pane.wr!, r]; };
  const F = (n: ReactNode, d: ReactNode, cls = '') => <Frac n={n} d={d} className={cls} />;
  const S = (s: number, f: ReactNode) => (sg ? <Signed s={s}>{f}</Signed> : f);
  const eq = <span className="text-cyan-400">=</span>;
  const opS = (t: string) => <span className="text-cyan-400">{t}</span>;
  const sgn = (x: number) => (x < 0 ? '−' : '+');
  const txt = (x: number) => (sg ? `(${sgn(x)}${Math.abs(x)})` : String(x));
  const one = (k: 0 | 1) => (sg ? `(${sgn(fs[k])}${k ? n2 : n1}/${k ? d2 : d1})` : `${k ? n2 : n1}/${k ? d2 : d1}`);
  push({ dur: ctx.first ? 3600 : 2800, focus: '[data-demo-fracs]', text: <>{ctx.first ? <>Let&apos;s</> : <>{groupLabel(q)}: let&apos;s</>} {word} <b>{one(0)} {sym} {one(1)}</b>.{sg && ctx.first ? <> Each fraction has its <b>sign</b>: <b style={{ color: '#6be83f' }}>+</b> or <b style={{ color: '#ff6b6b' }}>−</b>.</> : null}</> });
  // the answer's sign and size, written top then bottom
  const write = (n: number, d: number, top: ReactNode, bottom: ReactNode) => {
    pane.asg = sg && n < 0 ? '−' : sg ? '+' : '';
    pane.an = String(Math.abs(n));
    push({ dur: 2800, focus: '[data-demo-fa="n"]', pop: ['an'], text: top });
    pane.ad = String(d);
    push({ dur: 2600, focus: '[data-demo-fa="d"]', pop: ['ad'], text: bottom });
  };
  let N = 0, D = 1;
  if (fop === 'mul' || fop === 'div') {
    const tn = fop === 'mul' ? n2 : d2, td = fop === 'mul' ? d2 : n2; // (the second fraction, turned round for :)
    if (sg) {
      const neg = fs[0] * fs[1] < 0;
      push({ dur: 5000, focus: '[data-demo-fracs]', text: <><b>Signs first</b>: {sgn(fs[0])} and {sgn(fs[1])} — {neg ? <>different signs give <b style={{ color: '#ff6b6b' }}>−</b></> : <>the same signs give <b style={{ color: '#6be83f' }}>+</b></>}. Then we work with the fractions without their signs.</> });
    }
    if (fop === 'div') {
      add(<>{F(n1, d1)}{opS(':')}{F(n2, d2)}{eq}{F(n1, d1)}{opS('×')}{F(d2, n2, 'text-amber-300')}</>);
      push({ dur: 5600, focus: wk(), text: <>To <b>divide</b> by a fraction, turn it <b>upside down</b> and <b>multiply</b>: {n2}/{d2} becomes <b>{d2}/{n2}</b>. So {n1}/{d1} : {n2}/{d2} = {n1}/{d1} × {d2}/{n2}.</> });
    } else {
      push({ dur: 4200, focus: '[data-demo-fracs]', text: <>To <b>multiply</b> fractions we <b>don&apos;t need</b> a common denominator: <b>numerator × numerator</b> and <b>denominator × denominator</b>.</> });
    }
    N = n1 * tn; D = d1 * td;
    add(<>{F(`${n1} × ${tn}`, `${d1} × ${td}`, 'text-zinc-300')}{eq}{F(N, D)}</>);
    push({ dur: 4200, focus: wk(), text: <>Numerators: <b>{n1} × {tn} = {N}</b>. Denominators: <b>{d1} × {td} = {D}</b>.</> });
    const sN = fs[0] * fs[1] * N;
    write(sN, D, <>Write {sg ? <>the sign <b>{sgn(sN)}</b> and </> : null}<b>{N}</b> in the numerator…</>, <>…and <b>{D}</b> in the denominator.</>);
    N = sN;
  } else {
    const L = (d1 * d2) / g0(d1, d2), k1 = L / d1, k2 = L / d2;
    const a1 = fs[0] * n1 * k1, a2 = fs[1] * n2 * k2;
    N = fop === 'sub' ? a1 - a2 : a1 + a2; D = L;
    if (d1 === d2) {
      push({ dur: 5200, focus: '[data-demo-fracs]', text: <>The denominators are <b>the same</b> ({d1}): we {word} only the <b>numerators</b>. The denominator <b>stays {d1}</b> — it says what size the pieces are.</> });
    } else {
      const big = Math.max(d1, d2), small = Math.min(d1, d2);
      push({ dur: 4200, focus: '[data-demo-fracs]', text: <>The denominators are <b>different</b>: {d1} and {d2}. The slices are <b>not the same size</b>, so first both fractions need the <b>same denominator</b>: the <b>smallest</b> number that both go into <b>exactly</b>.</> });
      if (primesNeeded(d1, d2)) {
        // (it. 361, Julian) big numbers: from the prime factors — each prime as many times as it is in one of them the most
        const f1 = primeFactors(d1), f2 = primeFactors(d2), ps = [...new Set([...f1, ...f2])].sort((x, y) => x - y);
        const most = ps.map(p => Math.max(f1.filter(x => x === p).length, f2.filter(x => x === p).length));
        add(<span className="font-sans inline-block"><PrimeRows ns={[d1, d2]} small /></span>);
        push({ dur: 6000, focus: wk(), text: <>With big numbers we use <b>prime factors</b>: {d1} = {f1.join(' × ')} and {d2} = {f2.join(' × ')}. The same primes stand one under the other.</> });
        add(<span className="font-sans inline-block"><PrimeRows ns={[d1, d2]} take small /></span>);
        push({ dur: 6800, focus: wk(), text: <>We take every prime as many times as it is in one of them <b>the most</b>: {ps.map((p, i) => `${p} ${most[i] === 1 ? 'once' : most[i] === 2 ? 'twice' : `${most[i]} times`}`).join(', ')}. {ps.flatMap((p, i) => Array.from({ length: most[i] }, () => p)).join(' × ')} = <b>{L}</b>: our <b>common denominator</b> ({L} : {d1} = {L / d1}, {L} : {d2} = {L / d2}).</> });
      } else {
        // (it. 357, Julian: explained better) the two rows of the times tables, the first number in both ringed
        add(<span className="font-sans inline-block"><Multiples a={big} b={small} L={L} compact ca={big === d1 ? '#22d3ee' : '#f472b6'} cb={big === d1 ? '#f472b6' : '#22d3ee'} /></span>);
        push({ dur: 6400, focus: wk(), text: <>The row of {big}: {Array.from({ length: L / big }, (_, j) => (j + 1) * big).join(', ')}. The row of {small}: {Array.from({ length: L / small }, (_, j) => (j + 1) * small).join(', ')}. <b>{L}</b> is the first number in both rows: {L} : {d1} = {L / d1} and {L} : {d2} = {L / d2}, exactly. Our <b>common denominator</b>.</> });
      }
      add(<>{F(n1, d1)}{k1 > 1 ? <><span className="text-cyan-400">·</span>{F(k1, k1, 'text-amber-300')}</> : null}{eq}{F(n1 * k1, L)}</>);
      push({ dur: k1 > 1 ? 5000 : 3200, focus: wk(), text: k1 > 1 ? <>{L} : {d1} = <b>{k1}</b>, so we multiply <b>{n1}/{d1}</b> by <b>{k1}/{k1}</b>: {n1}/{d1} · {k1}/{k1} = <b>{n1 * k1}/{L}</b>. {k1}/{k1} is <b>one whole</b>: the same amount, in smaller pieces.</> : <><b>{n1}/{d1}</b> already has <b>{L}</b> in the denominator.</> });
      add(<>{F(n2, d2)}{k2 > 1 ? <><span className="text-cyan-400">·</span>{F(k2, k2, 'text-amber-300')}</> : null}{eq}{F(n2 * k2, L)}</>);
      push({ dur: k2 > 1 ? 5000 : 3200, focus: wk(), text: k2 > 1 ? <>{L} : {d2} = <b>{k2}</b>, so <b>{n2}/{d2}</b> · <b>{k2}/{k2}</b> = <b>{n2 * k2}/{L}</b>.</> : <><b>{n2}/{d2}</b> already has <b>{L}</b> in the denominator.</> });
    }
    add(<>{S(fs[0], F(n1 * k1, L))}{opS(sym)}{S(fs[1], F(n2 * k2, L))}{eq}{sg && N < 0 ? <span>−</span> : null}{F(Math.abs(N), L)}</>);
    const signTip = !sg ? null : fop === 'sub'
      ? <> Taking away {txt(fs[1] * n2 * k2)} is the same as adding {txt(-fs[1] * n2 * k2)}.</>
      : fs[0] !== fs[1] ? <> A <b>+</b> and a <b>−</b>: take the smaller from the bigger, and keep the sign of the bigger.</> : <> Both have the same sign: add them and keep it.</>;
    push({ dur: sg ? 6200 : 5000, focus: wk(), text: <>{d1 === d2 ? null : <>Now the denominators are the same: </>}{word} the numerators, <b>{txt(a1)} {sym} {txt(a2)} = {txt(N)}</b>; the denominator stays <b>{L}</b>.{signTip}{ctx.first && !sg ? <> (Never {word} the denominators!)</> : null}</> });
    write(N, L, <>Write {sg ? <>the sign <b>{sgn(N)}</b> and </> : null}<b>{Math.abs(N)}</b> in the numerator…</>, <>…and <b>{L}</b> in the denominator.</>);
  }
  const g = g0(N, D);
  if (g > 1) {
    add(<>{F(Math.abs(N), D)}{eq}{F(`${Math.abs(N)}:${g}`, `${D}:${g}`, 'text-zinc-400 text-[0.8em]')}{eq}{F(Math.abs(N) / g, D / g)}</>);
    pane.an = String(Math.abs(N) / g); pane.ad = String(D / g);
    push({ dur: 5200, focus: wk(), pop: ['an', 'ad'], text: <><b>{Math.abs(N)}/{D}</b> can be made <b>simpler</b>: {Math.abs(N)} and {D} can both be divided by <b>{g}</b> — <b>{Math.abs(N) / g}/{D / g}</b>.</> });
  } else {
    push({ dur: 3400, focus: '[data-demo-answer]', text: <><b>{Math.abs(N)}/{D}</b> can&apos;t be made simpler: {Math.abs(N)} and {D} have nothing to divide them both.</> });
  }
  // (it. 358, Julian) more than one whole: the mixed number — how many wholes (a division), what is left, and the check
  {
    const n = Math.abs(N) / g, d = D / g;
    if (n > d && d > 1) {
      const w = Math.floor(n / d), r = n % d;
      add(<>{F(n, d)}{eq}<span className="inline-flex items-center gap-[0.15em]">{N < 0 ? <span>−</span> : null}<span className="text-[1.25em] text-amber-300">{w}</span>{r ? F(r, d) : null}</span></>);
      push({ dur: 6400, focus: wk(), text: <><b>{n}/{d}</b> is <b>more than one whole</b>. How many wholes? <b>{n} : {d} = {w}</b> ({w} × {d} = {w * d}){r ? <>, and <b>{n} − {w * d} = {r}</b> is left</> : null}. So {n}/{d} = <b>{w}{r ? <> and {r}/{d}</> : null}</b>: {w} {w === 1 ? 'whole' : 'wholes'}{r ? <> and {r}/{d} more</> : null}. Check: {w} × {d}{r ? <> + {r}</> : null} = {n}.</> });
    }
  }
  push({ dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  push({ dur: 3400, focus: '[data-demo-answer]', text: <><b>{one(0)} {sym} {one(1)} = {rn < 0 ? '−' : ''}{Math.abs(rn)}/{rd}</b> <b style={{ color: RIGHT }}>✓</b> Well done!</> });
  return steps;
}
// the board of a step (× 2 digits, division, fractions)
export const demoBox = (v: string | undefined, pop: boolean, attr: Record<string, string>, w = 'var(--sq)') => (
  <span {...attr} className="relative inline-flex items-center justify-center shrink-0 bg-zinc-950 border border-[#8fa9bf] rounded-[0.12em] leading-none" style={{ width: w, height: 'var(--sq)' }}>
    {v ? <span key={v} className={`flex items-center justify-center w-[calc(100%-0.1em)] h-[calc(100%-0.1em)] rounded-[0.1em] text-[#33ffff] ${pop ? 'animate-grow-in-fade' : ''} ${v === '1' ? 'font-sans' : ''}`} style={{ textShadow: '0 1px 2px rgba(0,0,0,0.55)' }}>{v}</span> : null}
  </span>
);
export function DemoPane({ q, s, pops, cols, dense }: { q: Question; s: DemoStep; pops: Set<string>; cols: number; dense: boolean }): ReactElement {
  const p = s.pane ?? {};
  if (q.op === 'mul') {
    const w = mul2Widths(q);
    const row = (key: 'p1' | 'p2' | 'sum', n: number) => (
      <span data-demo-row={key} className="block"><AnswerRow n={n} cell={k => demoCell(p[key]?.[k] ?? '', pops.has(`${key}-${k}`), false, '', false, k)} /></span>
    );
    return <Mul2Column q={q} cols={cols} pad="3.2rem" dense={dense} p1={row('p1', w.p1)} p2={row('p2', w.p2)} sum={row('sum', w.sum)} />;
  }
  if (q.op === 'div') {
    const A = String(q.a), rows = p.rows ?? [];
    const n = A.length + String(q.b).length + String(Math.floor(q.a / q.b)).length * 1.3 + (q.dm ? 8 : 6);
    return (
      // (held sideways, the screen is low: the long division smaller and its lines closer, so its top stays in view)
      <div className="font-mono font-black leading-[1.3] land:leading-[1.04] [--dfs:1.9rem] land:[--dfs:1.3rem] text-[#cbe1e7] tabular-nums" style={{ fontSize: `min(var(--dfs), calc((100cqw - 1rem) / ${(n * 0.72).toFixed(2)}))`, '--sq': '1.05em' } as unknown as CSSProperties}>
        <div className="flex items-center gap-x-[0.3em] whitespace-pre">
          <span data-demo-dividend className="pl-[1ch]">{A}{p.dz ? <span className="text-zinc-400">.{'0'.repeat(p.dz)}</span> : null}</span>
          <span className="text-cyan-400">:</span><span>{q.b}</span><span className="text-cyan-400">=</span>
          <span data-demo-answer className="inline-flex items-center gap-[0.12em]">
            {(p.qd ?? []).map((v, k) => <span key={k} className="contents">{demoBox(v, pops.has(`qd-${k}`), { 'data-demo-qd': String(k) })}</span>)}
            {q.dm ? (<>
              <span aria-hidden="true" className="self-end mb-[0.08em] mx-[0.04em] w-[0.18em] h-[0.18em] rounded-full bg-[#cbe1e7]" />
              {(p.dd ?? []).map((v, k) => <span key={k} className="contents">{demoBox(v, pops.has(`dd-${k}`), { 'data-demo-dd': String(k) })}</span>)}
            </>) : (<>
              <span className="ml-[0.3em] mr-[0.15em] font-sans text-[0.75em] text-[#ffb84d]">r</span>
              {demoBox(p.rem, pops.has('rem'), { 'data-demo-rem': '' })}
            </>)}
          </span>
        </div>
        {rows.map((r, k) => (r.line
          ? <div key={k} aria-hidden="true" className="h-[0.12em] rounded-full bg-zinc-500 my-[0.08em] land:my-[0.03em]" style={{ marginLeft: `${1 + r.col - r.line + 1}ch`, width: `${r.line}ch` }} />
          : <div key={k} data-demo-work={k} className="relative animate-text-in whitespace-pre" style={{ paddingLeft: `${1 + r.col - r.t.length + 1}ch` }}>
              {r.minus && <span className="absolute text-cyan-400" style={{ left: `${r.col - r.t.length + 1}ch` }}>−</span>}{r.t}
            </div>))}
      </div>
    );
  }
  // fractions (it. 313: the work rows come ready in the step — pane.wr)
  const box = (v: string | undefined, key: 'an' | 'ad') => demoBox(v, pops.has(key), { 'data-demo-fa': key === 'an' ? 'n' : 'd' }, '2.1em');
  return (
    <div className="flex flex-col gap-3">
      <span data-demo-fracs className="inline-block w-fit" style={{ '--sq': '1.05em' } as unknown as CSSProperties}><FracLine q={q} answer={<span data-demo-answer className="inline-flex items-center gap-x-[0.1em]">{p.asg ? <span className={p.asg === '−' ? 'text-[#ff6b6b]' : 'text-[#6be83f]'}>{p.asg}</span> : null}<Frac n={box(p.an, 'an')} d={box(p.ad, 'ad')} /></span>} /></span>
      <div className="flex flex-col gap-2 font-black text-[#cbe1e7] tabular-nums" style={{ fontSize: 'min(1.5rem, calc((100cqw - 1rem) / 11))' }}>
        {(p.wr ?? []).map((r, k) => <div key={k} data-demo-work={k} className="animate-text-in flex flex-wrap items-center gap-x-[0.35em] gap-y-1 w-fit">{r}</div>)}
      </div>
    </div>
  );
}
// (it. 321, Lessons) an addition with a minus: the sign rule first, then the column work it needs (an addition when both
// numbers have a minus, a subtraction — bigger minus smaller — when the signs differ), then the sign of the answer
export function demoStepsSigned(q: Question, ctx: DemoCtx): DemoStep[] {
  if (q.op === 'mul') return demoStepsMulX(q, ctx);
  const plain: Question = { ...q, sx: undefined, sr: undefined, sn: undefined, sv: undefined };
  // (a subtraction: first made an addition of the opposite, then added as such)
  const S = q.sv ?? q.sx;
  const inner = demoSteps(plain, { ...ctx, mistake: false });
  const first = inner[0], last = inner[inner.length - 1];
  const A = showOperand(q, 'a'), B = showOperand(q, 'b');
  const MINUS = '#ff6b9a';
  const blank = (text: ReactNode, dur: number): DemoStep => ({ ...first, target: 'column', text, dur: Math.round(dur * 1.6) + 300, pop: undefined, press: false, carryUp: undefined, drop: false, band: undefined });
  const steps: DemoStep[] = [];
  if (q.sv) steps.push(blank(<>Let&apos;s work out <b>{q.sx}</b>. A trick: <b>subtracting</b> a number is the same as <b>adding its opposite</b>. So <b>{q.sx}</b> is <b>{q.sv}</b>.</>, 5200));
  if (q.sn === 'ab') {
    steps.push(blank(<>Let&apos;s add <b>{S}</b>. <b style={{ color: MINUS }}>Both</b> numbers have a <b style={{ color: MINUS }}>minus</b>.</>, 3400));
    steps.push(blank(<>Same signs: <b>add</b> the numbers without their signs, <b>{A} + {B}</b>, and the answer <b style={{ color: MINUS }}>keeps the minus</b>.</>, 4200));
  } else {
    const negBig = !!q.sneg;
    steps.push(blank(<>Let&apos;s add <b>{S}</b>. One number has a <b style={{ color: MINUS }}>minus</b>, the other <b>doesn&apos;t</b>.</>, 3400));
    steps.push(blank(<>Different signs: <b>subtract</b> the smaller number from the bigger one, without their signs: <b>{A} − {B}</b>.</>, 4400));
    steps.push(blank(negBig ? <>The bigger one, <b>{A}</b>, has the <b style={{ color: MINUS }}>minus</b>, so the answer will have a <b style={{ color: MINUS }}>minus</b> too.</> : <>The bigger one, <b>{A}</b>, has <b>no minus</b>, so the answer will be <b>positive</b>.</>, 3800));
  }
  // (the column work, without its own last "well done" — the signed answer is said instead)
  steps.push(...inner.slice(0, -1));
  steps.push({ ...last, target: 'column', signedDone: true, dur: Math.round(3400 * 1.6) + 300, text: <>So <b>{q.sx} = <span style={{ color: q.sr?.startsWith('−') ? MINUS : RIGHT }}>{q.sr}</span></b> <b style={{ color: RIGHT }}>✓</b>{q.sr?.startsWith('−') ? <> — with the minus.</> : <> — positive.</>}</> });
  return steps;
}
// (it. 487, lessons m8 / m9) × with decimals or with a minus: the column work without the points / signs (the board
// shows the plain numbers), then where the point goes (count the digits after it) or which sign the answer gets
function demoStepsMulX(q: Question, ctx: DemoCtx): DemoStep[] {
  const plain: Question = { ...q, sx: undefined, sr: undefined, sn: undefined, pt: undefined };
  const inner = demoSteps(plain, { ...ctx, mistake: false });
  const first = inner[0], last = inner[inner.length - 1];
  const A = String(q.a), B = String(q.b), R = String(q.a * q.b), MINUS = '#ff6b9a';
  const on = (base: DemoStep, text: ReactNode, dur: number): DemoStep => ({ ...base, target: 'column', text, dur: Math.round(dur * 1.6) + 300, pop: undefined, press: false, carryUp: undefined, drop: false, band: undefined, tt: undefined });
  const neg = !!q.sr?.startsWith('−');
  const steps: DemoStep[] = [];
  if (q.pt) {
    const [pa, pb] = q.pt, n = pa + pb, [sa, sb] = (q.sx ?? '').split(' × ');
    steps.push(on(first, <>Let&apos;s work out <b>{q.sx}</b>. A trick: first multiply <b>as if there were no point</b>: <b>{A} × {B}</b>.</>, 4400));
    steps.push(...inner.slice(0, -1));
    steps.push(on(last, <>{A} × {B} = <b>{R}</b>. Now count the digits <b>after the point</b>: {sa} has <b>{pa}</b>, {sb} has <b>{pb}</b> — <b>{n}</b> in all.</>, 4800));
    steps.push(on(last, <>So the answer gets <b>{n}</b> digit{n > 1 ? 's' : ''} after the point: {R} becomes <b style={{ color: RIGHT }}>{q.sr}</b>{R.length <= n ? <> (a <b>0</b> in front fills the empty place)</> : null}.</>, 4400));
    steps.push({ ...on(last, <>So <b>{q.sx} = <span style={{ color: RIGHT }}>{q.sr}</span></b> <b style={{ color: RIGHT }}>✓</b> Multiply, then <b>count the digits after the point</b>.</>, 3400), signedDone: true });
    return steps;
  }
  const same = q.sn === 'ab';
  steps.push(on(first, <>Let&apos;s work out <b>{q.sx}</b>. {same ? <><b style={{ color: MINUS }}>Both</b> numbers have a <b style={{ color: MINUS }}>minus</b>.</> : <>One number has a <b style={{ color: MINUS }}>minus</b>, the other <b>doesn&apos;t</b>.</>}</>, 3600));
  steps.push(on(first, <>First, multiply the numbers <b>without their signs</b>: <b>{A} × {B}</b>. The sign comes at the end.</>, 3800));
  steps.push(...inner.slice(0, -1));
  steps.push(on(last, <>{A} × {B} = <b>{R}</b>. Now the sign: {same ? <><b>same signs</b> — minus times minus — give a <b>plus</b>.</> : <><b>different signs</b> give a <b style={{ color: MINUS }}>minus</b>.</>}</>, 4400));
  steps.push({ ...on(last, <>So <b>{q.sx} = <span style={{ color: neg ? MINUS : RIGHT }}>{q.sr}</span></b> <b style={{ color: RIGHT }}>✓</b>{neg ? <> — with the minus.</> : <> — positive.</>}</>, 3400), signedDone: true });
  return steps;
}
export function demoSteps(q: Question, ctx: DemoCtx): DemoStep[] {
  if (q.sx) return demoStepsSigned(q, ctx);
  if (q.op === 'mul') return isMul2(q) ? demoStepsMul2(q, ctx) : demoStepsMul1(q, ctx);
  if (q.op === 'div') return demoStepsDiv(q, ctx);
  if (q.op === 'frac') return demoStepsFrac(q, ctx);
  if (q.op === 'sub') return demoStepsSub(q, ctx);
  const cols = columnsOf(q), gaps = gapsOf(q), boxes = carryBoxes(q), dec = decOf(q);
  const nCells = cols + (q.carry ? 1 : 0);
  const steps: DemoStep[] = [];
  let zeros = 0;
  let cells: string[] = Array.from({ length: nCells }, () => '');
  // (the mistake: each box of the answer wrong (red), right (green) or neither)
  let marks: string[] = Array.from({ length: nCells }, () => '');
  const carry: string[] = Array.from({ length: boxes }, () => '');
  // (Julian: slower still, for a first-grader: every step lasts 1.6 times longer)
  // (the mistake's steps: `err` — their bold words in the red of Close, Julian)
  let err = false;
  const push = (s: Omit<DemoStep, 'zeros' | 'cells' | 'carry' | 'marks'>) => steps.push({ ...s, dur: Math.round(s.dur * 1.6) + 300, zeros, cells: [...cells], carry: [...carry], marks: [...marks], ...(err ? { err: true } : {}) });
  const A = showOperand(q, 'a'), B = showOperand(q, 'b');
  if (ctx.firstFloat) push({ target: 'column', dur: 3400, text: <>Now the same with <b>decimal numbers</b>: they are added the same way, column by column — the points stay one under the other.</> });
  push({ target: 'column', dur: ctx.first || ctx.firstCarry ? 4200 : 2600, text: ctx.first
    ? <>Let&apos;s add <b>{A} + {B}</b>, column by column, starting from the right. This one has <b style={{ color: NO_CARRY }}>no carry</b>.</>
    : ctx.firstCarry
      ? <>Let&apos;s add <b>{A} + {B}</b>. This one <b>has carry</b>: when a column makes, say, 13, write <b>3</b> and carry <b style={{ color: CARRY }}>1</b> into the green box over the next column.</>
      : <>{groupLabel(q)}: let&apos;s add <b>{A} + {B}</b>.</> });
  if (gaps > 0) {
    const shorter = (q.da ?? 0) < (q.db ?? 0) ? A : B;
    push({ target: 'zero', dur: ctx.firstGaps ? 4600 : 2400, text: ctx.firstGaps
      ? <><b>{shorter}</b> has fewer decimals. Write <b>0</b> in the empty {gaps > 1 ? 'places' : 'place'}: it doesn&apos;t change the number, and both numbers get the same decimals, so the points line up.</>
      : <><b>{shorter}</b> has fewer decimals: <b>0</b> in the empty {gaps > 1 ? 'places' : 'place'}.</> });
    for (let k = gaps - 1; k >= 0; k--) { zeros++; push({ target: 'zero', dur: 1200, pop: [`z${k}`], text: <>Write <b>0</b>.</> }); }
  }
  if (ctx.firstFloat) push({ target: 'point', dur: 3800, text: <>The point of the answer is <b>already there</b>, right under the points of the numbers. You only write the digits.</> });
  if (ctx.mistake) {
    err = true;
    // (Julian) the mistake, explained step by step: the answer written without the carries, Check — wrong; then column
    // by column from the right: what is right, where a carry should have gone up (it goes into its box now), where it
    // was forgotten (that digit is mended, green), and the last carry coming down; at the end the answer is right
    const wrong = String(withoutCarry(q.a, q.b));
    push({ target: 'column', dur: 3600, text: <>First, a <b>mistake</b> many make: adding each column, but <b>forgetting the carry</b>.</> });
    cells = cells.map((_, k) => wrong[wrong.length - 1 - k] ?? '');
    push({ target: 'column', dur: 2800, pop: cells.map((_, k) => `c${k}`), text: <>Like this: <b>{showNum(q, Number(wrong))}</b>.</> });
    push({ target: 'check', dur: 1800, press: true, text: <>Check…</> });
    marks = cells.map(v => (v ? 'wrong' : ''));
    push({ target: 'column', dur: 3600, wrong: true, text: <><b style={{ color: WRONG }}>✗ Wrong!</b> Let&apos;s find out <b>where</b> it went wrong, column by column, from the right.</> });
    let ci = 0;
    for (let k = 0; k < cols; k++) {
      const parts = [digitAt(q.a, k), digitAt(q.b, k)].filter((x): x is number => x !== null);
      const plain = parts.reduce((x, y) => x + y, 0);
      const sum = plain + ci;
      const name = placeName(q, k);
      const d = String(sum % 10), was = cells[k];
      if (ci) {
        push({ target: 'band', band: k, dur: 4600, text: <>The <b>{name}</b>: here the carried <b>1</b> was <b style={{ color: WRONG }}>forgotten</b>! It isn&apos;t {parts.join(' + ')} = {plain}, but <b style={{ color: CARRY }}>{parts.join(' + ')} + 1 = {sum}</b>.</> });
        cells[k] = d; marks[k] = 'ok';
        push({ target: 'band', band: k, dur: 3000, pop: [`c${k}`], text: <>So the {name} get <b style={{ color: CARRY }}>{d}</b>, not <b style={{ color: WRONG }}>{was}</b>.</> });
      } else {
        marks[k] = 'ok';
        push({ target: 'band', band: k, dur: 3400, text: <>The <b>{name}</b>: {parts.join(' + ')} = {sum}. The <b style={{ color: CARRY }}>{d}</b> is right.</> });
      }
      ci = sum >= 10 ? 1 : 0;
      if (ci && k < boxes) {
        carry[k] = '1';
        push({ target: 'band', band: k, dur: 4200, carryUp: k, text: k < cols - 1
          ? <><b>{sum}</b>: write <b>{d}</b>, and carry <b style={{ color: CARRY }}>1</b> up to the {placeName(q, k + 1)}{dec > 0 && k === dec - 1 ? <> — over the point</> : null}. <b>That</b> is what was forgotten.</>
          : <><b>{sum}</b>: write <b>{d}</b>, and carry <b style={{ color: CARRY }}>1</b> — with nothing to add over there, it comes down in front.</> });
      }
    }
    // the place in front: the last carry
    // (Julian) the last carry, with nothing to add to it: lit, and brought down into its place, animated — also when
    // the wrong answer had a 1 there already
    if (ci && q.carry) {
      cells[cols] = ''; marks[cols] = '';
      push({ target: 'band', band: cols, dur: 2800, drop: true, text: <>Nothing to add over here: the last carry <b style={{ color: CARRY }}>comes down</b> into the answer, in front…</> });
      cells[cols] = '1'; marks[cols] = 'ok';
      push({ target: 'band', band: cols, dur: 2200, text: <>…<b style={{ color: CARRY }}>1</b>.</> });
    }
    push({ target: 'column', dur: 4600, text: <>Now it&apos;s right: <b style={{ color: CARRY }}>{showNum(q, q.a + q.b)}</b>, not <b style={{ color: WRONG }}>{showNum(q, Number(wrong))}</b>. Every column that should have got a carry came out <b>1 too small</b>.</> });
    marks = marks.map(() => '');
    push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> again.</> });
    push({ target: 'column', dur: 2600, text: <><b style={{ color: CARRY }}>{A} + {B} = {showNum(q, q.a + q.b)}</b> <b style={{ color: CARRY }}>✓</b> Remember: <b>never forget the carry!</b></> });
    return steps;
  }
  let c = 0;
  for (let k = 0; k < cols; k++) {
    const parts = [digitAt(q.a, k), digitAt(q.b, k)].filter((x): x is number => x !== null);
    const sum = parts.reduce((x, y) => x + y, 0) + c;
    const expr = [...parts, ...(c ? [1] : [])].join(' + ');
    const name = placeName(q, k);
    const out = sum >= 10 ? 1 : 0;
    // (the first three columns told in full, in two steps; then one quick step each)
    if (k < 3) push({ target: 'band', band: k, dur: 3000, text: <>The <b>{name}</b>: <b>{expr} = {sum}</b>{c ? <> (the last <b>1</b> is the carry from the {placeName(q, k - 1)})</> : null}.</> });
    cells[k] = String(sum % 10);
    if (out && k < boxes) carry[k] = '1';
    push({ target: 'band', band: k, dur: k < 3 ? 3000 : 1700, pop: [`c${k}`], ...(out && k < boxes ? { carryUp: k } : {}), text: k < 3
      ? (out ? <>Write <b>{sum % 10}</b> under the {name}, and carry <b>1</b> up to the {placeName(q, k + 1)}{dec > 0 && k === dec - 1 ? <> — over the point</> : null}.</> : <>Write <b>{sum % 10}</b> under the {name}, and there is <b style={{ color: NO_CARRY }}>no carry</b>.</>)
      : <>{c ? <>The {name}, with the carry from the {placeName(q, k - 1)}: </> : null}<b>{expr} = {sum}</b>: write <b>{sum % 10}</b>{out ? <>, carry <b>1</b></> : <>, <b style={{ color: NO_CARRY }}>no carry</b></>}.</> });
    c = out;
  }
  if (c && q.carry) {
    // (Julian) the carry with nothing under it: it and its place in the answer lit, then it comes down into it
    push({ target: 'band', band: cols, dur: 2600, drop: true, text: <>Nothing more to add over here: the last carry <b>comes down</b> into the answer, in front…</> });
    cells[cols] = '1';
    push({ target: 'band', band: cols, dur: 2200, text: <>…and it is the first digit of the answer: <b>1</b>.</> });
  }
  push({ target: 'check', dur: 2200, press: true, text: <>Press <b>Check</b> to save the answer.</> });
  // (Julian) said plainly at the end: the result is correct, and whether there was a carry
  push({ target: 'column', dur: 3000, text: <><b>{A} + {B} = {showNum(q, q.a + q.b)}</b> <b style={{ color: RIGHT }}>✓</b> Well done! The result is <b style={{ color: RIGHT }}>correct</b>{q.carry ? <>, and every <b style={{ color: CARRY }}>carry</b> was added.</> : <> and there is <b style={{ color: NO_CARRY }}>no carry</b>.</>}</> });
  return steps;
}
// a box of the demo: as in the test (amber digits, green-edged carry boxes, dashed 0s), only shown — `pop`: just written
// (`aim`: the place the last carry comes down into, lit while it comes)
// (Julian, it. 211) the answer's digits a little smaller than their box: ~2px between the digit's top and the box's
// top, and between its foot and the box's bottom — sized by zoom in Demo (a digit is ~0.753 of its font size high; a
// smaller font size would be held up by Julian's minimum font size in tiny boxes), nudged 0.019em down (the font sets
// its digits a little high); the boxes' edges lighter (#8fa9bf)
export const demoCell = (v: string, pop: boolean, locked: boolean, mark = '', aim = false, k = 0) => (
  <span data-demo-cell={k} className={`flex items-center justify-center w-full h-full bg-zinc-950 border rounded-[0.12em] leading-none transition-colors duration-300 ${mark === 'wrong' && v ? 'border-[#c80453] text-[#ff5c93] shadow-[0_0_10px_rgba(200,4,83,0.5)]' : mark === 'ok' && v ? 'border-[#00994c] text-[#4ade80] shadow-[0_0_10px_rgba(0,153,76,0.5)]' : aim ? 'border-dashed border-amber-400 text-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.55)]' : locked && !v ? 'border-dashed border-zinc-700 text-amber-200' : 'border-[#8fa9bf] text-amber-200'}`}>
    {/* (Julian) the digit written, white: it grows out of the middle of the box on a #2288aa tile, a little past its size,
        settles, then the tile fades away and the digit stays, white on the black box (in the mistake: a red tile when
        wrong, a green one when found right — they stay) */}
    {v && (
      <span key={v} className={`flex items-center justify-center w-[calc(100%-0.1em)] h-[calc(100%-0.1em)] rounded-[0.1em] ${mark ? 'text-white' : 'text-[#33ffff]'} ${mark === 'wrong'
        ? 'bg-linear-[160deg,#ff8fb3_0%,#e0336f_55%,#a3123f_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(0,0,0,0.25),0_0_8px_rgba(0,0,0,0.35)]'
        : mark === 'ok'
          ? 'bg-linear-[160deg,#33c266_0%,#009933_50%,#006b24_100%] shadow-[inset_0_1px_0_rgba(255,255,255,0.5),inset_0_-1px_0_rgba(0,0,0,0.25),0_0_8px_rgba(0,0,0,0.35)]'
          : ''} ${pop ? (mark ? 'animate-grow-in' : 'animate-grow-in-fade') : ''} ${v === '1' ? 'font-sans' : ''}`}
        style={{ textShadow: '0 1px 2px rgba(0,0,0,0.55)' }}><span data-digit={mark === 'ok' ? 'ok' : ''} className="leading-none translate-y-[0.019em]">{v}</span></span>
    )}
  </span>
);
