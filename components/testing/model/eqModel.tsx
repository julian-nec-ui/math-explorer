"use client";

// (it. 946) Equations' questions (grade 8, 8.EE.7) for Show me, Try it and the test (probTry, `make = makeEq`). From easy
// to tough: read a balance; x + b = c; ax = c; ax + b = c; ax − b = c; is it the answer?; x on both sides; a story
import { type ReactElement, type ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { BIG } from '../picFit';
import { Balance, EqText, XB } from '../../operations/grade8/eqGeo';

export type EqKind = 'balance' | 'addOne' | 'mulOne' | 'twoStep' | 'minus' | 'check' | 'both' | 'story';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#a78bfa]/[0.2] shadow-[inset_0_-0.14em_0_rgba(167,139,250,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const Big = ({ children }: { children: ReactNode }) => <span className="inline-flex flex-col items-center gap-1 text-[1.45rem] max-w-full">{children}</span>;
const W = ({ children }: { children: ReactNode }) => <span className="text-[1.15rem] font-bold italic text-zinc-300" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{children}</span>;
const Bal = (p: { a: number; b: number; c: number; rm?: number; grp?: boolean; one?: boolean }) => <span className="inline-block max-w-full"><Balance {...p} scale={0.46} big={BIG()} /></span>;
const YES = 'Yes, it is the answer', NO = 'No, it is not';

export function makeEq(kind: EqKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const x = r.int(lv < 1 ? 1 : 2, lv < 2 ? 6 : 12);
  switch (kind) {
    case 'balance': {
      const a = r.int(1, 3), b = r.int(1, 4), c = a * x + b;
      return { kind, ask: <><Hl>The balance is level. How much is one x?</Hl></>, pic: <Bal a={a} b={b} c={c} />,
        ans: { t: 'num', v: x }, answer: `${a > 1 ? a : ''}x + ${b} = ${c}, x = ${x}`,
        steps: [{ text: <>Take {b} off both sides: {a > 1 ? <>{a}x = {c - b}, then share into {a}: x = <Ok>{x}</Ok></> : <>x = <Ok>{x}</Ok></>}.</>, pic: <Bal a={a} b={b} c={c} rm={2} grp={a > 1} one /> }] };
    }
    case 'addOne': {
      const b = r.int(2, 15), c = x + b;
      return { kind, ask: <><EqText a={1} b={b} c={c} />. <Hl>What is x?</Hl></>, pic: <Big><EqText a={1} b={b} c={c} big /></Big>,
        ans: { t: 'num', v: x }, answer: `${c} − ${b} = ${x}`,
        steps: [{ text: <>Take {b} from both sides: x = {c} − {b} = <Ok>{x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> }] };
    }
    case 'mulOne': {
      const a = r.int(2, 9), c = a * x;
      return { kind, ask: <><EqText a={a} b={0} c={c} />. <Hl>What is x?</Hl></>, pic: <Big><EqText a={a} b={0} c={c} big /></Big>,
        ans: { t: 'num', v: x }, answer: `${c} ÷ ${a} = ${x}`,
        steps: [{ text: <>Divide both sides by {a}: x = {c} ÷ {a} = <Ok>{x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> }] };
    }
    case 'twoStep': {
      const a = r.int(2, lv < 2 ? 5 : 9), b = r.int(1, 12), c = a * x + b;
      return { kind, ask: <><EqText a={a} b={b} c={c} />. <Hl>What is x?</Hl></>, pic: <Big><EqText a={a} b={b} c={c} big /></Big>,
        ans: { t: 'num', v: x }, answer: `${a}x = ${c - b}, x = ${x}`,
        steps: [
          { text: <>First take {b} from both sides: <EqText a={a} b={0} c={c - b} />.</>, pic: <Big><EqText a={a} b={0} c={c - b} big /></Big> },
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
      return { kind, ask: <><EqText a={a} b={b} c={c} />. <Hl>Is x = {v} the answer?</Hl></>, pic: <Big><EqText a={a} b={b} c={c} big /></Big>,
        ans: { t: 'choice', v: right ? YES : NO, opts: [YES, NO] }, answer: `${a} × ${v} + ${b} = ${a * v + b}`,
        steps: [{ text: <>Put {v} in: {a} × {v} + {b} = {a * v + b}{right ? <> = {c}. <Ok>{YES}</Ok>.</> : <>, not {c}. <Ok>{NO}</Ok>.</>}</>, pic: <Big><W>{a} × {v} + {b} = {a * v + b}</W></Big> }] };
    }
    case 'both': {
      const a = r.int(3, 7), c2 = r.int(1, a - 1), b = r.int(1, 8), d = (a - c2) * x + b;
      return { kind, ask: <><W>{a}<XB>x</XB> + {b} = {c2 === 1 ? '' : c2}<XB>x</XB> + {d}</W>. <Hl>What is x?</Hl></>, pic: <Big><W>{a}<XB>x</XB> + {b} = {c2 === 1 ? '' : c2}<XB>x</XB> + {d}</W></Big>,
        ans: { t: 'num', v: x }, answer: `${a - c2 > 1 ? a - c2 : ''}x + ${b} = ${d}, x = ${x}`,
        steps: [
          { text: <>Take {c2 === 1 ? '' : c2}x from both sides: <EqText a={a - c2} b={b} c={d} />.</>, pic: <Big><EqText a={a - c2} b={b} c={d} big /></Big> },
          { text: <>Then {d} − {b} = {d - b}{a - c2 > 1 ? <>, ÷ {a - c2}</> : null}: x = <Ok>{x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> },
        ], answerStep: 1 };
    }
    case 'story': {
      const a = r.int(2, 6), b = r.int(2, 12), c = a * x + b, st = r.pick([['tickets', 'a ticket', 'a $' + b + ' fee'], ['books', 'a book', '$' + b + ' for shipping']] as const);
      return { kind, ask: <>Mia pays ${c} for {a} {st[0]} and {st[2]}. <Hl>How much is {st[1]}?</Hl></>, pic: <Big><W>{a}<XB>x</XB> + {b} = {c}</W></Big>,
        ans: { t: 'num', v: x }, answer: `${a}x + ${b} = ${c}, x = ${x}`,
        steps: [{ text: <>Write it as an equation: {a}x + {b} = {c}. Take {b}: {a}x = {c - b}. Divide by {a}: x = <Ok>${x}</Ok>.</>, pic: <Big><EqText a={1} b={0} c={x} big /></Big> }] };
    }
  }
}

export const EQ_LEVELS: { id: string; label: string; color: string; kinds: EqKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['balance', 'addOne', 'mulOne'], lv: 0, what: 'balances and one-step equations' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['twoStep', 'addOne', 'mulOne', 'check'], lv: 1, what: 'two steps, checking an answer' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['twoStep', 'minus', 'check'], lv: 2, what: 'two steps with − and bigger numbers' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['both', 'story', 'minus', 'twoStep'], lv: 3, what: 'x on both sides, stories' },
];
