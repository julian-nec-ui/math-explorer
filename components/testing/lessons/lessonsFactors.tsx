"use client";

// (it. 1237) the lessons of GCF & LCM, grade 6. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the
// questions of glModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { pw } from '../../math/power';
import { nn } from '../model/nlModel';
import { JumpsP, ListsP, PullP, RingsP, RowsP, TreeP } from '../model/glModel';
import { Put } from '../model/poModel';
import type { JumpLook, ListsLook, PullLook, RingsLook, RowsLook, TreeLook } from '../../operations/grade6/glGeo';

const rows = (n: number) => function Pic(s: RowsLook) { return <RowsP n={n} s={{ r: 1, ...s }} />; }, lists = (a: number, b: number) => function Pic(s: ListsLook) { return <ListsP a={a} b={b} s={s} />; }, jumps = (a: number, b: number) => function Pic(s: JumpLook) { return <JumpsP a={a} b={b} s={s} />; }, tree = (n: number) => function Pic(s: TreeLook) { return <TreeP n={n} s={s} />; }, rings = (a: number, b: number) => function Pic(s: RingsLook) { return <RingsP a={a} b={b} s={s} />; }, pull = (s: PullLook) => <PullP a={18} b={24} s={s} />;
const LAID: ListsLook = { a: 1, b: 1, com: 1, best: 1 };
export const GL_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'gl1', examples: [], g8: ['fac', 'allf'], plv: 0, part: 'basic', title: 'Factors', sub: 'What goes into a number?', pages: () => [
    { text: <>12 little squares in one row. Now let’s put them in 2 rows: 6 in each, nothing left over. So 2 and 6 are <b>factors</b> of 12.</>, pic: <DrawMove<RowsLook> cues={[['squares', { n: 1 }], ['one', { got: 1 }], ['rows', { r: 2 }], ['factors', { got: 2 }]]} draw={rows(12)} />, work: [nn('2 · 6 = [12]', 'factors')] },
    { text: <>In 3 rows there are 4 in each. That is good, too. But in 5 rows? 2 are left over, so 5 is not a factor.</>, pic: <DrawMove<RowsLook> from={{ n: 1, r: 2, got: 2 }} cues={[['rows', { r: 3 }], ['good', { got: 3 }], ['rows', { r: 5 }]]} draw={rows(12)} />, work: [nn('3 · 4 = [12]', 'good'), nn('5: <2 left over>', 'left')] },
    { text: <>So 12 has six factors, and they come in pairs: 1 and 12, 2 and 6, 3 and 4.</>, pic: <DrawMove<RowsLook> from={{ n: 1, r: 5, got: 3 }} cues={[['pairs', { r: 3 }]]} draw={rows(12)} />, work: [nn('{1, 2, 3, 4, 6, 12}', 'pairs', true)] },
  ] },
  { id: 'gl2', examples: [], g8: ['prime'], plv: 0, part: 'basic', title: 'Prime numbers', sub: 'Only 1 and itself', pages: () => [
    { text: <>7 squares in one row. In 2 rows one is left over, and in 3 rows, too. Only one row works, or 7 rows of 1.</>, pic: <DrawMove<RowsLook> cues={[['squares', { n: 1, got: 1 }], ['rows', { r: 2 }], ['3', { r: 3 }], ['Only', { r: 1 }]]} draw={rows(7)} />, work: [nn('[7] = 1 · 7', 'works')] },
    { text: <>A number like that is a <b>prime number</b>. Only 1 and the number itself go into it. The first ones are 2, 3, 5, 7, 11 and 13.</>, pic: <DrawMove<RowsLook> from={{ n: 1, r: 1, got: 1 }} draw={rows(7)} />, work: [nn('^2, 3, 5, 7, 11, 13^ …', 'first', true)] },
    { text: <>And 9? That is 3 rows of 3. So 9 is not prime. And 1 is not prime either, it has only one factor.</>, pic: <DrawMove<RowsLook> from={{ n: 1, r: 1, got: 1 }} cues={[['rows', { r: 3 }], ['So', { got: 2 }]]} draw={rows(9)} />, work: [nn('[9] = 3 · 3', 'So')] },
  ] },
  { id: 'gl3', examples: [], g8: ['gcf'], plv: 1, part: 'basic', title: 'The GCF', sub: 'Greatest common factor', pages: () => [
    { text: <>Here are the factors of 18. And here are the factors of 24, under them.</>, pic: <DrawMove<ListsLook> cues={[['factors', { a: 1 }], ['factors', { b: 1 }]]} draw={lists(18, 24)} />, work: [nn('[1, 2, 3, 6, 9, 18]', '18'), nn('<1, 2, 3, 4, 6, 8, 12, 24>', '24')] },
    { text: <>Four of them are in both lists: 1, 2, 3 and 6. They are <b>common</b> factors.</>, pic: <DrawMove<ListsLook> from={{ a: 1, b: 1 }} cues={[['both', { com: 1 }]]} draw={lists(18, 24)} />, work: [nn('in both: {1, 2, 3, 6}', 'both')] },
    { text: <>And the greatest one is 6. That is the <b>greatest common factor</b>, in short the GCF.</>, pic: <DrawMove<ListsLook> from={{ a: 1, b: 1, com: 1 }} cues={[['greatest', { best: 1 }]]} draw={lists(18, 24)} />, work: [nn('GCF([18], <24>) = ^6^', 'common', true)] },
  ] },
  { id: 'gl4', examples: [], g8: ['mult', 'lcm'], plv: 1, part: 'basic', title: 'The LCM', sub: 'Least common multiple', pages: () => [
    { text: <>We jump 4 every time: 4, 8, 12, 16 and so on. These are the <b>multiples</b> of 4.</>, pic: <DrawMove<JumpLook> cues={[['jump', { a: 1 }]]} draw={jumps(4, 6)} />, work: [nn('[4, 8, 12, 16] …', 'multiples')] },
    { text: <>Somebody else jumps 6 every time: 6, 12, 18. Where do both land? On 12!</>, pic: <DrawMove<JumpLook> from={{ a: 1 }} cues={[['jumps', { b: 1 }], ['both', { meet: 1 }]]} draw={jumps(4, 6)} />, work: [nn('<6, 12, 18> …', '18'), nn('both: {12, 24, 36} …', 'both')] },
    { text: <>They meet again at 24, but 12 is the first one. It is the <b>least common multiple</b>, in short the LCM.</>, pic: <DrawMove<JumpLook> from={{ a: 1, b: 1, meet: 1 }} draw={jumps(4, 6)} />, work: [nn('LCM([4], <6>) = ^12^', 'least', true)] },
  ] },
  { id: 'gl5', examples: [], g8: ['pf'], plv: 1, part: 'basic', title: 'Prime factors', sub: 'A tree, down to the primes', pages: () => [
    { text: <>We take 36 apart. It is 6 times 6. And each 6 is 2 times 3.</>, pic: <DrawMove<TreeLook> from={{ k: 0 }} cues={[['6', { k: 1 }], ['each', { k: 2 }]]} draw={tree(36)} />, work: [nn('36 = 6 · 6', 'times')] },
    { text: <>2 and 3 are prime, so we stop. 36 is 2 times 2 times 3 times 3. Written short, with exponents.</>, pic: <DrawMove<TreeLook> from={{ k: 2 }} cues={[['prime', { lit: 1 }]]} draw={tree(36)} />, work: [nn('36 = 2 · 2 · 3 · 3', 'is'), nn(`36 = ^${pw(2, 2)} · ${pw(3, 2)}^`, 'short', true)] },
  ] },
  { id: 'gl6', examples: [], g8: ['out', 'outg'], plv: 1, part: 'basic', title: 'Pull it out', sub: 'A factor out of a sum', pages: () => [
    { text: <>18 plus 24, as two rectangles. Both can be 6 high, because 6 is their GCF. Then they are 3 and 4 long.</>, pic: <DrawMove<PullLook> cues={[['18', { one: 1 }], ['24', { two: 1 }], ['high', { cut: 1 }]]} draw={pull} />, work: [nn('[18] = 6 · [3]', '3'), nn('<24> = 6 · <4>', '4')] },
    { text: <>We push them together. Now it is one rectangle: 6 high, and 3 plus 4 long. The 6 stands in front of the parentheses.</>, pic: <DrawMove<PullLook> from={{ one: 1, two: 1, cut: 1 }} cues={[['push', { join: 1 }]]} draw={pull} />, work: [nn('[18] + <24> = ^6^ · ([3] + <4>)', 'front', true)] },
    { text: <>With only 2 in front it would be right, too. But inside there would be 9 and 12, and both can still be divided by 3.</>, pic: <DrawMove<PullLook> from={{ one: 1, two: 1, cut: 1, join: 1 }} cues={[['2', { v: 2 }]]} draw={pull} />, work: [nn('2 · (9 + 12): not the greatest', 'still')] },
  ] },
  // ——— Advanced ———
  { id: 'gl7', examples: [], g8: ['gprime'], plv: 2, part: 'advanced', title: 'GCF from the primes', sub: 'What both have', pages: () => [
    { text: <>The primes of 12 go into one circle, the primes of 18 into the other one.</>, pic: <DrawMove<RingsLook> cues={[['12', { a: 1 }], ['18', { b: 1 }]]} draw={rings(12, 18)} />, work: [nn('[12 = 2 · 2 · 3]', '12'), nn('<18 = 2 · 3 · 3>', '18')] },
    { text: <>Both have a 2 and a 3. They go into the middle. 2 times 3 is 6: the greatest common factor.</>, pic: <DrawMove<RingsLook> from={{ a: 1, b: 1 }} cues={[['middle', { mid: 1 }], ['times', { gcf: 1 }]]} draw={rings(12, 18)} />, work: [nn('GCF = {2 · 3} = ^6^', 'is', true)] },
  ] },
  { id: 'gl8', examples: [], g8: ['lprime'], plv: 2, part: 'advanced', title: 'LCM from the primes', sub: 'Everything, but only once', pages: () => [
    { text: <>The same two circles. For the least common multiple we need everything in them: what both have, but only once.</>, pic: <DrawMove<RingsLook> from={{ a: 1, b: 1 }} cues={[['both', { mid: 1 }]]} draw={rings(12, 18)} />, work: [nn('in both: {2 · 3}', 'both')] },
    { text: <>So 2 times 2 times 3 times 3. That is 36. Every prime of 12 is in it, and every prime of 18, too.</>, pic: <DrawMove<RingsLook> from={{ a: 1, b: 1, mid: 1 }} cues={[['So', { gcf: 1, lcm: 1 }]]} draw={rings(12, 18)} />, work: [nn('LCM = 2 · 2 · 3 · 3 = ^36^', 'is', true)] },
  ] },
  { id: 'gl9', examples: [], g8: ['bags', 'bus', 'which'], plv: 2, part: 'advanced', title: 'Which one is it?', sub: 'GCF or LCM, in stories', pages: () => [
    { text: <>18 apples and 24 pears, in bags that are all the same. How many bags at most? We share, so the number must go into both: the GCF.</>, pic: <DrawMove<ListsLook> cues={[['apples', { a: 1 }], ['pears', { b: 1 }], ['both', { com: 1, best: 1 }]]} draw={lists(18, 24)} />, work: [nn('we share: ^GCF = 6^ bags', 'both', true)] },
    { text: <>One bus leaves every 4 minutes, another one every 6. When do they leave together again? We go on, until they meet: the LCM.</>, pic: <DrawMove<JumpLook> cues={[['4', { a: 1 }], ['6', { b: 1 }], ['meet', { meet: 1 }]]} draw={jumps(4, 6)} />, work: [nn('we go on: ^LCM = 12^ minutes', 'meet', true)] },
    { text: <>So look: is something shared into equal parts? Then it is the GCF. Does something happen again and again? Then it is the LCM.</>, pic: <Put t="share: {GCF}, again: {LCM}" />, work: [nn('GCF: never greater than the numbers', 'shared'), nn('LCM: never less than the numbers', 'again')] },
  ] },
  { id: 'gl10', examples: [], g8: ['frac'], plv: 3, part: 'advanced', title: 'Fractions', sub: 'Simplest form in one step', pages: () => [
    { text: <>How do we simplify 18/24? We look for the greatest number that goes into both: 6.</>, pic: <DrawMove<ListsLook> cues={[['simplify', { a: 1, b: 1 }], ['greatest', { com: 1 }], ['both', { best: 1 }]]} draw={lists(18, 24)} />, work: [nn('GCF(18, 24) = {6}', '6')] },
    { text: <>18 divided by 6 is 3, and 24 divided by 6 is 4. So it is 3/4, in one step.</>, pic: <DrawMove<ListsLook> from={LAID} draw={lists(18, 24)} />, work: [nn('18/24 = ^3/4^', 'So', true)] },
    { text: <>And to add 1/4 and 1/6 we need the LCM of 4 and 6, that is 12. It is the least common denominator.</>, pic: <DrawMove<JumpLook> cues={[['LCM', { a: 1, b: 1 }], ['12', { meet: 1 }]]} draw={jumps(4, 6)} />, work: [nn('1/4 + 1/6 = 3/12 + 2/12 = ^5/12^', 'denominator', true)] },
  ] },
  { id: 'gl11', examples: [], g8: ['three', 'rel'], plv: 3, part: 'advanced', title: 'Three numbers', sub: 'And a trick with the product', pages: () => [
    { text: <>The GCF of 12, 18 and 30? First two of them: 12 and 18 have 6. Then 6 and 30: 6 goes into 30, so it is 6.</>, pic: <DrawMove<ListsLook> cues={[['Then', { a: 1, b: 1 }], ['goes', { com: 1, best: 1 }]]} draw={lists(6, 30)} />, work: [nn('GCF(12, 18) = 6', 'have'), nn('GCF(6, 30) = ^6^', 'so', true)] },
    { text: <>And a trick: 12 times 18 is 216. And GCF times LCM, 6 times 36, is 216, too! That is always so.</>, pic: <DrawMove<RingsLook> from={{ a: 1, b: 1, mid: 1 }} cues={[['GCF', { gcf: 1 }], ['LCM', { lcm: 1 }]]} draw={rings(12, 18)} />, work: [nn('[12] · <18> = 216', '216'), nn('{6} · {36} = ^216^', 'too', true)] },
  ] },
  { id: 'gl12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: the LCM of 4 and 6. Somebody multiplies: 24. But both land on 12 before that!</>, pic: <SheetMove lines={['4 · 6 = 24', 'LCM = 24']} cues={['trap', 'multiplies', 'But']} bad={1} />, work: [nn('LCM = ^12^', '12', true)] },
    { text: <>The second trap: the primes of 20. Somebody stops at 4 times 5. But 4 is not prime!</>, pic: <SheetMove lines={['20 = 4 · 5', '4 and 5 are prime']} cues={['primes', 'stops', 'But']} bad={1} />, work: [nn('20 = ^2 · 2 · 5^', 'prime', true)] },
    { text: <>And the third: the two change places. Somebody says the GCF of 6 and 8 is 24. But a factor is never greater than the number!</>, pic: <SheetMove lines={['GCF = 24', 'LCM = 2']} cues={['third', 'says', 'But']} bad={0} />, work: [nn('GCF = ^2^, LCM = ^24^', 'factor', true)] },
  ] },
];
