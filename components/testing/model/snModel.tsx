"use client";

// (it. 1231) the questions of Scientific Notation (grade 8: 8.EE.1, 8.EE.3, 8.EE.4) for Show me, Try it and the test. Beginner: one base, times and divided, the exponent 0,
// big numbers. Medium: below zero, small numbers, the way back, is it scientific notation. Advanced: times, divided, which is greater, a power of a power, somebody's
// mistake. Pro: how many times as big, plus, 12 · 10⁴, longer rows of powers
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, belowZero, freshRng } from './probModel';
import { pw } from '../../math/power';
import { NlEl, nlRoom } from '../../operations/grade6/nlGeo';
import { groups, pm2 } from '../../operations/grade6/poGeo';
import { CalcFig, CutFig, JoinFig, LadderFig, PointFig, type Calc, type CalcLook, type CutLook, type Join, type JoinLook, type LadderLook, type PointLook } from '../../operations/grade8/snGeo';
import { sciOf } from '../../operations/grade8/ScientificBoard';
import { NAMES, V, pickOf } from './bxModel';
import { nn } from './nlModel';
import { Put } from './poModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type SnKind = 'times' | 'div' | 'zero' | 'big' | 'neg' | 'small' | 'back' | 'right' | 'mul' | 'over' | 'cmp' | 'pow' | 'many' | 'add' | 'norm' | 'row' | 'slip';
const Hl = hlOf('bg-[#93c6d0]/[0.16] shadow-[inset_0_-0.14em_0_rgba(147,198,208,0.8)]');
export const JoinP = ({ e, s }: { e: Join; s: JoinLook }): ReactElement => <JoinFig e={e} s={s} {...nlRoom()} />;
export const CutP = ({ e, s }: { e: Join; s: CutLook }): ReactElement => <CutFig e={e} s={s} {...nlRoom()} />;
export const Ladder = ({ b, s, from, to }: { b: number; s: LadderLook; from?: number; to?: number }): ReactElement => <LadderFig b={b} s={s} from={from} to={to} {...nlRoom()} />;
export const Point = ({ plain, s }: { plain: string; s: PointLook }): ReactElement => <PointFig e={sciOf(plain)} s={s} {...nlRoom()} />;
export const CalcP = ({ e, s }: { e: Calc; s: CalcLook }): ReactElement => <CalcFig e={e} s={s} {...nlRoom()} />;
/** 34, 5 → 340,000 (3.4 · 10⁵); 34, −4 → 0.00034 */
export const plainOf = (d: number, k: number): string => { const t = `${d}`; return k >= 0 ? groups(t + '0'.repeat(Math.max(0, k - t.length + 1))) : `0.${'0'.repeat(-k - 1)}${t}`; };
const mant = (d: number): string => { const t = `${d}`; return t.length > 1 ? `${t[0]}.${t.slice(1)}` : t; }, sci = (d: number, k: number): string => `${mant(d)} · ${pw(10, k)}`, sg = (n: number): string => (n < 0 ? `−${-n}` : `${n}`), neg = (n: number): string => (n < 0 ? `negative ${-n}` : `${n}`);
/** two digits, the second not zero, or one */
const digs = (r: Rng): number => (r.int(0, 3) ? r.int(1, 9) * 10 + r.int(1, 9) : r.int(2, 9));
const HOP: PointLook = { on: 1, go: 1, cnt: 1 }, CALC: CalcLook = { on: 1, pair: 1, num: 1, pow: 1 };

