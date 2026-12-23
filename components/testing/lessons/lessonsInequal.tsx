"use client";

// (it. 1031) Inequalities — grade 8, Algebra: the four signs in words; which numbers are right; the answer on the line; taking away on
// both sides; sharing; then (Advanced) why a minus turns the sign, solving with a minus, whole numbers, real life. The balance
// leans, the answer lights up on the line, two numbers jump over zero; new numbers every time
import { type LessonDef } from './lessonExamples';
import { IqBal, IqJump, IqLine, iqWork } from '../model/iqModel';
import { IvFig } from '../model/ivModel';
import { freshRng } from '../model/probModel';
import { ivText, num } from '../../operations/grade8/ivGeo';
import { IqT, SGS, iqText, leftAt, makeIq, outSg, setOf, tried, turn, type IqEx, type Sg } from '../../operations/grade8/iqGeo';

const nw = (t: React.ReactNode) => <span className="whitespace-nowrap">{t}</span>;
const T = ({ e }: { e: IqEx }) => <IqT a={e.a} b={e.b} sg={e.sg} c={e.c} />;
const X = (sg: Sg, s: number) => ({ l: <IqT a={1} sg={sg} c={s} />, big: true });

export const IQ_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'iq1', examples: [], iq: ['words'], plv: 0, part: 'basic', title: 'Four little signs', sub: 'At least, at most, more, less', pages: () => {
    const g = freshRng(), n = g.int(3, 9), L = (sg: Sg) => <IvFig iv={setOf({ a: 1, sg, s: n })} open />;
    return [
      { text: <>x is <b>more than</b> {n}: every number bigger than {n}. {n} itself is out. We write {nw(`x > ${n}`)}.</>, pic: L('>'), work: [{ ...X('>', n), at: 'write' }] },
      { text: <>x is <b>at least</b> {n}: {n} or bigger. Now {n} is in. We write {nw(`x ≥ ${n}`)}.</>, pic: L('≥'), work: [{ ...X('≥', n), at: 'write' }] },
      { text: <>x is <b>less than</b> {n}: every number smaller than {n}. We write {nw(`x < ${n}`)}.</>, pic: L('<'), work: [{ ...X('<', n), at: 'write' }] },
      { text: <>And <b>at most</b> {n}: {n} or smaller. We write {nw(`x ≤ ${n}`)}.</>, pic: L('≤'), work: [{ ...X('≤', n), at: 'write' }] },
    ];
  } },
  { id: 'iq2', examples: [], iq: ['true'], plv: 0, part: 'basic', title: 'Is it right?', sub: 'Put the number in place of x', pages: () => {
    const g = freshRng(), e = makeIq(g, '≥'), y = e.s + 1, z = e.s - 1;
    return [
      { text: <>Look: {nw(<T e={e} />)}. The left side must be at least {e.c}. The balance leans to the left.</>, pic: <IqBal e={e} /> },
      { text: <>Is {nw(`x = ${y}`)} right? Put {y} in place of x: {nw(tried(e, y))} = {leftAt(e, y)}. That is at least {e.c}: <b>yes</b>.</>, work: [{ k: `x = ${y}`, s: `${tried(e, y)} = ${leftAt(e, y)}`, at: 'place' }, { s: `${leftAt(e, y)} ≥ ${e.c}:\u00a0[yes]`, at: 'least' }] },
      { text: <>And {nw(`x = ${z}`)}? {nw(tried(e, z))} = {leftAt(e, z)}. That is less than {e.c}: <b>no</b>.</>, work: [{ k: `x = ${z}`, s: `${tried(e, z)} = ${leftAt(e, z)}`, at: 'And' }, { s: `${leftAt(e, z)} ≥ ${e.c}: no`, at: 'less' }] },
      { text: <>An equation has one right number. An inequality has very many: here, all the numbers from {e.s} on.</>, pic: <IqLine e={e} open hide />, work: [{ ...X('≥', e.s), at: 'all' }] },
    ];
  } },
  { id: 'iq3', examples: [], iq: ['line'], plv: 1, part: 'basic', title: 'The answer on the line', sub: 'It is an interval', pages: () => {
    const g = freshRng(), a = g.int(1, 6), b = g.int(-5, 3), A = setOf({ a: 1, sg: '≥', s: a }), B = setOf({ a: 1, sg: '<', s: b });
    return [
      { text: <>{nw(`x ≥ ${a}`)}. Start at {a}. It is in, so a full dot, and then all the numbers to the <b>right</b>.</>, pic: <IvFig iv={A} hide open /> },
      { text: <>It is an interval: {nw(ivText(A))}. A square bracket, because {a} is in. Infinity always takes a round one.</>, pic: <IvFig iv={A} open from={0.34} />, work: [{ s: `x ≥ ${a} → [${ivText(A)}]`, big: true, at: 'interval' }] },
      { text: <>{nw(`x < ${num(b)}`)}. Now {num(b)} is out, and we go to the <b>left</b>: {nw(ivText(B))}.</>, pic: <IvFig iv={B} open />, work: [{ s: `x < ${num(b)} → [${ivText(B)}]`, big: true, at: 'left' }] },
    ];
  } },
  { id: 'iq4', examples: [], iq: ['take'], plv: 1, part: 'basic', title: 'Take away on both sides', sub: 'It leans the same way', pages: () => {
    const g = freshRng(), e = makeIq(g, '≥'), h = makeIq(g, '<');
    return [
      { text: <>{nw(<T e={e} />)}. The left side is the heavy one.</>, pic: <IqBal e={e} /> },
      { text: <>Take {e.b} off <b>both</b> sides. The left side is still the heavy one, so the sign stays the same.</>, pic: <IqBal e={e} rm={2} />, work: [{ k: `−${e.b} on both sides`, l: <IqT a={e.a} sg={e.sg} c={e.c - e.b} />, at: 'both' }] },
      { text: <>Another one: {nw(<T e={h} />)}. Here the right side is heavy. Take {h.b} off both: {nw(iqText(h.a, 0, h.sg, h.c - h.b))}.</>, pic: <IqBal e={h} rm={2} />, work: [{ k: `−${h.b} on both sides`, l: <IqT a={h.a} sg={h.sg} c={h.c - h.b} />, at: 'both' }] },
    ];
  } },
  { id: 'iq5', examples: [], iq: ['share', 'solve'], plv: 1, part: 'basic', title: 'Solve it all', sub: 'Take away, then share', pages: () => {
    const g = freshRng(), e = makeIq(g, '≥'), h = makeIq(g, '<');
    return [
      { text: <>{nw(<T e={e} />)}. First take {e.b} off both sides: {nw(iqText(e.a, 0, e.sg, e.c - e.b))}.</>, pic: <IqBal e={e} rm={2} />, work: [{ ...iqWork(e)[0] }] },
      { text: <>Now share both sides into {e.a} equal groups. One box is at least {e.s}. So {nw(`x ≥ ${e.s}`)}.</>, pic: <IqBal e={e} rm={2} grp one />, work: [{ ...iqWork(e)[1] }] },
      { text: <>On the line: from {e.s} on, and {e.s} is in. The interval is {nw(ivText(setOf(e)))}.</>, pic: <IqLine e={e} open />, work: [{ k: 'Interval', s: `[${ivText(setOf(e))}]`, at: 'interval' }] },
      { text: <>Another one: {nw(<T e={h} />)}. Take {h.b} off both sides, then divide by {h.a}. So {nw(`x < ${h.s}`)}.</>, pic: <IqLine e={h} open />, work: iqWork(h) },
    ];
  } },
  // ——— Advanced ———
  { id: 'iq6', examples: [], iq: ['keep'], plv: 2, part: 'advanced', title: 'A minus turns the sign', sub: 'The numbers jump over zero', pages: () => {
    const g = freshRng(), p = g.int(1, 3), q = p + g.int(2, 3), k = g.int(2, 4), s = g.int(2, 5);
    return [
      { text: <>{p} is less than {q}. Now put a minus on both. They jump over zero, and −{p} is <b>more</b> than −{q}.</>, pic: <IqJump p={p} q={q} open />, work: [{ s: `${p} < ${q}`, at: 'less' }, { s: `−${p} > −${q}`, big: true, at: 'more' }] },
      { text: <>So when we multiply or divide by a <b>negative</b> number, the sign turns around: ≥ becomes ≤, and &lt; becomes &gt;.</>, work: [{ s: '≥ → ≤', at: 'becomes' }, { s: '< → >', at: 'and' }] },
      { text: <>Look: {nw(<IqT a={-k} sg="≥" c={-k * s} />)}. Divide by −{k}, and turn the sign: {nw(`x ≤ ${s}`)}.</>, pic: <IvFig iv={setOf({ a: 1, sg: '≤', s })} open />, work: [{ k: `÷ (−${k})`, ...X('≤', s), at: 'turn' }] },
      { text: <>With a <b>positive</b> number the sign stays: {nw(<IqT a={k} sg="≥" c={k * s} />)}, so {nw(`x ≥ ${s}`)}.</>, pic: <IvFig iv={setOf({ a: 1, sg: '≥', s })} open />, work: [{ k: `÷ ${k}`, ...X('≥', s), at: 'stays' }] },
    ];
  } },
  { id: 'iq7', examples: [], iq: ['minus', 'answer'], plv: 2, part: 'advanced', title: 'Solve it with a minus', sub: 'Do not forget to turn it', pages: () => {
    const g = freshRng(), e = makeIq(g, g.pick(SGS), true), h = makeIq(g, g.pick(SGS), true), o = outSg(e), x = ['≥', '>'].includes(o) ? e.s + 1 : e.s - 1;
    return [
      { text: <>{nw(<T e={e} />)}. Take {e.b} off both sides. The sign stays: {nw(iqText(e.a, 0, e.sg, e.c - e.b))}.</>, work: [{ ...iqWork(e)[0] }] },
      { text: <>Now divide by {num(e.a)}. It is negative, so {e.sg} becomes {turn(e.sg)}. So {nw(`x ${o} ${num(e.s)}`)}.</>, pic: <IqLine e={e} open />, work: [{ ...iqWork(e)[1] }] },
      { text: <>Check with a number from the interval, {num(x)}: {nw(tried(e, x))} = {num(leftAt(e, x))}, and {num(leftAt(e, x))} {e.sg} {num(e.c)}. Right!</>, pic: <IqLine e={e} x={x} told open from={0.62} />, work: [{ k: `x = ${num(x)}`, s: `${tried(e, x)} = ${num(leftAt(e, x))}`, at: 'Check' }, { s: `${num(leftAt(e, x))} ${e.sg} ${num(e.c)}\u00a0[✓]`, at: 'Right' }] },
      { text: <>Another one: {nw(<T e={h} />)}. Take {h.b} off both sides, divide by {num(h.a)}, turn the sign. So {nw(ivText(setOf(h)))}.</>, pic: <IqLine e={h} open />, work: iqWork(h) },
    ];
  } },
  { id: 'iq8', examples: [], iq: ['whole'], plv: 2, part: 'advanced', title: 'Only whole numbers', sub: 'The smallest, the biggest', pages: () => {
    const g = freshRng(), e = makeIq(g, '>'), h = makeIq(g, '≤');
    return [
      { text: <>{nw(<T e={e} />)}. We solve it: {nw(`x > ${e.s}`)}.</>, pic: <IqLine e={e} open />, work: iqWork(e).map(w => ({ ...w, at: 'solve' })) },
      { text: <>Which is the <b>smallest</b> whole number? Not {e.s}: it is out. The next one, {e.s + 1}.</>, pic: <IqLine e={e} x={e.s + 1} told open from={0.62} />, work: [{ k: 'Smallest', s: `[${e.s + 1}]`, at: 'next' }] },
      { text: <>{nw(<T e={h} />)} gives {nw(`x ≤ ${h.s}`)}. Now {h.s} is in, so the <b>biggest</b> whole number is {h.s} itself.</>, pic: <IqLine e={h} x={h.s} told open />, work: [{ ...X('≤', h.s), at: 'gives' }, { k: 'Biggest', s: `[${h.s}]`, at: 'biggest' }] },
    ];
  } },
  { id: 'iq9', examples: [], iq: ['story'], plv: 3, part: 'advanced', title: 'In real life', sub: 'Money, weeks and a record', pages: () => {
    const g = freshRng(), of = (sg: Sg): IqEx => { const a = g.int(2, 5), b = g.int(2, 9), s = g.int(3, 8); return { a, b, c: a * s + b, sg, s, lo: 0, hi: s + 4, x: s }; }, t = of('≤'), w = of('≥');
    return [
      { text: <>A taxi costs {t.b} dollars, and {t.a} more for every mile. You have {t.c} dollars. You can pay <b>at most</b> {t.c}.</>, work: [{ k: 'We write', l: <T e={t} />, at: 'most' }] },
      { text: <>Take {t.b} off both sides, divide by {t.a}. So {nw(`x ≤ ${t.s}`)}: at most {t.s} miles.</>, pic: <IqLine e={t} open />, work: iqWork(t) },
      { text: <>You have {w.b} dollars and save {w.a} every week. A game costs {w.c}. You need <b>at least</b> {w.c}.</>, work: [{ k: 'We write', l: <T e={w} />, at: 'least' }] },
      { text: <>Solve it the same way: {nw(`x ≥ ${w.s}`)}. After {w.s} weeks you can buy it.</>, pic: <IqLine e={w} open />, work: iqWork(w).map(q => ({ ...q, at: 'same' })) },
    ];
  } },
];
