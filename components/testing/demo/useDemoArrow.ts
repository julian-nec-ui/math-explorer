"use client";

// (it. 494, refactor) Show me how's balloon pointer(s) — where they stand under what a step speaks of — and the balloon
// (or Play) brought into view; moved out of TestDemo.tsx unchanged
import { useLayoutEffect, useState, type RefObject } from 'react';
import { columnsOf, type Question } from '../model/additionModel';
import type { DemoStep } from './core';

  // (xs: where its pointers stand, from the balloon's left; big: several, twice the size — see place)
export function useDemoArrow(wrap: RefObject<HTMLDivElement | null>, i: number, done: boolean, cur: { q: Question; s: DemoStep }, textOn: boolean, stepMode: boolean, nonce: number): { xs: number[]; left: number; size: number; minW?: number } | null {
  const [arrow, setArrow] = useState<{ xs: number[]; left: number; size: number; minW?: number } | null>(null);
  useLayoutEffect(() => {
    const w = wrap.current;
    if (!w || done) return;
    const place = () => {
      // (Julian) where it points: a lit column → the middle of that column's answer box (where the band is GOING —
      // the band itself is still sliding over then); the whole addition → the middle of all its digits (not the whole
      // block with the +); a 0, the point, Check → that thing
      const balloon = w.querySelector<HTMLElement>('[data-demo-balloon]');
      const wr = w.getBoundingClientRect();
      let span: { l: number; r: number } | null = null;
      if (cur.s.target === 'band' && cur.s.band !== undefined) {
        const c = w.querySelector(`[data-demo-cell="${cur.s.band}"]`)?.getBoundingClientRect();
        if (c) span = { l: c.left, r: c.right };
      } else if (cur.s.target === 'pane') {
        // (it. 312: a board — under what the step speaks of, else the whole of it)
        const r = (cur.s.focus ? w.querySelector(cur.s.focus) : null)?.getBoundingClientRect() ?? w.querySelector('[data-demo-target="column"]')?.getBoundingClientRect();
        if (r) span = { l: r.left, r: r.right };
      } else if (cur.s.target === 'column') {
        const cs = [...w.querySelectorAll('[data-demo-cell]')].filter(e => Number((e as HTMLElement).dataset.demoCell) < columnsOf(cur.q)).map(e => e.getBoundingClientRect());
        if (cs.length) span = { l: Math.min(...cs.map(c => c.left)), r: Math.max(...cs.map(c => c.right)) };
      }
      if (!span) {
        const el = w.querySelector(`[data-demo-target="${cur.s.target}"]`) ?? w.querySelector('[data-demo-target="column"]');
        const r = el?.getBoundingClientRect();
        if (r) span = { l: r.left, r: r.right };
      }
      if (!span || !balloon) return;
      // (Julian) a step about the whole addition, with more than one answer box: a pointer under EACH answer box (the
      // last carry's box too), twice as big; the balloon at least as wide as they need
      const boxes = cur.s.target === 'column' ? [...w.querySelectorAll('[data-demo-cell]')].map(e => e.getBoundingClientRect()) : [];
      const big = boxes.length > 1;
      const mids = big ? boxes.map(c => (c.left + c.right) / 2 - wr.left).sort((a, b) => a - b) : [(span.l + span.r) / 2 - wr.left];
      const minW = big ? Math.min(wr.width, mids[mids.length - 1] - mids[0] + 64) : undefined;
      const bw = Math.max(minW ?? 0, big ? balloon.scrollWidth : balloon.offsetWidth);
      const mid = (mids[0] + mids[mids.length - 1]) / 2;
      const left = Math.max(0, Math.min(wr.width - bw, mid - bw / 2));
      // (twice as big — 28px — where there is room; boxes close together (many digits on a phone): as big as fits between
      // two of them, never under the normal 14px... unless even that doesn't fit)
      const gap = big ? Math.min(...mids.slice(1).map((x, n) => x - mids[n])) : Infinity;
      const size = big ? Math.max(8, Math.min(28, gap - 4)) : 14;
      const edge = size / 2 + 10;
      setArrow({ xs: mids.map(x => Math.max(edge, Math.min(bw - edge, x - left))), left, size, minW });
    };
    place();
    // (on a phone the balloon can fall under the frame's edge: brought into view, as little as needed)
    // (while it waits for Play the explanation is hidden: Play is what must be in view — on a phone held sideways the
    // page had scrolled to the hidden balloon, Play out of sight above)
    const bring = () => {
      if (textOn || stepMode) w.querySelector('[data-demo-balloon]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      else w.closest('[data-test-frame]')?.querySelector('[data-demo-play]')?.scrollIntoView({ block: 'center', behavior: 'smooth' });
    };
    bring();
    // (the balloon grows in — and its speaker row adds height — so measured at once it was still small: in landscape
    // its bottom stayed under the frame's edge; once more after the entrance settles)
    const later = window.setTimeout(bring, 520);
    const ro = new ResizeObserver(place);
    ro.observe(w);
    const bal = w.querySelector('[data-demo-balloon]');
    if (bal) ro.observe(bal);
    return () => { ro.disconnect(); window.clearTimeout(later); };
  // (nonce too: a step played again from the start rebuilds the frame — measured on the old one, the pointer went astray)
  }, [wrap, i, done, cur, textOn, stepMode, nonce]);
  return arrow;
}
