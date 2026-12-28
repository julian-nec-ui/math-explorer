"use client";

// (it. 949, Julian — mock-up "Systems of Equations board", 8500b80b) Systems of equations, grade 8 (8.EE.8). N1 is a seed (New
// Numbers: new random systems every time). Four examples: 1. one solution, solved three ways — the graph, substitution,
// elimination; 2. another one, by the graph and checked; 3. parallel lines: no solution; 4. the same line: infinitely many.
// (it. 1030, Julian: "bigger, the explanation sliding under the figure") on the shared shell: the four on tabs, the two cards over
// a big graph, the working beside it (under it, held upright); at rest a slider moves a plumb line: one x, both y's
import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { rngOf } from '../../testing/model/probModel';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook, type StoryKit } from './boardShell';
import { YOURS, useAsks, useYours } from '../../draw/asked';
import { Plate, TryBar } from './bigKey';
import { SGraph, SY_A, SY_B, SY_P, SysCard, co, drawnSys, eq2Text, eqText, makeSys, n, tail, type Sys } from './sysGeo';
import { nw } from '../../math/nowrap';
import { all } from '../../explorer/wordCues';

export const examplesOf = (seed: number): Sys[] => { const r = rngOf(Math.max(1, Math.round(seed)) * 7919); return [makeSys(r, 'one'), makeSys(r, 'one'), makeSys(r, 'none'), makeSys(r, 'many')]; };
const TABS = [['Three ways', '#f472b6'], ['Cross', '#38bdf8'], ['Parallel', '#f2b84b'], ['Same line', '#a78bfa']] as const;
const mem = shellMem();
const soft = (c: string) => `color-mix(in srgb, ${c} 72%, white)`;
const res = (x: ReactNode) => <b data-wand-result style={{ color: soft(SY_P) }}>{x}</b>;
const by = (m: number, x: number) => `${m === 1 ? '' : m === -1 ? '−' : `${n(m)} · `}${x < 0 ? `(${n(x)})` : n(x)}`;
const r2 = (v: number) => Math.round(v * 100) / 100 || 0;
// (rounded, the hand's own point is only near)
const is = (s: Sys, i: 0 | 1) => (s.near?.[i] ? '≈' : '=');
// what stands on the right of y =
const right = (m: number, b: number) => (m ? `${co(m)}x${tail(b)}` : n(b));
const pt = (s: Sys) => `(${n(s.x)}, ${n(s.y)})`;

