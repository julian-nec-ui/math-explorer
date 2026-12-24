"use client";

import type { FracOp } from '../operations/fractions/model';
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactElement, type ReactNode, type RefObject } from 'react';
import { CountDrum, STEP_DELAYS_MS, toRem, type NumberType } from '../math/shared';
import SevenSeg, { formatElapsed } from '../math/SevenSeg';
import type { DivisionMethod, DivisionResult } from '../operations/basic/DivisionBoard';
import { BOARD_LIFT, COL_DROP, DRUM_BOX_H, EDGE_5 } from './constants';
import type { Problem, SignMode } from './useProblem';
import { FitScale, SlideToggle } from './ModeToggle';
import { useColumnLine, usePhoneFit } from './columnLayout';
import { useGrade } from '../roadmap/grades';

// The two switches' slide: the ease of Learning / Testing, shorter (a small switch)
const TOGGLE_MS = 900;
const TOGGLE_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)';

// Integer / Float / Redo (+ the decimal method in division, + the decimal places for floats). From md up: on the line of the first operand (N1), aligned with the left edge of the canvas
// (N1's cells start 60px down the board area: 16px padding + 44px, so this is centred on them).
// On a phone: a normal row above the board (the inline `top` only applies when positioned)
// The step delay's drum sits 6px further right than the column's edge (Julian), and the buttons whose right side is on
// that edge (FLOAT, Redo, Pause, and in division CLASSIC, EQUAL DECIMALS and DECIMALS) reach out the same 6px, so they
// all end in line with it
const EDGE_3 = 'md:-mr-[6px]';
const LAND_QUERY = '(min-width: 48rem) and (max-height: 37.49rem)';
const subscribeLand = (cb: () => void) => { const q = window.matchMedia(LAND_QUERY); q.addEventListener('change', cb); return () => q.removeEventListener('change', cb); };

// (Julian, it. 281) The + / − of NATURAL | + / −: drawn, not typed — both bigger and a little bold, and balanced: the minus's
// bar exactly as long (and as thick) as the plus's (the font's + was much smaller than its −). Sized from the label's
// font size as it is really drawn (a browser's minimum font size makes the words bigger than their 10px, and `em` would
// not follow it), so they stay in proportion to NATURAL on every screen
const PM_K = 1.25;
function PlusMinus(): ReactElement {
  const ref = useRef<HTMLSpanElement>(null);
  const [px, setPx] = useState<number | null>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (el) setPx(PM_K * (parseFloat(getComputedStyle(el).fontSize) || 10));
  }, []);
  const size = px ? { width: px, height: px } : { width: `${PM_K}em`, height: `${PM_K}em` };
  const icon = (d: string) => (
    <svg viewBox="0 0 12 12" className="block shrink-0 overflow-visible" style={size} aria-hidden="true">
      <path d={d} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
  return (
    <span ref={ref} className="inline-flex items-center gap-[0.3em] align-middle" aria-label="plus or minus">
      {icon('M1.25 6h9.5M6 1.25v9.5')}
      <span aria-hidden="true" className="opacity-60 font-bold">/</span>
      {icon('M1.25 6h9.5')}
    </span>
  );
}

// (it. 625 / 627, Julian) Slope & Lines: Step delay and the buttons under it higher — Step delay 15px under How to
// use's row (m and b follow the Step delay); the buttons 15px under it (MathExplorer, data-band-col)
const LINES_UP = 39;
const CARD_UP = 29;

