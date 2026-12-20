"use client";

import { type ReactNode } from 'react';
import { Multiples, PrimeRows, primeFactors, primesNeeded } from '../pics/lessonPics';
import { fopOf, fracCalc, groupLabel, type Question } from '../model/additionModel';
import { Frac, RIGHT, Signed } from '../testUi';
import { type DemoStep, type DemoCtx, type Pane, paneStep } from './core';
// Fractions: the same denominator — only the numerators; else the common denominator (multiples), each fraction amplified,
// the numerators added / subtracted, then simplified when it can be
export function demoStepsFrac(q: Question, ctx: DemoCtx): DemoStep[] {
  const [n1, d1, n2, d2] = q.fr ?? [1, 2, 1, 4], fop = fopOf(q), fs = q.fs ?? [1, 1], sg = !!q.fs;
  const sym = { add: '+', sub: '−', mul: '×', div: '÷' }[fop];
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
      add(<>{F(n1, d1)}{opS('÷')}{F(n2, d2)}{eq}{F(n1, d1)}{opS('×')}{F(d2, n2, 'text-amber-300')}</>);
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
