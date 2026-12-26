"use client";

// (it. 1061, Julian: "grade 8, Algebra › Working with Letters") Short formulas: each one drawn as an area, its pieces coming as the voice
// names them. Four tabs: (a + b)², (a − b)², (a − b)(a + b), (x + p)(x + q). At rest it builds itself once; a slider tries any x — both
// sides give the same number. Stands on the shell like Like terms
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook } from './boardShell';
import { BigKey, Plate, TryBar } from './bigKey';
import { AreaFig, FM_COL, FM_REST, FM_TABS, FmT, fmAt, fmExamples, fmText, type FmEx } from './fmGeo';
import { fmStory } from './fmStory';

const mem = shellMem();
const TABS = FM_TABS.map((t, i) => [t, FM_COL[i]] as const);
const DESC = ['the square of a sum', 'the square of a difference', 'the difference of two squares', 'two brackets with x'];

export function fmLines(e: FmEx): ShLine[] {
  const T = fmText(e), C = fmAt(e, 2);
  return [
    { head: FM_TABS[e.k], c: FM_COL[e.k], l: DESC[e.k] },
    { id: 'q', l: <FmT s={T.q} /> },
    { id: 'pc', k: e.k === 2 ? 'Without the corner' : 'Its pieces', kc: '#fdba74', l: <FmT s={T.pieces} /> },
    { id: 'ans', big: true, answer: true, l: <><FmT s={T.q} /> <span className="text-slate-400 mx-[0.2em]">=</span> <FmT s={T.ans} /></> },
    { id: 'rule', k: 'The rule', kc: '#7dd3fc', l: <span className="text-[0.92em]"><FmT s={T.rule.replace(/[ab]/g, m => m)} /></span> },
    { id: 'chk', k: 'Check, x = 2', kc: '#86efac', l: <span className="whitespace-nowrap">{C.qv} <span className="text-slate-400">and</span> {C.av} ✓</span> },
  ];
}

export default function FormulasBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), exs = useMemo(() => fmExamples(seed), [seed]), run2 = !!run;
  const [tab, setTab] = useState(mem.tab), [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0)), [t, setT] = useState(run ? 0 : 1), [x, setX] = useState(3);
  const e = exs[tab], lines = fmLines(e), numRef = useRef<HTMLDivElement>(null);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => fmStory(e, k) });
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const dur = 1400 + FM_REST[e.k].length * 850;
  const roll = (ms: number) => { cancelAnimationFrame(raf.current); let q = 0, l = performance.now(); const go = (n: number) => { q += Math.min(50, n - l); l = n; const v = Math.min(1, q / ms); setT(v); if (v < 1) raf.current = requestAnimationFrame(go); }; setT(0); raf.current = requestAnimationFrame(go); };
  useEffect(() => { if (!run && enter) roll(dur); }, [enter, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (i: number) => { if (i === tab) return; mem.tab = i; setTab(i); setEnter(n => n + 1); };
  const rk = FM_REST[e.k], rest: Record<string, number> = {};
  rk.forEach((key, i) => { const a0 = 0.08 + (i / rk.length) * 0.88, b0 = 0.08 + ((i + 1) / rk.length) * 0.88; rest[key] = Math.max(0, Math.min(1, (t - a0) / (b0 - a0))); });
  const P = run2 ? p : rest, eq = run2 ? p.eq ?? 0 : t > 0.97 ? 2 : t > 0.5 ? 1 : 0;
  const T = fmText(e), C = fmAt(e, x);
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const eh = low ? 30 : phone ? 42 : 60 * rk;
    return (
      <div className="w-full h-full flex flex-col items-center">
        <div data-fm-eq className="shrink-0 grid place-items-center font-bold [text-shadow:0_2px_0_rgba(0,0,0,0.6)]" style={{ height: eh, fontSize: low ? '1.05rem' : phone ? '1.4rem' : '2rem', lineHeight: 1, fontFamily: "Georgia, 'Times New Roman', serif" }}>
          <span key={eq} style={{ animation: 'fadeSlow .5s ease-out both' }}><FmT s={eq === 0 ? T.q : eq === 1 ? `${T.q} = ${T.pieces}` : `${T.q} = ${T.ans}`} /></span>
        </div>
        <div className="w-full" style={{ height: h - eh }}><AreaFig e={e} p={P} w={w} h={h - eh} /></div>
      </div>
    );
  };
  const ctrls = ({ small }: ShellLook) => (
    <div className="w-full flex flex-col items-center gap-2 pt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <TryBar x={x} lo={1} hi={9} step={1} c={FM_COL[e.k]} small={small} label="the x tried" onX={setX}><Plate ok>{C.qv === C.av ? 'same ✓' : '≠'}</Plate></TryBar>
      <div data-fm-try className={`font-extrabold tabular-nums text-center text-[#e2e8f0] ${small ? 'text-[0.9rem]' : 'text-[1.05rem]'}`}>{C.q} = <span className="text-[#86efac]">{C.qv}</span><span className="text-slate-500 mx-2">·</span>{C.ans} = <span className="text-[#86efac]">{C.av}</span></div>
      <div className="w-full flex justify-center"><BigKey c={FM_COL[e.k]} icon="again" small={small} onClick={() => roll(dur)}>Show it again</BigKey></div>
    </div>
  );
  return <BoardShell mem={mem} tabs={TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.7, phone: 1.0, low: 220 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
