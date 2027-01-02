"use client";

// (it. 824, Julian) Place value's questions (grade 1, 10 … 99, and 100 = 10 tens), of every kind the lessons teach — for
// Show me (worked examples), Try it and, later, the test (probTry's ProbAsk / ProbTry / ProbTest, `make = makePlace`).
// From easy to tough: count the bars and cubes; how many tens / ones; build a number; the order trap (5 ones and 6
// tens); 40 + 7; what a digit is worth; compare; 10 more / 10 less; trading 10 ones for a ten (3 tens 14 ones); 100.
import { type ProbQ, type Rng, freshRng } from './probModel';
import { Blocks, Chart, OnesC, PvNum, PvRow, PvStack, TensC } from '../pics/pvPics';
import { PV_TENS } from '../../operations/placevalue/PlaceValueBoard';
import { Ok, hlOf } from './askUi';

export type PlaceKind = 'count' | 'tens' | 'ones' | 'build' | 'order' | 'expanded' | 'digit' | 'compare' | 'tenMore' | 'regroup' | 'hundred';
// what is asked, lit as with a highlighter (in the tens' blue)
const Hl = hlOf('bg-[#56b8e8]/[0.2] shadow-[inset_0_-0.14em_0_rgba(86,184,232,0.8)]');
const tw = (t: number) => `${t} ${t === 1 ? 'ten' : 'tens'}`;
const on = (o: number) => `${o} ${o === 1 ? 'one' : 'ones'}`;
// a number from 10 to 99 (`noZero`: its ones digit never 0)
const two = (r: Rng, noZero = true) => { const t = r.int(1, 9), o = r.int(noZero ? 1 : 0, 9); return [t, o, t * 10 + o] as const; };

