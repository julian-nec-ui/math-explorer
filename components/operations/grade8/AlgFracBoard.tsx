"use client";

// (it. 1063, Julian: "grade 8, Algebra › Working with Letters") Algebraic fractions: tops and bottoms as chips (factors) that move, are struck
// out in pairs, get multiplied to the same bottom, or turned over — six cases on the card carousel. At rest it does it once by itself;
// a slider tries any x: the start and the answer give the same number (where the bottom is not 0)
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook } from './boardShell';
import { BigKey, Plate, TryBar } from './bigKey';
import { AF_COL, AF_REST, AF_TABS, AfSeg, FracFig, afAt, afExamples, afText, fmtV, type AfEx } from './afGeo';
import { afStory } from './afStory';

const mem = shellMem();
const ICON = (k: number) => <svg width={46} height={30} viewBox="0 0 46 30" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
  {k === 2 || k === 3 || k === 4 || k === 5 ? <><line x1={3} x2={19} y1={15} y2={15} /><line x1={27} x2={43} y1={15} y2={15} /><rect x={6} y={3} width={10} height={8} rx={3} /><rect x={6} y={19} width={10} height={8} rx={3} /><rect x={30} y={3} width={10} height={8} rx={3} /><rect x={30} y={19} width={10} height={8} rx={3} /><text x={23} y={18} fontSize={10} fill="currentColor" stroke="none" textAnchor="middle">{k === 4 ? '·' : k === 5 ? '÷' : '+'}</text></>
    : <><line x1={6} x2={40} y1={15} y2={15} /><rect x={8} y={3} width={13} height={8} rx={3} /><rect x={25} y={3} width={13} height={8} rx={3} /><rect x={16} y={19} width={13} height={8} rx={3} /><line x1={25} y1={11} x2={38} y2={3} stroke="#f87171" /><line x1={16} y1={27} x2={29} y2={19} stroke="#f87171" /></>}
</svg>;
const CARDS = AF_TABS.map((name, k) => ({ key: name, name, c: AF_COL[k], icon: ICON(k) }));
const DESC = ['the top as a product, then the same on both goes', 'a number and a bracket, top and bottom', 'the same bottom: add the tops', 'make the bottoms the same first', 'top times top, bottom times bottom', 'turn the second over, then multiply'];

export function afLines(e: AfEx): ShLine[] {
  const T = afText(e), X = e.k === 0 || e.k === 4 ? e.b + 2 : 2, C = afAt(e, X);
  return [
    { head: AF_TABS[e.k], c: AF_COL[e.k], l: DESC[e.k] },
    { id: 'q', l: <AfSeg s={T.q} /> },
    ...T.steps.map((st, i): ShLine => ({ id: `s${i}`, k: st.k, kc: '#fdba74', l: <AfSeg s={st.s} /> })),
    { id: 'ans', big: true, answer: true, l: <span className="inline-flex items-center gap-[0.4em]"><AfSeg s={T.q} /> <span className="text-slate-400">=</span> <AfSeg s={T.ans} /></span> },
    { id: 'chk', k: `Check, x = ${X}`, kc: '#86efac', l: <span className="whitespace-nowrap">{fmtV(C.qv)} <span className="text-slate-400">and</span> {fmtV(C.av)} ✓</span> },
  ];
}

export default function AlgFracBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), exs = useMemo(() => afExamples(seed), [seed]), run2 = !!run;
  const [tab, setTab] = useState(mem.tab), [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0)), [t, setT] = useState(run ? 0 : 1), [x, setX] = useState(7);
  const e = exs[tab], lines = afLines(e), numRef = useRef<HTMLDivElement>(null);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => afStory(e, k) });
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const dur = 1300 + AF_REST[e.k].length * 950;
  const roll = (ms: number) => { cancelAnimationFrame(raf.current); let q = 0, l = performance.now(); const go = (n: number) => { q += Math.min(50, n - l); l = n; const v = Math.min(1, q / ms); setT(v); if (v < 1) raf.current = requestAnimationFrame(go); }; setT(0); raf.current = requestAnimationFrame(go); };
  useEffect(() => { if (!run && enter) roll(dur); }, [enter, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (i: number) => { if (i === tab) return; mem.tab = i; setTab(i); setEnter(n => n + 1); };
  const rk = AF_REST[e.k], rest: Record<string, number> = {};
  rk.forEach((key, i) => { const a0 = 0.1 + (i / rk.length) * 0.86, b0 = 0.1 + ((i + 1) / rk.length) * 0.86; rest[key] = Math.max(0, Math.min(1, (t - a0) / (b0 - a0))); });
  const P = run2 ? p : rest, eq = run2 ? p.eq ?? 0 : t > 0.97 ? 1 : 0;
  const T = afText(e), C = afAt(e, x), ok = C.qv !== null && C.av !== null && Math.abs(C.qv - C.av) < 1e-9;
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const eh = low ? 44 : phone ? 62 : 84 * rk;
    return (
      <div className="w-full h-full flex flex-col items-center">
        <div data-af-eq className="shrink-0 grid place-items-center font-bold [text-shadow:0_2px_0_rgba(0,0,0,0.6)]" style={{ height: eh, fontSize: low ? '0.95rem' : phone ? '1.2rem' : '1.75rem', lineHeight: 1, fontFamily: "Georgia, 'Times New Roman', serif" }}>
          <span key={eq} style={{ animation: 'fadeSlow .5s ease-out both' }}>{eq === 0 ? <AfSeg s={T.q} /> : <span className="inline-flex items-center gap-[0.4em]"><AfSeg s={T.q} /><span className="text-slate-400">=</span><AfSeg s={T.ans} /></span>}</span>
        </div>
        <div className="w-full" style={{ height: h - eh }}><FracFig e={e} p={P} w={w} h={h - eh} /></div>
      </div>
    );
  };
  const ctrls = ({ small }: ShellLook) => (
    <div className="w-full flex flex-col items-center gap-2 pt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <TryBar x={x} lo={1} hi={9} step={1} c={AF_COL[e.k]} small={small} label="the x tried" onX={setX}><Plate ok={ok}>{ok ? 'same ✓' : 'bottom 0'}</Plate></TryBar>
      <div data-af-try className={`font-extrabold tabular-nums text-center text-[#e2e8f0] ${small ? 'text-[0.9rem]' : 'text-[1.05rem]'}`}>{ok ? <>start = <span className="text-[#86efac]">{fmtV(C.qv)}</span><span className="text-slate-500 mx-2">·</span>answer = <span className="text-[#86efac]">{fmtV(C.av)}</span></> : <span className="text-[#fca5a5]">x = {x}: a bottom is 0 — no value. Try another x.</span>}</div>
      <div className="w-full flex justify-center"><BigKey c={AF_COL[e.k]} icon="again" small={small} onClick={() => roll(dur)}>Show it again</BigKey></div>
    </div>
  );
  return <BoardShell mem={mem} cards={CARDS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.62, phone: 0.9, low: 210 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
