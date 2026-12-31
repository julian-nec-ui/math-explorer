"use client";

// (it. 1210) the questions of One-Step Equations (grade 6, 6.EE.5–8) for Show me, Try it and the test. Beginner and Medium: the equation is given, small numbers, every
// answer above zero. Advanced: bigger numbers, a fraction of x, a story written as an equation, x > 4. Pro: a story where the first idea is the wrong one ("5 fewer":
// who has more?), decimals, one equation that leads to another, and two children who don't agree
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { eqEl } from '../../operations/grade8/eqGeo';
import { XOver } from '../../operations/grade8/eqPart';
import { InlineFrac } from '../../math/inlineFrac';
import { LineFig, lineRoom, lineWords, than, type LineEx, type LineState } from '../../operations/grade6/oneGeo';
import { Big, Rect, Say, ln } from './twoModel';
import { Ok, hlOf } from './askUi';
import type { Work } from '../lessons/work';

export type OneKind = 'plus' | 'minus' | 'times' | 'div' | 'try' | 'move' | 'tape' | 'big' | 'frac' | 'dec' | 'write' | 'story' | 'geo' | 'line' | 'limit' | 'trap' | 'chain' | 'who';
const Hl = hlOf('bg-[#7dd3fc]/[0.18] shadow-[inset_0_-0.14em_0_rgba(125,211,252,0.8)]');
const NAMES = ['Mia', 'Leo', 'Ana', 'Sam', 'Zoe', 'Max'] as const;
const r2 = (v: number) => Math.round(v * 100) / 100, usd = (v: number) => `$${Number.isInteger(v) ? v : v.toFixed(2)}`;

/** a story as bars: a row for each one, as long as its number; `x` is what is looked for; `all`: how much all of the first row is */
export type Tape = { name?: string; parts: { t: string; w: number; gap?: boolean }[]; all?: string };
export function Tapes({ rows }: { rows: Tape[] }): ReactElement {
  const named = rows.some(r => r.name), x0 = named ? 74 : 10, W = 380, most = Math.max(...rows.map(r => r.parts.reduce((s, p) => s + p.w, 0))), u = (W - x0 - 10) / most; let y = 6;
  const drawn = rows.map((r, k) => {
    const top = y + (r.all ? 34 : 0); y = top + 46 + 12; const starts = r.parts.map((_, i) => x0 + r.parts.slice(0, i).reduce((s, p) => s + p.w, 0) * u), solid = r.parts.filter(p => !p.gap).reduce((s, p) => s + p.w, 0) * u;
    return (
      <g key={k}>
        {r.name && <text x={x0 - 12} y={top + 30} textAnchor="end" fontSize={20} fontWeight={800} fontFamily="Inter, system-ui, sans-serif" fill="#e2e8f0">{r.name}</text>}
        {r.all && <g><path d={`M${x0 + 1} ${top - 5} v-7 H${x0 + solid - 1} v7`} fill="none" stroke="#86efac" strokeWidth={2.5} strokeLinejoin="round" /><text x={x0 + solid / 2} y={top - 17} textAnchor="middle" fontSize={21} fontWeight={800} fontFamily="Inter, system-ui, sans-serif" fill="#86efac">{r.all}</text></g>}
        {r.parts.map((p, i) => { const isX = /x|\?/.test(p.t), c = p.gap ? '#94a3b8' : isX ? '#a78bfa' : '#f2b84b'; return <g key={i}><rect x={starts[i] + 1.5} y={top} width={p.w * u - 3} height={42} rx={7} fill={p.gap ? 'none' : `color-mix(in srgb, ${c} 26%, #141b25)`} stroke={c} strokeWidth={2.2} strokeDasharray={p.gap ? '6 5' : undefined} />
          <text x={starts[i] + (p.w * u) / 2} y={top + 28} textAnchor="middle" fontSize={21} fontWeight={800} fontStyle={isX ? 'italic' : undefined} fontFamily={isX ? 'Georgia, serif' : 'Inter, system-ui, sans-serif'} fill={p.gap ? '#cbd5e1' : isX ? '#ddd6fe' : '#fde68a'}>{p.t}</text></g>; })}
      </g>
    );
  });
  return <svg viewBox={`0 0 ${W} ${y}`} width={W} height={y} className="max-w-full" role="img" aria-label="the story as bars">{drawn}</svg>;
}
/** two children and what each of them says */
export const Two = ({ a, b, t }: { a: [string, string]; b: [string, string]; t: string }): ReactElement => (
  <span className="inline-flex max-w-full flex-col items-center gap-3"><Say t={t} /><span className="flex gap-3">{[a, b].map(([who, says]) => <span key={who} className="flex min-w-[7.6rem] flex-col items-center gap-1 rounded-xl border border-zinc-600 bg-zinc-900/80 px-4 py-2 text-[1.25rem]"><b className="text-[0.95rem] text-zinc-300">{who}</b>{eqEl(says)}</span>)}</span></span>
);
/** the numbers 0 to 10 and what works */
export const LinePic = ({ e, s, hide }: { e: LineEx; s: LineState; hide?: boolean }): ReactElement => <LineFig e={e} s={s} {...lineRoom()} hide={hide} />;
/** x ÷ a = c as it is written on paper: x over a */
const Over = ({ a, c }: { a: number; c: number }): ReactElement => <Big><span className="text-[1.9rem] font-bold whitespace-nowrap" style={{ fontFamily: 'Georgia, serif', color: '#f2b84b' }}><XOver q={a} /><span className="italic text-zinc-100"> = </span><i>{c}</i></span></Big>;

