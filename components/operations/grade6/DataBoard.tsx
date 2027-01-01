"use client";

// (it. 1234) Data, grade 6 (6.SP.1–5): a dot for every answer, the middle, the mean, how far apart, a box plot, a histogram. A tower can be made higher or lower with a finger. The
// board: grade8/eqBoard.tsx; the pictures: dtGeo.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { EqBoard, type EqCase } from '../grade8/eqBoard';
import { EQ_OK, EQ_X } from '../grade8/eqGeo';
import { rngOf } from '../../testing/model/probModel';
import { E, again, big, made, same } from './NumberLineBoard';
import { D_C, HI_C, LO_C, Z_C } from './nlGeo';
import { BoxFig, DT_C, DotsFig, FarFig, HistFig, RowFig, TowersFig, binOf, countOf, fiveOf, madOf, meanOf, medOf, modeOf, r1, sorted, sumOf, type BoxLook, type DotLook, type FarLook, type Hist, type HistLook, type RowLook, type TowerLook } from './dtGeo';
import { boxStory, dotStory, farStory, histStory, meanStory, midStory, type Asked } from './dtStory';

const mem = shellMem(), WHITE = '#e2e8f0', kids = (n: number): string => `${n} ${n === 1 ? 'child' : 'children'}`;
export const ASKS: readonly Asked[] = [{ q: 'How many books did you read this month?', one: 'book', many: 'books' }, { q: 'How many pets do you have?', one: 'pet', many: 'pets' }, { q: 'How many goals did you score?', one: 'goal', many: 'goals' }, { q: 'How many apples did you eat this week?', one: 'apple', many: 'apples' }];
/** how many children say 0, 1, 2 …: always one number that comes most often */
export const COUNTS: readonly (readonly number[])[] = [[1, 2, 4, 2, 1, 0, 2], [0, 2, 3, 5, 1, 1, 0], [2, 1, 2, 3, 5, 1, 1], [1, 4, 2, 2, 0, 1, 1], [0, 1, 1, 2, 3, 5, 2], [1, 3, 5, 1, 2, 0, 1]];
export const fromCounts = (c: readonly number[]): number[] => c.flatMap((n, v) => Array.from({ length: n }, () => v));
/** sums to zero: how far each tower is from the mean */
export const UNEVEN: readonly (readonly number[])[] = [[-2, 1, 3, -1, -1], [2, -1, -2, 3, -2], [-1, 3, -2, 1, -1], [1, -2, 4, -1, -2], [3, -1, -2, -2, 2], [-2, 2, -1, 2, -1]];
/** the same, and their distances share out evenly */
export const DEVS: readonly (readonly number[])[] = [[-3, -2, 0, 1, 4], [-4, -1, 0, 2, 3], [-3, -2, 1, 1, 3], [-4, -1, 1, 1, 3], [-2, -2, -1, 1, 4], [-5, 0, 1, 2, 2]];
/** eleven numbers with these five: the least, the quartiles, the median, the greatest */
export const eleven = ([a, b, c, d, e]: readonly number[]): number[] => { const m = (x: number, y: number, t: number): number => Math.round(x + (y - x) * t); return [a, m(a, b, 0.5), b, m(b, c, 0.34), m(b, c, 0.67), c, m(c, d, 0.34), m(c, d, 0.67), d, m(d, e, 0.5), e]; };
export const HISTS: readonly (readonly number[])[] = [[3, 7, 5, 2, 1], [2, 5, 8, 4, 2], [4, 6, 3, 2, 1], [1, 4, 6, 5, 2], [5, 8, 4, 2, 1]];
export const histOf = (c: readonly number[], from = 0, size = 10, what = 'minutes to get to school'): Hist => ({ counts: c, from, size, what });

