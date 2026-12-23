"use client";

// (it. 1028) Intervals' questions (grade 8) for Show me, Try it and the test (`make = makeIv`): is a number in it; its name
// from the picture; its rule from its name, and back; a side without an end; the whole numbers in it; how long it is; stories
import { useContext, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { runClock } from '../../math/timing';
import { CountCtx } from '../lessons/lessonCount';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { IV_ALL, IV_COL, IvLine, has, ivText, kindOf, num, par, ruleText, viewOf, wholes, type Iv, type IvP } from '../../operations/grade8/ivGeo';

// (inside: no brackets yet; readC, endC: closed ones only; readO, endO: both ends in or both out — a lesson asks only what it taught)
export type IvKind = 'inside' | 'readC' | 'endC' | 'readO' | 'endO' | 'in' | 'inEnd' | 'read' | 'toRule' | 'toName' | 'ray' | 'rayIn' | 'count' | 'biggest' | 'length' | 'story';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#a78bfa]/[0.22] shadow-[inset_0_-0.14em_0_rgba(167,139,250,0.85)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const N = ({ iv }: { iv: Iv }) => <span className="whitespace-nowrap">{ivText(iv)}</span>;
// (its brackets in the colour of its ends, as on the line)
export const IvName = ({ iv }: { iv: Iv }): ReactElement => { const t = ivText(iv), b = { color: `color-mix(in srgb, ${IV_COL[kindOf(iv)][1]} 85%, white)` }; return <span className="whitespace-nowrap"><span style={b}>{t[0]}</span>{t.slice(1, -1)}<span style={b}>{t.at(-1)}</span></span>; };
const R = ({ iv }: { iv: Iv }) => <span className="whitespace-nowrap">{ruleText(iv)}</span>;

// the line, as on the board, in the room the lesson gives it. `open`: drawn part by part before the child's eyes (in a lesson;
// at once in a test or on paper). `x`: a number tried, `told`: whether it is in; `hide`: without its name; `ints`, `len`.
// `from`: how much of it the child has already seen (0.34: its two ends; 0.6: all of it), so nothing is drawn twice
const W = 340, H = 246, seg = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a))), ez = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
export function IvFig({ iv, x, told = false, hide = false, open = false, ints = false, len = false, bare = false, from = 0, w = 300 }: { iv: Iv; x?: number; told?: boolean; hide?: boolean; open?: boolean; ints?: boolean; len?: boolean; bare?: boolean; from?: number; w?: number }): ReactElement {
  const ctx = useContext(CountCtx), anim = open && !!ctx, [t, setT] = useState(anim ? from : 1);
  useEffect(() => {
    if (!anim) return;
    const run = runClock();
    let raf = 0;
    const step = () => { const q = Math.max(0, Math.min(1, from + Math.max(0, run() - 500) / 4600)); setT(q); if (q < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [anim, from]);
  const [c, cc] = IV_COL[kindOf(iv)];
  // (`bare`: the line and its two dots, no brackets yet)
  const p: IvP = t >= 1 ? { ...IV_ALL, ...(bare ? { bL: 0, bR: 0 } : {}), ...(len ? { len: 1 } : {}) }
    : { eL: seg(t, 0, 0.12), eR: seg(t, 0.2, 0.32), fill: ez(seg(t, 0.06, 0.32)), kL: seg(t, 0.06, 0.14), kR: seg(t, 0.26, 0.34), bL: bare ? 0 : seg(t, 0.36, 0.48), bR: bare ? 0 : seg(t, 0.42, 0.54), chip: seg(t, 0.5, 0.62), inf: seg(t, 0.3, 0.4), len: len ? ez(seg(t, 0.66, 0.9)) : 0 };
  return <span data-iv-fig className="inline-block" style={{ width: `min(100%, var(--pic-w, ${w}px))`, height: `var(--pic-h, ${Math.round((w * H) / W)}px)` }}>
    <IvLine ex={viewOf(iv)} c={c} cc={cc} p={p} w={W} h={H} hide={hide || bare} ints={ints ? seg(t, 0.62, 0.98) : 0} marbles={x === undefined ? [] : [{ x, d: anim ? seg(t, 0.62, 0.82) : 1, v: told ? (anim ? seg(t, 0.84, 0.92) : 1) : 0 }]} />
  </span>;
}

const TOP = [6, 12, 20, 20];
/** an interval with both its ends: small numbers above zero first, then on both sides of it */
export const ivOf = (g: Rng, lv: number, li = g.int(0, 1) === 1, ri = g.int(0, 1) === 1): Iv => {
  const len = g.int(3, 7), top = TOP[Math.min(3, lv)], a = lv === 0 ? g.int(0, top) : g.int(-top, top - len);
  return { a, b: a + len, li, ri };
};
export const rayOf = (g: Rng, lv: number): Iv => { const m = lv < 2 ? g.int(-5, 12) : g.int(-20, 20), on = g.int(0, 1) === 1; return g.int(0, 1) ? { a: m, b: null, li: on, ri: false } : { a: null, b: m, li: false, ri: on }; };
// (the four ways its ends can be, or its one end and its side)
const fam = (v: Iv): Iv[] => (v.a !== null && v.b !== null ? [[true, true], [false, false], [true, false], [false, true]].map(([li, ri]) => ({ ...v, li, ri }))
  : [true, false].flatMap(on => { const m = (v.a ?? v.b)!; return [{ a: m, b: null, li: on, ri: false }, { a: null, b: m, li: false, ri: on }]; }));
const YN = ['Yes', 'No'] as const;
const brWhy = (v: Iv) => (v.a !== null && v.b !== null ? <>{num(v.a)} is {v.li ? 'in: a square bracket' : 'out: a round bracket'}. {num(v.b)} is {v.ri ? 'in: a square bracket' : 'out: a round bracket'}.</>
  : <>{num((v.a ?? v.b)!)} is {(v.a !== null ? v.li : v.ri) ? 'in: a square bracket' : 'out: a round bracket'}. Infinity always takes a round one.</>);

export function makeIv(kind: IvKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'inside': {
      const v = ivOf(r, lv, true, true), ok = r.int(0, 2) > 0, x = ok ? r.int(v.a! * 2 + 1, v.b! * 2 - 1) / 2 : r.int(0, 1) ? v.b! + r.pick([0.5, 1, 1.5]) : v.a! - r.pick([0.5, 1, 1.5]);
      return { kind, ask: <>This interval goes from {num(v.a!)} to {num(v.b!)}. <Hl>Is {num(x)} in it?</Hl></>, pic: <IvFig iv={v} bare x={x} />, ans: { t: 'choice', v: ok ? 'Yes' : 'No', opts: YN }, answer: ok ? 'Yes' : 'No',
        steps: [{ text: ok ? <>{num(x)} is more than {num(v.a!)} and less than {num(v.b!)}: it is <Ok>in</Ok>.</> : <>{num(x)} is {x < v.a! ? <>less than {num(v.a!)}, before the interval</> : <>more than {num(v.b!)}, after the interval</>}: it is <Ok>out</Ok>.</>, pic: <IvFig iv={v} bare x={x} told />, work: [{ k: `x = ${num(x)}`, s: `[it is ${ok ? 'in' : 'out'}]`, at: ok ? 'in' : 'out' }] }] };
    }
    case 'in':
    case 'inEnd':
    case 'endC':
    case 'endO':
    case 'rayIn': {
      const same = kind === 'endC' || r.int(0, 1) === 1, v = kind === 'rayIn' ? rayOf(r, lv) : kind === 'endC' || kind === 'endO' ? ivOf(r, lv, same, same) : ivOf(r, lv), end = kind === 'inEnd' || kind === 'endO' || (kind === 'endC' && r.int(0, 2) > 0) || r.int(0, 3) === 0;
      const lo = v.a ?? v.b! - 5, hi = v.b ?? v.a! + 5, ends = [v.a, v.b].filter((q): q is number => q !== null);
      const x = end ? r.pick(ends) : r.int(0, 2) ? r.int(lo * 2 + 1, hi * 2 - 1) / 2 : r.int(0, 1) && v.b !== null ? hi + 1 : v.a !== null ? lo - 1 : hi + 1;
      const ok = has(v, x), isA = x === v.a, isB = x === v.b;
      const why = isA || isB ? <>{num(x)} is an end, with a {(isA ? v.li : v.ri) ? 'square' : 'round'} bracket: it is <Ok>{ok ? 'in' : 'out'}</Ok>.</>
        : ok ? <>{v.a !== null && v.b !== null ? <>{num(x)} is more than {num(v.a)} and less than {num(v.b)}</> : <>{num(x)} is {v.a !== null ? 'more' : 'less'} than {num((v.a ?? v.b)!)}</>}: it is <Ok>in</Ok>.</>
        : <>{num(x)} is {v.a !== null && x < v.a ? <>less than {num(v.a)}</> : <>more than {num(v.b!)}</>}: it is <Ok>out</Ok>.</>;
      return { kind, ask: <><Hl>Is {num(x)} in <N iv={v} />?</Hl></>, pic: <IvFig iv={v} x={x} />, ans: { t: 'choice', v: ok ? 'Yes' : 'No', opts: YN }, answer: ok ? 'Yes' : 'No',
        steps: [{ text: why, pic: <IvFig iv={v} x={x} told />, work: [{ k: 'Rule', s: ruleText(v), at: 'is' }, { k: `x = ${num(x)}`, s: `[it is ${ok ? 'in' : 'out'}]`, at: ok ? 'in' : 'out' }] }] };
    }
    case 'read':
    case 'readC':
    case 'readO':
    case 'ray': {
      const two = kind === 'readC' || kind === 'readO', same = kind === 'readC' || r.int(0, 1) === 1, v = kind === 'ray' ? rayOf(r, lv) : two ? ivOf(r, lv, same, same) : ivOf(r, lv), opts = (two ? fam(v).slice(0, 2) : fam(v)).map(ivText);
      return { kind, ask: <><Hl>How do we write this interval?</Hl></>, pic: <IvFig iv={v} bare />, ans: { t: 'choice', v: ivText(v), opts }, answer: ivText(v),
        steps: [{ text: <>{brWhy(v)} We write <Ok><N iv={v} /></Ok>.</>, pic: <IvFig iv={v} open from={0.34} />, work: [{ k: 'Interval', l: <IvName iv={v} />, big: true, at: 'write' }] }] };
    }
    case 'toRule':
    case 'toName': {
      const v = lv >= 2 && r.int(0, 2) === 0 ? rayOf(r, lv) : ivOf(r, lv), name = kind === 'toName', opts = fam(v).map(q => (name ? ivText(q) : ruleText(q)));
      return { kind, ask: name ? <>All the numbers with <R iv={v} />. <Hl>Which interval is it?</Hl></> : <><Hl>Which rule says the same as <N iv={v} />?</Hl></>, pic: name ? <IvFig iv={v} bare /> : <IvFig iv={v} />,
        ans: { t: 'choice', v: name ? ivText(v) : ruleText(v), opts }, answer: name ? ivText(v) : ruleText(v),
        steps: [{ text: <>A square bracket goes with “or equal”, a round one without it. {name ? <>So it is <Ok><N iv={v} /></Ok>.</> : <>So: <Ok><R iv={v} /></Ok>.</>}</>, pic: <IvFig iv={v} open from={0.34} />, work: [{ k: 'Rule', s: ruleText(v), at: 'equal”' }, { k: 'Interval', l: <IvName iv={v} />, big: true, at: 'So' }] }] };
    }
    case 'count': {
      const v = ivOf(r, lv), L = wholes(v);
      return { kind, ask: <><Hl>How many whole numbers are in <N iv={v} />?</Hl></>, pic: <IvFig iv={v} />, ans: { t: 'num', v: L.length }, answer: String(L.length),
        steps: [{ text: <>{brWhy(v)} So: {L.map(num).join(', ')}. That makes <Ok>{L.length}</Ok>.</>, pic: <IvFig iv={v} open from={0.6} ints />, work: [{ k: 'Whole numbers', s: L.map(num).join(', '), at: 'So' }, { k: 'That makes', s: `[${L.length}]`, at: 'makes' }] }] };
    }
    case 'biggest': {
      const g = ivOf(r, Math.min(1, lv)), v = g.b! < 2 ? { ...g, a: g.a! + 14, b: g.b! + 14 } : g, L = wholes(v), top = r.int(0, 1) === 1 || L[0] < 0, m = top ? L.at(-1)! : L[0];
      return { kind, ask: <><Hl>What is the {top ? 'greatest' : 'smallest'} whole number in <N iv={v} />?</Hl></>, pic: <IvFig iv={v} />, ans: { t: 'num', v: m }, answer: num(m),
        steps: [{ text: <>{num(top ? v.b! : v.a!)} is {(top ? v.ri : v.li) ? <>in, so it is the {top ? 'greatest' : 'smallest'}: <Ok>{num(m)}</Ok></> : <>out, so we take the next one: <Ok>{num(m)}</Ok></>}.</>, pic: <IvFig iv={v} x={m} told />, work: [{ k: 'Whole numbers', s: L.map(num).join(', '), at: 'so' }, { k: top ? 'Greatest' : 'Smallest', s: `[${num(m)}]`, at: num(m) }] }] };
    }
    case 'length': {
      const v = ivOf(r, lv), d = v.b! - v.a!;
      return { kind, ask: <><Hl>How long is <N iv={v} />, from end to end?</Hl></>, pic: <IvFig iv={v} />, ans: { t: 'num', v: d }, answer: String(d),
        steps: [{ text: <>Take the left end away from the right one: {num(v.b!)} − {par(v.a!)} = <Ok>{d}</Ok>. The brackets do not change it.</>, pic: <IvFig iv={v} open from={0.6} len />, work: [{ k: 'Length', s: `${num(v.b!)} − ${par(v.a!)} = [${d}]`, at: '=' }] }] };
    }
    case 'story': {
      const s = r.int(0, 4), m = r.int(3, 9), n = m + r.int(3, 7);
      const [v, say, why]: [Iv, ReactNode, ReactNode] = s === 0 ? [{ a: m, b: n, li: true, ri: true }, <>A game is for children from {m} to {n} years old, {n} too.</>, <>{m} and {n} are both allowed.</>]
        : s === 1 ? [{ a: -n, b: -m, li: false, ri: true }, <>One night it was colder than −{m} degrees, or just −{m}, but warmer than −{n}.</>, <>−{m} was reached, −{n} was not.</>]
        : s === 2 ? [{ a: m, b: null, li: true, ri: false }, <>To go on this ride you must be {m} years old or more.</>, <>{m} is allowed, and there is no upper end.</>]
        : s === 3 ? [{ a: 0, b: m, li: true, ri: false }, <>Children under {m} get in free. A new baby is 0 years old.</>, <>0 is in, {m} is not: at {m} you pay.</>]
        : [{ a: null, b: -m, li: false, ri: false }, <>This ice cream keeps only below −{m} degrees.</>, <>−{m} itself is too warm, and it can be as cold as you like.</>];
      return { kind, ask: <>{say} <Hl>Which interval is it?</Hl></>, pic: <IvFig iv={v} bare />, ans: { t: 'choice', v: ivText(v), opts: fam(v).map(ivText) }, answer: ivText(v),
        steps: [{ text: <>{why} So it is <Ok><N iv={v} /></Ok>.</>, pic: <IvFig iv={v} open from={0.34} />, work: [{ k: 'Rule', s: ruleText(v), at: 'is' }, { k: 'Interval', l: <IvName iv={v} />, big: true, at: 'So' }] }] };
    }
  }
}

export const IV_LEVELS: { id: string; label: string; color: string; kinds: IvKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['in', 'read', 'inEnd'], lv: 0, what: 'in or out, reading the picture' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['read', 'inEnd', 'toRule', 'toName', 'count'], lv: 1, what: 'rules, brackets, whole numbers' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['toRule', 'ray', 'rayIn', 'count', 'length'], lv: 2, what: 'infinity, below zero, how long' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['toName', 'ray', 'count', 'biggest', 'length', 'story'], lv: 3, what: 'everything, and stories' },
];
