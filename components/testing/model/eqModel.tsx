"use client";

// (it. 946) Equations' questions (grade 8, 8.EE.7) for Show me, Try it and the test (probTry, `make = makeEq`). From easy
// to tough: read a balance; x + b = c; ax = c; ax + b = c; ax − b = c; is it the answer?; x on both sides; a story; (it. 1207) parentheses; how many solutions; (it. 1208) a
// fraction or a decimal before x; (it. 1238) the hard ones of the Pro test (eqHard.tsx)
import { type ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { BIG } from '../picFit';
import { Balance, EqText, XB, eqEl, eqW } from '../../operations/grade8/eqGeo';
import { EqAt, EqPans, eqWords, leftOf, makeEqEx, rightOf, type EqEx, type EqState } from '../../operations/grade8/eqBoth';
import { PartAt, PartPans, coefOf, partWords, mk, r2, type PartEx } from '../../operations/grade8/eqPart';
import { num } from '../../operations/grade8/ivGeo';
import { Ok, hlOf } from './askUi';
import { HARD, makeHard, type HardKind } from './eqHard';

export type EqKind = 'balance' | 'addOne' | 'mulOne' | 'twoStep' | 'minus' | 'check' | 'both' | 'paren' | 'count' | 'frac' | 'dec' | 'story' | HardKind;
const Hl = hlOf('bg-[#a78bfa]/[0.2] shadow-[inset_0_-0.14em_0_rgba(167,139,250,0.8)]');
const Big = ({ children }: { children: ReactNode }) => <span className="inline-flex flex-col items-center gap-1 text-[1.45rem] max-w-full">{children}</span>;
const W = ({ children }: { children: ReactNode }) => <span className="text-[1.15rem] font-bold italic text-zinc-300" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{children}</span>;
const Bal = (p: { a: number; b: number; c: number; rm?: number; grp?: boolean; one?: boolean }) => <span className="inline-block max-w-full"><Balance {...p} scale={0.46} big={BIG()} /></span>;
const Two = ({ e, s = {} }: { e: EqEx; s?: EqState }) => <span className="inline-block max-w-full"><EqPans e={e} s={s} scale={0.5} /></span>;
const ONE = 'One solution', NONE = 'No solution', MANY = 'Infinitely many';
const YES = 'Yes, it is the answer', NO = 'No, it is not';

export function makeEq(kind: EqKind, r: Rng = freshRng(), lv = 1): ProbQ {
  if (HARD.includes(kind)) return makeHard(kind as HardKind, r);
  const x = r.int(lv < 1 ? 1 : 2, lv < 2 ? 6 : 12);
  switch (kind as Exclude<EqKind, HardKind>) {
    case 'balance': {
      const a = r.int(1, 3), b = r.int(1, 4), c = a * x + b;
      return { kind, ask: <><Hl>The balance is level. How much is one x?</Hl></>, pic: <Bal a={a} b={b} c={c} />,
        ans: { t: 'num', v: x }, answer: `${a > 1 ? a : ''}x + ${b} = ${c}, x = ${x}`,
        steps: [{ text: <>Take {b} off both sides: {a > 1 ? <>{a}x = {c - b}, then share into {a}: x = <Ok>{x}</Ok></> : <>x = <Ok>{x}</Ok></>}.</>, pic: <Bal a={a} b={b} c={c} rm={2} grp={a > 1} one /> }] };
    }
    case 'addOne': {
      const b = r.int(2, 15), c = x + b;
      return { kind, ask: <>{eqEl(eqW(1, b, c))}. <Hl>What is x?</Hl></>, pic: <Big><EqText a={1} b={b} c={c} big /></Big>,
        ans: { t: 'num', v: x }, answer: `${c} − ${b} = ${x}`,
        steps: [{ text: <>Take {b} from both sides: x = {c} − {b} = <Ok>{x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> }] };
    }
    case 'mulOne': {
      const a = r.int(2, 9), c = a * x;
      return { kind, ask: <>{eqEl(eqW(a, 0, c))}. <Hl>What is x?</Hl></>, pic: <Big><EqText a={a} b={0} c={c} big /></Big>,
        ans: { t: 'num', v: x }, answer: `${c} ÷ ${a} = ${x}`,
        steps: [{ text: <>Divide both sides by {a}: x = {c} ÷ {a} = <Ok>{x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> }] };
    }
    case 'twoStep': {
      const a = r.int(2, lv < 2 ? 5 : 9), b = r.int(1, 12), c = a * x + b;
      return { kind, ask: <>{eqEl(eqW(a, b, c))}. <Hl>What is x?</Hl></>, pic: <Big><EqText a={a} b={b} c={c} big /></Big>,
        ans: { t: 'num', v: x }, answer: `${a}x = ${c - b}, x = ${x}`,
        steps: [
          { text: <>First take {b} from both sides: {eqEl(eqW(a, 0, c - b))}.</>, pic: <Big><EqText a={a} b={0} c={c - b} big /></Big> },
          { text: <>Then divide both sides by {a}: x = {c - b} ÷ {a} = <Ok>{x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> },
        ], answerStep: 1 };
    }
    case 'minus': {
      const a = r.int(2, 6), b = r.int(1, Math.min(9, a * x - 1)), c = a * x - b;
      return { kind, ask: <><W>{a}<XB>x</XB> − {b} = {c}</W>. <Hl>What is x?</Hl></>, pic: <Big><W>{a}<XB>x</XB> − {b} = {c}</W></Big>,
        ans: { t: 'num', v: x }, answer: `${a}x = ${c + b}, x = ${x}`,
        steps: [
          { text: <>Add {b} to both sides: {a}x = {c} + {b} = {c + b}.</>, pic: <Big><EqText a={a} b={0} c={c + b} big /></Big> },
          { text: <>Divide by {a}: x = <Ok>{x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> },
        ], answerStep: 1 };
    }
    case 'check': {
      const a = r.int(2, 6), b = r.int(1, 9), c = a * x + b, right = r.int(0, 1) === 1, v = right ? x : x + r.pick([-1, 1, 2]);
      return { kind, ask: <>{eqEl(eqW(a, b, c))}. <Hl>Is x = {v} the answer?</Hl></>, pic: <Big><EqText a={a} b={b} c={c} big /></Big>,
        ans: { t: 'choice', v: right ? YES : NO, opts: [YES, NO] }, answer: `${a} × ${v} + ${b} = ${a * v + b}`,
        steps: [{ text: <>Put {v} in: {a} × {v} + {b} = {a * v + b}{right ? <> = {c}. <Ok>{YES}</Ok>.</> : <>, not {c}. <Ok>{NO}</Ok>.</>}</>, pic: <Big><W>{a} × {v} + {b} = {a * v + b}</W></Big> }] };
    }
    case 'both': {
      const a = r.int(3, 7), c2 = r.int(1, a - 1), b = r.int(1, 8), d = (a - c2) * x + b;
      return { kind, ask: <><W>{a}<XB>x</XB> + {b} = {c2 === 1 ? '' : c2}<XB>x</XB> + {d}</W>. <Hl>What is x?</Hl></>, pic: <Big><W>{a}<XB>x</XB> + {b} = {c2 === 1 ? '' : c2}<XB>x</XB> + {d}</W></Big>,
        ans: { t: 'num', v: x }, answer: `${a - c2 > 1 ? a - c2 : ''}x + ${b} = ${d}, x = ${x}`,
        steps: [
          { text: <>Take {c2 === 1 ? '' : c2}x from both sides: {eqEl(eqW(a - c2, b, d))}.</>, pic: <Big><EqText a={a - c2} b={b} c={d} big /></Big> },
          { text: <>Then {d} − {b} = {d - b}{a - c2 > 1 ? <>, ÷ {a - c2}</> : null}: x = <Ok>{x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> },
        ], answerStep: 1 };
    }
    // (it. 1207) a(x + b) = c, or with x on the other side too
    case 'paren': {
      const a = r.int(2, 5), b = r.int(1, 6), d = lv > 1 ? r.int(0, a - 1) : 0, c = (a - d) * x + a * b, e: EqEx = { k: 1, a, b, d, c, x, par: true }, X = d === 1 ? 'x' : `${d}x`, left = a - d, L = left === 1 ? 'x' : `${left}x`;
      return { kind, ask: <>{eqEl(eqWords(e))}. <Hl>What is x?</Hl></>, pic: <Big><EqAt e={e} /></Big>,
        ans: { t: 'num', v: x }, answer: `${L} = ${c - a * b}, x = ${x}`,
        steps: [
          { text: <>Open the parentheses: {a} times x, and {a} times {b}. {eqEl(eqWords(e, 1))}.</>, pic: <Big><EqAt e={e} at={1} /></Big> },
          ...(d ? [{ text: <>Take {X} from both sides: {eqEl(eqWords(e, 2))}.</>, pic: <Big><EqAt e={e} at={2} /></Big> }] : []),
          { text: <>Take {a * b} from both sides: {L} = {c - a * b}{left > 1 ? <>, then divide by {left}</> : null}: x = <Ok>{x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> },
        ], answerStep: d ? 2 : 1 };
    }
    // (it. 1208) p/q of x: the weights off, one slice, the whole
    case 'frac': {
      const [p, q] = r.pick((lv < 3 ? [[1, 2], [1, 3], [1, 4], [2, 3], [3, 4]] : [[1, 3], [2, 3], [3, 4], [2, 5], [3, 5], [5, 6]]) as [number, number][]), e = mk(p, q, r.int(1, lv < 3 ? 4 : 6), r.int(1, lv < 3 ? 9 : 14), false), m = p * e.w;
      const pans = q < 5 && q * e.w <= 12 && m + e.b <= 14, Pic = (s: Parameters<typeof PartPans>[0]['s'], at: number) => (pans ? <span className="inline-block max-w-full"><PartPans e={e} s={s} scale={0.5} /></span> : <Big><PartAt e={e} at={at} /></Big>);
      return { kind, ask: <>{eqEl(partWords(e))}. <Hl>What is x?</Hl></>, pic: <Big><PartAt e={e} /></Big>,
        ans: { t: 'num', v: e.x }, answer: `${coefOf(e)} x = ${m}, x = ${e.x}`,
        steps: [
          { text: <>Take {e.b} from both sides: {eqEl(partWords(e, 3))}.</>, pic: Pic({ rm: 2 }, 3) },
          ...(p > 1 ? [{ text: <>Divide both sides by {p}: {eqEl(partWords(e, 6))}.</>, pic: Pic({ rm: 2, grp: 1, one: 1 }, 6) }] : []),
          { text: <>Now {q} times both sides, and x is whole: x = {q} × {e.w} = <Ok>{e.x}</Ok>.</>, pic: Pic({ rm: 2, grp: 1, one: 1, whole: 1 }, 4) },
        ], answerStep: p > 1 ? 2 : 1 };
    }
    case 'dec': {
      const [p, q] = r.pick([[1, 2], [3, 2], [5, 2], [1, 5], [2, 5], [3, 5], [4, 5], [6, 5]] as [number, number][]), k = r.int(2, 12), m = r2((p * k) / q), b = r2(r.int(1, 45) / 10), e: PartEx = { p, q, b, c: r2(m + b), w: k / q, x: k, dec: true };
      return { kind, ask: <>{eqEl(partWords(e))}. <Hl>What is x?</Hl></>, pic: <Big><PartAt e={e} /></Big>,
        ans: { t: 'num', v: k }, answer: `${coefOf(e)}x = ${num(m)}, x = ${k}`,
        steps: [
          { text: <>Take {num(b)} from both sides: {coefOf(e)}x = {num(e.c)} − {num(b)} = {num(m)}.</>, pic: <Big><W>{coefOf(e)}<XB>x</XB> = {num(m)}</W></Big> },
          { text: <>Divide both sides by {coefOf(e)}. Make both numbers 10 times bigger, and no decimals are left: {r2(m * 10)} ÷ {r2((p / q) * 10)}. So x = <Ok>{k}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={k} big /></Big> },
        ], answerStep: 1 };
    }
    // (it. 1207) the boxes go away on both sides: never true, or always
    case 'count': {
      const v = r.int(0, 2), e = makeEqEx(v === 0 ? r.pick([0, 1] as const) : v === 1 ? 2 : 3, r), word = v === 0 ? ONE : v === 1 ? NONE : MANY;
      return { kind, ask: <>{eqEl(eqWords(e))}. <Hl>How many solutions?</Hl></>, pic: <Big><EqAt e={e} /></Big>,
        ans: { t: 'choice', v: word, opts: [ONE, NONE, MANY] }, answer: word,
        steps: [{ text: v === 0 ? <>Different numbers of x on the two sides, so only one x works: x = {e.x}. <Ok>{ONE}</Ok>.</> : v === 1 ? <>Take the x’s off both sides: {leftOf(e, 0)} = {rightOf(e, 0)}. Never true. <Ok>{NONE}</Ok>.</> : <>Open the parentheses: both sides are the same. Every x works. <Ok>{MANY}</Ok>.</>, pic: <Two e={e} s={v === 0 ? { open: 1 } : { open: 1, bx: 2, tilt: v === 1 ? (e.c > e.b ? 0.8 : -0.8) : 0 }} /> }] };
    }
    case 'story': {
      const a = r.int(2, 6), b = r.int(2, 12), c = a * x + b, st = r.pick([['tickets', 'a ticket', 'a $' + b + ' fee'], ['books', 'a book', '$' + b + ' for shipping']] as const);
      return { kind, ask: <>Mia pays ${c} for {a} {st[0]} and {st[2]}. <Hl>How much is {st[1]}?</Hl></>, pic: <Big><W>{a}<XB>x</XB> + {b} = {c}</W></Big>,
        ans: { t: 'num', v: x }, answer: `${a}x + ${b} = ${c}, x = ${x}`,
        steps: [{ text: <>Write it as an equation: {a}x + {b} = {c}. Take {b}: {a}x = {c - b}. Divide by {a}: x = <Ok>${x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> }] };
    }
  }
}

// (it. 1207: raised to 8.EE.7; one-step equations are 6th grade in America, two steps 7th: only to warm up)
export const EQ_LEVELS: { id: string; label: string; color: string; kinds: EqKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['balance', 'mulOne', 'twoStep'], lv: 0, what: 'balances, one step and two steps' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['twoStep', 'minus', 'paren', 'check'], lv: 1, what: 'two steps with a minus, the first parentheses' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['both', 'paren', 'frac', 'dec', 'count', 'story'], lv: 2, what: 'x on both sides, parentheses, fractions, how many solutions, stories' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['twoPar', 'sides', 'fracs', 'dec2', 'plans', 'slip'], lv: 3, what: 'two parentheses, x in two fractions, which plan, find the mistake' },
];
