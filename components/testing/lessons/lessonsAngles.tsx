"use client";

// (it. 1226) the lessons of Angles, grade 7. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the
// questions of anModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { nn } from '../model/nlModel';
import { Cross, Rays, Three } from '../model/anModel';
import type { CrossLook, OnRays, RayLook, SideLook } from '../../operations/grade7/anGeo';

const ry = (parts: number[], total?: OnRays['total'], t?: OnRays['t']) => function Pic(s: RayLook) { return <Rays e={{ parts, total, t }} s={s} />; }, cr = (a: number, t?: (string | undefined)[]) => function Pic(s: CrossLook) { return <Cross e={{ a, t }} s={s} />; }, sd = (a: number, b: number, c: number) => function Pic(s: SideLook) { return <Three e={{ a, b, c }} s={s} />; };
const ON: SideLook = { on: 1, two: 1, lab: 1 };
export const AN_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'an1', examples: [], g8: ['kind'], plv: 0, part: 'basic', title: 'What is an angle?', sub: 'A turn, in degrees', pages: () => [
    { text: <>Two arms begin at one point. Now one of them turns away. How far it has turned, that is the <b>angle</b>.</>, pic: <DrawMove<RayLook> from={{ turn: 0 }} cues={[['turns', { turn: 1 }]]} draw={ry([50])} /> },
    { text: <>We measure the turn in <b>degrees</b>. This one is 50 degrees, and we write it with a small circle.</>, pic: <DrawMove<RayLook> from={{ turn: 1 }} cues={[['degrees', { dial: 1 }], ['is', { m1: 1 }]]} draw={ry([50])} />, work: [nn('[50°]', 'write', true)] },
    { text: <>How long the arms are does not matter. Only the turn counts!</>, pic: <DrawMove<RayLook> from={{ m1: 1, dial: 1 }} draw={ry([50])} /> },
  ] },
  { id: 'an2', examples: [], g8: ['kind'], plv: 0, part: 'basic', title: 'Four kinds', sub: 'Acute, right, obtuse, straight', pages: () => [
    { text: <>A square corner is 90 degrees. That is a <b>right</b> angle. We draw a little square in it.</>, pic: <DrawMove<RayLook> from={{ turn: 0 }} cues={[['is', { turn: 1 }], ['draw', { m1: 1 }]]} draw={ry([90])} />, work: [nn('{90°}: right', 'right', true)] },
    { text: <>Less than that, and it is <b>acute</b>. More than that, and it is <b>obtuse</b>.</>, pic: <DrawMove<RayLook> from={{ m1: 1, v: 90 }} cues={[['acute', { v: 40 }], ['obtuse', { v: 130 }]]} draw={ry([90])} />, work: [nn('[40°] < {90°}: acute', 'acute'), nn('[130°] > {90°}: obtuse', 'obtuse')] },
    { text: <>And if the arm goes on, to 180 degrees? Then the two arms make a <b>straight</b> line.</>, pic: <DrawMove<RayLook> from={{ m1: 1, v: 130 }} cues={[['to', { v: 180 }]]} draw={ry([130])} />, work: [nn('{180°}: straight', 'straight', true)] },
  ] },
  { id: 'an3', examples: [], g8: ['comp'], plv: 0, part: 'basic', title: 'Together 90°', sub: 'Complementary angles', pages: () => [
    { text: <>Here is a right angle. An arm cuts it into two parts. One of them is 35 degrees.</>, pic: <DrawMove<RayLook> from={{ turn: 0 }} cues={[['cuts', { turn: 1 }], ['is', { m1: 1 }]]} draw={ry([35, 55], 90)} />, work: [nn('[35°] + ? = {90°}', '35')] },
    { text: <>Together they make 90. So the other one is 90 minus 35, that is 55 degrees.</>, pic: <DrawMove<RayLook> from={{ m1: 1 }} cues={[['make', { all: 1 }], ['55', { m2: 1 }]]} draw={ry([35, 55], 90)} />, work: [nn('90 − 35 = ^55^', '55', true)] },
    { text: <>Two angles that make 90 degrees are called <b>complementary</b>. They don’t have to touch each other!</>, pic: <DrawMove<RayLook> from={{ m1: 1, m2: 1, all: 1 }} draw={ry([35, 55], 90)} /> },
  ] },
  { id: 'an4', examples: [], g8: ['supp'], plv: 0, part: 'basic', title: 'Together 180°', sub: 'Supplementary angles', pages: () => [
    { text: <>Now a straight line. An arm on it makes two angles. The first one is 110 degrees.</>, pic: <DrawMove<RayLook> from={{ turn: 0 }} cues={[['makes', { turn: 1 }], ['is', { m1: 1 }]]} draw={ry([110, 70], 180)} />, work: [nn('[110°] + ? = {180°}', '110')] },
    { text: <>Together they make 180. So the other one is 180 minus 110, that is 70 degrees.</>, pic: <DrawMove<RayLook> from={{ m1: 1 }} cues={[['make', { all: 1 }], ['70', { m2: 1 }]]} draw={ry([110, 70], 180)} />, work: [nn('180 − 110 = ^70^', '70', true)] },
    { text: <>Such angles are called <b>supplementary</b>. S as in straight, and C as in corner: that way we remember which is which.</>, pic: <DrawMove<RayLook> from={{ m1: 1, m2: 1, all: 1 }} draw={ry([110, 70], 180)} />, work: [nn('straight: {180°}', 'straight'), nn('corner: {90°}', 'corner')] },
  ] },
  { id: 'an5', examples: [], g8: ['vert', 'next'], plv: 1, part: 'basic', title: 'Two lines cross', sub: 'Vertical angles', pages: () => [
    { text: <>Two straight lines cross, and there are four angles. One of them is 50 degrees. The one next to it makes a straight line with it, so it is 130.</>, pic: <DrawMove<CrossLook> cues={[['is', { m1: 1 }], ['makes', { half: 1 }], ['130', { m2: 1 }]]} draw={cr(50)} />, work: [nn('180 − 50 = <130>', '130')] },
    { text: <>And the one across? Turn the first one half around the point. It fits! So it is 50 too.</>, pic: <DrawMove<CrossLook> from={{ m1: 1, m2: 1 }} cues={[['Turn', { spin: 1 }], ['is', { m3: 1 }]]} draw={cr(50)} />, work: [nn('[50°] = ^50°^', 'too', true)] },
    { text: <>Angles across from each other are called <b>vertical</b> angles, and they are always equal.</>, pic: <DrawMove<CrossLook> from={{ m1: 1, m2: 1, m3: 1 }} cues={[['equal', { spin2: 1, m4: 1 }]]} draw={cr(50)} /> },
  ] },
  { id: 'an6', examples: [], g8: ['three', 'round'], plv: 1, part: 'basic', title: 'More than two', sub: 'On a line, and around a point', pages: () => [
    { text: <>Three angles on a straight line: 40, 75, and one that we don’t know. All together they make 180.</>, pic: <DrawMove<RayLook> cues={[['40', { m1: 1 }], ['75', { m2: 1 }], ['make', { all: 1 }]]} draw={ry([40, 75, 65], 180)} />, work: [nn('[40] + <75> = 115', 'know')] },
    { text: <>So the third one is 180 minus 115, that is 65 degrees.</>, pic: <DrawMove<RayLook> from={{ m1: 1, m2: 1, all: 1 }} cues={[['65', { m3: 1 }]]} draw={ry([40, 75, 65], 180)} />, work: [nn('180 − 115 = ^65^', '65', true)] },
    { text: <>And all the way around a point? That is twice a straight line: 360 degrees. Here 100, 120 and 140.</>, pic: <DrawMove<RayLook> cues={[['100', { m1: 1 }], ['120', { m2: 1 }], ['140', { m3: 1 }]]} draw={ry([100, 120, 140], 360)} />, work: [nn('100 + 120 + 140 = {360}', '140', true)] },
  ] },
  // ——— Advanced ———
  { id: 'an7', examples: [], g8: ['xsum'], plv: 2, part: 'advanced', title: 'An x in an angle', sub: 'First the picture, then the equation', pages: () => [
    { text: <>One angle is 2x plus 10 degrees, the other one is 70. How big is x? Look at the picture: they make a straight line.</>, pic: <DrawMove<RayLook> cues={[['is', { m1: 1 }], ['is', { m2: 1 }], ['straight', { all: 1 }]]} draw={ry([110, 70], 180, ['(2x + 10)°', '70°'])} />, work: [nn('[2x + 10] + <70> = {180}', 'straight')] },
    { text: <>So 2x plus 10 is 110. Take 10 away: 2x is 100. And x is 50.</>, pic: <DrawMove<RayLook> from={{ m1: 1, m2: 1, all: 1 }} draw={ry([110, 70], 180, ['(2x + 10)°', '70°'])} />, work: [nn('[2x + 10] = 110', '110'), nn('[2x] = 100', '100'), nn('^x = 50^', '50', true)] },
    { text: <>Let’s check it: 2 times 50, plus 10, is 110. And 110 plus 70 is 180. It fits!</>, pic: <DrawMove<RayLook> from={{ m1: 1, m2: 1, all: 1 }} draw={ry([110, 70], 180)} />, work: [nn('110 + 70 = {180}', '180', true)] },
  ] },
  { id: 'an8', examples: [], g8: ['xvert'], plv: 2, part: 'advanced', title: 'x across', sub: 'Equal, so no adding', pages: () => [
    { text: <>Two lines cross. One angle is 3x plus 10, and the one across is 70. Across means equal!</>, pic: <DrawMove<CrossLook> cues={[['is', { m1: 1 }], ['is', { m3: 1 }]]} draw={cr(70, ['(3x + 10)°', undefined, '70°'])} />, work: [nn('[3x + 10] = 70', 'equal')] },
    { text: <>Take 10 away: 3x is 60. Share it by 3: x is 20.</>, pic: <DrawMove<CrossLook> from={{ m1: 1, m3: 1 }} draw={cr(70, ['(3x + 10)°', undefined, '70°'])} />, work: [nn('[3x] = 60', '60'), nn('^x = 20^', '20', true)] },
  ] },
  { id: 'an9', examples: [], g8: ['xtwo', 'times'], plv: 3, part: 'advanced', title: 'x in both', sub: 'Put the x together', pages: () => [
    { text: <>Two angles are supplementary, and one is 3 times as big as the other one. Call the small one x. Then the big one is 3x.</>, pic: <DrawMove<RayLook> cues={[['x', { m1: 1 }], ['3x', { m2: 1 }]]} draw={ry([45, 135], 180, ['x', '3x'])} /> },
    { text: <>Together they are 4x, and that is 180. So x is 45, and the big one is 135.</>, pic: <DrawMove<RayLook> from={{ m1: 1, m2: 1 }} cues={[['Together', { all: 1 }]]} draw={ry([45, 135], 180, ['x', '3x'])} />, work: [nn('[x] + <3x> = {180}', '4x'), nn('^x = 45^', '45', true), nn('3 · 45 = <135>', '135')] },
  ] },
  { id: 'an10', examples: [], g8: ['close'], plv: 2, part: 'advanced', title: 'Three sides', sub: 'Do they close?', pages: () => [
    { text: <>Three sticks: 7, 4 and 5 inches. We fasten two of them at the ends of the longest one, and let them fall. They meet: a triangle!</>, pic: <DrawMove<SideLook> cues={[['sticks', { on: 1, lab: 1 }], ['fasten', { two: 1 }], ['fall', { swing: 1 }], ['triangle', { ok: 1 }]]} draw={sd(7, 4, 5)} /> },
    { text: <>Now 7, 4 and 2. They fall, and fall, and never meet. There is a gap.</>, pic: <DrawMove<SideLook> from={ON} cues={[['fall', { swing: 1 }], ['gap', { ok: 1 }]]} draw={sd(7, 4, 2)} />, work: [nn('4 + 2 < 7', 'gap', true)] },
    { text: <>So the two shorter ones together must be longer than the longest one. 4 plus 5 is 9, more than 7. That is enough.</>, pic: <DrawMove<SideLook> from={{ ...ON, swing: 1, ok: 1 }} draw={sd(7, 4, 5)} />, work: [nn('4 + 5 > 7', 'more', true)] },
  ] },
  { id: 'an11', examples: [], g8: ['third'], plv: 3, part: 'advanced', title: 'How long can it be?', sub: 'The third side', pages: () => [
    { text: <>Two sides are 7 and 4. How long can the third one be? If it is 11, everything lies flat: 7 plus 4 is 11.</>, pic: <DrawMove<SideLook> from={{ ...ON, v: 5, swing: 1 }} cues={[['is', { v: 11 }]]} draw={sd(7, 4, 5)} />, work: [nn('7 + 4 = 11', 'plus')] },
    { text: <>And if it is 3, it lies flat again: 4 plus 3 is only 7. So the third side is longer than 3, and shorter than 11.</>, pic: <DrawMove<SideLook> from={{ ...ON, v: 9, swing: 1 }} cues={[['is', { v: 3 }], ['third', { v: 6 }]]} draw={sd(7, 4, 5)} />, work: [nn('7 − 4 = 3', 'plus'), nn('3 < ~?~ < 11', '11', true)] },
  ] },
  { id: 'an12', examples: [], g8: ['slip', 'name'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: complementary, and somebody takes 180. No! Complementary makes a corner, 90.</>, pic: <SheetMove lines={['complementary to 40°', '180 − 40 = 140']} cues={['complementary', 'takes', 'No']} bad={1} />, work: [nn('90 − 40 = ^50^', '90', true)] },
    { text: <>The second trap: across, and somebody takes away. But across from each other they are equal.</>, pic: <SheetMove lines={['across from 40°', '180 − 40 = 140']} cues={['across', 'takes', 'equal']} bad={1} />, work: [nn('[40°] = ^40°^', 'equal', true)] },
    { text: <>And the third: sides 8, 2 and 3. Somebody says 8 plus 2 is more than 3. But only the two shorter ones count!</>, pic: <SheetMove lines={['8, 2 and 3', '8 + 2 > 3: yes']} cues={['sides', 'says', 'only']} bad={1} />, work: [nn('2 + 3 < 8: no', 'count', true)] },
  ] },
];
