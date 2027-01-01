"use client";

// (it. 1235) Samples, grade 7 (7.SP.1–4): a few for everyone, a fair sample, an estimate, many samples, two groups, two box plots. The frame can be moved over the crowd with a
// finger. The board: grade8/eqBoard.tsx; the pictures: smGeo.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, type EqCase } from '../grade8/eqBoard';
import { EQ_OK, EQ_X } from '../grade8/eqGeo';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { E, again, big, made, same } from '../grade6/NumberLineBoard';
import { D_C, HI_C, LO_C, OK_C, Z_C } from '../grade6/nlGeo';
import { SM_C, madOf, meanOf, pct, r1, type Five } from '../grade6/dtGeo';
import { COLS, CrowdFig, PairFig, ROWS, ShareFig, TwinFig, inFrame, type Crowd, type CrowdLook, type Pair, type PairLook, type Share, type ShareLook, type Twin, type TwinLook } from './smGeo';
import { askStory, fairStory, manyStory, pairStory, shareStory, twinStory } from './smStory';

const mem = shellMem(), WHITE = '#e2e8f0', hits = (c: Crowd): number => c.ask.filter(i => c.yes.includes(i)).length;
/** 100 children, `n` say yes, 20 asked at random, `k` of them say yes; `near`: those who say yes stand more and more to the right */
export function crowdOf(g: Rng, n: number, k: number, near = false): Crowd {
  const all = Array.from({ length: COLS * ROWS }, (_, i) => i), yes = new Set<number>();
  if (near) { const w = (i: number): number => { const c = i % COLS; return c >= 16 ? 18 : c >= 12 ? 9 : c >= 7 ? 6 : 1; }, many = [0, 0, 0, 0]; for (const i of g.shuffle(all).sort((a, b) => w(b) - w(a))) { const z = [18, 9, 6, 1].indexOf(w(i)), most = [18, 9, n - 29, 2][z]; if (many[z] < most && yes.size < n) { yes.add(i); many[z]++; } } }
  else g.shuffle(all).slice(0, n).forEach(i => yes.add(i));
  const a = g.shuffle([...yes]), b = g.shuffle(all.filter(i => !yes.has(i)));
  return { yes: [...yes].sort((x, y) => x - y), ask: [...a.slice(0, k), ...b.slice(0, 20 - k)] };
}
/** ten results each time, in percent: samples of 10 children, samples of 50 */
export const RUNS: readonly { truth: number; a: readonly number[]; b: readonly number[] }[] = [{ truth: 60, a: [40, 60, 70, 50, 80, 60, 30, 70, 90, 50], b: [60, 55, 65, 60, 60, 70, 55, 50, 60, 65] }, { truth: 40, a: [40, 20, 60, 30, 50, 10, 40, 70, 30, 50], b: [40, 45, 35, 40, 50, 40, 30, 35, 45, 40] }, { truth: 50, a: [50, 30, 70, 40, 60, 80, 20, 50, 60, 40], b: [50, 55, 45, 50, 60, 50, 45, 40, 55, 50] }];
export const WHO: readonly { names: readonly [string, string]; what: string }[] = [{ names: ['Class', 'Team'], what: 'push-ups' }, { names: ['Cats', 'Dogs'], what: 'hours of sleep' }, { names: ['Mon', 'Fri'], what: 'goals in training' }, { names: ['Shade', 'Sun'], what: 'flowers on a plant' }];
/** ten numbers around their mean, on average 1 or 2 away from it */
export const AROUND: Record<1 | 2, readonly (readonly number[])[]> = { 1: [[-2, -1, -1, -1, 0, 0, 1, 1, 1, 2], [-2, -2, -1, 0, 0, 0, 1, 1, 1, 2]], 2: [[-3, -3, -2, -1, -1, 1, 1, 2, 3, 3], [-4, -2, -2, -1, -1, 1, 1, 2, 2, 4], [-3, -2, -2, -2, -1, 1, 2, 2, 2, 3]] };
export function pairOf(g: Rng, mad: 1 | 2, times: number, flip = false): Pair { const pool = AROUND[mad], a = g.pick([...pool]), b = g.pick([...pool]), m = mad * 2 + g.int(1, 3), d = mad * times, w = g.pick([...WHO]), A = g.shuffle(a.map(x => x + m)), B = g.shuffle(b.map(x => x + m + d)), hi = m + d + mad * 2 + 1; return { a: flip ? B : A, b: flip ? A : B, names: w.names, what: w.what, lo: 0, hi }; }
export const TWINS: readonly Twin[] = [{ a: [2, 5, 7, 9, 13], b: [4, 9, 12, 14, 18], names: ['7A', '7B'], lo: 0, hi: 20, what: 'points in the quiz' }, { a: [1, 3, 5, 9, 12], b: [6, 8, 10, 12, 15], names: ['Mia', 'Leo'], lo: 0, hi: 16, what: 'points in a game' }, { a: [6, 10, 13, 15, 19], b: [2, 4, 6, 9, 14], names: ['Bus', 'Bike'], lo: 0, hi: 20, what: 'minutes to get to school' }, { a: [3, 6, 8, 10, 14], b: [5, 11, 14, 17, 19], names: ['Ana', 'Sam'], lo: 0, hi: 20, what: 'pages read a day' }];

