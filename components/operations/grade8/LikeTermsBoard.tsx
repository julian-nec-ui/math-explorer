"use client";

// (it. 1060, Julian: "grade 8, Algebra › Working with Letters") Like terms on algebra tiles: seven cases on a card carousel (too many for
// tabs). The tiles of the start come together as the voice explains; at rest they do it once by themselves, and a slider tries any x:
// the start and the answer give the same number. Stands on the shell (BoardShell, useStory) like Inequalities
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook } from './boardShell';
import { BigKey, Plate, TryBar } from './bigKey';
import { LT_COL, LT_TABS, LtIcon, LtT, REST, TileFig, ltAt, ltExamples, ltText, type LtEx } from './ltGeo';
import { ltStory } from './ltStory';

const mem = shellMem();
const CARDS = LT_TABS.map((name, k) => ({ key: name, name, c: LT_COL[k], icon: <LtIcon k={k} c={LT_COL[k]} /> }));
const DESC = ['bars of the same kind go together', 'a red bar takes one away', 'x with x, numbers with numbers', 'x with x, y with y', 'a number times a term', 'a letter times the same letter', 'the number in front multiplies the bracket'];

export function ltLines(e: LtEx): ShLine[] {
  const T = ltText(e), C = ltAt(e, 2);
  const L: ShLine[] = [{ head: LT_TABS[e.k], c: LT_COL[e.k], l: DESC[e.k] }, { id: 'q', l: <LtT s={T.q} /> }];
  if (e.k === 1) L.push({ id: 'z', k: 'A pair', kc: '#fca5a5', l: <>x and −x make 0</> });
  L.push({ id: 'grp', k: e.k === 4 || e.k === 6 ? `${e.a} times` : e.k === 5 ? 'Numbers, then letters' : e.k === 1 ? 'What is left' : 'Like terms together', kc: '#fdba74', l: <LtT s={T.mid} /> });
  if (e.k === 5) L.push({ id: 'x2', k: 'x · x', kc: '#93c5fd', l: <LtT s="x²" /> });
  L.push({ id: 'ans', big: true, answer: true, l: <><LtT s={T.q} /> <span className="text-slate-400 mx-[0.2em]">=</span> <LtT s={T.ans} /></> });
  L.push({ id: 'chk', k: e.k === 3 ? 'Check, x = 2, y = 3' : 'Check, x = 2', kc: '#86efac', l: <span className="whitespace-nowrap">{C.qv} <span className="text-slate-400">and</span> {C.av} ✓</span> });
  return L;
}

export default function LikeTermsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), exs = useMemo(() => ltExamples(seed), [seed]), run2 = !!run;
  const [tab, setTab] = useState(mem.tab), [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0)), [t, setT] = useState(run ? 0 : 1), [x, setX] = useState(2);
  const e = exs[tab], lines = ltLines(e), numRef = useRef<HTMLDivElement>(null);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => ltStory(e, k) });
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const roll = (ms: number) => { cancelAnimationFrame(raf.current); let q = 0, l = performance.now(); const go = (n: number) => { q += Math.min(50, n - l); l = n; const v = Math.min(1, q / ms); setT(v); if (v < 1) raf.current = requestAnimationFrame(go); }; setT(0); raf.current = requestAnimationFrame(go); };
  // (another case, new numbers: the tiles do it once, by themselves)
  useEffect(() => { if (!run && enter) roll(1600 + REST[e.k].length * 900); }, [enter, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (i: number) => { if (i === tab) return; mem.tab = i; setTab(i); setEnter(n => n + 1); };
  // (at rest: the story's parts one after the other, with a pause before the first)
  const rk = REST[e.k], rest: Record<string, number> = {};
  rk.forEach((key, i) => { const a0 = 0.12 + (i / rk.length) * 0.84, b0 = 0.12 + ((i + 1) / rk.length) * 0.84; rest[key] = Math.max(0, Math.min(1, (t - a0) / (b0 - a0))); });
  const P = run2 ? p : rest, eq = run2 ? p.eq ?? 0 : t > 0.97 ? 2 : t > 0.3 ? 1 : 0;
  const T = ltText(e), C = ltAt(e, x);
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const eh = low ? 30 : phone ? 42 : 60 * rk;
    return (
      <div className="w-full h-full flex flex-col items-center">
        <div data-lt-eq className="shrink-0 grid place-items-center font-bold [text-shadow:0_2px_0_rgba(0,0,0,0.6)]" style={{ height: eh, fontSize: low ? '1.05rem' : phone ? '1.45rem' : '2.1rem', lineHeight: 1, fontFamily: "Georgia, 'Times New Roman', serif" }}>
          <span key={eq} style={{ animation: 'fadeSlow .5s ease-out both' }}><LtT s={eq === 0 ? T.q : eq === 1 ? T.mid : `${T.q} = ${T.ans}`} /></span>
        </div>
        <div className="w-full" style={{ height: h - eh }}><TileFig e={e} p={P} w={w} h={h - eh} /></div>
      </div>
    );
  };
  const ctrls = ({ small }: ShellLook) => (
    <div className="w-full flex flex-col items-center gap-2 pt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <TryBar x={x} lo={1} hi={6} step={1} c="#a78bfa" small={small} label="the x tried" onX={setX}><Plate ok>{C.qv === C.av ? 'same ✓' : '≠'}</Plate></TryBar>
      <div data-lt-try className={`font-extrabold tabular-nums text-center text-[#e2e8f0] ${small ? 'text-[0.9rem]' : 'text-[1.05rem]'}`}>{C.q} = <span className="text-[#86efac]">{C.qv}</span><span className="text-slate-500 mx-2">·</span>{C.ans} = <span className="text-[#86efac]">{C.av}</span>{e.k === 3 ? <span className="text-slate-400"> (y = 3)</span> : null}</div>
      <div className="w-full flex justify-center"><BigKey c={LT_COL[e.k]} icon="again" small={small} onClick={() => roll(1600 + REST[e.k].length * 900)}>Show it again</BigKey></div>
    </div>
  );
  return <BoardShell mem={mem} cards={CARDS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.62, phone: 0.95, low: 210 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