/** which of the four it is worked as: the hand's own (tab 4) by what its lines do */
const likeOf = (s: Sys, tab: number) => (tab < TABS.length ? tab : s.kind === 'one' ? 0 : s.kind === 'none' ? 2 : 3);
export function sysLines(s: Sys, tab0: number): ShLine[] {
  const tab = likeOf(s, tab0), one = s.kind === 'one', dm = r2(s.m1 - s.m2), db = r2(s.b2 - s.b1);
  const what = ['solved in three ways', 'solved on the graph, then checked', 'the lines never meet', 'one line on top of the other'][tab];
  const eqs: ShLine[] = [{ id: 'l1', k: 'Line 1', kc: soft(SY_A), l: nw(eqText(s.m1, s.b1)) }, { id: 'l2', k: 'Line 2', kc: soft(SY_B), l: nw(eq2Text(s)) }];
  const end = (t: ReactNode, k = 'Solution'): ShLine => ({ id: 'end', big: true, answer: true, l: nw(<><span style={{ color: soft(SY_P) }}>{k}</span> {t}</>) });
  if (tab === 0) return [
    { head: tab0 === tab ? TABS[0][0] : YOURS[0], c: tab0 === tab ? TABS[0][1] : YOURS[1], l: what },
    { id: 'g', k: '1. Graph', kc: soft(SY_P), l: nw(<>they cross at {s.near && 'about '}{res(pt(s))}</>) },
    { id: 's1', k: '2. Substitution', kc: soft(SY_P), l: nw(`${right(s.m1, s.b1)} = ${right(s.m2, s.b2)}`) },
    ...(dm === 1 ? [] : [{ id: 's2', l: nw(`${co(dm)}x = ${n(db)}`) }]),
    { id: 's3', l: nw(<>x {is(s, 0)} {res(n(s.x))}, y {s.m1 ? is(s, 0) : '='} {s.m1 ? <>{by(s.m1, s.x)}{tail(s.b1)} {is(s, 1)} </> : null}{res(n(s.y))}</>) },
    { id: 'e1', k: '3. Elimination', kc: soft(SY_P), l: nw(`0 = ${co(dm)}x${tail(-db)}`) },
    { id: 'e2', l: nw(<>x {is(s, 0)} {res(n(s.x))}, y {is(s, 1)} {res(n(s.y))}</>) },
    end(s.near ? `≈ ${pt(s)}` : pt(s)),
  ];
  if (one) return [
    { head: TABS[1][0], c: TABS[1][1], l: what }, ...eqs,
    { id: 'g', k: 'Graph', kc: soft(SY_P), l: nw(<>they cross at {res(pt(s))}</>) },
    { id: 'c1', k: 'Check 1', kc: soft(SY_A), l: nw(<>{by(s.m1, s.x)}{tail(s.b1)} = {n(s.y)} <b className="text-[#86efac]">✓</b></>) },
    { id: 'c2', k: 'Check 2', kc: soft(SY_B), l: nw(<>{by(s.m2, s.x)}{tail(s.b2)} = {n(s.y)} <b className="text-[#86efac]">✓</b></>) },
    end(pt(s)),
  ];
  if (s.kind === 'none') return [
    { head: tab0 === tab ? TABS[2][0] : 'Yours: parallel', c: TABS[2][1], l: what }, ...eqs,
    { id: 'p', k: 'Same slope', kc: '#fda4af', l: nw(<>{n(s.m1)} and {n(s.m2)}</>) },
    { id: 'q', k: 'They cross y at', kc: '#5eead4', l: nw(<>{n(s.b1)} and {n(s.b2)}</>) },
    end('no solution', ''),
  ];
  return [
    { head: tab0 === tab ? TABS[3][0] : 'Yours: the same line', c: TABS[3][1], l: what }, ...eqs,
    s.k ? { id: 'p', k: 'Line 2', kc: soft(SY_B), l: nw(<>÷ {s.k} on both sides</>) } : { id: 'p', k: 'Same slope', kc: '#fda4af', l: n(s.m1) },
    { id: 'q', l: nw(<>{eqText(s.m1, s.b1)}: the same!</>) },
    end('infinitely many solutions', ''),
  ];
}

