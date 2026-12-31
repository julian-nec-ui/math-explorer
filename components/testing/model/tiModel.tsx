"use client";

// (it. 1217) the questions of Two-Step Inequalities (grade 7, 7.EE.4b) for Show me, Try it and the test. Beginner: does it work, one step, the line, at least and at most.
// Medium: two steps, the sign that turns, money. Advanced: parentheses, a fraction of x, round up or down, somebody's mistake. Pro: the inequality has to be found first
// (a score, money that goes down), a minus before the parentheses, decimals
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, belowZero, freshRng } from './probModel';
import { fracNodes } from '../../math/inlineFrac';
import { eqEl } from '../../operations/grade8/eqGeo';
import { num } from '../../operations/grade8/ivGeo';
import { CashFig, SAYS, TiLine, goesUp, holds, isFull, tiRoom, turn, type Cash, type CashState, type OnLine, type Sg, type TiLineState } from '../../operations/grade7/tiGeo';
import { Big, Bill, Say, Sheet, ln } from './twoModel';
import { Ok, hlOf } from './askUi';
import type { Work } from '../lessons/work';

export type TiKind = 'check' | 'one' | 'graph' | 'write' | 'two' | 'turns' | 'minus' | 'story' | 'paren' | 'least' | 'frac' | 'dec' | 'slip' | 'score' | 'spend' | 'small';
const Hl = hlOf('bg-[#fb7185]/[0.18] shadow-[inset_0_-0.14em_0_rgba(251,113,133,0.8)]');
const NAMES = ['Mia', 'Leo', 'Ana', 'Sam', 'Zoe', 'Max'] as const, ALL: readonly Sg[] = ['>', '<', '≥', '≤'];
const xs = (n: number) => (n === 1 ? 'x' : n === -1 ? '−x' : `${num(n)}x`), pm = (n: number) => (n < 0 ? `− ${-n}` : `+ ${n}`), par = (n: number) => (n < 0 ? `(${num(n)})` : num(n)), r2 = (v: number) => Math.round(v * 100) / 100, usd = (v: number) => `$${Number.isInteger(v) ? v : v.toFixed(2)}`;

export const RayPic = ({ e, s = { ring: 1, fill: 1 } }: { e: OnLine; s?: TiLineState }): ReactElement => <TiLine low e={e} s={s} {...tiRoom()} />;
/** words, and the sign they mean (`shown`: how many of the signs are there) */
export const Words = ({ rows, shown = 99 }: { rows: [string, string][]; shown?: number }): ReactElement => (
  <span className="inline-flex w-[17rem] max-w-full flex-col gap-2 rounded-xl border border-zinc-600 bg-zinc-900/80 px-4 py-3 text-[1.15rem] font-semibold text-zinc-200">
    {rows.map(([a, b], i) => <span key={a} className="flex items-center justify-between gap-3"><span>{a}</span><b className={`text-[1.3rem] whitespace-nowrap transition-opacity duration-500 ${i < shown ? '' : 'opacity-0'}`}>{eqEl(b)}</b></span>)}
  </span>
);
export const CashPic = ({ m, s, what }: { m: Cash; s: CashState; what?: readonly [string, string] }): ReactElement => <CashFig m={m} s={s} what={what} {...tiRoom()} />;
/** the answer, never cut at the end of a row */
const V = ({ children }: { children: ReactNode }): ReactElement => <span className="whitespace-nowrap"><Ok>{children}</Ok></span>;
/** a line of the working in words */
const said = (t: string, at: string): Work => ({ l: <span className="not-italic">{t}</span>, at, big: true });
/** the line around its end, a step for every whole number */
export const around = (n: number, sg: Sg): OnLine => { const k = Math.floor(n); return n >= 0 && n <= 7 ? { n, sg, lo: 0, hi: 10 } : n < 0 && n >= -5 ? { n, sg, lo: -7, hi: 3 } : { n, sg, lo: k - 5, hi: k + 5 }; };
const four = (r: Rng, s: number): string[] => r.shuffle(ALL.map(g => `x ${g} ${num(s)}`));
/** the answer and the traps: the sign that is not turned (or turned), the number with the other sign */
const traps = (r: Rng, s: number, o: Sg, other?: number): string[] => { const w = other !== undefined && other !== s ? other : -s; return s === 0 || w === s ? four(r, s) : r.shuffle([`x ${o} ${num(s)}`, `x ${turn(o)} ${num(s)}`, `x ${o} ${num(w)}`, `x ${turn(o)} ${num(w)}`]); };
const ring = (o: Sg, s: number): ReactNode => <>{isFull(o) ? 'A full ring' : 'An empty ring'} at {num(s)}, and everything to the {goesUp(o) ? 'right' : 'left'}.</>;

