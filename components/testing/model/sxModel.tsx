"use client";

// (it. 1218) the questions of Simplify Expressions (grade 7, 7.EE.1–2) for Show me, Try it and the test. Beginner: which terms are alike, put them together, open the
// parentheses. Medium: a minus, a minus before the parentheses, the same or not. Advanced: parentheses first, factoring, fractions, somebody's mistake. Pro: prices in
// percents (once, twice), the way around a shape, two parentheses. Wrong answers: what goes wrong most often; never one that says the same as the right one
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, belowZero, freshRng } from './probModel';
import { fracNodes } from '../../math/inlineFrac';
import { eqEl } from '../../operations/grade8/eqGeo';
import { num } from '../../operations/grade8/ivGeo';
import { BarFig, TileFig, ansOf, lin, pm, priceBar, sxRoom, sxText, timesP, xs, type Bar, type BarLook, type SxLook, type Tiled } from '../../operations/grade7/sxGeo';
import { Big, Rect, Sheet, ln } from './twoModel';
import { Ok, hlOf } from './askUi';

export type SxKind = 'term' | 'like' | 'count' | 'open' | 'fill' | 'minus' | 'neg' | 'same' | 'out' | 'mixed' | 'factor' | 'frac' | 'dec' | 'slip' | 'price' | 'twice' | 'around' | 'two';
const Hl = hlOf('bg-[#60a5fa]/[0.2] shadow-[inset_0_-0.14em_0_rgba(96,165,250,0.8)]');
const NAMES = ['Mia', 'Leo', 'Ana', 'Sam', 'Zoe', 'Max'] as const;
const V = ({ children }: { children: ReactNode }): ReactElement => <span className="whitespace-nowrap"><Ok>{fracNodes(children)}</Ok></span>;
export const Ex = ({ t }: { t: string }): ReactElement => <Big><span className="text-[1.6rem]">{fracNodes(eqEl(t))}</span></Big>;
export const TilePic = ({ e, s = {} }: { e: Tiled; s?: SxLook }): ReactElement => <TileFig e={e} s={s} {...sxRoom()} />;
export const BarPic = ({ e, s }: { e: Bar; s: BarLook }): ReactElement => <BarFig e={e} s={s} {...sxRoom()} />;
/** three wrong ones, all different, none of them the right one */
const pickOf = (r: Rng, v: string, wrong: string[]): string[] => { const w = [...new Set(wrong)].filter(t => t !== v); return r.shuffle([v, ...w.slice(0, 3)]); };
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** n/d of x, in its lowest terms: 5/4 x, 2x */
export const partX = (n: number, d: number): string => { const g = gcd(Math.abs(n), d), p = n / g, q = d / g; return q === 1 ? xs(p) : `${num(p)}/${q} x`; };

