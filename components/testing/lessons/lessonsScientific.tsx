"use client";

// (it. 1231) the lessons of Scientific Notation, grade 8. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it
// with the questions of snModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { pw } from '../../math/power';
import { nn } from '../model/nlModel';
import { StepRows, Tiles } from '../model/poModel';
import { CalcP, CutP, JoinP, Ladder, Point } from '../model/snModel';
import { pm2, type StepsLook, type TilesLook } from '../../operations/grade6/poGeo';
import type { Calc, CalcLook, CutLook, JoinLook, LadderLook, PointLook } from '../../operations/grade8/snGeo';

const jo = (b: number, m: number, n: number) => function Pic(s: JoinLook) { return <JoinP e={{ b, m, n }} s={s} />; }, cu = (b: number, m: number, n: number) => function Pic(s: CutLook) { return <CutP e={{ b, m, n }} s={s} />; }, la = (b: number, from?: number, to?: number) => function Pic(s: LadderLook) { return <Ladder b={b} s={s} from={from} to={to} />; }, po = (plain: string) => function Pic(s: PointLook) { return <Point plain={plain} s={s} />; }, ca = (e: Calc) => function Pic(s: CalcLook) { return <CalcP e={e} s={s} />; }, st = (rows: string[]) => function Pic(s: StepsLook) { return <StepRows rows={rows} s={s} />; };
const HOP: PointLook = { on: 1, go: 1, cnt: 1 }, C1: Calc = { a: '3', m: 4, b: '2', n: 3, op: '·', v: '6', k: 7 }, C2: Calc = { a: '8', m: 9, b: '2', n: 4, op: '÷', v: '4', k: 5 }, C3: Calc = { a: '6', m: 6, b: '3', n: 4, op: '÷', v: '2', k: 2 };
const PP = { b: pw(2, 3), n: 2, made: (k: number): string => `${3 * k} times` };
function PowPow(s: TilesLook) { return <Tiles e={PP} s={s} />; }
const ADD = [`3 · ${pw(10, 5)} + ‹2 · ${pw(10, 4)}›`, `‹3 · ${pw(10, 5)} + 0.2 · ${pw(10, 5)}›`, `3.2 · ${pw(10, 5)}`], NORM = [`3 · ${pw(10, 4)} · 4 · ${pw(10, 2)}`, `‹12› · ${pw(10, 6)}`, `1.2 · ‹10 · ${pw(10, 6)}›`, `1.2 · ${pw(10, 7)}`];
export const SN_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'sn1', examples: [], g8: ['times'], plv: 0, part: 'basic', title: 'Times: add the exponents', sub: 'They all stand together', pages: () => [
    { text: <>{pw(2, 3)} is the number 2, 3 times. And {pw(2, 4)} is the number 2, 4 times.</>, pic: <DrawMove<JoinLook> cues={[['is', { a: 1 }], ['And', { b: 1, lab: 1 }]]} draw={jo(2, 3, 4)} /> },
    { text: <>When we multiply them, they all stand together: 3 plus 4, that is 7 of them.</>, pic: <DrawMove<JoinLook> from={{ a: 1, b: 1, lab: 1 }} cues={[['multiply', { join: 1 }], ['plus', { all: 1 }]]} draw={jo(2, 3, 4)} />, work: [nn('{3 + 4 = 7}', '7'), nn(`${pm2(2, 3)} · ${pm2(2, 4, '<>')} = ^${pw(2, 7)}^`, 'of', true)] },
    { text: <>So with the same base, times means: add the exponents. The base stays as it is.</>, pic: <DrawMove<JoinLook> from={{ a: 1, b: 1, join: 1, all: 1 }} draw={jo(2, 3, 4)} />, work: [nn('same base: {exponents +}', 'add', true)] },
  ] },
  { id: 'sn2', examples: [], g8: ['div'], plv: 0, part: 'basic', title: 'Divided: subtract them', sub: 'One above, one below: away', pages: () => [
    { text: <>5 of them over the line, and 2 under it. 3 divided by 3 is 1, so one above and one below cancel each other.</>, pic: <DrawMove<CutLook> cues={[['over', { top: 1 }], ['under', { bot: 1 }], ['cancel', { cut: 1 }]]} draw={cu(3, 5, 2)} />, work: [nn(`${pm2(3, 5)} ÷ ${pm2(3, 2, '<>')}`, 'under')] },
    { text: <>How many are left? 5 minus 2, that is 3. So with divided we subtract the exponents.</>, pic: <DrawMove<CutLook> from={{ top: 1, bot: 1, cut: 1 }} cues={[['left', { left: 1 }]]} draw={cu(3, 5, 2)} />, work: [nn('{5 − 2 = 3}', '3'), nn(`${pm2(3, 5)} ÷ ${pm2(3, 2, '<>')} = ^${pw(3, 3)}^`, 'subtract', true)] },
  ] },
  { id: 'sn3', examples: [], g8: ['zero'], plv: 0, part: 'basic', title: 'The exponent 0', sub: 'It always makes 1', pages: () => [
    { text: <>Let’s go down: 8, 4, 2. The exponent gets 1 less each time, and the number is divided by 2.</>, pic: <DrawMove<LadderLook> cues={[['8', { k: 1 }], ['4', { k: 2 }], ['2', { k: 3 }], ['divided', { arr: 1 }]]} draw={la(2, 3, 0)} /> },
    { text: <>One more step: 2 divided by 2 is 1. So 2 to the power of 0 is 1. And that is so for every base!</>, pic: <DrawMove<LadderLook> from={{ k: 3, arr: 1 }} cues={[['is', { k: 4, at: 0 }]]} draw={la(2, 3, 0)} />, work: [nn(`${pm2(2, 0)} = ^1^`, 'power', true), nn(`${pm2(7, 0)} = ^1^, ${pm2(10, 0)} = ^1^`, 'every')] },
  ] },
  { id: 'sn4', examples: [], g8: ['neg'], plv: 1, part: 'basic', title: 'Below zero', sub: 'A minus makes a fraction', pages: () => [
    { text: <>And if we go on? 1 divided by 2 is 1/2, then comes 1/4, and then 1/8.</>, pic: <DrawMove<LadderLook> from={{ k: 3, arr: 1 }} cues={[['is', { k: 4, at: -1 }], ['then', { k: 5, at: -2 }], ['then', { k: 6, at: -3 }]]} draw={la(2, 2, -3)} />, work: [nn(`${pm2(2, -1)} = 1/2`, 'is'), nn(`${pm2(2, -2)} = 1/4`, 'then')] },
    { text: <>So a negative exponent means 1 over the power. The number is not negative, only small!</>, pic: <DrawMove<LadderLook> from={{ k: 6, arr: 1, at: -3 }} draw={la(2, 2, -3)} />, work: [nn(`${pm2(2, -3)} = ^1/8^`, 'power', true)] },
  ] },
  { id: 'sn5', examples: [], g8: ['big', 'right'], plv: 0, part: 'basic', title: 'Big numbers, written short', sub: 'The point hops to the left', pages: () => [
    { text: <>Here is a big number, 340,000. The point hops to the left, until only one digit stands before it. That is 5 hops.</>, pic: <DrawMove<PointLook> cues={[['big', { on: 1 }], ['hops', { go: 1 }], ['one', { cnt: 1 }]]} draw={po('340,000')} />, work: [nn('[340,000]', 'big'), nn('{5} hops', '5')] },
    { text: <>So it is 3.4, times 10 to the power of 5. That is called <b>scientific notation</b>.</>, pic: <DrawMove<PointLook> from={HOP} draw={po('340,000')} />, work: [nn(`^3.4 · ${pw(10, 5)}^`, 'power', true)] },
    { text: <>Careful! The first number must be from 1 up to 10. 34 is too big, and 0.34 is too small.</>, pic: <DrawMove<PointLook> from={HOP} draw={po('340,000')} />, work: [nn(`34 · ${pw(10, 4)}: no`, 'big'), nn(`0.34 · ${pw(10, 6)}: no`, 'small')] },
  ] },
  { id: 'sn6', examples: [], g8: ['small', 'back'], plv: 1, part: 'basic', title: 'Small numbers', sub: 'To the right, with a minus', pages: () => [
    { text: <>A small number, 0.00052. Now the point hops to the right, over the zeros: 4 hops.</>, pic: <DrawMove<PointLook> cues={[['small', { on: 1 }], ['hops', { go: 1 }], ['right', { cnt: 1 }]]} draw={po('0.00052')} />, work: [nn('[0.00052]', 'small'), nn('{4} hops', '4')] },
    { text: <>It became 5.2, much too big. So the power must make it small again, with a negative exponent.</>, pic: <DrawMove<PointLook> from={HOP} draw={po('0.00052')} />, work: [nn(`^5.2 · ${pw(10, -4)}^`, 'negative', true)] },
    { text: <>And back? The exponent 4 makes the point go 4 places to the right. A negative 4 makes it go to the left.</>, pic: <DrawMove<PointLook> from={HOP} draw={po('0.00052')} />, work: [nn(`3.4 · ${pw(10, 4)} = [34,000]`, 'right'), nn(`3.4 · ${pw(10, -4)} = [0.00034]`, 'left')] },
  ] },
  // ——— Advanced ———
  { id: 'sn7', examples: [], g8: ['mul'], plv: 2, part: 'advanced', title: 'Times', sub: 'Numbers with numbers', pages: () => [
    { text: <>Two numbers in scientific notation, times each other. We put them in another order: the numbers together, and the powers together.</>, pic: <DrawMove<CalcLook> cues={[['numbers', { on: 1 }], ['order', { pair: 1 }]]} draw={ca(C1)} /> },
    { text: <>3 times 2 is 6. And for the powers we add the exponents: 4 plus 3 is 7.</>, pic: <DrawMove<CalcLook> from={{ on: 1, pair: 1 }} cues={[['6', { num: 1 }], ['7', { pow: 1 }]]} draw={ca(C1)} />, work: [nn('[3] · <2> = 6', '6'), nn('{4 + 3 = 7}', '7'), nn(`^6 · ${pw(10, 7)}^`, '7', true)] },
  ] },
  { id: 'sn8', examples: [], g8: ['over', 'cmp'], plv: 2, part: 'advanced', title: 'Divided, and compared', sub: 'Look at the exponent first', pages: () => [
    { text: <>8 divided by 2 is 4. And we subtract the exponents: 9 minus 4 is 5.</>, pic: <DrawMove<CalcLook> from={{ on: 1, pair: 1 }} cues={[['4', { num: 1 }], ['5', { pow: 1 }]]} draw={ca(C2)} />, work: [nn('{9 − 4 = 5}', '5'), nn(`^4 · ${pw(10, 5)}^`, '5', true)] },
    { text: <>Which is greater, 2 · {pw(10, 6)} or 9 · {pw(10, 4)}? First we look at the exponents: 6 is more than 4. So the first one is greater, 2,000,000.</>, pic: <DrawMove<PointLook> cues={[['look', { on: 1 }], ['So', { go: 1, cnt: 1 }]]} draw={po('2,000,000')} />, work: [nn(`[2 · ${pw(10, 6)}] ^>^ <9 · ${pw(10, 4)}>`, 'So', true)] },
  ] },
  { id: 'sn9', examples: [], g8: ['pow', 'row'], plv: 2, part: 'advanced', title: 'A power of a power', sub: 'Exponent times exponent', pages: () => [
    { text: <>{pw(2, 3)}, and that 2 times. Each of them has 3 of the number 2, so together there are 6.</>, pic: <DrawMove<TilesLook> cues={[['times', { n: 1 }], ['Each', { cnt: 1 }], ['together', { prod: 1 }]]} draw={PowPow} />, work: [nn('{3 · 2 = 6}', '6'), nn(`(${pm2(2, 3)}){${pw('', 2)}} = ^${pw(2, 6)}^`, '6', true)] },
    { text: <>So there are three rules: times, we add. Divided, we subtract. A power of a power, we multiply.</>, pic: <DrawMove<TilesLook> from={{ n: 1, cnt: 1, prod: 1 }} draw={PowPow} />, work: [nn('· means {+}', 'add'), nn('÷ means {−}', 'subtract'), nn('( ) means {·}', 'multiply')] },
  ] },
  { id: 'sn10', examples: [], g8: ['many'], plv: 3, part: 'advanced', title: 'How many times as many?', sub: 'Divide, and it is clear', pages: () => [
    { text: <>A city has 6 · {pw(10, 6)} people, and a town 3 · {pw(10, 4)}. How many times as many is that? We divide.</>, pic: <DrawMove<CalcLook> cues={[['city', { on: 1 }], ['divide', { pair: 1 }]]} draw={ca(C3)} /> },
    { text: <>6 divided by 3 is 2. And 6 minus 4 is 2 again. So it is 2 times 100, and that is 200 times as many.</>, pic: <DrawMove<CalcLook> from={{ on: 1, pair: 1 }} cues={[['2', { num: 1 }], ['2', { pow: 1 }]]} draw={ca(C3)} />, work: [nn('[6] ÷ <3> = 2', '2'), nn('{6 − 4 = 2}', 'minus'), nn(`2 · ${pw(10, 2)} = ^200^`, '200', true)] },
  ] },
  { id: 'sn11', examples: [], g8: ['add', 'norm'], plv: 3, part: 'advanced', title: 'Plus, and 12 is too much', sub: 'First the same power', pages: () => [
    { text: <>With plus the powers must be the same. So 2 · {pw(10, 4)} becomes 0.2 · {pw(10, 5)}. Now we add the numbers: 3.2.</>, pic: <DrawMove<StepsLook> from={{ k: 0 }} cues={[['same', { hot: 1 }], ['becomes', { k: 1 }], ['add', { hot: 2, k: 2 }]]} draw={st(ADD)} />, work: [nn('3 + 0.2 = 3.2', '3.2'), nn(`^3.2 · ${pw(10, 5)}^`, '3.2', true)] },
    { text: <>And here the numbers make 12. That is too much! 12 is 1.2 times 10, and that 10 goes to the power.</>, pic: <DrawMove<StepsLook> from={{ k: 0 }} cues={[['make', { k: 1 }], ['much', { hot: 2 }], ['is', { k: 2 }], ['goes', { hot: 3, k: 3 }]]} draw={st(NORM)} />, work: [nn('12 = 1.2 · 10', '1.2'), nn(`^1.2 · ${pw(10, 7)}^`, 'power', true)] },
  ] },
  { id: 'sn12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: two powers, times each other. Somebody multiplies the exponents. No, we add them!</>, pic: <SheetMove lines={[`${pw(2, 3)} · ${pw(2, 4)}`, `= ${pw(2, 12)}`]} cues={['powers', 'multiplies', 'No']} bad={1} />, work: [nn(`{3 + 4 = 7}, so ^${pw(2, 7)}^`, 'add', true)] },
    { text: <>The second trap: a minus in the exponent, and somebody makes the number negative. No, it makes a fraction!</>, pic: <SheetMove lines={[`${pw(3, -2)}`, '= −9']} cues={['minus', 'makes', 'No']} bad={1} />, work: [nn(`${pm2(3, -2)} = ^1/9^`, 'fraction', true)] },
    { text: <>And the third: plus, and somebody adds the exponents too. But with plus the power stays!</>, pic: <SheetMove lines={[`2 · ${pw(10, 4)} + 3 · ${pw(10, 4)}`, `= 5 · ${pw(10, 8)}`]} cues={['plus', 'adds', 'But']} bad={1} />, work: [nn(`^5 · ${pw(10, 4)}^`, 'stays', true)] },
  ] },
];