function askCase(c: Crowd, name: string, col: string): EqCase {
  const k = hits(c), n = c.ask.length, p = pct(k, n);
  return made(name, col, ['100 children', `we ask ${n} of them`, `<${k}> of ${n} = ^${p}%^`], (s, q) => <CrowdFig c={c} s={s as CrowdLook} {...q} />, { story: q => askStory(c, q),
    lines: [{ head: name, c: col, l: 'a few speak for everyone' }, { id: 'p', k: 'the population', kc: WHITE, l: 'all 100 children' }, { id: 's', k: 'the sample', kc: LO_C, l: `the ${n} we ask` }, { id: 'k', k: 'they say yes', kc: HI_C, l: `${k} of ${n}` }, big('so we think', `about ${p}% of all`)],
    steps: [{ s: { all: 1 }, at: 0, key: 'Ask 20 of them', icon: 'plus', c: EQ_X, note: 'Do they like the new playground?' }, { s: { all: 1, pick: 1 }, at: 1, key: 'What do they say?', icon: 'eye', c: EQ_OK, note: 'We pick them at random.' }, again({ all: 1, pick: 1, know: 1 }, 2, 'Warm: yes. Blue: no.')] });
}
function fairCase(c: Crowd, name: string, col: string): EqCase {
  const k = hits(c), n = c.ask.length, far = inFrame(c, 16) * 5, p = pct(k, n), all: CrowdLook = { all: 1, win: 1, rnd: 1, truth: 1, x: 16 };
  return made(name, col, ['who likes soccer?', `at the field: {${far}%}`, `at random: ^${p}%^`, `everyone: <${c.yes.length}%>`], (s, q, set) => <CrowdFig c={c} s={s as CrowdLook} onWin={set ? x => set({ ...all, rnd: 0, x }) : undefined} {...q} />, { story: q => fairStory(c, q), from: { all: 1, win: 0, rnd: 0 },
    lines: [{ head: name, c: col, l: 'who do we ask?' }, { id: 'w', k: 'at the field', kc: Z_C, l: `${far}% like soccer` }, { id: 'b', k: 'not fair', kc: '#e39a9a', l: 'the others are not there' }, { id: 'r', k: 'at random', kc: OK_C, l: 'the same chance for everyone' }, big('much closer', `${p}%, really ${c.yes.length}%`)],
    steps: [{ s: { all: 1, win: 0, x: 16 }, at: 0, key: 'Ask at the field', icon: 'eye', c: EQ_X, note: 'We could ask only the ones at the soccer field.' }, { s: { all: 1, win: 1, x: 16 }, at: 1, key: 'Ask at random', icon: 'share', c: EQ_OK, note: 'So many? They are at the field because they like it.' }, { s: { all: 1, win: 1, rnd: 1, x: 16 }, at: 2, key: 'Ask everyone', icon: 'check', c: EQ_X, note: 'Here and there, all over the crowd.' }, again(all, 3, 'Move the frame: the place changes the answer.')],
    free: { said: s => E(`in the frame: {${inFrame(c, s.x ?? 16) * 5}%}`), note: s => { const d = Math.abs(inFrame(c, s.x ?? 16) * 5 - c.yes.length); return d < 8 ? 'Here it is close, but that is only luck.' : `${d}% away from the truth: this place is not fair.`; } } });
}
function shareCase(e: Share, name: string, col: string): EqCase {
  const p = pct(e.k, e.n), v = (e.k * e.N) / e.n;
  return made(name, col, [`<${e.k}> of ${e.n}`, `<${e.k}> ÷ ${e.n} = {${p}%}`, `{${p}%} of ${e.N} = ^${v}^`], (s, q) => <ShareFig e={{ ...e, k: s.v ?? e.k }} s={s as ShareLook} {...q} />, { story: q => shareStory(e, q),
    lines: [{ head: name, c: col, l: 'the same share' }, { id: 's', k: 'the sample', kc: HI_C, l: `${e.k} of ${e.n} walk` }, { id: 'p', k: 'the share', kc: Z_C, l: `${e.k} ÷ ${e.n} = ${p / 100} = ${p}%` }, { id: 'n', k: 'everyone', kc: LO_C, l: `${e.N} children` }, big('about', `${p / 100} · ${e.N} = ${v}`)],
    steps: [{ s: { one: 1, part: 1, xv: e.k }, at: 0, key: 'What share is it?', icon: 'eye', c: EQ_X, note: `${e.k} of ${e.n} children walk to school.` }, { s: { one: 1, part: 1, two: 1, xv: e.k }, at: 1, key: 'And for everyone?', icon: 'next', c: EQ_OK, note: `${e.N} children are in the whole school.` }, again({ one: 1, part: 1, two: 1, ans: 1, xv: e.k }, 2, 'An estimate: about so many, not exactly.')],
    tries: { sides: same, plate: v => [true, `about ${Math.round((v * e.N) / e.n)}`], look: v => ({ v, one: 1, part: 1, two: 1, ans: 1 }), name: v => `${v} of ${e.n}`, note: v => `${pct(v, e.n)}% of ${e.N} is ${(v * e.N) / e.n}.`, lo: 1, hi: e.n, step: 1 } });
}
function manyCase(e: Pair, name: string, col: string): EqCase {
  const a = Math.min(...e.a), b = Math.max(...e.a), x = Math.min(...e.b), y = Math.max(...e.b);
  return made(name, col, ['10 samples, 10 answers', `10 children: [${a}% to ${b}%]`, `50 children: <${x}% to ${y}%>`], (s, q) => <PairFig e={e} s={s as PairLook} {...q} />, { story: q => manyStory(e, q),
    lines: [{ head: name, c: col, l: 'again and again' }, { id: 'd', k: 'one dot', kc: LO_C, l: 'is one sample' }, { id: 'v', k: '10 children', kc: LO_C, l: `from ${a}% to ${b}%` }, { id: 'b', k: '50 children', kc: HI_C, l: `from ${x}% to ${y}%` }, big('a bigger sample', 'is closer')],
    steps: [{ s: {}, at: 0, key: 'Ask 10, ten times', icon: 'again', c: EQ_X, note: 'How many percent say yes?' }, { s: { a: 1 }, at: 1, key: 'Ask 50, ten times', icon: 'again', c: EQ_OK, note: 'Every sample says something else.' }, { s: { a: 1, b: 1 }, at: 2, key: 'What is the truth?', icon: 'eye', c: EQ_X, note: 'Now they stand closer together.' }, again({ a: 1, b: 1, truth: 1 }, 2, 'All of them lie around the truth.')] });
}
function pairCase(e: Pair, name: string, col: string): EqCase {
  const a = meanOf(e.a), b = meanOf(e.b), m = madOf(e.a), d = Math.abs(a - b);
  return made(name, col, ['two groups', `the means: [${r1(a)}] and <${r1(b)}>`, `${Math.max(a, b)} − ${Math.min(a, b)} = ^${d}^`, `^${d}^ = ${d / m} · ~${m}~`], (s, q) => <PairFig e={e} s={{ gap: 0, hop: 0, ...s } as PairLook} {...q} />, { story: q => pairStory(e, q),
    lines: [{ head: name, c: col, l: 'how different are they?' }, { id: 'g', k: 'the same scale', kc: WHITE, l: e.what ?? '' }, { id: 'm', k: 'the means', kc: Z_C, l: `${a} and ${b}` }, { id: 'd', k: 'apart', kc: OK_C, l: `${d}` }, { id: 'a', k: 'from their mean', kc: D_C, l: `on average ${m}` }, big('so', `${d} = ${d / m} · ${m}`)],
    steps: [{ s: { a: 1, b: 1 }, at: 0, key: 'Find the means', icon: 'eye', c: EQ_X, note: `${e.names[0]} over ${e.names[1]}.` }, { s: { a: 1, b: 1, mean: 1 }, at: 1, key: 'How far apart?', icon: 'move', c: EQ_OK, note: 'One mean for each group.' }, { s: { a: 1, b: 1, mean: 1, gap: 1 }, at: 2, key: 'Is that much?', icon: 'check', c: EQ_X, note: `The means are ${d} apart.` }, again({ a: 1, b: 1, mean: 1, gap: 1, hop: 1 }, 3, `On average a dot is ${m} away from its mean. ${d} is ${d / m} times that.`)] });
}
function twinCase(e: Twin, name: string, col: string): EqCase {
  const m = e.a[2], n = e.b[2], L = (q: Five): number => q[3] - q[1], over = Math.min(e.a[3], e.b[3]) > Math.max(e.a[1], e.b[1]), all: TwinLook = { a: 1, b: 1, med: 1, gap: 1, len: 1 };
  return made(name, col, [`[${e.names[0]}] and <${e.names[1]}>`, `the medians: {${m}} and {${n}}`, `the boxes: ~${L(e.a)}~ and ~${L(e.b)}~ long`], (s, q) => <TwinFig e={e} s={s as TwinLook} {...q} />, { story: q => twinStory(e, q),
    lines: [{ head: name, c: col, l: 'the middle, then the spread' }, { id: 'm', k: 'the medians', kc: Z_C, l: `${m} and ${n}, ${Math.abs(m - n)} apart` }, { id: 'l', k: 'the boxes', kc: D_C, l: `${L(e.a)} and ${L(e.b)} long` }, big('the boxes overlap', over ? 'a little' : 'not at all')],
    steps: [{ s: { a: 1, b: 1 }, at: 0, key: 'Compare the middle', icon: 'eye', c: EQ_X, note: `${e.names[0]} and ${e.names[1]}: ${e.what}.` }, { s: { a: 1, b: 1, med: 1, gap: 1 }, at: 1, key: 'Compare the boxes', icon: 'box', c: EQ_OK, note: 'The gold line is the median.' }, again(all, 2, 'A longer box: its numbers are more spread out.')] });
}

export default function SamplesBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6571 + 7), k = g.int(7, 15), R = g.pick([...RUNS]), K = g.pick([5, 6, 7, 8, 9, 11, 12, 13]), y = g.int(42, 48);
    return [askCase(crowdOf(g, k * 5 + g.int(-4, 4), k), 'A sample', LO_C), fairCase(crowdOf(g, y, g.pick([8, 9, 10]), true), 'Fair or not?', '#e3b85f'), shareCase({ k: K, n: 20, N: g.pick([200, 300, 400, 500, 600]) }, 'For everyone', '#e0a182'), manyCase({ a: R.a, b: R.b, truth: R.truth, names: ['10', '50'], lo: 0, hi: 100, unit: 5, end: '%' }, 'Many samples', '#b9a3e3'), pairCase(pairOf(g, g.pick([1, 2] as const), g.int(2, 3)), 'Two groups', SM_C), twinCase(g.pick([...TWINS]), 'Two box plots', '#dba9b8')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
