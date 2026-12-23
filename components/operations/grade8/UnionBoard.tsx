"use client";

// (it. 1029, Julian: "go on with union and intersection: two intervals on the same line, the part they share lights up") grade 8,
// Algebra › Intervals & Inequalities. Two intervals, five ways to stand to each other (the tabs), ∩ or ∪ picked with a big
// button. Every end is dragged, or tapped to put it in or take it out — the tab follows —, a plumb line tries a number
import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook } from './boardShell';
import { has, ivText, num, type Iv } from './ivGeo';
import { A_COL, B_COL, CAP_COL, CUP_COL, UN_COL, UN_TABS, UnLine, capText, cupText, inter, isPt, relOf, union, unExamples, type UnEx, type UnKey } from './unGeo';
import { unStory } from './unStory';

const mem = shellMem();
// (what the child made of the examples, and which sign is picked: kept while the board is made again)
let kept: { seed: number; exs: UnEx[]; op: 0 | 1 } = { seed: -1, exs: [], op: 0 };
const TABS = UN_TABS.map((t, i) => [t, UN_COL[i]] as const);
const soft = (c: string) => `color-mix(in srgb, ${c} 72%, white)`;
const S = ({ c, children }: { c: string; children: ReactNode }) => <span style={{ color: soft(c) }}>{children}</span>;
const Eq = () => <span data-wand-op className="text-slate-400 mx-[0.3em]">=</span>;

export function unLines({ A, B }: UnEx): ShLine[] {
  const t = relOf(A, B), cap = inter(A, B), cup = union(A, B);
  const head = [cap ? 'they share a piece' : 'they share nothing', 'one is all inside the other', isPt(cap) ? 'they meet at one number' : 'they touch, but share nothing', 'there is a gap between them', 'at least one never stops'][t];
  const rule = (w: string) => <span className="whitespace-nowrap">x in <S c={A_COL}>A</S> <b className="text-white mx-[0.2em]">{w}</b> x in <S c={B_COL}>B</S></span>;
  return [
    { head: UN_TABS[t], c: UN_COL[t], l: head },
    { id: 'A', k: 'First', kc: soft(A_COL), l: <span className="whitespace-nowrap"><S c={A_COL}>A</S><Eq />{ivText(A)}</span> },
    { id: 'B', k: 'Second', kc: soft(B_COL), l: <span className="whitespace-nowrap"><S c={B_COL}>B</S><Eq />{ivText(B)}</span> },
    { id: 'cap', big: true, l: <span className="whitespace-nowrap"><S c={A_COL}>A</S> <S c={CAP_COL}>∩</S> <S c={B_COL}>B</S><Eq /><span data-wand-unit data-wand-result style={{ color: soft(CAP_COL) }}>{capText(cap)}</span></span> },
    { id: 'rule', k: 'Intersection', kc: soft(CAP_COL), l: rule('and') },
    { id: 'cup', big: true, answer: true, l: <span className="whitespace-nowrap"><S c={A_COL}>A</S> <S c={CUP_COL}>∪</S> <S c={B_COL}>B</S><Eq /><span data-wand-unit data-wand-result style={{ color: soft(CUP_COL) }}>{cupText(cup)}</span></span> },
    { id: 'rule2', k: 'Union', kc: soft(CUP_COL), l: rule('or') },
  ];
}

