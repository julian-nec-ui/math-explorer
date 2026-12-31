"use client";

// (it. 1217) the lessons of Two-Step Inequalities, grade 7. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and
// Try it with the questions of tiModel
import { type LessonDef } from './lessonExamples';
import { CashMove, LeanMove, LeapMove, RayMove, SheetMove, Swap, WordsMove } from '../EqMoves';
import { Bill, Say, ln } from '../model/twoModel';
import { eqEl } from '../../operations/grade8/eqGeo';
import { oneIq, type Cash, type OnLine, type TiEx } from '../../operations/grade7/tiGeo';

const ONE: TiEx = oneIq(3, '>', 4), TWO: TiEx = { a: 2, b: 3, sg: '≤', s: 4, lo: 0, hi: 10 };
const GT: OnLine = { n: 4, sg: '>', lo: 0, hi: 10 }, LE: OnLine = { n: 4, sg: '≤', lo: 0, hi: 10 }, NEG: OnLine = { n: -3, sg: '<', lo: -7, hi: 3 }, GE: OnLine = { n: -2, sg: '≥', lo: -7, hi: 3 }, HALF: OnLine = { n: 8, sg: '>', lo: 3, hi: 13 }, DEC: OnLine = { n: -4, sg: '≥', lo: -7, hi: 3 }, TALL: OnLine = { n: 48, sg: '≥', lo: 43, hi: 53 }, LIFT: OnLine = { n: 8, sg: '≤', lo: 3, hi: 13 }, UP: OnLine = { n: 3.5, sg: '≥', lo: 0, hi: 10 };
const FAIR: Cash = { have: 30, fee: 6, each: 5, most: 4 }, L = -0.5, R = 0.5, both = { ring: 1, fill: 1 };
export const TI_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'ti1', examples: [], g8: ['graph', 'check'], plv: 0, part: 'basic', title: 'Many answers', sub: 'x > 4 on the line', pages: () => [
    { text: <>An equation has one answer. An inequality has many! x is greater than 4: that can be 5, or 7, or 9.5, and it never ends.</>, pic: <RayMove e={GT} tries={[5, 7, 9.5]} cues={[['5', { m1: 1, v1: 1 }], ['7', { m2: 1, v2: 1 }], ['9.5', { m3: 1, v3: 1 }]]} />, work: [ln('x > 4', 'greater', true)] },
    { text: <>We can’t write them all down, so we show them on the line. Is 4 in? No: 4 is not greater than 4. So the ring at 4 stays empty. Everything to the right of it works.</>, pic: <RayMove e={GT} cues={[['ring', { ring: 1 }], ['right', { fill: 1 }]]} />, work: [ln('4 > 4 ✗', 'greater')] },
    { text: <>And {eqEl('x ≤ 4')}? The little line under the sign says: equal too. Now 4 is in, so the ring is full, and the color goes to the left.</>, pic: <RayMove e={LE} cues={[['ring', { ring: 1 }], ['goes', { fill: 1 }]]} />, work: [ln('4 ≤ 4 ✓', 'in', true)] },
  ] },
  { id: 'ti2', examples: [], g8: ['one'], plv: 0, part: 'basic', title: 'The same moves', sub: 'x + 3 > 7', pages: () => [
    { text: <>{eqEl('x + 3 > 7')}. A box and 3 weights are heavier than 7 weights. So the balance is not level: the left side is down.</>, pic: <LeanMove e={ONE} from={{ tilt: L }} /> },
    { text: <>We do the same as for an equation. Take 3 off the left, and 3 off the right as well. It still leans the same way.</>, pic: <LeanMove e={ONE} from={{ tilt: L }} cues={[['off', { rm: 1, tilt: 0.25 }], ['well', { rm: 2 }], ['leans', { tilt: L }]]} />, work: [ln('x + 3 > 7', 'Take'), ln('x > 4', 'leans', true)] },
    { text: <>So x is greater than 4. We put it on the line: an empty ring at 4, and everything to the right.</>, pic: <LeanMove e={ONE} from={{ rm: 2, tilt: L }} cues={[['line', { ln: 1 }], ['ring', { ring: 1 }], ['everything', { fill: 1 }]]} />, work: [ln('x > 4', 'greater', true)] },
  ] },
  { id: 'ti3', examples: [], g8: ['two'], plv: 1, part: 'basic', title: 'Two steps', sub: '2x + 3 ≤ 11', pages: () => [
    { text: <>{eqEl('2x + 3 ≤ 11')}. Two boxes and 3 weights are lighter than 11 weights, or just as heavy.</>, pic: <LeanMove e={TWO} from={{ tilt: R }} /> },
    { text: <>The last step first: take 3 off both sides. Then share both sides into 2 equal groups, and keep one.</>, pic: <LeanMove e={TWO} from={{ tilt: R }} cues={[['off', { rm: 1, tilt: 1 }], ['both', { rm: 2, tilt: R }], ['equal', { grp: 1 }], ['one', { one: 1 }]]} />, work: [ln('2x + 3 ≤ 11', 'last'), ln('2x ≤ 8', 'both'), ln('x ≤ 4', 'one', true)] },
    { text: <>x is less than 4, or equal to 4. So the ring at 4 is full, and everything to the left works.</>, pic: <LeanMove e={TWO} from={{ rm: 2, grp: 1, one: 1, tilt: R, ln: 1 }} cues={[['ring', { ring: 1 }], ['everything', { fill: 1 }]]} />, work: [ln('x ≤ 4', 'equal', true)] },
  ] },
  { id: 'ti4', examples: [], g8: ['check'], plv: 0, part: 'basic', title: 'Is it in?', sub: 'Put it in, and see', pages: () => [
    { text: <>You can always check a number by yourself. {eqEl('2x + 3 ≤ 11')}: is 3 in? 2 times 3 is 6, and 3 more is 9. That is less than 11, so yes!</>, pic: <RayMove e={LE} tries={[3, 5, 4]} from={both} cues={[['is', { m1: 1 }], ['yes', { v1: 1 }]]} />, work: [ln('2 · 3 + 3 = 9', '9'), ln('9 ≤ 11 ✓', 'yes', true)] },
    { text: <>And 5? 2 times 5 is 10, and 3 more is 13. That is too much, so 5 is not in.</>, pic: <RayMove e={LE} tries={[3, 5, 4]} from={{ ...both, m1: 1, v1: 1 }} cues={[['5', { m2: 1 }], ['not', { v2: 1 }]]} />, work: [ln('2 · 5 + 3 = 13', '13'), ln('13 ≤ 11 ✗', 'not', true)] },
    { text: <>The number at the ring is the one to be careful with. 4 gives exactly 11. The sign says equal too, so 4 is in.</>, pic: <RayMove e={LE} tries={[3, 5, 4]} from={{ ...both, m1: 1, v1: 1, m2: 1, v2: 1 }} cues={[['4', { m3: 1 }], ['in', { v3: 1 }]]} />, work: [ln('2 · 4 + 3 = 11', 'exactly'), ln('11 ≤ 11 ✓', 'equal', true)] },
  ] },
  { id: 'ti5', examples: [], g8: ['turns'], plv: 1, part: 'basic', title: 'Why the sign turns', sub: '2 < 5, but −2 > −5', pages: () => [
    { text: <>2 is less than 5: it stands more to the left. Now let’s multiply both by minus 1.</>, pic: <LeapMove e={{ p: 2, q: 5 }} />, work: [ln('2 < 5', 'less')] },
    { text: <>Both numbers jump over zero, to the other side. And look: now minus 5 stands more to the left! So minus 2 is greater than minus 5.</>, pic: <LeapMove e={{ p: 2, q: 5 }} cues={[['jump', { t: 1 }]]} />, work: [ln('−2 > −5', 'greater', true)] },
    { text: <>That is the one new rule. When we multiply or divide both sides by a negative number, the sign turns around.</>, pic: <LeapMove e={{ p: 2, q: 5 }} from={{ t: 1 }} />, work: [ln('−2x > 6', 'divide'), ln('x < −3', 'around', true)] },
  ] },
  { id: 'ti6', examples: [], g8: ['minus'], plv: 1, part: 'basic', title: 'With a minus', sub: '−2x + 5 > 11', pages: () => [
    { text: <>{eqEl('−2x + 5 > 11')}. First the easy part: take 5 from both sides. Taking away turns nothing.</>, pic: <Swap cues={['both']} a={<Say t="−2x + 5 > 11" />} b={<Say t="−2x > 6" />} />, work: [ln('−2x + 5 > 11', 'First'), ln('−2x > 6', 'both')] },
    { text: <>Now divide both sides by minus 2. That is a negative number, so the sign turns around: {eqEl('x < −3')}.</>, pic: <RayMove e={NEG} cues={[['around', { ring: 1 }], ['x', { fill: 1 }]]} />, work: [ln('−2x > 6', 'Now'), ln('x < −3', 'around', true)] },
    { text: <>Not sure? Try one number from the color, minus 4. Minus 2 times minus 4 is 8, and 5 more is 13. That is greater than 11: it works!</>, pic: <RayMove e={NEG} from={both} tries={[-4, 0]} cues={[['minus', { m1: 1 }], ['works', { v1: 1 }]]} />, work: [ln('−2 · (−4) + 5 = 13', '13'), ln('13 > 11 ✓', 'works', true)] },
    { text: <>And one from outside, 0. It gives only 5, and 5 is not greater than 11. So the color is on the right side.</>, pic: <RayMove e={NEG} from={{ ...both, m1: 1, v1: 1 }} tries={[-4, 0]} cues={[['0', { m2: 1 }], ['not', { v2: 1 }]]} />, work: [ln('−2 · 0 + 5 = 5 ✗', 'not', true)] },
  ] },
  // ——— Advanced ———
  { id: 'ti7', examples: [], g8: ['paren'], plv: 2, part: 'advanced', title: 'Parentheses', sub: '−3(x + 1) ≤ 3', pages: () => [
    { text: <>{eqEl('3(x + 2) > 12')}. The short way: divide both sides by 3 first. Then take 2 away: x is greater than <b>2</b>.</>, pic: <SheetMove lines={['3(x + 2) > 12', 'x + 2 > 4', 'x > 2']} cues={['short', 'divide', 'greater']} /> },
    { text: <>Now with a minus: {eqEl('−3(x + 1) ≤ 3')}. We divide by minus 3, so the sign turns: {eqEl('x + 1 ≥ −1')}.</>, pic: <SheetMove lines={['−3(x + 1) ≤ 3', 'x + 1 ≥ −1']} cues={['minus', 'turns']} /> },
    { text: <>Then take 1 away from both sides. That turns nothing: {eqEl('x ≥ −2')}. A full ring at minus 2, and everything to the right.</>, pic: <RayMove e={GE} cues={[['ring', { ring: 1 }], ['everything', { fill: 1 }]]} />, work: [ln('x + 1 ≥ −1', 'Then'), ln('x ≥ −2', 'nothing', true)] },
  ] },
  { id: 'ti8', examples: [], g8: ['frac', 'dec'], plv: 2, part: 'advanced', title: 'Fractions and decimals', sub: '1/2 x + 3 > 7', pages: () => [
    { text: <>Half of x, plus 3, is greater than 7. Take 3 from both sides: half of x is greater than 4. A whole x is two halves, so multiply by 2: x is greater than <b>8</b>.</>, pic: <RayMove e={HALF} cues={[['whole', { ring: 1 }], ['by', { fill: 1 }]]} />, work: [ln('1/2 x + 3 > 7', 'greater'), ln('1/2 x > 4', 'both'), ln('x > 8', 'multiply', true)] },
    { text: <>With decimals nothing is new: {eqEl('−0.5x + 1 ≤ 3')}. Take 1 from both sides, then divide by minus 0.5. It is negative, so the sign turns: {eqEl('x ≥ −4')}.</>, pic: <RayMove e={DEC} cues={[['negative', { ring: 1 }], ['turns', { fill: 1 }]]} />, work: [ln('−0.5x + 1 ≤ 3', 'decimals'), ln('−0.5x ≤ 2', 'both'), ln('x ≥ −4', 'turns', true)] },
  ] },
  { id: 'ti9', examples: [], g8: ['write'], plv: 2, part: 'advanced', title: 'At least, at most', sub: 'From words to a sign', pages: () => [
    { text: <>You must be at least 48 inches tall for this ride. Is 48 enough? Yes, and more is fine too. So at least means greater than or equal to.</>, pic: <RayMove e={TALL} cues={[['Yes', { ring: 1 }], ['fine', { fill: 1 }]]} />, work: [ln('x ≥ 48', 'greater', true)] },
    { text: <>An elevator takes at most 8 people. 8 are fine, and fewer are fine too, but not more. So at most means less than or equal to.</>, pic: <RayMove e={LIFT} cues={[['fine', { ring: 1 }], ['fewer', { fill: 1 }]]} />, work: [ln('x ≤ 8', 'less', true)] },
    { text: <>Careful: the words sound the wrong way around! At <b>least</b> goes up, and at <b>most</b> goes down. Ask yourself: is one more still fine?</>, pic: <WordsMove rows={[['At least 48', 'x ≥ 48'], ['At most 8', 'x ≤ 8'], ['More than 5', 'x > 5'], ['Fewer than 5', 'x < 5']]} cues={['least', 'most', 'Ask', 'one']} /> },
  ] },
  { id: 'ti10', examples: [], g8: ['story', 'spend'], plv: 2, part: 'advanced', title: 'How much money is enough?', sub: 'At most: round down', pages: () => [
    { text: <>You go to a fair with $30. The ticket costs $6, and every ride $5. How many rides can you take, at most?</>, pic: <CashMove e={FAIR} from={{ n: 0 }} cues={[['rides', { n: 1 }]]} /> },
    { text: <>x rides cost 5x dollars, and the ticket 6 more. All of it is at most 30: {eqEl('5x + 6 ≤ 30')}. Take 6 away, and 24 dollars are left.</>, pic: <CashMove e={FAIR} from={{ n: 0 }} cues={[['away', { off: 1 }]]} />, work: [ln('5x + 6 ≤ 30', 'most'), ln('5x ≤ 24', 'left')] },
    { text: <>24 divided by 5 is 4.8. Can you take 4.8 rides? No, only whole ones: <b>4</b> rides at most. A fifth ride would cost too much.</>, pic: <CashMove e={FAIR} from={{ n: 0, off: 1 }} cues={[['divided', { cut: 1 }], ['whole', { n: 4 }], ['much', { n: 5 }]]} />, work: [ln('x ≤ 4.8', 'is'), { l: <span className="not-italic">4 rides</span>, at: 'most', big: true }] },
  ] },
  { id: 'ti11', examples: [], g8: ['least', 'score'], plv: 3, part: 'advanced', title: 'When to round up', sub: 'At least: enough of it', pages: () => [
    { text: <>Mia needs at least 50 eggs and has 8 already. A box holds 12. How many boxes are enough?</>, pic: <Bill rows={[['Has already', '8'], ['Each box', '12']]} all="at least 50" /> },
    { text: <>x boxes hold 12x eggs, and 8 more are there: {eqEl('12x + 8 ≥ 50')}. Take 8 from both sides, and divide by 12: x is at least 3.5.</>, pic: <RayMove e={UP} cues={[['divide', { ring: 1 }], ['least', { fill: 1 }]]} />, work: [ln('12x + 8 ≥ 50', 'more'), ln('12x ≥ 42', 'both'), ln('x ≥ 3.5', 'least')] },
    { text: <>3 boxes are not enough: only 44 eggs. So here we round up, to <b>4</b> boxes. Don’t follow a rule for that: ask what the story needs.</>, pic: <RayMove e={UP} from={both} tries={[3, 4]} cues={[['not', { m1: 1, v1: 1 }], ['up', { m2: 1, v2: 1 }]]} />, work: [ln('12 · 3 + 8 = 44 ✗', '44'), ln('12 · 4 + 8 = 56 ✓', 'boxes', true)] },
  ] },
  { id: 'ti12', examples: [], g8: ['slip', 'small'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>Trap one: the sign that did not turn. In the last line both sides were divided by minus 3, a negative number. So it is {eqEl('x < −4')}.</>, pic: <SheetMove lines={['−3x + 2 > 14', '−3x > 12', 'x > −4']} cues={['turn']} bad={2} />, work: [ln('x < −4', 'So', true)] },
    { text: <>Trap two: a sign that turned for nothing. The answer is negative, but we divided by 3, and that is positive! So the sign stays.</>, pic: <SheetMove lines={['3x + 20 < 5', '3x < −15', 'x > −5']} cues={['nothing']} bad={2} />, work: [ln('x < −5', 'stays', true)] },
    { text: <>Trap three: a minus before the parentheses. It belongs to everything inside: minus 2x, and minus 6 too.</>, pic: <SheetMove lines={['10 − 2(x + 3) > 0', '10 − 2x + 6 > 0']} cues={['minus']} bad={1} />, work: [ln('10 − 2x − 6 > 0', 'too'), ln('x < 2', 'too', true)] },
    { text: <>How do you catch them all? Try one number. In the first one, 0: it gives 2, and that is not greater than 14. So 0 can’t be an answer, and {eqEl('x > −4')} must be wrong.</>, pic: <SheetMove lines={['x = 0', '−3 · 0 + 2 = 2', '2 > 14']} cues={['number', '2', 'not', 'wrong']} bad={2} /> },
  ] },
];
