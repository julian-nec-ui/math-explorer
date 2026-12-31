"use client";

// (it. 1225) the lessons of Coordinate Plane, grade 6. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it
// with the questions of plModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { nn } from '../model/nlModel';
import { Plane } from '../model/plModel';
import type { PlaneLook, Pt } from '../../operations/grade6/nlGeo';

const pl = (pts: readonly Pt[], names?: string[]) => function Pic(s: PlaneLook) { return <Plane e={{ pts, names }} s={s} />; };
const R: Pt[] = [[-5, 3], [3, 3], [3, -2], [-5, -2]], TOLD: PlaneLook = { p: 1, lab: 1 };
export const PL_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'pl1', examples: [], g8: ['which', 'one'], plv: 0, part: 'basic', title: 'Two numbers for a point', sub: 'First x, then y', pages: () => [
    { text: <>One line goes along, the <b>x-axis</b>. One goes up, the <b>y-axis</b>. They cross at zero: that is the <b>origin</b>.</>, pic: <DrawMove<PlaneLook> cues={[['origin', { p: 1 }]]} draw={pl([[0, 0]])} />, work: [nn('({0}, {0})', 'origin')] },
    { text: <>Every point has two numbers. For 4 and 3 we go 4 to the right, and then 3 up.</>, pic: <DrawMove<PlaneLook> from={{ p: 1, wx: 0, wy: 0 }} cues={[['go', { wx: 1 }], ['then', { wy: 1 }]]} draw={pl([[4, 3]])} />, work: [nn('x = <4>', 'right'), nn('y = <3>', 'up')] },
    { text: <>We write them in parentheses: first x, then y. These are its <b>coordinates</b>.</>, pic: <DrawMove<PlaneLook> from={{ p: 1, wx: 1, wy: 1 }} cues={[['write', { lab: 1 }]]} draw={pl([[4, 3]])} />, work: [nn('(<4>, <3>)', 'coordinates', true)] },
  ] },
  { id: 'pl2', examples: [], g8: ['way', 'which'], plv: 0, part: 'basic', title: 'Left and down', sub: 'With a minus', pages: () => [
    { text: <>A minus for x means to the left. A minus for y means down. Let’s find the point negative 5, 2: first 5 to the left.</>, pic: <DrawMove<PlaneLook> from={{ p: 1, wx: 0, wy: 0 }} cues={[['first', { wx: 1 }]]} draw={pl([[-5, 2]])} />, work: [nn('x = [−5]', 'first')] },
    { text: <>Then 2 up. There it is!</>, pic: <DrawMove<PlaneLook> from={{ p: 1, wx: 1, wy: 0 }} cues={[['up', { wy: 1 }], ['is', { lab: 1 }]]} draw={pl([[-5, 2]])} />, work: [nn('([−5], <2>)', 'is', true)] },
    { text: <>And 2, negative 5 is another point! The order counts.</>, pic: <DrawMove<PlaneLook> from={{ p: 1, wx: 0, wy: 0 }} cues={[['is', { wx: 1 }], ['point', { wy: 1, lab: 1 }]]} draw={pl([[2, -5]])} />, work: [nn('(<2>, [−5])', 'another', true)] },
  ] },
  { id: 'pl3', examples: [], g8: ['quad'], plv: 0, part: 'basic', title: 'Four quadrants', sub: 'I, II, III, IV', pages: () => [
    { text: <>The axes cut the plane into four parts, the <b>quadrants</b>. We count from the top right, and go around over the top.</>, pic: <DrawMove<PlaneLook> cues={[['four', { q: 1 }]]} draw={pl([[-3, 2]])} /> },
    { text: <>Each has its own signs. Where is negative 3, 2? A minus and a plus: left and up. That is quadrant two.</>, pic: <DrawMove<PlaneLook> from={{ q: 1 }} cues={[['Where', { p: 1, lab: 1 }], ['quadrant', { q: 0, q1: 1 }]]} draw={pl([[-3, 2]])} />, work: [nn('([−3], <2>): quadrant ^II^', 'quadrant', true)] },
  ] },
  { id: 'pl4', examples: [], g8: ['axis'], plv: 1, part: 'basic', title: 'On an axis', sub: 'One number is zero', pages: () => [
    { text: <>Where is 4, 0? Go 4 to the right, and then neither up nor down. The point stays on the x-axis.</>, pic: <DrawMove<PlaneLook> from={{ p: 1, wx: 0, wy: 0 }} cues={[['right', { wx: 1 }], ['stays', { lab: 1 }]]} draw={pl([[4, 0]])} />, work: [nn('(<4>, {0})', 'stays', true)] },
    { text: <>And 0, negative 3? Don’t go along at all, only 3 down. It lies on the y-axis. Such points are in no quadrant.</>, pic: <DrawMove<PlaneLook> from={{ p: 1, wx: 0, wy: 0 }} cues={[['down', { wx: 1, wy: 1 }], ['lies', { lab: 1 }]]} draw={pl([[0, -3]])} />, work: [nn('({0}, [−3])', 'lies', true)] },
  ] },
  { id: 'pl5', examples: [], g8: ['mirror'], plv: 1, part: 'basic', title: 'A mirror', sub: 'One sign changes', pages: () => [
    { text: <>The x-axis is a mirror. The point 4, 3 has its image just as far under it: 4, negative 3. Only y has changed.</>, pic: <DrawMove<PlaneLook> from={TOLD} cues={[['image', { mx: 1 }]]} draw={pl([[4, 3]])} />, work: [nn('(<4>, <3>) → (<4>, [−3])', 'changed', true)] },
    { text: <>Now the y-axis is the mirror. The image goes to the left: negative 4, 3. Now only x has changed.</>, pic: <DrawMove<PlaneLook> from={TOLD} cues={[['goes', { my: 1 }]]} draw={pl([[4, 3]])} />, work: [nn('(<4>, <3>) → ([−4], <3>)', 'changed', true)] },
    { text: <>And over both, one after the other? Then both signs change.</>, pic: <DrawMove<PlaneLook> from={{ ...TOLD, mx: 1 }} cues={[['both', { mb: 1 }]]} draw={pl([[4, 3]])} />, work: [nn('(<4>, <3>) → ([−4], [−3])', 'change', true)] },
  ] },
  { id: 'pl6', examples: [], g8: ['far'], plv: 1, part: 'basic', title: 'How far?', sub: 'In a row, or in a column', pages: () => [
    { text: <>From negative 4, 2 to 5, 2. Both have the same y, so they are in one row. To the y-axis it is 4 and 5.</>, pic: <DrawMove<PlaneLook> from={TOLD} cues={[['y-axis', { d0: 1 }]]} draw={pl([[-4, 2], [5, 2]])} />, work: [nn('|[−4]| = 4, |<5>| = 5', 'y-axis')] },
    { text: <>They are on two sides, so we add: 4 plus 5 is 9.</>, pic: <DrawMove<PlaneLook> from={{ ...TOLD, d0: 1 }} cues={[['add', { d0: 0, d: 1 }]]} draw={pl([[-4, 2], [5, 2]])} />, work: [nn('4 + 5 = ^9^', '9', true)] },
    { text: <>With the same x they stand one over the other. Then look at y: from 4 down to negative 2 it is 6.</>, pic: <DrawMove<PlaneLook> from={TOLD} cues={[['down', { d: 1 }]]} draw={pl([[3, 4], [3, -2]])} />, work: [nn('4 + 2 = ^6^', '6', true)] },
  ] },
  // ——— Advanced ———
  { id: 'pl7', examples: [], g8: ['farn'], plv: 2, part: 'advanced', title: 'Without a picture', sub: 'Only the numbers', pages: () => [
    { text: <>From negative 12, 7 to 9, 7. The y is the same, so only x counts: negative 12 and 9. Two signs, two sides: add.</>, pic: <SheetMove lines={['(−12, 7), (9, 7)', '|−12| = 12, |9| = 9', '12 + 9 = 21']} cues={['From', 'counts', 'add']} />, work: [nn('12 + 9 = ^21^', 'add', true)] },
    { text: <>From negative 12, 7 to negative 5, 7? Now both are on the left. The same side: take away.</>, pic: <SheetMove lines={['(−12, 7), (−5, 7)', '|−12| = 12, |−5| = 5', '12 − 5 = 7']} cues={['From', 'left', 'take']} />, work: [nn('12 − 5 = ^7^', 'away', true)] },
  ] },
  { id: 'pl8', examples: [], g8: ['corner'], plv: 2, part: 'advanced', title: 'The last corner', sub: 'Same row, same column', pages: () => [
    { text: <>Here are three corners of a rectangle. The last one is under negative 5, 3. So it has the same x, negative 5.</>, pic: <DrawMove<PlaneLook> from={{ hide: 1 }} cues={[['three', { n: 3, lab: 1, side: 1 }]]} draw={pl(R)} />, work: [nn('x = [−5]', 'same')] },
    { text: <>And it is in one row with 3, negative 2. So it has the same y, negative 2. There it is!</>, pic: <DrawMove<PlaneLook> from={{ hide: 1, n: 3, lab: 1, side: 1 }} cues={[['There', { n: 4, hide: 0 }]]} draw={pl(R)} />, work: [nn('y = [−2]', 'same'), nn('([−5], [−2])', 'There', true)] },
  ] },
  { id: 'pl9', examples: [], g8: ['around', 'inside'], plv: 2, part: 'advanced', title: 'Around and inside', sub: 'A rectangle on the plane', pages: () => [
    { text: <>Join the four corners. How long is the rectangle? From negative 5 to 3 it is 8. And from negative 2 to 3 it is 5 high.</>, pic: <DrawMove<PlaneLook> from={{ n: 4, lab: 1 }} cues={[['Join', { side: 1 }], ['is', {}], ['is', { len: 1 }]]} draw={pl(R)} />, work: [nn('5 + 3 = 8', '8'), nn('2 + 3 = 5', 'high')] },
    { text: <>Around it: 8 plus 5, two times, that is 26. And inside it there are 8 times 5, 40 squares.</>, pic: <DrawMove<PlaneLook> from={{ n: 4, side: 1, len: 1, lab: 1 }} cues={[['inside', { ar: 1 }]]} draw={pl(R)} />, work: [nn('2 · (8 + 5) = ^26^', '26', true), nn('8 · 5 = ^40^', '40', true)] },
  ] },
  { id: 'pl10', examples: [], g8: ['walk', 'twom'], plv: 3, part: 'advanced', title: 'A point on the move', sub: 'Right, left, up, down', pages: () => [
    { text: <>You stand at negative 3, 2. To the right x gets greater, to the left it gets less. Up y gets greater, down it gets less.</>, pic: <DrawMove<PlaneLook> cues={[['stand', TOLD], ['right', { x: 0 }], ['left', { x: -3 }], ['Up', { y: 4 }], ['down', { y: 2 }]]} draw={pl([[-3, 2]])} />, work: [nn('([−3], <2>)', 'stand')] },
    { text: <>Now go 5 to the right, and 4 down. x goes from negative 3 to 2, and y from 2 to negative 2.</>, pic: <DrawMove<PlaneLook> from={TOLD} cues={[['right', { x: 2 }], ['down', { y: -2 }]]} draw={pl([[-3, 2]])} />, work: [nn('x: [−3] → <2>', 'x'), nn('y: <2> → [−2]', 'y', true)] },
  ] },
  { id: 'pl11', examples: [], g8: ['town'], plv: 3, part: 'advanced', title: 'A map', sub: 'What is one square?', pages: () => [
    { text: <>A map of a town. The school is at negative 4, 3 and the library at 3, 3. How many squares are between them? 4 plus 3 is 7.</>, pic: <DrawMove<PlaneLook> cues={[['school', TOLD], ['plus', { d: 1 }]]} draw={pl([[-4, 3], [3, 3]], ['school', 'library'])} />, work: [nn('4 + 3 = ^7^', '7')] },
    { text: <>But one square is 100 yards. So it is 7 times 100, that is 700 yards.</>, pic: <DrawMove<PlaneLook> from={{ ...TOLD, d: 1 }} draw={pl([[-4, 3], [3, 3]], ['school', 'library'])} />, work: [nn('7 · 100 = ^700^', '700', true)] },
  ] },
  { id: 'pl12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: up first, and then along. But the first number always goes along!</>, pic: <SheetMove lines={['(2, 5): 2 up', 'then 5 to the right']} cues={['first', 'then', 'always']} bad={0} />, work: [nn('2 to the right, 5 up', 'always', true)] },
    { text: <>The second trap: over the x-axis, and x changes. No, it is y! Up and down change places there.</>, pic: <SheetMove lines={['(4, 3) over the x-axis', '(−4, 3)']} cues={['over', 'changes', 'No']} bad={1} />, work: [nn('(<4>, [−3])', 'y', true)] },
    { text: <>And the third: two sides of the axis, and somebody takes away. On two sides we add.</>, pic: <SheetMove lines={['(−4, 2), (6, 2)', '6 − 4 = 2']} cues={['third', 'takes', 'add']} bad={1} />, work: [nn('4 + 6 = ^10^', 'add', true)] },
  ] },
];