// the two big bevelled buttons: which sign is worked out; the picked one stays pressed in, lit
function OpBtn({ sign, label, on, c, small, onClick }: { sign: string; label: string; on: boolean; c: string; small: boolean; onClick: () => void }): ReactElement {
  return (
    <button type="button" data-un-op={sign} aria-pressed={on} onClick={onClick}
      className={`flex-1 max-w-[17rem] inline-flex items-center justify-center gap-[0.5em] rounded-[0.8rem] border font-black tracking-wide whitespace-nowrap cursor-pointer transition-[translate,filter,box-shadow,background] duration-200 hover:brightness-110 active:translate-y-[4px] ${small ? 'px-2 py-2.5 text-[0.85rem]' : 'px-5 py-2.5 text-[1rem]'} ${on ? 'translate-y-[3px]' : ''}`}
      style={on ? { color: '#07131c', textShadow: '0 1px 0 rgba(255,255,255,.45)', borderColor: `color-mix(in srgb, ${c} 60%, white)`, background: `linear-gradient(180deg, ${c} 0%, color-mix(in srgb, ${c} 72%, white) 100%)`, boxShadow: `inset 0 3px 6px rgba(0,0,0,.32), inset 0 -1px 0 rgba(255,255,255,.55), 0 2px 0 color-mix(in srgb, ${c} 45%, black), 0 0 18px color-mix(in srgb, ${c} 45%, transparent)` }
        : { color: `color-mix(in srgb, ${c} 45%, white)`, borderColor: `color-mix(in srgb, ${c} 38%, #2a3340)`, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 20%, #2c3747) 0%, color-mix(in srgb, ${c} 10%, #18202b) 100%)`, boxShadow: `inset 0 2px 0 rgba(255,255,255,.18), inset 0 -3px 5px rgba(0,0,0,.3), 0 3px 0 color-mix(in srgb, ${c} 26%, black), 0 5px 0 #05080c, 0 9px 14px rgba(0,0,0,.55)` }}>
      <span aria-hidden="true" className="text-[1.45em] leading-none">{sign}</span>{label}
    </button>
  );
}

export default function UnionBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1), base = useMemo(() => unExamples(seed), [seed]), run2 = !!run;
  const [exs, setExs] = useState<UnEx[]>(() => { if (kept.seed !== seed) kept = { seed, exs: unExamples(seed), op: kept.op }; return kept.exs; });
  const [op, setOp] = useState<0 | 1>(kept.op), [tab, setTab] = useState(mem.tab), [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0));
  const numRef = useRef<HTMLDivElement>(null);
  const ex = exs[tab], { A, B } = ex, lines = unLines(ex);
  const [tryX, setTryX] = useState(ex.x);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => unStory(ex, k, setTryX) });
  // at rest: the two come in, then what they share (or both together) falls on the line; the other sign picked: the same again
  const [intro, setIntro] = useState(1), [mix, setMix] = useState(1);
  const roll = (ms: number, set: (x: number) => void) => { let raf = 0, t = 0, last = performance.now(); const step = (now: number) => { t += Math.min(50, now - last); last = now; const x = Math.min(1, t / ms); set(x); if (x < 1) raf = requestAnimationFrame(step); }; set(0); raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf); };
  useEffect(() => (run || !enter ? undefined : roll(2400, setIntro)), [enter, run]);
  const mixOff = useRef<(() => void) | undefined>(undefined);
  useEffect(() => () => mixOff.current?.(), []);
  const pickOp = (o: 0 | 1) => { if (o === op) return; kept.op = o; setOp(o); mixOff.current?.(); mixOff.current = roll(1300, setMix); };
  const seg = (x: number, a: number, b: number) => Math.max(0, Math.min(1, (x - a) / (b - a))), ez = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const got = ez(seg(intro, 0.5, 0.95)), m = ez(mix);
  const rest = { A: ez(seg(intro, 0, 0.4)), B: ez(seg(intro, 0.18, 0.58)), op, chip: Math.min(seg(intro, 0.75, 1), seg(mix, 0.35, 0.8)),
    cap: got, cup: op ? got * m : 1 - m > 0.001 && got >= 1 ? 1 - m : 0, kL: seg(intro, 0.85, 1), kR: seg(intro, 0.9, 1), x: seg(intro, 0.8, 1), vA: seg(intro, 0.9, 1), vB: seg(intro, 0.9, 1), vx: intro >= 1 ? 1 : 0 };
  const save = (x: UnEx[], t = tab) => { kept = { seed, exs: x, op }; setExs(x); if (t !== tab) { mem.tab = t; setTab(t); } };
  const pick = (t: number) => { if (t === tab) return; mem.tab = t; setTab(t); setEnter(n => n + 1); };
  // (one of them changed: the two may stand differently now — they go to that tab, and this one gets its own example back)
  const put = (n: UnEx) => { const t = relOf(n.A, n.B); save(exs.map((x, i) => (i === t ? n : i === tab ? { ...base[tab] } : x)), t); };
  const onSet = (k: UnKey, v: number) => {
    if (k === 'x') { const x = Math.max(ex.lo, Math.min(ex.hi, v)); if (x !== ex.x) save(exs.map((q, i) => (i === tab ? { ...q, x } : q))); return; }
    const n = k[0] as 'A' | 'B', s = k[1] as 'a' | 'b', iv = ex[n];
    const w = s === 'a' ? Math.max(ex.lo, Math.min((iv.b ?? ex.hi + 1) - 1, v)) : Math.min(ex.hi, Math.max((iv.a ?? ex.lo - 1) + 1, v));
    if (w !== iv[s]) put({ ...ex, [n]: { ...iv, [s]: w } });
  };
  const onFlip = (k: UnKey) => { if (k === 'x') return; const n = k[0] as 'A' | 'B', s = k[1] === 'a' ? 'li' : 'ri', iv: Iv = ex[n]; put({ ...ex, [n]: { ...iv, [s]: !iv[s] } }); };
  const figure = (w: number, h: number) => <UnLine ex={run2 ? { ...ex, x: tryX } : ex} w={w} h={h} still={run2} onSet={onSet} onFlip={onFlip} p={run2 ? p : rest} />;
  const a = has(A, ex.x), b = has(B, ex.x), ok = op ? a || b : a && b;
  const ctrls = ({ small }: ShellLook) => (
    <div data-iv-controls className={`w-full flex flex-col items-center pt-1 ${small ? 'gap-3' : 'gap-2'}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div role="group" aria-label="Which one" className="w-full flex items-center justify-center gap-3">
        <OpBtn sign="∩" label="Intersection" on={op === 0} c={CAP_COL} small={small} onClick={() => pickOp(0)} />
        <OpBtn sign="∪" label="Union" on={op === 1} c={CUP_COL} small={small} onClick={() => pickOp(1)} />
      </div>
      <label className={`w-full max-w-[40rem] flex items-center gap-3 font-extrabold ${small ? 'text-[0.85rem]' : 'text-[1rem]'} text-slate-200 tabular-nums`}>
        <span className="shrink-0 w-[5.2em] text-right">x = {num(ex.x)}</span>
        <input type="range" data-iv-x-bar min={ex.lo * 2} max={ex.hi * 2} step={1} value={ex.x * 2} aria-label="the number tried" className={`min-w-0 flex-1 cursor-pointer ${small ? 'h-9' : 'h-7'}`} style={{ accentColor: ok ? '#4ade80' : '#f87171' }} onChange={e => onSet('x', Number(e.target.value) / 2)} />
        <span aria-live="polite" className="shrink-0 w-[4.1em] rounded-[0.6rem] py-[0.28em] text-center text-[0.95em] font-black" style={{ color: ok ? '#052e16' : '#450a0a', background: ok ? 'linear-gradient(180deg,#bbf7d0,#4ade80 55%,#22a355)' : 'linear-gradient(180deg,#fecaca,#f87171 55%,#c33c3c)', boxShadow: `inset 0 1px 0 rgba(255,255,255,.6), 0 3px 0 ${ok ? '#14532d' : '#7f1d1d'}, 0 5px 7px rgba(0,0,0,.45)` }}>{ok ? 'in ✓' : 'out ✗'}</span>
      </label>
      <p className={`text-center text-slate-400 font-semibold ${small ? 'text-[0.74rem]' : 'text-[0.85rem]'}`}>Drag an end to move it, tap it to put it in or out.</p>
    </div>
  );
  return <BoardShell mem={mem} tabs={TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.68, phone: 0.98, low: 196 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
