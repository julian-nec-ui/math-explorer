"use client";

// (it. 1224) the lessons of Number Line, grade 6. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with
// the questions of nlModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { Axis, Sea, nn } from '../model/nlModel';
import type { LineLook, OnAxis, SeaLook } from '../../operations/grade6/nlGeo';

const ax = (a: number, b?: number, m = 8, parts?: number, c?: number) => { const e: OnAxis = { lo: -m, hi: m, a, b, parts, c }; return function Pic(s: LineLook) { return <Axis e={e} s={s} />; }; }, sea = (a: number, b: number) => function Pic(s: SeaLook) { return <Sea a={a} b={b} s={s} />; };
export const NL_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'nl1', examples: [], g8: ['read'], plv: 0, part: 'basic', title: 'Below zero', sub: 'To the left of 0', pages: () => [
    { text: <>We know the numbers to the right of zero: 1, 2, 3. But the line goes on to the left too! There are the numbers <b>below zero</b>.</>, pic: <DrawMove<LineLook> cues={[['right', { bon: 1 }], ['below', { on: 1 }]]} draw={ax(-4, 3)} /> },
    { text: <>Let’s begin at zero, and walk 4 steps to the left. We write it with a minus, and say negative 4.</>, pic: <DrawMove<LineLook> from={{ hop: 0 }} cues={[['begin', { on: 1 }], ['walk', { hop: 1 }]]} draw={ax(-4)} />, work: [nn('[−4]', 'minus', true)] },
    { text: <>And 4 steps to the right? That is only 4, without a sign. Zero is in the middle: it is neither.</>, pic: <DrawMove<LineLook> from={{ on: 1, hop: 0 }} cues={[['right', { hop: 1 }]]} draw={ax(4)} />, work: [nn('<4>', 'only')] },
  ] },
  { id: 'nl2', examples: [], g8: ['write'], plv: 0, part: 'basic', title: 'Where do we meet them?', sub: 'Cold, deep, and money owed', pages: () => [
    { text: <>In winter it can be 6 degrees below zero. We write negative 6.</>, pic: <DrawMove<LineLook> from={{ hop: 0, on: 1 }} cues={[['below', { hop: 1 }]]} draw={ax(-6)} />, work: [nn('[−6°]', 'write', true)] },
    { text: <>At the sea, zero is the water. A bird at 8 feet flies over it, and a fish at negative 10 swims under it.</>, pic: <DrawMove<SeaLook> cues={[['bird', { a: 1 }], ['fish', { b: 1 }]]} draw={sea(8, -10)} />, work: [nn('<8> feet', 'bird'), nn('[−10] feet', 'fish')] },
    { text: <>And with money: you have 5 dollars, that is 5. You owe 5 dollars, that is negative 5.</>, pic: <DrawMove<LineLook> cues={[['have', { on: 1 }], ['owe', { bon: 1 }]]} draw={ax(5, -5)} />, work: [nn('<5>', 'have'), nn('[−5]', 'owe')] },
  ] },
  { id: 'nl3', examples: [], g8: ['opp'], plv: 0, part: 'basic', title: 'Opposites', sub: 'As far, on the other side', pages: () => [
    { text: <>5 lies to the right of zero. Which number is as far on the other side? Negative 5. They are <b>opposites</b>.</>, pic: <DrawMove<LineLook> from={{ on: 1 }} cues={[['other', { flip: 1 }]]} draw={ax(5)} />, work: [nn('<5> ↔ [−5]', 'opposites', true)] },
    { text: <>It goes the other way too: the opposite of negative 3 is 3. Over it goes!</>, pic: <DrawMove<LineLook> from={{ on: 1 }} cues={[['is', { flip: 1 }]]} draw={ax(-3)} />, work: [nn('−([−3]) = <3>', 'is', true)] },
    { text: <>So a minus in front of a number means: the opposite. And the opposite of zero is zero.</>, pic: <DrawMove<LineLook> from={{ on: 1, flip: 1 }} draw={ax(-3)} />, work: [nn('−{0} = {0}', 'zero')] },
  ] },
  { id: 'nl4', examples: [], g8: ['abs', 'both'], plv: 1, part: 'basic', title: 'Absolute value', sub: 'How far from zero?', pages: () => [
    { text: <>How far is negative 6 from zero? Let’s count the steps: 6. Only how far, not to which side.</>, pic: <DrawMove<LineLook> from={{ on: 1, hop: 0 }} cues={[['count', { hop: 1 }], ['far', { d: 1 }]]} draw={ax(-6)} /> },
    { text: <>That is the <b>absolute value</b>. We write two straight lines around the number, and it is 6.</>, pic: <DrawMove<LineLook> from={{ on: 1, hop: 1, d: 1 }} draw={ax(-6)} />, work: [nn('|[−6]| = ~6~', '6', true)] },
    { text: <>And 6 is also 6 steps from zero. So both of them have the absolute value 6. It is never below zero!</>, pic: <DrawMove<LineLook> from={{ on: 1, d: 1 }} cues={[['also', { bon: 1, bd: 1 }]]} draw={ax(-6, 6)} />, work: [nn('|<6>| = |[−6]| = ~6~', 'both', true)] },
  ] },
  { id: 'nl5', examples: [], g8: ['cmp'], plv: 1, part: 'basic', title: 'Which is greater?', sub: 'The one more to the right', pages: () => [
    { text: <>Which is greater, negative 7 or negative 3? Let’s put them on the line. To the right the numbers get greater.</>, pic: <DrawMove<LineLook> cues={[['put', { on: 1, bon: 1 }], ['right', { more: 1 }]]} draw={ax(-7, -3)} /> },
    { text: <>Negative 3 is more to the right, so it is greater. It is warmer at negative 3 degrees than at negative 7.</>, pic: <DrawMove<LineLook> from={{ on: 1, bon: 1, more: 1 }} draw={ax(-7, -3)} />, work: [nn('[−3] > [−7]', 'greater', true)] },
    { text: <>And every number below zero is less than zero, and less than any number above it. Negative 7 is less than 1!</>, pic: <DrawMove<LineLook> cues={[['less', { on: 1, bon: 1 }]]} draw={ax(-7, 1)} />, work: [nn('[−7] < <1>', '1')] },
  ] },
  { id: 'nl6', examples: [], g8: ['order'], plv: 1, part: 'basic', title: 'Put them in order', sub: 'From left to right', pages: () => [
    { text: <>Negative 5, 3 and negative 8. Which is the least? The one farthest to the left: negative 8.</>, pic: <DrawMove<LineLook> cues={[['left', { con: 1 }]]} draw={ax(-5, 3, 9, undefined, -8)} />, work: [nn('[−8]', 'left')] },
    { text: <>Then comes negative 5, and at last 3. From left to right, they are in order.</>, pic: <DrawMove<LineLook> from={{ con: 1 }} cues={[['comes', { on: 1 }], ['last', { bon: 1 }]]} draw={ax(-5, 3, 9, undefined, -8)} />, work: [nn('[−8] < [−5] < <3>', 'order', true)] },
  ] },
  // ——— Advanced ———
  { id: 'nl7', examples: [], g8: ['frac'], plv: 2, part: 'advanced', title: 'In between', sub: 'Halves and quarters below zero', pages: () => [
    { text: <>Between negative 1 and negative 2 there is room too. Let’s cut that step into 4 equal parts.</>, pic: <DrawMove<LineLook> cues={[['cut', { cut: 1 }]]} draw={ax(-1.75, undefined, 4, 4)} /> },
    { text: <>From negative 1 we take three parts to the left. There is negative 1 and 3 quarters.</>, pic: <DrawMove<LineLook> from={{ cut: 1 }} cues={[['There', { on: 1 }]]} draw={ax(-1.75, undefined, 4, 4)} />, work: [nn('[−1 3/4] = [−1.75]', 'quarters', true)] },
    { text: <>Careful, we go to the left! Negative 1 and 3 quarters is nearer to negative 2, not to zero.</>, pic: <DrawMove<LineLook> from={{ cut: 1, on: 1 }} draw={ax(-1.75, undefined, 4, 4)} />, work: [nn('[−2] < [−1 3/4] < [−1]', 'nearer')] },
  ] },
  { id: 'nl8', examples: [], g8: ['apart', 'sea'], plv: 2, part: 'advanced', title: 'How far apart?', sub: 'On two sides of zero', pages: () => [
    { text: <>How far is it from negative 4 to 5? They are on two sides of zero. First 4 steps to zero, then 5 more.</>, pic: <DrawMove<LineLook> from={{ on: 1, bon: 1 }} cues={[['steps', { d: 1 }], ['more', { bd: 1 }]]} draw={ax(-4, 5)} />, work: [nn('|[−4]| = ~4~', 'First'), nn('|<5>| = ~5~', 'more')] },
    { text: <>So put them together: 4 plus 5 is 9.</>, pic: <DrawMove<LineLook> from={{ on: 1, bon: 1, d: 1, bd: 1 }} cues={[['together', { sum: 1 }]]} draw={ax(-4, 5)} />, work: [nn('~4~ + ~5~ = ^9^', '9', true)] },
    { text: <>And from negative 7 to negative 3? Both are on the same side. So take away: 7 minus 3 is 4.</>, pic: <DrawMove<LineLook> from={{ on: 1, bon: 1 }} cues={[['take', { sum: 1 }]]} draw={ax(-7, -3)} />, work: [nn('~7~ − ~3~ = ^4^', '4', true)] },
  ] },
  { id: 'nl9', examples: [], g8: ['twice'], plv: 2, part: 'advanced', title: 'The opposite of the opposite', sub: 'There and back again', pages: () => [
    { text: <>Take negative 4. Its opposite is 4, on the other side of zero.</>, pic: <DrawMove<LineLook> from={{ on: 1 }} cues={[['opposite', { flip: 1 }]]} draw={ax(-4)} />, work: [nn('−([−4]) = <4>', 'is')] },
    { text: <>And the opposite of that? We go back, and we are at negative 4 again. Two times over zero, and nothing has changed.</>, pic: <DrawMove<LineLook> from={{ on: 1 }} cues={[['back', { flip: 1 }]]} draw={ax(4)} />, work: [nn('−(−([−4])) = [−4]', 'again', true)] },
  ] },
  { id: 'nl10', examples: [], g8: ['absc', 'debt'], plv: 3, part: 'advanced', title: 'Less money, more debt', sub: 'Value and absolute value', pages: () => [
    { text: <>Mia has negative 2 dollars, and Leo has negative 6. Who has less? Leo: he is farther to the left.</>, pic: <DrawMove<LineLook> cues={[['Mia', { on: 1 }], ['Leo', { bon: 1 }]]} draw={ax(-2, -6)} />, work: [nn('[−6] < [−2]', 'farther', true)] },
    { text: <>But who owes more? Leo again! His absolute value is 6, Mia’s is only 2.</>, pic: <DrawMove<LineLook> from={{ on: 1, bon: 1 }} draw={ax(-2, -6)} />, work: [nn('|[−6]| > |[−2]|', 'absolute', true)] },
    { text: <>So below zero it turns around: the less the number is, the greater is its absolute value.</>, pic: <DrawMove<LineLook> from={{ on: 1, bon: 1 }} draw={ax(-2, -6)} /> },
  ] },
  { id: 'nl11', examples: [], g8: ['walk'], plv: 3, part: 'advanced', title: 'Over zero', sub: 'It gets warmer', pages: () => [
    { text: <>In the morning it is negative 3 degrees. Then it gets 8 degrees warmer. We go to the right.</>, pic: <DrawMove<LineLook> cues={[['is', { on: 1 }]]} draw={ax(-3, 5)} />, work: [nn('[−3°]', 'morning')] },
    { text: <>First 3 steps, up to zero. Of the 8 there are still 5 left. So we end at 5 degrees.</>, pic: <DrawMove<LineLook> from={{ on: 1 }} cues={[['steps', { d: 1 }], ['left', { bd: 1 }], ['end', { bon: 1 }]]} draw={ax(-3, 5)} />, work: [nn('8 − 3 = 5', 'left'), nn('<5°>', 'end', true)] },
  ] },
  { id: 'nl12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: 8 is more than 3, so somebody thinks that negative 8 is more too. No! It is farther to the left.</>, pic: <SheetMove lines={['8 > 3', '−8 > −3']} cues={['8', 'thinks', 'No']} bad={1} />, work: [nn('[−8] < [−3]', 'left', true)] },
    { text: <>The second trap: an absolute value with a minus. A distance is never below zero.</>, pic: <SheetMove lines={['−5 is 5 steps away', '|−5| = −5']} cues={['second', 'minus', 'never']} bad={1} />, work: [nn('|[−5]| = ~5~', 'distance', true)] },
    { text: <>And the third: from negative 4 to 6, somebody takes away. But they are on two sides of zero, so we add.</>, pic: <SheetMove lines={['from −4 to 6', '6 − 4 = 2']} cues={['third', 'takes', 'sides']} bad={1} />, work: [nn('4 + 6 = ^10^', 'add', true)] },
  ] },
];
