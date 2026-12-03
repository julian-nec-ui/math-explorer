"use client";

// (it. 338, Julian) the fractions lessons: Basic (what a fraction is, the same bottom number, one bottom a multiple of
// the other, nothing in common), Advanced (a common factor — the smallest common bottom —, multiplying, dividing — the
// second turned upside down —, fractions with a sign). Learn → Show me (the Testing demo) → Try it (it. 339)
import { type ReactElement, type ReactNode } from 'react';
import { type LessonDef, gf, rnd } from './lessonExamples';
import { Bar, Frac, MINUS, Pie } from './lessonPics';

const gcd = (x: number, y: number): number => (y ? gcd(y, x % y) : Math.abs(x));
const pick = <T,>(xs: T[]): T => xs[rnd(0, xs.length - 1)];
const TOP = '#22d3ee', TOP2 = '#f472b6', OK = '#4ade80';
// a fraction in the words ("3/4" — said "3 over 4")
const f = (n: number, d: number) => `${n}/${d}`;
// a fraction made simpler, as words: " = 1/2" (nothing if it can't be; a whole number if the bottom becomes 1)
const simpler = (n: number, d: number): string => { const k = gcd(n, d); if (k <= 1) return ''; return d / k === 1 ? ` = ${n / k}` : ` = ${f(n / k, d / k)}`; };
// a row of fractions and signs, as the board writes them
function Row({ children }: { children: ReactNode }): ReactElement {
  return <span className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2 text-[1.5rem] font-black text-zinc-300">{children}</span>;
}
// one fraction over its bar
function FB({ n, d, c, w = 11 }: { n: number; d: number; c: string; w?: number }): ReactElement {
  return <span className="flex items-center gap-3"><Frac n={n} d={d} c={c} /><Bar n={n} d={d} c={c} w={w} /></span>;
}

