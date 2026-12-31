"use client";

// (it. 368) Probability problems, of every kind the lessons teach: one colour out of a bag, how likely (the 0–1 line),
// "not", a die, OR, AND (two coins / a coin and a die), a tree (a coin, then a ball), the experimental probability, and
// a prediction (about how many times in N tries). Each problem: its question, its picture, its answer, and its worked
// steps (Show me's pages, the Learning board's steps — the "Let's count" sentences count in the pictures).
// The same problem comes back from the same seed (the Learning board is remade for every run: it keeps its problem)
import { type Work } from '../lessons/work';
import { useLayoutEffect, useRef, type ReactElement, type ReactNode } from 'react';
import { countWords as countTo } from '../lessons/lessonCount';
import { Frac } from '../pics/lessonPics';
import { Bag, Bars, type Br, COL, Coin, Dice, GOLD, K, P, Row, Scale, Table, Tree, TXT, gcd, f, simpler, tint, type Cn } from '../pics/probPics';

export type ProbKind = 'one' | 'scale' | 'not' | 'die' | 'or' | 'and' | 'tree' | 'exp' | 'predict';
export const PROB_KINDS: { k: ProbKind; label: string }[] = [
  { k: 'one', label: 'One colour' }, { k: 'scale', label: 'How likely' }, { k: 'not', label: 'Not' }, { k: 'die', label: 'A die' },
  { k: 'or', label: 'Or' }, { k: 'and', label: 'And' }, { k: 'tree', label: 'Tree' }, { k: 'exp', label: 'Experiment' }, { k: 'predict', label: 'Predict' },
];
export const LIKELY = ['impossible', 'unlikely', 'even', 'likely', 'certain'] as const;
// (it. 903) `exact`: only this very fraction counts (Equal Fractions' simplest form — an equal one is not the answer)
export type Ans = { t: 'frac'; n: number; d: number; exact?: boolean } | { t: 'choice'; v: string; opts: readonly string[] } | { t: 'num'; v: number; about?: boolean; /** (it. 1209) this subject's answers can be below zero: the keypad has a minus, on every question, so that it gives nothing away */ signed?: boolean };
export type Step = { text: ReactNode; pic: ReactNode; work?: Work[] };
// (`answerStep`: the step that gives the answer — Try it's reason — when more steps follow it; else the last one)
export interface ProbQ { kind: ProbKind | string; ask: ReactNode; pic: ReactNode; ans: Ans; answer: string; steps: Step[]; allWork?: boolean; answerStep?: number }

export const belowZero = (q: ProbQ): ProbQ => (q.ans.t === 'num' ? { ...q, ans: { ...q.ans, signed: true } } : q);

// a small seeded random source (the board's problem from its numbers)
export type Rng = { int: (lo: number, hi: number) => number; shuffle: <T>(xs: T[]) => T[]; pick: <T>(xs: readonly T[]) => T };
export function rngOf(seed: number): Rng {
  let a = (seed >>> 0) || 1;
  const next = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  return { int, shuffle: <T,>(xs: T[]) => { const b = [...xs]; for (let i = b.length - 1; i > 0; i--) { const j = int(0, i); [b[i], b[j]] = [b[j], b[i]]; } return b; }, pick: <T,>(xs: readonly T[]) => xs[int(0, xs.length - 1)] };
}
export const freshRng = (): Rng => rngOf(Math.floor(Math.random() * 2 ** 31));

// is the fraction typed (n/d) the answer? (3/6 and 1/2 both are)
export const fracRight = (n: number, d: number, a: { n: number; d: number; exact?: boolean }): boolean => d > 0 && (a.exact ? n === a.n && d === a.d : n * a.d === d * a.n);

