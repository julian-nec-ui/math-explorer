"use client";

// (it. 1223) the questions of Percent Change (grade 7: 7.RP.3) for Show me, Try it and the test. Beginner: the discount, the new price, a tip, a price that goes up. Medium:
// tip and tax, how many percent more or less, interest, one number for both steps. Advanced: before the sale, percent error, what a store adds, somebody's mistake. Pro: two
// discounts, up and down again, the rate of a bank, the better deal
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { num } from '../../operations/grade8/ivGeo';
import { A_C, ChangeFig, M_C, PartFig, PcEl, P_C, RowsFig, W_C, YearsFig, pcRoom, r2, usd, yearOf, type Change, type ChangeLook, type Loan, type PartLook, type Row, type YearsLook } from '../../operations/grade6/pcGeo';
import { barOf } from '../../operations/grade6/PercentsBoard';
import { billOf, movedOf, saleOf } from '../../operations/grade7/ChangeBoard';
import { NAMES, V, pickOf } from './bxModel';
import { pn } from './pcModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type ChKind = 'off' | 'sale' | 'tip' | 'up' | 'bill' | 'more' | 'year' | 'factor' | 'was' | 'error' | 'markup' | 'two' | 'updown' | 'rate' | 'best' | 'slip';
const Hl = hlOf('bg-[#a9cf98]/[0.2] shadow-[inset_0_-0.14em_0_rgba(169,207,152,0.8)]');
const Ch = ({ e, s }: { e: Change; s: ChangeLook }): ReactElement => <ChangeFig e={e} s={s} {...pcRoom()} />;
const Left = ({ p, W, s }: { p: number; W: number; s: PartLook }): ReactElement => <PartFig e={barOf({ p, W }, true)} s={s} {...pcRoom()} />;
const Years = ({ e, s }: { e: Loan; s: YearsLook }): ReactElement => <YearsFig e={e} s={s} {...pcRoom()} />;
const Rows = ({ rows, k }: { rows: Row[]; k?: number }): ReactElement => <RowsFig rows={rows} s={{ k: k ?? rows.length }} {...pcRoom()} />;
const THINGS = ['A jacket', 'A game', 'A backpack', 'A pair of shoes', 'A lamp', 'A book bag'] as const, DONE: ChangeLook = { cut: 1, t: 1, go: 1, n: 1 };
const whole = (v: number): boolean => Number.isInteger(r2(v));
const two = (r: Rng, olds: readonly number[], pcs: readonly number[]): [number, number] => { for (;;) { const o = r.pick(olds), p = r.pick(pcs); if (whole((o * p) / 100)) return [o, p]; } };
const OLDS = [20, 40, 50, 60, 80, 100, 120, 150, 200];