function dotCase(vals: number[], ask: Asked, name: string, c: string): EqCase {
  const m = modeOf(vals), k = countOf(vals, m), e = { vals, lo: 0, hi: 7, what: ask.many };
  return made(name, c, [`${vals.length} answers`, `most often: ^${m}^`], (s, q) => <DotsFig e={e} s={s as DotLook} {...q} />, { story: q => dotStory(vals, ask, q),
    lines: [{ head: name, c, l: 'every answer is a dot' }, { id: 'q', k: 'we ask', kc: WHITE, l: kids(vals.length) }, { id: 'd', k: 'one dot', kc: LO_C, l: 'is one child' }, big('most often', `${m}`), { id: 'n', k: 'all the dots', kc: LO_C, l: `${vals.length} together` }],
    steps: [{ s: { xv: m }, at: 0, key: 'Put the dots down', icon: 'pencil', c: EQ_X, note: ask.q }, { s: { n: 1, xv: m }, at: 0, key: 'What comes most often?', icon: 'eye', c: EQ_OK, note: 'The same answer again goes on top.' }, again({ n: 1, at: m, lit: 1, xv: m }, 1, `${k} children say ${m}.`)],
    tries: { sides: same, plate: v => [true, kids(countOf(vals, v))], look: v => ({ n: 1, at: v, lit: 1 }), name: v => `${v} ${v === 1 ? ask.one : ask.many}`, note: v => (countOf(vals, v) ? 'The dots over the number tell us.' : 'No dot there: nobody said that.'), lo: 0, hi: 6, step: 1 } });
}
function midCase(vals: number[], name: string, c: string): EqCase {
  const s = sorted(vals), N = s.length, m = medOf(s), h = (N - 1) / 2, top = s[N - 1], all: RowLook = { n: 1, sort: 1, cut: 1, mid: 1 };
  return made(name, c, ['the middle one?', `the median: {${m}}`], (q, z) => <RowFig vals={vals} s={q as RowLook} {...z} />, { story: k => midStory(vals, k),
    lines: [{ head: name, c, l: 'the median' }, { id: 'o', k: 'in order', kc: LO_C, l: s.join(', ') }, { id: 'c', k: 'cross off', kc: '#e39a9a', l: 'one left, one right' }, big('the median', `${m}`), { id: 'h', k: 'beside it', kc: LO_C, l: `${h} smaller, ${h} greater` }, { id: 't', k: 'two in the middle', kc: Z_C, l: 'halfway between them' }],
    steps: [{ s: { n: 1, xv: top }, at: 0, key: 'Put them in order', icon: 'list', c: EQ_X, note: `${N} numbers, all mixed up.` }, { s: { n: 1, sort: 1, xv: top }, at: 0, key: 'Cross them off', icon: 'next', c: EQ_OK, note: 'From the least to the greatest.' }, again({ ...all, xv: top }, 1, 'Now make the last number greater: the median stays.')],
    tries: { sides: same, plate: () => [true, `median ${m}`], look: v => ({ ...all, v }), name: v => `last: ${v}`, note: v => (v === top ? 'These are our numbers.' : `Even with ${v} the middle one stays ${m}.`), lo: s[N - 2], hi: 40, step: 1 } });
}
function meanCase(vals: number[], name: string, c: string): EqCase {
  const N = vals.length, S = sumOf(vals), m = meanOf(vals);
  return made(name, c, ['all the same height?', `the mean: <${m}>`, `[${S}] ÷ ${N} = ^${m}^`], (s, q, set) => <TowersFig vals={vals} s={s as TowerLook} onSize={set ? v => set({ n: 1, lev: 0, line: 1, v }) : undefined} {...q} />, { story: k => meanStory(vals, k),
    lines: [{ head: name, c, l: 'the average' }, { id: 'q', k: 'we share', kc: Z_C, l: 'until all have the same' }, { id: 'm', k: 'the mean', kc: HI_C, l: `${m} for every tower` }, { id: 's', k: 'together', kc: LO_C, l: E(`${vals.join(' + ')} = [${S}]`) }, big('shared', `${S} ÷ ${N} = ${m}`)],
    steps: [{ s: { n: 1 }, at: 0, key: 'Make them the same', icon: 'move', c: EQ_X, note: `${N} towers, with ${S} blocks.` }, { s: { n: 1, lev: 1, line: 1 }, at: 1, key: 'Calculate it', icon: 'plus', c: EQ_OK, note: 'The high ones give, the low ones get.' }, again({ n: 1, line: 1 }, 2, 'Move the gold point: the mean moves, too.')],
    free: { said: s => { const t = S - vals[N - 1] + (s.v ?? 0); return E(`[${t}] ÷ ${N} = ^${r1(t / N)}^`); }, note: s => `The last tower has ${s.v}. The mean goes ${(s.v ?? 0) >= vals[N - 1] ? 'up' : 'down'} with it, but only a little.` } });
}
function farCase(vals: number[], name: string, c: string): EqCase {
  const s = sorted(vals), N = s.length, m = meanOf(s), d = s.map(v => Math.abs(v - m)), D = sumOf(d), all: FarLook = { n: 1, range: 1, mean: 1, dev: 1 };
  return made(name, c, [s.join(', '), `the mean: <${m}>`, `~${d.join(' + ')}~ = ~${D}~`, `~${D}~ ÷ ${N} = ^${madOf(s)}^`], (q, z) => <FarFig e={{ vals: s, lo: 0, hi: 12 }} s={q as FarLook} {...z} />, { story: k => farStory(s, k),
    lines: [{ head: name, c, l: 'how far from the mean' }, { id: 'r', k: 'the range', kc: D_C, l: E(`${s[N - 1]} − ${s[0]} = ~${s[N - 1] - s[0]}~`) }, { id: 'm', k: 'the mean', kc: HI_C, l: `${m}` }, { id: 'd', k: 'the distances', kc: D_C, l: d.join(', ') }, big('their mean', `${D} ÷ ${N} = ${madOf(s)}`)],
    steps: [{ s: { n: 1, range: 1 }, at: 0, key: 'Where is the mean?', icon: 'eye', c: EQ_X, note: 'The range: the greatest minus the least.' }, { s: { n: 1, range: 1, mean: 1 }, at: 1, key: 'How far is each one?', icon: 'move', c: EQ_OK, note: 'The mean is between them all.' }, { s: all, at: 2, key: 'Their mean distance', icon: 'plus', c: EQ_X, note: 'Distances: no minus.' }, again({ ...all, avg: 1 }, 3, `On average ${madOf(s)} away: the mean absolute deviation.`)] });
}
function boxCase(vals: number[], name: string, c: string): EqCase {
  const [a, b, m, d, z] = fiveOf(vals), top = z + 5 - ((z + 5) % 2), all: BoxLook = { n: 1, med: 1, q: 1, ends: 1, box: 1 };
  return made(name, c, [`the median: {${m}}`, `the quartiles: ~${b}~ and ~${d}~`, `${a}, ~${b}~, {${m}}, ~${d}~, ${z}`], (s, q) => <BoxFig e={{ vals, lo: 0, hi: top }} s={s as BoxLook} {...q} />, { story: k => boxStory(vals, k),
    lines: [{ head: name, c, l: 'five numbers' }, { id: 'm', k: 'the median', kc: Z_C, l: `${m}, in the middle` }, { id: 'q', k: 'the quartiles', kc: D_C, l: `${b} and ${d}` }, { id: 'e', k: 'the ends', kc: WHITE, l: `${a} and ${z}` }, big('the box', `from ${b} to ${d}`), { id: 'p', k: 'in the box', kc: D_C, l: 'the middle half of them' }],
    steps: [{ s: { n: 1, xv: z }, at: 0, key: 'Find the middle', icon: 'eye', c: EQ_X, note: `${vals.length} numbers in order.` }, { s: { n: 1, med: 1, xv: z }, at: 0, key: 'Cut each half', icon: 'share', c: EQ_OK, note: 'Half of them on each side.' }, { s: { n: 1, med: 1, q: 1, xv: z }, at: 1, key: 'Draw the box', icon: 'box', c: EQ_X, note: 'Four parts, with just as many in each.' }, again({ ...all, xv: z }, 2, 'Move the greatest number: the box stays.')],
    tries: { sides: same, plate: () => [true, `median ${m}`], look: v => ({ ...all, v }), name: v => `last: ${v}`, note: v => (v === z ? 'These are our numbers.' : 'Only the line on the right changes, not the box.'), lo: d + 1, hi: top, step: 1 } });
}
function histCase(e: Hist, name: string, c: string): EqCase {
  const k = e.counts.indexOf(Math.max(...e.counts)), N = sumOf(e.counts);
  return made(name, c, [`${N} children`, 'how many in each?', `${binOf(e, k)} minutes: ^${e.counts[k]}^`], (s, q) => <HistFig e={e} s={s as HistLook} {...q} />, { story: q => histStory(e, q),
    lines: [{ head: name, c, l: 'numbers in groups' }, { id: 'q', k: 'too many', kc: WHITE, l: 'different numbers' }, { id: 'g', k: 'the groups', kc: LO_C, l: `${e.size} minutes each` }, big('most of them', `${binOf(e, k)} minutes`), { id: 't', k: 'the bars', kc: LO_C, l: 'touch each other' }],
    steps: [{ s: { xv: k }, at: 0, key: 'Make the groups', icon: 'net', c: EQ_X, note: 'How many minutes does it take to get to school?' }, { s: { n: 1, xv: k }, at: 1, key: 'Count them', icon: 'check', c: EQ_OK, note: 'Everyone is in one group.' }, again({ n: 1, cnt: 1, at: k, lit: 1, xv: k }, 2, 'The highest bar has the most children.')],
    tries: { sides: same, plate: v => [true, kids(e.counts[v])], look: v => ({ n: 1, cnt: 1, at: v, lit: 1 }), name: v => `${binOf(e, v)} min`, note: v => `From ${binOf(e, v).replace('–', ' to ')} minutes: ${kids(e.counts[v])}.`, lo: 0, hi: e.counts.length - 1, step: 1 } });
}

export default function DataBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6563 + 7);
    const mixed = (v: number[]): number[] => { for (;;) { const s = g.shuffle([...v]); if (s[(s.length - 1) / 2] !== medOf(v)) return s; } };
    const row = (): number[] => { const s = new Set<number>(); while (s.size < 7) s.add(g.int(2, 19)); return mixed([...s]); };
    const M = g.int(3, 5), F = g.int(6, 7), a = g.int(1, 3), b = a + g.int(2, 4), m = b + g.int(2, 4), d = m + g.int(3, 4), z = d + g.int(3, 5);
    return [dotCase(g.shuffle(fromCounts(g.pick([...COUNTS]))), g.pick([...ASKS]), 'Dot plot', LO_C), midCase(row(), 'The middle', '#e3b85f'), meanCase(g.pick([...UNEVEN]).map(x => x + M), 'The mean', '#e0a182'), farCase(g.pick([...DEVS]).map(x => x + F), 'Spread', '#b9a3e3'), boxCase(eleven([a, b, m, d, z]), 'Box plot', '#8fcfa6'), histCase(histOf(g.pick([...HISTS])), 'Histogram', DT_C)];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
