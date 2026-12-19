"use client";

// (it. 945) Functions' questions (grade 8, 8.F.1–3) for Show me, Try it and the test (probTry, `make = makeFn`). From easy
// to tough: put a number in; a missing output in a table; function or not; read the graph; linear or not; the slope;
// where it crosses the y-axis; the rule from a table
import { type ReactElement, type ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { FGraph, FN_F, FTable, Fx, Machine, RuleText, linRule, neg, putIn, sqRule, type FnRule } from '../operations/grade8/fnGeo';

export type FnKind = 'evaluate' | 'table' | 'isFunc' | 'graph' | 'linear' | 'slope' | 'yint' | 'rule';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#3cc4b4]/[0.2] shadow-[inset_0_-0.14em_0_rgba(60,196,180,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const FC = ({ children }: { children: ReactNode }) => <b style={{ color: FN_F }}>{children}</b>;
const YES = 'Yes, a function', NO = 'No, not a function', LIN = 'Linear', NONLIN = 'Nonlinear';
const Row = ({ children }: { children: ReactNode }) => <span className="inline-flex flex-wrap items-center justify-center gap-3 text-[1.4rem] max-w-full">{children}</span>;
const Gr = ({ r, n }: { r: FnRule; n?: number }) => <span className="inline-block w-[250px] max-w-full"><FGraph r={r} n={n ?? r.xs.length} curve /></span>;
const MachPic = ({ r }: { r: FnRule }) => <span className="inline-block scale-90"><Machine r={r} /></span>;
// a rule: m 1 … 5 (or −1 … −3 later), b −4 … 6
const rule = (r: Rng, lv: number): FnRule => { const m = lv >= 2 && r.int(0, 2) === 0 ? -r.int(1, 3) : r.int(lv < 1 ? 2 : 1, lv < 1 ? 3 : 5); const b = lv < 1 ? r.int(1, 5) : r.int(-4, 6); return linRule(m, b); };
// input → output pairs (as a list of arrows)
const Pairs = ({ ps }: { ps: [number, number][] }) => (
  <span className="inline-flex flex-col gap-1 text-[1.15rem] font-bold" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
    {ps.map(([x, y], i) => <span key={i}><Fx>{neg(x)}</Fx> <span className="text-zinc-400">→</span> <b style={{ color: '#a78bfa' }}>{neg(y)}</b></span>)}
  </span>
);

export function makeFn(kind: FnKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'evaluate': {
      const f = lv >= 3 && r.int(0, 2) === 0 ? sqRule() : rule(r, lv), x = lv < 1 ? r.int(1, 5) : r.int(-3, 6), y = f.f(x);
      return { kind, ask: <><RuleText r={f} />. <Hl>What is f({neg(x)})?</Hl></>, pic: <MachPic r={f} />,
        ans: { t: 'num', v: y }, answer: `f(${neg(x)}) = ${putIn(f, x)} = ${neg(y)}`,
        steps: [{ text: <>Put {neg(x)} in for x: f({neg(x)}) = {putIn(f, x)} = <Ok>{neg(y)}</Ok>.</>, pic: <Row><RuleText r={f} /></Row> }] };
    }
    case 'table': {
      const f = rule(r, lv), xs = [0, 1, 2, 3, r.int(4, 7)], i = r.int(2, 4);
      return { kind, ask: <><RuleText r={f} />. <Hl>What is the missing output?</Hl></>, pic: <FTable r={f} xs={xs} ask={i} />,
        ans: { t: 'num', v: f.f(xs[i]) }, answer: `f(${xs[i]}) = ${neg(f.f(xs[i]))}`,
        steps: [{ text: <>f({xs[i]}) = {putIn(f, xs[i])} = <Ok>{neg(f.f(xs[i]))}</Ok>.</>, pic: <FTable r={f} xs={xs} /> }] };
    }
    case 'isFunc': {
      const fn = r.int(0, 1) === 1, xs = r.shuffle([1, 2, 3, 4]).slice(0, 3), ps: [number, number][] = xs.map(x => [x, r.int(1, 9)]);
      if (!fn) ps.push([ps[0][0], ps[0][1] + r.int(1, 3)]);
      else ps.push([r.pick([5, 6]), ps[0][1]]);
      return { kind, ask: <><Hl>Is this a function?</Hl></>, pic: <Pairs ps={ps} />,
        ans: { t: 'choice', v: fn ? YES : NO, opts: [YES, NO] }, answer: fn ? 'every input has one output' : `${ps[0][0]} has two outputs`,
        steps: [{ text: fn ? <>Every input has exactly one output (two inputs may share an output): <Ok>{YES}</Ok>.</> : <>The input {ps[0][0]} goes to {ps[0][1]} and to {ps[3][1]}: two outputs. <Ok>{NO}</Ok>.</>, pic: <Pairs ps={ps} /> }] };
    }
    case 'graph': {
      const f = lv >= 2 && r.int(0, 1) === 1 ? sqRule() : linRule(r.int(1, 3), r.int(0, 3)), x = r.pick(f.xs.filter(v => v !== 0));
      return { kind, ask: <><Hl>Read the graph: what is f({neg(x)})?</Hl></>, pic: <Gr r={f} />,
        ans: { t: 'num', v: f.f(x) }, answer: `the point (${neg(x)}, ${neg(f.f(x))})`,
        steps: [{ text: <>Go to x = {neg(x)}, then up to the point: ({neg(x)}, {neg(f.f(x))}). f({neg(x)}) = <Ok>{neg(f.f(x))}</Ok>.</>, pic: <Gr r={f} /> }] };
    }
    case 'linear': {
      const isLin = r.int(0, 1) === 1, f = isLin ? rule(r, lv) : sqRule();
      return { kind, ask: <><Hl>Is this function linear or nonlinear?</Hl></>, pic: <Gr r={f} />,
        ans: { t: 'choice', v: isLin ? LIN : NONLIN, opts: [LIN, NONLIN] }, answer: isLin ? 'a straight line' : 'a curve',
        steps: [{ text: isLin ? <>Its graph is a straight line: <Ok>{LIN}</Ok>.</> : <>Its graph is a curve, not a straight line: <Ok>{NONLIN}</Ok>.</>, pic: <Gr r={f} /> }] };
    }
    case 'slope': {
      const f = rule(r, Math.max(lv, 2));
      return { kind, ask: <><RuleText r={f} />. <Hl>What is the slope (the rate of change)?</Hl></>, pic: <FTable r={f} />,
        ans: { t: 'num', v: f.m! }, answer: `x goes up by 1, f(x) changes by ${neg(f.m!)}`,
        steps: [{ text: <>Each time x goes up by 1, f(x) changes by <FC>{neg(f.m!)}</FC>: the number in front of x. Slope = <Ok>{neg(f.m!)}</Ok>.</>, pic: <FTable r={f} /> }] };
    }
    case 'yint': {
      const f = rule(r, Math.max(lv, 1));
      return { kind, ask: <><RuleText r={f} />. <Hl>Where does the graph cross the y-axis?</Hl> (y = ?)</>, pic: <Gr r={f} />,
        ans: { t: 'num', v: f.b! }, answer: `f(0) = ${neg(f.b!)}`,
        steps: [{ text: <>On the y-axis, x = 0: f(0) = {putIn(f, 0)} = <Ok>{neg(f.b!)}</Ok>.</>, pic: <Gr r={f} /> }] };
    }
    case 'rule': {
      const f = linRule(r.int(2, 5), r.int(1, 6)), right = `f(x) = ${f.t}`, w1 = f.m === f.b ? linRule(f.m!, f.b! + 2) : linRule(f.b!, f.m!), w2 = linRule(f.m! + 1, f.b! - 1);
      return { kind, ask: <><Hl>Which rule makes this table?</Hl></>, pic: <FTable r={f} />,
        ans: { t: 'choice', v: right, opts: r.shuffle([right, `f(x) = ${w1.t}`, `f(x) = ${w2.t}`]) }, answer: `slope ${f.m}, f(0) = ${f.b}`,
        steps: [
          { text: <>f(x) goes up by <FC>{f.m}</FC> each time: the slope is {f.m}.</>, pic: <FTable r={f} /> },
          { text: <>f(0) = {f.b}: it starts at {f.b}. So <Ok>{right}</Ok>.</>, pic: <Row><RuleText r={f} /></Row> },
        ], answerStep: 1 };
    }
  }
}

export const FN_LEVELS: { id: string; label: string; color: string; kinds: FnKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['evaluate', 'table'], lv: 0, what: 'put a number in, fill a table' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['evaluate', 'table', 'isFunc', 'graph'], lv: 1, what: 'function or not, read a graph' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['linear', 'slope', 'yint', 'graph'], lv: 2, what: 'linear or not, slope, crossing the y-axis' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['rule', 'slope', 'evaluate', 'isFunc'], lv: 3, what: 'everything, the rule from a table' },
];