type Sign = '+' | '−' | '·' | '÷';
type One = { t: string; x: number; how: ReactNode; line: string; pic: ReactElement };
/** x and one move: the equation, how it is undone, the sum that gives x */
function one(sg: Sign, k: number, x: number, turn = 0): One {
  const c = sg === '+' ? r2(x + k) : sg === '−' ? r2(x - k) : sg === '·' ? r2(x * k) : r2(x / k), L = sg === '·' ? `${k}x` : turn === 2 && sg === '+' ? `${k} + x` : `x ${sg} ${k}`, t = turn === 1 ? `${c} = ${L}` : `${L} = ${c}`;
  const how = sg === '+' ? <>{k} was added, so take {k} from both sides</> : sg === '−' ? <>{k} was taken away, so add {k} to both sides</> : sg === '·' ? <>{k}x means {k} times x, so divide both sides by {k}</> : <>x was divided by {k}, so multiply both sides by {k}</>;
  return { t, x, how, line: `x = ${c} ${sg === '+' ? '−' : sg === '−' ? '+' : sg === '·' ? '÷' : '·'} ${k}`, pic: sg === '÷' && !turn ? <Over a={k} c={c} /> : <Say t={t} /> };
}
const solved = (kind: OneKind, o: One): ProbQ => ({
  kind, ask: <>{eqEl(o.t)}. <Hl>What is x?</Hl></>, pic: o.pic, ans: { t: 'num', v: o.x }, answer: `x = ${o.x}`,
  steps: [{ text: <>{o.how}: x = <Ok>{o.x}</Ok>.</>, pic: o.pic, work: [ln(o.t, 'both'), ln(o.line, 'both'), ln(`x = ${o.x}`, '=', true)] }],
});
const pickX = (kind: OneKind, ask: ReactNode, pic: ReactNode, eq: string, set: ReactNode, setAt: string, o: { how: ReactNode; line: string; x: number }): ProbQ => ({
  kind, ask, pic, ans: { t: 'num', v: o.x }, answer: `${eq}, x = ${o.x}`, allWork: true,
  steps: [{ text: <>{set}: {eqEl(eq)}.</>, pic, work: [ln(eq, setAt)] }, { text: <>{o.how}: x = <Ok>{o.x}</Ok>.</>, pic, work: [ln(o.line, 'both'), ln(`x = ${o.x}`, '=', true)] }],
});

