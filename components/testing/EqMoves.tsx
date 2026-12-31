"use client";

// (it. 1209, Julian: "the voice in step with the animation: never before it, a word or two after") the equations' pictures in a lesson, moved by its words: each cue is
// a word of the page and how the picture stands once the voice has reached it (looked for one after the other, so a word that comes twice is taken in its place). The
// voice off: at the reading hand's pace. Elsewhere (a question, a PDF): as it ends
import { useContext, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { runClock } from '../math/timing';
import { READ_MS } from '../explorer/wordCues';
import { sayParts, useVoiceProg, voiceAllowed } from '../explorer/voice';
import { CountCtx } from './lessons/lessonCount';
import { BIG } from './picFit';
import { EqPans, type EqEx, type EqState } from '../operations/grade8/eqBoth';
import { PartPans, type PartEx, type PartState } from '../operations/grade8/eqPart';
import { RoadFig, type RoadEx, type RoadState } from '../operations/grade7/chain';
import { LineFig, lineRoom, type LineEx, type LineState } from '../operations/grade6/oneGeo';
import { CashFig, LeapFig, PanLineFig, TiLine, tiRoom, type Cash, type CashState, type Leap, type OnLine, type PanLine, type TiEx, type TiLineState } from '../operations/grade7/tiGeo';
import { BarFig, TileFig, sxRoom, type Bar, type BarLook, type SxLook, type Tiled } from '../operations/grade7/sxGeo';
import { Words } from './model/tiModel';
import { Sheet } from './model/twoModel';

export type Cue<S> = readonly [word: string, then: S];
const bare = (w: string) => w.replace(/^[("“]+|[).,;:!?…"”]+$/g, '').toLowerCase();
/** the places of the cues among a page's words (-1: not there) */
export function cuePlaces(plain: string, words: readonly string[]): number[] {
  const ws = sayParts(plain).flatMap(t => t.split(/\s+/).filter(Boolean)).map(bare); let from = 0;
  return words.map(w => { const i = ws.findIndex((x, n) => n >= from && x === bare(w)); if (i >= 0) from = i + 1; return i; });
}
/** how many of the cues the voice has reached */
export function useReached(words: readonly string[]): number {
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
export const stand = <S extends object>(from: S, cues: readonly Cue<S>[], n: number): S => Object.assign({}, from, ...cues.slice(0, n).map(c => c[1]));
type Moves<E, S> = { e: E; from?: S; cues?: readonly Cue<S>[] };
export function EqMove({ e, from = {}, cues = [] }: Moves<EqEx, EqState>): ReactElement { const n = useReached(cues.map(c => c[0])); return <span className="inline-block max-w-full"><EqPans e={e} s={stand(from, cues, n)} scale={BIG() ? 0.72 : 0.7} near={!BIG()} /></span>; }
export function PartMove({ e, from = {}, cues = [] }: Moves<PartEx, PartState>): ReactElement { const n = useReached(cues.map(c => c[0])); return <span className="inline-block max-w-full"><PartPans e={e} s={stand(from, cues, n)} scale={BIG() ? 0.72 : 0.7} near={!BIG()} /></span>; }
export function RoadMove({ e, from = {}, cues = [] }: Moves<RoadEx, RoadState>): ReactElement { const n = useReached(cues.map(c => c[0])); return <span className="inline-block max-w-full"><RoadFig e={e} s={stand(from, cues, n)} scale={BIG() ? 0.8 : 0.7} near={!BIG()} /></span>; }
/** one picture until the voice reaches `at`, then the other */
export function Swap({ cues, a, b }: { cues: readonly [string]; a: ReactNode; b: ReactNode }): ReactElement { return <>{useReached(cues) ? b : a}</>; }
/** somebody's work, a line at each word; `bad`: the line that is wrong, marked at the last word */
export function SheetMove({ lines, cues, bad }: { lines: string[]; cues: string[]; bad?: number }): ReactElement { const n = useReached(cues); return <Sheet lines={lines} shown={Math.min(lines.length, bad === undefined || cues.length > lines.length ? n : lines.length)} bad={bad !== undefined && n === cues.length ? bad : undefined} />; }
/** (it. 1210) x > 4 on the line: what comes at a word grows or falls into its place */
export function LineMove({ e, from = {}, cues = [], tries = [] }: Moves<LineEx, LineState> & { tries?: number[] }): ReactElement {
  const n = useReached(cues.map(c => c[0])), want = stand<LineState>(from, cues, n), now = useRef<LineState>(want), [, draw] = useState(0), aim = JSON.stringify(want);
  useEffect(() => {
    const goal = JSON.parse(aim) as Record<string, number>, cur: Record<string, number> = {}; for (const k in goal) cur[k] = k === 'xv' ? goal[k] : (now.current as Record<string, number>)[k] ?? 0;
    let id = 0, last = performance.now();
    const step = () => { const t = performance.now(), d = Math.min(50, t - last) / 900; last = t; let busy = false; for (const k in goal) if (cur[k] !== goal[k]) { cur[k] = Math.min(goal[k], cur[k] + d); busy = true; } now.current = { ...cur }; draw(x => x + 1); if (busy) id = requestAnimationFrame(step); };
    id = requestAnimationFrame(step); return () => cancelAnimationFrame(id);
  }, [aim]);
  return <LineFig e={e} s={now.current} tries={tries} {...lineRoom()} />;
}
/** (it. 1217) the inequalities of grade 7: the balance that leans and gives way to the line, the line, two numbers that jump over zero, and money */
export function LeanMove({ e, from = {}, cues = [], tries = [] }: Moves<TiEx, PanLine> & { tries?: number[] }): ReactElement { const n = useReached(cues.map(c => c[0])); return <span className="inline-block max-w-full"><PanLineFig e={e} s={stand(from, cues, n)} k={BIG() ? 0.74 : 0.72} near={!BIG()} tries={tries} /></span>; }
export function RayMove({ e, from = {}, cues = [], tries = [] }: Moves<OnLine, TiLineState> & { tries?: number[] }): ReactElement { const n = useReached(cues.map(c => c[0])); return <TiLine e={e} s={stand(from, cues, n)} tries={tries} low={!tries.length} glide={900} {...tiRoom()} />; }
export function LeapMove({ e, from = {}, cues = [] }: Moves<Leap, { t?: number }>): ReactElement { const n = useReached(cues.map(c => c[0])); return <LeapFig m={e} t={stand(from, cues, n).t ?? 0} {...tiRoom()} />; }
export function CashMove({ e, from = {}, cues = [], what }: Moves<Cash, CashState> & { what?: readonly [string, string] }): ReactElement { const n = useReached(cues.map(c => c[0])); return <CashFig m={e} s={stand(from, cues, n)} what={what} {...tiRoom()} />; }
export function WordsMove({ rows, cues }: { rows: [string, string][]; cues: string[] }): ReactElement { return <Words rows={rows} shown={useReached(cues)} />; }
/** (it. 1218) the tiles of Simplify Expressions, and a bar in equal parts */
export function TileMove({ e, from = {}, cues = [] }: Moves<Tiled, SxLook>): ReactElement { const n = useReached(cues.map(c => c[0])); return <TileFig e={e} s={stand(from, cues, n)} {...sxRoom()} />; }
/** (it. 1219) any picture whose numbers glide by themselves: `draw` with the state the voice has reached */
export function DrawMove<S extends object>({ from = {} as S, cues = [], draw }: { from?: S; cues?: readonly Cue<S>[]; draw: (s: S) => ReactNode }): ReactElement { return <span className="inline-block max-w-full">{draw(stand(from, cues, useReached(cues.map(c => c[0]))))}</span>; }
export function BarMove({ e, from = {}, cues = [] }: Moves<Bar, BarLook>): ReactElement { const n = useReached(cues.map(c => c[0])); return <BarFig e={e} s={stand(from, cues, n)} {...sxRoom()} />; }
