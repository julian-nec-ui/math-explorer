"use client";

// (it. 1064, Julian: "grade 8, Algebra › Equations") Quadratic equations: two answers, one or none — the curve and where it meets the x axis.
// Five tabs (four or more: a carousel on a phone). At rest the curve draws itself and its answers drop onto the axis; a slider rolls a ball
// along the curve — where it touches the axis, that x is an answer
import { Fragment, useMemo, useRef, useState, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook } from './boardShell';
import { restOf, useCases, useRest } from './cases';
import { YOURS, useAsks, useYours } from '../../draw/asked';
import { BigKey, Plate, TryBar } from './bigKey';
import { LtT } from './ltGeo';
import { ParaFig, QD_COL, QD_REST, QD_TABS, drawnQd, dv, fAt, fv, qdExamples, qdText, type QdEx } from './qdGeo';
import { qdStory } from './qdStory';

const mem = shellMem();
const TABS = QD_TABS.map((t, i) => [t, QD_COL[i]] as const);
const DESC = ['a number and its minus', 'a product is 0 when a factor is 0', 'take x out', 'Δ = b² − 4ac', 'the curve touches the axis, or misses it', 'your parabola, with the formula'];

export function qdLines(e: QdEx): ShLine[] {
  const T = qdText(e), x0 = e.roots[e.roots.length - 1];
  return [
    { head: QD_TABS[e.k] ?? YOURS[0], c: QD_COL[e.k], l: DESC[e.k] },
    { id: 'q', l: <LtT s={T.q} /> },
    // (it. 1077: a long line breaks after its comma — it was cut at both ends on a small phone)
    ...T.steps.map((s, i): ShLine => ({ id: `s${i}`, k: s.k, kc: '#fdba74', l: <>{s.s.split(/(?<=[,:]) +/).map((p, j) => <Fragment key={j}>{j > 0 && ' '}<LtT s={p} /></Fragment>)}</> })),
    { id: 'ans', big: true, answer: true, l: <LtT s={T.ans} /> },
    ...(e.roots.length ? [{ id: 'chk', k: e.k === 5 ? `Check, x ${Math.abs(x0 - Math.round(x0 * 100) / 100) > 1e-9 ? '≈' : '='} ${dv(x0)}` : `Check, x = ${fv(x0)}`, kc: '#86efac', l: <span className="whitespace-nowrap">{Math.abs(fAt(e, x0)) < 1e-9 ? 0 : fv(fAt(e, x0))} ✓</span> }] : []),
  ];
}

export default function QuadraticBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), own = useYours<{ a: number; b: number; c: number }>('quadratic', mem, TABS.length), exs = useMemo(() => [...qdExamples(seed), ...(own ? [drawnQd(own)] : [])], [seed, own]), run2 = !!run;
  const { tab: tab0, enter, pick: pickCase } = useCases(mem, run), [x, setX] = useState(0);
  const tab = exs[tab0] ? tab0 : 0, e = exs[tab], lines = qdLines(e), numRef = useRef<HTMLDivElement>(null);
  const ask = e.k === 5 ? exs[0] : e;
  useAsks('quadratic', { a: ask.a, b: ask.b, c: ask.c });
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => qdStory(e, k) });
  const dur = 1300 + QD_REST[e.k].length * 1000;
  const { t, again } = useRest(run, enter, dur);
  const pick = (i: number) => pickCase(i, () => setX(0));
  const rest = restOf(QD_REST[e.k], t, 0.06, 0.9);
  // (at rest, "One or none" ends touching — the lifting is the story's)
  if (!run2 && e.k === 4) rest.u = 0;
  const P = run2 ? p : rest, eq = run2 ? p.eq ?? 0 : t > 0.97 ? 1 : 0;
  const T = qdText(e), r = e.roots, vx = -e.b / (2 * e.a), lo = Math.floor(Math.min(...r, vx, 0) - 2), hi = Math.ceil(Math.max(...r, vx, 0) + 2);
  const y = fAt(e, x), ok = Math.abs(y) < 1e-9;
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const eh = low ? 28 : phone ? 36 : 46 * rk;
    return (
      <div className="w-full h-full flex flex-col items-center">
        <div data-qd-eq className="shrink-0 grid place-items-center font-bold [text-shadow:0_2px_0_rgba(0,0,0,0.6)]" style={{ height: eh, fontSize: low ? '0.95rem' : phone ? '1.2rem' : '1.5rem', lineHeight: 1, fontFamily: "Georgia, 'Times New Roman', serif" }}>
          <span key={eq} style={{ animation: 'fadeSlow .5s ease-out both' }}><LtT s={eq === 0 ? T.q : T.ans} /></span>
        </div>
        <div className="w-full" style={{ height: h - eh }}><ParaFig e={e} p={P} w={w} h={h - eh} x={x} ball={!run2} /></div>
      </div>
    );
  };
  const ctrls = ({ small }: ShellLook) => (
    <div className="w-full flex flex-col items-center gap-2 pt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <TryBar x={x} lo={lo} hi={hi} step={e.k === 3 || e.k === 5 ? 0.5 : 1} c={QD_COL[e.k]} small={small} label="the x tried" onX={setX}><Plate ok={ok}>{ok ? 'answer ✓' : 'not 0'}</Plate></TryBar>
      <div data-qd-try className={`font-extrabold tabular-nums text-center ${small ? 'text-[0.9rem]' : 'text-[1.05rem]'}`} style={{ color: ok ? '#86efac' : '#e2e8f0' }}>x = {fv(x)}: the left side is {fv(y)}{ok ? ' — an answer!' : ''}</div>
      <div className="w-full flex justify-center"><BigKey c={QD_COL[e.k]} icon="again" small={small} onClick={again}>Show it again</BigKey></div>
    </div>
  );
  return <BoardShell mem={mem} tabs={own ? [...TABS, YOURS] : TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.68, phone: 0.95, low: 220 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
