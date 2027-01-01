"use client";

import { LOW_QUERY } from '../math/media';
import { useCallback, useLayoutEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { Way } from './modeWay';

// Testing mode (Julian): the board area shows the test instead of the numbers. For now an empty window with its name;
// the test itself comes next. `children`: the explanation window, inside the frame (see StepsWindow `inFrame`): on the
// right beside the board (desk + lg, the same query as the steps window's), at the bottom otherwise.
//
// Where the frame sits (Julian):
// - from md up (the controls column on the left): it fills the panel — 3px from the panel's top, right and bottom
//   edges (inside its border), its left edge 7px left of the board area's content (10px + 5px further left than the
//   old 8px margin), or further right if the widest title needs it (see `labels`). Drawn in the panel (portal, absolute; the board area scrolls and would cut it), its left edge
//   measured from the board area;
// - phone (narrower than md, the controls above): it fills the board area, 3px from its top, right and bottom, 2px
//   left of it (the area's left padding is only 2px, more would be cut)
const WIDE = '(min-width: 48rem)';
// (it. 1233) Lessons: every phone held sideways, the small ones too (`low`)
const WIDE_LESSONS = `${WIDE}, ${LOW_QUERY}`;
const GAP = 0.1875; // rem: 3px nominal
const LEFT_OUT = 0.4375; // rem: 7px nominal

// `labels`: every operation's name; the frame's left edge clears the widest of them as a title (MULTIPLICATION) by
// TITLE_GAP, so it sits at the same place for every operation and never covers the name (Julian)
const TITLE_GAP = 1.25; // rem: 20px nominal
// (Julian) the frame 25px + 30px further left than before, from md up (on a phone it already fills the board area's
// width); it stops TITLE_GAP short of the operation's own title (a long one, MULTIPLICATION, keeps it more to the right)
const MORE_LEFT = 55 / 22; // rem: 55px at Julian's 22px root

// `content`: the test itself (addition, Julian); without it the frame only says the test will appear there
// `cover` (a test under way, Julian): on a phone (upright or sideways — with the keyboard open an upright phone is
// wider than tall) the frame covers the whole panel (3px in), over the title and
// the controls, so the question, the answer box, Check / Finish test, the progress and the steps strip all fit above the
// keyboard. The same element, only `fixed` (the panel's backdrop filter makes it the frame's containing block), so the
// frame isn't mounted again and its entrance animation doesn't play again
const WIDER = 1.25;
const IN: Record<Way, string> = { grow: 'animate-test-in', r: 'animate-test-from-right', l: 'animate-test-from-left', t: 'animate-test-from-top', b: 'animate-test-from-below', sides: 'animate-test-in' };
// (it. 325) the gap between the frame and the widest title / the mode switch
const FIXED_GAP = 0.6;
// (it. 326) Lessons: 20px wider again, to the left
const MORE_LESSONS = 20 / 22;
// `backLabel` (Julian, it. 314): "Back to Testing" while a test, its result or Show me how is open — back to the test's set-up
export function TestWindow({ label, color, labels, content, cover = false, onBack, backLabel = 'Back to Learning', kind = 'Test', extra, enter = null, way = null, landFull = false, children }: { label: string; color: string; labels: string[]; content?: ReactNode; cover?: boolean; onBack?: () => void; backLabel?: string; kind?: string; extra?: ReactNode; enter?: 'l' | 'r' | null; way?: Way | null; landFull?: boolean; children?: ReactNode }): ReactElement {
  const markRef = useRef<HTMLDivElement>(null);
  const [wide, setWide] = useState(false);
  const [panel, setPanel] = useState<HTMLElement | null>(null);
  const [left, setLeft] = useState<number | null>(null);
  // (Julian, it. 277) the operation tabs stay visible (dimmed) in Testing: the frame starts under them
  const [top, setTop] = useState<number>(GAP);
  // (it. 1158, Julian) a phone turned during a test: the frame changes its place in the page (inside the board's area, or drawn in the panel), and
  // what was in it was made again from nothing — the test was lost. Now it lives in a box of its own (`host`), made once and handed from one
  // frame to the other; the frame made by a turn doesn't slide in again (`turned`)
  const [host] = useState(() => { if (typeof document === 'undefined') return null; const d = document.createElement('div'); d.className = 'contents'; return d; });
  const [known, setKnown] = useState(false), [turned, setTurned] = useState(false), shown = useRef(false);
  const hold = useCallback((el: HTMLDivElement | null) => { if (el && host) el.append(host); }, [host]);
  useLayoutEffect(() => {
    const mq = window.matchMedia(kind === 'Lessons' ? WIDE_LESSONS : WIDE);
    const on = (e?: Event) => { setWide(mq.matches); setKnown(true); if (e) setTurned(true); };
    on();
    mq.addEventListener('change', on);
    setPanel(markRef.current?.closest<HTMLElement>('[data-panel]') ?? null);
    return () => mq.removeEventListener('change', on);
  }, [kind]);
  useLayoutEffect(() => {
    const view = markRef.current?.parentElement;
    if (!wide || !panel || !view) { setLeft(null); return; }
    const measure = () => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const v = view.getBoundingClientRect();
      const p = panel.getBoundingClientRect();
      let x = v.left + parseFloat(getComputedStyle(view).paddingLeft) - LEFT_OUT * rem - (p.left + panel.clientLeft);
      // the widest title: a hidden copy of the title with each name in turn (the title's size changes with the screen)
      const h1 = panel.querySelector('h1');
      // (its place in the layout, not where it is drawn: it slides in when the operation changes — it. 325: measured
      // mid-slide, the frame's edge was 4rem off)
      const h1Left = () => (h1?.parentElement ? h1.parentElement.getBoundingClientRect().left + (h1 as HTMLElement).offsetLeft : 0);
      if (h1?.parentElement) {
        const copy = h1.cloneNode(false) as HTMLElement;
        copy.style.position = 'absolute';
        copy.style.visibility = 'hidden';
        copy.style.left = '0';
        copy.style.top = '0';
        h1.parentElement.appendChild(copy);
        const titleEnd = (ls: string[]) => {
          let w = 0;
          for (const l of ls) { copy.textContent = l.toUpperCase(); w = Math.max(w, copy.getBoundingClientRect().width); }
          return h1Left() + w + TITLE_GAP * rem - (p.left + panel.clientLeft);
        };
        // where it was (clear of the widest title), MORE_LEFT further left, but never over this operation's own title
        // (it. 327: no longer this operation's own title — the same place for every operation; the titles are kept
        // clear below, by the widest one)
        x = Math.max(x, titleEnd(labels)) - MORE_LEFT * rem;
        copy.remove();
      } else x -= MORE_LEFT * rem;
      // (Julian, it. 279) 1.25rem (20px) wider, to the left
      x -= WIDER * rem;
      // (Julian, it. 327) Testing and Lessons: one frame, the same size and place for every operation and in both
      // modes. Its left edge is the furthest right of: the board area's rule above (clear of the controls column —
      // shown in Testing, hidden in Lessons, the same room kept), just after the widest title (MULTIPLICATION) less
      // 20px (it. 326), and just after the Learning · Lessons · Testing switch (never over it)
      const xCol = x;
      const sw = panel.querySelector('[role="switch"][aria-label*="mode"]')?.getBoundingClientRect();
      const swRight = sw && sw.width > 0 ? sw.right - (p.left + panel.clientLeft) : 0;
      let titleRight = 0;
      if (h1?.parentElement) {
        const copy = h1.cloneNode(false) as HTMLElement;
        copy.style.position = 'absolute'; copy.style.visibility = 'hidden'; copy.style.left = '0'; copy.style.top = '0';
        h1.parentElement.appendChild(copy);
        let w = 0;
        for (const l of labels) { copy.textContent = l.toUpperCase(); w = Math.max(w, copy.getBoundingClientRect().width); }
        copy.remove();
        titleRight = h1Left() + w - (p.left + panel.clientLeft);
      }
      x = Math.max(xCol, titleRight + FIXED_GAP * rem - MORE_LESSONS * rem, swRight + FIXED_GAP * rem);
      const nav = panel.querySelector('nav[aria-label="Operations"]')?.getBoundingClientRect();
      // (it. 326: also when the tabs have a row of their own under the title, reaching over the frame's width — on a
      // tablet held upright the frame started at the panel's top, over them)
      let t = nav && nav.height > 0 && nav.right > p.left + (x + 1) ? (nav.bottom - p.top - panel.clientTop) / rem + 0.5 : GAP;
      // (it. 326) it would reach under MULTIPLICATION's last letters — the frame starts just below the title's box, for
      // every operation, so it stays in the same place
      if (h1) { const hr = h1.getBoundingClientRect(); t = Math.max(t, (hr.bottom - p.top - panel.clientTop) / rem + 0.15); }
      // (below the title, the switch and the tabs — a tablet held upright, a 1280px desktop: only the controls column's
      // room on its left)
      if (sw && sw.bottom <= p.top + panel.clientTop + t * rem) x = xCol;
      // (it. 826, Julian) Lessons on a phone held sideways: the whole width, under the mode switch — the room on the
      // left (the controls column's, empty in Lessons) is what a picture beside the words and the keys needs
      // (it. 827) also a test with its own clock (Place value, Probabilities, Slope & Lines: `landFull`)
      // (it. 1025, Julian: "the picture in the lessons and the tests as big as in Learning") on every wide screen now: the
      // left half was empty (a tablet held upright kept a strip of 6 rem)
      if ((kind === 'Lessons' || landFull) && sw && sw.height > 0) {
        x = GAP * rem;
        t = (Math.max(sw.bottom, window.matchMedia(LOW_QUERY).matches || !nav ? 0 : nav.height > 0 ? nav.bottom : 0) - p.top - panel.clientTop) / rem + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k-layer')) || 0.75); // (it. 1075: one layer under the switch)
      }
      // in rem, so it follows the root font size (Julian's rule: board distances in rem)
      setLeft((prev) => (prev !== null && Math.abs(prev - x / rem) < 0.01 ? prev : x / rem));
      setTop(prev => (Math.abs(prev - t) < 0.01 ? prev : t));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(view);
    ro.observe(panel);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [wide, panel, labels, label, kind, landFull]);
  const body = (
    <>
      <div className={`steps-scroll flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden p-5 max-md:pt-3 max-md:pb-3 ${kind === 'Lessons' ? 'low:p-3 low:gap-2' : 'land:p-3 land:gap-2'} flex flex-col gap-4 max-md:gap-2`}>
        {/* (Julian, it. 277) the way back, clear: ← Back to Learning (asked first when a test or Show me how would stop) */}
        <div className="flex items-center gap-(--k-gap) flex-wrap">
          {onBack && (
            <button type="button" onClick={onBack} title={backLabel}
              className="group shrink-0 flex items-center gap-1.5 h-8 pl-2 pr-3 rounded-full border bg-zinc-950/60 text-[11px] font-black uppercase tracking-[1.5px] cursor-pointer transition-[background-color,box-shadow,border-color] duration-200 hover:bg-zinc-800/80"
              style={{ color, borderColor: `color-mix(in srgb, ${color} 55%, transparent)`, boxShadow: `0 0 0 0 transparent` }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = `0 0 12px color-mix(in srgb, ${color} 45%, transparent)`; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 0 0 transparent'; }}>
              <svg viewBox="0 0 20 16" className="w-5 h-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true"><path d="M8 2 2 8l6 6M2.5 8H18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              {/* (it. 1233) the smallest phone held sideways: « Back » alone, its title needs the room */}
              <span>Back<span className={kind === 'Lessons' && backLabel === 'Back to Lessons' ? 'max-sm:low:hidden' : ''}>{backLabel.slice(4)}</span></span>
            </button>
          )}
          {/* (it. 826) sideways, an open lesson: its own title and parts take this row (the operation's name is above) */}
          <div data-frame-name className={`text-xs font-black uppercase tracking-[0.2em] ${kind === 'Lessons' && backLabel === 'Back to Lessons' ? 'low:hidden' : landFull ? 'land:hidden' : ''}`} style={{ color }}>{label} · {kind}</div>
          {/* (it. 1244) Custom's workshop, where there is room: its tabs, How to use and the name stand in this row (testing/custom/CustomShop.tsx) */}
          <span data-frame-row className="contents" />
          {/* (it. 1158) Stop test on a phone, where the test covers the page's header: testing/StopTest.tsx */}
          <span data-stop-back className="ml-auto empty:hidden flex" />
          {/* (it. 324) Lessons: How to use here, in the frame's own row (under the title it ran over the frame) */}
          {/* (it. 826) sideways, an open lesson: its parts take this row's right side — Reset / How to use stay on the list */}
          {extra && <div className={`ml-auto ${kind === 'Lessons' && backLabel === 'Back to Lessons' ? 'low:hidden' : ''}`}>{extra}</div>}
        </div>
        {content ?? <div className="text-sm text-zinc-400">The test will appear here.</div>}
      </div>
      {children}
    </>
  );
  const look = `border border-zinc-700 bg-zinc-900/60 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] flex flex-col desk:lg:flex-row ${turned ? '' : enter === 'l' ? 'animate-frame-from-left' : enter === 'r' ? 'animate-frame-from-right' : IN[way ?? (kind === 'Lessons' ? 'grow' : 'r')]}`;
  // (it. 556, Julian) from Learning: Lessons grows out as before; Testing slides in from the right, towards the left
  // (it. 1139: now one of four ways, by chance: `way`, modeWay.ts)
  // (`enter`, it. 329: another operation chosen while the frame is open — it slides in from that side instead)
  // (it waits for its first frame to have its place, so that what is measured in it is right from the start)
  const placed = known && (!wide || (!!panel && left !== null));
  if (placed) shown.current = true;
  return (
    <>
      <div ref={markRef} className="w-0 shrink-0" aria-hidden="true" />
      {wide && panel ? (left !== null && createPortal(
        // concentric with the panel's corners (1rem) at 3px in
        <div ref={hold} data-test-frame className={`absolute z-10 rounded-[0.8125rem] ${look}`} style={{ top: `${top}rem`, right: `${GAP}rem`, bottom: `${GAP}rem`, left: `${left}rem` }}>
        </div>,
        panel,
      )) : (
        <div ref={hold} data-test-frame className={`mt-[0.1875rem] mb-[0.1875rem] mr-[0.1875rem] -ml-[0.125rem] flex-1 min-w-0 self-stretch min-h-[12rem] max-md:portrait:min-h-0 ${cover ? 'max-md:fixed max-md:inset-[0.1875rem] max-md:z-40 max-md:m-0! max-md:bg-[#17181f] max-md:min-h-0' : ''} rounded-[0.8125rem] ${look}`}>
        </div>
      )}
      {host && shown.current && createPortal(body, host)}
    </>
  );
}
