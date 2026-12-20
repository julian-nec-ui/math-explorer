"use client";

// (it. 913) Proportions — grade 7 (7.RP.2): what proportional means; the constant k; tables; graphs through 0; y = kx;
// then (Advanced) proportional or not, solving a proportion and finding x with k. Every idea shown with a table or the
// graph first. Each lesson's Show me / Try it: questions of its kinds (ppModel)
import { type LessonDef } from './lessonExamples';
import { Fr } from '../pics/efPics';
import { KC, PEq, PGraphPic, PpRow, PpStack, PTable, XC, YC } from '../pics/ppPics';

export const PP_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'pp1', examples: [], pp: ['missY'], plv: 0, part: 'basic', title: 'What proportional means', sub: 'Twice as many, twice the price', pages: () => [
    { text: <>Apples cost <YC>$3</YC> a pound. <XC>2 pounds</XC> cost <YC>$6</YC>, <XC>3 pounds</XC> cost <YC>$9</YC>.</>, pic: <PTable xs={[1, 2, 3]} ys={[3, 6, 9]} xName="pounds" yName="dollars" /> },
    { text: <>Twice the apples, twice the price. Three times the apples, three times the price. That is <b>proportional</b>.</>, pic: <PTable xs={[1, 2, 3, 4]} ys={[3, 6, 9, 12]} xName="pounds" yName="dollars" /> },
  ] },
  { id: 'pp2', examples: [], pp: ['findK'], plv: 0, part: 'basic', title: 'The constant k', sub: 'y ÷ x is always the same', pages: () => [
    { text: <>Divide y by x in every column: 3 ÷ 1, 6 ÷ 2, 9 ÷ 3, 12 ÷ 4. Always <KC>3</KC>!</>, pic: <PTable xs={[1, 2, 3, 4]} ys={[3, 6, 9, 12]} ratio /> },
    { text: <>That number is the <b>constant of proportionality</b>, <KC>k</KC>. Here <KC>k = 3</KC>: $3 for every pound.</>, pic: <PTable xs={[1, 2, 3, 4]} ys={[3, 6, 9, 12]} ratio /> },
  ] },
  { id: 'pp3', examples: [], pp: ['missY', 'missX'], plv: 1, part: 'basic', title: 'Proportional tables', sub: 'Find any missing number', pages: () => [
    { text: <>k = <KC>4</KC>. For x = <XC>7</XC>: y = 4 × 7 = <YC>28</YC>.</>, pic: <PTable xs={[1, 2, 7]} ys={[4, 8, 28]} /> },
    { text: <>And backwards: y = <YC>36</YC>, so x = 36 ÷ 4 = <XC>9</XC>.</>, pic: <PTable xs={[1, 2, 9]} ys={[4, 8, 36]} /> },
  ] },
  { id: 'pp4', examples: [], pp: ['graphK'], plv: 2, part: 'basic', title: 'The graph', sub: 'A straight line through 0', pages: () => [
    { text: <>Each column of the table is a point: (1, 3), (2, 6), (3, 9), (4, 12).</>, pic: <PGraphPic k={3} line={false} labels /> },
    { text: <>They lie on one straight line, and the line starts at <b>0</b>: 0 pounds cost $0. A proportional graph always looks like this.</>, pic: <PGraphPic k={3} labels /> },
    { text: <>The point at x = 1 shows k: (1, <KC>3</KC>).</>, pic: <PGraphPic k={3} labels /> },
  ] },
  { id: 'pp5', examples: [], pp: ['equation'], plv: 2, part: 'basic', title: 'y = kx', sub: 'The rule in one line', pages: () => [
    { text: <>y is always k times x. With k = 3 we write it:</>, pic: <PpRow><PEq k={3} /></PpRow> },
    { text: <>Any x gives its y: x = 10 → y = 3 × 10 = 30.</>, pic: <PpStack><PEq k={3} /><PTable xs={[10]} ys={[30]} /></PpStack> },
  ] },
  // ——— Advanced ———
  { id: 'pp6', examples: [], pp: ['isProp'], plv: 2, part: 'advanced', title: 'Proportional or not?', sub: 'Check y ÷ x', pages: () => [
    { text: <>A taxi costs $2 to start, plus $3 a mile: 1 mile $5, 2 miles $8, 3 miles $11.</>, pic: <PTable xs={[1, 2, 3]} ys={[5, 8, 11]} xName="miles" yName="dollars" /> },
    { text: <>y ÷ x: 5, then 4, then 3.67. Not the same: <b>not proportional</b>. (Its line would not start at 0.)</>, pic: <PTable xs={[1, 2, 3]} ys={[5, 8, 11]} xName="miles" yName="dollars" ratio /> },
  ] },
  { id: 'pp7', examples: [], pp: ['solve'], plv: 3, part: 'advanced', title: 'Solving a proportion', sub: '2/5 = 6/?', pages: () => [
    { text: <>Two equal ratios: <Fr n={2} d={5} color={false} /> = <Fr n={6} d="?" color={false} />. The top went from 2 to 6: times <KC>3</KC>.</>, pic: <PpRow><Fr n={2} d={5} big color={false} /> = <Fr n={6} d="?" big color={false} /></PpRow> },
    { text: <>So the bottom too: 5 × <KC>3</KC> = <b>15</b>.</>, pic: <PpRow><Fr n={2} d={5} big color={false} /> = <Fr n={6} d={15} big color={false} /></PpRow> },
  ] },
  { id: 'pp8', examples: [], pp: ['unitRate', 'missX'], plv: 3, part: 'advanced', title: 'Using k', sub: 'Unit rates and stories', pages: () => [
    { text: <>A car drives <YC>150 miles</YC> in <XC>3 hours</XC>. For 1 hour: 150 ÷ 3 = <KC>50</KC> miles. k = 50.</>, pic: <PTable xs={[3, 1]} ys={[150, 50]} xName="hours" yName="miles" /> },
    { text: <>How long for 400 miles? x = 400 ÷ 50 = <XC>8 hours</XC>.</>, pic: <PpRow><PEq k={50} /></PpRow> },
  ] },
];
