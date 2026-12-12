"use client";

// (it. 516) The tabs' "snake" — moved out of explorer/OperationTabs.tsx unchanged, so the start page's tabs (Home, What
// we do, …) look and move exactly like the operation tabs:
//  - one thin grey line runs down the left edge of the first tab, along its bottom, up between the first two, along the
//    top of the second, down again… (rounded turns); every tab is closed on its open side too, except the chosen one;
//  - the chosen tab's stretch of the line (a U around it) is drawn in its colour;
//  - another tab chosen: to a neighbour the tint SLIDES over (from the old colour to the new one), further away it rises
//    out of the background in place; the coloured U fades in when it has arrived.
// The tabs are found in the nav by `selector` (in their order); `active` is the chosen one's index (-1: none)
import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type RefObject } from 'react';

// An SVG path through `pts` with rounded corners: radius r, or r(corner) per corner, smaller where a segment is short
export const roundedPath = (pts: [number, number][], r: number | ((corner: [number, number]) => number)): string => {
  if (pts.length < 2) return '';
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [px, py] = pts[i - 1], [x, y] = pts[i], [nx, ny] = pts[i + 1];
    const lin = Math.hypot(x - px, y - py), lout = Math.hypot(nx - x, ny - y);
    const k = Math.min(typeof r === 'number' ? r : r(pts[i]), lin / 2, lout / 2);
    const ax = x - ((x - px) / lin) * k, ay = y - ((y - py) / lin) * k;
    const bx = x + ((nx - x) / lout) * k, by = y + ((ny - y) / lout) * k;
    d += ` L${ax} ${ay} Q${x} ${y} ${bx} ${by}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return `${d} L${lx} ${ly}`;
};

export type Snake = { base: string; close: string; active: string; w: number; h: number };

// The chosen tab's tint: darker towards the middle, its colour towards the edges (a = middle %, b = edge %)
export const tabTint = (c: string, a = 10, b = 18): string =>
  `radial-gradient(ellipse 75% 90% at 50% 50%, rgba(0,0,0,0.38) 0%, color-mix(in srgb, ${c} ${a}%, transparent) 70%, color-mix(in srgb, ${c} ${b}%, transparent) 100%)`;
// …its inner shadow (pushed in a little, like a radio's band key)
export const TAB_INSET = 'inset 0 2px 5px rgba(0,0,0,0.6), inset 1px 0 2px rgba(0,0,0,0.35), inset -1px 0 2px rgba(0,0,0,0.35), inset 0 -1px 0 rgba(255,255,255,0.07)';
// …and its fade towards its open side (the top of the 1st, 3rd, 5th tab, the bottom of the 2nd, 4th)
export const tabMask = (i: number): string => `linear-gradient(${i % 2 === 0 ? 'to top' : 'to bottom'}, #000 35%, transparent 100%)`;

// The line, measured on the tabs (again when they change size)
// (it. 663) `count`: how many tabs there are (the explorer's tabs of a grade: they change), so it is measured anew
export function useSnake(navRef: RefObject<HTMLElement | null>, selector: string, active: number, count = 0): Snake | null {
  const [snake, setSnake] = useState<Snake | null>(null);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const box = nav.getBoundingClientRect();
      const tabs = Array.from(nav.querySelectorAll<HTMLElement>(selector)).map(b => b.getBoundingClientRect());
      // (it. 663) a single tab (a grade with one topic): its line too, with a gap of 4px around it
      if (tabs.length < 1) { setSnake(null); return; }
      const half = 0.75; // half the stroke, so the whole line stays visible
      const top = Math.min(...tabs.map(t => t.top)) - box.top + half;
      const bottom = Math.max(...tabs.map(t => t.bottom)) - box.top - half;
      // The verticals sit in the middle of the gaps between tabs; the two outer ones keep the same distance from the
      // first and last tab (half a gap), so the first and last tabs look like the ones in between
      const gap = tabs.length > 1 ? tabs[1].left - tabs[0].right : 4;
      const xs = [tabs[0].left - box.left - gap / 2];
      for (let i = 0; i < tabs.length - 1; i++) xs.push((tabs[i].right + tabs[i + 1].left) / 2 - box.left);
      xs.push(tabs[tabs.length - 1].right - box.left + gap / 2);
      // Tab i runs along the bottom when i is even, along the top when it's odd
      const edge = (i: number) => (i % 2 === 0 ? bottom : top);
      const other = (i: number) => (i % 2 === 0 ? top : bottom);
      const pts: [number, number][] = [[xs[0], other(0)]];
      tabs.forEach((_, i) => { pts.push([xs[i], edge(i)], [xs[i + 1], edge(i)]); });
      pts.push([xs[tabs.length], other(tabs.length - 1)]);
      // Every turn has the same, small radius, so each S between two tabs is symmetric
      const radius = 7;
      // The chosen tab's stretch: its two sides and its edge, plus the start of each turn onto the neighbouring tabs,
      // as far as the end of each curve (one radius), so its coloured ends follow the grey line and are the same on
      // both sides (the line's two ends stay straight)
      const a = active;
      let act = '';
      if (a >= 0 && a < tabs.length) {
        const last = tabs.length - 1;
        const seg: [number, number][] = [];
        if (a > 0) seg.push([xs[a] - radius, other(a)]);
        seg.push([xs[a], other(a)], [xs[a], edge(a)], [xs[a + 1], edge(a)], [xs[a + 1], other(a)]);
        if (a < last) seg.push([xs[a + 1] + radius, other(a)]);
        act = roundedPath(seg, radius);
      }
      // The line closes every tab on the side the snake leaves open, with the same rounded turns, except the chosen
      // tab: its open side has no line at all, only its coloured U
      const close = tabs.map((_, i) => i === a ? '' : roundedPath([[xs[i], edge(i)], [xs[i], other(i)], [xs[i + 1], other(i)], [xs[i + 1], edge(i)]], radius)).join(' ');
      setSnake({ base: roundedPath(pts, radius), close, active: act, w: box.width, h: box.height });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    nav.querySelectorAll(selector).forEach(b => ro.observe(b));
    measure();
    return () => ro.disconnect();
  }, [active, navRef, selector, count]);
  return snake;
}