export function makePlace(kind: PlaceKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'count': {
      const [t, o, n] = two(r, lv < 2);
      return { kind, ask: <>Count the bars of ten and the cubes. <Hl>What number is it?</Hl></>,
        pic: <Blocks tens={t} ones={o} />,
        ans: { t: 'num', v: n }, answer: `${tw(t)} and ${on(o)} = ${n}`,
        steps: [
          { text: <>Count the bars first, by tens: <TensC>{Array.from({ length: t }, (_, k) => (k + 1) * 10).join(', ')}</TensC>. That is <TensC>{tw(t)}</TensC>.</>, pic: <Blocks tens={t} ones={0} /> },
          { text: <>Then the cubes: <OnesC>{on(o)}</OnesC>. {tw(t)} and {on(o)} make <PvNum n={n} />.</>, pic: <PvStack><Blocks tens={t} ones={o} /><Chart tens={t} ones={o} delay={0.3} /></PvStack> },
        ] };
    }
    case 'tens':
    case 'ones': {
      const [t, o, n] = two(r, false);
      const askT = kind === 'tens';
      return { kind, ask: <>Look at <PvNum n={n} />. <Hl>How many {askT ? 'tens' : 'ones'} are in it?</Hl></>,
        pic: <PvNum n={n} big />,
        ans: { t: 'num', v: askT ? t : o }, answer: `${n} = ${tw(t)} and ${on(o)}`,
        steps: [{ text: <>In <PvNum n={n} /> the first digit tells the tens, the second the ones: <TensC>{tw(t)}</TensC> and <OnesC>{on(o)}</OnesC>. So {askT ? <Ok>{t} tens</Ok> : <Ok>{o} ones</Ok>}.</>, pic: <PvStack><Chart tens={t} ones={o} /><Blocks tens={t} ones={o} delay={0.3} /></PvStack> }] };
    }
    case 'build': {
      const [t, o, n] = two(r, lv < 2);
      return { kind, ask: <><TensC>{tw(t)}</TensC> and <OnesC>{on(o)}</OnesC>. <Hl>What number do they make?</Hl></>,
        pic: lv >= 2 ? <Chart tens="?" ones="?" /> : <Blocks tens={t} ones={o} />,
        ans: { t: 'num', v: n }, answer: `${tw(t)} and ${on(o)} = ${n}`,
        steps: [{ text: <>The tens digit goes first: <TensC>{t}</TensC>. Then the ones digit: <OnesC>{o}</OnesC>. The number is <PvNum n={n} />.</>, pic: <PvStack><Chart tens={t} ones={o} /><PvNum n={n} big /></PvStack> }] };
    }
    case 'order': {
      // (the trap: the ones said first — the digits still go tens first)
      const [t, o, n] = two(r, true);
      return { kind, ask: <><OnesC>{on(o)}</OnesC> and <TensC>{tw(t)}</TensC>. <Hl>What number is it?</Hl></>,
        pic: <Chart tens="?" ones="?" />,
        ans: { t: 'num', v: n }, answer: `${tw(t)} and ${on(o)} = ${n} (not ${o}${t})`,
        steps: [
          { text: <>Careful: the ones were said first. Put each in its column: <TensC>{t}</TensC> in TENS, <OnesC>{o}</OnesC> in ONES.</>, pic: <Chart tens={t} ones={o} /> },
          { text: <>We read tens first: <PvNum n={n} />, not {o}{t}.</>, pic: <PvNum n={n} big /> },
        ], answerStep: 1 };
    }
    case 'expanded': {
      const [t, o, n] = two(r, true);
      const askT = lv >= 2 && r.int(0, 1) === 1;
      return { kind, ask: askT ? <><Hl>? + {o} = {n}</Hl> What is missing?</> : <><Hl>{t * 10} + ? = {n}</Hl> What is missing?</>,
        pic: <PvNum n={n} big />,
        ans: { t: 'num', v: askT ? t * 10 : o }, answer: `${n} = ${t * 10} + ${o}`,
        steps: [{ text: <><PvNum n={n} /> is <TensC>{tw(t)}</TensC> and <OnesC>{on(o)}</OnesC>. {tw(t)} are <TensC>{t * 10}</TensC>, so <PvNum n={n} /> = <TensC>{t * 10}</TensC> + <OnesC>{o}</OnesC>. The missing part is <Ok>{askT ? t * 10 : o}</Ok>.</>, pic: <PvRow><PvNum n={n} /> = <TensC>{t * 10}</TensC> + <OnesC>{o}</OnesC></PvRow> }] };
    }
    case 'digit': {
      // (a number whose two digits differ, one of them asked for)
      let t = 1, o = 1;
      do { t = r.int(1, 9); o = r.int(1, 9); } while (t === o);
      const n = t * 10 + o, askT = r.int(0, 1) === 1, d = askT ? t : o;
      return { kind, ask: <>In <PvNum n={n} />, <Hl>what is the {d} worth?</Hl></>,
        pic: <PvNum n={n} big />,
        ans: { t: 'num', v: askT ? t * 10 : o }, answer: `the ${d} is in the ${askT ? 'tens' : 'ones'}: ${askT ? t * 10 : o}`,
        steps: [{ text: <>The {d} is in the {askT ? <TensC>tens</TensC> : <OnesC>ones</OnesC>} place, so it means {askT ? <TensC>{tw(t)}</TensC> : <OnesC>{on(o)}</OnesC>}: it is worth <Ok>{askT ? t * 10 : o}</Ok>.</>, pic: <Chart tens={t} ones={o} /> }] };
    }
    case 'compare': {
      // (close ones from level 2: the same tens, or swapped digits — 68 and 86)
      let a = 0, b = 0;
      const mode = lv >= 2 ? r.int(0, 2) : 0;
      do {
        if (mode === 1) { const t = r.int(1, 9); a = t * 10 + r.int(0, 9); b = t * 10 + r.int(0, 9); }
        else if (mode === 2) { const x = r.int(1, 9), y = r.int(1, 9); a = x * 10 + y; b = y * 10 + x; }
        else { a = r.int(10, 99); b = r.int(10, 99); }
      } while (a === b);
      const big = Math.max(a, b), sameT = Math.floor(a / 10) === Math.floor(b / 10);
      return { kind, ask: <>Which is bigger: <PvNum n={a} /> or <PvNum n={b} />? <Hl>Choose the bigger number.</Hl></>,
        pic: <PvRow><PvNum n={a} big /><span className="text-zinc-500">or</span><PvNum n={b} big /></PvRow>,
        ans: { t: 'choice', v: String(big), opts: [String(a), String(b)] }, answer: `${big} is bigger`,
        steps: [{ text: sameT
          ? <>Both have <TensC>{tw(Math.floor(a / 10))}</TensC>, so look at the ones: <OnesC>{a % 10}</OnesC> and <OnesC>{b % 10}</OnesC>. <Ok>{big}</Ok> is bigger.</>
          : <>Look at the tens first: <TensC>{Math.floor(a / 10)}</TensC> tens and <TensC>{Math.floor(b / 10)}</TensC> tens. More tens is more: <Ok>{big}</Ok> is bigger.</>,
          pic: <PvRow><PvNum n={Math.min(a, b)} big /><span className="text-zinc-400">&lt;</span><PvNum n={big} big /></PvRow> }] };
    }
    case 'tenMore': {
      const more = r.int(0, 1) === 1;
      const t = more ? r.int(1, 8) : r.int(2, 9), o = r.int(0, 9), n = t * 10 + o, m = more ? n + 10 : n - 10;
      return { kind, ask: <><Hl>What is 10 {more ? 'more' : 'less'} than <PvNum n={n} />?</Hl></>,
        pic: <Blocks tens={t} ones={o} />,
        ans: { t: 'num', v: m }, answer: `${n} ${more ? '+' : '−'} 10 = ${m}`,
        steps: [{ text: <>10 {more ? 'more' : 'less'} is one bar {more ? 'more' : 'less'}: the tens go from <TensC>{t}</TensC> to <TensC>{more ? t + 1 : t - 1}</TensC>, the ones stay <OnesC>{o}</OnesC>. So <Ok>{m}</Ok>.</>, pic: <PvStack><Blocks tens={more ? t + 1 : t - 1} ones={o} /><PvRow><PvNum n={n} /> {more ? '+' : '−'} 10 = <PvNum n={m} /></PvRow></PvStack> }] };
    }
    case 'regroup': {
      // (more than 9 ones: 10 of them make one more ten)
      const t = r.int(1, 7), o = r.int(11, 19), n = t * 10 + o;
      return { kind, ask: <><TensC>{tw(t)}</TensC> and <OnesC>{on(o)}</OnesC>. <Hl>What number is it?</Hl></>,
        pic: <Blocks tens={t} ones={o} />,
        ans: { t: 'num', v: n }, answer: `${tw(t)} + ${o} ones = ${tw(t + 1)} and ${on(o - 10)} = ${n}`,
        steps: [
          { text: <>{o} ones is too many for the ones place: 10 of them make <TensC>one more ten</TensC>, and <OnesC>{on(o - 10)}</OnesC> are left.</>, pic: <Blocks tens={t + 1} ones={o - 10} /> },
          { text: <>Now there are <TensC>{tw(t + 1)}</TensC> and <OnesC>{on(o - 10)}</OnesC>: the number is <PvNum n={n} />.</>, pic: <PvStack><Chart tens={t + 1} ones={o - 10} /><PvNum n={n} big /></PvStack> },
        ], answerStep: 1 };
    }
    case 'hundred': {
      const t = r.int(7, 9), need = 10 - t;
      return { kind, ask: <>Here are <TensC>{tw(t)}</TensC>. <Hl>How many more tens make 100?</Hl></>,
        pic: <Blocks tens={t} ones={0} />,
        ans: { t: 'num', v: need }, answer: `${t} tens + ${need} tens = 10 tens = 100`,
        steps: [{ text: <>100 is <TensC>10 tens</TensC>. We have {t}, so we need <Ok>{need}</Ok> more: {t} + {need} = 10 tens = <b style={{ color: PV_TENS.text }}>100</b>.</>, pic: <Blocks tens={10} ones={0} hundred /> }] };
    }
  }
}

