"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode, type RefObject } from 'react';
import type { MathOp } from '../math/shared';
import { OPERATIONS } from '../operations/registry';

// An SVG path through `pts` with rounded corners: radius r, or r(corner) per corner, smaller where a segment is short
const roundedPath = (pts: [number, number][], r: number | ((corner: [number, number]) => number)): string => {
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

// Operation tabs: six equal columns below lg (it. 367: Probability, the sixth) (only the name, as on a tablet or desktop: no symbol on a phone, it saves room), one row on the right from lg up.
// The snake line (see `snake` above) is drawn over them, in an SVG the size of the tab row
// `hidden`: testing mode (Julian): not shown, but its room (and its width, which the steps window's lines up with) stays
export function OperationTabs({ navRef, activeOp: realOp, color, isAnimating, bandInline, onSelect, hidden = false, dim = false, askWhileBusy = false, none: noneProp = false, lead }: { navRef: RefObject<HTMLElement | null>; activeOp: MathOp; color: string; isAnimating: boolean; bandInline: boolean; onSelect: (op: MathOp) => void; hidden?: boolean; dim?: boolean; askWhileBusy?: boolean; none?: boolean; lead?: ReactNode }): ReactElement {
  // (it. 456, Julian) the tour, telling about the tabs: the one the hand is on lit as if chosen — its stretch of the
  // line, its tint, its name in its colour, sliding from tab to tab — the page itself stays as it is ('mx-tour-tab')
  const [peek, setPeek] = useState<MathOp | null>(null);
  useEffect(() => {
    const on = (e: Event) => setPeek((e as CustomEvent<{ op: MathOp | null }>).detail?.op ?? null);
    window.addEventListener('mx-tour-tab', on);
    return () => window.removeEventListener('mx-tour-tab', on);
  }, []);
  const activeOp = peek ?? realOp;
  // (the general tour shows no tab chosen — but the one it tells about)
  const none = noneProp && !peek;
  // Operation tabs as a "snake": one line that runs down the left edge of the first tab, along its bottom, up between
  // the first two tabs, along the top of the second, down again, along the bottom of the third, and so on, ending with
  // the right edge of the last tab. The active tab's stretch of the line (a U around it) is drawn in its colour.
  const [snake, setSnake] = useState<{ base: string; close: string; active: string; w: number; h: number } | null>(null);
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const measure = () => {
      const box = nav.getBoundingClientRect();
      const tabs = Array.from(nav.querySelectorAll<HTMLButtonElement>('button[data-op]')).map(b => b.getBoundingClientRect());
      if (tabs.length < 2) { setSnake(null); return; }
      const half = 0.75; // half the stroke, so the whole line stays visible
      const top = Math.min(...tabs.map(t => t.top)) - box.top + half;
      const bottom = Math.max(...tabs.map(t => t.bottom)) - box.top - half;
      // The verticals sit in the middle of the gaps between tabs; the two outer ones keep the same distance from the
      // first and last tab (half a gap), so Addition and Fractions look like the tabs in between
      const gap = tabs[1].left - tabs[0].right;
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
      // The active tab's stretch: its two sides and its edge, plus the start of each turn onto the neighbouring tabs,
      // as far as the end of each curve (one radius), so its coloured ends follow the grey line and are the same on
      // both sides (the line's two ends stay straight)
      // (it. 400, Take a Tour: no tab chosen — every tab framed alike)
      const a = none ? -1 : OPERATIONS.findIndex(o => o.id === activeOp);
      let active = '';
      if (a >= 0) {
        const last = tabs.length - 1;
        const seg: [number, number][] = [];
        if (a > 0) seg.push([xs[a] - radius, other(a)]);
        seg.push([xs[a], other(a)], [xs[a], edge(a)], [xs[a + 1], edge(a)], [xs[a + 1], other(a)]);
        if (a < last) seg.push([xs[a + 1] + radius, other(a)]);
        active = roundedPath(seg, radius);
      }
      // The line closes every tab: on the side the snake leaves open (the top of tabs 1, 3, 5, the bottom of 2, 4),
      // with the same rounded turns, so each junction between tabs has a curve on both sides and every tab is framed
      // (Julian, it. 272) except the active tab: its open side has no line at all, only its coloured U
      const close = tabs.map((_, i) => i === a ? '' : roundedPath([[xs[i], edge(i)], [xs[i], other(i)], [xs[i + 1], other(i)], [xs[i + 1], edge(i)]], radius)).join(' ');
      setSnake({ base: roundedPath(pts, radius), close, active, w: box.width, h: box.height });
    };
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    nav.querySelectorAll('button[data-op]').forEach(b => ro.observe(b));
    measure();
    return () => ro.disconnect();
  }, [activeOp, navRef, none]);

  // (Julian, it. 317) another tab chosen: the lit look moves there. To a tab next to it it SLIDES over (its tint going
  // from the old operation's colour to the new one's), then the tab settles; further away it rises out of the
  // background in place (grows a little and fades in). The coloured U of the line fades in when it has arrived
  const prevOp = useRef(activeOp);
  const slideRef = useRef<HTMLSpanElement>(null);
  const uRef = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    const from = prevOp.current;
    prevOp.current = activeOp;
    const nav = navRef.current;
    if (from === activeOp || !nav || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const i = OPERATIONS.findIndex(o => o.id === from), j = OPERATIONS.findIndex(o => o.id === activeOp);
    const ob = nav.querySelector<HTMLElement>(`button[data-op="${from}"]`), nb = nav.querySelector<HTMLElement>(`button[data-op="${activeOp}"]`);
    const tint = nb?.querySelector<HTMLElement>('[data-tab-tint]');
    if (!ob || !nb || !tint) return;
    const MS = 560, EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
    const anims: Animation[] = [];
    const tintBg = (c: string) => `radial-gradient(ellipse 75% 90% at 50% 50%, rgba(0,0,0,0.38) 0%, color-mix(in srgb, ${c} 12%, transparent) 70%, color-mix(in srgb, ${c} 22%, transparent) 100%)`;
    const slide = slideRef.current;
    if (Math.abs(i - j) === 1 && slide) {
      const n = nav.getBoundingClientRect(), a = ob.getBoundingClientRect(), b = nb.getBoundingClientRect();
      const box = (r: DOMRect) => ({ left: `${r.left - n.left}px`, top: `${r.top - n.top}px`, width: `${r.width}px`, height: `${r.height}px` });
      const c0 = OPERATIONS[i].color, c1 = OPERATIONS[j].color;
      anims.push(slide.animate([{ ...box(a), background: tintBg(c0), opacity: 1 }, { ...box(b), background: tintBg(c1), opacity: 1 }], { duration: MS, easing: EASE, fill: 'none' }));
      anims.push(tint.animate([{ opacity: 0 }, { opacity: 0, offset: 0.85 }, { opacity: 1 }], { duration: MS + 120 }));
    } else {
      anims.push(tint.animate([{ opacity: 0, transform: 'scale(0.72)' }, { opacity: 1, transform: 'scale(1)' }], { duration: MS, easing: 'cubic-bezier(0.34, 1.35, 0.5, 1)' }));
    }
    // (the U: measured anew after the change — faded in once the tint is there)
    const u = uRef.current;
    if (u) anims.push(u.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: MS + 240 }));
    return () => anims.forEach(x => x.cancel());
  }, [activeOp, navRef]);

  return (
    <nav ref={navRef} data-enter aria-hidden={hidden || undefined} inert={hidden} className={`${hidden ? 'invisible max-md:hidden' : ''} ${dim ? 'opacity-45 hover:opacity-100 focus-within:opacity-100' : ''} transition-opacity duration-300 relative order-2 ${bandInline ? 'lg:order-3' : ''} w-full lg:w-auto land:w-auto! px-0.5 grid grid-cols-6 gap-1 lg:flex lg:justify-end`} aria-label="Operations">
      {/* the tint that slides between two neighbouring tabs (shown only while it slides) */}
      <span ref={slideRef} aria-hidden="true" className="pointer-events-none absolute rounded-md opacity-0" style={{ boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.6), inset 1px 0 2px rgba(0,0,0,0.35), inset -1px 0 2px rgba(0,0,0,0.35)' }} />
      {snake && (
        <svg className="pointer-events-none absolute inset-0 overflow-visible" width={snake.w} height={snake.h} aria-hidden="true">
          {/* The grey line: thin and close to the panel's background (#15161e), discreet but visible */}
          <path d={snake.base} fill="none" stroke="#353641" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" />
          <path d={snake.close} fill="none" stroke="#353641" strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" />
          <path ref={uRef} d={snake.active} fill="none" stroke={OPERATIONS.find(o => o.id === activeOp)?.tabEdge ?? color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" className="drop-shadow-[0_0_4px_rgba(255,255,255,0.25)]" />
        </svg>
      )}
      {/* (it. 414, Julian: "aliniată către o bază") on a desktop, Take a Tour stands just before the tabs, its bottom on
          their bottom edge; the room for it is kept on their left (lg:ml), and counted when the header measures them */}
      {lead && <span data-tour-lead className="hidden lg:flex land:flex invisible absolute right-full bottom-0 mr-3 w-max">{lead}</span>}
      {OPERATIONS.map(op => {
        const active = !none && activeOp === op.id;
        return (
          <button
            key={op.id}
            data-op={op.id}
            type="button"
            // (Julian, it. 304) during an explanation the other tabs stay on: a click asks first (MathExplorer)
            disabled={isAnimating && (!askWhileBusy || active)}
            onClick={() => onSelect(op.id)}
            aria-pressed={active}
            className={`relative min-w-0 flex flex-row items-center justify-center gap-0.5 sm:gap-1 px-0 sm:px-2.5 lg:px-2 rounded-md text-[10.5px] sm:text-[11px] land:text-[13px] font-semibold cursor-pointer transition-all duration-300 hover:brightness-125 disabled:opacity-50 disabled:hover:brightness-100 py-1.5 ${active ? 'font-bold translate-y-[0.045rem]' : 'bg-transparent text-zinc-400 hover:text-zinc-200'}`}
            // The active tab is shown by its stretch of the line and its name, both in its colour — and (Julian) pushed in
            // a little, like a radio's band key: 1px lower, a shadow inside along its top and sides, a faint tint of its
            // colour, darker towards the middle
            style={active ? { color: op.color } : undefined}
          >
            {/* (Julian, it. 273) its tint and inner shadow fade out towards its open side (the side with no line: the top of
                the 1st, 3rd, 5th tab, the bottom of the 2nd, 4th) into the page's background, so no edge shows there */}
            {active && (
              <span data-tab-tint aria-hidden="true" className="absolute inset-0 rounded-[inherit] pointer-events-none"
                style={{
                  background: `radial-gradient(ellipse 75% 90% at 50% 50%, rgba(0,0,0,0.38) 0%, color-mix(in srgb, ${op.color} 10%, transparent) 70%, color-mix(in srgb, ${op.color} 18%, transparent) 100%)`,
                  boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.6), inset 1px 0 2px rgba(0,0,0,0.35), inset -1px 0 2px rgba(0,0,0,0.35), inset 0 -1px 0 rgba(255,255,255,0.07)',
                  maskImage: `linear-gradient(${OPERATIONS.indexOf(op) % 2 === 0 ? 'to top' : 'to bottom'}, #000 35%, transparent 100%)`,
                }} />
            )}
            <span className="relative max-w-full truncate">{op.label}</span>
            {!op.board && <span className="relative hidden sm:inline text-[8px] font-bold uppercase tracking-wider px-1 py-px rounded bg-zinc-800 text-zinc-500 border border-zinc-700">Soon</span>}
          </button>
        );
      })}
    </nav>
  );
}
