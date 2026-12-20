"use client";

// (it. 949, Julian — mock-up "Systems of Equations board", 8500b80b) Systems of equations, grade 8 (8.EE.8). N1 is a seed
// (New Numbers: new random systems every time). Explain to Me goes through four examples (Julian: 3–4, random): 1. one
// solution, solved three ways — the graph, substitution, elimination; 2. another one, by the graph and checked by
// substitution; 3. parallel lines: no solution; 4. the same line: infinitely many. The equations as 3D cards, the graph
// beside them (under them on a phone held upright), the working line by line
import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { explainGate, explainSay, explainWhenShown, numberValue, paced, pausableTimeout, type BoardProps } from '../../math/shared';
import { isTall, useBoardWidth } from '../grade4/boardSize';
import { rngOf } from '../../testing/model/probModel';
import { SGraph, SysCard, co, eq2Text, eqText, makeSys, n, tail, type Sys } from './sysGeo';

export const examplesOf = (seed: number): Sys[] => { const r = rngOf(Math.max(1, Math.round(seed)) * 7919); return [makeSys(r, 'one'), makeSys(r, 'one'), makeSys(r, 'none'), makeSys(r, 'many')]; };
type W = 'g' | 's1' | 's2' | 's3' | 'e1' | 'e2' | 'e3' | 'p' | 'm';
type St = { ex: number; st: number; c: number; m: number; w: W[]; sol: string };
const METHODS = ['Graph', 'Substitution', 'Elimination'];

