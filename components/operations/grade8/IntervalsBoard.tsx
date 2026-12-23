"use client";

// (it. 1028, Julian: "go on with it — good on a computer, a laptop, a tablet, a phone upright; the same spirit, animation,
// diction, everything") grade 8, Algebra › Intervals & Inequalities: closed, open, half-open, without an end. At rest the
// ends are dragged along the line, each one put in or taken out with its button (the tab follows), and any number tried
import { useEffect, useMemo, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { numberValue, type BoardProps } from '../../math/shared';
import { BoardShell, shellMem, useStory, type ShLine, type ShellLook } from './boardShell';
import { IV_ALL, IV_COL, IV_TABS, IvLine, has, ivExamples, ivText, kindOf, num, par, ruleText, wholes, type Iv, type IvEx, type IvP } from './ivGeo';
import { ivStory, triesOf } from './ivStory';

const mem = shellMem();
// (what the child made of the four examples: Explain to Me speaks of what is on the board, and Stop comes back to it)
let kept: { seed: number; exs: IvEx[] } = { seed: -1, exs: [] };
const TABS = IV_TABS.map((t, i) => [t, IV_COL[i][0]] as const);

const Sg = ({ children }: { children: ReactNode }) => <span data-wand-op className="text-slate-400 mx-[0.3em]">{children}</span>;
const Ok = ({ ok = true, children }: { ok?: boolean; children: ReactNode }) => <span style={{ color: ok ? '#86efac' : '#fca5a5' }}>{children}</span>;
const Dot = ({ full, c }: { full: boolean; c: string }) => <span aria-hidden="true" className="inline-block align-[-0.08em] mx-[0.35em] rounded-full" style={full ? { width: '0.8em', height: '0.8em', background: `radial-gradient(circle at 35% 30%, color-mix(in srgb, ${c} 40%, white), ${c} 50%, color-mix(in srgb, ${c} 50%, black))` } : { width: '0.8em', height: '0.8em', border: `0.19em solid ${c}` }} />;
// "−2 ≤ x < 5", its signs apart
const Rule = ({ s }: { s: string }) => <span className="whitespace-nowrap">{s.split(' ').map((q, i) => (/[≤<≥>]/.test(q) ? <Sg key={i}>{q}</Sg> : <span key={i}>{q}</span>))}</span>;

export function ivLines(ex: IvEx): ShLine[] {
  const { iv } = ex, t = kindOf(iv), [c, cc] = IV_COL[t], cb = `color-mix(in srgb, ${cc} 85%, white)`, name = ivText(iv);
  const br = (left: boolean, sq: boolean) => <b className="text-[1.15em]" style={{ color: cb }}>{left ? (sq ? '[' : '(') : sq ? ']' : ')'}</b>;
  const end = (id: string, k: string, v: number | null, isIn: boolean, left: boolean): ShLine => ({ id, k, kc: cb, l: v === null
    ? <span>{left ? '−∞' : '∞'} is never reached<Sg>→</Sg>{br(left, false)}</span>
    : <span className="whitespace-nowrap">{num(v)} is <Ok ok={isIn}>{isIn ? 'in' : 'out'}</Ok><Dot full={isIn} c={cc} /><Sg>→</Sg>{br(left, isIn)}</span> });
  const [t1, t2] = triesOf(ex), W = wholes(iv);
  const tryL = (id: string, v: number): ShLine => { const ok = has(iv, v); return { id, k: `x = ${num(v)}`, kc: '#e2e8f0', l: <span className="whitespace-nowrap">it is <Ok ok={ok}>{ok ? 'in ✓' : 'out ✗'}</Ok></span> }; };
  return [
    { head: IV_TABS[t], c, l: ['both its ends are in', 'both its ends are out', 'one end in, one end out', 'on one side it never stops'][t] },
    end('L', iv.a === null ? 'Left' : 'Left end', iv.a, iv.li, true), end('R', iv.b === null ? 'Right' : 'Right end', iv.b, iv.ri, false),
    { id: 'iv', big: true, answer: true, k: 'Interval', l: <span data-wand-unit data-wand-result className="whitespace-nowrap">{br(true, name[0] === '[')}<span>{name.slice(1, -1)}</span>{br(false, name.at(-1) === ']')}</span> },
    { id: 'rule', k: 'Rule', l: <Rule s={ruleText(iv)} /> },
    tryL('t1', t1), tryL('t2', t2),
    ...(iv.a !== null && iv.b !== null ? [
      { id: 'ints', k: 'Whole numbers', l: W.length ? <span>{W.length > 9 ? `${W.slice(0, 4).map(num).join(', ')}, …, ${num(W.at(-1)!)}` : W.map(num).join(', ')}<Sg>→</Sg><Ok>{W.length}</Ok></span> : <span>none</span> },
      { id: 'len', k: 'Length', l: <span className="whitespace-nowrap">{num(iv.b)}<Sg>−</Sg>{par(iv.a)}<Sg>=</Sg><Ok>{num(iv.b - iv.a)}</Ok></span> }] as ShLine[] : []),
  ];
}

// a big bevelled button: an end put in or taken out
function EndBtn({ label, isIn, left, c, small, onClick }: { label: string; isIn: boolean; left: boolean; c: string; small: boolean; onClick: () => void }): ReactElement {
  return (
    <button type="button" data-iv-btn={left ? 'a' : 'b'} aria-pressed={isIn} onClick={onClick}
      className={`flex-1 max-w-[17rem] inline-flex items-center justify-center gap-[0.5em] rounded-[0.8rem] border font-black tracking-wide whitespace-nowrap cursor-pointer transition-[translate,filter] duration-150 hover:brightness-110 active:translate-y-[3px] ${small ? 'px-2 py-2.5 text-[0.8rem]' : 'px-5 py-2.5 text-[1rem]'}`}
      style={{ color: '#07131c', textShadow: '0 1px 0 rgba(255,255,255,.45)', borderColor: `color-mix(in srgb, ${c} 60%, white)`, background: `linear-gradient(180deg, color-mix(in srgb, ${c} 45%, white) 0%, ${c} 46%, color-mix(in srgb, ${c} 78%, black) 100%)`, boxShadow: `inset 0 2px 0 rgba(255,255,255,.65), inset 0 -3px 5px rgba(0,0,0,.22), inset 2px 0 0 rgba(255,255,255,.18), inset -2px 0 0 rgba(0,0,0,.14), 0 3px 0 color-mix(in srgb, ${c} 52%, black), 0 5px 0 color-mix(in srgb, ${c} 32%, black), 0 9px 14px rgba(0,0,0,.55)` }}>
      <span aria-hidden="true" className="inline-block w-[0.4em] text-[1.35em] leading-none">{left ? (isIn ? '[' : '(') : isIn ? ']' : ')'}</span>
      <span>{label}:</span>
      {/* (both words in one cell: the button never changes its width) */}
      <span className="inline-grid"><span style={{ gridArea: '1/1' }} className={isIn ? '' : 'invisible'}>in</span><span style={{ gridArea: '1/1' }} className={isIn ? 'invisible' : ''}>out</span></span>
      <span aria-hidden="true" className="inline-block w-[0.85em] h-[0.85em] rounded-full" style={isIn ? { background: '#07131c' } : { border: '0.2em solid #07131c' }} />
    </button>
  );
}

export default function IntervalsBoard({ num1, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps): ReactElement {
  const seed = numberValue(num1);
  const base = useMemo(() => ivExamples(seed), [seed]);
  const [exs, setExs] = useState<IvEx[]>(() => { if (kept.seed !== seed) kept = { seed, exs: ivExamples(seed) }; return kept.exs; });
  const [tab, setTab] = useState(mem.tab), [enter, setEnter] = useState(() => (!run && mem.seen ? 1 : 0));
  const numRef = useRef<HTMLDivElement>(null);
  const ex = exs[tab], { iv } = ex, [c, cc] = IV_COL[tab], lines = ivLines(ex);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: k => ivStory(ex, k) });
  // at rest: a tab picked, new numbers — the ends come down, the tube runs from one to the other, the brackets fall on it
  const [intro, setIntro] = useState(1);
  useEffect(() => {
    if (run || !enter) return;
    let raf = 0, t = 0, last = performance.now();
    const step = (now: number) => { t += Math.min(50, now - last); last = now; const x = Math.min(1, t / 2100); setIntro(x); if (x < 1) raf = requestAnimationFrame(step); };
    setIntro(0); raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [enter, run]);
  const seg = (from: number, to: number) => Math.max(0, Math.min(1, (intro - from) / (to - from))), ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const rest: IvP = intro >= 1 ? { ...IV_ALL, len: 1 } : { eL: seg(0.05, 0.3), eR: seg(0.4, 0.65), kL: seg(0.15, 0.3), kR: seg(0.5, 0.65), fill: ease(seg(0.15, 0.62)), bL: seg(0.5, 0.75), bR: seg(0.6, 0.85), chip: seg(0.7, 0.95), len: ease(seg(0.75, 1)) };
  const save = (x: IvEx[], t = tab) => { kept = { seed, exs: x }; setExs(x); if (t !== tab) { mem.tab = t; setTab(t); } };
  const pick = (t: number) => { if (t === tab) return; mem.tab = t; setTab(t); setEnter(n => n + 1); };
  const put = (next: IvEx) => save(exs.map((x, i) => (i === tab ? next : x)));
  const onSet = (k: 'a' | 'b' | 'x', v: number) => {
    const { lo, hi } = ex;
    if (k === 'x') { const x = Math.max(lo, Math.min(hi, v)); if (x !== ex.x) put({ ...ex, x }); return; }
    // (the ends never cross, and stay on the screen)
    const w = k === 'a' ? Math.max(lo + 1, Math.min((iv.b ?? hi) - 1, v)) : Math.min(hi - 1, Math.max((iv.a ?? lo) + 1, v));
    if (w !== iv[k]) put({ ...ex, iv: { ...iv, [k]: w } });
  };
  // an end put in or taken out: the interval goes to the tab of its new kind, and that tab's own example comes to this one
  const flip = (k: 'li' | 'ri') => {
    const n: Iv = { ...iv, [k]: !iv[k] }, t = kindOf(n);
    if (t === tab) { put({ ...ex, iv: n }); return; }
    save(exs.map((x, i) => (i === t ? { ...ex, iv: n } : i === tab ? { ...base[tab] } : x)), t);
  };
  const [t1, t2] = triesOf(ex), run2 = !!run;
  const figure = (w: number, h: number) => (
    <IvLine ex={ex} c={c} cc={cc} w={w} h={h} still={run2} onSet={onSet} p={run2 ? { ...p, chip: p.chip ?? 0 } : rest} ints={run2 ? p.ints ?? 0 : 0}
      marbles={run2 ? [...(p.m1 ? [{ x: t1, d: p.m1, v: p.v1 ?? 0 }] : []), ...(p.m2 ? [{ x: t2, d: p.m2, v: p.v2 ?? 0 }] : [])].map(m => (p.ints ? { ...m, d: 0 } : m)) : [{ x: ex.x, d: intro >= 1 ? 1 : seg(0.8, 1), v: intro >= 1 ? 1 : 0 }]} />
  );
  const ok = has(iv, ex.x);
  const ctrls = ({ small }: ShellLook) => (
    <div data-iv-controls className={`w-full flex flex-col items-center pt-1 ${small ? "gap-3" : "gap-2"}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div className="w-full flex items-center justify-center gap-3">
        {iv.a !== null && <EndBtn label="Left end" isIn={iv.li} left c={cc} small={small} onClick={() => flip('li')} />}
        {iv.b !== null && <EndBtn label="Right end" isIn={iv.ri} left={false} c={cc} small={small} onClick={() => flip('ri')} />}
      </div>
      <label className={`w-full max-w-[40rem] flex items-center gap-3 font-extrabold ${small ? 'text-[0.85rem]' : 'text-[1rem]'} text-slate-200 tabular-nums`}>
        <span className="shrink-0 w-[5.2em] text-right">x = {num(ex.x)}</span>
        <input type="range" data-iv-x-bar min={ex.lo * 2} max={ex.hi * 2} step={1} value={ex.x * 2} aria-label="the number tried" className={`min-w-0 flex-1 cursor-pointer ${small ? 'h-9' : 'h-7'}`} style={{ accentColor: ok ? '#4ade80' : '#f87171' }} onChange={e => onSet('x', Number(e.target.value) / 2)} />
        <span aria-live="polite" className="shrink-0 w-[4.1em] rounded-[0.6rem] py-[0.28em] text-center text-[0.95em] font-black" style={{ color: ok ? '#052e16' : '#450a0a', background: ok ? 'linear-gradient(180deg,#bbf7d0,#4ade80 55%,#22a355)' : 'linear-gradient(180deg,#fecaca,#f87171 55%,#c33c3c)', boxShadow: `inset 0 1px 0 rgba(255,255,255,.6), 0 3px 0 ${ok ? '#14532d' : '#7f1d1d'}, 0 5px 7px rgba(0,0,0,.45)` }}>{ok ? 'in ✓' : 'out ✗'}</span>
      </label>
      <p className={`text-center text-slate-400 font-semibold ${small ? 'text-[0.74rem]' : 'text-[0.85rem]'}`}>Drag the dots, or the marble, along the line.</p>
    </div>
  );
  return <BoardShell mem={mem} tabs={TABS} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.62, phone: 0.8, low: 168 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}
