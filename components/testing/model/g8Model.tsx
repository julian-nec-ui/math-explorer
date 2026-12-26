"use client";

// (it. 1065, Julian: "lessons and tests for the five new subjects") the questions of Like terms, Short formulas, Factoring, Algebraic
// fractions and Quadratic equations, for Show me, Try it and the test: each kind of the board's tabs (the answer picked among the
// ways it usually goes wrong), and a few of their own (the like term, the missing number, the value at x, the common factor, the
// two numbers, the bottom that is 0, Δ, how many answers). The pictures are the boards' own, growing as the voice reads
import { useContext, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { runClock } from '../../math/timing';
import { CountCtx } from '../lessons/lessonCount';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { LtT, REST, TileFig, ltAt, ltText, type LtEx } from '../../operations/grade8/ltGeo';
import { AreaFig, FM_REST, fmText, type FmEx } from '../../operations/grade8/fmGeo';
import { fcText, pairsOf, type FcEx } from '../../operations/grade8/fcGeo';
import { AF_REST, AfSeg, FracFig, afText, type AfEx, type Seg } from '../../operations/grade8/afGeo';
import { RdFig, RdSeg, makeRd, rdKeys, rdText, type RdEx, type RSeg } from '../../operations/grade8/rdGeo';
import { ParaFig, QD_REST, eqText, fAt, fv, makeQd, qdText, xm, type QdEx } from '../../operations/grade8/qdGeo';

const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#a78bfa]/[0.2] shadow-[inset_0_-0.14em_0_rgba(167,139,250,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const M = ({ s }: { s: string }) => <span className="whitespace-nowrap"><LtT s={s} /></span>;
const YN = ['Yes', 'No'] as const;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : Math.abs(a));

/** the right answer and three wrong ones, all different, shuffled */
function opts4(r: Rng, right: string, wrong: string[]): string[] {
  const o = [right];
  for (const w of wrong) if (o.length < 4 && !o.includes(w)) o.push(w);
  for (let i = 1; o.length < 4; i++) { const w = `${right} + ${i}`; if (!o.includes(w)) o.push(w); }
  return r.shuffle(o);
}
const choice = (r: Rng, right: string, wrong: string[]) => ({ ans: { t: 'choice' as const, v: right, opts: opts4(r, right, wrong) }, answer: right });