// (it. 376, Julian: more varied) six colours to choose from
const PALETTE: Cn[] = ['green', 'red', 'blue', 'yellow', 'purple', 'orange'];
// "a red", "an orange"
const an = (w: string) => (/^[aeiou]/i.test(w) ? 'an' : 'a');
const listWords = (xs: string[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`);
function makeBag(r: Rng, types: number, maxEach: number, minTotal = 2): { counts: [Cn, number][]; balls: Cn[]; n: number } {
  const colors = r.shuffle(PALETTE).slice(0, types);
  const counts: [Cn, number][] = colors.map(c => [c, r.int(1, maxEach)]);
  // (too few balls: one more in a random colour until there are enough — never all made equal)
  for (let i = 0; counts.reduce((t, [, k]) => t + k, 0) < minTotal && i < 40; i++) { const j = r.int(0, counts.length - 1); counts[j] = [counts[j][0], counts[j][1] + 1]; }
  // (it. 376) all the colours as many: one of them one more (or one less), so the bags differ more
  if (counts.length > 1 && counts.every(([, k]) => k === counts[0][1])) { const j = r.int(0, counts.length - 1), k = counts[j][1]; counts[j] = [counts[j][0], k < maxEach || k <= 1 ? k + 1 : k - 1]; }
  const balls = r.shuffle(counts.flatMap(([c, k]) => Array.from({ length: k }, () => c)));
  return { counts, balls, n: balls.length };
}
const bagWords = (counts: [Cn, number][]) => <>{counts.map(([c, k], i) => <span key={c}>{i ? (i === counts.length - 1 ? ' and ' : ', ') : ''}{k} <K c={c}>{c}</K></span>)} {counts.reduce((s, [, k]) => s + k, 0) === 1 ? 'ball' : 'balls'}</>;
// (it. 381, Julian: "highlight un pic cerința") what is asked, marked as with a soft highlighter in the tab's colour
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#efef8f]/[0.22] shadow-[inset_0_-0.14em_0_rgba(239,239,143,0.8)] [box-decoration-break:clone] [-webkit-box-decoration-break:clone]">{children}</span>;
const PFrac = ({ what, c, n, d }: { what: string; c?: Cn; n: number; d: number }): ReactElement => <Row><P what={what} c={c} /> = <Frac n={n} d={d} c={c ? TXT[c] : GOLD} big /></Row>;
const withPic = (a: ReactNode, b: ReactNode) => <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">{a}{b}</span>;
// (it. 392, Julian: "arăți într-un loc, după care slide către dreapta, pui fracția … smooth și nice") One colour: the bag
// stays where it is from step to step (its balls regroup in place); the fraction's place opens beside it once — the
// bag gliding left to make room — and each fraction slides into it from the bag, after its balls are counted
// (`wait`, ms). `k`: which fraction (a new one slides in, the place stays open)
function Slide({ k, wait = 0, children }: { k: string; wait?: number; children: ReactNode }): ReactElement {
  // (a wider or narrower fraction next: its place glides to its width first — the bag with it — then it slides in)
  const box = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  useLayoutEffect(() => {
    const el = box.current, inner = el?.firstElementChild as HTMLElement | null;
    if (!el || !inner) return;
    const w = inner.offsetWidth;
    if (last.current && last.current !== w) {
      el.style.transition = 'none'; el.style.width = `${last.current}px`;
      void el.offsetWidth;
      el.style.transition = 'width 0.8s cubic-bezier(0.45, 0, 0.25, 1)'; el.style.width = `${w}px`;
    }
    last.current = w;
  }, [k]);
  return (
    <span className="grid animate-[slotOpen_0.9s_cubic-bezier(0.45,0,0.25,1)_both] max-w-full">
      <span ref={box} className="min-w-0 overflow-hidden">
        <span key={k} className="flex pl-4 py-1 w-max animate-[fracSlide_0.9s_cubic-bezier(0.22,1,0.36,1)_both]" style={{ animationDelay: `${wait}ms` }}>{children}</span>
      </span>
    </span>
  );
}
const besideBag = (a: ReactNode, b?: ReactNode) => <span className="flex flex-wrap items-center justify-center gap-y-2">{a}{b ?? null}</span>;

// one problem of a kind; `lv` 0–3: the size of the numbers (the lessons: 0–1, the test's levels: 0–3)
// (it. 451) the colours' names in the question and the steps written in their colours
export function makeProb(kind: ProbKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const q = makeProbRaw(kind, r, lv);
  return { ...q, ask: tint(q.ask), steps: q.steps.map(s => ({ ...s, text: tint(s.text) })) };
}
function makeProbRaw(kind: ProbKind, r: Rng, lv: number): ProbQ {
  switch (kind) {
    case 'one': {
      const { counts, balls, n } = makeBag(r, lv === 0 ? 2 : lv === 1 ? r.int(2, 3) : r.int(2, 4), lv === 0 ? 2 : lv === 1 ? 4 : r.int(3, 6), lv === 0 ? 2 : 4);
      const [c, g] = r.pick(counts);
      const ask = <>A jar has {bagWords(counts)}. We pick one without looking. What is the probability of <Hl>picking {an(c)} <K c={c}>{c}</K> ball</Hl>? We write it <b>P ({c})</b>.</>;
      // (it. 378, Julian) then every other colour of the bag, and all of them together make 1; (it. 391, Julian) no
      // simplifying here: the fractions stay over all the balls, as they are added at the end
      const others = counts.filter(([x]) => x !== c);
      const order: Cn[] = [c, ...others.map(([x]) => x)];
      const all = [[c, g] as [Cn, number], ...others];
      return { kind, ask, pic: <Bag balls={balls} />, ans: { t: 'frac', n: g, d: n }, answer: `P (${c}) = ${g}/${n}`, answerStep: 3, steps: [
        { text: ask, pic: besideBag(<Bag balls={balls} />) },
        { text: <>Let&apos;s count all the balls: {countTo(n)}</>, pic: besideBag(<Bag balls={balls} cAll={0} />) },
        { text: <>Now the <K c={c}>{c}</K> ones. Let&apos;s count them: {countTo(g)}</>, pic: besideBag(<Bag balls={balls} cOf={{ c: [c], g: 0 }} order={order} />) },
        { text: <>P ({c}) = the {c} balls out of all the balls = <b>{f(g, n)}</b>.</>, pic: besideBag(<Bag balls={balls} hl={[c]} order={order} />, <Slide k={c} wait={350}><PFrac what={c} c={c} n={g} d={n} /></Slide>) },
        ...others.map(([x, k]) => ({ text: <>And the <K c={x}>{x}</K> ones? Let&apos;s count them: {countTo(k)} P ({x}) = <b>{f(k, n)}</b>.</>, pic: besideBag(<Bag balls={balls} cOf={{ c: [x], g: 0 }} order={order} settled />, <Slide k={x} wait={k * 650 + 700}><PFrac what={x} c={x} n={k} d={n} /></Slide>) })),
        { text: <>All the colours together: {all.map(([, k]) => f(k, n)).join(' + ')} = {f(n, n)} = <b>1</b>. Every ball has one of these colours, so one of them is sure to come out: together the probabilities always make <b>1</b>.</>,
          pic: besideBag(<Bag balls={balls} hl={order} order={order} />, <Slide k="all" wait={250}><Row>{all.map(([x, k], i) => <span key={x} className="flex items-center gap-2.5">{i ? <span>+</span> : null}<Frac n={k} d={n} c={TXT[x]} /></span>)} = <Frac n={n} d={n} /> = <span className="text-white">1</span></Row></Slide>) },
        // (it. 393, Julian: "adunate toate fac 1, but P de blue = 1/4 — să animezi aia și să arăți") back to the question: the
        // colour asked about, its balls lit in the bag, its fraction sliding in and glowing
        { text: <>So, back to our question: <b>P ({c}) = {f(g, n)}</b>. {g} of the {n} balls are <K c={c}>{c}</K>.</>,
          pic: besideBag(<Bag balls={balls} hl={[c]} order={order} />, <Slide k="ans" wait={300}><span className="rounded-xl px-3 py-1 animate-[ansGlow_1.5s_ease-in-out_1.2s_2_both]"><PFrac what={c} c={c} n={g} d={n} /></span></Slide>) },
      ] };
    }
    case 'scale': {
      const want = r.pick(LIKELY);
      const n = want === 'even' ? r.pick([2, 4, 6]) : r.int(3, 6);
      const g = want === 'impossible' ? 0 : want === 'certain' ? n : want === 'even' ? n / 2 : want === 'unlikely' ? r.int(1, Math.ceil(n / 2) - 1) : r.int(Math.floor(n / 2) + 1, n - 1);
      const c: Cn = r.pick(['green', 'blue', 'red']);
      const o: Cn = 'yellow';
      const counts: [Cn, number][] = ([[c, g], [o, n - g]] as [Cn, number][]).filter(([, k]) => k > 0);
      const balls = r.shuffle(counts.flatMap(([cc, k]) => Array.from({ length: k }, () => cc)));
      const ask = <>A jar has {bagWords(counts)}. How likely is it <Hl>to pick {an(c)} <K c={c}>{c}</K> one</Hl>: impossible, unlikely, even, likely or certain?</>;
      const v = g / n;
      return { kind, ask, pic: <Bag balls={balls} />, ans: { t: 'choice', v: want, opts: LIKELY }, answer: `P (${c}) = ${g}/${n}: ${want}`, steps: [
        { text: ask, pic: <Bag balls={balls} /> },
        { text: g > 0 ? <>Let&apos;s count the <K c={c}>{c}</K> ones: {countTo(g)} Out of {n} balls.</> : <>There are <b>no</b> <K c={c}>{c}</K> balls at all, out of {n}.</>, pic: g > 0 ? <Bag balls={balls} cOf={{ c: [c], g: 0 }} /> : <Bag balls={balls} /> },
        { text: <>P ({c}) = <b>{f(g, n)}</b>{simpler(g, n)}. On the line from 0 to 1, that is <b>{want}</b>.</>, pic: <Scale marks={[{ v, t: f(g, n), c: TXT[c] }]} /> },
      ] };
    }
    case 'not': {
      const { counts, balls, n } = makeBag(r, lv >= 2 ? r.int(2, 4) : r.int(2, 3), lv >= 2 ? r.int(3, 6) : 4, 4);
      const [c, g] = r.pick(counts);
      const ask = <>A jar has {bagWords(counts)}. We pick one without looking. What is the probability <Hl>that it is <b>not</b> <K c={c}>{c}</K></Hl>? We write it <b>P (not {c})</b>.</>;
      const others = counts.filter(([x]) => x !== c).map(([x]) => x);
      return { kind, ask, pic: <Bag balls={balls} />, ans: { t: 'frac', n: n - g, d: n }, answer: `P (not ${c}) = ${n - g}/${n}${simpler(n - g, n)}`, steps: [
        { text: ask, pic: <Bag balls={balls} /> },
        { text: <>Let&apos;s count all the balls: {countTo(n)} Of them, {g} {g === 1 ? 'is' : 'are'} <K c={c}>{c}</K>: P ({c}) = {f(g, n)}.</>, pic: <Bag balls={balls} cAll={0} /> },
        { text: <>Not {c}: the others. Let&apos;s count them: {countTo(n - g)}</>, pic: <Bag balls={balls} cOf={{ c: others, g: 0 }} /> },
        { text: <>P (not {c}) = 1 − {f(g, n)} = <b>{f(n - g, n)}</b>{simpler(n - g, n)}.</>, pic: <Row><span className="text-white">1</span> − <Frac n={g} d={n} c={TXT[c]} /> = <Frac n={n - g} d={n} c={GOLD} big /></Row> },
      ] };
    }
    case 'die': {
      const evs: { w: string; hit: (v: number) => boolean }[] = [
        { w: 'an even number', hit: v => v % 2 === 0 }, { w: 'an odd number', hit: v => v % 2 === 1 },
        ...[2, 3, 4].map(k => ({ w: `a number bigger than ${k}`, hit: (v: number) => v > k })),
        ...[3, 4, 5].map(k => ({ w: `a number smaller than ${k}`, hit: (v: number) => v < k })),
        { w: 'a 6', hit: (v: number) => v === 6 }, { w: 'a 3 or a 5', hit: (v: number) => v === 3 || v === 5 },
        { w: 'a multiple of 3', hit: (v: number) => v % 3 === 0 }, { w: 'a prime number (2, 3 or 5)', hit: (v: number) => v === 2 || v === 3 || v === 5 },
        { w: 'at least 5', hit: (v: number) => v >= 5 }, { w: 'anything but a 6', hit: (v: number) => v !== 6 },
        { w: 'a number from 2 to 5', hit: (v: number) => v >= 2 && v <= 5 }, { w: 'a 1', hit: (v: number) => v === 1 },
      ];
      const e = r.pick(evs);
      const faces = [1, 2, 3, 4, 5, 6].filter(e.hit), m = faces.length;
      const ask = <>We roll a die. What is the probability of <Hl>rolling {e.w}</Hl>? We write it <b>P ({e.w})</b>.</>;
      return { kind, ask, pic: <Dice />, ans: { t: 'frac', n: m, d: 6 }, answer: `P (${e.w}) = ${m}/6${simpler(m, 6)}`, steps: [
        { text: ask, pic: <Dice /> },
        { text: <>A die has 6 faces. Let&apos;s count them: {countTo(6)}</>, pic: <Dice cAll={0} /> },
        { text: <>The ones we want: {listWords(faces.map(String))}. Let&apos;s count them: {countTo(m)}</>, pic: <Dice hit={e.hit} cHit={0} /> },
        { text: <>P ({e.w}) = <b>{f(m, 6)}</b>{simpler(m, 6)}.</>, pic: withPic(<Dice hit={e.hit} />, <Row><span className="text-[1.15rem] text-zinc-200">P</span> = <Frac n={m} d={6} c={GOLD} big /></Row>) },
      ] };
    }
    case 'or': {
      const { counts, balls, n } = makeBag(r, lv >= 2 ? r.int(3, 4) : 3, lv >= 2 ? r.int(3, 5) : 3, 5);
      const [a, b] = r.shuffle(counts).slice(0, 2);
      const ask = <>A jar has {bagWords(counts)}. We pick one without looking. What is the probability of <Hl>picking {an(a[0])} <K c={a[0]}>{a[0]}</K> <b>or</b> {an(b[0])} <K c={b[0]}>{b[0]}</K> ball</Hl>? We write it <b>P ({a[0]} or {b[0]})</b>.</>;
      return { kind, ask, pic: <Bag balls={balls} />, ans: { t: 'frac', n: a[1] + b[1], d: n }, answer: `P (${a[0]} or ${b[0]}) = ${a[1] + b[1]}/${n}${simpler(a[1] + b[1], n)}`, steps: [
        { text: ask, pic: <Bag balls={balls} /> },
        { text: <>Let&apos;s count all the balls: {countTo(n)}</>, pic: <Bag balls={balls} cAll={0} /> },
        { text: <><K c={a[0]}>{a[0]}</K> or <K c={b[0]}>{b[0]}</K>: both are good for us. Let&apos;s count them: {countTo(a[1] + b[1])}</>, pic: <Bag balls={balls} cOf={{ c: [a[0], b[0]], g: 0 }} /> },
        { text: <>A ball can&apos;t be both, so we add: {f(a[1], n)} + {f(b[1], n)} = <b>{f(a[1] + b[1], n)}</b>{simpler(a[1] + b[1], n)}.</>, pic: <Row><Frac n={a[1]} d={n} c={TXT[a[0]]} /> + <Frac n={b[1]} d={n} c={TXT[b[0]]} /> = <Frac n={a[1] + b[1]} d={n} c={GOLD} big /></Row> },
      ] };
    }
    case 'and': {
      if (lv < 2 || r.int(0, 1) === 0) {
        const evs = [
          { w: 'two heads', hit: (x: number, y: number) => x === 0 && y === 0 }, { w: 'two tails', hit: (x: number, y: number) => x === 1 && y === 1 },
          { w: 'one heads and one tails', hit: (x: number, y: number) => x !== y }, ...(lv >= 1 ? [{ w: 'at least one heads', hit: (x: number, y: number) => x === 0 || y === 0 }] : []),
        ];
        const e = r.pick(evs);
        const m = [0, 1].flatMap(x => [0, 1].map(y => (e.hit(x, y) ? 1 : 0))).reduce((s: number, k: number) => s + k, 0);
        const ask = <>We toss two coins. What is the probability of <Hl>getting {e.w}</Hl>? We write it <b>P ({e.w})</b>.</>;
        const coins = <span className="flex gap-2"><Coin s="H" /><Coin s="T" /></span>;
        return { kind, ask, pic: <span className="flex gap-5">{coins}{coins}</span>, ans: { t: 'frac', n: m, d: 4 }, answer: `P (${e.w}) = ${m}/4${simpler(m, 4)}`, steps: [
          { text: ask, pic: <span className="flex gap-5">{coins}{coins}</span> },
          { text: <>Every result, in a table: the first coin, then the second. Let&apos;s count them: {countTo(4)}</>, pic: <Table rows={['H', 'T']} cols={['H', 'T']} cAll={0} /> },
          { text: <>{e.w[0].toUpperCase() + e.w.slice(1)}. Let&apos;s count them: {countTo(m)}</>, pic: <Table rows={['H', 'T']} cols={['H', 'T']} hit={e.hit} cHit={0} /> },
          { text: <>P ({e.w}) = <b>{f(m, 4)}</b>{simpler(m, 4)}.</>, pic: withPic(<Table rows={['H', 'T']} cols={['H', 'T']} hit={e.hit} />, <Row><Frac n={m} d={4} c={GOLD} big /></Row>) },
        ] };
      }
      const side = r.pick(['heads', 'tails'] as const);
      const evs = [{ w: 'an even number', k: 3 }, { w: 'a 6', k: 1 }, { w: 'a number bigger than 4', k: 2 }, { w: 'a number smaller than 4', k: 3 }];
      const e = r.pick(evs);
      const ask = <>We toss a coin and roll a die. What is the probability of <Hl>getting {side} <b>and</b> rolling {e.w}</Hl>? We write it <b>P ({side} and {e.w})</b>.</>;
      const pic = <span className="flex items-center gap-4"><Coin s={side === 'heads' ? 'H' : 'T'} /><Dice /></span>;
      return { kind, ask, pic, ans: { t: 'frac', n: e.k, d: 12 }, answer: `P (${side} and ${e.w}) = 1/2 × ${e.k}/6 = ${e.k}/12${simpler(e.k, 12)}`, steps: [
        { text: ask, pic },
        { text: <>The coin: P ({side}) = <b>1/2</b>. The die: P ({e.w}) = <b>{f(e.k, 6)}</b>.</>, pic: <Row><Frac n={1} d={2} c={GOLD} /> <span className="text-[1rem] text-zinc-400">and</span> <Frac n={e.k} d={6} c={GOLD} /></Row> },
        { text: <>The coin doesn&apos;t change the die, so <b>and</b> means <b>multiply</b>: 1/2 × {f(e.k, 6)} = <b>{f(e.k, 12)}</b>{simpler(e.k, 12)}.</>, pic: <Row><Frac n={1} d={2} c={GOLD} /> × <Frac n={e.k} d={6} c={GOLD} /> = <Frac n={e.k} d={12} c={TXT.green} big /></Row> },
      ] };
    }
    case 'tree': {
      // (it. 376) a bag of 3 or 4 balls, each a different colour: 6 or 8 ends
      const kb = lv >= 2 ? r.int(3, 4) : 3, L = 2 * kb;
      const names = r.shuffle(PALETTE).slice(0, kb);
      const A: Br[] = [{ t: 'H', c: '#f5c542', p: '1/2' }, { t: 'T', c: '#cbd5e1', p: '1/2' }];
      const B: Br[] = names.map(c => ({ t: c[0].toUpperCase(), c: COL[c], p: `1/${kb}` }));
      const js = names.map((_, j) => j);
      const evs = [
        ...[0, 1].flatMap(i => js.map(j => ({ w: `${i ? 'tails' : 'heads'} and ${names[j]}`, say: `${i ? 'tails' : 'heads'} and ${an(names[j])} ${names[j]} ball`, hit: (x: number, y: number) => x === i && y === j }))),
        ...[0, 1].flatMap(i => js.map(j => ({ w: `${i ? 'tails' : 'heads'} and not ${names[j]}`, say: `${i ? 'tails' : 'heads'} and a ball that is not ${names[j]}`, hit: (x: number, y: number) => x === i && y !== j }))),
        ...(lv >= 2 ? js.map(j => ({ w: `any side and ${names[j]}`, say: `${an(names[j])} ${names[j]} ball, whatever the coin shows`, hit: (_x: number, y: number) => y === j })) : []),
      ];
      const e = r.pick(evs);
      let m = 0; for (let x = 0; x < 2; x++) for (let y = 0; y < kb; y++) if (e.hit(x, y)) m++;
      const ballWords = <>{names.map((c, i) => <span key={c}>{i ? (i === names.length - 1 ? ' and ' : ', ') : ''}one <K c={c}>{c}</K></span>)} ball</>;
      const ask = <>We toss a coin, then pick a ball from a jar with {ballWords}. What is the probability of <Hl>getting {e.say}</Hl>? We write it <b>P ({e.w})</b>.</>;
      const pic = <span className="flex items-center gap-4"><span className="flex gap-2"><Coin s="H" /><Coin s="T" /></span><Bag balls={names} /></span>;
      return { kind, ask, pic, ans: { t: 'frac', n: m, d: L }, answer: `P (${e.w}) = ${m}/${L}${simpler(m, L)}`, steps: [
        { text: ask, pic },
        { text: <>A tree: first the coin, then the ball. Let&apos;s count the ends: {countTo(L)}</>, pic: <Tree a={A} b={B} cAll={0} /> },
        { text: <>The ends we want. Let&apos;s count them: {countTo(m)}</>, pic: <Tree a={A} b={B} hit={e.hit} cHit={0} /> },
        { text: <>P ({e.w}) = <b>{f(m, L)}</b>{simpler(m, L)}.</>, pic: withPic(<Tree a={A} b={B} hit={e.hit} />, <Row><Frac n={m} d={L} c={GOLD} big /></Row>) },
      ] };
    }
    case 'exp': {
      const die = r.int(0, 2) === 0;
      const N = die ? r.pick([12, 18, 24, 30, 36]) : r.pick([10, 20, 25, 30, 40, 50]);
      const mean = die ? N / 6 : N / 2;
      const k = Math.max(1, Math.min(N - 1, Math.round(mean + r.int(-3, 3) * (die ? 0.7 : 1))));
      const what = die ? 'a 6' : 'heads', theo = die ? '1/6' : '1/2';
      const ask = die ? <>A die was rolled {N} times and landed on 6 exactly {k} times. What is the experimental probability of <Hl>rolling a 6</Hl>?</> : <>A coin was tossed {N} times and landed on heads {k} times. What is the experimental probability of <Hl>heads</Hl>?</>;
      const pic = <span className="flex items-center gap-4">{die ? <Dice hit={v => v === 6} /> : <Coin s="H" size={3} />}<Bars rows={[{ n: N, h: k }]} /></span>;
      const g = gcd(k, N);
      return { kind, ask, pic, ans: { t: 'frac', n: k, d: N }, answer: `${k}/${N}${simpler(k, N)}`, steps: [
        { text: ask, pic },
        { text: <>Experimental probability = the times it happened out of the times we tried: <b>{f(k, N)}</b>{simpler(k, N)}.</>, pic: <Row><span className="text-[1.05rem]" style={{ color: GOLD }}>{k} {die ? 'sixes' : 'heads'}</span> / <span className="text-[1.05rem] text-zinc-200">{N} tries</span> = <Frac n={k} d={N} c={GOLD} big /></Row> },
        { text: <>In theory P ({what}) = {theo}. {f(k / g, N / g)} is {Math.abs(k / N - mean / N) < 0.04 ? 'very close to it' : 'not exactly that'}: the more tries, the closer it gets.</>, pic: <Bars rows={[{ n: N, h: k }]} /> },
      ] };
    }
    case 'predict': {
      const die = r.int(0, 1) === 1;
      const N = die ? r.pick([30, 60, 120, 300]) : r.pick([20, 40, 60, 100, 200]);
      const v = die ? N / 6 : N / 2;
      const ask = die ? <>The probability of rolling a 6 is 1/6: P (6) = 1/6. If we roll a die {N} times, about <Hl>how many 6s</Hl> should we get?</> : <>The probability of heads is 1/2: P (heads) = 1/2. If we toss a coin {N} times, about <Hl>how many heads</Hl> should we get?</>;
      const pic = die ? <Dice hit={x => x === 6} /> : <Coin s="H" size={3} />;
      return { kind, ask, pic, ans: { t: 'num', v, about: true }, answer: `about ${v}`, steps: [
        { text: ask, pic },
        { text: <>About P × the number of tries: {die ? '1/6' : '1/2'} × {N} = {N} : {die ? 6 : 2} = <b>{v}</b>.</>, pic: <Row><Frac n={1} d={die ? 6 : 2} c={GOLD} /> × <span className="text-white">{N}</span> = <span style={{ color: TXT.green }}>{v}</span></Row> },
        { text: <>So <b>about {v}</b>. Maybe a few more or a few less: it is a prediction, not a promise.</>, pic: pic },
      ] };
    }
  }
}
