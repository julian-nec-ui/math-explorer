"use client";

// (it. 1234) the questions of Data (grade 6: 6.SP.1–5) for Show me, Try it and the test. Beginner: which question has many answers, a dot plot, the range. Medium: the median, the
// mean, a histogram. Advanced: two in the middle, how far from the mean, a box plot. Pro: a number is missing, the quartiles, mean or median, somebody's mistake
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { nlRoom } from '../../operations/grade6/nlGeo';
import { BoxFig, DotsFig, FarFig, HistFig, RowFig, TowersFig, binOf, countOf, fiveOf, madOf, meanOf, medOf, modeOf, r1, sorted, sumOf, type BoxLook, type DotLook, type FarLook, type Hist, type HistLook, type OnDots, type RowLook, type TowerLook } from '../../operations/grade6/dtGeo';
import { ASKS, COUNTS, DEVS, HISTS, UNEVEN, eleven, fromCounts, histOf } from '../../operations/grade6/DataBoard';
import { NAMES, V, pickOf } from './bxModel';
import { nn } from './nlModel';
import { Put } from './poModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type DtKind = 'stat' | 'read' | 'most' | 'atleast' | 'range' | 'median' | 'even' | 'mean' | 'hist' | 'histsum' | 'mad' | 'boxr' | 'quarter' | 'iqr' | 'q' | 'miss' | 'which' | 'slip';
const Hl = hlOf('bg-[#9db8e8]/[0.17] shadow-[inset_0_-0.14em_0_rgba(157,184,232,0.8)]');
export const Dots = ({ e, s }: { e: OnDots; s: DotLook }): ReactElement => <DotsFig e={e} s={s} {...nlRoom()} />;
export const Row = ({ vals, s }: { vals: readonly number[]; s: RowLook }): ReactElement => <RowFig vals={vals} s={s} {...nlRoom()} />;
export const Towers = ({ vals, s, most }: { vals: readonly number[]; s: TowerLook; most?: number }): ReactElement => <TowersFig vals={vals} s={s} most={most} {...nlRoom()} />;
export const Far = ({ e, s }: { e: OnDots; s: FarLook }): ReactElement => <FarFig e={e} s={s} {...nlRoom()} />;
export const BoxP = ({ vals, s, bare, hi = 24 }: { vals: readonly number[]; s: BoxLook; bare?: boolean; hi?: number }): ReactElement => <BoxFig e={{ vals, lo: 0, hi }} s={s} bare={bare} {...nlRoom()} />;
export const HistP = ({ e, s }: { e: Hist; s: HistLook }): ReactElement => <HistFig e={e} s={s} {...nlRoom()} />;
const kids = (n: number): string => `${n} ${n === 1 ? 'child' : 'children'}`, to = (t: string): string => t.replace('–', ' to ');
const some = (r: Rng, n: number, lo: number, hi: number): number[] => { const s = new Set<number>(); while (s.size < n) s.add(r.int(lo, hi)); return r.shuffle([...s]); };
/** so many numbers in no order, the one in their middle not the median */
const mixed = (r: Rng, n: number, lo: number, hi: number): number[] => { for (;;) { const v = some(r, n, lo, hi); if (n % 2 === 0 || v[(n - 1) / 2] !== medOf(v)) return v; } };
/** a box plot's eleven numbers */
const boxed = (r: Rng): number[] => { const a = r.int(1, 4), b = a + r.int(2, 4), m = b + r.int(2, 4), d = m + r.int(2, 4), z = d + r.int(2, 5); return eleven([a, b, m, d, z]); };
const MANY = ['How tall are the kids in class?', 'How long do dogs sleep?', 'How old are the players?', 'How much do our cats weigh?', 'What do kids eat for lunch?'], ONE = ['How many days are in a week?', 'How old is our teacher?', 'What is 7 times 8?', 'How many legs does a cat have?', 'How high is this door?', 'When does school begin?'];

