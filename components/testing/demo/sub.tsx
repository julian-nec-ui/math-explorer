"use client";

import { carriesOf, carryBoxes, columnsOf, decOf, groupLabel, resultOf, smallFromBig, showNum, showOperand, type Question } from '../model/additionModel';
import { BORROW, NO_CARRY, RIGHT, WRONG, gapsOf } from '../testUi';
import { type DemoStep, placeName, digitAt, type DemoCtx } from './core';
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
  push({ target: 'column', dur: ctx.first || ctx.firstCarry ? 4200 : 2600, text: ctx.first && !q.carry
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
