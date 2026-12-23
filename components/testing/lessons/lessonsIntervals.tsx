"use client";

// (it. 1028) Intervals — grade 8, Algebra: a piece of the line; closed, open, half-open; the rule; then (Advanced) without an
// end, the whole numbers in it, how long it is, real life. New numbers every time; each interval is drawn before the child's
// eyes — its ends, what is between them, its brackets, its name — and stays while the lines come under it
import { type LessonDef } from './lessonExamples';
import { IvFig, IvName, ivOf, rayOf } from '../model/ivModel';
import { freshRng } from '../model/probModel';
import { has, ivText, num, par, ruleText, wholes, type Iv } from '../../operations/grade8/ivGeo';

const N = ({ iv }: { iv: Iv }) => <span className="whitespace-nowrap">{ivText(iv)}</span>;
const R = ({ iv }: { iv: Iv }) => <span className="whitespace-nowrap">{ruleText(iv)}</span>;
const name = (iv: Iv) => ({ k: 'Interval', l: <IvName iv={iv} />, big: true });

export const IV_LESSONS: LessonDef[] = [
  // ——— Basic ———
  { id: 'iv1', examples: [], iv: ['inside'], plv: 0, part: 'basic', title: 'A piece of the line', sub: 'From one end to the other', pages: () => {
    const g = freshRng(), v = ivOf(g, 0, true, true), a = v.a!, b = v.b!, x = a + Math.floor((b - a) / 2) + 0.5;
    return [
      { text: <>An <b>interval</b> is a piece of the number line, from one end to the other. This one goes from {a} to {b}.</>, pic: <IvFig iv={v} bare open /> },
      { text: <>Every number between them is in it, not only the whole ones. {num(x)} is in it too.</>, pic: <IvFig iv={v} bare open from={0.6} x={x} told />, work: [{ k: `x = ${num(x)}`, s: '[it is in]', at: 'too' }] },
      { text: <>{b + 1} is after the end, so it is <b>out</b>.</>, pic: <IvFig iv={v} bare open from={0.6} x={b + 1} told />, work: [{ k: `x = ${b + 1}`, s: 'it is out', at: 'out' }] },
      { text: <>And the ends themselves? Each one can be in or out. The next lessons are about them.</>, pic: <IvFig iv={v} bare open from={0.6} x={a} /> },
    ];
  } },
  { id: 'iv2', examples: [], iv: ['readC', 'endC'], plv: 0, part: 'basic', title: 'Closed: ends in', sub: 'Full dots, square brackets', pages: () => {
    const g = freshRng(), v = ivOf(g, 0, true, true), q = ivOf(g, 1, true, true);
    return [
      { text: <>When an end is <b>in</b>, we draw a <b>full dot</b> on it.</>, pic: <IvFig iv={v} bare open /> },
      { text: <>And we write a <b>square bracket</b>, like a wall that holds it: <b><N iv={v} /></b>. We say: a closed interval.</>, pic: <IvFig iv={v} open from={0.34} />, work: [{ ...name(v), at: 'square' }] },
      { text: <>{v.b} is in <N iv={v} />, because its bracket is square.</>, pic: <IvFig iv={v} open from={0.6} x={v.b!} told />, work: [{ k: `x = ${v.b}`, s: '[it is in]', at: 'in' }] },
      { text: <>Another one, from {num(q.a!)} to {num(q.b!)}, both ends in: <N iv={q} />.</>, pic: <IvFig iv={q} open />, work: [{ ...name(q), at: 'both' }] },
    ];
  } },
  { id: 'iv3', examples: [], iv: ['readO', 'endO'], plv: 0, part: 'basic', title: 'Open: ends out', sub: 'Empty dots, round brackets', pages: () => {
    const g = freshRng(), v = ivOf(g, 0, false, false), q = ivOf(g, 1, false, false), near = v.b! - 0.5;
    return [
      { text: <>When an end is <b>out</b>, we draw an <b>empty dot</b> on it.</>, pic: <IvFig iv={v} bare open /> },
      { text: <>And we write a <b>round bracket</b>: <b><N iv={v} /></b>. We say: an open interval.</>, pic: <IvFig iv={v} open from={0.34} />, work: [{ ...name(v), at: 'round' }] },
      { text: <>{v.b} is not in it: its bracket is round.</>, pic: <IvFig iv={v} open from={0.6} x={v.b!} told />, work: [{ k: `x = ${v.b}`, s: 'it is out', at: 'not' }] },
      { text: <>But {num(near)} is in it. We can come as close to {v.b} as we like, and never touch it.</>, pic: <IvFig iv={v} open from={0.6} x={near} told />, work: [{ k: `x = ${num(near)}`, s: '[it is in]', at: 'in' }] },
      { text: <>Another one, from {num(q.a!)} to {num(q.b!)}, both ends out: <N iv={q} />.</>, pic: <IvFig iv={q} open />, work: [{ ...name(q), at: 'both' }] },
    ];
  } },
  { id: 'iv4', examples: [], iv: ['read', 'inEnd'], plv: 1, part: 'basic', title: 'Half-open', sub: 'One end in, one end out', pages: () => {
    const g = freshRng(), v = ivOf(g, 1, true, false), q = ivOf(g, 1, false, true);
    return [
      { text: <>The two ends can be different. Here {num(v.a!)} is in, and {num(v.b!)} is out: <N iv={v} />.</>, pic: <IvFig iv={v} open />, work: [{ k: 'Left end', s: `${num(v.a!)} is in`, at: 'in' }, { k: 'Right end', s: `${num(v.b!)} is out`, at: 'out' }, { ...name(v), at: 'out' }] },
      { text: <>And here {num(q.a!)} is out, and {num(q.b!)} is in: <N iv={q} />.</>, pic: <IvFig iv={q} open />, work: [{ k: 'Left end', s: `${num(q.a!)} is out`, at: 'out' }, { k: 'Right end', s: `${num(q.b!)} is in`, at: 'in' }, { ...name(q), at: 'in' }] },
      { text: <>Look at each bracket by itself: <b>square, in; round, out</b>.</>, pic: <IvFig iv={q} x={q.b!} told />, work: [{ s: 'square → in', at: 'square' }, { s: 'round → out', at: 'round' }] },
    ];
  } },
  { id: 'iv5', examples: [], iv: ['toRule', 'toName'], plv: 1, part: 'basic', title: 'The rule', sub: 'From signs to brackets, and back', pages: () => {
    const g = freshRng(), v = ivOf(g, 1, true, false), q = ivOf(g, 1, false, true);
    return [
      { text: <>We can say an interval with signs. x goes from {num(v.a!)}, {num(v.a!)} too, up to {num(v.b!)}: <b><R iv={v} /></b>.</>, pic: <IvFig iv={v} open />, work: [{ k: 'Rule', s: ruleText(v), big: true, at: 'up' }] },
      { text: <>The little line under a sign means <b>or equal</b>. So this sign goes with a square bracket, and a sign without it goes with a round one.</>, work: [{ s: '≤ → square', at: 'square' }, { s: '< → round', at: 'round' }] },
      { text: <>From the rule to the interval: <R iv={q} />. {num(q.a!)} is out, {num(q.b!)} is in: <N iv={q} />.</>, pic: <IvFig iv={q} open />, work: [{ k: 'Rule', s: ruleText(q), at: 'rule' }, { ...name(q), at: 'in' }] },
    ];
  } },
  // ——— Advanced ———
  { id: 'iv6', examples: [], iv: ['ray', 'rayIn'], plv: 2, part: 'advanced', title: 'To infinity', sub: 'No end on one side', pages: () => {
    const g = freshRng(), m = g.int(-5, 9), v: Iv = { a: m, b: null, li: true, ri: false }, q: Iv = { a: null, b: g.int(-9, 9), li: false, ri: false };
    return [
      { text: <>All the numbers from {num(m)} up. They never stop, so on the right there is no end. We write <b>∞</b>, infinity.</>, pic: <IvFig iv={v} open />, work: [{ ...name(v), at: 'write' }] },
      { text: <>Infinity is not a number, nobody ever gets there. So its bracket is always <b>round</b>.</>, work: [{ s: '∞ → round', at: 'round' }] },
      { text: <>As a rule: <R iv={v} />.</>, work: [{ k: 'Rule', s: ruleText(v), at: 'rule' }] },
      { text: <>To the left it is minus infinity. All the numbers less than {num(q.b!)}: <N iv={q} />.</>, pic: <IvFig iv={q} open />, work: [{ ...name(q), at: 'numbers' }, { k: 'Rule', s: ruleText(q), at: 'less' }] },
      { text: <>Is {num(q.b!)} in it? No: its bracket is round.</>, pic: <IvFig iv={q} open from={0.6} x={q.b!} told />, work: [{ k: `x = ${num(q.b!)}`, s: 'it is out', at: 'No' }] },
    ];
  } },
  { id: 'iv7', examples: [], iv: ['count', 'biggest'], plv: 2, part: 'advanced', title: 'Whole numbers in it', sub: 'Count them, mind the ends', pages: () => {
    const g = freshRng(), v = ivOf(g, 1, false, true), q = { ...v, li: true }, A = wholes(v), B = wholes(q);
    return [
      { text: <>Which whole numbers are in <N iv={v} />? {num(v.a!)} is out, so we start at {num(A[0])}: {A.map(num).join(', ')}. That makes {A.length}.</>, pic: <IvFig iv={v} open ints />, work: [{ k: 'Whole numbers', s: A.map(num).join(', '), at: 'start' }, { k: 'That makes', s: `[${A.length}]`, at: 'makes' }] },
      { text: <>With {num(v.a!)} in, <N iv={q} />, there is one more: {B.length}.</>, pic: <IvFig iv={q} open ints />, work: [{ k: 'Whole numbers', s: B.map(num).join(', '), at: 'there' }, { k: 'That makes', s: `[${B.length}]`, at: 'more' }] },
      { text: <>The greatest one is {num(B.at(-1)!)}, the smallest is {num(B[0])}. An end that is out is never one of them.</>, work: [{ k: 'Greatest', s: num(B.at(-1)!), at: 'greatest' }, { k: 'Smallest', s: num(B[0]), at: 'smallest' }] },
    ];
  } },
  { id: 'iv8', examples: [], iv: ['length'], plv: 2, part: 'advanced', title: 'How long it is', sub: 'The right end minus the left one', pages: () => {
    const g = freshRng(), v = ivOf(g, 0), q: Iv = { a: -g.int(2, 6), b: g.int(1, 4), li: g.int(0, 1) === 1, ri: g.int(0, 1) === 1 };
    return [
      { text: <>From {v.a} to {v.b}: take the left end away from the right one. {v.b} − {v.a} = {v.b! - v.a!}.</>, pic: <IvFig iv={v} open len />, work: [{ k: 'Length', s: `${v.b} − ${v.a} = [${v.b! - v.a!}]`, at: '=' }] },
      { text: <>Careful with a minus: from {num(q.a!)} to {num(q.b!)} it is {num(q.b!)} − {par(q.a!)} = {q.b! - q.a!}.</>, pic: <IvFig iv={q} open len />, work: [{ k: 'Length', s: `${num(q.b!)} − ${par(q.a!)}`, at: 'is' }, { k: 'So', s: `${num(q.b!)} + ${-q.a!} = [${q.b! - q.a!}]`, at: '=' }] },
      { text: <>The brackets do not change the length: one single point has no length at all.</>, work: [{ l: <span><IvName iv={{ ...q, li: true, ri: true }} />, <IvName iv={{ ...q, li: false, ri: false }} />: {q.b! - q.a!}</span>, at: 'length' }] },
    ];
  } },
  { id: 'iv9', examples: [], iv: ['story'], plv: 3, part: 'advanced', title: 'Intervals in real life', sub: 'Ages, rides and ice', pages: () => {
    const g = freshRng(), m = g.int(4, 8), n = m + g.int(3, 6), v: Iv = { a: m, b: n, li: true, ri: true }, q: Iv = { a: 0, b: m, li: true, ri: false }, z: Iv = { a: null, b: -g.int(2, 9), li: false, ri: false }, up = rayOf(g, 0), ok = has(up, 3);
    return [
      { text: <>A game for ages {m} to {n}, {n} too. Both ends are allowed: <N iv={v} />.</>, pic: <IvFig iv={v} open />, work: [{ k: 'Rule', s: ruleText(v), at: 'ends' }, { ...name(v), at: 'allowed' }] },
      { text: <>Under {m} you get in free. At {m} you pay, so {m} is out: <N iv={q} />.</>, pic: <IvFig iv={q} open />, work: [{ k: 'Rule', s: ruleText(q), at: 'pay' }, { ...name(q), at: 'out' }] },
      { text: <>Ice cream keeps only below {num(z.b!)} degrees, as cold as you like: <N iv={z} />.</>, pic: <IvFig iv={z} open />, work: [{ k: 'Rule', s: ruleText(z), at: 'below' }, { ...name(z), at: 'cold' }] },
      { text: <>Last one, a riddle: is 3 in <N iv={up} />? {ok ? 'Yes, it is in.' : 'No, it is out.'}</>, pic: <IvFig iv={up} open />, work: [{ k: 'Rule', s: ruleText(up), at: 'riddle' }, { k: 'x = 3', s: ok ? '[it is in]' : 'it is out', at: ok ? 'Yes' : 'No' }] },
    ];
  } },
];
