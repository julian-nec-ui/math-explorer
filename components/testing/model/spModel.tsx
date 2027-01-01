"use client";

// (it. 1236) the questions of Scatter Plots (grade 8: 8.SP.1–4) for Show me, Try it and the test. Beginner: read a point, which way the cloud goes, the one far away. Medium: linear
// or not, the best line, what the slope says, a table. Advanced: predict, the way back, the equation, percents of a row. Pro: how far off, together or because, somebody's mistake
import type { ReactElement, ReactNode } from 'react';
import { type ProbQ, type Rng, freshRng } from './probModel';
import { nlRoom } from '../../operations/grade6/nlGeo';
import { GridFig, PlotFig, type Dot, type Grid, type GridLook, type Line, type Plot, type PlotLook } from '../../operations/grade8/spGeo';
import { GRIDS, THEMES, cloudOf, eqOf, groupsOf, plotOf, threeOf } from '../../operations/grade8/ScatterBoard';
import { NAMES, V, pickOf } from './bxModel';
import { nn } from './nlModel';
import { Sheet } from './twoModel';
import { hlOf } from './askUi';

export type SpKind = 'point' | 'kind' | 'guess' | 'odd' | 'lin' | 'best' | 'slope' | 'start' | 'cell' | 'predict' | 'back' | 'eq' | 'perc' | 'link' | 'off' | 'cause' | 'slip';
const Hl = hlOf('bg-[#c3aee6]/[0.17] shadow-[inset_0_-0.14em_0_rgba(195,174,230,0.8)]');
export const PlotP = ({ e, s }: { e: Plot; s: PlotLook }): ReactElement => <PlotFig e={e} s={s} {...nlRoom()} />;
export const GridP = ({ e, s }: { e: Grid; s: GridLook }): ReactElement => <GridFig e={e} s={s} {...nlRoom()} />;
const WAYS = ['positive association', 'negative association', 'no association'];
const PAIRS: readonly [string, number, string][] = [['how tall children are, and their shoe size', 0, 'Taller children mostly have bigger feet'], ['how long a candle burns, and how long it is', 1, 'The longer it burns, the shorter it gets'], ['how tall people are, and how many songs they know', 2, 'One has nothing to do with the other'], ['how warm it is, and how much ice cream is sold', 0, 'The warmer it is, the more people buy'], ['how old a car is, and what it costs', 1, 'The older it is, the less it costs'], ['your house number, and your points in math', 2, 'One has nothing to do with the other'], ['how far a car drives, and the gas in its tank', 1, 'The farther it drives, the less is left'], ['how long you read, and how many pages', 0, 'The longer you read, the more pages']];
const WHY: readonly [string, string, string][] = [['On days with more ice cream sold, more people get a sunburn.', 'the sun brings both', 'ice cream burns the skin'], ['Children with bigger feet read better.', 'older children do both', 'big feet help to read'], ['In towns with more storks, more babies are born.', 'bigger towns have both', 'storks bring the babies'], ['When more umbrellas are open, more streets are wet.', 'the rain brings both', 'umbrellas make them wet']];

