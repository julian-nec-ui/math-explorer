"use client";

// (it. 910) Ratios — grade 6 (6.RP.1–3): what a ratio is; the order matters; equal ratios; ratio tables; the double
// number line; then (Advanced) the simplest form, the part of the whole and the unit rate. Every idea shown with the
// marbles and stars first. Each lesson's Show me / Try it: questions of its kinds (raModel)
import { type LessonDef } from './lessonExamples';
import { BlueC, DLine, Groups, GreenC, KC, Ra, RaRow, RaStack, RTable } from '../pics/raPics';

export const RA_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'ra1', examples: [], ra: ['read'], plv: 0, part: 'basic', title: 'What a ratio is', sub: 'For every 3 blue, 2 green', pages: () => [
    { text: <>Here are <BlueC>3 blue marbles</BlueC> and <GreenC>2 green stars</GreenC>.</>, pic: <Groups a={3} b={2} size={1.3} /> },
    { text: <>A <b>ratio</b> compares two amounts. For every <BlueC>3 blue</BlueC>, there are <GreenC>2 green</GreenC>.</>, pic: <Groups a={3} b={2} size={1.3} /> },
    { text: <>We write it <Ra a={3} b={2} /> and say “3 to 2”.</>, pic: <RaStack><Groups a={3} b={2} /><Ra a={3} b={2} big /></RaStack> },
  ] },
  { id: 'ra2', examples: [], ra: ['read'], plv: 1, part: 'basic', title: 'The order matters', sub: 'Blue to green, or green to blue', pages: () => [
    { text: <>Blue to green is <Ra a={3} b={2} />: the blue first.</>, pic: <RaStack><Groups a={3} b={2} /><Ra a={3} b={2} big /></RaStack> },
    { text: <>Green to blue is <b>2 : 3</b>: the green first. A different ratio!</>, pic: <RaRow><span><b style={{ color: '#8fcf6c' }}>2</b> : <b style={{ color: '#5c9dff' }}>3</b></span></RaRow> },
    { text: <>Always write the amounts in the order the words say them.</>, pic: <Groups a={3} b={2} /> },
  ] },
  { id: 'ra3', examples: [], ra: ['scaleMiss'], plv: 0, part: 'basic', title: 'Equal ratios', sub: '3 : 2 = 6 : 4', pages: () => [
    { text: <>One group: <Ra a={3} b={2} />. Two groups: <BlueC>6 blue</BlueC> and <GreenC>4 green</GreenC>.</>, pic: <Groups a={3} b={2} n={2} /> },
    { text: <>Still 3 blue for every 2 green! So <Ra a={3} b={2} /> = <Ra a={6} b={4} />: we multiplied <b>both</b> by <KC>2</KC>.</>, pic: <RaRow><Ra a={3} b={2} big /> = <Ra a={6} b={4} big /></RaRow> },
    { text: <>Three groups: × <KC>3</KC> → <Ra a={9} b={6} />. All are <b>equal ratios</b>.</>, pic: <Groups a={3} b={2} n={3} /> },
  ] },
  { id: 'ra4', examples: [], ra: ['table'], plv: 1, part: 'basic', title: 'Ratio tables', sub: 'Every column the same ratio', pages: () => [
    { text: <>A <b>ratio table</b> lists equal ratios. The first column is the ratio itself: <Ra a={3} b={2} />.</>, pic: <RTable a={3} b={2} ks={[1]} /> },
    { text: <>Each next column multiplies both rows by the same number: × <KC>2</KC>, × <KC>3</KC>, × <KC>4</KC>.</>, pic: <RTable a={3} b={2} ks={[1, 2, 3, 4]} /> },
    { text: <>So 3 : 2 = 6 : 4 = 9 : 6 = 12 : 8. A table makes the pattern easy to see.</>, pic: <RTable a={3} b={2} ks={[1, 2, 3, 4]} /> },
  ] },
  { id: 'ra5', examples: [], ra: ['table', 'scaleMiss'], plv: 1, part: 'basic', title: 'The double number line', sub: 'Two lines, the pairs lined up', pages: () => [
    { text: <>Two number lines, one over the other: <BlueC>blue</BlueC> on top, <GreenC>green</GreenC> below.</>, pic: <DLine a={3} b={2} n={4} /> },
    { text: <>Each step adds one group: 3 blue and 2 green. The pairs stand one over the other: 6 over 4, 9 over 6…</>, pic: <DLine a={3} b={2} n={4} /> },
  ] },
  // ——— Advanced ———
  { id: 'ra6', examples: [], ra: ['simplify'], plv: 2, part: 'advanced', title: 'The simplest form', sub: '8 : 12 = 2 : 3', pages: () => [
    { text: <>Take <Ra a={8} b={12} />. Both can be divided by 2 and by 4. The biggest is <KC>4</KC>.</>, pic: <RaRow><Ra a={8} b={12} big /></RaRow> },
    { text: <>8 ÷ 4 = 2 and 12 ÷ 4 = 3: <Ra a={8} b={12} /> = <Ra a={2} b={3} />, the simplest form.</>, pic: <RaRow><Ra a={8} b={12} big /> = <Ra a={2} b={3} big /></RaRow> },
  ] },
  { id: 'ra7', examples: [], ra: ['part', 'total'], plv: 2, part: 'advanced', title: 'Part of the whole', sub: '3 : 2 → 3/5 blue', pages: () => [
    { text: <>Blue to green <Ra a={3} b={2} />: each group has 3 + 2 = <b>5</b> things.</>, pic: <Groups a={3} b={2} /> },
    { text: <>So <BlueC>3/5</BlueC> of all are blue, and <GreenC>2/5</GreenC> are green.</>, pic: <Groups a={3} b={2} n={2} /> },
    { text: <>20 things in all? 20 ÷ 5 = 4 groups, so 4 × 3 = <BlueC>12 blue</BlueC> and 4 × 2 = <GreenC>8 green</GreenC>.</>, pic: <RaRow><Ra a={12} b={8} big /></RaRow> },
  ] },
  { id: 'ra8', examples: [], ra: ['unitRate'], plv: 3, part: 'advanced', title: 'The unit rate', sub: 'How much for one?', pages: () => [
    { text: <><BlueC>4 notebooks</BlueC> cost <GreenC>$12</GreenC>. How much is <b>one</b>?</>, pic: <RTable a={4} b={12} ks={[1]} /> },
    { text: <>Divide both by 4: 1 notebook costs 12 ÷ 4 = <GreenC>$3</GreenC>. That is the <b>unit rate</b>: $3 per notebook.</>, pic: <DLine a={1} b={3} n={4} /> },
    { text: <>With the unit rate, any amount is easy: 7 notebooks cost 7 × $3 = $21.</>, pic: <DLine a={1} b={3} n={7} w={320} /> },
  ] },
];