export const FRAC_LESSONS: LessonDef[] = [
  { id: 'f1', part: 'basic', op: 'frac', title: 'What a fraction is', sub: 'A part of a whole', examples: [{ g: gf('same', 'add') }, { g: gf('same', 'add') }, { g: gf('same', 'sub') }], pages: () => {
    const d = rnd(3, 8), n = rnd(1, d - 1);
    return [
      { text: <>Cut a pie into <b>{d} equal slices</b>. Each slice is <b>one part</b> of {d}: we write it <b>{f(1, d)}</b>.</>, pic: <Pie n={1} d={d} /> },
      { text: <>Take <b>{n}</b> of the slices: that is <b>{f(n, d)}</b> of the pie.</>, pic: <span className="flex items-center gap-4"><Pie n={n} d={d} /><Frac n={n} d={d} c={TOP} big /></span> },
      { text: <>The <b>bottom</b> number says how many slices the whole was cut into ({d}). The <b style={{ color: TOP }}>top</b> number says how many we take ({n}).</>, pic: <FB n={n} d={d} c={TOP} w={13} /> },
      { text: <>All {d} slices are the whole pie: <b>{f(d, d)} = 1</b>. Now let&apos;s watch some examples!</>, pic: <span className="flex items-center gap-4"><Pie n={d} d={d} /><span className="text-[1.9rem] font-black text-white">= 1</span></span> },
    ];
  } },
  { id: 'f2', part: 'basic', op: 'frac', title: 'The same bottom number', sub: 'Add or subtract the tops', examples: [{ g: gf('same', 'add') }, { g: gf('same', 'add') }, { g: gf('same', 'sub') }], pages: () => {
    const d = rnd(5, 9), a = rnd(1, d - 3), b = rnd(1, d - 1 - a), s = a + b;
    return [
      { text: <>Now <b>{f(a, d)} + {f(b, d)}</b>. Both have the <b>same bottom</b> number, {d}: the slices are the same size.</>, pic: <div className="flex flex-col items-center gap-2"><FB n={a} d={d} c={TOP} /><FB n={b} d={d} c={TOP2} /></div> },
      { text: <>So we just add the <b>tops</b>: {a} + {b} = <b>{s}</b>. The bottom <b>stays {d}</b>: {f(a, d)} + {f(b, d)} = <b>{f(s, d)}</b>{simpler(s, d)}.</>, pic: <FB n={s} d={d} c={OK} /> },
      { text: <>Subtracting works the same: {f(s, d)} − {f(b, d)} = <b>{f(a, d)}</b>. Only the tops change, <b>never the bottom</b>.</>, pic: <Row><Frac n={s} d={d} c={OK} /> − <Frac n={b} d={d} c={TOP2} /> = <Frac n={a} d={d} c={TOP} /></Row> },
      { text: <>At the end, make the answer <b>simpler</b> if you can: divide the top and the bottom by the <b>same number</b> (2/4 = 1/2).</>, pic: <Row><Frac n={2} d={4} /> = <Frac n={1} d={2} c={OK} /></Row> },
    ];
  } },
  { id: 'f3', part: 'basic', op: 'frac', title: 'One bottom a multiple', sub: 'Make the bottoms the same', examples: [{ g: gf('multiple', 'add') }, { g: gf('multiple', 'add') }, { g: gf('multiple', 'sub') }], pages: () => {
    const d1 = rnd(2, 4), k = rnd(2, 3), d2 = d1 * k, n1 = rnd(1, d1 - 1), n2 = rnd(1, d2 - 1), m = n1 * k, s = m + n2;
    return [
      { text: <>Now <b>{f(n1, d1)} + {f(n2, d2)}</b>. The bottoms are <b>different</b>: the slices are not the same size, so we can&apos;t add the tops yet.</>, pic: <div className="flex flex-col items-center gap-2"><FB n={n1} d={d1} c={TOP} /><FB n={n2} d={d2} c={TOP2} /></div> },
      { text: <>But {d2} is {d1} × {k}. Multiply the <b>top and the bottom</b> of {f(n1, d1)} by <b>{k}</b>: {f(n1, d1)} = <b>{f(m, d2)}</b>. Same amount, smaller slices.</>, pic: <div className="flex flex-col items-center gap-2"><FB n={n1} d={d1} c={TOP} /><FB n={m} d={d2} c={TOP} /></div> },
      { text: <>Now the bottoms are the same: {f(m, d2)} + {f(n2, d2)} = <b>{f(s, d2)}</b>{simpler(s, d2)}.</>, pic: <Row><Frac n={m} d={d2} c={TOP} /> + <Frac n={n2} d={d2} c={TOP2} /> = <Frac n={s} d={d2} c={OK} /></Row> },
    ];
  } },
  { id: 'f4', part: 'basic', op: 'frac', title: 'Nothing in common', sub: 'Multiply the bottoms', examples: [{ g: gf('coprime', 'add') }, { g: gf('coprime', 'add') }, { g: gf('coprime', 'sub') }], pages: () => {
    const [d1, d2] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5]]), n1 = rnd(1, d1 - 1), n2 = rnd(1, d2 - 1), D = d1 * d2, m1 = n1 * d2, m2 = n2 * d1, s = m1 + m2;
    return [
      { text: <>Now <b>{f(n1, d1)} + {f(n2, d2)}</b>. Neither bottom is a multiple of the other. The <b>common bottom</b> is {d1} × {d2} = <b>{D}</b>.</>, pic: <Row><Frac n={n1} d={d1} c={TOP} /> + <Frac n={n2} d={d2} c={TOP2} /></Row> },
      { text: <>Multiply {f(n1, d1)} top and bottom by <b>{d2}</b>: <b>{f(m1, D)}</b>. And {f(n2, d2)} by <b>{d1}</b>: <b>{f(m2, D)}</b>.</>, pic: <div className="flex flex-col items-center gap-2"><FB n={m1} d={D} c={TOP} w={14} /><FB n={m2} d={D} c={TOP2} w={14} /></div> },
      { text: <>Same bottoms now: {f(m1, D)} + {f(m2, D)} = <b>{f(s, D)}</b>{simpler(s, D)}.</>, pic: <Row><Frac n={m1} d={D} c={TOP} /> + <Frac n={m2} d={D} c={TOP2} /> = <Frac n={s} d={D} c={OK} /></Row> },
    ];
  } },
  { id: 'f5', part: 'advanced', op: 'frac', title: 'A common factor', sub: 'The smallest common bottom', examples: [{ g: gf('shared', 'add') }, { g: gf('shared', 'add') }, { g: gf('shared', 'sub') }], pages: () => {
    const [d1, d2] = pick([[4, 6], [6, 8], [6, 9], [4, 10], [6, 10]]), L = (d1 * d2) / gcd(d1, d2), n1 = 1, n2 = rnd(1, d2 - 1), m1 = n1 * (L / d1), m2 = n2 * (L / d2), s = m1 + m2;
    return [
      { text: <>Now <b>{f(n1, d1)} + {f(n2, d2)}</b>. {d1} × {d2} = {d1 * d2} would work, but there is a <b>smaller</b> common bottom: <b>{L}</b>.</>, pic: <Row><Frac n={n1} d={d1} c={TOP} /> + <Frac n={n2} d={d2} c={TOP2} /></Row> },
      { text: <>Count in {d2}s until you reach a number {d1} goes into too: {Array.from({ length: L / d2 }, (_, i) => (i + 1) * d2).join(', ')}. That is <b>{L}</b>.</>, pic: <Row><span style={{ color: OK }}>{L}</span> = {d1} × {L / d1} = {d2} × {L / d2}</Row> },
      { text: <>{f(n1, d1)} = <b>{f(m1, L)}</b> (× {L / d1}) and {f(n2, d2)} = <b>{f(m2, L)}</b> (× {L / d2}). Then {f(m1, L)} + {f(m2, L)} = <b>{f(s, L)}</b>{simpler(s, L)}.</>, pic: <Row><Frac n={m1} d={L} c={TOP} /> + <Frac n={m2} d={L} c={TOP2} /> = <Frac n={s} d={L} c={OK} /></Row> },
    ];
  } },
  { id: 'f6', part: 'advanced', op: 'frac', title: 'Multiplying fractions', sub: 'Top × top, bottom × bottom', examples: [{ g: gf('same', 'mul') }, { g: gf('multiple', 'mul') }, { g: gf('coprime', 'mul') }], pages: () => {
    const d1 = rnd(2, 5), d2 = rnd(2, 5), n1 = rnd(1, d1 - 1), n2 = rnd(1, d2 - 1), n = n1 * n2, d = d1 * d2;
    return [
      { text: <>To <b>multiply</b> fractions we <b>don&apos;t need</b> a common bottom: <b>top × top</b> and <b>bottom × bottom</b>.</>, pic: <Row><Frac n={n1} d={d1} c={TOP} /> × <Frac n={n2} d={d2} c={TOP2} /></Row> },
      { text: <>{f(n1, d1)} × {f(n2, d2)}: tops {n1} × {n2} = <b>{n}</b>, bottoms {d1} × {d2} = <b>{d}</b>. The answer is <b>{f(n, d)}</b>{simpler(n, d)}.</>, pic: <Row><Frac n={n1} d={d1} c={TOP} /> × <Frac n={n2} d={d2} c={TOP2} /> = <Frac n={n} d={d} c={OK} /></Row> },
      { text: <>Half of a half is a quarter: {f(1, 2)} × {f(1, 2)} = <b>{f(1, 4)}</b>. Multiplying by a fraction makes a number <b>smaller</b>.</>, pic: <span className="flex items-center gap-4"><Pie n={1} d={2} c={TOP} size={4.4} /><span className="text-[1.6rem] font-black text-zinc-300">→</span><Pie n={1} d={4} c={OK} size={4.4} /></span> },
    ];
  } },
  { id: 'f7', part: 'advanced', op: 'frac', title: 'Dividing fractions', sub: 'Turn the second one upside down', examples: [{ g: gf('same', 'div') }, { g: gf('multiple', 'div') }, { g: gf('coprime', 'div') }], pages: () => {
    const d1 = rnd(2, 5), d2 = rnd(2, 5), n1 = rnd(1, d1 - 1), n2 = rnd(1, d2 - 1), n = n1 * d2, d = d1 * n2;
    return [
      { text: <>To <b>divide</b> by a fraction, turn it <b>upside down</b> and <b>multiply</b>: {f(n2, d2)} becomes <b>{f(d2, n2)}</b>.</>, pic: <Row><Frac n={n2} d={d2} c={TOP2} /> → <Frac n={d2} d={n2} c={TOP2} /></Row> },
      { text: <>So {f(n1, d1)} : {f(n2, d2)} = {f(n1, d1)} × {f(d2, n2)}. Tops {n1} × {d2} = <b>{n}</b>, bottoms {d1} × {n2} = <b>{d}</b>: <b>{f(n, d)}</b>{simpler(n, d)}.</>, pic: <Row><Frac n={n1} d={d1} c={TOP} /> × <Frac n={d2} d={n2} c={TOP2} /> = <Frac n={n} d={d} c={OK} /></Row> },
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
