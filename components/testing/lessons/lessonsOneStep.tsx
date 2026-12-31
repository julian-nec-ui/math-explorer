"use client";

// (it. 1210) the lessons of One-Step Equations, grade 6. Each: Learn (the board's pictures, moved by the words: EqMoves.tsx; the working under them), then Show me and
// Try it with the questions of oneModel
import { type LessonDef } from './lessonExamples';
import { EqMove, LineMove, useReached, PartMove, SheetMove, Swap } from '../EqMoves';
import { Bill, Rect, ln } from '../model/twoModel';
import { Tapes, Two } from '../model/oneModel';
import { eqEl } from '../../operations/grade8/eqGeo';
import { eqWords } from '../../operations/grade8/eqBoth';
import { partWords } from '../../operations/grade8/eqPart';
import { divOf, fracOf, minusOf, plusOf, timesOf } from '../../operations/grade6/oneGeo';

const PLUS = plusOf(5, 7), MINUS = minusOf(3, 8), TIMES = timesOf(3, 4), DIV = divOf(3, 4), Q3 = fracOf(3, 4, 2), T3 = fracOf(2, 3, 3), MORE = { n: 4, gt: true }, LESS = { n: 6, gt: false };
const FOUR = [['+ 5', '− 5'], ['− 3', '+ 3'], ['× 4', '÷ 4'], ['÷ 2', '× 2']];
/** the four moves, and what undoes each; `n`: how many of the answers are there */
const Undo = ({ n = 4 }: { n?: number }) => <span className="inline-grid grid-cols-[auto_auto_auto] items-center gap-x-4 gap-y-1.5 rounded-xl border border-zinc-600 bg-zinc-900/80 px-5 py-3 text-[1.35rem] font-extrabold tabular-nums">{FOUR.map(([a, b], i) => [<b key={a} className="text-center text-[#f2b84b]">{a}</b>, <span key={`${a}w`} className="text-[0.85rem] font-semibold text-zinc-400 transition-opacity duration-500" style={{ opacity: i < n ? 1 : 0 }}>is undone with</span>, <b key={`${a}b`} className="text-center text-[#86efac] transition-opacity duration-500" style={{ opacity: i < n ? 1 : 0 }}>{b}</b>])}</span>;
const MOVES = ['Plus', 'Minus', 'Times', 'And'];
const UndoMove = ({ cues }: { cues: string[] }) => <Undo n={useReached(cues)} />;
const Mia = ({ x, n = 2 }: { x: string; n?: number }) => <Tapes rows={[{ name: 'Leo', parts: [{ t: x, w: 13 }] }, n > 1 ? { name: 'Mia', all: '18', parts: [{ t: x, w: 13 }, { t: '5', w: 5 }] } : { parts: [{ t: '', w: 18, gap: true }], name: 'Mia' }]} />;
export const ONE_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'os1', examples: [], g8: ['try'], plv: 0, part: 'basic', title: 'What is x?', sub: 'A letter for a number', pages: () => [
    { text: <>In this box there is a number. We don’t know it yet, so we give it a name: x. {eqEl(eqWords(PLUS))} says that x and 5 more make 12.</>, pic: <EqMove e={PLUS} />, work: [ln('x + 5 = 12', 'says')] },
    { text: <>Which number is it? Let’s try 4. 4 and 5 make 9. That is less than 12, so the left side goes up. Too small.</>, pic: <EqMove e={PLUS} cues={[['4', { xv: 4 }], ['up', { tilt: 0.8 }]]} />, work: [ln('4 + 5 = 9 ✗', 'small')] },
    { text: <>Now 7. 7 and 5 make 12, and it is level. So x = <b>7</b>. To solve an equation means to find the number that makes both sides the same.</>, pic: <EqMove e={PLUS} from={{ xv: 4, tilt: 0.8 }} cues={[['7', { xv: 7 }], ['level', { tilt: 0 }]]} />, work: [ln('7 + 5 = 12 ✓', 'level'), ln('x = 7', '=', true)] },
  ] },
  { id: 'os2', examples: [], g8: ['plus'], plv: 0, part: 'basic', title: 'Plus: take away', sub: 'x + 5 = 12', pages: () => [
    { text: <>We don’t have to try one number after another. {eqEl(eqWords(PLUS))}. If the box were alone on its side, we would see how much it weighs.</>, pic: <EqMove e={PLUS} /> },
    { text: <>Take 5 weights off the left. The box is alone, but now it tips! We have to do the same on the other side: take 5 off there too.</>, pic: <EqMove e={PLUS} cues={[['left', { rm: 1 }], ['tips', { tilt: 1 }], ['there', { rm: 2, tilt: 0 }]]} />, work: [ln('x + 5 = 12', 'Take'), ln('x = 12 − 5', 'too')] },
    { text: <>Level again, and 7 weights are left: x = <b>7</b>. A plus is undone with a minus.</>, pic: <EqMove e={PLUS} from={{ rm: 2 }} />, work: [ln('x = 12 − 5', 'Level'), ln('x = 7', '=', true)] },
  ] },
  { id: 'os3', examples: [], g8: ['minus'], plv: 0, part: 'basic', title: 'Minus: put back', sub: 'x − 3 = 5', pages: () => [
    { text: <>{eqEl(eqWords(MINUS))}. Somebody took 3 away from x, and 5 was left. On the balance a minus is a balloon: it pulls up as much as a weight pushes down.</>, pic: <EqMove e={MINUS} /> },
    { text: <>Three balloons, so put 3 weights on both sides. A balloon and a weight make zero, and they go away together.</>, pic: <EqMove e={MINUS} cues={[['both', { rm: 1 }], ['away', { rm: 2 }]]} />, work: [ln('x − 3 = 5', 'Three'), ln('x = 5 + 3', 'both')] },
    { text: <>The box is alone, and on the right there are 8: x = <b>8</b>. A minus is undone with a plus.</>, pic: <EqMove e={MINUS} from={{ rm: 2 }} />, work: [ln('x = 5 + 3', 'box'), ln('x = 8', '=', true)] },
  ] },
  { id: 'os4', examples: [], g8: ['times'], plv: 1, part: 'basic', title: 'Times: share', sub: '3x = 12', pages: () => [
    { text: <>Three boxes, all the same. We could write x + x + x, but there is a shorter way: 3x. It means 3 times x, and we don’t write the times sign.</>, pic: <EqMove e={TIMES} />, work: [ln('x + x + x', 'write'), ln('3x = 12', 'means')] },
    { text: <>They weigh 12 together. Share both sides into 3 equal groups, and keep one group.</>, pic: <EqMove e={TIMES} cues={[['equal', { grp: 1 }], ['one', { one: 1 }]]} />, work: [ln('3x = 12', 'together'), ln('x = 12 ÷ 3', 'equal')] },
    { text: <>One box weighs 4: x = <b>4</b>. Be careful, not 12 minus 3! The 3 is multiplied by x, so it is undone with divided by.</>, pic: <EqMove e={TIMES} from={{ grp: 1, one: 1 }} />, work: [ln('x = 4', '=', true), ln('3 · 4 = 12 ✓', 'by')] },
  ] },
  { id: 'os5', examples: [], g8: ['div'], plv: 1, part: 'basic', title: 'Divided by: multiply', sub: 'x ÷ 3 = 4', pages: () => [
    { text: <>{eqEl(partWords(DIV))}. A box was cut into 3 equal slices, and one slice weighs 4. We also write it with a line, x over 3, like a fraction.</>, pic: <PartMove e={DIV} /> },
    { text: <>How much is the whole box? It has 3 slices, so make both sides 3 times bigger. 3 times 4 is 12.</>, pic: <PartMove e={DIV} cues={[['bigger', { whole: 1 }]]} />, work: [ln('x ÷ 3 = 4', 'slices'), ln('x = 3 · 4', 'bigger')] },
    { text: <>So x = <b>12</b>. Is it right? 12 divided by 3 is 4. Yes! Divided by is undone with times.</>, pic: <PartMove e={DIV} from={{ whole: 1 }} />, work: [ln('x = 12', '=', true), ln('12 ÷ 3 = 4 ✓', 'is')] },
  ] },
  { id: 'os6', examples: [], g8: ['move'], plv: 1, part: 'basic', title: 'Which move?', sub: 'Every move has its opposite', pages: () => [
    { text: <>Every move has an opposite one that undoes it. Plus 5 is undone with minus 5. Minus 3 with plus 3. Times 4 with divided by 4. And divided by 2 with times 2.</>, pic: <UndoMove cues={MOVES} /> },
    { text: <>{eqEl('x − 9 = 20')}. So first ask: what happened to x? Somebody took 9 away. We put 9 back, on both sides: x = <b>29</b>.</>, pic: <SheetMove lines={['x − 9 = 20', 'x = 20 + 9', 'x = 29']} cues={['20', 'back', 'both']} /> },
    { text: <>Sometimes x is on the right: {eqEl('30 = 6x')}. It is the same balance, only turned around. Divide both sides by 6: x = <b>5</b>.</>, pic: <SheetMove lines={['30 = 6x', '6x = 30', 'x = 30 ÷ 6', 'x = 5']} cues={['right', 'around', 'by', '=']} /> },
  ] },
  // ——— Advanced ———
  { id: 'os7', examples: [], g8: ['who', 'big'], plv: 2, part: 'advanced', title: 'Is it right?', sub: 'You see it by yourself', pages: () => [
    { text: <>{eqEl('x + 5 = 12')}. Mia says 17, and Leo says 7. Who is right? We don’t have to ask anybody!</>, pic: <Two t="x + 5 = 12" a={['Mia', 'x = 17']} b={['Leo', 'x = 7']} /> },
    { text: <>Put each number in the place of x. 17 plus 5 makes 22: too much. Mia added 5 once more, and she should have taken it away.</>, pic: <EqMove e={PLUS} cues={[['17', { xv: 17 }], ['much', { tilt: -0.9 }]]} />, work: [ln('17 + 5 = 22 ✗', 'much')] },
    { text: <>And 7 plus 5 makes 12. Level, so Leo is right. It takes a moment, and then you are sure.</>, pic: <EqMove e={PLUS} from={{ xv: 17, tilt: -0.9 }} cues={[['7', { xv: 7 }], ['Level', { tilt: 0 }]]} />, work: [ln('7 + 5 = 12 ✓', 'Level', true)] },
  ] },
  { id: 'os8', examples: [], g8: ['frac'], plv: 2, part: 'advanced', title: 'A fraction of x', sub: '3/4 x = 6', pages: () => [
    { text: <>{eqEl(partWords(Q3))}. The box has 4 equal slices, but only 3 of them are here. Together they weigh 6.</>, pic: <PartMove e={Q3} /> },
    { text: <>First find one slice. Take them apart, and share 6 into 3 groups. One slice weighs 2.</>, pic: <PartMove e={Q3} cues={[['apart', { grp: 1 }], ['One', { one: 1 }]]} />, work: [ln('3/4 x = 6', 'First'), ln('1/4 x = 6 ÷ 3 = 2', 'weighs')] },
    { text: <>The whole box has 4 slices: 4 times 2, so x = <b>8</b>.</>, pic: <PartMove e={Q3} from={{ grp: 1, one: 1 }} cues={[['slices', { whole: 1 }]]} />, work: [ln('1/4 x = 2', 'whole'), ln('x = 4 · 2 = 8', '=', true)] },
    { text: <>In one move: divide by 2/3, and that means turn it over and multiply. {eqEl(partWords(T3))}, so x is 6 times 3/2, and that makes <b>9</b>.</>, pic: <PartMove e={T3} cues={[['so', { grp: 1, one: 1 }], ['makes', { whole: 1 }]]} />, work: [ln('x = 6 ÷ 2/3', 'by'), ln('x = 6 · 3/2', 'times'), ln('x = 9', 'makes', true)] },
  ] },
  { id: 'os9', examples: [], g8: ['dec'], plv: 3, part: 'advanced', title: 'Decimals and money', sub: 'x + 2.50 = 8.50', pages: () => [
    { text: <>A toy and a snack cost $8.50 together. The snack is $2.50. How much is the toy? Call it x.</>, pic: <Swap cues={['Call']} a={<Bill rows={[['Toy', '?'], ['Snack', '$2.50']]} all="$8.50" />} b={<Bill rows={[['Toy', 'x'], ['Snack', '$2.50']]} all="$8.50" />} />, work: [ln('x + 2.50 = 8.50', 'x')] },
    { text: <>Decimals change nothing: a plus is undone with a minus. 8.50 minus 2.50 is 6, so x = <b>6</b>. The toy costs $6.</>, pic: <Swap cues={['costs']} a={<Bill rows={[['Toy', 'x'], ['Snack', '$2.50']]} all="$8.50" />} b={<Bill rows={[['Toy', '$6'], ['Snack', '$2.50']]} all="$8.50" />} />, work: [ln('x + 2.50 = 8.50', 'Decimals'), ln('x = 8.50 − 2.50', 'minus'), ln('x = 6', '=', true)] },
    { text: <>And {eqEl('1.5x = 12')}? Divide by 1.5. Make both numbers 10 times bigger, and the decimal is gone: 120 divided by 15 is <b>8</b>.</>, pic: <SheetMove lines={['1.5x = 12', 'x = 12 ÷ 1.5', 'x = 120 ÷ 15', 'x = 8']} cues={['And', 'by', 'gone', 'is']} /> },
  ] },
  { id: 'os10', examples: [], g8: ['write', 'story', 'geo'], plv: 2, part: 'advanced', title: 'From a story to an equation', sub: 'Draw it as bars', pages: () => [
    { text: <>Mia has 5 more stickers than Leo. She has 18. How many does Leo have? Draw a bar for Leo, and call it x. Mia’s bar is as long, and 5 more.</>, pic: <Swap cues={['long']} a={<Mia x="x" n={1} />} b={<Mia x="x" />} />, work: [ln('x + 5 = 18', 'long')] },
    { text: <>Now read the bars: x and 5 make 18. Take 5 away from both sides, and x = <b>13</b>. Leo has 13 stickers.</>, pic: <Swap cues={['has']} a={<Mia x="x" />} b={<Mia x="13" />} />, work: [ln('x + 5 = 18', 'read'), ln('x = 18 − 5', 'both'), ln('x = 13', '=', true)] },
    { text: <>A rectangle has an area of 48 square inches, and one side is 6. The area is one side times the other: {eqEl('6x = 48')}. So x = <b>8</b>.</>, pic: <Swap cues={['So']} a={<Rect w="6" l="x" inside="48 square inches" />} b={<Rect w="6" l="8" inside="48 square inches" />} />, work: [ln('6x = 48', 'other'), ln('x = 48 ÷ 6', '48'), ln('x = 8', '=', true)] },
  ] },
  { id: 'os11', examples: [], g8: ['trap'], plv: 3, part: 'advanced', title: 'Don’t trust one word', sub: '5 fewer, but who has more?', pages: () => [
    { text: <>Ana has 12 beads. That is 5 fewer than Max. How many does Max have? The word fewer wants us to take away. Don’t hurry!</>, pic: <Tapes rows={[{ name: 'Ana', parts: [{ t: '12', w: 12 }, { t: '', w: 5, gap: true }] }]} /> },
    { text: <>Who has more? Max! His bar is the longer one. Take 5 away from x, and it is what Ana has: {eqEl('x − 5 = 12')}.</>, pic: <Swap cues={['bar']} a={<Tapes rows={[{ name: 'Ana', parts: [{ t: '12', w: 12 }, { t: '', w: 5, gap: true }] }]} />} b={<Tapes rows={[{ name: 'Max', parts: [{ t: 'x', w: 17 }] }, { name: 'Ana', parts: [{ t: '12', w: 12 }, { t: '5', w: 5, gap: true }] }]} />} />, work: [ln('x − 5 = 12', 'what')] },
    { text: <>A minus is undone with a plus: 12 plus 5, so x = <b>17</b>. And look back: 12 is 5 fewer than 17. It fits the story.</>, pic: <Tapes rows={[{ name: 'Max', parts: [{ t: 'x', w: 17 }] }, { name: 'Ana', parts: [{ t: '12', w: 12 }, { t: '5', w: 5, gap: true }] }]} />, work: [ln('x = 12 + 5', '12'), ln('x = 17', '=', true)] },
  ] },
  { id: 'os12', examples: [], g8: ['line', 'limit'], plv: 2, part: 'advanced', title: 'More than, less than', sub: 'x > 4 on the line', pages: () => [
    { text: <>For this game you need more than 4 points. We write {eqEl('x > 4')}: x is greater than 4. The open side of the sign looks at the bigger number.</>, pic: <LineMove e={MORE} />, work: [ln('x > 4', 'is')] },
    { text: <>Is 6 enough? Yes, 6 is greater than 4. And exactly 4? No: 4 is not greater than 4. So we put an empty ring there.</>, pic: <LineMove e={MORE} tries={[6, 4]} cues={[['6', { m1: 1 }], ['Yes', { v1: 1 }], ['4', {}], ['exactly', { m2: 1 }], ['No', { v2: 1 }], ['ring', { ring: 1 }]]} />, work: [ln('6 > 4 ✓', 'Yes'), ln('4 > 4 ✗', 'No')] },
    { text: <>Everything to the right of the ring works: 5, 6, 7, but 4.5 as well. An equation had one answer here. Now there are more than we can count.</>, pic: <LineMove e={MORE} from={{ ring: 1 }} cues={[['works', { fill: 1 }]]} />, work: [ln('x > 4', 'works', true)] },
    { text: <>And {eqEl('x < 6')}? x is less than 6. The ring is at 6, and everything to the left of it works.</>, pic: <LineMove e={LESS} cues={[['ring', { ring: 1 }], ['works', { fill: 1 }]]} />, work: [ln('x < 6', 'less', true)] },
  ] },
];
