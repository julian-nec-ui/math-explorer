"use client";

// (it. 1235) the questions of Samples (grade 7: 7.SP.1–4) for Show me, Try it and the test. Beginner: who are all, who is asked, the share of a sample. Medium: a fair sample, an
// estimate for everyone. Advanced: many samples, two groups, two box plots. Pro: how many mean distances apart, back to the sample, what we can say, somebody's mistake
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { nlRoom } from '../../operations/grade6/nlGeo';
import { madOf, meanOf, pct, sumOf } from '../../operations/grade6/dtGeo';
import { CrowdFig, PairFig, ShareFig, TwinFig, type Crowd, type CrowdLook, type Pair, type PairLook, type Share, type ShareLook, type Twin, type TwinLook } from '../../operations/grade7/smGeo';
import { RUNS, TWINS, crowdOf, pairOf } from '../../operations/grade7/SamplesBoard';
import { NAMES, V, pickOf } from './bxModel';
import { nn } from './nlModel';
import { Put } from './poModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type SmKind = 'who' | 'fair' | 'rate' | 'est' | 'size' | 'vary' | 'mid' | 'two' | 'mads' | 'boxm' | 'boxl' | 'say' | 'back' | 'slip';
const Hl = hlOf('bg-[#8ecbb4]/[0.17] shadow-[inset_0_-0.14em_0_rgba(142,203,180,0.8)]');
export const CrowdP = ({ c, s }: { c: Crowd; s: CrowdLook }): ReactElement => <CrowdFig c={c} s={s} {...nlRoom()} />;
export const ShareP = ({ e, s }: { e: Share; s: ShareLook }): ReactElement => <ShareFig e={e} s={s} {...nlRoom()} />;
export const PairP = ({ e, s }: { e: Pair; s: PairLook }): ReactElement => <PairFig e={e} s={s} {...nlRoom()} />;
export const TwinP = ({ e, s }: { e: Twin; s: TwinLook }): ReactElement => <TwinFig e={e} s={s} {...nlRoom()} />;
export const runPair = (i: number): Pair => ({ a: RUNS[i].a, b: RUNS[i].b, truth: RUNS[i].truth, names: ['10', '50'], lo: 0, hi: 100, unit: 5, end: '%' });
type Ask = { all: string; some: string; q: string; good: string; bad: string[] };
/** who should be asked, and where somebody asks only the wrong ones */
const ASK: readonly Ask[] = [
  { all: 'all students of the school', some: '40 students, picked by lot', q: 'which sport the students like best', good: '40 students, picked by lot', bad: ['the basketball team', 'my 5 best friends', 'only 6th graders'] },
  { all: 'all people in the town', some: '100 people from the phone list', q: 'how many people in town read books', good: 'every 50th name on a town list', bad: ['people in the library', 'my own family', 'people in a bookstore'] },
  { all: 'all apples in the truck', some: '30 apples, picked at random', q: 'how many apples in a truck are bad', good: '30 apples from all over', bad: ['only the top row', 'the 5 nicest ones', 'only the ones by the door'] },
  { all: 'all guests of the pool', some: '25 guests, every 10th one', q: 'what the guests of a pool eat', good: 'every 10th guest', bad: ['people in the ice cream line', 'only the small children', 'the first 3 in the morning'] },
];

