import { useEffect, useRef, useState, type RefObject } from 'react';
import { pauseState } from '../math/timing';
import { stuckArea, stuckBottom } from './stickFig';
import { REM_PX, type MathOp } from '../math/shared';

type Ref<T extends HTMLElement> = RefObject<T | null>;

// Header: from lg up, the control band stays on the title's row as long as the title's slot (as wide as the
// longest title, MULTIPLICATION), the band and the tabs fit there; only then does it move under the tabs.
// Measured, so it reacts to the real widths, and the same for every operation, so the band never jumps when
// you change operation.
export function useHeaderBand(headerRef: Ref<HTMLDivElement>, titleSlotRef: Ref<HTMLDivElement>, bandRef: Ref<HTMLDivElement>, tabsRef: Ref<HTMLElement>): boolean {
  const [bandInline, setBandInline] = useState(true);
  useEffect(() => {
    const header = headerRef.current, slot = titleSlotRef.current, band = bandRef.current, tabs = tabsRef.current;
    if (!header || !slot || !band || !tabs) return;
    const lg = window.matchMedia('(min-width: 64rem)');
    let extra = 0;
    const measure = () => {
      const gap = parseFloat(getComputedStyle(header).columnGap) || 0;
      // The three widths don't depend on where the band sits (all are their natural widths from lg up), so this can't flicker
      // The title's slot is as wide as the longest title (MULTIPLICATION), so the decision is the same for every operation
      // (it. 414/419: and the room for Take a Tour on the tabs' left — its real width, whatever the browser's font size)
      const lead = tabs.querySelector<HTMLElement>('[data-tour-lead]');
      // (its widest — its words fold away during the tour: the room stays)
      if (lead && lead.offsetWidth) lead.dataset.w = String(Math.max(Number(lead.dataset.w ?? 0), lead.offsetWidth));
      const reserve = lead && lead.dataset.w ? Number(lead.dataset.w) + 12 : 0;
      const need = slot.offsetWidth + band.offsetWidth + tabs.offsetWidth + reserve + 2 * gap + extra;
      const inline = lg.matches && need <= header.clientWidth;
      setBandInline(inline);
      // (still running over the panel's edge on one row — the tabs past the header's right: remember the shortfall)
      if (inline) requestAnimationFrame(() => {
        // (it. 1048: not while the page comes in — the tabs sliding in from the right stand past the header for a moment)
        if (document.querySelector('[data-panel][data-entering]')) { window.setTimeout(measure, 1900); return; }
        const over = tabs.getBoundingClientRect().right - header.getBoundingClientRect().right;
        if (over > 1 && header.style.flexWrap !== 'wrap') { extra += Math.ceil(over) + 4; measure(); }
      });
    };
    const ro = new ResizeObserver(measure);
    [header, slot, band, tabs].forEach(el => ro.observe(el));
    lg.addEventListener('change', measure);
    measure();
    return () => { ro.disconnect(); lg.removeEventListener('change', measure); };
  }, []);
  return bandInline;
}