export function makeOneQ(kind: OneKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1, x = r.int(3, lv ? 15 : 9), turn = lv ? r.pick([0, 0, 1, 2]) : 0;
  switch (kind) {
    case 'plus': return solved(kind, one('+', r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(k => k !== x)), x, turn));
    case 'minus': { const k = r.int(2, lv ? 12 : 8); return solved(kind, one('−', k, k + r.int(1, lv ? 15 : 9), turn === 2 ? 0 : turn)); }
    case 'times': { const k = r.int(2, lv ? 9 : 5), v = r.int(2, lv ? 12 : 9); return solved(kind, one('·', k, v === k ? v + 1 : v, turn === 2 ? 0 : turn)); }
    case 'div': { const k = r.int(2, 9), w = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(z => z !== k)); return solved(kind, one('÷', k, k * w)); }
    case 'big': {
      const w = r.int(0, 3), k = r.int(28, 189), v = r.int(24, 260), a = r.int(11, 18), n = r.int(6, 15);
      return solved(kind, w === 0 ? one('+', k, v, turn) : w === 1 ? one('−', k, k + v) : w === 2 ? one('·', a, n === a ? n + 1 : n) : one('÷', a, a * n));
    }
    case 'try': {
      const sg = r.pick(['+', '·', '−'] as const), k = r.int(2, sg === '·' ? 6 : 8), v = sg === '−' ? k + r.int(3, 8) : r.int(3, 9), o = one(sg, k, v), c = sg === '+' ? v + k : sg === '−' ? v - k : v * k, word = sg === '+' ? 'plus' : sg === '−' ? 'minus' : 'times';
      const opts = r.shuffle([v, v + 1, v - 1, r.pick([v + 2, v - 2])]).map(String);
      return { kind, ask: <>{eqEl(o.t)}. <Hl>Which number works in the place of x?</Hl></>, pic: o.pic, ans: { t: 'choice', v: String(v), opts }, answer: `x = ${v}`,
        steps: [{ text: <>Put them in, one after the other, and see. {sg === '·' ? <>{k} times {v}</> : <>{v} {word} {k}</>} makes {c}, the same as on the right. So it is <Ok>{v}</Ok>.</>, pic: o.pic, work: [ln(sg === '·' ? `${k} · ${v} = ${c} ✓` : `${v} ${sg} ${k} = ${c} ✓`, 'makes', true)] }] };
    }
    case 'move': {
      const sg = r.pick(['+', '−', '·', '÷'] as const), k = r.int(3, 9), o = one(sg, k, sg === '÷' ? k * r.pick([2, 4, 5, 6]) : k + r.int(4, 14)), all4 = { '+': `Subtract ${k}`, '−': `Add ${k}`, '·': `Divide by ${k}`, '÷': `Multiply by ${k}` }, v = all4[sg], was = sg === '+' ? 'added to x' : sg === '−' ? 'taken away from x' : sg === '·' ? 'multiplied by x' : 'what x was divided by';
      return { kind, ask: <>{eqEl(o.t)}. <Hl>What do we do to both sides, to have x alone?</Hl></>, pic: o.pic, ans: { t: 'choice', v, opts: r.shuffle(Object.values(all4)) }, answer: v,
        steps: [{ text: <>The {k} is {was}. The opposite move undoes it: <Ok>{v}</Ok>. Then {eqEl(`x = ${o.x}`)}.</>, pic: o.pic, work: [ln(o.t, 'is'), ln(o.line, 'undoes'), ln(`x = ${o.x}`, '=', true)] }] };
    }
    case 'tape': {
      if (r.int(0, 1)) { const n = r.int(2, 5), v = r.int(3, 12), c = n * v, pic = <Tapes rows={[{ all: `${c}`, parts: Array.from({ length: n }, () => ({ t: 'x', w: 1 })) }]} />; return pickX(kind, <>{n} equal parts make {c}. <Hl>How much is one part, x?</Hl></>, pic, `${n}x = ${c}`, <>There are {n} parts, all the same, and together they make {c}</>, 'same', one('·', n, v)); }
      const k = r.int(3, 9), v = r.pick([4, 5, 6, 7, 8, 9, 10, 11, 12].filter(z => z !== k)), c = v + k, pic = <Tapes rows={[{ all: `${c}`, parts: [{ t: 'x', w: Math.max(3, v) }, { t: `${k}`, w: Math.max(3, k) }] }]} />;
      return pickX(kind, <>One part is x, the other one is {k}. Together they make {c}. <Hl>How much is x?</Hl></>, pic, `x + ${k} = ${c}`, <>The two parts together are {c}</>, 'together', one('+', k, v));
    }
    case 'frac': {
      const [p, q] = r.pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [3, 8], [5, 6]] as const), w = r.int(2, hard ? 9 : 5), m = p * w, v = q * w, t = `${p}/${q} x = ${m}`, P = <Big><span className="text-[1.7rem] font-bold italic" style={{ fontFamily: 'Georgia, serif', color: '#f2b84b' }}><InlineFrac n={`${p}`} d={`${q}`} className="not-italic" /> <span style={{ color: '#a78bfa' }}>x</span> <span className="text-zinc-100">=</span> {m}</span></Big>;
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: P, ans: { t: 'num', v }, answer: `x = ${v}`,
        steps: [{ text: <>{p} parts out of {q} make {m}, so one part is {m} ÷ {p}: that is {w}.</>, pic: P, work: [ln(t, 'make'), ln(`1/${q} x = ${w}`, 'is')] }, { text: <>One part is {w}, and x is all {q} parts: {q} · {w}, so x = <Ok>{v}</Ok>.</>, pic: P, work: [ln(`x = ${q} · ${w}`, 'all'), ln(`x = ${v}`, '=', true)] }] };
    }
    case 'dec': {
      // (whole answers: the keypad types whole numbers)
      const w = r.int(0, 3), k = r.pick([0.5, 1.5, 2.5, 1.25, 2.75, 3.4, 0.8]), v = r.int(4, 16), a = r.pick([0.5, 1.5, 2.5, 0.25, 0.2, 1.2]), n = a === 0.25 ? 4 * r.int(2, 6) : a === 0.2 || a === 1.2 ? 5 * r.int(1, 4) : 2 * r.int(2, 8);
      if (w === 2) { const c = r2(v + k), who = r.pick(NAMES), pic = <Tapes rows={[{ all: usd(c), parts: [{ t: 'x', w: 5 }, { t: usd(k), w: 3 }] }]} />; return pickX(kind, <>{who} buys a toy, and a snack for {usd(k)}. Together they cost {usd(c)}. <Hl>How many dollars is the toy?</Hl></>, pic, `x + ${k} = ${c}`, <>The toy is x, and the snack is added to it</>, 'added', one('+', k, v)); }
      return solved(kind, w === 0 ? one('+', k, v) : w === 1 ? one('−', k, Math.ceil(k) + v) : one('·', a, n));
    }
    case 'write': case 'story': {
      const w = r.int(0, 3), [A, B] = r.shuffle([...NAMES]), num = kind === 'story', k = r.int(3, 9), n = r.pick([3, 4, 5, 6, 7, 8].filter(z => z !== k)), v = r.pick([6, 7, 8, 9, 10, 11, 12, 14, 15].filter(z => z !== k)), bars = (rows: Tape[]) => <Tapes rows={rows} />;
      const [say, eq, others, set, at, pic, o, q]: [ReactNode, string, string[], ReactNode, string, ReactElement, One, string] =
        w === 0 ? [<>{A} has {k} more stickers than {B}. {A} has {v + k}, and {B} has x.</>, `x + ${k} = ${v + k}`, [`x − ${k} = ${v + k}`, `${k}x = ${v + k}`, `x + ${v + k} = ${k}`], <>{A} has as many as {B}, and {k} more. So we add {k} to x</>, 'add', bars([{ name: B, parts: [{ t: 'x', w: v }] }, { name: A, all: `${v + k}`, parts: [{ t: 'x', w: v }, { t: `${k}`, w: Math.max(3, k) }] }]), one('+', k, v), `How many does ${B} have?`]
        : w === 1 ? [<>{A} buys {n} tickets for x dollars each, and pays ${n * v}.</>, `${n}x = ${n * v}`, [`x + ${n} = ${n * v}`, `x ÷ ${n} = ${n * v}`, `x − ${n} = ${n * v}`], <>Each ticket costs x, and there are {n}. That is {n} times x</>, 'times', bars([{ all: `$${n * v}`, parts: Array.from({ length: n }, () => ({ t: 'x', w: 1 })) }]), one('·', n, v), 'How many dollars is a ticket?']
        : w === 2 ? [<>{A} had x beads. {A} gave away {k}, and now there are {v} left.</>, `x − ${k} = ${v}`, [`x + ${k} = ${v}`, `${k}x = ${v}`, `x − ${v + k} = ${k}`], <>At the beginning there were x, and {k} were taken away</>, 'away', bars([{ all: 'x', parts: [{ t: `${v}`, w: v }, { t: `${k}`, w: Math.max(3, k), gap: true }] }]), one('−', k, v + k), 'How many were there at the beginning?']
        : [<>{n} friends share x cookies. Each of them gets {k}.</>, `x ÷ ${n} = ${k}`, [`${n}x = ${k}`, `x − ${n} = ${k}`, `x + ${n} = ${k}`], <>All the cookies are x, and they are shared into {n} equal parts</>, 'equal', bars([{ all: 'x', parts: Array.from({ length: n }, () => ({ t: `${k}`, w: 1 })) }]), one('÷', n, n * k), 'How many cookies were there?'];
      if (num) return pickX(kind, <>{say} <Hl>{q}</Hl></>, pic, eq, set, at, o);
      return { kind, ask: <>{say} <Hl>Which equation says this?</Hl></>, pic, ans: { t: 'choice', v: eq, opts: r.shuffle([eq, ...others]) }, answer: eq, steps: [{ text: <>{set}: <Ok>{eq}</Ok>.</>, pic, work: [ln(eq, at, true)] }] };
    }
    case 'geo': {
      const w = r.int(0, 2), a = r.int(3, 12), b = r.pick([4, 5, 6, 7, 8, 9, 10, 11, 12].filter(z => z !== a));
      if (w === 0) return pickX(kind, <>A rectangle has an area of {a * b} square inches. One side is {a} inches. <Hl>How long is the other side?</Hl></>, <Rect w={`${a}`} l="x" inside={`${a * b} square inches`} />, `${a}x = ${a * b}`, <>The area is one side times the other one</>, 'times', one('·', a, b));
      if (w === 1) return pickX(kind, <>All the way around a square it is {4 * a} inches. <Hl>How long is one side?</Hl></>, <Tapes rows={[{ all: `${4 * a} inches`, parts: Array.from({ length: 4 }, () => ({ t: 'x', w: 1 })) }]} />, `4x = ${4 * a}`, <>A square has 4 equal sides. That is 4 times x</>, 'times', one('·', 4, a));
      const c = a + b + r.int(2, 9), k = c - a; return pickX(kind, <>A ribbon of {c} inches is cut in two. One piece is {k} inches. <Hl>How long is the other piece?</Hl></>, <Tapes rows={[{ all: `${c} inches`, parts: [{ t: 'x', w: Math.max(3, a) }, { t: `${k}`, w: Math.max(3, k) }] }]} />, `x + ${k} = ${c}`, <>The two pieces together are the whole ribbon</>, 'together', one('+', k, a));
    }
    case 'line': {
      const e: LineEx = { n: r.int(3, 7), gt: r.int(0, 1) === 1 }, { n, gt } = e, t = lineWords(e), sg = gt ? '>' : '<', seen = <LinePic e={e} s={{ ring: 1, fill: 1 }} />;
      if (r.int(0, 1)) return { kind, ask: <>Look at the ring, and at the part in color. <Hl>What does it say?</Hl></>, pic: <LinePic e={e} s={{ ring: 1, fill: 1 }} hide />, ans: { t: 'choice', v: t, opts: r.shuffle([t, `x ${gt ? '<' : '>'} ${n}`, `x = ${n}`, `x ${sg} ${gt ? n + 1 : n - 1}`]) }, answer: t,
        steps: [{ text: <>The ring is empty, so {n} is not one of them. Everything to the {gt ? 'right' : 'left'} of it works, and those are {than(gt)} {n}: <Ok>{t}</Ok>.</>, pic: seen, work: [ln(t, 'those', true)] }] };
      const bad = String(n), good = r.shuffle(gt ? [n + 0.5, n + 1, n + 3, 20] : [n - 0.5, n - 1, n - 3, 0].filter((z, i, l) => l.indexOf(z) === i)).slice(0, 3).map(String);
      return { kind, ask: <>{eqEl(t)}. <Hl>Which number does not work?</Hl></>, pic: <Say t={t} />, ans: { t: 'choice', v: bad, opts: r.shuffle([bad, ...good]) }, answer: bad,
        steps: [{ text: <>We need numbers {than(gt)} {n}. But {n} is not {than(gt)} itself, so it is <Ok>{bad}</Ok>. On the line there is an empty ring.</>, pic: seen, work: [ln(t, 'need'), ln(`${n} ${sg} ${n} ✗`, 'itself')] }] };
    }
    case 'limit': {
      const w = r.int(0, 5), n = r.pick([[42, 48, 54], [600, 900, 1200], [30, 40, 50], [70, 75, 80], [15, 25, 50], [8, 13, 16]][w]), gt = w === 0 || w === 3 || w === 4, t = `x ${gt ? '>' : '<'} ${n}`;
      const [say, set] = ([
        [`For this ride you must be taller than ${n} inches. Your height is x.`, `Taller than ${n} means greater than ${n}`], [`An elevator moves only with less than ${n} pounds in it. The weight is x.`, `Less than ${n} means that x is on the smaller side`],
        [`There must be fewer than ${n} children on a bus. The number of children is x.`, `Fewer than ${n} means less than ${n}`], [`The pool is open when it is warmer than ${n} degrees. The temperature is x.`, `Warmer than ${n} means greater than ${n}`],
        [`You win a prize with more than ${n} points. Your points are x.`, `More than ${n} means greater than ${n}`], [`A letter must weigh less than ${n} ounces. Its weight is x.`, `Less than ${n} means that x is on the smaller side`],
      ])[w];
      return { kind, ask: <>{say} <Hl>Which one says this?</Hl></>, pic: <Say t={`x ? ${n}`} />, ans: { t: 'choice', v: t, opts: r.shuffle([t, `x ${gt ? '<' : '>'} ${n}`, `x = ${n}`, `${n} ${gt ? '>' : '<'} x`]) }, answer: t,
        steps: [{ text: <>{set}. The open side looks at the bigger number: <Ok>{t}</Ok>.</>, pic: <Say t={t} />, work: [ln(t, 'open', true)] }] };
    }
    case 'trap': {
      // (the word says one thing, the sum is the other: 12 is 5 fewer than Mia's)
      const w = r.int(0, 3), [A, B] = r.shuffle([...NAMES]), k = r.int(3, 9), v = r.int(11, 24), n = r.int(2, 5), m = r.int(4, 14);
      if (w === 0) return pickX(kind, <>{A} has {v} stickers. That is {k} fewer than {B}. <Hl>How many does {B} have?</Hl></>, <Tapes rows={[{ name: B, parts: [{ t: 'x', w: v + k }] }, { name: A, parts: [{ t: `${v}`, w: v }, { t: `${k}`, w: k, gap: true }] }]} />, `x − ${k} = ${v}`, <>Don’t hurry: {B} is the one with more. Take {k} away from {B}, and it is what {A} has</>, 'away', one('−', k, v + k));
      if (w === 1) return pickX(kind, <>{A} is {v} years old. That is {k} years older than {B}. <Hl>How old is {B}?</Hl></>, <Tapes rows={[{ name: B, parts: [{ t: 'x', w: v - k }] }, { name: A, all: `${v}`, parts: [{ t: 'x', w: v - k }, { t: `${k}`, w: k }] }]} />, `x + ${k} = ${v}`, <>Don’t hurry: {B} is the younger one. Add {k} to {B}, and it is {A}’s age</>, 'Add', one('+', k, v - k));
      if (w === 2) return pickX(kind, <>{A} ran {n * m} miles this month. That is {n} times as far as {B}. <Hl>How far did {B} run?</Hl></>, <Tapes rows={[{ name: B, parts: [{ t: 'x', w: 1 }] }, { name: A, all: `${n * m} miles`, parts: Array.from({ length: n }, () => ({ t: 'x', w: 1 })) }]} />, `${n}x = ${n * m}`, <>Don’t hurry: {B} ran less. {n} times as far as {B} is what {A} ran</>, 'times', one('·', n, m));
      return pickX(kind, <>{A} read {m} pages today. That is one {['', '', 'half', 'third', 'fourth', 'fifth'][n]} of the book. <Hl>How many pages does the book have?</Hl></>, <Tapes rows={[{ all: 'x', parts: Array.from({ length: n }, (_, i) => ({ t: i ? '' : `${m}`, w: 1, gap: i > 0 })) }]} />, `x ÷ ${n} = ${m}`, <>The whole book is x. Divided into {n} equal parts, one part is {m}</>, 'equal', one('÷', n, n * m));
    }
    case 'chain': {
      const o = r.int(0, 1) ? one('+', r.int(3, 15), r.int(3, 12)) : one('−', r.int(3, 9), r.int(10, 15)), n = r.int(2, 6), add = r.int(0, 1), y = add ? o.x + 7 * n : n * o.x, t2 = add ? `y = x + ${7 * n}` : `y = ${n}x`, pic = <span className="inline-flex flex-col items-center gap-2"><Say t={o.t} /><Say t={t2} /></span>;
      return { kind, ask: <>{eqEl(o.t)}, and {eqEl(t2)}. <Hl>What is y?</Hl></>, pic, ans: { t: 'num', v: y }, answer: `x = ${o.x}, y = ${y}`, allWork: true,
        steps: [{ text: <>First x. {o.how}: {eqEl(`x = ${o.x}`)}.</>, pic, work: [ln(o.t, 'First'), ln(`x = ${o.x}`, '=')] }, { text: <>Now put {o.x} in the place of x. {add ? <>{o.x} plus {7 * n}</> : <>{n} times {o.x}</>} makes <Ok>{y}</Ok>, and that is y.</>, pic, work: [ln(add ? `y = ${o.x} + ${7 * n}` : `y = ${n} · ${o.x}`, 'place'), ln(`y = ${y}`, 'makes', true)] }] };
    }
    case 'who': {
      // (the same move once more instead of the opposite one; sometimes both of them are wrong)
      const sg = r.pick(['+', '−', '·', '÷'] as const), k = r.int(2, 6), v = sg === '÷' ? k * k * r.int(1, 3) : sg === '·' ? r.int(2, 5) * 2 + k : k + r.int(5, 14), o = one(sg, k, v), c = sg === '+' ? v + k : sg === '−' ? v - k : sg === '·' ? v * k : v / k;
      const slip = sg === '+' ? c + k : sg === '−' ? Math.abs(c - k) : sg === '·' ? c - k : c / k, near = v + r.pick([-1, 1]), none = r.int(0, 3) === 0, [A, B] = r.shuffle([...NAMES]), first = r.int(0, 1) === 1, wrong = slip === v ? v + 2 : slip, good = none ? (near === wrong ? v + 3 : near) : v, says = first ? [good, wrong] : [wrong, good], right = none ? 'Neither of them' : first ? A : B;
      const pic = <Two t={o.t} a={[A, `x = ${says[0]}`]} b={[B, `x = ${says[1]}`]} />, put = (z: number) => r2(sg === '+' ? z + k : sg === '−' ? z - k : sg === '·' ? z * k : z / k), sum = (z: number) => (sg === '·' ? `${k} · ${z}` : `${z} ${sg} ${k}`), shown = (z: number): string => { const q = put(z); return `${sum(z)} ${q === c ? '=' : '≠'} ${c}`; };
      return { kind, ask: <>{eqEl(o.t)}. {A} says {eqEl(`x = ${says[0]}`)}, {B} says {eqEl(`x = ${says[1]}`)}. <Hl>Who is right?</Hl></>, pic, ans: { t: 'choice', v: right, opts: [A, B, 'Neither of them'] }, answer: right,
        steps: [{ text: <>Put both numbers in the place of x, and see. {none ? <>Neither of the two makes {c}: <Ok>{right}</Ok>. The right answer is {eqEl(`x = ${v}`)}.</> : <>Only {v} makes {c}, so it is <Ok>{right}</Ok>.</>}</>, pic, work: [ln(shown(says[0]), 'place'), ln(shown(says[1]), 'see'), ln(`x = ${v}`, none ? 'right' : 'so', true)] as Work[] }] };
    }
  }
}
export const ONE_LEVELS: { id: string; label: string; color: string; kinds: OneKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['plus', 'times', 'try', 'minus'], lv: 0, what: 'small numbers, and which number works?' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['minus', 'div', 'move', 'tape', 'times', 'plus'], lv: 1, what: 'all four signs, and the move that undoes each' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['story', 'frac', 'big', 'line', 'write', 'geo'], lv: 2, what: 'stories, a fraction of x, and x > 4' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['trap', 'chain', 'dec', 'who', 'limit', 'frac'], lv: 3, what: 'stories with a trap, decimals, who is right?' },
];
