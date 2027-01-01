"use client";

// (it. 1236) the lessons of Scatter Plots, grade 8. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and Try it with the
// questions of spModel
import { type LessonDef } from './lessonExamples';
import { DrawMove, SheetMove } from '../EqMoves';
import { nn } from '../model/nlModel';
import { rngOf } from '../model/probModel';
import { GridP, PlotP } from '../model/spModel';
import { Put } from '../model/poModel';
import { GRIDS, THEMES, cloudOf, groupsOf, plotOf, threeOf } from '../../operations/grade8/ScatterBoard';
import type { Dot, GridLook, Plot, PlotLook } from '../../operations/grade8/spGeo';

const S = THEMES[0], LN = [7, 25] as const, CL: Dot[] = [[6, 70], ...cloudOf(rngOf(5), LN, 10, 100).filter(p => p[0] !== 6)], A = plotOf(S, CL, LN), [UP, DOWN, NO] = threeOf(rngOf(9)), K: Plot = { pts: UP, more: [DOWN, NO], X: 10, Y: 100, sx: 1, sy: 20, names: ['one thing', 'the other'] }, G = groupsOf(rngOf(4)), [ox, oy] = G.pts[10];
const CURVE: Plot = { ...K, pts: [1, 2, 3, 4, 5, 6, 7, 8, 9].map((x, i) => [x, Math.round(0.9 * x * x + 6) + [1, -2, 2, -1, 3, -2, 2, -3, 2][i]] as const), more: undefined, names: ['x', 'y'] }, T = GRIDS[0], EVEN = { ...T, n: [12, 28, 18, 42] as const };
const plot = (e: Plot) => function Pic(s: PlotLook) { return <PlotP e={e} s={s} />; }, grid = (e: typeof T) => function Pic(s: GridLook) { return <GridP e={e} s={s} />; };
export const SP_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'sp1', examples: [], g8: ['point'], plv: 0, part: 'basic', title: 'Two numbers, one point', sub: 'What a scatter plot is', pages: () => [
    { text: <>One student studied 6 hours and got 70 points. That makes one point: 6 to the right, and 70 up.</>, pic: <DrawMove<PlotLook> cues={[['makes', { n: 1 / 9 }], ['right', { walk: 1 }]]} draw={plot(A)} />, work: [nn('({6}, <70>)', 'up', true)] },
    { text: <>Then the others come, a point for each. All of them together are a <b>scatter plot</b>.</>, pic: <DrawMove<PlotLook> from={{ n: 1 / 9, walk: 1 }} cues={[['others', { n: 1, walk: 0 }]]} draw={plot(A)} />, work: [nn('one point = one student', 'point')] },
  ] },
  { id: 'sp2', examples: [], g8: ['kind', 'guess'], plv: 0, part: 'basic', title: 'Up, down, or neither?', sub: 'What the cloud tells', pages: () => [
    { text: <>These points go up. When one number grows, the other one grows, too. We call it a <b>positive association</b>.</>, pic: <DrawMove<PlotLook> cues={[['points', { n: 1 }]]} draw={plot(K)} />, work: [nn('up: ^positive^', 'positive')] },
    { text: <>Now they go down. One grows, and the other falls: a <b>negative association</b>.</>, pic: <DrawMove<PlotLook> from={{ n: 1 }} cues={[['down', { m: 1 }]]} draw={plot(K)} />, work: [nn('down: <negative>', 'negative')] },
    { text: <>And here they are all over the place. There is <b>no association</b>.</>, pic: <DrawMove<PlotLook> from={{ n: 1, m: 1 }} cues={[['here', { m: 2 }]]} draw={plot(K)} />, work: [nn('neither: [none]', 'no', true)] },
  ] },
  { id: 'sp3', examples: [], g8: ['odd'], plv: 0, part: 'basic', title: 'Groups, and one alone', sub: 'Clusters and outliers', pages: () => [
    { text: <>The points of this cloud stand in two groups. Each group is a <b>cluster</b>.</>, pic: <DrawMove<PlotLook> cues={[['points', { n: 1 }], ['groups', { ring: 1 }]]} draw={plot(G)} />, work: [nn('^2 clusters^', 'cluster')] },
    { text: <>But one of them is far away from all the others. That is an <b>outlier</b>.</>, pic: <DrawMove<PlotLook> from={{ n: 1, ring: 1 }} cues={[['far', { out: 1 }]]} draw={plot(G)} />, work: [nn(`outlier: <(${ox}, ${oy})>`, 'outlier', true)] },
  ] },
  { id: 'sp4', examples: [], g8: ['lin'], plv: 1, part: 'basic', title: 'Straight or curved?', sub: 'Linear and nonlinear', pages: () => [
    { text: <>Here the points lie almost on a straight line. We say the association is <b>linear</b>.</>, pic: <DrawMove<PlotLook> cues={[['points', { n: 1 }], ['straight', { line: 1 }]]} draw={plot(A)} />, work: [nn('a line: ^linear^', 'linear')] },
    { text: <>These go up, too, but slowly first, and then faster and faster. They follow a curve: <b>nonlinear</b>.</>, pic: <DrawMove<PlotLook> cues={[['up', { n: 1 }]]} draw={plot(CURVE)} />, work: [nn('a curve: <nonlinear>', 'curve', true)] },
  ] },
  { id: 'sp5', examples: [], g8: ['best'], plv: 1, part: 'basic', title: 'The best line', sub: 'Close to all of them', pages: () => [
    { text: <>We draw a line through the middle of the cloud. We call it the <b>line of best fit</b>.</>, pic: <DrawMove<PlotLook> from={{ n: 1 }} cues={[['line', { line: 1 }]]} draw={plot(A)} /> },
    { text: <>How good is it? We look how far every point is from the line. The shorter these pieces, the better.</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1 }} cues={[['far', { off: 1 }]]} draw={plot(A)} />, work: [nn('~short pieces~: ^a good line^', 'better', true)] },
    { text: <>About as many points are above it as below. And it need not go through any of them!</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1, off: 1 }} draw={plot(A)} />, work: [nn('half above, half below', 'below')] },
  ] },
  { id: 'sp6', examples: [], g8: ['slope', 'start'], plv: 1, part: 'basic', title: 'What the line says', sub: 'The slope, and the beginning', pages: () => [
    { text: <>This line is y = 7x + 25. The 7 is the slope: with one hour more, it goes up by 7 points.</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1 }} cues={[['hour', { rise: 1 }]]} draw={plot(A)} />, work: [nn('1 hour: ^7 points more^', 'up', true)] },
    { text: <>And 25 is where the line begins, at zero hours. So without studying we expect about 25 points.</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1 }} draw={plot(A)} />, work: [nn('0 hours: {25 points}', 'zero')] },
  ] },
  // ——— Advanced ———
  { id: 'sp7', examples: [], g8: ['predict', 'back'], plv: 2, part: 'advanced', title: 'Predict', sub: 'And the way back', pages: () => [
    { text: <>Somebody studies 8 hours. What can we expect? We put 8 where the x is: 7 times 8 is 56, plus 25 is 81.</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1, px: 8 }} cues={[['put', { go: 1 }]]} draw={plot(A)} />, work: [nn('7 · {8} + 25 = ^81^', 'plus', true)] },
    { text: <>The way back: for how many hours does it give 60 points? 60 minus 25 is 35, and 35 divided by 7 is 5.</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1, px: 5 }} cues={[['divided', { go: 1 }]]} draw={plot(A)} />, work: [nn('7x = 60 − 25 = 35', 'minus'), nn('x = 35 ÷ 7 = ^5^', 'divided', true)] },
    { text: <>But careful with 20 hours: the line would say 165 points, and there are only 100! Far outside of the cloud a line can’t be trusted.</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1 }} draw={plot(A)} />, work: [nn('only inside the cloud', 'outside')] },
  ] },
  { id: 'sp8', examples: [], g8: ['eq'], plv: 2, part: 'advanced', title: 'The equation', sub: 'From two points', pages: () => [
    { text: <>The line begins at 25. That is the number without an x.</>, pic: <DrawMove<PlotLook> from={{ n: 1 }} cues={[['begins', { line: 1 }]]} draw={plot(A)} />, work: [nn('y = ?x + {25}', 'without')] },
    { text: <>It also goes through (10, 95). So it goes 10 to the right and 70 up. 70 divided by 10 is 7: the slope.</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1, px: 10 }} cues={[['through', { go: 1 }], ['slope', { go: 0, rise: 1 }]]} draw={plot(A)} />, work: [nn('70 ÷ 10 = [7]', 'divided'), nn('^y = 7x + 25^', 'slope', true)] },
  ] },
  { id: 'sp9', examples: [], g8: ['off'], plv: 3, part: 'advanced', title: 'How far off?', sub: 'The line, and what was real', pages: () => [
    { text: <>One student studied 6 hours. The line says 7 times 6 plus 25, that is 67 points.</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1, px: 6 }} cues={[['line', { go: 1 }]]} draw={plot(A)} />, work: [nn('7 · 6 + 25 = 67', '67')] },
    { text: <>But really it was 70. 70 minus 67 is 3. So this point is 3 above the line.</>, pic: <DrawMove<PlotLook> from={{ n: 1, line: 1, px: 6, go: 1 }} cues={[['really', { go: 0, off: 1 }]]} draw={plot(A)} />, work: [nn('<70> − 67 = ^3^', 'minus', true)] },
  ] },
  { id: 'sp10', examples: [], g8: ['cell', 'perc', 'link'], plv: 2, part: 'advanced', title: 'Two questions', sub: 'A two-way table', pages: () => [
    { text: <>Do you have a garden? Do you have a dog? These answers are words, so we count them in a table.</>, pic: <DrawMove<GridLook> cues={[['count', { n: 1 }], ['table', { tot: 1 }]]} draw={grid(T)} />, work: [nn('24 have [both]', 'count')] },
    { text: <>Of the 40 with a garden, 24 have a dog: 60 percent. Of the 60 without one only 9 do: 15 percent.</>, pic: <DrawMove<GridLook> from={{ n: 1, tot: 1 }} cues={[['garden', { row: 1 }], ['percent', { pc: 1 }], ['60', { row: 3 }]]} draw={grid(T)} />, work: [nn('24 ÷ 40 = ^60%^', 'percent'), nn('9 ÷ 60 = ^15%^', '15', true)] },
    { text: <>60 and 15 are very different, so there is an association. And here? 30 percent in both rows: no association.</>, pic: <DrawMove<GridLook> from={{ n: 1, tot: 1 }} cues={[['here', { row: 3, pc: 1 }]]} draw={grid(EVEN)} />, work: [nn('{30%} and {30%}: none', 'both')] },
  ] },
  { id: 'sp11', examples: [], g8: ['cause'], plv: 3, part: 'advanced', title: 'Together, or because?', sub: 'What a cloud can’t tell', pages: () => [
    { text: <>On days with more ice cream, more people get a sunburn. The points really go up!</>, pic: <DrawMove<PlotLook> cues={[['points', { n: 1 }]]} draw={plot({ ...K, more: undefined, names: ['ice cream', 'sunburns'] })} />, work: [nn('^positive^', 'up')] },
    { text: <>But ice cream does not burn the skin. It is the sun: it brings both of them.</>, pic: <Put t="{the sun}: [ice cream], <sunburn>" />, work: [nn('{the sun} brings both', 'both', true)] },
    { text: <>So together does not mean because. A scatter plot shows us that two things go together. It never shows us why.</>, pic: <Put t="together is not because" />, work: [nn('we look for the reason', 'why')] },
  ] },
  { id: 'sp12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>The first trap: y = 7x + 25, for x = 4. Somebody adds first. But times comes before plus!</>, pic: <SheetMove lines={['7 + 25 = 32', '32 · 4 = 128']} cues={['trap', 'adds', 'But']} bad={0} />, work: [nn('7 · 4 + 25 = ^53^', 'before', true)] },
    { text: <>The second trap: the way back from 60. Somebody adds the 25 again. But we have to take it away!</>, pic: <SheetMove lines={['7x = 60 + 25 = 85', 'x = 85 ÷ 7']} cues={['back', 'adds', 'But']} bad={0} />, work: [nn('7x = 60 − 25 = ^35^', 'away', true)] },
    { text: <>And the third: what share of those with a garden has a dog? Somebody divides by all 100 people. But only 40 have a garden.</>, pic: <SheetMove lines={['24 of 100', '24 ÷ 100 = 24%']} cues={['share', 'divides', 'But']} bad={0} />, work: [nn('24 ÷ 40 = ^60%^', 'only', true)] },
  ] },
];
