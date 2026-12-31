"use client";

// (it. 1218) the lessons of Simplify Expressions, grade 7. Each: Learn (the board's tiles and bars, moved by the words: EqMoves.tsx; the working under them), then Show me
// and Try it with the questions of sxModel
import { type LessonDef } from './lessonExamples';
import { BarMove, SheetMove, Swap, TileMove } from '../EqMoves';
import { Rect, ln } from '../model/twoModel';
import { Ex } from '../model/sxModel';
import { eqEl } from '../../operations/grade8/eqGeo';
import { priceBar, type Bar, type Factor, type Out, type Paren, type Terms } from '../../operations/grade7/sxGeo';

const PLUS: Terms = { k: 'terms', a: 3, b: 2, c: 2, d: 4 }, LESS: Terms = { k: 'terms', a: 4, b: 3, c: -2, d: -5 }, TWO: Terms = { k: 'terms', a: 3, b: 2, c: 0, d: 0 };
const BAG: Paren = { k: 'paren', r: 3, p: 1, q: 2 }, BAG2: Paren = { k: 'paren', r: 2, p: 1, q: -3 }, OUT: Out = { k: 'out', a: 5, r: 2, p: 1, q: 3 }, OUT2: Out = { k: 'out', a: 5, r: 1, p: 2, q: -3 }, FAC: Factor = { k: 'factor', r: 3, p: 2, q: 3 };
const Q34: Bar = { n: 4, a: 2, b: 3, name: 'x', tags: ['', '1/2 of x is two fourths', '5/4 of an x'], most: 5 };
export const SX_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'sx1', examples: [], g8: ['term', 'count'], plv: 0, part: 'basic', title: 'What is a term?', sub: '3x + 2 has two of them', pages: () => [
    { text: <>We don’t know how big x is, so we draw it as a long tile. 3x means three of them: x and x and x. The 2 is two small tiles, each one a 1.</>, pic: <TileMove e={TWO} />, work: [ln('3x = x + x + x', 'means')] },
    { text: <>{eqEl('3x + 2')} has two terms: 3x and 2. The plus stands between them.</>, pic: <TileMove e={TWO} />, work: [ln('3x,  2', 'terms', true)] },
    { text: <>Like terms have the same letter: 3x and 5x are alike. 3x and 2 are not, and 3x and 4y are not. An x alone is one x.</>, pic: <Ex t="3x + 5x" />, work: [ln('3x and 5x ✓', 'alike'), ln('3x and 2 ✗', 'not'), ln('x = 1x', 'alone')] },
  ] },
  { id: 'sx2', examples: [], g8: ['like'], plv: 0, part: 'basic', title: 'Like terms together', sub: '3x + 2 + 2x + 4', pages: () => [
    { text: <>{eqEl('3x + 2 + 2x + 4')}. It is like a drawer where everything is mixed up. Let’s put the same things together.</>, pic: <TileMove e={PLUS} cues={[['together', { st: 1 }]]} />, work: [ln('3x + 2 + 2x + 4', 'mixed'), ln('3x + 2x + 2 + 4', 'together')] },
    { text: <>3 x’s and 2 more are 5 x’s. And 2 plus 4 is 6. So all of it is {eqEl('5x + 6')}.</>, pic: <TileMove e={PLUS} from={{ st: 1 }} cues={[['are', { st: 3 }]]} />, work: [ln('3x + 2x = 5x', 'are'), ln('2 + 4 = 6', 'is'), ln('5x + 6', 'So', true)] },
    { text: <>Is it 11x? No! 5 long tiles and 6 small ones are not 11 of the same thing. {eqEl('5x + 6')} is the end.</>, pic: <TileMove e={PLUS} from={{ st: 3 }} />, work: [ln('5x + 6 = 11x ✗', 'No')] },
  ] },
  { id: 'sx3', examples: [], g8: ['minus'], plv: 1, part: 'basic', title: 'Take the sign along', sub: '4x + 3 − 2x − 5', pages: () => [
    { text: <>The sign before a term belongs to it. In {eqEl('4x + 3 − 2x − 5')} the 2x and the 5 have a minus: they are the red tiles.</>, pic: <TileMove e={LESS} />, work: [ln('4x,  + 3,  − 2x,  − 5', 'red')] },
    { text: <>Like terms go together, each one with its sign. A tile and a red one make zero, so they go away.</>, pic: <TileMove e={LESS} cues={[['together', { st: 1 }], ['away', { st: 2 }]]} />, work: [ln('4x − 2x + 3 − 5', 'together'), ln('x − x = 0', 'zero')] },
    { text: <>What is left? Two x’s and two red ones: {eqEl('2x − 2')}.</>, pic: <TileMove e={LESS} from={{ st: 2 }} cues={[['left', { st: 3 }]]} />, work: [ln('4x − 2x = 2x', 'left'), ln('3 − 5 = −2', 'red'), ln('2x − 2', 'ones', true)] },
  ] },
  { id: 'sx4', examples: [], g8: ['same'], plv: 1, part: 'basic', title: 'Is it still the same?', sub: 'Put a number in', pages: () => [
    { text: <>When we make it shorter, it must still say the same. How do we know? Put a number in the place of x, in both of them.</>, pic: <Ex t="3x + 2x = 5x" />, work: [ln('x = 2', 'number')] },
    { text: <>{eqEl('3x + 2x')}, with x = 2: 6 and 4, that is 10. And 5x is 5 times 2, also 10. The same!</>, pic: <Ex t="3x + 2x = 5x" />, work: [ln('3 · 2 + 2 · 2 = 10', '10'), ln('5 · 2 = 10 ✓', 'also', true)] },
    { text: <>And {eqEl('3x + 2')}, is it 5x? With x = 2 it is 6 plus 2, only 8. But 5x is 10. Not the same, so it was wrong.</>, pic: <Ex t="3x + 2 ≠ 5x" />, work: [ln('3 · 2 + 2 = 8', '8'), ln('5 · 2 = 10 ✗', '10', true)] },
  ] },
  { id: 'sx5', examples: [], g8: ['open', 'fill'], plv: 1, part: 'basic', title: 'Open the parentheses', sub: '3(x + 2) = 3x + 6', pages: () => [
    { text: <>{eqEl('3(x + 2)')}. The 3 stands right before the parentheses, so it means times. Times what? Everything inside: an x and 2 ones.</>, pic: <TileMove e={BAG} />, work: [ln('3 · (x + 2)', 'times')] },
    { text: <>So we make 3 rows, all the same. Now count: 3 x’s, and 3 times 2 is 6 ones.</>, pic: <TileMove e={BAG} cues={[['rows', { st: 1 }], ['count', { st: 2 }]]} />, work: [ln('3 · x = 3x', 'x’s'), ln('3 · 2 = 6', 'is'), ln('3x + 6', 'ones', true)] },
    { text: <>The mistake that everybody makes once: {eqEl('3x + 2')}. There the 2 is taken only one time. But it stands in every row!</>, pic: <SheetMove lines={['3(x + 2)', '3x + 2']} cues={['mistake', 'once', 'only']} bad={1} />, work: [ln('3x + 6', 'every', true)] },
  ] },
  { id: 'sx6', examples: [], g8: ['neg', 'open'], plv: 1, part: 'basic', title: 'Signs inside, signs outside', sub: '−2(x − 3) = −2x + 6', pages: () => [
    { text: <>{eqEl('2(x − 3)')}. Two rows, and in each one an x and 3 red ones. Together 2 x’s and 6 red ones: {eqEl('2x − 6')}.</>, pic: <TileMove e={BAG2} cues={[['rows', { st: 1 }], ['Together', { st: 2 }]]} />, work: [ln('2 · x = 2x', 'Together'), ln('2 · (−3) = −6', 'red'), ln('2x − 6', 'ones:', true)] },
    { text: <>And with a minus outside? {eqEl('−2(x − 3)')}. Minus 2 times x is minus 2x. Minus 2 times minus 3: two minuses make a plus, so plus 6.</>, pic: <Ex t="−2(x − 3)" />, work: [ln('−2 · x = −2x', 'is'), ln('−2 · (−3) = 6', 'plus'), ln('−2x + 6', 'so', true)] },
  ] },
  // ——— Advanced ———
  { id: 'sx7', examples: [], g8: ['out', 'mixed'], plv: 2, part: 'advanced', title: 'A minus in front', sub: '5x − 2(x + 3)', pages: () => [
    { text: <>{eqEl('5x − 2(x + 3)')}. We take away two rows. The minus belongs to everything in them, so every tile turns over.</>, pic: <TileMove e={OUT} cues={[['turns', { st: 1 }]]} />, work: [ln('5x − 2(x + 3)', 'take'), ln('5x − 2x − 6', 'over')] },
    { text: <>Now like terms together. The pairs make zero, and they go away. 3 x’s are left, and 6 red ones: {eqEl('3x − 6')}.</>, pic: <TileMove e={OUT} from={{ st: 1 }} cues={[['together', { st: 2 }], ['away', { st: 3 }], ['left', { st: 4 }]]} />, work: [ln('5x − 2x = 3x', 'left'), ln('3x − 6', 'ones', true)] },
    { text: <>And if there is a minus inside too? {eqEl('5x − (2x − 3)')}. Everything turns over: 2x becomes minus 2x, and minus 3 becomes plus 3!</>, pic: <TileMove e={OUT2} cues={[['turns', { st: 1 }]]} />, work: [ln('5x − 2x + 3', 'plus'), ln('3x + 3', '3!', true)] },
  ] },
  { id: 'sx8', examples: [], g8: ['frac', 'dec'], plv: 2, part: 'advanced', title: 'Fractions and decimals', sub: '1/2 x + 3/4 x', pages: () => [
    { text: <>Half of x and three fourths of x: both are parts of the same x, so they are like terms. Cut the x into four equal parts. Half of it is two fourths.</>, pic: <BarMove e={Q34} from={{ cut: 1 }} />, work: [ln('1/2 x + 3/4 x', 'Half'), ln('2/4 x + 3/4 x', 'fourths')] },
    { text: <>Two fourths and three more are five fourths. That is one whole x, and one fourth of it.</>, pic: <BarMove e={Q34} from={{ cut: 1 }} cues={[['more', { add: 1 }]]} />, work: [ln('5/4 x', 'five', true)] },
    { text: <>With decimals nothing is new: {eqEl('0.5x + 1.2 + 1.5x')}. The x’s make 2x, and the 1.2 stays apart: {eqEl('2x + 1.2')}.</>, pic: <Ex t="0.5x + 1.2 + 1.5x" />, work: [ln('0.5x + 1.5x = 2x', 'make'), ln('2x + 1.2', 'apart', true)] },
  ] },
  { id: 'sx9', examples: [], g8: ['factor'], plv: 2, part: 'advanced', title: 'Back to parentheses', sub: '6x + 9 = 3(2x + 3)', pages: () => [
    { text: <>We can also go the other way. {eqEl('6x + 9')}: can we put the tiles in equal rows, with nothing left over? Which number goes into 6 and into 9?</>, pic: <TileMove e={FAC} />, work: [ln('6x + 9', 'way')] },
    { text: <>3 does! So let’s make 3 rows. In every row there are 2 x’s and 3 ones.</>, pic: <TileMove e={FAC} cues={[['rows', { st: 1 }], ['every', { st: 2 }]]} />, work: [ln('6 ÷ 3 = 2', '2'), ln('9 ÷ 3 = 3', 'ones')] },
    { text: <>3 times one row: {eqEl('3(2x + 3)')}. This is called factoring. Open the parentheses again, and you see if it is right.</>, pic: <TileMove e={FAC} from={{ st: 2 }} />, work: [ln('3(2x + 3)', 'row', true), ln('= 6x + 9 ✓', 'again')] },
  ] },
  { id: 'sx10', examples: [], g8: ['price', 'twice'], plv: 3, part: 'advanced', title: 'Prices that go up and down', sub: 'p + 20% = 1.2p', pages: () => [
    { text: <>A game costs p dollars, and the price goes up by 20 percent. All of p is 100 percent: ten parts of 10 percent. Now two more of them come.</>, pic: <BarMove e={priceBar({ pc: 20, p: 40 })} cues={[['ten', { cut: 1 }], ['more', { add: 1 }]]} />, work: [ln('p + 0.2p', 'two')] },
    { text: <>Together 120 percent, and that is {eqEl('1.2p')}. So the new price takes only one step: times 1.2. For $40 it is $48.</>, pic: <BarMove e={priceBar({ pc: 20, p: 40 })} from={{ cut: 1, add: 1 }} />, work: [ln('p + 0.2p = 1.2p', 'that', true), ln('1.2 · 40 = 48', 'is')] },
    { text: <>And 30 percent off? Three parts go away, 70 percent are left: {eqEl('0.7p')}.</>, pic: <BarMove e={priceBar({ pc: -30, p: 40 })} from={{ cut: 1 }} cues={[['away', { add: 1 }]]} />, work: [ln('p − 0.3p = 0.7p', 'left', true)] },
  ] },
  { id: 'sx11', examples: [], g8: ['around', 'two'], plv: 3, part: 'advanced', title: 'All the way around', sub: 'One x for all the sides', pages: () => [
    { text: <>One side of a garden is {eqEl('2x')}, the other one is {eqEl('x + 3')}. How long is the fence around it?</>, pic: <Rect w="x + 3" l="2x" />, work: [ln('2x + (x + 3)', 'other')] },
    { text: <>The two sides together are {eqEl('3x + 3')}. Around the garden there are two of each, so take it 2 times: {eqEl('6x + 6')}.</>, pic: <Rect w="x + 3" l="2x" />, work: [ln('2x + x + 3 = 3x + 3', 'together'), ln('2(3x + 3) = 6x + 6', 'times', true)] },
    { text: <>Now it is quick for every garden. If x is 5, the fence is 6 times 5 plus 6: 36 feet.</>, pic: <Swap cues={['36']} a={<Rect w="x + 3" l="2x" />} b={<Rect w="8" l="10" />} />, work: [ln('6 · 5 + 6 = 36', '36', true)] },
  ] },
  { id: 'sx12', examples: [], g8: ['slip'], plv: 3, part: 'advanced', title: 'Find the mistake', sub: 'Three traps', pages: () => [
    { text: <>Trap one: an x and a plain number put together. They are not like terms, so {eqEl('3x + 2')} stays as it is.</>, pic: <SheetMove lines={['3x + 2', '5x']} cues={['together']} bad={1} />, work: [ln('3x + 2', 'stays', true)] },
    { text: <>Trap two: only the first one multiplied. The 2 belongs to the 5 as well, so it is {eqEl('2x + 10')}.</>, pic: <SheetMove lines={['2(x + 5)', '2x + 5']} cues={['only']} bad={1} />, work: [ln('2 · 5 = 10', 'well'), ln('2x + 10', 'is', true)] },
    { text: <>Trap three: a minus before the parentheses, and one inside. Minus of minus 3 is plus 3, so it is {eqEl('5x + 3')}.</>, pic: <SheetMove lines={['7x − (2x − 3)', '7x − 2x − 3', '5x − 3']} cues={['inside']} bad={1} />, work: [ln('7x − 2x + 3', 'plus'), ln('5x + 3', 'it', true)] },
    { text: <>How do you catch them all? Put a number in. With x = 1 the first line is 7 minus minus 1, that is 8. But {eqEl('5x − 3')} is only 2. So something went wrong.</>, pic: <SheetMove lines={['x = 1', '7 · 1 − (2 · 1 − 3) = 8', '5 · 1 − 3 = 2']} cues={['number', '8', '2', 'wrong']} bad={2} /> },
  ] },
];
