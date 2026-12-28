"use client";

// (it. 949) Systems of equations — grade 8 (8.EE.8): what a system is; reading the solution on the graph; checking a point;
// substitution; then (Advanced) elimination, no solution and infinitely many, how many without drawing, and stories.
// Julian: 3–4 examples a lesson. Each lesson's Show me / Try it: questions of its kinds (syModel), new numbers every time
import { type ReactNode } from 'react';
import { type LessonDef } from './lessonExamples';
import { SGraph, SysCard, eq2Text, eqText, type Sys } from '../../operations/grade8/sysGeo';

const one = (m1: number, b1: number, m2: number, b2: number): Sys => { const x = (b2 - b1) / (m1 - m2); return { m1, b1, m2, b2, kind: 'one', x, y: m1 * x + b1 }; };
const A = one(2, 1, -1, 7), B = one(1, 2, -2, 8), C = one(3, -4, 1, 2), D = one(-1, 6, 2, -3);
const PAR: Sys = { m1: 2, b1: 1, m2: 2, b2: -3, kind: 'none', x: 0, y: 0 }, SAME: Sys = { m1: 1, b1: 2, m2: 1, b2: 2, kind: 'many', x: 0, y: 0, k: 2 };
const Gr = ({ s, label = true }: { s: Sys; label?: boolean }) => <span className="inline-block w-[270px] max-w-full"><SGraph s={s} label={label} id={`l${s.m1}${s.b1}${s.m2}${s.b2}${s.kind}`} /></span>;
const Cards = ({ s }: { s: Sys }) => <span className="inline-flex flex-col gap-2 min-w-[9.6rem]"><SysCard label="LINE 1" c="a" small>{eqText(s.m1, s.b1)}</SysCard><SysCard label="LINE 2" c="b" small>{eq2Text(s)}</SysCard></span>;
const W = ({ children }: { children: ReactNode }) => <span className="inline-flex flex-col items-center gap-1 text-[1.2rem] font-bold italic text-zinc-100" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{children}</span>;
const Pair = ({ a, b }: { a: string; b: string }) => <span className="inline-flex flex-col gap-2 min-w-[9.6rem]"><SysCard label="" c="a" small>{a}</SysCard><SysCard label="" c="b" small>{b}</SysCard></span>;

