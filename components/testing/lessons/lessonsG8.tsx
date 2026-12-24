"use client";

// (it. 1065, Julian: "lessons and tests for the five new subjects") the lessons of Like terms, Short formulas, Factoring, Algebraic
// fractions and Quadratic equations — grade 8, Algebra. Each: Learn (the boards' own pictures, growing as the voice reads, the working
// under them), then Show me and Try it with the questions of g8Model (`g8`); new numbers every time
import { type LessonDef } from './lessonExamples';
import { freshRng } from '../model/probModel';
import { AfPic, FcPic, FmPic, LtPic, QdPic, makeAfE, makeFcE, makeFmE, makeLtE } from '../model/g8Model';
import { LtT, ltAt, ltText } from '../../operations/grade8/ltGeo';
import { fmText } from '../../operations/grade8/fmGeo';
import { fcText } from '../../operations/grade8/fcGeo';
import { AfSeg, afText } from '../../operations/grade8/afGeo';
import { eqText, fv, makeQd, qdText, xm } from '../../operations/grade8/qdGeo';

const M = ({ s }: { s: string }) => <span className="whitespace-nowrap"><LtT s={s} /></span>;

// ════════════════════ Like terms ════════════════════
export const LT_LESSONS: LessonDef[] = [
  { id: 'lt1', examples: [], g8: ['like'], plv: 0, part: 'basic', title: 'Like terms', sub: 'The same letter, the same power', pages: () => {
    const g = freshRng(), a = g.int(2, 5), b = g.int(2, 5);
    return [
      { text: <>{a}x means {a} times x: {a} purple tiles, each one an x. {b}x is {b} more of them.</>, pic: <LtPic e={{ k: 0, a, b, c: 0, d: 0 }} open />, work: [{ l: <M s={`${a}x = ${Array(a).fill('x').join(' + ')}`} />, at: 'means' }] },
      { text: <>{a}x and {b}x are <b>like terms</b>: the same letter, x. Like terms can be put together.</>, work: [{ l: <M s={`${a}x,  ${b}x`} />, big: true, at: 'like' }] },
      { text: <>{a}x and {a}y are not like terms: the letters are different. And {a}x and {a}x² are not either: x squared is another tile.</>, work: [{ l: <M s={`${a}x,  ${a}y,  ${a}x²`} />, at: 'not' }] },
      { text: <>Plain numbers are like terms with each other: {a} and {b} make {a + b}.</>, work: [{ l: <M s={`${a} + ${b} = ${a + b}`} />, at: 'numbers' }] },
    ];
  } },
  { id: 'lt2', examples: [], g8: ['add', 'take'], plv: 0, part: 'basic', title: 'Add and take away', sub: 'Only the number in front changes', pages: () => {
    const g = freshRng(), e = makeLtE(g, 0), h = makeLtE(g, 1), T = ltText(e), H = ltText(h);
    return [
      { text: <>{T.q}. Count the tiles: {e.a} and {e.b} more make {e.a + e.b}. So {T.ans}.</>, pic: <LtPic e={e} open />, work: [{ l: <M s={`${T.q} = ${T.mid}`} />, at: 'Count' }, { l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] },
      { text: <>The letter stays the same: x. Only the number in front changes.</>, pic: <LtPic e={e} /> },
      { text: <>{H.q}. Take {h.b} tiles away from {h.a}: {h.a - h.b} are left. So {H.ans}.</>, pic: <LtPic e={h} open />, work: [{ l: <M s={`${H.q} = ${H.mid}`} />, at: 'Take' }, { l: <M s={`= ${H.ans}`} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'lt3', examples: [], g8: ['mix'], plv: 1, part: 'basic', title: 'x terms and numbers', sub: 'Each with its own kind', pages: () => {
    const g = freshRng(), e = makeLtE(g, 2), T = ltText(e);
    return [
      { text: <>{T.q}. There are x terms and plain numbers, mixed up.</>, pic: <LtPic e={e} open />, work: [{ l: <M s={T.q} />, at: 'mixed' }] },
      { text: <>Put each kind together: the x terms first, then the numbers.</>, pic: <LtPic e={e} />, work: [{ l: <M s={`= ${T.mid}`} />, at: 'together' }] },
      { text: <>{e.a} + {e.b} = {e.a + e.b} x, and {e.c} + {e.d} = {e.c + e.d}. So {T.ans}. An x and a number can not be put together.</>, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'lt4', examples: [], g8: ['two'], plv: 1, part: 'basic', title: 'Two letters', sub: 'x with x, y with y', pages: () => {
    const g = freshRng(), e = makeLtE(g, 3), T = ltText(e);
    return [
      { text: <>{T.q}. Purple tiles are x, green tiles are y.</>, pic: <LtPic e={e} open />, work: [{ l: <M s={T.q} />, at: 'Purple' }] },
      { text: <>The x terms go with the x terms, the y terms with the y terms: {T.ans}.</>, pic: <LtPic e={e} />, work: [{ l: <M s={`= ${T.mid}`} />, at: 'go' }, { l: <M s={`= ${T.ans}`} />, big: true, at: 'terms:' }] },
    ];
  } },
  { id: 'lt5', examples: [], g8: ['times', 'xx'], plv: 2, part: 'advanced', title: 'Times', sub: 'A number times x, x times x', pages: () => {
    const g = freshRng(), e = makeLtE(g, 4), h = makeLtE(g, 5), T = ltText(e), H = ltText(h);
    return [
      { text: <>{T.q} is {e.b}x, {e.a} times over: {T.mid}. So {T.ans}.</>, pic: <LtPic e={e} open />, work: [{ l: <M s={`${T.q} = ${T.mid}`} />, at: 'over' }, { l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] },
      { text: <>{H.q}: multiply the numbers, {h.a} · {h.b} = {h.a * h.b}, and x times x is x squared: a square tile. So {H.ans}.</>, pic: <LtPic e={h} open />, work: [{ l: <M s={`${H.q} = ${H.mid}`} />, at: 'multiply' }, { l: <M s={`= ${H.ans}`} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'lt6', examples: [], g8: ['brk'], plv: 2, part: 'advanced', title: 'Open the bracket', sub: 'Everything inside, times the number', pages: () => {
    const g = freshRng(), e = makeLtE(g, 6), T = ltText(e);
    return [
      { text: <>{T.q} is the bracket {e.a} times over: {T.mid}.</>, pic: <LtPic e={e} open />, work: [{ l: <M s={`${T.q} = ${T.mid}`} />, at: 'over' }] },
      { text: <>So {e.a} times x, and {e.a} times {e.b}: {T.ans}. Everything inside the bracket is multiplied.</>, pic: <LtPic e={e} />, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'lt7', examples: [], g8: ['value'], plv: 3, part: 'advanced', title: 'The value at x', sub: 'Shorter first, then the number', pages: () => {
    const g = freshRng(), e = makeLtE(g, 2), x = g.int(2, 5), T = ltText(e), v = ltAt(e, x);
    return [
      { text: <>What is {T.q} when x = {x}? First make it shorter: {T.ans}.</>, pic: <LtPic e={e} open />, work: [{ l: <M s={`${T.q} = ${T.ans}`} />, at: 'shorter' }] },
      { text: <>Now put {x} in place of x: {v.ans} = {v.av}. The long way gives the same, {v.qv}, with more work.</>, work: [{ s: `${v.ans} = [${v.av}]`, big: true, at: 'place' }, { s: `${v.q} = ${v.qv}`, at: 'long' }] },
    ];
  } },
];

// ════════════════════ Short formulas ════════════════════
export const FM_LESSONS: LessonDef[] = [
  { id: 'fm1', examples: [], g8: ['sqp', 'mid'], plv: 0, part: 'basic', title: 'The square of a sum', sub: '(a + b)² = a² + 2ab + b²', pages: () => {
    const g = freshRng(), e = makeFmE(g, 0), T = fmText(e), b = e.p;
    return [
      { text: <>{T.q} is a square with side x + {b}. Its area is made of four pieces.</>, pic: <FmPic e={e} open />, work: [{ l: <M s={`${T.q} = (x + ${b})(x + ${b})`} />, at: 'square' }] },
      { text: <>A big square, x squared. Two strips, {b}x each. A small square, {b} squared, that is {b * b}.</>, pic: <FmPic e={e} />, work: [{ l: <M s={`= ${T.pieces}`} />, at: 'strips' }] },
      { text: <>Together: {T.ans}. The rule: a plus b, squared, is a squared, plus twice a b, plus b squared.</>, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'Together' }, { l: <M s={T.rule} />, at: 'rule' }] },
    ];
  } },
  { id: 'fm2', examples: [], g8: ['sqm'], plv: 1, part: 'basic', title: 'The square of a difference', sub: '(a − b)² = a² − 2ab + b²', pages: () => {
    const g = freshRng(), e = makeFmE(g, 1), T = fmText(e), b = e.p;
    return [
      { text: <>{T.q}: from the big square x squared, take away two strips of {b}x.</>, pic: <FmPic e={e} open />, work: [{ l: <M s={T.q} />, at: 'take' }] },
      { text: <>The two strips overlap in a small square, taken away twice. So it comes back once: plus {b * b}.</>, pic: <FmPic e={e} />, work: [{ l: <M s={`= ${T.pieces}`} />, at: 'overlap' }] },
      { text: <>So {T.ans}. Only the middle term has a minus.</>, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }, { l: <M s={T.rule} />, at: 'middle' }] },
    ];
  } },
  { id: 'fm3', examples: [], g8: ['diff'], plv: 1, part: 'basic', title: 'Difference times sum', sub: '(a − b)(a + b) = a² − b²', pages: () => {
    const g = freshRng(), e = makeFmE(g, 2), T = fmText(e), b = e.p;
    return [
      { text: <>{T.q}. Multiply: x times x, then minus {b}x and plus {b}x, then minus {b * b}.</>, pic: <FmPic e={e} open />, work: [{ l: <M s={`${T.q} = x² + ${b}x − ${b}x − ${b * b}`} />, at: 'Multiply' }] },
      { text: <>The middle terms cancel. Only {T.ans} is left: a difference of squares.</>, pic: <FmPic e={e} />, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'Only' }, { l: <M s={T.rule} />, at: 'difference' }] },
    ];
  } },
  { id: 'fm4', examples: [], g8: ['pq'], plv: 2, part: 'advanced', title: '(x + p)(x + q)', sub: 'Add them, multiply them', pages: () => {
    const g = freshRng(), e = makeFmE(g, 3), T = fmText(e);
    return [
      { text: <>{T.q}: a rectangle, x + {e.p} by x + {e.q}. Four pieces: x squared, {e.p}x, {e.q}x and {e.p * e.q}.</>, pic: <FmPic e={e} open />, work: [{ l: <M s={`${T.q} = ${T.pieces}`} />, at: 'Four' }] },
      { text: <>In the middle, {e.p} + {e.q} = {e.p + e.q}. At the end, {e.p} · {e.q} = {e.p * e.q}. So {T.ans}.</>, pic: <FmPic e={e} />, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'fm5', examples: [], g8: ['rule', 'value'], plv: 3, part: 'advanced', title: 'Quick with formulas', sub: 'The right one, and a value', pages: () => {
    const g = freshRng(), b = g.int(2, 5), x = g.int(5, 9);
    return [
      { text: <>The three formulas: a plus b, squared; a minus b, squared; and a minus b, times a plus b.</>, work: [{ l: <M s="(a + b)² = a² + 2ab + b²" />, at: 'three' }, { l: <M s="(a − b)² = a² − 2ab + b²" />, at: 'squared;' }, { l: <M s="(a − b)(a + b) = a² − b²" />, at: 'times' }] },
      { text: <>They help with numbers too: {x}² − {b}² is ({x} − {b}) times ({x} + {b}), that is {x - b} · {x + b} = {x * x - b * b}.</>, work: [{ s: `${x}² − ${b}² = ${x - b} · ${x + b} = [${x * x - b * b}]`, big: true, at: 'help' }] },
    ];
  } },
];

// ════════════════════ Factoring ════════════════════
export const FC_LESSONS: LessonDef[] = [
  { id: 'fc1', examples: [], g8: ['common', 'num'], plv: 0, part: 'basic', title: 'The common number', sub: 'Take it out in front', pages: () => {
    const g = freshRng(), e = makeFcE(g, 0), T = fcText(e);
    return [
      { text: <>Factoring is opening a bracket, read backwards: we write it as a product.</>, pic: <FcPic e={e} open /> },
      { text: <>{T.q}. {e.a} goes into both terms: {T.mid}.</>, work: [{ l: <M s={`${T.q} = ${T.mid}`} />, at: 'goes' }] },
      { text: <>Take {e.a} out in front: {T.ans}. Check: opening it again gives {T.q}.</>, pic: <FcPic e={e} />, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'Take' }] },
    ];
  } },
  { id: 'fc2', examples: [], g8: ['xx'], plv: 1, part: 'basic', title: 'Take x out', sub: 'x is in both', pages: () => {
    const g = freshRng(), e = makeFcE(g, 1), T = fcText(e);
    return [
      { text: <>{T.q}: a square and a strip, side by side. x is in both: {T.mid}.</>, pic: <FcPic e={e} open />, work: [{ l: <M s={`${T.q} = ${T.mid}`} />, at: 'both' }] },
      { text: <>Together they make a rectangle, x by x + {e.b}. So {T.ans}.</>, pic: <FcPic e={e} />, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'fc3', examples: [], g8: ['two'], plv: 1, part: 'basic', title: 'Two squares', sub: 'a² − b² = (a − b)(a + b)', pages: () => {
    const g = freshRng(), e = makeFcE(g, 2), T = fcText(e);
    return [
      { text: <>{T.q}. {e.b * e.b} is {e.b} squared: a square minus a square.</>, pic: <FcPic e={e} open />, work: [{ l: <M s={`${T.q} = ${T.mid}`} />, at: 'square' }] },
      { text: <>Cut and move the piece: it makes a rectangle, x − {e.b} by x + {e.b}. So {T.ans}.</>, pic: <FcPic e={e} />, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }, { l: <M s={T.rule} />, at: 'rectangle' }] },
    ];
  } },
  { id: 'fc4', examples: [], g8: ['sq'], plv: 2, part: 'advanced', title: 'A perfect square', sub: 'a² + 2ab + b² = (a + b)²', pages: () => {
    const g = freshRng(), e = makeFcE(g, 3), T = fcText(e);
    return [
      { text: <>{T.q}. x squared, {e.b} squared, and twice x times {e.b} in the middle.</>, pic: <FcPic e={e} open />, work: [{ l: <M s={`${T.q} = ${T.mid}`} />, at: 'middle' }] },
      { text: <>The pieces make one square, with side x + {e.b}. So {T.ans}.</>, pic: <FcPic e={e} />, work: [{ l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'fc5', examples: [], g8: ['pair', 'pq'], plv: 2, part: 'advanced', title: 'Two numbers', sub: 'Added, multiplied', pages: () => {
    const g = freshRng(), e = makeFcE(g, 4), T = fcText(e), s = e.b + e.q, m = e.b * e.q;
    return [
      { text: <>{T.q}. We look for two numbers: added they make {s}, multiplied they make {m}.</>, pic: <FcPic e={e} open />, work: [{ l: <M s={T.q} />, at: 'look' }] },
      { text: <>They are {e.b} and {e.q}: {T.mid}. So {T.ans}.</>, pic: <FcPic e={e} />, work: [{ l: <M s={T.mid} />, at: 'They' }, { l: <M s={`= ${T.ans}`} />, big: true, at: 'So' }] },
    ];
  } },
];

// ════════════════════ Algebraic fractions ════════════════════
export const AF_LESSONS: LessonDef[] = [
  { id: 'af1', examples: [], g8: ['zero'], plv: 0, part: 'basic', title: 'Fractions with x', sub: 'Never 0 on the bottom', pages: () => {
    const g = freshRng(), a = g.int(1, 9), b = g.int(1, 6);
    return [
      { text: <>A fraction can have x on top or on the bottom. It works like a fraction of numbers.</>, pic: <span className="text-[2.2rem]"><AfSeg s={[[`x + ${a}`, `x − ${b}`]]} /></span> },
      { text: <>But we can never divide by 0. The bottom, x − {b}, is 0 when x = {b}. So here x can be any number but {b}.</>, work: [{ l: <M s={`x − ${b} = 0`} />, at: 'bottom' }, { s: `x ≠ [${b}]`, big: true, at: 'any' }] },
    ];
  } },
  { id: 'af2', examples: [], g8: ['simp', 'cf'], plv: 1, part: 'basic', title: 'Simplify', sub: 'The same on top and bottom goes', pages: () => {
    const g = freshRng(), e = makeAfE(g, 1), h = makeAfE(g, 0), T = afText(e), H = afText(h);
    return [
      { text: <>Write the top and the bottom as products. {e.a} comes out on top, {e.c} on the bottom.</>, pic: <AfPic e={e} open />, work: [{ l: <AfSeg s={[...T.q, '=', ...T.steps[0].s]} />, at: 'products' }] },
      { text: <>x + {e.b} is on top and on the bottom, so it goes, as 3 over 3 is 1. So {e.a} over {e.c}.</>, pic: <AfPic e={e} />, work: [{ l: <AfSeg s={['=', ...T.ans]} />, big: true, at: 'So' }] },
      { text: <>Another one: the top is a difference of squares, (x − {h.b})(x + {h.b}). x − {h.b} goes. So x + {h.b}.</>, pic: <AfPic e={h} open />, work: [{ l: <AfSeg s={[...H.q, '=', ...H.steps[0].s]} />, at: 'difference' }, { l: <AfSeg s={['=', ...H.ans]} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'af3', examples: [], g8: ['add', 'value'], plv: 1, part: 'basic', title: 'The same bottom', sub: 'Add the tops', pages: () => {
    const g = freshRng(), e = makeAfE(g, 2), T = afText(e);
    return [
      { text: <>{e.a} over x plus {e.b} over x. The bottoms are the same: x.</>, pic: <AfPic e={e} open />, work: [{ l: <AfSeg s={T.q} />, at: 'same' }] },
      { text: <>Add the tops, keep the bottom: {e.a} + {e.b} = {e.a + e.b}. So {e.a + e.b} over x.</>, pic: <AfPic e={e} />, work: [{ l: <AfSeg s={['=', ...T.steps[0].s]} />, at: 'Add' }, { l: <AfSeg s={['=', ...T.ans]} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'af4', examples: [], g8: ['add2'], plv: 2, part: 'advanced', title: 'Other bottoms', sub: 'Make them the same first', pages: () => {
    const g = freshRng(), e = makeAfE(g, 3), T = afText(e);
    return [
      { text: <>{e.a} over x plus {e.b} over {e.c}x. The bottoms are different.</>, pic: <AfPic e={e} open />, work: [{ l: <AfSeg s={T.q} />, at: 'different' }] },
      { text: <>Multiply the first top and bottom by {e.c}: {e.a * e.c} over {e.c}x. Now the bottoms are the same.</>, pic: <AfPic e={e} />, work: [{ k: T.steps[0].k, l: <AfSeg s={['=', ...T.steps[0].s]} />, at: 'Multiply' }] },
      { text: <>Add the tops: {e.a * e.c} + {e.b} = {e.a * e.c + e.b}. So {e.a * e.c + e.b} over {e.c}x.</>, work: [{ l: <AfSeg s={['=', ...T.ans]} />, big: true, at: 'So' }] },
    ];
  } },
  { id: 'af5', examples: [], g8: ['mul', 'div'], plv: 2, part: 'advanced', title: 'Times and divided by', sub: 'Turn the second over', pages: () => {
    const g = freshRng(), e = makeAfE(g, 4), h = makeAfE(g, 5), T = afText(e), H = afText(h);
    return [
      { text: <>Times: top times top, bottom times bottom. x − {e.b} is on top and on the bottom, so it goes.</>, pic: <AfPic e={e} open />, work: [{ l: <AfSeg s={[...T.q, '=', ...T.steps[0].s]} />, at: 'top' }, { l: <AfSeg s={['=', ...T.ans]} />, big: true, at: 'goes' }] },
      { text: <>Divided by: turn the second fraction over, then multiply. One x on the bottom goes with one x on top.</>, pic: <AfPic e={h} open />, work: [{ l: <AfSeg s={[...H.q, '=', ...H.steps[0].s]} />, at: 'over' }, { l: <AfSeg s={['=', ...H.ans]} />, big: true, at: 'goes' }] },
    ];
  } },
];

// ════════════════════ Quadratic equations ════════════════════
export const QD_LESSONS: LessonDef[] = [
  { id: 'qd1', examples: [], g8: ['sq'], plv: 0, part: 'basic', title: 'x² = a number', sub: 'A number and its minus', pages: () => {
    const g = freshRng(), e = makeQd(g, 0), T = qdText(e), p = e.p;
    return [
      { text: <>{T.q}. Which numbers, times themselves, make {p * p}? {p} times {p} is {p * p}.</>, pic: <QdPic e={e} open />, work: [{ s: `${p} · ${p} = ${p * p}`, at: 'times' }] },
      { text: <>And minus {p} times minus {p} is {p * p} too. Two answers: x = {p} or x = −{p}. On the curve: where it meets the x axis.</>, pic: <QdPic e={e} />, work: [{ s: `(−${p}) · (−${p}) = ${p * p}`, at: 'too' }, { l: <M s={T.ans} />, big: true, at: 'Two' }] },
      { text: <>We write it with a square root: x = ±√{p * p} = ±{p}.</>, work: [{ l: <M s={`x = ±√${p * p} = ±${p}`} />, big: true, at: 'write' }] },
    ];
  } },
  { id: 'qd2', examples: [], g8: ['check'], plv: 1, part: 'basic', title: 'Is it an answer?', sub: 'Put it in place of x', pages: () => {
    const g = freshRng(), e = makeQd(g, 1), q = eqText(1, e.b, e.c), r0 = e.roots[0], o = e.roots[1] + 1, L = o * o + e.b * o + e.c;
    return [
      { text: <>{q}. Is x = {fv(r0)} an answer? Put it in place of x: the left side is 0. Yes!</>, pic: <QdPic e={e} x={r0} open />, work: [{ l: <M s={`x = ${fv(r0)}:  left side = 0`} />, big: true, at: 'Put' }] },
      { text: <>And x = {o}? The left side is {L}, not 0. No. On the curve, the ball is above the axis.</>, pic: <QdPic e={e} x={o} />, work: [{ l: <M s={`x = ${o}:  left side = ${L}`} />, at: 'left' }] },
    ];
  } },
  { id: 'qd3', examples: [], g8: ['both', 'two'], plv: 1, part: 'basic', title: 'A product is 0', sub: 'When a factor is 0', pages: () => {
    const g = freshRng(), e = makeQd(g, 2), h = makeQd(g, 1), T = qdText(e), H = qdText(h);
    return [
      { text: <>A product is 0 only when one of its factors is 0. So we write the left side as a product.</>, work: [{ l: <M s="A · B = 0  →  A = 0  or  B = 0" />, big: true, at: 'product' }] },
      { text: <>{T.q}. Take x out: x({xm(e.p)}) = 0. So x = 0, or x = {fv(e.p)}.</>, pic: <QdPic e={e} open />, work: [{ l: <M s={T.steps[0].s} />, at: 'Take' }, { l: <M s={T.ans} />, big: true, at: 'So' }] },
      { text: <>{H.q}. Two numbers: multiplied {fv(h.c)}, added {fv(-h.b)}. So ({xm(h.roots[0])})({xm(h.roots[1])}) = 0, and {H.ans}.</>, pic: <QdPic e={h} open />, work: [{ l: <M s={H.steps[1].s} />, at: 'So' }, { l: <M s={H.ans} />, big: true, at: 'and' }] },
    ];
  } },
  { id: 'qd4', examples: [], g8: ['delta', 'formula'], plv: 2, part: 'advanced', title: 'Δ and the formula', sub: 'For any equation', pages: () => {
    const g = freshRng(), e = makeQd(g, 3), T = qdText(e), D = e.b * e.b - 4 * e.a * e.c;
    return [
      { text: <>{T.q}. Read a, b and c: a = {e.a}, b = {fv(e.b)}, c = {fv(e.c)}.</>, pic: <QdPic e={e} open />, work: [{ l: <M s={T.steps[0].s} />, at: 'Read' }] },
      { text: <>Δ = b² − 4ac = {D}. Its square root is {Math.sqrt(D)}.</>, work: [{ l: <M s={T.steps[1].s} />, at: 'Δ' }, { l: <M s={T.steps[2].s} />, at: 'root' }] },
      { text: <>Then x = (−b ± √Δ) / 2a: {T.ans}.</>, pic: <QdPic e={e} />, work: [{ k: 'x = (−b ± √Δ) / 2a', l: <M s={T.steps[3].s} />, at: 'Then' }, { l: <M s={T.ans} />, big: true, at: 'Then' }] },
    ];
  } },
  { id: 'qd5', examples: [], g8: ['count', 'square'], plv: 3, part: 'advanced', title: 'Two, one or none', sub: 'Δ tells', pages: () => {
    const g = freshRng(), e = makeQd(g, 4), q = eqText(1, e.b, e.c), up = eqText(1, e.b, e.c + e.up);
    return [
      { text: <>When Δ is more than 0, there are two answers: the curve crosses the axis twice.</>, work: [{ s: 'Δ > 0: two answers', at: 'more' }] },
      { text: <>{q} is a square: ({xm(e.p)})² = 0. Δ = 0: one answer, x = {fv(e.p)}. The curve just touches the axis.</>, pic: <QdPic e={e} keys={['g', 'r']} open />, work: [{ s: 'Δ = 0: one answer', at: 'one' }] },
      { text: <>Lift it by {e.up}: {up}. Now Δ is less than 0, and the curve never meets the axis: no answer.</>, pic: <QdPic e={e} open />, work: [{ s: 'Δ < 0: no answer', big: true, at: 'less' }] },
    ];
  } },
];