export function makeChQ(kind: ChKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'off': case 'sale': {
      const [old, pc] = two(r, OLDS, hard ? [15, 25, 35, 45, 60] : [10, 20, 25, 30, 40, 50]), off = (old * pc) / 100, now = old - off, e = saleOf({ old, pc }), thing = r.pick(THINGS), sale = kind === 'sale';
      return { kind, ask: <>{thing} costs ${old}. Today it is {pc}% off. <Hl>{sale ? 'How many dollars do you pay' : 'How many dollars is the discount'}?</Hl></>, pic: <Ch e={e} s={{}} />, ans: { t: 'num', v: sale ? now : off }, answer: sale ? `${usd(old)} − ${usd(off)} = ${usd(now)}` : `${num(pc / 100)} · ${old} = ${usd(off)}`,
        steps: [{ text: <>{pc}% of ${old}: {num(pc / 100)} times {old} is {sale ? off : <V>{off}</V>}. That is the discount.</>, pic: <Ch e={e} s={{ cut: 1, t: 1 }} />, work: [pn(`${num(pc / 100)} · [${old}] = ~${off}~`, 'is', !sale)] }, ...(sale ? [{ text: <>Take it off: {old} minus {off} is <V>{now}</V>.</>, pic: <Ch e={e} s={DONE} />, work: [pn(`[${old}] − ~${off}~ = <${now}>`, 'is', true)] }] : [])] };
    }
    case 'tip': {
      const [food, tip] = two(r, [20, 30, 40, 50, 60, 80, 100], [10, 15, 20, 25]), v = (food * tip) / 100, e: Change = { old: food, pcs: [{ pc: tip }], money: true, names: ['the food', 'with the tip'] };
      return { kind, ask: <>A dinner costs ${food}. You leave a tip of {tip}%. <Hl>How many dollars is the tip?</Hl></>, pic: <Ch e={e} s={{}} />, ans: { t: 'num', v }, answer: `${num(tip / 100)} · ${food} = ${usd(v)}`,
        steps: [{ text: <>The tip is a part of the ${food}: {num(tip / 100)} times {food} is <V>{v}</V>.</>, pic: <Ch e={e} s={DONE} />, work: [pn(`${num(tip / 100)} · [${food}] = ^${v}^`, 'is', true)] }] };
    }
    case 'up': case 'markup': {
      const m = kind === 'markup', [old, pc] = two(r, OLDS, m ? [30, 40, 45, 60, 75, 80] : [5, 10, 20, 25, 30, 50]), d = (old * pc) / 100, v = old + d, e: Change = { old, pcs: [{ pc }], money: true, names: m ? ['the store pays', 'you pay'] : ['before', 'now'] };
      return { kind, ask: m ? <>A store buys a bike helmet for ${old}. It sells it for {pc}% more. <Hl>How many dollars do you pay in the store?</Hl></> : <>A ticket cost ${old}. Now it costs {pc}% more. <Hl>How many dollars is it now?</Hl></>, pic: <Ch e={e} s={{}} />, ans: { t: 'num', v }, answer: `${num(1 + pc / 100)} · ${old} = ${usd(v)}`,
        steps: [{ text: <>{pc}% of ${old} is {num(pc / 100)} times {old}: {d} more.</>, pic: <Ch e={e} s={{ go: 1, t: 1 }} />, work: [pn(`${num(pc / 100)} · [${old}] = ^${d}^`, 'more')] }, { text: <>{old} plus {d} is <V>{v}</V>. Or at once: {100 + pc}% of {old}.</>, pic: <Ch e={e} s={DONE} />, work: [pn(`[${old}] + ^${d}^ = <${v}>`, 'is', true), pn(`${num(1 + pc / 100)} · [${old}] = <${v}>`, 'once')] }] };
    }
    case 'bill': {
      for (;;) {
        const food = r.pick([20, 40, 50, 60, 80, 100]), tip = r.pick([10, 15, 20]), tax = r.pick([5, 10]), a = (food * tip) / 100, b = (food * tax) / 100, v = food + a + b; if (!whole(v) || !whole(a) || a === b) continue; const e = billOf({ food, tip, tax });
        return { kind, ask: <>A dinner costs ${food}. A tip of {tip}% and a tax of {tax}% come on top, both of the ${food}. <Hl>How many dollars is it all together?</Hl></>, pic: <Ch e={e} s={{}} />, ans: { t: 'num', v }, answer: `${food} + ${a} + ${b} = ${v}`,
          steps: [{ text: <>The tip is {tip}% of {food}, that is {a}. The tax is {tax}%, that is {num(b)}.</>, pic: <Ch e={e} s={{ go: 1, t: 1 }} />, work: [pn(`${num(tip / 100)} · [${food}] = ^${a}^`, 'tip'), pn(`${num(tax / 100)} · [${food}] = {${num(b)}}`, 'tax')] }, { text: <>Add them: {food} plus {a} plus {num(b)} is <V>{v}</V>.</>, pic: <Ch e={e} s={DONE} />, work: [pn(`[${food}] + ^${a}^ + {${num(b)}} = <${v}>`, 'is', true)] }] };
      }
    }
    case 'more': case 'error': {
      const er = kind === 'error', [old, p] = two(r, [20, 25, 40, 50, 60, 80, 100, 200], er ? [5, 10, 20, 25, 30] : hard ? [15, 30, 35, 40, 60, 70] : [10, 20, 25, 50]), up = r.int(0, 1) === 1, d = (old * p) / 100, now = up ? old + d : old - d, e = movedOf({ old, pc: up ? p : -p }, er ? ['really', 'the guess'] : ['before', 'now']), m = up ? '^' : '~', w = up ? 'more' : 'less';
      return { kind, ask: er ? <>{r.pick(NAMES)} guessed that a jar has {now} beans. Really there are {old}. <Hl>How many percent is the guess off?</Hl></> : <>A club had {old} members. Now it has {now}. <Hl>How many percent {w} is that?</Hl></>, pic: <Ch e={e} s={{ go: 1, n: 1, hp: 1 }} />, ans: { t: 'num', v: p }, answer: `${d} ÷ ${old} = ${num(p / 100)} = ${p}%`,
        steps: [{ text: er ? <>How far off is it? From {now} to {old} it is {d}.</> : <>First the change: from {old} to {now} it is {d} {w}.</>, pic: <Ch e={e} s={{ go: 1, n: 1, hp: 1, cut: 1, t: 1 }} />, work: [pn(up ? `<${now}> − [${old}] = ^${d}^` : `[${old}] − <${now}> = ~${d}~`, 'is')] }, { text: <>Compare it with {er ? 'the real number' : 'the old number'}, {old}. {d} divided by {old} is {num(p / 100)}, that is <V>{p}%</V>.</>, pic: <Ch e={e} s={DONE} />, work: [pn(`${m}${d}${m} ÷ [${old}] = ${num(p / 100)}`, 'divided'), pn(`${m}${p}%${m}`, 'that', true)] }] };
    }
    case 'year': {
      const P = r.pick([100, 200, 300, 400, 500, 1000]), R = r.pick(hard ? [3, 4, 6, 7, 8] : [2, 4, 5, 10]), y = r.int(2, 5), e: Loan = { P, r: R, y }, I = yearOf(e), all = r.int(0, 1) === 1, v = all ? P + I * y : I * y;
      return { kind, ask: <>You put ${P} in a bank. Every year you get {R}% of it as interest. <Hl>How many dollars {all ? 'do you have all together' : 'of interest do you get'} after {y} years?</Hl></>, pic: <Years e={e} s={{}} />, ans: { t: 'num', v }, answer: `${P} · ${num(R / 100)} · ${y} = ${I * y}${all ? `, ${P} + ${I * y} = ${v}` : ''}`,
        steps: [{ text: <>In one year: {num(R / 100)} times {P} is {I}.</>, pic: <Years e={e} s={{ y: 1, one: 1 }} />, work: [pn(`${num(R / 100)} · [${P}] = {${I}}`, 'is')] }, { text: all ? <>In {y} years it is {y} times {I}, so {I * y}. With your own money: <V>{v}</V>.</> : <>In {y} years it is {y} times {I}, that is <V>{v}</V>.</>, pic: <Years e={e} s={{ y, t: 1, n: all ? 1 : 0 }} />, work: [pn(`${y} · {${I}} = {${I * y}}`, 'times', !all), ...(all ? [pn(`[${P}] + {${I * y}} = <${v}>`, 'own', true)] : [])] }] };
    }
    case 'factor': {
      const p = r.pick([5, 10, 15, 20, 25, 30, 40, 60]), up = r.int(0, 1) === 1, k = up ? 100 + p : 100 - p, v = `times ${num(k / 100)}`, e: Change = { old: 100, pcs: [{ pc: up ? p : -p }], names: ['before', 'now'] };
      return { kind, ask: <>A price goes {up ? 'up' : 'down'} by {p}%. <Hl>Which one gives the new price at once?</Hl></>, pic: <Ch e={e} s={up ? { go: 1 } : { cut: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [`times ${num(p / 100)}`, `times ${num((up ? 100 - p : 100 + p) / 100)}`, `times ${p}`, `times ${num(k / 10)}`]) }, answer: `100% ${up ? '+' : '−'} ${p}% = ${k}% = ${num(k / 100)}`,
        steps: [{ text: <>The old price is 100%. {up ? <>With {p}% more it is {k}%</> : <>Without {p}% it is {k}%</>}, and as a decimal: <V>{v}</V>.</>, pic: <Ch e={e} s={{ cut: 1, go: 1 }} />, work: [pn(`100% ${up ? '+' : '−'} ${p}% = <${k}%>`, 'it'), pn(`<${k}%> = <${num(k / 100)}>`, 'decimal', true)] }] };
    }
    case 'was': {
      const up = hard && r.int(0, 2) === 0, [old, p] = two(r, [20, 30, 40, 50, 60, 80, 100, 120, 200], up ? [10, 20, 25, 50] : [10, 20, 25, 30, 40, 50, 60]), k = up ? 100 + p : 100 - p, now = (old * k) / 100;
      if (!whole(now)) return makeChQ(kind, r, lv);
      return { kind, ask: up ? <>A ticket costs ${now} now. That is {p}% more than last year. <Hl>How many dollars was it last year?</Hl></> : <>After {p}% off, {r.pick(['a scooter', 'a tent', 'a watch', 'a guitar'])} costs ${now}. <Hl>How many dollars was it before?</Hl></>, pic: <Left p={k} W={old} s={{ f: 1, v: 1, hw: 1, hp: 1 }} />, ans: { t: 'num', v: old }, answer: `${now} ÷ ${num(k / 100)} = ${old}`,
        steps: [{ text: <>The old price is 100%, and we don’t know it. {up ? <>With {p}% more</> : <>Without {p}%</>} it is {k}%. So ${now} is {k}% of the old price.</>, pic: <Left p={k} W={old} s={{ f: 1, v: 1, hw: 1, cut: 1 }} />, work: [pn(`<${k}%> = <${usd(now)}>`, 'So')] }, { text: <>Go back to 100%: {now} divided by {num(k / 100)} is <V>{old}</V>.</>, pic: <Left p={k} W={old} s={{ f: 1, v: 1, cut: 1 }} />, work: [pn(`<${now}> ÷ ${num(k / 100)} = [${old}]`, 'is', true)] }] };
    }
    case 'two': case 'updown': {
      const ud = kind === 'updown';
      for (;;) {
        const old = r.pick([100, 200, 50, 80, 400]), a = r.pick(ud ? [10, 20, 25, 50] : [10, 20, 25, 30, 50]), b = ud ? a : r.pick([10, 20, 50]), x = ud ? (old * (100 + a)) / 100 : (old * (100 - a)) / 100, v = (x * (100 - b)) / 100; if (!whole(x) || !whole(v) || (!ud && a === b)) continue;
        const rows: Row[] = [{ t: 'at first', v: old, c: W_C, say: usd(old) }, { t: ud ? `${a}% more` : `${a}% off`, v: x, c: ud ? A_C : M_C, say: usd(x) }, { t: ud ? `then ${b}% less` : `then ${b}% off`, v, c: P_C, say: usd(v) }];
        return { kind, ask: ud ? <>A price is ${old}. It goes up by {a}%, and then down by {b}%. <Hl>How many dollars is it in the end?</Hl></> : <>A coat costs ${old}. First it is {a}% off, and then {b}% off the new price. <Hl>How many dollars is it in the end?</Hl></>, pic: <Rows rows={rows} k={1} />, ans: { t: 'num', v }, answer: `${old} → ${x} → ${v}`,
          steps: [{ text: ud ? <>{a}% more: {num(1 + a / 100)} times {old} is {x}.</> : <>{a}% off: {num(1 - a / 100)} times {old} is {x}.</>, pic: <Rows rows={rows} k={2} />, work: [pn(`${num(ud ? 1 + a / 100 : 1 - a / 100)} · [${old}] = ${x}`, 'is')] }, { text: <>Now the {b}% belong to {x}, not to {old}. {num(1 - b / 100)} times {x} is <V>{v}</V>.{ud ? <> So we are not back where we began!</> : null}</>, pic: <Rows rows={rows} />, work: [pn(`${num(1 - b / 100)} · ${x} = <${v}>`, 'is', true)] }] };
      }
    }
    case 'rate': {
      const P = r.pick([100, 200, 300, 400, 500]), R = r.pick([2, 3, 4, 5, 6, 8, 10]), y = r.int(2, 5), e: Loan = { P, r: R, y }, I = yearOf(e);
      return { kind, ask: <>You put ${P} in a bank. After {y} years you got ${I * y} of interest, every year the same. <Hl>How many percent a year does the bank pay?</Hl></>, pic: <Years e={e} s={{ y, t: 1 }} />, ans: { t: 'num', v: R }, answer: `${I * y} ÷ ${y} = ${I}, ${I} ÷ ${P} = ${R}%`,
        steps: [{ text: <>In one year it was {I * y} divided by {y}, that is {I}.</>, pic: <Years e={e} s={{ y: 1, one: 1 }} />, work: [pn(`{${I * y}} ÷ ${y} = {${I}}`, 'that')] }, { text: <>How many percent of {P} is that? {I} divided by {P} is {num(I / P)}, so <V>{R}%</V>.</>, pic: <Years e={e} s={{ y, t: 1 }} />, work: [pn(`{${I}} ÷ [${P}] = ${num(I / P)} = {${R}%}`, 'so', true)] }] };
    }
    case 'best': {
      for (;;) {
        const old = r.pick([20, 40, 50, 60, 80, 100, 120]), p = r.pick([10, 15, 20, 25, 30]), off = (old * p) / 100, d = r.pick([5, 8, 10, 12, 15, 20]); if (!whole(off) || off === d || d >= old) continue;
        const A = `${p}% off`, B = `$${d} off`, v = off > d ? A : B, rows: Row[] = [{ t: A, v: old - off, c: P_C, say: usd(old - off) }, { t: B, v: old - d, c: P_C, say: usd(old - d) }];
        return { kind, ask: <>A game costs ${old}. You have two coupons, but you can use only one: {A}, or {B}. <Hl>Which one is better for you?</Hl></>, pic: <Rows rows={[{ t: 'the price', v: old, c: W_C, say: usd(old) }]} />, ans: { t: 'choice', v, opts: [A, B, 'It is the same'] }, answer: `${usd(off)} and ${usd(d)}`,
          steps: [{ text: <>How many dollars are {p}% of {old}? {num(p / 100)} times {old} is {off}. The other one takes {d}. So better is: <V>{v}</V>.</>, pic: <Rows rows={rows} />, work: [pn(`${num(p / 100)} · [${old}] = ~${off}~`, 'is'), pn(`~${off}~ ${off > d ? '>' : '<'} ~${d}~`, 'better', true)] }] };
      }
    }
    case 'slip': {
      const w = r.int(0, 4), [old, p] = two(r, [40, 50, 60, 80, 100, 200], [10, 20, 25, 50]), d = (old * p) / 100, who = r.pick(NAMES), none = 'No mistake', now = old + d, k = 100 - p, low = old - d;
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`how many percent more ${now} is than ${old}`, [`${now} − ${old} = ${d}`, `${d} ÷ ${now} = ${num(r2(d / now))}`, `it is ${num(Math.round((d * 100) / now))}% more`], 1, <>In line 2 the change was compared with the new number. It must be the old one, {old}.</>, `${d} ÷ ${old} = ${p}%`]
        : w === 1 ? [`the new price: $${old}, and ${p}% off`, [`${p}% = ${num(p / 100)}`, `${num(p / 100)} · ${old} = ${d}`, `you pay $${d}`], 2, <>In line 3 the discount was taken for the price. {d} is what you don’t pay.</>, `${old} − ${d} = ${low}`]
          : w === 2 ? [`the old price: $${low} after ${p}% off`, [`${num(p / 100)} · ${low} = ${num(r2((p * low) / 100))}`, `${low} + ${num(r2((p * low) / 100))} = ${num(r2(low * (1 + p / 100)))}`], 0, <>In line 1 the {p}% were taken of the new price. But they belong to the old one: ${low} is {k}% of it.</>, `${low} ÷ ${num(k / 100)} = ${old}`]
            : w === 3 ? [`the price of $${old} after ${p}% up and then ${p}% down`, [`up ${p}%, then down ${p}%`, `${p}% − ${p}% = 0%`, `it is $${old} again`], 1, <>In line 2 the percents were put together. But they belong to different prices: first to {old}, then to {now}.</>, `${num(1 - p / 100)} · ${now} = ${num(r2(now * (1 - p / 100)))}`]
              : [`the new price: $${old}, and ${p}% off`, [`100% − ${p}% = ${k}%`, `${num(k / 100)} · ${old}`, `you pay $${low}`], -1, <>What is left is {k}%, and that is what you pay. Every line is right.</>, `${num(k / 100)} · ${old} = ${low}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {PcEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [pn(right, 'answer', true)] }] };
    }
  }
}
export const CH_LEVELS: { id: string; label: string; color: string; kinds: ChKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['off', 'sale', 'tip', 'up'], lv: 0, what: 'discounts, tips, and prices that go up' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['bill', 'more', 'year', 'factor', 'sale'], lv: 1, what: 'how many percent more, interest, tip and tax' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['was', 'error', 'markup', 'more', 'year', 'slip'], lv: 2, what: 'before the sale, guesses, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['two', 'updown', 'rate', 'best', 'was', 'slip'], lv: 3, what: 'two discounts, up and down, find the mistake' },
];