export function ControlsColumn({ colRef, cell, timerGap, elapsed, problem, isAnimating, stepDelay, setStepDelay, band, under, testing = false, lessons = false, timeLabel = 'Time elapsed', landFull = false, clockColor, clockBubble, row }: {
  // (it. 1030) a subject on a wide card: Step delay alone in the corner over it ('corner'), or a row over it with the buttons ('row')
  row?: 'corner' | 'row';
  colRef: RefObject<HTMLDivElement | null>; cell: number; timerGap: number; elapsed: number; problem: Problem; isAnimating: boolean;
  paused: boolean; stepDelay: number; setStepDelay: (v: number) => void;
  // (Julian) 'Time left' in a test with a timer (then `elapsed` is the time left)
  timeLabel?: string;
  // (it. 827) a test with its own clock, on a phone held sideways: its frame takes the whole width — nothing here
  clockColor?: string; clockBubble?: ReactNode; landFull?: boolean;
  onTogglePause: () => void;
  canPrev: boolean; canNext: boolean; onPrev: () => void; onNext: () => void; seeking: boolean;
  // Testing mode (Julian): no step delay and no Pause there, for now
  testing?: boolean;
  // (it. 316) Lessons: nothing here is used by a lesson — the column is not shown
  lessons?: boolean;
  // The control band, when it doesn't fit on the title's row (null otherwise)
  band: ReactNode;
  // (it. 477, Julian) under the band (desktop, tablet): Multiplication's times table
  under?: ReactNode;
}): ReactElement {
  void timerGap; // (the timer now sits a fixed 25px above the drums' box)
  // From md up, except in fractions (Julian): the buttons come down, INTEGER / FLOAT's top on the line under the
  // operands (division: on its =), so they keep clear of the digit-count drums on the board. Measured on the page (the board's `data-opline`), again after every render, resize and transition
  const defaultTop = 60 - BOARD_LIFT + COL_DROP + (2 * cell + 34 - DRUM_BOX_H) / 2;
  // (it. 434, Julian: the space left of the board and above it was unused) Pause / Prev / Next left the column, so it
  // holds only the settings now: it stands at the top, beside the board, in every operation (as fractions did)
  // (it. 436) fractions keep that top: centred on its four drums the column ran into the lower ones on a tablet
  // (probability: no drums, its own default place)
  // (it. 439, Julian) fractions too: NATURAL's top on the first drum's top, the step delay's top on the second's
  const followLine = problem.activeOp !== 'probability' && problem.activeOp !== 'placevalue' && problem.activeOp !== 'moneytime' && problem.activeOp !== 'equalfrac' && problem.activeOp !== 'tenths' && problem.activeOp !== 'ratios' && problem.activeOp !== 'proportions' && problem.activeOp !== 'pythagoras' && problem.activeOp !== 'functions' && problem.activeOp !== 'equations' && problem.activeOp !== 'systems' && problem.activeOp !== 'volume' && problem.activeOp !== 'areas' && problem.activeOp !== 'intervals' && problem.activeOp !== 'unions' && problem.activeOp !== 'inequal' && problem.activeOp !== 'radicals' && problem.activeOp !== 'quadratic' && problem.activeOp !== 'algfrac' && problem.activeOp !== 'factoring' && problem.activeOp !== 'formulas' && problem.activeOp !== 'liketerms';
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
  const side = !!row && !land && sideTop !== null, free = !row && !land && !testing && !lessons && shift !== null;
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
  const cardOp = ['placevalue', 'moneytime', 'equalfrac', 'tenths', 'ratios', 'proportions', 'pythagoras', 'functions', 'equations', 'systems', 'volume', 'areas', 'intervals', 'unions', 'inequal', 'radicals', 'quadratic', 'algfrac', 'factoring', 'formulas', 'liketerms'].includes(problem.activeOp);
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
  const { activeOp, numberTypes, divisionMethod, effectiveDivisionResult, effectiveDecimals, changeDecimals, chooseType, chooseDivisionMethod, chooseDivisionResult } = problem;
  // N1 / N2 DECIMALS (Julian, it. 267): right under WHOLE | DECIMAL (desk / tablet; an upright phone: under the row it
  // shares with NATURAL | + / −). DECIMAL chosen: what is under it slides down to make room and the rows slide in from
  // above; WHOLE: back up. Held sideways (land): where they were, at the bottom, their room kept (the column is full)
  // (it. 671, Julian) grades 1–4 (from the Grades Roadmap): whole numbers only — decimals come in grade 5 — so no
  // WHOLE | DECIMAL there (its room kept on a phone, as in Fractions) and a decimal choice from before goes back to whole
  const grade = useGrade();
  const wholeOnly = !!grade && grade <= 4;
  // (it. 674, Julian) negative numbers from grade 7 on (the roadmap): below it no NATURAL | + / − (natural numbers only)
  const naturalOnly = !!grade && grade < 7;
  // (both switches gone — grades 1–4, + − × ÷ —: no empty row left for them on a phone either)
  const bothOff = wholeOnly && naturalOnly && activeOp !== 'fractions' && activeOp !== 'probability';
  useEffect(() => {
    if (naturalOnly && !isAnimating && problem.signMode === 'integer') problem.chooseSignMode('natural');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [naturalOnly, activeOp, isAnimating]);
  useEffect(() => {
    if (wholeOnly && !isAnimating && numberTypes[activeOp] === 'float') chooseType('integer');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wholeOnly, activeOp, isAnimating]);
  const isFloat = numberTypes[activeOp] === 'float';
  // (it. 399, Julian: they do nothing in Probabilities — not there either)
  // (it. 829) no switch row to sit on (Place value; both switches off, as in grade 1): held sideways the step delay keeps
  // its own row, above the buttons — beside the missing row it stood over Explain to Me / New Numbers
  const noSwitchRow = activeOp === 'placevalue' || activeOp === 'moneytime' || activeOp === 'equalfrac' || activeOp === 'tenths' || activeOp === 'ratios' || activeOp === 'proportions' || activeOp === 'pythagoras' || activeOp === 'functions' || activeOp === 'equations' || activeOp === 'systems' || activeOp === 'volume' || activeOp === 'areas' || activeOp === 'intervals' || activeOp === 'unions' || activeOp === 'inequal' || activeOp === 'radicals' || activeOp === 'quadratic' || activeOp === 'algfrac' || activeOp === 'factoring' || activeOp === 'formulas' || activeOp === 'liketerms' || bothOff;
  const showDec = activeOp !== 'fractions' && activeOp !== 'probability' && activeOp !== 'lines' && activeOp !== 'placevalue' && activeOp !== 'moneytime' && activeOp !== 'equalfrac' && activeOp !== 'tenths' && activeOp !== 'ratios' && activeOp !== 'proportions' && activeOp !== 'pythagoras' && activeOp !== 'functions' && activeOp !== 'equations' && activeOp !== 'systems' && activeOp !== 'volume' && activeOp !== 'areas' && activeOp !== 'intervals' && activeOp !== 'unions' && activeOp !== 'inequal' && activeOp !== 'radicals' && activeOp !== 'quadratic' && activeOp !== 'algfrac' && activeOp !== 'factoring' && activeOp !== 'formulas' && activeOp !== 'liketerms' && !testing;
  const decSlot = (only: string) => showDec && !land && (
    <div className={`${only} col-span-2 grid transition-[grid-template-rows,margin-top] duration-500 ease-in-out ${isFloat ? 'grid-rows-[1fr] mt-0.5' : 'grid-rows-[0fr] -mt-2'}`} role="group" aria-label="Decimal places" aria-hidden={isFloat ? undefined : true} inert={!isFloat}>
      <div className="min-h-0 overflow-hidden">
        <div className={`flex flex-col gap-1.5 phone:grid phone:grid-cols-[repeat(4,max-content)] phone:items-center phone:gap-x-2 phone:gap-y-1 py-0.5 transition-[translate,opacity] duration-500 ease-in-out ${isFloat ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0'}`}>
            {(['n1', 'n2'] as const).map(w => {
              const d = effectiveDecimals(w);
              const step = 'w-6.5 h-6.5 flex items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 text-sm font-bold leading-none transition-all hover:-translate-y-px hover:border-cyan-700 hover:text-cyan-300 disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:border-zinc-700 disabled:hover:text-zinc-300';
              return (
                <div key={w} className="flex items-center gap-2 phone:contents">
                  {/* 5px more between the label and the − button (mr-1.25 on top of the row's 8px gap) */}
                  {/* (Julian, it. 266) phone, upright or sideways: the label 1.5px bigger, − 0 + 20px after it (not at the far end) */}
                  <span className={`flex-1 min-w-0 mr-1.25 phone:flex-none phone:mr-3 text-[8px] phone:text-[9.5px] font-bold uppercase whitespace-nowrap ${w === 'n1' ? 'text-cyan-500' : 'text-pink-500'}`}><FitScale pad={0} left>{w.toUpperCase()} Decimals</FitScale></span>
                  <button type="button" className={step} onClick={() => changeDecimals(w, -1)} disabled={isAnimating || d <= 0 || numberTypes[activeOp] !== 'float'} aria-label={`Fewer decimal places in ${w.toUpperCase()}`}>−</button>
                  <span className={`w-6.5 text-center text-xs font-bold ${w === 'n1' ? 'text-cyan-400' : 'text-pink-400'}`} aria-live="polite">{d}</span>
                  <button type="button" className={step} onClick={() => changeDecimals(w, 1)} disabled={isAnimating || d >= 4 || numberTypes[activeOp] !== 'float'} aria-label={`More decimal places in ${w.toUpperCase()}`}>+</button>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
  return (
    <div ref={colRef} data-controls className={`${landFull ? 'hidden!' /* (it. 1025) the frame takes the whole width */ : ''} ${lessons ? 'hidden!' : testing ? 'max-md:hidden!' /* (it. 328) Testing on a phone: nothing here — the test frame has its own clock, and Whole / Decimal is in its set-up */ : ''} flex flex-col gap-2 w-full md:w-max md:max-w-60 md:absolute md:left-0 ${row === 'corner' ? 'desk:w-max!' : row === 'row' ? 'desk:relative! desk:w-full! desk:max-w-none! desk:ml-0! desk:mt-2' : ''} land:w-[22rem]! land:max-w-none! ${EDGE_5} md:z-10`} style={{ ...(row && !land ? toRem({ top: 0 }) : toRem({ top: colTop - (activeOp === 'lines' && !land ? LINES_UP : 0) })), ...(colW ? ({ '--col-w': `${colW}rem` } as CSSProperties) : {}) }}>
      {/* INTEGER | FLOAT (Redo is gone: Explain to Me starts from the beginning anyway, Julian), then in division
          CLASSIC and EQUAL DECIMALS, each on its own row: everything as wide as the drums' box (Julian) */}
      {/* On a phone (under md) the column is a normal row above the board: the elapsed time on its own line, at the top,
          centred */}
      {/* (Julian, it. 261) the elapsed time only in Testing (Show me how, the test): in Learning it said nothing to a child */}
      {testing && <div key={`tp${modeKey}`} className={`flex md:hidden land:flex! land:justify-start items-center justify-center gap-2 ${cascade(0).className}`} style={cascade(0).style}>
        <span aria-hidden="true" className="text-[10px] font-bold uppercase tracking-wider whitespace-nowrap text-zinc-400">{timeLabel}</span>
        {/* the digits 10% smaller on a phone (Julian) */}
                <div className="relative"><div className="[zoom:0.9]"><SevenSeg text={formatElapsed(elapsed)} label={`${timeLabel} ${formatElapsed(elapsed)}`} color={clockColor} /></div>{clockBubble}</div>
      </div>}
      {/* As wide as its widest row (on a phone too, Julian: FLOAT ends in line with the step delay's drum, not at the
          screen's edge) */}
      {/* (Julian) on a phone 4px lower: 5px between the elapsed time's digits and the step delay's drum, as between the drum and Pause / Prev / Next */}
      {/* (it. 880, Julian) a phone held upright: the switches' grid exactly as wide as the Explain to Me box (in it, edge
          to edge): the left switch starts at the box's left edge, the right one ends at its right edge */}
      <div ref={gridRef} className={`relative grid w-max phone:portrait:w-[calc(100%+0.375rem)]! phone:portrait:-ml-[0.1875rem] grid-cols-[1fr_1fr] md:grid-cols-[auto_1fr] gap-2 phone:mt-1 ${row === 'row' ? 'desk:flex! desk:w-full! desk:items-center desk:justify-start desk:lg:justify-end desk:lg:pl-[22.5rem] desk:lg:-mt-[0.7rem]' : ''}`} style={row === 'row' ? { paddingLeft: typeof window !== 'undefined' && window.innerWidth < 1024 ? sideLeft : 0 } : gridW !== null ? toRem({ width: gridW }) : undefined}>
      {/* Elapsed time (Julian), tablet / desktop: first, where INTEGER / FLOAT were (its top is what the column lines up
          with the line under the operands, data-colanchor), everything else under it. TIME ELAPSED over the digits, both
          centred on the buttons; placed absolutely in a row as tall as they are, so the timer (a little wider than the
          buttons) never widens the column. On a phone the timer has its own row at the top (above) */}
      {/* (Julian) Its digits start at the same left edge as the title's first letter, INTEGER, STEP DELAY and Pause, and
          INTEGER / FLOAT are 10px further down than before (mb: 4px + 10px) */}
      <div data-colanchor className={`hidden ${row === 'row' ? '' : 'md:block'} land:hidden! col-span-2 ${EDGE_3} relative ${testing ? 'h-[2.6875rem] mb-[14px]' : 'h-0 -mb-2'}`}>
        {/* (it. 894–895, Julian) 18px under Learning · Lessons · Testing: placed by measuring (timerBox, above) */}
        {testing && <div ref={timerBox} key={`td${modeKey}`} className={`absolute left-0 flex flex-col items-start gap-1.5 ${cascade(0).className}`} style={cascade(0).style}>
          <span aria-hidden="true" className="text-[10px] font-bold uppercase tracking-wider whitespace-nowrap text-zinc-400">{timeLabel}</span>
          {/* (fractions: the column stands beside the fractions' drums, so the digits are 15% smaller there, to end before
              them) */}
          <div className="relative"><div className={problem.activeOp !== 'fractions' ? '' : '[zoom:0.85]'}><SevenSeg text={formatElapsed(elapsed)} label={`${timeLabel} ${formatElapsed(elapsed)}`} color={clockColor} /></div>{clockBubble}</div>
        </div>}
      </div>
      {/* How many digits each number has: now on the board, next to each number (see OperandDrum) */}
      {/* Fractions are made of whole numbers: no INTEGER / FLOAT there (Julian). From desk up the rest moves up into their
          row; on a phone their room stays (empty), so the step delay keeps its place on that row, under the elapsed time */}
      {/* WHOLE | DECIMAL (Julian: a slide switch like Learning / Testing, a click picks the half it lands on) */}
      {/* (it. 472, Julian) Fractions: in its place, what the two fractions do — + / − (with their signs), × or ÷ */}
      {activeOp === 'fractions' && !testing && (
        <div key={`fo${modeKey}`} className={`col-span-2 max-md:col-span-1 ${EDGE_3} max-md:mr-0! ${cascade(1).className}`} style={cascade(1).style}>
          <SlideToggle<FracOp>
            value={problem.fracOp}
            options={['add', 'mul', 'div']}
            labels={[<FitScale key="a"><PlusMinus /></FitScale>,
              <svg key="m" viewBox="0 0 24 24" className="w-2.5 h-2.5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" aria-label="times"><path d="M4 4l16 16M20 4 4 20" /></svg>,
              <svg key="d" viewBox="0 0 24 24" className="w-3 h-3" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-label="divided by"><path d="M3 12h18" /><circle cx="12" cy="4.6" r="2.3" fill="currentColor" stroke="none" /><circle cx="12" cy="19.4" r="2.3" fill="currentColor" stroke="none" /></svg>]}
            onChange={problem.chooseFracOp}
            disabled={isAnimating}
            ms={TOGGLE_MS}
            ease={TOGGLE_EASE}
            ariaLabel="What the fractions do: add, multiply or divide"
            className="w-full min-w-[7.5rem] max-md:min-w-0 land:min-w-0 land:w-[6.5rem]"
            labelClass="text-[10px] tracking-wider"
          />
        </div>
      )}
      <div key={`w${modeKey}`} className={`${testing ? 'hidden!' : ''} col-span-2 max-md:col-span-1 ${EDGE_3} max-md:mr-0! ${activeOp === 'lines' || activeOp === 'placevalue' || activeOp === 'moneytime' || activeOp === 'equalfrac' || activeOp === 'tenths' || activeOp === 'ratios' || activeOp === 'proportions' || activeOp === 'pythagoras' || activeOp === 'functions' || activeOp === 'equations' || activeOp === 'systems' || activeOp === 'volume' || activeOp === 'areas' || activeOp === 'intervals' || activeOp === 'unions' || activeOp === 'inequal' || activeOp === 'radicals' || activeOp === 'quadratic' || activeOp === 'algfrac' || activeOp === 'factoring' || activeOp === 'formulas' || activeOp === 'liketerms' || bothOff ? 'hidden!' : activeOp === 'fractions' || activeOp === 'probability' || wholeOnly ? 'invisible desk:hidden' : ''} ${activeOp === 'fractions' && !testing ? 'hidden!' : ''} ${cascade(1).className}`} style={cascade(1).style} aria-hidden={activeOp === 'fractions' || undefined}>
        <SlideToggle<NumberType>
          value={numberTypes[activeOp]}
          options={['integer', 'float']}
          labels={[<FitScale key="w">Whole</FitScale>, <FitScale key="d">Decimal</FitScale>]}
          onChange={chooseType}
          disabled={isAnimating || activeOp === 'fractions'}
          ms={TOGGLE_MS}
          ease={TOGGLE_EASE}
          ariaLabel="Whole numbers or numbers with decimals"
          className="w-full min-w-[7.5rem] max-md:min-w-0 land:min-w-0 land:w-[6.5rem]"
          labelClass="text-[10px] tracking-wider"
        />
      </div>
      {decSlot('max-md:hidden!')}
      {/* NATURAL | + / − (Julian): natural numbers only (no signs; a subtraction's first number is the bigger one), or
          signs that can be changed. Not in a test: tests are natural numbers */}
      <div key={`s${modeKey}`} className={`${testing ? 'hidden!' : ''} ${activeOp === 'lines' || activeOp === 'placevalue' || activeOp === 'moneytime' || activeOp === 'equalfrac' || activeOp === 'tenths' || activeOp === 'ratios' || activeOp === 'proportions' || activeOp === 'pythagoras' || activeOp === 'functions' || activeOp === 'equations' || activeOp === 'systems' || activeOp === 'volume' || activeOp === 'areas' || activeOp === 'intervals' || activeOp === 'unions' || activeOp === 'inequal' || activeOp === 'radicals' || activeOp === 'quadratic' || activeOp === 'algfrac' || activeOp === 'factoring' || activeOp === 'formulas' || activeOp === 'liketerms' || bothOff ? 'hidden!' : activeOp === 'probability' || naturalOnly ? 'invisible desk:hidden' : ''} col-span-2 max-md:col-span-1 ${EDGE_3} mt-1 max-md:mt-0 ${cascade(activeOp === 'fractions' ? 1 : 2).className}`} style={{ ...cascade(activeOp === 'fractions' ? 1 : 2).style, ...(rowGaps ? toRem({ marginTop: 4 + rowGaps.s }) : {}) }}>
        <SlideToggle<SignMode>
          value={problem.signMode}
          options={['natural', 'integer']}
          labels={[<FitScale key="n">Natural</FitScale>, <FitScale key="s"><PlusMinus /></FitScale>]}
          onChange={problem.chooseSignMode}
          disabled={isAnimating}
          ms={TOGGLE_MS}
          ease={TOGGLE_EASE}
          ariaLabel="Natural numbers or numbers with signs"
          className="w-full min-w-[7.5rem] max-md:min-w-0 land:min-w-0 land:w-[6.5rem]"
          labelClass="text-[10px] tracking-wider"
        />
      </div>
      {decSlot('md:hidden!')}
      {/* Step delay (Julian; on a phone the drum sits 15px after its label, from md up at the column's right edge): extra time after each explanation step, 0 / 0.5 / 1 / 1.5 / 2 s, on a drum like the digit
          counts (it stops at 0 and 2); the label left-aligned with INTEGER, the drum right-aligned with FLOAT. Unlike
          the other controls it works while an explanation runs: the step under way finishes as it was, the
          next ones take the new delay */}
      {/* (Julian) On a phone: WHOLE | DECIMAL and NATURAL | + / − share the first row, the step delay comes under them
          (its drum at their right end); held sideways (land) the switches are one under the other and the step delay
          sits on the first one's row, 1rem after it */}
      <div data-enter className={`${testing ? 'hidden!' : ''} ${activeOp === 'lines' ? 'mx-lines-desk-only' : ''} col-span-2 mt-1 flex items-center justify-start gap-[10px] desk:justify-between desk:gap-0 ${noSwitchRow ? 'land:h-[1.875rem]' : 'land:absolute land:mt-0 land:top-0 land:left-[calc(100%+1rem)] land:h-[1.875rem] land:whitespace-nowrap'}`} style={side ? { position: 'absolute', left: sideX, top: (sideTop ?? 0) + 17, margin: 0, display: 'block', width: 'max-content', zIndex: 5 } : free ? { display: 'block', width: 'max-content', justifySelf: 'start', translate: `${shift![0]}px ${shift![1]}px`, zIndex: 5, position: 'relative' } : { ...(sdShift ? { translate: `${sdShift}px 0` } : {}), ...(rowGaps ? toRem({ marginTop: 4 + rowGaps.d }) : {}) }} ref={el => { sdRef.current = el; sdEl.current = el; }} role="group" aria-label="Step delay">
        {/* (Julian, it. 266) phone, upright or sideways: bigger, its drum 10px after it (not at the far end) */}
        {/* (it. 1032, Julian) beside a wide card: the drum's left edge on Learning's, the words centred over the drum */}
        <span className={`text-[8.8px] phone:text-[11px] font-bold uppercase whitespace-nowrap text-cyan-500 ${side || free ? 'absolute left-0 bottom-[calc(100%+5px)]' : ''}`}>Step delay</span>
        <div className={`relative ${side || free ? '' : 'desk:left-[6px]'}`}>
          <CountDrum
            value={stepDelay}
            min={0}
            max={STEP_DELAYS_MS.length - 1}
            onChange={setStepDelay}
            // (it. 697, Julian) on a phone a touched step delay grows 30%, like the digit-count drums
            grow={1.3}
            color="cyan"
            label={`Step delay: ${STEP_DELAYS_MS[stepDelay] / 1000} seconds`}
            format={i => String(STEP_DELAYS_MS[i] / 1000)}
            // The 2 alone looks smaller than 0.5 / 1.5 at the same size: 7% bigger (Julian)
            textStyle={i => (STEP_DELAYS_MS[i] === 2000 ? { fontSize: '26.75px' } : undefined)}
          />
        </div>
      </div>
      {/* (Julian) On a phone: 4px between the step delay, Pause, Prev / Next and the Explain to Me band (the grid's 8px
          gap minus 4px), to win room below */}
      {/* (Julian) On a phone Pause, Prev and Next share one row (from md up Prev / Next stay under Pause, 12px lower). On a
          phone the row doesn't widen the column (w-0, the buttons go on past it), so INTEGER / FLOAT keep their width */}
      {/* (Julian, it. 266) phone, upright or sideways: Prev / Next on the row under Pause (side by side they ran into it).
          Held sideways Pause sits beside NATURAL | + / − (as the step delay beside WHOLE | DECIMAL): no row more */}
      {/* (Julian, it. 297) on a phone, upright or sideways: Pause, Prev and Next on ONE row, as wide as the Explain to Me
          band under them, each button exactly as wide as the one under it (the same formula, the same gaps): aligned.
          The row is 0 wide itself (the buttons go on past it), so it never widens the grid of switches — held sideways
          the step delay stands right after that grid */}
      {/* (Julian, it. 305) phone, upright and sideways: this row and the Explain to Me band swap places — the band here,
          above it, as wide as the column (--col-w, as before: a 0-wide cell, so it never widens the grid), where Pause was
          (the same margins, swapped: the band −0.5px, this row mt-1); the rows land exactly where the other one was. From md up (tablet, desktop) the band stays at the end */}
      {/* (it. 431, Julian) Explain to Me / New Numbers / Stop first from md up (tablet, desktop), above Pause / Prev / Next */}
      {band && <div className="contents phone:hidden">{band}</div>}
      {/* (it. 477, Julian) the times table under the band (it stays in the column when the band is on the title's row) */}
      {under && <div className="col-span-2 w-0 min-w-full mt-3 phone:hidden">{under}</div>}
      {/* (it. 433, Julian) Pause / Prev / Next are no longer here: a player bar at the bottom (PlayerBar) */}
      {/* (it. 435, Julian) on a phone Explain to Me / New Numbers / Stop come first, right under the tabs (order-first), the
          settings under them */}
      {band && (
        <div className="hidden phone:block col-span-2 w-0 phone:portrait:order-first phone:portrait:mb-1 phone:landscape:mt-1">
          <div className="w-[var(--col-w)]">{band}</div>
        </div>
      )}
      {/* Division only: how the decimal points are moved before dividing (the grid's second row) */}
      {/* (it. 327) not in Testing: the test has its own Remainder / Decimals choice — and held sideways this row ran under
          the test frame */}
      {activeOp === 'division' && !testing ? (
        <div className="contents land:grid! land:grid-cols-[repeat(4,max-content)] land:col-span-2 land:w-0 land:gap-1.5" role="group" aria-label="Decimal method">
          {/* (Julian, it. 306) held sideways the four on ONE row (CLASSIC · EQUAL DECIMALS · REMAINDER · DECIMALS), each as
              wide as its word: on two rows the second ran under the steps bar at the bottom (1160×536) */}
          {/* (Julian) on a phone held sideways two by two under Pause, as wide as the column (out of the grid's columns, so INTEGER / FLOAT keep their width) */}
          {([
            ['classic', 'CLASSIC', 'Move the decimal point by the divisor’s decimal places, so the divisor becomes a whole number'],
            ['equalize', 'EQUAL DECIMALS', 'Give both numbers the same number of decimal places, so both become whole numbers'],
          ] as [DivisionMethod, string, string][]).map(([m, label, hint]) => {
            const active = divisionMethod === m;
            return (
              <button
                type="button"
                key={m}
                data-op-drop
                style={{ '--d': m === 'classic' ? 0 : 1 } as CSSProperties}
                disabled={isAnimating}
                title={hint}
                aria-pressed={active}
                onClick={() => chooseDivisionMethod(m)}
                className={`col-span-2 land:col-span-1 ${EDGE_3} land:mr-0! whitespace-nowrap px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all hover:-translate-y-px hover:shadow-[0_0_10px_rgba(6,182,212,0.35)] disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none ${active ? 'bg-cyan-500/10 border-cyan-500 text-cyan-500 hover:bg-cyan-500/20' : 'border-zinc-700 text-zinc-500 hover:border-cyan-700 hover:text-cyan-300'}`}
              >
                {label}
              </button>
            );
          })}
          {/* The result: with a remainder or with decimals (Julian), side by side */}
          {([
            ['remainder', 'REMAINDER', 'Stop at the ones: the quotient is a whole number and what is left over is the remainder'],
            ['decimals', 'DECIMALS', 'Go on after the decimal point: the quotient gets up to 3 decimal places'],
          ] as [DivisionResult, string, string][]).map(([r, label, hint]) => {
            const active = effectiveDivisionResult === r;
            const locked = r === 'remainder' && numberTypes.division === 'float';
            return (
              <button
                type="button"
                key={r}
                data-op-drop
                style={{ '--d': 2 } as CSSProperties}
                disabled={isAnimating || locked}
                title={locked ? 'Numbers with decimals always give a result with decimals' : hint}
                aria-pressed={active}
                onClick={() => chooseDivisionResult(r)}
                className={`whitespace-nowrap px-2 py-1 rounded-lg text-xs font-bold border cursor-pointer transition-all hover:-translate-y-px hover:shadow-[0_0_10px_rgba(6,182,212,0.35)] disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-none mt-2 land:mt-0 ${r === 'decimals' ? EDGE_3 : ''} ${active ? 'bg-cyan-500/10 border-cyan-500 text-cyan-500 hover:bg-cyan-500/20' : 'border-zinc-700 text-zinc-500 hover:border-cyan-700 hover:text-cyan-300'}`}
              >
                {label}
              </button>
            );
          })}
        </div>
      ) : null}
      </div>
      {/* FLOAT: how many decimal places each number gets (0 to 4); 5px of extra space above */}
      {/* (Julian) not in a test: there the level sets the decimals */}
      {/* (Julian) its room is kept with WHOLE numbers too (hidden), and it is never wider than the switches above: the board
          doesn't move when DECIMAL is chosen (held sideways: as wide as its content, as before — the board is beside it) */}
      {/* (Julian, it. 300) held sideways the decimal places come AFTER Explain to Me / New Numbers / Stop (order-last): their
          kept room pushed the three down under the steps bar at the bottom; now the three stand right under Pause / Prev /
          Next and don't move when DECIMAL is chosen. (it. 301) N1 and N2 DECIMALS side by side on one row there, so they
          stay above the steps bar too */}
      {showDec && land && (
        <div key={`d${modeKey}`} className={`mt-1.25 w-0 min-w-full land:w-max land:min-w-0 land:order-last flex flex-col gap-1.5 phone:grid phone:grid-cols-[repeat(4,max-content)] land:grid-cols-[repeat(8,max-content)]! land:gap-x-1.5! phone:items-center phone:gap-x-2 phone:gap-y-1 transition-[opacity,translate] duration-500 ease-in-out ${numberTypes[activeOp] === 'float' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3 pointer-events-none'} ${cascade(3).className}`} style={cascade(3).style} role="group" aria-label="Decimal places" aria-hidden={numberTypes[activeOp] === 'float' ? undefined : true}>
          {(['n1', 'n2'] as const).map(w => {
            const d = effectiveDecimals(w);
            const step = 'w-6.5 h-6.5 land:w-6 land:h-6 flex items-center justify-center rounded-lg border border-zinc-700 text-zinc-300 text-sm font-bold leading-none transition-all hover:-translate-y-px hover:border-cyan-700 hover:text-cyan-300 disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:border-zinc-700 disabled:hover:text-zinc-300';
            return (
              <div key={w} className="flex items-center gap-2 phone:contents">
                {/* 5px more between the label and the − button (mr-1.25 on top of the row's 8px gap) */}
                {/* (Julian, it. 266) phone, upright or sideways: the label 1.5px bigger, − 0 + 20px after it (not at the far end) */}
                <span className={`flex-1 min-w-0 mr-1.25 phone:flex-none phone:mr-3 land:mr-1 ${w === 'n2' ? 'land:ml-3' : ''} text-[8px] phone:text-[9.5px] font-bold uppercase whitespace-nowrap ${w === 'n1' ? 'text-cyan-500' : 'text-pink-500'}`}>
                  {/* (it. 301, sideways: on two short lines — "N1" over "DECIMALS" — so both groups fit in the column) */}
                  <span className="land:hidden"><FitScale pad={0} left>{w.toUpperCase()} Decimals</FitScale></span>
                  <span className="hidden land:inline-flex flex-col leading-[1.05]"><span>{w.toUpperCase()}</span><span>Decimals</span></span>
                </span>
                <button type="button" className={step} onClick={() => changeDecimals(w, -1)} disabled={isAnimating || d <= 0 || numberTypes[activeOp] !== 'float'} aria-label={`Fewer decimal places in ${w.toUpperCase()}`}>−</button>
                <span className={`w-6.5 land:w-5 text-center text-xs font-bold ${w === 'n1' ? 'text-cyan-400' : 'text-pink-400'}`} aria-live="polite">{d}</span>
                <button type="button" className={step} onClick={() => changeDecimals(w, 1)} disabled={isAnimating || d >= 4 || numberTypes[activeOp] !== 'float'} aria-label={`More decimal places in ${w.toUpperCase()}`}>+</button>
              </div>
            );
          })}
        </div>
      )}
      {/* The control band, when it doesn't fit on the title's row: under the controls, 20px apart (the 8px gap
          plus mt-3), exactly as wide as they are (w-0 min-w-full: it takes the column's width, never widens it). Phone: one row of three. From md up: Explain to Me on its own row,
          New Numbers and Stop under it */}
    </div>
  );
}

// (it. 494, refactor) Pause / Prev / Next: ./PauseNav.tsx
export { PauseNav } from './PauseNav';
