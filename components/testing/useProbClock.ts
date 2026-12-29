"use client";

// (it. 1161, Julian) the clock of a question test (probTry.tsx). With a time limit it goes as the five operations' (useAdditionTest.ts, it. 895): a bubble
// at 2:00, 1:00 and 0:00 left, 5 s or until it is pressed; the clock stands still meanwhile and 2 s after it; the one at 0:00 ends the test
import { useCallback, useEffect, useRef, useState } from 'react';
import { onHold } from '../explorer/logoutGuard';

export type Bubble = 120 | 60 | 0 | null;
export type ProbClock = { ms: number; bubble: Bubble; begin: (limit: number | null, elapsed?: number) => void; read: () => number; close: () => void; limit: number | null };
export function useProbClock(run: boolean, onUp: () => void): ProbClock {
  const [ms, setMs] = useState(0), [bubble, setBubble] = useState<Bubble>(null), [limit, setLimit] = useState<number | null>(null);
  const c = useRef({ from: 0, still: 0, held: false, go: 0, told: new Set<number>(), bubble: null as Bubble, timer: 0, limit: null as number | null });
  const up = useRef(onUp);
  useEffect(() => { up.current = onUp; });
  const read = useCallback(() => { const k = c.current, t = (k.still || performance.now()) - k.from; return k.limit === null ? t : Math.min(t, k.limit); }, []);
  const show = (b: Bubble) => { const k = c.current; k.bubble = b; setBubble(b); window.clearTimeout(k.timer); if (b !== null) k.timer = window.setTimeout(() => closeRef.current(), 5000); };
  const begin = useCallback((lim: number | null, elapsed = 0) => {
    const k = c.current, now = performance.now();
    // (a test picked up again: what was already told isn't told twice)
    k.from = now - elapsed; k.still = 0; k.held = false; k.go = 0; k.limit = lim; k.told = new Set(lim === null ? [] : [120, 60].filter(s => lim - elapsed <= s * 1000)); show(null); setLimit(lim); setMs(elapsed);
  }, []);
  const close = useCallback(() => {
    const k = c.current, b = k.bubble; if (b === null) return;
    show(null); if (b === 0) up.current(); else k.go = performance.now() + 2000;
  }, []);
  const closeRef = useRef(close);
  useEffect(() => {
    if (!run) return;
    const k = c.current;
    // (it. 593) Log out asking: the clock stands still too
    const off = onHold(on => { k.held = on; });
    const id = window.setInterval(() => {
      const now = performance.now();
      if (k.held || k.bubble !== null || now < k.go) { if (!k.still) k.still = now; return; }
      if (k.still) { k.from += now - k.still; k.still = 0; }
      const t = now - k.from, lim = k.limit;
      if (lim !== null) {
        for (const s of [120, 60] as const) if (lim > s * 1000 && lim - t <= s * 1000 && !k.told.has(s)) { k.told.add(s); k.from = now - (lim - s * 1000); k.still = now; setMs(lim - s * 1000); show(s); return; }
        if (t >= lim) { k.from = now - lim; k.still = now; setMs(lim); if (!k.told.has(0)) { k.told.add(0); show(0); } return; }
      }
      setMs(t);
    }, 100);
    return () => { window.clearInterval(id); off(); window.clearTimeout(k.timer); k.bubble = null; setBubble(null); };
  }, [run]);
  return { ms, bubble, begin, read, close, limit };
}