/** `given` (it. 1255): the numbers, chosen by somebody: the median, the mean, the range */
export function makeDtQ(kind: DtKind, r: Rng = freshRng(), lv = 1, given?: readonly number[]): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'stat': {
      const v = r.pick(MANY), e = { vals: fromCounts(r.pick(COUNTS)), lo: 0, hi: 7 };
      return { kind, ask: <>In statistics we ask questions that have many different answers. <Hl>Which one is such a question?</Hl></>, pic: <Dots e={{ ...e, what: 'many answers to one question' }} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, r.shuffle([...ONE])) }, answer: v,
        steps: [{ text: <>“{v}” Here everybody can have another answer. The other questions have only one. So it is <V>{v}</V></>, pic: <Dots e={e} s={{ n: 1 }} />, work: [nn('^many answers^', 'another', true)] }] };
    }
    case 'read': case 'most': case 'atleast': {
      const c = r.pick(COUNTS), ask = r.pick(ASKS), vals = r.shuffle(fromCounts(c)), e = { vals, lo: 0, hi: 7, what: ask.many }, head = <>{vals.length} children were asked: {ask.q}</>;
      if (kind === 'most') { const v = modeOf(vals); return { kind, ask: <>{head} <Hl>Which number comes most often?</Hl></>, pic: <Dots e={e} s={{ n: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>The highest column has {countOf(vals, v)} dots. It stands over the number <V>{v}</V>.</>, pic: <Dots e={e} s={{ n: 1, at: v, lit: 1 }} />, work: [nn(`most often: ^${v}^`, 'number', true)] }] }; }
      if (kind === 'read') { const v = r.pick(c.map((n, i) => (n ? i : -1)).filter(i => i >= 0)), k = c[v]; return { kind, ask: <>{head} <Hl>How many of them say {v}?</Hl></>, pic: <Dots e={e} s={{ n: 1 }} />, ans: { t: 'num', v: k }, answer: `${k}`, steps: [{ text: <>Every dot is one child. Over the number {v} {k === 1 ? 'there is' : 'there are'} <V>{k}</V>.</>, pic: <Dots e={e} s={{ n: 1, at: v, lit: 1 }} />, work: [nn(`[${v}]: ^${kids(k)}^`, 'Over', true)] }] }; }
      const v = r.int(2, 4), up = c.map((n, i) => [i, n]).filter(([i, n]) => i >= v && n), k = up.reduce((a, [, n]) => a + n, 0);
      return { kind, ask: <>{head} <Hl>How many of them say {v} or more?</Hl></>, pic: <Dots e={e} s={{ n: 1 }} />, ans: { t: 'num', v: k }, answer: `${k}`, steps: [{ text: <>We count the dots over {v}, and all to the right of it: {up.map(([, n]) => n).join(' plus ')}. Together that is <V>{k}</V>.</>, pic: <Dots e={e} s={{ n: 1 }} />, work: [nn(`[${up.map(([, n]) => n).join(' + ')}] = ^${k}^`, 'Together', true)] }] };
    }
    case 'range': {
      const vals = some(r, r.int(5, 7), 2, hard ? 60 : 25), s = sorted(vals), a = s[0], z = s[s.length - 1];
      return { kind, ask: <><Hl>What is the range of these numbers?</Hl></>, pic: <Row vals={vals} s={{ n: 1 }} />, ans: { t: 'num', v: z - a }, answer: `${z - a}`, steps: [{ text: <>The range goes from the least to the greatest. The greatest is {z}, the least is {a}. {z} minus {a} is <V>{z - a}</V>.</>, pic: <Row vals={vals} s={{ n: 1, sort: 1, ends: 1 }} />, work: [nn(`[${z}] − [${a}] = ^${z - a}^`, 'minus', true)] }] };
    }
    case 'median': {
      const vals = given ?? mixed(r, hard ? 9 : r.pick([5, 7]), 2, hard ? 60 : 30), s = sorted(vals), v = medOf(vals), h = (s.length - 1) / 2;
      return { kind, ask: <><Hl>What is the median of these numbers?</Hl></>, pic: <Row vals={vals} s={{ n: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>First we put them in order: {s.join(', ')}. Then {h} are on the left, {h} on the right, and in the middle is <V>{v}</V>.</>, pic: <Row vals={vals} s={{ n: 1, sort: 1, cut: 1, mid: 1 }} />, work: [nn(`[${s.slice(0, h).join(', ')}], {${v}}, [${s.slice(h + 1).join(', ')}]`, 'middle', true)] }] };
    }
    case 'even': {
      const vals = given ?? mixed(r, r.pick([4, 6]), 2, 20), s = sorted(vals), k = s.length / 2, a = s[k - 1], b = s[k], v = r1((a + b) / 2);
      return { kind, ask: <><Hl>What is the median of these {s.length} numbers?</Hl></>, pic: <Row vals={vals} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [`${a}`, `${b}`, r1((a + b) / 2 + 1), r1((a + b) / 2 - 1), `${a + b}`]) }, answer: v, steps: [{ text: <>In order: {s.join(', ')}. Two numbers are in the middle, {a} and {b}. So we take the one halfway between them: <V>{v}</V>.</>, pic: <Row vals={vals} s={{ n: 1, sort: 1, cut: 1, mid: 1 }} />, work: [nn(`({${a}} + {${b}}) ÷ 2 = ^${v}^`, 'halfway', true)] }] };
    }
    case 'mean': {
      const base = r.pick(UNEVEN), big = hard ? r.int(2, 4) : 1, m = given ? meanOf(given) : hard ? r.int(12, 30) : r.int(3, 6), vals = given ?? r.shuffle(base.map(x => x * big + m)), S = sumOf(vals), N = vals.length;
      return { kind, ask: <><Hl>What is the mean of {vals.slice(0, -1).join(', ')} and {vals[N - 1]}?</Hl></>, pic: hard ? <Row vals={vals} s={{ n: 1 }} /> : <Towers vals={vals} s={{ n: 1 }} />, ans: { t: 'num', v: m }, answer: `${m}`, steps: [{ text: <>First we put all together: {S}. Then we share it equally between {N}: {S} divided by {N} is <V>{m}</V>.</>, pic: hard ? <Row vals={vals} s={{ n: 1 }} /> : <Towers vals={vals} s={{ n: 1, lev: 1, line: 1 }} />, work: [nn(`${vals.join(' + ')} = [${S}]`, 'together'), nn(`[${S}] ÷ ${N} = ^${m}^`, 'divided', true)] }] };
    }
    case 'hist': case 'histsum': {
      const e = histOf(r.pick(HISTS)), K = e.counts.length;
      if (kind === 'hist') { const i = r.int(0, K - 1), v = e.counts[i]; return { kind, ask: <>{sumOf(e.counts)} children tell us how many minutes it takes them to get to school. <Hl>How many take from {to(binOf(e, i))} minutes?</Hl></>, pic: <HistP e={e} s={{ n: 1, cnt: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>We look for the bar over {to(binOf(e, i))}. Its height tells us: <V>{v}</V>.</>, pic: <HistP e={e} s={{ n: 1, cnt: 1, at: i, lit: 1 }} />, work: [nn(`[${binOf(e, i)}]: ^${kids(v)}^`, 'height', true)] }] }; }
      const i = r.int(1, K - 2), part = e.counts.slice(0, i + 1), v = sumOf(part), lim = (i + 1) * e.size;
      return { kind, ask: <>{sumOf(e.counts)} children tell us how many minutes it takes them to get to school. <Hl>How many take less than {lim} minutes?</Hl></>, pic: <HistP e={e} s={{ n: 1, cnt: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>Less than {lim} minutes: these are the first {part.length} bars. {part.join(' plus ')} is <V>{v}</V>.</>, pic: <HistP e={e} s={{ n: 1, cnt: 1, at: i, to: 1, lit: 1 }} />, work: [nn(`[${part.join(' + ')}] = ^${v}^`, 'plus', true)] }] };
    }
    case 'mad': {
      const d0 = r.pick(DEVS), m = r.int(6, 7), vals = r.shuffle(d0.map(x => x + m)), s = sorted(vals), d = s.map(x => Math.abs(x - m)), D = sumOf(d), v = madOf(s), e = { vals: s, lo: 0, hi: 12 };
      return { kind, ask: <>The mean of these {s.length} numbers is {m}. <Hl>How far are they from it on average?</Hl> That is the mean absolute deviation.</>, pic: <Far e={e} s={{ n: 1, mean: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>How far is each one from {m}? The distances are {d.join(', ')}. Together they are {D}, and {D} divided by {s.length} is <V>{v}</V>.</>, pic: <Far e={e} s={{ n: 1, mean: 1, dev: 1 }} />, work: [nn(`~${d.join(' + ')}~ = ~${D}~`, 'Together'), nn(`~${D}~ ÷ ${s.length} = ^${v}^`, 'divided', true)] }] };
    }
    case 'boxr': case 'iqr': {
      const vals = boxed(r), F = fiveOf(vals), q: BoxLook = { med: 1, q: 1, ends: 1, box: 1, hush: 1 }, all: BoxLook = { med: 1, q: 1, ends: 1, box: 1 };
      if (kind === 'iqr') { const v = F[3] - F[1]; return { kind, ask: <>Here is a box plot. <Hl>How long is the box?</Hl> That is the interquartile range.</>, pic: <BoxP vals={vals} bare s={q} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>The box begins at {F[1]} and ends at {F[3]}. {F[3]} minus {F[1]} is <V>{v}</V>.</>, pic: <BoxP vals={vals} bare s={{ ...all, iqr: 1 }} />, work: [nn(`~${F[3]}~ − ~${F[1]}~ = ^${v}^`, 'minus', true)] }] }; }
      const w = r.int(0, 3), v = w === 0 ? F[2] : w === 1 ? F[4] : w === 2 ? F[4] - F[0] : F[0], what = ['What is the median?', 'What is the greatest number?', 'What is the range?', 'What is the least number?'][w];
      return { kind, ask: <>Here is a box plot. <Hl>{what}</Hl></>, pic: <BoxP vals={vals} bare s={q} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: w === 0 ? <>The gold line inside the box is the median. It stands over <V>{v}</V>.</> : w === 1 ? <>The line on the right ends at the greatest number: <V>{v}</V>.</> : w === 2 ? <>It goes from {F[0]} to {F[4]}. {F[4]} minus {F[0]} is <V>{v}</V>.</> : <>The line on the left ends at the least number: <V>{v}</V>.</>, pic: <BoxP vals={vals} bare s={all} />, work: [nn(w === 2 ? `${F[4]} − ${F[0]} = ^${v}^` : w ? `^${v}^` : `the median: {${v}}`, w === 0 ? 'over' : w === 1 ? 'greatest' : w === 2 ? 'minus' : 'least', true)] }] };
    }
    case 'quarter': {
      const vals = boxed(r), F = fiveOf(vals), w = r.int(0, 2), P = w === 0 ? r.int(1, 4) : 0, v = ['25%', '50%', w === 2 ? '75%' : ''][w], q: BoxLook = { med: 1, q: 1, ends: 1, box: 1 };
      return { kind, ask: w === 0 ? <>One part of this box plot is green, from {F[P - 1]} to {F[P]}. <Hl>How much of the data is in it, about?</Hl></> : w === 1 ? <>Here is a box plot. <Hl>How much of the data is inside the box, about?</Hl></> : <>Here is a box plot. <Hl>How much of the data is greater than {F[1]}, about?</Hl></>, pic: <BoxP vals={vals} bare s={{ ...q, ...(P ? { part: P } : {}) }} />, ans: { t: 'choice', v, opts: r.shuffle(['25%', '50%', '75%', '10%']) }, answer: v,
        steps: [{ text: w === 0 ? <>The five numbers cut the data into four parts, with just as many in each. One part is a quarter: <V>25%</V>. How long it is does not matter!</> : w === 1 ? <>The box has two of the four parts in it, one on each side of the median. Two quarters are <V>50%</V>.</> : <>{F[1]} is the first quartile. Three of the four parts are on its right. Three quarters are <V>75%</V>.</>, pic: <BoxP vals={vals} bare s={{ ...q, ...(P ? { part: P } : {}) }} />, work: [nn(w === 0 ? '^25%^ in each part' : w === 1 ? '25% + 25% = ^50%^' : '3 · 25% = ^75%^', w === 0 ? 'quarter' : w === 1 ? 'Two' : 'Three', true)] }] };
    }
    case 'q': {
      const vals = some(r, 7, 2, hard ? 40 : 30), s = sorted(vals), F = fiveOf(vals), hi = r.int(0, 1) === 1, v = hi ? F[3] : F[1], part = hi ? s.slice(4) : s.slice(0, 3);
      return { kind, ask: <><Hl>What is the {hi ? 'third' : 'first'} quartile of these numbers?</Hl></>, pic: <Row vals={vals} s={{ n: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>In order, the median is {F[2]}. The {hi ? 'upper' : 'lower'} half is {part.join(', ')}. And the middle of this half is <V>{v}</V>.</>, pic: <Row vals={vals} s={{ n: 1, sort: 1, mid: 1, q: 1 }} />, work: [nn(`{${F[2]}} in the middle`, 'median'), nn(`[${part.join(', ')}]`, 'half'), nn(`Q${hi ? 3 : 1} = ^${v}^`, 'this', true)] }] };
    }
    case 'miss': {
      for (;;) {
        const N = r.int(3, 5), m = r.int(4, 12), know = Array.from({ length: N - 1 }, () => r.int(1, 2 * m - 1)), S = sumOf(know), v = N * m - S; if (v < 1 || v > 2 * m + 4 || v === m) continue;
        return { kind, ask: <>The mean of {N} numbers is {m}. {N - 1} of them are {know.slice(0, -1).join(', ')} and {know[N - 2]}. <Hl>What is the last one?</Hl></>, pic: <Put t={`${know.map(x => `[${x}]`).join(', ')}, ?`} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>All {N} together must be {N} times {m}, that is {N * m}. We already have {S}. {N * m} minus {S} is <V>{v}</V>.</>, pic: <Put t={`${know.map(x => `[${x}]`).join(', ')}, ^${v}^`} />, work: [nn(`${N} · <${m}> = ${N * m}`, 'times'), nn(`${know.join(' + ')} = [${S}]`, 'have'), nn(`${N * m} − [${S}] = ^${v}^`, 'minus', true)] }] };
      }
    }
    case 'which': {
      const b = r.int(5, 9), low = r.shuffle([b - 1, b, b + 1, b + 2]), far = r.int(5, 9) * 10, vals = [...low, far], w = r.int(0, 2), m = r1(meanOf(vals)), d = medOf(vals);
      if (w === 2) return { kind, ask: <>The numbers are {[b - 1, b, b + 1, b + 2, b + 3].join(', ')}. The last one becomes {far}. <Hl>What is the median now?</Hl></>, pic: <Row vals={[b - 1, b, b + 1, b + 2, b + 3]} s={{ n: 1 }} />, ans: { t: 'num', v: b + 1 }, answer: `${b + 1}`, steps: [{ text: <>They are still in order, and the middle one is the same as before: <V>{b + 1}</V>. How far away the last one is does not matter to the median.</>, pic: <Row vals={[b - 1, b, b + 1, b + 2, b + 3]} s={{ n: 1, sort: 1, cut: 1, mid: 1, v: far }} />, work: [nn(`${b - 1}, ${b}, ^${b + 1}^, ${b + 2}, ${far}`, 'middle', true)] }] };
      const v = w ? 'the mean' : 'the median';
      return { kind, ask: w ? <>{low.length} numbers are {low.join(', ')}. Now {far} comes, too. <Hl>What does it change more, the mean or the median?</Hl></> : <>{vals.length} children get this pocket money, in dollars: {vals.join(', ')}. <Hl>What tells us better how much they usually get?</Hl></>, pic: <Row vals={vals} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: ['the mean', 'the median'] }, answer: v,
        steps: [{ text: w ? <>The median only moves one place: now it is {d}. But the mean shares all of it, and jumps up to {m}. So it is <V>the mean</V>.</> : <>{far} is far away from all the others. It pulls the mean up to {m}, and nobody gets that much. The median is {d}, close to most of them. So it is <V>the median</V>.</>, pic: <Row vals={vals} s={{ n: 1, sort: 1, cut: 1, mid: 1 }} />, work: w ? [nn(`median: {${d}}`, 'median'), nn(`mean: <${m}>`, 'mean', true)] : [nn(`mean: <${m}>`, 'mean'), nn(`median: {${d}}`, 'median', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 4), who = r.pick(NAMES), none = 'No mistake', v3 = mixed(r, 5, 2, 20), s3 = sorted(v3), u = r.pick(UNEVEN).map(x => x + r.int(4, 6));
      const t = r.int(2, 5), z = [0, t * 2, t * 4], five = sumOf(u) % 5 === 0 ? u : UNEVEN[0].map(x => x + 5), T = sumOf(five);
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`the median of ${v3.join(', ')}`, [v3.join(', '), `in the middle: ${v3[2]}`], 0, <>Line 1 is not in order. First we sort them, then we look at the middle.</>, `${s3.join(', ')}: ${medOf(v3)}`]
        : w === 1 ? [`the mean of ${five.join(', ')}`, [`${five.join(' + ')} = ${T}`, `${T} ÷ 4 = ${T / 4}`], 1, <>Line 2 divides by 4. But there are 5 numbers, so we share it between 5.</>, `${T} ÷ 5 = ${T / 5}`]
          : w === 2 ? [`the mean of ${z.join(', ')}`, [`${z.join(' + ')} = ${t * 6}`, `${t * 6} ÷ 2 = ${t * 3}`], 1, <>Line 2 forgets the zero. Zero is a number, too, so there are 3 of them.</>, `${t * 6} ÷ 3 = ${t * 2}`]
            : w === 3 ? [`the range of ${v3.join(', ')}`, [`the greatest: ${s3[4]}`, `${s3[4]} − ${v3[0] === s3[0] ? s3[1] : v3[0]} = ${s3[4] - (v3[0] === s3[0] ? s3[1] : v3[0])}`], 1, <>Line 2 does not take away the least number. The least one is {s3[0]}.</>, `${s3[4]} − ${s3[0]} = ${s3[4] - s3[0]}`]
              : [`the mean of ${five.join(', ')}`, [`${five.join(' + ')} = ${T}`, `${T} ÷ 5 = ${T / 5}`], -1, <>All of them together, then shared between 5. Every line is right.</>, `${T / 5}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{who} looked for {task}. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The right way: {right}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'right', true)] }] };
    }
  }
}
export const DT_LEVELS: { id: string; label: string; color: string; kinds: DtKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['stat', 'read', 'most', 'range'], lv: 0, what: 'questions with many answers, dot plots, the range' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['median', 'mean', 'atleast', 'hist'], lv: 1, what: 'the median, the mean, histograms' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['even', 'mad', 'boxr', 'quarter', 'histsum'], lv: 2, what: 'two in the middle, how far from the mean, box plots' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['miss', 'q', 'iqr', 'which', 'mean', 'slip'], lv: 3, what: 'a number is missing, quartiles, mean or median, find the mistake' },
];