// The board area's size, stored in nominal px (at a 16px root font size), the unit the boards compute their geometry in
const DESK_QUERY = '(min-width: 48rem) and (min-height: 37.5rem)';
// a phone held sideways, narrower than md (see usePhoneSide)
const SIDE_QUERY = '(max-width: 47.99rem) and (orientation: landscape)';
export function useViewSize(viewRef: Ref<HTMLDivElement>): { viewWidth: number; viewHeight: number } {
  const [viewWidth, setViewWidth] = useState(0);
  const [viewHeight, setViewHeight] = useState(0);
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    // Stored in nominal px (at a 16px root font size), the unit the boards compute their geometry in.
    // A phone (narrower than md; the page scrolls, the area is as tall as its board): the height is the room from the
    // area's top to the steps window's top (it sits on the screen's bottom edge), so with the steps window open the
    // boards shrink instead of running under it (Julian)
    const measure = () => {
      const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || REM_PX;
      const k = REM_PX / rootPx;
      const cs = getComputedStyle(el);
      setViewWidth((el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * k);
      // (and a phone held sideways, Julian: not `desk`, the page scrolls there too)
      if (!window.matchMedia(DESK_QUERY).matches) {
        const steps = document.querySelector<HTMLElement>('div.sticky.bottom-0');
        // (a phone held sideways, narrower than md, Julian: the boards are as tall as the screen above the steps window,
        // not only the room under the controls; the page scrolls to show them)
        const top = window.matchMedia(SIDE_QUERY).matches ? 0 : el.getBoundingClientRect().top + window.scrollY;
        // (Learning, Julian: the room kept under the board for the explanation balloon — the area's bottom padding — too)
        const h = Math.round(Math.max(120, window.innerHeight - top - (steps?.offsetHeight ?? 0) - 8 - (parseFloat(cs.paddingBottom) || 0)) * k);
        setViewHeight(prev => (prev === h ? prev : h));
      } else {
        setViewHeight((el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) * k);
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const steps = document.querySelector<HTMLElement>('div.sticky.bottom-0');
    if (steps) ro.observe(steps);
    // (what is above the area — the controls column on a phone, taller in division — moves its top without resizing it)
    const col = el.parentElement?.firstElementChild;
    if (col && col !== el) ro.observe(col);
    window.addEventListener('resize', measure);
    // A phone: checked every frame too (cheap, and only a change re-renders): what moves the area's top or resizes the
    // steps window doesn't always resize something observed, and a stale height let the board run under the window
    let raf = 0;
    const tick = () => { if (!window.matchMedia(DESK_QUERY).matches) measure(); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); cancelAnimationFrame(raf); };
  }, []);
  return { viewWidth, viewHeight };
}