export const SY_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'sy1', examples: [], sy: ['check'], plv: 0, part: 'basic', title: 'What a system is', sub: 'Two equations at once', pages: () => [
    { text: <>A <b>system</b> is two equations at the same time. We look for the x and y that make <b>both</b> true.</>, pic: <Cards s={A} /> },
    { text: <>(2, 5) works in the first: 2·2 + 1 = 5. And in the second: −2 + 7 = 5. Both true!</>, pic: <Cards s={A} /> },
    { text: <>(1, 3) works in the first (2·1 + 1 = 3), but not in the second (−1 + 7 = 6). It is not a solution.</>, pic: <Cards s={A} /> },
  ] },
  { id: 'sy2', examples: [], sy: ['read'], plv: 0, part: 'basic', title: 'The solution on the graph', sub: 'Where the lines cross', pages: () => [
    { text: <>Each equation is a line. The solution is the point on both: where they <b>cross</b>. Here (2, 5).</>, pic: <Gr s={A} /> },
    { text: <>y = x + 2 and y = −2x + 8 cross at (2, 4).</>, pic: <Gr s={B} /> },
    { text: <>y = 3x − 4 and y = x + 2 cross at (3, 5).</>, pic: <Gr s={C} /> },
  ] },
  { id: 'sy3', examples: [], sy: ['check', 'read'], plv: 1, part: 'basic', title: 'Checking a point', sub: 'It must work in both', pages: () => [
    { text: <>To check (3, 5) for y = 3x − 4 and y = x + 2: 3·3 − 4 = 5 ✓ and 3 + 2 = 5 ✓. A solution.</>, pic: <Cards s={C} /> },
    { text: <>(4, 2) for y = −x + 6 and y = 2x − 3: −4 + 6 = 2 ✓, but 2·4 − 3 = 5 ✗. Not a solution.</>, pic: <Cards s={D} /> },
    { text: <>(3, 3) for the same system: −3 + 6 = 3 ✓ and 2·3 − 3 = 3 ✓. That one is!</>, pic: <Gr s={D} /> },
  ] },
  { id: 'sy4', examples: [], sy: ['substX', 'substY'], plv: 1, part: 'basic', title: 'Substitution', sub: 'Put one into the other', pages: () => [
    { text: <>Both equations say what y is. So the two right sides are equal: 2x + 1 = −x + 7.</>, pic: <W><span>2x + 1 = −x + 7</span></W> },
    { text: <>Solve: 3x = 6, x = 2. Then put x back: y = 2·2 + 1 = 5. The solution (2, 5).</>, pic: <W><span>3x = 6</span><span>x = 2, y = 5</span></W> },
    { text: <>Another: x + 2 = −2x + 8 → 3x = 6 → x = 2, y = 4.</>, pic: <W><span>x + 2 = −2x + 8</span><span>(2, 4)</span></W> },
    { text: <>And: −x + 6 = 2x − 3 → −3x = −9 → x = 3, y = 3.</>, pic: <W><span>−x + 6 = 2x − 3</span><span>(3, 3)</span></W> },
  ] },
  // ——— Advanced ———
  { id: 'sy5', examples: [], sy: ['elim'], plv: 2, part: 'advanced', title: 'Elimination', sub: 'Add them, one letter goes', pages: () => [
    { text: <>x + y = 10 and x − y = 4. Add the two: the y’s cancel, 2x = 14, so x = 7.</>, pic: <Pair a="x + y = 10" b="x − y = 4" /> },
    { text: <>Then 7 + y = 10, y = 3. The solution (7, 3).</>, pic: <W><span>2x = 14</span><span>(7, 3)</span></W> },
    { text: <>x + y = 9 and x − y = 1: 2x = 10, x = 5, y = 4.</>, pic: <Pair a="x + y = 9" b="x − y = 1" /> },
  ] },
  { id: 'sy6', examples: [], sy: ['count'], plv: 2, part: 'advanced', title: 'None or infinitely many', sub: 'Parallel or the same line', pages: () => [
    { text: <>y = 2x + 1 and y = 2x − 3: the same slope, different starts. Parallel lines never meet: <b>no solution</b>.</>, pic: <Gr s={PAR} /> },
    { text: <>y = x + 2 and 2y = 2x + 4: divide the second by 2 and it is the first. The same line: <b>infinitely many</b> solutions.</>, pic: <Gr s={SAME} /> },
    { text: <>Different slopes: the lines cross once. <b>One solution</b>.</>, pic: <Gr s={B} /> },
  ] },
  { id: 'sy7', examples: [], sy: ['countEq'], plv: 3, part: 'advanced', title: 'How many, without drawing', sub: 'Look at the slopes', pages: () => [
    { text: <>Different slopes → one solution. y = 3x − 4 and y = x + 2: 3 and 1, one solution.</>, pic: <Cards s={C} /> },
    { text: <>The same slope, different start → none. y = 2x + 1 and y = 2x − 3.</>, pic: <Cards s={PAR} /> },
    { text: <>The same slope and the same start → infinitely many. y = x + 2 and 2y = 2x + 4.</>, pic: <Cards s={SAME} /> },
  ] },
  { id: 'sy8', examples: [], sy: ['story'], plv: 3, part: 'advanced', title: 'Systems in stories', sub: 'When do two plans cost the same?', pages: () => [
    { text: <>Gym A: $30 to sign up, $4 a month: y = 4x + 30. Gym B: $10 to sign up, $8 a month: y = 8x + 10.</>, pic: <Pair a="y = 4x + 30" b="y = 8x + 10" /> },
    { text: <>The same cost when 4x + 30 = 8x + 10: 4x = 20, x = 5 months. Then both cost $50.</>, pic: <W><span>4x + 30 = 8x + 10</span><span>x = 5</span></W> },
    { text: <>Before 5 months Gym B is cheaper; after 5 months Gym A is.</>, pic: <W><span>(5, 50)</span></W> },
  ] },
];
