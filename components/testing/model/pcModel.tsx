"use client";

// (it. 1222) the questions of Percents (grade 6: 6.RP.3c) for Show me, Try it and the test. Beginner: coloured squares, a percent as a fraction or a decimal, 10% and half,
// a part. Medium: a fraction as a percent, what percent, which is more. Advanced: the whole, 15% and 35%, scores, over 100%, what is left, somebody's mistake. Pro: a percent
// of a percent, two parts compared
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { num } from '../../operations/grade8/ivGeo';
import { HundredFig, PartFig, PcEl, P_C, RowsFig, W_C, O_C, pcRoom, short, type HundredLook, type PartLook } from '../../operations/grade6/pcGeo';
import { FRACS, barOf } from '../../operations/grade6/PercentsBoard';
import type { Share } from '../../operations/grade6/pcStory';
import { NAMES, V, pickOf } from './bxModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';
import type { Work } from '../lessons/work';

export type PcKind = 'grid' | 'write' | 'tenp' | 'part' | 'fracp' | 'what' | 'cmp' | 'whole' | 'five' | 'score' | 'over' | 'rest' | 'twice' | 'which' | 'slip';
const Hl = hlOf('bg-[#8fcfd0]/[0.2] shadow-[inset_0_-0.14em_0_rgba(143,207,208,0.8)]');
export const pn = (t: string, at: string, big = false): Work => ({ l: <PcEl t={t} />, at, big });
export const Hundred = ({ p, k, s, frac, bare }: { p: number; k?: number; s: HundredLook; frac?: string; bare?: boolean }): ReactElement => <HundredFig p={p} k={k} s={s} frac={frac} bare={bare} {...pcRoom()} />;
export const Part = ({ e, s, money }: { e: Share; s: PartLook; money?: boolean }): ReactElement => <PartFig e={barOf(e, money)} s={s} {...pcRoom()} />;
const val = ({ p, W }: Share): number => (p * W) / 100, whole = (v: number): boolean => Number.isInteger(Math.round(v * 1e6) / 1e6);
const pick = (r: Rng, ps: readonly number[], Ws: readonly number[]): Share => { for (;;) { const e = { p: r.pick(ps), W: r.pick(Ws) }; if (whole(val(e)) && val(e) !== e.p) return e; } };
const TENS = [20, 30, 40, 60, 70, 80, 90], ROUND_W = [20, 30, 40, 50, 60, 70, 80, 90, 110, 120, 150, 200];

