"use client";

// (it. 1031) grade 8, Algebra › Intervals & Inequalities. ax + b ≥ c: the four signs on tabs, and the minus before the x. Over: the
// balance (with the minus: the numbers that jump over zero); under it the line with the answer. At rest a slider tries any x:
// the balance leans with it, the marble falls in or out of the interval
import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook } from './boardShell';
import { BigKey, Plate, TryBar } from './bigKey';
import { Balance } from './eqGeo';
import { IvLine, ivText, num, type IvP } from './ivGeo';
import { IQ_COL, IQ_TABS, IqT, JumpFig, SG_WORDS, Sign, iqExamples, leftAt, okAt, outSg, setOf, tried, viewIq, type IqEx } from './iqGeo';
import { iqStory } from './iqStory';

const mem = shellMem();
const TABS = IQ_TABS.map((t, i) => [t, IQ_COL[i][0]] as const);
const nw = (x: ReactNode) => <span className="whitespace-nowrap">{x}</span>;
const Eq = () => <span data-wand-op className="text-slate-400 mx-[0.25em]">=</span>;

export function iqLines(e: IqEx, tab: number): ShLine[] {
  const { a, b, c, sg, s } = e, o = outSg(e), neg = a < 0, right = ['≥', '>'].includes(o), iv = setOf(e);
  const chk = (id: string, x: number): ShLine => ({ id, k: `x = ${num(x)}`, kc: '#e2e8f0', l: nw(<>{tried(e, x)}<Eq />{num(leftAt(e, x))} {okAt(e, x) ? <b className="text-[#86efac]">in ✓</b> : <b className="text-[#fca5a5]">out ✗</b>}</>) });
  return [
    { head: IQ_TABS[tab], c: IQ_COL[tab][0], l: neg ? 'a minus before the x' : <>the left side is {SG_WORDS[sg]} the right one</> },
    { id: 'q', l: <IqT a={a} b={b} sg={sg} c={c} /> },
    { id: 'm', k: `−${b} on both sides`, kc: '#fdba74', l: nw(<IqT a={a} sg={sg} c={`${num(c)} − ${b}`} />) },
    { id: 'm2', l: <IqT a={a} sg={sg} c={c - b} /> },
    neg ? { id: 'f', k: `÷ (${num(a)})`, kc: '#fdba74', l: nw(<>the sign turns: <Sign>{sg}</Sign>→<Sign>{o}</Sign></>) } : { id: 'd', k: `÷ ${a} on both sides`, kc: '#fdba74', l: nw(<IqT a={1} sg={sg} c={`${c - b} ÷ ${a}`} />) },
    { id: 'x', big: true, answer: true, l: <IqT a={1} sg={o} c={s} /> },
    { id: 'iv', k: 'Interval', kc: '#7dd3fc', l: <span data-wand-unit data-wand-result className="whitespace-nowrap font-extrabold text-white">{ivText(iv)}</span> },
    chk('c1', right ? s + 2 : s - 1), chk('c2', right ? s - 1 : s + 2),
  ];
}

