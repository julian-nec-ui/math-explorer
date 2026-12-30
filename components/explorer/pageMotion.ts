"use client";

// (it. 494, refactor) three of the page's own motions, moved out of MathExplorer.tsx unchanged
import { DESK_QUERY } from '../math/media';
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
      // (it. 1158) a test with Stop test up in the header: no further than its row
      const stop = document.querySelector('[data-stop-test]')?.getBoundingClientRect(), y = f.getBoundingClientRect().top, top = (stop ? Math.min(stop.top, y) : y) + window.scrollY - 6;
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

/** (it. 1187) a long multiplication (4 × 4 digits) is written further left than its numbers: how far its board slides right so that all of it stays in the
 *  board's area (px, wherever it is now) */
const boardReach = (view: HTMLElement): { board: HTMLElement; need: number; scale: number } | null => {
  const board = view.querySelector<HTMLElement>('[data-op-board]'), will = board?.querySelector('[data-will]'); if (!board || !will) return null;
  const scale = board.offsetWidth ? board.getBoundingClientRect().width / board.offsetWidth : 1, now = (parseFloat(getComputedStyle(board).translate) || 0) * scale, need = Math.max(0, Math.ceil(view.getBoundingClientRect().left + 6 - (will.getBoundingClientRect().left - now)));
  return { board, need, scale };
};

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
    const home = viewRef.current?.querySelector<HTMLElement>('[data-op-board]');
    if (!x.boardRun || framed) { setNudge(0); if (home?.style.translate) home.style.translate = '0 0'; return; }
    const check = (first = false) => {
      const view = viewRef.current, colEl = document.querySelector('[data-controls]');
      if (!view || !colEl) return;
      // (it. 1073: the keys in rows over the board: nothing beside it to keep clear of; it. 1187: but the area's own edge, which cut 62,632,415 to ,632,415)
      if (colEl.hasAttribute('data-rows')) {
        if (!window.matchMedia(`${DESK_QUERY}, (orientation: landscape)`).matches) return; // (a phone held upright draws it smaller instead)
        const r = boardReach(view), to = r?.need ? `${(r.need / r.scale).toFixed(1)}px 0` : ''; if (!r || !to || r.board.style.translate === to) return;
        r.board.style.transition = `translate ${SLIDE_MS}ms cubic-bezier(0.45, 0, 0.25, 1)`; r.board.style.translate = to; if (first) explainHold(SLIDE_MS + 500); return;
      }
      if (!window.matchMedia('(min-width: 48rem)').matches) return;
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

// (it. 1142, Julian: "the window with the cylinder comes to the side, animated, the picture a little smaller, all in one flow") a phone held
// sideways, a subject with the teacher's wand: Explain to Me narrows its window at the left — the voice's box takes the right —, and its end
// widens it again. It was a jump. The new layout is there at once (and settles in the next frames); what is seen goes over to it: a copy of the
// empty window, its edge gliding; the picture, from its old place and size; the row above with the window's middle; the keys from the side
const SIDEWAYS = '(orientation: landscape) and (max-height: 37.49rem), (orientation: landscape) and (max-width: 47.99rem)';
const GLIDE_MS = 1000;
interface Stood { w: number; x: number; y: number; h: number; side: number | null }
const card = (v: HTMLElement | null) => v?.querySelector<HTMLElement>('[data-say-wand] [data-vo-board]') ?? null;
const stands = (v: HTMLElement | null): Stood | null => {
  const c = card(v), f = c?.querySelector<HTMLElement>('[data-wand-zone="figure"]');
  if (!c || !f || !window.matchMedia(SIDEWAYS).matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  const r = c.getBoundingClientRect(), q = f.getBoundingClientRect(), s = c.querySelector('[data-vo-side]')?.getBoundingClientRect();
  return { w: r.width, x: q.left + q.width / 2 - r.left, y: q.top + q.height / 2 - r.top, h: q.height, side: s ? s.left - r.left : null };
};
export function useSideGlide(viewRef: RefObject<HTMLDivElement | null>, aside: boolean): void {
  // (looked at while the old layout is still on the page)
  const was = useRef<{ aside: boolean; from: Stood | null }>({ aside, from: null });
  if (was.current.aside !== aside) was.current = { aside, from: stands(viewRef.current) };
  useLayoutEffect(() => {
    const from = was.current.from, c = card(viewRef.current), f = c?.querySelector<HTMLElement>('[data-wand-zone="figure"]');
    was.current.from = null;
    if (!from || !c || !f) return;
    const ghost = document.createElement('div'), look = getComputedStyle(c);
    ghost.setAttribute('aria-hidden', 'true');
    ghost.style.cssText = `position:absolute;left:-1px;top:-1px;z-index:-1;height:calc(100% + 2px);width:${from.w}px;pointer-events:none;border-radius:${look.borderRadius};border:${look.border};background:${look.background};box-shadow:${look.boxShadow}`;
    // (what stands round the picture, level by level up to the window)
    const above: HTMLElement[] = [], beside: HTMLElement[] = [], cuts: HTMLElement[] = [];
    for (let e: HTMLElement = f; e !== c && e.parentElement; e = e.parentElement) { if (e.style.overflowX === 'clip') cuts.push(e); for (const s of e.parentElement.children) if (s !== e && s instanceof HTMLElement && s !== ghost && getComputedStyle(s).position !== 'absolute') (s.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING ? above : beside).push(s); }
    cuts.forEach(e => { e.style.overflowX = 'visible'; });
    const bare = { background: 'transparent', borderColor: 'transparent', boxShadow: 'none', position: 'relative', isolation: 'isolate' };
    Object.assign(c.style, bare);
    c.append(ghost);
    const t0 = performance.now();
    let raf = 0, tx = 0, ty = 0, sx = 0;
    const clear = () => {
      cancelAnimationFrame(raf); ghost.remove();
      Object.keys(bare).forEach(k => { c.style[k as 'position'] = ''; });
      f.style.translate = f.style.scale = '';
      cuts.forEach(e => { e.style.overflowX = 'clip'; });
      [...above, ...beside].forEach(e => { e.style.translate = e.style.opacity = ''; });
    };
    const step = () => {
      const all = (performance.now() - t0) / GLIDE_MS, x = Math.min(1, all);
      if (all >= (aside ? 1 : 1.2) || !c.isConnected) { clear(); return; }
      const k = x * x * (3 - 2 * x), W = c.offsetWidth;
      const r = c.getBoundingClientRect(), q = f.getBoundingClientRect();
      ghost.style.width = `${from.w + (W - from.w) * k}px`;
      const s = (from.h / (f.offsetHeight || from.h)) * (1 - k) + k, nx = (from.x - (q.left + q.width / 2 - tx - r.left)) * (1 - k), ny = (from.y - (q.top + q.height / 2 - ty - r.top)) * (1 - k);
      tx = nx; ty = ny;
      f.style.translate = `${tx}px ${ty}px`; f.style.scale = `${s}`;
      above.forEach(e => { e.style.translate = `${((from.w - W) / 2) * (1 - k)}px 0`; });
      // (narrowing: from where it stood; widening: it comes when the window has room for it)
      beside.forEach(e => {
        if (aside && from.side !== null && e.hasAttribute('data-vo-side')) { sx = (from.side - (e.getBoundingClientRect().left - sx - r.left)) * (1 - k); e.style.translate = `${sx}px 0`; }
        else { const a = aside ? 0.3 : 0.72, z = aside ? 1 : 1.2; e.style.opacity = `${Math.max(0, Math.min(1, (all - a) / (z - a)))}`; }
      });
      raf = requestAnimationFrame(step);
    };
    step();
    return clear;
  }, [aside, viewRef]);
}
