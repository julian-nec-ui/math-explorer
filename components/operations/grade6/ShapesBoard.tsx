"use client";

// (it. 1144) Flat Shapes, grade 6: how far it is around a shape, and how many little squares it holds. Five of them; each one turned into a rectangle — a corner
// moved over, a twin beside it, a circle's slices in a row. At rest it builds itself once. Stands on the shell of grade 8
import { useMemo, useRef, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { all } from '../../explorer/wordCues';
import { useAsks } from '../../draw/asked';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook, type StoryKit } from '../grade8/boardShell';
import { restOf, useCases, useRest } from '../grade8/cases';
import { BigKey } from '../grade8/bigKey';
import { nw } from '../../math/nowrap';
import { SH_COL, SH_REST, SH_TABS, ShapeFig, shExamples, shText, type ShEx } from './shGeo';

const mem = shellMem();
const TABS = SH_TABS.map((t, i) => [t, SH_COL[i]] as const);
const DESC = ['four right angles', 'its sides parallel two by two', 'three sides', 'two parallel sides, the bases', 'every point as far from the center'];

export function shLines(e: ShEx): ShLine[] {
  const T = shText(e);
  return [
    { head: SH_TABS[e.k], c: SH_COL[e.k], l: DESC[e.k] },
    // (it. 1219, Julian) the circle is an extra here: its own subject is grade 7's Circles
    ...(e.k === 4 ? [{ id: 'x', k: 'An extra', kc: '#e79bb0', l: 'step by step in grade 7, Circles' }] : []),
    { id: 's', k: 'Its sizes', kc: '#7dd3fc', l: T.sides },
    { id: 't', k: 'Around it', kc: '#fde68a', l: nw(T.round) },
    { id: 'm', k: 'Inside', kc: '#c4b5fd', l: T.inside },
    { id: 'rule', k: 'The rule', kc: '#86efac', l: nw(`Area = ${T.rule}`) },
    { id: 'ans', big: true, answer: true, l: nw(<>Area = {T.ans}</>) },
  ];
}

async function shStory(e: ShEx, { say, tell, dr, next, line }: StoryKit): Promise<boolean | void> {
  const { k, v } = e, T = shText(e), name = SH_TABS[k].toLowerCase(), a = /^[aeiou]/.test(name) ? 'an' : 'a';
  await tell(`This is ${a} ${name}: ${DESC[k]}.${k === 4 ? ' It is an extra here. In grade 7 we take it step by step.' : ''}`, [[name, dr('g', 900)], ...(k === 4 ? [['extra', line('x')] as [string, () => void]] : [])], { fig: true });
  if (!(await next())) return false;
  await tell(['The side a is the base, b is how high it is.', 'a is the base. b is slanted. h goes straight up: that is the height.', 'c is the base. h goes straight up to the top corner: that is the height.', 'The long base is B, the short one is b. h goes straight up between them.', 'r goes from the center to the edge: that is the radius.'][k], [[['base', 'base', 'base', 'base', 'center'][k], all(dr('s', 700), line('s'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`How far is it all the way around? ${T.round}.`, [['far', dr('t', 2400)], ['around', () => undefined], [T.round.split(' ')[0], line('t')]], { fig: true });
  if (!(await next())) return false;
  if (k === 0) await tell(`How much is inside? Fill it with little squares: ${v.b} rows, ${v.a} in each.`, [['Fill', dr('q', 2600)], ['rows', line('m')]], { fig: true });
  else if (k === 1) {
    await tell('How much is inside? Cut off the left corner, and put it at the right. It is a rectangle now!', [['Cut', () => undefined], ['put', dr('m', 1500)], ['rectangle', line('m')]], { fig: true });
    if (!(await next())) return false;
    await tell(`Fill it with little squares: ${v.h} rows, ${v.a} in each.`, [['Fill', dr('q', 2400)]], { fig: true });
  } else if (k === 4) await tell('How much is inside? Cut it in slices, like a pizza, and stand them in a row, one up, one down. It is almost a rectangle: half the way around long, and r high.', [['slices', () => undefined], ['stand', dr('m', 2600)], ['rectangle', line('m')]], { fig: true });
  else {
    await tell(`How much is inside? Make a twin, and turn it upside down beside it. Together they are ${k === 2 ? 'twice the triangle' : 'twice the trapezoid'}: ${k === 2 ? `${v.c} · ${v.h}` : `(${v.B} + ${v.b}) · ${v.h}`}.`, [['twin', () => undefined], ['turn', dr('m', 1700)], ['Together', line('m')]], { fig: true });
    if (!(await next())) return false;
    await tell('So one of them is half of that.', [['half', dr('q', 1600)]], { fig: true });
  }
  if (!(await next())) return false;
  await tell(`The rule: the area is ${['a times b', 'the base times the height', 'the base times the height, divided by 2', 'the two bases together, times the height, divided by 2', 'pi times r squared'][k]}.`, [['rule', line('rule')]]);
  if (!(await next())) return false;
  await tell(`${T.ans}.`, [[T.ans.split(' ')[0].replace(/[()]/g, ''), line('ans')]]);
  if (!(await next(900))) return false;
  await say(`Done! ${T.round.split(/[=≈] /)[1]} around it, and ${T.ans.split(/[=≈] /)[1]} little squares inside.`, true);
}

export default function ShapesBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), exs = useMemo(() => shExamples(seed), [seed]), run2 = !!run;
  const { tab, enter, pick } = useCases(mem, run), e = exs[tab], lines = shLines(e), numRef = useRef<HTMLDivElement>(null);
  useAsks('shapes', tab);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => shStory(e, k) });
  const { t, again } = useRest(run, enter, 5200), P = run2 ? p : restOf(SH_REST, t, 0.02, 0.96);
  const figure = (w: number, h: number) => <ShapeFig e={e} p={P} w={w} h={h} id="shb" />;
  const ctrls = ({ small }: ShellLook) => <div className="w-full flex justify-center pt-1"><BigKey c={SH_COL[tab]} icon="again" small={small} onClick={again}>Show it again</BigKey></div>;
  return <BoardShell mem={mem} tabs={TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.72, phone: 0.8, low: 200 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
