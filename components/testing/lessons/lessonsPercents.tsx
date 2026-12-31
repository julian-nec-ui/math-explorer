"use client";

// (it. 1222) the lessons of Percents, grade 6. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the
// questions of pcModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { Hundred, Part, pn } from '../model/pcModel';
import { P_C, RowsFig, W_C, pcRoom, type HundredLook, type PartLook, type RowsLook } from '../../operations/grade6/pcGeo';

const hundred = (p: number, k = 10, frac?: string) => function Pic(s: HundredLook) { return <Hundred p={p} k={k} s={s} frac={frac} />; }, part = (p: number, W: number) => function Pic(s: PartLook) { return <Part e={{ p, W }} s={s} />; };
const rows = (a: [string, number, string][]) => function Pic(s: RowsLook) { return <RowsFig rows={a.map(([t, v, say], i) => ({ t, v, say, c: i % 2 ? P_C : W_C }))} s={s} {...pcRoom()} />; };
export const PC_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'pc1', examples: [], g8: ['grid'], plv: 0, part: 'basic', title: 'What is a percent?', sub: 'One of a hundred', pages: () => [
    { text: <>Here are a hundred little squares. One of them is one <b>percent</b>. Let’s color 25 of them: that is 25%.</>, pic: <DrawMove<HundredLook> cues={[['color', { on: 1 }], ['is', { a: 1 }]]} draw={hundred(25)} />, work: [pn('<25%>', '25%', true)] },
    { text: <>And if we color all of them? 100 of 100: that is 100%, one whole.</>, pic: <DrawMove<HundredLook> cues={[['color', { on: 1 }], ['is', { a: 1 }]]} draw={hundred(100)} />, work: [pn('<100%> = 1', 'whole', true)] },
    { text: <>So half of them, 50 squares, is 50%. A percent is a part, and the whole is always 100%.</>, pic: <DrawMove<HundredLook> cues={[['half', { on: 1 }], ['is', { a: 1 }]]} draw={hundred(50)} />, work: [pn('<50%> = <1/2>', 'is')] },
  ] },
  { id: 'pc2', examples: [], g8: ['write'], plv: 0, part: 'basic', title: 'Three names', sub: 'Percent, fraction, decimal', pages: () => [
    { text: <>35 squares of a hundred are green: 35%. As a fraction, that is 35 over 100.</>, pic: <DrawMove<HundredLook> from={{ on: 1 }} cues={[['35%', { a: 1 }], ['fraction', { b: 1 }]]} draw={hundred(35)} />, work: [pn('<35%> = <35/100>', 'over', true)] },
    { text: <>And as a decimal: 35 hundredths, that is 0.35. It is always the same amount.</>, pic: <DrawMove<HundredLook> from={{ on: 1, a: 1, b: 1 }} cues={[['decimal', { c: 1 }]]} draw={hundred(35)} />, work: [pn('<35%> = <0.35>', '0.35', true)] },
    { text: <>Careful with small ones! 5% is only 5 hundredths: 0.05. And 0.5 would be 50%.</>, pic: <DrawMove<HundredLook> from={{ on: 1, a: 1, b: 1 }} cues={[['hundredths', { c: 1 }]]} draw={hundred(5)} />, work: [pn('<5%> = <0.05>', '0.05', true), pn('<50%> = <0.5>', '50%')] },
  ] },
  { id: 'pc3', examples: [], g8: ['tenp'], plv: 0, part: 'basic', title: 'Half, a quarter, a tenth', sub: '50%, 25%, 10%', pages: () => [
    { text: <>Some percents are easy. 50% is a half. So 50% of 60 is 60 divided by 2: 30.</>, pic: <DrawMove<PartLook> cues={[['half', { f: 1 }], ['divided', { v: 1 }]]} draw={part(50, 60)} />, work: [pn('<50%> = <1/2>', 'half'), pn('[60] ÷ 2 = <30>', '30', true)] },
    { text: <>25% is a quarter: divide by 4. 25% of 60 is 15.</>, pic: <DrawMove<PartLook> cues={[['quarter', { cut: 1, f: 1 }], ['is', { v: 1 }]]} draw={part(25, 60)} />, work: [pn('<25%> = <1/4>', 'quarter'), pn('[60] ÷ 4 = <15>', '15', true)] },
    { text: <>And 10% is a tenth: divide by 10. 10% of 60 is 6. This one is the most useful of them all!</>, pic: <DrawMove<PartLook> cues={[['tenth', { cut: 1, f: 1 }], ['is', { v: 1 }]]} draw={part(10, 60)} />, work: [pn('<10%> = <1/10>', 'tenth'), pn('[60] ÷ 10 = <6>', '6', true)] },
  ] },
  { id: 'pc4', examples: [], g8: ['part'], plv: 0, part: 'basic', title: 'A part of a number', sub: 'First 10%, then count', pages: () => [
    { text: <>How much is 30% of 40? Let’s cut the bar into ten pieces. One piece is 10%, and that is 4.</>, pic: <DrawMove<PartLook> cues={[['cut', { cut: 1 }], ['One', { one: 1 }]]} draw={part(30, 40)} />, work: [pn('{10%} = [40] ÷ 10 = {4}', '4')] },
    { text: <>30% are three of these pieces. 3 times 4 is 12.</>, pic: <DrawMove<PartLook> from={{ cut: 1, one: 1 }} cues={[['three', { f: 1 }], ['is', { v: 1 }]]} draw={part(30, 40)} />, work: [pn('3 · {4} = <12>', '12', true)] },
    { text: <>With a decimal it goes at once: 0.3 times 40 is 12. The word of means times.</>, pic: <DrawMove<PartLook> from={{ cut: 1, one: 1, f: 1, v: 1 }} draw={part(30, 40)} />, work: [pn('0.3 · [40] = <12>', '12', true)] },
  ] },
  { id: 'pc5', examples: [], g8: ['fracp', 'cmp'], plv: 1, part: 'basic', title: 'From a fraction', sub: 'Make it out of 100', pages: () => [
    { text: <>How many percent is 3 over 4? Let’s cut the hundred squares into 4 groups. In each there are 25.</>, pic: <DrawMove<HundredLook> cues={[['cut', { gr: 1 }]]} draw={hundred(75, 4, '3/4')} />, work: [pn('100 ÷ 4 = {25}', '25')] },
    { text: <>Now take three groups. 3 times 25 is 75, so it is 75%.</>, pic: <DrawMove<HundredLook> from={{ gr: 1 }} cues={[['take', { on: 1, b: 1 }], ['so', { a: 1 }]]} draw={hundred(75, 4, '3/4')} />, work: [pn('3 · {25} = <75>', '75'), pn('<3/4> = <75/100> = <75%>', '75%', true)] },
    { text: <>To compare numbers, make them all percents. 3 over 5 is 60%, and 0.55 is 55%. So 3 over 5 is more.</>, pic: <DrawMove<RowsLook> from={{ k: 0 }} cues={[['60%', { k: 1 }], ['55%', { k: 2 }]]} draw={rows([['the fraction', 60, '60%'], ['the decimal', 55, '55%']])} />, work: [pn('3/5 = 60/100 = 60%', '60%'), pn('0.55 = 55%', '55%')] },
  ] },
  { id: 'pc6', examples: [], g8: ['what'], plv: 1, part: 'basic', title: 'What percent is it?', sub: 'The part over the whole', pages: () => [
    { text: <>12 of 40 is green. How many percent is that? First write a fraction: the part on top, the whole below.</>, pic: <DrawMove<PartLook> from={{ hp: 1 }} cues={[['green', { f: 1, v: 1 }]]} draw={part(30, 40)} />, work: [pn('<12/40>', 'fraction')] },
    { text: <>Now make it out of 100. 12 over 40 is 3 over 10, and that is 30 over 100. So it is 30%.</>, pic: <DrawMove<PartLook> from={{ hp: 1, f: 1, v: 1 }} cues={[['make', { cut: 1 }], ['So', { hp: 0 }]]} draw={part(30, 40)} />, work: [pn('<12/40> = <3/10> = <30/100>', '30'), pn('<30%>', '30%', true)] },
    { text: <>Or divide: 12 divided by 40 is 0.3, and that is 30% again.</>, pic: <DrawMove<PartLook> from={{ f: 1, v: 1, cut: 1 }} draw={part(30, 40)} />, work: [pn('12 ÷ 40 = 0.3 = <30%>', '30%', true)] },
  ] },
  // ——— Advanced ———
  { id: 'pc7', examples: [], g8: ['whole'], plv: 2, part: 'advanced', title: 'Back to the whole', sub: 'First 10%, then 100%', pages: () => [
    { text: <>Sometimes we know only a part. 18 is 30% of a number. What is the number?</>, pic: <DrawMove<PartLook> from={{ f: 1, v: 1, hw: 1 }} draw={part(30, 60)} />, work: [pn('<30%> = <18>', '30%')] },
    { text: <>Cut it into pieces of 10%. The green part has three of them, so one piece is 18 divided by 3: 6.</>, pic: <DrawMove<PartLook> from={{ f: 1, v: 1, hw: 1 }} cues={[['Cut', { cut: 1 }], ['one', { one: 1 }]]} draw={part(30, 60)} />, work: [pn('{10%} = <18> ÷ 3 = {6}', '6')] },
    { text: <>The whole has ten pieces: 10 times 6 is 60. Let’s check: 30% of 60 is 18. Good!</>, pic: <DrawMove<PartLook> from={{ f: 1, v: 1, hw: 1, cut: 1, one: 1 }} cues={[['is', { hw: 0 }]]} draw={part(30, 60)} />, work: [pn('[100%] = 10 · {6} = [60]', '60', true), pn('0.3 · 60 = 18 ✓', 'Good')] },
  ] },
  { id: 'pc8', examples: [], g8: ['five'], plv: 2, part: 'advanced', title: '15%, 35%, 85%', sub: 'With a half of 10%', pages: () => [
    { text: <>How much is 35% of 80? 10% is 8. So 30% is three times that, 24.</>, pic: <DrawMove<PartLook> cues={[['10%', { cut: 1, one: 1 }], ['three', { f: 1, v: 1 }]]} draw={part(30, 80)} />, work: [pn('{10%} = {8}', '8'), pn('30% = 24', '24')] },
    { text: <>5% is missing: half of 10%, and that is 4. 24 plus 4 is 28.</>, pic: <DrawMove<PartLook> cues={[['half', { cut: 1 }], ['plus', { f: 1, v: 1 }]]} draw={part(35, 80)} />, work: [pn('5% = 8 ÷ 2 = 4', 'half'), pn('<35%> = 24 + 4 = <28>', '28', true)] },
  ] },
  { id: 'pc9', examples: [], g8: ['score', 'rest'], plv: 2, part: 'advanced', title: 'Scores, and what is left', sub: '18 of 25, and the others', pages: () => [
    { text: <>18 of 25 questions right: how many percent? 25 times 4 is 100, and 18 times 4 is 72. So it is 72%.</>, pic: <DrawMove<PartLook> from={{ hp: 1, f: 1, v: 1 }} cues={[['So', { hp: 0 }]]} draw={part(72, 25)} />, work: [pn('<18/25> = <72/100>', '72'), pn('<72%>', '72%', true)] },
    { text: <>And how many percent are wrong? All of them are 100%. Without 72% there are 28% left.</>, pic: <DrawMove<PartLook> from={{ f: 1, v: 1 }} draw={part(72, 25)} />, work: [pn('100% − <72%> = 28%', '28%', true)] },
  ] },
  { id: 'pc10', examples: [], g8: ['over'], plv: 2, part: 'advanced', title: 'More than 100%', sub: 'All of it, and more', pages: () => [
    { text: <>Can it be 150%? Yes! A plant was 60 inches high. All of that is 100%.</>, pic: <DrawMove<PartLook> from={{ p: 100 }} cues={[['All', { f: 1, v: 1 }]]} draw={part(150, 60)} />, work: [pn('[100%] = [60]', '100%')] },
    { text: <>Now it is at 150%: all of it, and a half more. 60 plus 30 is 90 inches.</>, pic: <DrawMove<PartLook> from={{ p: 100, f: 1, v: 1, cut: 1 }} cues={[['more', { p: 150 }]]} draw={part(150, 60)} />, work: [pn('50% = 30', '30'), pn('<150%> = 60 + 30 = <90>', '90', true)] },
    { text: <>With a decimal: 150% is 1.5, and 1.5 times 60 is 90. And 200% is two times as much.</>, pic: <DrawMove<PartLook> from={{ p: 150, f: 1, v: 1, cut: 1 }} cues={[['200%', { p: 200 }]]} draw={part(150, 60)} />, work: [pn('1.5 · [60] = <90>', '90', true), pn('200% = 2', 'two')] },
  ] },
  { id: 'pc11', examples: [], g8: ['twice', 'which'], plv: 3, part: 'advanced', title: 'Percent of what?', sub: 'Look for the whole', pages: () => [
    { text: <>What is more: 20% of 80, or 30% of 40? 30 is more than 20. But look at the wholes!</>, pic: <DrawMove<RowsLook> from={{ k: 0 }} cues={[['look', { k: 2 }]]} draw={rows([['the first whole', 80, '80'], ['the second whole', 40, '40']])} /> },
    { text: <>20% of 80 is 16. 30% of 40 is only 12. So the first one is more: it depends on the whole.</>, pic: <DrawMove<RowsLook> from={{ k: 0 }} cues={[['16', { k: 1 }], ['12', { k: 2 }]]} draw={rows([['20% of 80', 16, '16'], ['30% of 40', 12, '12']])} />, work: [pn('0.2 · [80] = <16>', '16'), pn('0.3 · [40] = <12>', '12')] },
    { text: <>And 20% of 50% of 200? First 50% of 200: 100. Now 100 is the whole, and 20% of it is 20.</>, pic: <DrawMove<PartLook> cues={[['whole', { cut: 1 }], ['is', { f: 1, v: 1 }]]} draw={part(20, 100)} />, work: [pn('0.5 · 200 = 100', '100'), pn('0.2 · [100] = <20>', '20', true)] },
  ] },
  { id: 'pc12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: 7% is not 0.7. That would be 70%! 7 hundredths is 0.07.</>, pic: <SheetMove lines={['7% = 7/100', '7% = 0.7']} cues={['first', 'not', '70%']} bad={1} />, work: [pn('7% = 0.07', '0.07', true)] },
    { text: <>The second trap: the fraction stands on its head. The part goes on top, and the whole goes below.</>, pic: <SheetMove lines={['12 of 40: 40/12', 'it is 333%']} cues={['second', 'fraction', 'head']} bad={0} />, work: [pn('<12/40> = <30%>', 'below', true)] },
    { text: <>And the third: 30% is 18, and somebody takes 30% of 18. But 18 is only the part! The whole must be more, so divide.</>, pic: <SheetMove lines={['30% = 18', '0.3 · 18 = 5.4']} cues={['third', 'takes', 'only']} bad={1} />, work: [pn('18 ÷ 0.3 = 60', 'divide', true)] },
  ] },
];