export const makeTiQ = (kind: TiKind, r: Rng = freshRng(), lv = 1): ProbQ => (lv > 0 ? belowZero(askTi(kind, r, lv)) : askTi(kind, r, lv));
/** ax + b (sg) c, asked with the answers to pick from */
function solve(kind: TiKind, r: Rng, a: number, b: number, sg: Sg, s: number): ProbQ {
  const c = a * s + b, m = a * s, neg = a < 0, o = neg ? turn(sg) : sg, t = `${xs(a)}${b ? ` ${pm(b)}` : ''} ${sg} ${num(c)}`, v = `x ${o} ${num(s)}`;
  return { kind, ask: <>{eqEl(t)}. <Hl>Which numbers work?</Hl></>, pic: <Say t={t} />, ans: { t: 'choice', v, opts: neg ? traps(r, s, o) : four(r, s) }, answer: v,
    steps: [...(b ? [{ text: <>Solve it like an equation, the last step first. {b < 0 ? <>Add {-b} to both sides</> : <>Take {b} from both sides</>}: {eqEl(`${xs(a)} ${sg} ${num(m)}`)}. The sign stays.</>, pic: <Say t={t} />, work: [ln(t, 'Solve'), ln(`${xs(a)} ${sg} ${num(m)}`, 'both')] }] : []),
      { text: neg ? <>Now divide both sides by {num(a)}. That is a negative number, so the sign turns around: <V>{v}</V>. {ring(o, s)}</> : a === 1 ? <>So <V>{v}</V>. {ring(o, s)}</> : <>Now divide both sides by {a}. The sign stays: <V>{v}</V>. {ring(o, s)}</>, pic: <RayPic e={around(s, o)} />, work: [ln(v, neg ? 'around' : a === 1 ? 'So' : 'stays', true)] }] };
}
function askTi(kind: TiKind, r: Rng, lv: number): ProbQ {
  const hard = lv > 1, sg = r.pick(ALL);
  switch (kind) {
    case 'check': {
      const a = r.int(2, 5), b = r.int(1, 9), s = r.int(2, 7), c = a * s + b, x = s + r.pick([-1, 0, 0, 1]), got = a * x + b, ok = holds(got, sg, c), t = `${a}x + ${b} ${sg} ${c}`, Y = 'Yes, it works', N = 'No, it does not';
      return { kind, ask: <>{eqEl(t)}. <Hl>Does x = {x} work?</Hl></>, pic: <Say t={t} />, ans: { t: 'choice', v: ok ? Y : N, opts: [Y, N] }, answer: ok ? Y : N,
        steps: [{ text: <>Put {x} in the place of x: {a} times {x} is {a * x}, plus {b} makes {got}. Is {got} {SAYS[sg]} {c}? {got === c ? (ok ? <>They are equal, and the sign says equal too: </> : <>They are equal, but the sign doesn’t say equal: </>) : null}<Ok>{ok ? Y : N}</Ok>.</>, pic: <Say t={t} />, work: [ln(`${a} · ${x} + ${b} = ${got}`, 'makes', true)] }] };
    }
    case 'one': {
      const w = r.int(0, 2), s = r.int(2, 9), k = r.int(2, 9);
      if (w === 2) return solve(kind, r, k, 0, sg, s);
      const b = w ? -k : k, t = `x ${pm(b)} ${sg} ${num(s + b)}`, v = `x ${sg} ${s}`;
      return { kind, ask: <>{eqEl(t)}. <Hl>Which numbers work?</Hl></>, pic: <Say t={t} />, ans: { t: 'choice', v, opts: r.shuffle([v, `x ${turn(sg)} ${s}`, `x ${sg} ${s + 2 * b > 0 ? s + 2 * b : s + k}`, `x ${isFull(sg) ? (goesUp(sg) ? '>' : '<') : goesUp(sg) ? '≥' : '≤'} ${s}`]) }, answer: v,
        steps: [{ text: <>One move undoes it, on both sides. {w ? <>Add {k}</> : <>Take {k} away</>}, and the sign stays: <V>{v}</V>. {ring(sg, s)}</>, pic: <RayPic e={around(s, sg)} />, work: [ln(t, 'undoes'), ln(v, 'stays', true)] }] };
    }
    case 'graph': {
      const s = lv > 0 ? r.int(-4, 6) : r.int(1, 7), v = `x ${sg} ${num(s)}`, e = around(s, sg);
      return { kind, ask: <>Look at the number line. <Hl>Which inequality is it?</Hl></>, pic: <RayPic e={e} />, ans: { t: 'choice', v, opts: four(r, s) }, answer: v,
        steps: [{ text: <>The ring stands at {num(s)}. It is {isFull(sg) ? <>full, so {num(s)} is in, and the sign says equal too</> : <>empty, so {num(s)} is not in</>}. The color goes to the {goesUp(sg) ? 'right, to the greater numbers' : 'left, to the smaller numbers'}: <V>{v}</V>.</>, pic: <RayPic e={e} />, work: [ln(v, 'color', true)] }] };
    }
    case 'write': {
      const n = r.int(5, 60), [say, g, why] = r.pick([
        [`You must be at least ${n} inches tall for this ride. Your height is x.`, '≥', `At least ${n} means ${n} or more`], [`An elevator takes at most ${n} people. The people in it are x.`, '≤', `At most ${n} means ${n} or fewer`],
        [`Mia has more than ${n} stickers. She has x.`, '>', `More than ${n}: ${n} itself is not enough`], [`The trip takes less than ${n} minutes. It takes x.`, '<', `Less than ${n}: ${n} itself is too much`], [`You need no fewer than ${n} points to win. You have x.`, '≥', `No fewer than ${n} means ${n} or more`],
      ] as [string, Sg, string][]), v = `x ${g} ${n}`;
      return { kind, ask: <>{say} <Hl>Which one says this?</Hl></>, pic: <Words rows={[[`${say.match(/at least|at most|more than|less than|no fewer than/i)?.[0]} ${n}`, `x ? ${n}`]]} />, ans: { t: 'choice', v, opts: four(r, n) }, answer: v,
        steps: [{ text: <>{why}. So it is <V>{v}</V>. {ring(g, n)}</>, pic: <RayPic e={around(n, g)} />, work: [ln(v, 'So', true)] }] };
    }
    case 'two': return solve(kind, r, r.int(2, hard ? 9 : 6), r.pick([1, -1]) * r.int(1, hard ? 20 : 12), sg, r.int(hard ? -6 : 1, 9));
    case 'turns': return solve(kind, r, -r.int(2, 9), 0, sg, r.pick([-1, 1]) * r.int(1, 9));
    case 'minus': return solve(kind, r, -r.int(1, hard ? 8 : 5), r.int(2, hard ? 20 : 12), sg, r.pick([-1, 1]) * r.int(1, hard ? 9 : 6));
    case 'story': {
      const w = r.pick([['a fair', 'The ticket', 'a ride', 'rides', 'Ticket', 'ride'], ['a bowling hall', 'Shoes', 'a game', 'games', 'Shoes', 'game'], ['a pool', 'The locker', 'an hour', 'hours', 'Locker', 'hour']] as const), each = r.int(3, 8), fee = r.pick([4, 5, 6, 7, 8, 9].filter(v => v !== each)), n = r.int(3, 6), have = fee + each * n + r.int(1, each - 1), m: Cash = { have, fee, each, most: n }, what = [w[4], w[5]] as const, q = r2((have - fee) / each);
      return { kind, ask: <>You go to {w[0]} with ${have}. {w[1]} cost{w[1] === 'Shoes' ? '' : 's'} ${fee}, and then {w[2]} is ${each}. <Hl>How many {w[3]} can you pay for, at most?</Hl></>, pic: <CashPic m={m} s={{ n: 0 }} what={what} />, ans: { t: 'num', v: n }, answer: `${each}x + ${fee} ≤ ${have}, so ${n}`,
        steps: [{ text: <>Call the {w[3]} x. All of it can’t be more than ${have}: {eqEl(`${each}x + ${fee} ≤ ${have}`)}. Take {fee} from both sides: {eqEl(`${each}x ≤ ${have - fee}`)}.</>, pic: <CashPic m={m} s={{ n: 0, off: 1 }} what={what} />, work: [ln(`${each}x + ${fee} ≤ ${have}`, 'than'), ln(`${each}x ≤ ${have - fee}`, 'both')] },
          { text: <>Divide by {each}: x is at most {num(q)}. But only whole {w[3]} count, so it is <Ok>{n}</Ok>. One more, and it costs ${fee + each * (n + 1)}.</>, pic: <CashPic m={m} s={{ n, off: 1, cut: 1 }} what={what} />, work: [ln(`x ≤ ${num(q)}`, 'most'), said(`${n} ${w[3]}`, 'whole')] }] };
    }
    case 'paren': {
      const a = r.int(2, 6) * (hard && r.int(0, 1) ? -1 : 1), b = r.pick([1, -1]) * r.int(1, 7), s = r.int(-5, 8), c = a * (s + b), o = a < 0 ? turn(sg) : sg, t = `${num(a)}(x ${pm(b)}) ${sg} ${num(c)}`, v = `x ${o} ${num(s)}`;
      return { kind, ask: <>{eqEl(t)}. <Hl>Which numbers work?</Hl></>, pic: <Say t={t} />, ans: { t: 'choice', v, opts: traps(r, s, o, a > 0 ? s + 2 * b : undefined) }, answer: v,
        steps: [{ text: <>Divide both sides by {num(a)} first. {a < 0 ? <>It is negative, so the sign turns</> : <>The sign stays</>}: {eqEl(`x ${pm(b)} ${o} ${num(s + b)}`)}.</>, pic: <Say t={t} />, work: [ln(t, 'Divide'), ln(`x ${pm(b)} ${o} ${num(s + b)}`, 'sign')] },
          { text: <>Now {b < 0 ? <>add {-b} to</> : <>take {b} from</>} both sides. That never turns the sign: <V>{v}</V>. {ring(o, s)}</>, pic: <RayPic e={around(s, o)} />, work: [ln(v, 'never', true)] }] };
    }
    case 'least': {
      const w = r.pick([['eggs', 'a box', 'boxes', 'holds'], ['chairs', 'a truck', 'trucks', 'takes'], ['cookies', 'a tray', 'trays', 'holds']] as const), each = r.int(6, 12), have = r.int(3, 15), n = r.int(3, 9), goal = have + each * n - r.int(1, each - 2), q = r2((goal - have) / each);
      return { kind, ask: <>{r.pick(NAMES)} needs at least {goal} {w[0]} and already has {have}. {w[1].replace(/^a/, 'A')} {w[3]} {each}. <Hl>How many {w[2]} are enough, at least?</Hl></>, pic: <Bill rows={[['Has already', `${have}`], [`Each ${w[1].slice(2)}`, `${each}`]]} all={`at least ${goal}`} />, ans: { t: 'num', v: n }, answer: `${each}x + ${have} ≥ ${goal}, so ${n}`,
        steps: [{ text: <>Call the {w[2]} x. At least {goal} means {goal} or more: {eqEl(`${each}x + ${have} ≥ ${goal}`)}. Take {have} from both sides: {eqEl(`${each}x ≥ ${goal - have}`)}.</>, pic: <Say t={`${each}x + ${have} ≥ ${goal}`} />, work: [ln(`${each}x + ${have} ≥ ${goal}`, 'more'), ln(`${each}x ≥ ${goal - have}`, 'both')] },
          { text: <>Divide by {each}: x is at least {num(q)}. {n - 1} {w[2]} are not enough, so here we round up: <Ok>{n}</Ok>.</>, pic: <Say t={`${each} · ${n} + ${have} = ${each * n + have}`} />, work: [ln(`x ≥ ${num(q)}`, 'least'), said(`${n} ${w[2]}`, 'up')] }] };
    }
    case 'frac': {
      const d = r.int(2, 5), b = r.pick([1, -1]) * r.int(1, 9), k = r.int(1, 5), s = d * k, neg = hard && r.int(0, 2) === 0, z = neg ? -s : s, o = neg ? turn(sg) : sg, t = `${neg ? '−' : ''}1/${d} x ${pm(b)} ${sg} ${num(k + b)}`, v = `x ${o} ${num(z)}`;
      return { kind, ask: <>{eqEl(t)}. <Hl>Which numbers work?</Hl></>, pic: <Big><span className="text-[1.6rem]">{fracNodes(eqEl(t))}</span></Big>, ans: { t: 'choice', v, opts: r.shuffle([v, `x ${turn(o)} ${num(z)}`, `x ${o} ${num(z + 2 * d * b)}`, `x ${turn(o)} ${num(z + 2 * d * b)}`]) }, answer: v,
        steps: [{ text: <>{b < 0 ? <>Add {-b} to both sides</> : <>Take {b} from both sides</>}. The sign stays: {eqEl(`${neg ? '−' : ''}1/${d} x ${sg} ${k}`)}.</>, pic: <Big><span className="text-[1.6rem]">{fracNodes(eqEl(t))}</span></Big>, work: [ln(t, 'both'), ln(`${neg ? '−' : ''}1/${d} x ${sg} ${k}`, 'stays')] },
          { text: <>To make the x whole, multiply both sides by {neg ? num(-d) : d}. {neg ? <>Negative again, so the sign turns</> : <>That is a positive number, so nothing turns</>}: <V>{v}</V>.</>, pic: <RayPic e={around(z, o)} />, work: [ln(v, 'turns', true)] }] };
    }
    case 'dec': {
      const a = r.pick([0.5, 1.5, 2.5, 0.2, 0.4]) * (r.int(0, 1) ? -1 : 1), s = r.pick([2, 4, 6, 8, 10]) * r.pick([1, -1]), b = r.pick([0.5, 1.5, 2.5, 3.5]), m = r2(a * s), c = r2(m + b), o = a < 0 ? turn(sg) : sg, t = `${num(a)}x + ${b} ${sg} ${num(c)}`, v = `x ${o} ${num(s)}`;
      return { kind, ask: <>{eqEl(t)}. <Hl>Which numbers work?</Hl></>, pic: <Say t={t} />, ans: { t: 'choice', v, opts: traps(r, s, o) }, answer: v,
        steps: [{ text: <>Nothing new. Take {b} from both sides: {eqEl(`${num(a)}x ${sg} ${num(m)}`)}.</>, pic: <Say t={t} />, work: [ln(t, 'new'), ln(`${num(a)}x ${sg} ${num(m)}`, 'both')] },
          { text: <>Divide by {num(a)}: {num(m)} ÷ {par(a)} is {num(s)}. {a < 0 ? <>We divided by a negative number, so the sign turns around</> : <>We divided by a positive number, so the sign stays</>}: <V>{v}</V>.</>, pic: <RayPic e={around(s, o)} />, work: [ln(`${num(m)} ÷ ${par(a)} = ${num(s)}`, 'is'), ln(v, 'sign', true)] }] };
    }
    case 'slip': {
      // (the sign that was not turned; turned for nothing; only the first in the parentheses; or nothing at all)
      const w = r.int(0, 3), a = r.int(2, 6), k = r.int(1, 7), s = r.int(2, 9), who = r.pick(NAMES), g = sg, o = turn(sg), none = 'No mistake';
      const [lines, bad, why, right]: [string[], number, ReactNode, string] = w === 0 ? [[`−${a}x + ${k} ${g} ${a * s + k}`, `−${a}x ${g} ${a * s}`, `x ${g} −${s}`], 2, <>In line 3 both sides were divided by minus {a}, a negative number, but the sign did not turn.</>, `x ${o} −${s}`]
        : w === 1 ? [[`${a}x + ${a * s + k} ${g} ${k}`, `${a}x ${g} −${a * s}`, `x ${o} −${s}`], 2, <>In line 3 the sign was turned for nothing. We divide by {a}, a positive number; only the answer is negative.</>, `x ${g} −${s}`]
          : w === 2 ? [[`${a}(x + ${a * k}) ${g} ${a * (s + a * k)}`, `${a}x + ${a * k} ${g} ${a * (s + a * k)}`, `${a}x ${g} ${a * (s + a * k) - a * k}`, `x ${g} ${s + a * k - k}`], 1, <>In line 2 only the x was multiplied. The {a} belongs to everything inside.</>, `x ${g} ${s}`]
            : [[`${k + a * s} − ${a}x ${g} ${k}`, `−${a}x ${g} −${a * s}`, `x ${o} ${s}`], -1, <>Both sides were divided by minus {a}, and the sign turned, as it should. Every line is right.</>, `x ${o} ${s}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`, opts = [...lines.slice(1).map((_, i) => `Line ${i + 2}`), none];
      return { kind, ask: <>{who} solved an inequality. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {eqEl(right)}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [ln(right, 'answer', true)] }] };
    }
    case 'score': {
      const goal = r.pick([80, 85, 90]), t3 = [r.int(goal - 9, goal + 4), r.int(goal - 9, goal + 4)], sum = t3[0] + t3[1], x = 3 * goal - sum;
      if (x > 100 || x < 60) return askTi(kind, r, lv);
      return { kind, ask: <>{r.pick(NAMES)} has {t3[0]} and {t3[1]} points on two tests. The average of three tests should be at least {goal}. <Hl>How many points does the third test need, at least?</Hl></>, pic: <Bill rows={[['Test 1', `${t3[0]}`], ['Test 2', `${t3[1]}`], ['Test 3', 'x']]} all={`average ≥ ${goal}`} />, ans: { t: 'num', v: x }, answer: `x + ${sum} ≥ ${3 * goal}, so ${x}`,
        steps: [{ text: <>An average is all of them together, shared by 3. If it is at least {goal}, then all three together make at least 3 times {goal}: {eqEl(`x + ${sum} ≥ ${3 * goal}`)}.</>, pic: <Say t={`x + ${sum} ≥ ${3 * goal}`} />, work: [ln(`3 · ${goal} = ${3 * goal}`, 'times'), ln(`x + ${sum} ≥ ${3 * goal}`, `${goal}`)] },
          { text: <>Take {sum} from both sides: x is at least <Ok>{x}</Ok>.</>, pic: <Say t={`x ≥ ${x}`} />, work: [ln(`x ≥ ${x}`, 'least', true)] }] };
    }
    case 'spend': {
      const each = r.int(4, 9), n = r.int(3, 8), keep = r.int(5, 20), start = keep + each * n + r.int(1, each - 1), q = r2((start - keep) / each), t = `${start} − ${each}x ≥ ${keep}`;
      return { kind, ask: <>{r.pick(NAMES)} has ${start} and spends ${each} every week. At least ${keep} must be left. <Hl>For how many whole weeks is there enough, at most?</Hl></>, pic: <Bill rows={[['Now', usd(start)], ['Every week', `− ${usd(each)}`]]} all={`at least ${usd(keep)}`} />, ans: { t: 'num', v: n }, answer: `${t}, so ${n}`,
        steps: [{ text: <>After x weeks {start} − {each}x dollars are left, and that is at least {keep}: {eqEl(t)}. Take {start} from both sides: {eqEl(`−${each}x ≥ −${start - keep}`)}.</>, pic: <Say t={t} />, work: [ln(t, 'least'), ln(`−${each}x ≥ −${start - keep}`, 'both')] },
          { text: <>Divide by minus {each}, and the sign turns: x is at most {num(q)}. Whole weeks only: <Ok>{n}</Ok>.</>, pic: <Say t={`x ≤ ${num(q)}`} />, work: [ln(`x ≤ ${num(q)}`, 'turns'), said(`${n} weeks`, 'Whole')] }] };
    }
    case 'small': {
      const a = r.int(2, 5), b = r.int(1, 5), s = r.int(1, 7), h = r.int(12, 30), up = r.int(0, 1) === 1, c = h - a * (s + b), g: Sg = up ? '<' : '>', o = turn(g), t = `${h} − ${a}(x + ${b}) ${g} ${num(c)}`, v = up ? s + 1 : s - 1, k = h - a * b;
      return { kind, ask: <>{eqEl(t)}. <Hl>What is the {up ? 'smallest' : 'greatest'} whole number that works?</Hl></>, pic: <Say t={t} />, ans: { t: 'num', v }, answer: `x ${o} ${s}, so ${v}`,
        steps: [{ text: <>The minus belongs to everything inside: minus {a}x, and minus {a * b} too. So {eqEl(`${num(k)} − ${a}x ${g} ${num(c)}`)}.</>, pic: <Say t={t} />, work: [ln(t, 'minus'), ln(`${num(k)} − ${a}x ${g} ${num(c)}`, 'So')] },
          { text: <>{k < 0 ? <>Add {-k} to both sides</> : <>Take {k} from both sides</>}: {eqEl(`−${a}x ${g} ${num(c - k)}`)}. Divide by minus {a}, and the sign turns: {eqEl(`x ${o} ${s}`)}. {s} itself is not in, so it is <V>{v}</V>.</>, pic: <RayPic e={{ ...around(s, o), lo: 0 }} />, work: [ln(`−${a}x ${g} ${num(c - k)}`, 'both'), ln(`x ${o} ${s}`, 'turns'), ln(`${v}`, 'itself', true)] }] };
    }
  }
}
export const TI_LEVELS: { id: string; label: string; color: string; kinds: TiKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['check', 'one', 'graph', 'write'], lv: 0, what: 'does it work, one step, and the number line' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['two', 'turns', 'minus', 'graph', 'story'], lv: 1, what: 'two steps, the sign that turns, and money' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['paren', 'minus', 'frac', 'least', 'story', 'slip'], lv: 2, what: 'parentheses, fractions, round up or down, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['small', 'score', 'spend', 'dec', 'least', 'slip'], lv: 3, what: 'you find the inequality yourself, then solve it' },
];
