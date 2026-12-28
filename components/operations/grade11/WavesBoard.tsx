"use client";

// (it. 1144) Sine & Cosine, grade 11: the height of a point that goes round a circle, drawn along as a wave; how high it goes, how long one wave is, and what the
// numbers in its equation do. At rest it goes round once; the slider puts the point anywhere. Stands on the shell of grade 8
import { useMemo, useRef, useState, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { all } from '../../explorer/wordCues';
import { useAsks } from '../../draw/asked';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook, type StoryKit } from '../grade8/boardShell';
import { restOf, useCases, useRest } from '../grade8/cases';
import { BigKey, Plate } from '../grade8/bigKey';
import { nw } from '../../math/nowrap';
import { LONG, n2, PI_X, WaveFig, WV_COL, WV_H, WV_REST, WV_TABS, WV_W, WV_X, wvAt, wvEq, wvExamples, type WvEx } from './waveGeo';

const mem = shellMem();
const TABS = WV_TABS.map((t, i) => [t, WV_COL[i]] as const);
const DESC = ['how high a point on a circle is', 'the same wave, from its top', 'more waves in the same room', 'the whole wave higher'];
const T = Math.PI / 2;

export function wvLines(e: WvEx): ShLine[] {
  const name = wvEq(e).slice(4), val = (i: number) => nw(<>x = {PI_X(i * 3)}: y = {n2(wvAt(e, i * T))}</>);
  return [
    { head: WV_TABS[e.k], c: WV_COL[e.k], l: DESC[e.k] },
    { id: 'v0', k: 'At the start', kc: WV_X, l: val(0) }, { id: 'v1', k: 'A quarter', kc: WV_X, l: val(1) }, { id: 'v2', k: 'Half way', kc: WV_X, l: val(2) }, { id: 'v3', k: 'Three quarters', kc: WV_X, l: val(3) },
    { id: 'h', k: 'Height', kc: WV_H, l: nw(<>{e.A} up and {e.A} down{e.up ? `, from ${e.up}` : ''}</>) },
    { id: 'w', k: 'One wave', kc: WV_W, l: nw(<>{LONG(e.w)} ≈ {n2((2 * Math.PI) / e.w)} long</>) },
    { id: 'ans', big: true, answer: true, l: nw(<span style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}><i>y</i> = {name}</span>) },
  ];
}

async function wvStory(e: WvEx, { say, tell, dr, next, line }: StoryKit): Promise<boolean | void> {
  const y = (i: number) => n2(wvAt(e, i * T)), f = e.cos ? 'cosine' : 'sine';
  await tell(`A point goes around a circle, and we write down how high it is. It starts ${e.cos ? 'at the top' : 'in the middle'}: y is ${y(0)}.`, [['starts', line('v0')]], { fig: true });
  if (!(await next())) return false;
  await tell(e.w === 1 ? `A quarter of the way around, at π/2: y is ${y(1)}.` : `This one goes around ${e.w} times as fast. At π/2, y is ${y(1)}.`, [[e.w === 1 ? 'quarter' : 'fast', dr('x1', 1800)], ['y', line('v1')]], { fig: true });
  if (!(await next())) return false;
  await tell(`At π, y is ${y(2)}.`, [['At', dr('x2', 1700)], ['y', line('v2')]], { fig: true });
  if (!(await next())) return false;
  await tell(`At 3π/2, y is ${y(3)}. And back to the start, at 2π.`, [['At', dr('x3', 1700)], ['y', line('v3')], ['back', dr('x4', 1800)]], { fig: true });
  if (!(await next())) return false;
  await tell(`These heights make a wave: this is the ${f}. It goes ${e.A} up and ${e.A} down${e.up ? `, from ${e.up}` : ''}. That is the number in front${e.A === 1 ? ', 1, so we do not write it' : ''}.`, [['up', all(dr('h', 900), line('h'))]], { fig: true });
  if (!(await next())) return false;
  await tell(`One whole wave is ${LONG(e.w)} long, about ${n2((2 * Math.PI) / e.w)}. ${e.w === 1 ? 'Then it begins again.' : `The ${e.w} beside x puts ${e.w} waves where there was one.`}`, [['whole', all(dr('w', 1100), line('w'))]], { fig: true });
  if (!(await next())) return false;
  if (e.up) { await tell(`The ${e.up} at the end lifts all of it: its middle is at ${e.up}, not at 0.`, [['lifts', () => undefined]], { fig: true }); if (!(await next())) return false; }
  await tell(`So its equation is ${wvEq(e)}.`, [['equation', line('ans')]]);
  if (!(await next(900))) return false;
  await say(`Done! ${wvEq(e)}: a wave ${e.A} high, ${LONG(e.w)} long.`, true);
}

export default function WavesBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), exs = useMemo(() => wvExamples(seed), [seed]), run2 = !!run;
  const { tab, enter, pick: pickCase } = useCases(mem, run), [x, setX] = useState<number | null>(null), e = exs[tab], lines = wvLines(e), numRef = useRef<HTMLDivElement>(null);
  useAsks('waves', e);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => wvStory(e, k) });
  const { t, again } = useRest(run, enter, 6500), P = run2 ? p : restOf(WV_REST, t, 0.02, 0.96);
  const pick = (i: number) => pickCase(i, () => setX(null)), at = x ?? 3;
  const figure = (w: number, h: number) => <WaveFig e={e} p={P} w={w} h={h} at={run2 || x === null ? undefined : (x * Math.PI) / 6} id="wvb" />;
  const ctrls = ({ small }: ShellLook) => (
    <div className="w-full flex flex-col items-center gap-2 pt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <label className={`w-full max-w-[44rem] flex items-center gap-3 font-extrabold ${small ? 'text-[0.85rem]' : 'text-[1rem]'} text-slate-200 tabular-nums`}>
        <span className="shrink-0 w-[5em] text-right">x = {PI_X(at)}</span>
        <input type="range" data-try-x min={0} max={12} step={1} value={at} aria-label="where the point is" className={`min-w-0 flex-1 cursor-pointer ${small ? 'h-9' : 'h-7'}`} style={{ accentColor: WV_COL[tab] }} onChange={v => setX(Number(v.target.value))} />
        <Plate c={WV_COL[tab]} w="5.4em">y = {n2(wvAt(e, (at * Math.PI) / 6))}</Plate>
      </label>
      <div className="w-full flex justify-center"><BigKey c={WV_COL[tab]} icon="again" small={small} onClick={() => { setX(null); again(); }}>Go around again</BigKey></div>
    </div>
  );
  return <BoardShell mem={mem} tabs={TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.68, phone: 0.78, low: 200 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
