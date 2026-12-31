"use client";

// (it. 1209, Julian: "explain it well, so that the child understands, then strong examples of our own") the lessons of Two-Step Equations, grade 7. Each: Learn (the
// board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the questions of twoModel
import { type LessonDef } from './lessonExamples';
import { EqMove, PartMove, RoadMove, SheetMove, Swap } from '../EqMoves';
import { Bill, Rect, Row3, ln } from '../model/twoModel';
import { eqEl } from '../../operations/grade8/eqGeo';
import { eqWords } from '../../operations/grade8/eqBoth';
import { mk, partWords } from '../../operations/grade8/eqPart';
import { bagOf, lessOf, twoOf } from '../../operations/grade7/twoGeo';
import { THERE, roadWords } from '../../operations/grade7/chain';

const FIRST = { a: 2, b: 3, c: 11, x: 4 }, TWO = twoOf(3, 2, 4), LESS = lessOf(4, 2, 3), BAG = bagOf(3, 2, 2), NEG = { a: -2, b: 5, c: 11, x: -3 }, POS = { a: 3, b: 14, c: 2, x: -4 };
const HALF = mk(1, 2, 4, 3, false), THIRDS = mk(2, 3, 2, 1, false), ONE5 = mk(3, 2, 2, 0.5, true);
const all = (c: number) => ({ rm: 2, grp: 1, one: c });
export const TWO_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'ts1', examples: [], g8: ['one', 'two'], plv: 0, part: 'basic', title: 'There, and back', sub: 'Undo the last step first', pages: () => [
    { text: <>I think of a number. I multiply it by 2, then I add 3, and I get 11. What was my number?</>, pic: <RoadMove e={FIRST} cues={[['then', { go1: 1 }], ['and', { go2: 1 }], ['11', { end: 1 }]]} />, work: [ln('2x + 3 = 11', '11')] },
    { text: <>Think of your shoes: the sock first, then the shoe. To undo it, the shoe comes off first! So here: 3 was added last, so take it away first. 11 minus 3 is 8.</>, pic: <RoadMove e={FIRST} from={THERE} cues={[['away', { un1: 1 }], ['is', { v1: 1 }]]} />, work: [ln('2x = 11 − 3 = 8', 'is')] },
    { text: <>Before that it was multiplied by 2, so now divide by 2. 8 divided by 2 is 4. My number was <b>4</b>.</>, pic: <RoadMove e={FIRST} from={{ ...THERE, un1: 1, v1: 1 }} cues={[['now', { un2: 1 }], ['is', { v2: 1 }]]} />, work: [ln('2x = 8', 'Before'), ln('x = 4', 'is', true)] },
  ] },
  { id: 'ts2', examples: [], g8: ['two'], plv: 0, part: 'basic', title: 'Two steps on the balance', sub: '3x + 2 = 14', pages: () => [
    { text: <>{eqEl(eqWords(TWO))}. Three boxes and 2 weights are as heavy as 14 weights. The balance is level.</>, pic: <EqMove e={TWO} /> },
    { text: <>Take 2 weights off the left, and it tips. Take 2 off the right as well, and it is level again.</>, pic: <EqMove e={TWO} cues={[['left', { rm: 1 }], ['tips', { tilt: 1 }], ['well', { rm: 2 }], ['level', { tilt: 0 }]]} />, work: [ln('3x + 2 = 14', 'Take'), ln('3x = 12', 'level')] },
    { text: <>Now share both sides into 3 equal groups, and keep one group. One box weighs <b>4</b>.</>, pic: <EqMove e={TWO} from={{ rm: 2 }} cues={[['equal', { grp: 1 }], ['one', { one: 1 }]]} />, work: [ln('3x = 12', 'Now'), ln('x = 12 ÷ 3', 'equal'), ln('x = 4', 'weighs', true)] },
  ] },
  { id: 'ts3', examples: [], g8: ['minus'], plv: 1, part: 'basic', title: 'With a minus', sub: '4x − 2 = 10', pages: () => [
    { text: <>{eqEl(eqWords(LESS))}. How can a minus stand on a balance? As a balloon! It pulls up as much as a weight pushes down.</>, pic: <EqMove e={LESS} /> },
    { text: <>Two balloons, so put 2 weights on both sides. On the left, a balloon and a weight make zero, and they go away together.</>, pic: <EqMove e={LESS} cues={[['both', { rm: 1 }], ['away', { rm: 2 }]]} />, work: [ln('4x − 2 = 10', 'Two'), ln('4x = 10 + 2 = 12', 'together')] },
    { text: <>So 4 boxes weigh 12. Share into 4 equal groups: x = <b>3</b>. A minus is undone with a plus.</>, pic: <EqMove e={LESS} from={{ rm: 2 }} cues={[['equal', { grp: 1 }], ['=', { one: 1 }]]} />, work: [ln('4x = 12', 'So'), ln('x = 3', '3', true)] },
  ] },
  { id: 'ts4', examples: [], g8: ['check'], plv: 1, part: 'basic', title: 'Is it right?', sub: 'You never have to guess', pages: () => [
    { text: <>In math you can always see by yourself if you are right. Is x = 4 the answer of {eqEl('3x + 2 = 14')}? Put 4 in the place of x.</>, pic: <EqMove e={TWO} cues={[['Put', { xv: 4 }]]} />, work: [ln('3 · 4 + 2', 'place')] },
    { text: <>3 times 4 is 12, and 2 more is 14. The same as on the right, so yes!</>, pic: <EqMove e={TWO} from={{ xv: 4 }} />, work: [ln('3 · 4 = 12', 'is'), ln('12 + 2 = 14 ✓', '14', true)] },
    { text: <>And x = 5? 3 times 5 is 15, and 2 more is 17. That is not 14: too much. So 5 is not the answer.</>, pic: <EqMove e={TWO} from={{ xv: 4 }} cues={[['5', { xv: 5 }], ['not', { tilt: -0.8 }]]} />, work: [ln('3 · 5 + 2 = 17 ✗', '17', true)] },
  ] },
  { id: 'ts5', examples: [], g8: ['paren'], plv: 1, part: 'basic', title: 'Parentheses, two ways', sub: '3(x + 2) = 12', pages: () => [
    { text: <>{eqEl(eqWords(BAG))}. Three bags, all the same: a box and 2 weights in each one.</>, pic: <EqMove e={BAG} /> },
    { text: <>The short way: share first. 12 weights in 3 equal groups, 4 for each bag. Keep one bag: {eqEl('x + 2 = 4')}, so x = <b>2</b>.</>, pic: <EqMove e={BAG} cues={[['equal', { bag: 1 }], ['bag', {}], ['bag', { bag: 2 }], ['so', { bag: 3 }]]} />, work: [ln('3(x + 2) = 12', 'share'), ln('x + 2 = 12 ÷ 3 = 4', 'Keep'), ln('x = 2', 'so', true)] },
    { text: <>The other way: open the bags. 3 times x, and 3 times 2. The 3 belongs to <b>everything</b> inside: {eqEl('3x + 6 = 12')}.</>, pic: <EqMove e={BAG} cues={[['bags', { open: 1 }]]} />, work: [ln('3(x + 2) = 12', 'other'), ln('3x + 6 = 12', 'inside'), ln('3x = 6', '12')] },
    { text: <>The mistake that everybody makes once: {eqEl('3x + 2 = 12')}. Here only the box was multiplied, and the 2 was forgotten.</>, pic: <SheetMove lines={['3(x + 2) = 12', '3x + 2 = 12']} cues={['mistake', 'once', 'forgotten']} bad={1} /> },
  ] },
  { id: 'ts6', examples: [], g8: ['neg'], plv: 1, part: 'basic', title: 'Below zero', sub: '−2x + 5 = 11', pages: () => [
    { text: <>{eqEl(roadWords(NEG))}. A balance can’t weigh less than nothing, but we can always walk the road back. First: x times minus 2, then plus 5, and we are at 11.</>, pic: <RoadMove e={NEG} cues={[['then', { go1: 1 }], ['and', { go2: 1 }], ['at', { end: 1 }]]} /> },
    { text: <>Undo the last step: 5 was added, so take 5 away. 11 minus 5 is 6.</>, pic: <RoadMove e={NEG} from={THERE} cues={[['away', { un1: 1 }], ['is', { v1: 1 }]]} />, work: [ln('−2x + 5 = 11', 'Undo'), ln('−2x = 6', 'is')] },
    { text: <>Now divide by minus 2, not by 2: the sign belongs to the number. 6 and minus 2 have different signs, so the answer is below zero: x = <b>−3</b>.</>, pic: <RoadMove e={NEG} from={{ ...THERE, un1: 1, v1: 1 }} cues={[['not', { un2: 1 }], ['=', { v2: 1 }]]} />, work: [ln('−2x = 6', 'Now'), ln('x = 6 ÷ (−2)', 'sign'), ln('x = −3', '=', true)] },
    { text: <>One more: {eqEl(roadWords(POS))}. Take 14 away from 2, and you go below zero: minus 12. Divide by 3: x = <b>−4</b>.</>, pic: <RoadMove e={POS} from={THERE} cues={[['away', { un1: 1 }], ['minus', { v1: 1 }], ['by', { un2: 1 }], ['=', { v2: 1 }]]} />, work: [ln('3x + 14 = 2', 'One'), ln('3x = 2 − 14 = −12', '12'), ln('x = −4', '=', true)] },
  ] },
  // ——— Advanced ———
  { id: 'ts7', examples: [], g8: ['frac'], plv: 2, part: 'advanced', title: 'A fraction of x', sub: '1/2 x + 3 = 7', pages: () => [
    { text: <>{eqEl(partWords(HALF))}. On the left there is only half of a box, and 3 weights.</>, pic: <PartMove e={HALF} /> },
    { text: <>Take 3 off both sides: half of x is 4. Two halves make a whole box, so take it two times: x = <b>8</b>.</>, pic: <PartMove e={HALF} cues={[['both', { rm: 2 }], ['whole', { whole: 1 }]]} />, work: [ln('1/2 x + 3 = 7', 'Take'), ln('1/2 x = 4', 'is'), ln('x = 2 · 4 = 8', '=', true)] },
    { text: <>{eqEl(partWords(THIRDS))}. Take 1 off both sides: two thirds of x are 4. Cut the thirds apart: one third is 2.</>, pic: <PartMove e={THIRDS} cues={[['both', { rm: 2 }], ['apart', { grp: 1 }], ['third', { one: 1 }]]} />, work: [ln('2/3 x + 1 = 5', 'Take'), ln('2/3 x = 4', 'are'), ln('1/3 x = 2', 'is')] },
    { text: <>A whole box is three thirds: 3 times 2. So x = <b>6</b>.</>, pic: <PartMove e={THIRDS} from={all(1)} cues={[['three', { whole: 1 }]]} />, work: [ln('1/3 x = 2', 'whole'), ln('x = 3 · 2 = 6', '=', true)] },
  ] },
  { id: 'ts8', examples: [], g8: ['dec'], plv: 2, part: 'advanced', title: 'Decimals', sub: '1.5x + 0.5 = 6.5', pages: () => [
    { text: <>{eqEl(partWords(ONE5))}. A box and a half, and half of a weight. Nothing new: undo the last step first.</>, pic: <PartMove e={ONE5} /> },
    { text: <>Take 0.5 off both sides: 1.5 boxes weigh 6.</>, pic: <PartMove e={ONE5} cues={[['both', { rm: 2 }]]} />, work: [ln('1.5x + 0.5 = 6.5', 'Take'), ln('1.5x = 6', 'weigh')] },
    { text: <>Divide by 1.5. A trick: make both numbers 10 times bigger, and the decimals are gone. 60 divided by 15 is 4, so x = <b>4</b>.</>, pic: <PartMove e={ONE5} from={{ rm: 2 }} cues={[['bigger', { grp: 1 }], ['gone', { one: 1 }], ['so', { whole: 1 }]]} />, work: [ln('1.5x = 6', 'Divide'), ln('x = 60 ÷ 15', '15'), ln('x = 4', '=', true)] },
  ] },
  { id: 'ts9', examples: [], g8: ['like', 'multi'], plv: 2, part: 'advanced', title: 'Put it in order first', sub: '2(x − 3) + 5 = 17', pages: () => [
    { text: <>Some equations look long. First make them short. In {eqEl('4x + 3x − 6 = 29')} there are 4 x’s and 3 x’s. Together: 7 x’s. Now it is like the others, and x = <b>5</b>.</>, pic: <SheetMove lines={['4x + 3x − 6 = 29', '7x − 6 = 29', '7x = 35', 'x = 5']} cues={['In', 'Together', 'Now', '=']} /> },
    { text: <>And here? {eqEl('2(x − 3) + 5 = 17')}. Undo from the outside in: first the plus 5, then the 2, and what is inside comes last.</>, pic: <SheetMove lines={['2(x − 3) + 5 = 17', '2(x − 3) = 12', 'x − 3 = 6', 'x = 9']} cues={['here', 'then', 'and', 'last']} />, work: [ln('17 − 5 = 12', 'then'), ln('12 ÷ 2 = 6', 'and'), ln('6 + 3 = 9', 'last', true)] },
    { text: <>The hardest one: {eqEl('20 − 3(x + 2) = 5')}. The minus belongs to everything inside: minus 3x, and minus 6 as well. So {eqEl('14 − 3x = 5')}, and x = <b>3</b>.</>, pic: <SheetMove lines={['20 − 3(x + 2) = 5', '20 − 3x − 6 = 5', '14 − 3x = 5', '−3x = −9', 'x = 3']} cues={['hardest', 'well', 'So', 'and', '=']} />, work: [ln('−3 · (x + 2) = −3x − 6', 'well'), ln('x = −9 ÷ (−3) = 3', '3', true)] },
  ] },
  { id: 'ts10', examples: [], g8: ['write', 'story', 'taxi'], plv: 3, part: 'advanced', title: 'From a story to an equation', sub: 'What is paid once? What for each?', pages: () => [
    { text: <>A taxi costs $4 to start, and then $2.50 a mile. You pay $19. How many miles did you go?</>, pic: <Bill rows={[['Start', '$4'], ['Each mile', '$2.50']]} all="$19" /> },
    { text: <>Two questions help. What do we not know? The miles: call them x. And what is paid for each mile, and what only once? 2.50 for each one, and 4 once.</>, pic: <Swap cues={['And']} a={<Bill rows={[['Start', '$4'], ['Each mile', '$2.50']]} all="$19" />} b={<Bill rows={[['Start', '$4'], ['x miles', '$2.50 · x']]} all="$19" />} />, work: [ln('2.50x', 'each'), ln('2.50x + 4 = 19', 'once')] },
    { text: <>Now it is an equation like all the others. Take 4 from both sides: 15. Divide by 2.50: x = <b>6</b>. You went 6 miles.</>, pic: <Swap cues={['went']} a={<Bill rows={[['Start', '$4'], ['x miles', '$2.50 · x']]} all="$19" />} b={<Bill rows={[['Start', '$4'], ['6 miles', '$15']]} all="$19" />} />, work: [ln('2.50x + 4 = 19', 'Now'), ln('2.50x = 15', '15'), ln('x = 6', '=', true)] },
  ] },
  { id: 'ts11', examples: [], g8: ['peri', 'consec'], plv: 3, part: 'advanced', title: 'One name for all of it', sub: 'Everything said with one x', pages: () => [
    { text: <>A rectangle is 3 inches longer than it is wide. All the way around it is 26 inches. We don’t know the width, so call it x. Then the length is {eqEl('x + 3')}.</>, pic: <Swap cues={['length']} a={<Rect w="?" l="?" />} b={<Rect w="x" l="x + 3" />} />, work: [ln('width = x', 'call'), ln('length = x + 3', 'length')] },
    { text: <>Around it: two widths and two lengths. Put the x’s together, 4 of them, and the two threes: {eqEl('4x + 6 = 26')}. So x = <b>5</b>. It is 5 wide and 8 long.</>, pic: <Swap cues={['wide']} a={<Rect w="x" l="x + 3" />} b={<Rect w="5" l="8" />} />, work: [ln('2x + 2(x + 3) = 26', 'lengths'), ln('4x + 6 = 26', 'threes'), ln('x = 5', 'So', true)] },
    { text: <>Three numbers one after the other add up to 48. The smallest is x, the next are {eqEl('x + 1')} and {eqEl('x + 2')}.</>, pic: <Swap cues={['next']} a={<Row3 t={['?', '?', '?']} />} b={<Row3 t={['x', 'x + 1', 'x + 2']} />} />, work: [ln('x + (x + 1) + (x + 2) = 48', 'next')] },
    { text: <>Three x’s, and 1 plus 2 is 3: {eqEl('3x + 3 = 48')}. So 3x is 45, and x = <b>15</b>. The numbers are 15, 16 and 17.</>, pic: <Swap cues={['are']} a={<Row3 t={['x', 'x + 1', 'x + 2']} />} b={<Row3 t={['15', '16', '17']} />} />, work: [ln('3x + 3 = 48', 'is'), ln('3x = 45', '45'), ln('x = 15', '=', true)] },
  ] },
  { id: 'ts12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>Trap one: the parentheses. {eqEl('2(x + 6) = 20')} is not {eqEl('2x + 6 = 20')}. The 2 belongs to the 6 as well: {eqEl('2x + 12 = 20')}.</>, pic: <SheetMove lines={['2(x + 6) = 20', '2x + 6 = 20', '2x = 14', 'x = 7']} cues={['belongs']} bad={1} />, work: [ln('2x + 12 = 20', 'well'), ln('x = 4', '20', true)] },
    { text: <>Trap two: a minus undone with a minus. To undo minus 8, you add 8.</>, pic: <SheetMove lines={['4x − 8 = 20', '4x = 12', 'x = 3']} cues={['To']} bad={1} />, work: [ln('4x = 20 + 8 = 28', 'add'), ln('x = 7', '8', true)] },
    { text: <>Trap three: the lost sign. 12 divided by minus 3 is minus 4, not 4.</>, pic: <SheetMove lines={['−3x + 5 = 17', '−3x = 12', 'x = 4']} cues={['not']} bad={2} />, work: [ln('x = 12 ÷ (−3)', 'by'), ln('x = −4', 'is', true)] },
    { text: <>How do you catch them all? Put your answer back in. With x = 4, minus 3 times 4, plus 5, is minus 7. That is not 17, so something went wrong.</>, pic: <SheetMove lines={['−3 · 4 + 5 = −7', '−7 is not 17']} cues={['is', 'not', 'wrong']} bad={1} />, work: [ln('−3 · (−4) + 5 = 17 ✓', 'wrong', true)] },
  ] },
];