export function makePcQ(kind: PcKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'grid': {
      const p = r.int(2, 19) * 5 + r.pick([0, 0, 1, 3]), left = r.int(0, 2) === 0, v = left ? 100 - p : p;
      return { kind, ask: <>Here are 100 little squares, and {p} of them are green. <Hl>How many percent are {left ? 'not green' : 'green'}?</Hl></>, pic: <Hundred p={p} s={{ on: 1 }} bare />, ans: { t: 'num', v }, answer: left ? `100% − ${p}% = ${v}%` : `${p}/100 = ${p}%`,
        steps: [{ text: left ? <>All of them are 100%, and {p}% are green. So 100 minus {p} is left: <V>{v}%</V>.</> : <>Percent means of a hundred. {p} of 100 are green, so it is <V>{p}%</V>.</>, pic: <Hundred p={p} s={{ on: 1, a: 1, b: 1 }} />, work: [pn(left ? `100% − <${p}%> = ${v}%` : `<${p}/100> = <${p}%>`, 'is', true)] }] };
    }
    case 'write': {
      const p = r.pick([3, 5, 7, 9, 12, 15, 25, 30, 40, 45, 60, 75, 80]), dec = r.int(0, 1) === 1, v = dec ? num(p / 100) : short(p), opts = dec ? pickOf(r, v, [num(p / 10), num(p / 1000), `${p}.0`, num((p + 10) / 100)]) : pickOf(r, v, [`1/${p}`, short(p, 1000), short(100 - p), `${p}/10`]);
      return { kind, ask: dec ? <><Hl>Which decimal is {p}%?</Hl></> : <><Hl>Which fraction is {p}%?</Hl></>, pic: <Hundred p={p} s={{ on: 1, a: 1 }} />, ans: { t: 'choice', v, opts }, answer: `${p}% = ${p}/100 = ${v}`,
        steps: [{ text: dec ? <>{p}% is {p} hundredths. That is <V>{v}</V>.</> : <>{p}% is {p} out of 100. {short(p) === `${p}/100` ? <>It can’t be made shorter: <V>{v}</V>.</> : <>Made shorter it is <V>{v}</V>.</>}</>, pic: <Hundred p={p} s={{ on: 1, a: 1, b: 1, c: dec ? 1 : 0 }} />, work: [pn(`<${p}%> = <${p}/100>`, dec ? 'hundredths' : 'out'), ...(dec || short(p) !== `${p}/100` ? [pn(`<${p}/100> = <${v}>`, dec ? 'That' : 'shorter', true)] : [])] }] };
    }
    case 'tenp': {
      const p = r.pick([10, 50, 25, 10]), W = r.pick(p === 25 ? [20, 40, 60, 80, 100, 200] : p === 50 ? [30, 40, 60, 90, 120, 200] : [30, 50, 70, 80, 90, 120, 200]), v = (p * W) / 100, d = 100 / p, w = p === 10 ? 'a tenth' : p === 50 ? 'a half' : 'a quarter', e = { p, W };
      return { kind, ask: <><Hl>How much is {p}% of {W}?</Hl></>, pic: <Part e={e} s={{}} />, ans: { t: 'num', v }, answer: `${W} ÷ ${d} = ${v}`,
        steps: [{ text: <>{p}% is {w}: it fits {d} times into 100%. So divide {W} by {d}. That is <V>{v}</V>.</>, pic: <Part e={e} s={{ cut: 1, f: 1, v: 1 }} />, work: [pn(`<${p}%> = <1/${d}>`, w.split(' ')[1]), pn(`[${W}] ÷ ${d} = <${v}>`, 'divide', true)] }] };
    }
    case 'part': case 'five': {
      const e = kind === 'part' ? pick(r, TENS, ROUND_W) : pick(r, [5, 15, 35, 45, 65, 85], [20, 40, 60, 80, 120, 200]), { p, W } = e, v = val(e), one = W / 10, k = Math.floor(p / 10), t = r.int(0, 2), what = [`${W}`, `${W} children`, `${W} pages`][t];
      return { kind, ask: t === 1 ? <>{W} children go to a camp, and {p}% of them can swim. <Hl>How many is that?</Hl></> : t === 2 ? <>A book has {W} pages. {r.pick(NAMES)} has read {p}% of it. <Hl>How many pages is that?</Hl></> : <><Hl>How much is {p}% of {what}?</Hl></>, pic: <Part e={e} s={{ cut: 1 }} />, ans: { t: 'num', v }, answer: `${num(p / 100)} · ${W} = ${v}`,
        steps: kind === 'part' ? [{ text: <>First 10%: {W} divided by 10 is {num(one)}.</>, pic: <Part e={e} s={{ cut: 1, one: 1 }} />, work: [pn(`{10%} = [${W}] ÷ 10 = {${num(one)}}`, 'is')] }, { text: <>{p}% are {k} of these pieces. {k} times {num(one)} is <V>{v}</V>.</>, pic: <Part e={e} s={{ cut: 1, one: 1, f: 1, v: 1 }} />, work: [pn(`${k} · {${num(one)}} = <${v}>`, 'is', true)] }]
          : [{ text: <>First 10%: {W} divided by 10 is {num(one)}. And 5% is half of that, {num(one / 2)}.</>, pic: <Part e={{ p: 10, W }} s={{ cut: 1, one: 1 }} />, work: [pn(`{10%} = {${num(one)}}`, 'is'), pn(`{5%} = {${num(one / 2)}}`, 'half')] }, { text: k ? <>{p}% is {k * 10}% and 5% more: {num(k * one)} plus {num(one / 2)} is <V>{v}</V>.</> : <>So it is <V>{v}</V>.</>, pic: <Part e={e} s={{ cut: 1, f: 1, v: 1 }} />, work: [pn(k ? `${num(k * one)} + ${num(one / 2)} = <${v}>` : `<5%> = <${v}>`, 'is', true)] }] };
    }
    case 'fracp': {
      const { n, d } = r.pick([...FRACS, { n: 3, d: 10 }, { n: 9, d: 10 }, { n: 3, d: 20 }, { n: 9, d: 20 }, { n: 11, d: 25 }, { n: 3, d: 50 }]), one = 100 / d, v = n * one, k = d === 50 ? 25 : d;
      return { kind, ask: <><Hl>How many percent is {n}/{d}?</Hl></>, pic: <Hundred p={v} k={k} s={{ gr: 1, b: 1 }} frac={`${n}/${d}`} />, ans: { t: 'num', v }, answer: `${n}/${d} = ${v}/100 = ${v}%`,
        steps: [{ text: <>Make it out of 100. {d} times {one} is 100, so take the top times {one} as well: {n} times {one} is <V>{v}</V>. That is {v}%.</>, pic: <Hundred p={v} k={k} s={{ gr: 1, on: 1, a: 1, b: 1 }} frac={`${n}/${d}`} />, work: [pn(`${d} · ${one} = 100`, 'out'), pn(`<${n}/${d}> = <${v}/100> = <${v}%>`, 'That', true)] }] };
    }
    case 'what': case 'score': {
      const s = kind === 'score', e = s ? pick(r, [60, 64, 70, 72, 75, 76, 80, 84, 85, 88, 90, 92, 95], [20, 25, 50]) : pick(r, hard ? [5, 15, 35, 45, ...TENS] : [10, 25, 50, 75, ...TENS], [20, 40, 50, 60, 80, 200]), { p, W } = e, a = val(e), f = short(a, W), m = 100 / W;
      return { kind, ask: s ? <>{r.pick(NAMES)} had {a} of {W} questions right. <Hl>How many percent is that?</Hl></> : <><Hl>{a} is how many percent of {W}?</Hl></>, pic: <Part e={e} s={{ f: 1, v: 1, hp: 1 }} />, ans: { t: 'num', v: p }, answer: `${a}/${W} = ${p}/100 = ${p}%`,
        steps: [{ text: <>The part goes over the whole: {a}/{W}.</>, pic: <Part e={e} s={{ f: 1, v: 1, hp: 1 }} />, work: [pn(`<${a}/${W}>${f === `${a}/${W}` ? '' : ` = <${f}>`}`, 'part')] }, { text: whole(m) ? <>Make it out of 100: {W} times {m} is 100, and {a} times {m} is {p}. So it is <V>{p}%</V>.</> : <>{a} divided by {W} is {num(a / W)}. That is {p} hundredths, so <V>{p}%</V>.</>, pic: <Part e={e} s={{ f: 1, v: 1, cut: p % 5 ? 0 : 1 }} />, work: [pn(whole(m) ? `<${a}/${W}> = <${p}/100>` : `${a} ÷ ${W} = ${num(a / W)}`, 'is'), pn(`<${p}%>`, 'so', true)] }] };
    }
    case 'cmp': {
      const [f, fp] = r.pick([['3/4', 75], ['3/5', 60], ['1/4', 25], ['2/5', 40], ['1/2', 50], ['4/5', 80], ['7/10', 70]] as [string, number][]), a = fp + r.pick([-8, -5, -3, 4, 6, 9]), b0 = fp + r.pick([-12, -7, -2, 3, 7, 11]), b = b0 === a ? b0 + 1 : b0, all: [string, number][] = [[f, fp], [num(a / 100), a], [`${b}%`, b]], top = [...all].sort((x, y) => y[1] - x[1])[0];
      return { kind, ask: <><Hl>Which one is the most?</Hl></>, pic: <RowsFig rows={all.map(([t], i) => ({ t: ['a fraction', 'a decimal', 'a percent'][i], v: 60, c: [P_C, W_C, O_C][i], say: t }))} s={{}} {...pcRoom()} />, ans: { t: 'choice', v: top[0], opts: all.map(x => x[0]) }, answer: all.map(x => `${x[0]} = ${x[1]}%`).join(', '),
        steps: [{ text: <>Make them all percents. {f} is {fp}%, and {num(a / 100)} is {a}%. So the most is <V>{top[0]}</V>.</>, pic: <RowsFig rows={all.map(([, v], i) => ({ t: ['the fraction', 'the decimal', 'the percent'][i], v, c: [P_C, W_C, O_C][i], say: `${v}%` }))} s={{}} {...pcRoom()} />, work: [pn(`${f} = ${fp}%`, 'percents'), pn(`${num(a / 100)} = ${a}%`, 'and'), pn(`${top[1]}%`, 'most', true)] }] };
    }
    case 'whole': {
      const e = pick(r, hard ? [5, 15, 25, 75, ...TENS] : TENS, ROUND_W), { p, W } = e, a = val(e), step = p % 10 ? (p % 25 ? 5 : 25) : 10, k = p / step, one = (W * step) / 100, t = r.int(0, 1);
      return { kind, ask: t ? <>{a} children in a school play chess. That is {p}% of them all. <Hl>How many children are in the school?</Hl></> : <>{p}% of a number is {a}. <Hl>What is the number?</Hl></>, pic: <Part e={e} s={{ f: 1, v: 1, hw: 1 }} />, ans: { t: 'num', v: W }, answer: `${a} ÷ ${num(p / 100)} = ${W}`,
        steps: [{ text: k === 1 ? <>{a} is {p}%. That is one piece, and the whole has {100 / step} of them.</> : <>{p}% are {k} pieces of {step}%. So one piece is {a} divided by {k}, that is {num(one)}.</>, pic: <Part e={e} s={{ f: 1, v: 1, hw: 1, cut: 1, one: 1 }} />, work: [pn(k === 1 ? `{${step}%} = {${num(one)}}` : `{${step}%} = <${a}> ÷ ${k} = {${num(one)}}`, k === 1 ? 'piece' : 'that')] }, { text: <>100% has {100 / step} pieces: {100 / step} times {num(one)} is <V>{W}</V>.</>, pic: <Part e={e} s={{ f: 1, v: 1, cut: 1, one: 1 }} />, work: [pn(`[100%] = ${100 / step} · {${num(one)}} = [${W}]`, 'is', true)] }] };
    }
    case 'over': {
      const e = pick(r, [110, 120, 125, 150, 175, 200].filter(p => hard || p !== 175), [20, 40, 60, 80, 120, 200]), { p, W } = e, v = val(e), more = p - 100, m = (more * W) / 100;
      return { kind, ask: <><Hl>How much is {p}% of {W}?</Hl></>, pic: <Part e={{ p, W }} s={{ f: 1, p: 100 }} />, ans: { t: 'num', v }, answer: `${num(p / 100)} · ${W} = ${v}`,
        steps: [{ text: <>100% is all of it, {W}. And {more}% more is {num(m)}.</>, pic: <Part e={e} s={{ f: 1, v: 1, p: 100 }} />, work: [pn(`[100%] = [${W}]`, 'all'), pn(`${more}% = ${num(m)}`, 'more')] }, { text: <>{W} plus {num(m)} is <V>{v}</V>.</>, pic: <Part e={e} s={{ f: 1, v: 1, cut: 1 }} />, work: [pn(`[${W}] + ${num(m)} = <${v}>`, 'is', true)] }] };
    }
    case 'rest': {
      const e = pick(r, hard ? [15, 35, 45, 65, ...TENS] : TENS, [20, 40, 60, 80, 120, 200, 300]), { p, W } = e, v = W - val(e), q = 100 - p, [who, does, not] = r.pick([['children are at a party', 'like chocolate ice cream', 'don’t like it'], ['seats are in a theater', 'are taken', 'are free'], ['trees are in a park', 'are oaks', 'are something else']] as const);
      return { kind, ask: <>{W} {who}. {p}% of them {does}. <Hl>How many {not}?</Hl></>, pic: <Part e={e} s={{ f: 1 }} />, ans: { t: 'num', v }, answer: `100% − ${p}% = ${q}%, ${num(q / 100)} · ${W} = ${v}`,
        steps: [{ text: <>All of them are 100%. Without {p}% there are {q}% left.</>, pic: <Part e={e} s={{ f: 1, cut: 1 }} />, work: [pn(`100% − <${p}%> = ${q}%`, 'left')] }, { text: <>{q}% of {W}: {num(q / 100)} times {W} is <V>{v}</V>.</>, pic: <Part e={{ p: q, W }} s={{ f: 1, v: 1, cut: 1 }} />, work: [pn(`${num(q / 100)} · [${W}] = ${v}`, 'is', true)] }] };
    }
    case 'twice': {
      const [a, b] = r.pick([[50, 20], [50, 40], [40, 50], [20, 50], [30, 50], [50, 60], [25, 40], [10, 50], [80, 50]] as [number, number][]), W = r.pick([100, 200, 400]), x = (a * W) / 100, v = (b * x) / 100;
      return { kind, ask: <>{W} people are at a concert. {a}% of them are children, and {b}% of the children have a red hat. <Hl>How many children have a red hat?</Hl></>, pic: <Part e={{ p: a, W }} s={{ f: 1 }} />, ans: { t: 'num', v }, answer: `${num(a / 100)} · ${W} = ${x}, ${num(b / 100)} · ${x} = ${v}`,
        steps: [{ text: <>First the children: {a}% of {W} is {x}.</>, pic: <Part e={{ p: a, W }} s={{ f: 1, v: 1 }} />, work: [pn(`${num(a / 100)} · [${W}] = ${x}`, 'is')] }, { text: <>Now those are the whole. {b}% of {x} is <V>{v}</V>.</>, pic: <Part e={{ p: b, W: x }} s={{ f: 1, v: 1 }} />, work: [pn(`${num(b / 100)} · [${x}] = <${v}>`, 'is', true)] }] };
    }
    case 'which': {
      for (;;) {
        const A = pick(r, [10, 20, 25, 30, 40, 60, 75], [20, 40, 60, 80, 120]), B = pick(r, [15, 20, 25, 35, 50, 70, 80], [20, 40, 60, 80, 120]), a = val(A), b = val(B), n = (e: Share) => `${e.p}% of ${e.W}`; if (a === b ? r.int(0, 3) : A.W === B.W || A.p === B.p) continue;
        if (n(A) === n(B)) continue;
        const v = a > b ? n(A) : b > a ? n(B) : 'They are the same';
        return { kind, ask: <><Hl>Which is more: {n(A)}, or {n(B)}?</Hl></>, pic: <RowsFig rows={[{ t: 'the first whole', v: A.W, c: W_C, say: `${A.W}` }, { t: 'the second whole', v: B.W, c: W_C, say: `${B.W}` }]} s={{}} {...pcRoom()} />, ans: { t: 'choice', v, opts: [n(A), n(B), 'They are the same'] }, answer: `${a} and ${b}`,
          steps: [{ text: <>A bigger percent is not always more: it depends on the whole. {n(A)} is {a}, and {n(B)} is {b}. So: <V>{v}</V>.</>, pic: <RowsFig rows={[{ t: n(A), v: a, c: P_C, say: `${a}` }, { t: n(B), v: b, c: P_C, say: `${b}` }]} s={{}} {...pcRoom()} />, work: [pn(`${num(A.p / 100)} · [${A.W}] = <${a}>`, 'is'), pn(`${num(B.p / 100)} · [${B.W}] = <${b}>`, 'and', true)] }] };
      }
    }
    case 'slip': {
      const w = r.int(0, 4), e = pick(r, TENS, [20, 40, 60, 80]), { p, W } = e, a = val(e), who = r.pick(NAMES), none = 'No mistake', q = r.int(3, 9);
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`${q}% as a decimal`, [`${q}% = ${q}/100`, `${q}% = 0.${q}`], 1, <>Line 1 is right. But {q} hundredths is 0.0{q}, and in line 2 there are {q} tenths: {q}0%.</>, `${q}% = 0.0${q}`]
        : w === 1 ? [`how many percent ${a} of ${W} is`, [`${W}/${a} = ${num(Math.round((W / a) * 100) / 100)}`, `it is ${num(Math.round((W / a) * 100))}%`], 0, <>In line 1 the fraction stands on its head. The part goes on top, the whole below.</>, `${a}/${W} = ${p}%`]
          : w === 2 ? [`${p}% of ${W}`, [`10% = ${W} ÷ 10 = ${W / 10}`, `${p}% = ${p} · ${W / 10}`, `it is ${(p * W) / 10}`], 1, <>In line 2 there are {p} pieces. But a piece is 10%, so {p}% are only {p / 10} pieces.</>, `${p / 10} · ${W / 10} = ${a}`]
            : w === 3 ? [`the number, when ${p}% of it is ${a}`, [`${p}% = ${num(p / 100)}`, `${num(p / 100)} · ${a} = ${num((p * a) / 100)}`, `the number is ${num((p * a) / 100)}`], 1, <>{a} was taken as the whole in line 2. But it is only the part! The whole is more: divide.</>, `${a} ÷ ${num(p / 100)} = ${W}`]
              : [`${p}% of ${W}`, [`${p}% = ${num(p / 100)}`, `${num(p / 100)} · ${W}`, `it is ${a}`], -1, <>The percent as a decimal, then times the whole. Every line is right.</>, `${num(p / 100)} · ${W} = ${a}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} wanted to find {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The answer is {PcEl({ t: right, raw: true })}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [pn(right, 'answer', true)] }] };
    }
  }
}
export const PC_LEVELS: { id: string; label: string; color: string; kinds: PcKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['grid', 'write', 'tenp', 'part'], lv: 0, what: 'out of 100, three names, a part of a number' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['fracp', 'part', 'what', 'cmp', 'over'], lv: 1, what: 'fractions as percents, and which is more' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['whole', 'five', 'score', 'over', 'rest', 'slip'], lv: 2, what: 'back to the whole, scores, find the mistake' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['whole', 'rest', 'twice', 'which', 'score', 'slip'], lv: 3, what: 'a percent of a percent, find the mistake' },
];
