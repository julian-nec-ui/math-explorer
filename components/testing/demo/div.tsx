"use client";

import { answerText, groupLabel, resultOf, type Question } from '../model/additionModel';
import { RIGHT } from '../testUi';
import { type DemoStep, type DemoCtx, type Pane, paneStep } from './core';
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
