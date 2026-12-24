"use client";

// (it. 1068, Julian: "grade 8, Algebra › Real Numbers") Square Roots: seven cases on the card carousel, each on areas or chips (rdGeo). At
// rest it does the case once by itself; two cases have a second way (like roots: take out first; times: divided by), picked with two
// small round keys; the first one has a slider — any number's tiles, between which two squares it is
import { useEffect, useMemo, useRef, useState, type ReactElement } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook } from './boardShell';
import { BigKey } from './bigKey';
import { LtT } from './ltGeo';
import { RD_COL, RD_TABS, RdFig, RdIcon, RdSeg, rdCheck, rdExamples, rdKeys, rdText, type RdEx } from './rdGeo';
import { rdStory } from './rdStory';

const mem = shellMem();
// (which way each case is done: kept while the board is made again)
let ways: number[] = [0, 0, 0, 0, 0, 0, 0];
const CARDS = RD_TABS.map((name, k) => ({ key: name, name, c: RD_COL[k], icon: <RdIcon k={k} /> }));
const DESC = ['the root of a number is the side of its square', 'a square number under the root comes out', 'the number in front goes in, squared', 'the same root: count them', 'both under one root', 'top and bottom times the root', 'the same two numbers, the other sign'];

export function rdLines(e: RdEx): ShLine[] {
  const T = rdText(e), C = rdCheck(e);
  return [
    { head: RD_TABS[e.k], c: RD_COL[e.k], l: DESC[e.k] },
    { id: 'q', l: <RdSeg s={T.q} /> },
    ...T.steps.map((st, i): ShLine => ({ id: `s${i}`, k: st.k, kc: '#d3b48c', l: <RdSeg s={st.s} /> })),
    ...(e.k === 2 ? [{ id: 'two', l: <RdSeg s={T.ans} /> }] : []),
    { id: 'ans', big: true, answer: true, l: <RdSeg s={T.full} /> },
    ...(e.k === 0 && T.more ? [{ id: 'more', k: T.more.k, kc: '#d9c08a', l: <RdSeg s={T.more.s} /> }] : []),
    { id: 'chk', k: C.k, kc: '#9cc3a6', l: <LtT s={C.s} /> },
    ...(e.k !== 0 && T.more ? [{ id: 'more', k: T.more.k, kc: '#c9a0a8', l: <RdSeg s={T.more.s} /> }] : []),
  ];
}
// a key that picks and stays: small, round, raised — or pressed in and lit; its height goes with its words
const Way = ({ on, c, small, onClick, s }: { on: boolean; c: string; small: boolean; onClick: () => void; s: string }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className={`rounded-full border font-extrabold whitespace-nowrap cursor-pointer leading-none transition-[translate,box-shadow,background] duration-200 hover:brightness-110 ${small ? 'px-3.5 py-2 text-[0.92rem]' : 'px-4 py-2 text-[1.02rem]'} ${on ? 'translate-y-[2px]' : ''}`}
    style={on ? { borderColor: `color-mix(in srgb, ${c} 75%, white)`, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 46%, #141b25), color-mix(in srgb, ${c} 30%, #141b25))`, boxShadow: `inset 0 2px 5px rgba(0,0,0,.4), 0 1px 0 color-mix(in srgb, ${c} 40%, #0a0e13)` }
      : { borderColor: '#3a4656', background: 'linear-gradient(180deg,#2a3443,#19212c)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.14), 0 3px 0 #0a0e13, 0 5px 5px rgba(0,0,0,.4)' }}><LtT s={s} /></button>
);

export default function RadicalsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), run2 = !!run;
  const [way, setWay] = useState(ways), exs = useMemo(() => rdExamples(seed, way), [seed, way]);
  const [tab, setTab] = useState(mem.tab), [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0)), [t, setT] = useState(run ? 0 : 1);
  // (the two ways' keys say their own numbers)
  const waysOf = useMemo(() => { const A = rdExamples(seed), B = rdExamples(seed, [0, 0, 0, 1, 1]); return { 3: [A[3], B[3]], 4: [A[4], B[4]] } as Record<number, RdEx[]>; }, [seed]);
  const e = exs[tab], [m, setM] = useState<number | null>(null);
  const lines = useMemo(() => rdLines(e), [e]), numRef = useRef<HTMLDivElement>(null);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => rdStory(e, k) });
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const keys = rdKeys(e), dur = 1200 + keys.length * 1250;
  const roll = (ms: number) => { setM(null); cancelAnimationFrame(raf.current); let q = 0, l = performance.now(); const go = (n: number) => { q += Math.min(50, n - l); l = n; const v = Math.min(1, q / ms); setT(v); if (v < 1) raf.current = requestAnimationFrame(go); }; setT(0); raf.current = requestAnimationFrame(go); };
  useEffect(() => { if (!run && enter) roll(dur); }, [enter, run]); // eslint-disable-line react-hooks/exhaustive-deps
  const pick = (i: number) => { if (i === tab) return; mem.tab = i; setTab(i); setEnter(n => n + 1); };
  const pickWay = (v: number) => { if (v === way[e.k]) return; ways = way.map((x, i) => (i === e.k ? v : x)); setWay(ways); setEnter(n => n + 1); };
  const rest: Record<string, number> = {};
  keys.forEach((key, i) => { const a0 = 0.1 + (i / keys.length) * 0.86, b0 = 0.1 + ((i + 1) / keys.length) * 0.86; rest[key] = Math.max(0, Math.min(1, (t - a0) / (b0 - a0))); });
  const P = run2 ? p : rest, eq = run2 ? p.eq ?? 0 : t > 0.97 ? 1 : 0, T = rdText(e);
  // (the slider's number: its square, and what is left over)
  const tried: RdEx | null = !run2 && e.k === 0 && m !== null ? { ...e, a: Math.floor(Math.sqrt(m)), b: m } : null;
  const figure = (w: number, h: number, { low, phone }: ShellLook) => {
    const flat = !low && !phone && h < 340, eh = low ? 44 : phone ? 56 : flat ? 58 : 80; // (a low screen: more room for the picture)
    return (
      <div className="w-full h-full flex flex-col items-center">
        <div data-rd-eq className="shrink-0 grid place-items-center font-bold [text-shadow:0_2px_0_rgba(0,0,0,0.6)]" style={{ height: eh, fontSize: low ? '1rem' : phone ? '1.3rem' : flat ? '1.45rem' : '1.8rem', lineHeight: 1, fontFamily: 'Inter, system-ui, sans-serif' }}>
          <span key={`${eq}-${tried ? 't' : ''}`} style={{ animation: 'fadeSlow .5s ease-out both' }}>{tried ? <LtT s={tried.a * tried.a === tried.b ? `√${tried.b} = ${tried.a}` : `√${tried.b} ≈ ${Math.sqrt(tried.b).toFixed(2)}`} /> : <RdSeg s={eq === 0 ? T.q : T.full} />}</span>
        </div>
        <div className="w-full" style={{ height: h - eh }}><RdFig e={tried ?? e} p={tried ? { g: 1, s: 1, b: 1 } : P} w={w} h={h - eh} /></div>
      </div>
    );
  };
  const c = RD_COL[e.k], x = m ?? e.b;
  const ctrls = ({ small }: ShellLook) => (
    <div className={`w-full flex flex-col items-center ${small ? 'gap-[1.1rem] pt-2 pb-1' : 'gap-4 pt-1'}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {waysOf[e.k] && <div data-rd-ways className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2.5">{waysOf[e.k].map((x, v) => <Way key={v} s={String(rdText(x).q[0])} on={way[e.k] === v} c={c} small={small} onClick={() => pickWay(v)} />)}</div>}
      {e.k === 0 && (
        <label className={`w-full max-w-[44rem] flex items-center gap-3 font-extrabold text-slate-200 tabular-nums ${small ? 'text-[0.95rem]' : 'text-[1.05rem]'}`}>
          <span className="shrink-0 min-w-[5.2em] text-right whitespace-nowrap">Try <LtT s={`√${x}`} /></span>
          <input type="range" data-try-x min={1} max={100} step={1} value={x} aria-label="a number to try" className={`min-w-0 flex-1 cursor-pointer ${small ? 'h-9' : 'h-7'}`} style={{ accentColor: c }} onChange={ev => { cancelAnimationFrame(raf.current); setT(1); setM(Number(ev.target.value)); }} />
        </label>
      )}
      <div className="w-full flex justify-center"><BigKey c={c} small={small} onClick={() => roll(dur)}>Show it again</BigKey></div>
    </div>
  );
  return <BoardShell mem={mem} cards={CARDS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.72, phone: 0.92, low: 220 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