// ——— a board's picture, its parts growing one after the other while the page is read (all there at once elsewhere) ———
export function Grow({ keys: k0, open = false, q = false, w = 330, h = 210, children }: { keys: string[]; open?: boolean; q?: boolean; w?: number; h?: number; children: (p: Record<string, number>, w: number, h: number) => ReactNode }): ReactElement {
  // (`q`: the question's picture — only its first part, the answer not given away)
  const keys = q ? k0.slice(0, 1) : k0, ctx = useContext(CountCtx), anim = open && !!ctx, [t, setT] = useState(anim ? 0 : keys.length);
  useEffect(() => {
    if (!anim) return;
    const run = runClock();
    let raf = 0;
    const step = () => { const v = Math.max(0, Math.min(keys.length, (run() - 1000) / 1300)); setT(v); if (v < keys.length) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [anim, keys.length]);
  const p: Record<string, number> = {};
  keys.forEach((k, i) => { p[k] = Math.max(p[k] ?? 0, Math.max(0, Math.min(1, t - i))); });
  return <span className="inline-block max-w-full" style={{ width: w, height: h }}>{children(p, w, h)}</span>;
}
export const LtPic = ({ e, open, q }: { e: LtEx; open?: boolean; q?: boolean }) => <Grow keys={REST[e.k]} open={open} q={q}>{(p, w, h) => <TileFig e={e} p={p} w={w} h={h} />}</Grow>;
export const FmPic = ({ e, open, q }: { e: FmEx; open?: boolean; q?: boolean }) => <Grow keys={FM_REST[e.k] ?? ['g', 'a']} open={open} q={q}>{(p, w, h) => <AreaFig e={e} p={p} w={w} h={h} />}</Grow>;
export const AfPic = ({ e, open, q }: { e: AfEx; open?: boolean; q?: boolean }) => <Grow keys={AF_REST[e.k]} open={open} q={q}>{(p, w, h) => <FracFig e={e} p={p} w={w} h={h} />}</Grow>;
export const QdPic = ({ e, open, x, keys, q }: { e: QdEx; open?: boolean; x?: number; keys?: string[]; q?: boolean }) => <Grow keys={keys ?? QD_REST[e.k]} open={open} q={q} h={220}>{(p, w, h) => <ParaFig e={e} p={p} w={w} h={h} x={x ?? e.roots[0]} ball={x !== undefined} zk={false} />}</Grow>;
/** Factoring's pictures, the boards' (the brackets of Like terms read back, the squares of Short formulas put together) */
export function FcPic({ e, open, q }: { e: FcEx; open?: boolean; q?: boolean }): ReactElement {
  const keys = e.k === 0 ? ['g', 'r'] : e.k === 1 ? ['g', 'a'] : e.k === 2 ? ['g', 'c', 'o', 'm'] : ['g', 'a', 'b'];
  return <Grow keys={keys} open={open} q={q}>{(P, w, h) => {
    const G = P.g ?? 0;
    if (e.k === 0) return <span style={{ opacity: G }}><TileFig e={{ k: 6, a: e.a, b: e.b, c: 0, d: 0 }} p={{ g: 1, h: 1 - (P.r ?? 0) }} w={w} h={h} /></span>;
    if (e.k === 1) return <AreaFig e={{ k: 4, p: e.b, q: 0 }} p={{ g: G, a: P.a ?? 0 }} w={w} h={h} />;
    if (e.k === 2) return <AreaFig e={{ k: 2, p: e.b, q: 0 }} p={{ g: G, c: P.c ?? 0, o: P.o ?? 0, m: P.m ?? 0 }} w={w} h={h} />;
    return <AreaFig e={e.k === 3 ? { k: 0, p: e.b, q: 0 } : { k: 3, p: e.b, q: e.q }} p={{ g: G, h: 0, p: G, o: 1 - (P.b ?? 0), m: 1 - (P.a ?? 0) }} w={w} h={h} />;
  }}</Grow>;
}

// ════════════════════ Like terms ════════════════════
export type LtKind = 'like' | 'add' | 'take' | 'mix' | 'two' | 'times' | 'xx' | 'brk' | 'value';
const co = (n: number, v: string) => (n === 1 ? v : `${n}${v}`);
const LT_K: Partial<Record<LtKind, number>> = { add: 0, take: 1, mix: 2, two: 3, times: 4, xx: 5, brk: 6 };
/** a Like terms example, its numbers bigger at the higher levels */
export function makeLtE(r: Rng, k: number, lv = 1): LtEx {
  const hi = lv >= 2 ? 9 : 5, n = (lo: number, h: number) => r.int(lo, h);
  if (k === 0) return { k, a: n(2, hi), b: n(2, hi), c: 0, d: 0 };
  if (k === 1) { const a = n(5, hi + 3); return { k, a, b: n(1, a - 2), c: 0, d: 0 }; }
  if (k === 2) return { k, a: n(1, hi - 1), b: n(1, hi - 1), c: n(1, hi), d: n(1, hi) };
  if (k === 3) return { k, a: n(1, hi - 2), b: n(1, hi - 2), c: n(1, hi - 2), d: n(1, hi - 2) };
  if (k === 4) return { k, a: n(2, lv >= 2 ? 6 : 4), b: n(2, lv >= 2 ? 7 : 4), c: 0, d: 0 };
  if (k === 5) return { k, a: n(1, lv >= 2 ? 5 : 3), b: n(2, lv >= 2 ? 6 : 3), c: 0, d: 0 };
  return { k, a: n(2, lv >= 2 ? 7 : 4), b: n(1, lv >= 2 ? 8 : 3), c: 0, d: 0 };
}
const ltWrong = (e: LtEx): string[] => {
  const { a, b, c, d } = e;
  switch (e.k) {
    case 0: return [co(a * b, 'x'), co(a + b, 'x²'), `${a + b}`, co(a + b + 1, 'x')];
    case 1: return [co(a + b, 'x'), `${a - b}`, co(a - b, 'x²'), co(a - b + 1, 'x')];
    case 2: return [co(a + b + c + d, 'x'), `${co(a + c, 'x')} + ${b + d}`, `${co(a + b, 'x²')} + ${c + d}`, `${co(a + b, 'x')} + ${c + d + 1}`];
    case 3: return [co(a + b + c + d, 'xy'), `${co(a + b, 'x')} + ${co(c + d, 'y')}`, co(a + b + c + d, 'x'), `${co(a + c, 'x')} + ${co(b + d + 1, 'y')}`];
    case 4: return [co(a + b, 'x'), co(a * b, 'x²'), `${a * b}`, co(a * b + a, 'x')];
    case 5: return [co(a * b, 'x'), co(a + b, 'x²'), co(a + b, 'x'), co(a * b + 1, 'x²')];
    default: return [`${co(a, 'x')} + ${b}`, `x + ${a * b}`, `${co(a, 'x')} + ${a + b}`, `${co(a + 1, 'x')} + ${a * b}`];
  }
};
const LT_WHY = [
  (e: LtEx) => <>{e.a} x and {e.b} x are like terms: the same letter. Add the numbers in front: {e.a} + {e.b} = {e.a + e.b}.</>,
  (e: LtEx) => <>The same letter, so take the numbers away: {e.a} − {e.b} = {e.a - e.b}.</>,
  (e: LtEx) => <>Put the x terms together and the numbers together: {e.a} + {e.b} = {e.a + e.b} x, and {e.c} + {e.d} = {e.c + e.d}.</>,
  (e: LtEx) => <>The x terms go with the x terms, the y terms with the y terms: {e.a} + {e.c} = {e.a + e.c} x, and {e.b} + {e.d} = {e.b + e.d} y.</>,
  (e: LtEx) => <>{e.a} times {e.b} x is {e.b} x, {e.a} times over: {e.a} · {e.b} = {e.a * e.b}, so {e.a * e.b} x.</>,
  (e: LtEx) => <>Multiply the numbers, {e.a} · {e.b} = {e.a * e.b}, and the letters: x times x is x squared.</>,
  (e: LtEx) => <>{e.a} times everything in the bracket: {e.a} times x, and {e.a} times {e.b}, which is {e.a * e.b}.</>,
];
export function makeLtQ(kind: LtKind, r: Rng = freshRng(), lv = 1): ProbQ {
  if (kind === 'like') {
    const a = r.int(2, 9); let b = r.int(2, 9); if (b === a) b = a === 9 ? 8 : a + 1;
    const right = co(b, 'x'), t = co(a, 'x');
    return { kind, ask: <><Hl>Which term is like <M s={t} />?</Hl></>, pic: <span className="text-[2.4rem]"><M s={t} /></span>, ...choice(r, right, [co(a, 'x²'), co(a, 'y'), `${a}`, co(b, 'y')]),
      steps: [{ text: <>Like terms have the same letter, with the same power. <M s={right} /> has an x, just like <M s={t} />: <Ok>{right}</Ok>. <M s={co(a, 'x²')} /> has x squared, and <M s={co(a, 'y')} /> has y.</>, pic: <LtPic e={{ k: 0, a, b, c: 0, d: 0 }} open />, work: [{ l: <M s={`${t} and ${right}`} />, big: true, at: 'just' }] }] };
  }
  if (kind === 'value') {
    const k = r.pick([0, 2, 6]), e = makeLtE(r, k, lv), x = r.int(1, lv >= 2 ? 6 : 4), T = ltText(e), v = ltAt(e, x);
    return { kind, ask: <><M s={T.q} />. <Hl>What is it when x = {x}?</Hl></>, pic: <LtPic e={e} q />, ans: { t: 'num', v: v.av }, answer: `${v.av}`,
      steps: [{ text: <>First put the like terms together: <M s={T.ans} />. Then put {x} in place of x: <Ok>{v.av}</Ok>.</>, pic: <LtPic e={e} open />, work: [{ l: <M s={`${T.q} = ${T.ans}`} />, at: 'together' }, { s: `${v.ans} = [${v.av}]`, big: true, at: 'place' }] }] };
  }
  const e = makeLtE(r, LT_K[kind] ?? 0, lv), T = ltText(e);
  return { kind, ask: <><M s={T.q} />. <Hl>{e.k === 6 ? 'Open the bracket.' : 'Write it shorter.'}</Hl></>, pic: <LtPic e={e} q />, ...choice(r, T.ans, ltWrong(e)),
    steps: [{ text: <>{LT_WHY[e.k](e)} So <Ok><M s={T.ans} /></Ok>.</>, pic: <LtPic e={e} open />, work: [{ l: <M s={T.q} /> }, { l: <M s={`= ${T.mid}`} />, at: 'So' }, { l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] }] };
}
export const LT_LEVELS: { id: string; label: string; color: string; kinds: LtKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['like', 'add', 'take'], lv: 0, what: 'like terms, adding, taking away' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['add', 'take', 'mix', 'two'], lv: 1, what: 'x terms and numbers, two letters' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['mix', 'two', 'times', 'xx', 'brk'], lv: 2, what: 'times, x times x, brackets' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['two', 'xx', 'brk', 'value'], lv: 3, what: 'brackets and the value at x' },
];

// ════════════════════ Short formulas ════════════════════
export type FmKind = 'sqp' | 'sqm' | 'diff' | 'pq' | 'mid' | 'value' | 'rule';
const cx = (n: number) => (n === 1 ? 'x' : `${n}x`);
const FM_K: Partial<Record<FmKind, number>> = { sqp: 0, sqm: 1, diff: 2, pq: 3 };
export function makeFmE(r: Rng, k: number, lv = 1): FmEx {
  const hi = lv >= 2 ? 9 : 5;
  if (k === 3) { const p = r.int(1, hi); let q = r.int(1, hi); if (q === p) q = p === hi ? p - 1 : p + 1; return { k, p, q }; }
  return { k, p: r.int(k === 0 ? 1 : 2, hi), q: 0 };
}
const fmWrong = (e: FmEx): string[] => {
  const b = e.p, q = e.q;
  if (e.k === 0) return [`x² + ${b * b}`, `x² + ${cx(b)} + ${b * b}`, `x² + ${cx(2 * b)} + ${2 * b}`, `x² + ${cx(2 * b)} + ${b * b + 1}`];
  if (e.k === 1) return [`x² − ${b * b}`, `x² + ${cx(2 * b)} + ${b * b}`, `x² − ${cx(2 * b)} − ${b * b}`, `x² − ${cx(b)} + ${b * b}`];
  if (e.k === 2) return [`x² + ${b * b}`, `x² − ${cx(2 * b)} + ${b * b}`, `x² − ${2 * b}`, `x² − ${cx(2 * b)} − ${b * b}`];
  return [`x² + ${cx(b * q)} + ${b + q}`, `x² + ${b * q}`, `x² + ${cx(b + q)} + ${b + q}`, `x² + ${cx(b + q + 1)} + ${b * q}`];
};
const FM_WHY = [
  (b: number) => <>The square of x, then twice x times {b}, then the square of {b}: x², {2 * b} x, {b * b}.</>,
  (b: number) => <>The square of x, minus twice x times {b}, plus the square of {b}: the last one is plus, a minus times a minus.</>,
  (b: number) => <>The middle terms cancel: minus {b} x and plus {b} x make 0. Only x² minus {b * b} is left.</>,
  (b: number, q = 0) => <>x times x, then {b} + {q} = {b + q} x in the middle, and {b} · {q} = {b * q} at the end.</>,
];
const FM_RULES: [string, string[]][] = [
  ['(a + b)² = a² + 2ab + b²', ['(a + b)² = a² + b²', '(a + b)² = a² + ab + b²', '(a + b)² = 2a + 2b']],
  ['(a − b)² = a² − 2ab + b²', ['(a − b)² = a² − b²', '(a − b)² = a² − 2ab − b²', '(a − b)² = a² + b²']],
  ['(a − b)(a + b) = a² − b²', ['(a − b)(a + b) = a² + b²', '(a − b)(a + b) = (a − b)²', '(a − b)(a + b) = a² − 2ab + b²']],
];
export function makeFmQ(kind: FmKind, r: Rng = freshRng(), lv = 1): ProbQ {
  if (kind === 'rule') {
    const [right, wrong] = r.pick(FM_RULES), e: FmEx = { k: FM_RULES.findIndex(f => f[0] === right), p: 3, q: 0 };
    return { kind, ask: <><Hl>Which formula is right?</Hl></>, pic: <FmPic e={e} q />, ...choice(r, right, wrong),
      steps: [{ text: <>The squares on the picture say it: <Ok><M s={right} /></Ok>. Check it with numbers, for a = 5 and b = 3.</>, pic: <FmPic e={e} open />, work: [{ l: <M s={right} />, big: true, at: 'say' }] }] };
  }
  if (kind === 'mid') {
    const e = makeFmE(r, r.int(0, 1), lv), b = e.p, sg = e.k === 0 ? '+' : '−';
    return { kind, ask: <><M s={`(x ${sg} ${b})² = x² ${sg} ? · x + ${b * b}`} />. <Hl>What is the missing number?</Hl></>, pic: <FmPic e={e} q />, ans: { t: 'num', v: 2 * b }, answer: `${2 * b}`,
      steps: [{ text: <>The middle term is twice x times {b}. Two strips of {b} x on the picture: 2 · {b} = <Ok>{2 * b}</Ok>.</>, pic: <FmPic e={e} open />, work: [{ s: `2 · ${b} = [${2 * b}]`, big: true, at: 'Two' }, { l: <M s={fmText(e).ans} />, at: 'picture' }] }] };
  }
  if (kind === 'value') {
    const e = makeFmE(r, r.pick([0, 2, 3]), lv), x = r.int(2, lv >= 2 ? 6 : 4), T = fmText(e), b = e.p, q = e.q;
    const v = e.k === 0 ? (x + b) ** 2 : e.k === 2 ? x * x - b * b : (x + b) * (x + q), say = e.k === 0 ? `(${x} + ${b})² = ${x + b}² = [${v}]` : e.k === 2 ? `${x}² − ${b * b} = ${x * x} − ${b * b} = [${v}]` : `(${x} + ${b})(${x} + ${q}) = ${x + b} · ${x + q} = [${v}]`;
    if (v < 0) return makeFmQ('value', r, lv);
    return { kind, ask: <><M s={T.ans} />. <Hl>What is it when x = {x}?</Hl></>, pic: <FmPic e={e} q />, ans: { t: 'num', v }, answer: `${v}`,
      steps: [{ text: <>It is <M s={T.q} /> written long. The short way is quicker: put {x} in the bracket. It makes <Ok>{v}</Ok>.</>, pic: <FmPic e={e} open />, work: [{ l: <M s={`${T.ans} = ${T.q}`} />, at: 'long' }, { s: say, big: true, at: 'makes' }] }] };
  }
  const e = makeFmE(r, FM_K[kind] ?? 0, lv), T = fmText(e);
  return { kind, ask: <><M s={T.q} />. <Hl>Write it without brackets.</Hl></>, pic: <FmPic e={e} q />, ...choice(r, T.ans, fmWrong(e)),
    steps: [{ text: <>{FM_WHY[e.k](e.p, e.q)} So <Ok><M s={T.ans} /></Ok>.</>, pic: <FmPic e={e} open />, work: [{ l: <M s={T.rule} /> }, { l: <M s={`${T.q} = ${T.pieces}`} />, at: 'So' }, { l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] }] };
}
export const FM_LEVELS: { id: string; label: string; color: string; kinds: FmKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['sqp', 'rule', 'mid'], lv: 0, what: 'the square of a sum' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['sqp', 'sqm', 'diff', 'mid'], lv: 1, what: 'the three formulas' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['sqm', 'diff', 'pq', 'rule'], lv: 2, what: 'bigger numbers, (x + p)(x + q)' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['pq', 'diff', 'value', 'mid'], lv: 3, what: 'the value at x, quick' },
];

// ════════════════════ Factoring ════════════════════
export type FcKind = 'num' | 'xx' | 'two' | 'sq' | 'pq' | 'common' | 'pair';
const FC_K: Partial<Record<FcKind, number>> = { num: 0, xx: 1, two: 2, sq: 3, pq: 4 };
export function makeFcE(r: Rng, k: number, lv = 1): FcEx {
  const hi = lv >= 2 ? 9 : 5;
  if (k === 0) return { k, a: r.int(2, lv >= 2 ? 9 : 5), b: r.int(1, lv >= 2 ? 7 : 4), q: 0 };
  if (k === 4) { const p = r.int(1, hi); let q = r.int(2, hi + 1); if (q <= p) q = p + 1; return { k, a: 0, b: p, q }; }
  return { k, a: 0, b: r.int(k === 2 ? 2 : 1, hi), q: 0 };
}
const fcWrong = (e: FcEx): string[] => {
  const { a, b, q } = e;
  if (e.k === 0) return [`${a}(x + ${a * b})`, `x(${a} + ${a * b})`, `${b}(x + ${a})`, `${a}x(x + ${b})`, `${a}(x + ${b + 1})`];
  if (e.k === 1) return [`(x + ${b})²`, `x(x − ${b})`, `${b}x(x + 1)`, `(x + ${b})(x − ${b})`];
  if (e.k === 2) return [`(x − ${b})²`, `(x + ${b})²`, `(x − ${b * b})(x + ${b * b})`, `(x − ${b})(x + ${b * b})`];
  if (e.k === 3) return [`(x + ${2 * b})²`, `(x + ${b * b})²`, `(x − ${b})²`, `(x + ${b})(x − ${b})`];
  const other = pairsOf(b * q).filter(([u]) => u !== b).map(([u, v]) => `(x + ${u})(x + ${v})`);
  return [...other, `(x + ${b + q})(x + ${b * q})`, `(x − ${b})(x − ${q})`, `(x + ${b})(x + ${q + 1})`];
};
const FC_WHY = [
  (e: FcEx) => <>{e.a} goes into both: {e.a} x is {e.a} times x, and {e.a * e.b} is {e.a} times {e.b}. Take it out in front.</>,
  (e: FcEx) => <>x is in both: x squared is x times x, and {e.b} x is {e.b} times x. Take x out.</>,
  (e: FcEx) => <>{e.b * e.b} is {e.b} squared: a square minus a square is the difference times the sum.</>,
  (e: FcEx) => <>x squared, {e.b} squared, and twice x times {e.b} in the middle: it is a perfect square.</>,
  (e: FcEx) => <>Two numbers, added {e.b + e.q}, multiplied {e.b * e.q}: they are {e.b} and {e.q}.</>,
];
export function makeFcQ(kind: FcKind, r: Rng = freshRng(), lv = 1): ProbQ {
  if (kind === 'common') {
    const e = makeFcE(r, 0, lv), T = fcText(e);
    return { kind, ask: <><M s={T.q} />. <Hl>What is the biggest number that goes into both terms?</Hl></>, pic: <FcPic e={e} q />, ans: { t: 'num', v: e.a }, answer: `${e.a}`,
      steps: [{ text: <>{e.a} goes into {e.a} x and into {e.a * e.b}, and nothing bigger goes into both: <Ok>{e.a}</Ok>. So <M s={`${T.q} = ${T.ans}`} />.</>, pic: <FcPic e={e} open />, work: [{ l: <M s={T.mid} />, at: 'goes' }, { l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] }] };
  }
  if (kind === 'pair') {
    const e = makeFcE(r, 4, lv), s = e.b + e.q, m = e.b * e.q, right = `${e.b} and ${e.q}`;
    const wrong = [...pairsOf(m).filter(([u]) => u !== e.b).map(([u, v]) => `${u} and ${v}`), `${e.b + 1} and ${e.q - 1}`, `${s} and ${m}`, `${e.b} and ${e.q + 1}`];
    return { kind, ask: <><M s={fcText(e).q} />. <Hl>Which two numbers add up to {s} and multiply to {m}?</Hl></>, pic: <FcPic e={e} q />, ...choice(r, right, wrong),
      steps: [{ text: <>Try the pairs that multiply to {m}. Only {e.b} and {e.q} add up to {s}: <Ok>{right}</Ok>. So <M s={fcText(e).ans} />.</>, pic: <FcPic e={e} open />, work: [{ l: <M s={fcText(e).mid} />, big: true, at: 'Only' }, { l: <M s={`= ${fcText(e).ans}`} />, at: 'So' }] }] };
  }
  const e = makeFcE(r, FC_K[kind] ?? 0, lv), T = fcText(e);
  return { kind, ask: <><M s={T.q} />. <Hl>Write it as a product.</Hl></>, pic: <FcPic e={e} q />, ...choice(r, T.ans, fcWrong(e)),
    steps: [{ text: <>{FC_WHY[e.k](e)} So <Ok><M s={T.ans} /></Ok>.</>, pic: <FcPic e={e} open />, work: [{ l: <M s={T.rule} /> }, { l: <M s={`${T.q} = ${T.mid}`} />, at: 'So' }, { l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] }] };
}
export const FC_LEVELS: { id: string; label: string; color: string; kinds: FcKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['common', 'num', 'xx'], lv: 0, what: 'the common factor' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['num', 'xx', 'two', 'sq'], lv: 1, what: 'two squares, a perfect square' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['two', 'sq', 'pair', 'pq'], lv: 2, what: 'the two numbers' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['pq', 'sq', 'two', 'num'], lv: 3, what: 'all of them, bigger numbers' },
];

// ════════════════════ Algebraic fractions ════════════════════
export type AfKind = 'simp' | 'cf' | 'add' | 'add2' | 'mul' | 'div' | 'zero' | 'value';
const AF_K: Partial<Record<AfKind, number>> = { simp: 0, cf: 1, add: 2, add2: 3, mul: 4, div: 5 };
const fr = (t: string, b: string) => `${/\s/.test(t) ? `(${t})` : t}/${/\s/.test(b) ? `(${b})` : b}`;
const segStr = (s: Seg[]) => s.map(g => (typeof g === 'string' ? g : fr(g[0], g[1]))).join(' ');
export function makeAfE(r: Rng, k: number, lv = 1): AfEx {
  const hi = lv >= 2 ? 9 : 6;
  if (k === 0 || k === 4) return { k, a: 0, b: r.int(2, hi), c: 0 };
  if (k === 1) { for (;;) { const a = r.pick([2, 3, 4, 5, 7]), c = r.pick([2, 3, 4, 5, 7]); if (a !== c && gcd(a, c) === 1) return { k, a, b: r.int(1, hi - 1), c }; } }
  if (k === 2) return { k, a: r.int(1, hi), b: r.int(1, hi), c: 0 };
  if (k === 3) { for (;;) { const c = r.int(2, lv >= 2 ? 5 : 4), b = r.int(1, hi - 1); if (gcd(b, c) === 1) return { k, a: r.int(1, hi - 1), b, c }; } }
  for (;;) { const a = r.int(2, hi + 1), b = r.int(2, hi + 1); if (a !== b && gcd(a, b) === 1) return { k, a, b, c: 0 }; }
}
const afWrong = (e: AfEx): string[] => {
  const { a, b, c } = e;
  switch (e.k) {
    case 0: return [`x − ${b}`, `x + ${b * b}`, `x² + ${b}`, fr('1', `x − ${b}`)];
    case 1: return [fr(`${c}`, `${a}`), fr(`${a + b}`, `${c + b}`), fr(`${a * b}`, `${c}`), fr(`${a}`, `${c * b}`)];
    case 2: return [fr(`${a + b}`, '2x'), fr(`${a * b}`, 'x'), fr(`${a + b}`, 'x²'), fr(`${a + b + 1}`, 'x')];
    case 3: return [fr(`${a + b}`, `${c}x`), fr(`${a + b}`, `${c + 1}x`), fr(`${a * c + b}`, `${c}x²`), fr(`${a + b}`, 'x')];
    case 4: return [fr(`x − ${b}`, 'x'), fr(`x + ${b}`, `x − ${b}`), `x + ${b}`, fr('1', 'x')];
    default: return [fr(`${b}x`, `${a}`), fr(`${a}`, `${b}x`), fr(`${a * b}`, 'x³'), fr(`${a}x²`, `${b}`)];
  }
};
const AF_WHY = [
  (e: AfEx) => <>The top is a difference of squares: (x − {e.b})(x + {e.b}). x − {e.b} is on top and on the bottom, so it goes.</>,
  (e: AfEx) => <>Take {e.a} out on top and {e.c} out on the bottom. x + {e.b} is on both, so it goes.</>,
  (e: AfEx) => <>The bottoms are the same, x. Add the tops: {e.a} + {e.b} = {e.a + e.b}. The bottom stays x.</>,
  (e: AfEx) => <>Make the bottoms the same: {e.a} over x is {e.a * e.c} over {e.c} x. Then add the tops: {e.a * e.c} + {e.b} = {e.a * e.c + e.b}.</>,
  (e: AfEx) => <>Top times top, bottom times bottom. x − {e.b} is on top and on the bottom, so it goes.</>,
  (e: AfEx) => <>To divide, turn the second fraction over: {e.a} over x, times x² over {e.b}. One x on the bottom goes with one x on top.</>,
];
export function makeAfQ(kind: AfKind, r: Rng = freshRng(), lv = 1): ProbQ {
  if (kind === 'zero') {
    const b = r.int(1, lv >= 2 ? 9 : 6), a = r.int(1, 9), right = b;
    return { kind, ask: <><AfSeg s={[[`x + ${a}`, `x − ${b}`]]} />. <Hl>For which x does it make no sense?</Hl></>, pic: <span className="text-[2rem]"><AfSeg s={[[`x + ${a}`, `x − ${b}`]]} /></span>, ans: { t: 'num', v: right }, answer: `${right}`,
      steps: [{ text: <>We can never divide by 0. The bottom, x − {b}, is 0 when x = <Ok>{b}</Ok>. So x can be any number but {b}.</>, pic: <span className="text-[2rem]"><AfSeg s={[[`x + ${a}`, `x − ${b}`]]} /></span>, work: [{ l: <M s={`x − ${b} = 0`} />, at: 'bottom' }, { s: `x = [${b}]`, big: true, at: 'when' }] }] };
  }
  if (kind === 'value') {
    const x = r.int(2, 6), m = r.int(1, lv >= 2 ? 6 : 4), a = r.int(1, x * m - 1), e: AfEx = { k: 2, a, b: x * m - a, c: 0 };
    return { kind, ask: <><AfSeg s={afText(e).q} />. <Hl>What is it when x = {x}?</Hl></>, pic: <AfPic e={e} q />, ans: { t: 'num', v: m }, answer: `${m}`,
      steps: [{ text: <>Add first: {e.a} + {e.b} = {x * m}, over x. Then put {x} in place of x: {x * m} ÷ {x} = <Ok>{m}</Ok>.</>, pic: <AfPic e={e} open />, work: [{ l: <AfSeg s={[...afText(e).q, '=', ...afText(e).ans]} />, at: 'Add' }, { s: `${x * m} ÷ ${x} = [${m}]`, big: true, at: 'place' }] }] };
  }
  const e = makeAfE(r, AF_K[kind] ?? 0, lv), T = afText(e), right = segStr(T.ans);
  return { kind, ask: <><AfSeg s={T.q} />. <Hl>{e.k <= 1 ? 'Simplify it.' : 'Work it out, as simple as it gets.'}</Hl></>, pic: <span className="text-[2rem]"><AfSeg s={T.q} /></span>, ...choice(r, right, afWrong(e)),
    steps: [{ text: <>{AF_WHY[e.k](e)} So <Ok><AfSeg s={T.ans} /></Ok>.</>, pic: <AfPic e={e} open />, work: [{ l: <AfSeg s={T.q} /> }, ...T.steps.map(s => ({ k: s.k, l: <AfSeg s={['=', ...s.s]} />, at: 'So' })), { l: <AfSeg s={['=', ...T.ans]} />, big: true, at: 'So' }] }] };
}
export const AF_LEVELS: { id: string; label: string; color: string; kinds: AfKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['zero', 'add', 'simp'], lv: 0, what: 'no 0 on the bottom, the same bottom' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['simp', 'cf', 'add', 'value'], lv: 1, what: 'simplifying' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['add2', 'mul', 'div', 'cf'], lv: 2, what: 'other bottoms, times, divided by' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['add2', 'div', 'mul', 'simp', 'zero'], lv: 3, what: 'all of them' },
];

// ════════════════════ Quadratic equations ════════════════════
export type QdKind = 'sq' | 'two' | 'both' | 'formula' | 'square' | 'delta' | 'count' | 'check';
const QD_K: Partial<Record<QdKind, number>> = { sq: 0, two: 1, both: 2, formula: 3, square: 4 };
const pv = (v: number) => (v < 0 ? `(${fv(v)})` : `${v}`);
const or2 = (u: number, v: number) => `x = ${fv(u)} or x = ${fv(v)}`;
const qdWrong = (e: QdEx): string[] => {
  const r = e.roots, p = e.p;
  if (e.k === 0) return [`x = ${p}`, or2(p * p, -p * p), or2(p + 1, -p - 1), `x = ${-e.c}`];
  if (e.k === 1) return [or2(-r[0], -r[1]), or2(-e.b, e.c), or2(r[0] + 1, r[1] + 1), `x = ${fv(r[1])}`];
  if (e.k === 2) return [`x = ${fv(p)}`, or2(0, -p), `x = 0`, or2(1, p)];
  if (e.k === 3) { const D = e.b * e.b - 4 * e.a * e.c, s = Math.sqrt(D); return [or2(-r[1], -r[0]), or2(-e.b + s, -e.b - s), or2((-e.b + s) / e.a, (-e.b - s) / e.a), or2(r[1], -r[0])]; }
  return [or2(p, -p), `x = ${fv(-p)}`, 'no answer', `x = ${fv(p * p)}`];
};
const qdRight = (e: QdEx) => (e.k === 0 ? or2(e.p, -e.p) : e.k === 4 ? `x = ${fv(e.p)}` : e.k === 3 ? or2(e.roots[1], e.roots[0]) : or2(e.roots[0], e.roots[1]));
const QD_WHY = [
  (e: QdEx) => <>{e.p} times {e.p} is {-e.c}, and minus {e.p} times minus {e.p} is {-e.c} too. Two answers.</>,
  (e: QdEx) => <>As a product: ({xm(e.roots[0])})({xm(e.roots[1])}) = 0. A product is 0 only when a factor is 0.</>,
  (e: QdEx) => <>Take x out: x({xm(e.p)}) = 0. Either x is 0, or the bracket is.</>,
  (e: QdEx) => { const D = e.b * e.b - 4 * e.a * e.c; return <>Δ = b² − 4ac = {D}, and its square root is {Math.sqrt(D)}. Then x = (−b ± √Δ) / 2a.</>; },
  (e: QdEx) => <>It is a square: ({xm(e.p)})² = 0. Only one number makes it 0.</>,
];
export function makeQdQ(kind: QdKind, r: Rng = freshRng(), _lv = 1): ProbQ {
  if (kind === 'delta') {
    const e = makeQd(r, 3), D = e.b * e.b - 4 * e.a * e.c;
    return { kind, ask: <><M s={eqText(e.a, e.b, e.c)} />. <Hl>What is Δ = b² − 4ac?</Hl></>, pic: <QdPic e={e} q />, ans: { t: 'num', v: D }, answer: `${D}`,
      steps: [{ text: <>a = {e.a}, b = {fv(e.b)}, c = {fv(e.c)}. b squared is {e.b * e.b}, and 4ac is {fv(4 * e.a * e.c)}. Δ = <Ok>{D}</Ok>.</>, pic: <QdPic e={e} open />, work: [{ l: <M s={`a = ${e.a},  b = ${fv(e.b)},  c = ${fv(e.c)}`} />, at: 'b' }, { s: `Δ = ${e.b * e.b} − ${4 * e.a * e.c < 0 ? `(${fv(4 * e.a * e.c)})` : 4 * e.a * e.c} = [${D}]`, big: true, at: 'Δ' }] }] };
  }
  if (kind === 'count') {
    const w = r.int(0, 2), base = makeQd(r, w === 0 ? 1 : 4), e: QdEx = w === 2 ? { ...base, c: base.c + base.up, roots: [] } : base, D = e.b * e.b - 4 * e.a * e.c;
    const right = D > 0 ? 'Two' : D === 0 ? 'One' : 'None';
    return { kind, ask: <><M s={eqText(e.a, e.b, e.c)} />. <Hl>How many answers does it have?</Hl></>, pic: <M s={eqText(e.a, e.b, e.c)} />, ans: { t: 'choice', v: right, opts: ['Two', 'One', 'None'] }, answer: right,
      steps: [{ text: <>Δ = b² − 4ac = {D}. {D > 0 ? <>More than 0: the curve crosses the axis twice</> : D === 0 ? <>Exactly 0: the curve just touches the axis</> : <>Less than 0: the curve never meets the axis</>}. <Ok>{right}</Ok>.</>, pic: w === 0 ? <QdPic e={e} open /> : <QdPic e={base} keys={w === 1 ? ['g', 'r'] : ['g', 'r', 'u']} open />, work: [{ s: `Δ = ${e.b * e.b} − ${4 * e.c} = [${D}]`, big: true, at: 'Δ' }] }] };
  }
  if (kind === 'check') {
    const e = makeQd(r, 1), yes = r.int(0, 1) === 1, v = yes ? r.pick(e.roots) : r.pick([e.roots[0] - 1, e.roots[1] + 1, -e.roots[0]].filter(t => !e.roots.includes(t))), L = fAt(e, v);
    return { kind, ask: <><M s={eqText(1, e.b, e.c)} />. <Hl>Is x = {fv(v)} an answer?</Hl></>, pic: <QdPic e={e} q />, ans: { t: 'choice', v: L === 0 ? 'Yes' : 'No', opts: YN }, answer: L === 0 ? 'Yes' : 'No',
      steps: [{ text: <>Put {fv(v)} in place of x: the left side is {fv(L)}. {L === 0 ? <>It is 0: <Ok>yes</Ok></> : <>It is not 0: <Ok>no</Ok></>}.</>, pic: <QdPic e={e} x={v} open />, work: [{ l: <M s={`x = ${fv(v)}`} />, at: 'Put' }, { s: `${pv(v)}² ${e.b < 0 ? '−' : '+'} ${Math.abs(e.b)} · ${pv(v)} ${e.c < 0 ? '−' : '+'} ${Math.abs(e.c)} = [${fv(L)}]`, big: true, at: 'left' }] }] };
  }
  const e = makeQd(r, QD_K[kind] ?? 0), T = qdText(e), right = qdRight(e);
  return { kind, ask: <><M s={T.q} />. <Hl>Solve it.</Hl></>, pic: <QdPic e={e} q />, ...choice(r, right, qdWrong(e)),
    steps: [{ text: <>{QD_WHY[e.k](e)} So <Ok>{right}</Ok>{e.k === 4 ? ', only one' : ''}.</>, pic: <QdPic e={e} open />, work: [{ l: <M s={T.q} /> }, ...T.steps.map(s => ({ k: s.k, l: <M s={s.s} />, at: 'So' })), { l: <M s={right} />, big: true, at: 'So' }] }] };
}
export const QD_LEVELS: { id: string; label: string; color: string; kinds: QdKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['sq', 'check', 'both'], lv: 0, what: 'x² = c, is it an answer' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['both', 'two', 'sq', 'check'], lv: 1, what: 'a product is 0' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['two', 'delta', 'formula', 'count'], lv: 2, what: 'Δ and the formula' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['formula', 'count', 'square', 'two'], lv: 3, what: 'one or none, the formula' },
];

// ════════════════════ Square roots ════════════════════
export type RdKind = 'sq' | 'between' | 'out' | 'in' | 'cmp' | 'like' | 'mixlike' | 'mul' | 'div' | 'rat' | 'conj';
const RD_K: Record<RdKind, number> = { sq: 0, between: 0, out: 1, in: 1, cmp: 2, like: 3, mixlike: 3, mul: 4, div: 4, rat: 5, conj: 6 };
/** the board's picture; `q`: a question's — the shape and its measures, nothing cut or counted yet; a lesson's page does only its own
 *  `keys`, what the pages before it did (`done`) already there */
export const RdPic = ({ e, open, q, keys, done = [] }: { e: RdEx; open?: boolean; q?: boolean; keys?: string[]; done?: string[] }) => <Grow keys={q && e.k > 0 ? [] : keys ?? rdKeys(e)} open={open} q={q} h={e.k === 3 ? (q ? 130 : 170) : e.k <= 1 ? (q ? 200 : 250) : e.k >= 5 ? 150 : 210}>{(p, w, h) => <RdFig e={e} p={{ ...Object.fromEntries(done.map(k => [k, 1])), ...(q ? { q: 1 } : {}), ...p }} w={w} h={h} />}</Grow>;
const rt = (n: number, b: number) => (n === 1 ? `√${b}` : `${n}√${b}`);
export const makeRdE = (r: Rng, kind: RdKind, lv = 1): RdEx => { const e = makeRd(r, RD_K[kind], kind === 'mixlike' || kind === 'div' ? 1 : 0, lv); return kind === 'sq' ? { ...e, b: e.a * e.a } : e; };
const Big = ({ s }: { s: RSeg[] }) => <span className="inline-block px-[1.3em] py-[0.6em] text-[2.2rem]"><RdSeg s={s} /></span>;
export function makeRdQ(kind: RdKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const e = makeRdE(r, kind, lv), { a, b, c, d } = e, T = rdText(e), q = T.q, open = <RdPic e={e} open />;
  const work = (...x: string[]) => [{ l: <RdSeg s={q} /> }, ...T.steps.map((s, i) => ({ l: <RdSeg s={['=', ...s.s]} />, at: x[i] })), { l: <RdSeg s={['=', ...T.ans]} />, big: true, at: x[x.length - 1] }];
  switch (kind) {
    case 'sq': return { kind, ask: <><M s={`√${b}`} />. <Hl>How much is it?</Hl></>, pic: <RdPic e={e} q />, ans: { t: 'num', v: a }, answer: `${a}`,
      steps: [{ text: <>Make a square of {b} tiles: {a} rows of {a}. Its side is the square root: <Ok>{a}</Ok>.</>, pic: open, work: [{ s: `${a} · ${a} = ${b}`, at: 'rows' }, { l: <M s={`√${b} = ${a}`} />, big: true, at: 'side' }] }] };
    case 'between': return { kind, ask: <><M s={`√${b}`} />. <Hl>Between which two whole numbers is it?</Hl></>, pic: <Big s={[`√${b}`]} />, ...choice(r, `${a} and ${a + 1}`, [`${a - 1} and ${a}`, `${a + 1} and ${a + 2}`, `${b - 1} and ${b + 1}`]),
      steps: [{ text: <>{b} tiles are more than {a} times {a}, that is {a * a}, and less than {a + 1} times {a + 1}, that is {(a + 1) ** 2}. So the side is between <Ok>{a} and {a + 1}</Ok>.</>, pic: open, work: [{ s: `${a * a} < ${b} < ${(a + 1) ** 2}`, at: 'less' }, { l: <M s={`${a} < √${b} < ${a + 1}`} />, big: true, at: 'between' }] }] };
    case 'out': return { kind, ask: <><RdSeg s={q} />. <Hl>Take a number out of the root.</Hl></>, pic: <RdPic e={e} q />, ...choice(r, rt(a, b), [rt(b, a), rt(a * a, b), rt(a + 1, b), `√${a * b}`, rt(a, b + 1)]),
      steps: [{ text: <>{a * a * b} is {a * a} times {b}, and {a * a} is a square number: the root of {a * a} is {a}. It comes out in front. So <Ok><M s={rt(a, b)} /></Ok>.</>, pic: open, work: work('times', 'square', 'So') }] };
    case 'in': return { kind, ask: <><M s={`${rt(a, b)} = √(?)`} />. <Hl>What number goes under the root?</Hl></>, pic: <Big s={[rt(a, b)]} />, ans: { t: 'num', v: a * a * b }, answer: `${a * a * b}`,
      steps: [{ text: <>{a} goes in as {a} squared, {a * a}. There it is multiplied: {a * a} times {b} is <Ok>{a * a * b}</Ok>.</>, pic: open, work: [{ l: <M s={`${rt(a, b)} = √(${a}² · ${b})`} />, at: 'squared' }, { l: <M s={`= √${a * a * b}`} />, big: true, at: 'times' }] }] };
    case 'cmp': {
      const A = a * a * b, C = c * c * d, x = rt(a, b), y = rt(c, d), v = A > C ? x : y;
      return { kind, ask: <><M s={x} /> or <M s={y} />. <Hl>Which one is bigger?</Hl></>, pic: <Big s={[`${x} ? ${y}`]} />, ans: { t: 'choice', v, opts: [x, y, 'The same'] }, answer: v,
        steps: [{ text: <>Put the numbers in front under the roots: {a * a} times {b} is {A}, and {c * c} times {d} is {C}. {Math.max(A, C)} is more, so <Ok><M s={v} /></Ok> is bigger.</>, pic: open, work: [{ l: <M s={`${x} = √${A}`} />, at: 'times' }, { l: <M s={`${y} = √${C}`} />, at: 'and' }, { l: <RdSeg s={T.full} />, big: true, at: 'so' }] }] };
    }
    case 'like': case 'mixlike': return { kind, ask: <><RdSeg s={q} />. <Hl>Put them together.</Hl></>, pic: <RdPic e={e} q />, ...choice(r, rt(a + c, b), kind === 'like' ? [rt(a + c, 2 * b), rt(a * c, b), `${(a + c) * b}`, `√${(a + c) * b}`, rt(a + c + 1, b)] : [`√${a * a * b + c * c * b}`, rt(a * a + c * c, b), rt(a + c, 2 * b), rt(a * c, b), rt(a + c + 1, b)]),
      steps: [{ text: <>{kind === 'mixlike' ? <>Take the squares out first: <M s={rt(a, b)} /> and <M s={rt(c, b)} />. </> : null}The same root, so count them: {a} + {c} = {a + c}. The root stays as it is. So <Ok><M s={rt(a + c, b)} /></Ok>.</>, pic: open, work: kind === 'mixlike' ? work('first', 'count', 'So') : work('count', 'So') }] };
    case 'mul': { const n = a * b * c, P = a * a * b * c * c * b; return { kind, ask: <><RdSeg s={q} />. <Hl>How much is it?</Hl></>, pic: <RdPic e={e} q />, ans: { t: 'num', v: n }, answer: `${n}`,
      steps: [{ text: <>Put both under one root: {a * a * b} times {c * c * b} is {P}. It is {n} squared, so the root is <Ok>{n}</Ok>.</>, pic: open, work: work('one', 'is', 'so') }] }; }
    case 'div': return { kind, ask: <><RdSeg s={q} />. <Hl>How much is it?</Hl></>, pic: <RdPic e={e} q />, ans: { t: 'num', v: a }, answer: `${a}`,
      steps: [{ text: <>Put both under one root: {a * a * b} divided by {b} is {a * a}. Its root is <Ok>{a}</Ok>: the short one fits {a} times.</>, pic: open, work: work('one', 'is', 'root') }] };
    case 'rat': return { kind, ask: <><RdSeg s={q} />. <Hl>Write it with no root on the bottom.</Hl></>, pic: <Big s={q} />, ...choice(r, rt(a, b), [rt(a * b, b), `${a}`, rt(b, a), `√${a}`, rt(a + 1, b)]),
      steps: [{ text: <>Multiply the top and the bottom by <M s={`√${b}`} />. On the bottom it makes {b}, a plain number. Then {a * b} divided by {b} is {a}. So <Ok><M s={rt(a, b)} /></Ok>.</>, pic: open, work: work('top', 'makes', 'So') }] };
    default: { const m = a - 1, o = (t: string) => (m === 1 ? t : `(${t})/${m}`); return { kind, ask: <><RdSeg s={q} />. <Hl>Write it with no root on the bottom.</Hl></>, pic: <Big s={q} />, ...choice(r, o(`√${a} + 1`), [o(`√${a} − 1`), `√${a} + 1`, `1/${m}`, `√${a} − 1`]),
      steps: [{ text: <>Multiply the top and the bottom by the other half, <M s={`√${a} + 1`} />. On the bottom it is a difference of squares: {a} minus 1 is {m}. So <Ok>{<RdSeg s={T.ans} />}</Ok>.</>, pic: open, work: work('half', 'difference', 'So') }] }; }
  }
}
export const RD_LEVELS: { id: string; label: string; color: string; kinds: RdKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['sq', 'between', 'like'], lv: 0, what: 'the root of a square, like roots' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['out', 'in', 'like', 'cmp'], lv: 1, what: 'taking out, putting in' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['mixlike', 'mul', 'div', 'rat'], lv: 2, what: 'times, divided by, no root on the bottom' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['mixlike', 'rat', 'conj', 'cmp', 'div'], lv: 3, what: 'the other half, bigger numbers' },
];

/** the makers of the six, by subject, and by a lesson's id (lt1 → Like terms) */
type AnyMaker = (kind: never, r: Rng, lv: number) => ProbQ;
export const G8_MAKE: Record<string, AnyMaker> = { liketerms: makeLtQ, formulas: makeFmQ, factoring: makeFcQ, algfrac: makeAfQ, quadratic: makeQdQ, radicals: makeRdQ };
export const G8_LEVELS: Record<string, { id: string; label: string; color: string; kinds: readonly string[]; lv: number; what: string }[]> = { liketerms: LT_LEVELS, formulas: FM_LEVELS, factoring: FC_LEVELS, algfrac: AF_LEVELS, quadratic: QD_LEVELS, radicals: RD_LEVELS };
const BY_ID: Record<string, string> = { lt: 'liketerms', fm: 'formulas', fc: 'factoring', af: 'algfrac', qd: 'quadratic', rd: 'radicals' };
export const g8MakeById = (id: string): AnyMaker | undefined => G8_MAKE[BY_ID[id.slice(0, 2)]];