export default function InequalBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), exs = useMemo(() => iqExamples(seed), [seed]), run2 = !!run;
  const [tab, setTab] = useState(mem.tab), [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0)), [t, setT] = useState(1), [jump, setJump] = useState(1);
  const e = exs[tab], neg = e.a < 0, iv = setOf(e), right = iv.b === null, lines = iqLines(e, tab), numRef = useRef<HTMLDivElement>(null);
  const [x, setX] = useState(e.x);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => iqStory(e, k) });
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const roll = (ms: number, set: (v: number) => void) => { cancelAnimationFrame(raf.current); let q = 0, l = performance.now(); const go = (n: number) => { q += Math.min(50, n - l); l = n; const v = Math.min(1, q / ms); set(v); if (v < 1) raf.current = requestAnimationFrame(go); }; set(0); raf.current = requestAnimationFrame(go); };
  // (new numbers, another tab: the answer comes onto the line anew)
  useEffect(() => { if (!run && enter) roll(2200, setT); }, [enter, run]);
  const pick = (i: number) => { if (i === tab) return; mem.tab = i; setTab(i); setX(exs[i].x); setJump(1); setEnter(n => n + 1); };
  const seg = (a: number, b: number) => { const v = Math.max(0, Math.min(1, (t - a) / (b - a))); return v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2; };
  const L = leftAt(e, x), ok = okAt(e, x), heavy = e.sg === '≥' || e.sg === '>' ? -1 : 1;
  const rest: IvP = { eL: seg(0, 0.3), eR: seg(0, 0.3), kL: seg(0.2, 0.4), kR: seg(0.2, 0.4), fill: seg(0.3, 0.75), inf: seg(0.7, 0.85), bL: seg(0.75, 0.95), bR: seg(0.75, 0.95), chip: seg(0.8, 1) };
  const marbles = run2 ? (p.try ?? 0) === 0 ? [] : [{ x: (p.try === 2) === right ? e.s - 1 : p.try === 2 ? e.s + 2 : right ? e.s + 2 : e.s - 1, d: p[`d${p.try}`] ?? 0, v: p[`v${p.try}`] ?? 0 }] : t >= 1 ? [{ x, d: 1, v: 1 }] : [];
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const near = w < 480 * rk, eh = low ? 26 : phone ? 36 : 52 * rk, lh = Math.round((h - eh) * (low ? 0.5 : 0.48)), bh = h - eh - lh, k = Math.min(w / (near ? 460 : 640), bh / 196), eq = run2 ? p.eq ?? 0 : 0;
    // (the minus: until the numbers jump, the sentence stands big in their place)
    const wait = neg && run2 && !p.jump;
    return (
      <div className="w-full h-full flex flex-col items-center">
        <div className="shrink-0 grid place-items-center font-bold italic [text-shadow:0_2px_0_rgba(0,0,0,0.6)]" style={{ height: eh, transform: wait ? `translateY(${Math.round(bh * 0.42)}px) scale(${low ? 1.4 : 1.7})` : undefined, transition: 'transform .9s cubic-bezier(.45,0,.25,1)', fontSize: low ? '1.05rem' : phone ? '1.55rem' : '2.2rem', lineHeight: 1, fontFamily: "Georgia, 'Times New Roman', serif" }}>
          {eq === 0 ? <IqT a={e.a} b={e.b} sg={e.sg} c={e.c} /> : eq === 1 ? <IqT a={e.a} sg={e.sg} c={e.c - e.b} /> : <IqT a={1} sg={outSg(e)} c={e.s} />}
        </div>
        <div className="shrink-0 grid place-items-center" style={{ height: bh }}>
          {neg ? <div style={{ opacity: run2 ? (p.jump ? 1 : 0) : 1, transition: 'opacity .5s' }}><JumpFig t={run2 ? p.t ?? 0 : jump} w={Math.min(w, 640 * rk)} h={bh} /></div>
            : <Balance a={e.a} b={e.b} c={e.c} low near={near} scale={k} rm={run2 ? p.rm ?? 0 : 0} grp={run2 && !!p.grp} one={run2 && !!p.one} tilt={run2 ? heavy * 0.85 * (p.tilt ?? 0) : Math.max(-1, Math.min(1, (e.c - L) * 0.28))} />}
        </div>
        <div className="w-full" style={{ height: lh }}><IvLine flat ex={{ ...viewIq(e), x }} c={IQ_COL[tab][0]} cc={IQ_COL[tab][1]} w={w} h={lh} p={run2 ? p : rest} marbles={marbles} still={run2} onSet={(q, v) => { if (q === 'x') setX(Math.max(e.lo, Math.min(e.hi, v))); }} /></div>
      </div>
    );
  };
  const ctrls = ({ small }: ShellLook) => (
    <div className="w-full flex flex-col items-center gap-2 pt-1" style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <TryBar x={x} lo={e.lo} hi={e.hi} c={ok ? '#4ade80' : '#f87171'} small={small} label="the x tried" onX={setX}><Plate ok={ok} w="4.1em">{ok ? 'in ✓' : 'out ✗'}</Plate></TryBar>
      <div data-iq-try className={`font-extrabold tabular-nums text-center ${small ? 'text-[0.95rem]' : 'text-[1.1rem]'}`} style={{ color: ok ? '#86efac' : '#fca5a5' }}>{tried(e, x)} = {num(L)}{ok ? ` ${e.sg} ${num(e.c)}  ✓` : `:  not ${e.sg} ${num(e.c)}`}</div>
      {neg ? <div className="w-full flex justify-center"><BigKey c="#fb923c" icon="ask" small={small} onClick={() => roll(1900, setJump)}>Why does the sign turn?</BigKey></div>
        : <p className={`text-center text-slate-400 font-semibold ${small ? 'text-[0.74rem]' : 'text-[0.85rem]'}`}>Slide x: the boxes get heavier or lighter. When is it right?</p>}
    </div>
  );
  return <BoardShell mem={mem} tabs={TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.8, phone: 1.05, low: 226 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
