"use client";

// (it. 1228) the lessons of Scale Drawings, grade 7. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with
// the questions of sdModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { nn } from '../model/nlModel';
import { Bars, Map2, Rects } from '../model/sdModel';
import { barsOf, mapOf, ofGrown, ofPlan } from '../../operations/grade7/ScaleBoard';
import type { BarsLook, MapLook, OnRects, RectLook } from '../../operations/grade7/sdGeo';

const re = (e: OnRects) => function Pic(s: RectLook) { return <Rects e={{ ...e, k: s.v ?? e.k }} s={s} />; }, mp = (n: number, s: number) => function Pic(z: MapLook) { return <Map2 e={mapOf({ n, s, from: 'Oak Hill', to: 'Lakeside' }, n, 6)} s={z} />; }, ba = (m: number, s: number, z: number) => function Pic(q: BarsLook) { return <Bars e={barsOf({ m, s, z })} s={q} />; };
const PLAN = ofPlan({ a: 4, b: 3, s: 5 }), GARDEN = { ...ofPlan({ a: 5, b: 2, s: 10 }), room: false }, G2 = ofGrown({ a: 3, b: 2, k: 2 }, 2), G3 = ofGrown({ a: 2, b: 1, k: 3 }, 3), ALL: RectLook = { on: 1, la: 1, grow: 1, LA: 1 };
const hid = (e: OnRects, t: Partial<OnRects['t']>): OnRects => ({ ...e, t: { ...e.t, ...t } });
export const SD_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'sd1', examples: [], g8: ['real'], plv: 0, part: 'basic', title: 'What is a scale?', sub: 'Small on paper, big in real life', pages: () => [
    { text: <>A room does not fit on a sheet of paper. So we draw it small, and that is a <b>scale drawing</b>.</>, pic: <DrawMove<RectLook> cues={[['draw', { on: 1 }], ['scale', { la: 1 }]]} draw={re(PLAN)} /> },
    { text: <>The <b>scale</b> tells us how small: 1 inch on the paper is 5 feet in the real room.</>, pic: <DrawMove<RectLook> from={{ on: 1, la: 1 }} cues={[['inch', { bar: 1 }], ['real', { grow: 1 }]]} draw={re(PLAN)} />, work: [nn('{1 in = 5 ft}', 'feet', true)] },
    { text: <>So 4 inches are 4 times 5, 20 feet. And 3 inches are 15 feet.</>, pic: <DrawMove<RectLook> from={{ on: 1, la: 1, bar: 1, grow: 1 }} cues={[['20', { LA: 1 }]]} draw={re(PLAN)} />, work: [nn('[4] · {5} = <20 ft>', '20'), nn('[3] · {5} = <15 ft>', '15')] },
  ] },
  { id: 'sd2', examples: [], g8: ['paper'], plv: 0, part: 'basic', title: 'Onto paper', sub: 'From big to small', pages: () => [
    { text: <>A real garden is 50 feet long and 20 feet wide. We want to draw it, with 1 inch for 10 feet.</>, pic: <DrawMove<RectLook> cues={[['garden', { grow: 1 }], ['feet', { LA: 1 }], ['inch', { bar: 1 }]]} draw={re(GARDEN)} />, work: [nn('{1 in = 10 ft}', 'inch')] },
    { text: <>How many times does 10 go into 50? 5 times. So we draw it 5 inches long, and 2 inches wide.</>, pic: <DrawMove<RectLook> from={{ grow: 1, LA: 1, bar: 1 }} cues={[['draw', { on: 1 }], ['inches', { la: 1 }]]} draw={re(GARDEN)} />, work: [nn('<50> ÷ {10} = [5 in]', 'inches'), nn('<20> ÷ {10} = [2 in]', 'wide')] },
    { text: <>From paper to real we multiply, and from real to paper we divide.</>, pic: <DrawMove<RectLook> from={{ ...ALL, bar: 1 }} draw={re(GARDEN)} />, work: [nn('paper → real: · {10}', 'multiply'), nn('real → paper: ÷ {10}', 'divide')] },
  ] },
  { id: 'sd3', examples: [], g8: ['map', 'mapback'], plv: 0, part: 'basic', title: 'A map', sub: 'How far is it really?', pages: () => [
    { text: <>A map is a scale drawing too. From Oak Hill to Lakeside it is 4 inches on the paper.</>, pic: <DrawMove<MapLook> cues={[['From', { on: 1 }], ['inches', { len: 1 }]]} draw={mp(4, 20)} /> },
    { text: <>The scale says 1 inch is 20 miles. Let’s go along the way, one inch after another: 20, 40, 60, 80.</>, pic: <DrawMove<MapLook> from={{ on: 1, len: 1 }} cues={[['scale', { bar: 1 }], ['along', { step: 1 }]]} draw={mp(4, 20)} />, work: [nn('{1 in = 20 miles}', 'miles')] },
    { text: <>So it is 4 times 20, 80 miles.</>, pic: <DrawMove<MapLook> from={{ on: 1, len: 1, bar: 1, step: 1 }} cues={[['80', { all: 1 }]]} draw={mp(4, 20)} />, work: [nn('[4] · {20} = <80> miles', '80', true)] },
  ] },
  { id: 'sd4', examples: [], g8: ['factor'], plv: 0, part: 'basic', title: 'The scale factor', sub: 'How many times as long?', pages: () => [
    { text: <>A small rectangle, 3 by 2. And a bigger one of the same shape, 6 by 4.</>, pic: <DrawMove<RectLook> cues={[['small', { on: 1, la: 1 }], ['bigger', { grow: 1 }], ['6', { LA: 1 }]]} draw={re(G2)} /> },
    { text: <>How many times as long are the sides? 6 divided by 3 is 2, and 4 divided by 2 is 2 again.</>, pic: <DrawMove<RectLook> from={ALL} draw={re(G2)} />, work: [nn('<6> ÷ [3] = {2}', 'is'), nn('<4> ÷ [2] = {2}', 'again')] },
    { text: <>This number is the <b>scale factor</b>. All sides grow by the same one, or the shape would change.</>, pic: <DrawMove<RectLook> from={ALL} draw={re(G2)} />, work: [nn('factor {2}', 'factor', true)] },
  ] },
  { id: 'sd5', examples: [], g8: ['way', 'miss'], plv: 1, part: 'basic', title: 'Bigger or smaller?', sub: 'More than 1, less than 1', pages: () => [
    { text: <>With the factor 2 everything gets twice as long. With 1.5 only half as much again.</>, pic: <DrawMove<RectLook> from={{ on: 1, la: 1 }} cues={[['twice', { grow: 1 }], ['half', { v: 1.5 }]]} draw={re(hid(ofGrown({ a: 3, b: 2, k: 2 }, 2), { a: '', b: '', A: '', B: '' }))} />, work: [nn('{2} > 1: bigger', 'twice'), nn('{1.5} > 1: bigger', 'half')] },
    { text: <>And with the factor 1? Nothing changes. Less than 1, and it gets smaller.</>, pic: <DrawMove<RectLook> from={{ on: 1, grow: 1, v: 1.5 }} cues={[['changes', { v: 1 }], ['smaller', { v: 0.5 }]]} draw={re(hid(ofGrown({ a: 3, b: 2, k: 2 }, 2), { a: '', b: '', A: '', B: '' }))} />, work: [nn('{1}: the same', 'Nothing'), nn('{0.5} < 1: smaller', 'smaller')] },
    { text: <>Is a side missing? Find the factor from the sides you know. Then take the other one times the factor.</>, pic: <DrawMove<RectLook> from={{ on: 1, la: 1, grow: 1 }} cues={[['side', { LA: 1 }]]} draw={re(hid(G3, { B: '?' }))} />, work: [nn('<6> ÷ [2] = {3}', 'factor'), nn('[1] · {3} = <3>', 'times', true)] },
  ] },
  { id: 'sd6', examples: [], g8: ['scale'], plv: 1, part: 'basic', title: 'Find the scale', sub: 'One length is enough', pages: () => [
    { text: <>In this drawing a wall is 4 inches long. The real one is 20 feet. What is the scale?</>, pic: <DrawMove<RectLook> cues={[['drawing', { on: 1, la: 1 }], ['real', { grow: 1, LA: 1 }]]} draw={re(hid(PLAN, { bar: '1 in = ? ft' }))} /> },
    { text: <>4 inches hold 20 feet. So 1 inch holds 20 divided by 4, that is 5 feet.</>, pic: <DrawMove<RectLook> from={ALL} cues={[['divided', { bar: 1 }]]} draw={re(PLAN)} />, work: [nn('<20> ÷ [4] = {5}', '5'), nn('{1 in = 5 ft}', '5', true)] },
  ] },
  // ——— Advanced ———
  { id: 'sd7', examples: [], g8: ['area'], plv: 2, part: 'advanced', title: 'What does the area do?', sub: 'Factor times factor', pages: () => [
    { text: <>Every side becomes 3 times as long. Is the area 3 times as big then? Let’s count how many small ones fit in.</>, pic: <DrawMove<RectLook> from={{ on: 1, la: 1 }} cues={[['becomes', { grow: 1, LA: 1 }], ['count', { tiles: 1 }]]} draw={re(G3)} /> },
    { text: <>3 next to each other, and 3 on top of each other. That is 3 times 3, 9 of them!</>, pic: <DrawMove<RectLook> from={{ ...ALL, tiles: 1 }} draw={re(G3)} />, work: [nn('{3} · {3} = ~9~', '9', true)] },
    { text: <>So lengths grow by the factor, but the area grows by the factor times itself.</>, pic: <DrawMove<RectLook> from={{ ...ALL, tiles: 1 }} draw={re(G3)} />, work: [nn('sides: {3} times', 'factor'), nn('area: ~9~ times', 'itself')] },
  ] },
  { id: 'sd8', examples: [], g8: ['room'], plv: 2, part: 'advanced', title: 'The area of the real room', sub: 'First the sides', pages: () => [
    { text: <>A plan is 4 by 3 inches, and 1 inch is 5 feet. How many square feet is the real room? First the real sides: 20 and 15 feet.</>, pic: <DrawMove<RectLook> cues={[['plan', { on: 1, la: 1 }], ['inch', { bar: 1 }], ['sides', { grow: 1, LA: 1 }]]} draw={re(PLAN)} />, work: [nn('[4] · {5} = <20>', '20'), nn('[3] · {5} = <15>', '15')] },
    { text: <>And then the area: 20 times 15 is 300 square feet. Not 4 times 3 times 5!</>, pic: <DrawMove<RectLook> from={{ ...ALL, bar: 1 }} draw={re(PLAN)} />, work: [nn('<20 · 15> = ^300^', '300', true)] },
  ] },
  { id: 'sd9', examples: [], g8: ['around', 'root'], plv: 3, part: 'advanced', title: 'Around it, and back', sub: 'A fence, and a factor', pages: () => [
    { text: <>How long is the fence around the real garden? Its sides are 50 and 20 feet. Together 70, and two times that is 140 feet.</>, pic: <DrawMove<RectLook> from={{ on: 1, la: 1, bar: 1 }} cues={[['garden', { grow: 1 }], ['sides', { LA: 1 }]]} draw={re(GARDEN)} />, work: [nn('2 · (<50 + 20>) = ^140^', '140', true)] },
    { text: <>And if an area is 9 times as big, what was the factor? Not 9! Which number, times itself, makes 9? It is 3.</>, pic: <DrawMove<RectLook> from={{ on: 1, grow: 1 }} cues={[['area', { tiles: 1 }]]} draw={re(hid(G3, { A: '', B: '' }))} />, work: [nn('{3} · {3} = ~9~', 'It', true)] },
  ] },
  { id: 'sd10', examples: [], g8: ['again'], plv: 2, part: 'advanced', title: 'Another scale', sub: 'Go through the real length', pages: () => [
    { text: <>In a drawing a wall is 6 centimeters long, and 1 centimeter is 2 meters. So the real wall is 6 times 2, 12 meters.</>, pic: <DrawMove<BarsLook> cues={[['wall', { r0: 1 }], ['centimeters', { cut: 1 }], ['real', { r1: 1 }]]} draw={ba(12, 2, 4)} />, work: [nn('[6] · {2} = <12 m>', '12')] },
    { text: <>Now 1 centimeter shall be 4 meters. In the new drawing the wall is 12 divided by 4, only 3 centimeters.</>, pic: <DrawMove<BarsLook> from={{ r0: 1, cut: 1, r1: 1 }} cues={[['new', { r2: 1 }]]} draw={ba(12, 2, 4)} />, work: [nn('<12> ÷ {4} = ~3 cm~', '3', true)] },
  ] },
  { id: 'sd11', examples: [], g8: ['half', 'model'], plv: 3, part: 'advanced', title: 'Half inches, and models', sub: 'It does not always come out even', pages: () => [
    { text: <>On the map it is 3 and a half inches, and 1 inch is 20 miles. 3 inches are 60 miles, and the half one is 10 more. So it is 70.</>, pic: <DrawMove<MapLook> cues={[['map', { on: 1, len: 1 }], ['is', {}], ['miles', { bar: 1 }], ['inches', { step: 1 }], ['70', { all: 1 }]]} draw={mp(3.5, 20)} />, work: [nn('<60> + <10> = <70>', '70', true)] },
    { text: <>A model car is 1 to 20: the real one is 20 times as long. A model of 15 centimeters is then 300 centimeters, or 3 meters.</>, pic: <DrawMove<RectLook> from={{ on: 1, la: 1 }} cues={[['real', { grow: 1 }], ['300', { LA: 1 }]]} draw={re({ a: 3, b: 1, k: 2.2, t: { a: '15 cm', b: '', A: '3 m', B: '' } })} />, work: [nn('[15] · {20} = 300 cm', '300'), nn('300 ÷ 100 = <3 m>', '3', true)] },
  ] },
  { id: 'sd12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: 2 becomes 6, and somebody says plus 4. No! Sides grow by a factor: 3 times.</>, pic: <SheetMove lines={['2 becomes 6: + 4', '3 becomes 3 + 4 = 7']} cues={['becomes', 'says', 'No']} bad={0} />, work: [nn('<6> ÷ [2] = {3}, so 3 · 3 = 9', '3', true)] },
    { text: <>The second trap: the factor is 4, and somebody says the area is 4 times as big. But both sides grow!</>, pic: <SheetMove lines={['factor 4', 'area: 4 times']} cues={['factor', 'says', 'both']} bad={1} />, work: [nn('{4} · {4} = ~16~ times', 'both', true)] },
    { text: <>And the third: from the real thing to paper, and somebody multiplies. Then the drawing would be bigger than the house!</>, pic: <SheetMove lines={['40 ft, 1 in = 5 ft', '40 · 5 = 200 in']} cues={['third', 'multiplies', 'bigger']} bad={1} />, work: [nn('<40> ÷ {5} = [8 in]', 'bigger', true)] },
  ] },
];