export const makeSnQ = (kind: SnKind, r: Rng = freshRng(), lv = 1): ProbQ => (lv > 0 ? belowZero(askSn(kind, r, lv)) : askSn(kind, r, lv));
function askSn(kind: SnKind, r: Rng, lv: number): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'times': {
      const b = r.pick([2, 3, 5, 7, 10]), m = r.int(2, 5), n = r.int(2, 4), v = m + n;
      return { kind, ask: <>We write {pw(b, m)} · {pw(b, n)} as one power of {b}. <Hl>What is its exponent?</Hl></>, pic: <JoinP e={{ b, m, n }} s={{ a: 1, b: 1, lab: 1 }} />, ans: { t: 'num', v }, answer: pw(b, v),
        steps: [{ text: <>First {m} of them, and then {n} more. All together {m} plus {n}, that is <V>{v}</V>.</>, pic: <JoinP e={{ b, m, n }} s={{ a: 1, b: 1, join: 1, all: 1 }} />, work: [nn(`${pm2(b, m)} · ${pm2(b, n, '<>')} = ^${pw(b, v)}^`, 'is', true)] }] };
    }
    case 'div': {
      const b = r.pick([2, 3, 5, 7, 10]), m = r.int(4, 7), n = r.int(2, m - 1), v = m - n;
      return { kind, ask: <>We write {pw(b, m)} ÷ {pw(b, n)} as one power of {b}. <Hl>What is its exponent?</Hl></>, pic: <CutP e={{ b, m, n }} s={{ top: 1, bot: 1 }} />, ans: { t: 'num', v }, answer: pw(b, v),
        steps: [{ text: <>One above and one below cancel each other, {n} times. Then {m} minus {n} are left, that is <V>{v}</V>.</>, pic: <CutP e={{ b, m, n }} s={{ top: 1, bot: 1, cut: 1, left: 1 }} />, work: [nn(`${pm2(b, m)} ÷ ${pm2(b, n, '<>')} = ^${pw(b, v)}^`, 'is', true)] }] };
    }
    case 'zero': {
      const b = r.int(2, 12), c = r.int(2, 9), w = r.int(0, 2), v = w === 0 ? 1 : w === 1 ? c + 1 : c;
      return { kind, ask: <><Hl>What is {w === 0 ? pw(b, 0) : w === 1 ? `${pw(b, 0)} + ${c}` : `${c} · ${pw(b, 0)}`}?</Hl></>, pic: <Put t={w === 0 ? `${pm2(b, 0)} = ?` : w === 1 ? `${pm2(b, 0)} + ${c}` : `${c} · ${pm2(b, 0)}`} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: <>With the exponent 0 a number makes 1, never 0.{w === 0 ? <> So it is <V>1</V>.</> : w === 1 ? <> So it is 1 plus {c}, that is <V>{v}</V>.</> : <> So it is {c} times 1, that is <V>{v}</V>.</>}</>, pic: <Ladder b={b} s={{ k: 4, arr: 1, at: 0 }} from={3} to={0} />, work: [nn(`${pm2(b, 0)} = ^1^`, 'makes', w === 0), ...(w ? [nn(w === 1 ? `1 + ${c} = ^${v}^` : `${c} · 1 = ^${v}^`, 'that', true)] : [])] }] };
    }
    case 'big': case 'small': {
      const d = digs(r), k = kind === 'big' ? r.int(3, 7) : -r.int(2, 5), n = Math.abs(k), plain = plainOf(d, k), v = sci(d, k), num = hard || r.int(0, 1) === 1;
      const steps = [{ text: <>The point hops to the {k > 0 ? 'left' : 'right'}, until one digit{k > 0 ? '' : ' that is not zero'} stands before it. That is {n} hops{k > 0 ? '' : ', so the exponent has a minus'}: <V>{num ? sg(k) : v}</V>.</>, pic: <Point plain={plain} s={HOP} />, work: [nn(`[${plain}] = ^${v}^`, 'hops', true)] }];
      return num ? { kind, ask: <>In scientific notation, {plain} is {mant(d)} times a power of 10. <Hl>What is the exponent?</Hl></>, pic: <Point plain={plain} s={{ on: 1 }} />, ans: { t: 'num', v: k }, answer: v, steps }
        : { kind, ask: <><Hl>What is {plain} in scientific notation?</Hl></>, pic: <Point plain={plain} s={{ on: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [sci(d, k + 1), sci(d, -k), sci(d, k - 1), sci(d, k + 2)]) }, answer: v, steps };
    }
    case 'neg': {
      const b = r.pick([2, 3, 4, 5, 10]), n = r.int(1, b === 2 ? 4 : b === 10 ? 3 : 2), v = `1/${b ** n}`, w = [`−${b ** n}`, `−${b * n}`, `${b ** n}`, `1/${b * n}`, `1/${b ** (n + 1)}`];
      return { kind, ask: <><Hl>What is {pw(b, -n)}?</Hl></>, pic: <Put t={`${pm2(b, -n)} = ?`} />, ans: { t: 'choice', v, opts: pickOf(r, v, w) }, answer: v,
        steps: [{ text: <>A minus in the exponent does not make it negative. It is 1 over the power: {b} to the power of {n} is {b ** n}, so it is <V>{v}</V>.</>, pic: <Ladder b={b} s={{ k: 7, arr: 1, at: -n }} from={b === 10 ? 1 : 2} to={b === 10 ? -3 : -4} />, work: [nn(`${pm2(b, n)} = ${b ** n}`, 'power'), nn(`${pm2(b, -n)} = ^${v}^`, 'so', true)] }] };
    }
    case 'back': {
      const d = digs(r), up = r.int(0, 1) === 1, k = up ? r.int(3, 7) : -r.int(2, 5), n = Math.abs(k), v = plainOf(d, k);
      return { kind, ask: <><Hl>Which number is {sci(d, k)}?</Hl></>, pic: <Put t={`^${sci(d, k)}^`} />, ans: { t: 'choice', v, opts: pickOf(r, v, [plainOf(d, k + 1), plainOf(d, up ? k - 1 : k - 1), plainOf(d, up ? k + 2 : -n - 2), plainOf(d, up ? -k : n)]) }, answer: v,
        steps: [{ text: <>The exponent is {neg(k)}. So the point goes {n} places to the {up ? 'right, and the number gets big' : 'left, and the number gets small'}: <V>{v}</V>.</>, pic: <Put t={`[${v}]`} />, work: [nn(`^${sci(d, k)}^ = [${v}]`, 'point', true)] }] };
    }
    case 'right': {
      const d = r.int(1, 9) * 10 + r.int(1, 9), k = r.int(3, 8), v = sci(d, k), W = [`${d} · ${pw(10, k)}`, `0.${d} · ${pw(10, k)}`, `${mant(d)} · ${pw(5, k)}`];
      return { kind, ask: <><Hl>Which one is written in scientific notation?</Hl></>, pic: <Put t={`[a] · ${pm2(10, '?')}, 1 ≤ [a] < 10`} />, ans: { t: 'choice', v, opts: pickOf(r, v, W) }, answer: v,
        steps: [{ text: <>The first number must be from 1 up to 10, and then comes a power of 10. {d} is too big, 0.{d} is too small, and 5 is not 10. So it is <V>{v}</V>.</>, pic: <Put t={`^${v}^`} />, work: [nn(`1 ≤ [${mant(d)}] < 10`, 'big'), nn(`^${v}^`, 'So', true)] }] };
    }
    case 'mul': case 'over': {
      const mul = kind === 'mul', b = r.int(2, 4), q = mul ? r.int(2, Math.floor(9 / b)) : r.int(2, Math.floor(9 / b)), a = mul ? q : q * b, m = mul ? r.int(2, 6) : r.int(6, 9), n = mul ? r.int(2, 6) : r.int(2, 5), M = hard && r.int(0, 2) === 0 && mul ? -r.int(2, 3) : m, k = mul ? M + n : M - n, x = mul ? a * b : q, v = `${x} · ${pw(10, k)}`, e: Calc = { a: `${a}`, m: M, b: `${b}`, n, op: mul ? '·' : '÷', v: `${x}`, k };
      if (k === 0 || (x === a + b && mul)) return askSn(kind, r, lv);
      const W = mul ? [`${x} · ${pw(10, M * n)}`, `${a + b} · ${pw(10, k)}`, `${x} · ${pw(100, k)}`, `${x} · ${pw(10, k + 1)}`] : [`${x} · ${pw(10, m + n)}`, `${a - b} · ${pw(10, k)}`, `${x} · ${pw(10, k + 1)}`, `${x} · ${pw(1, k)}`];
      return { kind, ask: <><Hl>What is ({a} · {pw(10, M)}) {e.op} ({b} · {pw(10, n)})?</Hl></>, pic: <CalcP e={e} s={{ on: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, W) }, answer: v,
        steps: [{ text: <>The numbers: {a} {mul ? 'times' : 'divided by'} {b} is {x}. The powers: we {mul ? 'add' : 'subtract'} the exponents, and that makes {neg(k)}. So it is <V>{v}</V>.</>, pic: <CalcP e={e} s={CALC} />, work: [nn(`[${a}] ${e.op} <${b}> = ${x}`, 'is'), nn(`{${sg(M)} ${mul ? '+' : '−'} ${n} = ${sg(k)}}`, 'exponents'), nn(`^${v}^`, 'So', true)] }] };
    }
    case 'cmp': {
      const same = r.int(0, 2) === 0, small = r.int(0, 1) === 1, k = small ? -r.int(2, 5) : r.int(3, 7), j = same ? k : k + (small ? -r.int(1, 2) : r.int(1, 2)), d1 = r.int(5, 9) * 10 + r.int(1, 9), d2 = r.int(1, 4) * 10 + r.int(1, 9), A = sci(d1, k), B = sci(d2, j), v = same || j < k ? A : B, flip = r.int(0, 1) === 1;
      return { kind, ask: <><Hl>Which number is greater?</Hl></>, pic: <Put t={flip ? `<${B}> or [${A}]` : `[${A}] or <${B}>`} />, ans: { t: 'choice', v, opts: flip ? [B, A, 'the same'] : [A, B, 'the same'] }, answer: v,
        steps: [{ text: same ? <>The exponents are the same. So the first numbers decide: {mant(d1)} is more than {mant(d2)}. It is <V>{v}</V>.</> : <>First look at the exponents. {neg(Math.max(k, j))} is more than {neg(Math.min(k, j))}, so it is <V>{v}</V>.</>, pic: <Put t={flip ? `<${B}> ^${v === A ? '<' : '>'}^ [${A}]` : `[${A}] ^${v === A ? '>' : '<'}^ <${B}>`} />, work: [nn(same ? `${mant(d1)} > ${mant(d2)}` : `{${sg(Math.max(k, j))}} > {${sg(Math.min(k, j))}}`, 'more', true)] }] };
    }
    case 'pow': {
      const b = r.pick([2, 3, 5, 10]), m = r.int(2, 4), n = r.int(2, 3), v = m * n;
      return { kind, ask: <>We write {pw(`(${pw(b, m)})`, n)} as one power of {b}. <Hl>What is its exponent?</Hl></>, pic: <Put t={`(${pm2(b, m)}){${pw('', n)}}`} />, ans: { t: 'num', v }, answer: pw(b, v),
        steps: [{ text: <>It is {pw(b, m)}, {n} times. Each of them has {m} of the number {b}. So there are {n} times {m}, that is <V>{v}</V>.</>, pic: <Put t={`${Array.from({ length: n }, () => pm2(b, m)).join(' · ')} = ^${pw(b, v)}^`} />, work: [nn(`{${m} · ${n} = ${v}}`, 'So'), nn(`^${pw(b, v)}^`, 'that', true)] }] };
    }
    case 'many': {
      const b = r.int(2, 4), q = r.int(2, Math.floor(9 / b)), a = q * b, k = r.int(1, 3), n = r.int(3, 6), m = n + k, v = q * 10 ** k, [A, B] = r.pick([['A big city has', 'a small town has'], ['One lake has', 'a pond has'], ['A forest has', 'a park has']] as const), what = A[0] === 'O' ? 'fish' : A.includes('forest') ? 'trees' : 'people', e: Calc = { a: `${a}`, m, b: `${b}`, n, op: '÷', v: `${q}`, k };
      return { kind, ask: <>{A} {a} · {pw(10, m)} {what}, and {B} {b} · {pw(10, n)}. <Hl>How many times as many is that?</Hl></>, pic: <CalcP e={e} s={{ on: 1 }} />, ans: { t: 'num', v }, answer: groups(v),
        steps: [{ text: <>How many times as many? We divide. {a} divided by {b} is {q}, and {m} minus {n} is {k}. That is {q} times {groups(10 ** k)}, so <V>{groups(v)}</V>.</>, pic: <CalcP e={e} s={CALC} />, work: [nn(`[${a}] ÷ <${b}> = ${q}`, 'is'), nn(`{${m} − ${n} = ${k}}`, 'minus'), nn(`${q} · ${pw(10, k)} = ^${groups(v)}^`, 'so', true)] }] };
    }
    case 'add': {
      const k = r.int(3, 7), far = r.int(0, 2) > 0, a = r.int(2, 5), b = r.int(1, 9 - a), minus = !far && r.int(0, 1) === 1, x = a + b, v = far ? `${a}.${b} · ${pw(10, k)}` : `${minus ? a : x} · ${pw(10, k)}`;
      if (far) return { kind, ask: <><Hl>What is {a} · {pw(10, k)} + {b} · {pw(10, k - 1)}?</Hl></>, pic: <Put t={`[${a} · ${pw(10, k)}] + <${b} · ${pw(10, k - 1)}>`} />, ans: { t: 'choice', v, opts: pickOf(r, v, [`${x} · ${pw(10, 2 * k - 1)}`, `${x} · ${pw(10, k)}`, `${a}.${b} · ${pw(10, 2 * k - 1)}`, `${x} · ${pw(10, k - 1)}`]) }, answer: v,
        steps: [{ text: <>The exponents must be the same before we add. {b} · {pw(10, k - 1)} is 0.{b} · {pw(10, k)}. Then {a} plus 0.{b} is {a}.{b}, so it is <V>{v}</V>.</>, pic: <Put t={`[${a}] + <0.${b}> = ^${a}.${b}^`} />, work: [nn(`<${b} · ${pw(10, k - 1)}> = <0.${b} · ${pw(10, k)}>`, 'is'), nn(`([${a}] + <0.${b}>) · ${pw(10, k)}`, 'plus'), nn(`^${v}^`, 'so', true)] }] };
      return { kind, ask: <><Hl>What is {minus ? x : a} · {pw(10, k)} {minus ? '−' : '+'} {b} · {pw(10, k)}?</Hl></>, pic: <Put t={`[${minus ? x : a} · ${pw(10, k)}] ${minus ? '−' : '+'} <${b} · ${pw(10, k)}>`} />, ans: { t: 'choice', v, opts: pickOf(r, v, minus ? [`${a}`, `${a} · ${pw(10, k - 1)}`, `${x} · ${pw(10, k)}`] : [`${x} · ${pw(10, 2 * k)}`, `${a * b === x ? x + 1 : a * b} · ${pw(10, k)}`, `${x} · ${pw(20, k)}`]) }, answer: v,
        steps: [{ text: <>Both have the same power of 10. So only the numbers are {minus ? 'subtracted' : 'added'}, and the power stays: <V>{v}</V>.</>, pic: <Put t={`([${minus ? x : a}] ${minus ? '−' : '+'} <${b}>) · ${pm2(10, k)}`} />, work: [nn(`[${minus ? x : a}] ${minus ? '−' : '+'} <${b}> = ${minus ? a : x}`, 'numbers'), nn(`^${v}^`, 'stays', true)] }] };
    }
    case 'norm': {
      const d = r.int(1, 9) * 10 + r.int(1, 9), up = r.int(0, 1) === 1, k = r.int(3, 7), v = sci(d, up ? k + 1 : k - 1), t = up ? `${d} · ${pw(10, k)}` : `0.${d} · ${pw(10, k)}`;
      return { kind, ask: <>{t} is not scientific notation yet. <Hl>How is it written the right way?</Hl></>, pic: <Put t={`[${up ? d : `0.${d}`}] · ${pm2(10, k)}`} />, ans: { t: 'choice', v, opts: pickOf(r, v, [sci(d, k), sci(d, up ? k - 1 : k + 1), sci(d, up ? k + 2 : k - 2)]) }, answer: v,
        steps: [{ text: up ? <>{d} is 10 times {mant(d)}. That 10 goes to the power, so the exponent gets 1 more: <V>{v}</V>.</> : <>0.{d} becomes {mant(d)}, 10 times as much. So the power must give one 10 back, and the exponent gets 1 less: <V>{v}</V>.</>, pic: <Put t={`^${v}^`} />, work: [nn(up ? `[${d}] = [${mant(d)}] · 10` : `[0.${d}] = [${mant(d)}] ÷ 10`, up ? 'times' : 'becomes'), nn(`{${k} ${up ? '+' : '−'} 1 = ${up ? k + 1 : k - 1}}`, up ? 'more' : 'less', true)] }] };
    }
    case 'row': {
      const b = r.pick([2, 3, 5]), m = r.int(2, 6), n = r.int(2, 5), c = r.int(3, 9), v = m + n - c; if (v === 0 || v < -4) return askSn(kind, r, lv);
      return { kind, ask: <>We write ({pw(b, m)} · {pw(b, n)}) ÷ {pw(b, c)} as one power of {b}. <Hl>What is its exponent?</Hl></>, pic: <Put t={`(${pm2(b, m)} · ${pm2(b, n)}) ÷ ${pm2(b, c, '<>')}`} />, ans: { t: 'num', v }, answer: pw(b, v),
        steps: [{ text: <>Times: we add, {m} plus {n} is {m + n}. Divided: we subtract, {m + n} minus {c} is <V>{sg(v)}</V>.</>, pic: <Put t={`${pm2(b, m + n)} ÷ ${pm2(b, c, '<>')} = ^${pw(b, v)}^`} />, work: [nn(`{${m} + ${n} = ${m + n}}`, 'plus'), nn(`{${m + n} − ${c} = ${sg(v)}}`, 'minus', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 5), b = r.pick([2, 3, 5]), m = r.int(4, 5), n = r.int(2, m - 2), a = r.int(2, 4), k = r.int(4, 6), who = r.pick(NAMES), none = 'No mistake';
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`${pw(b, m)} · ${pw(b, n)}`, [`${m} · ${n} = ${m * n}`, `= ${pw(b, m * n)}`], 0, <>Line 1 multiplies the exponents. But they are added: first {m} of them, then {n} more.</>, pw(b, m + n)]
        : w === 1 ? [`${pw(b, m)} · ${pw(b, n)}`, [`${m} + ${n} = ${m + n}`, `= ${pw(b * b, m + n)}`], 1, <>Line 2 changes the base. But it is still the number {b}, only more of them.</>, pw(b, m + n)]
          : w === 2 ? [pw(b, -n), [`${pw(b, n)} = ${b ** n}`, `${pw(b, -n)} = −${b ** n}`], 1, <>Line 2 makes the number negative. But a minus in the exponent makes a fraction.</>, `1/${b ** n}`]
            : w === 3 ? [`${plainOf(a * 10 + 5, -k)} in scientific notation`, [`the point hops ${k} places`, `${a}.5 · ${pw(10, k)}`], 1, <>Line 2 forgets the minus. The number is small, so its exponent is negative.</>, `${a}.5 · ${pw(10, -k)}`]
              : w === 4 ? [`${a} · ${pw(10, k)} + 3 · ${pw(10, k)}`, [`${a} + 3 = ${a + 3}`, `${a + 3} · ${pw(10, 2 * k)}`], 1, <>Line 2 adds the exponents too. That is only for times. With plus, the power stays.</>, `${a + 3} · ${pw(10, k)}`]
                : [`${pw(b, m)} ÷ ${pw(b, n)}`, [`${m} − ${n} = ${m - n}`, `= ${pw(b, m - n)}`], -1, <>Divided means subtract the exponents. Every line is right.</>, pw(b, m - n)];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to write {task}{w === 3 || w === 2 ? '' : ' as short as it goes'}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {NlEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'answer', true)] }] };
    }
  }
}
export const SN_LEVELS: { id: string; label: string; color: string; kinds: SnKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['times', 'div', 'zero', 'big'], lv: 0, what: 'add and subtract exponents, big numbers' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['neg', 'small', 'back', 'right', 'div'], lv: 1, what: 'below zero, small numbers, the way back' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['mul', 'over', 'cmp', 'pow', 'slip'], lv: 2, what: 'times and divided, which is greater, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['many', 'add', 'norm', 'row', 'slip'], lv: 3, what: 'how many times as many, plus, find the mistake' },
];
