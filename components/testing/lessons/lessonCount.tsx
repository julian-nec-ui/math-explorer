"use client";

// (it. 348, Julian) counting in the pictures, in step with the voice: a page's words can hold "Let's count: 1, 2, 3."
// sentences; a picture asks useCount(g, n) how far the g-th of them has got (0 … n) and lights that many things, each
// with its number over it. With the voice on: the number being said (the voice's place in the words); with it off (or
// during the tour): a calm count of its own, one every COUNT_MS, the counts one after the other
import { runClock } from '../../math/timing';
import { createContext, useContext, useEffect, useState } from 'react';
import { sayParts, useVoiceProg, voiceAllowed } from '../../explorer/voice';

export const COUNT_MS = 650;
const COUNT_START = 1200;
export type CountInfo = { key: number; plain: string; voice: boolean; heard: boolean };
export const CountCtx = createContext<CountInfo | null>(null);
// the counting sentences of a text: their place among the sentences, and where their numbers are among their words
export function countSentences(plain: string): { s: number; nums: number[] }[] {
  const out: { s: number; nums: number[] }[] = [];
  sayParts(plain).forEach((t, s) => {
    if (!/^Let's count\b/i.test(t)) return;
    const ws = t.split(/\s+/).filter(Boolean);
    out.push({ s, nums: ws.map((w, i) => (/^\d+[,.]?$/.test(w) ? i : -1)).filter(i => i >= 0) });
  });
  return out;
}
// how long the counts before the g-th take on their own (the voice off)
const startOf = (cs: { nums: number[] }[], g: number) => COUNT_START + cs.slice(0, g).reduce((t, c) => t + c.nums.length * COUNT_MS + 700, 0);
export const countTotalMs = (plain: string): number => { const cs = countSentences(plain); return cs.length ? startOf(cs, cs.length) : 0; };
export function useCount(g: number, n: number): number {
  const ctx = useContext(CountCtx);
  const pg = useVoiceProg();
  const [tick, setTick] = useState(0);
  const cs = ctx ? countSentences(ctx.plain) : [];
  const c = cs[g];
  // (on its own too when the voice can't speak yet — no real click on the page so far)
  const own = !!ctx && (!ctx.voice || !voiceAllowed());
  useEffect(() => {
    if (!own || !c) return;
    const run = runClock(), t0 = startOf(cs, g); // (it. 1025: held, it waits)
    let id = 0;
    const step = () => { const k = Math.floor((run() - t0) / COUNT_MS) + 1; setTick(Math.max(0, Math.min(n, k))); if (k <= n) id = window.setTimeout(step, 80); };
    step();
    return () => window.clearTimeout(id);
  // (a new page: a new count)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [own, ctx?.key, g, n]);
  if (!ctx || !c) return n;
  if (own) return tick;
  if (ctx.heard) return n;
  if (!pg || pg.key !== ctx.key) return 0;
  if (pg.s > c.s) return n;
  if (pg.s < c.s) return 0;
  if (pg.w === Infinity) return n;
  return Math.min(n, c.nums.filter(i => i <= pg.w).length);
}
// (it. 366, Julian: "nici nu ajungi la 4 și deja colorezi 1") the g-th count is over — the voice has gone on to the
// next sentence (or, with the voice off, the count's own time and a breath after it): what comes after the count (the
// slice taken, lit) waits for it
export function useCountPast(g: number): boolean {
  const ctx = useContext(CountCtx);
  const pg = useVoiceProg();
  const [late, setLate] = useState(false);
  const cs = ctx ? countSentences(ctx.plain) : [];
  const c = cs[g];
  const own = !!ctx && (!ctx.voice || !voiceAllowed());
  useEffect(() => {
    setLate(false);
    if (!own || !c) return;
    const id = window.setTimeout(() => setLate(true), startOf(cs, g) + c.nums.length * COUNT_MS + 700);
    return () => window.clearTimeout(id);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [own, ctx?.key, g]);
  if (!ctx || !c) return true;
  if (own) return late;
  if (ctx.heard) return true;
  return !!pg && pg.key === ctx.key && pg.s > c.s;
}
// "1, 2, 3." — the numbers to say, as written in the words
export const countWords = (n: number): string => Array.from({ length: n }, (_, i) => i + 1).join(', ') + '.';