async function sysStory(s: Sys, tab0: number, { say, tell, dr, next, line }: StoryKit): Promise<boolean | void> {
  const tab = likeOf(s, tab0), e1 = eqText(s.m1, s.b1), e2 = eq2Text(s), dm = r2(s.m1 - s.m2), db = r2(s.b2 - s.b1), a = s.near ? 'about ' : '', ax = s.near?.[0] ? 'about ' : '', ay = s.near?.[1] ? 'about ' : '', ex = ax ? 'is about' : '=', ey = ay ? 'is about' : '=';
  await tell('A system is two equations at the same time. Which x and y make both of them true?', [], { fig: true });
  if (!(await next())) return false;
  await tell(`${tab ? 'The' : 'First, with a graph. The'} first line is ${e1}. Draw it.`, [['line', all(dr('c1', 700), line('l1'))], ['Draw', dr('l1', 1400)]], { fig: true });
  if (!(await next())) return false;
  await tell(`The second line is ${e2}. Draw it too.`, [['line', all(dr('c2', 700), line('l2'))], ['Draw', dr('l2', 1400)]], { fig: true });
  if (!(await next())) return false;
  if (s.kind === 'one') {
    await tell(`They cross at one point: x is ${ax}${n(s.x)}, y is ${ay}${n(s.y)}. This point is on both lines.`, [['cross', dr('pt', 700)], ['both', line('g')]], { fig: true });
    if (!(await next(900))) return false;
  }
  if (tab === 0) {
    await tell(`Second way: substitution. Both of them say what y is. So the two right sides are equal: ${right(s.m1, s.b1)} = ${right(s.m2, s.b2)}.`, [['equal', line('s1')]]);
    if (!(await next())) return false;
    if (dm !== 1) { await tell(`Put the x on one side, and the numbers on the other: ${co(dm)}x = ${n(db)}.`, [['other', line('s2')]]); if (!(await next())) return false; }
    await tell(`So x ${ex} ${n(s.x)}. Put it in the first equation: y ${ey} ${n(s.y)}. The same point!`, [['So', line('s3')]]);
    if (!(await next(900))) return false;
    await tell('Third way: elimination. Take the second equation away from the first. y take away y is 0, so the y is gone.', [['away', line('e1')]]);
    if (!(await next())) return false;
    await tell(`Now there is only x: x ${ex} ${n(s.x)}. And then y ${ey} ${n(s.y)}.`, [['only', line('e2')]]);
    if (!(await next(900))) return false;
    await tell(`Three ways, one answer: ${a}${pt(s)}.`, [['answer', line('end')]]);
  } else if (s.kind === 'one') {
    await tell(`Let us check it in the first equation: ${by(s.m1, s.x)}${tail(s.b1)} = ${n(s.y)}. Right!`, [['first', line('c1')]]);
    if (!(await next())) return false;
    await tell(`And in the second: ${by(s.m2, s.x)}${tail(s.b2)} = ${n(s.y)}. Right too!`, [['second', line('c2')]]);
    if (!(await next())) return false;
    await tell(`So the solution is ${pt(s)}.`, [['solution', line('end')]]);
  } else if (s.kind === 'none') {
    await tell(`Look: both have the same slope, ${n(s.m1)}. They go up or down in the same way.`, [['slope', line('p')]], { fig: true });
    if (!(await next())) return false;
    await tell(`But one crosses the y-axis at ${n(s.b1)}, the other at ${n(s.b2)}. They are parallel.`, [['crosses', line('q')]], { fig: true });
    if (!(await next())) return false;
    await tell('Parallel lines never meet. No point is on both of them: there is no solution.', [['no', line('end')]]);
  } else {
    await tell('Look: the second line lies exactly on the first. The orange one, with the dots, is line 1. The blue one is line 2.', [], { fig: true });
    if (!(await next())) return false;
    if (s.k) await tell(`Why? Divide the second equation by ${s.k}, on both sides: ${e1}. It is the same equation!`, [['Divide', line('p')], ['same', line('q')]]);
    else await tell(`Why? Read the second equation: ${e2}. It is the same equation!`, [['second', line('p')], ['same', line('q')]]);
    if (!(await next())) return false;
    await tell('Every point of the line is on both: infinitely many solutions.', [['infinitely', line('end')]]);
  }
  if (!(await next(900))) return false;
  await say(s.kind === 'one' ? 'Done! The lines cross at one point: one solution.' : s.kind === 'none' ? 'Done! Parallel lines: no solution.' : 'Done! The same line twice: infinitely many solutions.', true);
}

