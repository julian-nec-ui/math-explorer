"use client";

// (it. 1209; before: EquationsBoard.tsx) the board of every equations subject (grade 8's Equations, grade 7's Two-Step Equations): the sentence over its picture, the
// working beside it, one big key that goes a step further, Explain to Me. Each subject gives its cases, one on each tab: their lines, their steps, their story, their
// picture. The cases on a balance that more than one grade has are made here too
import { useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import type { BoardProps } from '../../math/shared';
import { BoardShell, useStory, type ShLine, type ShellLook, type ShellMem, type StoryKit } from './boardShell';
import { useCases } from './cases';
import { BigKey, Plate, TryBar } from './bigKey';
import type { KeyIconName } from '../../ui/KeyIcon';
import { EQ_N, EQ_OK, EQ_X } from './eqGeo';
import { EqAt, EqPans, boxesOf, leftOf, rightOf, weightsOf, type EqEx, type EqState } from './eqBoth';
import { Part, PartAt, PartPans, coefOf, type PartEx, type PartState } from './eqPart';
import { eqStory, leanOf, partStory } from './eqStory';
import { num } from './ivGeo';
import { nw } from '../../math/nowrap';

export const RED = '#fca5a5', GREEN = '#86efac', BLUE = '#7dd3fc';
const xs = (n: number): string => (n === 1 ? 'x' : `${n}x`);
/** how a picture stands: whatever its own kind understands */
export type EqLook = EqState & PartState & Record<string, number | undefined>;
/** a step of the child's own: how the picture stands, how far the sentence is; `then`: it goes on by itself (the pan has tipped) */
export type EqStep = { s: EqLook; at: number; key: string; icon: KeyIconName; c: string; note: string; then?: boolean };
export type EqCase = {
  name: string; c: string; lines: ShLine[]; steps: EqStep[]; story: (k: StoryKit) => Promise<boolean | void>;
  /** the sentence, `at` that step */ said: (at: number) => ReactNode;
  /** a balance: 640 × 296 (460 on a phone), `k` times */ fig: (s: EqLook, k: number, near: boolean, /** (it. 1225) the child moves something in the picture itself: how it stands then (not while it is explained) */ set?: (s: EqLook) => void) => ReactNode;
  /** … and what is said of it: the sentence, the words under the key */ free?: { said: (s: EqLook) => ReactNode; note: (s: EqLook) => string };
  /** how it stands before anything */ from?: EqLook;
  /** any x tried: what both sides make (or `plate`: what is said of it, and whether it is right); `back`: the step where the boxes are all there; `look` (it. 1210): how the picture stands with it; `start`: the first one, there from the beginning */
  tries?: { sides: (x: number) => [number, number]; back?: number; note: string | ((x: number) => string); plate?: (x: number) => [boolean, string]; look?: (x: number) => EqLook; lo?: number; hi?: number; step?: number; start?: number; /** (it. 1218) what the slider is called at that place, if it is not x */ name?: (x: number) => string };
};

export function EqBoard({ cases, mem, run, onStatus, onDone, availableWidth, availableHeight }: BoardProps & { cases: EqCase[]; mem: ShellMem }): ReactElement {
  const run2 = !!run, { tab, enter, pick: pickCase } = useCases(mem, run), e = cases[tab], { lines, steps, tries } = e, numRef = useRef<HTMLDivElement>(null);
  const { p, f } = useStory(run, { onStatus, onDone, numRef, lines, story: e.story });
  const [st, setSt] = useState(0), [xv, setXv] = useState<number | null>(null), [own, setOwn] = useState<EqLook | null>(null), wait = useRef(0), me = steps[Math.min(st, steps.length - 1)];
  useEffect(() => () => window.clearTimeout(wait.current), []);
  const go = () => { window.clearTimeout(wait.current); const to = st + 1 < steps.length ? st + 1 : 0; setXv(null); setOwn(null); setSt(to); if (steps[to].then) wait.current = window.setTimeout(() => setSt(to + 1), 1100); };
  const pick = (t: number) => pickCase(t, () => { window.clearTimeout(wait.current); setSt(0); setXv(null); setOwn(null); });
  const tryX = (v: number) => { window.clearTimeout(wait.current); setXv(v); setOwn(null); if (tries?.back !== undefined && (me.s.bx || tries.look)) setSt(tries.back); };
  const S: EqLook = run2 ? { ...e.from, ...p }   : xv === null ? { ...me.s, ...(tries?.start !== undefined && me.s.xv === undefined ? { xv: tries.start } : {}) } : { ...me.s, xv, ...tries?.look?.(xv) }, mine = !run2 && own && e.free ? own : null, at = run2 ? p.eq ?? 0 : me.at;
  const figure = (w: number, h: number, { low, phone, r: rk }: ShellLook) => {
    const near = w < 480 * rk, eh = low ? 30 : phone ? 44 : 60 * rk, k = Math.min(w / (near ? 460 : 640), (h - eh) / 296);
    return (
      <div className="w-full h-full flex flex-col items-center justify-center overflow-clip">
        <div className="shrink-0 flex items-center justify-center gap-[0.6em] [text-shadow:0_2px_0_rgba(0,0,0,0.6)]" style={{ height: eh, fontSize: low ? '1.2rem' : phone ? '1.75rem' : '2.5rem', lineHeight: 1 }}>{mine ? e.free?.said(mine) : e.said(at)}</div>
        {e.fig(mine ? { ...S, ...mine } : S, k, near, run2 ? undefined : setOwn)}
      </div>
    );
  };
  const ctrls = ({ small }: ShellLook) => { const v = xv ?? me.s.xv ?? tries?.start ?? 1, [L, R] = tries?.sides(v) ?? [0, 0], [ok, said] = tries?.plate?.(v) ?? [L === R, `${L} ${L === R ? '=' : '≠'} ${R}`]; return (
    <div className={`w-full flex flex-col items-center pt-1 ${small ? 'gap-3' : 'gap-2'}`} style={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
      {tries && <TryBar x={v} lo={tries.lo ?? 1} hi={tries.hi ?? 9} step={tries.step ?? 1} c={ok ? '#4ade80' : '#f87171'} small={small} label={tries.name ? 'what is tried' : 'the x tried'} name={tries.name?.(v)} onX={tryX}><Plate ok={ok} w="6.2em">{said}</Plate></TryBar>}
      <div className="w-full flex justify-center"><BigKey c={me.c} icon={me.icon} small={small} onClick={go}>{me.key}</BigKey></div>
      <p className={`text-center text-slate-400 font-semibold ${small ? 'text-[0.74rem]' : 'text-[0.85rem]'}`}>{mine ? e.free?.note(mine) : xv !== null && tries ? (typeof tries.note === 'string' ? tries.note : tries.note(xv)) : me.note}</p>
    </div>
  ); };
  return <BoardShell mem={mem} tabs={cases.map(q => [q.name, q.c] as const)} tab={tab} onPick={pick} run={run2} lines={lines} f={f} figure={figure} ctrls={ctrls} numRef={numRef} enter={enter} ratio={{ wide: 0.62, phone: 0.76, low: 200 }} availableWidth={availableWidth} availableHeight={availableHeight} />;
}

export const answer = (l: ReactNode): ReactNode => <span data-wand-result>{l}</span>;
export const tick = <b style={{ color: GREEN }}>✓</b>;

// ——— a balance with whole boxes (eqBoth.tsx) ———
function eqLines(e: EqEx, name: string, c: string): ShLine[] {
  const { k, a, b, d, x, par } = e, n = boxesOf(e), B = weightsOf(e), none = k === 2;
  const tried = (id: string, v: number): ShLine => ({ id, k: `x = ${v}`, kc: '#e2e8f0', l: nw(<>{leftOf(e, v)} and {rightOf(e, v)} <b style={{ color: none ? RED : GREEN }}>{none ? '✗' : '✓'}</b></>) });
  const start: ShLine[] = [{ head: name, c, l: none ? 'the balance is never level' : k === 3 ? 'level, whatever a box weighs' : 'both sides weigh the same' }, { id: 'q', l: <EqAt e={e} /> },
    ...(par ? [{ id: 'o', k: `${a} times ${b} = ${B}`, kc: BLUE, l: <EqAt e={e} at={1} /> }] : []), ...(d ? [{ id: 't', k: `−${xs(d)} on both sides`, kc: RED, l: <EqAt e={e} at={2} /> }] : [])];
  if (k < 2) return [...start,
    ...(n > 1 ? [{ id: 'm', k: `−${B} on both sides`, kc: RED, l: <EqAt e={e} at={3} /> }] : []),
    { id: 'x', big: true, answer: true, k: n > 1 ? `÷ ${n} on both sides` : `−${B} on both sides`, kc: RED, l: answer(<EqAt e={e} at={4} />) },
    { id: 'c', k: 'Check', kc: GREEN, l: d ? nw(<>{leftOf(e, x)} = {rightOf(e, x)} {tick}</>) : nw(<>{a} · {x} + {B} = {e.c} {tick}</>) }];
  return [...start, { id: 'x', big: true, answer: true, k: none ? 'never true' : 'always true', kc: none ? RED : GREEN, l: <span data-wand-result className="whitespace-nowrap font-extrabold" style={{ color: none ? RED : GREEN }}>{none ? 'no solution' : 'every x'}</span> }, tried('c1', 1), tried('c2', 5)];
}
function eqSteps(e: EqEx): EqStep[] {
  const { k, a, d, x, par } = e, n = boxesOf(e), B = weightsOf(e), t = leanOf(e), off = `Take ${xs(d)} off both sides`, tips = 'It tips: the same on the other side!', out: EqStep[] = [];
  const add = (s: EqLook, at: number, key: string, icon: KeyIconName, c: string, note: string, then = false) => { out.push({ s, at, key, icon, c, note, then }); };
  if (par) add({}, 0, 'Open the parentheses', 'box', EQ_X, `${a} bags, the same in each.`);
  if (d) { add({ open: 1, tilt: t }, par ? 1 : 0, off, 'minus', EQ_X, par ? `${a} times everything inside.` : k === 2 ? 'Not level. Can an x make it level?' : 'Solve it yourself: one step at a time.');
    add({ open: 1, bx: 1, tilt: k === 2 && t < 0 ? 0.4 : 1 }, par ? 1 : 0, off, 'minus', EQ_X, tips, true); }
  if (k > 1) { add({ open: 1, bx: 2, tilt: t }, 5, 'Start again', 'again', EQ_N, k === 2 ? 'Never true: no number works.' : 'Always true: every number works.'); return out; }
  add({ open: 1, bx: d ? 2 : 0 }, d ? 2 : par ? 1 : 0, `Take ${B} off both sides`, 'minus', EQ_X, d ? 'Boxes on one side only. Now the weights.' : 'Solve it yourself: one step at a time.');
  add({ open: 1, bx: d ? 2 : 0, rm: 1, tilt: 1 }, d ? 2 : par ? 1 : 0, `Take ${B} off both sides`, 'minus', EQ_X, tips, true);
  const base = { open: 1, bx: d ? 2 : 0, rm: 2 };
  if (n > 1) { add(base, 3, `Share into ${n} groups`, 'share', EQ_OK, `${n} boxes weigh ${n * x}.`); add({ ...base, grp: 1 }, 3, 'Keep one group', 'box', EQ_OK, `${n} equal groups on each side.`); }
  add({ ...base, ...(n > 1 ? { grp: 1, one: 1 } : {}) }, 4, 'Start again', 'again', EQ_N, `One box weighs ${x}: x = ${x}.`);
  return out;
}
export const eqCase = (e: EqEx, name: string, c: string): EqCase => ({
  name, c, lines: eqLines(e, name, c), steps: eqSteps(e), story: k => eqStory(e, k), from: { tilt: leanOf(e) }, fig: (s, k, near) => <EqPans e={e} s={s} scale={k} near={near} />,
  said: at => <><EqAt e={e} at={at === 5 ? 2 : at} />{at === 5 && <b className="text-[0.62em] whitespace-nowrap" style={{ color: e.k === 2 ? RED : GREEN }}>{e.k === 2 ? '✗ never' : '✓ always'}</b>}</>,
  ...(e.k > 1 ? { tries: { sides: v => [leftOf(e, v), rightOf(e, v)], back: e.par ? 1 : 0, note: e.k === 2 ? 'Try any x: it is never level.' : 'Try any x: it is always level.' } } : {}),
});

// ——— a part of a box (eqPart.tsx) ———
function partLines(e: PartEx, name: string, col: string): ShLine[] {
  const { p, q, b, c, w, x, dec } = e, m = p * w, C = <Part p={p} q={q} dec={dec} />;
  return [
    { head: name, c: col, l: p < q ? 'only a part of a box' : 'a box, and a part of one' }, { id: 'q', l: <PartAt e={e} /> },
    { id: 'm', k: `−${num(b)} on both sides`, kc: RED, l: <PartAt e={e} at={3} /> },
    ...(p > 1 ? [{ id: 'p', k: `÷ ${p} on both sides`, kc: RED, l: <PartAt e={e} at={6} /> }] : []),
    { id: 'x', big: true, answer: true, k: `× ${q} on both sides`, kc: RED, l: answer(<PartAt e={e} at={4} />) },
    ...(dec ? [{ id: 'd', k: 'Or', kc: BLUE, l: nw(<>{m} ÷ {coefOf(e)} = {x}</>) }] : []),
    { id: 'c', k: 'Check', kc: GREEN, l: nw(<>{C} · {x} + {num(b)} = {num(c)} {tick}</>) },
  ];
}
function partSteps(e: PartEx): EqStep[] {
  const { p, q, b, w, x, dec } = e, off = `Take ${num(b)} off both sides`, cut = p > 1 ? { grp: 1, one: 1 } : {}, out: EqStep[] = [{ s: {}, at: 0, key: off, icon: 'minus', c: EQ_X, note: p < q ? 'Only a part of a box is there.' : 'One box, and a part of one.' }, { s: { rm: 1, tilt: 1 }, at: 0, key: off, icon: 'minus', c: EQ_X, note: 'It tips: the same on the other side!', then: true }];
  if (p > 1) out.push({ s: { rm: 2 }, at: 3, key: `Share into ${p} groups`, icon: 'share', c: EQ_OK, note: p > q ? `A box and a half: ${p} halves.` : dec ? `${coefOf(e)} of a box: ${p} slices of ${q}.` : `${p} slices of ${q} on the left.` }, { s: { rm: 2, grp: 1 }, at: 3, key: 'Keep one group', icon: 'box', c: EQ_OK, note: `${p} equal groups on each side.` });
  return [...out, { s: { rm: 2, ...cut }, at: p > 1 ? 6 : 3, key: 'Make the box whole', icon: 'box', c: EQ_X, note: `One slice weighs ${w}. A box has ${q}.` }, { s: { rm: 2, ...cut, whole: 1 }, at: 4, key: 'Start again', icon: 'again', c: EQ_N, note: `One box weighs ${q} times ${w}: x = ${x}.` }];
}
export const partCase = (e: PartEx, name: string, c: string): EqCase => ({ name, c, lines: partLines(e, name, c), steps: partSteps(e), story: k => partStory(e, k), said: at => <PartAt e={e} at={at} />, fig: (s, k, near) => <PartPans e={e} s={s} scale={k} near={near} /> });
