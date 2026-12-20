"use client";

// (it. 945) Functions — grade 8 (8.F.1–3): the machine; inputs and outputs; tables; function or not; graphs; linear and
// nonlinear; then (Advanced) the slope, the y-axis crossing and the rule from a table. Each lesson's Show me / Try it:
// questions of its kinds (fnModel)
import { type ReactNode } from 'react';
import { type LessonDef } from './lessonExamples';
import { FGraph, FN_F, FTable, Fx, Machine, RuleText, linRule, sqRule } from '../../operations/grade8/fnGeo';

const R1 = linRule(2, 1), R2 = linRule(3, -2), SQ = sqRule();
const Gr = ({ r }: { r: ReturnType<typeof linRule> }) => <span className="inline-block w-[250px] max-w-full"><FGraph r={r} n={r.xs.length} curve /></span>;
const M = ({ r }: { r: ReturnType<typeof linRule> }) => <span className="inline-block scale-90"><Machine r={r} /></span>;
const FC = ({ children }: { children: ReactNode }) => <b style={{ color: FN_F }}>{children}</b>;

export const FN_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'fn1', examples: [], fn: ['evaluate'], plv: 0, part: 'basic', title: 'The function machine', sub: 'One number in, one out', pages: () => [
    { text: <>A <b>function</b> is a machine with a rule. This one doubles the number and adds 1.</>, pic: <M r={R1} /> },
    { text: <>Put in <Fx>3</Fx>: 2·3 + 1 = <b>7</b> comes out. We write <RuleText r={R1} />, and f(3) = 7.</>, pic: <M r={R1} /> },
  ] },
  { id: 'fn2', examples: [], fn: ['table'], plv: 0, part: 'basic', title: 'Tables', sub: 'Inputs and outputs', pages: () => [
    { text: <>Put in 0, 1, 2, 3 and write what comes out. That is the function’s <b>table</b>.</>, pic: <FTable r={R1} /> },
  ] },
  { id: 'fn3', examples: [], fn: ['isFunc'], plv: 1, part: 'basic', title: 'Function or not?', sub: 'Exactly one output', pages: () => [
    { text: <>In a function, every input has <b>exactly one</b> output. 1 → 5 and 2 → 5 is fine: two inputs may share an output.</>, pic: <span className="text-[1.2rem] font-bold">1 → 5, 2 → 5, 3 → 7</span> },
    { text: <>But 1 → 5 and 1 → 8: the input 1 has two outputs. That is <b>not</b> a function.</>, pic: <span className="text-[1.2rem] font-bold">1 → 5, 1 → 8</span> },
  ] },
  { id: 'fn4', examples: [], fn: ['graph'], plv: 1, part: 'basic', title: 'Graphs', sub: 'Pairs become points', pages: () => [
    { text: <>Each pair (x, f(x)) from the table is a point: (0, 1), (1, 3), (2, 5), (3, 7).</>, pic: <Gr r={R1} /> },
  ] },
  { id: 'fn5', examples: [], fn: ['linear'], plv: 2, part: 'basic', title: 'Linear or nonlinear', sub: 'A line or a curve', pages: () => [
    { text: <>When the points lie on a straight line, the function is <b>linear</b>: y = mx + b.</>, pic: <Gr r={R2} /> },
    { text: <>f(x) = x² makes a curve: <b>nonlinear</b>.</>, pic: <Gr r={SQ} /> },
  ] },
  // ——— Advanced ———
  { id: 'fn6', examples: [], fn: ['slope'], plv: 2, part: 'advanced', title: 'The slope', sub: 'The rate of change', pages: () => [
    { text: <>In <RuleText r={R2} />, each time x goes up by 1, f(x) goes up by <FC>3</FC>. That is the <b>slope</b>, the number in front of x.</>, pic: <FTable r={R2} /> },
  ] },
  { id: 'fn7', examples: [], fn: ['yint'], plv: 2, part: 'advanced', title: 'Crossing the y-axis', sub: 'Where x = 0', pages: () => [
    { text: <>On the y-axis x is 0: f(0) = 3·0 − 2 = <FC>−2</FC>. The line crosses there: the number at the end of the rule.</>, pic: <Gr r={R2} /> },
  ] },
  { id: 'fn8', examples: [], fn: ['rule', 'slope'], plv: 3, part: 'advanced', title: 'The rule from a table', sub: 'Slope and start', pages: () => [
    { text: <>f(x) goes up by 2 each time (slope 2), and f(0) = 1 (the start). So the rule is <RuleText r={R1} />.</>, pic: <FTable r={R1} /> },
  ] },
];
