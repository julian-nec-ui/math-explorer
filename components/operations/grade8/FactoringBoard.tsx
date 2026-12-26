"use client";

// (it. 1062, Julian: "grade 8, Algebra › Working with Letters") Factoring: the short formulas read backwards — the pieces of a sum put
// together into one rectangle (or square), its sides the factors. Five tabs; the tiles of Like terms (a common number) and the areas
// of Short formulas (the rest), played the other way. At rest it builds itself once; a slider tries any x — sum and product agree
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook } from './boardShell';
import { BigKey, Plate, TryBar } from './bigKey';
import { LtT, TileFig } from './ltGeo';
import { AreaFig } from './fmGeo';
import { FC_COL, FC_REST, FC_TABS, fcAt, fcExamples, fcText, pairsOf, type FcEx } from './fcGeo';
import { fcStory } from './fcStory';

const mem = shellMem();
const TABS = FC_TABS.map((t, i) => [t, FC_COL[i]] as const);
const DESC = ['the same number in every term', 'an x in every term', 'a square minus a square', 'a square, two equal strips, a small square', 'two numbers: their product and their sum'];
const MID = ['In every term', 'In every term', 'Both squares', 'Squares and twice', 'The two numbers'];

export function fcLines(e: FcEx): ShLine[] {
  const T = fcText(e), C = fcAt(e, 2), L: ShLine[] = [{ head: FC_TABS[e.k], c: FC_COL[e.k], l: DESC[e.k] }, { id: 'q', l: <LtT s={T.q} /> }];
  if (e.k === 4) L.push({ id: 'pairs', k: `Pairs for ${e.b * e.q}`, kc: '#fdba74', l: <span className="whitespace-nowrap">{pairsOf(e.b * e.q).map(([u, v], i) => <span key={i} className="mr-[0.7em]" style={{ color: u === e.b ? '#86efac' : '#cbd5e1' }}>{u}·{v} <span className="text-slate-400">({u + v})</span>{u === e.b ? ' ✓' : ''}</span>)}</span> });
  L.push({ id: 'mid', k: MID[e.k], kc: '#fdba74', l: <LtT s={T.mid} /> });
  L.push({ id: 'ans', big: true, answer: true, l: <><LtT s={T.q} /> <span className="text-slate-400 mx-[0.2em]">=</span> <LtT s={T.ans} /></> });
  L.push({ id: 'rule', k: 'The rule', kc: '#7dd3fc', l: <span className="text-[0.92em]"><LtT s={T.rule} /></span> });
  L.push({ id: 'chk', k: 'Check, x = 2', kc: '#86efac', l: <span className="whitespace-nowrap">{C.qv} <span className="text-slate-400">and</span> {C.av} ✓</span> });
  return L;
}

export default function FactoringBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), exs = useMemo(() => fcExamples(seed), [seed]), run2 = !!run;
  const [tab, setTab] = useState(mem.tab), [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0)), [t, setT] = useState(run ? 0 : 1), [x, setX] = useState(3);
  const e = exs[tab], lines = fcLines(e), numRef = useRef<HTMLDivElement>(null);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => fcStory(e, k) });
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const dur = 1400 + FC_REST[e.k].length * 900;
  const roll = (ms: number) => { cancelAnimationFrame(raf.current); let q = 0, l = performance.now(); const go = (n: number) => { q += Math.min(50, n - l); l = n; const v = Math.min(1, q / ms); setT(v); if (v < 1) raf.current = requestAnimationFrame(go); }; setT(0); raf.current = requestAnimationFrame(go); };
  useEffect(() => { if (!run && enter) roll(dur); }, [enter, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (i: number) => { if (i === tab) return; mem.tab = i; setTab(i); setEnter(n => n + 1); };
  const rk = FC_REST[e.k], rest: Record<string, number> = {};
  rk.forEach((key, i) => { const a0 = 0.06 + (i / rk.length) * 0.9, b0 = 0.06 + ((i + 1) / rk.length) * 0.9; rest[key] = Math.max(0, Math.min(1, (t - a0) / (b0 - a0))); });
  const P = run2 ? p : rest, eq = run2 ? p.eq ?? 0 : t > 0.97 ? 2 : t > 0.6 ? 1 : 0, G = P.g ?? 0;
  const T = fcText(e), C = fcAt(e, x);
  // the figure of each case: the parts of the story turned into those of Like terms' tiles or Short formulas' areas
  const fig = (w: number, h: number) => {
    if (e.k === 0) return <div style={{ opacity: G }}><TileFig e={{ k: 6, a: e.a, b: e.b, c: 0, d: 0 }} p={{ g: 1, h: 1 - (P.r ?? 0) }} w={w} h={h} /></div>;
    if (e.k === 1) return <AreaFig e={{ k: 4, p: e.b, q: 0 }} p={{ g: G, a: P.a ?? 0 }} w={w} h={h} />;
    if (e.k === 2) return <AreaFig e={{ k: 2, p: e.b, q: 0 }} p={{ g: G, c: P.c ?? 0, o: P.o ?? 0, m: P.m ?? 0 }} w={w} h={h} />;
    return <AreaFig e={e.k === 3 ? { k: 0, p: e.b, q: 0 } : { k: 3, p: e.b, q: e.q }} p={{ g: G, h: 0, p: G, o: 1 - (P.b ?? 0), m: 1 - (P.a ?? 0) }} w={w} h={h} />;
  };
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const eh = low ? 30 : phone ? 42 : 60 * rk;
    return (
      <div className="w-full h-full flex flex-col items-center">
        <div data-fc-eq className="shrink-0 grid place-items-center font-bold [text-shadow:0_2px_0_rgba(0,0,0,0.6)]" style={{ height: eh, fontSize: low ? '1.05rem' : phone ? '1.4rem' : '2rem', lineHeight: 1, fontFamily: "Georgia, 'Times New Roman', serif" }}>
          <span key={eq} style={{ animation: 'fadeSlow .5s ease-out both' }}><LtT s={eq === 0 ? T.q : `${T.q} = ${T.ans}`} /></span>
        </div>
        <div className="w-full" style={{ height: h - eh }}>{fig(w, h - eh)}</div>
      </div>
    );
  };
  const ctrls = ({ small }: ShellLook) => (
    <div className="w-full flex flex-col items-center gap-2 pt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <TryBar x={x} lo={1} hi={9} step={1} c={FC_COL[e.k]} small={small} label="the x tried" onX={setX}><Plate ok>{C.qv === C.av ? 'same ✓' : '≠'}</Plate></TryBar>
      <div data-fc-try className={`font-extrabold tabular-nums text-center text-[#e2e8f0] ${small ? 'text-[0.9rem]' : 'text-[1.05rem]'}`}>{C.q} = <span className="text-[#86efac]">{C.qv}</span><span className="text-slate-500 mx-2">·</span>{C.ans} = <span className="text-[#86efac]">{C.av}</span></div>
      <div className="w-full flex justify-center"><BigKey c={FC_COL[e.k]} icon="again" small={small} onClick={() => roll(dur)}>Show it again</BigKey></div>
    </div>
  );
  return <BoardShell mem={mem} tabs={TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.7, phone: 1.0, low: 220 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
