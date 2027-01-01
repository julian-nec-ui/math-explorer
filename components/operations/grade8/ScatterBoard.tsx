"use client";

// (it. 1236) Scatter Plots, grade 8 (8.SP.1–4): two numbers make a point, up or down or neither, groups and the one far away, a line through the cloud, what it tells us, a table of
// two questions. Both ends of the line can be moved with a finger. The board: eqBoard.tsx; the pictures: spGeo.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from './boardShell';
import { EqBoard, type EqCase } from './eqBoard';
import { EQ_OK, EQ_X } from './eqGeo';
import { rngOf, type Rng } from '../../testing/model/probModel';
import { E, again, big, made, same } from '../grade6/NumberLineBoard';
import { D_C, HI_C, LO_C, OK_C, Z_C } from '../grade6/nlGeo';
import { SP_C, r1 } from '../grade6/dtGeo';
import { GridFig, PlotFig, missOf, type Dot, type Grid, type GridLook, type Line, type Plot, type PlotLook } from './spGeo';
import { farStory, fitStory, gridStory, kindStory, plotStory, tellStory, type Topic } from './spStory';

const mem = shellMem(), WHITE = '#e2e8f0';
export const eqOf = ([m, b]: Line): string => `y = ${m < 0 ? `−${-m}` : m}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
/** what is asked about everyone; `u`: one more, more, the first number's name, the second one's */
export type Theme = Topic & { head: string; X: number; Y: number; sx: number; sy: number; names: readonly [string, string]; lines: readonly Line[]; u: readonly [string, string, string, string] };
export const THEMES: readonly Theme[] = [
  { q: 'Who studies more, gets more points?', who: 'student', head: 'Hours of studying, and points.', x: v => `studied ${v} ${v === 1 ? 'hour' : 'hours'}`, y: v => `got ${v} points`, more: 'more hours go with more points', X: 10, Y: 100, sx: 1, sy: 20, names: ['hours of studying', 'points'], lines: [[7, 25], [6, 30], [8, 15], [5, 40]], u: ['hour', 'hours', 'studying', 'points'] },
  { q: 'The older a plant is, the taller?', who: 'plant', head: 'Plants: their age in weeks, and their height in inches.', x: v => `is ${v} ${v === 1 ? 'week' : 'weeks'} old`, y: v => `is ${v} inches tall`, more: 'older plants are taller', X: 10, Y: 50, sx: 1, sy: 10, names: ['weeks', 'inches'], lines: [[4, 5], [3, 10], [4, 2], [3, 15]], u: ['week', 'weeks', 'the age', 'inches'] },
  { q: 'Who has longer legs, jumps farther?', who: 'frog', head: 'Frogs: their legs and their jumps, in inches.', x: v => `has legs of ${v} ${v === 1 ? 'inch' : 'inches'}`, y: v => `jumps ${v} inches`, more: 'longer legs go with longer jumps', X: 10, Y: 100, sx: 1, sy: 20, names: ['legs, in inches', 'jump, in inches'], lines: [[8, 10], [7, 20], [9, 5]], u: ['inch', 'inches', 'the legs', 'inches'] },
];
/** points around a line, about as many over it as under it */
export function cloudOf(g: Rng, [m, b]: Line, X: number, Y: number, wide = 0.07, n = 9): Dot[] {
  const xs = g.shuffle(Array.from({ length: X - 1 }, (_, i) => i + 1)).slice(0, n), lim = Y * wide, off = [1, -1, 0.8, -0.7, 0.5, -0.9, 0.7, -0.5, 0.3].map(k => k * lim);
  if (xs[0] < 2) xs.push(xs.shift()!);
  return xs.map((x, i) => [x, Math.max(1, Math.min(Y - 1, Math.round(m * x + b + off[i % off.length])))] as const);
}
export const KINDS = ['positive', 'negative', 'none'] as const;
/** one cloud that goes up, one that goes down, one that does neither */
export const threeOf = (g: Rng): readonly [Dot[], Dot[], Dot[]] => [cloudOf(g, [8, 12], 10, 100, 0.09), cloudOf(g, [-8, 92], 10, 100, 0.09), g.shuffle([[1, 62], [2, 24], [3, 80], [4, 45], [5, 15], [6, 72], [7, 33], [8, 84], [9, 50]] as Dot[])];
/** two groups, and one point that belongs to none of them */
export function groupsOf(g: Rng): Plot {
  const near = (cx: number, cy: number): Dot[] => [[0, 2], [1, -6], [-1, 7], [0.5, 11], [-0.5, -9]].map(([a, b]) => [cx + a, cy + b + g.int(-2, 2)] as Dot), up = g.int(0, 1) === 1, out: Dot = up ? [8, g.int(8, 16)] : [2, g.int(84, 92)];
  return { pts: [...near(2.5, 28), ...near(7.5, 66), out], X: 10, Y: 100, sx: 1, sy: 20, names: ['hours of sport a week', 'push-ups'], out: 10, rings: [[2.5, 29, 1.75, 19], [7.5, 67, 1.75, 19]] };
}
export const GRIDS: readonly Grid[] = [{ rows: ['garden', 'no garden'], cols: ['dog', 'no dog'], n: [24, 16, 9, 51] }, { rows: ['brother', 'no brother'], cols: ['bike', 'no bike'], n: [32, 8, 24, 36] }, { rows: ['piano', 'no piano'], cols: ['guitar', 'no guitar'], n: [14, 6, 20, 60] }, { rows: ['pool', 'no pool'], cols: ['boat', 'no boat'], n: [18, 12, 7, 63] }];
export const plotOf = (t: Theme, pts: readonly Dot[], line?: Line): Plot => ({ pts, X: t.X, Y: t.Y, sx: t.sx, sy: t.sy, names: t.names, line });

function plotCase(g: Rng, name: string, c: string): EqCase {
  const t = g.pick([...THEMES]), e = plotOf(t, cloudOf(g, g.pick([...t.lines]), t.X, t.Y)), [x, y] = e.pts[0], N = e.pts.length;
  return made(name, c, ['two numbers', `{${x}} and <${y}>: (${x}, ${y})`, `${N} points, ^one cloud^`], (s, q) => <PlotFig e={e} s={s as PlotLook} {...q} />, { story: k => plotStory(e, t, k),
    lines: [{ head: name, c, l: 'two numbers, one point' }, { id: 'q', k: 'we ask', kc: WHITE, l: `${t.names[0]}, and ${t.names[1]}` }, { id: 'p', k: 'the first one', kc: Z_C, l: E(`{${x}} to the right, <${y}> up`) }, { id: 'a', k: 'all of them', kc: LO_C, l: `${N} points` }, big('a scatter plot', 'shows them all')],
    steps: [{ s: { walk: 0 }, at: 0, key: 'Put the first one in', icon: 'pencil', c: EQ_X, note: t.q }, { s: { walk: 1, n: 1 / N }, at: 1, key: 'And all the others', icon: 'plus', c: EQ_OK, note: `It ${t.x(x)}, and ${t.y(y)}.`.replace('It ', `The first ${t.who} `) }, again({ n: 1, walk: 0 }, 2, `${t.more[0].toUpperCase()}${t.more.slice(1)}.`)] });
}
function kindCase(g: Rng, name: string, c: string): EqCase {
  const [a, b, z] = threeOf(g), e: Plot = { pts: a, more: [b, z], X: 10, Y: 100, sx: 1, sy: 20, names: ['one thing', 'the other'] }, say = ['both grow together', 'one grows, the other falls', 'up and down, all over'];
  return made(name, c, ['which way does it go?', 'up: ^positive^', 'down: <negative>', 'neither: [no association]'], (s, q) => <PlotFig e={e} s={s as PlotLook} {...q} />, { story: k => kindStory(k),
    lines: [{ head: name, c, l: 'what the cloud does' }, { id: 'u', k: 'positive', kc: OK_C, l: 'both grow together' }, { id: 'd', k: 'negative', kc: HI_C, l: 'one grows, the other falls' }, big('no association', 'neither up nor down'), { id: 'c', k: 'careful', kc: '#e39a9a', l: 'together is not because' }],
    steps: [{ s: { n: 1, xv: 1 }, at: 1, key: 'The other way', icon: 'move', c: EQ_X, note: 'To the right, and up: both grow together.' }, { s: { n: 1, m: 1, xv: 2 }, at: 2, key: 'And this one?', icon: 'eye', c: EQ_OK, note: 'To the right, and down: one grows, the other falls.' }, again({ n: 1, m: 2, xv: 3 }, 3, 'No way up, no way down.')],
    tries: { sides: same, plate: v => [true, ['positive', 'negative', 'none'][v - 1]], look: v => ({ n: 1, m: v - 1 }), name: v => `cloud ${v}`, note: v => `${say[v - 1][0].toUpperCase()}${say[v - 1].slice(1)}.`, lo: 1, hi: 3, step: 1 } });
}
function farCase(g: Rng, name: string, c: string): EqCase {
  const e = groupsOf(g), [x, y] = e.pts[10];
  return made(name, c, ['anything special?', 'two groups: ^clusters^', `(${x}, ${y}): an <outlier>`], (s, q) => <PlotFig e={e} s={s as PlotLook} {...q} />, { story: k => farStory(e, k),
    lines: [{ head: name, c, l: 'groups, and one alone' }, { id: 'g', k: 'a cluster', kc: OK_C, l: 'points close together' }, big('an outlier', `(${x}, ${y})`), { id: 'w', k: 'and why', kc: WHITE, l: 'we look again' }],
    steps: [{ s: { n: 1 }, at: 0, key: 'Find the groups', icon: 'eye', c: EQ_X, note: 'Is there something special in the cloud?' }, { s: { n: 1, ring: 1 }, at: 1, key: 'Who is alone?', icon: 'next', c: EQ_OK, note: 'Two clusters.' }, again({ n: 1, ring: 1, out: 1 }, 2, 'Far away from all the others: an outlier.')] });
}
function fitCase(g: Rng, name: string, c: string): EqCase {
  const t = THEMES[0], ln = g.pick([...t.lines]), e = plotOf(t, cloudOf(g, ln, t.X, t.Y, 0.1), ln), o = missOf(e.pts, ln), my = (s: PlotLook): number => missOf(e.pts, [((s.r ?? 0) - (s.l ?? 0)) / e.X, s.l ?? 0]);
  return made(name, c, ['almost on a line', `on average ~${r1(o)}~ off`, 'now you: move the line'], (s, q, set) => <PlotFig e={e} s={s as PlotLook} onLine={set ? (l, r) => set({ n: 1, line: 1, off: 1, l, r }) : undefined} {...q} />, { story: k => fitStory(e, k),
    lines: [{ head: name, c, l: 'the line of best fit' }, { id: 'l', k: 'the line', kc: Z_C, l: 'through the middle of the cloud' }, { id: 'o', k: 'how far off', kc: D_C, l: `on average ${r1(o)}` }, { id: 'b', k: 'above, below', kc: LO_C, l: 'about as many' }, big('a good line', 'is close to all')],
    steps: [{ s: { n: 1 }, at: 0, key: 'Draw a line', icon: 'pencil', c: EQ_X, note: 'They go up, almost like on a line.' }, { s: { n: 1, line: 1 }, at: 0, key: 'How far off are they?', icon: 'move', c: EQ_OK, note: 'Through the middle of the cloud.' }, { s: { n: 1, line: 1, off: 1 }, at: 1, key: 'Let me draw it', icon: 'pencil', c: EQ_X, note: `On average ${r1(o)} off: that is a good line.` }, again({ n: 1, line: 1, off: 1, l: 50, r: 50 }, 2, 'Move both ends of the line with your finger.')],
    free: { said: s => E(`on average ~${r1(my(s as PlotLook))}~ off`), note: s => { const v = my(s as PlotLook); return v <= o + 0.6 ? 'Very close: that is a line of best fit!' : v < o + 4 ? 'Good! Can you get even closer?' : 'Look at the lilac pieces, and make them short.'; } } });
}
function tellCase(g: Rng, name: string, c: string): EqCase {
  const t = g.pick([...THEMES]), ln = g.pick([...t.lines]), [m, b] = ln, e = plotOf(t, cloudOf(g, ln, t.X, t.Y), ln), px = g.int(4, 9), v = m * px + b;
  return made(name, c, ['what does the line tell?', eqOf(ln), `${m} · {${px}} + ${b} = ^${v}^`], (s, q) => <PlotFig e={e} s={s as PlotLook} {...q} />, { story: k => tellStory(e, px, t.u, k), from: { n: 1, line: 1 },
    lines: [{ head: name, c, l: 'the line can predict' }, { id: 'm', k: 'the slope', kc: LO_C, l: `${m} ${t.u[3]} for each ${t.u[0]}` }, { id: 'b', k: 'the beginning', kc: Z_C, l: `${b} at zero ${t.u[1]}` }, big(`for ${px} ${t.u[1]}`, `${m} · ${px} + ${b} = ${v}`)],
    steps: [{ s: { n: 1, line: 1, xv: px }, at: 1, key: 'What is the slope?', icon: 'up', c: EQ_X, note: 'Every line has an equation.' }, { s: { n: 1, line: 1, rise: 1, xv: px }, at: 1, key: 'Predict one', icon: 'next', c: EQ_OK, note: `One ${t.u[0]} more: ${m} ${t.u[3]} more.` }, again({ n: 1, line: 1, px, go: 1, xv: px }, 2, 'About so many, not exactly.')],
    tries: { sides: same, plate: x => [true, `about ${m * x + b}`], look: x => ({ n: 1, line: 1, px: x, go: 1 }), name: x => `${x} ${x === 1 ? t.u[0] : t.u[1]}`, note: x => `${m} · ${x} + ${b} = ${m * x + b} ${t.u[3]}.`, lo: 1, hi: 10, step: 1 } });
}
function gridCase(e: Grid, name: string, c: string): EqCase {
  const [a, b, x, y] = e.n, p = Math.round((a / (a + b)) * 100), q = Math.round((x / (x + y)) * 100);
  return made(name, c, ['two questions', `${e.rows[0]}: <${a}> of ${a + b} = ^${p}%^`, `^${p}%^ and ^${q}%^`], (s, z) => <GridFig e={e} s={s as GridLook} {...z} />, { story: k => gridStory(e, k),
    lines: [{ head: name, c, l: 'a two-way table' }, { id: 'n', k: 'both', kc: LO_C, l: `${a} have a ${e.rows[0]} and a ${e.cols[0]}` }, { id: 'a', k: e.rows[0], kc: HI_C, l: `${a} of ${a + b}: ${p}%` }, { id: 'b', k: e.rows[1], kc: HI_C, l: `${x} of ${x + y}: ${q}%` }, big('they belong together', 'an association')],
    steps: [{ s: { n: 1 }, at: 0, key: 'Add them up', icon: 'plus', c: EQ_X, note: 'We count how many have both, one, or none.' }, { s: { n: 1, tot: 1 }, at: 0, key: 'The first row', icon: 'next', c: EQ_OK, note: 'The rows are not the same size!' }, { s: { n: 1, tot: 1, row: 1, pc: 1 }, at: 1, key: 'The second row', icon: 'next', c: EQ_X, note: `Of those with a ${e.rows[0]}, ${p}% have a ${e.cols[0]}.` }, again({ n: 1, tot: 1, row: 3, pc: 1 }, 2, `Very different: ${e.rows[0]} and ${e.cols[0]} go together.`)] });
}

export default function ScatterBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6577 + 7);
    return [plotCase(g, 'Points', LO_C), kindCase(g, 'Up or down?', '#8fcfa6'), farCase(g, 'Far away', '#e0a182'), fitCase(g, 'A line', '#e3b85f'), tellCase(g, 'Predict', SP_C), gridCase(g.pick([...GRIDS]), 'Two questions', '#dba9b8')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
