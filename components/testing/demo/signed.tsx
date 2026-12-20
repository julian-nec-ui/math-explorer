"use client";

import { type ReactNode } from 'react';
import { showOperand, type Question } from '../model/additionModel';
import { RIGHT } from '../testUi';
import { type DemoStep, type DemoCtx } from './core';
import { demoSteps } from '../demoSteps';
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
