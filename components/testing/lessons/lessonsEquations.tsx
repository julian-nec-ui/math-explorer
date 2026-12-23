"use client";

// (it. 946) Equations — grade 8 (8.EE.7): the balance; one-step equations (+ and ×); two steps; checking; then (Advanced)
// a minus, x on both sides, and stories. Each lesson's Show me / Try it: questions of its kinds (eqModel)
import { type ReactNode } from 'react';
import { type LessonDef } from './lessonExamples';
import { BIG } from '../picFit';
import { Balance, EqText, XB } from '../../operations/grade8/eqGeo';

const Bal = (p: { a: number; b: number; c: number; rm?: number; tilt?: number; grp?: boolean; one?: boolean }) => <span className="inline-block max-w-full"><Balance {...p} scale={0.5} big={BIG()} /></span>;
const Big = ({ children }: { children: ReactNode }) => <span className="inline-flex flex-col items-center gap-1 text-[1.45rem] max-w-full">{children}</span>;
const W = ({ children }: { children: ReactNode }) => <span className="text-[1.25rem] font-bold italic text-zinc-200" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{children}</span>;

export const EQ_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'eq1', examples: [], eq: ['balance'], plv: 0, part: 'basic', title: 'An equation is a balance', sub: 'Both sides weigh the same', pages: () => [
    { text: <>The = sign means both sides weigh the same: <EqText a={2} b={3} c={11} />. The balance is level.</>, pic: <Bal a={2} b={3} c={11} /> },
    { text: <>Take weights off only one side, and it tips. Do the <b>same to both sides</b>, and it stays level.</>, pic: <Bal a={2} b={3} c={11} rm={1} tilt={1} /> },
  ] },
  { id: 'eq2', examples: [], eq: ['addOne'], plv: 0, part: 'basic', title: 'Taking away', sub: 'x + 5 = 12', pages: () => [
    { text: <>x + 5 = 12. Take 5 from both sides: x = 12 − 5 = <b>7</b>.</>, pic: <Big><EqText a={1} b={5} c={12} big /><EqText a={1} b={0} c={7} big /></Big> },
  ] },
  { id: 'eq3', examples: [], eq: ['mulOne'], plv: 0, part: 'basic', title: 'Sharing', sub: '3x = 15', pages: () => [
    { text: <>3x = 15: three boxes weigh 15. Divide both sides by 3: x = <b>5</b>.</>, pic: <Big><EqText a={3} b={0} c={15} big /><EqText a={1} b={0} c={5} big /></Big> },
  ] },
  { id: 'eq4', examples: [], eq: ['twoStep'], plv: 1, part: 'basic', title: 'Two steps', sub: '2x + 3 = 11', pages: () => [
    { text: <>First take 3 from both sides: 2x = 8.</>, pic: <Bal a={2} b={3} c={11} rm={2} /> },
    { text: <>Then share into 2: x = <b>4</b>.</>, pic: <Bal a={2} b={3} c={11} rm={2} grp one /> },
  ] },
  { id: 'eq5', examples: [], eq: ['check'], plv: 1, part: 'basic', title: 'Check your answer', sub: 'Put it back in', pages: () => [
    { text: <>Is x = 4 right for 2x + 3 = 11? Put 4 in: 2 × 4 + 3 = 11. Yes!</>, pic: <Big><W>2 × 4 + 3 = 11 ✓</W></Big> },
  ] },
  // ——— Advanced ———
  { id: 'eq6', examples: [], eq: ['minus'], plv: 2, part: 'advanced', title: 'With a minus', sub: '4x − 3 = 17', pages: () => [
    { text: <>4x − 3 = 17. Add 3 to both sides: 4x = 20. Divide by 4: x = <b>5</b>.</>, pic: <Big><W>4<XB>x</XB> − 3 = 17</W><EqText a={4} b={0} c={20} big /></Big> },
  ] },
  { id: 'eq7', examples: [], eq: ['both'], plv: 3, part: 'advanced', title: 'x on both sides', sub: '5x + 2 = 2x + 14', pages: () => [
    { text: <>Take 2x from both sides first: 3x + 2 = 14. Then 3x = 12, and x = <b>4</b>.</>, pic: <Big><W>5<XB>x</XB> + 2 = 2<XB>x</XB> + 14</W><EqText a={3} b={2} c={14} big /></Big> },
  ] },
  { id: 'eq8', examples: [], eq: ['story'], plv: 3, part: 'advanced', title: 'Equations in stories', sub: 'Write it, then solve it', pages: () => [
    { text: <>3 tickets and a $4 fee cost $25. Call a ticket x: 3x + 4 = 25. So 3x = 21 and x = <b>$7</b>.</>, pic: <Big><EqText a={3} b={4} c={25} big /></Big> },
  ] },
];