// (it. 1250, Custom) the same questions from numbers that are given (`a`: the tens, `b`: the ones; `compare`: the two numbers; `find`: the part asked for, `tenMore`: b = more, a =
// less): the maker takes them in the order in which it would have drawn them. `blocks`: the picture of bars and cubes beside the words (count always has it: they are counted)
export function placeOf({ k, a, b, find }: { k: PlaceKind; a: number; b: number; find: 'a' | 'b' | 'sum' }, blocks = true): ProbQ {
  const l = k === 'expanded' || k === 'digit' ? [a, b, find === 'a' ? 1 : 0] : k === 'tenMore' ? [find === 'b' ? 1 : 0, a, b] : [a, b];
  let i = 0;
  const given: Rng = { int: () => (i < l.length ? l[i++] : i++ % 10), shuffle: x => [...x], pick: x => x[0] };
  const q = makePlace(k, given, k === 'expanded' ? 2 : 1);
  return blocks || k === 'count' ? q : k === 'build' || k === 'regroup' ? { ...q, pic: <Chart tens="?" ones="?" /> } : k === 'tenMore' ? { ...q, pic: <PvNum n={a * 10 + b} big /> } : q;
}

export const PLACE_LEVELS: { id: string; label: string; color: string; kinds: PlaceKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['count', 'tens', 'ones', 'build'], lv: 0, what: 'counting tens and ones, building a number' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['build', 'expanded', 'digit', 'compare', 'tenMore'], lv: 1, what: '40 + 7, what a digit is worth, comparing, 10 more' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['order', 'expanded', 'compare', 'tenMore', 'regroup'], lv: 2, what: 'tricky order, close numbers, 14 ones' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['order', 'regroup', 'compare', 'digit', 'expanded', 'hundred'], lv: 3, what: 'everything, trading ones for a ten, 100' },
];
