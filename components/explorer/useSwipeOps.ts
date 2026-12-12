"use client";

// (it. 669, Julian) On a touch screen (phone, tablet — upright or sideways): a swipe left or right goes to the next or the
// previous operation tab, round and round (after the last, the first — the snake goes round the end, as on the start
// site: useSwipeTabs / tabSnake.ts). Only the tabs shown (a grade's, from the Grades Roadmap). Not where a swipe is
// something else: a drum, the graph, a field, the explanation window, a dialog; not while an explanation or a tour runs
import { useEffect, useRef } from 'react';
import type { MathOp } from '../math/shared';
import { snakeWrap } from './OperationTabs';

const MIN_DX = 60, SLANT = 1.6, MAX_MS = 800;
const NOT_HERE = '[role="spinbutton"], svg, input, textarea, select, [contenteditable="true"], .steps-scroll, [role="log"], [role="dialog"], [data-no-swipe]';

export function useSwipeOps(ops: MathOp[], activeOp: MathOp, go: (op: MathOp) => void, off: boolean): void {
  const ref = useRef({ ops, activeOp, go, off });
  ref.current = { ops, activeOp, go, off };
  useEffect(() => {
    if (!window.matchMedia('(pointer: coarse)').matches) return;
    let start: { x: number; y: number; t: number } | null = null;
    const down = (e: TouchEvent) => {
      start = null;
      if (e.touches.length !== 1 || (e.target as Element | null)?.closest(NOT_HERE)) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: performance.now() };
    };
    const up = (e: TouchEvent) => {
      const s = start;
      start = null;
      const r = ref.current;
      if (!s || r.off || e.changedTouches.length !== 1 || r.ops.length < 2) return;
      const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
      if (Math.abs(dx) < MIN_DX || Math.abs(dx) < SLANT * Math.abs(dy) || performance.now() - s.t > MAX_MS) return;
      const n = r.ops.length, i = r.ops.indexOf(r.activeOp);
      if (i < 0) return;
      const j = dx < 0 ? (i + 1) % n : (i + n - 1) % n;
      // (round the end: past the last to the first, or before the first to the last)
      snakeWrap.v = dx < 0 && j < i ? 1 : dx > 0 && j > i ? -1 : 0;
      r.go(r.ops[j]);
    };
    const cancel = () => { start = null; };
    document.addEventListener('touchstart', down, { passive: true });
    document.addEventListener('touchend', up, { passive: true });
    document.addEventListener('touchcancel', cancel, { passive: true });
    return () => {
      document.removeEventListener('touchstart', down);
      document.removeEventListener('touchend', up);
      document.removeEventListener('touchcancel', cancel);
    };
  }, []);
}
