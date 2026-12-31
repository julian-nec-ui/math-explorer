"use client";

// (it. 1209, Julian: "the voice in step with the animation: never before it, a word or two after") the equations' pictures in a lesson, moved by its words: each cue is
// a word of the page and how the picture stands once the voice has reached it (looked for one after the other, so a word that comes twice is taken in its place). The
// voice off: at the reading hand's pace. Elsewhere (a question, a PDF): as it ends
import { useContext, useEffect, useState, type ReactElement, type ReactNode } from 'react';
import { runClock } from '../math/timing';
import { READ_MS } from '../explorer/wordCues';
import { sayParts, useVoiceProg, voiceAllowed } from '../explorer/voice';
import { CountCtx } from './lessons/lessonCount';
import { BIG } from './picFit';
import { EqPans, type EqEx, type EqState } from '../operations/grade8/eqBoth';
import { PartPans, type PartEx, type PartState } from '../operations/grade8/eqPart';
import { RoadFig, type RoadEx, type RoadState } from '../operations/grade7/chain';
import { Sheet } from './model/twoModel';

export type Cue<S> = readonly [word: string, then: S];
const bare = (w: string) => w.replace(/^[("“]+|[).,;:!?…"”]+$/g, '').toLowerCase();
/** the places of the cues among a page's words (-1: not there) */
export function cuePlaces(plain: string, words: readonly string[]): number[] {
  const ws = sayParts(plain).flatMap(t => t.split(/\s+/).filter(Boolean)).map(bare); let from = 0;
  return words.map(w => { const i = ws.findIndex((x, n) => n >= from && x === bare(w)); if (i >= 0) from = i + 1; return i; });
}
/** how many of the cues the voice has reached */
function useReached(words: readonly string[]): number {
  const ctx = useContext(CountCtx), pg = useVoiceProg(), [tick, setTick] = useState(0), own = !!ctx && (!ctx.voice || !voiceAllowed()), at = ctx ? cuePlaces(ctx.plain, words) : [], last = Math.max(0, ...at);
  useEffect(() => {
    if (!own) return;
    const run = runClock(); let id = 0;
    const step = () => { const w = Math.floor(run() / READ_MS); setTick(w); if (w <= last) id = window.setTimeout(step, 90); };
    step(); return () => window.clearTimeout(id);
  }, [own, ctx?.key, last]);
  if (!ctx || ctx.heard) return words.length;
  let now = tick; if (!own) { if (!pg || pg.key !== ctx.key) return 0; const lens = sayParts(ctx.plain).map(t => t.split(/\s+/).filter(Boolean).length); now = lens.slice(0, pg.s).reduce((n, l) => n + l, 0) + Math.min(pg.w, lens[pg.s] ?? 0) - (pg.w === Infinity ? 1 : 0); } // (a sentence said to its end: its own last word, not the next one's first)
  return at.filter(i => i <= now).length;
}
const stand = <S extends object>(from: S, cues: readonly Cue<S>[], n: number): S => Object.assign({}, from, ...cues.slice(0, n).map(c => c[1]));
type Moves<E, S> = { e: E; from?: S; cues?: readonly Cue<S>[] };
export function EqMove({ e, from = {}, cues = [] }: Moves<EqEx, EqState>): ReactElement { const n = useReached(cues.map(c => c[0])); return <span className="inline-block max-w-full"><EqPans e={e} s={stand(from, cues, n)} scale={BIG() ? 0.72 : 0.7} near={!BIG()} /></span>; }
export function PartMove({ e, from = {}, cues = [] }: Moves<PartEx, PartState>): ReactElement { const n = useReached(cues.map(c => c[0])); return <span className="inline-block max-w-full"><PartPans e={e} s={stand(from, cues, n)} scale={BIG() ? 0.72 : 0.7} near={!BIG()} /></span>; }
export function RoadMove({ e, from = {}, cues = [] }: Moves<RoadEx, RoadState>): ReactElement { const n = useReached(cues.map(c => c[0])); return <span className="inline-block max-w-full"><RoadFig e={e} s={stand(from, cues, n)} scale={BIG() ? 0.8 : 0.7} near={!BIG()} /></span>; }
/** one picture until the voice reaches `at`, then the other */
export function Swap({ cues, a, b }: { cues: readonly [string]; a: ReactNode; b: ReactNode }): ReactElement { return <>{useReached(cues) ? b : a}</>; }
/** somebody's work, a line at each word; `bad`: the line that is wrong, marked at the last word */
export function SheetMove({ lines, cues, bad }: { lines: string[]; cues: string[]; bad?: number }): ReactElement { const n = useReached(cues); return <Sheet lines={lines} shown={Math.min(lines.length, bad === undefined || cues.length > lines.length ? n : lines.length)} bad={bad !== undefined && n === cues.length ? bad : undefined} />; }
