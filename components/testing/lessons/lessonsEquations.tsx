"use client";

// (it. 946) Equations — grade 8 (8.EE.7): the balance; one-step equations (+ and ×); two steps; checking; then (Advanced)
// a minus, x on both sides, (it. 1207) parentheses, no solution or every x, (it. 1208) fractions, decimals, and stories. Each lesson's Show me / Try it: questions of its kinds (eqModel)
import { type ReactNode } from 'react';
import { type LessonDef } from './lessonExamples';
import { BIG } from '../picFit';
import { EqMove as Two, PartMove as Bit } from '../EqMoves';
import { Say, ln } from '../model/twoModel';
import { PlansFig, type Two as Plans } from '../model/eqHard';
import { SheetMove } from '../EqMoves';
import { Balance, EqText, XB, eqEl, eqW } from '../../operations/grade8/eqGeo';
import { eqWords, type EqEx } from '../../operations/grade8/eqBoth';
import { partWords, mk } from '../../operations/grade8/eqPart';

const Bal = (p: { a: number; b: number; c: number; rm?: number; tilt?: number; grp?: boolean; one?: boolean }) => <span className="inline-block max-w-full"><Balance {...p} scale={0.5} big={BIG()} /></span>;
const Big = ({ children }: { children: ReactNode }) => <span className="inline-flex flex-col items-center gap-1 text-[1.45rem] max-w-full">{children}</span>;
const W = ({ children }: { children: ReactNode }) => <span className="text-[1.25rem] font-bold italic text-zinc-200" style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>{children}</span>;

