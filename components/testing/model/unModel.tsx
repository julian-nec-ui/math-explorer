"use client";

// (it. 1029) Union & intersection's questions (grade 8) for Show me, Try it and the test (`make = makeUn`): is a number in both,
// in one of them; what two intervals share; both together; touching, apart, without an end; whole numbers; and / or; stories
import { useContext, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { runClock } from '../../math/timing';
import { CountCtx } from '../lessons/lessonCount';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { has, ivText, num, wholes, type Iv } from '../../operations/grade8/ivGeo';
import { A_COL, B_COL, CAP_COL, CUP_COL, UnLine, capText, cupText, inter, isPt, oneOf, pairOf, relOf, spanOf, tryOf, union, viewUn } from '../../operations/grade8/unGeo';

export type UnKind = 'both' | 'either' | 'cap' | 'cup' | 'capIn' | 'cupIn' | 'capFar' | 'cupFar' | 'capRay' | 'cupRay' | 'count' | 'sign' | 'story';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#4ade80]/[0.2] shadow-[inset_0_-0.14em_0_rgba(74,222,128,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const nw = (t: ReactNode) => <span className="whitespace-nowrap">{t}</span>;
const soft = (c: string) => ({ color: `color-mix(in srgb, ${c} 72%, white)` });
/** "A ∩ B = [2, 4]", in the board's colours: a line of working */
export const UnName = ({ A, B, op }: { A: Iv; B: Iv; op: 0 | 1 }): ReactElement => <span className="whitespace-nowrap"><span style={soft(A_COL)}>A</span> <span style={soft(op ? CUP_COL : CAP_COL)}>{op ? '∪' : '∩'}</span> <span style={soft(B_COL)}>B</span> = <span style={soft(op ? CUP_COL : CAP_COL)}>{op ? cupText(union(A, B)) : capText(inter(A, B))}</span></span>;
export const AB = ({ n, v }: { n: 'A' | 'B'; v: Iv }): ReactElement => nw(<><span style={soft(n === 'A' ? A_COL : B_COL)}>{n}</span> = {ivText(v)}</>);

// the two on their line, as on the board, in the room the lesson gives it. `op`: what they share (0) or both together (1) shown;
// none: only the two. `open`: before the child's eyes (in a lesson; at once in a test, on paper) from `from` on (0.5: the two
// are there already); `x`: a number tried, `told`: its marks; `hide`: without the result's name
const W = 340, H = 300, seg = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a))), ez = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
export function UnFig({ A, B, op, x, told = false, open = false, from = 0, hide = false, w = 300 }: { A: Iv; B: Iv; op?: 0 | 1; x?: number; told?: boolean; open?: boolean; from?: number; hide?: boolean; w?: number }): ReactElement {
  const ctx = useContext(CountCtx), anim = open && !!ctx, [t, setT] = useState(anim ? from : 1);
  useEffect(() => {
    if (!anim) return;
    const run = runClock();
    let raf = 0;
    const step = () => { const q = Math.min(1, from + Math.max(0, run() - 500) / 5200); setT(q); if (q < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [anim, from]);
  const got = op === undefined ? 0 : ez(seg(t, 0.5, 0.78)), v = told ? seg(t, 0.92, 0.98) : 0;
  const p = { A: ez(seg(t, 0, 0.24)), B: ez(seg(t, 0.24, 0.48)), op: op ?? 0, cap: got, cup: op === 1 ? got : 0, kL: op === undefined ? 0 : seg(t, 0.72, 0.8), kR: op === undefined ? 0 : seg(t, 0.74, 0.82), chip: op === undefined ? 0 : seg(t, 0.78, 0.88), ...(x === undefined ? {} : { x: anim ? seg(t, 0.84, 0.94) : 1, vA: v, vB: v, vx: v >= 1 && op !== undefined ? 1 : 0 }) };
  return <span data-iv-fig className="inline-block" style={{ width: `min(100%, var(--pic-w, ${w}px))`, height: `var(--pic-h, ${Math.round((w * H) / W)}px)` }}><UnLine ex={{ ...viewUn(A, B), x: x ?? 0 }} p={p} w={W} h={H} hide={hide} /></span>;
}

// (four different answers: the right one, the other sign's, and the right one with its brackets changed)
const flips = (v: Iv): Iv[] => (v.a !== null && v.b !== null ? [{ ...v, li: !v.li }, { ...v, ri: !v.ri }, { ...v, li: !v.li, ri: !v.ri }] : v.a !== null ? [{ ...v, li: !v.li }] : v.b !== null ? [{ ...v, ri: !v.ri }] : []);
const optsOf = (r: Rng, A: Iv, B: Iv, op: 0 | 1): string[] => {
  const cap = inter(A, B), cup = union(A, B), right = op ? cupText(cup) : capText(cap), out = [right];
  const more = [op ? capText(cap) : cupText(cup), ...(!op && cap && !isPt(cap) ? flips(cap).map(ivText) : []), ...(op && cup.length === 1 ? flips(cup[0]).map(ivText) : []), ...(op && cup.length === 2 ? [ivText({ a: cup[0].a, b: cup[1].b, li: cup[0].li, ri: cup[1].ri })] : []), ...(isPt(cap) ? [`[${num(cap.pt - 1)}, ${num(cap.pt)}]`] : []), '∅', ivText(A), ivText(B)];
  for (const m of more) if (out.length < 4 && !out.includes(m)) out.push(m);
  return r.shuffle(out);
};
const YN = ['Yes', 'No'] as const, yn = (b: boolean) => (b ? 'yes' : 'no');
const TT: Partial<Record<UnKind, number[]>> = { capIn: [1], cupIn: [1], capFar: [2, 3], cupFar: [2, 3], capRay: [4], cupRay: [4] };

export function makeUn(kind: UnKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'both':
    case 'either': {
      const op = kind === 'either' ? 1 : 0, [A, B] = pairOf(r, r.pick([0, 0, 1]), lv), [l, h] = spanOf(A, B), q = r.int(0, 3);
      const x = q === 0 ? tryOf(A, B) : q === 1 ? oneOf(A, B) : q === 2 ? r.pick([A.a!, A.b!, B.a!, B.b!]) : r.int(l, h), a = has(A, x), b = has(B, x), ok = op ? a || b : a && b;
      return { kind, ask: <><AB n="A" v={A} /> and <AB n="B" v={B} />. <Hl>Is {num(x)} {op ? <>in {nw('A ∪ B')}: in A, or in B?</> : <>in {nw('A ∩ B')}: in both of them?</>}</Hl></>, pic: <UnFig A={A} B={B} x={x} />, ans: { t: 'choice', v: ok ? 'Yes' : 'No', opts: YN }, answer: ok ? 'Yes' : 'No',
        steps: [{ text: <>In A: {yn(a)}. In B: {yn(b)}. {op ? (ok ? (a && b ? 'It is in both, and one is enough' : 'One is enough') : 'It is in none of them') : ok ? 'It is in both' : 'It must be in both'}, so: <Ok>{ok ? 'Yes' : 'No'}</Ok>.</>, pic: <UnFig A={A} B={B} x={x} told op={op} open from={0.5} />, work: [{ k: 'In A', s: yn(a), at: 'A' }, { k: 'In B', s: yn(b), at: 'B' }, { k: op ? 'A or B' : 'A and B', s: `[${yn(ok)}]`, at: 'so' }] }] };
    }
    case 'cap':
    case 'capIn':
    case 'capFar':
    case 'capRay': {
      const [A, B] = pairOf(r, r.pick(TT[kind] ?? [0]), lv), cap = inter(A, B), T = capText(cap);
      const why = !cap ? (relOf(A, B) === 2 ? <>They touch, but the number where they meet is not in both</> : <>There is a gap between them: they share nothing</>) : isPt(cap) ? <>They share only the number {num(cap.pt)}: it is in both</> : <>The part they share goes {cap.a === null ? <>up to {num(cap.b!)}</> : cap.b === null ? <>from {num(cap.a)} on</> : <>from {num(cap.a)} to {num(cap.b)}</>}, and an end is in only if it is in both</>;
      return { kind, ask: <><AB n="A" v={A} /> and <AB n="B" v={B} />. <Hl>What do they share: {nw('A ∩ B')}?</Hl></>, pic: <UnFig A={A} B={B} />, ans: { t: 'choice', v: T, opts: optsOf(r, A, B, 0) }, answer: T,
        steps: [{ text: <>{why}. So {nw('A ∩ B')} = <Ok>{nw(T)}</Ok>.</>, pic: <UnFig A={A} B={B} op={0} open from={0.5} />, work: [{ l: <UnName A={A} B={B} op={0} />, big: true, at: 'So' }] }] };
    }
    case 'cup':
    case 'cupIn':
    case 'cupFar':
    case 'cupRay': {
      const [A, B] = pairOf(r, r.pick(TT[kind] ?? [0]), lv), cup = union(A, B), T = cupText(cup);
      const why = cup.length > 1 ? <>There is {relOf(A, B) === 2 ? 'a hole' : 'a gap'} between them, so it stays in two pieces</> : T === 'ℝ' ? <>Together they cover the whole line</> : <>Together they make one piece, {cup[0].a === null ? <>up to {num(cup[0].b!)}</> : cup[0].b === null ? <>from {num(cup[0].a)} on</> : <>from {num(cup[0].a)} to {num(cup[0].b)}</>}</>;
      return { kind, ask: <><AB n="A" v={A} /> and <AB n="B" v={B} />. <Hl>What do they make together: {nw('A ∪ B')}?</Hl></>, pic: <UnFig A={A} B={B} />, ans: { t: 'choice', v: T, opts: optsOf(r, A, B, 1) }, answer: T,
        steps: [{ text: <>{why}. So {nw('A ∪ B')} = <Ok>{nw(T)}</Ok>.</>, pic: <UnFig A={A} B={B} op={1} open from={0.5} />, work: [{ l: <UnName A={A} B={B} op={1} />, big: true, at: 'So' }] }] };
    }
    case 'count': {
      let A: Iv, B: Iv, L: number[];
      do { [A, B] = pairOf(r, r.pick([0, 1]), lv); const c = inter(A, B); L = c && !isPt(c) ? wholes(c) : []; } while (!L.length);
      return { kind, ask: <><AB n="A" v={A} /> and <AB n="B" v={B} />. <Hl>How many whole numbers do they share?</Hl></>, pic: <UnFig A={A} B={B} />, ans: { t: 'num', v: L.length }, answer: String(L.length),
        steps: [{ text: <>First what they share: {nw(<>A ∩ B = {capText(inter(A, B))}</>)}. The whole numbers in it: {L.map(num).join(', ')}. That makes <Ok>{L.length}</Ok>.</>, pic: <UnFig A={A} B={B} op={0} open from={0.5} />, work: [{ l: <UnName A={A} B={B} op={0} />, at: 'share' }, { k: 'Whole numbers', s: L.map(num).join(', '), at: 'whole' }, { k: 'That makes', s: `[${L.length}]`, at: 'makes' }] }] };
    }
    case 'sign': {
      const [A, B] = pairOf(r, 0, lv), op = r.int(0, 1) as 0 | 1, a = ivText(A), b = ivText(B);
      return { kind, ask: <>All the numbers that are in {nw(a)} <b>{op ? 'or' : 'and'}</b> in {nw(b)}. <Hl>Which one is it?</Hl></>, pic: <UnFig A={A} B={B} />, ans: { t: 'choice', v: op ? 'A ∪ B' : 'A ∩ B', opts: ['A ∩ B', 'A ∪ B'] }, answer: op ? 'A ∪ B' : 'A ∩ B',
        steps: [{ text: op ? <>“Or” takes everything from both: it is the union, <Ok>{nw('A ∪ B')}</Ok>.</> : <>“And” keeps only what is in both: it is the intersection, <Ok>{nw('A ∩ B')}</Ok>.</>, pic: <UnFig A={A} B={B} op={op} open from={0.5} />, work: [{ l: <UnName A={A} B={B} op={op} />, big: true, at: 'is' }] }] };
    }
    case 'story': {
      const s = r.int(0, 3), a = r.int(8, 10), b = a + r.int(6, 8), c = a + r.int(2, 4), d = b + r.int(1, 3);
      const on = (x: number, y: number): Iv => ({ a: x, b: y, li: true, ri: true });
      const [A, B, op, say]: [Iv, Iv, 0 | 1, ReactNode] = s === 0 ? [on(a, b), on(c, d), 0, <>The library is open from {a} to {b} o’clock, the pool from {c} to {d}. When are both open?</>]
        : s === 1 ? [on(a, b), on(c, d), 1, <>Ana can help from {a} to {b} o’clock, Dan from {c} to {d}. When is there somebody to help?</>]
        : s === 2 ? [on(2, 8), on(5, 12), 0, <>Milk keeps from 2 to 8 degrees, juice from 5 to 12. Which degrees are good for both, in the same fridge?</>]
        : [on(a, a + 3), on(a + 5, a + 8), 1, <>A shop is open from {a} to {a + 3} o’clock, and again from {a + 5} to {a + 8}. When is it open?</>];
      const T = op ? cupText(union(A, B)) : capText(inter(A, B));
      return { kind, ask: <><Hl>{say}</Hl></>, pic: <UnFig A={A} B={B} />, ans: { t: 'choice', v: T, opts: optsOf(r, A, B, op) }, answer: T,
        steps: [{ text: <>{op ? (s === 3 ? 'In the first part or in the second one: the union, in two pieces' : 'One of them is enough: the union') : 'It must be good for both: the intersection'}. So <Ok>{nw(T)}</Ok>.</>, pic: <UnFig A={A} B={B} op={op} open from={0.5} />, work: [{ l: <UnName A={A} B={B} op={op} />, big: true, at: 'So' }] }] };
    }
  }
}

export const UN_LEVELS: { id: string; label: string; color: string; kinds: UnKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['both', 'either', 'cap'], lv: 0, what: 'in both, in one, what they share' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['cap', 'cup', 'capIn', 'cupIn', 'sign'], lv: 1, what: '∩ and ∪, one inside the other' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['cap', 'cup', 'capFar', 'cupFar', 'count'], lv: 2, what: 'touching, apart, whole numbers' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['capFar', 'cupFar', 'capRay', 'cupRay', 'count', 'story'], lv: 3, what: 'infinity, everything, and stories' },
];
