"use client";

// (it. 1220) the lessons of Boxes, grade 6. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the
// questions of bxModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { bn, FULL } from '../model/bxModel';
import { BodyFig, FillFig, NetFig, boxOf, bxRoom, mix, pyrOf, type BodyLook, type FillLook, type NetLook, type Trio } from '../../operations/grade6/bxGeo';
import { boxAreas, boxNd, pyrAreas, tentAreas, tentNd, tentOf } from '../../operations/grade6/BoxesBoard';
import type { Pyr, Tent } from '../../operations/grade6/bxStory';

const names = (e: Trio): [string, string, string] => [mix(e[0]), mix(e[1]), mix(e[2])];
const fill = (e: Trio, half = false) => function Pic(s: FillLook) { return <FillFig e={e} s={s} half={half} names={s.H === undefined ? names(e) : [mix(e[0]), mix(e[1]), mix(s.H)]} {...bxRoom()} />; };
const net = ([l, w, h]: Trio) => function Pic(s: NetLook) { return <NetFig b={boxOf(l, w, h, names([l, w, h]))} s={s} areas={boxAreas(l, w, h)} nd={boxNd(l, w, h)} {...bxRoom()} />; };
const tent = (e: Tent) => function Pic(s: NetLook) { return <NetFig roll left={1} lie={1} b={tentOf(e)} s={s} areas={tentAreas(e)} nd={tentNd(e)} {...bxRoom()} />; };
const pyr = (e: Pyr) => function Pic(s: NetLook) { return <NetFig b={pyrOf(e.a, e.s)} s={s} slant={`${e.s}`} areas={pyrAreas(e)} {...bxRoom()} />; };
const tank = (l: number, w: number, top: number) => function Pic(s: BodyLook) { return <BodyFig glass water b={boxOf(l, w, top, [`${l}`, `${w}`, ''])} s={s} B={`${l * w}`} note={`a tank, ${l} by ${w}`} {...bxRoom()} />; };
const T1: Tent = { a: 6, k: 4, s: 5, L: 8 }, P1: Pyr = { a: 6, s: 5 };
export const BX_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'bx1', examples: [], g8: ['count'], plv: 0, part: 'basic', title: 'What is volume?', sub: 'Cubes in a box', pages: () => [
    { text: <>How much fits into a box? We can fill it with little cubes and count them. First a row along the side: 4 cubes.</>, pic: <DrawMove<FillLook> cues={[['row', { row: 1 }]]} draw={fill([4, 3, 3])} />, work: [bn('4', '4')] },
    { text: <>Then more rows, until the bottom is full. 3 rows of 4: one layer has 12 cubes.</>, pic: <DrawMove<FillLook> from={{ row: 1 }} cues={[['rows', { lay: 1 }]]} draw={fill([4, 3, 3])} />, work: [bn('4 · 3 = 12', '12')] },
    { text: <>And layer upon layer, up to the top. 3 layers of 12: that is 36 cubes. This number is the <b>volume</b>.</>, pic: <DrawMove<FillLook> from={{ row: 1, lay: 1 }} cues={[['upon', { all: 1 }]]} draw={fill([4, 3, 3])} />, work: [bn('12 · 3 = 36', '36', true)] },
  ] },
  { id: 'bx2', examples: [], g8: ['layer', 'vol'], plv: 0, part: 'basic', title: 'Long, wide, high', sub: 'V = l · w · h', pages: () => [
    { text: <>We don’t have to count one by one. How many cubes are in a layer? How long the box is, times how wide it is: 5 times 2 is 10.</>, pic: <DrawMove<FillLook> cues={[['layer', { row: 1, lay: 1 }]]} draw={fill([5, 2, 4])} />, work: [bn('l · w = 5 · 2 = 10', '10')] },
    { text: <>And how many layers? As many as the box is high: 4. So 10 times 4 is 40.</>, pic: <DrawMove<FillLook> from={{ row: 1, lay: 1 }} cues={[['layers', { all: 1 }]]} draw={fill([5, 2, 4])} />, work: [bn('10 · 4 = 40', '40')] },
    { text: <>In one line: V is l times w times h. In inches, we count cubic inches: cubes with sides of 1 inch.</>, pic: <DrawMove<FillLook> from={FULL} draw={fill([5, 2, 4])} />, work: [bn('V = l · w · h', 'times', true)] },
  ] },
  { id: 'bx3', examples: [], g8: ['small'], plv: 1, part: 'basic', title: 'When cubes leave a gap', sub: 'Half as wide', pages: () => [
    { text: <>This box is 2 and a half long and 1 and a half wide. Whole cubes don’t fill it: there is a gap!</>, pic: <DrawMove<FillLook> cues={[['whole', FULL]]} draw={fill([2.5, 1.5, 1], true)} /> },
    { text: <>So we take cubes that are half as wide. Two of them stand on every inch: 5 in a row, 3 rows, 2 layers. That is 30.</>, pic: <DrawMove<FillLook> from={FULL} cues={[['half', { sm: 1 }]]} draw={fill([2.5, 1.5, 1], true)} />, work: [bn('5 · 3 · 2 = 30', '30', true)] },
    { text: <>But careful: 8 small ones make one whole cube. 2 long, 2 wide, 2 high.</>, pic: <DrawMove<FillLook> from={{ sm: 1 }} cues={[['8', { bl: 1 }]]} draw={fill([2.5, 1.5, 1], true)} />, work: [bn('2 · 2 · 2 = 8', '2')] },
  ] },
  { id: 'bx4', examples: [], g8: ['half'], plv: 2, part: 'basic', title: 'Sides with a fraction', sub: 'Multiply just the same', pages: () => [
    { text: <>A box is 2 and a half feet long, 2 feet wide and 1 and a half feet high. Do we need the small cubes? No, the rule works for fractions too.</>, pic: <DrawMove<FillLook> cues={[['small', { sm: 1 }]]} draw={fill([2.5, 2, 1.5], true)} />, work: [bn('V = l · w · h', 'rule')] },
    { text: <>First the bottom: 2 and a half times 2 is 5. Then times 1 and a half: that is 7 and a half cubic feet.</>, pic: <DrawMove<FillLook> from={{ sm: 1 }} draw={fill([2.5, 2, 1.5], true)} />, work: [bn('2 1/2 · 2 = 5', '5'), bn('5 · 1 1/2 = 7 1/2', '7', true)] },
    { text: <>Begin with the two numbers that go well together. A half times 2 is always whole, so take the 2 early.</>, pic: <DrawMove<FillLook> from={{ sm: 1 }} draw={fill([2.5, 2, 1.5], true)} />, work: [bn('1/2 · 2 = 1', 'whole')] },
  ] },
  { id: 'bx5', examples: [], g8: ['face', 'net'], plv: 1, part: 'basic', title: 'Open the box', sub: 'Its net', pages: () => [
    { text: <>Cut a box along its edges and open it, until it lies flat. That is its <b>net</b>.</>, pic: <DrawMove<NetLook> cues={[['open', { t: 1 }]]} draw={net([5, 3, 2])} /> },
    { text: <>We see six rectangles, and always two are the same: bottom and top, front and back, left and right.</>, pic: <DrawMove<NetLook> from={{ t: 1 }} cues={[['bottom', { on: 1 }], ['front', { on: 2 }], ['left', { on: 3 }]]} draw={net([5, 3, 2])} /> },
    { text: <>How big are they? 5 times 3 is 15, 5 times 2 is 10, and 3 times 2 is 6.</>, pic: <DrawMove<NetLook> from={{ t: 1 }} cues={[['big', { ar: 1 }]]} draw={net([5, 3, 2])} />, work: [bn('5 · 3 = 15', '15'), bn('5 · 2 = 10', '10'), bn('3 · 2 = 6', '6')] },
  ] },
  { id: 'bx6', examples: [], g8: ['surf', 'cube'], plv: 2, part: 'basic', title: 'Surface area', sub: 'All the faces together', pages: () => [
    { text: <>How much paper covers the box? All six faces together: that is the <b>surface area</b>. We write SA.</>, pic: <DrawMove<NetLook> cues={[['faces', { t: 1 }]]} draw={net([4, 3, 2])} />, work: [bn('SA = ?', 'write')] },
    { text: <>There are three kinds: 12, 8 and 6. Together 26. And each kind comes twice, so it is 52 square inches.</>, pic: <DrawMove<NetLook> from={{ t: 1 }} cues={[['kinds', { ar: 1 }]]} draw={net([4, 3, 2])} />, work: [bn('12 + 8 + 6 = 26', '26'), bn('SA = 2 · 26 = 52', '52', true)] },
    { text: <>A cube is even easier: six faces, all the same. With sides of 3, one face is 9, and six of them are 54.</>, pic: <DrawMove<NetLook> cues={[['faces', { t: 1 }], ['one', { ar: 1 }]]} draw={net([3, 3, 3])} />, work: [bn('3 · 3 = 9', '9'), bn('SA = 6 · 9 = 54', '54', true)] },
  ] },
  // ——— Advanced ———
  { id: 'bx7', examples: [], g8: ['tent'], plv: 2, part: 'advanced', title: 'A tent', sub: 'Two triangles, three rectangles', pages: () => [
    { text: <>A tent has a floor, two slanted sides, and a triangle at each end. Let’s open it!</>, pic: <DrawMove<NetLook> cues={[['open', { t: 1 }]]} draw={tent(T1)} /> },
    { text: <>A triangle is half of a rectangle: half of 6 times 4 is 12. There are two of them, so together 24.</>, pic: <DrawMove<NetLook> from={{ t: 1 }} cues={[['triangle', { ar: 1, on: 1 }]]} draw={tent(T1)} />, work: [bn('6 · 4 ÷ 2 = 12', '12'), bn('2 · 12 = 24', '24')] },
    { text: <>The floor is 6 times 8, that is 48. Each slanted side is 5 times 8, that is 40. All together: 24 plus 48 plus 80 is 152.</>, pic: <DrawMove<NetLook> from={{ t: 1, ar: 1, on: 1 }} cues={[['floor', { on: 2 }], ['slanted', { on: 3 }], ['together', { on: 0 }]]} draw={tent(T1)} />, work: [bn('6 · 8 = 48', '48'), bn('2 · 5 · 8 = 80', '40'), bn('SA = 24 + 48 + 80 = 152', '152', true)] },
  ] },
  { id: 'bx8', examples: [], g8: ['pyr'], plv: 2, part: 'advanced', title: 'A pyramid', sub: 'A square and four triangles', pages: () => [
    { text: <>A pyramid opens like a flower: the square stays in the middle, and four triangles lie around it.</>, pic: <DrawMove<NetLook> cues={[['opens', { t: 1 }]]} draw={pyr(P1)} /> },
    { text: <>The square is 6 times 6, that is 36. A triangle is 6 long, and 5 high along the dashed line: half of 30 is 15.</>, pic: <DrawMove<NetLook> from={{ t: 1 }} cues={[['square', { ar: 1, on: 1 }], ['triangle', { on: 2 }]]} draw={pyr(P1)} />, work: [bn('6 · 6 = 36', '36'), bn('6 · 5 ÷ 2 = 15', '15')] },
    { text: <>Four triangles are 60. With the square, that is 96.</>, pic: <DrawMove<NetLook> from={{ t: 1, ar: 1, on: 2 }} cues={[['square', { on: 0 }]]} draw={pyr(P1)} />, work: [bn('4 · 15 = 60', '60'), bn('SA = 36 + 60 = 96', '96', true)] },
  ] },
  { id: 'bx9', examples: [], g8: ['high'], plv: 2, part: 'advanced', title: 'How high is the water?', sub: 'Back from the volume', pages: () => [
    { text: <>A tank is 5 feet long and 3 feet wide. We pour 60 cubic feet of water into it. How high does it go?</>, pic: <DrawMove<BodyLook> draw={tank(5, 3, 6)} />, work: [bn('5 · 3 · h = 60', '60')] },
    { text: <>Look at the bottom: 5 times 3 is 15. So a layer 1 foot high takes 15 cubic feet.</>, pic: <DrawMove<BodyLook> cues={[['bottom', { bs: 1 }], ['layer', { f: 1 / 6 }]]} draw={tank(5, 3, 6)} />, work: [bn('5 · 3 = 15', '15')] },
    { text: <>How many layers are in 60? 60 divided by 15 is 4. The water is 4 feet high.</>, pic: <DrawMove<BodyLook> from={{ bs: 1, f: 1 / 6 }} cues={[['layers', { f: 4 / 6 }]]} draw={tank(5, 3, 6)} />, work: [bn('h = 60 ÷ 15 = 4', '4', true)] },
  ] },
  { id: 'bx10', examples: [], g8: ['which', 'lid'], plv: 2, part: 'advanced', title: 'Volume or surface?', sub: 'Fill it, or cover it', pages: () => [
    { text: <>Do you fill it? Then it is the volume, and you count cubes. Sand, water, air: they fill a box.</>, pic: <DrawMove<FillLook> cues={[['fill', FULL]]} draw={fill([4, 3, 2])} />, work: [bn('V = 4 · 3 · 2 = 24', 'cubes')] },
    { text: <>Do you cover it? Then it is the surface area, and you count squares. Paper, paint, cardboard: they lie on the faces.</>, pic: <DrawMove<NetLook> cues={[['cover', { t: 1 }], ['squares', { ar: 1 }]]} draw={net([4, 3, 2])} />, work: [bn('SA = 2 · 12 + 2 · 8 + 2 · 6 = 52', 'squares')] },
    { text: <>And look which faces are really there. A box without a lid has only five: here the top is gone, so take 12 away.</>, pic: <DrawMove<NetLook> from={{ t: 1, ar: 1 }} cues={[['top', { on: 1 }]]} draw={net([4, 3, 2])} />, work: [bn('52 − 12 = 40', 'away', true)] },
  ] },
  { id: 'bx11', examples: [], g8: ['pack', 'tank'], plv: 3, part: 'advanced', title: 'Boxes in a box', sub: 'Along every side', pages: () => [
    { text: <>A big box is 12 inches long, 9 wide and 6 high. We put in cubes with sides of 3 inches. How many stand in a row? 12 divided by 3 is 4.</>, pic: <DrawMove<FillLook> cues={[['row', { row: 1 }]]} draw={function Pic(s: FillLook) { return <FillFig e={[4, 3, 2]} s={s} names={['12', '9', '6']} {...bxRoom()} />; }} />, work: [bn('12 ÷ 3 = 4', '4')] },
    { text: <>9 divided by 3 is 3 rows, and 6 divided by 3 is 2 layers. So 4 times 3 times 2, that is 24 cubes.</>, pic: <DrawMove<FillLook> from={{ row: 1 }} cues={[['rows', { lay: 1 }], ['layers', { all: 1 }]]} draw={function Pic(s: FillLook) { return <FillFig e={[4, 3, 2]} s={s} names={['12', '9', '6']} {...bxRoom()} />; }} />, work: [bn('9 ÷ 3 = 3', 'rows'), bn('6 ÷ 3 = 2', 'layers'), bn('4 · 3 · 2 = 24', '24', true)] },
  ] },
  { id: 'bx12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: three faces, and then we stop. But a box has six! Every face comes twice.</>, pic: <SheetMove lines={['12 + 8 + 6 = 26', 'SA = 26']} cues={['three', 'stop', 'six']} bad={1} />, work: [bn('SA = 2 · 26 = 52', 'twice', true)] },
    { text: <>The second trap: a plus where a times belongs. A layer has 12, and there are 4 layers. That is 12 times 4.</>, pic: <SheetMove lines={['4 · 3 = 12', 'V = 12 + 4 = 16']} cues={['second', 'plus', 'layers']} bad={1} />, work: [bn('V = 12 · 4 = 48', 'times', true)] },
    { text: <>And the third: a triangle is only half of its rectangle. Don’t forget the half!</>, pic: <SheetMove lines={['6 · 4 = 24', 'a triangle: 24']} cues={['third', 'triangle', 'half']} bad={1} />, work: [bn('6 · 4 ÷ 2 = 12', 'forget', true)] },
  ] },
];
