"use client";

// (it. 338, Julian) the fractions lessons: Basic (what a fraction is, the same denominator, one denominator a multiple of
// the other, nothing in common), Advanced (a common factor — the smallest common denominator —, multiplying, dividing — the
// second turned upside down —, fractions with a sign). Learn → Show me (the Testing demo) → Try it (it. 339)
import { type ReactElement, type ReactNode } from 'react';
import { type LessonDef, gf, rnd } from './lessonExamples';
import { Bar, Frac, MINUS, Mixed, Multiples, Pie } from './lessonPics';

const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : Math.abs(x));
const pick = <T,>(xs: T[]): T => xs[rnd(0, xs.length - 1)];
// a numerator for d that makes a fraction in its simplest form (no 4/6)
const simpleTop = (d: number): number => { let n = rnd(1, d - 1); for (let i = 0; i < 50 && gcd(n, d) > 1; i++) n = rnd(1, d - 1); return n; };
const TOP = '#22d3ee', TOP2 = '#f472b6', OK = '#4ade80';
// a fraction in the words ("3/4" — said "3 over 4")
const f = (n: number, d: number) => `${n}/${d}`;
// a fraction made simpler, as words: " = 1/2" (nothing if it can't be; a whole number if the denominator becomes 1)
const simpler = (n: number, d: number): string => { const k = gcd(n, d); if (k <= 1) return ''; return d / k === 1 ? ` = ${n / k}` : ` = ${f(n / k, d / k)}`; };
// a row of fractions and signs, as the board writes them
function Row({ children }: { children: ReactNode }): ReactElement {
  return <span className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-[1.5rem] font-black text-zinc-300">{children}</span>;
}
// one fraction over its bar
function FB({ n, d, c, w = 11, k = 1 }: { n: number; d: number; c: string; w?: number; k?: number }): ReactElement {
  return <span className="flex items-center gap-3"><Frac n={n} d={d} c={c} /><Bar n={n} d={d} c={c} w={w} k={k} /></span>;
}
// (it. 359) checks of a division: "12 : 4 = 3 ✓", "6 : 4 = 1 r 2 ✗"
function Checks({ rows }: { rows: [number, number, boolean][] }): ReactElement {
  return (
    <div className="flex flex-col items-start gap-1.5 text-[1.35rem] font-black">
      {rows.map(([a, b, ok], i) => (
        <span key={i} className="animate-pop-in flex items-center gap-2" style={{ animationDelay: `${i * 0.35}s` }}>
          <span className="text-white">{a} : {b} = {Math.floor(a / b)}</span>{a % b ? <span style={{ color: MINUS }}>r {a % b}</span> : null}
          <span className="text-[1.5rem]" style={{ color: ok ? OK : MINUS }}>{ok ? '✓' : '✗'}</span>
        </span>
      ))}
    </div>
  );
}
// (it. 357) the multiples of m as the voice counts them: "6, 12, 18."
const steps = (m: number, upto: number) => Array.from({ length: Math.floor(upto / m) }, (_, i) => (i + 1) * m).join(', ') + '.';
// the three pages every "different denominators" lesson has (it. 357, Julian: explained step by step, with pictures):
// why (slices of different sizes), the two rows of multiples counted (the first number in both: the common denominator;
// `far`: the rows go on to 2 × L, and a later common number is shown too), then each fraction made bigger (× k, numerator
// and denominator; the bar's slices cut into k), then the sum
function commonPages(n1: number, d1: number, n2: number, d2: number, L: number, why: ReactNode, far = false): { text: ReactNode; pic: ReactNode }[] {
  const k1 = L / d1, k2 = L / d2, m1 = n1 * k1, m2 = n2 * k2, s = m1 + m2, upto = far ? 2 * L : L;
  // (a number that doesn't work: the bigger denominator, when the smaller doesn't go into it)
  const big = Math.max(d1, d2), small = Math.min(d1, d2), bad = big % small ? big : 0;
  const bars = (cut: boolean) => <div className="flex flex-col items-center gap-2"><FB n={cut ? m1 : n1} d={cut ? L : d1} c={TOP} w={14} k={1} /><FB n={cut ? m2 : n2} d={cut ? L : d2} c={TOP2} w={14} k={1} /></div>;
  return [
    { text: <>Now <b>{f(n1, d1)} + {f(n2, d2)}</b>. The denominators are <b>different</b>: the slices are <b>not the same size</b>, so we can&apos;t add the numerators yet. First, both fractions need the <b>same denominator</b>.</>, pic: <div className="flex flex-col items-center gap-2"><FB n={n1} d={d1} c={TOP} w={14} /><FB n={n2} d={d2} c={TOP2} w={14} /></div> },
    // (it. 359, Julian) the rule first: a number that both denominators go into EXACTLY — no remainder, no decimals —, and
    // of those, the smallest
    { text: <>We need a number that <b>both</b> {d1} and {d2} go into <b>exactly</b>: no remainder, no decimals. <b>{L}</b> works: {L} : {d1} = {k1} and {L} : {d2} = {k2}.{bad ? <> {bad} doesn&apos;t: {bad} : {small} = {Math.floor(bad / small)} <b style={{ color: MINUS }}>r {bad % small}</b>.</> : null} And of all the numbers that work, we take the <b>smallest</b>.</>, pic: <Checks rows={[[L, d1, true], [L, d2, true], ...(bad ? [[bad, small, false] as [number, number, boolean]] : [])]} /> },
    { text: <>How do we find it? The times tables give exactly these numbers. Let&apos;s count in steps of {d1}: {steps(d1, upto)} Let&apos;s count in steps of {d2}: {steps(d2, upto)} The numbers in <b>both</b> rows go into both exactly. The smallest is <b>{L}</b>: our <b>common denominator</b>.{why}</>, pic: <Multiples a={d1} b={d2} L={L} upA={upto / d1} upB={upto / d2} cA={0} cB={1} /> },
    { text: <>{k1 > 1 ? <>{d1} × <b>{k1}</b> = {L}, so we multiply the numerator <b>and</b> the denominator of {f(n1, d1)} by {k1}: {f(n1, d1)} = <b>{f(m1, L)}</b>. </> : <>{f(n1, d1)} already has {L}. </>}{k2 > 1 ? <>{d2} × <b>{k2}</b> = {L}, so {f(n2, d2)} = <b>{f(m2, L)}</b>. </> : <>{f(n2, d2)} already has {L}. </>}Every slice is cut into smaller ones: the <b>same amount</b>, in smaller slices.</>,
      pic: <div className="flex flex-col items-center gap-2"><span className="flex items-center gap-2"><FB n={n1} d={d1} c={TOP} w={10} k={k1} /><span className="text-zinc-400 font-black">=</span><Frac n={m1} d={L} c={TOP} /></span><span className="flex items-center gap-2"><FB n={n2} d={d2} c={TOP2} w={10} k={k2} /><span className="text-zinc-400 font-black">=</span><Frac n={m2} d={L} c={TOP2} /></span></div> },
    { text: <>Now the slices are the same size: {f(m1, L)} + {f(m2, L)} = <b>{f(s, L)}</b>{simpler(s, L)}. We add only the <b>numerators</b>; the denominator stays {L}.</>, pic: <div className="flex flex-col items-center gap-3">{bars(true)}<Row><Frac n={m1} d={L} c={TOP} /> + <Frac n={m2} d={L} c={TOP2} /> = <Frac n={s} d={L} c={OK} /></Row></div> },
  ];
}

