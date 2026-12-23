"use client";

// (it. 1031) Inequalities' questions (grade 8) for Show me, Try it and the test (`make = makeIq2`): is a number right; words into signs;
// the answer on the line; solved by taking away and sharing; which way the sign goes; a minus before the x; the smallest and the
// biggest whole number; stories
import { useContext, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { runClock } from '../../math/timing';
import { CountCtx } from '../lessons/lessonCount';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { IvFig } from './ivModel';
import { Balance } from '../../operations/grade8/eqGeo';
import { ivText, num, type Iv } from '../../operations/grade8/ivGeo';
import { IqT, JumpFig, SG_WORDS, SGS, iqText, leftAt, makeIq, okAt, outSg, setOf, tried, turn, type IqEx, type Sg } from '../../operations/grade8/iqGeo';

export type IqKind = 'true' | 'words' | 'line' | 'take' | 'share' | 'solve' | 'answer' | 'keep' | 'minus' | 'whole' | 'story';
const Hl = ({ children }: { children: ReactNode }): ReactElement => <span data-ask className="rounded-[0.3rem] px-[0.2em] -mx-[0.05em] bg-[#38bdf8]/[0.2] shadow-[inset_0_-0.14em_0_rgba(56,189,248,0.8)] [box-decoration-break:clone]">{children}</span>;
const Ok = ({ children }: { children: ReactNode }) => <b style={{ color: '#4ade80' }}>{children}</b>;
const nw = (t: ReactNode) => <span className="whitespace-nowrap">{t}</span>;
const YN = ['Yes', 'No'] as const;

/** the balance that leans the way its sign says */
export const IqBal = ({ e, rm = 0, grp = false, one = false, level = false }: { e: IqEx; rm?: number; grp?: boolean; one?: boolean; level?: boolean }): ReactElement => (
  <span className="inline-block max-w-full"><Balance a={e.a} b={e.b} c={e.c} low near scale={0.66} rm={rm} grp={grp} one={one} tilt={level ? 0 : e.sg === '≥' || e.sg === '>' ? -0.8 : 0.8} /></span>
);
/** the two numbers that jump over zero, before the child's eyes */
export function IqJump({ p = 2, q = 5, open = false }: { p?: number; q?: number; open?: boolean }): ReactElement {
  const ctx = useContext(CountCtx), anim = open && !!ctx, [t, setT] = useState(anim ? 0 : 1);
  useEffect(() => {
    if (!anim) return;
    const run = runClock();
    let raf = 0;
    const step = () => { const v = Math.max(0, Math.min(1, (run() - 1500) / 2600)); setT(v); if (v < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [anim]);
  return <span className="inline-block max-w-full"><JumpFig p={p} q={q} t={t} w={330} h={170} /></span>;
}
/** the answer on its line */
export const IqLine = (p: { e: { a: number; sg: Sg; s: number }; x?: number; told?: boolean; open?: boolean; hide?: boolean; from?: number }): ReactElement => { const { e, ...r } = p; return <IvFig iv={setOf(e)} {...r} />; };
/** the sentence alone, big, on a raised plate */
export const IqPlate = ({ children }: { children: ReactNode }): ReactElement => (
  <span className="inline-block rounded-[1rem] px-6 py-3.5 text-[1.7rem] font-bold italic text-white whitespace-nowrap" style={{ fontFamily: "Georgia, 'Times New Roman', serif", border: '1px solid color-mix(in srgb, #38bdf8 50%, #3b4a5c)', background: 'linear-gradient(180deg, color-mix(in srgb, #38bdf8 20%, #222c39), color-mix(in srgb, #38bdf8 9%, #131a23))', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.14), 0 5px 0 color-mix(in srgb, #38bdf8 32%, #0a0e13), 0 11px 14px rgba(0,0,0,.5)', textShadow: '0 2px 0 rgba(0,0,0,.6)' }}>{children}</span>
);
/** the lines of working, as on the board */
export const iqWork = (e: IqEx) => {
  const o = outSg(e), neg = e.a < 0;
  return [
    ...(e.b ? [{ k: e.b > 0 ? `−${e.b} on both sides` : `+${-e.b} on both sides`, l: <IqT a={e.a} sg={e.sg} c={e.c - e.b} />, at: 'both' }] : []),
    { k: neg ? `÷ (${num(e.a)}), the sign turns` : `÷ ${e.a} on both sides`, l: <IqT a={1} sg={o} c={e.s} />, big: true, at: 'So' },
  ];
};
const T1 = (sg: Sg, s: number) => `x ${sg} ${num(s)}`;
// (right, and the ways it goes wrong: the sign turned, the end in or out, the b forgotten)
const optsX = (r: Rng, sg: Sg, s: number, bad: number): string[] => { const eqv = ({ '≥': '>', '>': '≥', '≤': '<', '<': '≤' } as const)[sg]; return r.shuffle([...new Set([T1(sg, s), T1(turn(sg), s), T1(sg, bad === s ? s + 1 : bad), T1(eqv, s)])]); };
const optsI = (r: Rng, iv: Iv): string[] => { const m = (iv.a ?? iv.b)!; return r.shuffle([true, false].flatMap(on => [ivText({ a: m, b: null, li: on, ri: false }), ivText({ a: null, b: m, li: false, ri: on })])); };
const first = (e: IqEx) => ({ l: <IqT a={e.a} b={e.b} sg={e.sg} c={e.c} /> });
const why = (e: IqEx) => (e.a < 0 ? <>{nw(iqText(e.a, e.b, e.sg, e.c))}. Take {e.b} off both sides: {nw(iqText(e.a, 0, e.sg, e.c - e.b))}. Then divide by {num(e.a)}, a negative number, and the sign turns</> : <>{nw(iqText(e.a, e.b, e.sg, e.c))}. Take {e.b} off both sides: {nw(iqText(e.a, 0, e.sg, e.c - e.b))}. Then divide by {e.a}; the sign stays</>);

export function makeIqQ(kind: IqKind, r: Rng = freshRng(), lv = 1): ProbQ {
  switch (kind) {
    case 'true': {
      const e = makeIq(r, r.pick(SGS), lv > 1 && r.int(0, 1) === 1, lv), x = r.pick([e.s, e.s + 1, e.s - 1, e.s + 2]), L = leftAt(e, x), ok = okAt(e, x);
      return { kind, ask: <>{nw(<IqT a={e.a} b={e.b} sg={e.sg} c={e.c} />)}. <Hl>Is {nw(`x = ${num(x)}`)} right?</Hl></>, pic: e.a < 0 ? <IqPlate><IqT a={e.a} b={e.b} sg={e.sg} c={e.c} /></IqPlate> : <IqBal e={e} />, ans: { t: 'choice', v: ok ? 'Yes' : 'No', opts: YN }, answer: ok ? 'Yes' : 'No',
        steps: [{ text: <>{nw(iqText(e.a, e.b, e.sg, e.c))}. Put {num(x)} in place of x: {nw(tried(e, x))} = {num(L)}. Is {num(L)} {SG_WORDS[e.sg]} {num(e.c)}? <Ok>{ok ? 'Yes' : 'No'}</Ok>.</>, pic: <IqLine e={e} x={x} told open from={0.6} />, work: [{ k: `x = ${num(x)}`, s: `${tried(e, x)} = ${num(L)}`, at: 'place' }, { s: `${num(L)} ${e.sg} ${num(e.c)}:\u00a0${ok ? '[yes]' : 'no'}`, at: 'Is' }] }] };
    }
    case 'words': {
      const sg = r.pick(SGS), n = r.int(2, lv > 1 ? 40 : 12), t = T1(sg, n);
      return { kind, ask: <>A number x is <b>{SG_WORDS[sg]} {n}</b>. <Hl>How do we write it?</Hl></>, pic: <IqPlate><IqT a={1} sg={'?' as Sg} c={n} /></IqPlate>, ans: { t: 'choice', v: t, opts: SGS.map(s => T1(s, n)) }, answer: t,
        steps: [{ text: <>“{SG_WORDS[sg]} {n}” {sg === '≥' ? <>means {n} or bigger</> : sg === '≤' ? <>means {n} or smaller</> : sg === '>' ? <>means bigger, and {n} itself is out</> : <>means smaller, and {n} itself is out</>}: <Ok>{nw(t)}</Ok>.</>, pic: <IvFig iv={setOf({ a: 1, sg, s: n })} open />, work: [{ l: <IqT a={1} sg={sg} c={n} />, big: true, at: 'means' }] }] };
    }
    case 'line': {
      const sg = r.pick(SGS), s = r.int(lv > 0 ? -8 : 1, 9), iv = setOf({ a: 1, sg, s }), t = ivText(iv);
      return { kind, ask: <>The answer is {nw(<IqT a={1} sg={sg} c={s} />)}. <Hl>Which interval is it?</Hl></>, pic: <IvFig iv={iv} hide />, ans: { t: 'choice', v: t, opts: optsI(r, iv) }, answer: t,
        steps: [{ text: <>{nw(T1(sg, s))}. All the numbers to the {iv.b === null ? 'right' : 'left'} of {num(s)}. {num(s)} is {sg === '≥' || sg === '≤' ? 'in: a square bracket' : 'out: a round bracket'}. So <Ok>{nw(t)}</Ok>.</>, pic: <IvFig iv={iv} open from={0.34} />, work: [{ s: `[${t}]`, big: true, at: 'So' }] }] };
    }
    case 'take': {
      const e = makeIq(r, r.pick(SGS), false, lv), v = iqText(e.a, 0, e.sg, e.c - e.b);
      return { kind, ask: <>{nw(<IqT a={e.a} b={e.b} sg={e.sg} c={e.c} />)}. <Hl>Take {e.b} off both sides. What is left?</Hl></>, pic: <IqBal e={e} />, ans: { t: 'choice', v, opts: r.shuffle([v, iqText(e.a, 0, turn(e.sg), e.c - e.b), iqText(e.a, 0, e.sg, e.c + e.b), iqText(e.a, 0, e.sg, e.c)]) }, answer: v,
        steps: [{ text: <>{nw(iqText(e.a, e.b, e.sg, e.c))}. {e.c} − {e.b} = {e.c - e.b} on the right, and only the boxes on the left. It leans the same way, so the sign stays: <Ok>{nw(v)}</Ok>.</>, pic: <IqBal e={e} rm={2} />, work: [{ l: <IqT a={e.a} sg={e.sg} c={e.c - e.b} />, big: true, at: 'sign' }] }] };
    }
    case 'share': {
      const e0 = makeIq(r, r.pick(SGS), false, lv), e: IqEx = { ...e0, b: 0, c: e0.a * e0.s }, v = T1(e.sg, e.s);
      return { kind, ask: <>{nw(<IqT a={e.a} sg={e.sg} c={e.c} />)}. <Hl>What is x?</Hl></>, pic: <IqBal e={e} />, ans: { t: 'choice', v, opts: optsX(r, e.sg, e.s, e.c - e.a) }, answer: v,
        steps: [{ text: <>{nw(iqText(e.a, 0, e.sg, e.c))}. Share both sides into {e.a} equal groups: {e.c} ÷ {e.a} = {e.s}. So <Ok>{nw(v)}</Ok>.</>, pic: <IqBal e={e} grp one />, work: [{ k: `÷ ${e.a} on both sides`, l: <IqT a={1} sg={e.sg} c={e.s} />, big: true, at: 'So' }] }] };
    }
    case 'solve':
    case 'minus': {
      const e = makeIq(r, r.pick(SGS), kind === 'minus', lv), v = T1(outSg(e), e.s);
      return { kind, ask: <>{nw(<IqT a={e.a} b={e.b} sg={e.sg} c={e.c} />)}. <Hl>What is x?</Hl></>, pic: kind === 'minus' ? <IqPlate><IqT a={e.a} b={e.b} sg={e.sg} c={e.c} /></IqPlate> : <IqBal e={e} />, ans: { t: 'choice', v, opts: optsX(r, outSg(e), e.s, e.s + e.b) }, answer: v,
        steps: [{ text: <>{why(e)}. So <Ok>{nw(v)}</Ok>.</>, pic: <IqLine e={e} open />, work: [first(e), ...iqWork(e)] }] };
    }
    case 'answer': {
      const e = makeIq(r, r.pick(SGS), lv > 1 && r.int(0, 1) === 1, lv), iv = setOf(e), t = ivText(iv);
      return { kind, ask: <>{nw(<IqT a={e.a} b={e.b} sg={e.sg} c={e.c} />)}. <Hl>Which interval is the answer?</Hl></>, pic: e.a < 0 ? <IqPlate><IqT a={e.a} b={e.b} sg={e.sg} c={e.c} /></IqPlate> : <IqBal e={e} />, ans: { t: 'choice', v: t, opts: optsI(r, iv) }, answer: t,
        steps: [{ text: <>{why(e)}. So {nw(T1(outSg(e), e.s))}, that is <Ok>{nw(t)}</Ok>.</>, pic: <IqLine e={e} open />, work: [first(e), ...iqWork(e)] }] };
    }
    case 'keep': {
      const neg = r.int(0, 2) > 0, sg = r.pick(SGS), k = r.int(2, 5) * (neg ? -1 : 1), s = r.int(2, 6), o = neg ? turn(sg) : sg;
      return { kind, ask: <>{nw(<IqT a={k} sg={sg} c={k * s} />)}. We divide both sides by {num(k)}. <Hl>Which sign comes between x and {s}?</Hl></>, pic: <IqPlate><IqT a={k} sg={sg} c={k * s} /></IqPlate>, ans: { t: 'choice', v: `x ${o} ${s}`, opts: SGS.map(q => `x ${q} ${s}`) }, answer: `x ${o} ${s}`,
        steps: [{ text: neg ? <>{nw(iqText(k, 0, sg, k * s))}. {num(k)} is a negative number, so the sign turns: {sg} becomes {o}. <Ok>{nw(`x ${o} ${s}`)}</Ok>.</> : <>{nw(iqText(k, 0, sg, k * s))}. {k} is a positive number, so the sign stays: <Ok>{nw(`x ${o} ${s}`)}</Ok>.</>, pic: neg ? <IqJump open /> : <IvFig iv={setOf({ a: 1, sg: o, s })} open />, work: [{ k: `÷ ${neg ? `(${num(k)})` : k}`, l: <IqT a={1} sg={o} c={s} />, big: true, at: 'sign' }] }] };
    }
    case 'whole': {
      const e = makeIq(r, r.pick(SGS), lv > 2 && r.int(0, 1) === 1, lv), o = outSg(e), up = o === '≥' || o === '>', v = o === '≥' || o === '≤' ? e.s : up ? e.s + 1 : e.s - 1;
      return { kind, ask: <>{nw(<IqT a={e.a} b={e.b} sg={e.sg} c={e.c} />)}. <Hl>What is the {up ? 'smallest' : 'biggest'} whole number that is right?</Hl></>, pic: e.a < 0 ? <IqPlate><IqT a={e.a} b={e.b} sg={e.sg} c={e.c} /></IqPlate> : <IqBal e={e} />, ans: { t: 'num', v }, answer: num(v),
        steps: [{ text: <>{why(e)}. So {nw(T1(o, e.s))}. {v === e.s ? <>{num(e.s)} itself is in</> : <>{num(e.s)} itself is out, so the next one</>}: <Ok>{num(v)}</Ok>.</>, pic: <IqLine e={e} x={v} told open />, work: [...iqWork(e), { k: up ? 'Smallest' : 'Biggest', s: `[${num(v)}]`, at: 'itself' }] }] };
    }
    case 'story': {
      const q = r.int(0, 3), a = r.int(2, 5), s = r.int(3, 9), b = r.int(2, 9), c = a * s + b;
      const [sg, say, unit]: [Sg, ReactNode, string] = q === 0 ? ['≤', <>A taxi costs {b} dollars, and {a} more for every mile. You have {c} dollars. How many miles x can you go?</>, 'miles']
        : q === 1 ? ['≥', <>You have {b} dollars and save {a} every week. A game costs {c}. After how many weeks x can you buy it?</>, 'weeks']
        : q === 2 ? ['<', <>A bag weighs {b} pounds, and every book {a}. It breaks at {c} pounds. How many books x are safe?</>, 'books']
        : ['>', <>Ana has {b} points and wins {a} in every game. The record is {c}. How many games x, to beat it?</>, 'games'];
      const e: IqEx = { a, b, c, sg, s, lo: 0, hi: s + 4, x: s }, v = T1(sg, s);
      return { kind, ask: <><Hl>{say}</Hl></>, pic: <IqPlate>{unit}: x ?</IqPlate>, ans: { t: 'choice', v, opts: optsX(r, sg, s, s + b) }, answer: v,
        steps: [{ text: <>We write it: {nw(iqText(a, b, sg, c))}, because it must be {SG_WORDS[sg]} {c}. Take {b} off, divide by {a}. So <Ok>{nw(v)}</Ok> {unit}.</>, pic: <IqLine e={e} open />, work: [{ k: 'We write', l: <IqT a={a} b={b} sg={sg} c={c} />, at: 'write' }, { l: <IqT a={1} sg={sg} c={s} />, big: true, at: 'So' }] }] };
    }
  }
}
export const IQ_LEVELS: { id: string; label: string; color: string; kinds: IqKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['words', 'true', 'line'], lv: 0, what: 'at least, at most, is it right' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['take', 'share', 'solve', 'line', 'true'], lv: 1, what: 'solving on the balance' },
  { id: 'advanced', label: 'Advanced', color: '#f59e0b', kinds: ['solve', 'answer', 'keep', 'minus'], lv: 2, what: 'the answer as an interval, a minus' },
  { id: 'pro', label: 'Pro', color: '#f472b6', kinds: ['minus', 'answer', 'whole', 'story'], lv: 3, what: 'minus, whole numbers, stories' },
];
