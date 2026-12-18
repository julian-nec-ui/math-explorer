"use client";

// (it. 903, Julian — mock-up "Equal Fractions lessons and tests") Equal Fractions — grade 4 (4.NF.1–2): the same amount
// with other numbers; cutting every part (× on top and bottom); the missing number; making it simpler (÷); equal or
// not; then (Advanced) the simplest form, comparing (the same bottom first) and comparing with one half. Every idea shown
// with the bars first. Each lesson's Show me / Try it: questions of its kinds (efModel)
import { type LessonDef, rnd } from './lessonExamples';
import { CutC, EfRow, EfStack, FracBar, Fr, PartC } from './efPics';

export const EF_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'ef1', examples: [], ef: ['missNum'], plv: 0, part: 'basic', title: 'Same amount, other numbers', sub: '1/2 and 2/4 cover the same', pages: () => [
    { text: <>Here is a bar cut into <PartC>2</PartC> equal parts. <PartC>1</PartC> part is coloured: that is <Fr n={1} d={2} />, one half.</>, pic: <FracBar n={1} d={2} w={300} /> },
    { text: <>Here is the same bar cut into <PartC>4</PartC> equal parts. <PartC>2</PartC> parts are coloured: that is <Fr n={2} d={4} />.</>, pic: <EfStack><FracBar n={1} d={2} w={300} /><FracBar n={2} d={4} w={300} /></EfStack> },
    { text: <>Look: the coloured part is just as long! <Fr n={1} d={2} /> and <Fr n={2} d={4} /> are the same amount. We call them <b>equal fractions</b>.</>, pic: <EfStack><FracBar n={1} d={2} w={300} guide /><FracBar n={2} d={4} w={300} guide /></EfStack> },
  ] },
  { id: 'ef2', examples: [], ef: ['missNum', 'missDen'], plv: 0, part: 'basic', title: 'Cut every part', sub: '× on top and bottom', pages: () => {
    const k = rnd(3, 4);
    return [
      { text: <>Here is <Fr n={2} d={3} />: <PartC>3</PartC> parts, <PartC>2</PartC> of them coloured.</>, pic: <FracBar n={2} d={3} w={300} /> },
      { text: <>We cut <b>every</b> part into <CutC>{k}</CutC> equal pieces. Now there are 3 × <CutC>{k}</CutC> = <PartC>{3 * k}</PartC> pieces, and 2 × <CutC>{k}</CutC> = <PartC>{2 * k}</PartC> of them are coloured.</>, pic: <EfStack><FracBar n={2} d={3} w={300} /><FracBar n={2} d={3} cut={k} w={300} guide /></EfStack> },
      { text: <>The coloured part did not change. So <Fr n={2} d={3} /> = <Fr n={2 * k} d={3 * k} />. We multiplied the top <b>and</b> the bottom by the same number, <CutC>{k}</CutC>.</>, pic: <EfRow><Fr n={2} d={3} big /> = <Fr n={<>2 × <CutC>{k}</CutC></>} d={<>3 × <CutC>{k}</CutC></>} big /> = <Fr n={2 * k} d={3 * k} big /></EfRow> },
    ];
  } },
  { id: 'ef3', examples: [], ef: ['missNum', 'missDen'], plv: 1, part: 'basic', title: 'Find the missing number', sub: '2/3 = ?/12', pages: () => [
    { text: <>What goes in the box? <Fr n={2} d={3} /> = <Fr n="?" d={12} /></>, pic: <EfRow><Fr n={2} d={3} big /> = <Fr n="?" d={12} big /></EfRow> },
    { text: <>Look at the bottoms first: <PartC>3</PartC> became <PartC>12</PartC>. 3 × <CutC>4</CutC> = 12, so it was multiplied by <CutC>4</CutC>.</>, pic: <EfRow><Fr n={2} d={<>3 × <CutC>4</CutC></>} big /></EfRow> },
    { text: <>The top must be multiplied by the same <CutC>4</CutC>: 2 × <CutC>4</CutC> = <PartC>8</PartC>. So <Fr n={2} d={3} /> = <Fr n={8} d={12} />.</>, pic: <EfStack><EfRow><Fr n={2} d={3} big /> = <Fr n={8} d={12} big /></EfRow><FracBar n={2} d={3} cut={4} w={300} guide /></EfStack> },
  ] },
  { id: 'ef4', examples: [], ef: ['divide'], plv: 2, part: 'basic', title: 'Make it simpler', sub: '6/8 = 3/4: ÷ on top and bottom', pages: () => [
    { text: <>We can go the other way too. Here is <Fr n={6} d={8} />: 8 small pieces, 6 coloured.</>, pic: <FracBar n={6} d={8} w={300} /> },
    { text: <>Put the pieces together two by two. Now there are 8 ÷ <CutC>2</CutC> = <PartC>4</PartC> bigger parts, and 6 ÷ <CutC>2</CutC> = <PartC>3</PartC> of them are coloured.</>, pic: <EfStack><FracBar n={3} d={4} cut={2} w={300} /><FracBar n={3} d={4} w={300} guide /></EfStack> },
    { text: <>So <Fr n={6} d={8} /> = <Fr n={3} d={4} />. We divided the top <b>and</b> the bottom by the same number, <CutC>2</CutC>.</>, pic: <EfRow><Fr n={6} d={8} big /> = <Fr n={3} d={4} big /></EfRow> },
  ] },
  { id: 'ef5', examples: [], ef: ['equalQ'], plv: 1, part: 'basic', title: 'Equal or not?', sub: 'Check by multiplying', pages: () => [
    { text: <>Are <Fr n={3} d={5} /> and <Fr n={9} d={15} /> equal? The bottom: 5 × <CutC>3</CutC> = 15.</>, pic: <EfRow><Fr n={3} d={5} big /> <span className="text-zinc-500">?</span> <Fr n={9} d={15} big /></EfRow> },
    { text: <>The top with the same <CutC>3</CutC>: 3 × <CutC>3</CutC> = 9. Yes! <Fr n={3} d={5} /> = <Fr n={9} d={15} />.</>, pic: <EfRow><Fr n={3} d={5} big /> = <Fr n={9} d={15} big /></EfRow> },
    { text: <>And <Fr n={3} d={5} /> and <Fr n={8} d={15} />? 3 × 3 is 9, not 8. They are <b>not</b> equal.</>, pic: <EfRow><Fr n={3} d={5} big /> ≠ <Fr n={8} d={15} big /></EfRow> },
  ] },
  // ——— Advanced ———
  { id: 'ef6', examples: [], ef: ['simplify'], plv: 3, part: 'advanced', title: 'The simplest form', sub: 'The biggest number that divides both', pages: () => [
    { text: <>Take <Fr n={12} d={16} />. Both 12 and 16 can be divided by 2, by 4… The biggest is <CutC>4</CutC>.</>, pic: <EfRow><Fr n={12} d={16} big /></EfRow> },
    { text: <>12 ÷ <CutC>4</CutC> = <PartC>3</PartC> and 16 ÷ <CutC>4</CutC> = <PartC>4</PartC>. So <Fr n={12} d={16} /> = <Fr n={3} d={4} />.</>, pic: <EfRow><Fr n={12} d={16} big /> = <Fr n={3} d={4} big /></EfRow> },
    { text: <>No number (but 1) divides both 3 and 4 any more: <Fr n={3} d={4} /> is the <b>simplest form</b>. The same amount, the smallest numbers.</>, pic: <FracBar n={3} d={4} w={300} /> },
  ] },
  { id: 'ef7', examples: [], ef: ['compareSame', 'compareDiff'], plv: 3, part: 'advanced', title: 'Compare with the same bottom', sub: '2/3 or 3/4? Make them twelfths', pages: () => [
    { text: <>Which is bigger, <Fr n={2} d={3} /> or <Fr n={3} d={4} />? Their pieces are not the same size, so it is hard to tell.</>, pic: <EfStack><FracBar n={2} d={3} w={300} /><FracBar n={3} d={4} w={300} /></EfStack> },
    { text: <>Make the bottoms the same: 12. <Fr n={2} d={3} /> = <Fr n={8} d={12} /> (× <CutC>4</CutC>) and <Fr n={3} d={4} /> = <Fr n={9} d={12} /> (× <CutC>3</CutC>).</>, pic: <EfStack><FracBar n={2} d={3} cut={4} w={300} /><FracBar n={3} d={4} cut={3} w={300} /></EfStack> },
    { text: <>Now the pieces are the same size: 8 is less than 9. So <Fr n={2} d={3} /> &lt; <Fr n={3} d={4} />.</>, pic: <EfRow><Fr n={8} d={12} big /> &lt; <Fr n={9} d={12} big /></EfRow> },
  ] },
  { id: 'ef8', examples: [], ef: ['half'], plv: 3, part: 'advanced', title: 'Close to one half', sub: 'More or less than 1/2?', pages: () => [
    { text: <>One half is a good fraction to compare with. <Fr n={3} d={8} />: half of 8 is <PartC>4</PartC>, and 3 is less than 4.</>, pic: <FracBar n={3} d={8} w={300} half /> },
    { text: <>So <Fr n={3} d={8} /> is <b>less</b> than one half. And <Fr n={5} d={8} />? 5 is more than 4: <b>more</b> than one half.</>, pic: <FracBar n={5} d={8} w={300} half /> },
    { text: <>An odd bottom, like <Fr n={4} d={7} />? Double the top: 2 × 4 = 8, more than 7. So <Fr n={4} d={7} /> is more than one half.</>, pic: <FracBar n={4} d={7} w={300} half /> },
  ] },
];