export default function SystemsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const exs = useMemo(() => examplesOf(numberValue(num1)), [num1]);
  const tall = isTall(availableWidth, availableHeight);
  // (a phone held sideways: the board narrow beside the buttons — small cards, small words)
  const low = !tall && (availableWidth ?? 640) < 520;
  const w = useBoardWidth(tall ? 340 : 720, tall ? 420 : 380, availableWidth, availableHeight);
  const [S, setS] = useState<St>({ ex: 0, st: 3, c: 2, m: 2, w: ['e1', 'e2', 'e3'], sol: `(${n(exs[0].x)}, ${n(exs[0].y)})` });
  const numRef = useRef<HTMLDivElement>(null);
  const set = (p: Partial<St>) => setS(s => ({ ...s, ...p }));

  useEffect(() => {
    if (!run) return;
    let alive = true;
    const wait = (ms: number) => new Promise<boolean>(resolve => pausableTimeout(() => resolve(alive), paced(ms)));
    const say = async (text: string, last = false, onShow?: () => void) => { await explainGate(); if (!alive) return; onStatus(text); explainSay(text, [numRef.current], last, onShow); await explainWhenShown(); };
    const pt = (s: Sys) => `(${n(s.x)}, ${n(s.y)})`;
    (async () => {
      await Promise.resolve();
      if (!alive) return;
      const [a, b, c, d] = exs;
      // ——— example 1: three ways ———
      setS({ ex: 0, st: 0, c: 0, m: -1, w: [], sol: '' });
      await say('A system is two equations at the same time. Which x and y make both of them true? Example 1: we solve it three ways.', false, () => set({ c: 2 }));
      if (!alive || !(await wait(1400))) return;
      await say(`1. With a graph. Draw the first line: ${eqText(a.m1, a.b1)}.`, false, () => set({ st: 1, m: 0 }));
      if (!alive || !(await wait(1500))) return;
      await say(`Draw the second: ${eqText(a.m2, a.b2)}.`, false, () => set({ st: 2 }));
      if (!alive || !(await wait(1500))) return;
      await say(`They cross at one point, ${pt(a)}. It is on both lines.`, false, () => set({ st: 3, w: ['g'] }));
      if (!alive || !(await wait(1500))) return;
      await say(`2. Substitution. The first says y is ${co(a.m1)}x${tail(a.b1)}. Put that in place of y in the second.`, false, () => set({ m: 1, w: ['s1'] }));
      if (!alive || !(await wait(1500))) return;
      await say(`Solve it: x is ${n(a.x)}. Then y is ${n(a.y)}. The same point!`, false, () => set({ w: ['s1', 's2', 's3'] }));
      if (!alive || !(await wait(1500))) return;
      await say('3. Elimination. Take the second equation away from the first: the y’s cancel out.', false, () => set({ m: 2, w: ['e1'] }));
      if (!alive || !(await wait(1500))) return;
      await say(`So x is ${n(a.x)} and y is ${n(a.y)}. Three ways, one answer: ${pt(a)}.`, false, () => set({ w: ['e1', 'e2', 'e3'], sol: pt(a) }));
      if (!alive || !(await wait(1800))) return;
      // ——— example 2: the graph, then a check ———
      setS({ ex: 1, st: 0, c: 2, m: 0, w: [], sol: '' });
      await say(`Example 2: ${eqText(b.m1, b.b1)} and ${eqText(b.m2, b.b2)}. Draw both lines.`, false, () => set({ st: 2 }));
      if (!alive || !(await wait(1600))) return;
      await say(`They cross at ${pt(b)}. Check it by substitution in both equations.`, false, () => set({ st: 3, m: 1, w: ['g', 's1', 's2', 's3'], sol: pt(b) }));
      if (!alive || !(await wait(1800))) return;
      // ——— example 3: parallel ———
      setS({ ex: 2, st: 0, c: 2, m: 0, w: [], sol: '' });
      await say(`Example 3: ${eqText(c.m1, c.b1)} and ${eqText(c.m2, c.b2)}.`, false, () => set({ st: 2 }));
      if (!alive || !(await wait(1500))) return;
      await say(`Both have the same slope, ${n(c.m1)}, but they start at different places: the lines are parallel. They never meet: no solution.`, false, () => set({ w: ['p'], sol: 'no solution' }));
      if (!alive || !(await wait(1800))) return;
      // ——— example 4: the same line ———
      setS({ ex: 3, st: 0, c: 2, m: 0, w: [], sol: '' });
      await say(`Example 4: ${eqText(d.m1, d.b1)} and ${eq2Text(d)}.`, false, () => set({ st: 1 }));
      if (!alive || !(await wait(1400))) return;
      await say(`Divide the second by ${d.k}: it is the same equation! The two lines lie on top of each other: infinitely many solutions.`, false, () => set({ st: 2, w: ['m'], sol: 'infinitely many' }));
      if (!alive || !(await wait(1800))) return;
      await say('Done! One crossing point: one solution. Parallel lines: none. The same line: infinitely many.', true);
      onDone();
    })();
    return () => { alive = false; };
  // (remounted for every run)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const s = exs[S.ex];
  const X = s.x < 0 ? `(${n(s.x)})` : n(s.x);
  const L: Record<W, ReactNode[]> = {
    g: [`the lines cross at (${n(s.x)}, ${n(s.y)})`],
    s1: [`${co(s.m1)}x${tail(s.b1)} = ${co(s.m2)}x${tail(s.b2)}`],
    s2: s.m1 - s.m2 === 1 ? [] : [`${co(s.m1 - s.m2)}x = ${n(s.b2 - s.b1)}`],
    s3: [`x = ${n(s.x)},  y = ${s.m1 === 1 ? '' : s.m1 === -1 ? '−' : `${n(s.m1)}·`}${X}${tail(s.b1)} = ${n(s.y)}`],
    e1: [`y − y = (${co(s.m1)}x${tail(s.b1)}) − (${co(s.m2)}x${tail(s.b2)})`],
    e2: [`0 = ${co(s.m1 - s.m2)}x${tail(s.b1 - s.b2)}`],
    e3: [`x = ${n(s.x)},  y = ${n(s.y)}`],
    p: [`same slope ${n(s.m1)}, different start: ${n(s.b1)} and ${n(s.b2)}`],
    m: [`${eq2Text(s)}  ÷ ${s.k}  →  ${eqText(s.m1, s.b1)}`],
  };
  const head: Partial<Record<W, string>> = { g: 'Graph', s1: 'Substitution', e1: 'Elimination' };
  return (
    <div data-say-left className="flex flex-col items-center gap-2 pt-4 desk:pt-[52px] pb-28" style={{ width: w }}>
      <div data-sy-board data-tour-avoid className={`w-full grid items-center gap-3 rounded-[1.3rem] border border-[#2a1c22] bg-[linear-gradient(160deg,#141a22,#0d1117_70%)] p-3 shadow-[0_2px_0_#3a1c26,0_4px_0_#2a121a,0_6px_0_#1c0c12,0_18px_34px_rgba(0,0,0,0.5)] ${tall ? 'grid-cols-1' : low ? 'grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 p-2' : 'grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)]'}`}>
        <div className="flex flex-col gap-2.5 min-w-0">
          <span className={`self-center whitespace-nowrap rounded-full border border-[#f472b6]/50 px-3 py-0.5 ${low ? 'text-[0.55rem]' : 'text-[0.7rem]'} font-black uppercase tracking-[0.14em] text-[#fbcfe8]`}>Example {S.ex + 1} of 4</span>
          <div className={tall ? 'grid grid-cols-2 gap-2' : 'flex flex-col gap-2.5'} style={{ perspective: 900 }}>
            <SysCard label="LINE 1" c="a" on={S.c >= 1} small={tall} tiny={low}>{eqText(s.m1, s.b1)}</SysCard>
            <SysCard label="LINE 2" c="b" on={S.c >= 2} small={tall} tiny={low}>{eq2Text(s)}</SysCard>
          </div>
          <div style={{ opacity: S.sol ? 1 : 0, transform: S.sol ? 'none' : 'scale(.7) perspective(600px) rotateX(60deg)', transition: '.8s cubic-bezier(.2,1.3,.3,1)' }}>
            <SysCard label="" c="p" small={tall || low}>solution: {S.sol || '…'}</SysCard>
          </div>
          {s.kind === 'one' && (
            <div className="flex justify-center gap-1">
              {METHODS.map((t, i) => <span key={t} className={`rounded-full border px-2.5 py-0.5 text-[0.62rem] font-black uppercase tracking-[0.08em] transition-all duration-300 ${S.m === i ? 'border-[#f472b6] bg-[linear-gradient(180deg,#4a1d3a,#24101c)] text-white -translate-y-0.5 shadow-[0_3px_0_#500724]' : 'border-slate-700 text-slate-400'}`}>{t}</span>)}
            </div>
          )}
          <div ref={numRef} data-sy-num aria-live="polite" className={`flex min-h-[5.5rem] flex-col gap-0.5 font-bold italic text-zinc-300 ${tall ? 'items-center text-[0.9rem]' : low ? 'text-[0.68rem]' : 'text-[0.95rem]'}`} style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}>
            {S.w.flatMap(k => [
              ...(head[k] ? [<span key={`h${k}`} className="mt-0.5 not-italic text-[0.62rem] font-black uppercase tracking-[0.14em] text-[#fbcfe8]" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{head[k]}</span>] : []),
              ...L[k].map((l, i) => <span key={`${k}${i}`} className={`animate-demo-in ${tall ? 'text-center' : low ? '' : 'whitespace-nowrap'}`}>{l}</span>),
            ])}
          </div>
        </div>
        <div className="min-w-0"><SGraph s={s} st={S.st} id="syb" /></div>
      </div>
    </div>
  );
}