const HALF = mk(1, 2, 4, 3, false), THIRDS = mk(2, 3, 2, 1, false), ONE5 = mk(3, 2, 2, 0.5, true);
const SIDES: EqEx = { k: 0, a: 5, b: 2, d: 2, c: 14, x: 4, par: false }, PAR: EqEx = { k: 1, a: 3, b: 2, d: 1, c: 10, x: 2, par: true }, NONE: EqEx = { k: 2, a: 2, b: 3, d: 2, c: 5, x: 0, par: false }, ALL: EqEx = { k: 3, a: 2, b: 3, d: 2, c: 6, x: 0, par: true };
const GYM: Plans = { a: [3, 20], b: [5, 8], what: 'visits', each: 'a visit' };
export const EQ_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'eq1', examples: [], eq: ['balance'], plv: 0, part: 'basic', title: 'An equation is a balance', sub: 'Both sides weigh the same', pages: () => [
    { text: <>The = sign means both sides weigh the same: {eqEl(eqW(2, 3, 11))}. The balance is level.</>, pic: <Bal a={2} b={3} c={11} /> },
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
    { text: <>There are boxes on both sides: {eqEl(eqWords(SIDES))}. We want them on one side only.</>, pic: <Two e={SIDES} /> },
    { text: <>Take 2x from both sides first: {eqEl(eqWords(SIDES, 2))}. Level again.</>, pic: <Two e={SIDES} cues={[['both', { bx: 2 }]]} />, work: [ln('5x + 2 = 2x + 14', 'Take'), ln('3x + 2 = 14', 'Level')] },
    { text: <>Then take 2 from both sides: 3x = 12. Share into 3: x = <b>4</b>.</>, pic: <Two e={SIDES} from={{ bx: 2 }} cues={[['both', { rm: 2 }], ['3', { grp: 1 }], ['x', { one: 1 }]]} />, work: [ln('3x + 2 = 14', 'Then'), ln('3x = 12', 'Share'), ln('x = 4', '4', true)] },
  ] },
  { id: 'eq9', examples: [], eq: ['paren'], plv: 2, part: 'advanced', title: 'Parentheses', sub: '3(x + 2) = x + 10', pages: () => [
    { text: <>{eqEl(eqWords(PAR))}. Three bags, and in each bag a box and 2 weights.</>, pic: <Two e={PAR} /> },
    { text: <>Open the bags: the 3 multiplies <b>everything</b> inside. {eqEl(eqWords(PAR, 1))}.</>, pic: <Two e={PAR} cues={[['bags', { open: 1 }]]} />, work: [ln('3(x + 2) = x + 10', 'Open'), ln('3x + 6 = x + 10', 'inside')] },
    { text: <>Take x from both sides, then 6: 2x = 4. So x = <b>2</b>.</>, pic: <Two e={PAR} from={{ open: 1 }} cues={[['both', { bx: 2 }], ['6', { rm: 2 }], ['So', { grp: 1 }], ['=', { one: 1 }]]} />, work: [ln('2x + 6 = 10', 'both'), ln('2x = 4', '4'), ln('x = 2', '2', true)] },
  ] },
  { id: 'eq11', examples: [], eq: ['frac'], plv: 2, part: 'advanced', title: 'A fraction of x', sub: '1/2 x + 3 = 7', pages: () => [
    { text: <>{eqEl(partWords(HALF))}. On the left there is only half of a box, and 3 weights.</>, pic: <Bit e={HALF} /> },
    { text: <>Take 3 from both sides: half of x is 4. The whole box is two times that: x = <b>8</b>.</>, pic: <Bit e={HALF} cues={[['both', { rm: 2 }], ['two', { whole: 1 }]]} />, work: [ln('1/2 x = 4', 'is'), ln('x = 2 · 4 = 8', '=', true)] },
    { text: <>{eqEl(partWords(THIRDS))}. Take 1 from both sides: 2 thirds of x is 4.</>, pic: <Bit e={THIRDS} cues={[['both', { rm: 2 }]]} />, work: [ln('2/3 x = 4', 'is')] },
    { text: <>Share into 2 groups: one third is 2. Then 3 times that, and x is whole: x = <b>6</b>.</>, pic: <Bit e={THIRDS} from={{ rm: 2 }} cues={[['groups', { grp: 1 }], ['third', { one: 1 }], ['times', { whole: 1 }]]} />, work: [ln('1/3 x = 2', 'is'), ln('x = 3 · 2 = 6', '=', true)] },
  ] },
  { id: 'eq12', examples: [], eq: ['dec'], plv: 2, part: 'advanced', title: 'Decimals', sub: '1.5x + 0.5 = 6.5', pages: () => [
    { text: <>{eqEl(partWords(ONE5))}. A box and a half, and half of a weight.</>, pic: <Bit e={ONE5} /> },
    { text: <>Take 0.5 from both sides: {eqEl(partWords(ONE5, 3))}.</>, pic: <Bit e={ONE5} cues={[['both', { rm: 2 }]]} />, work: [ln('1.5x = 6', '=')] },
    { text: <>Divide by 1.5. Make both numbers 10 times bigger, and no decimals are left: 60 ÷ 15. So x = <b>4</b>.</>, pic: <Bit e={ONE5} from={{ rm: 2 }} cues={[['bigger', { grp: 1 }], ['left', { one: 1 }], ['=', { whole: 1 }]]} />, work: [ln('x = 60 ÷ 15', '15'), ln('x = 4', '=', true)] },
  ] },
  { id: 'eq10', examples: [], eq: ['count'], plv: 2, part: 'advanced', title: 'No solution, or every x', sub: '2x + 3 = 2x + 5', pages: () => [
    { text: <>{eqEl(eqWords(NONE))}. The same boxes on both sides, but different weights: never level.</>, pic: <Two e={NONE} from={{ tilt: 0.8 }} /> },
    { text: <>Take 2x from both sides: 3 = 5. That is never true: <b>no solution</b>.</>, pic: <Two e={NONE} from={{ tilt: 0.8 }} cues={[['both', { bx: 2 }]]} />, work: [ln('2x + 3 = 2x + 5', 'Take'), ln('3 = 5 ✗', 'never', true)] },
    { text: <>{eqEl(eqWords(ALL))}. Open the parentheses: both sides are the same.</>, pic: <Two e={ALL} cues={[['parentheses', { open: 1 }]]} />, work: [ln('2x + 6 = 2x + 6', 'same')] },
    { text: <>Take 2x from both sides: 6 = 6. That is always true: <b>every x</b> is a solution.</>, pic: <Two e={ALL} from={{ open: 1 }} cues={[['both', { bx: 2 }]]} />, work: [ln('6 = 6 ✓', 'always', true)] },
  ] },
  { id: 'eq8', examples: [], eq: ['story'], plv: 2, part: 'advanced', title: 'Equations in stories', sub: 'Write it, then solve it', pages: () => [
    { text: <>3 tickets and a $4 fee cost $25. Call a ticket x: 3x + 4 = 25. So 3x = 21 and x = <b>$7</b>.</>, pic: <Big><EqText a={3} b={4} c={25} big /></Big> },
  ] },
  // (it. 1238) for the harder Pro test
  { id: 'eq13', examples: [], eq: ['twoPar', 'sides'], plv: 3, part: 'advanced', title: 'Two parentheses', sub: '3(2x − 1) − 2(x + 4) = 5', pages: () => [
    { text: <>Two parentheses, and a minus before the second one. Open the first: 6x minus 3.</>, pic: <Say t="3(2x − 1) − 2(x + 4) = 5" />, work: [ln('6x − 3 …', '6x')] },
    { text: <>Careful with the second! The minus belongs to everything inside: minus 2x, and minus 8.</>, pic: <Say t="3(2x − 1) − 2(x + 4) = 5" />, work: [ln('6x − 3 − 2x − 8 = 5', '8')] },
    { text: <>Put them together: 4x minus 11 is 5. Add 11 to both sides, 4x is 16, and x is <b>4</b>.</>, pic: <Say t="6x − 3 − 2x − 8 = 5" />, work: [ln('4x − 11 = 5', 'is'), ln('4x = 16', '16'), ln('x = 4', '4', true)] },
    { text: <>And with parentheses on both sides? We open both. Then we take 3x from each side, as always.</>, pic: <Say t="5(x + 2) = 3(x − 1) + 21" />, work: [ln('5x + 10 = 3x + 18', 'open'), ln('2x + 10 = 18', 'take'), ln('x = 4', 'always', true)] },
  ] },
  { id: 'eq14', examples: [], eq: ['fracs', 'dec2'], plv: 3, part: 'advanced', title: 'Fractions twice', sub: '1/2 x + 1/3 x = 10', pages: () => [
    { text: <>Half of x and a third of x are 10 together. Fractions are hard to add, so let’s make them go away.</>, pic: <Say t="1/2 x + 1/3 x = 10" /> },
    { text: <>6 is the least common multiple of 2 and 3. So we take everything 6 times, on both sides: 3x plus 2x is 60.</>, pic: <Say t="1/2 x + 1/3 x = 10" />, work: [ln('6 · 1/2 x + 6 · 1/3 x = 6 · 10', 'times'), ln('3x + 2x = 60', '60')] },
    { text: <>That is 5x, and 60 divided by 5 is 12. So x is <b>12</b>. Half of it is 6, a third is 4: together 10!</>, pic: <Say t="3x + 2x = 60" />, work: [ln('5x = 60', '5x'), ln('x = 12', 'So', true), ln('6 + 4 = 10 ✓', 'together')] },
    { text: <>With decimals it goes the same way: 10 times everything, and they are gone.</>, pic: <Say t="0.4x + 1.5 = 0.2x + 3.5" />, work: [ln('4x + 15 = 2x + 35', 'everything'), ln('2x = 20, x = 10', 'gone', true)] },
  ] },
  { id: 'eq15', examples: [], eq: ['plans'], plv: 3, part: 'advanced', title: 'Which plan?', sub: 'When both cost the same', pages: () => [
    { text: <>A gym has two plans. Plan A is $20 once and $3 a visit. Plan B is only $8 once, but $5 a visit. Which one is cheaper?</>, pic: <PlansFig e={GYM} /> },
    { text: <>Call the visits x. When do both cost the same? We put the two plans on the two sides of one equation.</>, pic: <PlansFig e={GYM} />, work: [ln('3x + 20 = 5x + 8', 'equation')] },
    { text: <>Take 3x and 8 from both sides: 12 is 2x, so x is <b>6</b>. Here the two lines meet, at 38 dollars.</>, pic: <PlansFig e={GYM} met />, work: [ln('12 = 2x', 'is'), ln('x = 6', 'so', true)] },
    { text: <>For fewer than 6 visits B is cheaper, for more than 6 visits it is A.</>, pic: <PlansFig e={GYM} met />, work: [ln('5 visits: $35, $33', 'fewer'), ln('7 visits: $41, $43', 'more')] },
  ] },
  { id: 'eq16', examples: [], eq: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: a minus before the parentheses. Somebody writes minus 2x plus 8. But the minus belongs to the 4, too!</>, pic: <SheetMove lines={['20 − 2(x + 4) = 6', '20 − 2x + 8 = 6']} cues={['trap', 'writes', 'But']} bad={1} />, work: [ln('20 − 2x − 8 = 6', 'too', true)] },
    { text: <>The second trap: x’s on both sides, and somebody puts them together as 8x. But they stand on two sides. We take 3x from both!</>, pic: <SheetMove lines={['5x + 2 = 3x + 10', '8x + 2 = 10']} cues={['trap', 'puts', 'But']} bad={1} />, work: [ln('2x + 2 = 10', 'take', true)] },
    { text: <>And the third: to make the fractions go, somebody takes only the left side 6 times. But both sides need it!</>, pic: <SheetMove lines={['1/2 x + 1/3 x = 5', '3x + 2x = 5']} cues={['third', 'takes', 'But']} bad={1} />, work: [ln('3x + 2x = 30', 'both', true)] },
  ] },
];
