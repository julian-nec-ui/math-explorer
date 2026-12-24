"use client";

// (it. 494, refactor) three of the page's own motions, moved out of MathExplorer.tsx unchanged
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { explainHold } from '../math/explain';

// (a phone held sideways) the page glides down to the frame when a lesson part or a test opens
export function useFrameScroll(lessonsOn: boolean, lsOpen: number | null, lsPart: string, testing: boolean, frameRun: boolean): void {
  const ls = { open: lsOpen, part: lsPart };
  // (it. 496, Julian) a phone held sideways: the screen is too low for the title, the tabs AND the frame — when a lesson
  // or a test opens, the page glides down to the frame's top (the title and the tabs scroll out; back up by scrolling)
  useEffect(() => {
    if (!(lessonsOn && ls.open !== null) && !(testing && frameRun)) return;
    if (!window.matchMedia('(max-height: 37.49rem)').matches) return;
    const id = window.setTimeout(() => {
      const f = document.querySelector<HTMLElement>('[data-test-frame]');
      if (!f) return;
      const top = f.getBoundingClientRect().top + window.scrollY - 6;
      if (Math.abs(top - window.scrollY) > 4) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }, 450);
    return () => window.clearTimeout(id);
  }, [lessonsOn, ls.open, ls.part, testing, frameRun]);
}

// Explain to Me's band gliding between the controls column and the title's row, its buttons coming in, the first
// balloon coming the same way
export function useBandGlide(isAnimating: boolean, framed: boolean, bandInline: boolean): void {
  // (it. 477, Julian) when an explanation starts or ends, Explain to Me's band moves between the controls column and the
  // title's row (Pause / « / » / Stop fit there): it glides over instead of jumping, and its buttons come in one by one
  const bandWas = useRef<{ inline: boolean; r: { left: number; top: number } | null; at: number }>({ inline: bandInline, r: null, at: 0 });
  useEffect(() => { bandWas.current.at = performance.now(); }, [isAnimating]);
  // (it. 482, Julian) while the band glides at the start of an explanation, its first balloon comes the same way (PageStyles:
  // html[data-explain-start])
  useLayoutEffect(() => {
    if (!isAnimating || framed) return;
    const h = document.documentElement;
    h.dataset.explainStart = '';
    // (when the flag goes, the balloon already there must not start its usual pop-in again: its animation is ended)
    const end = () => { document.querySelectorAll<HTMLElement>('.animate-say-in').forEach(e => { e.style.animation = 'none'; }); delete h.dataset.explainStart; };
    const t = window.setTimeout(end, 1600);
    return () => { window.clearTimeout(t); if ('explainStart' in h.dataset) end(); };
  }, [isAnimating, framed]);
  useLayoutEffect(() => {
    const el = document.querySelector<HTMLElement>(bandInline ? '[data-band-head]' : '[data-band-col]');
    // (its place in the layout: the transform of a glide still running taken off)
    let r: { left: number; top: number } | null = null;
    if (el) { const b = el.getBoundingClientRect(), m = new DOMMatrix(getComputedStyle(el).transform); r = { left: b.left - m.e, top: b.top - m.f }; }
    const w = bandWas.current, from = w.r, moved = w.inline !== bandInline;
    w.inline = bandInline;
    w.r = r;
    if (!el || !r || !from || !moved || framed || performance.now() - w.at > 1500) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // (held where it was for a frame, then glides from there: the header's row may still settle in the next frame)
    el.style.transform = `translate(${from.left - r.left}px, ${from.top - r.top}px)`;
    window.requestAnimationFrame(() => {
      el.style.transform = '';
      const b = el.getBoundingClientRect();
      w.r = { left: b.left, top: b.top };
      el.animate([{ transform: `translate(${from.left - b.left}px, ${from.top - b.top}px)` }, { transform: 'none' }], { duration: 900, easing: 'cubic-bezier(0.65, 0, 0.35, 1)' });
    });
    el.querySelectorAll('button').forEach((b, i) => b.animate([{ opacity: 0, transform: 'translateY(-0.4rem) scale(0.85)' }, { opacity: 1, transform: 'none' }], { duration: 450, delay: 550 + i * 140, easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)', fill: 'backwards' }));
  });
}

// the board sliding right, out of the controls column's way, while an explanation runs (`slideMs`: how long it slides)
export function useBoardNudge(viewRef: RefObject<HTMLDivElement | null>, boardRun: boolean, framed: boolean, slideMs: number): number {
  const x = { boardRun };
  const SLIDE_MS = slideMs;
  // (Julian, it. 254) the board never runs into the controls column: when an explanation starts (and while it runs),
  // if anything it draws — or will draw (data-will) — would reach over the column at the same height, the board area
  // slides right just enough (+6px), animated. Nothing moves while digits are added or the drums are turned; back
  // to its place when the board is cleared
  const [nudge, setNudge] = useState(0);
  const nudgeRef = useRef(0);
  nudgeRef.current = nudge;
  useEffect(() => {
    if (!x.boardRun || framed) { setNudge(0); return; }
    const check = (first = false) => {
      const view = viewRef.current, colEl = document.querySelector('[data-controls]');
      // (it. 1073: the keys in rows over the board: nothing beside it to keep clear of)
      if (!view || !colEl || colEl.hasAttribute('data-rows') || !window.matchMedia('(min-width: 48rem)').matches) return;
      const c = colEl.getBoundingClientRect();
      // (where the slide is now — mid-transition too — so a move under way isn't counted twice)
      const now = parseFloat(getComputedStyle(view).translate) || 0;
      let need = 0;
      view.querySelectorAll('[data-opline], [data-fit], [data-will], .h-1.rounded-full').forEach(e => {
        if (e.closest('[data-drum]') || e.closest('[data-drumbox]') || e.closest('[data-tag]') || e.querySelector('[data-tag]')) return;
        const r = e.getBoundingClientRect();
        if (!r.width && !r.height) return;
        if (r.top < c.bottom && r.bottom > c.top) need = Math.max(need, c.right + 6 - (r.left - now));
      });
      if (need > nudgeRef.current + 0.5) {
        setNudge(Math.ceil(need));
        // (it. 255) at the start: the first balloon and the first step wait until the board has slid into place
        if (first) explainHold(SLIDE_MS + 500);
      }
    };
    check(true);
    const t = window.setInterval(() => check(), 200);
    return () => window.clearInterval(t);
  }, [x.boardRun, framed, viewRef, SLIDE_MS]);
  return nudge;
}