// The move from the tab chosen before to the new one (see the top); `colorOf(i)`: tab i's colour; the new tab's tint is
// the element marked data-tab-tint inside it
// (it. 608) `plain` — the start site's tabs —: no tint sliding and no tint behind the chosen tab; only its U fades in
export function useTabSlide(navRef: RefObject<HTMLElement | null>, selector: string, active: number, colorOf: (i: number) => string, plain = false) {
  const prev = useRef(active);
  const slideRef = useRef<HTMLSpanElement>(null);
  const uRef = useRef<SVGPathElement>(null);
  const colorRef = useRef(colorOf);
  colorRef.current = colorOf;
  useLayoutEffect(() => {
    const i = prev.current, j = active;
    prev.current = active;
    const nav = navRef.current;
    if (i === j || i < 0 || j < 0 || !nav || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const MS0 = 560;
    if (plain) {
      // (it. 610) the start site: its own move (tabSnake.ts) is running or has run — nothing to add
      if (nav.dataset.snaking !== undefined || nav.dataset.snaked !== undefined) { delete nav.dataset.snaked; return; }
      const u0 = uRef.current;
      const a0 = u0?.animate([{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: MS0, easing: 'ease-out' });
      return () => a0?.cancel();
    }
    const tabs = Array.from(nav.querySelectorAll<HTMLElement>(selector));
    const ob = tabs[i], nb = tabs[j];
    const tint = nb?.querySelector<HTMLElement>('[data-tab-tint]');
    if (!ob || !nb || !tint) return;
    const MS = 560, EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
    const anims: Animation[] = [];
    const tintBg = (c: string) => tabTint(c, 12, 22);
    const slide = slideRef.current;
    if (Math.abs(i - j) === 1 && slide) {
      const n = nav.getBoundingClientRect(), a = ob.getBoundingClientRect(), b = nb.getBoundingClientRect();
      const box = (r: DOMRect) => ({ left: `${r.left - n.left}px`, top: `${r.top - n.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      const c0 = colorRef.current(i), c1 = colorRef.current(j);
      anims.push(slide.animate([{ ...box(a), background: tintBg(c0), opacity: 1 }, { ...box(b), background: tintBg(c1), opacity: 1 }], { duration: MS, easing: EASE, fill: 'none' }));
      anims.push(tint.animate([{ opacity: 0 }, { opacity: 0, offset: 0.85 }, { opacity: 1 }], { duration: MS + 120 }));
    } else {
      anims.push(tint.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)' }], { duration: MS, easing: 'cubic-bezier(0.34, 1.35, 0.5, 1)' }));
    }
    // (the U: measured anew after the change — faded in once the tint is there)
    const u = uRef.current;
    if (u) anims.push(u.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: MS + 240 }));
    return () => anims.forEach(x => x.cancel());
  }, [active, navRef, selector, plain]);
  return { slideRef, uRef };
}

// The tint that slides between two neighbouring tabs (shown only while it slides) and the line over the tabs
export function SnakeLines({ snake, color, slideRef, uRef, bare = false }: { snake: Snake | null; color: string; slideRef: RefObject<HTMLSpanElement | null>; uRef: RefObject<SVGPathElement | null>; bare?: boolean }): ReactElement {
  return (
    <>
      {!bare && <span ref={slideRef} aria-hidden="true" className="pointer-events-none absolute rounded-md opacity-0" style={{ boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.6), inset 1px 0 2px rgba(0,0,0,0.35), inset -1px 0 2px rgba(0,0,0,0.35)' }} />}
      {snake && (
        <svg className="pointer-events-none absolute inset-0 overflow-visible" width={snake.w} height={snake.h} aria-hidden="true">
          {/* The grey line: thin and close to the panel's background (#15161e), discreet but visible */}
          {/* (it. 607, Julian) `bare` — the start site's tabs —: no grey line, only the chosen tab's coloured U (it. 608: and no
              sliding tint box above) */}
          {!bare && <path d={snake.base} fill="none" stroke="#353641" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" />}
          {!bare && <path d={snake.close} fill="none" stroke="#353641" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" />}
          <path ref={uRef} data-u d={snake.active} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="drop-shadow-[0_0_4px_rgba(255,255,255,0.25)]" />
        </svg>
      )}
    </>
  );
}