// The elapsed-time counter sits halfway between the title and the controls column: the gap between them (px on screen)
export function useTimerGap(titleRef: Ref<HTMLHeadingElement>, colRef: Ref<HTMLDivElement>, activeOp: MathOp, cell: number): number {
  const [timerGap, setTimerGap] = useState(0);
  useEffect(() => {
    const measure = () => {
      const t = titleRef.current?.getBoundingClientRect(), c = colRef.current?.getBoundingClientRect();
      if (t && c) setTimerGap(Math.max(0, Math.round(c.top - t.bottom)));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (titleRef.current) ro.observe(titleRef.current);
    if (colRef.current) ro.observe(colRef.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [activeOp, cell]);
  return timerGap;
}

// Room on the left of the board area that a board may move into (desktop): the area's left padding (md:pl-60) minus
// the controls column on it, minus 15px kept free next to the column (Julian). 0 when the column is above the board
// The middle of the page, from the board area's left content edge (nominal px)
// (`rows`, it. 1073: the controls over the board — a board held by its N1 / N2 tags starts, its drums first, at the rows' left edge)
export function usePageRoom(viewRef: Ref<HTMLDivElement>, colRef: Ref<HTMLDivElement>, rows = false): { leftRoom: number; pageMidX: number | undefined } {
  const [leftRoom, setLeftRoom] = useState(0);
  const [pageMidX, setPageMidX] = useState<number | undefined>(undefined);
  useEffect(() => {
    const view = viewRef.current, col = colRef.current;
    if (!view || !col) return;
    const measure = () => {
      const rootPx = parseFloat(getComputedStyle(document.documentElement).fontSize) || REM_PX;
      const contentLeft = view.getBoundingClientRect().left + parseFloat(getComputedStyle(view).paddingLeft);
      setPageMidX(Math.round((document.documentElement.clientWidth / 2 - contentLeft) * (REM_PX / rootPx) * 10) / 10);
      if (rows && window.matchMedia('(min-width: 48rem)').matches) {
        const r = Math.round((contentLeft - col.getBoundingClientRect().left) * (REM_PX / rootPx) - 66);
        setLeftRoom(r === 0 ? 0.01 : r);
        return;
      }
      if (getComputedStyle(col).position !== 'absolute') { setLeftRoom(0); return; }
      // The room up to where the N1 / N2 tags start. The boards hold the tags there (see FitBoard / useAddSubFit), so the
      // numbers never move, and the digit-count drums hang to the left of the tags (moving them moves nothing else)
      // (Julian, tablet / desktop) The drums start 10px after the right edge of the column's buttons (FLOAT, the step
      // delay's drum, Pause: the column's right edge + the 6px they reach out, EDGE_3), in each operation; the N1 / N2
      // tags 71 board px after that (15px gap + the 56px drum)
      const buttonsRight = col.getBoundingClientRect().right + 6;
      // (may be negative: a wide column on a narrow screen; 0 means "no column beside the board", so never exactly 0)
      // (it. 436, Julian: the drums were too close to the settings) 20px after them (was 10); the tags 61 board px after
      // the drums' start (5px gap + the 56px drum, was 15 + 56)
      // (it. 437, Julian: a clear distinction) and never left of the How to use button: the drums start under its left edge
      const how = [...document.querySelectorAll('[data-howto]')].find(e => e.getBoundingClientRect().width > 0);
      // (it. 438, Julian: 5px left of it)
      const drumsLeft = Math.max(buttonsRight + 20, how ? how.getBoundingClientRect().left - 5 : 0);
      const room = Math.round((contentLeft - drumsLeft) * (REM_PX / rootPx) - 66); // (it. 440: 10px gap + the 56px drum)
      setLeftRoom(room === 0 ? 0.01 : room);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(view);
    ro.observe(col);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, [viewRef, colRef, rows]);
  return { leftRoom, pageMidX };
}

// From md up the controls column floats over the board area (absolute), so the area is kept at least as tall as the column
export function useColBottom(colRef: Ref<HTMLDivElement>, cell: number): number {
  const [colBottom, setColBottom] = useState(0);
  useEffect(() => {
    const col = colRef.current;
    if (!col) return;
    const md = window.matchMedia('(min-width: 48rem)');
    const measure = () => setColBottom(md.matches ? Math.ceil(col.offsetTop + col.offsetHeight + 16) : 0);
    const ro = new ResizeObserver(measure);
    ro.observe(col);
    md.addEventListener('change', measure);
    measure();
    return () => { ro.disconnect(); md.removeEventListener('change', measure); };
  }, [cell]);
  return colBottom;
}

// While an explanation runs, the board area follows the newest row: only when something actually written on the
// board (a digit, a chip, a sign) goes below the bottom of the area, it scrolls down smoothly just enough to show it.
// (Julian: the boards keep room for the rows still to come, so scrolling to the very bottom hid the numbers
// at the top while the rows below were still empty.)
export function useScrollFollow(viewRef: Ref<HTMLDivElement>, isAnimating: boolean): void {
  const runningRef = useRef(false);
  useEffect(() => {
    runningRef.current = isAnimating;
    // when an explanation starts and the page itself scrolls (phones, phones held sideways), bring the board into view
    const el = viewRef.current;
    // (an area that doesn't scroll itself, overflow visible — a phone held sideways — scrolls the page)
    if (!isAnimating || !el || (el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY !== 'visible')) return;
    const page = document.scrollingElement ?? document.documentElement;
    if (page.scrollHeight <= window.innerHeight + 1) return;
    // (it. 1074) with the keys in rows over the board: from the page's top — Pause, Back, Next and Stop stay in sight with the board
    if (document.querySelector('[data-rows]')) { if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (el.getBoundingClientRect().top > 8) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [isAnimating, viewRef]);
  useEffect(() => {
    const el = viewRef.current;
    const content = el?.firstElementChild;
    if (!el || !content) return;
    let frame = 0, later = 0, under = 0, settle = 0;
    const follow = () => {
      frame = 0;
      if (!runningRef.current || pauseState.paused) return; // (it. 1021: held — the page is the child's)
      // (it. 1010: a triangle in flight, or a page just moved for it, is not scrolled away from — asked again after)
      if (document.querySelector('[data-tri-fly]') || performance.now() < Number(document.body.dataset.pageHeld ?? 0)) {
        window.clearTimeout(later); later = window.setTimeout(schedule, 400);
        return;
      }
      // (a board holding the view on what it shows now, e.g. the fraction being amplified)
      if (content.querySelector('[data-follow-hold]')) return;
      // the board scrolls inside its own frame (desk), or, when the frame grows with it (phones, phones held sideways),
      // the page scrolls instead
      const inFrame = el.scrollHeight > el.clientHeight + 1 && getComputedStyle(el).overflowY !== 'visible';
      const page = document.scrollingElement ?? document.documentElement;
      if (!inFrame && page.scrollHeight <= window.innerHeight + 1) return;
      // the lowest piece of text that can be seen (leaves with text, not faded out)
      let lowest = -Infinity;
      for (const node of content.querySelectorAll('*')) {
        if (node.childElementCount || !node.textContent?.trim()) continue;
        // (a part of the board the explanation is done with, e.g. the fractions' LCM lists once the LCM is found)
        if (node.closest('[data-follow-done]')) continue;
        const r0 = node.getBoundingClientRect();
        // (it. 742: a graph magnified — its labels outside the part shown still have boxes, far under the graph: only
        // what is inside the svg's own box counts, else the page scrolled past the graph's top)
        const sv = node instanceof SVGElement ? node.ownerSVGElement?.getBoundingClientRect() : undefined;
        if (sv && (r0.top >= sv.bottom || r0.bottom <= sv.top)) continue;
        const r = sv ? { height: r0.height, bottom: Math.min(r0.bottom, sv.bottom) } : r0;
        if (!r.height || r.bottom <= lowest) continue;
        let hidden = false;
        for (let a: Element | null = node; a && a !== content; a = a.parentElement) {
          if (Number(getComputedStyle(a).opacity) < 0.05) { hidden = true; break; }
        }
        if (!hidden) lowest = r.bottom;
      }
      if (inFrame) {
        // (it. 1023: a tablet held upright, the lines under the figure that stays: clear of the voice's box too)
        const box = stuckArea() ? document.querySelector<HTMLElement>('[data-voice-dock]:not([data-placed])')?.getBoundingClientRect() : undefined;
        const over = lowest + 16 - Math.min(el.getBoundingClientRect().bottom, box && box.top > window.innerHeight / 2 ? box.top - 6 : Infinity);
        // (only for lines that stay: the ones of before the start are still fading out)
        if (box && over > 1) {
          if (!under) { under = performance.now(); window.clearTimeout(later); later = window.setTimeout(schedule, 500); return; }
          if (performance.now() - under < 480) return;
        }
        under = 0;
        if (over > 1) el.scrollBy({ top: over, behavior: 'smooth' });
        return;
      }
      // (the steps window sits on the screen's bottom edge, over the page: what is under it can't be seen)
      const stepsH = document.querySelector<HTMLElement>('div.sticky.bottom-0')?.offsetHeight ?? 0;
      // (it. 1010) the voice's box, where it stands by itself on a phone held upright, covers the screen's foot the same
      // way: new lines come above it, not under it
      const dock = window.innerHeight > window.innerWidth ? document.querySelector<HTMLElement>('[data-voice-dock]:not([data-placed])')?.getBoundingClientRect() : undefined;
      let over = lowest + 16 - (window.innerHeight - stepsH);
      // (it. 1023: a figure that stays at the top by itself holds nothing back)
      const fig = stuckBottom() ? undefined : content.querySelector('[data-vo-spin]')?.getBoundingClientRect();
      if (dock && dock.top > window.innerHeight / 2) {
        // (never so far that the figure's top goes out; and only for lines that stay: the ones of before the start go)
        const more = Math.min(lowest + 22 - dock.top, fig ? fig.top - 8 : Infinity);
        if (more > Math.max(1, over)) {
          if (!under) { under = performance.now(); window.clearTimeout(later); later = window.setTimeout(schedule, 500); return; }
          if (performance.now() - under < 480) return;
          over = more;
        }
      }
      under = 0;
      if (over > 1) window.scrollBy({ top: over, behavior: 'smooth' });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(follow); };
    const ro = new ResizeObserver(schedule);
    ro.observe(content);
    // (it. 1010: with the voice's box, looked at once more when the new line has faded in — still unseen, it did not count)
    const mo = new MutationObserver(() => {
      schedule();
      if (document.querySelector('[data-voice-dock]')) { window.clearTimeout(settle); settle = window.setTimeout(schedule, 700); }
    });
    mo.observe(content, { childList: true, subtree: true, characterData: true });
    return () => { ro.disconnect(); mo.disconnect(); window.clearTimeout(later); window.clearTimeout(settle); if (frame) cancelAnimationFrame(frame); };
  });
}
