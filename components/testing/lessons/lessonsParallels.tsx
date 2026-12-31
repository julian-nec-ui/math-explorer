"use client";

// (it. 1227) the lessons of Parallel Lines, grade 8. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it
// with the questions of paModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { nn } from '../model/nlModel';
import { Para, Same2, Tri3 } from '../model/paModel';
import type { OnPara, OnTri, Pair, ParaLook, SameLook, TriLook } from '../../operations/grade7/anGeo';

const pa = (e: OnPara) => function Pic(s: ParaLook) { return <Para e={e} s={s} />; }, tr = (e: OnTri) => function Pic(s: TriLook) { return <Tri3 e={e} s={s} />; }, sm = (e: Pair) => function Pic(s: SameLook) { return <Same2 e={e} s={s} />; };
const E1: OnTri = { A: 50, B: 60 }, LOW: ParaLook = { m5: 1, m6: 1, m7: 1, m8: 1 };
export const PA_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'pa1', examples: [], g8: ['corr'], plv: 0, part: 'basic', title: 'In the same place', sub: 'Corresponding angles', pages: () => [
    { text: <>Two <b>parallel</b> lines go the same way, and never meet. A third line goes across both of them.</>, pic: <DrawMove<ParaLook> from={{ across: 0 }} cues={[['across', { across: 1 }]]} draw={pa({ a: 65 })} /> },
    { text: <>The upper angle is 65 degrees. Let’s slide it down, along the line. It fits at the lower crossing!</>, pic: <DrawMove<ParaLook> cues={[['is', { m1: 1 }], ['slide', { slide: 1 }], ['fits', { m5: 1 }]]} draw={pa({ a: 65 })} />, work: [nn('[65°] = ^65°^', 'fits', true)] },
    { text: <>Angles in the same place at both crossings are called <b>corresponding</b>. With parallel lines they are equal.</>, pic: <DrawMove<ParaLook> from={{ m1: 1, m5: 1 }} draw={pa({ a: 65 })} /> },
  ] },
  { id: 'pa2', examples: [], g8: ['alt'], plv: 0, part: 'basic', title: 'Look for the Z', sub: 'Alternate interior angles', pages: () => [
    { text: <>Do you see the letter Z? Along one line, across, and along the other one.</>, pic: <DrawMove<ParaLook> cues={[['Z', { zig: 1 }]]} draw={pa({ a: 55 })} /> },
    { text: <>Its two corners are equal. If the upper one is 55 degrees, the lower one is 55 too.</>, pic: <DrawMove<ParaLook> from={{ zig: 1 }} cues={[['is', { m3: 1 }], ['is', { m5: 1 }]]} draw={pa({ a: 55 })} />, work: [nn('[55°] = ^55°^', 'too', true)] },
    { text: <>They lie between the parallels, one on each side of the line. That is why they are called <b>alternate interior</b> angles.</>, pic: <DrawMove<ParaLook> from={{ zig: 1, m3: 1, m5: 1 }} draw={pa({ a: 55 })} /> },
  ] },
  { id: 'pa3', examples: [], g8: ['count', 'side'], plv: 1, part: 'basic', title: 'All eight', sub: 'One angle is enough', pages: () => [
    { text: <>Two crossings, eight angles. We know only one: 70 degrees. Next to it, it is 180 minus 70, that is 110.</>, pic: <DrawMove<ParaLook> cues={[['70', { m1: 1 }], ['110', { m2: 1 }]]} draw={pa({ a: 70 })} />, work: [nn('180 − 70 = <110>', '110')] },
    { text: <>Across from each of them it is the same again. And then all four slide down.</>, pic: <DrawMove<ParaLook> from={{ m1: 1, m2: 1 }} cues={[['same', { m3: 1, m4: 1 }], ['slide', { slide: 1, ...LOW }]]} draw={pa({ a: 70 })} />, work: [nn('4 times [70°], 4 times <110°>', 'slide', true)] },
    { text: <>And between the lines, on the same side? There lie a 70 and a 110. Together they make 180.</>, pic: <DrawMove<ParaLook> cues={[['70', { m4: 1 }], ['110', { m5: 1 }]]} draw={pa({ a: 110 })} />, work: [nn('<70°> + [110°] = {180°}', '180', true)] },
  ] },
  { id: 'pa4', examples: [], g8: ['tri'], plv: 0, part: 'basic', title: 'Three angles in a triangle', sub: 'Always 180°', pages: () => [
    { text: <>In this triangle the lower angles are 50 and 60. We draw a line through the top, parallel to the lower side.</>, pic: <DrawMove<TriLook> cues={[['50', { a: 1 }], ['60', { b: 1 }], ['parallel', { par: 1 }]]} draw={tr(E1)} /> },
    { text: <>Now the lower angles turn up to the top. Each of them makes a Z, so they fit. All three make a straight line!</>, pic: <DrawMove<TriLook> from={{ a: 1, b: 1, par: 1 }} cues={[['turn', { fly: 1 }], ['straight', { all: 1 }]]} draw={tr(E1)} />, work: [nn('[50°] + <60°> + ? = {180°}', 'straight')] },
    { text: <>So the angle on top is 180 minus 50 minus 60, that is 70 degrees.</>, pic: <DrawMove<TriLook> from={{ a: 1, b: 1, par: 1, fly: 1, all: 1 }} cues={[['70', { c: 1 }]]} draw={tr(E1)} />, work: [nn('180 − 50 − 60 = ^70^', '70', true)] },
  ] },
  { id: 'pa5', examples: [], g8: ['right', 'can'], plv: 1, part: 'basic', title: 'With a right angle', sub: 'What is left for the others?', pages: () => [
    { text: <>One angle of this triangle is a right angle, 90 degrees. Then the two others have only 90 left, together.</>, pic: <DrawMove<TriLook> cues={[['90', { b: 1 }], ['others', { a: 1, c: 1 }]]} draw={tr({ A: 40, B: 90 })} />, work: [nn('180 − 90 = 90', 'left')] },
    { text: <>So with 40 on one side, the other one is 90 minus 40, that is 50.</>, pic: <DrawMove<TriLook> from={{ a: 1, b: 1, c: 1 }} draw={tr({ A: 40, B: 90 })} />, work: [nn('90 − 40 = ^50^', '50', true)] },
    { text: <>And can a triangle have two right angles? No. Nothing would be left for the third one!</>, pic: <DrawMove<TriLook> from={{ a: 1, b: 1, c: 1 }} draw={tr({ A: 40, B: 90 })} />, work: [nn('180 − 90 − 90 = 0', 'Nothing')] },
  ] },
  { id: 'pa6', examples: [], g8: ['ext'], plv: 1, part: 'basic', title: 'The angle outside', sub: 'Two far angles together', pages: () => [
    { text: <>The lower side goes on, and there is an angle outside. Two angles of the triangle are far from it: 50 and 70.</>, pic: <DrawMove<TriLook> from={{ ext: 0 }} cues={[['goes', { ext: 1 }], ['outside', { x1: 1 }], ['50', { a: 1 }], ['70', { c: 1 }]]} draw={tr({ ...E1, t: [undefined, undefined, undefined, '?'] })} /> },
    { text: <>We draw a parallel to the left side. Then one of them slides over, and the other one turns over. They fill it!</>, pic: <DrawMove<TriLook> from={{ ext: 1, x1: 1, a: 1, c: 1 }} cues={[['parallel', { par2: 1 }], ['slides', { fly2: 1 }]]} draw={tr({ ...E1, t: [undefined, undefined, undefined, '?'] })} />, work: [nn('[50°] + ~70°~ = ^120°^', 'fill', true)] },
    { text: <>We can check it. Inside, next to it, there are 60 degrees. And 120 plus 60 is 180.</>, pic: <DrawMove<TriLook> from={{ ext: 1, x1: 1, a: 1, c: 1 }} cues={[['60', { b: 1 }]]} draw={tr(E1)} />, work: [nn('120 + 60 = {180}', '180')] },
  ] },
  // ——— Advanced ———
  { id: 'pa7', examples: [], g8: ['back', 'deep'], plv: 2, part: 'advanced', title: 'From outside to inside', sub: 'Two ways to the same angle', pages: () => [
    { text: <>Outside there are 120 degrees, and one far angle is 50. The other far one is what is left: 120 minus 50 is 70.</>, pic: <DrawMove<TriLook> from={{ ext: 1 }} cues={[['120', { x1: 1 }], ['50', { a: 1 }], ['70', { c: 1 }]]} draw={tr(E1)} />, work: [nn('120 − 50 = ^70^', '70', true)] },
    { text: <>The other way: next to it, inside, there are 180 minus 120, that is 60. Then 180 minus 50 minus 60 is 70 again.</>, pic: <DrawMove<TriLook> from={{ ext: 1, x1: 1, a: 1, c: 1 }} cues={[['60', { b: 1 }]]} draw={tr(E1)} />, work: [nn('180 − 120 = <60>', '60'), nn('180 − 50 − 60 = ^70^', 'again', true)] },
  ] },
  { id: 'pa8', examples: [], g8: ['xpara'], plv: 2, part: 'advanced', title: 'An x at the parallels', sub: 'Equal, or together 180°?', pages: () => [
    { text: <>One angle is 2x plus 15, the other one is 65. Where are they? In the corners of a Z. So they are equal.</>, pic: <DrawMove<ParaLook> cues={[['is', { m3: 1 }], ['is', { m5: 1 }], ['Z', { zig: 1 }]]} draw={pa({ a: 65, t: { 3: '(2x + 15)°' } })} />, work: [nn('[2x + 15] = 65', 'equal')] },
    { text: <>Take 15 away: 2x is 50. So x is 25.</>, pic: <DrawMove<ParaLook> from={{ m3: 1, m5: 1, zig: 1 }} draw={pa({ a: 65, t: { 3: '(2x + 15)°' } })} />, work: [nn('[2x] = 50', '50'), nn('^x = 25^', '25', true)] },
    { text: <>But on the same side, between the lines, they are not equal! Together they make 180.</>, pic: <DrawMove<ParaLook> cues={[['side', { m3: 1 }], ['between', { m6: 1 }]]} draw={pa({ a: 65 })} />, work: [nn('[65°] + <115°> = {180°}', '180', true)] },
  ] },
  { id: 'pa9', examples: [], g8: ['xtri'], plv: 3, part: 'advanced', title: 'An x in a triangle', sub: 'All together 180', pages: () => [
    { text: <>The angles of a triangle are x, 2x and 3x. How big are they? Put the x together: that is 6x.</>, pic: <DrawMove<TriLook> cues={[['x', { a: 1 }], ['2x', { b: 1 }], ['3x', { c: 1 }]]} draw={tr({ A: 30, B: 60, t: ['x', '2x', '3x'] })} />, work: [nn('[6x] = {180}', '6x')] },
    { text: <>180 shared by 6 is 30. So x is 30, and the angles are 30, 60 and 90.</>, pic: <DrawMove<TriLook> from={{ a: 1, b: 1, c: 1 }} draw={tr({ A: 30, B: 60 })} />, work: [nn('x = ^30^', 'x'), nn('30 + 60 + 90 = {180}', '90', true)] },
  ] },
  { id: 'pa10', examples: [], g8: ['same'], plv: 2, part: 'advanced', title: 'The same shape', sub: 'Two equal angles are enough', pages: () => [
    { text: <>Two triangles, a small one and a big one. Both have an angle of 50, and one of 70. Then the third ones are equal too!</>, pic: <DrawMove<SameLook> cues={[['50', { a: 1, a2: 1 }], ['70', { b: 1, b2: 1 }], ['third', { c: 1, c2: 1 }]]} draw={sm({ A: 50, B: 70, k: 2 })} />, work: [nn('180 − 50 − 70 = ~60~', 'third')] },
    { text: <>Move the small one into the corner, and let it grow. It covers the big one: they are <b>similar</b>, the same shape.</>, pic: <DrawMove<SameLook> from={{ a: 1, b: 1, c: 1, a2: 1, b2: 1, c2: 1 }} cues={[['Move', { over: 1 }], ['grow', { grow: 1 }]]} draw={sm({ A: 50, B: 70, k: 2 })} />, work: [nn('^similar^', 'similar', true)] },
  ] },
  { id: 'pa11', examples: [], g8: ['par'], plv: 3, part: 'advanced', title: 'Are they parallel?', sub: 'The angles tell us', pages: () => [
    { text: <>It works the other way too. The angles in the same place are 60 and 60, equal. So the lines are parallel.</>, pic: <DrawMove<ParaLook> cues={[['60', { m1: 1 }], ['60', { m5: 1 }]]} draw={pa({ a: 60 })} />, work: [nn('[60°] = [60°]: ^parallel^', 'parallel', true)] },
    { text: <>Now 60 above, and 54 below. They are not equal, so the lines are not parallel. Somewhere they will meet!</>, pic: <DrawMove<ParaLook> cues={[['60', { m1: 1 }], ['54', { m5: 1 }]]} draw={pa({ a: 60, lean: 6, t: { 5: '54°' } })} />, work: [nn('[60°] ≠ [54°]', 'not', true)] },
  ] },
  { id: 'pa12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: a triangle, and somebody takes away from 360. No! Its three angles make 180.</>, pic: <SheetMove lines={['50 + 60 = 110', '360 − 110 = 250']} cues={['triangle', 'takes', 'No']} bad={1} />, work: [nn('180 − 110 = ^70^', '180', true)] },
    { text: <>The second trap: the corners of a Z, and somebody takes away from 180. But they are equal.</>, pic: <SheetMove lines={['a Z, one corner 55°', '180 − 55 = 125']} cues={['Z', 'takes', 'equal']} bad={1} />, work: [nn('[55°] = ^55°^', 'equal', true)] },
    { text: <>And the third: the angle outside, and somebody takes both far ones away. That is the one inside! Outside, we add.</>, pic: <SheetMove lines={['far away: 50 and 70', '180 − 50 − 70 = 60']} cues={['outside', 'takes', 'inside']} bad={1} />, work: [nn('50 + 70 = ^120^', 'add', true)] },
  ] },
];
