"use client";

// (it. 824, Julian) Place value — grade 1 (1.NBT.B.2–3, 1.NBT.C.5): ten ones make a ten; a number as tens and ones; the
// tens digit first; 47 = 40 + 7; what a digit is worth; comparing (the tens first); then (Advanced) 10 more and 10 less,
// trading ten ones for a ten, and 100 = 10 tens. Slow and concrete: every idea shown with the bars and cubes first. Each
// lesson's Show me / Try it: questions of its kinds (pvModel)
import { type LessonDef, rnd } from './lessonExamples';
import { Blocks, Chart, OnesC, PvNum, PvRow, PvStack, TensC } from '../pics/pvPics';

const tw = (t: number) => `${t} ${t === 1 ? 'ten' : 'tens'}`;
const on = (o: number) => `${o} ${o === 1 ? 'one' : 'ones'}`;

export const PLACE_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'pv1', examples: [], pv: ['count'], plv: 0, part: 'basic', title: 'Ten ones make a ten', sub: 'Cubes become a bar', pages: () => {
    const o = rnd(3, 8);
    return [
      { text: <>Here are some cubes. Each cube is <OnesC>one</OnesC>. Let&apos;s count them: there are <OnesC>{o}</OnesC>.</>, pic: <Blocks tens={0} ones={o} /> },
      { text: <>When we have <OnesC>ten cubes</OnesC>, we put them together in one bar.</>, pic: <Blocks tens={0} ones={10} /> },
      { text: <>That bar is <TensC>one ten</TensC>. It is still ten cubes, only easier to count!</>, pic: <Blocks tens={1} ones={0} /> },
      { text: <>Two bars are <TensC>2 tens</TensC>: 10, 20. Three bars: 10, 20, <TensC>30</TensC>.</>, pic: <Blocks tens={3} ones={0} /> },
    ];
  } },
  { id: 'pv2', examples: [], pv: ['count', 'tens', 'ones'], plv: 0, part: 'basic', title: 'Tens and ones', sub: 'Count the bars, then the cubes', pages: () => {
    const t = rnd(2, 6), o = rnd(2, 8), n = t * 10 + o;
    return [
      { text: <>Here are bars and cubes. Count the bars by tens: {Array.from({ length: t }, (_, k) => (k + 1) * 10).join(', ')}. That is <TensC>{tw(t)}</TensC>.</>, pic: <Blocks tens={t} ones={o} /> },
      { text: <>Then count the single cubes: <OnesC>{on(o)}</OnesC>.</>, pic: <Blocks tens={t} ones={o} /> },
      { text: <><TensC>{tw(t)}</TensC> and <OnesC>{on(o)}</OnesC> make <PvNum n={n} />.</>, pic: <PvStack><Blocks tens={t} ones={o} /><PvNum n={n} big /></PvStack> },
    ];
  } },
  { id: 'pv3', examples: [], pv: ['build', 'order'], plv: 1, part: 'basic', title: 'The tens digit first', sub: 'TENS | ONES', pages: () => {
    const t = rnd(2, 8), o = rnd(1, 9), n = t * 10 + o;
    return [
      { text: <>Every two-digit number has two places: <TensC>TENS</TensC> and <OnesC>ONES</OnesC>.</>, pic: <Chart tens="" ones="" /> },
      { text: <><TensC>{tw(t)}</TensC> go in the TENS place, <OnesC>{on(o)}</OnesC> in the ONES place.</>, pic: <Chart tens={t} ones={o} /> },
      { text: <>We write the tens digit first, then the ones digit: <PvNum n={n} />.</>, pic: <PvStack><Chart tens={t} ones={o} /><PvNum n={n} big /></PvStack> },
      { text: <>Careful! &quot;{on(o)} and {tw(t)}&quot; is still <PvNum n={n} />. The tens always come first.</>, pic: <PvNum n={n} big /> },
    ];
  } },
  { id: 'pv4', examples: [], pv: ['expanded'], plv: 1, part: 'basic', title: 'Forty and seven', sub: '47 = 40 + 7', pages: () => {
    const t = rnd(2, 9), o = rnd(1, 9), n = t * 10 + o;
    return [
      { text: <><PvNum n={n} /> is <TensC>{tw(t)}</TensC> and <OnesC>{on(o)}</OnesC>.</>, pic: <Blocks tens={t} ones={o} /> },
      { text: <><TensC>{tw(t)}</TensC> are <TensC>{t * 10}</TensC>.</>, pic: <Blocks tens={t} ones={0} /> },
      { text: <>So <PvNum n={n} /> = <TensC>{t * 10}</TensC> + <OnesC>{o}</OnesC>. The number split into its tens and its ones.</>, pic: <PvRow><PvNum n={n} /> = <TensC>{t * 10}</TensC> + <OnesC>{o}</OnesC></PvRow> },
    ];
  } },
  { id: 'pv5', examples: [], pv: ['digit', 'compare'], plv: 1, part: 'basic', title: 'What is a digit worth?', sub: 'And which number is bigger', pages: () => {
    // (two different digits, neither 0: swapped they make another two-digit number)
    const a = rnd(2, 8), b0 = rnd(1, 9), b = b0 === a ? a + 1 : b0;
    const x = a * 10 + b, y = b * 10 + a;
    return [
      { text: <>In <PvNum n={x} />, the <TensC>{Math.floor(x / 10)}</TensC> is in the tens place: it is worth <TensC>{Math.floor(x / 10) * 10}</TensC>. The <OnesC>{x % 10}</OnesC> is worth just <OnesC>{x % 10}</OnesC>.</>, pic: <Chart tens={Math.floor(x / 10)} ones={x % 10} /> },
      { text: <>The same digits the other way round make <PvNum n={y} />: a different number!</>, pic: <PvRow><PvNum n={x} big /><span className="text-zinc-500">and</span><PvNum n={y} big /></PvRow> },
      { text: <>Which is bigger? Look at the tens first. The one with more tens is bigger: <PvNum n={Math.max(x, y)} />.</>, pic: <PvRow><PvNum n={Math.min(x, y)} big /><span className="text-zinc-400">&lt;</span><PvNum n={Math.max(x, y)} big /></PvRow> },
    ];
  } },
  // ——— Advanced ———
  { id: 'pv6', examples: [], pv: ['tenMore'], plv: 2, part: 'advanced', title: '10 more, 10 less', sub: 'One bar more or less', pages: () => {
    const t = rnd(2, 7), o = rnd(1, 9), n = t * 10 + o;
    return [
      { text: <>Here is <PvNum n={n} />: <TensC>{tw(t)}</TensC> and <OnesC>{on(o)}</OnesC>.</>, pic: <Blocks tens={t} ones={o} /> },
      { text: <>10 more is one more bar: <TensC>{tw(t + 1)}</TensC>. The ones stay the same: <PvNum n={n + 10} />.</>, pic: <Blocks tens={t + 1} ones={o} /> },
      { text: <>10 less is one bar fewer: <TensC>{tw(t - 1)}</TensC>, so <PvNum n={n - 10} />. Only the tens digit changes!</>, pic: <Blocks tens={t - 1} ones={o} /> },
    ];
  } },
  { id: 'pv7', examples: [], pv: ['regroup'], plv: 2, part: 'advanced', title: 'Trade ones for a ten', sub: '3 tens and 14 ones', pages: () => {
    const t = rnd(2, 6), o = rnd(12, 17);
    return [
      { text: <>Here are <TensC>{tw(t)}</TensC> and <OnesC>{on(o)}</OnesC>. But the ONES place holds only one digit: 0 to 9!</>, pic: <Blocks tens={t} ones={o} /> },
      { text: <>So 10 of the cubes make <TensC>one more ten</TensC>. Now there are <TensC>{tw(t + 1)}</TensC> and <OnesC>{on(o - 10)}</OnesC>.</>, pic: <Blocks tens={t + 1} ones={o - 10} /> },
      { text: <>The number is <PvNum n={t * 10 + o} />.</>, pic: <PvStack><Chart tens={t + 1} ones={o - 10} /><PvNum n={t * 10 + o} big /></PvStack> },
    ];
  } },
  { id: 'pv8', examples: [], pv: ['hundred'], plv: 3, part: 'advanced', title: 'One hundred', sub: '10 tens make 100', pages: () => [
    { text: <>Count the bars by tens: 10, 20, 30, 40, 50, 60, 70, 80, 90.</>, pic: <Blocks tens={9} ones={0} /> },
    { text: <>One more bar: <TensC>10 tens</TensC>. Ten tens make <TensC>one hundred</TensC>: <b style={{ color: '#7dd3fc' }}>100</b>.</>, pic: <Blocks tens={10} ones={0} hundred /> },
  ] },
];