export function makeSpQ(kind: SpKind, r: Rng = freshRng(), lv = 1): ProbQ {
  const t = r.pick(THEMES), ln = r.pick(t.lines), [m, b] = ln;
  switch (kind) {
    case 'point': {
      const pts = [...cloudOf(r, ln, t.X, t.Y)], i = r.int(0, pts.length - 1), w = r.int(0, 1), yy = Math.round(pts[i][1] / t.sy) * t.sy || t.sy, p: Dot = [pts[i][0], Math.min(yy, t.Y)]; pts[i] = p;
      const e: Plot = { ...plotOf(t, pts), out: i }, v = p[w];
      return { kind, ask: <>Every point is one {t.who}. One of them has a ring. <Hl>{w ? `What is its second number, ${t.names[1]}?` : `What is its first number, ${t.names[0]}?`}</Hl></>, pic: <PlotP e={e} s={{ n: 1, out: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: w ? <>From the point we go across to the left. There we read <V>{v}</V>.</> : <>From the point we go straight down. There we read <V>{v}</V>.</>, pic: <PlotP e={{ ...e, pts: [p, ...pts.filter((_, j) => j !== i)], out: 0 }} s={{ n: 1, out: 1, walk: 1 }} />, work: [nn(`({${p[0]}}, <${p[1]}>)`, 'read', true)] }] };
    }
    case 'kind': case 'lin': {
      if (kind === 'lin') {
        const w = r.int(0, 2), f = [(x: number) => 7 * x + 18, (x: number) => 0.9 * x * x + 6, (x: number) => 88 - 3.3 * (x - 5) * (x - 5)][w], pts = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((x, i) => [x, Math.max(2, Math.min(98, Math.round(f(x)) + [2, -3, 1, 3, -2, 2, -1, 3, -2][i])) ] as const), e: Plot = { pts, X: 10, Y: 100, sx: 1, sy: 20, names: ['x', 'y'], line: [7, 18] }, v = w ? 'nonlinear' : 'linear';
        return { kind, ask: <><Hl>Is this association linear or nonlinear?</Hl></>, pic: <PlotP e={e} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: ['linear', 'nonlinear'] }, answer: v, steps: [{ text: w ? <>The points follow a curve, not a straight line. So it is <V>nonlinear</V>.</> : <>The points lie close to one straight line. So it is <V>linear</V>.</>, pic: <PlotP e={e} s={{ n: 1, ...(w ? {} : { line: 1 }) }} />, work: [nn(w ? '^a curve^' : '^a straight line^', w ? 'curve' : 'line', true)] }] };
      }
      const k = r.int(0, 2), pts = threeOf(r)[k], e: Plot = { pts, X: 10, Y: 100, sx: 1, sy: 20, names: ['x', 'y'] }, v = WAYS[k];
      return { kind, ask: <><Hl>What does this scatter plot show?</Hl></>, pic: <PlotP e={e} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: [...WAYS] }, answer: v, steps: [{ text: <>We go from left to right. {k === 0 ? 'The points go up, both grow together' : k === 1 ? 'The points go down, one grows and the other falls' : 'The points go neither up nor down'}: <V>{v}</V>.</>, pic: <PlotP e={e} s={{ n: 1 }} />, work: [nn(k === 0 ? 'up: ^positive^' : k === 1 ? 'down: ^negative^' : 'neither: ^none^', k === 0 ? 'up' : 'down', true)] }] };
    }
    case 'guess': {
      const [q, k, why] = r.pick(PAIRS), v = WAYS[k];
      return { kind, ask: <>Think of {q}. <Hl>What would a scatter plot show?</Hl></>, pic: <PlotP e={{ pts: [[5, 50]], X: 10, Y: 100, sx: 1, sy: 20, names: ['the first', 'the second'] }} s={{}} />, ans: { t: 'choice', v, opts: [...WAYS] }, answer: v, steps: [{ text: <>{why}. So we expect <V>{v}</V>.</>, pic: <PlotP e={{ pts: threeOf(r)[k], X: 10, Y: 100, sx: 1, sy: 20, names: ['the first', 'the second'] }} s={{ n: 1 }} />, work: [nn(k === 0 ? '^both grow^' : k === 1 ? '^one grows, one falls^' : '^neither^', 'expect', true)] }] };
    }
    case 'odd': {
      const e = groupsOf(r), P = (p: Dot): string => `(${p[0]}, ${p[1]})`, v = P(e.pts[10]), whole = e.pts.slice(0, 10).filter(p => Number.isInteger(p[0])), other = (r.shuffle(whole).slice(0, 3)).map(P);
      const opts = other.length === 3 ? other : e.pts.slice(0, 3).map(P);
      return { kind, ask: <><Hl>Which point is an outlier?</Hl></>, pic: <PlotP e={{ ...e, out: undefined }} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, opts) }, answer: v, steps: [{ text: <>The others stand in two groups. Only one point is far away from all of them: <V>{v}</V>.</>, pic: <PlotP e={e} s={{ n: 1, ring: 1, out: 1 }} />, work: [nn(`outlier: ^${v}^`, 'far', true)] }] };
    }
    case 'best': {
      const pts = cloudOf(r, ln, t.X, t.Y), far = t.Y * 0.2, bad: Line[] = [[m, r.int(0, 1) && b - far > 0 ? b - far : b + far], [r.int(0, 1) ? 0 : -m / 2, r.int(0, 1) ? t.Y * 0.55 : t.Y * 0.8]], order = r.shuffle([0, 1, 2]), all: Line[] = [ln, ...bad], abc = order.map(i => all[i]), v = `line ${'ABC'[order.indexOf(0)]}`;
      return { kind, ask: <><Hl>Which line fits these points best?</Hl></>, pic: <PlotP e={{ ...plotOf(t, pts), abc }} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: ['line A', 'line B', 'line C'] }, answer: v, steps: [{ text: <>A good line goes through the middle of the cloud, with about as many points above it as below. That is <V>{v}</V>.</>, pic: <PlotP e={plotOf(t, pts, ln)} s={{ n: 1, line: 1, off: 1 }} />, work: [nn('^through the middle^', 'middle', true)] }] };
    }
    case 'slope': case 'start': {
      const pts = cloudOf(r, ln, t.X, t.Y), e = plotOf(t, pts, ln), s = kind === 'slope', v = s ? m : b;
      return { kind, ask: <>{t.head} The line is {eqOf(ln)}. <Hl>{s ? `How many ${t.u[3]} more does one more ${t.u[0]} bring?` : `How many ${t.u[3]} does the line give for zero ${t.u[1]}?`}</Hl></>, pic: <PlotP e={e} s={{ n: 1, line: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: s ? <>The number in front of x is the slope. One step to the right, and the line goes up by <V>{m}</V>.</> : <>When x is zero, {m} times zero is zero, too. Only <V>{b}</V> is left. There the line begins.</>, pic: <PlotP e={e} s={{ n: 1, line: 1, ...(s ? { rise: 1 } : {}) }} />, work: [nn(s ? `the slope: ^${m}^` : `${m} · 0 + ${b} = ^${b}^`, s ? 'slope' : 'left', true)] }] };
    }
    case 'predict': case 'back': {
      const pts = cloudOf(r, ln, t.X, t.Y), e = plotOf(t, pts, ln), x = r.int(3, 9), y = m * x + b, w = kind === 'back', v = w ? x : y;
      return { kind, ask: w ? <>{t.head} The line is {eqOf(ln)}. <Hl>For how many {t.u[1]} does it give {y} {t.u[3]}?</Hl></> : <>{t.head} The line is {eqOf(ln)}. <Hl>What does it predict for {x} {t.u[1]}?</Hl></>, pic: <PlotP e={e} s={{ n: 1, line: 1 }} />, ans: { t: 'num', v }, answer: `${v}`,
        steps: [{ text: w ? <>We look for x: {m}x plus {b} is {y}. {y} minus {b} is {m * x}. And {m * x} divided by {m} is <V>{x}</V>.</> : <>We put {x} where the x is. {m} times {x} is {m * x}, plus {b} is <V>{y}</V>.</>, pic: <PlotP e={e} s={{ n: 1, line: 1, px: x, go: 1 }} />, work: w ? [nn(`${m}x = ${y} − ${b} = ${m * x}`, 'minus'), nn(`x = ^${x}^`, 'divided', true)] : [nn(`${m} · {${x}} + ${b} = ^${y}^`, 'plus', true)] }] };
    }
    case 'eq': {
      const pts = cloudOf(r, ln, t.X, t.Y), e = plotOf(t, pts, ln), x = r.pick([2, 5, 10]), y = m * x + b, v = eqOf(ln);
      return { kind, ask: <>The line begins at (0, {b}) and goes through ({x}, {y}). <Hl>What is its equation?</Hl></>, pic: <PlotP e={e} s={{ n: 1, line: 1 }} />, ans: { t: 'choice', v, opts: pickOf(r, v, [eqOf([b, m]), eqOf([m + 1, b]), eqOf([m, b + 5]), eqOf([-m, b])]) }, answer: v, steps: [{ text: <>It begins at {b}. Then it goes {x} to the right and {y - b} up. {y - b} divided by {x} is {m}, that is the slope. So it is <V>{v}</V>.</>, pic: <PlotP e={e} s={{ n: 1, line: 1, rise: 1 }} />, work: [nn(`b = ${b}`, 'begins'), nn(`m = ${y - b} ÷ ${x} = ${m}`, 'divided'), nn(`^${v}^`, 'So', true)] }] };
    }
    case 'off': {
      const x = r.int(2, 9), y = m * x + b, d = r.int(2, Math.max(4, Math.round(t.Y / 12))) * (r.int(0, 1) ? 1 : -1), real = y + d; if (real > t.Y || real < 1) return makeSpQ(kind, r, lv);
      const e = plotOf(t, [[x, real], ...cloudOf(r, ln, t.X, t.Y).filter(p => p[0] !== x)], ln), v = Math.abs(d);
      return { kind, ask: <>The line is {eqOf(ln)}. One {t.who} {t.x(x)} and really {t.y(real)}. <Hl>How far is that from what the line says?</Hl></>, pic: <PlotP e={{ ...e, out: 0 }} s={{ n: 1, line: 1, out: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: <>For {x} the line says {m} times {x} plus {b}, that is {y}. And {Math.max(y, real)} minus {Math.min(y, real)} is <V>{v}</V>. The point is {d > 0 ? 'above' : 'below'} the line.</>, pic: <PlotP e={{ ...e, out: 0 }} s={{ n: 1, line: 1, out: 1, px: x, go: 1 }} />, work: [nn(`${m} · ${x} + ${b} = ${y}`, 'plus'), nn(`${Math.max(y, real)} − ${Math.min(y, real)} = ^${v}^`, 'minus', true)] }] };
    }
    case 'cell': case 'perc': case 'link': {
      const near = kind === 'link' && r.int(0, 1) === 0, g: Grid = near ? { ...r.pick(GRIDS), n: r.pick([[12, 28, 18, 42], [10, 30, 15, 45], [20, 20, 30, 30]] as const) } : r.pick(GRIDS), [a, c, x, y] = g.n, S = [a, c, a + c, x, y, x + y, a + x, c + y, a + c + x + y];
      if (kind === 'cell') { const k = r.pick([0, 1, 2, 3, 4, 5, 6, 7]), v = S[k], row = Math.floor(k / 3), col = k % 3, sum = col === 2 || row === 2; const [p, q] = row === 2 ? [S[col], S[col + 3]] : col === 2 ? [S[row * 3], S[row * 3 + 1]] : [S[row * 3 + 2], S[row * 3 + (col ? 0 : 1)]];
        return { kind, ask: <>{S[8]} people answered two questions. <Hl>Which number is missing?</Hl></>, pic: <GridP e={{ ...g, hide: k }} s={{ n: 1, tot: 1 }} />, ans: { t: 'num', v }, answer: `${v}`, steps: [{ text: sum ? <>It is the sum of its {row === 2 ? 'column' : 'row'}: {p} plus {q} is <V>{v}</V>.</> : <>The whole row is {p}. We know {q} of it, so the rest is {p} minus {q}: <V>{v}</V>.</>, pic: <GridP e={g} s={{ n: 1, tot: 1 }} />, work: [nn(sum ? `${p} + ${q} = ^${v}^` : `${p} − ${q} = ^${v}^`, sum ? 'plus' : 'minus', true)] }] }; }
      if (kind === 'perc') { const w = r.int(0, 1), p = w ? x : a, n = w ? x + y : a + c; if ((p * 100) % n) return makeSpQ(kind, r, lv); const v = (p * 100) / n; return { kind, ask: <>We look only at the people with {w ? '' : 'a '}{g.rows[w]}. <Hl>How many percent of them have a {g.cols[0]}?</Hl></>, pic: <GridP e={g} s={{ n: 1, tot: 1, row: w + 1 }} />, ans: { t: 'num', v }, answer: `${v}%`, steps: [{ text: <>In this row there are {n} people, and {p} of them have a {g.cols[0]}. {p} divided by {n} is {v / 100}, that is <V>{v}%</V>.</>, pic: <GridP e={g} s={{ n: 1, tot: 1, row: w + 1, pc: 1 }} />, work: [nn(`${p} ÷ ${n} = ^${v}%^`, 'divided', true)] }] }; }
      const P = Math.round((a / (a + c)) * 100), Q = Math.round((x / (x + y)) * 100), v = near ? 'no association' : 'an association';
      return { kind, ask: <>Do people with a {g.rows[0]} have a {g.cols[0]} more often than the others? <Hl>What does the table show?</Hl></>, pic: <GridP e={g} s={{ n: 1, tot: 1 }} />, ans: { t: 'choice', v, opts: ['an association', 'no association'] }, answer: v, steps: [{ text: <>We compare the percents of the two rows: {P} percent, and {Q} percent. {near ? 'They are the same' : 'They are very different'}, so there is <V>{v}</V>.</>, pic: <GridP e={g} s={{ n: 1, tot: 1, row: 3, pc: 1 }} />, work: [nn(`{${P}%} and {${Q}%}`, 'and'), nn(near ? 'the same: ^no association^' : 'different: ^an association^', near ? 'same' : 'different', true)] }] };
    }
    case 'cause': {
      const [fact, v, no] = r.pick(WHY);
      return { kind, ask: <>{fact} That is true. <Hl>Why do the two go together?</Hl></>, pic: <PlotP e={{ pts: cloudOf(r, [8, 12], 10, 100, 0.09), X: 10, Y: 100, sx: 1, sy: 20, names: ['the first', 'the second'] }} s={{ n: 1 }} />, ans: { t: 'choice', v, opts: r.shuffle([v, no, 'there is no association']) }, answer: v, steps: [{ text: <>They grow together, so there is an association. But one does not make the other. Something else is behind both of them: <V>{v}</V>.</>, pic: <PlotP e={{ pts: cloudOf(r, [8, 12], 10, 100, 0.09), X: 10, Y: 100, sx: 1, sy: 20, names: ['the first', 'the second'] }} s={{ n: 1 }} />, work: [nn('together is not because', 'But'), nn(`^${v}^`, 'behind', true)] }] };
    }
    case 'slip': {
      const w = r.int(0, 3), who = r.pick(NAMES), none = 'No mistake', x = r.int(2, 9), y = m * x + b, g = r.pick(GRIDS), [a, c, p, q] = g.n, n = a + c, N = a + c + p + q;
      const [task, lines, bad, why, right]: [string, string[], number, ReactNode, string] = w === 0 ? [`The line is ${eqOf(ln)}. What does it predict for ${x}?`, [`${m} + ${b} = ${m + b}`, `${m + b} · ${x} = ${(m + b) * x}`], 0, <>Line 1 adds first. But only the {m} belongs to the x, so times comes first.</>, `${m} · ${x} + ${b} = ${y}`]
        : w === 1 ? [`The line is ${eqOf(ln)}. For which x is it ${y}?`, [`${m}x = ${y} + ${b} = ${y + b}`, `x = ${y + b} ÷ ${m}`], 0, <>Line 1 adds {b}. But we take it away, to undo the plus.</>, `${m}x = ${y} − ${b} = ${m * x}, x = ${x}`]
          : w === 2 ? [`${a} people have a ${g.rows[0]} and a ${g.cols[0]}, ${n} have a ${g.rows[0]}, ${N} were asked. What share of those with a ${g.rows[0]} has a ${g.cols[0]}?`, [`${a} of ${N}`, `${a} ÷ ${N} = ${a}%`], 0, <>Line 1 takes all the people. But we look only at those with a {g.rows[0]}, and they are {n}.</>, `${a} ÷ ${n} = ${Math.round((a / n) * 100)}%`]
            : [`The line is ${eqOf(ln)}. What does it predict for ${x}?`, [`${m} · ${x} = ${m * x}`, `${m * x} + ${b} = ${y}`], -1, <>First times, then plus. Every line is right.</>, `${y}`];
      const v = bad < 0 ? none : `Line ${bad + 1}`;
      return { kind, ask: <>{task} This is what {who} wrote. <Hl>Where is the mistake?</Hl></>, pic: <Sheet lines={lines} />, ans: { t: 'choice', v, opts: [...lines.map((_, i) => `Line ${i + 1}`), none] }, answer: v, steps: [{ text: <>{why} <V>{v}</V>. The right way: {right}.</>, pic: <Sheet lines={lines} bad={bad < 0 ? undefined : bad} />, work: [nn(right, 'right', true)] }] };
    }
  }
}
export const SP_LEVELS: { id: string; label: string; color: string; kinds: SpKind[]; lv: number; what: string }[] = [
  { id: 'beginner', label: 'Beginner', color: '#4ade80', kinds: ['point', 'kind', 'odd', 'guess'], lv: 0, what: 'read a point, up or down, the one far away' },
  { id: 'medium', label: 'Medium', color: '#38bdf8', kinds: ['lin', 'best', 'slope', 'cell', 'start'], lv: 1, what: 'the best line, what its numbers say, a table' },
  { id: 'advanced', label: 'Advanced', color: '#a78bfa', kinds: ['predict', 'eq', 'perc', 'link', 'back'], lv: 2, what: 'predict, the equation of the line, percents of a row' },
  { id: 'pro', label: 'Pro', color: '#fbbf24', kinds: ['off', 'cause', 'back', 'perc', 'slip'], lv: 3, what: 'how far off, together or because, find the mistake' },
];