export const FRAC_LESSONS: LessonDef[] = [
  { id: 'f1', part: 'basic', op: 'frac', title: 'What a fraction is', sub: 'A part of a whole', examples: [{ g: gf('same', 'add') }, { g: gf('same', 'add') }, { g: gf('same', 'sub') }], pages: () => {
    const d = rnd(3, 8), n = rnd(1, d - 1);
    return [
      { text: <>Cut a pie into <b>{d} equal slices</b>. Each slice is <b>one part</b> of {d}: we write it <b>{f(1, d)}</b>.</>, pic: <Pie n={1} d={d} /> },
      { text: <>Take <b>{n}</b> of the slices: that is <b>{f(n, d)}</b> of the pie.</>, pic: <span className="flex items-center gap-4"><Pie n={n} d={d} /><Frac n={n} d={d} c={TOP} big /></span> },
      { text: <>The number at the <b>bottom</b> is the <b>denominator</b>: how many slices the whole was cut into ({d}). The number at the <b style={{ color: TOP }}>top</b> is the <b style={{ color: TOP }}>numerator</b>: how many we take ({n}).</>, pic: <FB n={n} d={d} c={TOP} w={13} /> },
      { text: <>All {d} slices are the whole pie: <b>{f(d, d)} = 1</b>. Now let&apos;s watch some examples!</>, pic: <span className="flex items-center gap-4"><Pie n={d} d={d} /><span className="text-[1.9rem] font-black text-white">= 1</span></span> },
    ];
  } },
  { id: 'f2', part: 'basic', op: 'frac', title: 'The same denominator', sub: 'Add or subtract the numerators', examples: [{ g: gf('same', 'add') }, { g: gf('same', 'add') }, { g: gf('same', 'sub') }], pages: () => {
    const d = rnd(5, 9), a = rnd(1, d - 3), b = rnd(1, d - 1 - a), s = a + b;
    return [
      { text: <>Now <b>{f(a, d)} + {f(b, d)}</b>. Both have the <b>same denominator</b>, {d}: the slices are the same size.</>, pic: <div className="flex flex-col items-center gap-2"><FB n={a} d={d} c={TOP} /><FB n={b} d={d} c={TOP2} /></div> },
      { text: <>So we just add the <b>numerators</b>: {a} + {b} = <b>{s}</b>. The denominator <b>stays {d}</b>: {f(a, d)} + {f(b, d)} = <b>{f(s, d)}</b>{simpler(s, d)}.</>, pic: <FB n={s} d={d} c={OK} /> },
      { text: <>Subtracting works the same: {f(s, d)} − {f(b, d)} = <b>{f(a, d)}</b>. Only the numerators change, <b>never the denominator</b>.</>, pic: <Row><Frac n={s} d={d} c={OK} /> − <Frac n={b} d={d} c={TOP2} /> = <Frac n={a} d={d} c={TOP} /></Row> },
      { text: <>At the end, make the answer <b>simpler</b> if you can: divide the numerator and the denominator by the <b>same number</b> (2/4 = 1/2).</>, pic: <Row><Frac n={2} d={4} /> = <Frac n={1} d={2} c={OK} /></Row> },
    ];
  } },
  { id: 'f3', part: 'basic', op: 'frac', title: 'One denominator a multiple', sub: 'Make the denominators the same', examples: [{ g: gf('multiple', 'add') }, { g: gf('multiple', 'add') }, { g: gf('multiple', 'sub') }], pages: () => {
    const d1 = rnd(2, 3), k = rnd(2, 3), d2 = d1 * k, n1 = 1, n2 = simpleTop(d2);
    return commonPages(n1, d1, n2, d2, d2, <> It is the bigger denominator itself: {d2} = {d1} × {k}.</>);
  } },
  { id: 'f4', part: 'basic', op: 'frac', title: 'Nothing in common', sub: 'Multiply the denominators', examples: [{ g: gf('coprime', 'add') }, { g: gf('coprime', 'add') }, { g: gf('coprime', 'sub') }], pages: () => {
    const [d1, d2] = pick([[2, 3], [3, 4], [2, 5], [3, 5]]), n1 = simpleTop(d1), n2 = simpleTop(d2);
    return commonPages(n1, d1, n2, d2, d1 * d2, <> When the denominators have nothing in common, it is always the two multiplied: {d1} × {d2} = {d1 * d2}.</>);
  } },
  // (it. 358, Julian) an answer of more than one whole, written as a mixed number: 26/7 = 3 and 5/7
  { id: 'f9', part: 'basic', op: 'frac', title: 'More than a whole', sub: 'Mixed numbers: 26/7 = 3 5/7', examples: [{ g: gf('same', 'add'), improper: true }, { g: gf('multiple', 'add'), improper: true }, { g: gf('coprime', 'add'), improper: true }], pages: () => {
    const q = rnd(3, 5), extra = rnd(1, q - 1), N = q + extra;
    const d = rnd(3, 8), w = rnd(2, 4), r = simpleTop(d), n = w * d + r;
    return [
      { text: <>Sometimes a fraction is <b>more than one whole</b>: <b>{f(N, q)}</b>. A pie has {q} slices, and we have {N} slices: <b>one whole pie</b> and {extra} more.</>, pic: <span className="flex items-center gap-3"><Pie n={q} d={q} size={4.4} /><span className="text-[1.6rem] font-black text-zinc-300">+</span><Pie n={extra} d={q} size={4.4} /><span className="text-[1.6rem] font-black text-zinc-300">=</span><Frac n={N} d={q} c={TOP} big /></span> },
      { text: <>How many wholes? <b>{N} : {q} = 1</b>, and <b>{extra}</b> {extra === 1 ? 'slice is' : 'slices are'} left. So {f(N, q)} = <b>1 and {f(extra, q)}</b>. We write it <b>1 {f(extra, q)}</b>: a whole number and a fraction, a <b>mixed number</b>.</>, pic: <Row><Frac n={N} d={q} c={TOP} /> = <Mixed w={1} n={extra} d={q} /></Row> },
      { text: <>A bigger one: <b>{f(n, d)}</b>. How many wholes? <b>{n} : {d} = {w}</b>, because {w} × {d} = {w * d}. What is left? {n} − {w * d} = <b>{r}</b>. So {f(n, d)} = <b>{w} and {f(r, d)}</b>.</>, pic: <Row><Frac n={n} d={d} c={TOP} /> = <span className="text-white">{w}</span> + <Frac n={r} d={d} c={TOP} /> = <Mixed w={w} n={r} d={d} /></Row> },
      { text: <>Check it back: {w} wholes are {w} × {d} = {w * d} slices, and {w * d} + {r} = <b>{n}</b>. Now let&apos;s watch some examples!</>, pic: <Row><span className="text-white">{w} × {d} + {r} = </span><span style={{ color: OK }}>{n}</span></Row> },
    ];
  } },
  { id: 'f5', part: 'advanced', op: 'frac', title: 'A common factor', sub: 'The smallest common denominator', examples: [{ g: gf('shared', 'add') }, { g: gf('shared', 'add') }, { g: gf('shared', 'sub') }], pages: () => {
    const [d1, d2] = pick([[4, 6], [6, 9], [8, 12]]), L = (d1 * d2) / gcd(d1, d2), n1 = 1, n2 = simpleTop(d2);
    return commonPages(n1, d1, n2, d2, L, <> {2 * L}{d1 * d2 === 2 * L ? <> (= {d1} × {d2})</> : null} is in both rows too, but we take the <b>smallest</b>: the numbers stay small.</>, true);
  } },
  { id: 'f6', part: 'advanced', op: 'frac', title: 'Multiplying fractions', sub: 'Multiply straight across', examples: [{ g: gf('same', 'mul') }, { g: gf('multiple', 'mul') }, { g: gf('coprime', 'mul') }], pages: () => {
    const d1 = rnd(2, 5), d2 = rnd(2, 5), n1 = rnd(1, d1 - 1), n2 = rnd(1, d2 - 1), n = n1 * n2, d = d1 * d2;
    return [
      { text: <>To <b>multiply</b> fractions we <b>don&apos;t need</b> a common denominator: <b>numerator × numerator</b> and <b>denominator × denominator</b>.</>, pic: <Row><Frac n={n1} d={d1} c={TOP} /> × <Frac n={n2} d={d2} c={TOP2} /></Row> },
      { text: <>{f(n1, d1)} × {f(n2, d2)}: numerators {n1} × {n2} = <b>{n}</b>, denominators {d1} × {d2} = <b>{d}</b>. The answer is <b>{f(n, d)}</b>{simpler(n, d)}.</>, pic: <Row><Frac n={n1} d={d1} c={TOP} /> × <Frac n={n2} d={d2} c={TOP2} /> = <Frac n={n} d={d} c={OK} /></Row> },
      { text: <>Half of a half is a quarter: {f(1, 2)} × {f(1, 2)} = <b>{f(1, 4)}</b>. Multiplying by a fraction makes a number <b>smaller</b>.</>, pic: <span className="flex items-center gap-4"><Pie n={1} d={2} c={TOP} size={4.4} /><span className="text-[1.6rem] font-black text-zinc-300">→</span><Pie n={1} d={4} c={OK} size={4.4} /></span> },
    ];
  } },
  { id: 'f7', part: 'advanced', op: 'frac', title: 'Dividing fractions', sub: 'Turn the second one upside down', examples: [{ g: gf('same', 'div') }, { g: gf('multiple', 'div') }, { g: gf('coprime', 'div') }], pages: () => {
    const d1 = rnd(2, 5), d2 = rnd(2, 5), n1 = rnd(1, d1 - 1), n2 = rnd(1, d2 - 1), n = n1 * d2, d = d1 * n2;
    return [
      { text: <>To <b>divide</b> by a fraction, turn it <b>upside down</b> and <b>multiply</b>: {f(n2, d2)} becomes <b>{f(d2, n2)}</b>.</>, pic: <Row><Frac n={n2} d={d2} c={TOP2} /> → <Frac n={d2} d={n2} c={TOP2} /></Row> },
      { text: <>So {f(n1, d1)} : {f(n2, d2)} = {f(n1, d1)} × {f(d2, n2)}. Numerators {n1} × {d2} = <b>{n}</b>, denominators {d1} × {n2} = <b>{d}</b>: <b>{f(n, d)}</b>{simpler(n, d)}.</>, pic: <Row><Frac n={n1} d={d1} c={TOP} /> × <Frac n={d2} d={n2} c={TOP2} /> = <Frac n={n} d={d} c={OK} /></Row> },
      { text: <>Only the <b>second</b> fraction is turned round, <b>never the first</b>!</>, pic: <Row><Frac n={n1} d={d1} c={TOP} /> : <Frac n={n2} d={d2} c={TOP2} /> = <Frac n={n} d={d} c={OK} /></Row> },
    ];
  } },
  { id: 'f8', part: 'advanced', op: 'frac', title: 'Fractions with a sign', sub: 'Plus or minus', examples: [{ g: gf('same', 'add'), sg: true }, { g: gf('same', 'sub'), sg: true }, { g: gf('same', 'mul'), sg: true }], pages: () => {
    const d = rnd(5, 9), a = rnd(1, d - 3), b = rnd(a + 1, d - 1);
    return [
      { text: <>A fraction can have a <b style={{ color: MINUS }}>minus</b> too, like a number: <b>−{f(b, d)}</b> is {f(b, d)} below zero.</>, pic: <Row><span style={{ color: MINUS }}>−</span><Frac n={b} d={d} c={MINUS} /></Row> },
      { text: <>Adding works as with numbers: <b>{f(a, d)} + (−{f(b, d)})</b>: the minus one is bigger, so the answer has a minus: −({b} − {a}) = <b style={{ color: MINUS }}>−{f(b - a, d)}</b>.</>, pic: <Row><Frac n={a} d={d} c={TOP} /> + (<span style={{ color: MINUS }}>−</span><Frac n={b} d={d} c={MINUS} />) = <span style={{ color: MINUS }}>−</span><Frac n={b - a} d={d} c={MINUS} /></Row> },
      { text: <>To multiply or divide, the <b>sign rule</b>: <b>different signs</b> give a <b style={{ color: MINUS }}>minus</b>, <b>the same signs</b> give a <b style={{ color: OK }}>plus</b>.</>, pic: <Row><span style={{ color: MINUS }}>−</span><Frac n={1} d={2} c={MINUS} /> × (<span style={{ color: MINUS }}>−</span><Frac n={1} d={3} c={MINUS} />) = <Frac n={1} d={6} c={OK} /></Row> },
    ];
  } },
];
