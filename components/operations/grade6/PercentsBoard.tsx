"use client";

// (it. 1222) Percents, grade 6 (6.RP.3c): out of a hundred, a fraction as a percent, a part of a number, what percent it is, back to the whole, more than all of it. The
// board: grade8/eqBoard.tsx; the pictures: pcGeo.tsx
import { useMemo, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, GREEN, answer, tick, type EqCase, type EqLook, type EqStep } from '../grade8/eqBoard';
import { EQ_N, EQ_OK, EQ_X } from '../grade8/eqGeo';
import { num } from '../grade8/ivGeo';
import { rngOf } from '../../testing/model/probModel';
import { nw } from '../../math/nowrap';
import { A_C, HundredFig, O_C, PC_C, P_C, PartFig, PcEl, W_C, short, type HundredLook, type PartLook, type PartOf } from './pcGeo';
import { fracStory, hundredStory, overStory, partStory, whatStory, wholeStory, type Share } from './pcStory';

const mem = shellMem();
type Room = { w: number; h: number };
export const again = (s: EqLook, at: number, note: string): EqStep => ({ s, at, key: 'Start again', icon: 'again', c: EQ_N, note });
export const made = (name: string, c: string, texts: string[], fig: (s: EqLook, q: Room) => ReactNode, rest: Omit<EqCase, 'name' | 'c' | 'said' | 'fig'>): EqCase => ({ name, c, said: at => <PcEl t={texts[Math.min(at, texts.length - 1)]} />, fig: (s, k, near) => fig(s, { w: (near ? 460 : 640) * k, h: 290 * k }), ...rest });
export const E = (t: string) => <PcEl t={t} />, big = (k: string, t: string) => ({ id: 'ans', big: true, answer: true, k, kc: GREEN, l: answer(E(t)) }), same = (v: number): [number, number] => [v, v];
const WHITE = '#e2e8f0';

