"use client";

import { carryBoxes, columnsOf, withoutCarry, decOf, groupLabel, isMul2, showNum, showOperand, type Question } from './model/additionModel';
import { CARRY, NO_CARRY, RIGHT, WRONG, gapsOf } from './testUi';
import { type DemoStep, placeName, digitAt, type DemoCtx } from './demo/core';
import { demoStepsSub } from './demo/sub';
import { demoStepsMul1, demoStepsMul2 } from './demo/mul';
import { demoStepsDiv } from './demo/div';
import { demoStepsFrac } from './demo/frac';
import { demoStepsSigned } from './demo/signed';
// ——— Show me how (Julian) ———
// An animated demo of the level picked: two additions (without carry, with carry) solved step by step on their own —
// the column being added lit, each digit written into its box, the carries into theirs, with decimals the 0s and the
// point — each step explained in a balloon under the operation, pointing at what it speaks of. It plays by itself;
// Pause / Play, Next (one step on), Close. At the end: Start test, Watch again, Close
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
  push({ target: 'column', dur: ctx.first || ctx.firstCarry ? 4200 : 2600, text: ctx.first && !q.carry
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

// (it. 494, refactor) the steps of each operation live in ./demo/ — re-exported here for the files that import them
export * from './demo/core';
export { demoStepsSub, subCols, subExpr } from './demo/sub';
export { demoStepsMul1, demoStepsMul2, mulCol } from './demo/mul';
export { demoStepsDiv } from './demo/div';
export { demoStepsFrac } from './demo/frac';
export { demoStepsSigned } from './demo/signed';
export { DemoPane, demoBox, demoCell } from './demo/pane';
