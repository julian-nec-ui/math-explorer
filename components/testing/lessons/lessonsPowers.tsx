"use client";

// (it. 1230) the lessons of Powers, grade 6. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the
// questions of poModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { pw } from '../../math/power';
import { nn } from '../model/nlModel';
import { Cube, DuelP, Sq, StepRows, Tens, Tiles } from '../model/poModel';
import { orderOf, tilesOf } from '../../operations/grade6/PowersBoard';
import type { FillLook } from '../../operations/grade6/bxGeo';
import { pm2, type Duel, type DuelLook, type SquareLook, type StepsLook, type TensLook, type TilesLook } from '../../operations/grade6/poGeo';

const ti = (b: number, n: number) => function Pic(s: TilesLook) { return <Tiles e={tilesOf(b, n)} s={s} />; }, sq = (n: number) => function Pic(s: SquareLook) { return <Sq n={n} s={s} />; }, te = (n: number) => function Pic(s: TensLook) { return <Tens n={n} s={s} />; }, st = (rows: string[]) => function Pic(s: StepsLook) { return <StepRows rows={rows} s={s} />; }, du = (e: Duel) => function Pic(s: DuelLook) { return <DuelP e={e} s={s} />; }, cu = (n: number) => function Pic(s: FillLook) { return <Cube n={n} s={s} />; };
const O1 = orderOf(0, 5, 2, 3).rows, O2 = orderOf(1, 2, 3, 4).rows, O3 = orderOf(2, 2, 3, 5).rows, X1 = [`${pw('x', 2)} + 3`, `‹${pw(5, 2)}› + 3`, '‹25 + 3›', '28'], X2 = [pw('3x', 2), `3 · ‹${pw(4, 2)}›`, '‹3 · 16›', '48'];
const half = { b: '1/2', n: 3, made: (k: number): string => `1/${2 ** k}` };
function Halves(s: TilesLook) { return <Tiles e={half} s={s} />; }
export const PO_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'po1', examples: [], g8: ['write', 'parts'], plv: 0, part: 'basic', title: 'What is a power?', sub: 'Again and again, written short', pages: () => [
    { text: <>We multiply the number 2, again and again: 2 times 2 times 2 times 2 times 2. That is long to write!</>, pic: <DrawMove<TilesLook> cues={[['multiply', { n: 1 }]]} draw={ti(2, 5)} />, work: [nn('[2 · 2 · 2 · 2 · 2]', 'long')] },
    { text: <>So let’s count them: 5. And we write it short, as a <b>power</b>.</>, pic: <DrawMove<TilesLook> from={{ n: 1 }} cues={[['count', { cnt: 1 }]]} draw={ti(2, 5)} />, work: [nn(pm2(2, 5), 'power', true)] },
    { text: <>The big number is the <b>base</b>, what we multiply. The small one is the <b>exponent</b>, how many times.</>, pic: <DrawMove<TilesLook> from={{ n: 1, cnt: 1 }} draw={ti(2, 5)} />, work: [nn('[2]: the base', 'base'), nn('{5}: the exponent', 'exponent')] },
  ] },
  { id: 'po2', examples: [], g8: ['value'], plv: 0, part: 'basic', title: 'What does it make?', sub: 'One after another', pages: () => [
    { text: <>Here is the number 3, 4 times. Let’s work it out, one after another: 3, 9, 27, 81.</>, pic: <DrawMove<TilesLook> cues={[['number', { n: 1 }], ['work', { cnt: 1 }], ['3', { prod: 0.25 }], ['9', { prod: 0.5 }], ['27', { prod: 0.75 }], ['81', { prod: 1 }]]} draw={ti(3, 4)} />, work: [nn(`${pm2(3, 4)} = ^81^`, '81', true)] },
    { text: <>Careful! It is not 3 times 4. The exponent only counts, we never multiply by it.</>, pic: <DrawMove<TilesLook> from={{ n: 1, cnt: 1, prod: 1 }} draw={ti(3, 4)} />, work: [nn('not 3 · 4 = 12', 'times'), nn('[3 · 3 · 3 · 3] = ^81^', 'counts', true)] },
  ] },
  { id: 'po3', examples: [], g8: ['sq'], plv: 0, part: 'basic', title: 'Squared', sub: 'The exponent 2', pages: () => [
    { text: <>A row of 6 little squares. And now 6 such rows: it makes one big square!</>, pic: <DrawMove<SquareLook> cues={[['row', { on: 1 }], ['rows', { rows: 1 }], ['big', { lab: 1 }]]} draw={sq(6)} />, work: [nn('[6 · 6] = ^36^', 'big')] },
    { text: <>That is why we say 6 <b>squared</b>, when the exponent is 2.</>, pic: <DrawMove<SquareLook> from={{ on: 1, rows: 1, lab: 1 }} draw={sq(6)} />, work: [nn(`${pm2(6, 2)} = ^36^`, 'squared', true)] },
  ] },
  { id: 'po4', examples: [], g8: ['cube'], plv: 1, part: 'basic', title: 'Cubed', sub: 'The exponent 3', pages: () => [
    { text: <>First a row of 3 little cubes. Then a whole layer: 3 times 3, that is 9.</>, pic: <DrawMove<FillLook> cues={[['row', { row: 1 }], ['layer', { lay: 1 }]]} draw={cu(3)} />, work: [nn('[3 · 3] = 9', '9')] },
    { text: <>And now 3 layers on top of each other. It is a big cube: 27 little ones.</>, pic: <DrawMove<FillLook> from={{ row: 1, lay: 1 }} cues={[['layers', { all: 1 }]]} draw={cu(3)} />, work: [nn('[3 · 3 · 3] = ^27^', '27')] },
    { text: <>So with the exponent 3 we say 3 <b>cubed</b>.</>, pic: <DrawMove<FillLook> from={{ row: 1, lay: 1, all: 1 }} draw={cu(3)} />, work: [nn(`${pm2(3, 3)} = ^27^`, 'cubed', true)] },
  ] },
  { id: 'po5', examples: [], g8: ['ten', 'zeros'], plv: 1, part: 'basic', title: 'Powers of 10', sub: 'The exponent counts the zeros', pages: () => [
    { text: <>Now the base is 10. Here it is 4 times. Every one gives us one more zero, behind a 1.</>, pic: <DrawMove<TensLook> cues={[['times', { n: 1 }], ['zero', { z: 1 }]]} draw={te(4)} />, work: [nn(`${pm2(10, 4)} = ^10,000^`, 'behind', true)] },
    { text: <>And the other way around? 1,000,000 has 6 zeros. So it is 10 to the power of 6.</>, pic: <DrawMove<TensLook> cues={[['zeros', { n: 1, z: 1 }]]} draw={te(6)} />, work: [nn(`1,000,000 = ${pm2(10, 6)}`, 'power', true)] },
  ] },
  { id: 'po6', examples: [], g8: ['expo', 'cmp'], plv: 1, part: 'basic', title: 'Which is greater?', sub: 'They must not change places', pages: () => [
    { text: <>{pw(2, 5)} is 5 times the number 2. And {pw(5, 2)} is only 2 times the number 5.</>, pic: <DrawMove<DuelLook> cues={[['number', { one: 1 }], ['only', { two: 1 }]]} draw={du({ a: [2, 5], b: [5, 2] })} />, work: [nn(`${pm2(2, 5)} = 32`, 'number'), nn(`${pm2(5, 2, '<>')} = 25`, 'only')] },
    { text: <>So 32 is more than 25. Base and exponent must not change places!</>, pic: <DrawMove<DuelLook> from={{ one: 1, two: 1 }} cues={[['32', { sum: 1 }], ['more', { more: 1 }]]} draw={du({ a: [2, 5], b: [5, 2] })} />, work: [nn(`${pm2(2, 5)} ^>^ ${pm2(5, 2, '<>')}`, 'more', true)] },
    { text: <>3 to which power is 81? We take the number 3 again and again, until we are there: 3, 9, 27, 81. That was 4 times.</>, pic: <DrawMove<TilesLook> cues={[['take', { n: 1 }], ['3', { prod: 0.25 }], ['9', { prod: 0.5 }], ['27', { prod: 0.75 }], ['81', { prod: 1 }], ['times', { cnt: 1 }]]} draw={ti(3, 4)} />, work: [nn(`${pm2(3, 4)} = ^81^`, 'times', true)] },
  ] },
  // ——— Advanced ———
  { id: 'po7', examples: [], g8: ['order'], plv: 2, part: 'advanced', title: 'What comes first?', sub: 'The power, before times and plus', pages: () => [
    { text: <>Here is plus, times and a power, all in one. The power comes first: 3 squared is 9.</>, pic: <DrawMove<StepsLook> cues={[['power', { k: 0 }], ['first', { hot: 1 }], ['9', { k: 1 }]]} draw={st(O1)} />, work: [nn(`${pm2(3, 2)} = 9`, '9')] },
    { text: <>Then times: 2 times 9 is 18. And plus comes last: 5 plus 18 is 23.</>, pic: <DrawMove<StepsLook> from={{ k: 1, hot: 1 }} cues={[['times', { hot: 2 }], ['18', { k: 2 }], ['last', { hot: 3 }], ['23', { k: 3 }]]} draw={st(O1)} />, work: [nn('2 · 9 = 18', '18'), nn('5 + 18 = ^23^', '23', true)] },
    { text: <>With minus it goes the same way: first the power, then times, and minus at the end.</>, pic: <DrawMove<StepsLook> from={{ k: 0 }} cues={[['power', { hot: 1, k: 1 }], ['times', { hot: 2, k: 2 }], ['minus', { hot: 3, k: 3 }]]} draw={st(O3)} />, work: [nn('^47^', 'end', true)] },
  ] },
  { id: 'po8', examples: [], g8: ['paren'], plv: 2, part: 'advanced', title: 'Parentheses', sub: 'They come before everything', pages: () => [
    { text: <>Now there are parentheses. They come first of all, even before the power: 2 plus 3 is 5.</>, pic: <DrawMove<StepsLook> from={{ k: 0 }} cues={[['parentheses', { hot: 1 }], ['5', { k: 1 }]]} draw={st(O2)} />, work: [nn('2 + 3 = 5', '5')] },
    { text: <>Then the power: 5 squared is 25. And at the end minus 4, that is 21.</>, pic: <DrawMove<StepsLook> from={{ k: 1, hot: 1 }} cues={[['power', { hot: 2 }], ['25', { k: 2 }], ['minus', { hot: 3 }], ['21', { k: 3 }]]} draw={st(O2)} />, work: [nn(`${pm2(5, 2)} = 25`, '25'), nn('25 − 4 = ^21^', '21', true)] },
    { text: <>So we always go like this: parentheses, powers, times and divided, plus and minus.</>, pic: <DrawMove<StepsLook> from={{ k: 3, hot: 3 }} draw={st(O2)} />, work: [nn('1. ( )  2. powers', 'powers'), nn('3. · ÷  4. + −', 'plus', true)] },
  ] },
  { id: 'po9', examples: [], g8: ['side'], plv: 2, part: 'advanced', title: 'The way back', sub: 'From the square to its side', pages: () => [
    { text: <>A big square has 49 little ones. How many are in a row? We look for a number that, times itself, makes 49.</>, pic: <DrawMove<SquareLook> cues={[['square', { on: 1, rows: 1 }]]} draw={sq(7)} />, work: [nn(`[?]{${pw('', 2)}} = 49`, 'number')] },
    { text: <>6 times 6 is 36, too small. 7 times 7 is 49. So there are 7 in a row.</>, pic: <DrawMove<SquareLook> from={{ on: 1, rows: 1 }} cues={[['So', { lab: 1 }]]} draw={sq(7)} />, work: [nn(`${pm2(6, 2)} = 36`, '36'), nn(`${pm2(7, 2)} = ^49^`, '49', true)] },
  ] },
  { id: 'po10', examples: [], g8: ['expr', 'long'], plv: 2, part: 'advanced', title: 'With an x', sub: 'Put the number in, power first', pages: () => [
    { text: <>What is x squared plus 3, when x is 5? We put the 5 where the x is.</>, pic: <DrawMove<StepsLook> from={{ k: 0 }} cues={[['put', { k: 1 }]]} draw={st(X1)} />, work: [nn(`${pm2(5, 2)} + 3`, 'where')] },
    { text: <>The power first: 5 squared is 25. And 25 plus 3 is 28.</>, pic: <DrawMove<StepsLook> from={{ k: 1 }} cues={[['power', { hot: 2 }], ['25', { k: 2 }], ['plus', { hot: 3 }], ['28', { k: 3 }]]} draw={st(X1)} />, work: [nn('25 + 3 = ^28^', '28', true)] },
    { text: <>And 3x squared, when x is 4? The exponent belongs only to the x. So first 4 squared, 16, and then times 3: 48.</>, pic: <DrawMove<StepsLook> from={{ k: 0 }} cues={[['belongs', { k: 1 }], ['first', { hot: 2 }], ['16', { k: 2 }], ['times', { hot: 3 }], ['48', { k: 3 }]]} draw={st(X2)} />, work: [nn('3 · 16 = ^48^', '48', true)] },
  ] },
  { id: 'po11', examples: [], g8: ['story', 'frac'], plv: 3, part: 'advanced', title: 'Doubling, and fractions', sub: 'How fast it grows, or shrinks', pages: () => [
    { text: <>We fold a sheet of paper in half, 5 times. Every fold makes twice as many layers: 2, 4, 8, 16, 32!</>, pic: <DrawMove<TilesLook> cues={[['fold', { n: 1 }], ['twice', { cnt: 1 }], ['2', { prod: 0.2 }], ['4', { prod: 0.4 }], ['8', { prod: 0.6 }], ['16', { prod: 0.8 }], ['32', { prod: 1 }]]} draw={ti(2, 5)} />, work: [nn(`${pm2(2, 5)} = ^32^`, '32', true)] },
    { text: <>And one half, 3 times? One half of one half is 1/4, and half of that is 1/8. So it gets smaller.</>, pic: <DrawMove<TilesLook> cues={[['half', { n: 1 }], ['of', { cnt: 1, prod: 1 / 3 }], ['1/4', { prod: 2 / 3 }], ['1/8', { prod: 1 }]]} draw={Halves} />, work: [nn('[1/2] · [1/2] · [1/2] = ^1/8^', '1/8', true)] },
  ] },
  { id: 'po12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: 5 cubed, and somebody takes 5 times 3. No! It is 5 times 5 times 5.</>, pic: <SheetMove lines={[`${pw(5, 3)} = 5 · 3`, '5 · 3 = 15']} cues={['cubed', 'takes', 'No']} bad={0} />, work: [nn('5 · 5 · 5 = ^125^', 'No', true)] },
    { text: <>The second trap: 2 plus 3 squared. Somebody adds first and gets 25. But the power comes before plus!</>, pic: <SheetMove lines={['2 + 3 = 5', `${pw(5, 2)} = 25`]} cues={['adds', 'gets', 'But']} bad={0} />, work: [nn('2 + 9 = ^11^', 'power', true)] },
    { text: <>And the third: 2 times 5 squared. Somebody writes 10 squared. But the exponent belongs only to the 5.</>, pic: <SheetMove lines={['2 · 5 = 10', `${pw(10, 2)} = 100`]} cues={['third', 'writes', 'But']} bad={0} />, work: [nn('2 · 25 = ^50^', 'only', true)] },
  ] },
];