function hundredCase(p: number, name: string, c: string): EqCase {
  return made(name, c, [`<${p}%> = ?`, `<${p}%> = <${p}/100>`, `<${p}%> = <${p}/100> = <${num(p / 100)}>`], (s, q) => <HundredFig p={p} s={s as HundredLook} {...q} />, { story: k => hundredStory(p, k),
    lines: [{ head: name, c, l: 'percent means: of a hundred' }, { id: 'n', k: 'in the picture', kc: P_C, l: nw(`${p} of 100 squares`) }, { id: 'f', k: 'as a fraction', kc: P_C, l: E(`<${p}/100>`) }, { id: 'd', k: 'as a decimal', kc: P_C, l: E(`<${num(p / 100)}>`) }, big('three names', `${p}% = ${p}/100 = ${num(p / 100)}`)],
    steps: [{ s: { xv: p }, at: 0, key: 'Color them', icon: 'pencil', c: EQ_X, note: 'A hundred little squares.' }, { s: { on: 1, a: 1, xv: p }, at: 0, key: 'As a fraction', icon: 'share', c: EQ_OK, note: `${p} of them are green: ${p}%.` }, { s: { on: 1, a: 1, b: 1, xv: p }, at: 1, key: 'As a decimal', icon: 'next', c: EQ_X, note: `${p} out of 100.` }, again({ on: 1, a: 1, b: 1, c: 1, xv: p }, 2, 'One amount, three names.')],
    tries: { sides: same, plate: v => [true, num(v / 100)], look: v => ({ p: v, on: 1, a: 1, b: 1, c: 1 }), name: v => `${v}%`, note: v => (v === 100 ? 'All of them: that is one whole.' : v === 0 ? 'Not a single one.' : `${v} of 100 squares.`), lo: 0, hi: 100, step: 1 } });
}
/** a fraction whose bottom number goes into 100 */
export type FracOf = { n: number; d: number };
function fracCase({ n, d }: FracOf, name: string, c: string): EqCase {
  const one = 100 / d, p = n * one;
  return made(name, c, [`<${n}/${d}> = ? %`, `{1/${d}} = {${one}%}`, `<${n}/${d}> = <${p}/100> = <${p}%>`], (s, q) => <HundredFig p={p} k={d} s={s as HundredLook} frac={`${((s.p ?? p) * d) / 100}/${d}`} {...q} />, { story: k => fracStory({ n, d }, k),
    lines: [{ head: name, c, l: 'how many squares of 100?' }, { id: 'g', k: 'one group', kc: O_C, l: nw(`100 ÷ ${d} = ${one} squares`) }, { id: 'm', k: `${n} of them`, kc: P_C, l: nw(`${n} · ${one} = ${p}`) }, big('so', `${n}/${d} = ${p}%`), { id: 'd', k: 'as a decimal', kc: WHITE, l: E(`<${num(p / 100)}>`) }],
    steps: [{ s: { xv: n }, at: 0, key: `Make ${d} groups`, icon: 'share', c: EQ_X, note: 'A hundred little squares again.' }, { s: { gr: 1, xv: n }, at: 1, key: n === 1 ? 'Take one of them' : `Take ${n} of them`, icon: 'plus', c: EQ_OK, note: `${one} squares in each.` }, { s: { gr: 1, on: 1, b: 1, xv: n }, at: 1, key: 'How many percent?', icon: 'check', c: EQ_X, note: `${n} · ${one} squares.` }, again({ gr: 1, on: 1, a: 1, b: 1, c: 1, xv: n }, 2, `${p} of 100: ${p}%.`)],
    tries: { sides: same, plate: v => [true, `${v * one}%`], look: v => ({ p: v * one, gr: 1, on: 1, a: 1, b: 1, c: 1 }), name: v => `${v} of ${d}`, note: v => `${v} · ${one}% = ${v * one}%`, lo: 0, hi: d, step: 1 } });
}
export const barOf = (e: Share, money = false): PartOf => ({ p: e.p, whole: e.W, step: e.p > 100 && e.p % 25 === 0 ? 25 : e.p % 10 ? (e.p % 25 ? 5 : 25) : 10, money, most: e.p > 100 ? 200 : 100 });
function partCase(e: Share, name: string, c: string): EqCase {
  const { p, W } = e, k = p / 10, one = W / 10, V = (p * W) / 100;
  return made(name, c, [`<${p}%> of [${W}] = ?`, `{10%} of [${W}] = {${num(one)}}`, `<${p}%> of [${W}] = ${k} · {${num(one)}} = <${num(V)}>`], (s, q) => <PartFig e={barOf(e)} s={s as PartLook} {...q} />, { story: q => partStory(e, q),
    lines: [{ head: name, c, l: 'a percent of a number' }, { id: 'w', k: 'all of it', kc: W_C, l: E(`100% = [${W}]`) }, { id: 'o', k: 'one tenth', kc: O_C, l: E(`10% = ${W} ÷ 10 = {${num(one)}}`) }, big(`${k} of them`, `${p}% = ${num(V)}`), { id: 'd', k: 'or at once', kc: WHITE, l: nw(`${num(p / 100)} · ${W} = ${num(V)}`) }],
    steps: [{ s: { xv: p }, at: 0, key: 'Cut it into 10', icon: 'share', c: EQ_X, note: 'The whole bar is 100%.' }, { s: { cut: 1, xv: p }, at: 0, key: 'How much is one?', icon: 'check', c: EQ_OK, note: 'Ten equal pieces: 10% each.' }, { s: { cut: 1, one: 1, xv: p }, at: 1, key: `Take ${k} of them`, icon: 'plus', c: EQ_X, note: `${W} ÷ 10 = ${num(one)}` }, again({ cut: 1, one: 1, f: 1, v: 1, xv: p }, 2, `${k} pieces of ${num(one)}.`)],
    tries: { sides: same, plate: v => [true, num((v * W) / 100)], look: v => ({ p: v, cut: 1, one: 1, f: 1, v: 1 }), name: v => `${v}%`, note: v => `${v / 10} · ${num(one)} = ${num((v * W) / 100)}`, lo: 10, hi: 100, step: 10 } });
}
function whatCase(e: Share, name: string, c: string): EqCase {
  const { p, W } = e, V = (p * W) / 100, f = short(V, W);
  return made(name, c, [`<${num(V)}> of [${W}] = ? %`, `<${num(V)}/${W}>${f === `${num(V)}/${W}` ? '' : ` = <${f}>`}`, `<${f}> = <${p}/100> = <${p}%>`], (s, q) => <PartFig e={barOf(e)} s={s as PartLook} {...q} />, { story: q => whatStory(e, q), from: { hp: 1 },
    lines: [{ head: name, c, l: 'part and whole are known' }, { id: 'f', k: 'part over whole', kc: P_C, l: E(`<${num(V)}/${W}>`) }, { id: 's', k: 'out of 100', kc: P_C, l: E(`<${p}/100>`) }, big('so it is', `${p}%`), { id: 'c', k: 'check', kc: WHITE, l: nw(<>{num(p / 100)} · {W} = {num(V)} {tick}</>) }],
    steps: [{ s: { f: 1, v: 1, hp: 1, xv: V }, at: 0, key: 'Write a fraction', icon: 'pencil', c: EQ_X, note: `How much of ${W} is ${num(V)}?` }, { s: { f: 1, v: 1, hp: 1, xv: V }, at: 1, key: 'Cut it into 10', icon: 'share', c: EQ_OK, note: 'The part over the whole.' }, { s: { f: 1, v: 1, hp: 1, cut: 1, xv: V }, at: 1, key: 'Count the pieces', icon: 'check', c: EQ_X, note: `Each piece is ${num(W / 10)}: 10%.` }, again({ f: 1, v: 1, cut: 1, xv: V }, 2, `${p / 10} pieces of 10%.`)],
    tries: { sides: same, plate: v => [true, `${num((v * 100) / W)}%`], look: v => ({ p: (v * 100) / W, f: 1, v: 1, hp: 0, cut: 1 }), name: v => `${num(v)} of ${W}`, note: v => `${num(v)} ÷ ${W} = ${num(v / W)}`, lo: 0, hi: W, step: W / 10 } });
}
function wholeCase(e: Share, name: string, c: string): EqCase {
  const { p, W } = e, k = p / 10, one = W / 10, V = (p * W) / 100;
  return made(name, c, [`<${num(V)}> is <${p}%> of [?]`, `{10%} = ${num(V)} ÷ ${k} = {${num(one)}}`, `[100%] = 10 · {${num(one)}} = [${W}]`], (s, q) => <PartFig e={barOf({ p, W: s.wh ?? W })} s={s as PartLook} {...q} />, { story: q => wholeStory(e, q), from: { f: 1, v: 1, hw: 1 },
    lines: [{ head: name, c, l: 'a part is known, not all of it' }, { id: 'q', k: 'we know', kc: P_C, l: E(`<${p}%> = <${num(V)}>`) }, { id: 'o', k: 'one tenth', kc: O_C, l: E(`10% = ${num(V)} ÷ ${k} = {${num(one)}}`) }, big('ten of them', `100% = ${W}`), { id: 'c', k: 'check', kc: WHITE, l: nw(<>{num(p / 100)} · {W} = {num(V)} {tick}</>) }],
    steps: [{ s: { f: 1, v: 1, hw: 1, xv: W }, at: 0, key: 'Cut it', icon: 'share', c: EQ_X, note: `${p}% are ${k} pieces of 10%.` }, { s: { f: 1, v: 1, hw: 1, cut: 1, xv: W }, at: 0, key: 'How much is one?', icon: 'check', c: EQ_OK, note: `${k} pieces make ${num(V)}.` }, { s: { f: 1, v: 1, hw: 1, cut: 1, one: 1, xv: W }, at: 1, key: 'Now all of them', icon: 'plus', c: EQ_X, note: `${num(V)} ÷ ${k} = ${num(one)}` }, again({ f: 1, v: 1, cut: 1, one: 1, xv: W }, 2, `Ten pieces of ${num(one)}.`)],
    tries: { sides: v => [(v * p) / 100, V], look: v => ({ wh: v, f: 1, v: 1, hw: 0, cut: 1, one: 1 }), name: v => `of ${v}`, plate: v => [v === W, `${p}% = ${num((v * p) / 100)}`], note: v => (v === W ? `Yes: ${p}% of ${W} is ${num(V)}.` : `${p}% of ${v} is ${num((v * p) / 100)}, and we need ${num(V)}.`), lo: 10, hi: Math.max(100, W + 20), step: 10 } });
}
function overCase(e: Share, name: string, c: string): EqCase {
  const { p, W } = e, more = p - 100, V = (p * W) / 100, M = (more * W) / 100;
  return made(name, c, [`<${p}%> of [${W}] = ?`, `[100%] = [${W}], ^${more}%^ = ^${num(M)}^`, `<${p}%> of [${W}] = <${num(V)}>`], (s, q) => <PartFig e={barOf(e)} s={s as PartLook} {...q} />, { story: q => overStory(e, q), from: { p: 100 },
    lines: [{ head: name, c, l: 'over 100%' }, { id: 'w', k: 'all of it', kc: W_C, l: E(`100% = [${W}]`) }, { id: 'm', k: 'and more', kc: A_C, l: E(`${more}% = ^${num(M)}^`) }, big('together', `${p}% = ${W} + ${num(M)} = ${num(V)}`), { id: 'd', k: 'or at once', kc: WHITE, l: nw(`${num(p / 100)} · ${W} = ${num(V)}`) }],
    steps: [{ s: { xv: p }, at: 0, key: 'Take all of it', icon: 'box', c: EQ_X, note: 'The white line: here is the whole, 100%.' }, { s: { f: 1, v: 1, p: 100, cut: 1, xv: p }, at: 0, key: `And ${more}% more`, icon: 'plus', c: EQ_OK, note: `100% is ${W}. But we need more!` }, again({ f: 1, v: 1, cut: 1, xv: p }, 2, `${W}, and ${num(M)} more.`)],
    tries: { sides: same, plate: v => [true, num((v * W) / 100)], look: v => ({ p: v, cut: 1, f: 1, v: 1 }), name: v => `${v}%`, note: v => (v < 100 ? 'Less than all of it.' : v === 100 ? 'Exactly all of it.' : v === 200 ? 'Two times as much.' : 'More than all of it.'), lo: 25, hi: 200, step: 25 } });
}
export const FRACS: FracOf[] = [{ n: 1, d: 4 }, { n: 3, d: 4 }, { n: 2, d: 5 }, { n: 3, d: 5 }, { n: 4, d: 5 }, { n: 1, d: 2 }, { n: 7, d: 20 }, { n: 7, d: 25 }, { n: 1, d: 5 }];

export default function PercentsBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6353 + 9), ten = (): number => 10 * g.pick([2, 3, 4, 6, 7, 8]);
    return [hundredCase(g.pick([15, 23, 35, 42, 45, 60, 68, 85]), 'A hundred', PC_C), fracCase(g.pick(FRACS), 'A fraction', '#e3b85f'), partCase({ p: ten(), W: g.pick([20, 30, 40, 50, 60, 80, 90]) }, 'A part', '#8fcfa6'), whatCase({ p: ten(), W: g.pick([20, 30, 40, 50, 60]) }, 'What percent?', '#b9a3e3'), wholeCase({ p: ten(), W: g.pick([20, 30, 40, 50, 60, 70, 80]) }, 'The whole', '#7db4dc'), overCase({ p: g.pick([125, 150, 175]), W: g.pick([20, 40, 60, 80]) }, 'More than all', '#e0a182')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}

