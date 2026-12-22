"use client";

// (it. 943) Pythagoras — grade 8 (8.G.6–8): squares and square roots; the right triangle's legs and hypotenuse; the
// squares on the sides (the board's picture); a² + b² = c²; finding c; then (Advanced) finding a leg, right triangle or
// not, and stories (a ladder, two points on a grid). Each lesson's Show me / Try it: questions of its kinds (pyModel)
import { type LessonDef } from './lessonExamples';
import { Rad } from '../../operations/grade8/pyGeo';
import { AC, BC, CC, PyEq, PyFig, PyGrid, PyLadder, PySquare, PyTri } from '../pics/pyPics';

export const PY_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'py1', examples: [], py: ['square'], plv: 0, part: 'basic', title: 'Squares', sub: 'A number times itself', pages: () => [
    { text: <>A square with sides of <AC>4</AC> holds 4 × 4 = <b>16</b> little squares.</>, pic: <PySquare n={4} />, work: [{ s: '4 × 4 = [16]', at: '16' }] },
    { text: <>We write it <AC>4²</AC> = 16, and say “4 squared”.</>, pic: <PyEq><AC>4²</AC> = 4 × 4 = 16</PyEq> },
  ] },
  { id: 'py2', examples: [], py: ['root'], plv: 0, part: 'basic', title: 'Square roots', sub: 'Going back from the square', pages: () => [
    { text: <>Which number times itself makes 25? 5 × 5 = 25. So the <b>square root</b> of 25 is 5.</>, pic: <PySquare n={5} /> },
    { text: <>We write it with this sign:</>, pic: <PyEq><Rad>25</Rad> = 5</PyEq> },
  ] },
  { id: 'py3', examples: [], py: ['sumSq'], plv: 0, part: 'basic', title: 'The right triangle', sub: 'Legs and the hypotenuse', pages: () => [
    { text: <>A <b>right triangle</b> has one square corner: 90°. The two sides at that corner are the <b>legs</b>, <AC>a</AC> and <BC>b</BC>.</>, pic: <PyTri a="a" b="b" c="c" /> },
    { text: <>The longest side, across from the square corner, is the <b>hypotenuse</b>, <CC>c</CC>.</>, pic: <PyTri a="a" b="b" c="c" /> },
  ] },
  { id: 'py4', examples: [], py: ['sumSq'], plv: 1, part: 'basic', title: 'Squares on the sides', sub: '9 + 16 = 25', pages: () => [
    { text: <>Build a square on each leg: <AC>3²</AC> = 9 and <BC>4²</BC> = 16 little squares.</>, pic: <PyFig a={3} b={4} stage={5} />, work: [{ l: <PyEq><AC>3²</AC> = 9</PyEq>, at: '9' }, { l: <PyEq><BC>4²</BC> = 16</PyEq>, at: '16' }] },
    { text: <>Move them all onto the hypotenuse: 9 + 16 = <CC>25</CC>. They fill its square exactly!</>, pic: <PyFig a={3} b={4} stage={7} />, keep: true, work: [{ l: <PyEq>9 + 16 = <CC>25</CC></PyEq>, at: '25' }] },
  ] },
  { id: 'py5', examples: [], py: ['findC'], plv: 1, part: 'basic', title: 'a² + b² = c²', sub: 'Finding the hypotenuse', pages: () => [
    { text: <>In every right triangle: <b>a² + b² = c²</b>. That is the Pythagorean theorem.</>, pic: <PyEq><AC>a</AC>² + <BC>b</BC>² = <CC>c</CC>²</PyEq> },
    { text: <>Legs <AC>6</AC> and <BC>8</BC>: 36 + 64 = <CC>100</CC>, so c = <Rad>100</Rad> = <CC>10</CC>.</>, pic: <PyTri a={6} b={8} c={10} />, work: [{ l: <PyEq><AC>a</AC>² + <BC>b</BC>² = <CC>c</CC>²</PyEq> }, { l: <PyEq>36 + 64 = <CC>100</CC></PyEq>, at: '100' }, { l: <PyEq>c = <Rad>100</Rad> = <CC>10</CC></PyEq>, at: 'c' }] },
  ] },
  // ——— Advanced ———
  { id: 'py6', examples: [], py: ['findLeg'], plv: 2, part: 'advanced', title: 'Finding a leg', sub: 'Take away instead', pages: () => [
    { text: <>Hypotenuse <CC>13</CC>, one leg <AC>5</AC>. The other leg: b² = c² − a² = 169 − 25 = <BC>144</BC>.</>, pic: <PyTri a={5} b="?" c={13} />, work: [{ l: <PyEq><BC>b</BC>² = <CC>c</CC>² − <AC>a</AC>²</PyEq>, at: 'b²' }, { l: <PyEq>169 − 25 = <BC>144</BC></PyEq>, at: '169' }] },
    { text: <>b = <Rad>144</Rad> = <BC>12</BC>.</>, pic: <PyTri a={5} b={12} c={13} />, keep: true, work: [{ l: <PyEq>b = <Rad>144</Rad> = <BC>12</BC></PyEq>, at: 'b' }] },
  ] },
  { id: 'py7', examples: [], py: ['isRight'], plv: 2, part: 'advanced', title: 'Right triangle or not?', sub: 'Check a² + b² against c²', pages: () => [
    { text: <>Sides 6, 8 and 10: 36 + 64 = 100 = 10². Equal: a <b>right triangle</b>.</>, pic: <PyEq><AC>6²</AC> + <BC>8²</BC> = <CC>10²</CC></PyEq> },
    { text: <>Sides 6, 8 and 11: 36 + 64 = 100, but 11² = 121. Not equal: <b>not</b> a right triangle.</>, pic: <PyEq><AC>6²</AC> + <BC>8²</BC> ≠ <CC>11²</CC></PyEq> },
  ] },
  { id: 'py8', examples: [], py: ['ladder', 'distance'], plv: 3, part: 'advanced', title: 'Pythagoras around us', sub: 'Ladders and distances', pages: () => [
    { text: <>A <CC>10 ft</CC> ladder, its foot <AC>6 ft</AC> from the wall: 100 − 36 = 64, so it reaches <BC>8 ft</BC> up.</>, pic: <PyLadder a="6 ft" up="8 ft" len="10 ft" />, work: [{ l: <PyEq>100 − 36 = 64</PyEq>, at: '100' }, { l: <PyEq><Rad>64</Rad> = <BC>8 ft</BC></PyEq>, at: '8' }] },
    { text: <>Two points on a grid, 3 across and 4 up: the distance is <Rad>9 + 16</Rad> = <CC>5</CC>.</>, pic: <PyGrid dx={3} dy={4} showTri />, work: [{ l: <PyEq>9 + 16 = 25</PyEq>, at: 'distance' }, { l: <PyEq><Rad>25</Rad> = <CC>5</CC></PyEq>, at: '5' }] },
  ] },
];
