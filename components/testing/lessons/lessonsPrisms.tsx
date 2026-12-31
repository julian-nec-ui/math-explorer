"use client";

// (it. 1221) the lessons of Prisms, grade 7. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the
// questions of prModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { bn } from '../model/bxModel';
import { Around, poolBody, stairPair, type Stair } from '../model/prModel';
import { BodyFig, CutFig, H_C, NetFig, PairFig, boxOf, bxRoom, pyrOf, triOf, type Body, type BodyLook, type CutLook, type NetLook, type PairLook } from '../../operations/grade6/bxGeo';
import { tentAreas, tentNd, tentOf } from '../../operations/grade6/BoxesBoard';
import { baseOf, housePair, prismBody } from '../../operations/grade7/PrismsBoard';
import type { House, Prism } from '../../operations/grade7/prStory';

/** glass, so that what fills it is seen; it lies on its side without glass */
const prism = (e: Prism, glass = true, bare = false, water = false) => function Pic(s: BodyLook) { const b = prismBody(e); return <BodyFig glass={glass && !s.lie} water={water} b={bare ? { ...b, dims: b.dims.filter(d => d.c !== H_C) } : b} s={s} B={`B = ${baseOf(e)}`} {...bxRoom()} />; };
const around = (e: Prism) => function Pic(s: NetLook) { return <Around e={e} s={s} />; }, hut = (e: House) => function Pic(s: PairLook) { return <PairFig e={housePair(e)} s={s} {...bxRoom()} />; }, steps = (e: Stair) => function Pic(s: PairLook) { return <PairFig e={stairPair(e)} s={s} {...bxRoom()} />; };
const cut = (bodies: Body[], names?: string[]) => function Pic(s: CutLook) { return <CutFig key={s.st ? 'u' : 'f'} bodies={bodies} names={names} s={s} {...bxRoom()} />; };
const pool = { a: 3, b: 7, L: 12, w: 6 }, TENT = { a: 6, k: 4, s: 5, L: 8 };
const tent = (s: NetLook) => <NetFig roll left={1} lie={1} b={tentOf(TENT)} s={s} areas={tentAreas(TENT)} nd={tentNd(TENT)} {...bxRoom()} />;
const TRI = { a: 6, k: 4, h: 5 }, TRAP = { a: 7, b: 4, k: 4, h: 5 }, WALL = { a: 4, k: 3, h: 5 }, HUT = { a: 6, w: 8, h: 4, r: 3 }, STAIR = { l: 7, k: 4, w: 5, h: 2 }, BOX = boxOf(4, 4, 5), PYR = pyrOf(4, 5.4), WEDGE = triOf(5, 4, 5, 0.5, ['', '', '']);
export const PR_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'pr1', examples: [], g8: ['base'], plv: 0, part: 'basic', title: 'What is a prism?', sub: 'Two bases, just the same', pages: () => [
    { text: <>A prism has two faces that are just the same, one across from the other. They are its <b>bases</b>. Here they are triangles.</>, pic: <DrawMove<BodyLook> from={{ lie: 1 }} draw={prism(TRI, false)} /> },
    { text: <>It can lie on its side, like a tent. But the base is still the triangle! Stand it up, and you see it.</>, pic: <DrawMove<BodyLook> from={{ lie: 1 }} cues={[['stand', { lie: 0 }], ['see', { bs: 1 }]]} draw={prism(TRI)} /> },
    { text: <>And its <b>height</b> goes from one base to the other. A box is a prism too: its base is a rectangle.</>, pic: <DrawMove<BodyLook> draw={function Pic(s: BodyLook) { return <BodyFig b={boxOf(5, 3, 4)} s={s} note="a box" {...bxRoom()} />; }} /> },
  ] },
  { id: 'pr2', examples: [], g8: ['bh'], plv: 0, part: 'basic', title: 'Base times height', sub: 'V = B · h', pages: () => [
    { text: <>How much fits into a prism? Look at the base first. It has 12 squares. We call its area B, with a big letter.</>, pic: <DrawMove<BodyLook> cues={[['base', { bs: 1 }]]} draw={prism(TRI)} />, work: [bn('B = 12', 'B')] },
    { text: <>A layer 1 inch high has 12 cubic inches. And 5 layers fill it to the top.</>, pic: <DrawMove<BodyLook> from={{ bs: 1 }} cues={[['layer', { f: 0.2 }], ['layers', { f: 1 }]]} draw={prism(TRI)} />, work: [bn('h = 5', '5')] },
    { text: <>So the volume is the base times the height: 12 times 5 is 60 cubic inches.</>, pic: <DrawMove<BodyLook> from={{ bs: 1, f: 1 }} draw={prism(TRI)} />, work: [bn('V = B · h', 'height'), bn('V = 12 · 5 = 60', '60', true)] },
  ] },
  { id: 'pr3', examples: [], g8: ['tri'], plv: 1, part: 'basic', title: 'A triangle for a base', sub: 'Don’t forget the half', pages: () => [
    { text: <>The base is a triangle, 6 long and 4 high. A triangle is half of a rectangle: 6 times 4, divided by 2, is 12.</>, pic: <DrawMove<BodyLook> cues={[['base', { bs: 1 }]]} draw={prism(TRI)} />, work: [bn('B = 6 · 4 ÷ 2 = 12', '12')] },
    { text: <>Now fill it up. The prism is 5 high: 12 times 5 is 60.</>, pic: <DrawMove<BodyLook> from={{ bs: 1 }} cues={[['fill', { f: 1 }]]} draw={prism(TRI)} />, work: [bn('V = 12 · 5 = 60', '60', true)] },
    { text: <>There are two heights here! The 4 belongs to the triangle, and the 5 belongs to the prism.</>, pic: <DrawMove<BodyLook> draw={prism(TRI, false)} />, work: [bn('6 · 4 ÷ 2 = 12', 'triangle'), bn('h = 5', '5')] },
  ] },
  { id: 'pr4', examples: [], g8: ['trap'], plv: 1, part: 'basic', title: 'Any base', sub: 'A trapezoid this time', pages: () => [
    { text: <>Now the base is a trapezoid. Its long side is 7, its short side is 4, and they are 4 apart.</>, pic: <DrawMove<BodyLook> cues={[['base', { bs: 1 }]]} draw={prism(TRAP)} /> },
    { text: <>Add the two sides: 11. Times 4 is 44, and half of that is 22. That is B.</>, pic: <DrawMove<BodyLook> from={{ bs: 1 }} draw={prism(TRAP)} />, work: [bn('7 + 4 = 11', '11'), bn('B = 11 · 4 ÷ 2 = 22', '22')] },
    { text: <>And then it is the same as always. Fill it up: 22 times 5 is 110.</>, pic: <DrawMove<BodyLook> from={{ bs: 1 }} cues={[['fill', { f: 1 }]]} draw={prism(TRAP)} />, work: [bn('V = 22 · 5 = 110', '110', true)] },
  ] },
  { id: 'pr5', examples: [], g8: ['peri'], plv: 1, part: 'basic', title: 'Unroll the sides', sub: 'One long rectangle', pages: () => [
    { text: <>How much paper goes around a prism? Unroll its sides, like the label on a can. They make one long rectangle!</>, pic: <DrawMove<NetLook> cues={[['unroll', { t: 1 }]]} draw={around(WALL)} /> },
    { text: <>It is as long as the way around the base: 4 plus 3 plus 5, that is 12. We call it P, the perimeter.</>, pic: <DrawMove<NetLook> from={{ t: 1 }} draw={around(WALL)} />, work: [bn('P = 4 + 3 + 5 = 12', '12')] },
    { text: <>And it is as high as the prism, 5. So all the sides together are 12 times 5, that is 60.</>, pic: <DrawMove<NetLook> from={{ t: 1 }} cues={[['sides', { ar: 1 }]]} draw={around(WALL)} />, work: [bn('P · h = 12 · 5 = 60', '60', true)] },
  ] },
  { id: 'pr6', examples: [], g8: ['surf'], plv: 2, part: 'basic', title: 'Surface area', sub: 'SA = P · h + 2 · B', pages: () => [
    { text: <>We unroll the sides: 12 times 5 is 60. What is still missing? The two bases!</>, pic: <DrawMove<NetLook> cues={[['unroll', { t: 1 }], ['bases', { ar: 1, on: 1 }]]} draw={around(WALL)} />, work: [bn('P · h = 60', '60')] },
    { text: <>Each base is half of 4 times 3, that is 6. Two of them are 12. So 60 plus 12 is 72.</>, pic: <DrawMove<NetLook> from={{ t: 1, ar: 1, on: 1 }} cues={[['plus', { on: 0 }]]} draw={around(WALL)} />, work: [bn('2 · B = 2 · 6 = 12', '12'), bn('SA = 60 + 12 = 72', '72', true)] },
    { text: <>In one line: P times h, and two times B. That works for every prism, whatever its base is.</>, pic: <DrawMove<NetLook> from={{ t: 1, ar: 1 }} draw={around(WALL)} />, work: [bn('SA = P · h + 2 · B', 'two', true)] },
  ] },
  // ——— Advanced ———
  { id: 'pr7', examples: [], g8: ['parts', 'stair'], plv: 2, part: 'advanced', title: 'Two parts', sub: 'Take it apart', pages: () => [
    { text: <>A house is not a body that we know. But take it apart: a box, and a roof that is a prism on its side.</>, pic: <DrawMove<PairLook> cues={[['apart', { ap: 1 }]]} draw={hut(HUT)} /> },
    { text: <>The box is 6 times 8 times 4, that is 192. The roof has a triangle for its base: half of 6 times 3 is 9. And 9 times 8 is 72.</>, pic: <DrawMove<PairLook> from={{ ap: 1 }} cues={[['box', { on: 1 }], ['roof', { on: 2 }]]} draw={hut(HUT)} />, work: [bn('6 · 8 · 4 = 192', '192'), bn('6 · 3 ÷ 2 = 9', '9'), bn('9 · 8 = 72', '72')] },
    { text: <>Put them together again: 192 plus 72 is 264 cubic feet.</>, pic: <DrawMove<PairLook> from={{ ap: 1 }} cues={[['together', { ap: 0 }]]} draw={hut(HUT)} />, work: [bn('V = 192 + 72 = 264', '264', true)] },
    { text: <>Two steps are easy too: take them apart, and it is only two boxes. 70 below, 40 above, together 110.</>, pic: <DrawMove<PairLook> cues={[['apart', { ap: 1 }]]} draw={steps(STAIR)} />, work: [bn('7 · 5 · 2 = 70', '70'), bn('4 · 5 · 2 = 40', '40'), bn('V = 70 + 40 = 110', '110', true)] },
  ] },
  { id: 'pr8', examples: [], g8: ['back', 'backb'], plv: 2, part: 'advanced', title: 'Back to the height', sub: 'Divide by the base', pages: () => [
    { text: <>We pour 36 cubic inches of water into this glass. Its base has 12 square inches. How high does the water go?</>, pic: <DrawMove<BodyLook> cues={[['base', { bs: 1 }]]} draw={prism(TRI, true, true, true)} />, work: [bn('12 · h = 36', '12')] },
    { text: <>Every inch up takes 12. So 36 divided by 12 is 3: the water goes 3 inches high.</>, pic: <DrawMove<BodyLook> from={{ bs: 1 }} cues={[['up', { f: 0.2 }], ['divided', { f: 0.6 }]]} draw={prism(TRI, true, true, true)} />, work: [bn('h = 36 ÷ 12 = 3', '3', true)] },
    { text: <>And if you know the height but not the base? Then divide by the height: B is V divided by h.</>, pic: <DrawMove<BodyLook> from={{ bs: 1, f: 0.6 }} draw={prism(TRI, true, true, true)} />, work: [bn('h = V ÷ B', 'height'), bn('B = V ÷ h', 'V', true)] },
  ] },
  { id: 'pr9', examples: [], g8: ['cut'], plv: 1, part: 'advanced', title: 'Cut it flat', sub: 'What do we see inside?', pages: () => [
    { text: <>Cut a prism flat, like a table top, and lift the upper part off. We see the same shape as the base, at any height.</>, pic: <DrawMove<CutLook> from={{ c: 0.4 }} cues={[['flat', { pl: 1 }], ['lift', { up: 1 }]]} draw={cut([BOX, WEDGE], ['a square', 'a triangle'])} /> },
    { text: <>In a pyramid it is the shape of the base too, but smaller. The higher we cut, the smaller it gets.</>, pic: <DrawMove<CutLook> from={{ c: 0.3, pl: 1 }} cues={[['pyramid', { up: 1 }], ['higher', { c: 0.7 }]]} draw={cut([BOX, PYR], ['the same', 'smaller'])} /> },
  ] },
  { id: 'pr10', examples: [], g8: ['cut'], plv: 2, part: 'advanced', title: 'Cut it upright', sub: 'From the top straight down', pages: () => [
    { text: <>Now cut from the top straight down, and take the front part away. In a prism we see a rectangle, as high as the prism.</>, pic: <DrawMove<CutLook> from={{ st: 1 }} cues={[['cut', { pl: 1 }], ['take', { up: 1 }]]} draw={cut([BOX, WEDGE], ['a rectangle', 'a rectangle'])} /> },
    { text: <>In a pyramid, cut right through its top, we see a triangle. Its two slanted sides meet at the top.</>, pic: <DrawMove<CutLook> from={{ st: 1, pl: 1 }} cues={[['cut', { up: 1 }]]} draw={cut([PYR], ['a triangle'])} /> },
    { text: <>So first ask: how do we cut? Flat gives the base. Upright gives a rectangle in a prism, a triangle in a pyramid.</>, pic: <DrawMove<CutLook> from={{ st: 1, pl: 1, up: 1 }} draw={cut([BOX, PYR], ['a rectangle', 'a triangle'])} /> },
  ] },
  { id: 'pr11', examples: [], g8: ['pool', 'cloth', 'twice'], plv: 3, part: 'advanced', title: 'Pools and tents', sub: 'Which one is the base?', pages: () => [
    { text: <>A pool is 3 feet deep at one end and 7 at the other. It is 12 feet long and 6 wide. What is the base here? Not the bottom! It is the wall in front, a trapezoid.</>, pic: <DrawMove<BodyLook> from={{ lie: 1 }} draw={function Pic(s: BodyLook) { return <BodyFig b={poolBody(pool)} s={s} note="a pool, deeper at one end" {...bxRoom()} />; }} /> },
    { text: <>3 plus 7 is 10, times 12 is 120, and half of that is 60. Now times 6, across the pool: 360 cubic feet of water.</>, pic: <DrawMove<BodyLook> from={{ lie: 1 }} draw={function Pic(s: BodyLook) { return <BodyFig b={poolBody(pool)} s={s} note="a pool, deeper at one end" {...bxRoom()} />; }} />, work: [bn('B = (3 + 7) · 12 ÷ 2 = 60', '60'), bn('V = 60 · 6 = 360', '360', true)] },
    { text: <>And a tent without a floor? Open it, and count only what is there: two triangles, 24, and two slanted sides, 80. That is 104.</>, pic: <DrawMove<NetLook> cues={[['open', { t: 1, ar: 1 }], ['triangles', { on: 1 }], ['slanted', { on: 3 }]]} draw={tent} />, work: [bn('2 · 12 = 24', '24'), bn('2 · 40 = 80', '80'), bn('24 + 80 = 104', '104', true)] },
  ] },
  { id: 'pr12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: the base is a triangle, but the half is missing. A triangle is only half of the rectangle.</>, pic: <SheetMove lines={['B = 6 · 4 = 24', 'V = 24 · 5 = 120']} cues={['first', 'missing', 'only']} bad={0} />, work: [bn('B = 6 · 4 ÷ 2 = 12', 'half', true)] },
    { text: <>The second trap: only one base. But a prism has two of them, one at each end!</>, pic: <SheetMove lines={['P · h = 60', 'SA = 60 + 6 = 66']} cues={['second', 'one', 'two']} bad={1} />, work: [bn('SA = 60 + 2 · 6 = 72', 'end', true)] },
    { text: <>And the third: we know the volume, and look for the height. Then we go back, so we divide.</>, pic: <SheetMove lines={['V = 60, B = 12', 'h = 60 · 12 = 720']} cues={['volume', 'height', 'back']} bad={1} />, work: [bn('h = 60 ÷ 12 = 5', 'divide', true)] },
  ] },
];
