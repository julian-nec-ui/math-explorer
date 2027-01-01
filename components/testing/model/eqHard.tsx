"use client";

// (it. 1238, Julian: the American plan, the last step) the hard questions of Equations, grade 8 (8.EE.7b, 8.EE.8c): a minus before the second parentheses, parentheses on both sides,
// x in two fractions, decimals on both sides, which plan is cheaper, somebody's mistake. Called by makeEq (eqModel.tsx)
import type { ReactElement, ReactNode } from 'react';
import type { ProbQ, Rng } from './probModel';
import { nlRoom } from '../../operations/grade6/nlGeo';
import { lcmOf } from '../../operations/grade6/glGeo';
import { PlotFig, type Line, type Plot } from '../../operations/grade8/spGeo';
import { eqEl } from '../../operations/grade8/eqGeo';
import { num } from '../../operations/grade8/ivGeo';
import { Say, Sheet, ln } from './twoModel';
import { NAMES } from './bxModel';
import { Ok, hlOf } from './askUi';

export type HardKind = 'twoPar' | 'sides' | 'fracs' | 'dec2' | 'plans' | 'slip';
export const HARD: readonly string[] = ['twoPar', 'sides', 'fracs', 'dec2', 'plans', 'slip'];
const Hl = hlOf('bg-[#a78bfa]/[0.2] shadow-[inset_0_-0.14em_0_rgba(167,139,250,0.8)]');
const X = (n: number): string => (n === 1 ? 'x' : n === -1 ? '−x' : `${num(n)}x`), pm = (n: number): string => (n < 0 ? `− ${-n}` : `+ ${n}`), pmx = (n: number): string => (n < 0 ? `− ${X(-n)}` : `+ ${X(n)}`), d1 = (n: number): string => `${n / 10}`;
/** the last moves: kx + b = c */
const end = (k: number, b: number, c: number, x: number): { text: ReactNode; work: ReturnType<typeof ln>[] } => ({ text: <>{b < 0 ? <>Add {-b} to both sides</> : <>Take {b} from both sides</>}: {eqEl(`${X(k)} = ${num(c - b)}`)}. {k > 1 ? <>Then divide by {k}: x = <Ok>{x}</Ok>.</> : <>So x = <Ok>{x}</Ok>.</>}</>, work: [...(k > 1 ? [ln(`${X(k)} = ${num(c - b)}`, 'both')] : []), ln(`x = ${x}`, k > 1 ? 'divide' : 'So', true)] });

/** two plans: what is paid once, what is paid for each; `met`: as two lines, and where they meet */
export type Two = { a: Line; b: Line; what: string; each: string };
export function PlansFig({ e, met = false }: { e: Two; met?: boolean }): ReactElement {
  const x = (e.a[1] - e.b[1]) / (e.b[0] - e.a[0]), y = e.a[0] * x + e.a[1], X1 = Math.max(8, Math.min(12, Math.ceil(x * 1.5))), top = Math.max(e.a[0] * X1 + e.a[1], e.b[0] * X1 + e.b[1]), sy = top > 100 ? 40 : top > 50 ? 20 : 10;
  if (met) { const p: Plot = { pts: [[x, y]], X: X1, Y: Math.ceil(top / sy) * sy, sx: 1, sy, names: [e.what, 'dollars'], out: 0, abc: [e.a, e.b] }; return <PlotFig e={p} s={{ n: 1, out: 1, walk: 1 }} {...nlRoom()} />; }
  return <span className="inline-flex max-w-full gap-3">{([['A', e.a, '#efcf85'], ['B', e.b, '#eba474']] as const).map(([n, [m, b], c]) => <span key={n} className="inline-flex min-w-[8.4rem] flex-col gap-1.5 rounded-xl border-2 bg-zinc-900/80 px-3.5 py-2.5 text-[1rem] font-semibold text-zinc-200" style={{ borderColor: c }}><b className="text-[1.2rem]" style={{ color: c }}>Plan {n}</b><span className="flex justify-between gap-3"><span>once</span><b>${b}</b></span><span className="flex justify-between gap-3"><span>{e.each}</span><b>${m}</b></span></span>)}</span>;
}

