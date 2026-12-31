"use client";

// (it. 1218) Simplify Expressions, grade 7 (7.EE.1–2): like terms, with a minus, parentheses, a minus before them, back to parentheses, a price that goes up or down. The
// board: grade8/eqBoard.tsx
import { useMemo, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { shellMem } from '../grade8/boardShell';
import { BLUE, EqBoard, GREEN, RED, answer, tick, type EqCase, type EqStep } from '../grade8/eqBoard';
import { EQ_N, EQ_OK, EQ_X } from '../grade8/eqGeo';
import { num } from '../grade8/ivGeo';
import { rngOf } from '../../testing/model/probModel';
import { nw } from '../../math/nowrap';
import { BarFig, SX_C, SxEl, TileFig, ansOf, lin, makeFactor, makeLess, makeOut, makeParen, makePlus, makePrice, pm, priceBar, putAt, sxText, timesP, upBy, valueAt, type BarLook, type Factor, type Price, type SxLook, type Tiled } from './sxGeo';
import { factorStory, lessStory, outStory, parenStory, plusStory, priceStory } from './sxStory';

const mem = shellMem();
const again = (s: EqStep['s'], note: string): EqStep => ({ s, at: 2, key: 'Start again', icon: 'again', c: EQ_N, note });
/** any x put in: both forms make the same */
const tryAny = (e: Tiled): EqCase['tries'] => ({ sides: x => [valueAt(e, x), valueAt(e, x)], plate: x => [true, `${num(valueAt(e, x))} = ${num(valueAt(e, x))} ✓`], note: x => `${putAt(e, x)} = ${num(valueAt(e, x))}, and ${sxText(e)} makes the same.`, lo: -3, hi: 6, step: 1, start: 2 });
const chk = (e: Tiled) => ({ id: 'chk', k: 'x = 2', kc: '#e2e8f0', l: nw(<>{num(valueAt(e, 2))} and {num(valueAt(e, 2))} {tick}</>) });
function tiled(e: Tiled, name: string, c: string, rest: Pick<EqCase, 'story' | 'steps' | 'lines' | 'tries'>, rows?: number): EqCase {
  return { name, c, said: at => <SxEl t={sxText(e, at)} />, from: { st: 0 }, fig: (s, k, near) => <TileFig e={e} s={s as SxLook} w={(near ? 460 : 640) * k} h={292 * k} rows={rows} />, ...rest };
}
const ansLine = (e: Tiled, k: string) => ({ id: 'ans', big: true, answer: true, k, kc: GREEN, l: answer(<SxEl t={sxText(e, 2)} />) });

function plusCase(e: Extract<Tiled, { k: 'terms' }>, name: string, c: string): EqCase {
  const [A, B] = ansOf(e);
  return tiled(e, name, c, { story: k => plusStory(e, k), tries: tryAny(e),
    lines: [{ head: name, c, l: 'x’s with x’s, numbers with numbers' }, { id: 'q', l: <SxEl t={sxText(e)} /> }, { id: 'grp', k: 'like terms together', kc: BLUE, l: <SxEl t={sxText(e, 1)} /> }, ansLine(e, `${e.a} + ${e.c} and ${e.b} + ${e.d}`), chk(e)],
    steps: [{ s: { st: 0 }, at: 0, key: 'Put like terms together', icon: 'share', c: EQ_X, note: 'Four terms: two with x, two plain numbers.' }, { s: { st: 1 }, at: 1, key: 'Count them', icon: 'check', c: EQ_OK, note: 'x’s with x’s, numbers with numbers.' }, again({ st: 3 }, `${A}x and ${B} stay apart: they are not like terms.`)] });
}
function lessCase(e: Extract<Tiled, { k: 'terms' }>, name: string, c: string): EqCase {
  return tiled(e, name, c, { story: k => lessStory(e, k), tries: tryAny(e),
    lines: [{ head: name, c, l: 'the sign belongs to the term after it' }, { id: 'q', l: <SxEl t={sxText(e)} /> }, { id: 'grp', k: 'like terms together', kc: BLUE, l: <SxEl t={sxText(e, 1)} /> }, { id: 'z', k: 'a pair', kc: RED, l: <SxEl t="x − x = 0" /> }, ansLine(e, 'what is left'), chk(e)],
    steps: [{ s: { st: 0 }, at: 0, key: 'Put like terms together', icon: 'share', c: EQ_X, note: 'Red tiles: the terms with a minus.' }, { s: { st: 1 }, at: 1, key: 'Take the pairs away', icon: 'minus', c: EQ_OK, note: 'One and a red one make zero.' }, { s: { st: 2 }, at: 1, key: 'What is left?', icon: 'check', c: EQ_X, note: 'The pairs are gone.' }, again({ st: 3 }, `It is ${lin(...ansOf(e))}.`)] });
}
function parenCase(e: Extract<Tiled, { k: 'paren' }>, name: string, c: string): EqCase {
  const { r, q } = e;
  return tiled(e, name, c, { story: k => parenStory(e, k), tries: tryAny(e),
    lines: [{ head: name, c, l: `${r} times everything inside` }, { id: 'q', l: <SxEl t={sxText(e)} /> }, { id: 'grp', k: `${r} times each`, kc: BLUE, l: <SxEl t={sxText(e, 1)} /> }, ansLine(e, 'without parentheses'), chk(e)],
    steps: [{ s: { st: 0 }, at: 0, key: `Take it ${r} times`, icon: 'box', c: EQ_X, note: `This is what stands inside: ${lin(e.p, q)}.` }, { s: { st: 1 }, at: 0, key: 'Open the parentheses', icon: 'share', c: EQ_OK, note: `${r} rows, all the same.` }, again({ st: 2 }, `The ${r} multiplies both: the x’s and the ones.`)] });
}
function outCase(e: Extract<Tiled, { k: 'out' }>, name: string, c: string): EqCase {
  const { r, p, q } = e;
  return tiled(e, name, c, { story: k => outStory(e, k), tries: tryAny(e),
    lines: [{ head: name, c, l: 'it belongs to everything inside' }, { id: 'q', l: <SxEl t={sxText(e)} /> }, { id: 'grp', k: 'every sign inside turns', kc: RED, l: <SxEl t={sxText(e, 1)} /> }, { id: 'z', k: 'like terms', kc: BLUE, l: <SxEl t={`${e.a}x − ${r * p}x = ${lin(ansOf(e)[0], 0)}`} /> }, ansLine(e, 'what is left'), chk(e)],
    steps: [{ s: { st: 0 }, at: 0, key: 'Open the parentheses', icon: 'box', c: EQ_X, note: `Take away ${r} times all of it.` }, { s: { st: 1 }, at: 1, key: 'Put like terms together', icon: 'share', c: EQ_OK, note: `Every tile turned over: ${q < 0 ? 'minus became plus too' : 'the ones too, not only the x’s'}.` }, { s: { st: 2 }, at: 1, key: 'Take the pairs away', icon: 'minus', c: EQ_X, note: 'An x and a red x make zero.' }, { s: { st: 3 }, at: 1, key: 'What is left?', icon: 'check', c: EQ_OK, note: 'The pairs are gone.' }, again({ st: 4 }, `It is ${lin(...ansOf(e))}.`)] });
}
function factorCase(e: Factor, name: string, c: string): EqCase {
  const { r, p, q } = e, [A, B] = ansOf(e), over = (v: number) => (A % v) + (B % v);
  return tiled(e, name, c, { story: k => factorStory(e, k),
    tries: { sides: () => [A, B], plate: v => [over(v) === 0, over(v) ? `${over(v)} left` : 'fits ✓'], look: v => ({ rw: v }), name: v => `${v} rows`, note: v => (over(v) ? `${v} does not go into both ${A} and ${B}.` : v === r ? `Every row is the same: ${lin(p, q)}.` : `${v} rows of ${lin(A / v, B / v)}: it fits, but ${r} rows are possible too.`), lo: 2, hi: 5, step: 1 },
    lines: [{ head: name, c, l: 'the other way around' }, { id: 'q', l: <SxEl t={sxText(e)} /> }, { id: 'grp', k: `${r} goes into both`, kc: BLUE, l: <SxEl t={sxText(e, 1)} /> }, ansLine(e, `${r} rows`), { id: 'chk', k: 'open it again', kc: '#e2e8f0', l: nw(<><SxEl t={lin(A, B)} /> {tick}</>) }],
    steps: [{ s: { st: 0, xv: 5 }, at: 0, key: 'Make equal rows', icon: 'share', c: EQ_X, note: `Which number goes into both ${A} and ${B}?` }, { s: { st: 1, xv: r }, at: 1, key: 'Look at one row', icon: 'box', c: EQ_OK, note: `${r} rows, and nothing is left over.` }, again({ st: 2, xv: r }, `${r} times one row. That is factoring.`)] }, 5);
}
function priceCase(m: Price, name: string, c: string): EqCase {
  const { pc, p } = m, up = pc > 0, d = num(Math.abs(pc) / 100), now = (v: number) => num(Math.round(p * (100 + v)) / 100), t = (at: number) => (at >= 2 ? timesP(pc) : at ? `p ${pm(pc, `${d}p`)}` : upBy(pc));
  return {
    name, c, story: k => priceStory(m, k), said: at => <SxEl t={t(at)} />, fig: (s, k, near) => <BarFig e={priceBar({ p, pc: s.xv ?? pc })} s={s as BarLook} w={(near ? 460 : 640) * k} h={280 * k} />,
    lines: [{ head: name, c, l: up ? `the price goes up ${pc}%` : `a sale, ${-pc}% off` }, { id: 'q', l: <SxEl t={upBy(pc)} /> }, { id: 'grp', k: `${Math.abs(pc)}% is ${d}`, kc: BLUE, l: <SxEl t={t(1)} /> }, { id: 'ans', big: true, answer: true, k: `${100 + pc}% of p`, kc: GREEN, l: answer(<SxEl t={timesP(pc)} />) }, { id: 'chk', k: `p = $${p}`, kc: '#e2e8f0', l: nw(<>{timesP(pc).slice(0, -1)} · {p} = ${now(pc)}</>) }],
    steps: [{ s: { xv: pc }, at: 0, key: 'Cut it into tenths', icon: 'share', c: EQ_X, note: 'The bar is the price: p, whatever it is.' }, { s: { cut: 1, xv: pc }, at: 0, key: up ? `Add ${pc}%` : `Take ${-pc}% off`, icon: up ? 'plus' : 'minus', c: EQ_OK, note: 'Ten equal parts, 10% each.' }, again({ cut: 1, add: 1, xv: pc }, `${10 + pc / 10} parts of ten: ${timesP(pc)}.`)],
    tries: { sides: v => [v, v], plate: v => [true, timesP(v)], look: v => ({ xv: v, cut: 1, add: 1 }), name: v => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}%`, note: v => `p ${pm(v, `${Math.abs(v)}%`)} is ${timesP(v)}. With p = $${p}: $${now(v)}.`, lo: -50, hi: 50, step: 10 },
  };
}

export default function SimplifyBoard(q: BoardProps): ReactElement {
  const seed = numberValue(q.num1), cases = useMemo((): EqCase[] => {
    const g = rngOf(Math.max(1, Math.round(seed)) * 6043 + 11);
    return [plusCase(makePlus(g), 'Like terms', SX_C), lessCase(makeLess(g), 'With a minus', '#fb7185'), parenCase(makeParen(g), 'Parentheses', '#a78bfa'), outCase(makeOut(g), 'Minus outside', '#fb923c'), factorCase(makeFactor(g), 'Factoring', '#34d399'), priceCase(makePrice(g), 'Percents', '#22d3ee')];
  }, [seed]);
  return <EqBoard {...q} cases={cases} mem={mem} />;
}
