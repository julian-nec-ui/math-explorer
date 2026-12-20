"use client";

// (it. 494, refactor) Show me how's moving parts — the last carry coming down, a carry flying up, the lit column's
// flash, the answer's digits fitted to their boxes — moved out of TestDemo.tsx unchanged
import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { type Question } from '../model/additionModel';
import { BAND_WAIT, markColor } from '../testUi';
import type { DemoStep } from './core';

export function useDemoMotion(wrap: RefObject<HTMLDivElement | null>, i: number, done: boolean, cur: { n: number; q: Question; s: DemoStep }, nonce: number): { dropRef: RefObject<HTMLSpanElement | null>; bubbleRef: RefObject<HTMLSpanElement | null>; landed: number; setLanded: (v: number) => void } {
  // the last carry coming down (as in the test): it grows a little in its box, then flies down into its place,
  // growing to the answer's size (the box's digit is 0.66 of it)
  const dropRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = dropRef.current, w = wrap.current;
    if (!el || !w || done || !cur.s.drop) return;
    const to = w.querySelector(`[data-demo-cell="${cur.s.cells.length - 1}"]`);
    if (!to) return;
    const a = el.getBoundingClientRect(), b = to.getBoundingClientRect();
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    // (in the column's own units: a zoomed column (Fit) moves its contents in unzoomed pixels)
    const z = parseFloat((el.closest('[style*="zoom"]') as HTMLElement | null)?.style.zoom || '1') || 1;
    const anim = el.animate([
      { transform: 'translate(0, 0) scale(1)' },
      { transform: 'translate(0, 0) scale(1.4)', offset: 0.3 },
      { transform: `translate(${dx / z}px, ${dy / z}px) scale(${1 / 0.66})` },
    ], { duration: 2100, delay: 600, easing: 'cubic-bezier(.45,0,.3,1)', fill: 'forwards' });
    return () => anim.cancel();
  }, [wrap, i, done, cur, nonce]);
  // (Julian) a carry going up: a green bubble with a white 1 appears over the digit just written, grows a little,
  // settles, then flies up into the carry box over the next column and becomes its 1 (shown there once it has landed)
  const bubbleRef = useRef<HTMLSpanElement>(null);
  const [landed, setLanded] = useState(-1);
  useLayoutEffect(() => {
    const el = bubbleRef.current, w = wrap.current;
    const k = cur.s.carryUp;
    if (!el || !w || done || k === undefined) return;
    const from = w.querySelector(`[data-demo-cell="${k}"]`), to = w.querySelector(`[data-demo-carry="${k}"]`);
    if (!from || !to) { setLanded(i); return; }
    const wr = w.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const size = b.height * 1.15;
    el.style.width = el.style.height = `${size}px`;
    el.style.fontSize = `${b.height * 0.7}px`;
    el.style.left = `${a.left + a.width / 2 - wr.left - size / 2}px`;
    el.style.top = `${a.top - wr.top - size * 0.9}px`;
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top - size * 0.4);
    const end = b.height / size;
    const total = Math.min(2700, cur.s.dur - 400);
    // (Julian) it doesn't vanish and come back: in its box it sheds its green tile, its 1 turns the carry's green and
    // shrinks a little — then the box's own 1 takes over from that size and pops up to its real size (animate-carry-settle)
    const anim = el.animate([
      { opacity: 0, transform: 'translate(0, 0) scale(0.3)' },
      { opacity: 1, transform: 'translate(0, 0) scale(1.25)', offset: 0.2 },
      { opacity: 1, transform: 'translate(0, 0) scale(1)', offset: 0.36 },
      { opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(${end})`, offset: 0.84, color: '#ffffff' },
      { opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(${end * 0.72})`, color: markColor(cur.q) },
    ], { duration: total, delay: 250, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' });
    const tile = el.firstElementChild as HTMLElement | null;
    const fade = tile?.animate([{ opacity: 1 }, { opacity: 1, offset: 0.84 }, { opacity: 0 }], { duration: total, delay: 250, fill: 'forwards' });
    const step = i;
    anim.onfinish = () => setLanded(step);
    return () => { anim.onfinish = null; anim.cancel(); fade?.cancel(); };
  }, [wrap, i, done, cur, nonce]);
  // (Julian) the lit column: when it gets to a new column (it slides there in 1.1s), it flashes a little — rises, glows —
  // and settles back
  const lastBand = useRef<string>('');
  useLayoutEffect(() => {
    const w = wrap.current;
    const key = cur.s.target === 'band' && cur.s.band !== undefined ? `${cur.n}:${cur.s.band}` : '';
    const prev = lastBand.current;
    lastBand.current = key;
    if (!w || done || !key || key === prev) return;
    const el = w.querySelector<HTMLElement>('[data-demo-target="band"]');
    if (!el) return;
    const anim = el.animate([
      { transform: 'translateY(0) scale(1)', boxShadow: '0 0 0 2px rgba(34,211,238,0.6), 0 0 16px rgba(34,211,238,0.35)' },
      { transform: 'translateY(-0.12em) scale(1.04)', boxShadow: '0 0 0 3px rgba(165,243,252,0.95), 0 0 26px rgba(34,211,238,0.8)', offset: 0.4 },
      { transform: 'translateY(0) scale(1)', boxShadow: '0 0 0 2px rgba(34,211,238,0.6), 0 0 16px rgba(34,211,238,0.35)' },
    ], { duration: 1200, delay: prev ? (BAND_WAIT + 1.4) * 1000 : 200, easing: 'ease-in-out' });
    return () => anim.cancel();
  }, [wrap, i, done, cur, nonce]);
  // (the answer's digits: zoomed to their box less ~2px above and below — see demoCell)
  useLayoutEffect(() => {
    const w = wrap.current;
    if (!w || done) return;
    const fit = () => w.querySelectorAll<HTMLElement>('[data-digit]').forEach(el => {
      const cell = el.closest<HTMLElement>('[data-demo-cell]'), tile = el.parentElement;
      if (!cell || !tile) return;
      const fs = parseFloat(getComputedStyle(tile).fontSize);
      // (~2px above and below, then 1.5px more in all — it. 214, Julian: ~0.75px more on each side)
      // (on a green tile — corrected / found right — 0.5px more above and below, it. 221)
      const gap = 2 * parseFloat(getComputedStyle(document.documentElement).fontSize) * 0.09 + 1.5 + (el.dataset.digit === 'ok' ? 1 : 0);
      el.style.zoom = String(Math.max(0.3, (cell.clientHeight - gap) / (0.753 * fs)));
    });
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(w);
    return () => ro.disconnect();
  });
  return { dropRef, bubbleRef, landed, setLanded };
}
