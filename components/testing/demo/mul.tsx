"use client";

import { carryBoxes, columnsOf, groupLabel, mul2Widths, mulNoCarry, partialsOf, resultOf, type Question } from '../model/additionModel';
import { CARRY, NO_CARRY, RIGHT, WRONG } from '../testUi';
import { type DemoStep, placeName, digitAt, type DemoCtx, type Pane, paneStep } from './core';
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
// × 2 digits: the first row (× the units), the second (× the tens, its 0 first), then the two rows added
export function demoStepsMul2(q: Question, ctx: DemoCtx): DemoStep[] {
  const w = mul2Widths(q), u = q.b % 10, z = Math.floor(q.b / 10), A = String(q.a), B = String(q.b), la = A.length;
  const [P1, P2] = partialsOf(q), R = resultOf(q);
  const pane: Pane = { p1: Array(w.p1).fill(''), p2: Array(w.p2).fill(''), sum: Array(w.sum).fill('') };
  const steps: DemoStep[] = [];
  const push = (x: Parameters<typeof paneStep>[0]) => steps.push(paneStep(x, pane));
  const cell = (row: string, k: number) => `[data-demo-row="${row}"] [data-demo-cell="${k}"]`;
  push({ dur: ctx.first ? 4600 : 2800, focus: '[data-demo-row="p1"]', text: ctx.first
    ? <>Let&apos;s multiply <b>{A} × {B}</b>. With a 2-digit number we write <b>two rows</b>: first {A} × <b>{u}</b> (the ones of {B}), then {A} × <b>{z}</b> tens — and then we <b>add</b> the two rows.</>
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
  push({ dur: 4200, focus: cell('p2', 0), pop: ['p2-0'], text: <>Second row: <b>{A} × {z}</b>. The {z} is <b>{z} tens</b>, so first we write a <b>0</b> under the ones — the row moves one place to the left.</> });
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
