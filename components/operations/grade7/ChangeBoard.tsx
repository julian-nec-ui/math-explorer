"use client";

// (it. 1223) Percent Change, grade 7 (7.RP.3): a discount, tip and tax, how many percent more or less, the price before the sale, simple interest, how far off a guess is.
// The board: grade8/eqBoard.tsx; the pictures: grade6/pcGeo.tsx (the same as Percents)
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, tick, type EqCase } from '../grade8/eqBoard';
import { EQ_OK, EQ_X } from '../grade8/eqGeo';
import { num } from '../grade8/ivGeo';
import { rngOf } from '../../testing/model/probModel';
import { nw } from '../../math/nowrap';
import { E, again, barOf, big, made, same } from '../grade6/PercentsBoard';
import { A_C, CH_C, ChangeFig, M_C, O_C, P_C, PartFig, W_C, YearsFig, short, usd, yearOf, type Change, type ChangeLook, type Loan, type PartLook, type YearsLook } from '../grade6/pcGeo';
import { billStory, moreStory, offStory, saleStory, wasStory, yearsStory, type Bill, type Moved, type Sale } from './chStory';

const mem = shellMem(), WHITE = '#e2e8f0';
export const saleOf = ({ old, pc }: Sale): Change => ({ old, pcs: [{ pc: -pc }], money: true, names: ['old price', 'new price'] });
function saleCase(e: Sale, name: string, c: string): EqCase {
  const { old, pc } = e, off = (old * pc) / 100, left = 100 - pc;
  return made(name, c, [`[${usd(old)}] − ~${pc}%~ = ?`, `~${pc}%~ of [${usd(old)}] = ~${usd(off)}~`, `[${usd(old)}] − ~${usd(off)}~ = <${usd(old - off)}>`], (s, q) => <ChangeFig e={saleOf({ old, pc: s.pc ?? pc })} s={s as ChangeLook} {...q} />, { story: k => saleStory(e, k),
    lines: [{ head: name, c, l: `${pc}% off the price` }, { id: 'o', k: 'the discount', kc: M_C, l: E(`${num(pc / 100)} · ${old} = ~${usd(off)}~`) }, big('take it off', `${usd(old)} − ${usd(off)} = ${usd(old - off)}`), { id: 's', k: 'what stays', kc: P_C, l: E(`100% − ${pc}% = <${left}%>`) }, { id: 'a', k: 'or at once', kc: WHITE, l: nw(`${num(left / 100)} · ${old} = ${usd(old - off)}`) }],
    steps: [{ s: { xv: pc }, at: 0, key: `Mark ${pc}%`, icon: 'pencil', c: EQ_X, note: 'The old price is 100%.' }, { s: { cut: 1, xv: pc }, at: 0, key: 'How much is that?', icon: 'check', c: EQ_OK, note: 'This piece you don’t pay.' }, { s: { cut: 1, t: 1, xv: pc }, at: 1, key: 'Take it off', icon: 'minus', c: EQ_X, note: `${pc}% of ${usd(old)} is ${usd(off)}.` }, again({ cut: 1, t: 1, go: 1, n: 1, xv: pc }, 2, `You pay ${left}% of the old price.`)],
    tries: { sides: same, plate: v => [true, usd(old * (1 - v / 100))], look: v => ({ pc: v, cut: 1, t: 1, go: 1, n: 1 }), name: v => `${v}% off`, note: v => `You pay ${100 - v}%: ${num(1 - v / 100)} · ${old} = ${usd(old * (1 - v / 100))}`, lo: 5, hi: 75, step: 5 } });
}
export const billOf = ({ food, tip, tax }: Bill): Change => ({ old: food, pcs: [{ pc: tip, t: 'tip' }, { pc: tax, t: 'tax' }], money: true, names: ['the food', 'all together'] });
function billCase(e: Bill, name: string, c: string): EqCase {
  const { food, tip, tax } = e, a = (food * tip) / 100, b = (food * tax) / 100, all = 100 + tip + tax;
  return made(name, c, [`[${usd(food)}] + ^${tip}%^ + {${tax}%} = ?`, `^${usd(a)}^ tip, {${usd(b)}} tax`, `[${usd(food)}] + ^${usd(a)}^ + {${usd(b)}} = <${usd(food + a + b)}>`], (s, q) => <ChangeFig e={billOf({ ...e, tip: s.pc ?? tip })} s={s as ChangeLook} {...q} />, { story: k => billStory(e, k),
    lines: [{ head: name, c, l: 'both are percents of the food' }, { id: 't', k: 'the tip', kc: A_C, l: E(`${num(tip / 100)} · ${food} = ^${usd(a)}^`) }, { id: 'x', k: 'the tax', kc: O_C, l: E(`${num(tax / 100)} · ${food} = {${usd(b)}}`) }, big('all together', `${usd(food + a + b)}`), { id: 'a', k: 'or at once', kc: WHITE, l: nw(`${num(all / 100)} · ${food} = ${usd(food + a + b)}`) }],
    steps: [{ s: { xv: tip }, at: 0, key: 'Put them on', icon: 'plus', c: EQ_X, note: 'A dinner. The food is 100%.' }, { s: { go: 1, t: 1, xv: tip }, at: 1, key: 'Add them all', icon: 'check', c: EQ_OK, note: 'Now it is more than 100%.' }, again({ go: 1, t: 1, n: 1, xv: tip }, 2, `${all}% of the food.`)],
    tries: { sides: same, plate: v => [true, usd(food * (1 + (v + tax) / 100))], look: v => ({ pc: v, go: 1, t: 1, n: 1 }), name: v => `tip ${v}%`, note: v => `100% + ${v}% + ${tax}% = ${100 + v + tax}% of the food.`, lo: 10, hi: 30, step: 5 } });
}
export const movedOf = ({ old, pc }: Moved, names: readonly [string, string] = ['before', 'now']): Change => ({ old, pcs: [{ pc }], names });
function moreCase(e: Moved, name: string, c: string): EqCase {
  const { old, pc } = e, d = (old * Math.abs(pc)) / 100, now = old + (old * pc) / 100, up = pc > 0, m = up ? '^' : '~', word = up ? 'more' : 'less', f = short(d, old);
  return made(name, c, [`[${old}] → <${now}>`, up ? `<${now}> − [${old}] = ^${d}^` : `[${old}] − <${now}> = ~${d}~`, `${m}${d}/${old}${m} = ${m}${f}${m}`, `${m}${f}${m} = ${m}${Math.abs(pc)}%${m} ${word}`], (s, q) => <ChangeFig e={movedOf({ old, pc: s.pc ?? pc })} s={s as ChangeLook} {...q} />, { story: k => moreStory(e, k), from: { hp: 1 },
    lines: [{ head: name, c, l: `from ${old} to ${now}` }, { id: 'd', k: 'the change', kc: up ? A_C : M_C, l: E(up ? `<${now}> − [${old}] = ^${d}^` : `[${old}] − <${now}> = ~${d}~`) }, { id: 'f', k: 'over the old one', kc: W_C, l: E(`${m}${d}/${old}${m}${f === `${d}/${old}` ? '' : ` = ${m}${f}${m}`}`) }, big('so it is', `${Math.abs(pc)}% ${word}`), { id: 'w', k: 'compare with', kc: WHITE, l: 'what was there before' }],
    steps: [{ s: { go: 1, n: 1, hp: 1, xv: now }, at: 0, key: up ? 'How much more?' : 'How much less?', icon: up ? 'plus' : 'minus', c: EQ_X, note: `First ${old}, now ${now}.` }, { s: { go: 1, n: 1, hp: 1, cut: 1, t: 1, xv: now }, at: 1, key: 'Compare with the old', icon: 'share', c: EQ_OK, note: `The change is ${d}.` }, { s: { go: 1, n: 1, hp: 1, cut: up ? 1 : 0, t: up ? 1 : 0, fit: 1, xv: now }, at: 2, key: 'How many percent?', icon: 'check', c: EQ_X, note: `The piece fits ${Math.round(old / d)} times into ${old}.` }, again({ go: 1, n: 1, cut: 1, t: 1, xv: now }, 3, `100% ÷ ${Math.round(old / d)} = ${Math.abs(pc)}%`)],
    tries: { sides: same, plate: v => { const q = Math.round(((v - old) * 100) / old); return [true, q > 0 ? `${q}% more` : q ? `${-q}% less` : 'the same']; }, look: v => ({ pc: Math.round(((v - old) * 100) / old), go: 1, n: 1, cut: v === old ? 0 : 1, t: v === old ? 0 : 1, hp: 0, fit: 0 }), name: v => `now ${num(v)}`, note: v => (v === old ? 'Nothing has changed.' : `${num(Math.abs(v - old))} ÷ ${old} = ${num(Math.abs(v - old) / old)}`), lo: old / 2, hi: old * 1.5, step: old / 10 } });
}
function wasCase(e: Sale, name: string, c: string): EqCase {
  const { old, pc } = e, left = 100 - pc, k = left / 10, now = (old * left) / 100, one = old / 10;
  return made(name, c, [`<${usd(now)}> after ${pc}% off`, `100% − ${pc}% = <${left}%>`, `{10%} = ${usd(now)} ÷ ${k} = {${usd(one)}}`, `[100%] = 10 · {${usd(one)}} = [${usd(old)}]`], (s, q) => <PartFig e={barOf({ p: left, W: s.wh ?? old }, true)} s={s as PartLook} {...q} />, { story: q => wasStory(e, q), from: { f: 1, v: 1, hw: 1, hp: 1 },
    lines: [{ head: name, c, l: 'what was the old price?' }, { id: 'l', k: 'you paid', kc: P_C, l: E(`100% − ${pc}% = <${left}%>`) }, { id: 'o', k: 'one tenth', kc: O_C, l: E(`${usd(now)} ÷ ${k} = {${usd(one)}}`) }, big('ten of them', `100% = ${usd(old)}`), { id: 'c', k: 'check', kc: WHITE, l: nw(<>{num(left / 100)} · {old} = {usd(now)} {tick}</>) }],
    steps: [{ s: { f: 1, v: 1, hw: 1, hp: 1, xv: old }, at: 0, key: 'How many percent is it?', icon: 'check', c: EQ_X, note: 'The price now. The old one is not known.' }, { s: { f: 1, v: 1, hw: 1, cut: 1, xv: old }, at: 1, key: 'How much is 10%?', icon: 'share', c: EQ_OK, note: `${pc}% are gone, ${left}% are left.` }, { s: { f: 1, v: 1, hw: 1, cut: 1, one: 1, xv: old }, at: 2, key: 'Now 100%', icon: 'plus', c: EQ_X, note: `${k} pieces make ${usd(now)}.` }, again({ f: 1, v: 1, cut: 1, one: 1, xv: old }, 3, `Not ${usd(now)} + ${pc}%: that would be ${usd(now * (1 + pc / 100))}.`)],
    tries: { sides: v => [(v * left) / 100, now], look: v => ({ wh: v, f: 1, v: 1, hw: 0, hp: 0, cut: 1, one: 1 }), name: v => `was ${usd(v)}`, plate: v => [v === old, `now ${usd((v * left) / 100)}`], note: v => (v === old ? `Yes: ${left}% of ${usd(old)} is ${usd(now)}.` : `${left}% of ${usd(v)} is ${usd((v * left) / 100)}, and we need ${usd(now)}.`), lo: 10, hi: Math.max(100, old + 20), step: 10 } });
}
function yearsCase(e: Loan, name: string, c: string): EqCase {
  const { P, r, y } = e, I = yearOf(e);
  return made(name, c, [`{${r}%} of [${usd(P)}] every year`, `{${r}%} of [${usd(P)}] = {${usd(I)}}`, `I = [${P}] · {${num(r / 100)}} · ${y} = {${usd(I * y)}}`, `[${usd(P)}] + {${usd(I * y)}} = <${usd(P + I * y)}>`], (s, q) => <YearsFig e={e} s={s as YearsLook} most={5} {...q} />, { story: k => yearsStory(e, k),
    lines: [{ head: name, c, l: 'money that a bank pays for money' }, { id: 'o', k: 'in one year', kc: O_C, l: E(`${num(r / 100)} · ${P} = {${usd(I)}}`) }, { id: 'y', k: `in ${y} years`, kc: O_C, l: E(`${y} · ${usd(I)} = {${usd(I * y)}}`) }, big('all together', `${usd(P)} + ${usd(I * y)} = ${usd(P + I * y)}`), { id: 'f', k: 'the rule', kc: WHITE, l: E('I = [P] · {r} · t') }],
    steps: [{ s: { xv: y }, at: 0, key: 'Wait one year', icon: 'next', c: EQ_X, note: `${usd(P)} in a bank, at ${r}% a year.` }, { s: { y: 1, one: 1, xv: y }, at: 1, key: `Wait ${y} years`, icon: 'next', c: EQ_OK, note: `${r}% of ${usd(P)} is ${usd(I)}.` }, { s: { y, t: 1, xv: y }, at: 2, key: 'Add them all', icon: 'plus', c: EQ_X, note: `Every year the same: ${usd(I)}.` }, again({ y, t: 1, n: 1, xv: y }, 3, 'The money, and its interest.')],
    tries: { sides: same, plate: v => [true, usd(P + I * v)], look: v => ({ y: v, t: v ? 1 : 0, one: 0, n: 1 }), name: v => (v === 1 ? '1 year' : `${v} years`), note: v => `${v} · ${usd(I)} = ${usd(I * v)} of interest.`, lo: 0, hi: 5, step: 1 } });
}
function offCase(e: Moved, name: string, c: string): EqCase {
  const { old, pc } = e, d = (old * Math.abs(pc)) / 100, g = old + (old * pc) / 100, over = pc > 0, m = over ? '^' : '~', f = short(d, old);
  return made(name, c, [`guess <${g}>, really [${old}]`, `${m}${d}${m} off`, `${m}${d}/${old}${m} = ${m}${f}${m}`, `${m}${f}${m} = ${m}${Math.abs(pc)}%${m} off`], (s, q) => <ChangeFig e={movedOf({ old, pc: s.pc ?? pc }, ['really', 'the guess'])} s={s as ChangeLook} {...q} />, { story: k => offStory(e, k), from: { hp: 1 },
    lines: [{ head: name, c, l: `beans in a jar: ${old}` }, { id: 'd', k: 'how far off', kc: over ? A_C : M_C, l: E(over ? `<${g}> − [${old}] = ^${d}^` : `[${old}] − <${g}> = ~${d}~`) }, { id: 'f', k: 'over the real one', kc: W_C, l: E(`${m}${d}/${old}${m} = ${m}${f}${m}`) }, big('the percent error', `${Math.abs(pc)}%`), { id: 'w', k: 'never below zero', kc: WHITE, l: 'too much or too little, only how far' }],
    steps: [{ s: { go: 1, n: 1, hp: 1, xv: g }, at: 0, key: 'How far off is it?', icon: 'move', c: EQ_X, note: `${old} beans in a jar, and somebody said ${g}.` }, { s: { go: 1, n: 1, hp: 1, cut: 1, t: 1, xv: g }, at: 1, key: 'Compare with the real one', icon: 'share', c: EQ_OK, note: `${d} too ${over ? 'many' : 'few'}.` }, { s: { go: 1, n: 1, hp: 1, cut: over ? 1 : 0, t: over ? 1 : 0, fit: 1, xv: g }, at: 2, key: 'How many percent?', icon: 'check', c: EQ_X, note: `${d} fits ${Math.round(old / d)} times into ${old}.` }, again({ go: 1, n: 1, cut: 1, t: 1, xv: g }, 3, `The guess is ${Math.abs(pc)}% off.`)],
    tries: { sides: same, plate: v => { const q = Math.abs(Math.round(((v - old) * 100) / old)); return [true, `${q}% off`]; }, look: v => ({ pc: Math.round(((v - old) * 100) / old), go: 1, n: 1, cut: v === old ? 0 : 1, t: v === old ? 0 : 1, hp: 0, fit: 0 }), name: v => `guess ${num(v)}`, note: v => (v === old ? 'Exactly right!' : `${num(Math.abs(v - old))} ÷ ${old} = ${num(Math.abs(v - old) / old)}`), lo: old / 2, hi: old * 1.5, step: old / 10 } });
}

export default function ChangeBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 7307 + 3), up = g.int(0, 1) === 1;
    return [saleCase({ old: g.pick([20, 40, 60, 80]), pc: g.pick([10, 15, 20, 25, 30, 40]) }, 'Discount', CH_C), billCase({ food: g.pick([20, 40, 60, 80]), tip: g.pick([15, 20]), tax: 5 }, 'Tip and tax', '#e0a182'), moreCase({ old: g.pick([20, 40, 60, 80]), pc: g.pick([10, 20, 25, 50]) * (up ? 1 : -1) }, 'More or less?', '#b9a3e3'), wasCase({ old: g.pick([20, 30, 40, 50, 60, 70, 80]), pc: g.pick([10, 20, 30, 40]) }, 'Before the sale', '#7db4dc'), yearsCase({ P: g.pick([100, 200, 300, 400, 500]), r: g.pick([4, 5, 6, 8]), y: g.pick([2, 3, 4]) }, 'Interest', '#e3b85f'), offCase({ old: g.pick([40, 60, 80, 100, 200]), pc: g.pick([10, 20, 25]) * (up ? -1 : 1) }, 'How far off?', '#dd94a6')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