export function makeHard(kind: HardKind, r: Rng): ProbQ {
  const x = r.int(2, 12);
  switch (kind) {
    case 'twoPar': {
      const a = r.int(2, 4), p = r.int(2, 3), q = r.int(1, 4), c = r.int(2, 3), s = r.int(1, 5), k = a * p - c, b = -a * q - c * s, R = k * x + b; if (k < 1 || R < 1) return makeHard(kind, r);
      const t = `${a}(${p}x − ${q}) − ${c}(x + ${s}) = ${R}`, o = `${a * p}x − ${a * q} − ${c}x − ${c * s} = ${R}`;
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: x }, answer: `${X(k)} ${pm(b)} = ${R}, x = ${x}`,
        steps: [{ text: <>First open both parentheses. Careful: the minus belongs to everything in the second one, so it is minus {c}x and minus {c * s}.</>, pic: <Say t={t} />, work: [ln(t, 'open'), ln(o, 'minus')] },
          { text: <>Put the x’s together: {a * p}x minus {c}x is {X(k)}. And the numbers: minus {a * q} and minus {c * s} are minus {-b}. So {eqEl(`${X(k)} ${pm(b)} = ${R}`)}.</>, pic: <Say t={o} />, work: [ln(`${X(k)} ${pm(b)} = ${R}`, 'So')] }, { ...end(k, b, R, x), pic: <Say t={`${X(k)} ${pm(b)} = ${R}`} /> }], answerStep: 2 };
    }
    case 'sides': {
      const c = r.int(2, 4), a = c + r.int(1, 3), b = r.int(1, 5), d = r.int(1, 4), e = (a - c) * x + a * b + c * d, t = `${a}(x + ${b}) = ${c}(x − ${d}) + ${e}`, R = e - c * d, o = `${a}x + ${a * b} = ${c}x ${pm(R)}`, k = a - c;
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: x }, answer: `${X(k)} + ${a * b} = ${R}, x = ${x}`,
        steps: [{ text: <>First open the parentheses on both sides. On the right, minus {c * d} and {e} are {R}. So {eqEl(o)}.</>, pic: <Say t={t} />, work: [ln(t, 'open'), ln(o, 'So')] },
          { text: <>Now there are x’s on both sides. Take {X(c)} from each: {eqEl(`${X(k)} + ${a * b} = ${R}`)}.</>, pic: <Say t={o} />, work: [ln(`${X(k)} + ${a * b} = ${R}`, 'each')] }, { ...end(k, a * b, R, x), pic: <Say t={`${X(k)} + ${a * b} = ${R}`} /> }], answerStep: 2 };
    }
    case 'fracs': {
      const [p, q] = r.pick([[2, 3], [3, 6], [2, 6], [3, 4], [4, 6], [2, 5], [2, 4]] as const), L = lcmOf(p, q), u = L / p, v = L / q, less = r.int(0, 2) === 0, k = less ? u - v : u + v, j = r.int(1, L > 9 ? 2 : 3), y = L * j, R = k * j, t = `1/${p} x ${less ? '−' : '+'} 1/${q} x = ${R}`, o = `${X(u)} ${pmx(less ? -v : v)} = ${R * L}`;
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: y }, answer: `${X(k)} = ${R * L}, x = ${y}`,
        steps: [{ text: <>The fractions must go. {L} is the least common multiple of {p} and {q}, so we take everything {L} times, on both sides. Now it is {eqEl(o)}.</>, pic: <Say t={t} />, work: [ln(t, 'fractions'), ln(`${L} · 1/${p} x ${less ? '−' : '+'} ${L} · 1/${q} x = ${L} · ${R}`, 'times'), ln(o, 'Now')] },
          { text: k > 1 ? <>Put the x’s together: {eqEl(`${X(k)} = ${R * L}`)}. Divide by {k}: x = <Ok>{y}</Ok>.</> : <>Put the x’s together, and only one is left. So x = <Ok>{y}</Ok>.</>, pic: <Say t={o} />, work: k > 1 ? [ln(`${X(k)} = ${R * L}`, 'together'), ln(`x = ${y}`, 'Divide', true)] : [ln(`x = ${y}`, 'So', true)] }], answerStep: 1 };
    }
    case 'dec2': {
      const C = r.int(1, 7), A = C + r.pick([1, 2, 3, 4, 5]), B = r.int(3, 45), D = (A - C) * x + B, t = `${d1(A)}x + ${d1(B)} = ${d1(C)}x + ${d1(D)}`, o = `${X(A)} + ${B} = ${X(C)} + ${D}`, k = A - C; if (A % 10 === 0 || B % 10 === 0) return makeHard(kind, r);
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: x }, answer: `${X(k)} + ${B} = ${D}, x = ${x}`,
        steps: [{ text: <>Take everything 10 times, on both sides. Then no decimals are left: {eqEl(o)}.</>, pic: <Say t={t} />, work: [ln(t, 'Take'), ln(o, 'left')] },
          { text: <>Now take {X(C)} from both sides: {eqEl(`${X(k)} + ${B} = ${D}`)}.</>, pic: <Say t={o} />, work: [ln(`${X(k)} + ${B} = ${D}`, 'both')] }, { ...end(k, B, D, x), pic: <Say t={`${X(k)} + ${B} = ${D}`} /> }], answerStep: 2 };
    }
    case 'plans': {
      const m = r.int(1, 5), k = r.int(1, 4), n = m + k, y = r.int(3, 8), low = r.int(0, 6) * 2, high = low + k * y, w = r.pick([['a gym', 'visits', 'a visit'], ['a movie club', 'movies', 'a movie'], ['a bike rental', 'hours', 'an hour'], ['a phone company', 'gigabytes', 'a gigabyte']] as const), e: Two = { a: [m, high], b: [n, low], what: w[1], each: w[2] }, t = `${X(m)} + ${high} = ${X(n)}${low ? ` + ${low}` : ''}`, v = r.int(0, 2) ? y : m * y + high;
      return { kind, ask: <>At {w[0]} there are two plans. Plan A: ${high} once, and ${m} for {w[2]}. Plan B: {low ? <>${low} once, and</> : 'nothing once, but'} ${n} for {w[2]}. {v === y ? <Hl>For how many {w[1]} do both cost the same?</Hl> : <Hl>How many dollars is it, when both cost the same?</Hl>}</>, pic: <PlansFig e={e} />, ans: { t: 'num', v }, answer: `${t}, x = ${y}, $${m * y + high}`,
        steps: [{ text: <>Call the number of {w[1]} x. Plan A costs {eqEl(`${X(m)} + ${high}`)}, and plan B costs {eqEl(`${X(n)}${low ? ` + ${low}` : ''}`)}. We want the same: {eqEl(t)}.</>, pic: <PlansFig e={e} />, work: [ln(t, 'same')] },
          { text: <>Take {X(m)} from both sides{low ? <>, and {low} too</> : ''}: {eqEl(`${X(k)} = ${high - low}`)}. So x = {v === y ? <Ok>{y}</Ok> : y}, and then it is {v === y ? <>${m * y + high}</> : <Ok>${m * y + high}</Ok>} for both.</>, pic: <PlansFig e={e} met />, work: [ln(k > 1 ? `${high - low} = ${X(k)}` : `${high - low} = x`, 'both'), ln(`x = ${y}`, 'So', true), ln(`${X(m).replace('x', m === 1 ? `${y}` : ` · ${y}`)} + ${high} = ${m * y + high}`, 'then')] }], answerStep: 1 };
    }
    case 'slip': {
      const w = r.int(0, 4), who = r.pick(NAMES), none = 'No mistake', a = r.int(2, 4), b = r.int(2, 5), h = a * b + r.int(3, 9) + a * x, k = r.int(2, 4), c = r.int(2, 5), s = r.int(1, 9), [p, q] = r.pick([[2, 3], [3, 4], [2, 5]] as const), L = p * q, j = r.int(1, 2);
      const [lines, bad, why, right]: [string[], number, ReactNode, string] = w === 0 ? [[`${h} − ${a}(x + ${b}) = ${h - a * (x + b)}`, `${h} − ${a}x + ${a * b} = ${h - a * (x + b)}`], 1, <>In line 2 the minus belongs to everything inside. So it is minus {a * b}, not plus.</>, `${h} − ${a}x − ${a * b} = ${h - a * (x + b)}`]
        : w === 1 ? [[`${k + c}x + ${s} = ${c}x + ${k * x + s}`, `${k + 2 * c}x + ${s} = ${k * x + s}`], 1, <>In line 2 the x’s were put together across the = sign. We take {c}x from both sides, so {k}x is left.</>, `${X(k)} + ${s} = ${k * x + s}`]
          : w === 2 ? [[`1/${p} x + 1/${q} x = ${(p + q) * j}`, `${q}x + ${p}x = ${(p + q) * j}`], 1, <>In line 2 only the left side was taken {L} times. The right side must be, too: {L} times {(p + q) * j} is {L * (p + q) * j}.</>, `${q}x + ${p}x = ${L * (p + q) * j}`]
            : w === 3 ? [[`${a}(x + ${b}) = ${a}x + ${a * b}`, `${a}x + ${a * b} = ${a}x + ${a * b}`, 'x = 0'], 2, <>Line 3 is not right. Both sides are the same, so every x works, not only zero.</>, 'every x']
              : [[`${a}(x + ${b}) = ${a * (x + b)}`, `${a}x + ${a * b} = ${a * (x + b)}`, `${a}x = ${a * x}`, `x = ${x}`], -1, <>Open the parentheses, take {a * b} from both sides, divide by {a}. Every line is right.</>, `x = ${x}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} solved an equation. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.slice(1).map((_, i) => `Line ${i + 2}`), none] }, answer: v, steps: [{ text: <>{why} <Ok>{v}</Ok>. The right way: {eqEl(right)}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [ln(right, 'right', true)] }] };
    }
  }
}