export function makeSmQ(kind: SmKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const hard = lv > 1;
  switch (kind) {
    case 'who': {
      const a = r.pick(ASK), w = r.int(0, 1), v = w ? a.some : a.all;
      return { kind, ask: <>We want to know {a.q}. So we take {a.some}. <Hl>{w ? 'What is the sample?' : 'What is the population?'}</Hl></>, pic: <CrowdP c={crowdOf(r, 45, 9)} s={{ all: 1, pick: 1 }} />, ans: { t: 'choice', v, opts: r.shuffle([a.all, a.some]) }, answer: v,
        steps: [{ text: w ? <>The sample is only the ones we really look at: <V>{a.some}</V>.</> : <>The population is all of them, also the ones we don’t look at: <V>{a.all}</V>.</>, pic: <CrowdP c={crowdOf(r, 45, 9)} s={{ all: 1, pick: 1 }} />, work: [nn(w ? 'sample: ^a part^' : 'population: ^all^', w ? 'sample' : 'population', true)] }] };
    }
    case 'fair': {
      const a = r.pick(ASK), v = a.good;
      return { kind, ask: <>We want to know {a.q}. <Hl>What is a fair sample?</Hl></>, pic: <CrowdP c={crowdOf(r, 45, 9)} s={{ all: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, a.bad) }, answer: v,
        steps: [{ text: <>Everyone must have the same chance to be in it. That works only with <V>{a.good}</V>. In the others some are left out from the start.</>, pic: <CrowdP c={crowdOf(r, 45, 9)} s={{ all: 1, pick: 1, know: 1 }} />, work: [nn('^the same chance^', 'chance', true)] }] };
    }
    case 'rate': {
      const n = r.pick(hard ? [20, 25, 40, 50] : [10, 20, 50]), step = n === 40 ? 2 : 1, k = r.int(Math.ceil(n * 0.15 / step), Math.floor(n * 0.9 / step)) * step, v = pct(k, n);
      return { kind, ask: <>In a sample of {n} children, {k} have a bike. <Hl>How many percent is that?</Hl></>, pic: <ShareP e={{ k, n, N: 0 }} s={{ one: 1, part: 0 }} />, ans: { t: 'num', v }, answer: `${v}%`, steps: [{ text: <>{k} divided by {n} is {v / 100}. As a percent that is <V>{v}%</V>.</>, pic: <ShareP e={{ k, n, N: 0 }} s={{ one: 1, part: 1 }} />, work: [nn(`<${k}> ÷ ${n} = ${v / 100}`, 'divided'), nn(`${v / 100} = ^${v}%^`, 'percent', true)] }] };
    }
    case 'est': {
      const n = r.pick([10, 20, 25, 50]), k = r.int(Math.ceil(n * 0.2), Math.floor(n * 0.8)), N = n * r.pick(hard ? [12, 16, 24, 30, 45] : [4, 5, 10, 20]), v = (k * N) / n, t = N / n, w = r.int(0, 2), [who, do1] = ([['students', 'come by bus'], ['fish in the pond', 'are red'], ['cars in the town', 'are white']] as const)[w];
      return { kind, ask: <>We look at a random sample of {n} {who}: {k} of them {do1}. There are {N} {who} in all. <Hl>About how many of them {do1}?</Hl></>, pic: <ShareP e={{ k, n, N }} s={{ one: 1, part: 1, two: 1 }} />, ans: { t: 'num', v }, answer: `about ${v}`, steps: [{ text: <>{N} is {t} times as many as {n}. So we take {k} times {t}, too: about <V>{v}</V>.</>, pic: <ShareP e={{ k, n, N }} s={{ one: 1, part: 1, two: 1, ans: 1 }} />, work: [nn(`${N} ÷ ${n} = {${t}}`, 'times'), nn(`<${k}> · {${t}} = ^${v}^`, 'about', true)] }] };
    }
    case 'size': {
      const i = r.int(0, 2), [a, b] = r.pick([[10, 200], [20, 500], [15, 300], [25, 400]] as const), w = r.int(0, 1), who = r.shuffle([...NAMES]), v = w ? who[1] : 'the big samples';
      return { kind, ask: w ? <>{who[0]} asks {a} people, {who[1]} asks {b}, both at random. <Hl>Whose result can we trust more?</Hl></> : <>Ten random samples of 10 children, and ten of 50. <Hl>Which results are closer to each other?</Hl></>, pic: w ? <Put t={`[${a}] people, or <${b}> people?`} /> : <PairP e={runPair(i)} s={{ a: 1, b: 1 }} />, ans: { t: 'choice', v, opts: w ? [who[0], who[1]] : ['the small samples', 'the big samples'] }, answer: v,
        steps: [{ text: <>The bigger a random sample is, the less it depends on luck. So its result is closer to the truth: <V>{v}</V>.</>, pic: <PairP e={runPair(i)} s={{ a: 1, b: 1, truth: 1 }} />, work: [nn('bigger: ^closer^', 'closer', true)] }] };
    }
    case 'vary': {
      for (;;) {
        const n = r.pick([3, 4]), m = r.int(5, 12) * 5, d = Array.from({ length: n - 1 }, () => r.int(-3, 3) * 5), last = -sumOf(d), x = [...d, last].map(z => z + m); if (Math.abs(last) > 20 || new Set(x).size < n || Math.min(...x) < 5) continue;
        return { kind, ask: <>{n} random samples of the same size say: {x.slice(0, -1).map(z => `${z}%`).join(', ')} and {x[n - 1]}%. <Hl>What is the best estimate, in percent?</Hl> Take their mean.</>, pic: <Put t={x.map(z => `[${z}%]`).join(', ')} />, ans: { t: 'num', v: m }, answer: `${m}%`, steps: [{ text: <>Together that is {sumOf(x)}. And {sumOf(x)} divided by {n} is {m}. So about <V>{m}%</V>.</>, pic: <Put t={`${x.map(z => `[${z}%]`).join(', ')}: {${m}%}`} />, work: [nn(`${x.join(' + ')} = ${sumOf(x)}`, 'Together'), nn(`${sumOf(x)} ÷ ${n} = ^${m}^`, 'divided', true)] }] };
      }
    }
    case 'mid': case 'two': case 'mads': {
      const M = r.pick([1, 2] as const), e = pairOf(r, M, r.int(1, hard ? 4 : 3), r.int(0, 1) === 1), a = meanOf(e.a), b = meanOf(e.b), d = Math.abs(a - b), up = a > b ? 0 : 1;
      if (kind === 'mid') { const v = e.names[up]; return { kind, ask: <>Two groups, and their {e.what}. <Hl>Which group has the greater mean?</Hl></>, pic: <PairP e={e} s={{ a: 1, b: 1 }} />, ans: { t: 'choice', v, opts: [...e.names] }, answer: v, steps: [{ text: <>The dots of <V>{v}</V> stand more to the right. Their mean is {Math.max(a, b)}, the other one is {Math.min(a, b)}.</>, pic: <PairP e={e} s={{ a: 1, b: 1, mean: 1 }} />, work: [nn(`[${a}] and <${b}>`, 'mean', true)] }] }; }
      if (kind === 'two') return { kind, ask: <>The mean of {e.names[0]} is {a}, the mean of {e.names[1]} is {b}. <Hl>How far apart are the two means?</Hl></>, pic: <PairP e={e} s={{ a: 1, b: 1 }} />, ans: { t: 'num', v: d }, answer: `${d}`, steps: [{ text: <>We take the smaller one from the greater one: {Math.max(a, b)} minus {Math.min(a, b)} is <V>{d}</V>.</>, pic: <PairP e={e} s={{ a: 1, b: 1, mean: 1, gap: 1 }} />, work: [nn(`${Math.max(a, b)} − ${Math.min(a, b)} = ^${d}^`, 'minus', true)] }] };
      if (d / M < 1.5) return makeSmQ(kind, r, lv);
      return { kind, ask: <>The means are {a} and {b}. On average a dot is {M} away from its own mean. <Hl>How many times {M} are the two means apart?</Hl></>, pic: <PairP e={e} s={{ a: 1, b: 1, mean: 1, gap: 1 }} />, ans: { t: 'num', v: d / M }, answer: `${d / M}`, steps: [{ text: <>The means are {d} apart. {d} divided by {M} is <V>{d / M}</V>. That is at least two times, so the groups are really different.</>, pic: <PairP e={e} s={{ a: 1, b: 1, mean: 1, gap: 1, hop: 1 }} />, work: [nn(`${Math.max(a, b)} − ${Math.min(a, b)} = ${d}`, 'apart'), nn(`${d} ÷ ~${M}~ = ^${d / M}^`, 'divided', true)] }] };
    }
    case 'boxm': case 'boxl': {
      const t = r.pick(TWINS), e: Twin = r.int(0, 1) ? t : { ...t, a: t.b, b: t.a, names: [t.names[1], t.names[0]] }, L = [e.a[3] - e.a[1], e.b[3] - e.b[1]], M = [e.a[2], e.b[2]];
      if (kind === 'boxm') { const w = r.int(0, 1), d = Math.abs(M[0] - M[1]), v = e.names[M[0] > M[1] ? 0 : 1], all: TwinLook = { a: 1, b: 1, med: 1, gap: 1 }; return w ? { kind, ask: <>Here are two box plots. <Hl>How far apart are the medians?</Hl></>, pic: <TwinP e={e} s={{ a: 1, b: 1 }} />, ans: { t: 'num', v: d }, answer: `${d}`, steps: [{ text: <>The gold lines stand over {M[0]} and {M[1]}. {Math.max(...M)} minus {Math.min(...M)} is <V>{d}</V>.</>, pic: <TwinP e={e} s={all} />, work: [nn(`{${Math.max(...M)}} − {${Math.min(...M)}} = ^${d}^`, 'minus', true)] }] } : { kind, ask: <>Here are two box plots. <Hl>Which one has the greater median?</Hl></>, pic: <TwinP e={e} s={{ a: 1, b: 1 }} />, ans: { t: 'choice', v, opts: [...e.names] }, answer: v, steps: [{ text: <>The gold lines are the medians: {M[0]} and {M[1]}. So it is <V>{v}</V>.</>, pic: <TwinP e={e} s={all} />, work: [nn(`{${M[0]}} and {${M[1]}}`, 'medians', true)] }] }; }
      if (L[0] === L[1]) return makeSmQ(kind, r, lv); const v = e.names[L[0] > L[1] ? 0 : 1];
      return { kind, ask: <>Here are two box plots. <Hl>In which one are the middle numbers more spread out?</Hl></>, pic: <TwinP e={e} s={{ a: 1, b: 1 }} />, ans: { t: 'choice', v, opts: [...e.names] }, answer: v, steps: [{ text: <>We look how long the boxes are: {L[0]} and {L[1]}. The longer one is <V>{v}</V>, there the numbers are more spread out.</>, pic: <TwinP e={e} s={{ a: 1, b: 1, len: 1 }} />, work: [nn(`{${e.names[0]}}: ~${L[0]}~`, 'long'), nn(`{${e.names[1]}}: ~${L[1]}~`, 'and', true)] }] };
    }
    case 'say': {
      const p = r.int(5, 12) * 5, n = r.pick([50, 80, 100]), N = r.pick([600, 800, 1000]), who = r.pick(NAMES), w = r.int(0, 1), v = w ? `about ${p}% of all ${N}` : `nothing about all ${N}`;
      const opts = [`about ${p}% of all ${N}`, `exactly ${(N * p) / 100} students`, `nothing about all ${N}`];
      return { kind, ask: w ? <>{who} asks {n} of the {N} students, picked at random. {p}% play an instrument. <Hl>What can we say?</Hl></> : <>{who} asks {n} of the {N} students, all of them from the school band. {p}% play the drums. <Hl>What does it tell us about the school?</Hl></>, pic: <Put t={`[${n}] of ${N}: <${p}%>`} />, ans: { t: 'choice', v, opts }, answer: v,
        steps: [{ text: w ? <>The sample is random, so the share is almost the same for the whole school. But it is an estimate, never exact: <V>{v}</V>.</> : <>In the band everyone plays something. The other students had no chance to be asked. So it tells us <V>{v}</V>.</>, pic: <Put t={w ? `^about ${p}%^` : '^not a fair sample^'} />, work: [nn(w ? `^about ${p}%^` : '^not fair^', w ? 'estimate' : 'chance', true)] }] };
    }
    case 'back': {
      const k = r.int(2, 6), n = r.pick([20, 25, 30, 40]), t = r.pick([5, 8, 10, 12]), all = k * t;
      if (n % k && !hard) return makeSmQ(kind, r, lv);
      return { kind, ask: <>We catch {all} fish, mark them, and put them back. Later we catch {n}, and {k} of them have a mark. <Hl>About how many fish are in the pond?</Hl></>, pic: <ShareP e={{ k, n, N: n * t }} s={{ one: 1, part: 1 }} />, ans: { t: 'num', v: n * t }, answer: `about ${n * t}`, steps: [{ text: <>In our catch {k} are marked, in the whole pond {all}. That is {t} times as many. So all the fish are {t} times {n}, too: about <V>{n * t}</V>.</>, pic: <ShareP e={{ k, n, N: n * t }} s={{ one: 1, part: 1, two: 1, ans: 1 }} />, work: [nn(`${all} ÷ <${k}> = {${t}}`, 'times'), nn(`{${t}} · ${n} = ^${n * t}^`, 'about', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 3), who = r.pick(NAMES), none = 'No mistake', n = r.pick([20, 50]), k = r.int(n * 0.1, n * 0.4) * 2 - 1, p = pct(k, n), N = r.pick([200, 300, 400]), v0 = Math.round((N * k) / n);
      const e = pairOf(r, 2, 2), a = meanOf(e.a), b = meanOf(e.b), m = madOf(e.a);
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`${k} of ${n} say yes. How many of all ${N}?`, [`${k} ÷ ${n} = ${p / 100}`, `${p / 100} · ${n} = ${k}`], 1, <>Line 2 takes the share of the sample again. But we want all {N}.</>, `${p / 100} · ${N} = ${v0}`]
        : w === 1 ? [`${k} of ${n} say yes. How many of all ${N}?`, [`${k} say yes, ${N - k} say no`, `so ${k} of ${N}`], 0, <>Line 1 thinks all the others say no. But we have not asked them! The share stays the same.</>, `${p}% of ${N} = ${v0}`]
          : w === 2 ? [`The means are ${a} and ${b}, the mean distance is ${m}.`, [`${b} − ${a} = ${b - a}`, `${b - a} · ${m} = ${(b - a) * m} times`], 1, <>Line 2 multiplies. But we ask how many times {m} goes into {b - a}, so we divide.</>, `${b - a} ÷ ${m} = ${(b - a) / m}`]
            : [`${k} of ${n} say yes. How many of all ${N}?`, [`${k} ÷ ${n} = ${p / 100}`, `${p / 100} · ${N} = ${v0}`], -1, <>First the share of the sample, then the same share of everyone. Every line is right.</>, `about ${v0}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{task} This is what {who} wrote. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The right way: {right}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'right', true)] }] };
    }
  }
}

export const SM_LEVELS: { id: string; label: string; color: string; kinds: SmKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['who', 'rate', 'mid', 'boxm'], lv: 0, what: 'sample and population, a share, which group has more' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['fair', 'est', 'size', 'two'], lv: 1, what: 'a fair sample, an estimate for everyone, how far apart' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['est', 'vary', 'boxl', 'rate', 'mads'], lv: 2, what: 'many samples, two box plots, how different two groups are' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['back', 'say', 'mads', 'est', 'slip'], lv: 3, what: 'fish in a pond, what we can say, find the mistake' },
];
