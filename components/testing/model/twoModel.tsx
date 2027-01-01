"use client";

// (it. 1209, Julian: "strong, at least for Advanced and Pro: raise the bar") the questions of Two-Step Equations (grade 7, 7.EE.3–4) for Show me, Try it and the test.
// Beginner and Medium: the equation is given. Advanced and Pro: it has to be found first (a story, a taxi, a rectangle, numbers in a row), put together, or somebody's
// work has to be looked through for the line that is wrong
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, belowZero, freshRng } from './probModel';
import { makeEq } from './eqModel';
import { fracNodes } from '../../math/inlineFrac';
import { eqEl } from '../../operations/grade8/eqGeo';
import { num } from '../../operations/grade8/ivGeo';
import { coef, makeRoad, par, roadWords } from '../../operations/grade7/chain';
import { Ok, hlOf } from './askUi';
import type { Work } from '../lessons/work';

export type TwoKind = 'one' | 'two' | 'minus' | 'paren' | 'neg' | 'check' | 'write' | 'story' | 'like' | 'multi' | 'frac' | 'dec' | 'taxi' | 'peri' | 'consec' | 'slip';
const Hl = hlOf('bg-[#a78bfa]/[0.2] shadow-[inset_0_-0.14em_0_rgba(167,139,250,0.8)]');
export const Big = ({ children }: { children: ReactNode }): ReactElement => <span className="inline-flex flex-col items-center gap-1 text-[1.45rem] max-w-full">{children}</span>;
export const Say = ({ t }: { t: string }): ReactElement => <Big><span className="text-[1.6rem]">{fracNodes(eqEl(t))}</span></Big>;
/** a line of the working, written at its word */
export const ln = (t: string, at: string, big = false): Work => ({ l: fracNodes(eqEl(t)), at, big });
const xs = (n: number) => (n === 1 ? 'x' : n === -1 ? '−x' : `${num(n)}x`), pm = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`), usd = (v: number) => `$${Number.isInteger(v) ? v : v.toFixed(2)}`;

/** a bill: what is paid once, what is paid for each, all of it */
export const Bill = ({ rows, all }: { rows: [string, string][]; all: string }): ReactElement => (
  <span className="inline-flex w-[16.5rem] max-w-full flex-col gap-1.5 rounded-xl border border-zinc-600 bg-zinc-900/80 px-4 py-3 text-[1.05rem] font-semibold text-zinc-200">
    {rows.map(([a, b]) => <span key={a} className="flex justify-between gap-3"><span>{a}</span><b className="text-[#f2b84b] whitespace-nowrap">{b}</b></span>)}
    <span className="mt-0.5 flex justify-between border-t border-dashed border-zinc-500 pt-1.5"><b>Total</b><b className="text-[#86efac]">{all}</b></span>
  </span>
);
/** a rectangle and what its sides are called (`left`: a longer name gets its room, it never lies over the side) */
export const Rect = ({ w, l, inside }: { w: string; l: string; inside?: string }): ReactElement => {
  const left = Math.max(70, 26 + w.length * 11.5), W = left + 230, mid = left + 100;
  return (
    <svg viewBox={`0 0 ${W} 170`} width={W} height={170} className="max-w-full" role="img" aria-label={`a rectangle, ${w} and ${l}`}><rect x={left} y={22} width={200} height={100} rx={5} fill="rgba(56,189,248,.14)" stroke="#38bdf8" strokeWidth={3} />{inside && <text x={mid} y={80} textAnchor="middle" fontSize={20} fontWeight={800} fontFamily="Inter, system-ui, sans-serif" fill="#7dd3fc">{inside}</text>}
      <text x={mid} y={150} textAnchor="middle" fontSize={24} fontWeight={800} fontStyle="italic" fontFamily="Georgia, serif" fill="#fde68a">{l}</text><text x={left - 12} y={80} textAnchor="end" fontSize={24} fontWeight={800} fontStyle="italic" fontFamily="Georgia, serif" fill="#c4b5fd">{w}</text></svg>
  );
};
/** the numbers in a row */
export const Row3 = ({ t }: { t: string[] }): ReactElement => <span className="inline-flex max-w-full gap-2">{t.map((x, i) => <span key={i} className="grid h-14 min-w-[4.4rem] place-items-center rounded-xl border-2 border-violet-400/70 bg-violet-500/15 px-2 text-[1.35rem] font-extrabold italic text-violet-100" style={{ fontFamily: 'Georgia, serif' }}>{x}</span>)}</span>;
/** somebody's work, its lines numbered; `bad`: the one that is wrong, shown */
export const Sheet = ({ lines, bad, shown = 99 }: { lines: string[]; bad?: number; /** how many of them are written */ shown?: number }): ReactElement => (
  <span className="inline-flex max-w-full flex-col gap-1.5 rounded-xl border border-zinc-600 bg-zinc-900/80 px-4 py-3 text-[1.3rem]">
    {lines.map((t, i) => <span key={i} className={`flex items-center gap-3 rounded-lg px-2 py-0.5 transition-[opacity,background-color] duration-500 ${i < shown ? '' : 'opacity-0'} ${bad === i ? 'bg-rose-500/25 outline-2 outline-rose-400' : ''}`}><b className="w-[4.2rem] shrink-0 text-left text-[0.92rem] text-zinc-400">Line {i + 1}</b>{fracNodes(eqEl(t))}<b className={`ml-auto text-rose-300 ${bad === i ? '' : 'invisible'}`}>✗</b></span>)}
  </span>
);

const STORIES = [['tickets', 'a ticket', 'a fee of', 'Fee'], ['notebooks', 'a notebook', 'a bag for', 'Bag'], ['pizzas', 'a pizza', 'a delivery for', 'Delivery'], ['T-shirts', 'a T-shirt', 'shipping for', 'Shipping']] as const;
const NAMES = ['Mia', 'Leo', 'Ana', 'Sam', 'Zoe', 'Max'] as const;
/** the last two moves: b off, then shared by a */
const last2 = (a: number, b: number, c: number, x: number): { text: ReactNode; work: Work[] } => ({
  text: <>{b < 0 ? <>Add {-b} to both sides</> : <>Take {b} from both sides</>}: {eqEl(`${xs(a)} = ${num(c - b)}`)}. Then divide by {num(a)}: x = <Ok>{num(x)}</Ok>.</>,
  work: [ln(`${xs(a)} = ${num(c - b)}`, 'both'), ln(`x = ${num(x)}`, 'divide', true)],
});

export const makeTwoQ = (kind: TwoKind, r: Rng = freshRng(), lv = 1): ProbQ => (lv > 0 ? belowZero(askTwoQ(kind, r, lv)) : askTwoQ(kind, r, lv));
function askTwoQ(kind: TwoKind, r: Rng, lv: number): ProbQ {
  const hard = lv > 1, x = r.int(2, hard ? 12 : 9);
  switch (kind) {
    case 'one': {
      const w = r.int(0, 3), k = r.int(3, 12), a = r.int(2, 9), [t, how, ans] = w === 0 ? [`x + ${k} = ${x + k}`, <>Take {k} from both sides</>, x] : w === 1 ? [`x − ${k} = ${x}`, <>Add {k} to both sides</>, x + k] : w === 2 ? [`${a}x = ${a * x}`, <>Divide both sides by {a}</>, x] : [`x ÷ ${a} = ${x}`, <>Multiply both sides by {a}</>, a * x];
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: ans }, answer: `x = ${ans}`, steps: [{ text: <>One move undoes it. {how}: x = <Ok>{ans}</Ok>.</>, pic: <Say t={t} />, work: [ln(`x = ${ans}`, 'both', true)] }] };
    }
    case 'two': case 'minus': {
      const a = r.int(2, hard ? 9 : 6), b = (kind === 'minus' ? -1 : 1) * r.int(2, hard ? 25 : 14), c = a * x + b, t = `${xs(a)} ${pm(b)} = ${num(c)}`, l = last2(a, b, c, x);
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: x }, answer: `${xs(a)} = ${c - b}, x = ${x}`,
        steps: [{ text: <>Two things happen to x: times {a}, then {b < 0 ? 'minus' : 'plus'} {Math.abs(b)}. Undo them, the last one first.</>, pic: <Say t={t} />, work: [ln(t, 'things')] }, { ...l, pic: <Say t={t} /> }] };
    }
    case 'paren': {
      const a = r.int(2, 6), b = r.int(1, 8) * (r.int(0, 1) ? 1 : -1), y = x + (b < 0 ? -b : 0), c = a * (y + b), t = `${a}(x ${pm(b)}) = ${c}`;
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: y }, answer: `x ${pm(b)} = ${c / a}, x = ${y}`,
        steps: [{ text: <>There are {a} equal bags, and together they make {c}. Divide both sides by {a}: one bag makes {c / a}.</>, pic: <Say t={t} />, work: [ln(t, 'equal'), ln(`x ${pm(b)} = ${c / a}`, 'one')] },
          { text: <>Now {b < 0 ? <>add {-b}</> : <>take {b}</>} {b < 0 ? 'to' : 'from'} both sides: x = <Ok>{y}</Ok>.</>, pic: <Say t={t} />, work: [ln(`x = ${y}`, 'both', true)] }] };
    }
    case 'neg': {
      const e = makeRoad(r, hard), { a, b, c } = e, t = roadWords(e), m = c - b;
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: e.x }, answer: `${coef(a)}x = ${num(m)}, x = ${num(e.x)}`,
        steps: [{ text: <>Undo the last step first. {b < 0 ? <>Add {-b} to both sides</> : <>Take {b} from both sides</>}: {eqEl(`${coef(a)}x = ${num(m)}`)}.</>, pic: <Say t={t} />, work: [ln(t, 'Undo'), ln(`${coef(a)}x = ${num(m)}`, 'both')] },
          { text: <>Now divide by {num(a)}, its sign too: {num(m)} ÷ {par(a)}. {m < 0 === a < 0 ? 'The same signs make plus' : 'Different signs make minus'}: x = <Ok>{num(e.x)}</Ok>.</>, pic: <Say t={t} />, work: [ln(`x = ${num(m)} ÷ ${par(a)}`, 'sign'), ln(`x = ${num(e.x)}`, 'signs', true)] }] };
    }
    case 'check': {
      const a = r.int(2, 6), b = r.int(1, 9), c = a * x - b, ok = r.int(0, 1) === 1, v = ok ? x : x + r.pick([-1, 1, 2]), t = `${a}x − ${b} = ${c}`, Y = 'Yes, it works', N = 'No, it does not', got = a * v - b;
      return { kind, ask: <>{eqEl(t)}. <Hl>Does x = {v} work?</Hl></>, pic: <Say t={t} />, ans: { t: 'choice', v: ok ? Y : N, opts: [Y, N] }, answer: ok ? Y : N,
        steps: [{ text: <>Put {v} in the place of x: {a} times {v} is {a * v}, minus {b} makes {got}. {ok ? <>That is {c}. <Ok>{Y}</Ok>.</> : <>But it should be {c}. <Ok>{N}</Ok>.</>}</>, pic: <Say t={t} />, work: [ln(`${a} · ${v} − ${b} = ${got}`, 'makes', true)] }] };
    }
    case 'write': {
      const s = r.pick(STORIES), n = r.int(3, 6), f = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(z => z !== n)), c = n * x + f, right = `${n}x + ${f} = ${c}`;
      return { kind, ask: <>{n} {s[0]} and {s[2]} ${f} cost ${c} together. {s[1].replace(/^a/, 'A')} costs x dollars. <Hl>Which equation says this?</Hl></>, pic: <Bill rows={[[`${n} ${s[0]}`, `${n} × x`], [s[3], usd(f)]]} all={usd(c)} />, ans: { t: 'choice', v: right, opts: r.shuffle([right, `${f}x + ${n} = ${c}`, `${n}x = ${c + f}`, `${n}(x + ${f}) = ${c}`]) }, answer: right,
        steps: [{ text: <>Each one costs x, and there are {n}: that is {n}x. The ${f} is paid only once, so it is added once. Together it makes {c}: <Ok>{right}</Ok>.</>, pic: <Bill rows={[[`${n} ${s[0]}`, `${n} × x`], [s[3], usd(f)]]} all={usd(c)} />, work: [ln(`${n}x`, 'that'), ln(`${n}x + ${f}`, 'added'), ln(right, 'makes', true)] }] };
    }
    case 'story': {
      const s = r.pick(STORIES), n = r.int(3, 8), f = r.int(3, 15), c = n * x + f, who = r.pick(NAMES), B = <Bill rows={[[`${n} ${s[0]}`, '?'], [s[3], usd(f)]]} all={usd(c)} />;
      return { kind, ask: <>{who} buys {n} {s[0]} and pays {s[2]} ${f}. All of it costs ${c}. <Hl>How many dollars is {s[1]}?</Hl></>, pic: B, ans: { t: 'num', v: x }, answer: `${n}x + ${f} = ${c}, x = ${x}`,
        steps: [{ text: <>Call the price x. Then {n} of them are {n}x, and the ${f} is added once: {eqEl(`${n}x + ${f} = ${c}`)}.</>, pic: B, work: [ln(`${n}x + ${f} = ${c}`, 'added')] }, { ...last2(n, f, c, x), pic: B }] };
    }
    case 'like': {
      const a = r.int(2, 6), d = r.int(1, 5), b = r.int(2, 12) * (r.int(0, 1) ? 1 : -1), n = a + d, c = n * x + b, t = `${xs(a)} + ${xs(d)} ${pm(b)} = ${c}`, l = last2(n, b, c, x);
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: x }, answer: `${n}x ${pm(b)} = ${c}, x = ${x}`,
        steps: [{ text: <>First put the x’s together: {xs(a)} and {xs(d)} are {n}x. Now it has two steps, like the others.</>, pic: <Say t={t} />, work: [ln(t, 'put'), ln(`${n}x ${pm(b)} = ${c}`, 'are')] }, { ...l, pic: <Say t={`${n}x ${pm(b)} = ${c}`} /> }] };
    }
    case 'multi': {
      // (Pro: a minus in front of the parentheses, 20 − 3(x + 2) = 5)
      if (lv > 2 && r.int(0, 1)) { const a = r.int(2, 4), b = r.int(1, 5), y = r.int(2, 8), h = r.pick([8, 10, 12, 15, 18, 20, 24, 25, 30].filter(z => z !== a * b)), c = h - a * (y + b), t = `${h} − ${a}(x + ${b}) = ${num(c)}`, k = h - a * b;
        return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: y }, answer: `${k} − ${a}x = ${num(c)}, x = ${y}`,
          steps: [{ text: <>Be careful: the minus belongs to everything inside. So minus {a}x, and minus {a * b} too: {eqEl(`${h} − ${a}x − ${a * b} = ${num(c)}`)}.</>, pic: <Say t={t} />, work: [ln(t, 'careful'), ln(`${h} − ${a}x − ${a * b} = ${num(c)}`, 'too')] },
            { text: <>{h} minus {a * b} is {num(k)}. {k < 0 ? <>Add {-k} to both sides</> : <>Take {k} from both sides</>}: {eqEl(`−${a}x = ${num(c - k)}`)}. Divide by −{a}: x = <Ok>{y}</Ok>.</>, pic: <Say t={t} />, work: [ln(`${num(k)} − ${a}x = ${num(c)}`, 'is'), ln(`−${a}x = ${num(c - k)}`, 'both'), ln(`x = ${y}`, 'Divide', true)] }] }; }
      const a = r.int(2, hard ? 6 : 4), b = r.int(1, 7), y = x + b, d = r.int(2, 15), n = r.int(0, 1) ? 1 : -1, c = a * (y - b) + n * d, t = `${a}(x − ${b}) ${pm(n * d)} = ${num(c)}`;
      return { kind, ask: <>{eqEl(t)}. <Hl>What is x?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v: y }, answer: `${a}(x − ${b}) = ${c - n * d}, x = ${y}`,
        steps: [{ text: <>Undo from the outside in. The last thing done was {n > 0 ? 'plus' : 'minus'} {d}. Undo it on both sides: {eqEl(`${a}(x − ${b}) = ${c - n * d}`)}.</>, pic: <Say t={t} />, work: [ln(t, 'Undo'), ln(`${a}(x − ${b}) = ${c - n * d}`, 'both')] },
          { text: <>Divide by {a}: {eqEl(`x − ${b} = ${y - b}`)}. Then add {b} to both sides: x = <Ok>{y}</Ok>.</>, pic: <Say t={t} />, work: [ln(`x − ${b} = ${y - b}`, `${a}`), ln(`x = ${y}`, 'both', true)] }] };
    }
    case 'frac': case 'dec': return makeEq(kind, r, lv) as ProbQ;
    case 'taxi': {
      const [f, each, n] = [r.pick([2.5, 3, 3.5, 4, 5]), r.pick([1.25, 1.5, 1.75, 2.25, 2.5]), r.int(2, 7) * 2], c = f + each * n, w = r.pick([['A taxi', 'to start', 'a mile', 'miles', 'Start', 'mile'], ['A parking place', 'to enter', 'an hour', 'hours', 'Entry', 'hour'], ['A boat', 'to rent', 'an hour', 'hours', 'Rent', 'hour']] as const), B = <Bill rows={[[w[4], usd(f)], [`Each ${w[5]}`, usd(each)]]} all={usd(c)} />;
      return { kind, ask: <>{w[0]} costs {usd(f)} {w[1]}, and then {usd(each)} {w[2]}. You pay {usd(c)}. <Hl>How many {w[3]} was it?</Hl></>, pic: B, ans: { t: 'num', v: n }, answer: `${each}x + ${f} = ${c}, x = ${n}`,
        steps: [{ text: <>Call it x. Each one costs {usd(each)}, and the {usd(f)} is paid only once: {eqEl(`${each}x + ${f} = ${c}`)}.</>, pic: B, work: [ln(`${each}x + ${f} = ${c}`, 'once')] },
          { text: <>Take {f} from both sides: {eqEl(`${each}x = ${c - f}`)}. How many times does {each} go into {c - f}? Divide: x = <Ok>{n}</Ok>.</>, pic: B, work: [ln(`${each}x = ${c - f}`, 'both'), ln(`x = ${n}`, 'Divide', true)] }] };
    }
    case 'peri': {
      const w = r.int(3, 14), k = r.int(2, 9), twice = r.int(0, 2) === 0, l = twice ? 2 * w : w + k, P = 2 * (w + l), side = twice ? '2x' : `x + ${k}`, pic = <Rect w="x" l={side} />, n = twice ? 6 : 4, b = twice ? 0 : 2 * k;
      return { kind, ask: <>A rectangle is {twice ? 'twice as long as it is wide' : `${k} inches longer than it is wide`}. All the way around it is {P} inches. <Hl>How wide is it?</Hl></>, pic, ans: { t: 'num', v: w }, answer: `${n}x${b ? ` + ${b}` : ''} = ${P}, x = ${w}`,
        steps: [{ text: <>Call the width x. Then the length is {eqEl(side)}. Around it there are two of each, so {eqEl(`2x + 2(${side}) = ${P}`)}.</>, pic, work: [ln(`2x + 2(${side}) = ${P}`, 'each')] },
          { text: <>Open the parentheses and put the x’s together: {eqEl(`${n}x${b ? ` + ${b}` : ''} = ${P}`)}. {b ? <>Take {b} from both sides, and divide</> : <>Divide both sides</>} by {n}: x = <Ok>{w}</Ok>.</>, pic, work: [ln(`${n}x${b ? ` + ${b}` : ''} = ${P}`, 'together'), ln(`x = ${w}`, 'by', true)] }] };
    }
    case 'consec': {
      const step = r.pick([1, 1, 2]), n = step === 2 ? r.int(3, 24) * 2 : r.int(6, 45), S = 3 * n + 3 * step, t = ['x', `x + ${step}`, `x + ${2 * step}`], pic = <Row3 t={t} />;
      return { kind, ask: <>Three {step === 2 ? 'even numbers' : 'numbers'} one after the other{step === 2 ? ', like 4, 6 and 8,' : ', like 4, 5 and 6,'} add up to {S}. <Hl>What is the smallest one?</Hl></>, pic, ans: { t: 'num', v: n }, answer: `3x + ${3 * step} = ${S}, x = ${n}`,
        steps: [{ text: <>Call the smallest one x. The next are {eqEl(t[1])} and {eqEl(t[2])}. Add them: three x’s, and {step} plus {2 * step} is {3 * step}. So {eqEl(`3x + ${3 * step} = ${S}`)}.</>, pic, work: [ln(`3x + ${3 * step} = ${S}`, 'So')] }, { ...last2(3, 3 * step, S, n), pic }] };
    }
    case 'slip': {
      // (what goes wrong most often: only the first in the parentheses multiplied; the minus undone with a minus; the sign lost when dividing; or nothing at all)
      const w = r.int(0, 3), a = r.int(2, 5), j = r.int(2, 5), m = w === 1 ? r.int(2 * j + 1, 2 * j + 7) : r.int(j + 1, j + 7), b = a * j, who = r.pick(NAMES);
      const [lines, bad, why, right]: [string[], number, ReactNode, string] = w === 0 ? [[`${a}(x + ${b}) = ${a * (m + b)}`, `${a}x + ${b} = ${a * (m + b)}`, `${a}x = ${a * (m + b) - b}`, `x = ${m + b - j}`], 1, <>In line 2 only the x was multiplied. The {a} belongs to everything inside, so {b} becomes {a * b} too.</>, `x = ${m}`]
        : w === 1 ? [[`${a}x − ${b} = ${a * m - b}`, `${a}x = ${a * (m - 2 * j)}`, `x = ${m - 2 * j}`], 1, <>In line 2 the {b} was taken away once more. A minus is undone with a plus: add {b} to both sides.</>, `x = ${m}`]
          : w === 2 ? [[`−${a}x + ${b} = ${a * m + b}`, `−${a}x = ${a * m}`, `x = ${m}`], 2, <>In line 3 the minus was lost. {a * m} divided by minus {a} has different signs, so it is below zero.</>, `x = −${m}`]
            : [[`${a}(x − ${j}) = ${a * m}`, `x − ${j} = ${m}`, `x = ${m + j}`], -1, <>Divide by {a}, then add {j} to both sides. Every line follows from the one before.</>, `x = ${m + j}`];
      const none = 'No mistake', v = bad < 0 ? none : `Line ${bad + 1}`, opts = [...lines.slice(1).map((_, i) => `Line ${i + 2}`), none];
      return { kind, ask: <>{who} solved an equation. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts }, answer: v, steps: [{ text: <>{why} <Ok>{v}</Ok>. The right answer is {eqEl(right)}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [ln(right, 'right', true)] }] };
    }
  }
}
export const TWO_LEVELS: { id: string; label: string; color: string; kinds: TwoKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['one', 'two', 'check', 'write'], lv: 0, what: 'one move, then two, and is it right?' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['two', 'minus', 'paren', 'neg', 'story'], lv: 1, what: 'a minus, parentheses, numbers below zero' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['multi', 'like', 'neg', 'frac', 'story', 'slip'], lv: 2, what: 'three steps, fractions, and find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['multi', 'taxi', 'peri', 'consec', 'slip', 'dec'], lv: 3, what: 'you find the equation yourself, then solve it' },
];
