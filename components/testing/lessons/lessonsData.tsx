"use client";

// (it. 1234) the lessons of Data, grade 6. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the questions
// of dtModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { nn } from '../model/nlModel';
import { BoxP, Dots, Far, HistP, Row, Towers } from '../model/dtModel';
import { Put } from '../model/poModel';
import { eleven, histOf } from '../../operations/grade6/DataBoard';
import type { BoxLook, DotLook, FarLook, HistLook, RowLook, TowerLook } from '../../operations/grade6/dtGeo';

const A = { vals: [3, 1, 2, 3, 5, 2, 3, 0, 4, 3, 6, 2], lo: 0, hi: 7, what: 'books' }, R = [8, 3, 12, 5, 9, 4, 15], R6 = [7, 2, 10, 4, 13, 9], TW = [2, 5, 7, 3, 3], D = { vals: [4, 5, 7, 8, 11], lo: 0, hi: 12 }, B = eleven([3, 7, 11, 15, 20]), H = histOf([3, 7, 5, 2, 1]), O = [5, 6, 7, 8, 60];
const dots = (s: DotLook) => <Dots e={A} s={s} />, row = (v: number[]) => function Pic(s: RowLook) { return <Row vals={v} s={s} />; }, tow = (s: TowerLook) => <Towers vals={TW} s={s} />, far = (s: FarLook) => <Far e={D} s={s} />, box = (s: BoxLook) => <BoxP vals={B} s={s} />, hist = (s: HistLook) => <HistP e={H} s={s} />;
const BOX: BoxLook = { n: 1, med: 1, q: 1, ends: 1, box: 1 };
export const DT_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'dt1', examples: [], g8: ['stat'], plv: 0, part: 'basic', title: 'One answer, or many?', sub: 'What statistics is about', pages: () => [
    { text: <>How many days are in a week? That question has only one answer: 7.</>, pic: <Put t="[7] days" />, work: [nn('one answer', 'one')] },
    { text: <>How many books did you read this month? Now everybody says something else. We get <b>data</b>, many answers to one question.</>, pic: <DrawMove<DotLook> cues={[['everybody', { n: 1 }]]} draw={dots} />, work: [nn('^many answers^', 'many', true)] },
    { text: <>A question like that is a <b>statistical</b> one. We ask a whole group, and then we look at all the answers together.</>, pic: <DrawMove<DotLook> from={{ n: 1 }} draw={dots} />, work: [nn('a group, one question', 'group'), nn('^many answers^', 'together', true)] },
  ] },
  { id: 'dt2', examples: [], g8: ['read', 'most', 'atleast'], plv: 0, part: 'basic', title: 'Dot plot', sub: 'A dot for everyone', pages: () => [
    { text: <>12 children, 12 answers. Every one of them is a dot over its number. The same answer goes on top.</>, pic: <DrawMove<DotLook> cues={[['dot', { n: 1 }]]} draw={dots} />, work: [nn('[1 dot] = 1 child', 'dot')] },
    { text: <>How many children read 3 books? We count the dots over the 3: there are 4.</>, pic: <DrawMove<DotLook> from={{ n: 1 }} cues={[['count', { at: 3, lit: 1 }]]} draw={dots} />, work: [nn('over [3]: ^4^ children', 'are', true)] },
    { text: <>It is the highest column, too. So 3 comes most often. That number is called the <b>mode</b>.</>, pic: <DrawMove<DotLook> from={{ n: 1, at: 3, lit: 1 }} draw={dots} />, work: [nn('the mode: ^3^', 'mode', true)] },
  ] },
  { id: 'dt3', examples: [], g8: ['median'], plv: 1, part: 'basic', title: 'The median', sub: 'The one in the middle', pages: () => [
    { text: <>Here are 7 numbers. We look for the one in the middle. First we put them in order.</>, pic: <DrawMove<RowLook> cues={[['numbers', { n: 1 }], ['order', { sort: 1 }]]} draw={row(R)} />, work: [nn('[3, 4, 5, 8, 9, 12, 15]', 'order')] },
    { text: <>Now we cross off one on the left and one on the right, until only one is left: 8. That is the <b>median</b>.</>, pic: <DrawMove<RowLook> from={{ n: 1, sort: 1 }} cues={[['cross', { cut: 1 }], ['8', { mid: 1 }]]} draw={row(R)} />, work: [nn('the median: {8}', 'median', true)] },
    { text: <>So there are 3 smaller ones and 3 greater ones. Without putting them in order first it goes wrong!</>, pic: <DrawMove<RowLook> from={{ n: 1, sort: 1, cut: 1, mid: 1 }} draw={row(R)} />, work: [nn('[3 smaller], {8}, [3 greater]', 'greater')] },
  ] },
  { id: 'dt4', examples: [], g8: ['even'], plv: 2, part: 'basic', title: 'Two in the middle', sub: 'Halfway between them', pages: () => [
    { text: <>Now there are 6 numbers. In order, and then we cross them off on both sides. Two are left: 7 and 9.</>, pic: <DrawMove<RowLook> cues={[['numbers', { n: 1 }], ['order', { sort: 1 }], ['cross', { cut: 1 }]]} draw={row(R6)} />, work: [nn('[2, 4], {7}, {9}, [10, 13]', 'left')] },
    { text: <>Then the median is halfway between them. 7 plus 9 is 16, and half of it is 8.</>, pic: <DrawMove<RowLook> from={{ n: 1, sort: 1, cut: 1 }} cues={[['halfway', { mid: 1 }]]} draw={row(R6)} />, work: [nn('({7} + {9}) ÷ 2 = ^8^', 'half', true)] },
  ] },
  { id: 'dt5', examples: [], g8: ['mean'], plv: 1, part: 'basic', title: 'The mean', sub: 'Shared fairly', pages: () => [
    { text: <>5 children have some blocks, and it is not fair. Let’s share: the high towers give, the low ones get.</>, pic: <DrawMove<TowerLook> cues={[['children', { n: 1 }], ['share', { lev: 1 }]]} draw={tow} /> },
    { text: <>Now everybody has 4. That is the <b>mean</b>, also called the average.</>, pic: <DrawMove<TowerLook> from={{ n: 1, lev: 1 }} cues={[['4', { line: 1 }]]} draw={tow} />, work: [nn('the mean: <4>', 'mean', true)] },
    { text: <>We can also calculate it: all together they have 20 blocks. And 20 divided by 5 is 4.</>, pic: <DrawMove<TowerLook> from={{ n: 1, lev: 1, line: 1 }} draw={tow} />, work: [nn('2 + 5 + 7 + 3 + 3 = [20]', 'together'), nn('[20] ÷ 5 = ^4^', 'divided', true)] },
  ] },
  { id: 'dt6', examples: [], g8: ['hist', 'histsum'], plv: 1, part: 'basic', title: 'Histogram', sub: 'Numbers in groups', pages: () => [
    { text: <>18 children, and how many minutes it takes them to get to school. We make groups of 10 minutes, and everyone goes into one of them.</>, pic: <DrawMove<HistLook> cues={[['everyone', { n: 1 }]]} draw={hist} />, work: [nn('[0–9], [10–19], [20–29] …', 'groups')] },
    { text: <>Now we count: 3, 7, 5, 2 and 1. The highest bar is from 10 to 19 minutes, with 7 children.</>, pic: <DrawMove<HistLook> from={{ n: 1 }} cues={[['count', { cnt: 1 }], ['highest', { at: 1, lit: 1 }]]} draw={hist} />, work: [nn('10–19: ^7 children^', 'highest', true)] },
    { text: <>How many take less than 20 minutes? Those are the first two bars: 3 plus 7 is 10.</>, pic: <DrawMove<HistLook> from={{ n: 1, cnt: 1, at: 1 }} cues={[['first', { to: 1, lit: 1 }]]} draw={hist} />, work: [nn('3 + 7 = ^10^', 'plus', true)] },
  ] },
  // ——— Advanced ———
  { id: 'dt7', examples: [], g8: ['range', 'mad'], plv: 2, part: 'advanced', title: 'How far apart?', sub: 'The range, and the mean distance', pages: () => [
    { text: <>These 5 numbers go from 4 to 11. 11 minus 4 is 7: that is the <b>range</b>.</>, pic: <DrawMove<FarLook> cues={[['numbers', { n: 1 }], ['minus', { range: 1 }]]} draw={far} />, work: [nn('11 − 4 = ~7~', '7', true)] },
    { text: <>Their mean is 7. And how far from it is every one of them? 3, 2, 0, 1 and 4.</>, pic: <DrawMove<FarLook> from={{ n: 1, range: 1 }} cues={[['mean', { mean: 1 }], ['far', { dev: 1 }]]} draw={far} />, work: [nn('~3, 2, 0, 1, 4~', 'every')] },
    { text: <>Together the distances are 10. 10 divided by 5 is 2. So on average they are 2 away: the <b>mean absolute deviation</b>.</>, pic: <DrawMove<FarLook> from={{ n: 1, range: 1, mean: 1, dev: 1 }} cues={[['divided', { avg: 1 }]]} draw={far} />, work: [nn('~10~ ÷ 5 = ^2^', 'divided', true)] },
  ] },
  { id: 'dt8', examples: [], g8: ['q'], plv: 2, part: 'advanced', title: 'Quartiles', sub: 'The middle of each half', pages: () => [
    { text: <>Here are 7 numbers again, in order. The median is 8, it stands in the middle.</>, pic: <DrawMove<RowLook> cues={[['numbers', { n: 1 }], ['order', { sort: 1 }], ['8', { mid: 1 }]]} draw={row(R)} />, work: [nn('[3, 4, 5], {8}, [9, 12, 15]', 'middle')] },
    { text: <>Now each half has its own middle: 4 on the left, 12 on the right. We call them the first and the third <b>quartile</b>, Q1 and Q3.</>, pic: <DrawMove<RowLook> from={{ n: 1, sort: 1, mid: 1 }} cues={[['half', { q: 1 }]]} draw={row(R)} />, work: [nn('Q1 = ^4^', 'left'), nn('Q3 = ^12^', 'right', true)] },
  ] },
  { id: 'dt9', examples: [], g8: ['boxr', 'quarter', 'iqr'], plv: 2, part: 'advanced', title: 'Box plot', sub: 'Five numbers, four parts', pages: () => [
    { text: <>The median, the two quartiles and both ends: five numbers. Out of them we draw a box.</>, pic: <DrawMove<BoxLook> from={{ n: 1 }} cues={[['median', { med: 1 }], ['quartiles', { q: 1 }], ['ends', { ends: 1 }], ['draw', { box: 1 }]]} draw={box} />, work: [nn('3, ~7~, {11}, ~15~, 20', 'five')] },
    { text: <>Every part has just as many numbers in it, one quarter. So half of them are inside the box.</>, pic: <DrawMove<BoxLook> from={BOX} draw={box} />, work: [nn('25% + 25% = ^50%^', 'half', true)] },
    { text: <>And how long is the box? 15 minus 7 is 8. That is the <b>interquartile range</b>: how far apart the middle half is.</>, pic: <DrawMove<BoxLook> from={{ ...BOX, iqr: 0 }} cues={[['long', { iqr: 1 }]]} draw={box} />, work: [nn('~15~ − ~7~ = ^8^', 'minus', true)] },
  ] },
  { id: 'dt10', examples: [], g8: ['miss'], plv: 3, part: 'advanced', title: 'One is missing', sub: 'From the mean back to a number', pages: () => [
    { text: <>The mean of 4 numbers is 6. Three of them are 5, 8 and 4. What is the last one?</>, pic: <Put t="[5], [8], [4], ?" />, work: [nn('the mean: <6>', 'mean')] },
    { text: <>If all were the same, each would be 6. So together they are 4 times 6, that is 24.</>, pic: <Put t="<6>, <6>, <6>, <6>" />, work: [nn('4 · <6> = 24', 'times')] },
    { text: <>5 plus 8 plus 4 is 17. And 24 minus 17 is 7. That is the missing one.</>, pic: <Put t="[5], [8], [4], ^7^" />, work: [nn('5 + 8 + 4 = [17]', '17'), nn('24 − [17] = ^7^', 'minus', true)] },
  ] },
  { id: 'dt11', examples: [], g8: ['which'], plv: 3, part: 'advanced', title: 'Mean or median?', sub: 'When one is far away', pages: () => [
    { text: <>5 children get pocket money: 5, 6, 7, 8 and 60 dollars. 60 is far away from the others. We call it an <b>outlier</b>.</>, pic: <DrawMove<RowLook> cues={[['children', { n: 1, sort: 1 }]]} draw={row(O)} />, work: [nn('[5, 6, 7, 8], <60>', 'outlier')] },
    { text: <>The mean is 86 divided by 5, more than 17 dollars. But nobody gets 17!</>, pic: <DrawMove<RowLook> from={{ n: 1, sort: 1 }} draw={row(O)} />, work: [nn('86 ÷ 5 = <17.2>', 'divided')] },
    { text: <>The median is the one in the middle: 7 dollars. It does not care how far away the last one is. So here the median tells us more.</>, pic: <DrawMove<RowLook> from={{ n: 1, sort: 1 }} cues={[['median', { cut: 1 }], ['7', { mid: 1 }]]} draw={row(O)} />, work: [nn('the median: {7}', '7', true)] },
  ] },
  { id: 'dt12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: the median of 9, 2, 5. Somebody takes the 2, because it is in the middle. No! First in order.</>, pic: <SheetMove lines={['9, 2, 5', 'in the middle: 2']} cues={['median', 'takes', 'No']} bad={0} />, work: [nn('[2], {5}, [9]: ^5^', 'order', true)] },
    { text: <>The second trap: the mean of 0, 4 and 8. Somebody divides by 2, because zero is nothing. But zero is one of the numbers!</>, pic: <SheetMove lines={['0 + 4 + 8 = 12', '12 ÷ 2 = 6']} cues={['mean', 'divides', 'But']} bad={1} />, work: [nn('12 ÷ 3 = ^4^', 'numbers', true)] },
    { text: <>And the third: the range of 7, 3, 12. Somebody takes 12 minus 7, the first number. But we need the least one.</>, pic: <SheetMove lines={['the greatest: 12', '12 − 7 = 5']} cues={['range', 'takes', 'But']} bad={1} />, work: [nn('12 − 3 = ^9^', 'least', true)] },
  ] },
];