export const makeSxQ = (kind: SxKind, r: Rng = freshRng(), lv = 1): ProbQ => (lv > 0 ? belowZero(askSx(kind, r, lv)) : askSx(kind, r, lv));
const SHORT = <Hl>Which one is the same, but shorter?</Hl>;
/** the wrong ones around ax + b */
const near = (a: number, b: number): string[] => [lin(a, -b), lin(a + b || a + 2, 0), lin(-a, b), lin(a + 1, b), lin(a, b + 1)];
function askSx(kind: SxKind, r: Rng, lv: number): ProbQ {
  const hard = lv > 1, small = lv < 1;
  switch (kind) {
    case 'term': {
      const a = r.int(2, 9), b = r.pick([2, 3, 4, 5, 6, 7, 8, 9].filter(v => v !== a)), v = `${b}x`, t = `${a}x`;
      return { kind, ask: <>{eqEl(t)}. <Hl>Which one can we put together with it?</Hl></>, pic: <Ex t={t} />, ans: { t: 'choice', v, opts: r.shuffle([v, `${a}`, `${b}y`, `${a + b}`]) }, answer: v,
        steps: [{ text: <>Like terms have the same letter. {a}x has an x, so it goes with <V>{v}</V>. Together they are {a + b}x.</>, pic: <Ex t={`${a}x + ${b}x = ${a + b}x`} />, work: [ln(`${a}x + ${b}x = ${a + b}x`, 'Together', true)] }] };
    }
    case 'like': case 'minus': {
      const neg = kind === 'minus', m = hard ? 12 : 5, a = r.int(2, m), c = (neg ? -1 : 1) * r.pick(Array.from({ length: m - 1 }, (_, i) => i + 1).filter(z => !neg || z !== a)), b = r.int(1, hard ? 15 : 5), d = (neg ? -1 : 1) * r.pick(Array.from({ length: hard ? 14 : 5 }, (_, i) => i + 1).filter(z => !neg || z !== b));
      const e: Tiled = { k: 'terms', a, b, c, d }, [A, B] = ansOf(e), q = sxText(e), v = lin(A, B), tiles = a <= 5 && Math.abs(A) <= 8 && b <= 5 && Math.abs(d) <= 5, P = ({ st }: { st: number }) => (tiles ? <TilePic e={e} s={{ st }} /> : <Ex t={st ? sxText(e, 1) : q} />);
      return { kind, ask: <>{eqEl(q)}. {SHORT}</>, pic: tiles ? <P st={0} /> : <Ex t={q} />, ans: { t: 'choice', v, opts: pickOf(r, v, neg ? [lin(a - c, b - d), lin(A, b - d), lin(a - c, B), ...near(A, B)] : [lin(A + B, 0), lin(A, Math.abs(b - d) || B + 2), `${num(a + b + c + d)}`, ...near(A, B)]) }, answer: v,
        steps: [{ text: <>Put like terms together{neg ? ', each one with the sign before it' : ''}: {eqEl(sxText(e, 1))}.</>, pic: <P st={1} />, work: [ln(q, 'Put'), ln(`= ${sxText(e, 1)}`, 'together')] },
          { text: <>{a} {neg ? 'minus' : 'plus'} {Math.abs(c)} is {num(A)}: {xs(A)}. And {b} {neg ? 'minus' : 'plus'} {Math.abs(d)} is {num(B)}. So <V>{v}</V>.</>, pic: <P st={3} />, work: [ln(`= ${v}`, 'So', true)] }] };
    }
    case 'count': {
      const a = r.int(2, 6), c = r.int(1, 5), d = r.int(1, 4), b = r.int(1, 9), q = `${a}x + ${b} + ${xs(c)} + ${xs(d)}`, A = a + c + d;
      return { kind, ask: <>{eqEl(q)}. <Hl>How many x’s are there in all?</Hl></>, pic: <Ex t={q} />, ans: { t: 'num', v: A }, answer: `${A}x + ${b}`,
        steps: [{ text: <>Only the terms with x count: {a} and {c} and {d}{c === 1 || d === 1 ? ' (an x alone is one x)' : ''}. That is <V>{A}</V>. The {b} stays apart: {eqEl(`${A}x + ${b}`)}.</>, pic: <Ex t={`${A}x + ${b}`} />, work: [ln(`${a} + ${c} + ${d} = ${A}`, 'That'), ln(`${A}x + ${b}`, 'apart', true)] }] };
    }
    case 'open': {
      const R = r.int(2, small ? 5 : 9), p = r.int(1, small ? 2 : 6), q = r.int(1, small ? 5 : 9) * (small || r.int(0, 1) ? 1 : -1), e: Tiled = { k: 'paren', r: R, p, q }, t = sxText(e), v = sxText(e, 2), tiles = R <= 4 && p <= 2 && Math.abs(q) <= 4 && q > 0, P = ({ st }: { st: number }) => (tiles ? <TilePic e={e} s={{ st }} /> : <Ex t={t} />);
      return { kind, ask: <>{eqEl(t)}. <Hl>Which one is the same, without parentheses?</Hl></>, pic: <P st={tiles ? 1 : 0} />, ans: { t: 'choice', v, opts: pickOf(r, v, [lin(R * p, q), lin(p, R * q), lin(R * p, -R * q), lin(R + p, R + q), ...near(R * p, R * q)]) }, answer: v,
        steps: [{ text: <>{R} times everything inside. {R} times {xs(p)} is {xs(R * p)}, and {R} times {num(q)} is {num(R * q)}. So <V>{v}</V>.</>, pic: <P st={2} />, work: [ln(`${R} · ${xs(p)} = ${xs(R * p)}`, `${xs(R * p)}`), ln(`${R} · ${q < 0 ? `(${num(q)})` : q} = ${num(R * q)}`, `${num(R * q)}`), ln(v, 'So', true)] }] };
    }
    case 'fill': {
      const R = r.int(2, 6), p = r.int(1, 4), q = r.int(2, 9), t = `${R}(${xs(p)} + ?) = ${lin(R * p, R * q)}`;
      return { kind, ask: <>{eqEl(t)}. <Hl>Which number is missing?</Hl></>, pic: <Ex t={t} />, ans: { t: 'num', v: q }, answer: `${R} · ${q} = ${R * q}`,
        steps: [{ text: <>The {R} multiplies everything inside. So {R} times the missing number is {R * q}: it is <V>{q}</V>.</>, pic: <Ex t={`${R}(${xs(p)} + ${q}) = ${lin(R * p, R * q)}`} />, work: [ln(`${R} · ? = ${R * q}`, 'missing'), ln(`? = ${q}`, 'it', true)] }] };
    }
    case 'neg': {
      const R = r.int(2, hard ? 9 : 5), p = r.int(1, hard ? 5 : 3), q = r.int(1, 7) * (r.int(0, 2) ? -1 : 1), t = `−${R}(${lin(p, q)})`, v = lin(-R * p, -R * q);
      return { kind, ask: <>{eqEl(t)}. <Hl>Which one is the same, without parentheses?</Hl></>, pic: <Ex t={t} />, ans: { t: 'choice', v, opts: pickOf(r, v, [lin(-R * p, R * q), lin(R * p, -R * q), lin(-R * p, q), ...near(-R * p, -R * q)]) }, answer: v,
        steps: [{ text: <>Minus {R} multiplies everything inside. Minus {R} times {xs(p)} is {xs(-R * p)}.</>, pic: <Ex t={t} />, work: [ln(t, 'multiplies'), ln(`−${R} · ${xs(p)} = ${xs(-R * p)}`, 'is')] },
          { text: <>Minus {R} times {num(q)}: {q < 0 ? 'two minuses make a plus' : 'one minus, so it stays a minus'}, and it is {num(-R * q)}. So <V>{v}</V>.</>, pic: <Ex t={`${t} = ${v}`} />, work: [ln(`−${R} · ${q < 0 ? `(${num(q)})` : q} = ${num(-R * q)}`, 'is'), ln(v, 'So', true)] }] };
    }
    case 'same': {
      const w = r.int(0, 4), a = r.int(2, 6), b = r.pick([2, 3, 4, 5, 6, 7].filter(z => z !== a)), [L, S, ok, val]: [string, string, boolean, (x: number) => [number, number]] = w === 0 ? [`${a}x + ${b}`, `${a + b}x`, false, x => [a * x + b, (a + b) * x]]
        : w === 1 ? [`${a}(x + ${b})`, `${a}x + ${a * b}`, true, x => [a * (x + b), a * x + a * b]] : w === 2 ? [`${a}(x + ${b})`, `${a}x + ${b}`, false, x => [a * (x + b), a * x + b]]
          : w === 3 ? [`${a}x + ${b}x`, `${a + b}x`, true, x => [a * x + b * x, (a + b) * x]] : [`x + x + ${b}`, `2x + ${b}`, true, x => [2 * x + b, 2 * x + b]];
      const Y = 'Yes, always', N = 'No', [l, s] = val(2);
      return { kind, ask: <>{eqEl(L)} and {eqEl(S)}. <Hl>Do they always make the same?</Hl></>, pic: <Ex t={`${L} = ${S} ?`} />, ans: { t: 'choice', v: ok ? Y : N, opts: [Y, N] }, answer: ok ? Y : N,
        steps: [{ text: <>Try a number, x = 2. The first one makes {l}, the second one {s}. {ok ? <>The same. And it is no luck: {w === 1 ? <>the {a} multiplies both terms inside</> : 'like terms were put together'}. <V>{Y}</V>.</> : <>Not the same! {w === 0 ? <>{a}x and {b} are not like terms, so they stay apart</> : <>The {a} belongs to the {b} as well</>}. <V>{N}</V>.</>}</>, pic: <Ex t={`${l} ${ok ? '=' : '≠'} ${s}`} />, work: [ln(`x = 2:  ${l},  ${s}`, 'second', true)] }] };
    }
    case 'out': {
      const p = r.int(1, hard ? 4 : 1), R = r.int(1, hard ? 5 : 3), a = r.int(R * p + 1, R * p + 7), q = r.int(1, 6) * (r.int(0, 1) ? -1 : 1), e: Tiled = { k: 'out', a, r: R, p, q }, [A, B] = ansOf(e), t = sxText(e), v = lin(A, B), tiles = p === 1 && a <= 6 && Math.abs(q) <= 3 && R > 1 && R < 4, P = ({ st }: { st: number }) => (tiles ? <TilePic e={e} s={{ st }} /> : <Ex t={st ? sxText(e, 1) : t} />);
      return { kind, ask: <>{eqEl(t)}. {SHORT}</>, pic: tiles ? <P st={0} /> : <Ex t={t} />, ans: { t: 'choice', v, opts: pickOf(r, v, [lin(A, -B), lin(A, q), lin(a + R * p, B), lin(A, -q), ...near(A, B)]) }, answer: v,
        steps: [{ text: <>First the parentheses. The minus belongs to everything inside, so every sign there turns: {eqEl(sxText(e, 1))}.</>, pic: <P st={1} />, work: [ln(t, 'parentheses'), ln(`= ${sxText(e, 1)}`, 'turns')] },
          { text: <>Now like terms: {a}x minus {xs(R * p)} is {xs(A)}. So <V>{v}</V>.</>, pic: <P st={4} />, work: [ln(`= ${v}`, 'So', true)] }] };
    }
    case 'mixed': case 'two': {
      const both = kind === 'two', a = r.int(2, 6), b = r.int(1, 6) * (r.int(0, 1) ? 1 : -1), c = r.int(2, 5) * (both && r.int(0, 2) ? -1 : 1), d = r.int(1, 6) * (r.int(0, 1) ? 1 : -1), p = both ? r.int(1, 3) : 1, A = both ? a * p + c : a + c, B = both ? a * b + c * d : a * b + d;
      if (A === 0 || B === 0) return askSx(kind, r, lv);
      const t = both ? `${a}(${lin(p, b)}) ${pm(c)}(${lin(1, d)})` : `${a}(${lin(1, b)}) ${pm(c, xs(c))} ${pm(d)}`, mid = both ? `${xs(a * p)} ${pm(a * b)} ${pm(c, xs(Math.abs(c)))} ${pm(c * d)}` : `${xs(a)} ${pm(a * b)} ${pm(c, xs(c))} ${pm(d)}`, v = lin(A, B);
      return { kind, ask: <>{eqEl(t)}. {SHORT}</>, pic: <Ex t={t} />, ans: { t: 'choice', v, opts: pickOf(r, v, both ? [lin(A, a * b - c * d), lin(A, b + d), lin(a * p - c, B), ...near(A, B)] : [lin(A, b + d), lin(A, a * b - d), lin(a * c, B), ...near(A, B)]) }, answer: v,
        steps: [{ text: <>First open the parentheses{both && c < 0 ? ', and be careful with the minus' : ''}: {eqEl(mid)}.</>, pic: <Ex t={mid} />, work: [ln(t, 'First'), ln(`= ${mid}`, 'parentheses')] },
          { text: <>Now like terms together: {xs(A)}, and {num(B)}. So <V>{v}</V>.</>, pic: <Ex t={v} />, work: [ln(`= ${v}`, 'So', true)] }] };
    }
    case 'factor': {
      const R = r.int(2, hard ? 8 : 5); let p = 1, q = 1; do { p = r.int(1, 5); q = r.int(1, 7); } while (gcd(p, q) !== 1 || p === q); const n = hard && r.int(0, 1) ? -q : q, e: Tiled = { k: 'factor', r: R, p, q }, t = lin(R * p, R * n), v = `${R}(${lin(p, n)})`, tiles = n > 0 && R <= 4 && R * p <= 6 && R * q <= 9;
      return { kind, ask: <>{eqEl(t)}. <Hl>Which one is the same, written as a product?</Hl></>, pic: tiles ? <TilePic e={e} s={{ st: 0 }} /> : <Ex t={t} />, ans: { t: 'choice', v, opts: pickOf(r, v, [`${R}(${lin(p, R * n)})`, `${R}(${lin(R * p, n)})`, `${R + 1}(${lin(p, n)})`, `${R}(${lin(p, -n)})`]) }, answer: v,
        steps: [{ text: <>Which number goes into both {R * p} and {R * q}? {R} does. {R * p} divided by {R} is {p}, and {num(R * n)} divided by {R} is {num(n)}.</>, pic: tiles ? <TilePic e={e} s={{ st: 1 }} /> : <Ex t={t} />, work: [ln(`${R * p} ÷ ${R} = ${p}`, 'is'), ln(`${num(R * n)} ÷ ${R} = ${num(n)}`, 'and')] },
          { text: <>So it is {R} times all of that: <V>{v}</V>. Open it again, and you are back.</>, pic: tiles ? <TilePic e={e} s={{ st: 2 }} /> : <Ex t={v} />, work: [ln(v, 'times', true)] }] };
    }
    case 'frac': {
      /* (halves only with fourths: 1/2 and 1/2 was the only pair, and the loop never ended) */ const d = r.pick(hard ? [2, 3, 4, 5] : [3, 4, 5]), D = hard && d < 4 ? d * 2 : d, m = D / d; let a = 1, b = 1; do { a = r.int(1, d - 1); b = r.int(1, D - 1); } while (gcd(a, d) !== 1 || gcd(b, D) !== 1 || (d === D && a === b)); const n = a * m + b, q = `${a}/${d} x + ${b}/${D} x`, v = partX(n, D), bar: Bar = { n: D, a: a * m, b, name: 'x', tags: ['', `${a}/${d} of an x`, `${n}/${D} of an x`], most: Math.max(D, n) };
      return { kind, ask: <>{eqEl(q)}. {SHORT}</>, pic: <Ex t={q} />, ans: { t: 'choice', v, opts: pickOf(r, v, [partX(a + b, d + D), partX(a * b, d * D), partX(n + 1, D), partX(Math.max(1, n - 1), D), partX(n + 2, D)]) }, answer: v,
        steps: [{ text: <>Both are parts of the same x, so they are like terms. {m > 1 ? <>Cut them into equal parts: {`${a}/${d}`} is {`${a * m}/${D}`}.</> : <>The parts are equal, so only count them.</>}</>, pic: <BarPic e={bar} s={{ cut: 1 }} />, work: [ln(q, 'Both'), ...(m > 1 ? [ln(`= ${a * m}/${D} x + ${b}/${D} x`, 'equal')] : [])] },
          { text: <>{a * m} and {b} are {n} parts: {`${n}/${D}`} of x. So <V>{v}</V>.</>, pic: <BarPic e={bar} s={{ cut: 1, add: 1 }} />, work: [ln(`= ${v}`, 'So', true)] }] };
    }
    case 'dec': {
      const a = r.pick([0.5, 1.5, 2.5, 0.2, 1.2, 0.8]), c = r.pick([0.5, 0.3, 1.1, 0.7, 2.4]), R = r.int(2, 6), z = r.int(1, 9) / 2, w = r.int(0, 1), f = (n: number) => Math.round(n * 100) / 100, A = w ? f(R * a) : f(a + c), t = w ? `${R}(${num(a)}x + ${num(z)})` : `${num(a)}x + ${num(z)} + ${num(c)}x`, B = w ? f(R * z) : z, v = lin(A, B), one = f(A * 10);
      return { kind, ask: <>{eqEl(t)}. {SHORT}</>, pic: <Ex t={t} />, ans: { t: 'choice', v, opts: pickOf(r, v, [lin(one, B), w ? lin(A, z) : lin(f(A + z), 0), lin(f(A + 1), B), lin(f(A + 0.1), B)]) }, answer: v,
        steps: [{ text: w ? <>{R} times both: {R} times {num(a)} is {num(A)}, and {R} times {num(z)} is {num(B)}. So <V>{v}</V>.</> : <>Decimals change nothing: x’s with x’s. {num(a)} and {num(c)} make {num(A)}, and the {num(z)} stays apart. So <V>{v}</V>.</>, pic: <Ex t={v} />, work: [ln(w ? `${R} · ${num(a)} = ${num(A)}` : `${num(a)} + ${num(c)} = ${num(A)}`, w ? 'is' : 'make'), ln(v, 'So', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 3), a = r.int(2, 6), b = r.int(2, 7), c = r.int(2, 5), m = a * c + r.int(1, 6), who = r.pick(NAMES), none = 'No mistake';
      const [lines, bad, why, right]: [string[], number, ReactNode, string] = w === 0 ? [[`${a}(x + ${b}) + ${c}x`, `${a}x + ${b} + ${c}x`, `${a + c}x + ${b}`], 1, <>In line 2 only the x was multiplied. The {a} belongs to the {b} too.</>, lin(a + c, a * b)]
        : w === 1 ? [[`${m}x − ${a}(${c}x − ${b})`, `${m}x − ${a * c}x − ${a * b}`, lin(m - a * c, -a * b)], 1, <>In line 2 the last sign is wrong. Minus {a} times minus {b} is plus {a * b}.</>, lin(m - a * c, a * b)]
          : w === 2 ? [[`${a}(x + ${b}) + ${c}`, `${a}x + ${a * b} + ${c}`, `${a + a * b + c}x`], 2, <>In line 3 an x and plain numbers were put together. They are not like terms.</>, lin(a, a * b + c)]
            : [[`${m}x − ${a}(${c}x + ${b})`, `${m}x − ${a * c}x − ${a * b}`, lin(m - a * c, -a * b)], -1, <>The minus went to both terms inside, and the like terms were put together. Every line is right.</>, lin(m - a * c, -a * b)];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} made this shorter. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: ['Line 2', 'Line 3', none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {eqEl(right)}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [ln(right, 'answer', true)] }] };
    }
    case 'price': {
      const pc = r.pick(hard ? [5, 15, 25, 35, -5, -15, -25, -35, 8, -40] : [10, 20, 30, 40, -10, -20, -30, -40]), v = timesP(pc), n = Math.abs(pc), tens = pc % 10 === 0, say = pc > 0 ? <>The price of a game is p dollars. It goes up by {n}%.</> : <>The price of a game is p dollars. Now it is {n}% off.</>, bar = priceBar({ pc, p: 0 });
      return { kind, ask: <>{say} <Hl>Which one is the new price?</Hl></>, pic: tens ? <BarPic e={bar} s={{ cut: 1 }} /> : <Ex t={`p ${pc > 0 ? '+' : '−'} ${n}%`} />, ans: { t: 'choice', v, opts: pickOf(r, v, [`${num(n / 100)}p`, timesP(-pc), `p ${pc > 0 ? '+' : '−'} ${n}`, `${num(1 + n / 10)}p`]) }, answer: v,
        steps: [{ text: <>All of p is 100%. {pc > 0 ? <>With {n}% more it is</> : <>Without {n}% it is</>} {100 + pc}%, and that is <V>{v}</V>.</>, pic: tens ? <BarPic e={bar} s={{ cut: 1, add: 1 }} /> : <Ex t={v} />, work: [ln(`100% ${pc > 0 ? '+' : '−'} ${n}% = ${100 + pc}%`, 'it'), ln(v, 'that', true)] }] };
    }
    case 'twice': {
      const a = r.pick([10, 20, 30, 50]), b = r.pick([10, 20, 50]), f = (n: number) => Math.round(n * 10000) / 10000, all = f((1 + a / 100) * (1 - b / 100)), v = `${num(all)}p`;
      if (all === 1) return askSx(kind, r, lv);
      return { kind, ask: <>A price of p dollars goes up by {a}%. Then there is a sale, {b}% off the new price. <Hl>What is the price now?</Hl></>, pic: <Ex t={`p → +${a}% → −${b}%`} />, ans: { t: 'choice', v, opts: pickOf(r, v, [timesP(a - b), timesP(a), timesP(-b), `${num(f(1 + (a + b) / 100))}p`, `${num(f((1 + a / 100) * (b / 100)))}p`]) }, answer: v,
        steps: [{ text: <>First it goes up: {a}% more is {timesP(a)}.</>, pic: <Ex t={timesP(a)} />, work: [ln(timesP(a), 'more')] },
          { text: <>The sale takes {b}% off the new price, not off the old one. So {num(f(1 - b / 100))} times {timesP(a)} is <V>{v}</V>.</>, pic: <Ex t={`${num(f(1 - b / 100))} · ${timesP(a)} = ${v}`} />, work: [ln(`${num(f(1 - b / 100))} · ${num(f(1 + a / 100))} = ${num(all)}`, 'times'), ln(v, 'is', true)] }] };
    }
    case 'around': {
      const p = r.int(1, 3), a = r.int(1, 6), m = r.int(1, 4), b = r.int(0, 1) ? r.int(1, 5) : 0, w = lin(p, a), l = lin(m, b), A = 2 * (p + m), B = 2 * (a + b), v = lin(A, B), pic = <Rect w={w} l={l} />;
      return { kind, ask: <>One side of a rectangle is {eqEl(w)}, the other one is {eqEl(l)}. <Hl>How far is it all the way around?</Hl></>, pic, ans: { t: 'choice', v, opts: pickOf(r, v, [lin(p + m, a + b), lin(A, a + b), lin(p + m, B), ...near(A, B)]) }, answer: v,
        steps: [{ text: <>One side and the other side together: {eqEl(lin(p + m, a + b))}.</>, pic, work: [ln(`${w} + ${l} = ${lin(p + m, a + b)}`, 'together')] },
          { text: <>Around it there are two of each, so take all of that 2 times: <V>{v}</V>.</>, pic, work: [ln(`2(${lin(p + m, a + b)})`, 'all'), ln(`= ${v}`, 'times', true)] }] };
    }
  }
}
export const SX_LEVELS: { id: string; label: string; color: string; kinds: SxKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['term', 'like', 'open', 'count'], lv: 0, what: 'like terms together, and parentheses' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['minus', 'open', 'neg', 'same', 'fill'], lv: 1, what: 'a minus, and is it still the same?' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['out', 'mixed', 'factor', 'frac', 'slip', 'minus'], lv: 2, what: 'parentheses first, factoring, fractions, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['two', 'price', 'twice', 'around', 'dec', 'slip'], lv: 3, what: 'percents, shapes, two parentheses, find the mistake' },
];
