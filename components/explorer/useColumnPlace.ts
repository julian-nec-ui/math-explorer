"use client";

// (refactor step E5, moved from ControlsColumn.tsx as it was) Where the controls column stands and what is lined up with what: the board's first line, a phone's band, the clock in Testing; and how it comes in
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type RefObject } from 'react';
import { BOARD_LIFT, COL_DROP, DRUM_BOX_H } from './constants';
import { useColumnLine, usePhoneFit } from './columnLayout';
import { LAND_QUERY } from '../math/media';
import { CARD_UP, subscribeLand } from './columnParts';
import type { Problem } from './useProblem';

export type UseColumnPlaceIn = {
  cell: number;
  problem: Problem;
  colRef: RefObject<HTMLDivElement | null>;
  row: "row" | "corner" | undefined;
  testing: boolean;
  lessons: boolean;
};

export function useColumnPlace({ cell, problem, colRef, row, testing, lessons }: UseColumnPlaceIn) {
  // From md up, except in fractions (Julian): the buttons come down, INTEGER / FLOAT's top on the line under the
  // operands (division: on its =), so they keep clear of the digit-count drums on the board. Measured on the page (the board's `data-opline`), again after every render, resize and transition
  const defaultTop = 60 - BOARD_LIFT + COL_DROP + (2 * cell + 34 - DRUM_BOX_H) / 2;
  // (it. 434, Julian: the space left of the board and above it was unused) Pause / Prev / Next left the column, so it
  // holds only the settings now: it stands at the top, beside the board, in every operation (as fractions did)
  // (it. 436) fractions keep that top: centred on its four drums the column ran into the lower ones on a tablet
  // (probability: no drums, its own default place)
  // (it. 439, Julian) fractions too: NATURAL's top on the first drum's top, the step delay's top on the second's
  const followLine = problem.activeOp !== 'probability' && problem.activeOp !== 'placevalue' && problem.activeOp !== 'moneytime' && problem.activeOp !== 'equalfrac' && problem.activeOp !== 'tenths' && problem.activeOp !== 'ratios' && problem.activeOp !== 'proportions' && problem.activeOp !== 'pythagoras' && problem.activeOp !== 'functions' && problem.activeOp !== 'equations' && problem.activeOp !== 'systems' && problem.activeOp !== 'volume' && problem.activeOp !== 'areas' && problem.activeOp !== 'intervals' && problem.activeOp !== 'unions' && problem.activeOp !== 'inequal' && problem.activeOp !== 'radicals' && problem.activeOp !== 'quadratic' && problem.activeOp !== 'algfrac' && problem.activeOp !== 'factoring' && problem.activeOp !== 'formulas' && problem.activeOp !== 'liketerms' && problem.activeOp !== 'shapes' && problem.activeOp !== 'twostep' && problem.activeOp !== 'onestep' && problem.activeOp !== 'twoineq' && problem.activeOp !== 'simplify' && problem.activeOp !== 'circles' && problem.activeOp !== 'boxes' && problem.activeOp !== 'prisms' && problem.activeOp !== 'percents' && problem.activeOp !== 'pchange' && problem.activeOp !== 'numline' && problem.activeOp !== 'plane' && problem.activeOp !== 'angles' && problem.activeOp !== 'parallels' && problem.activeOp !== 'scaledraw' && problem.activeOp !== 'moves' && problem.activeOp !== 'powers' && problem.activeOp !== 'scinot' && problem.activeOp !== 'data' && problem.activeOp !== 'samples' && problem.activeOp !== 'scatter' && problem.activeOp !== 'gcflcm' && problem.activeOp !== 'waves';
  // (it. 438) extra room (nominal px) above NATURAL | + / − and above the step delay, so each lines up with its own
  // part of the board (null: none)
  const sdEl = useRef<HTMLDivElement | null>(null);
  // (it. 439, Julian: the buttons appeared all at once when another operation was chosen) the settings fade in and
  // slide in from the left, in step with the board (not at the first showing)
  const prevOp = useRef(problem.activeOp);
  useEffect(() => {
    if (prevOp.current === problem.activeOp) return;
    prevOp.current = problem.activeOp;
    // (it. 443, Julian: not one row after another) the whole group slides in from the left at once, in step with the
    // numbers dropping in (opDigitIn: 0.75 s after 0.2 s, the same easing)
    gridRef.current?.animate([{ opacity: 0, translate: '-2.5rem 0' }, { opacity: 1, translate: '0 0' }], { duration: 750, delay: 200, easing: 'cubic-bezier(0.33, 0, 0.2, 1)', fill: 'backwards' });
  }, [problem.activeOp]);
  // (it. 494, refactor) measured in ./columnLayout.ts
  const { lineTop, rowGaps } = useColumnLine(colRef, sdEl, followLine, problem.activeOp);
  // Phone (Julian): the step delay's drum ends exactly under the elapsed time's last digit (the tenths); the whole
  // step delay group (label, 15px, drum) moves with it. Measured on the page (screen px; tolerance, not ===)
  const sdRef = useRef<HTMLDivElement>(null);
  // (and Prev / Next, Julian: Next ends there too, the pair moved right; Pause stays at the left)
  const navRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { sdShift, colW, gridW } = usePhoneFit(colRef, sdRef, navRef, gridRef);
  // Phone held upright (Julian): WHOLE | DECIMAL and NATURAL | + / − share the first row and end exactly under the
  // elapsed time's last digit, like the step delay's drum and Next: the grid gets that width, measured on the page
  // (it. 297) the column's width (rem): on a phone the Pause / Prev / Next row is exactly as wide as the band under it
  // (fractions: where it always was, 7px lower like the others — Julian)
  // (a phone held sideways, Julian: at the top, beside the board, all of it on the screen)
  const land = useSyncExternalStore(subscribeLand, () => window.matchMedia(LAND_QUERY).matches, () => false);
  // (it. 951, Julian) the topics with a board card (Place Value … Volume): on a wide screen Step delay goes up and the
  // card down (each board: desk:pt-[52px]), the two on one line, halfway between where they were
  // (it. 1032, Julian: "Step delay back where it was, its top on the window's top") a wide card on a tablet / desktop: Step delay on
  // the left, its top in line with the board card's top (measured, as if the area were not scrolled)
  // (it. 1032, Julian: "Step delay 17 px under Learning · Lessons · Testing, on every page") a tablet / desktop, in Learning: its words'
  // top 17 px under the mode switch, their left edge and the drum's on the Learning key's — on every subject. A wide card: placed in
  // the column (`side`); the others: moved there from its own place, which it keeps (`shift`, so nothing under it moves)
  const [sideX, setSideX] = useState(0), [sideTop, setSideTop] = useState<number | null>(null), [shift, setShift] = useState<[number, number] | null>(null), [sideLeft, setSideLeft] = useState(0);
  const side = !!row && !land && sideTop !== null;
  useEffect(() => {
    if (testing || lessons) { setSideTop(null); setShift(null); return; }
    let raf = 0, was = -1, dx = 0, dy = 0, on = false;
    const look = () => {
      raf = requestAnimationFrame(look);
      const col = colRef.current, lab = sdEl.current?.firstElementChild as HTMLElement | null;
      // (a phone, upright or sideways: as it was)
      if (!window.matchMedia('(min-width: 48rem) and (min-height: 37.5rem)').matches) { if (was !== -1 || on) { was = -1; on = false; setSideTop(null); setShift(null); } return; }
      const tog = document.querySelector<HTMLElement>('[data-mode-row] [role="switch"]')?.getBoundingClientRect();
      const seg = [...document.querySelectorAll<HTMLElement>('[data-mode-row] [role="switch"] span')].find(e => /^learning$/i.test(e.textContent?.trim() ?? '') && e.offsetWidth > 60)?.getBoundingClientRect();
      if (!col || !tog || !seg || !tog.height) return;
      // (it. 1035, Julian: "the words Step delay, their top on the same line as the explanation window's frame — on all of them")
      // a subject with a board card: on the card's top edge (measured as if its area were not scrolled); without one, 17 px
      // under the mode switch as before
      const area = document.querySelector<HTMLElement>('.steps-scroll[data-enter="f"]'), frame = area?.querySelector<HTMLElement>('[data-vo-board]');
      const fr = frame && frame.offsetHeight > 40 ? frame.getBoundingClientRect() : null;
      const goal = fr ? Math.round(fr.top + (area?.scrollTop ?? 0)) : tog.bottom + 17, cr = col.getBoundingClientRect();
      if (row) {
        const cur = was < 0 ? null : lab?.getBoundingClientRect().top;
        const t = cur == null ? Math.round(goal - cr.top) : Math.round((was + goal - cur) * 2) / 2;
        if (Math.abs(t - was) > 0.4) { was = t; setSideTop(t); }
        setSideX(Math.round(seg.left - cr.left));
        // (a tablet upright: Explain to Me, New Numbers, Stop over the card, their left edge on the card's)
        const card = document.querySelector<HTMLElement>('.steps-scroll[data-enter="f"] :is([data-vo-board], [data-tour-avoid])');
        if (card) setSideLeft(Math.max(0, Math.round(card.getBoundingClientRect().left - cr.left)));
        return;
      }
      if (!on) { on = true; setShift([0, 0]); return; }
      const q = lab?.getBoundingClientRect();
      if (!q || !q.height) return;
      const nx = Math.round((dx + seg.left - q.left) * 2) / 2, ny = Math.round((dy + goal - q.top) * 2) / 2;
      if (Math.abs(nx - dx) > 0.4 || Math.abs(ny - dy) > 0.4) { dx = nx; dy = ny; setShift([nx, ny]); }
    };
    raf = requestAnimationFrame(look);
    return () => cancelAnimationFrame(raf);
  }, [row, colRef, testing, lessons, problem.activeOp]);
  const cardOp = ['placevalue', 'moneytime', 'equalfrac', 'tenths', 'ratios', 'proportions', 'pythagoras', 'functions', 'equations', 'systems', 'volume', 'areas', 'intervals', 'unions', 'inequal', 'radicals', 'quadratic', 'algfrac', 'factoring', 'formulas', 'liketerms', 'shapes', 'waves', 'twostep', 'onestep', 'twoineq', 'simplify', 'circles', 'boxes', 'prisms', 'percents', 'pchange', 'numline', 'plane', 'angles', 'parallels', 'scaledraw', 'moves', 'powers', 'scinot', 'data', 'samples', 'scatter', 'gcflcm'].includes(problem.activeOp);
  const colTop = land ? 4 : followLine && lineTop !== null ? lineTop : defaultTop + 7 - (cardOp && !testing && !lessons ? CARD_UP : 0);
  // (it. 895, Julian: the clock sat in a different place after Lessons than after Learning — the column follows the
  // board's line, measured or not depending on where we came from) in Testing the clock is placed by measuring: its
  // label exactly 18px under Learning · Lessons · Testing (desktop / tablet), once nothing is moving any more
  const timerBox = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!testing) return;
    let tries = 0, id = 0;
    const place = () => {
      const box = timerBox.current, col = colRef.current;
      const sw = [...document.querySelectorAll<HTMLElement>('button[aria-label*=" mode ("]')].find(b => b.offsetParent);
      const lab = box?.querySelector('span');
      if (!box || !col || !sw || !lab || !box.offsetParent) return;
      // (a slide still running: measured again a little later)
      const moving = (col.parentElement ?? col).getAnimations({ subtree: true }).some(a => a.playState === 'running');
      if (moving && tries++ < 20) { id = window.setTimeout(place, 150); return; }
      // (a tablet: the operation tabs are on a row of their own between the switch and the column — then 18px under them)
      const tabs = document.querySelector<HTMLElement>('nav[aria-label="Operations"]'), tr = tabs?.offsetParent ? tabs.getBoundingClientRect() : null;
      const cr = box.getBoundingClientRect(), sb = sw.getBoundingClientRect().bottom;
      const above = tr && tr.left < cr.right && tr.right > cr.left && tr.top >= sb - 1 ? Math.max(sb, tr.bottom) : sb;
      const d = above + 18 - lab.getBoundingClientRect().top;
      if (Math.abs(d) >= 0.5) box.style.top = `${(parseFloat(box.style.top) || 0) + d}px`;
    };
    place();
    const ro = new ResizeObserver(() => { tries = 0; window.clearTimeout(id); id = window.setTimeout(place, 50); });
    if (colRef.current) ro.observe(colRef.current);
    window.addEventListener('resize', place);
    return () => { window.clearTimeout(id); ro.disconnect(); window.removeEventListener('resize', place); };
  }, [testing, colTop, colRef]);
  // Learning ↔ Testing (Julian): the elapsed time, WHOLE | DECIMAL, NATURAL | + / − and the decimal places slide in
  // from the left one after the other (`cascade(i)`), like the rest of the page. Not when the page first opens: only
  // after a switch (`switched`); `key` remounts them on every switch, so the animation runs again. Measured layouts
  // (gridW, the shifts) that saw them moving measure again at the end
  const [switched, setSwitched] = useState(false);
  const firstMode = useRef(testing);
  useLayoutEffect(() => {
    if (firstMode.current === testing && !switched) return;
    setSwitched(true);
    const t = window.setTimeout(() => window.dispatchEvent(new Event('resize')), 1900);
    return () => window.clearTimeout(t);
  }, [testing]); // eslint-disable-line react-hooks/exhaustive-deps
  const cascade = (i: number): { className: string; style?: CSSProperties } => (switched ? { className: 'animate-cascade-in', style: { animationDelay: `${0.75 + i * 0.15}s` } } : { className: '' });
  const modeKey = testing ? 't' : 'l';
  return { land, shift, colTop, colW, modeKey, cascade, gridRef, sideLeft, gridW, timerBox, rowGaps, side, sideX, sideTop, sdShift, sdRef, sdEl };
}
