"use client";

// (it. 1029) Union & intersection — grade 8, Algebra: in both; what they share; both together; one inside the other; touching and
// apart; then (Advanced) and / or, without an end, whole numbers, real life. The two come down over the line before the
// child's eyes, then the part they share lights up (or both melt into one); new numbers every time
import { type LessonDef } from './lessonExamples';
import { AB, UnFig, UnName } from '../model/unModel';
import { freshRng, type Rng } from '../model/probModel';
import { has, ivText, num, wholes, type Iv } from '../../operations/grade8/ivGeo';
import { capText, cupText, inter, isPt, oneOf, pairOf, tryOf, union } from '../../operations/grade8/unGeo';

const nw = (t: React.ReactNode) => <span className="whitespace-nowrap">{t}</span>;
const cl = (a: number, b: number, li = true, ri = true): Iv => ({ a, b, li, ri });
// (a clear pair: they share at least one whole step)
const clear = (g: Rng, t: number, lv: number) => pairOf(g, t, lv);
const cap = (A: Iv, B: Iv) => ({ l: <UnName A={A} B={B} op={0} />, big: true }), cup = (A: Iv, B: Iv) => ({ l: <UnName A={A} B={B} op={1} />, big: true });

export const UN_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'un1', examples: [], un: ['both'], plv: 0, part: 'basic', title: 'In both of them', sub: 'Two intervals, one line', pages: () => {
    const g = freshRng(), [A, B] = clear(g, 0, 0), x = tryOf(A, B), y = oneOf(A, B);
    return [
      { text: <>Two intervals on the same line: <AB n="A" v={A} />, and under it <AB n="B" v={B} />.</>, pic: <UnFig A={A} B={B} open /> },
      { text: <>Take the number {num(x)}. It is in A, and it is in B: it is in <b>both</b>.</>, pic: <UnFig A={A} B={B} x={x} told open from={0.82} />, work: [{ k: `x = ${num(x)}`, s: '[in both]', at: 'both' }] },
      { text: <>Take {num(y)}. It is {has(A, y) ? 'in A, but not in B' : 'in B, but not in A'}: only in <b>one</b>.</>, pic: <UnFig A={A} B={B} x={y} told open from={0.82} />, work: [{ k: `x = ${num(y)}`, s: 'only in one', at: 'only' }] },
    ];
  } },
  { id: 'un2', examples: [], un: ['cap'], plv: 0, part: 'basic', title: 'The intersection', sub: 'Only what they share', pages: () => {
    const g = freshRng(), a = g.int(0, 4), p = g.int(2, 3), q = g.int(2, 3), A = cl(a, a + p + q), B = cl(a + p, a + p + q + 3, true, false), [C, D] = clear(g, 0, 1), c = inter(C, D) as Iv;
    return [
      { text: <><AB n="A" v={A} /> and <AB n="B" v={B} />. Look at the part they share: it lights up.</>, pic: <UnFig A={A} B={B} op={0} hide open /> },
      { text: <>It goes from {num(B.a!)} to {num(A.b!)}. We call it the <b>intersection</b>, and write {nw('A ∩ B')} = {nw(capText(inter(A, B)))}.</>, pic: <UnFig A={A} B={B} op={0} open from={0.72} />, work: [{ ...cap(A, B), at: 'write' }] },
      { text: <>An end of it is in only if it is in A <b>and</b> in B.</>, work: [{ s: 'in A and in B → in', at: 'and' }] },
      { text: <>Another one: <AB n="A" v={C} />, <AB n="B" v={D} />. {num(c.a!)} is {c.li ? 'in both, so in' : 'not in both, so out'}. {num(c.b!)} is {c.ri ? 'in both, so in' : 'not in both, so out'}. They share {nw(ivText(c))}.</>, pic: <UnFig A={C} B={D} op={0} open />, work: [{ ...cap(C, D), at: 'share' }] },
    ];
  } },
  { id: 'un3', examples: [], un: ['cup', 'either'], plv: 0, part: 'basic', title: 'The union', sub: 'Both together', pages: () => {
    const g = freshRng(), [A, B] = clear(g, 0, 0), [C, D] = clear(g, 0, 1), y = oneOf(A, B);
    return [
      { text: <><AB n="A" v={A} /> and <AB n="B" v={B} />. Now put them <b>together</b>: they melt into one.</>, pic: <UnFig A={A} B={B} op={1} hide open /> },
      { text: <>We call it the <b>union</b>, and write {nw('A ∪ B')} = {nw(cupText(union(A, B)))}.</>, pic: <UnFig A={A} B={B} op={1} open from={0.72} />, work: [{ ...cup(A, B), at: 'write' }] },
      { text: <>{num(y)} is only in one of them, and that is enough: it is in the union.</>, pic: <UnFig A={A} B={B} op={1} x={y} told open from={0.82} />, work: [{ k: `x = ${num(y)}`, s: '[in the union]', at: 'enough' }] },
      { text: <>Another one: <AB n="A" v={C} />, <AB n="B" v={D} />. Together: {nw(cupText(union(C, D)))}.</>, pic: <UnFig A={C} B={D} op={1} open />, work: [{ ...cup(C, D), at: 'Together' }] },
    ];
  } },
  { id: 'un4', examples: [], un: ['capIn', 'cupIn'], plv: 1, part: 'basic', title: 'One inside the other', sub: 'The small one, the big one', pages: () => {
    const g = freshRng(), [A, B] = clear(g, 1, 0);
    return [
      { text: <><AB n="A" v={A} /> and <AB n="B" v={B} />. One is all inside the other.</>, pic: <UnFig A={A} B={B} open /> },
      { text: <>What do they share? All of the <b>small</b> one: {nw(capText(inter(A, B)))}.</>, pic: <UnFig A={A} B={B} op={0} open from={0.5} />, work: [{ ...cap(A, B), at: 'small' }] },
      { text: <>And together they are the <b>big</b> one: {nw(cupText(union(A, B)))}.</>, pic: <UnFig A={A} B={B} op={1} open from={0.5} />, work: [{ ...cup(A, B), at: 'big' }] },
    ];
  } },
  { id: 'un5', examples: [], un: ['capFar', 'cupFar'], plv: 1, part: 'basic', title: 'Touching and apart', sub: 'One number, or nothing', pages: () => {
    const g = freshRng(), a = g.int(-4, 3), A = cl(a, a + 3), B = cl(a + 3, a + 6), C = cl(a, a + 3, true, false), [D, E] = clear(g, 3, 1);
    return [
      { text: <>They touch at {num(a + 3)}, and it is in both. They share <b>one single number</b>: {nw(`{${num(a + 3)}}`)}.</>, pic: <UnFig A={A} B={B} op={0} open />, work: [{ ...cap(A, B), at: 'single' }] },
      { text: <>But if {num(a + 3)} is out of one of them, they share <b>nothing</b>. We write ∅, the empty set.</>, pic: <UnFig A={C} B={B} op={0} open />, work: [{ ...cap(C, B), at: 'write' }] },
      { text: <>Here there is a <b>gap</b> between them: again they share nothing.</>, pic: <UnFig A={D} B={E} op={0} open />, work: [{ ...cap(D, E), at: 'nothing' }] },
      { text: <>And together? The gap stays, so we write two pieces: {nw(cupText(union(D, E)))}.</>, pic: <UnFig A={D} B={E} op={1} open from={0.5} />, work: [{ ...cup(D, E), at: 'write' }] },
    ];
  } },
  // ——— Advanced ———
  { id: 'un6', examples: [], un: ['sign'], plv: 2, part: 'advanced', title: 'And, or', sub: 'Two little words', pages: () => {
    const g = freshRng(), [A, B] = clear(g, 0, 1);
    return [
      { text: <>The word <b>and</b>: in A and in B. It keeps only what is in both. That is ∩, the intersection.</>, pic: <UnFig A={A} B={B} op={0} open />, work: [{ s: 'and → ∩', big: true, at: 'intersection' }] },
      { text: <>The word <b>or</b>: in A or in B. It takes everything. That is ∪, the union.</>, pic: <UnFig A={A} B={B} op={1} open from={0.5} />, work: [{ s: 'or → ∪', big: true, at: 'union' }] },
      { text: <>Look at the signs: ∪ is open at the top, like a <b>cup</b> you fill with everything. ∩ is turned over.</>, work: [{ s: '∪ holds everything', at: 'cup' }] },
    ];
  } },
  { id: 'un7', examples: [], un: ['capRay', 'cupRay'], plv: 2, part: 'advanced', title: 'With infinity', sub: 'When one never stops', pages: () => {
    const g = freshRng(), a = g.int(-5, 2), b = a + g.int(3, 5), A: Iv = { a: null, b, li: false, ri: true }, B: Iv = { a, b: null, li: false, ri: false }, C: Iv = { a: b, b: null, li: true, ri: false };
    return [
      { text: <><AB n="A" v={A} /> comes from the far left, <AB n="B" v={B} /> goes to the far right. They share a piece in the middle: {nw(capText(inter(A, B)))}.</>, pic: <UnFig A={A} B={B} op={0} open />, work: [{ ...cap(A, B), at: 'middle' }] },
      { text: <>Together they cover the <b>whole line</b>. We write ℝ: all the numbers.</>, pic: <UnFig A={A} B={B} op={1} open from={0.5} />, work: [{ ...cup(A, B), at: 'write' }] },
      { text: <>Both to the right: <AB n="A" v={C} />, <AB n="B" v={B} />. They share the one that starts later: {nw(capText(inter(C, B)))}.</>, pic: <UnFig A={C} B={B} op={0} open />, work: [{ ...cap(C, B), at: 'later' }] },
      { text: <>And together, the one that starts first: {nw(cupText(union(C, B)))}.</>, pic: <UnFig A={C} B={B} op={1} open from={0.5} />, work: [{ ...cup(C, B), at: 'first' }] },
    ];
  } },
  { id: 'un8', examples: [], un: ['count'], plv: 2, part: 'advanced', title: 'Whole numbers they share', sub: 'First the intersection, then count', pages: () => {
    const g = freshRng(), one = (): [Iv, Iv, number[]] => { for (;;) { const [A, B] = clear(g, 0, 1), c = inter(A, B), L = c && !isPt(c) ? wholes(c) : []; if (L.length > 1) return [A, B, L]; } };
    const [A, B, L] = one(), [C, D, M] = one();
    return [
      { text: <>Which whole numbers are in both? First what they share: {nw(capText(inter(A, B)))}.</>, pic: <UnFig A={A} B={B} op={0} open />, work: [{ ...cap(A, B), at: 'share' }] },
      { text: <>Now count in it: {L.map(num).join(', ')}. That makes {L.length}. Mind the ends!</>, work: [{ k: 'Whole numbers', s: L.map(num).join(', '), at: 'count' }, { k: 'That makes', s: `[${L.length}]`, at: 'makes' }] },
      { text: <>Another one: they share {nw(capText(inter(C, D)))}, with {M.map(num).join(', ')} in it. That makes {M.length}.</>, pic: <UnFig A={C} B={D} op={0} open />, work: [{ ...cap(C, D), at: 'share' }, { k: 'Whole numbers', s: M.map(num).join(', '), at: 'with' }, { k: 'That makes', s: `[${M.length}]`, at: 'makes' }] },
    ];
  } },
  { id: 'un9', examples: [], un: ['story'], plv: 3, part: 'advanced', title: 'In real life', sub: 'Open doors and a fridge', pages: () => {
    const g = freshRng(), a = g.int(8, 10), b = a + 7, c = a + g.int(2, 4), d = b + 2, A = cl(a, b), B = cl(c, d), M = cl(2, 8), J = cl(5, 12), S = cl(a, a + 3), T = cl(a + 5, a + 8);
    return [
      { text: <>The library is open from {a} to {b} o’clock, the pool from {c} to {d}. <b>Both</b> are open from {c} to {b}.</>, pic: <UnFig A={A} B={B} op={0} open />, work: [{ ...cap(A, B), at: 'open' }] },
      { text: <>At least <b>one</b> of them is open from {a} to {d}.</>, pic: <UnFig A={A} B={B} op={1} open from={0.5} />, work: [{ ...cup(A, B), at: 'one' }] },
      { text: <>Milk keeps from 2 to 8 degrees, juice from 5 to 12. In the same fridge: from 5 to 8.</>, pic: <UnFig A={M} B={J} op={0} open />, work: [{ ...cap(M, J), at: 'same' }] },
      { text: <>A shop with a lunch break: open from {a} to {a + 3}, and from {a + 5} to {a + 8}. Two pieces, with a gap.</>, pic: <UnFig A={S} B={T} op={1} open />, work: [{ ...cup(S, T), at: 'Two' }] },
    ];
  } },
];
