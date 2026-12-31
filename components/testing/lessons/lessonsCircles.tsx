"use client";

// (it. 1219) the lessons of Circles, grade 7. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with
// the questions of ciModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { cn } from '../model/ciModel';
import { EdgeFig, HoleFig, PartFig, PartsFig, RollFig, SliceFig, TwoFig, ciRoom, type EdgeLook, type HoleLook, type PartLook, type PartsLook, type RollLook, type SliceLook } from '../../operations/grade7/ciGeo';

const parts = (r: number) => function Pic(s: PartsLook) { return <PartsFig e={{ r }} s={s} most={r} {...ciRoom()} />; }, roll = (d: number, most = d) => function Pic(s: RollLook) { return <RollFig d={d} s={s} most={most} {...ciRoom()} />; }, edge = (d: number, big = false) => function Pic(s: EdgeLook) { return <EdgeFig d={d} s={s} big={big} {...ciRoom()} />; };
const slice = (r: number, nums = true) => function Pic(s: SliceLook) { return <SliceFig e={{ r }} s={s} nums={nums} {...ciRoom()} />; }, part = (r: number) => function Pic(s: PartLook) { return <PartFig e={{ r }} s={s} {...ciRoom()} />; }, hole = (R: number, r: number, sq = false) => function Pic(s: HoleLook) { return <HoleFig R={R} r={r} sq={sq} s={s} {...ciRoom()} />; }, two = (a: number, b: number) => function Pic(s: { on?: number }) { return <TwoFig a={a} b={b} on={s.on ?? 0} {...ciRoom()} />; };
export const CI_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'ci1', examples: [], g8: ['dia'], plv: 0, part: 'basic', title: 'Radius and diameter', sub: 'One is twice the other', pages: () => [
    { text: <>How do you draw a circle without a cup? Take a string, hold one end still, and walk around with the other end. You are always as far from the center.</>, pic: <DrawMove cues={[['walk', { tr: 1 }]]} draw={parts(3)} /> },
    { text: <>From the center to the edge: that is the <b>radius</b>, r. Straight across, through the center: that is the <b>diameter</b>, d.</>, pic: <DrawMove<PartsLook> from={{ tr: 1 }} cues={[['across', { di: 1 }]]} draw={parts(3)} />, work: [cn('r', 'radius'), cn('d', 'diameter')] },
    { text: <>The diameter is two radii, one after the other. If r is 3, then d is 6. And if d is 10, then r is half of it, 5.</>, pic: <DrawMove<PartsLook> from={{ tr: 1, di: 1 }} draw={parts(3)} />, work: [cn('d = 2 · r = 2 · 3 = 6', '6'), cn('r = d ÷ 2 = 10 ÷ 2 = 5', '5', true)] },
  ] },
  { id: 'ci2', examples: [], g8: ['pi'], plv: 0, part: 'basic', title: 'What is pi?', sub: 'Roll it once', pages: () => [
    { text: <>A wheel is as wide as its diameter. How far does it go when it turns once? Its edge is wet with paint. Let’s roll it!</>, pic: <DrawMove<RollLook> cues={[['roll', { roll: 1 }]]} draw={roll(2)} /> },
    { text: <>Look at the line on the ground: three diameters fit, and then a bit more. About 3.14 times.</>, pic: <DrawMove<RollLook> from={{ roll: 1 }} draw={roll(2)} />, work: [cn('C ÷ d ≈ 3.14', '3.14', true)] },
    { text: <>And it is always the same number, for a coin and for a big wheel! So it got its own name: pi, a Greek letter. Its decimals never end, so we use 3.14.</>, pic: <DrawMove<RollLook> from={{ roll: 1 }} draw={roll(4)} />, work: [cn('π = 3.14159…', 'pi'), cn('π ≈ 3.14', 'use', true)] },
  ] },
  { id: 'ci3', examples: [], g8: ['around'], plv: 0, part: 'basic', title: 'Around the circle', sub: 'C = π · d', pages: () => [
    { text: <>How far is it around a circle? That way has a long name: the circumference, C. Let’s open it, like a string.</>, pic: <DrawMove<EdgeLook> cues={[['open', { t: 1 }]]} draw={edge(10)} /> },
    { text: <>The diameter fits on it pi times. So C is pi times d. Here d is 10: 3.14 times 10 is 31.4.</>, pic: <DrawMove<EdgeLook> from={{ t: 1 }} cues={[['fits', { di: 1 }]]} draw={edge(10)} />, work: [cn('C = π · d', 'times'), cn('C = 3.14 · 10 = 31.4', '31.4', true)] },
    { text: <>A quick check: it must be a little more than 3 times the diameter. 3 times 10 is 30. And 31.4 is a little more. Good!</>, pic: <DrawMove<EdgeLook> from={{ t: 1, di: 1 }} draw={edge(10)} />, work: [cn('3 · 10 = 30', '30'), cn('31.4 ✓', 'Good', true)] },
  ] },
  { id: 'ci4', examples: [], g8: ['around2', 'pinum'], plv: 1, part: 'basic', title: 'When you know the radius', sub: 'C = 2 · π · r', pages: () => [
    { text: <>Now we know the radius: 4. But pi goes with the diameter! So first take it two times: d is 8.</>, pic: <DrawMove<EdgeLook> from={{ ra: 1 }} cues={[['two', { ra: 0 }]]} draw={edge(8, true)} />, work: [cn('r = 4', '4'), cn('d = 2 · 4 = 8', '8')] },
    { text: <>Then pi times 8: 3.14 times 8 is 25.12. In one line: C is 2 times pi times r.</>, pic: <DrawMove<EdgeLook> cues={[['pi', { t: 1 }], ['is', { di: 1 }]]} draw={edge(8)} />, work: [cn('C = 3.14 · 8 = 25.12', '25.12', true), cn('C = 2 · π · r', 'line')] },
    { text: <>Sometimes we leave pi as it is: C is 8π. Nothing was rounded, so that is exact. With 3.14 it is only almost right.</>, pic: <DrawMove<EdgeLook> from={{ t: 1, di: 1 }} draw={edge(8)} />, work: [cn('C = 8π', 'exact', true), cn('C ≈ 25.12', 'almost')] },
  ] },
  { id: 'ci5', examples: [], g8: ['area', 'which'], plv: 1, part: 'basic', title: 'Inside the circle', sub: 'A = π · r · r', pages: () => [
    { text: <>How much is inside? A circle has no corners, so we can’t count rows of squares. But we can cut it into slices, and stand them in a row.</>, pic: <DrawMove<SliceLook> cues={[['cut', { sl: 1 }], ['stand', { m: 1 }]]} draw={slice(5)} /> },
    { text: <>With thin slices it is almost a rectangle. It is as high as the radius. And it is half of the edge long: pi times r.</>, pic: <DrawMove<SliceLook> from={{ sl: 1, m: 1 }} cues={[['thin', { n: 24 }], ['high', { box: 1 }]]} draw={slice(5)} />, work: [cn('r = 5', 'radius'), cn('π · r = 15.7', 'pi')] },
    { text: <>Long times high: pi times r times r. We say pi times r squared. Here it is 3.14 times 25, that is 78.5.</>, pic: <DrawMove<SliceLook> from={{ sl: 1, m: 1, n: 24, box: 1 }} draw={slice(5)} />, work: [cn('A = π · r · r = π · r²', 'squared'), cn('A = 3.14 · 25 = 78.5', 'is', true)] },
  ] },
  { id: 'ci6', examples: [], g8: ['aread', 'areapi'], plv: 1, part: 'basic', title: 'Be careful with d', sub: 'Halve it first', pages: () => [
    { text: <>A table is 6 feet across. How big is its top? Across is the diameter. But the area needs the radius! So first half of 6: r is 3.</>, pic: <DrawMove<EdgeLook> cues={[['half', { ra: 1 }]]} draw={edge(6, true)} />, work: [cn('d = 6', 'diameter'), cn('r = 6 ÷ 2 = 3', 'half')] },
    { text: <>Now 3 times 3 is 9, and 3.14 times 9 is 28.26 square feet.</>, pic: <DrawMove<EdgeLook> from={{ ra: 1 }} cues={[['square', { ar: 1 }]]} draw={edge(6, true)} />, work: [cn('3 · 3 = 9', '9'), cn('A = 3.14 · 9 = 28.26', '28.26', true)] },
    { text: <>And r squared is not 2 times r! 3 squared is 3 times 3, that is 9, not 6.</>, pic: <SheetMove lines={['3² = 3 · 3 = 9', '3² = 2 · 3 = 6']} cues={['squared', 'not']} bad={1} />, work: [cn('r² = r · r', 'squared', true)] },
  ] },
  // ——— Advanced ———
  { id: 'ci7', examples: [], g8: ['back', 'backa'], plv: 2, part: 'advanced', title: 'Back to the radius', sub: 'Divide by π first', pages: () => [
    { text: <>You can’t measure through a tree. But you can put a string around it! The string is 31.4 inches long. How thick is the tree?</>, pic: <DrawMove<EdgeLook> from={{ t: 1, hid: 1 }} draw={edge(10)} />, work: [cn('C = 31.4', 'long')] },
    { text: <>The string is pi times the diameter. So divide by pi: 31.4 divided by 3.14 is 10. And the radius is half of it: 5.</>, pic: <DrawMove<EdgeLook> from={{ t: 1, hid: 1 }} cues={[['divide', { di: 1 }], ['is', { hid: 0 }], ['half', { ra: 1 }]]} draw={edge(10)} />, work: [cn('d = 31.4 ÷ 3.14 = 10', '10'), cn('r = 5', '5', true)] },
    { text: <>From the area it goes the same way. A rug covers 28.26 square feet. Divided by 3.14 it is 9. Which number times itself is 9? 3, so r is 3.</>, pic: <DrawMove<EdgeLook> from={{ ar: 1, hid: 1 }} cues={[['3', { hid: 0, ra: 1 }]]} draw={edge(6, true)} />, work: [cn('r · r = 28.26 ÷ 3.14 = 9', '9'), cn('r = 3', 'so', true)] },
  ] },
  { id: 'ci8', examples: [], g8: ['half', 'halfr'], plv: 2, part: 'advanced', title: 'Halves and quarters', sub: 'Count the straight sides too', pages: () => [
    { text: <>A window is half of a circle, with a radius of 2 feet. Inside it is easy: the whole circle has 12.56, so half has 6.28.</>, pic: <DrawMove<PartLook> from={{ q: 2 }} cues={[['Inside', { ar: 1 }]]} draw={part(2)} />, work: [cn('A = 3.14 · 2 · 2 = 12.56', '12.56'), cn('12.56 ÷ 2 = 6.28', '6.28', true)] },
    { text: <>And around it? Walk with your finger. The curve is half of 12.56, that is 6.28. But you are not back yet! The straight side is missing: 4 more.</>, pic: <DrawMove<PartLook> from={{ q: 2 }} cues={[['curve', { e: 1 }], ['straight', { st: 1 }]]} draw={part(2)} />, work: [cn('12.56 ÷ 2 = 6.28', '6.28'), cn('6.28 + 4 = 10.28', '4', true)] },
    { text: <>With a quarter it is the same: a quarter of the way around, and then two straight sides, one radius each.</>, pic: <DrawMove<PartLook> from={{ q: 1 }} cues={[['way', { e: 1 }], ['two', { st: 1 }]]} draw={part(2)} />, work: [cn('12.56 ÷ 4 = 3.14', 'way'), cn('3.14 + 2 + 2 = 7.14', 'radius', true)] },
  ] },
  { id: 'ci9', examples: [], g8: ['ring', 'left'], plv: 3, part: 'advanced', title: 'What is left?', sub: 'The big one without the small one', pages: () => [
    { text: <>A path goes around a round pond. How big is the path alone? Take the big circle, and cut the pond out of it.</>, pic: <DrawMove<HoleLook> cues={[['out', { gone: 1 }]]} draw={hole(5, 3)} /> },
    { text: <>The big one has 5 times 5, that is 25π. The pond has 3 times 3, that is 9π. So 16π are left, and that is 50.24.</>, pic: <DrawMove<HoleLook> from={{ gone: 1 }} draw={hole(5, 3)} />, work: [cn('5 · 5 · π = 25π', '25π'), cn('3 · 3 · π = 9π', '9π'), cn('25π − 9π = 16π', '16π', true)] },
    { text: <>Is it the same as one circle with a radius of 5 minus 3? No! That has only 4π. First the two areas, then the minus.</>, pic: <SheetMove lines={['25π − 9π = 16π', '2 · 2 · π = 4π']} cues={['radius', 'only', 'areas']} bad={1} /> },
    { text: <>And a square with a circle cut out? 4 inches wide, so it has 16. The circle has a radius of 2, that is 12.56. What is left is 3.44.</>, pic: <DrawMove<HoleLook> cues={[['left', { gone: 1 }]]} draw={hole(2, 2, true)} />, work: [cn('4 · 4 = 16', '16'), cn('3.14 · 2 · 2 = 12.56', '12.56'), cn('16 − 12.56 = 3.44', '3.44', true)] },
  ] },
  { id: 'ci10', examples: [], g8: ['wheel'], plv: 3, part: 'advanced', title: 'Wheels', sub: 'One turn, one way around', pages: () => [
    { text: <>In one turn a wheel goes once its own way around. A bike wheel is 20 inches across, so when it rolls once, the bike goes 3.14 times 20: 62.8 inches.</>, pic: <DrawMove<RollLook> cues={[['rolls', { roll: 1 }]]} draw={roll(20)} />, work: [cn('C = 3.14 · 20 = 62.8', '62.8', true)] },
    { text: <>With 100 turns it goes 100 times as far: 6,280 inches.</>, pic: <DrawMove<RollLook> from={{ roll: 1 }} draw={roll(20)} />, work: [cn('62.8 · 100 = 6280', '6,280', true)] },
    { text: <>And how many turns are 628 inches? Ask how often 62.8 fits into 628. Divide: 10 times.</>, pic: <DrawMove<RollLook> from={{ roll: 1 }} draw={roll(20)} />, work: [cn('628 ÷ 62.8 = 10', '10', true)] },
  ] },
  { id: 'ci11', examples: [], g8: ['twice', 'pizza'], plv: 3, part: 'advanced', title: 'Twice as wide', sub: 'Which pizza is more?', pages: () => [
    { text: <>One circle has a radius of 2. Now a second one, twice as wide. Around it is twice as far. But is it also twice as much inside?</>, pic: <DrawMove cues={[['second', { on: 1 }]]} draw={two(2, 4)} />, work: [cn('C = 4π and 8π', 'far')] },
    { text: <>No, 4 times as much! 2 times 2 is 4, but 4 times 4 is 16. It grew in both directions, long and high.</>, pic: <DrawMove from={{ on: 1 }} draw={two(2, 4)} />, work: [cn('A = 2 · 2 · π = 4π', 'is'), cn('A = 4 · 4 · π = 16π', '16', true)] },
    { text: <>So one pizza of 12 inches is more than two of 8! The big one has 6 times 6, 36π. The two small ones have 16π each, only 32π together.</>, pic: <DrawMove from={{ on: 1 }} draw={two(6, 4)} />, work: [cn('6 · 6 · π = 36π', '36π'), cn('2 · 16π = 32π', '32π', true)] },
  ] },
  { id: 'ci12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>Trap one: the diameter in the place of the radius. The circle is 10 across, so r is only 5.</>, pic: <SheetMove lines={['d = 10', 'A = 3.14 · 10 · 10', 'A = 314']} cues={['place']} bad={1} />, work: [cn('A = 3.14 · 5 · 5 = 78.5', '5', true)] },
    { text: <>Trap two: r squared is not 2 times r. 5 squared is 25, not 10.</>, pic: <SheetMove lines={['A = 3.14 · 5²', 'A = 3.14 · 10', 'A = 31.4']} cues={['not']} bad={1} />, work: [cn('5² = 5 · 5 = 25', '25', true)] },
    { text: <>Trap three: half a circle without its straight side. The curve is 15.7, but the diameter belongs to it too.</>, pic: <SheetMove lines={['C = 3.14 · 10 = 31.4', '31.4 ÷ 2 = 15.7', 'around it: 15.7']} cues={['without']} bad={2} />, work: [cn('15.7 + 10 = 25.7', 'too', true)] },
    { text: <>How do you catch them? Think of 3, and a little more. Around it: 3 diameters. Inside it: 3 squares, each one r by r. Is your answer close to that?</>, pic: <DrawMove<EdgeLook> from={{ ra: 1, ar: 1 }} draw={edge(10, true)} />, work: [cn('C ≈ 3 · 10 = 30', 'diameters'), cn('A ≈ 3 · 25 = 75', 'squares', true)] },
  ] },
];