export default function SystemsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), own = useYours<{ m1: number; b1: number; m2: number; b2: number }>('systems', mem, TABS.length), exs = useMemo(() => [...examplesOf(seed), ...(own ? [drawnSys(own)] : [])], [seed, own]), run2 = !!run;
  const [tab0, setTab] = useState(mem.tab), tab = exs[tab0] ? tab0 : 0, [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0)), [pr, setPr] = useState(1);
  const s = exs[tab], lines = sysLines(s, tab), numRef = useRef<HTMLDivElement>(null);
  const lo = Math.min(-1, Math.floor(s.x - 1)), hi = Math.max(7, Math.ceil(s.x + 1)), ask = tab < TABS.length ? s : exs[0];
  const [x, setX] = useState<number | null>(null);
  useAsks('systems', [{ m: ask.m1, b: ask.b1, eq: eqText(ask.m1, ask.b1) }, { m: ask.m2, b: ask.b2, eq: eq2Text(ask) }]);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => sysStory(s, tab, k) });
  useEffect(() => { if (run || !enter) return; let raf = 0, t = 0, l = performance.now(); const go = (q: number) => { t += Math.min(50, q - l); l = q; const v = Math.min(1, t / 2200); setPr(v); if (v < 1) raf = requestAnimationFrame(go); }; raf = requestAnimationFrame(go); return () => cancelAnimationFrame(raf); }, [enter, run]);
  const pick = (t: number) => { if (t === tab) return; mem.tab = t; setTab(t); setX(null); setEnter(q => q + 1); };
  const seg = (a: number, b: number) => { const q = Math.max(0, Math.min(1, (pr - a) / (b - a))); return q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2; };
  const v = (k: string) => p[k] ?? 0;
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const ch = low ? 38 : phone ? 56 : w < 520 * rk ? 58 * rk : 52 * rk, on1 = run2 ? v('c1') > 0 : true, on2 = run2 ? v('c2') > 0 : true;
    return (
      <div className="w-full h-full">
        <div className={`flex justify-center ${phone ? 'gap-2 px-2.5' : 'gap-4 px-3'}`} style={{ height: ch, perspective: 900 }}>
          <div className={phone || low || w < 520 * rk ? 'min-w-[6.6rem]' : ''}><SysCard label={low ? '' : 'LINE 1'} c="a" on={on1} small={phone || w < 520 * rk} tiny={low}>{eqText(s.m1, s.b1)}</SysCard></div>
          <div className={phone || low || w < 520 * rk ? 'min-w-[6.6rem]' : ''}><SysCard label={low ? '' : 'LINE 2'} c="b" on={on2} small={phone || w < 520 * rk} tiny={low}>{eq2Text(s)}</SysCard></div>
        </div>
        <SGraph s={s} id="syb" W={w} H={h - ch - 4} fs={low ? 10 : phone ? 12 : w < 600 * rk ? 13 * rk : 15 * rk} pr={run2 ? [v('l1'), v('l2'), v('pt')] : [seg(0.05, 0.5), seg(0.35, 0.8), seg(0.8, 1)]} at={run2 || x === null ? undefined : x} label={x === null || x === s.x} />
      </div>
    );
  };
  const xx = x ?? (s.kind === 'one' ? s.x : 2), at0 = s.near && xx === s.x, y1 = at0 ? s.y : r2(s.m1 * xx + s.b1), y2 = at0 ? s.y : r2(s.m2 * xx + s.b2);
  const ctrls = ({ small }: ShellLook) => (
    <div className="w-full flex flex-col items-center gap-2 pt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <TryBar x={xx} lo={lo} hi={hi} c={y1 === y2 ? '#4ade80' : '#f87171'} small={small} label="the x tried" onX={setX} />
      <div className={`flex flex-wrap items-center justify-center gap-2 font-extrabold tabular-nums ${small ? 'text-[0.85rem]' : 'text-[1rem]'}`}>
        <Plate c={SY_A} w="7.2em">Line 1: {n(y1)}</Plate><Plate c={SY_B} w="7.2em">Line 2: {n(y2)}</Plate><Plate ok={y1 === y2} w="5.6em">{y1 === y2 ? 'equal ✓' : 'not equal'}</Plate>
      </div>
      <p className={`text-center text-slate-400 font-semibold ${small ? 'text-[0.74rem]' : 'text-[0.85rem]'}`}>Slide x: where do both lines give the same y?</p>
    </div>
  );
  return <BoardShell mem={mem} tabs={own ? [...TABS, YOURS] : TABS.map(t => t)} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.85, phone: 1.02, low: 226 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
